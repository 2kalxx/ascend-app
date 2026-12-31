// node test/rules.test.js
const E = require('../src/engine.js'), A = require('assert'), H = require('crypto'); const at = 1e12;
A.equal(E.MAP.length, 1000); A.equal(new Set(E.MAP.map(h => h.q + ',' + h.r)).size, 1000);
A.equal(H.createHash('md5').update(E.MAP.map(h => [h.q, h.r, h.reg, h.t, h.g]).join('|')).digest('hex'), '0220dc9cc78a1f79be9e9f360e9c2327', 'the map changed: every saved game would break');
{ const seen = new Set([0]), l = [0]; while (l.length) for (const n of E.MAP[l.pop()].n) if (!seen.has(n)) { seen.add(n); l.push(n); } A.equal(seen.size, 1000, 'all land is reachable'); }
E.G.forEach(g => { A(E.MAP.some(h => h.g === g.i), g.name + ' is on the map'); g.inp.forEach(([k]) => { A(k < g.i, g.name + ' order'); A(E.G[k].reg <= g.reg, g.name + ' region'); }); A(!g.inp.length || g.price > g.inp.reduce((a, [k, q]) => a + E.G[k].price * q, 0)); });
// first steps: logs earn, boards earn more, goods are conserved
const s = E.fresh(at); s.coin = 1e9; let v = E.survey(s), f = E.flow(s, v); A.equal(f.inc, .5); A.equal(E.buy(s, 900, v), null, 'only neighbours can be bought');
A(E.buy(s, 1, v)); v = E.survey(s); f = E.flow(s, v); const one = f.inc; A(one > .5); A(E.buy(s, 3, v)); v = E.survey(s); f = E.flow(s, v); A(f.inc > one, 'the sawmill pays'); A(Math.abs(f.make[0] - f.used[0] - f.sold[0]) < 1e-9);
A.equal(E.buy(s, 3, v), null, 'not twice'); A(E.build(s, 4, E.ID.plank) === false, 'plot not owned'); A(E.buy(s, 4, v)); A(E.build(s, 4, E.ID.plank)); A(!E.build(s, 4, E.ID.phone), 'unknown recipe');
A(E.upgrade(s, 0)); const c = s.coin; E.tick(s, f, at + 1000 * 3600 * 100); A(Math.abs(s.coin - c - f.inc * 12 * 3600) < 1, 'away time stops at 12 hours'); A(E.rush(s, s.last)); A(!E.rush(s, s.last)); const c2 = s.coin; E.tick(s, f, s.last + 10000); A(Math.abs(s.coin - c2 - f.inc * 20) < 1e-3, 'rush doubles');
E.orders(s, f); A(s.order.length >= 1); const n0 = s.order.length; s.order[0].d = s.order[0].n; A(E.deliver(s, 0, 1).gem > 0); A.equal(s.order.length, n0 - 1); A.equal(E.deliver(s, 0, 1), null);
// saves: round trip and rubbish
A.deepEqual(E.load(JSON.parse(JSON.stringify(s)), s.last), s); for (const j of [null, 5, {}, { own: 'x', lv: [NaN, -3], coin: null, tech: 7 }, { own: [0, 5000, -1, 2.5], order: [{ g: 999 }] }]) { const l = E.load(j, at); A(Number.isFinite(E.flow(l, E.survey(l)).inc)); A.deepEqual(l.own, [0]); }
// nobody gets stuck: worst case, all money spent on empty land
{ const p = E.fresh(at); p.coin = 0; A(E.flow(p, E.survey(p)).inc > 0); }
console.log('rules ok');
