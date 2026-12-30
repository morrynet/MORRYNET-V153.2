# MorryNet Fullstack Installable Console — V153.6
## THE FLAT 2% RISK DECISION

The complete site **https://morrynet-5beu.zai-ai.site/** as an installable,
locally served fullstack console: Next.js 16 frontend + the complete backend
(every `/api/mnet/*` route: live book, AI signals, governance, neural, cards,
confluence, dossier, rail, portals, backtest, MT5 link) + Prisma/SQLite
persistence + the V94.0 doctrine terminal.

### Prerequisites
- **Bun 1.3+** (recommended) or **Node 20+**
- ~1.5 GB disk (dependencies + build)
- Internet **only** for `bun install` (the dependencies). Everything the
  console serves at runtime — the candle archives, the terminal, the doctrine
  datasets — rides this package.

### Install and run (Linux / macOS)
```bash
unzip MorryNet-Fullstack-Console-V153.6.zip
cd MorryNet-Fullstack-Console-V153.6
bash setup.sh          # bun install -> prisma generate -> db push -> build -> start
```
Manual equivalent:
```bash
bun install
bun x prisma generate
bun x prisma db push
bun run build
bun run start          # http://localhost:3000
```

### Install and run (Windows)
Unzip, then double-click **`setup.bat`** (it runs `setup.ps1`):
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File setup.ps1
```
Manual equivalent: `bun install`, `bun x prisma generate`,
`bun x prisma db push`, `bun run build`, `bun run start`.

### If your shell already exports DATABASE_URL
Prisma prefers an exported `DATABASE_URL` over the package `.env`, which would
point the console at another machine's database. Either unset it for the
install (`env -u DATABASE_URL bash setup.sh`) or export the package path:
```bash
export DATABASE_URL="file:../db/custom.db"
```

### The Windows one-file app (companion artifact)
`MorryNet-Offline-Setup-V153.6.zip` carries **`MorryNet-Server.exe`** — the
same backend and frontend compiled by Bun into ONE Windows x64 executable
(93 MB, zero install, zero admin, zero network). Unzip and double-click
`INSTALL-MorryNet.bat`, or run `MorryNet-Terminal.bat` portably. The compiled
server binds `http://localhost:8799`, owns its own SQLite database under
`data/`, and answers every console route this source package serves.

### Node instead of Bun
```bash
npm install
npx prisma generate && npx prisma db push
npm run build
node .next/standalone/server.js
```

### What is inside
| Path | Role |
| --- | --- |
| `src/app` | the site + every API route (the backend) |
| `src/lib/mnet` | the engine: risk, live book, AI, governance, neural, patterns |
| `prisma/schema.prisma` | the database schema (SQLite) |
| `fx-data/` | the candle archives the engine reads |
| `public/MorryNet-Terminal-V94.0.html` | the standalone doctrine terminal (all consoles) |
| `public/morrynet-v94.0-integrity-report.json` | the terminal integrity attestation |
| `bridge/` | the MT5 zero-touch bridge package (Python) |
| `scripts/` | build, packaging, integrity and ops scripts |
| `MANIFEST.json` | every file's byte size + sha256 |

### Ports
- **3000** — the console (frontend + backend)
- **8765** — the MT5 bridge (only when `bridge/morrynet_bridge.py` runs)

### Verify the install
```bash
curl -s localhost:3000/api/mnet/state | head -c 200
curl -s localhost:3000/api/mnet/offline
bash public/monitor-terminal-integrity.sh
```

### Risk doctrine (burned into every surface)
Every position risks **2% of the current balance** at its stop distance
(0.01-lot broker-minimum floor, no lot ceiling). There is **no** per-combo,
per-day or portfolio risk gating: every qualified and allowed combo has all
its positions sent to MT5 in real time.
