# Primordia

Idle evolution game for Android and the browser, for personal use: no purchases, no ads, no account. Own name, drawings and texts.

Install: https://raw.githubusercontent.com/2kalxx/ascend-app/main/primordia/apk/Primordia.apk

Screen after the original's layout: the tree fills the screen and grows upwards, lists slide up from the icon bar, the globe button shows the living world.

## Files
- `src/`: engine.js (rules and numbers), art.js (drawings), models3d.js (own low-poly models), world3d.js (3D scenes), three.min.js (three.js 0.188, MIT), game.js (screen and the flat fallback without WebGL), index.html (layout and styles), Fredoka font (OFL)
- `build.py`: puts `src/` into the one page `web/index.html`
- `test/sim.js check`: rule checks. `test/sim.js 1 3`: simulates 3 runs with AUTO at 1 tap a second
- `test/screens.js`: browser tests on the built page (Playwright)
- `test/world3d.js [folder]`: 3D scenes, tap and drag, traits, fallback; writes screenshots

## Updates
- Game: raise `PRIMORDIA_WEB_VERSION` in `src/engine.js` and `"web"` in `version.json`, run `build.py` and both tests, push. The app loads it by itself when opened (it checks at most every 3 hours, or under More > Check for updates).
- App shell: raise `versionCode` in `android/AndroidManifest.xml` and `"apk"`, set `BUNDLED_WEB`, run `android/build.sh`. Needs the signing password, which only the owner has. Without that key an installed app can't be updated.
- Old saves must keep loading: new state gets a default in `fresh()` and `load()`.
