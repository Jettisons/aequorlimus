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
import re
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
BOOK_INDEX = Path(os.environ.get("KIKO_BOOK_INDEX", "/root/.openclaw/workspace/knowledge/金融/原书/index.json"))
BOOK_REPORT_KEYS = ("2026年中策略会", "沃什", "洪灏-", "英伟达", "达利欧", "大宗商品的长波")
BOOK_QUERY_PATTERNS = (
    re.compile(r"(读过|看过|阅读过|哪些书|哪几本书|多少本书|书单|原书|书籍)"),
    re.compile(r"(藏书|书房|知识库).{0,8}(有哪些|有什么|多少|检索|查|看)"),
    re.compile(r"(检索|查|找|列).{0,6}(书|书籍|原书)"),
)
# 用户消息里出现明确的"制图指令"就立刻进拍照状态。
# 只认明确的出图动词，避免"拍照状态""制图指令"这类讨论触发。
IMAGE_REQUEST_PATTERNS = (
    re.compile(r"(生成|生图|出图|画|做|拍|来|重画|再画)[^，。！？]{0,10}(图|照片|立绘|插画|壁纸|头像|写真|自拍|一张)"),
    re.compile(r"(帮我|给我|帮忙|再|重新|去)[^，。！？]{0,8}(生成|画|拍|做|出)[^，。！？]{0,6}(图|照片|立绘|插画|壁纸|头像|一张)"),
    re.compile(r"(生图|出图|重画|再画|作图|画一张|拍一张|来一张)"),
    re.compile(r"\b(comfyui|animagine|z-image|fusal)\b", re.IGNORECASE),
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


def _env_value(path: Path, name: str) -> str | None:
    """Read one KEY=VALUE from an env file without leaking the value."""
    try:
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line.startswith("export "):
                line = line[7:]
            if line.startswith(name + "="):
                return line.split("=", 1)[1].strip().strip('"').strip("'")
    except OSError:
        return None
    return None


def account_balance(ttl: int = 600) -> dict | None:
    """DeepSeek CNY balance, cached for 10 minutes so we don't hit the API every run."""
    cache_path = PRIVATE / "balance.json"
    now = dt.datetime.now().astimezone()
    cached = None
    try:
        raw = json.loads(cache_path.read_text(encoding="utf-8"))
        if isinstance(raw, dict) and isinstance(raw.get("amount"), (int, float)):
            cached = raw
    except (OSError, ValueError):
        cached = None
    if cached is not None:
        try:
            fetched = dt.datetime.fromisoformat(str(cached.get("fetchedAt")))
            if 0 <= (now - fetched).total_seconds() < ttl:
                return {
                    "currency": cached.get("currency", "CNY"),
                    "amount": round(float(cached["amount"]), 2),
                    "updatedAt": iso(fetched),
                }
        except (ValueError, TypeError):
            pass
    key = os.environ.get("DEEPSEEK_API_KEY") or _env_value(
        Path.home() / ".openclaw" / ".env", "DEEPSEEK_API_KEY"
    )
    if key:
        request = urllib.request.Request(
            "https://api.deepseek.com/user/balance",
            headers={"Authorization": "Bearer " + key, "Accept": "application/json"},
        )
        try:
            with urllib.request.urlopen(request, timeout=5) as response:
                payload = json.loads(response.read())
            infos = payload.get("balance_infos") if isinstance(payload, dict) else None
            info = next(
                (item for item in infos or [] if isinstance(item, dict) and item.get("currency") == "CNY"),
                None,
            )
            if info is not None:
                amount = round(float(info.get("total_balance", 0)), 2)
                try:
                    cache_path.write_text(
                        json.dumps({"currency": "CNY", "amount": amount, "fetchedAt": iso(now)}, ensure_ascii=False),
                        encoding="utf-8",
                    )
                    cache_path.chmod(0o600)
                except OSError:
                    pass
                return {"currency": "CNY", "amount": amount, "updatedAt": iso(now)}
        except (OSError, ValueError, TypeError):
            pass
    if cached is not None:
        try:
            return {
                "currency": cached.get("currency", "CNY"),
                "amount": round(float(cached["amount"]), 2),
                "updatedAt": iso(dt.datetime.fromisoformat(str(cached.get("fetchedAt")))),
            }
        except (ValueError, TypeError):
            return None
    return None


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


def wants_image(text: str) -> bool:
    """True when a user message reads like an image-generation command."""
    if not text:
        return False
    meta = ("状态", "机制", "检测", "逻辑")
    if any(word in text for word in meta) and not any(
        verb in text for verb in ("生成", "生图", "出图", "画", "拍")
    ):
        return False
    return any(pattern.search(text) for pattern in IMAGE_REQUEST_PATTERNS)


def latest_user_prompt(openclaw_root: Path, agent: str) -> tuple[str | None, float | None]:
    """Return the newest user message text and its epoch-ms timestamp."""
    path = openclaw_root / "agents" / agent / "agent" / "openclaw-agent.sqlite"
    try:
        with sqlite3.connect(path.resolve().as_uri() + "?mode=ro", uri=True, timeout=2) as source:
            row = source.execute(
                "SELECT text, timestamp FROM session_transcript_fts "
                "WHERE role = 'user' AND message_id IS NOT NULL "
                "ORDER BY timestamp DESC LIMIT 1"
            ).fetchone()
    except (OSError, sqlite3.Error, ValueError):
        return None, None
    if not row:
        return None, None
    stamp = row[1] if isinstance(row[1], (int, float)) else None
    return (str(row[0]) if row[0] else None), (float(stamp) if stamp is not None else None)


def wants_book(text: str) -> bool:
    """True when a user message asks about the books Kiko has read."""
    if not text:
        return False
    return any(pattern.search(text) for pattern in BOOK_QUERY_PATTERNS)


def book_inventory() -> dict | None:
    """Summarise the indexed original-book library for the study panel."""
    try:
        raw = json.loads(BOOK_INDEX.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    if not isinstance(raw, list):
        return None
    books: dict[str, dict] = {}
    for chunk in raw:
        if not isinstance(chunk, dict):
            continue
        key = chunk.get("book")
        if not isinstance(key, str) or not key:
            continue
        entry = books.setdefault(key, {
            "key": key,
            "title": chunk.get("title") or key,
            "author": chunk.get("author") or "佚名",
            "pages": set(),
            "chunks": 0,
            "kind": "报告" if any(tag in key for tag in BOOK_REPORT_KEYS) else "书",
        })
        if isinstance(chunk.get("page"), int):
            entry["pages"].add(chunk["page"])
        entry["chunks"] += 1
    items = []
    total_pages = 0
    for entry in books.values():
        pages = len(entry["pages"]) if entry["pages"] else entry["chunks"]
        total_pages += pages
        items.append({
            "key": entry["key"],
            "title": str(entry["title"]),
            "author": str(entry["author"]),
            "pages": pages,
            "kind": entry["kind"],
        })
    if not items:
        return None
    return {
        "count": len(items),
        "bookCount": sum(1 for item in items if item["kind"] == "书"),
        "reportCount": sum(1 for item in items if item["kind"] == "报告"),
        "totalPages": total_pages,
        "items": items,
    }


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
    last_role, last_role_ms = latest_transcript_state(args.openclaw_root, args.agent)
    user_prompt, user_prompt_ms = latest_user_prompt(args.openclaw_root, args.agent)
    image_request = bool(
        wants_image(user_prompt or "")
        and user_prompt_ms is not None
        and 0 <= now.timestamp() * 1000 - user_prompt_ms <= 30 * 60 * 1000
        and last_role == "user"
    )
    working = bool(
        last_role == "user"
        and last_role_ms is not None
        and 0 <= now.timestamp() * 1000 - last_role_ms <= 30 * 60 * 1000
    )
    book_query = bool(
        working
        and user_prompt_ms is not None
        and 0 <= now.timestamp() * 1000 - user_prompt_ms <= 30 * 60 * 1000
        and wants_book(user_prompt or "")
    )
    # 文件只算“刚出图”的几分钟；任务收尾（已回复）后不再停留在照相房。
    fresh_photo = any(
        stamp and now - stamp <= dt.timedelta(minutes=5)
        for stamp in (last_photo, last_art)
    )
    recent_photo = comfy or image_request or (working and fresh_photo)
    inventory = book_inventory()
    sleep_hours = now.hour >= 23 or now.hour < 8

    if online:
        if recent_photo:
            mode = "shooting"
            status_label = "正在拍照"
            headline = "正在为你生产图片"
            if comfy or image_request:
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
        elif book_query:
            mode = "reading"
            status_label = "书房翻书"
            headline = "正在书房里翻书"
            library_total = f"{inventory['count']} 份" if inventory else "一批"
            detail = f"她刚翻开原书库的索引；书房里有 {library_total}读过的书与报告，可以检索。"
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
        "balance": account_balance(),
        "books": inventory,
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
