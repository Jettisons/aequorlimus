#!/usr/bin/env python3
"""Fetch macro observations and merge them into data/observations.json.

The page never talks to a data provider directly. It only reads a small,
normalised observation file generated here. That keeps the static site stable
even when a public endpoint changes or rate-limits.
"""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
import csv
import datetime as dt
import io
import json
from pathlib import Path
import subprocess
import sys
import urllib.error
import urllib.request


ROOT = Path(__file__).resolve().parent
OBSERVATIONS = ROOT / "data" / "observations.json"
USER_AGENT = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
)


def now_iso() -> str:
    return dt.datetime.now().astimezone().isoformat(timespec="seconds")


def fetch_text(url: str, referer: str | None = None, timeout: int = 35) -> str:
    """Prefer curl for public CSV endpoints; fall back to urllib."""
    headers: list[str] = []
    if "fred.stlouisfed.org" not in url:
        headers = ["-H", f"User-Agent: {USER_AGENT}", "-H", "Accept: */*"]
        if referer:
            headers.extend(["-H", f"Referer: {referer}"])
    try:
        process = subprocess.run(
            ["curl", "-sL", "--max-time", str(timeout), *headers, url],
            capture_output=True,
            text=True,
            timeout=timeout + 8,
            check=False,
        )
        if process.returncode == 0 and process.stdout.strip():
            return process.stdout
    except (OSError, subprocess.SubprocessError):
        pass

    request_headers = {"User-Agent": USER_AGENT, "Accept": "*/*"}
    if referer:
        request_headers["Referer"] = referer
    request = urllib.request.Request(url, headers=request_headers)
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return response.read().decode("utf-8", "replace")


def fetch_json(url: str, referer: str | None = None) -> dict:
    return json.loads(fetch_text(url, referer=referer))


def number(value: object) -> float | None:
    try:
        if value is None or value == "" or value == ".":
            return None
        return float(value)
    except (TypeError, ValueError):
        return None


def rounded(value: float | None, digits: int = 2) -> float | None:
    if value is None:
        return None
    return round(value, digits)


def parse_csv(text: str) -> list[list[str]]:
    return [row for row in csv.reader(io.StringIO(text)) if any(cell.strip() for cell in row)]


def parse_fred(text: str) -> dict[str, float]:
    rows = parse_csv(text)
    series: dict[str, float] = {}
    for row in rows[1:]:
        if len(row) < 2:
            continue
        value = number(row[1])
        date = row[0].strip()
        if value is not None and date:
            series[date] = value
    return series


def fetch_fred_map(ids: list[str]) -> dict[str, dict[str, float]]:
    def one(series_id: str) -> tuple[str, dict[str, float]]:
        text = fetch_text(
            f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={series_id}&cosd=2024-01-01",
            timeout=30,
        )
        return series_id, parse_fred(text)

    def safe(series_id: str) -> tuple[str, dict[str, float]]:
        try:
            return one(series_id)
        except Exception as error:
            print(f"warn: FRED {series_id} 取数失败：{error}", file=sys.stderr)
            return series_id, {}

    with ThreadPoolExecutor(max_workers=5) as pool:
        return {series_id: series for series_id, series in pool.map(safe, ids) if series}


def latest_pair(series: dict[str, float]) -> tuple[str, float, str | None, float | None]:
    dates = sorted(series)
    if not dates:
        raise RuntimeError("empty series")
    latest_date = dates[-1]
    previous_date = dates[-2] if len(dates) > 1 else None
    return latest_date, series[latest_date], previous_date, series.get(previous_date) if previous_date else None


def common_latest(a: dict[str, float], b: dict[str, float]) -> tuple[str, float, float, str | None, float | None, float | None]:
    dates = sorted(set(a) & set(b))
    if not dates:
        raise RuntimeError("series have no common date")
    latest = dates[-1]
    previous = dates[-2] if len(dates) > 1 else None
    return latest, a[latest], b[latest], previous, a.get(previous) if previous else None, b.get(previous) if previous else None


def value_on_or_before(series: dict[str, float], target: str) -> tuple[str, float]:
    dates = [date for date in series if date <= target]
    if not dates:
        raise RuntimeError(f"no value on or before {target}")
    date = dates[-1]
    return date, series[date]


def monthly_yoy_pair(series: dict[str, float]) -> tuple[str, float, str | None, float | None]:
    months = {date[:7]: value for date, value in series.items() if len(date) >= 7}

    def yoy(month: str) -> float | None:
        base = f"{int(month[:4]) - 1:04d}{month[4:]}"
        if month in months and base in months and months[base]:
            return (months[month] / months[base] - 1) * 100
        return None

    latest_month = max(months)
    latest_yoy = yoy(latest_month)
    if latest_yoy is None:
        raise RuntimeError("unable to calculate yoy")
    previous_month = None
    previous_yoy = None
    for month in sorted(months, reverse=True):
        if month < latest_month:
            candidate = yoy(month)
            if candidate is not None:
                previous_month = month
                previous_yoy = candidate
                break
    return latest_month, latest_yoy, previous_month, previous_yoy


def fetch_cn_pmi() -> dict:
    url = (
        "https://datacenter-web.eastmoney.com/api/data/v1/get"
        "?reportName=RPT_ECONOMY_PMI&columns=ALL&pageNumber=1&pageSize=4"
        "&sortColumns=REPORT_DATE&sortTypes=-1"
    )
    payload = fetch_json(url, referer="https://data.eastmoney.com/")
    rows = ((payload.get("result") or {}).get("data") or [])
    if not rows:
        raise RuntimeError("东方财富 PMI 返回空数据")
    latest = rows[0]
    previous = rows[1] if len(rows) > 1 else {}
    value = number(latest.get("MAKE_INDEX"))
    previous_value = number(previous.get("MAKE_INDEX"))
    if value is None:
        raise RuntimeError("PMI 缺少 MAKE_INDEX")
    month = str(latest.get("REPORT_DATE", ""))[:7]
    previous_month = str(previous.get("REPORT_DATE", ""))[:7] or None
    change = rounded(value - previous_value) if previous_value is not None else None

    if value >= 50:
        zone, tone = "扩张区间", "up"
    else:
        zone, tone = "收缩区间", "watch"
    if change is not None and change > 0.05:
        trend = "边际改善"
    elif change is not None and change < -0.05:
        trend = "边际走弱"
        tone = "caution"
    else:
        trend = "基本持平"
    status = f"{zone} · {trend}"
    summary = f"{month} 制造业 PMI {value:g}，{zone}"
    if change is not None:
        summary += f"，较前值 {previous_value:g} {'回升' if change > 0 else '回落'} {abs(change):g} 点"
    summary += "。"
    return {
        "id": "cn_pmi",
        "name": "中国制造业 PMI",
        "region": "中国",
        "value": value,
        "unit": "点",
        "period": month,
        "previous": previous_value,
        "previousPeriod": previous_month,
        "change": change,
        "changeUnit": "点",
        "status": status,
        "tone": tone,
        "summary": summary,
        "link": "china-policy",
        "source": "东方财富 · 国家统计局",
        "sourceUrl": "https://data.eastmoney.com/cjsj/pmi.html",
        "fetchedAt": now_iso(),
    }


def fetch_cn_prices() -> list[dict]:
    cpi_payload = fetch_json(
        "https://datacenter-web.eastmoney.com/api/data/v1/get"
        "?reportName=RPT_ECONOMY_CPI&columns=ALL&pageNumber=1&pageSize=4"
        "&sortColumns=REPORT_DATE&sortTypes=-1",
        referer="https://data.eastmoney.com/",
    )
    ppi_payload = fetch_json(
        "https://datacenter-web.eastmoney.com/api/data/v1/get"
        "?reportName=RPT_ECONOMY_PPI&columns=ALL&pageNumber=1&pageSize=4"
        "&sortColumns=REPORT_DATE&sortTypes=-1",
        referer="https://data.eastmoney.com/",
    )
    cpi_rows = ((cpi_payload.get("result") or {}).get("data") or [])
    ppi_rows = ((ppi_payload.get("result") or {}).get("data") or [])
    if not cpi_rows or not ppi_rows:
        raise RuntimeError("东方财富 CPI/PPI 返回空数据")

    cpi = cpi_rows[0]
    cpi_prev = cpi_rows[1] if len(cpi_rows) > 1 else {}
    ppi = ppi_rows[0]
    ppi_prev = ppi_rows[1] if len(ppi_rows) > 1 else {}
    cpi_value = number(cpi.get("NATIONAL_SAME"))
    cpi_prev_value = number(cpi_prev.get("NATIONAL_SAME"))
    ppi_value = number(ppi.get("BASE_SAME"))
    ppi_prev_value = number(ppi_prev.get("BASE_SAME"))
    sequential = number(cpi.get("NATIONAL_SEQUENTIAL"))
    if cpi_value is None or ppi_value is None:
        raise RuntimeError("CPI/PPI 缺少同比字段")
    month = str(cpi.get("REPORT_DATE", ""))[:7]
    prev_month = str(cpi_prev.get("REPORT_DATE", ""))[:7] or None
    change = rounded(cpi_value - cpi_prev_value) if cpi_prev_value is not None else None
    spread = rounded(cpi_value - ppi_value)
    prev_spread = rounded(cpi_prev_value - ppi_prev_value) if cpi_prev_value is not None and ppi_prev_value is not None else None
    spread_change = rounded(spread - prev_spread) if prev_spread is not None else None

    if cpi_value < 0:
        zone, tone = "通缩", "caution"
    elif cpi_value < 1:
        zone, tone = "低通胀", "watch"
    elif cpi_value <= 3:
        zone, tone = "温和通胀", "up"
    else:
        zone, tone = "高通胀", "caution"
    trend = "回升" if change and change > 0.05 else "回落" if change and change < -0.05 else "持平"
    cpi_summary = f"{month} CPI 同比 {cpi_value:g}%"
    if cpi_prev_value is not None:
        cpi_summary += f"，前值 {cpi_prev_value:g}%"
    if sequential is not None:
        cpi_summary += f"，环比 {sequential:g}%"
    cpi_summary += f"；PPI 同比 {ppi_value:g}%，CPI−PPI 为 {spread:g} 个百分点。"

    if spread <= -2:
        spread_status, spread_tone = "下游价格弱于上游", "watch"
    elif spread >= 0:
        spread_status, spread_tone = "下游价格强于上游", "up"
    else:
        spread_status, spread_tone = "上下游接近", "watch"
    prev_spread_text = f"{prev_spread:g}" if prev_spread is not None else "—"

    return [
        {
            "id": "cn_cpi",
            "name": "中国 CPI",
            "region": "中国",
            "value": cpi_value,
            "unit": "%",
            "period": month,
            "previous": cpi_prev_value,
            "previousPeriod": prev_month,
            "change": change,
            "changeUnit": "个百分点",
            "mom": sequential,
            "momUnit": "%",
            "status": f"{zone} · {trend}",
            "tone": tone,
            "summary": cpi_summary,
            "link": "china-policy",
            "source": "东方财富 · 国家统计局",
            "sourceUrl": "https://data.eastmoney.com/cjsj/cpi.html",
            "fetchedAt": now_iso(),
        },
        {
            "id": "cn_cpi_ppi",
            "name": "中国 CPI−PPI 利差",
            "region": "中国",
            "value": spread,
            "unit": "个百分点",
            "period": month,
            "previous": prev_spread,
            "previousPeriod": prev_month,
            "change": spread_change,
            "changeUnit": "个百分点",
            "status": spread_status,
            "tone": spread_tone,
            "summary": f"{month} CPI {cpi_value:g}% − PPI {ppi_value:g}% = {spread:g} 个百分点；前值 {prev_spread_text}。",
            "link": "china-policy",
            "source": "东方财富 · 国家统计局",
            "sourceUrl": "https://data.eastmoney.com/cjsj/ppi.html",
            "fetchedAt": now_iso(),
        },
    ]


def fetch_cn_money() -> dict:
    payload = fetch_json(
        "https://datacenter-web.eastmoney.com/api/data/v1/get"
        "?reportName=RPT_ECONOMY_CURRENCY_SUPPLY&columns=ALL&pageNumber=1&pageSize=4"
        "&sortColumns=REPORT_DATE&sortTypes=-1",
        referer="https://data.eastmoney.com/",
    )
    rows = ((payload.get("result") or {}).get("data") or [])
    if not rows:
        raise RuntimeError("东方财富货币供应返回空数据")
    latest = rows[0]
    previous = rows[1] if len(rows) > 1 else {}
    m1 = number(latest.get("CURRENCY_SAME"))
    m2 = number(latest.get("BASIC_CURRENCY_SAME"))
    prev_m1 = number(previous.get("CURRENCY_SAME"))
    prev_m2 = number(previous.get("BASIC_CURRENCY_SAME"))
    if m1 is None or m2 is None:
        raise RuntimeError("M1/M2 缺少同比字段")
    gap = rounded(m1 - m2)
    prev_gap = rounded(prev_m1 - prev_m2) if prev_m1 is not None and prev_m2 is not None else None
    change = rounded(gap - prev_gap) if prev_gap is not None else None
    month = str(latest.get("REPORT_DATE", ""))[:7]
    prev_month = str(previous.get("REPORT_DATE", ""))[:7] or None
    status = "M1 弱于 M2" if gap < 0 else "M1 强于 M2"
    tone = "watch" if gap < 0 else "up"
    prev_gap_text = f"{prev_gap:g}" if prev_gap is not None else "—"
    return {
        "id": "cn_m1_m2",
        "name": "中国 M1−M2 剪刀差",
        "region": "中国",
        "value": gap,
        "unit": "个百分点",
        "period": month,
        "previous": prev_gap,
        "previousPeriod": prev_month,
        "change": change,
        "changeUnit": "个百分点",
        "status": status,
        "tone": tone,
        "summary": f"{month} M1 同比 {m1:g}%，M2 同比 {m2:g}%，M1−M2 为 {gap:g} 个百分点；前值 {prev_gap_text}。",
        "link": "china-equity",
        "source": "东方财富 · 中国人民银行",
        "sourceUrl": "https://data.eastmoney.com/cjsj/hbgyl.html",
        "fetchedAt": now_iso(),
    }


def fetch_us_cpi(fred: dict[str, dict[str, float]]) -> dict:
    cpi_month, cpi_yoy, cpi_prev_month, cpi_prev_yoy = monthly_yoy_pair(fred["CPIAUCSL"])
    try:
        _, ppi_yoy, _, _ = monthly_yoy_pair(fred["PPIFIS"])
    except (KeyError, RuntimeError):
        ppi_yoy = None
    change = rounded(cpi_yoy - cpi_prev_yoy) if cpi_prev_yoy is not None else None
    if cpi_yoy > 3:
        zone, tone = "高位", "caution"
    elif cpi_yoy > 2.5:
        zone, tone = "偏高", "watch"
    elif cpi_yoy < 0:
        zone, tone = "通缩", "caution"
    else:
        zone, tone = "温和", "up"
    trend = "边际回落" if change and change < -0.05 else "边际回升" if change and change > 0.05 else "持平"
    summary = f"{cpi_month} CPI 同比 {cpi_yoy:.2f}%"
    if cpi_prev_yoy is not None:
        summary += f"，上一个可比月 {cpi_prev_month} 为 {cpi_prev_yoy:.2f}%"
    if ppi_yoy is not None:
        summary += f"；PPI 同比 {ppi_yoy:.2f}%，CPI−PPI 为 {cpi_yoy - ppi_yoy:.2f} 个百分点"
    summary += "。"
    return {
        "id": "us_cpi",
        "name": "美国 CPI",
        "region": "美国",
        "value": round(cpi_yoy, 2),
        "unit": "%",
        "period": cpi_month,
        "previous": round(cpi_prev_yoy, 2) if cpi_prev_yoy is not None else None,
        "previousPeriod": cpi_prev_month,
        "change": change,
        "changeUnit": "个百分点",
        "status": f"{zone} · {trend}",
        "tone": tone,
        "summary": summary,
        "link": "us-inflation",
        "source": "FRED · U.S. BLS CPI-U / PPI Final Demand",
        "sourceUrl": "https://fred.stlouisfed.org/series/CPIAUCSL",
        "fetchedAt": now_iso(),
    }


def fetch_us_avg_rate() -> dict:
    payload = fetch_json(
        "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates"
        "?sort=-record_date&page[size]=100&page[number]=1"
    )
    rows = [row for row in payload.get("data", []) if row.get("security_desc") == "Total Interest-bearing Debt"]
    if len(rows) < 2:
        raise RuntimeError("Treasury average interest rate missing")
    latest, previous = rows[0], rows[1]
    value = number(latest.get("avg_interest_rate_amt"))
    prev_value = number(previous.get("avg_interest_rate_amt"))
    if value is None:
        raise RuntimeError("Treasury average interest rate invalid")
    change = rounded(value - prev_value) if prev_value is not None else None
    period = str(latest.get("record_date", ""))[:7]
    prev_period = str(previous.get("record_date", ""))[:7] or None
    status = "融资成本上升" if change and change > 0.01 else "融资成本回落" if change and change < -0.01 else "融资成本平稳"
    tone = "caution" if change and change > 0.01 else "watch"
    prev_rate_text = f"{prev_value:g}%" if prev_value is not None else "—"
    return {
        "id": "us_avg_rate",
        "name": "美国未偿债务平均利率",
        "region": "美国",
        "value": value,
        "unit": "%",
        "period": period,
        "previous": prev_value,
        "previousPeriod": prev_period,
        "change": change,
        "changeUnit": "个百分点",
        "status": status,
        "tone": tone,
        "summary": f"{period} 美国未偿有息债务平均利率 {value:g}%，前值 {prev_rate_text}；低息旧债逐步到期后融资成本继续抬升。",
        "link": "us-rates",
        "source": "U.S. Treasury Fiscal Data",
        "sourceUrl": "https://fiscaldata.treasury.gov/interest-expense-avg-interest-rates/",
        "fetchedAt": now_iso(),
    }


def fetch_us_net_liquidity(fred: dict[str, dict[str, float]]) -> dict:
    assets = fred["WALCL"]
    tga = fred["WTREGEN"]
    rrp = fred["RRPONTSYD"]
    reserves = fred["WRBWFRBL"]
    common_dates = sorted(set(assets) & set(tga))
    if not common_dates:
        raise RuntimeError("Fed liquidity series have no common date")
    target = common_dates[-1]
    previous_target = (dt.date.fromisoformat(target) - dt.timedelta(days=7)).isoformat()

    def net_at(date: str) -> tuple[float, float, float, float, str]:
        a = assets[date]
        t = tga[date]
        _, r = value_on_or_before(rrp, date)
        r_millions = r * 1000  # RRPONTSYD is billions, WALCL/WTREGEN are millions
        _, reserve = value_on_or_before(reserves, date)
        net = a - t - r_millions
        return net, a, t, reserve, date

    net, a, t, reserve, target = net_at(target)
    prev_net = None
    try:
        prev_dates = [date for date in common_dates if date <= previous_target]
        if prev_dates:
            prev_net = net_at(prev_dates[-1])[0]
    except RuntimeError:
        pass
    value = round(net / 1_000_000, 2)
    prev_value = round(prev_net / 1_000_000, 2) if prev_net is not None else None
    change = rounded(value - prev_value) if prev_value is not None else None
    status = "周度回升" if change and change > 0.05 else "周度收缩" if change and change < -0.05 else "基本持平"
    tone = "up" if change and change > 0.05 else "caution" if change and change < -0.05 else "watch"
    summary = (
        f"净流动性 {value:.2f} 万亿美元（总资产 {a / 1_000_000:.2f} − TGA {t / 1_000_000:.2f} − ON RRP {r_millions_for_summary(rrp, target):.2f}），"
        f"准备金 {reserve / 1_000_000:.2f} 万亿美元"
        + (f"；较一周前 {change:+.2f} 万亿美元。" if change is not None else "。")
    )
    return {
        "id": "us_net_liquidity",
        "name": "美联储净流动性",
        "region": "美国",
        "value": value,
        "unit": "万亿美元",
        "period": target,
        "previous": prev_value,
        "previousPeriod": previous_target if prev_value is not None else None,
        "change": change,
        "changeUnit": "万亿美元",
        "status": status,
        "tone": tone,
        "summary": summary,
        "link": "liquidity",
        "source": "FRED · Federal Reserve H.4.1 / U.S. Treasury",
        "sourceUrl": "https://fred.stlouisfed.org/series/WALCL",
        "fetchedAt": now_iso(),
    }


def r_millions_for_summary(series: dict[str, float], target: str) -> float:
    _, value = value_on_or_before(series, target)
    return value * 1000 / 1_000_000


def fetch_us_sofr_effr() -> dict:
    sofr_payload = fetch_json("https://markets.newyorkfed.org/api/rates/secured/sofr/last/5.json")
    effr_payload = fetch_json("https://markets.newyorkfed.org/api/rates/unsecured/effr/last/5.json")
    sofr = {
        row["effectiveDate"]: number(row["percentRate"])
        for row in sofr_payload.get("refRates", [])
        if number(row.get("percentRate")) is not None
    }
    effr = {
        row["effectiveDate"]: number(row["percentRate"])
        for row in effr_payload.get("refRates", [])
        if number(row.get("percentRate")) is not None
    }
    latest, s_latest, e_latest, previous, s_prev, e_prev = common_latest(sofr, effr)
    if s_latest is None or e_latest is None:
        raise RuntimeError("SOFR/EFFR data missing")
    value = round((s_latest - e_latest) * 100, 1)
    prev_value = round((s_prev - e_prev) * 100, 1) if s_prev is not None and e_prev is not None else None
    change = rounded(value - prev_value) if prev_value is not None else None
    status = "平稳" if value <= 10 else "边际偏紧" if value <= 25 else "偏紧"
    tone = "caution" if value > 25 else "watch"
    return {
        "id": "us_sofr_effr",
        "name": "SOFR−EFFR 利差",
        "region": "美国",
        "value": value,
        "unit": "bp",
        "period": latest,
        "previous": prev_value,
        "previousPeriod": previous,
        "change": change,
        "changeUnit": "bp",
        "status": status,
        "tone": tone,
        "summary": f"{latest} SOFR {s_latest:.2f}% − EFFR {e_latest:.2f}% = {value:g}bp；前一日 {prev_value}bp。",
        "link": "liquidity",
        "source": "Federal Reserve Bank of New York",
        "sourceUrl": "https://www.newyorkfed.org/markets/desk-operations/repo",
        "fetchedAt": now_iso(),
    }


def fetch_us_fsi() -> dict:
    text = fetch_text("https://www.financialresearch.gov/financial-stress-index/data/fsi.csv", timeout=40)
    rows = parse_csv(text)
    if len(rows) < 3:
        raise RuntimeError("OFR FSI CSV empty")
    header = rows[0]
    data = rows[1:]
    latest = data[-1]
    previous = data[-2] if len(data) > 1 else None
    idx = {name: i for i, name in enumerate(header)}
    value = number(latest[idx["OFR FSI"]])
    prev_value = number(previous[idx["OFR FSI"]]) if previous else None
    if value is None:
        raise RuntimeError("OFR FSI missing")
    change = rounded(value - prev_value) if prev_value is not None else None
    status = "低压力" if value <= 0 else "中性" if value <= 1 else "偏紧"
    tone = "up" if value <= 0 else "watch" if value <= 1 else "caution"
    funding = number(latest[idx["Funding"]])
    volatility = number(latest[idx["Volatility"]])
    credit = number(latest[idx["Credit"]])
    return {
        "id": "us_fsi",
        "name": "OFR 金融压力指数",
        "region": "美国",
        "value": round(value, 2),
        "unit": "",
        "period": latest[0],
        "previous": round(prev_value, 2) if prev_value is not None else None,
        "previousPeriod": previous[0] if previous else None,
        "change": change,
        "changeUnit": "",
        "status": status,
        "tone": tone,
        "summary": f"OFR FSI {value:.2f}（前值 {prev_value:.2f}）；分项 Funding {funding:.2f}、Volatility {volatility:.2f}、Credit {credit:.2f}。",
        "link": "liquidity",
        "source": "OFR · U.S. Treasury",
        "sourceUrl": "https://www.financialresearch.gov/financial-stress-index/",
        "fetchedAt": now_iso(),
    }


def fetch_us_curve(fred: dict[str, dict[str, float]]) -> dict:
    latest, ten, two, previous, ten_prev, two_prev = common_latest(fred["DGS10"], fred["DGS2"])
    value = rounded(ten - two)
    prev_value = rounded(ten_prev - two_prev) if ten_prev is not None and two_prev is not None else None
    change = rounded(value - prev_value) if prev_value is not None else None
    status = "陡峭" if value >= 0.5 else "正斜率" if value >= 0 else "倒挂"
    tone = "watch" if value >= 0 else "caution"
    prev_text = f"{prev_value:+.2f}" if prev_value is not None else "—"
    return {
        "id": "us_10y2y",
        "name": "美债 10Y−2Y 利差",
        "region": "美国",
        "value": value,
        "unit": "个百分点",
        "period": latest,
        "previous": prev_value,
        "previousPeriod": previous,
        "change": change,
        "changeUnit": "个百分点",
        "status": status,
        "tone": tone,
        "summary": f"10Y {ten:.2f}% − 2Y {two:.2f}% = {value:+.2f} 个百分点；前值 {prev_text}。",
        "link": "us-rates",
        "source": "FRED · U.S. Treasury",
        "sourceUrl": "https://fred.stlouisfed.org/series/T10Y2Y",
        "fetchedAt": now_iso(),
    }


def fetch_us_real(fred: dict[str, dict[str, float]]) -> dict:
    latest, real, breakeven, previous, real_prev, be_prev = common_latest(fred["DFII10"], fred["T10YIE"])
    change = rounded(real - real_prev) if real_prev is not None else None
    status = "实际利率高位" if real >= 2.5 else "中性偏高" if real >= 1.5 else "偏低"
    tone = "caution" if real >= 2.5 else "watch"
    be_prev_text = f"{be_prev:.2f}%" if be_prev is not None else "—"
    return {
        "id": "us_10y_real",
        "name": "美国 10Y 实际利率",
        "region": "美国",
        "value": round(real, 2),
        "unit": "%",
        "period": latest,
        "previous": round(real_prev, 2) if real_prev is not None else None,
        "previousPeriod": previous,
        "change": change,
        "changeUnit": "个百分点",
        "status": status,
        "tone": tone,
        "summary": f"10Y TIPS 实际收益率 {real:.2f}%；10Y 盈亏平衡通胀 {breakeven:.2f}%（前值 {be_prev_text}）。",
        "link": "gold",
        "source": "FRED · U.S. Treasury",
        "sourceUrl": "https://fred.stlouisfed.org/series/DFII10",
        "fetchedAt": now_iso(),
    }


def fetch_fao_fpi() -> dict:
    url = (
        "https://www.fao.org/media/docs/worldfoodsituationlibraries/wfs-library/"
        "food_price_indices_data.csv?sfvrsn=523ebd2a_86&download=true"
    )
    rows = parse_csv(fetch_text(url, timeout=40))
    header_index = next((i for i, row in enumerate(rows) if row and row[0].strip() == "Date"), None)
    if header_index is None:
        raise RuntimeError("FAO FPI header missing")
    header = [cell.strip() for cell in rows[header_index]]
    idx = {name: i for i, name in enumerate(header)}
    data: dict[str, list[str]] = {}
    for row in rows[header_index + 1:]:
        if len(row) >= 2 and row[0].strip():
            data[row[0].strip()] = row
    dates = sorted(data)
    latest_date = dates[-1]
    previous_date = dates[-2] if len(dates) > 1 else None
    latest = data[latest_date]
    previous = data[previous_date] if previous_date else None
    value = number(latest[idx["Food Price Index"]])
    prev_value = number(previous[idx["Food Price Index"]]) if previous else None
    if value is None:
        raise RuntimeError("FAO FPI value missing")
    year_ago = f"{int(latest_date[:4]) - 1:04d}{latest_date[4:]}"
    year_value = number(data[year_ago][idx["Food Price Index"]]) if year_ago in data else None
    yoy = round((value / year_value - 1) * 100, 2) if year_value else None
    change = rounded(value - prev_value) if prev_value is not None else None
    status = "高位" if value >= 120 else "中性" if value >= 100 else "低位"
    if yoy is not None:
        status += f" · 同比 {yoy:+.1f}%"
    tone = "caution" if yoy and yoy > 5 else "watch"
    cereals = number(latest[idx.get("Cereals", -1)]) if "Cereals" in idx else None
    oils = number(latest[idx.get("Oils", -1)]) if "Oils" in idx else None
    sugar = number(latest[idx.get("Sugar", -1)]) if "Sugar" in idx else None
    extras = []
    if cereals is not None:
        extras.append(f"谷物 {cereals:g}")
    if oils is not None:
        extras.append(f"油脂 {oils:g}")
    if sugar is not None:
        extras.append(f"糖 {sugar:g}")
    prev_fpi_text = f"{prev_value:g}" if prev_value is not None else "—"
    summary = f"{latest_date} 食品价格指数 {value:g}，前值 {prev_fpi_text}" + (f"，同比 {yoy:+.2f}%" if yoy is not None else "")
    if extras:
        summary += "；" + "、".join(extras)
    summary += "。"
    return {
        "id": "fao_fpi",
        "name": "FAO 食品价格指数",
        "region": "全球",
        "value": value,
        "unit": "",
        "period": latest_date,
        "previous": prev_value,
        "previousPeriod": previous_date,
        "change": change,
        "changeUnit": "点",
        "yoy": yoy,
        "status": status,
        "tone": tone,
        "summary": summary,
        "link": "agri",
        "source": "FAO · Food Price Index",
        "sourceUrl": "https://www.fao.org/worldfoodsituation/foodpricesindex/en",
        "fetchedAt": now_iso(),
    }


def read_items(path: Path) -> list[dict]:
    payload = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(payload, list):
        return payload
    if isinstance(payload, dict) and isinstance(payload.get("items"), list):
        return payload["items"]
    raise ValueError(f"{path} must be a list or an object with an items list")


def merge_items(existing: list[dict], incoming: list[dict]) -> tuple[list[dict], bool]:
    merged = {item["id"]: item for item in existing if isinstance(item, dict) and item.get("id")}
    changed = False
    for item in incoming:
        if not isinstance(item, dict) or not item.get("id"):
            raise ValueError("every observation needs an id")
        previous = merged.get(item["id"])
        if previous and all(previous.get(key) == item.get(key) for key in (
            "value", "unit", "period", "previous", "previousPeriod", "change", "status", "summary", "yoy"
        )):
            continue
        merged[item["id"]] = item
        changed = True
    preferred = [
        "cn_pmi", "cn_cpi", "cn_cpi_ppi", "cn_m1_m2", "us_cpi", "us_avg_rate",
        "us_net_liquidity", "us_sofr_effr", "us_fsi", "us_10y2y", "us_10y_real", "fao_fpi",
    ]
    ordered = [merged.pop(key) for key in preferred if key in merged]
    ordered.extend(merged.values())
    return ordered, changed


def run_build() -> None:
    subprocess.run([sys.executable, str(ROOT / "build_atlas.py")], check=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="刷新周期图谱的最新宏观观察值")
    parser.add_argument("--input", type=Path, help="额外并入一个手动 JSON 文件（list 或 {items: []}）")
    parser.add_argument("--no-fetch", action="store_true", help="只并入 --input，不请求公开数据源")
    parser.add_argument("--skip-liquidity", action="store_true", help="跳过全球流动性历史序列刷新")
    parser.add_argument("--no-build", action="store_true", help="只写 observations.json，不运行 build_atlas.py")
    args = parser.parse_args()

    existing = read_items(OBSERVATIONS) if OBSERVATIONS.exists() else []
    incoming: list[dict] = []
    errors: list[str] = []
    fred: dict[str, dict[str, float]] = {}

    if not args.no_fetch:
        try:
            fred = fetch_fred_map([
                "WALCL", "WTREGEN", "RRPONTSYD", "WRBWFRBL",
                "DGS2", "DGS10", "DFII10", "T10YIE", "CPIAUCSL", "PPIFIS",
            ])
        except Exception as error:
            errors.append(f"FRED 批量取数: {error}")
            print(f"warn: FRED 批量取数失败：{error}", file=sys.stderr)

        def need_fred() -> None:
            if not fred:
                raise RuntimeError("FRED data unavailable")

        fetchers = [
            ("中国 PMI", lambda: [fetch_cn_pmi()]),
            ("中国 CPI / PPI", fetch_cn_prices),
            ("中国 M1−M2", lambda: [fetch_cn_money()]),
            ("美国 CPI / PPI", lambda: (need_fred(), [fetch_us_cpi(fred)])[1]),
            ("美国国债平均利率", lambda: [fetch_us_avg_rate()]),
            ("美联储净流动性", lambda: (need_fred(), [fetch_us_net_liquidity(fred)])[1]),
            ("SOFR−EFFR", lambda: [fetch_us_sofr_effr()]),
            ("OFR FSI", lambda: [fetch_us_fsi()]),
            ("美债 10Y−2Y", lambda: (need_fred(), [fetch_us_curve(fred)])[1]),
            ("美国 10Y 实际利率", lambda: (need_fred(), [fetch_us_real(fred)])[1]),
            ("FAO 食品价格指数", lambda: [fetch_fao_fpi()]),
        ]
        for label, fetcher in fetchers:
            try:
                items = fetcher()
                incoming.extend(items)
                for item in items:
                    print(f"ok: {label} {item['value']}{item.get('unit', '')} ({item['period']})")
            except Exception as error:
                errors.append(f"{label}: {error}")
                print(f"warn: {label} 取数失败，保留旧值：{error}", file=sys.stderr)

    if args.input:
        incoming.extend(read_items(args.input))

    if incoming:
        merged, changed = merge_items(existing, incoming)
        existing_updated_at = None
        if OBSERVATIONS.exists():
            try:
                existing_updated_at = json.loads(OBSERVATIONS.read_text(encoding="utf-8")).get("updatedAt")
            except (OSError, ValueError):
                existing_updated_at = None
        updated_at = now_iso() if changed else existing_updated_at
        OBSERVATIONS.write_text(
            json.dumps(
                {"updatedAt": updated_at, "items": merged, "checkedAt": now_iso()},
                ensure_ascii=False,
                indent=2,
            )
            + "\n",
            encoding="utf-8",
        )
        print(f"wrote: {OBSERVATIONS} ({len(merged)} items, {'changed' if changed else 'no change'})")
    else:
        print("no new observations; keeping existing file")

    if not args.no_fetch and not args.skip_liquidity:
        try:
            subprocess.run(
                [sys.executable, str(ROOT / "refresh_liquidity.py"), "--no-build"],
                check=True,
            )
        except Exception as error:
            errors.append(f"全球流动性序列: {error}")
            print(f"warn: 全球流动性序列刷新失败，保留旧值：{error}", file=sys.stderr)

    if errors and not incoming and not existing:
        raise SystemExit(1)

    if not args.no_build:
        run_build()


if __name__ == "__main__":
    main()
