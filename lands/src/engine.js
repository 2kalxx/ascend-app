// Thousand Lands: all rules, no drawing. One fixed map of 1000 sectors, nothing is ever reset.
const N = 1000, R0 = .4, CITYCAP = .55, SURPLUS = .6, /* at .6 a factory always earns more than selling its goods raw */ OFFMAX = 12 * 3600, SEED = 20261231;
// region: name, colour, its own raw goods (weight), order = price tier
const REGION = [['Greenwood', '#5ecb3e'], ['Golden Fields', '#f0c63a'], ['Red Hills', '#ee8a3c'], ['Cotton Plains', '#f4e6c4'], ['Coral Coast', '#ffb199'], ['Orchard Valley', '#a8d93f'], ['Snow Peaks', '#d9ecfa'], ['Dye Meadows', '#e58ad8'], ['Jungle', '#2fa66a'], ['Amber Desert', '#e8b56a'], ['Gem Highlands', '#9b7bea'], ['Star Frontier', '#6f8fb8']];
// goods: id, name, picture, region, look; raw when no inputs, otherwise [input, amount]...
const G = [
  ['wood', 'Logs', 'wood', 0, 'tree'], ['stone', 'Stone', 'rock', 0, 'mine'], ['berry', 'Berries', 'blueberries', 0, 'bush'],
  ['plank', 'Boards', 'x-plank', 0, 'mill', ['wood', 2]], ['chair', 'Furniture', 'chair', 0, 'shed', ['plank', 2]], ['jam', 'Jam', 'honey-pot', 0, 'food', ['berry', 2]], ['house', 'Garden houses', 'house', 0, 'shed', ['plank', 2], ['stone', 2]],
  ['wheat', 'Wheat', 'sheaf-of-rice', 1, 'field'], ['milk', 'Milk', 'glass-of-milk', 1, 'pen'], ['egg', 'Eggs', 'egg', 1, 'pen'],
  ['flour', 'Flour', 'x-flour', 1, 'mill', ['wheat', 2]], ['bread', 'Bread', 'bread', 1, 'food', ['flour', 2]], ['cheese', 'Cheese', 'cheese-wedge', 1, 'food', ['milk', 2]], ['cake', 'Cake', 'birthday-cake', 1, 'food', ['flour', 1], ['egg', 1], ['milk', 1]], ['pizza', 'Pizza', 'pizza', 1, 'food', ['bread', 1], ['cheese', 1]],
  ['iron', 'Iron ore', 'x-iron', 2, 'mine'], ['coal', 'Coal', 'x-coal', 2, 'mine'], ['clay', 'Clay', 'amphora', 2, 'pit'],
  ['steel', 'Steel', 'x-steel', 2, 'plant', ['iron', 2], ['coal', 1]], ['brick', 'Bricks', 'brick', 2, 'plant', ['clay', 2], ['coal', 1]], ['tool', 'Tools', 'hammer-and-wrench', 2, 'plant', ['steel', 1], ['plank', 1]], ['villa', 'Town houses', 'house-with-garden', 2, 'shed', ['brick', 2], ['chair', 1]],
  ['cotton', 'Cotton', 'x-cotton', 3, 'field'], ['wool', 'Wool', 'ewe', 3, 'pen'], ['yarn', 'Yarn', 'yarn', 3, 'cloth', ['wool', 2]], ['fabric', 'Cotton fabric', 'x-fabric', 3, 'cloth', ['cotton', 2]], ['scarf', 'Scarves', 'scarf', 3, 'cloth', ['yarn', 2]], ['shirt', 'T-shirts', 't-shirt', 3, 'cloth', ['fabric', 2]], ['bag', 'Backpacks', 'backpack', 3, 'cloth', ['fabric', 1], ['yarn', 1], ['tool', 1]],
  ['fish', 'Fish', 'fish', 4, 'pier'], ['salt', 'Salt', 'salt', 4, 'pit'], ['shell', 'Pearl shells', 'oyster', 4, 'pier'],
  ['can', 'Canned fish', 'canned-food', 4, 'food', ['fish', 1], ['steel', 1]], ['sushi', 'Sushi', 'sushi', 4, 'food', ['fish', 2], ['salt', 1]], ['pearl', 'Pearl chains', 'prayer-beads', 4, 'cloth', ['shell', 2], ['yarn', 1]],
  ['apple', 'Apples', 'red-apple', 5, 'tree'], ['grape', 'Grapes', 'grapes', 5, 'field'], ['honey', 'Honey', 'honeybee', 5, 'bush'],
  ['juice', 'Juice', 'beverage-box', 5, 'food', ['apple', 2]], ['candy', 'Candy', 'candy', 5, 'food', ['honey', 1], ['apple', 1]], ['wine', 'Wine', 'wine-glass', 5, 'food', ['grape', 2], ['wood', 1]], ['cosm', 'Hand cream', 'lotion-bottle', 5, 'lab', ['honey', 2], ['milk', 1]],
  ['ice', 'Ice', 'ice', 6, 'pit'], ['silver', 'Silver', 'x-silver', 6, 'mine'], ['fur', 'Mountain wool', 'llama', 6, 'pen'],
  ['cream', 'Ice cream', 'ice-cream', 6, 'food', ['ice', 1], ['milk', 1], ['berry', 1]], ['coat', 'Coats', 'coat', 6, 'cloth', ['fur', 2], ['fabric', 1]], ['bell', 'Silver bells', 'bell', 6, 'plant', ['silver', 2]],
  ['dye', 'Flower dye', 'hibiscus', 7, 'bush'], ['silk', 'Silk', 'butterfly', 7, 'bush'], ['satin', 'Silk fabric', 'ribbon', 7, 'cloth', ['silk', 2], ['dye', 1]], ['dress', 'Dresses', 'dress', 7, 'cloth', ['satin', 2]], ['kimono', 'Kimonos', 'kimono', 7, 'cloth', ['satin', 1], ['fabric', 2], ['dye', 1]], ['paint', 'Paint sets', 'artist-palette', 7, 'lab', ['dye', 2], ['plank', 1]],
  ['cocoa', 'Cocoa', 'chestnut', 8, 'tree'], ['coffee', 'Coffee beans', 'beans', 8, 'bush'], ['rubber', 'Rubber', 'coconut', 8, 'tree'],
  ['choc', 'Chocolate', 'chocolate-bar', 8, 'food', ['cocoa', 2], ['milk', 1]], ['cup', 'Coffee', 'hot-beverage', 8, 'food', ['coffee', 2]], ['shoe', 'Sneakers', 'running-shoe', 8, 'cloth', ['rubber', 1], ['fabric', 1], ['dye', 1]], ['bike', 'Bicycles', 'bicycle', 8, 'plant', ['rubber', 1], ['steel', 2]],
  ['oil', 'Oil', 'oil-drum', 9, 'pump'], ['sand', 'Sand', 'desert', 9, 'pit'], ['copper', 'Copper', 'x-copper', 9, 'mine'],
  ['glass', 'Glass', 'window', 9, 'plant', ['sand', 2], ['coal', 1]], ['fuel', 'Fuel', 'fuel-pump', 9, 'plant', ['oil', 2]], ['toy', 'Toys', 'teddy-bear', 9, 'cloth', ['oil', 1], ['fabric', 1], ['dye', 1]], ['lamp', 'Lamps', 'light-bulb', 9, 'lab', ['glass', 1], ['copper', 1]], ['chip', 'Electronics', 'desktop-computer', 9, 'lab', ['sand', 1], ['copper', 2]], ['car', 'Cars', 'automobile', 9, 'plant', ['steel', 1], ['rubber', 1], ['glass', 1], ['fuel', 1]],
  ['gold', 'Gold', 'x-gold', 10, 'mine'], ['gem', 'Gems', 'gem-stone', 10, 'mine'],
  ['ring', 'Rings', 'ring', 10, 'lab', ['gold', 1], ['gem', 1]], ['watch', 'Watches', 'watch', 10, 'lab', ['gold', 1], ['glass', 1], ['chip', 1]], ['crown', 'Crowns', 'crown', 10, 'lab', ['gold', 2], ['gem', 1], ['satin', 1]],
  ['lith', 'Lithium', 'high-voltage', 11, 'pit'], ['titan', 'Titanium', 'x-titan', 11, 'mine'],
  ['batt', 'Batteries', 'battery', 11, 'lab', ['lith', 2]], ['phone', 'Phones', 'mobile-phone', 11, 'lab', ['batt', 1], ['chip', 1], ['glass', 1]], ['robot', 'Robots', 'robot', 11, 'lab', ['titan', 1], ['chip', 1], ['batt', 1]], ['plane', 'Planes', 'airplane', 11, 'plant', ['titan', 2], ['fuel', 1], ['fabric', 1]], ['sat', 'Satellites', 'satellite', 11, 'lab', ['titan', 1], ['chip', 1], ['gold', 1]], ['rocket', 'Rockets', 'rocket', 11, 'plant', ['titan', 2], ['fuel', 2], ['chip', 1]],
].map(([id, name, pic, reg, look, ...inp], i) => ({ i, id, name, pic, reg, look, inp }));
const ID = Object.fromEntries(G.map(g => [g.id, g.i])); G.forEach(g => { g.inp = g.inp.map(([k, q]) => [ID[k], q]); g.price = g.inp.length ? g.inp.reduce((a, [k, q]) => a + G[k].price * q, 0) * 1.75 : (2 + g.i % 3 * .4) * 2.9 ** g.reg; g.eat = []; }); G.forEach(g => g.inp.forEach(([k, q]) => G[k].eat.push([g.i, q])));
const CITY = G.length, TYPES = CITY + 1;

/* ---------- the map: grown once from a fixed seed, always the same, saves depend on it ---------- */
const DIR = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]], key = (q, r) => q * 1000 + r;
const MAP = (() => { let s = SEED; const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const H = [], at = new Map(), open = new Map([[0, [0, 0, 0]]]);
  while (H.length < N) { let b = null, bk; for (const [k, o] of open) if (!b || o[2] < b[2]) { b = o; bk = k; } open.delete(bk); const [q, r] = b, x = q + r / 2, y = r * .866; at.set(key(q, r), H.length); H.push({ i: H.length, q, r, x, y, t: 'plot', g: -1 });
    for (const [a, c] of DIR) { const Q = q + a, R = r + c, k = key(Q, R); if (!at.has(k) && !open.has(k)) { const X = Q + R / 2, Y = R * .866, d = Math.hypot(X * 1.12, Y * .9); open.set(k, [Q, R, d < 4 ? d : d + rnd() * 5 + 2.4 * Math.sin(X * .55 + 1) * Math.cos(Y * .5)]); } } }
  H.forEach(h => { h.n = DIR.map(([a, c]) => at.get(key(h.q + a, h.r + c))).filter(n => n !== undefined); });
  // regions: Greenwood in the middle, four around it, seven outside
  const seat = [[0, 0]]; for (let i = 0; i < 4; i++) { const a = .5 + i * Math.PI / 2; seat.push([Math.cos(a) * 8.4, Math.sin(a) * 9]); } for (let i = 0; i < 7; i++) { const a = -.3 + i * Math.PI * 2 / 7; seat.push([Math.cos(a) * 13.6, Math.sin(a) * 16]); }
  H.forEach(h => { let b = 1e9; seat.forEach(([x, y], i) => { const d = Math.hypot(h.x - x, h.y - y) + .6 * Math.sin(h.x * 1.7 + i) + .6 * Math.cos(h.y * 1.9 + i); if (d < b) { b = d; h.reg = i; } }); });
  const put = (h, t, g = -1) => { h.t = t; h.g = g; };
  REGION.forEach((_, reg) => { const L = H.filter(h => h.reg === reg && h.i > 6), free = []; for (const h of L) free.splice(Math.floor(rnd() * (free.length + 1)), 0, h);
    const raw = G.filter(g => g.reg === reg && !g.inp.length), made = G.filter(g => g.reg === reg && g.inp.length), take = f => { const k = f ? free.findIndex(f) : 0; return free.splice(k < 0 ? 0 : k, 1)[0]; };
    for (let c = 0; c < Math.max(3, Math.round(L.length / 24)); c++) put(take(h => h.n.every(n => H[n].t !== 'city')), 'city'); put(take(), 'wonder');
    for (const g of made) put(take(), 'make', g.i); for (let c = 0; c < Math.round(L.length / 22); c++) put(take(), 'chest');
    for (let c = 0, m = Math.round(L.length * .42); c < m; c++) put(take(), 'raw', raw[c % raw.length].i); });
  put(H[0], 'city'); put(H[1], 'raw', ID.wood); put(H[2], 'raw', ID.wood); put(H[3], 'make', ID.plank); put(H[4], 'plot'); put(H[5], 'raw', ID.berry); put(H[6], 'chest'); H.slice(0, 7).forEach(h => h.reg = 0);
  return H; })();
const COUNT = REGION.map((_, r) => MAP.filter(h => h.reg === r).length);

const TECH = [['Better machines', 'high-voltage', 'Everything is made faster', .08], ['Good reputation', 'handshake', 'Every product sells for more', .08], ['Land office', 'world-map', 'Sectors cost less', -.04], ['Cheap engineers', 'gear', 'Upgrades cost less', -.04], ['Trade fairs', 'ferris-wheel', 'Cities buy more of each product', .1]], techCost = l => 5 + l * 4, TMAX = 15;
const fresh = now => ({ v: 1, coin: 30, gem: 0, own: [0], plot: {}, lv: Array(TYPES).fill(1), tech: TECH.map(() => 0), order: [], rush: 0, rushAt: 0, made: {}, auto: { on: false, land: true, up: true, build: true }, tut: 0, last: now, played: 0, sound: true, earned: 0, orders: 0 });
/** Reads a save; anything broken falls back to the default. */
function load(j, now) { const s = fresh(now); if (!j || typeof j !== 'object') return s; for (const k in s) if (typeof j[k] === typeof s[k] && j[k] !== null) s[k] = j[k];
  for (const k of ['coin', 'gem', 'rush', 'rushAt', 'last', 'played', 'earned']) if (!Number.isFinite(s[k])) s[k] = fresh(now)[k];
  s.own = [...new Set([0, ...(Array.isArray(s.own) ? s.own : [])])].filter(i => Number.isInteger(i) && i >= 0 && i < N); s.lv = fresh(now).lv.map((d, i) => s.lv[i] >= 1 ? Math.floor(s.lv[i]) : d); s.tech = TECH.map((_, i) => s.tech[i] > 0 ? Math.min(TMAX, Math.floor(s.tech[i])) : 0); s.auto = { ...fresh(now).auto, ...s.auto }; if (!Array.isArray(s.order)) s.order = []; if (s.last > now) s.last = now; return s; }

/* ---------- economy ---------- */
const mult = l => (1 + .25 * (l - 1)) * 2 ** Math.floor(l / 10), tech = (s, i) => 1 + s.tech[i] * TECH[i][3];
const site = (s, i) => { const h = MAP[i]; return h.t === 'plot' ? s.plot[i] ?? -1 : h.t === 'raw' || h.t === 'make' ? h.g : h.t === 'city' ? CITY : -1; };
const linked = (a, b) => a >= 0 && b >= 0 && a < CITY && b < CITY && (a === b && !G[a].inp.length || G[a].inp.some(e => e[0] === b) || G[b].inp.some(e => e[0] === a));
/** Everything that only changes when land or buildings change. */
function survey(s) { const own = new Uint8Array(N); s.own.forEach(i => own[i] = 1); const w = new Float64Array(TYPES), n = new Uint16Array(TYPES), reg = REGION.map(() => 0); let wonders = 0, full = 0;
  for (const i of s.own) { const h = MAP[i], t = site(s, i); reg[h.reg]++; if (h.t === 'wonder') wonders++; if (t < 0) continue; n[t]++; w[t] += 1 + .15 * h.n.reduce((a, b) => a + (own[b] && linked(t, site(s, b)) ? 1 : 0), 0); }
  reg.forEach((c, r) => { if (c === COUNT[r]) full++; }); return { own, w, n, reg, wonders, full, bonus: (1 + .1 * wonders) * (1 + .25 * full) }; }
/** Goods per second made, used and sold, and the income. */
function flow(s, v, lv = s.lv, w = v.w) { const make = new Float64Array(CITY), need = new Float64Array(CITY), used = new Float64Array(CITY), sold = new Float64Array(CITY), sp = R0 * tech(s, 0); let inc = 0;
  for (const g of G) for (const [k, q] of g.inp) need[k] += w[g.i] * mult(lv[g.i]) * sp * q;
  for (const g of G) { let c = w[g.i] * mult(lv[g.i]) * sp; if (c) { let f = 1; for (const [k] of g.inp) f = Math.min(f, need[k] ? make[k] / need[k] : 0); c *= f; for (const [k, q] of g.inp) used[k] += c * q; } make[g.i] = c; }
  const cap = w[CITY] * CITYCAP * mult(lv[CITY]) * tech(s, 4), pr = tech(s, 1) * v.bonus; inc = .5 * v.n[CITY]; // a little tax, so nobody can ever be stuck
  for (const g of G) { const o = Math.max(0, make[g.i] - used[g.i]); sold[g.i] = o; inc += (Math.min(o, cap) + Math.max(0, o - cap) * SURPLUS) * g.price * pr; }
  return { make, need, used, sold, cap, inc, pr }; }
const LA = 4, LB = 2.3, LC = 1.0036, LD = 4.4, UG = 1.32; // price curve, tuned with test/sim.js: about 59 days non-stop for all 1000 sectors
const KIND = { plot: .55, raw: 1, make: 1.5, city: 1.8, chest: 1.1, wonder: 4 }, land = (s, i) => { const h = MAP[i], n = s.own.length, c = Math.ceil(LA * KIND[h.t] * n ** LB * LC ** n * LD ** h.reg * tech(s, 2)); return h.t === 'raw' && !h.reg && c > 10 && !s.own.some(i => MAP[i].t === 'raw') ? 10 : c; }; // the first forest is always cheap, or empty land could eat all the money
const upCost = (s, t) => Math.ceil((t === CITY ? 40 : G[t].price * 11 + 6) * UG ** (s.lv[t] - 1) * (t === CITY ? 1.17 ** (s.lv[t] - 1) : 1) * tech(s, 3)), buildCost = (s, g) => Math.ceil(G[g].price * 26 * 1.09 ** Object.values(s.plot).filter(x => x === g).length + 20);
const known = (s, g) => s.own.some(i => MAP[i].g === g), frontier = (s, own) => { const f = new Set(); for (const i of s.own) for (const n of MAP[i].n) if (!own[n]) f.add(n); return [...f]; };
function buy(s, i, v) { if (v.own[i] || !MAP[i].n.some(n => v.own[n])) return null; const c = land(s, i); if (s.coin < c) return null; s.coin -= c; s.own.push(i); const h = MAP[i], r = { t: h.t, g: h.g }; if (h.t === 'chest') { r.gem = 3 + h.reg; r.coin = Math.ceil(c * 1.5); s.gem += r.gem; s.coin += r.coin; } if (h.t === 'wonder') { r.gem = 15; s.gem += 15; } const nv = survey(s); if (nv.reg[h.reg] === COUNT[h.reg]) { r.full = h.reg; s.gem += 30; } return r; }
const upgrade = (s, t) => { const c = upCost(s, t); if (s.coin < c) return false; s.coin -= c; s.lv[t]++; return true; };
const build = (s, i, g) => { const c = buildCost(s, g); if (MAP[i].t !== 'plot' || !s.own.includes(i) || s.plot[i] === g || !known(s, g) || s.coin < c) return false; s.coin -= c; s.plot[i] = g; return true; };
const learn = (s, i) => { const c = techCost(s.tech[i]); if (s.tech[i] >= TMAX || s.gem < c) return false; s.gem -= c; s.tech[i]++; return true; };
/* ---------- orders: always three, never needed to go on ---------- */
function orders(s, f, rnd = Math.random) { s.order = s.order.filter(o => G[o.g] && o.n > 0); while (s.order.length < 3) { const l = G.filter(g => f.make[g.i] > 0 && !s.order.some(o => o.g === g.i)); if (!l.length) return; const g = l[Math.floor((1 - (1 - rnd()) ** 1.6) * l.length)]; s.order.push({ g: g.i, n: Math.max(5, Math.ceil(f.make[g.i] * (90 + rnd() * 240))), d: 0, gem: 2 + Math.floor(rnd() * 3) + (g.inp.length > 1 ? 1 : 0) }); } }
const deliver = (s, k, inc) => { const o = s.order[k]; if (!o || o.d < o.n) return null; const r = { gem: o.gem, coin: Math.ceil(inc * 45) }; s.gem += r.gem; s.coin += r.coin; s.orders++; s.order.splice(k, 1); return r; };
/** Lets time pass; rush doubles the seconds that fall inside it. */
function tick(s, f, now) { let dt = Math.max(0, (now - s.last) / 1000); const away = dt > 60; dt = Math.min(dt, OFFMAX); const rush = Math.max(0, Math.min(dt, (s.rush - s.last) / 1000)); s.last = now; const sec = dt + rush, got = f.inc * sec; s.coin += got; s.earned += got; if (!away) s.played += dt; for (const o of s.order) o.d = Math.min(o.n, o.d + f.make[o.g] * sec); return got; }
const RUSH = 120, REST = 600, rush = (s, now) => { if (now < s.rushAt) return false; s.rush = now + RUSH * 1000; s.rushAt = now + REST * 1000; return true; };
/** The next sensible purchase: cheap land first, then whatever pays back soonest. */
function advise(s, v, f, a = s.auto) { const inc = f.inc; let b = null; const put = (kind, x, c, gain, y) => { const p = c / Math.max(gain, 1e-9); if (!b || p < b.p) b = { kind, x, y, c, p }; };
  const LIKE = { raw: .5, make: .55, city: .7, chest: .4, wonder: .5, plot: 1 };
  const fr = a.land ? frontier(s, v.own).map(i => ({ i, c: land(s, i), k: s.own.length < 3 && MAP[i].t === 'raw' ? 0 : land(s, i) * LIKE[MAP[i].t] })).sort((x, y) => x.k - y.k) : []; if (fr[0] && fr[0].c <= inc * 75) return { kind: 'land', x: fr[0].i, c: fr[0].c, p: 0 };
  if (a.up) for (let t = 0; t < TYPES; t++) if (v.n[t]) { const l = s.lv.slice(); l[t]++; put('up', t, upCost(s, t), flow(s, v, l).inc - f.inc); }
  if (a.build) { const e = s.own.find(i => MAP[i].t === 'plot' && s.plot[i] === undefined); if (e !== undefined) for (const g of G) if (v.n[g.i]) { const w = v.w.slice(); w[g.i] += 1 + .15 * MAP[e].n.reduce((q, m) => q + (v.own[m] && linked(g.i, site(s, m)) ? 1 : 0), 0); put('build', e, buildCost(s, g.i), flow(s, v, s.lv, w).inc - f.inc, g.i); } }
  if (fr[0] && (!b || b.p > 1500 || fr[0].c < b.c)) return { kind: 'land', x: fr[0].i, c: fr[0].c, p: 0 }; return b; }
const act = (s, v, a) => a.kind === 'land' ? buy(s, a.x, v) : a.kind === 'up' ? upgrade(s, a.x) : build(s, a.x, a.y);
if (typeof module !== 'undefined') module.exports = { N, G, ID, MAP, CITY, TYPES, REGION, COUNT, TECH, TMAX, techCost, fresh, load, survey, flow, land, upCost, buildCost, buy, upgrade, build, learn, orders, deliver, tick, rush, frontier, advise, act, site, known, mult };
