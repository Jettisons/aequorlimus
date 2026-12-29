#!/usr/bin/env python3
"""Build a transparent public-data proxy for the global liquidity cycle.

Hong Hao's team describes a proprietary "white line" global liquidity gauge
but does not publish its full component list, weights or smoothing parameters.
This script builds a reproducible proxy from public FRED and PBOC/Eastmoney
series so the chart can be refreshed without an external API key.
"""

from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
import sys


ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from refresh_observations import fetch_json, fetch_text, now_iso, number, parse_fred


OUTPUT = ROOT / "data" / "liquidity.json"
FRED_START = "2007-01-01"
CHART_START = "2009-01"
FRED_IDS = [
    "WALCL", "WTREGEN", "RRPONTSYD",
    "ECBASSETSW", "JPNASSETS", "M2SL",
    "DTWEXBGS", "DFII10", "DGS2", "BAA10Y", "NFCI", "VIXCLS",
    "NASDAQCOM",
]


def fetch_fred_history(series_id: str) -> dict[str, float]:
    text = fetch_text(
        f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={series_id}&cosd={FRED_START}",
        timeout=45,
    )
    series = parse_fred(text)
    if not series:
        raise RuntimeError(f"FRED {series_id} returned no observations")
    return series


def fetch_fred_many() -> dict[str, dict[str, float]]:
    with ThreadPoolExecutor(max_workers=6) as pool:
        results = list(pool.map(lambda series_id: (series_id, fetch_fred_history(series_id)), FRED_IDS))
    return dict(results)


def fetch_cn_m2_yoy() -> dict[str, float]:
    payload = fetch_json(
        "https://datacenter-web.eastmoney.com/api/data/v1/get"
        "?reportName=RPT_ECONOMY_CURRENCY_SUPPLY&columns=ALL"
        "&pageNumber=1&pageSize=300&sortColumns=REPORT_DATE&sortTypes=-1",
        referer="https://data.eastmoney.com/",
    )
    rows = ((payload.get("result") or {}).get("data") or [])
    if not rows:
        raise RuntimeError("东方财富货币供应返回空数据")
    result: dict[str, float] = {}
    for row in rows:
        month = str(row.get("REPORT_DATE", ""))[:7]
        value = number(row.get("BASIC_CURRENCY_SAME"))
        if month and value is not None:
            result[month] = value
    if not result:
        raise RuntimeError("东方财富货币供应缺少 M2 同比")
    return result


def to_monthly(series: dict[str, float]) -> dict[str, float]:
    result: dict[str, float] = {}
    for date in sorted(series):
        value = series[date]
        if value is not None:
            result[date[:7]] = value
    return result


def shift_month(month: str, delta: int) -> str:
    year, mon = int(month[:4]), int(month[5:7])
    index = year * 12 + (mon - 1) + delta
    return f"{index // 12:04d}-{index % 12 + 1:02d}"


def month_range(start: str, end: str) -> list[str]:
    months: list[str] = []
    cursor = start
    while cursor <= end:
        months.append(cursor)
        cursor = shift_month(cursor, 1)
    return months


def carry_forward(series: dict[str, float], months: list[str]) -> dict[str, float]:
    result: dict[str, float] = {}
    last: float | None = None
    for month in months:
        if month in series:
            last = series[month]
        if last is not None:
            result[month] = last
    return result


def pct_change(series: dict[str, float], month: str, lag: int) -> float | None:
    current = series.get(month)
    base = series.get(shift_month(month, -lag))
    if current is None or base is None or base == 0:
        return None
    return (current / base - 1) * 100


def diff(series: dict[str, float], month: str, lag: int) -> float | None:
    current = series.get(month)
    base = series.get(shift_month(month, -lag))
    if current is None or base is None:
        return None
    return current - base


def rolling_zscore(
    series: dict[str, float],
    months: list[str],
    window: int = 60,
    min_periods: int = 12,
    clip: float = 2.5,
) -> dict[str, float]:
    history: list[float] = []
    result: dict[str, float] = {}
    for month in months:
        if month not in series:
            continue
        value = series[month]
        history.append(value)
        if len(history) < min_periods:
            continue
        sample = history[-window:]
        mean = sum(sample) / len(sample)
        variance = sum((item - mean) ** 2 for item in sample) / len(sample)
        std = variance ** 0.5
        z = 0.0 if std == 0 else (value - mean) / std
        result[month] = max(-clip, min(clip, z))
    return result


def smooth(series: dict[str, float], months: list[str]) -> dict[str, float]:
    result: dict[str, float] = {}
    previous: float | None = None
    for month in months:
        if month not in series:
            continue
        value = series[month]
        previous = value if previous is None else 0.5 * value + 0.5 * previous
        result[month] = previous
    return result


def rounded(value: float | None, digits: int = 3) -> float | None:
    return None if value is None else round(value, digits)


def build_payload() -> dict:
    fred = fetch_fred_many()
    cn_m2_yoy = fetch_cn_m2_yoy()

    monthly = {series_id: to_monthly(series) for series_id, series in fred.items()}
    monthly["CNM2YOY"] = cn_m2_yoy

    end_month = max(max(series) for series in monthly.values())
    grid = month_range("2007-01", end_month)
    filled = {series_id: carry_forward(series, grid) for series_id, series in monthly.items()}

    net_liquidity: dict[str, float] = {}
    for month in grid:
        assets = filled["WALCL"].get(month)
        treasury = filled["WTREGEN"].get(month)
        rrp = filled["RRPONTSYD"].get(month)
        if assets is None or treasury is None or rrp is None:
            continue
        net_liquidity[month] = assets - treasury - rrp * 1000

    component_defs = [
        {
            "id": "fed_net_liq_yoy",
            "name": "美联储净流动性同比",
            "transform": "12 个月同比",
            "direction": "positive",
            "source": "FRED · WALCL / WTREGEN / RRPONTSYD",
            "sourceUrl": "https://fred.stlouisfed.org/series/WALCL",
            "values": {month: pct_change(net_liquidity, month, 12) for month in grid},
        },
        {
            "id": "ecb_assets_yoy",
            "name": "欧央行总资产同比",
            "transform": "12 个月同比",
            "direction": "positive",
            "source": "FRED · ECBASSETSW",
            "sourceUrl": "https://fred.stlouisfed.org/series/ECBASSETSW",
            "values": {month: pct_change(filled["ECBASSETSW"], month, 12) for month in grid},
        },
        {
            "id": "boj_assets_yoy",
            "name": "日本央行总资产同比",
            "transform": "12 个月同比",
            "direction": "positive",
            "source": "FRED · JPNASSETS",
            "sourceUrl": "https://fred.stlouisfed.org/series/JPNASSETS",
            "values": {month: pct_change(filled["JPNASSETS"], month, 12) for month in grid},
        },
        {
            "id": "us_m2_yoy",
            "name": "美国 M2 同比",
            "transform": "12 个月同比",
            "direction": "positive",
            "source": "FRED · M2SL",
            "sourceUrl": "https://fred.stlouisfed.org/series/M2SL",
            "values": {month: pct_change(filled["M2SL"], month, 12) for month in grid},
        },
        {
            "id": "cn_m2_yoy",
            "name": "中国 M2 同比",
            "transform": "原始同比",
            "direction": "positive",
            "source": "中国人民银行 · 东方财富",
            "sourceUrl": "https://data.eastmoney.com/cjsj/hbgyl.html",
            "values": {month: filled["CNM2YOY"].get(month) for month in grid},
        },
        {
            "id": "dollar_6m",
            "name": "美元指数 6 个月变化",
            "transform": "6 个月涨跌幅（反向）",
            "direction": "inverse",
            "source": "FRED · DTWEXBGS",
            "sourceUrl": "https://fred.stlouisfed.org/series/DTWEXBGS",
            "values": {month: pct_change(filled["DTWEXBGS"], month, 6) for month in grid},
        },
        {
            "id": "real_yield_6m",
            "name": "美国 10Y 实际利率 6 个月变化",
            "transform": "6 个月变化（反向）",
            "direction": "inverse",
            "source": "FRED · DFII10",
            "sourceUrl": "https://fred.stlouisfed.org/series/DFII10",
            "values": {month: diff(filled["DFII10"], month, 6) for month in grid},
        },
        {
            "id": "ust2y_6m",
            "name": "美国 2Y 国债收益率 6 个月变化",
            "transform": "6 个月变化（反向）",
            "direction": "inverse",
            "source": "FRED · DGS2",
            "sourceUrl": "https://fred.stlouisfed.org/series/DGS2",
            "values": {month: diff(filled["DGS2"], month, 6) for month in grid},
        },
        {
            "id": "credit_6m",
            "name": "美国 Baa 信用利差 6 个月变化",
            "transform": "6 个月变化（反向）",
            "direction": "inverse",
            "source": "FRED · BAA10Y",
            "sourceUrl": "https://fred.stlouisfed.org/series/BAA10Y",
            "values": {month: diff(filled["BAA10Y"], month, 6) for month in grid},
        },
        {
            "id": "nfci_6m",
            "name": "芝加哥联储金融条件 6 个月变化",
            "transform": "6 个月变化（反向）",
            "direction": "inverse",
            "source": "FRED · NFCI",
            "sourceUrl": "https://fred.stlouisfed.org/series/NFCI",
            "values": {month: diff(filled["NFCI"], month, 6) for month in grid},
        },
        {
            "id": "vix_3m",
            "name": "VIX 3 个月变化",
            "transform": "3 个月变化（反向）",
            "direction": "inverse",
            "source": "FRED · VIXCLS",
            "sourceUrl": "https://fred.stlouisfed.org/series/VIXCLS",
            "values": {month: diff(filled["VIXCLS"], month, 3) for month in grid},
        },
    ]

    standardized: dict[str, dict[str, float]] = {}
    for component in component_defs:
        clean = {month: value for month, value in component["values"].items() if value is not None}
        z = rolling_zscore(clean, grid)
        sign = 1 if component["direction"] == "positive" else -1
        standardized[component["id"]] = {month: sign * value for month, value in z.items()}

    output_months = month_range(CHART_START, end_month)
    raw_composite: dict[str, float] = {}
    for month in output_months:
        values = [
            standardized[component["id"]][month]
            for component in component_defs
            if month in standardized[component["id"]]
        ]
        if len(values) >= 8:
            raw_composite[month] = sum(values) / len(values)

    composite = smooth(raw_composite, output_months)
    asset_z = rolling_zscore(filled["NASDAQCOM"], grid)
    asset = smooth(asset_z, grid)

    points: list[dict] = []
    for month in output_months:
        if month not in composite:
            continue
        points.append(
            {
                "date": month,
                "liquidity": rounded(composite[month]),
                "asset": rounded(asset.get(month)),
            }
        )

    if len(points) < 60:
        raise RuntimeError("liquidity history is too short")

    latest = points[-1]
    by_month = {point["date"]: point for point in points}
    previous = by_month.get(shift_month(latest["date"], -3))
    change = rounded(latest["liquidity"] - previous["liquidity"]) if previous else None
    level = "偏松" if latest["liquidity"] >= 0.5 else "偏紧" if latest["liquidity"] <= -0.5 else "中性"
    if change is not None and change <= -0.08:
        phase = "边际走弱"
        tone = "caution"
    elif change is not None and change >= 0.08:
        phase = "边际回升"
        tone = "up"
    elif change is not None and change < -0.02:
        phase = "小幅走弱"
        tone = "watch"
    elif change is not None and change > 0.02:
        phase = "小幅回升"
        tone = "up"
    else:
        phase = "基本持平"
        tone = "watch"

    trailing = [point for point in points if point["date"] >= shift_month(latest["date"], -59)]
    cycle_low = min(trailing, key=lambda point: point["liquidity"])

    return {
        "generatedAt": now_iso(),
        "start": points[0]["date"],
        "end": latest["date"],
        "frequency": "monthly",
        "unit": "σ",
        "method": "11 个公开分项先做滚动 60 个月标准化（截尾 ±2.5σ），等权合成后再做 3 个月 EMA 平滑。",
        "boundary": (
            "洪灏团队没有公开其“白线”的完整成分、权重和平滑参数；"
            "本图是按其公开框架构造的公开数据代理，不是原版复刻。"
        ),
        "asset": {
            "id": "nasdaq",
            "name": "纳指",
            "series": "NASDAQCOM",
            "source": "FRED · Nasdaq Composite",
            "sourceUrl": "https://fred.stlouisfed.org/series/NASDAQCOM",
        },
        "summary": {
            "latestDate": latest["date"],
            "latest": rounded(latest["liquidity"], 2),
            "threeMonthChange": rounded(change, 2),
            "status": f"{level} · {phase}",
            "tone": tone,
            "cycleLowDate": cycle_low["date"],
            "cycleLow": rounded(cycle_low["liquidity"], 2),
        },
        "components": [
            {
                "id": component["id"],
                "name": component["name"],
                "transform": component["transform"],
                "direction": component["direction"],
                "source": component["source"],
                "sourceUrl": component["sourceUrl"],
            }
            for component in component_defs
        ],
        "points": points,
    }


def run_build() -> None:
    subprocess.run([sys.executable, str(ROOT / "build_atlas.py")], check=True)


def main() -> None:
    parser = argparse.ArgumentParser(description="刷新全球流动性代理指标与历史序列")
    parser.add_argument("--no-build", action="store_true", help="只写 liquidity.json，不运行 build_atlas.py")
    args = parser.parse_args()

    try:
        payload = build_payload()
    except Exception as error:
        print(f"warn: 流动性序列取数失败，保留旧值：{error}", file=sys.stderr)
        raise SystemExit(1)

    OUTPUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    summary = payload["summary"]
    print(
        f"wrote: {OUTPUT} ({len(payload['points'])} months, "
        f"latest {summary['latestDate']} {summary['latest']:+.2f}σ, {summary['status']})"
    )

    if not args.no_build:
        run_build()


if __name__ == "__main__":
    main()
