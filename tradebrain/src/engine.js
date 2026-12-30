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
// Two protections, for strategies with z: no buying while Bitcoin is below its 200-day average, and smaller bets when prices swing wildly.
const LONG = 1200, CALM = .4, warm = g => g.z ? LONG : 300;
function guard(D) { const b = D.BTC, up = new Map(); let sum = 0; b.forEach((x, i) => { sum += x[4]; if (i >= LONG) sum -= b[i - LONG][4]; if (i >= LONG) up.set(x[0], x[4] > sum / LONG); }); for (const m of COINS) D[m].ok = D[m].map(x => !!up.get(x[0])); return D; }
const swing = c => { if (c.swing) return c.swing; const o = new Float64Array(c.length).fill(1); let v = 0; for (let i = 1; i < c.length; i++) { v += (Math.log(c[i][4] / c[i - 1][4]) ** 2 - v) / 180; o[i] = Math.sqrt(v * YEAR); } return c.swing = o; };
function signals(c, g) { // 1 = wants in, -1 = wants out, 0 = no opinion
  const { k, a, b } = g, s = new Int8Array(c.length), w = 300;
  if (k === 'trend') { const x = ema(c, a), y = ema(c, b); for (let i = w; i < c.length; i++) s[i] = x[i] > y[i] ? 1 : -1; }
  if (k === 'breakout') { const x = edge(c, a, 2, 1), y = edge(c, b, 3, -1); for (let i = w; i < c.length; i++) s[i] = c[i][4] > x[i] ? 1 : c[i][4] < y[i] ? -1 : 0; }
  if (k === 'dip') { const x = rsi(c, a), y = ema(c, 200); for (let i = w; i < c.length; i++) s[i] = x[i] > 60 ? -1 : x[i] < b && c[i][4] > y[i] ? 1 : 0; }
  if (k === 'momentum') for (let i = w; i < c.length; i++) { const r = c[i][4] / c[i - a][4] - 1; s[i] = r > b / 100 ? 1 : r < 0 ? -1 : 0; }
  if (g.z && c.ok) for (let i = 0; i < s.length; i++) if (!c.ok[i]) s[i] = -1;
  return s; }
// Trades between candle from and to. Every result r already includes fee and slippage on both sides.
function backtest(c, g, from = 0, to = c.length, cost = COST, sig = signals(c, g)) {
  const trades = [], ret = new Float64Array(Math.max(0, to - from)), sw = g.z ? swing(c) : null; let open = null, wait = false, val = 1; // val: worth of the place, 1 when the last trade began
  const worth = p => 1 + open.size * (p / open.p0 - 1), shut = (i, p, why) => { open.t1 = c[i][0]; open.p1 = p * (1 - cost); open.r = open.p1 / open.p0 - 1; open.why = why; trades.push(open); const v = worth(open.p1); open = null; return v; };
  for (let i = Math.max(1, from); i < to; i++) { const [t, o, , l, cl] = c[i], s = sig[i - 1]; if (s < 0) wait = false; let v = 1;
    if (!open && s > 0 && !wait) { open = { t0: t, p0: o * (1 + cost), stop: o * (1 - g.stop / 100), size: sw ? Math.min(1, CALM / sw[i - 1]) : 1 }; val = 1; }
    else if (open && s < 0) { v = shut(i, o, 'signal'); ret[i - from] = v / val - 1; continue; }
    if (open) { if (l <= open.stop) { v = shut(i, Math.min(o, open.stop), 'stop'); wait = true; } else v = worth(cl); ret[i - from] = v / val - 1; val = v; } } // after a stop it waits for the next fresh signal
  if (open) { open.now = c[to - 1][4]; open.r = open.now * (1 - cost) / open.p0 - 1; }
  return { trades, open, ret }; }
function score({ trades, ret }) { let m = 0, v = 0, e = 1, top = 1, dd = 0; const n = ret.length || 1; for (const r of ret) { m += r; e *= 1 + r; top = Math.max(top, e); dd = Math.max(dd, 1 - e / top); } m /= n; for (const r of ret) v += (r - m) ** 2; const sd = Math.sqrt(v / n), win = trades.filter(t => t.r > 0), los = trades.filter(t => t.r <= 0), av = l => l.length ? l.reduce((a, t) => a + t.r, 0) / l.length : 0;
  return { sharpe: sd ? m / sd * Math.sqrt(YEAR) : 0, total: e - 1, dd, n: trades.length, win: trades.length ? win.length / trades.length : 0, avg: av(trades), up: av(win), down: av(los) }; }
const hold = (c, from, to) => { const ret = new Float64Array(to - from); for (let i = Math.max(1, from); i < to; i++) ret[i - from] = c[i][4] / c[i - 1][4] - 1; return score({ trades: [], ret }); };

// ---------- the lab: invent, sift, remember
const near = (g, h) => g.k === h.k && g.m === h.m && Math.abs(g.a / h.a - 1) < .15 && Math.abs(g.b / h.b - 1) < .15, gid = g => [g.k, g.m, g.a, g.b, g.stop, ...g.z ? ['z'] : []].join('-');
const fit = g => { const [[a0, a1], [b0, b1]] = KINDS[g.k].p; g.a = Math.min(a1, Math.max(a0, Math.round(g.a))); g.b = Math.min(b1, Math.max(b0, Math.round(g.b))); return g; };
const fresh = () => ({ v: 2, auto: true, tried: 0, gate: [0, 0, 0, 0, 0, 0], learn: {}, kept: [], no: [], runs: [], judge: {}, log: [], last: 0, seed: Date.now() % 1e9 });
const weight = l => l ? Math.min(.4, (l[1] + 1) / (l[0] + 8)) : .125; // how often this kind on this coin passed the practice years; unseen prices never feed back
function invent(s, R) { const cells = Object.keys(KINDS).flatMap(k => COINS.map(m => [k, m])), w = cells.map(([k, m]) => weight(s.learn[k + m])); let x = R() * w.reduce((a, b) => a + b, 0), i = 0; while (i < 15 && (x -= w[i]) > 0) i++; const [k, m] = cells[i], P = KINDS[k].p; let g; do g = fit({ k, m, a: P[0][0] * (P[0][1] / P[0][0]) ** R(), b: P[1][0] + (P[1][1] - P[1][0]) * R(), stop: 3 + Math.round(R() * 9), z: 1 }); while (!KINDS[k].ok(g.a, g.b)); return g; }
const GATES = ['Tested', 'Good in practice', 'Beats shuffled prices', 'Good on later prices', 'Survives double costs', 'Kept'];
function shuffled(c, R) { // the same candles in random order: same overall rise and swings, but no pattern left to find
  const o = c.map((x, i) => i ? [x[1] / c[i - 1][4], x[2] / x[1], x[3] / x[1], x[4] / x[1]] : [1, 1, 1, 1]); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } let p = c[0][4]; return o.map((x, i) => { const a = p * x[0]; p = a * x[3]; return [c[i][0], a, a * x[1], a * x[2], p]; }); }
const TRIES = 60;
function lucky(c, g, R) { const h = { ...g, z: 0 }, real = score(backtest(c, h, 300)).sharpe; let n = 0; for (let k = 0; k < TRIES; k++) if (score(backtest(shuffled(c, R), h, 300)).sharpe >= real && ++n > TRIES * .05) return true; return false; } // more than 5 % of random orders do as well
function examine(c, g, R) { // returns how many gates it passed (1 = only tested) and its scores
  const q = Math.floor(c.length * SPLIT), n = c.length, w = warm(g), sig = signals(c, g), pr = score(backtest(c, g, w, q, COST, sig)); if (!(pr.sharpe > .8 && pr.n >= 20 && pr.dd < .35)) return { gate: 1 };
  if (lucky(c.slice(0, q), g, R)) return { gate: 2 };
  const un = score(backtest(c, g, q, n, COST, sig)); if (!(un.sharpe > .5 && un.n >= 8 && un.sharpe > hold(c, q, n).sharpe)) return { gate: 3 };
  if (!(score(backtest(c, g, q, n, COST * 2, sig)).sharpe > .4)) return { gate: 4 };
  const by = [[.8, 1], [1.2, 1], [1, .8], [1, 1.2]].map(([x, y]) => fit({ ...g, a: g.a * x, b: g.b * y })).filter(h => KINDS[h.k].ok(h.a, h.b)).map(h => score(backtest(c, h, q, n)).sharpe); // a lucky hit falls apart when its numbers move a little
  if (Math.min(...by) <= 0 || by.reduce((a, b) => a + b, 0) / by.length < .3) return { gate: 5 };
  return { gate: 6, pr: pr.sharpe, un: un.sharpe }; }
function research(s, D, count, now = Date.now()) { const R = rng(s.seed + s.tried); let found = 0; for (let j = 0; j < count; j++) { const g = invent(s, R), r = examine(D[g.m], g, R), l = s.learn[g.k + g.m] ||= [0, 0]; l[0]++; if (r.gate > 1) l[1]++; s.tried++; for (let k = 0; k < r.gate; k++) s.gate[k]++;
    if (r.gate === 6 && !s.no.includes(gid(g)) && !s.kept.some(x => near(x.g, g))) { s.kept.push({ g, pr: +r.pr.toFixed(2), un: +r.un.toFixed(2), at: now }); found++; } }
  const live = new Set(s.runs.map(r => gid(r.g))); s.kept.sort((a, b) => Math.min(b.pr, b.un) - Math.min(a.pr, a.un)); const per = {}; s.kept = s.kept.filter(x => (per[x.g.k + x.g.m] = (per[x.g.k + x.g.m] || 0) + 1) < 5 || live.has(gid(x.g))); return found; }
const luck = (s, D) => { const y = D.BTC.length * (1 - SPLIT) / YEAR; return s.gate[2] > 1 ? Math.sqrt(2 * Math.log(s.gate[2]) / y) : 0; }; // best score that this many tries reach by pure chance
// ---------- the pretend account: replayed from the prices, so it is right even after days without opening the app
const active = s => s.runs.filter(r => !r.t1);
function approve(s, g, now = Date.now()) { if (active(s).length >= SLOTS || active(s).some(r => gid(r.g) === gid(g))) return false; s.runs.push({ g, t0: now }); return true; }
function replay(c, r) { let a = c.findIndex(x => x[0] > r.t0); if (a < 0) a = c.length; let b = r.t1 ? c.findIndex(x => x[0] + H4 > r.t1) : c.length; if (b < a) b = r.t1 && b >= 0 ? a : c.length; const t = backtest(c, r.g, a, b); if (r.t1 && t.open) { const o = t.open; o.t1 = r.t1; o.p1 = o.now * (1 - COST); o.why = 'stopped'; t.trades.push(o); t.open = null; } return { ...t, a, b, ...score(t) }; }
function account(s, D) { const runs = s.runs.map(r => ({ r, ...replay(D[r.g.m], r) })), t0 = Math.min(...s.runs.map(r => r.t0)), days = new Map(); let money = START;
  for (const x of runs) { let e = 1; x.money = SLOT * x.total; money += x.money; const c = D[x.r.g.m]; x.ret.forEach((v, j) => { const was = e; e *= 1 + v; const t = c[x.a + j][0]; days.set(t, (days.get(t) || 0) + SLOT * (e - was)); }); }
  let m = START; const curve = [...days].sort((a, b) => a[0] - b[0]).map(([t, v]) => [t, m += v]); return { runs, money, curve, t0 }; }
// One strategy per kind and coin and at most two per coin, so five places do not hold the same bet five times
function offers(s) { const live = active(s), used = new Set(live.map(r => r.g.k + r.g.m)), per = {}; for (const r of live) per[r.g.m] = (per[r.g.m] || 0) + 1; return s.kept.filter(x => { const k = x.g.k + x.g.m; if (used.has(k) || (per[x.g.m] || 0) > 1) return false; used.add(k); return per[x.g.m] = (per[x.g.m] || 0) + 1; }); }
const WEAK = -.15; // a place that lost this much is given to another strategy
function pilot(s, D, now = Date.now()) { const did = []; for (const x of account(s, D).runs) if (!x.r.t1 && x.total < WEAK) { x.r.t1 = now; s.no.push(gid(x.r.g)); s.kept = s.kept.filter(y => gid(y.g) !== gid(x.r.g)); did.push(['stop', x.r.g]); } for (const x of offers(s)) if (approve(s, x.g, now)) did.push(['start', x.g]); return did; }
// ---------- live: always up to the minute, both directions, no waiting for a good market
// half: candles of 30 minutes per signal candle; cross = always in the market, turtle = in and out several times a week per coin
const H05 = 18e5, LIVE = [{ n: 'Steady', k: 'cross', half: 2, a: 100, b: 400 }, { n: 'Fast', k: 'turtle', half: 1, a: 48, b: 16 }], LIVE_WARM = 4000, LIVE_STOP = .15;
function group(c, k) { const o = []; let w; for (const x of c) { const t = Math.floor(x[0] / (k * H05)) * k * H05; if (!w || w[0] !== t) { w = [t, x[1], x[2], x[3], x[4], 1]; o.push(w); } else { w[2] = Math.max(w[2], x[2]); w[3] = Math.min(w[3], x[3]); w[4] = x[4]; w[5]++; } } return o; }
function sides(c, r) { // 1 = bet on rising, -1 = bet on falling, 0 = out; known once that candle is finished
  const s = new Int8Array(c.length); let p = 0, a = c[0][4], b = a; for (let i = 1; i < c.length; i++) { const x = c[i][4]; if (r.k === 'cross') { a += (x - a) * 2 / (r.a + 1); b += (x - b) * 2 / (r.b + 1); s[i] = a > b ? 1 : -1; continue; }
    if (i <= r.a) continue; let H = 0, L = Infinity, h = 0, l = Infinity; for (let j = 1; j <= r.a; j++) { H = Math.max(H, c[i - j][2]); L = Math.min(L, c[i - j][3]); if (j <= r.b) { h = Math.max(h, c[i - j][2]); l = Math.min(l, c[i - j][3]); } } if (p > 0 && x < l || p < 0 && x > h) p = 0; if (x > H) p = 1; else if (x < L) p = -1; s[i] = p; } return s; }
function live(c, r, t0, p0, size, now) { // trades of one coin since t0 (first entry at p0), with now = the newest price
  const g = group(c, r.half), step = r.half * H05, sig = sides(g, r), trades = []; let i = g.findIndex(x => x[0] + step > t0) - 1, money = size, open = null, wait = 0; if (i < 0) return { trades, money, open, side: 0 };
  const val = (o, p) => Math.max(0, o.size * (1 + o.side * (p / o.p0 - 1) - COST)), go = (side, t, p) => { open = side && money > 0 ? { side, t0: t, p0: p, size: money * (1 - COST) } : null; }, shut = (t, p, why) => { money = val(open, p); trades.push({ ...open, t1: t, p1: p, r: money / open.size - 1, why }); open = null; };
  go(sig[i], t0, p0); for (i++; i < g.length; i++) { const x = g[i], w = sig[i - 1]; if (wait && w !== wait) wait = 0; if (x[0] > t0) { if (open && w !== open.side) shut(x[0], x[1], 'signal'); if (!open && w && !wait) go(w, x[0], x[1]); }
    if (open && (open.side > 0 ? x[3] <= open.p0 * (1 - LIVE_STOP) : x[2] >= open.p0 * (1 + LIVE_STOP)) && x[0] >= t0) { wait = open.side; const q = open.p0 * (1 - open.side * LIVE_STOP); shut(x[0] + step, open.side > 0 ? Math.min(q, x[1]) : Math.max(q, x[1]), 'stop'); } }
  if (g.at(-1)[5] === r.half) { const w = sig[g.length - 1], t = g.at(-1)[0] + step; if (t > t0) { if (open && w !== open.side) shut(t, now, 'signal'); if (!open && w && w !== wait) go(w, t, now); } } // the last candle is finished: act at once
  if (open) { open.now = now; money = val(open, now); open.r = money / open.size - 1; } return { trades, money, open }; }
function liveAll(L, C, P) { const l = LIVE.flatMap(r => COINS.map(m => ({ r, m, ...live(C[m], r, L.t0, L.p[m], START / LIVE.length / COINS.length, P[m]) }))); return { list: l, money: l.reduce((a, x) => a + x.money, 0) }; }
const goodLive = L => L && L.t0 > 0 && COINS.every(m => L.p?.[m] > 0) ? { t0: L.t0, p: Object.fromEntries(COINS.map(m => [m, L.p[m]])) } : null;

const mend = s => { if (!s || typeof s !== 'object' || !(s.v === 1 || s.v === 2)) return fresh(); const f = fresh(); if (s.v === 1) Object.assign(s, { v: 2, auto: true, tried: 0, gate: f.gate, learn: {}, kept: [], last: 0 }); // the tests are stricter now, so the search starts again; running strategies stay as they are
  for (const k in f) if (typeof s[k] !== typeof f[k] || Array.isArray(s[k]) !== Array.isArray(f[k])) s[k] = f[k]; const good = g => g && KINDS[g.k] && COINS.includes(g.m) && g.a > 0 && g.b > 0 && g.stop > 0; s.kept = s.kept.filter(x => good(x.g)); s.runs = s.runs.filter(x => good(x.g) && x.t0 > 0); return s; };
