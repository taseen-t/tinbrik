#!/bin/sh
# Render tools/og.html to og.png (the link-preview picture). Needs the site served on :8791 (python3 -m http.server 8791).
cd "$(dirname "$0")/.." && "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars \
  --window-size=1200,630 --virtual-time-budget=4000 --screenshot="$PWD/og.png" http://localhost:8791/tools/og.html
