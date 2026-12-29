// node test/engine.test.js [prices.json] : rules on made-up prices, and on real ones if given
const fs = require('fs'), A = require('assert'); (0, eval)(fs.readFileSync(__dirname + '/../src/engine.js', 'utf8').replace(/^(const|let) /gm, 'var '));
const R = rng(5), T0 = 1.7e12 - 1.7e12 % H4, walk = (n, d, v = .02) => { let p = 100; return Array.from({ length: n }, (_, i) => { const o = p; p *= 1 + d + (R() - .5) * v; return [T0 + i * H4, o, Math.max(o, p) * 1.002, Math.min(o, p) * .998, p]; }); };
const g = { k: 'trend', m: 'BTC', a: 10, b: 50, stop: 5 }, c = walk(4000, .0002);
// the future never changes the past: cutting the data gives the same finished trades
for (const k in KINDS) { const h = fit({ k, m: 'BTC', a: 20, b: k === 'dip' ? 40 : k === 'momentum' ? 3 : 60, stop: 5 }); if (k === 'breakout') h.b = 10; const all = backtest(c, h, 300).trades, cut = backtest(c.slice(0, 2500), h, 300).trades; A(all.length > 3, k + ' never trades'); A.deepEqual(cut, all.slice(0, cut.length), k); }
// money adds up: the candle returns give the same result as the trades
const b = backtest(c, g, 300), e = b.ret.reduce((a, r) => a * (1 + r), 1), f = b.trades.reduce((a, t) => a * (1 + t.r), 1) * (b.open ? b.open.now / b.open.p0 : 1); A(Math.abs(e / f - 1) < 1e-9, 'returns ' + e + ' trades ' + f);
A(backtest(c, g, 300, c.length, .01).ret.reduce((a, r) => a * (1 + r), 1) < e, 'costs cost'); A(b.trades.every(t => t.why !== 'stop' || t.r < 0), 'stops lose');
const crash = [...walk(400, .004, .001)]; crash.push([crash[399][0] + H4, crash[399][4] * .5, crash[399][4] * .5, crash[399][4] * .4, crash[399][4] * .45]); const cr = backtest(crash, g, 300).trades.at(-1); A(cr.why === 'stop' && cr.p1 < crash[399][4] * .51, 'a gap sells at the open, not at the stop');
// pure noise: almost nothing may get through
const N = Object.fromEntries(COINS.map(m => [m, walk(9000, 0)])), s = fresh(); s.seed = 7; research(s, N, 600); A(s.gate[0] === 600 && s.gate.every((x, k) => !k || x <= s.gate[k - 1])); A(s.gate[4] <= 12, 'noise got through: ' + s.gate);
// the account: same answer when opened late, stopped runs stay put, limits hold
const D = Object.fromEntries(COINS.map(m => [m, walk(3000, .0004)])), p = fresh(), at = D.BTC[1500][0] + 5; A(approve(p, g, at) && !approve(p, g, at)); const one = account(p, D), early = account(p, Object.fromEntries(COINS.map(m => [m, D[m].slice(0, 2000)]))); A(one.runs[0].trades.length > 1 && one.runs[0].trades[0].t0 > at); A.deepEqual(early.runs[0].trades, one.runs[0].trades.slice(0, early.runs[0].trades.length)); A(Math.abs(one.curve.at(-1)[1] - one.money) < 1e-6);
p.runs[0].t1 = D.BTC[2000][0] + 9; const st = account(p, D).money; A.equal(st, account(p, Object.fromEntries(COINS.map(m => [m, D[m].slice(0, 2500)]))).money); for (let k = 0; k < 9; k++) approve(p, { ...g, stop: 6 + k }, at); A.equal(active(p).length, SLOTS); const nw = fresh(); approve(nw, g, D.BTC.at(-1)[0] + 9); A.equal(account(nw, D).money, START);
p.runs = p.runs.slice(0, 1); p.runs[0].t0 = D.BTC[1500][0] + 5; p.runs[0].t1 = p.runs[0].t0 + 1; A.equal(account(p, D).money, START, 'stopped at once');
A.deepEqual(mend(null).kept, []); A.deepEqual(mend({ v: 1, kept: [{ g: { k: 'x' } }], runs: 5 }).kept, []); A.equal(mend(JSON.parse(JSON.stringify(p))).runs.length, 1);
console.log('ok rules, noise gates', s.gate.join(' > '));
if (process.argv[2]) { const D = JSON.parse(fs.readFileSync(process.argv[2])), s = fresh(); s.seed = 3; const t = Date.now(); for (let k = 0; k < 6; k++) research(s, D, 200); console.log('real prices', s.gate.join(' > '), Date.now() - t + ' ms, luck bar', luck(s, D).toFixed(2)); for (const x of s.kept) console.log(' ', gid(x.g), x.pr, x.un); console.log(Object.entries(s.learn).map(([k, l]) => k + ' ' + l.join('/')).join(', ')); }
