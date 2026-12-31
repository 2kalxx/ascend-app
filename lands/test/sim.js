// A player with the manager on: node test/sim.js [days]. Prints when each milestone is reached.
const E = require('../src/engine.js'), days = +process.argv[2] || 30; let now = 0, s = E.fresh(0), v = E.survey(s), f = E.flow(s, v), acts = 0; const seen = {}, T = Date.now(); let say = 0;
const t = x => x < 5400 ? (x / 60).toFixed(0) + ' min' : x < 172800 ? (x / 3600).toFixed(1) + ' h' : (x / 86400).toFixed(1) + ' d';
while (now < days * 864e5 && s.own.length < E.N && Date.now() - T < 55000) { let a = E.advise(s, v, f); if (!a) break; let w = Math.max(0, (a.c - s.coin) / f.inc); w = Math.min(w, 3600 * 6); now += Math.max(500, w * 1000 + 1); E.tick(s, f, now); s.last = now;
  if (E.act(s, v, a)) { acts++; v = E.survey(s); f = E.flow(s, v); E.orders(s, f, () => .5); for (let k = 0; k < 3; k++) if (E.deliver(s, k, f.inc)) break; for (let i = 0; i < 5; i++) E.learn(s, i); }
  const n = s.own.length; if (!seen[n] && (n % 100 === 0 || [10, 25, 50, 999].includes(n))) { seen[n] = 1; console.log(String(n).padStart(4), 'sectors', t(now / 1000).padStart(8), 'income', f.inc.toExponential(1), 'products', v.n.slice(0, E.CITY).filter(Boolean).length, 'actions', acts, 'land', Math.min(...E.frontier(s, v.own).map(i => E.land(s, i))).toExponential(1), 'maxlv', Math.max(...s.lv), 'city', s.lv[E.CITY], 'regions', v.full); } }
console.log('end', s.own.length, t(now / 1000), 'cpu', Date.now() - T);
