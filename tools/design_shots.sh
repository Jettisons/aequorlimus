#!/usr/bin/env bash
# Render Aequorlimus pages at desktop + mobile sizes for visual QA.
# Usage: tools/design_shots.sh [project_root] [out_dir]
set -euo pipefail
ROOT="${1:-$(cd "$(dirname "$0")/.." && pwd)}"
OUT="${2:-/tmp/design-shots}"
find_chrome() {
  if [ -n "${CHROME:-}" ] && [ -x "${CHROME}" ]; then echo "${CHROME}"; return; fi
  for c in     "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"     "/Applications/Chromium.app/Contents/MacOS/Chromium"     "$(command -v google-chrome || true)"     "$(command -v chromium || true)"     "$(command -v chromium-browser || true)"     "/root/.cache/ms-playwright/chromium-1259/chrome-linux64/chrome"; do
    [ -n "$c" ] && [ -x "$c" ] && { echo "$c"; return; }
  done
  return 1
}
CHROME_BIN="$(find_chrome)" || { echo "no Chrome/Chromium found; set CHROME=..." >&2; exit 1; }
PORT="${PORT:-8766}"
mkdir -p "$OUT"
(cd "$ROOT" && python3 -m http.server "$PORT" --bind 127.0.0.1 >/tmp/design-http.log 2>&1) &
SRV=$!
trap 'kill "$SRV" 2>/dev/null || true' EXIT
sleep 1
pages=("index.html" "kb/index.html" "food/index.html" "macro/index.html" "room/index.html")
for p in "${pages[@]}"; do
  [ -f "$ROOT/$p" ] || continue
  name=$(echo "$p" | sed 's#/#_#g; s#\.html$##')
  "$CHROME_BIN" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --no-proxy-server \
    --force-device-scale-factor=1 --virtual-time-budget=4000 --window-size=1280,900 \
    --screenshot="$OUT/${name}_desktop.png" "http://127.0.0.1:$PORT/$p" >/dev/null 2>&1 || true
  "$CHROME_BIN" --headless=new --no-sandbox --disable-gpu --hide-scrollbars --no-proxy-server \
    --force-device-scale-factor=1 --virtual-time-budget=4000 --window-size=390,844 \
    --screenshot="$OUT/${name}_mobile.png" "http://127.0.0.1:$PORT/$p" >/dev/null 2>&1 || true
done
ls -la "$OUT"
