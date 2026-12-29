#!/usr/bin/env bash
# MORRYNET V94.0 terminal integrity probe — re-run any time (cron-usable).
# Run it next to the chat bundle (download/): it verifies the terminal + playbook bytes
# against morrynet-v94.0-integrity-report.json.
# V153.6 — THE FLAT 2% RISK DECISION: 2% of current balance per position,
# no per-combo/per-day risk gating, all qualified & allowed dispatches approve.
set -u
cd "$(dirname "$0")"
fail=0
while IFS='|' read -r f want; do
  [ -f "$f" ] || { echo "MISSING $f"; fail=1; continue; }
  got=$(sha256sum "$f" | cut -c1-16)
  if [ "$got" = "$want" ]; then echo "OK       $f  $got"; else echo "DRIFT    $f  $got (expected $want)"; fail=1; fi
done <<'EOF'
MorryNet-Terminal-V94.0.html|d21da69a82041736
morrynet-v94.0-classic-patterns-playbook.json|292256909594f549
EOF
[ "$fail" = 0 ] && echo "INTEGRITY CLEAN — all bundle artifacts match the V94.0 report" || echo "INTEGRITY DRIFT DETECTED"
exit $fail
