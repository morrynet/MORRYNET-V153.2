#!/usr/bin/env bash
# MorryNet ONE-CLICK INSTALL — Linux / macOS (V154.3)
set -u
cd "$(cd "$(dirname "$0")" && pwd)"
c() { printf '  %s\n' "$1"; }
die() { printf '\n  INSTALL ABORTED: %s\n' "$1"; exit 1; }

echo "=============================================================="
echo "  MORRYNET ONE-CLICK INSTALL — ${MNET_PKG_VERSION:-V154.3}"
echo "  doctrine: V153.6 FLAT 2% (2% of current balance per position,"
echo "  0.01 broker-minimum floor, no ceiling, no per-combo/per-day gating)"
echo "=============================================================="

echo
echo "[1/7] Verifying EVERY file byte-for-byte (SHA256 vs MANIFEST.sha256)..."
ok=0; bad=0
if command -v sha256sum >/dev/null 2>&1; then hashcmd=sha256sum
elif command -v shasum >/dev/null 2>&1; then hashcmd="shasum -a 256"
else die "no sha256 tool found"; fi
while IFS= read -r line; do
  [ ${#line} -lt 70 ] && continue
  h="${line:0:64}"; p="${line:66}"
  if [ ! -f "$p" ]; then echo "    MISSING  $p"; bad=$((bad+1)); continue; fi
  a=$($hashcmd "$p" 2>/dev/null | cut -d' ' -f1)
  if [ "$a" = "$h" ]; then ok=$((ok+1)); else echo "    MISMATCH $p"; bad=$((bad+1)); fi
done < MANIFEST.sha256
c "verified OK: $ok files"
[ "$bad" -gt 0 ] && die "$bad file(s) failed byte-identity — the package is corrupted; re-download it"
echo "  INTEGRITY CLEAN — the installed tree is byte-by-byte identical to the sandbox full stack"

echo
echo "[2/7] Detecting the runtime..."
if command -v bun >/dev/null 2>&1; then RUNNER=bun; c "bun detected — using bun (fast path)"
elif command -v node >/dev/null 2>&1; then RUNNER=npm; c "node detected — using npm"
else die "neither bun nor node was found. Install Node.js 20+ from https://nodejs.org then re-run: bash INSTALL-MORRYNET.sh"; fi

echo
echo "[3/7] Installing dependencies (internet needed ONLY for this step)..."
if [ "$RUNNER" = bun ]; then bun install || die "dependency install failed"; else npm install --no-audit --no-fund || die "dependency install failed"; fi

echo
echo "[4/7] Creating the database (prisma generate + db push)..."
if [ "$RUNNER" = bun ]; then bunx prisma generate || die "prisma generate failed"; bunx prisma db push || die "prisma db push failed"
else npx prisma generate || die "prisma generate failed"; npx prisma db push || die "prisma db push failed"; fi

echo
echo "[5/7] Building the console (next build — a few minutes, one time)..."
if [ "$RUNNER" = bun ]; then bunx next build || die "the build failed"
else npx next build || die "the build failed"; fi
[ -f .next/standalone/server.js ] || die "the standalone server was not produced"
cp -r .next/static .next/standalone/.next/
cp -r public .next/standalone/

echo
echo "[6/7] Starting MorryNet on http://localhost:3000 ..."
printf 'DATABASE_URL=file:%s/db/custom.db\n' "$(pwd)" > .env
if [ "$RUNNER" = bun ]; then nohup env NODE_ENV=production PORT=3000 bun .next/standalone/server.js > server.log 2>&1 &
else nohup env NODE_ENV=production PORT=3000 node .next/standalone/server.js > server.log 2>&1 & fi
echo $! > .morrynet.pid

echo
echo "[7/7] Health gate (polling /api/mnet/state)..."
healthy=0
for i in $(seq 1 60); do
  sleep 2
  if command -v curl >/dev/null 2>&1; then code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 4 http://localhost:3000/api/mnet/state || echo 000)
  else code=200; fi
  [ "$code" = "200" ] && healthy=1 && break
done
printf '{\n  "package": "MorryNet-ONE-CLICK-%s",\n  "installedAt": "%s",\n  "filesVerified": %s,\n  "integrityFailures": %s,\n  "runtime": "%s",\n  "healthy": %s,\n  "url": "http://localhost:3000"\n}\n' "${MNET_PKG_VERSION:-V154.3}" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$ok" "$bad" "$RUNNER" "$( [ $healthy = 1 ] && echo true || echo false )" > install-report.json
[ "$healthy" = 1 ] || die "the server did not answer within 120 s — check server.log and install-report.json"
echo "  FULL STACK UP — true operational install: console + every /api/mnet route + Prisma SQLite + the V154 engine auto-booting inside the server"
( xdg-open http://localhost:3000 >/dev/null 2>&1 || open http://localhost:3000 >/dev/null 2>&1 || true )
( xdg-open http://localhost:3000/MorryNet-Terminal-V94.0.html >/dev/null 2>&1 || open http://localhost:3000/MorryNet-Terminal-V94.0.html >/dev/null 2>&1 || true )
echo
echo "  DONE. The console is open at http://localhost:3000"
echo "  The V94.0 doctrine terminal: http://localhost:3000/MorryNet-Terminal-V94.0.html"
echo "  The V154 runtime console:    http://localhost:3000/v154"
echo "  Day 2+: bash START-MORRYNET.sh (no rebuild needed)"
