#!/usr/bin/env bash
# START MorryNet — Linux / macOS (V154.3)
cd "$(cd "$(dirname "$0")" && pwd)"
[ -f .next/standalone/server.js ] || { echo "MorryNet is not built yet — run: bash INSTALL-MORRYNET.sh"; exit 1; }
printf 'DATABASE_URL=file:%s/db/custom.db\n' "$(pwd)" > .env
if command -v bun >/dev/null 2>&1; then nohup env NODE_ENV=production PORT=3000 bun .next/standalone/server.js > server.log 2>&1 &
else nohup env NODE_ENV=production PORT=3000 node .next/standalone/server.js > server.log 2>&1 & fi
echo $! > .morrynet.pid
echo "MorryNet starting on http://localhost:3000 (log: server.log)"
( xdg-open http://localhost:3000 >/dev/null 2>&1 || open http://localhost:3000 >/dev/null 2>&1 || true )
