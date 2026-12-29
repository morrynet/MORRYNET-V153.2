# MORRYNET-V153.2 — the GitHub save

The operator's standing cron (MORRYNET V93.0 upgrade continuation · Job 538582)
and the **V153.6 — THE FLAT 2% RISK DECISION + THE SNAPSHOT RESTORE** wave
(2026-12-30 00:00 +08:00).

The sandbox recycled to the V142.0 snapshot; this wave re-grounded the doctrine
on the recovered base and restored the V94.0 artifact shelf **byte-exact**.

## TERMINAL DOWNLOAD PATH (asked three times — here it is)

1. **Chat bundle (primary)** — the chat attachment `download/MorryNet-Terminal-V94.0.html`
   (3,833,400 bytes, self-contained; the 3.8 MB terminal rides the chat bundle because
   GitHub's push ceiling refuses it).
2. **This repo** — the verification core: this README, `morrynet-v94.0-integrity-report.json`
   (bytes + sha256 of every artifact) and the runnable probe below.
   `bash monitor-terminal-integrity.sh` → INTEGRITY CLEAN.
3. **Served path** — the preview serves it at `/MorryNet-Terminal-V94.0.html`.

## V153.6 — THE FLAT 2% RISK DECISION

Verbatim: "change risk to flat 2% of balance per position no other gating of risk
per combo or per day all qualified and allowed combos will have all their positions
sent to mt5 real time".

- 2% of the CURRENT balance per position (0.01 broker-minimum floor, NO ceiling)
  at every rail: bridge · MCP · the terminal runtime.
- NO per-combo and NO per-day risk gating: the governor keeps only
  unknown-symbol + combo-busy sanity; `RISK_LIMITS` is retired legacy reference
  (`dailyLossR: null`); the positional book caps are retired.
- Money matrices + RANK-6 allocate/compound at 2%.
- The V94.0 terminal restored BYTE-EXACT (sha256 `d21da69a82041736327b708260520f01b2083b7852f775dcf5e1319c1bac440d`
  — the recorded static patch set replayed onto the staging survivor hashed to the
  exact pre-recycle bytes).
- The playbook sidecar regenerated from the terminal's embedded doctrine
  (27 recipes · 33,831 B · sha `fbe723a4fc7afe58…`) — content identical to what the terminal boots.
- The LOCAL RELAY console rebuilt (the recycled-away module): the 5 s dial ladder,
  the keyed morrynet-bridge/1 hello, honest SIM/LIVE kinds, persisted ARM.
- Verified: tsc src-clean · metrics probe 116/116 · dead-code sweep 0 · the
  /api/mnet stack 200 · INTEGRITY CLEAN.

## Layout

```
(this repo)      README.md · morrynet-v94.0-integrity-report.json · monitor-terminal-integrity.sh
(chat bundle)    MorryNet-Terminal-V94.0.html · morrynet-v94.0-classic-patterns-playbook.json
                 monitor-terminal-integrity.sh · data/ (the 15 archive payloads the terminal boots)
```
