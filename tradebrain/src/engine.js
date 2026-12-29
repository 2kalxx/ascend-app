// Pretend-money trading rules, no drawing and no network. Candles are [time, open, high, low, close], 4 hours each, oldest first.
// Signals use a finished candle, orders fill at the next candle's open. Long only, no leverage, nothing here can reach a real account.
const H4 = 144e5, YEAR = 2190, COST = .0015, COINS = ['BTC', 'ETH', 'SOL', 'XRP'], START = 10000, SLOT = 2000, SLOTS = 5, SPLIT = .65;
const KINDS = {
  trend: { n: 'Trend', d: 'Buys when the fast average is above the slow one, leaves when it falls below.', p: [[5, 60], [40, 260]], ok: (a, b) => b > a * 1.8 },
  breakout: { n: 'Breakout', d: 'Buys a new high of the last candles, leaves at a new low.', p: [[15, 200], [6, 110]], ok: (a, b) => b < a },
  dip: { n: 'Dip buyer', d: 'Buys a sharp fall inside a longer uptrend, leaves when the price has recovered.', p: [[4, 24], [18, 42]], ok: () => true },
  momentum: { n: 'Momentum', d: 'Buys when the price rose clearly over the last candles, leaves when that rise is gone.', p: [[12, 190], [2, 14]], ok: () => true } };
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const ema = (c, n) => { const k = 2 / (n + 1), o = new Float64Array(c.length); let v = c[0][4]; for (let i = 0; i < c.length; i++) o[i] = v += (c[i][4] - v) * k; return o; };
const rsi = (c, n) => { const o = new Float64Array(c.length).fill(50); let u = 0, d = 0; for (let i = 1; i < c.length; i++) { const x = c[i][4] - c[i - 1][4]; u += (Math.max(x, 0) - u) / n; d += (Math.max(-x, 0) - d) / n; if (i > n && u + d > 0) o[i] = 100 * u / (u + d); } return o; };
const edge = (c, n, j, f) => { const o = new Float64Array(c.length), q = []; for (let i = 0; i < c.length; i++) { o[i] = q.length ? c[q[0]][j] : f > 0 ? Infinity : -Infinity; while (q.length && (c[q[q.length - 1]][j] - c[i][j]) * f <= 0) q.pop(); q.push(i); if (q[0] <= i - n) q.shift(); } return o; }; // highest or lowest of the n candles before i
function signals(c, g) { // 1 = wants in, -1 = wants out, 0 = no opinion
  const { k, a, b } = g, s = new Int8Array(c.length), warm = 300;
  if (k === 'trend') { const x = ema(c, a), y = ema(c, b); for (let i = warm; i < c.length; i++) s[i] = x[i] > y[i] ? 1 : -1; }
  if (k === 'breakout') { const x = edge(c, a, 2, 1), y = edge(c, b, 3, -1); for (let i = warm; i < c.length; i++) s[i] = c[i][4] > x[i] ? 1 : c[i][4] < y[i] ? -1 : 0; }
  if (k === 'dip') { const x = rsi(c, a), y = ema(c, 200); for (let i = warm; i < c.length; i++) s[i] = x[i] > 60 ? -1 : x[i] < b && c[i][4] > y[i] ? 1 : 0; }
  if (k === 'momentum') for (let i = warm; i < c.length; i++) { const r = c[i][4] / c[i - a][4] - 1; s[i] = r > b / 100 ? 1 : r < 0 ? -1 : 0; }
  return s; }
// Trades between candle from and to. Every result r already includes fee and slippage on both sides.
function backtest(c, g, from = 0, to = c.length, cost = COST, sig = signals(c, g)) {
  const trades = [], ret = new Float64Array(Math.max(0, to - from)); let open = null, wait = false;
  const shut = (i, p, why) => { open.t1 = c[i][0]; open.p1 = p * (1 - cost); open.r = open.p1 / open.p0 - 1; open.why = why; trades.push(open); open = null; };
  for (let i = Math.max(1, from); i < to; i++) { const [t, o, , l, cl] = c[i], s = sig[i - 1], was = c[i - 1][4]; let x = 0;
    if (s < 0) wait = false;
    if (open && s < 0) { x = o * (1 - cost) / was - 1; shut(i, o, 'signal'); }
    else if (open) { const stop = open.stop; if (l <= stop) { const p = Math.min(o, stop); x = p * (1 - cost) / was - 1; shut(i, p, 'stop'); wait = true; } else x = cl / was - 1; } // after a stop it waits for the next fresh signal
    else if (s > 0 && !wait) { open = { t0: t, p0: o * (1 + cost), stop: o * (1 - g.stop / 100) }; if (l <= open.stop) { x = open.stop * (1 - cost) / open.p0 - 1; shut(i, open.stop, 'stop'); wait = true; } else x = cl / open.p0 - 1; }
    ret[i - from] = x; }
  if (open) { open.now = c[to - 1][4]; open.r = open.now * (1 - cost) / open.p0 - 1; }
  return { trades, open, ret }; }
function score({ trades, ret }) { let m = 0, v = 0, e = 1, top = 1, dd = 0; const n = ret.length || 1; for (const r of ret) { m += r; e *= 1 + r; top = Math.max(top, e); dd = Math.max(dd, 1 - e / top); } m /= n; for (const r of ret) v += (r - m) ** 2; const sd = Math.sqrt(v / n), win = trades.filter(t => t.r > 0), los = trades.filter(t => t.r <= 0), av = l => l.length ? l.reduce((a, t) => a + t.r, 0) / l.length : 0;
  return { sharpe: sd ? m / sd * Math.sqrt(YEAR) : 0, total: e - 1, dd, n: trades.length, win: trades.length ? win.length / trades.length : 0, avg: av(trades), up: av(win), down: av(los) }; }
const hold = (c, from, to) => { const ret = new Float64Array(to - from); for (let i = Math.max(1, from); i < to; i++) ret[i - from] = c[i][4] / c[i - 1][4] - 1; return score({ trades: [], ret }); };

// ---------- the lab: invent, sift, remember
const near = (g, h) => g.k === h.k && g.m === h.m && Math.abs(g.a / h.a - 1) < .15 && Math.abs(g.b / h.b - 1) < .15, gid = g => [g.k, g.m, g.a, g.b, g.stop].join('-');
const fit = g => { const [[a0, a1], [b0, b1]] = KINDS[g.k].p; g.a = Math.min(a1, Math.max(a0, Math.round(g.a))); g.b = Math.min(b1, Math.max(b0, Math.round(g.b))); return g; };
const fresh = () => ({ v: 1, tried: 0, gate: [0, 0, 0, 0, 0], learn: {}, kept: [], no: [], runs: [], judge: {}, log: [], last: 0, seed: Date.now() % 1e9 });
const weight = l => l ? (l[1] + 1) / (l[0] + 8) : .125; // how often this kind on this coin passed the practice years; unseen prices never feed back
function invent(s, R) { const cells = Object.keys(KINDS).flatMap(k => COINS.map(m => [k, m])), w = cells.map(([k, m]) => weight(s.learn[k + m])); let x = R() * w.reduce((a, b) => a + b, 0), i = 0; while (i < 15 && (x -= w[i]) > 0) i++; const [k, m] = cells[i], P = KINDS[k].p; let g; do g = fit({ k, m, a: P[0][0] * (P[0][1] / P[0][0]) ** R(), b: P[1][0] + (P[1][1] - P[1][0]) * R(), stop: 3 + Math.round(R() * 9) }); while (!KINDS[k].ok(g.a, g.b)); return g; }
const GATES = ['Tested', 'Good in practice', 'Good on unseen prices', 'Survives double costs', 'Kept'];
function examine(c, g) { // returns how many gates it passed (1 = only tested) and its scores
  const q = Math.floor(c.length * SPLIT), n = c.length, sig = signals(c, g), pr = score(backtest(c, g, 300, q, COST, sig)); if (!(pr.sharpe > .8 && pr.n >= 20)) return { gate: 1 };
  const un = score(backtest(c, g, q, n, COST, sig)); if (!(un.sharpe > .5 && un.n >= 8 && un.sharpe > hold(c, q, n).sharpe)) return { gate: 2 };
  if (!(score(backtest(c, g, q, n, COST * 2, sig)).sharpe > .4)) return { gate: 3 };
  const by = [[.8, 1], [1.2, 1], [1, .8], [1, 1.2]].map(([x, y]) => fit({ ...g, a: g.a * x, b: g.b * y })).filter(h => KINDS[h.k].ok(h.a, h.b)).map(h => score(backtest(c, h, q, n)).sharpe); // a lucky hit falls apart when its numbers move a little
  if (Math.min(...by) <= 0 || by.reduce((a, b) => a + b, 0) / by.length < .3) return { gate: 4 };
  return { gate: 5, pr: pr.sharpe, un: un.sharpe }; }
function research(s, D, count, now = Date.now()) { const R = rng(s.seed + s.tried); let found = 0; for (let j = 0; j < count; j++) { const g = invent(s, R), r = examine(D[g.m], g), l = s.learn[g.k + g.m] ||= [0, 0]; l[0]++; if (r.gate > 1) l[1]++; s.tried++; for (let k = 0; k < r.gate; k++) s.gate[k]++;
    if (r.gate === 5 && !s.no.includes(gid(g)) && !s.kept.some(x => near(x.g, g))) { s.kept.push({ g, pr: +r.pr.toFixed(2), un: +r.un.toFixed(2), at: now }); found++; } }
  const live = new Set(s.runs.map(r => gid(r.g))); s.kept.sort((a, b) => Math.min(b.pr, b.un) - Math.min(a.pr, a.un)); s.kept = s.kept.filter((x, k) => k < 40 || live.has(gid(x.g))); return found; }
const luck = (s, D) => { const y = D.BTC.length * (1 - SPLIT) / YEAR; return s.gate[1] > 1 ? Math.sqrt(2 * Math.log(s.gate[1]) / y) : 0; }; // best score that this many tries reach by pure chance
// ---------- the pretend account: replayed from the prices, so it is right even after days without opening the app
const active = s => s.runs.filter(r => !r.t1);
function approve(s, g, now = Date.now()) { if (active(s).length >= SLOTS || active(s).some(r => gid(r.g) === gid(g))) return false; s.runs.push({ g, t0: now }); return true; }
function replay(c, r) { let a = c.findIndex(x => x[0] > r.t0); if (a < 0) a = c.length; let b = r.t1 ? c.findIndex(x => x[0] + H4 > r.t1) : c.length; if (b < a) b = r.t1 && b >= 0 ? a : c.length; const t = backtest(c, r.g, a, b); if (r.t1 && t.open) { const o = t.open; o.t1 = r.t1; o.p1 = o.now * (1 - COST); o.why = 'stopped'; t.trades.push(o); t.open = null; } return { ...t, a, b, ...score(t) }; }
function account(s, D) { const runs = s.runs.map(r => ({ r, ...replay(D[r.g.m], r) })), t0 = Math.min(...s.runs.map(r => r.t0)), days = new Map(); let money = START;
  for (const x of runs) { let e = 1; x.money = SLOT * x.total; money += x.money; const c = D[x.r.g.m]; x.ret.forEach((v, j) => { const was = e; e *= 1 + v; const t = c[x.a + j][0]; days.set(t, (days.get(t) || 0) + SLOT * (e - was)); }); }
  let m = START; const curve = [...days].sort((a, b) => a[0] - b[0]).map(([t, v]) => [t, m += v]); return { runs, money, curve, t0 }; }
const mend = s => { if (!s || s.v !== 1 || typeof s !== 'object') return fresh(); const f = fresh(); for (const k in f) if (typeof s[k] !== typeof f[k] || Array.isArray(s[k]) !== Array.isArray(f[k])) s[k] = f[k]; const good = g => g && KINDS[g.k] && COINS.includes(g.m) && g.a > 0 && g.b > 0 && g.stop > 0; s.kept = s.kept.filter(x => good(x.g)); s.runs = s.runs.filter(x => good(x.g) && x.t0 > 0); return s; };
