#!/usr/bin/env bash
# Browser regression suite. Builds the app, serves it on :4173 and runs every script at
# 390 px (light) and 1280 px (dark). Requires Playwright with Chromium.
set -e
cd "$(dirname "$0")/../.."
npm run build >/dev/null
npx vite preview --port 4173 --strictPort >/dev/null 2>&1 & PID=$!
trap 'kill $PID' EXIT
for i in $(seq 1 40); do curl -sf http://localhost:4173/index.html >/dev/null && break; sleep 0.25; done
for f in tests/e2e/*.cjs; do echo "── $f"; node "$f"; done
