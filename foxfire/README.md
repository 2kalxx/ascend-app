# Foxfire Grove

Idle cultivation game for Android and the browser, for personal use: no purchases, no ads, no account. Chop the spirit tree for gear, grow a white shrine fox, fight along the road. The layout and mechanics follow a genre game the owner likes; name, characters, drawings and texts are our own.

Install: https://raw.githubusercontent.com/2kalxx/ascend-app/main/foxfire/apk/Foxfire.apk

## Files
- `src/`: engine.js (all rules), art.js (all characters and places, drawn from curves), game.js (screens, tutorial, sound, saving), index.html (layout and styles), icons.js, Philosopher font (OFL)
- `build.py`: puts `src/` into the one page `web/index.html`
- `test/rules.test.js`: rule checks. `test/sim.js 30`: a player over 30 days with auto on
- `test/screens.js <folder> [time zone]`: follows the tutorial, opens every window, plays every mode, writes pictures (Playwright)

## Updates
- Game: raise `FOXFIRE_WEB_VERSION` in `src/game.js` and `"web"` in `version.json`, run `build.py` and all tests, push. The app loads it by itself (it checks at most every 3 hours, or under Settings).
- App shell: raise `versionCode` and `"apk"`, set `BUNDLED_WEB`, run `android/build.sh`. Signed with the same key as Primordia.
- Old saves must keep loading: new state gets a default in `fresh()`.

## Credits
Icons: game-icons.net by Lorc, Delapouite and others, CC BY 3.0. Font: Philosopher by Jovanny Lemonad, SIL OFL 1.1.

## Ideas
- More enemy and mount pictures, real item art instead of icons, more looks for the companion
- A choice during battles, music, seasonal events
- After level 100: something new to aim for once all gear is Perfect
