# MORRYNET-V153.2 — the GitHub save

Created by the operator, filled by the V94.0 UPGRADE CONTINUATION job
(2026-12-29 01:00 +08:00 · Job 538582 · MORRYNET V93.0 upgrade continuation).

The chat sandbox was recycled: the Next.js source tree (`src/`) was not retained.
What survived — and what this repo therefore carries — is the **chat-pushable core**:
every artifact needed to download, verify, study and restore the terminal,
documented file-by-file in `WORKSPACE-MANIFEST.md` (size + sha256 per source file
of the V153.2 tree).

## TERMINAL DOWNLOAD PATH (the operator asked three times — here it is)

1. **Chat bundle (primary)** — the chat attachment `download/MorryNet-Terminal-V94.0.html` (3.83 MB, self-contained — this session's credentials cannot push files that large through the GitHub API, so the chat bundle is the canonical delivery).
2. **This repo** — the verification core: this README, `morrynet-v94.0-integrity-report.json` (bytes + sha256 of every bundle artifact, including the terminal) and the runnable probe below. The full playbook JSON and the tree manifest ride the chat bundle (`morrynet-v94.0-classic-patterns-playbook.json`, `WORKSPACE-MANIFEST.md`).
3. **Served path** — put the terminal on any static host / the offline gateway and it answers at `/MorryNet-Terminal-V94.0.html`.

All copies carry the same bytes, sha256-stamped in `morrynet-v94.0-integrity-report.json`.
Probe the bundle any time: `bash monitor-terminal-integrity.sh` (next to the artifacts).

## V153.6 — THE FLAT 2% RISK DECISION (2026-12-29)

The operator's directive, verbatim: "change risk to flat 2% of balance per position
no other gating of risk per combo or per day all qualified and allowed combos will
have all their positions sent to mt5 real time".

- **Risk per position** is a FLAT 2% of the CURRENT balance at the stop distance
  (0.01-lot broker-minimum floor, NO lot ceiling) at every rail: `bridge.ts`,
  `mcp-link.ts`, `client/local-bridge.ts` and the standalone terminal's
  `supremeLotOf` runtime.
- **NO per-combo and NO per-day risk gating**: `risk.ts` keeps only the
  unknown-symbol + combo-busy sanity checks; `RISK_LIMITS` rides as retired legacy
  reference (`dailyLossR: null`).
- **The positional governor** drops the max-open / max-per-symbol book caps; only the
  one-per-family dedupe remains (bookkeeping, never a risk cap).
- **The money matrices** (`money.ts` · `backtest.ts` · `ai-governance.ts`) compound at
  2%; RANK-6 allocates every line a flat 2% with the independent limits retired.
- **Every qualified & allowed combo's positions dispatch to MT5 in real time** — the
  risk governor approves at any concurrency, symbol count, correlation-group count,
  portfolio heat and daily realized loss.
- **V94.0 terminal updated**: masthead chip `DOCTRINE V153.6 · FLAT 2% RISK`; runtime
  sizing `riskUsd = bal * 0.02`; archived pre-2% allocation rows labelled honestly.
- **New terminal sha256** `d61a661aa908198b16cb597df51f1a1a7028de03b7066a07888806b406376269`
  · 3,834,000 bytes (the probe below verifies it).

## What V94.0 is

The upgrade continuation of the V148.0 standalone console build (all eighteen consoles,
one rail), carrying the **V153.2 five-zone housekeeping**: COMMAND · LOCAL RELAY ·
MT5 LINK · RAIL · V102.0 AI SYNC BUS.

Key heals (doctrine intact — V131 LIVE-ONLY, nothing stale is ever shown as live):

- **No more stuck SYNCING**: an unreachable backend badges OFFLINE immediately with the fix path.
- **Operator opt-in archive mode** — `Load archive snapshot` boots the clearly-stamped
  capture (ARCHIVE · 2026-12-25 · NOT LIVE · EPOCH 293409) so COMMAND, AI CMD, RAIL,
  MT5 LINK and the AI SYNC BUS render the captured truth offline: 112 coalesced,
  112 memo hits, 13 builds, 5 triggers, 0 watchdog recoveries, real p50/p95 latencies.
- **Truth-in-badge**: the auto cycle can never call archive data "LIVE" — fetch-ok counts
  decide, and archive mode keeps the ARCHIVE stamp.
- **AI CMD housekeeping strip**: registry truth (9 generators · 13 processes · 9 cards ·
  4 subsystems) + the relay-wire chip that always tells the truth about
  `ws://localhost:8765` (independent · offline / archive / live — signals→bridge manual
  until the operator arms it).
- **busAt nested timestamps**: governance `scan.at`, command `scan.at`, signals `rank.at`,
  live `engine.lastTickAt` — the six heartbeat cards render LIVE/STALE from real payload
  stamps instead of a blanket OFFLINE.
- **Dead code purged**: `busBeatOnly`, `openVersionDialog`, `rtRankCell` (verified zero-call,
  whole-document scan) — attested in the integrity report.

## Classic patterns — the AI future-judgement base

`morrynet-v94.0-classic-patterns-playbook.json` — **27 classic patterns**, each with the
complete recipe: optimum entry trigger (act only on the trigger close), protective stop
placement (structural level + ATR buffer), target ladder (1.5R/2.5R/4R style), minRR floor,
confirmation timeframes, AI judgement note, and empirical stats. Fused from:

- V115.0 playbook recipes (the a-priori doctrine, carried forward unchanged)
- V109.0 backfill — 21 archives · 99,036 bars · 39,445 windows · **32,467 documented detections**
- V99.0 dossier — 2,436 sweeps · 50 documented · 31 open · 19 resolved · 17 patterns tracked

The same playbook is embedded in the terminal (DOCTRINE console) and rendered row-by-row.

## Layout

```
(this repo)                             README.md · morrynet-v94.0-integrity-report.json
                                        monitor-terminal-integrity.sh
(chat bundle, download/)                MorryNet-Terminal-V94.0.html (the terminal, 3.83 MB)
                                        morrynet-v94.0-classic-patterns-playbook.json (27 recipes)
                                        monitor-terminal-integrity.sh (same probe)
                                        data/ — the 15 captured payloads the archive mode boots
                                        WORKSPACE-MANIFEST.md — every V153.2 source file, size + sha256
```

## Restore path for the full Next.js app

The full source tree is documented (path · size · sha256 prefix) in
`WORKSPACE-MANIFEST.md` (chat bundle). Rebuilding `src/` from that manifest is a generator-level job:
boot a fresh workspace, regenerate against the manifest hashes, then diff. The terminal
in this repo is the operator-facing surface meanwhile — it needs no build, no install,
and no admin to open.
