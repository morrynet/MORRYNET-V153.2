# MorryNet-ONE-CLICK-V154.3 — PACKAGE MANIFEST & DOCTRINE

**Package**: MorryNet ONE-CLICK AUTO INSTALL — the complete sandbox full
stack, packaged as ONE zip, installed by ONE double-click, verified
byte-by-byte on the target machine before anything runs.

**Version lineage in this package**
| Layer | Version | What |
| --- | --- | --- |
| Engine runtime | V154.3 | THE EVENT-DRIVEN REAL-TIME ENGINE (src/lib/mnet/v154): 31-event contract, durable JSONL journal, supervised fleet, bridge relay, AI coordination, 9-step execution pipeline, restart recovery — auto-boots inside the console's server process via instrumentation.ts |
| Risk doctrine | V153.6 | THE FLAT 2% RISK DECISION — flat 2% of the CURRENT balance per position (0.01 broker-minimum floor, no ceiling), NO per-combo / per-day gating, all qualified combos send all positions to MT5 in real time; supremeLots() is the one sizing truth |
| Driver | V151.0 | THE CONTINUOUS PIPELINE DRIVER — no idle processes: pipeline → moneygate → continuous, always |
| Version line | V142.0 base | THE HONEST BROKER BOOK — the honest book doctrine carried forward |

**Verified before packaging** (this sandbox tree):
- `bun x tsc --noEmit` — 0 errors
- `scripts/probe-v154.ts` — 67/67 PASS (13 sections)
- `scripts/run-metrics-probe.ts` — 118/118 PASS + decision gates ALL PASS
- the EXACT installer build+start flow executed: `next build` → standalone
  server → every core route 200 · all 7 `/api/mnet/v154/*` routes green
  (control correctly 405 on GET) → `/api/mnet/v154/status`:
  `"state": "RUNNING" · "version": "V154.3" · doctrine V153.6 FLAT 2% KEPT VERBATIM`

**What is inside** (every file listed in `MANIFEST.json` with bytes + sha256)
| Path | Role |
| --- | --- |
| `src/` | the full stack: 18-console frontend + every `/api/mnet/*` backend route + `src/lib/mnet` engine + `src/lib/mnet/v154` runtime |
| `prisma/` | the database schema (SQLite) |
| `public/` | the V94.0 doctrine terminal + `data/` (the 15 boot archives) + the V154 runtime console + every artifact the console serves |
| `fx-data/` | the real candle archives the engine reads (resolved via `process.cwd()`) |
| `bridge/` | the MT5 zero-touch bridge package (Python) |
| `scripts/` | build, probe, packaging and ops scripts (probe-v154.ts · run-metrics-probe.ts · …) |
| `INSTALL-MORRYNET.*` | the one-click installers |
| `MANIFEST.json` / `MANIFEST.sha256` | the byte-identity attestation |

**Excluded from the package** (and why): see `MANIFEST.json` → `excluded`.
The database is created fresh by `prisma db push` on install; the engine's
operational state rides `public/morrynet-*.json` byte-exact.

**Ports**: 3000 — the console (frontend + backend, one process).
**Internet**: needed ONLY for the dependency install step; everything the
console serves at runtime — archives, terminal, doctrine datasets — rides
this package.
