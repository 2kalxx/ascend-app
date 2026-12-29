#!/bin/bash
# Quick test of zen/web/index.html: health check, stuck-ball test, 1-min AUTO run.
# Usage (from anywhere): bash zen/tools/qt.sh   – needs node + playwright + chromium.
T="$(cd "$(dirname "$0")" && pwd)"; Z="$(cd "$T/.." && pwd)"; O="${TMPDIR:-/tmp}/zen-qt"; mkdir -p "$O"
cd "$T/test" && python3 mk.py "$Z/web/index.html" n.html || exit 1
(timeout 250 node thc.js > "$O/q_hc.txt" 2>&1 &)
(timeout 250 node tstk.js > "$O/q_st.txt" 2>&1 &)
timeout 250 node tbal.js n.html 1 > "$O/q_ba.txt" 2>&1
sleep 2; while pgrep -f "node thc.js|node tstk.js" >/dev/null; do sleep 2; done
echo "HC: $(tail -1 "$O/q_hc.txt" | cut -c1-150)"; echo "ST: $(tail -1 "$O/q_st.txt" | cut -c1-150)"; echo "BAL: $(tail -2 "$O/q_ba.txt" | tr '\n' ' ' | cut -c1-200)"
rm -f n.html
