#!/bin/bash
# Release: rel.sh VER "vX.Y.Z: title" "- log entry (markdown)"   (DRY=1 = everything except commit/push)
# Bump ZEN_WEB_VERSION = VER in web/index.html first. Adds the What's new line, runs the layout check (6/6),
# copies the PC build, updates version.json + IDEAS_LOG.md, commits and pushes main.
set -e
V=$1; N=$2; LOG=$3
Z="$(cd "$(dirname "$0")/.." && pwd)"; cd "$Z"
grep -q "ZEN_WEB_VERSION = $V;" web/index.html || { echo "version mismatch"; exit 1; }
python3 - "$N" <<'PY'
import re,sys,json
m=re.match(r'v([\d.]+): (.+)',sys.argv[1].strip())
if m:
    p='web/index.html'; s=open(p,encoding='utf-8').read(); lab,t=m.group(1),m.group(2); t=t[0].upper()+t[1:]; a='const WHATSNEW=['
    if a in s and ('["'+lab+'",') not in s and ('["'+lab+'", ') not in s:
        s=s.replace(a,a+json.dumps([lab,t],ensure_ascii=False)+",",1); open(p,'w',encoding='utf-8').write(s); print("whats new +",lab)
PY
C=$(timeout 300 node tools/layout-check.cjs web/index.html 2>&1 | grep -c "✓" || true)
[ "$C" = "6" ] || { echo "layout check: $C/6"; timeout 300 node tools/layout-check.cjs web/index.html 2>&1 | tail -15; exit 1; }
echo "layout check: 6/6"
cp web/index.html pc/ZenDrop.html
python3 - "$V" "$N" "$LOG" <<'PY'
import json,sys; V,N,LOG=sys.argv[1:4]; p='version.json'; d=json.load(open(p)); d['web']=int(V); d['notes']="v"+V+": "+N
json.dump(d,open(p,'w'),indent=2,ensure_ascii=False)
open('IDEAS_LOG.md','a',encoding='utf-8').write("\n## v"+V+"\n"+LOG+"\n")
PY
[ -n "$DRY" ] && { echo "DRY run: not committed"; git -C "$Z" status --short; exit 0; }
cd ..
git add -A zen
git commit -q -m "Zen Drop v$V: $N${ZEN_TRAILER:+

$ZEN_TRAILER}"
for i in 1 2 3 4; do git fetch -q origin main && git rebase -q origin/main && git push -q origin main && break; sleep $((i*2)); done
git log --oneline -1; git status -sb | head -1
