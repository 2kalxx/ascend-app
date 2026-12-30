# Jadefall

Offline 3D martial-arts RPG for Android and the browser, for personal use: no purchases, no ads, no account, no real money. A fan rebuild of how a closed online game played, with its own name, texts and code and only free art (see [CREDITS.md](CREDITS.md)).

Install: https://raw.githubusercontent.com/2kalxx/ascend-app/main/jadefall/apk/Jadefall.apk

## Files
- `src/`: engine.js (rules and numbers), battle.js (fights), figure.js and models.js (figures, animals, wings), view.js (3D world and effects), game.js and index.html (screens), plus.js (rules added from version 20 to 100), extra.js (their windows; its last line starts the game)
- `web/`: the built page and its art packs `web/pack/<name>-<hash>.js`
- `tools/`: turn downloaded art into packs (heroes.py, pack.mjs, animal.py, horse.py, troll.py, solid.py, arms.py, art.py, ground.py, faces.js). The downloads themselves are not in the repository.
- `build.py`: builds `web/` and lists the packs in `version.json`
- `test/screens.js <folder> [names]`: every screen at phone size. `test/sim.js [minutes] [class]`: plays the rules. `test/save.js`: progress survives a restart. `test/bag.js`: taps every backpack button. `test/plus.js`: rules from version 20 on. `test/ui.js`: opens every window and presses every button. `test/file.js`: rename, backup code, photo mode. `test/shot.js`: a picture of any state. `test/rarity.js`: gear rarities, odds and old saves. `test/rings.js <folder>`: the Monkey King's staff glow.

## Updates
- Game: raise `JADEFALL_WEB_VERSION` in `src/index.html` and `"web"` in `version.json`, run `build.py` and the tests, push. The app loads the page and only the packs that changed when it is opened (at most every 3 hours, or at once in Settings).
- App shell: raise `versionCode` in `android/AndroidManifest.xml` and `"apk"`, set `BUNDLED_WEB`, run `android/build.sh` with the signing key it shares with Primordia.
- Old saves must keep loading: new state gets a default in `fresh()`.
