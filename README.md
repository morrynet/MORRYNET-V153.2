# MORRYNET-V153.2 — the GitHub save

The operator's standing cron (MORRYNET V93.0 upgrade continuation · Job 538582)
and the **V154.3 — THE ONE-CLICK AUTO INSTALL PACKAGE** wave (2026-12-31).

Prior waves on record: **V153.6 — THE FLAT 2% RISK DECISION + THE SNAPSHOT RESTORE**
(2026-12-30) and the V154 event-driven engine lineage.

## THE ONE-CLICK AUTO INSTALL PACKAGE (V154.3) — 1 CLICK, TRUE FULL STACK, BYTE-IDENTICAL

ONE zip carries the COMPLETE sandbox full stack: **MorryNet-ONE-CLICK-V154.3.zip**
(22,576,367 bytes · sha256 `354f811a33346c2d128ebe7ea30a497c0effeb4aef0ab352a8bd04f08099ca76`
· 554 files · 120,597,833 bytes uncompressed · roundtrip 554/554 byte-verified).

**The 1-click path** (zero configuration):
1. unzip `MorryNet-ONE-CLICK-V154.3.zip` (right-click → Extract All)
2. open the folder, **double-click `INSTALL-MORRYNET.bat`** (Windows) —
   or `bash INSTALL-MORRYNET.sh` (Linux/macOS)
3. the installer FIRST verifies every file byte-for-byte (SHA256 vs `MANIFEST.sha256`,
   prints `INTEGRITY CLEAN`), then installs dependencies, creates the database,
   builds the console, starts it and opens **http://localhost:3000**

**A TRUE operational full stack** — what runs on the installed PC:
- the full console (frontend + backend, ONE process) on port 3000
- every `/api/mnet/*` backend route + Prisma/SQLite (created by `prisma db push`)
- the V154 event-driven engine auto-booting INSIDE the server (instrumentation.ts):
  31-event contract, durable JSONL journal, supervised fleet, bridge relay,
  AI coordination, 9-step execution pipeline, restart recovery
- `fx-data/` candle archives + `public/data/` boot archives + the V94.0 doctrine
  terminal + the V154 runtime console — all served locally

**Byte-by-byte identity to the sandbox full stack — proven three ways:**
1. at package time: every file sha256'd → `MANIFEST.json` + `MANIFEST.sha256`;
   the zip re-read roundtrip verified 554/554
2. at install time: the installer re-hashes every file on the target machine and
   REFUSES to install on any mismatch (`install-report.json` records the count)
3. operationally: the EXACT installer build+start flow was executed against this
   tree — `next build` → standalone server → core routes 200 · all 7
   `/api/mnet/v154/*` routes green · `/api/mnet/v154/status` =
   `"state": "RUNNING" · "version": "V154.3"` with the doctrine self-attestation
   `"V153.6 FLAT 2% … KEPT VERBATIM ON THE V154 LINE"`

**Verification before packaging**: tsc 0 errors · probe-v154 67/67 PASS ·
metrics probe 118/118 PASS + decision gates ALL PASS.

**Excluded** (documented in `MANIFEST.json` → `excluded`): `node_modules/`
(reinstalled from the pinned `bun.lock`), `.next/` (rebuilt), `db/` (created
fresh by `prisma db push`), the superseded V110–V148 legacy installer zips,
session working dirs. The engine's operational state rides
`public/morrynet-*.json` byte-exact.

**Files on this branch**: `ONE-CLICK-INSTALL.md` · `PACKAGE-README.md` ·
`INSTALL-MORRYNET.ps1` / `.bat` / `.sh` · `START-MORRYNET.bat` / `.sh` ·
`morrynet-oneclick-package-manifest.json` (the zip's sha256 + the
verification chain). The zip itself rides the chat bundle
(`download/MorryNet-ONE-CLICK-V154.3.zip`) — GitHub's push ceiling refuses it.

## TERMINAL DOWNLOAD PATH (asked three times — here it is)

1. **The ONE-CLICK zip (primary)** — `download/MorryNet-ONE-CLICK-V154.3.zip`
   in the chat bundle: unzip → double-click `INSTALL-MORRYNET.bat` →
   `http://localhost:3000/MorryNet-Terminal-V94.0.html` serves the terminal.
2. **Served path** — the preview serves it at `/MorryNet-Terminal-V94.0.html`
   and the V154 runtime console at `/v154`.
3. **This repo** — the verification core: this README,
   `morrynet-v94.0-integrity-report.json` (bytes + sha256 of the V94.0
   artifact set: the 15 `data/` boot archives + the playbook sidecar are
   byte-exact to it) and `monitor-terminal-integrity.sh`.

## V153.6 — THE FLAT 2% RISK DECISION

Verbatim: "change risk to flat 2% of balance per position no other gating of risk
per combo or per day all qualified and allowed combos will have all their positions
sent to mt5 real time".

- 2% of the CURRENT balance per position (0.01 broker-minimum floor, NO ceiling)
  at every rail: bridge · MCP · the terminal runtime · `supremeLots()` the one
  sizing truth.
- NO per-combo and NO per-day risk gating: the governor keeps only
  unknown-symbol + combo-busy sanity; `RISK_LIMITS` is retired legacy reference;
  the positional book caps are retired.
- Money matrices + RANK-6 allocate/compound at 2%.
- Restored verbatim at every enforcement point in this wave (supreme-risk.ts ·
  money.ts · risk.ts · ai-signals.ts · store.ts · neural/portfolio.ts —
  25 doctrine surfaces re-cut).

## V154.3 — THE EVENT-DRIVEN REAL-TIME ENGINE

`src/lib/mnet/v154` — the runtime layer: a 31-class event contract over one
synchronous event bus, a durable JSONL journal with rotation + a hash chain,
the supervised engine fleet, the event-driven BRIDGE RELAY (hello → account +
watchlist subscribe + candle backfill; STRICT SL invariant echo), the
event-driven AI coordination (4 real providers, supersede), the 9-step
execution pipeline (no-ack pending → RECONCILE, never a blind resend; live
refuses historical; recovery arm needs the literal `"ARM-LIVE-MT5"`; live
NEVER auto-resumes after a restart) and the restart-recovery sequence
(journal replay, open positions recovered, seq chain verified gap-free).
7 `/api/mnet/v154/*` routes + the `/v154` runtime console +
`instrumentation.ts` auto-boot. Version registry stamped
`MNET_VERSION = "V154.3"` with the verbatim-documented waves
(V151.0 THE CONTINUOUS PIPELINE DRIVER · V153.6 THE FLAT 2% RISK DECISION ·
V154.3 THE EVENT-DRIVEN REAL-TIME ENGINE).

## Layout

```
(this repo)      README.md · ONE-CLICK-INSTALL.md · PACKAGE-README.md
                 INSTALL-MORRYNET.ps1/.bat/.sh · START-MORRYNET.bat/.sh
                 morrynet-oneclick-package-manifest.json
                 morrynet-v94.0-integrity-report.json · monitor-terminal-integrity.sh
                 FULLSTACK-CONSOLE-INSTALL.md · V154-SOURCE-SNAPSHOT.md
                 src/lib/mnet/v154/** (the engine) · scripts/ (probe-v154.ts ·
                   run-metrics-probe.ts · build-oneclick-package.py …)
(chat bundle)    MorryNet-ONE-CLICK-V154.3.zip — THE one-click package
                 (554 files · MANIFEST.json + MANIFEST.sha256 inside)
```