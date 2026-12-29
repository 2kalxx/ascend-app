// Checks gear rarities: old saves, odds, bonuses, set. node rarity.js
const fs = require('fs'), A = require('assert'); (0, eval)(fs.readFileSync(__dirname + '/../src/engine.js', 'utf8').replace(/^(const|let) /gm, 'var '));
const old = fresh(); old.lv = 80; old.gear = SLOTS.map((_, k) => ({ s: k, t: 80, q: k % 5 })); old.bag = [{ s: 1, t: 90, q: 3 }]; const plain = stats(old).bp, m = mend(JSON.parse(JSON.stringify(old)));
A(m.gear.every((g, k) => g.t === 80 && g.q === k % 5 && g.b.length === Q[g.q].b) && m.bag[0].b.length === 3); A(stats(m).bp >= plain, 'an old save must not lose power');
A.deepEqual(mend(JSON.parse(JSON.stringify(m))).gear, m.gear); // bonuses are rolled only once
for (const luck of [0, .2, .45]) { const o = odds(luck), n = Array(6).fill(0); for (let i = 0; i < 2e5; i++) n[drop(m, 50, luck).q]++; A(Math.abs(o.reduce((a, b) => a + b) - 1) < 1e-9); n.forEach((v, k) => A(Math.abs(v / 2e5 - o[k]) < .006, `odds ${luck} ${k}`)); }
m.gear.forEach(g => { g.q = 5; roll(g); }); A(setOf(m).v === .1); const s = stats(m); A(s.crit < .6 && Number.isFinite(s.bp)); A(claimPack(m, 10)?.some(x => x[3] === 3)); console.log('rarity ok', plain, '->', s.bp);
// store: pays with ingots, daily limit, never a useless chest, nothing for sale that is not open yet
{ const s = fresh(); s.lv = 10; s.ingot = 1e4; A(!buy(s, 'red') && !buy(s, 'rune') && !buy(s, 'nothing') && s.ingot === 1e4); for (let k = 0; k < 9; k++) buy(s, 'tael'); A(s.ingot === 1e4 - 150 && s.tael > 500); s.lv = 140; unlocks(s); const i = s.ingot; A(buy(s, 'red')[0][3] === 4 && s.bag.length === 1 && s.ingot === i - 400 && !buy(s, 'red')); for (const k in SHOP) if (k !== 'red' && k !== 'tael') A(buy(s, k), k);
  s.gear = SLOTS.map((_, k) => roll({ s: k, t: 160, q: 5 })); s.use = {}; A(!buy(s, 'gold') && !buy(s, 'red')); s.ingot = 5; A(!buy(s, 'tael')); newDay(s); A(stock(s, 'tael') === 5); console.log('store ok'); }
