// node test/rules.test.js
const E = require('../src/engine.js'), A = require('assert'), H = require('crypto'); const at = 1e12;
A.equal(E.MAP.length, E.N); A.equal(new Set(E.MAP.map(h => h.q + ',' + h.r)).size, E.N);
A.equal(H.createHash('md5').update(E.MAP.slice(0, 1000).map(h => [h.q, h.r, h.reg, h.t, h.g]).join('|')).digest('hex'), '0220dc9cc78a1f79be9e9f360e9c2327', 'the map changed: every saved game would break');
A.equal(H.createHash('md5').update(E.MAP.map(h => [h.q, h.r, h.reg, h.t, h.g]).join('|')).digest('hex'), '4f8d5ba68ca96444b37644af1cca5f58', 'the 50 regions changed');
{ const v1 = require('./save-v1.json'), l = E.load(v1, at); A.deepEqual(l.own, v1.own); A.equal(l.lv[E.CITY], 4); A.equal(l.lv[3], 5); A(l.news && l.coin > v1.coin); A.equal(E.load(JSON.parse(JSON.stringify(l)), at).coin, l.coin, 'the present comes once'); }
E.REGION.forEach((r, k) => A(E.COUNT[k] > 40, r[0] + ' is too small')); E.ENDS.forEach(e => { const [a, b] = [Math.min, Math.max].map(m => { const d = k => E.G[k].inp.length ? 1 + m(...E.G[k].inp.map(d)) : 0; return d(e); }); A(a >= 5 && b <= 10, E.G[e].name + ' ' + a + '-' + b); });
{ const seen = new Set([0]), l = [0]; while (l.length) for (const n of E.MAP[l.pop()].n) if (!seen.has(n)) { seen.add(n); l.push(n); } A.equal(seen.size, E.N, 'all land is reachable'); }
E.G.forEach(g => { A(g.inp.length || E.MAP.some(h => h.g === g.i), g.name + ' is on the map'); A(g.price > 0); });
// first steps: raw goods earn nothing, a complete line does, and the slowest step counts
const s = E.fresh(at); s.coin = 1e9; let v, f; const go = () => { v = E.survey(s); f = E.flow(s, v); }; go(); A.equal(E.buy(s, 900, v), null, 'only neighbours can be bought'); A(E.buy(s, 1, v)); go(); A(f.sold.every(x => !x)); A(E.buy(s, 3, v)); go(); A.equal(E.buy(s, 3, v), null, 'not twice'); A(!E.build(s, 4, E.ID.bark), 'plot not owned');
for (const [i, g] of [[4, 'bark'], [8, 'beam'], [10, 'part'], [13, 'chair']]) { while (!s.own.includes(i)) { const L = E.frontier(s, v.own), T = E.MAP[i], c = L.sort((a, b) => Math.hypot(E.MAP[a].x - T.x, E.MAP[a].y - T.y) - Math.hypot(E.MAP[b].x - T.x, E.MAP[b].y - T.y))[0]; A(E.buy(s, c, v)); go(); } A(!f.sold[E.ID.chair]); A(E.build(s, i, E.ID[g])); go(); } A(f.sold[E.ID.chair] > 0, 'furniture sells'); A(!E.build(s, 4, E.ID.phone), 'unknown recipe');
E.G.forEach(g => A(f.make[g.i] <= f.can[g.i] + 1e-9)); { const k = f.lim[E.ID.chair], a = f.inc; s.lv[k]++; go(); A(f.inc >= a - 1e-9); s.lv[k]--; go(); }
A(E.upgrade(s, 0)); go(); const c = s.coin; E.tick(s, f, at + 1000 * 3600 * 100); A(Math.abs(s.coin - c - f.inc * 12 * 3600) < 1, 'away time stops at 12 hours'); A(E.rush(s, s.last)); A(!E.rush(s, s.last)); const c2 = s.coin; E.tick(s, f, s.last + 10000); A(Math.abs(s.coin - c2 - f.inc * 20) < 1e-3, 'rush doubles');
E.orders(s, f); A(s.order.length >= 1); const n0 = s.order.length; s.order[0].d = s.order[0].n; A(E.deliver(s, 0, 1).gem > 0); A.equal(s.order.length, n0 - 1); A.equal(E.deliver(s, 0, 1), null);
// saves: round trip and rubbish
A.deepEqual(E.load(JSON.parse(JSON.stringify(s)), s.last), s); for (const j of [null, 5, {}, { own: 'x', lv: [NaN, -3], coin: null, tech: 7 }, { own: [0, 5000, -1, 2.5], order: [{ g: 999 }] }]) { const l = E.load(j, at); A(Number.isFinite(E.flow(l, E.survey(l)).inc)); A.deepEqual(l.own, [0]); }
// nobody gets stuck: worst case, all money spent on empty land
{ const p = E.fresh(at); p.coin = 0; A(E.flow(p, E.survey(p)).inc > 0); }
console.log('rules ok');
