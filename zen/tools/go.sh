#!/bin/bash
# go.sh VER "vX.Y.Z: title" "- log" : pull main, then rel.sh
R="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$R" && git stash -q; git pull -q --rebase origin main; git stash pop -q; bash "$R/zen/tools/rel.sh" "$1" "$2" "$3" 2>&1 | tail -3
