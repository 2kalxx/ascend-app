# Zen Drop tools
- `layout-check.cjs` – layout check on 6 screen sizes (`node zen/tools/layout-check.cjs zen/web/index.html`).
- `qt.sh` – quick test: health check (fresh/old/app saves), stuck-ball test, 1-min AUTO run. Pass = "no errors" on all 3 lines.
- `hc.sh` – longer checks: menu stays open 30 s, 3-min AUTO runs (rebirth ×1e100, money rescale at 1e200), PC copy match.
- `rel.sh VER "vX.Y.Z: title" "- log"` – release after bumping `ZEN_WEB_VERSION`; `DRY=1` skips commit/push. Optional `ZEN_TRAILER` adds commit trailer lines.
- `go.sh` – pull main, then `rel.sh`.
- `test/tny.js` – turn of the year with a fake clock.
- `test/` – test scripts (`mk.py` exposes internals for tests) and synthetic saves only.
Needs: node, the `playwright` package and Chromium, python3.
Version labels: since v434 every +1 is +0.0.1 (533 = 1.0.0, 543 = 1.1.0).
