"""ECS-only room telemetry and private, daily OpenClaw journal."""

import argparse
import contextlib
import datetime as dt
import json
import os
from pathlib import Path
import re
import socket
import sqlite3
import sys
from zoneinfo import ZoneInfo


ZONE = ZoneInfo("Asia/Shanghai")
PRIVATE = Path("/var/lib/kiko-room")
FAMILIES = {
    "exec": "运行任务", "write": "编辑文档", "edit": "编辑文档",
    "web_search": "查阅资料", "web_fetch": "查阅资料", "sessions_search": "查阅资料",
    "read": "查阅资料", "view_image": "查看图像", "image_generate": "生成图片",
    "message": "消息处理",
}


def read_state(path):
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def score(value):
    return round(100 * value, 2) if type(value) in (float, int) and 0 <= value <= 1 else None


def probe_tunnel(port):
    if not port:
        return "unknown"
    try:
        with socket.create_connection(("127.0.0.1", port), timeout=2) as stream:
            stream.settimeout(2)
            with stream.makefile("rb") as banner:
                return "up" if banner.readline(256).startswith(b"SSH-") else "down"
    except OSError:
        return "down"


def open_archive(directory):
    directory.mkdir(parents=True, exist_ok=True, mode=0o700)
    if directory.is_symlink() or directory.stat().st_mode & 0o077:
        raise PermissionError("journal directory must be private")
    path = directory / "journal.sqlite3"
    handle = os.open(path, os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW, 0o600)
    os.fchmod(handle, 0o600)
    os.close(handle)
    return sqlite3.connect(path, timeout=3)


def bounds(day):
    start = dt.datetime.combine(day, dt.time.min, ZONE)
    return int(start.timestamp() * 1000), int((start + dt.timedelta(days=1)).timestamp() * 1000)


def init_archive(archive):
    archive.executescript("""
      CREATE TABLE IF NOT EXISTS messages (
        session TEXT, message TEXT, stamp INTEGER, role TEXT, body TEXT,
        PRIMARY KEY(session,message));
      CREATE INDEX IF NOT EXISTS messages_by_time ON messages(stamp);
      CREATE TABLE IF NOT EXISTS work (
        stamp INTEGER, tool TEXT, calls INTEGER, PRIMARY KEY(stamp,tool));
      CREATE TABLE IF NOT EXISTS usage (
        day TEXT PRIMARY KEY, total INTEGER, input INTEGER, output INTEGER, cached INTEGER);
      CREATE TABLE IF NOT EXISTS observations (
        stamp INTEGER PRIMARY KEY, mode TEXT, tunnel TEXT);
    """)


def ingest(source, archive, day):
    lower, upper = bounds(day)
    limits = (lower, upper)
    totals = source.execute("""
      SELECT COALESCE(SUM(total_tokens),0), COALESCE(SUM(input),0), COALESCE(SUM(output),0),
             COALESCE(SUM(cache_read+cache_write),0)
        FROM session_usage_quarters WHERE quarter_time>=? AND quarter_time<?
    """, limits).fetchone()
    archive.execute("INSERT OR REPLACE INTO usage VALUES(?,?,?,?,?)", (day.isoformat(), *map(int, totals)))
    archive.executemany("INSERT OR REPLACE INTO work VALUES(?,?,?)", source.execute("""
      SELECT quarter_time,tool,SUM(calls) FROM session_usage_tools
       WHERE quarter_time>=? AND quarter_time<? GROUP BY quarter_time,tool
    """, limits))
    archive.executemany("INSERT OR REPLACE INTO messages VALUES(?,?,?,?,?)", source.execute("""
      SELECT session_id,message_id,CAST(timestamp AS INTEGER),role,text FROM session_transcript_fts
       WHERE CAST(timestamp AS INTEGER)>=? AND CAST(timestamp AS INTEGER)<?
         AND role IN ('user','assistant') AND message_id IS NOT NULL AND length(text)>0
    """, limits))


def daily_summary(archive, day):
    key = day.isoformat()
    totals = archive.execute("SELECT total,input,output,cached FROM usage WHERE day=?", (key,)).fetchone()
    if totals is None:
        return None
    limits = bounds(day)
    periods = {}
    for stamp, tool, calls in archive.execute("SELECT stamp,tool,calls FROM work WHERE stamp>=? AND stamp<? ORDER BY stamp DESC", limits):
        family = FAMILIES.get(tool, "其他工作")
        period = periods.setdefault(stamp, {})
        period[family] = period.get(family, 0) + calls
    events = [{"time": dt.datetime.fromtimestamp(stamp / 1000, ZONE).strftime("%H:%M"),
               "items": [{"kind": family, "count": calls} for family, calls in sorted(groups.items())]}
              for stamp, groups in periods.items()]
    messages = archive.execute("SELECT COUNT(*) FROM messages WHERE stamp>=? AND stamp<?", limits).fetchone()[0]
    return {"day": key, "total": totals[0], "input": totals[1], "output": totals[2], "cache": totals[3],
            "messages": messages, "recentWork": events[:6]}


def collect(root, directory, agent, port, mode, now):
    day = now.astimezone(ZONE).date()
    state_dir = root / "workspace" / "state"
    relationship, mood = (read_state(state_dir / file) for file in ("relationship.json", "mood.json"))
    feeling = mood.get("mood")
    tunnel = probe_tunnel(port)
    stats = {"affection": score(relationship.get("affection")), "trust": score(relationship.get("trust")),
             "energy": score(mood.get("energy")),
             "mood": feeling if isinstance(feeling, str) and re.fullmatch(r"[\u3400-\u9fff]{1,8}", feeling) else None,
             "tunnel": tunnel, "usage": None, "ledgerFresh": False, "lastTunnelChange": None}
    try:
        with contextlib.closing(open_archive(directory)) as archive:
            init_archive(archive)
            with archive:
                last = archive.execute("SELECT mode,tunnel FROM observations ORDER BY stamp DESC LIMIT 1").fetchone()
                if last != (mode, tunnel):
                    archive.execute("INSERT OR REPLACE INTO observations VALUES(?,?,?)", (int(now.timestamp()*1000), mode, tunnel))
            previous = archive.execute("SELECT MAX(stamp) FROM observations WHERE tunnel!=?", (tunnel,)).fetchone()[0]
            since = archive.execute("SELECT MIN(stamp) FROM observations WHERE stamp>?", (previous or 0,)).fetchone()[0]
            if since:
                stats["lastTunnelChange"] = dt.datetime.fromtimestamp(since / 1000, ZONE).isoformat(timespec="seconds")
            path = root / "agents" / agent / "agent" / "openclaw-agent.sqlite"
            try:
                with contextlib.closing(sqlite3.connect(path.resolve().as_uri() + "?mode=ro", uri=True, timeout=2)) as source:
                    source.execute("BEGIN")
                    latest = archive.execute("SELECT MAX(day) FROM usage").fetchone()[0]
                    first = min(day - dt.timedelta(days=1), dt.date.fromisoformat(latest)) if latest else day - dt.timedelta(days=1)
                    with archive:
                        while first <= day:
                            ingest(source, archive, first)
                            first += dt.timedelta(days=1)
                stats["ledgerFresh"] = True
            except (OSError, sqlite3.Error, ValueError) as error:
                print("room journal: source unavailable (" + type(error).__name__ + ")", file=sys.stderr)
            stats["usage"] = daily_summary(archive, day)
    except (OSError, sqlite3.Error) as error:
        print("room journal: archive unavailable (" + type(error).__name__ + ")", file=sys.stderr)
    return stats


def export(directory, day):
    path = (directory / "journal.sqlite3").resolve()
    with contextlib.closing(sqlite3.connect(path.as_uri() + "?mode=ro", uri=True)) as archive:
        summary = daily_summary(archive, day)
        if summary is None:
            raise SystemExit("该日尚无归档")
        limits = bounds(day)
        def entries(sql, fields):
            return [dict(zip(fields, row)) for row in archive.execute(sql, limits)]
        return {"format": "kiko-private-journal-v1", "day": day.isoformat(), "usage": summary,
                "messages": entries("SELECT stamp,session,role,body FROM messages WHERE stamp>=? AND stamp<? ORDER BY stamp",
                                    ("stamp", "session", "role", "text")),
                "work": entries("SELECT stamp,tool,calls FROM work WHERE stamp>=? AND stamp<? ORDER BY stamp,tool",
                                ("stamp", "tool", "count")),
                "changes": entries("SELECT stamp,mode,tunnel FROM observations WHERE stamp>=? AND stamp<? ORDER BY stamp",
                                   ("stamp", "mode", "tunnel"))}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="通过 SSH 导出 Kiko 的私人日记，不写入网站")
    parser.add_argument("--date", type=dt.date.fromisoformat, default=dt.datetime.now(ZONE).date())
    parser.add_argument("--journal-dir", type=Path, default=PRIVATE)
    options = parser.parse_args()
    json.dump(export(options.journal_dir, options.date), sys.stdout, ensure_ascii=False)
