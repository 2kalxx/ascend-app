#!/bin/bash
# Longer health checks: menu stays open 30 s, 3-min AUTO runs with rebirth x1e100 and across the 1e200 money rescale.
T="$(cd "$(dirname "$0")" && pwd)"; Z="$(cd "$T/.." && pwd)"
cd "$T/test" && python3 mk.py "$Z/web/index.html" rw.html || exit 1
(timeout 250 node tbalw.js rw.html 3 "$(cat sp_1e100.json)" > /tmp/zen-h1.txt 2>&1 &)
(timeout 250 node tbalw.js rw.html 3 "$(cat sp_rescale.json)" > /tmp/zen-h2.txt 2>&1 &)
timeout 120 node tmen5.js rw.html 2>&1 | tail -2
sleep 2; while pgrep -f "node tbalw.js" >/dev/null; do sleep 3; done
echo "pm1e100:"; tail -3 /tmp/zen-h1.txt; echo "rescale:"; tail -3 /tmp/zen-h2.txt
cmp -s "$Z/web/index.html" "$Z/pc/ZenDrop.html" && echo "pc copy: match" || echo "pc copy: DIFFERS"
rm -f rw.html
