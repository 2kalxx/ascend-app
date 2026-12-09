# Zen Drop Remastered (preview)

A rebuild of Zen Drop next to the classic game. Players open it from the classic game: 🎒 → Play & build → 🗼 Remastered preview.
It has its own save (`zdr_save_v1`); the classic save is never touched. ⚙️ Menu → "Back to classic" switches back.

## Layout
- `src/` – the game in modules: `config.js` (every balance number), `util.js`, `save.js` (versioned save + migrations),
  `physics.js`, `world.js` (builds the 1000 stages and their machines), `prices.js` (generated), `econ.js` (no DOM),
  `features.js` (pets, rift dungeons, seasonal events – no DOM), `modes.js` (missions, league, campaign, stage editor – no DOM), `render.js`, `game.js`, `audio.js`, `ui.js`, `ui2.js` (Kennel, Rift Gate, Event Plaza screens), `ui3.js` (Guild Hall, League, Library, Architect + the solo board view), `main.js`, `template.html`.
- `index.html` – the built single file the apps download. **Don't edit it, edit `src/` and rebuild.**
- `version.json` – `{ "r": N }`; must match `ZDR_VERSION` in `config.js` (the build writes it).

## Commands (Node 18+)
    node tools/build.cjs        # src/ → index.html + version.json (also a syntax check)
    node tools/calib.cjs        # after changing colours, values, gates or BAL.stageTime: regenerates src/prices.js
    node tools/sim.cjs 24       # greedy player for 24 h: prints when stages, bosses and ascensions happen
    node tools/phys.cjs         # builds all 1000 stages, checks that no test ball gets stuck

## How it works
- Balls never collide with each other, so they can't jam. Only stages on screen are simulated ball by ball;
  every other stage pays its measured average (each stage drops 48 test balls when it is first built).
- Too many balls on screen: extra drops ride on the next ball as a bonus (rings), income stays the same.
- Stage prices come from a reference player (no ascension, spends half on upgrades) who needs `BAL.stageTime(L)` seconds per stage.

## Releasing
Since v128 this IS Zen Drop: the build also writes `zen/web/index.html` (what the phone and PC apps download), `zen/pc/ZenDrop.html` and the `web` number in `zen/version.json`.
Bump `ZDR_VERSION` and `ZEN_WEB_VERSION` in `src/config.js`, run `node tools/build.cjs`, commit. After changing machines or physics run `node tools/ftab.cjs` (stage table), `node tools/phys.cjs` (no ball may get lost) and `node tools/calib.cjs` (prices).
The old `index.html` + `version.json` in this folder are still built for copies cached by the old launcher. Running copies fetch the new
version in the background and switch to it on the next start. Save changes: add a step to `MIGRATIONS` in `save.js` and bump `SAVE_V`.
