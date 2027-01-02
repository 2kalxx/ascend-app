# Thousand Lands

Idle building game for Android and the browser, for personal use: no purchases, no ads, no account. One big map with 1,000 regions (19,365 sectors: 50 on the land, 950 islands reached by ship) and 14 raw goods. Every line runs through 5 to 7 factories, and the city buys only the 31 finished products; many combine several raw goods. Idea and look follow the genre of *States Builder*, but nothing ever starts over. Name, models and code are our own.

Install: https://raw.githubusercontent.com/2kalxx/ascend-app/main/lands/apk/ThousandLands.apk

## Files
- `src/engine.js`: all rules and the fixed map. `view.js`: 3D map (three.js) and moving goods. `hub.js`: cards, chests, advisors and the home island. `game.js`: windows, touch, tips, saving. `index.html`: layout
- `icons.py`: collects the product pictures into `src/icons.js`. `build.py`: puts everything into `web/index.html`
- `test/rules.test.js`: rules, saves, and that the map is unchanged. `test/sim.js 90`: a manager playing non-stop (stops after 55 s, prints how long 1000 and all sectors take). `test/money.js`: 2000 random players, money can never run out, break or shrink. `test/names.js`: all scripts share one page, so no name may exist twice. `test/screens.js <folder>`: plays in a browser and takes pictures

## Rules for updates (saves must never break)
- A sector's number is its place in `MAP`. Never change, move or reorder existing sectors; the test compares checksums of the first 1000, of the land (4200, `MAIN`) and of everything with its ferries.
- All 1000 regions the user wished for are there. Islands (`ISLES`, from region `LANDS` on) are made by their own dice at the end of `MAP`. `h.f` are ferries to other land: they count for buying (`reached`, `frontier`), not for the neighbour bonus. In `view.js` a ferry is a row of points in the sea (from `SEA0` on, pieces from `LAND0` on); whatever drives there is drawn as a ship. The train stays on the land.
- Only fields near the screen are drawn (`ground`), flat plates when far away. Check the times in test/screens.js after changes: the full map must not get slower.
- Prices of islands: `LG`, `RG`, `DEAR`. Costs and income must grow together, or the pace explodes or stops. Test them to the very end: `SAVE=x.json STOP=4200 node test/sim.js 900`, then `START=x.json SECS=500 node test/sim.js 9000`.
- What stands on a sector is fixed by the baked text `KIND_`, its raw good by the third entry of `REGION`. Version 4 saves (web 24) have the new goods; `modern()` and `settle()` convert older ones.
- `src/journey.js` holds the windows of the journey. Rules in `engine.js`: `WORKS` (15 steps in `s.works`), `MARKS`, `TROPHY` (`s.won`, tiers 0 to 4), `festival` (calendar of the device), `AIR`/`PLANE` (from that region on planes instead of ships). All saved by number: new entries only at the end. `PLACES` and `SHUT` in `view.js` are the fields without streets. Scenery (`SCENE`, `THEME`) never stands on a street. `photo` hides every label.
- Space port: `MISSIONS` (saved by number, new ones only at the end), `s.pad` = mission, goods so far, seconds it has been ready. The user launches; the manager does it after 10 minutes. The pad stands on `PAD`, a free field without links for streets. `flight` in `life.js` is only the picture.
- Ships (a wish of the user): the first landing on an island needs a ship (`SHIP`, `SHIPTIME`, `shipyard`), built one at a time from wood, steel, engines (tools) and oil. The goods are counted from the production, the income stays the same. `s.yard` is the ship being built, `s.sail` the islands with one; an island with owned land needs none. `frontier` leaves out islands without a ship, `harbors` lists them. The manager builds ships by itself when it may buy land.
- Only 14 raw goods, those of the original (a wish of the user). New products: only at the end of `G` (saved by number), made of goods in the list. `CITY` is `G.length`, so when the list grows, `load()` must move the saved city level. Ready factories (`made`) depend on `ENDS`; the checksums notice when they change. Every finished product needs 5 to 10 factories on its longest and shortest way (tested).
- Outer regions are "rich": buildings there work faster (`RICH`), and land costs more (`tier`).
- Pace: run `test/sim.js 400` after every change of prices. The whole way must not get shorter.
- One city only (sector 0). `MAXMADE` and `MAXRAW` limit buildings of a kind per region; `LOTS` leaves half of the building land green (the user wants space like in States Builder). `reach` scores a place: near its partners (two sectors away is as good as one), no building right next to it, on the `side` of its product family. `tidy` sorts by it, the manager does so whenever a region has grown by a quarter; prices of products are always `priceOf(f, e)`, which includes cards, advisors and ministries (`boosts`, kept in `BOOST`: delete the entry after every change).
- Unfinished lines work and fill `S.stock` (`start_`, `store`); as soon as the next factory works, the stock goes to it from the city. `cycle` is the timer of a building: it only bundles goods into rounds, income stays the same.
- On the screen every sector has free land on all six sides (`FREE`, `GATE` in `view.js`; the rules in `engine.js` don't know about it). Streets (`reroute`) run only over that free land, never through a building; existing streets are preferred.
- `tidy` moves buildings on building land closer to their partners, only inside their region, and never lowers the income. It runs once for saves from before version 15 (`S.tidy`) and with the button under Products. The manager builds at the `nearest` free place.
- Recipes: every building makes exactly 1 piece a round (a wish of the user). `PCS` turns rule units into pieces on the screen and is worked out from the end products back to the farms; `RECIPE` follows from it. Show pieces, never bare units.
- Goods on the street: `depart` gives every new route an empty street and lets the last goods of an ended one arrive, `streets` builds one fixed network (a tree with the city as root, no rings, exactly one driveway per building; `OLDWAY`/`NEWWAY` weigh short ways against few streets), so nothing appears or vanishes when goods rest. More than `CARS` on the screen: every route shows fewer (`thin`), none is left out. Nothing may teleport (a wish of the user).
- `S.heap` is the supply inside the factories, up to 1,000 pieces (`SLOTS`) of an ingredient each; what is too much goes to `S.stock` in the city and comes back when a slot is free (`plan`, `supply`). It only brings money when the factories could do more than their suppliers.
- Warehouse: `HOLD` (5,000) pieces of each good. A full good rests (`S.rest`, `resting`, `needs`): its makers stop, the factories live from the warehouse until `LOW` (1,000) are left. Goods used faster than `QUICK` pieces a second only stop their surplus, or they would switch on and off all the time. Income never changes.
- Sound (`src/sound.js`) is made by the device, no recordings. Every `look` needs an entry in `MACHINE`; `test/sound.js` checks loudness.
- Touch: test taps with `touchscreen.tap`, not the mouse. A tap on the map must not click the window it opens.
- Release: raise `LANDS_WEB_VERSION` and `"web"` in `version.json`, run `build.py` and all tests, push. The app loads it by itself (checks at most every 3 hours, or under Settings).
- App shell: raise `versionCode`, `"apk"` and `BUNDLED_WEB`, run `android/build.sh`. Signed with the same key as Primordia.

## Credits
Product pictures: Fluent Emoji Flat by Microsoft, MIT. three.js, MIT. Font: Fredoka, SIL OFL 1.1.

## Life on the map
`src/life.js` holds only pictures, no rules (the income runs on without waiting for the train): trucks from `TRUCK` pieces of street on, one train that collects up to `FULL` finished products (100 per wagon) at the factories and brings them to the city (`runTrain`, `drawTrain`; sprites taken once from 12 sides by `shoot`), rails, smoke, animals, mill wheels, night, rain and the city model (`GROW` = the levels at which it grows). Vehicles count more than single items (`bulk`), otherwise the map is stuffed. Nothing may cover the city. City wishes (`wish`, `wishPay`, `wishGet` for what the train unloads) are rules and live in `engine.js`; they only run while the game is open and always have a goal that can be reached.

## Cards and the home island
Rules in `engine.js` (`S.meta`), windows in `hub.js`. Stars upgrade 33 cards, elixir 18 advisors (each has a job of their own, `job` and `fx` in `ADV`, read with `advOf`; every product belongs to exactly one of them), hammers the 6 island buildings. Chests: treasures, complete regions, free every 4 hours. Everything is earned by playing: never real money, no ads. The manager does it all except spending crystals (`autoMeta`). `test/sim.js` uses it too, because it changes the pace a lot. The island picture is taken once per change (`islePic`) with its own renderer, which is thrown away after.

## Ideas
- [x] 1000 regions: 950 islands behind the coast, reached by ship (web 25)
- [x] Cards, chests, advisors and a home island (web 24)
- [x] Trains and trucks on busy roads (web 22)
- [x] Cities that grow visibly with their level (web 22)
- [x] A visible change on buildings every 10 levels: a banner in a new colour (web 21)
- [x] City wishes: one city pays double for one product for a while (web 22)
- [x] Smoke, mill wheels and animals that move (web 22)
- [x] Statistics: the Products window shows what earns most and its slowest step (web 12)
- [x] Weather and day and night (web 22)

The road to 1.0 is built (web 30 and 31): space port, captain's log, scenery for every kind of region, cargo planes, landmarks, festivals, trophies, production book, great works, photo mode and the finale. The game calls itself "1.0 preview" until the user says it runs well on the phone; then change the text in Settings to 1.0.

New ideas (one finished piece a day, wishes of the user first):

- [ ] Fireworks over the city for a finished great work, a complete region and the finale
- [ ] Spaceport guests: satellites that cross the night sky after mission 3
- [ ] More landmarks and festival decorations in the city
