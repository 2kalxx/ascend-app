# Thousand Lands

Idle building game for Android and the browser, for personal use: no purchases, no ads, no account. One big map with 1000 sectors, 12 regions and 83 products in supply chains. Idea and look follow the genre of *States Builder*, but nothing ever starts over. Name, models and code are our own.

Install: https://raw.githubusercontent.com/2kalxx/ascend-app/main/lands/apk/ThousandLands.apk

## Files
- `src/engine.js`: all rules and the fixed map. `view.js`: 3D map (three.js) and moving goods. `game.js`: windows, touch, tips, saving. `index.html`: layout
- `icons.py`: collects the product pictures into `src/icons.js`. `build.py`: puts everything into `web/index.html`
- `test/rules.test.js`: rules, saves, and that the map is unchanged. `test/sim.js 90`: a manager playing non-stop (all 1000 sectors after about 59 days). `test/money.js`: 1500 random players, money can never run out, break or shrink. `test/screens.js <folder>`: plays in a browser and takes pictures

## Rules for updates (saves must never break)
- A sector's number is its place in `MAP`. Never change, move or reorder existing sectors; the test compares a checksum of the first 1000.
- New regions: append sectors at the coast after the existing ones, append to `REGION`, set `N` (the 1000 in the texts comes from `N`, except the first tip), and keep the checksum test on the first 1000.
- New goods: append to `G` (they are saved by number; `CITY` is `G.length`, so move the saved city level in `load()` when the list grows).
- Pace: run `test/sim.js 90` after every change of prices. The user wants a long way (26 days was too short), so new land should always add time, never shorten the way.
- Release: raise `LANDS_WEB_VERSION` and `"web"` in `version.json`, run `build.py` and all tests, push. The app loads it by itself (checks at most every 3 hours, or under Settings).
- App shell: raise `versionCode`, `"apk"` and `BUNDLED_WEB`, run `android/build.sh`. Signed with the same key as Primordia.

## Credits
Product pictures: Fluent Emoji Flat by Microsoft, MIT. three.js, MIT. Font: Fredoka, SIL OFL 1.1.

## Ideas
- [ ] New region with its own products (islands behind the coast, reached by ship)
- [ ] Trains and trucks on busy roads
- [ ] Cities that grow visibly with their level
- [ ] A visible change on buildings every 10 levels
- [ ] City wishes: one city pays double for one product for a while
- [ ] Smoke, mill wheels and animals that move
- [ ] Statistics page: what earns most, what is missing
- [ ] Weather and day and night
