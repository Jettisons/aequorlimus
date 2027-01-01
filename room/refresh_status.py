#!/usr/bin/env python3
"""Write a public OpenClaw room snapshot from the local OpenClaw CLI.

Run this on the ECS host where OpenClaw is installed. It reads only status,
session metadata and media mtimes; it never exposes gateway tokens.
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
from pathlib import Path
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import urllib.request

from room_journal import PRIVATE, collect


ROOT = Path(__file__).resolve().parent
DEFAULT_OUT = ROOT / "status.json"
DEFAULT_MEDIA_DIRS = (
    "/root/.openclaw/media",
    "/root/.openclaw/delivery-queue-media",
)
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".heic"}
ART_MEDIA_DIRS = (
    "/root/.openclaw/workspace/memory/assets",
    "/root/.openclaw/workspace/images",
)


def run_json(command: list[str], timeout: int = 25) -> dict:
    env = dict(os.environ)
    env.setdefault("NO_COLOR", "1")
    process = subprocess.run(
        command,
        capture_output=True,
        text=True,
        timeout=timeout,
        check=False,
        env=env,
    )
    if process.returncode != 0:
        detail = (process.stderr or process.stdout or "").strip().splitlines()
        raise RuntimeError(detail[-1] if detail else f"exit {process.returncode}")
    payload = json.loads(process.stdout)
    if not isinstance(payload, dict):
        raise RuntimeError("CLI did not return a JSON object")
    return payload


def comfy_busy(timeout: float = 1.5) -> bool:
    """True while the local ComfyUI queue still has a running job."""
    url = os.environ.get("KIKO_COMFY_URL", "http://127.0.0.1:8188/queue")
    try:
        with urllib.request.urlopen(url, timeout=timeout) as response:
            payload = json.loads(response.read())
    except (OSError, ValueError):
        return False
    running = payload.get("queue_running") if isinstance(payload, dict) else None
    return isinstance(running, list) and len(running) > 0


def media_stats(directories: list[str]) -> tuple[int, int, dt.datetime | None]:
    now = dt.datetime.now().astimezone()
    today = now.date()
    total = 0
    today_count = 0
    latest: dt.datetime | None = None
    for directory in directories:
        base = Path(directory)
        if not base.is_dir():
            continue
        for root, _, files in os.walk(base):
            for name in files:
                if Path(name).suffix.lower() not in IMAGE_EXTS:
                    continue
                path = Path(root) / name
                try:
                    mtime = dt.datetime.fromtimestamp(path.stat().st_mtime).astimezone()
                except OSError:
                    continue
                total += 1
                if mtime.date() == today:
                    today_count += 1
                if latest is None or mtime > latest:
                    latest = mtime
    return today_count, total, latest


def iso(value: dt.datetime | None) -> str | None:
    return value.isoformat(timespec="seconds") if value else None


def latest_transcript_state(openclaw_root: Path, agent: str) -> tuple[str | None, float | None]:
    """Return the role and epoch-ms timestamp of the newest user/assistant message."""
    path = openclaw_root / "agents" / agent / "agent" / "openclaw-agent.sqlite"
    try:
        with sqlite3.connect(path.resolve().as_uri() + "?mode=ro", uri=True, timeout=2) as source:
            row = source.execute(
                "SELECT role, timestamp FROM session_transcript_fts "
                "WHERE role IN ('user', 'assistant') AND message_id IS NOT NULL "
                "ORDER BY timestamp DESC LIMIT 1"
            ).fetchone()
    except (OSError, sqlite3.Error, ValueError):
        return None, None
    if not row or not isinstance(row[1], (int, float)):
        return None, None
    return str(row[0]), float(row[1])


def build_snapshot(args: argparse.Namespace) -> dict:
    now = dt.datetime.now().astimezone()
    openclaw = args.openclaw or shutil.which("openclaw") or "/usr/bin/openclaw"

    status: dict = {}
    sessions: dict = {}
    errors: list[str] = []
    try:
        status = run_json([openclaw, "status", "--json"])
    except (OSError, ValueError, RuntimeError, subprocess.TimeoutExpired):
        errors.append("status_unavailable")
    try:
        sessions = run_json([
            openclaw,
            "sessions",
            "--agent",
            args.agent,
            "--json",
            "--limit",
            "10",
        ])
    except (OSError, ValueError, RuntimeError, subprocess.TimeoutExpired):
        errors.append("sessions_unavailable")

    gateway = status.get("gateway") if isinstance(status.get("gateway"), dict) else {}
    online = bool(gateway.get("reachable"))

    rows = sessions.get("sessions") if isinstance(sessions.get("sessions"), list) else []
    latest_row = None
    latest_ms = 0
    for row in rows:
        if not isinstance(row, dict):
            continue
        updated = row.get("updatedAt")
        if isinstance(updated, (int, float)) and updated > latest_ms:
            latest_ms = updated
            latest_row = row

    last_activity = None
    if latest_ms:
        last_activity = dt.datetime.fromtimestamp(latest_ms / 1000, tz=now.tzinfo)

    session_count = None
    sessions_summary = status.get("sessions") if isinstance(status.get("sessions"), dict) else {}
    if isinstance(sessions_summary.get("count"), int):
        session_count = sessions_summary["count"]
    elif isinstance(sessions.get("totalCount"), int):
        session_count = sessions["totalCount"]

    model = None
    if latest_row and latest_row.get("model"):
        model = str(latest_row["model"])

    photos_today, photos_total, last_photo = media_stats(args.media_dirs)

    comfy = comfy_busy()
    _, _, last_art = media_stats(list(ART_MEDIA_DIRS))
    recent_photo = comfy or any(
        stamp and now - stamp <= dt.timedelta(minutes=15)
        for stamp in (last_photo, last_art)
    )
    last_role, last_role_ms = latest_transcript_state(args.openclaw_root, args.agent)
    working = bool(
        last_role == "user"
        and last_role_ms is not None
        and 0 <= now.timestamp() * 1000 - last_role_ms <= 30 * 60 * 1000
    )
    sleep_hours = now.hour >= 23 or now.hour < 8

    if online:
        if recent_photo:
            mode = "shooting"
            status_label = "正在拍照"
            headline = "正在为你生产图片"
            if comfy:
                detail = "她在照相房里布光、按快门，这一张马上就好。"
            elif photos_today:
                detail = (
                    f"今天已经出了 {photos_today} 张照片。"
                    "布光、按快门、整理成片，她都在小屋里完成。"
                )
            else:
                detail = "布好光、按下快门，再把照片整理进今天的相册。"
        elif sleep_hours:
            mode = "sleep"
            status_label = "夜间休眠"
            headline = "熄灯了，她在卧室睡着"
            detail = "北京时间 23:00–08:00 是小屋的休息时间；灯留了一盏，明早见。"
        elif working:
            mode = "research"
            status_label = "查阅资料"
            headline = "正在电脑房查阅资料"
            detail = "上一条消息还在处理中；电脑屏幕亮着，她在电脑前专注工作。"
        else:
            mode = "idle"
            status_label = "待机中"
            headline = "小屋收拾好了，在等你派活"
            detail = "任务已经做完，她在门廊待命；有新任务，她就会去忙。"
    else:
        mode = "offline"
        status_label = "离线休息"
        headline = "小屋暂时熄灯了"
        detail = "OpenClaw 网关没有响应；灯重新亮起后会自动恢复。"

    return {
        "schemaVersion": 1,
        "assistant": "OpenClaw",
        "updatedAt": iso(now),
        "online": online,
        "gateway": "online" if online else "offline",
        "mode": mode,
        "statusLabel": status_label,
        "headline": headline,
        "detail": detail,
        "photosToday": photos_today,
        "photosTotal": photos_total,
        "lastPhotoAt": iso(last_photo),
        "lastActivityAt": iso(last_activity),
        "sessionCount": session_count,
        "model": model or "—",
        "telemetry": collect(args.openclaw_root, args.journal_dir, args.agent, args.tunnel_port, mode, now),
        "errors": errors,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="生成 OpenClaw 小屋的公开状态快照")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT, help="输出 JSON 路径")
    parser.add_argument(
        "--media-dir",
        action="append",
        dest="media_dirs",
        default=None,
        help="统计图片数量的目录，可重复指定",
    )
    parser.add_argument("--agent", default="main", help="OpenClaw agent id")
    parser.add_argument("--openclaw-root", type=Path, default=Path.home() / ".openclaw")
    parser.add_argument("--journal-dir", type=Path, default=PRIVATE)
    parser.add_argument("--tunnel-port", type=int, default=0, help="本机反向转发的 SSH 服务端口；0 表示未配置")
    parser.add_argument("--openclaw", default=None, help="openclaw 可执行文件路径")
    args = parser.parse_args()
    args.media_dirs = args.media_dirs or list(DEFAULT_MEDIA_DIRS)

    payload = build_snapshot(args)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=args.out.parent, delete=False) as temporary:
        json.dump(payload, temporary, ensure_ascii=False)
        temporary.write("\n")
    os.chmod(temporary.name, 0o644)
    os.replace(temporary.name, args.out)
    print(
        f"wrote {args.out}: online={payload['online']} mode={payload['mode']} "
        f"today={payload['photosToday']} total={payload['photosTotal']}"
    )
    if payload["errors"]:
        print("warn: " + "; ".join(payload["errors"]), file=sys.stderr)


if __name__ == "__main__":
    main()
