#!/usr/bin/env python3
"""Refresh the room snapshot as soon as a message changes the transcript.

Polls the newest user/assistant row in the OpenClaw transcript DB every couple
of seconds and reruns refresh_status.py on change, so the page reflects a new
message within seconds instead of waiting for the per-minute cron tick.
The cron job stays as the fallback for clock-based transitions (sleep, idle).
"""

from __future__ import annotations

import argparse
import fcntl
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
from refresh_status import latest_transcript_state  # noqa: E402


def main() -> None:
    parser = argparse.ArgumentParser(description="监听对话变化并即时刷新小屋状态")
    parser.add_argument("--agent", default="main")
    parser.add_argument("--openclaw-root", type=Path, default=Path.home() / ".openclaw")
    parser.add_argument("--out", type=Path, default=ROOT / "status.json")
    parser.add_argument("--tunnel-port", type=int, default=0)
    parser.add_argument("--lock", type=Path, default=Path("/run/lock/kiko-room.lock"))
    parser.add_argument("--interval", type=float, default=2.0)
    args = parser.parse_args()

    seen = latest_transcript_state(args.openclaw_root, args.agent)
    while True:
        time.sleep(args.interval)
        state = latest_transcript_state(args.openclaw_root, args.agent)
        if state == seen:
            continue
        seen = state
        with open(args.lock, "w") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX)
            subprocess.run(
                [
                    sys.executable,
                    str(ROOT / "refresh_status.py"),
                    "--agent",
                    args.agent,
                    "--openclaw-root",
                    str(args.openclaw_root),
                    "--out",
                    str(args.out),
                    "--tunnel-port",
                    str(args.tunnel_port),
                ],
                check=False,
            )


if __name__ == "__main__":
    main()
