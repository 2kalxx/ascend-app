// node test/rules.test.js
const G = require('../src/engine.js'), A = require('assert'), T = new Date(2027, 0, 1, 9).getTime(); let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
let s = G.fresh(T); G.tick(s, T);
for (let t = 1; t <= G.MAXTREE + 3; t++) { const o = G.odds(t); A(Math.abs(o.reduce((a, b) => a + b) - 1) < .002, 'odds add up'); }
{ const o = G.odds(4), n = Array(9).fill(0); for (let i = 0; i < 40000; i++) n[G.roll({ tree: 4, lv: 5 }, rnd).r]++; n.forEach((x, r) => A(Math.abs(x / 40000 - o[r]) < .012, 'the shown odds are the real odds')); }
const i = G.chop(s, rnd); A(i && s.has.peach === 199 && G.chop(s, rnd) === null, 'a find must be decided first, and nothing is paid twice'); const j = G.load(JSON.parse(JSON.stringify(s)), T); A.deepStrictEqual(j.wait, s.wait); const before = G.stats(s).cp, up = G.gain(s, i); A(up > 0); G.settle(s, true); A.strictEqual(G.stats(s).cp, before + up, 'the shown CP change is the real one');
s.has.peach = 0; A.strictEqual(G.chop(s), null); G.tick(s, T + 3600e3); A.strictEqual(s.has.peach, 100); G.tick(s, T + 1e12); A(s.has.peach <= 1301, 'at most 12 hours'); G.tick(s, T); G.tick(s, T + 5000); A(s.has.peach <= 1301, 'turning the clock back gives nothing');
{ const w = G.fresh(T); G.tick(w, T); const c = w.has.jade; G.wish(w, 0); A.strictEqual(w.has.jade - c, 240, 'first wish is doubled'); A.strictEqual(G.wish(w, 0), null, 'once a day'); }
{ const w = G.fresh(T); w.fire = 39; w.has.peach = 99; for (let k = 0; k < 9; k++) { G.chop(w, rnd); G.settle(w, false); if (k < 8) A.strictEqual(G.burning(w), true && k < 8); } A.strictEqual(G.burning(w), false); }
{ const w = G.fresh(T); w.has.stone = 1e9; A(G.treeUp(w, T) && !G.treeUp(w, T)); G.tick(w, T + 200e3); A.strictEqual(w.tree, 2); }
{ const w = G.fresh(T); w.lv = 10; w.exp = 1e9; A(G.gated(w)); G.addExp(w, 5); A.strictEqual(w.lv, 10, 'a tribulation stops the levels'); }
{ const x = G.load({ lv: 5, has: { jade: NaN }, gear: null }, T); A(x.has.jade === 200 && x.gear.length === 12 && Number.isFinite(G.stats(x).cp), 'damaged save'); }
for (let n = 0; n < 400; n++) { const w = G.fresh(T); w.lv = 1 + n % 200; w.stage = n; w.gear = w.gear.map((_, k) => G.make(k, n % 9, w.lv, rnd)); const f = G.battle(w, 'stage'); A(f.log.every(l => l.slice(3).every(Number.isFinite)) && f.log.at(-1)[0] <= 15); }
{ const w = G.fresh(T); w.gear[0] = G.make(0, 8, 90, rnd); w.wait = G.make(0, 0, 1, rnd); A.strictEqual(G.judge(w, w.wait), 'melt'); w.wait = G.make(1, 5, 9, rnd); A.strictEqual(G.judge(w, w.wait), 'wear'); w.auto.show = 5; A.strictEqual(G.judge(w, w.wait), 'show'); }
{ const s = G.fresh(Date.now()); s.lv = 25; s.has.shard = 30; G.grow(s, Date.now()); if (s.relic.some(n => n !== 2) || s.has.shard) throw new Error('auto raises relics evenly: ' + s.relic); }
console.log('rules ok');
