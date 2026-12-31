# MorryNet — 1-CLICK AUTO INSTALL (V154.3 · true full stack)

One package. One double-click. The COMPLETE sandbox full stack installs on
your PC and runs locally — the console, every `/api/mnet` backend route,
the Prisma/SQLite database, the V154 event-driven engine auto-booting
inside the server, the candle archives and the V94.0 doctrine terminal.

## Windows (the 1-click path)
1. Unzip `MorryNet-ONE-CLICK-V154.3.zip` (right-click → Extract All).
2. Open the `MorryNet-ONE-CLICK-V154.3` folder.
3. **Double-click `INSTALL-MORRYNET.bat`.** That is the one click.
   - It first verifies EVERY file byte-for-byte (SHA256 vs the manifest).
   - Installs dependencies (internet needed ONLY for this step),
     creates the database, builds the console, starts it and opens
     `http://localhost:3000` in your browser.

Requires Node.js 20+ (https://nodejs.org) — or Bun 1.3+ if you have it.

## Linux / macOS
```bash
unzip MorryNet-ONE-CLICK-V154.3.zip
cd MorryNet-ONE-CLICK-V154.3
bash INSTALL-MORRYNET.sh
```

## Day 2+ (no rebuild)
Windows: double-click `START-MORRYNET.bat` · Linux/macOS: `bash START-MORRYNET.sh`

## What runs after install
| URL | What it is |
| --- | --- |
| `http://localhost:3000` | the full console (frontend + backend, one process) |
| `http://localhost:3000/api/mnet/state` | the live state API (the health gate) |
| `http://localhost:3000/MorryNet-Terminal-V94.0.html` | the V94.0 doctrine terminal |
| `http://localhost:3000/v154` | the V154 event-driven runtime console |
| `http://localhost:3000/api/mnet/v154/*` | the V154 runtime API routes |

## Byte-by-byte identity — how it is proven
`MANIFEST.sha256` carries the SHA256 of every packaged file. The installer
re-hashes every file on YOUR machine before installing anything and refuses
to install on any mismatch:

```
INTEGRITY CLEAN — the installed tree is byte-by-byte identical to the sandbox full stack
```

`install-report.json` records the verified count + the timestamp after install.

## The doctrine (burned into every surface)
V153.6 — THE FLAT 2% RISK DECISION: every position risks **flat 2% of the
CURRENT balance** at its stop distance (0.01 broker-minimum floor, no
ceiling) — **no per-combo and no per-day risk gating**; all qualified and
allowed combos have ALL their positions sent to MT5 in real time.

## Verify after install
```bash
curl -s localhost:3000/api/mnet/state | head -c 200   # 200 + live JSON
curl -s localhost:3000/api/mnet/v154/integrity        # the V154 runtime self-attests
```
