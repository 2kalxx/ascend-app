// Foxfire Grove: all rules, no screen. The tests and the simulator run this file on its own.
const RAR = ['Worn', 'Plain', 'Fine', 'Good', 'Rare', 'Epic', 'Mythic', 'Celestial', 'Perfect'], RC = ['#a9aba4', '#6fa35f', '#3f86b8', '#9a5cc0', '#d98a2b', '#d9463f', '#d6b400', '#1fb9c4', '#e879c0'], RM = [1, 1.25, 1.6, 2.1, 2.8, 3.8, 5.2, 7.2, 10];
const SLOT = ['Weapon', 'Helm', 'Robe', 'Boots', 'Belt', 'Bracer', 'Ring', 'Beads', 'Talisman', 'Wings', 'Mirror', 'Curio'];
const KIND = [['Bamboo Sword', 'Moon Blade', 'Dawn Katana'], ['Straw Hat', 'Temple Helm', 'Star Crown'], ['Traveller Robe', 'Shrine Robe', 'Cloud Mantle'], ['Grass Sandals', 'Wind Boots', 'Sky Steps'], ['Rope Belt', 'Silk Sash', 'River Belt'], ['Cloth Wraps', 'Bronze Bracer', 'Thunder Guard'], ['Wooden Ring', 'Jade Ring', 'Comet Ring'], ['Prayer Beads', 'Amber Beads', 'Soul Beads'], ['Paper Charm', 'Twin Charm', 'Balance Seal'], ['Leaf Wings', 'Crane Wings', 'Phoenix Wings'], ['Tin Mirror', 'Bronze Mirror', 'Truth Mirror'], ['Clay Pagoda', 'Stone Pagoda', 'Summit Pagoda']];
const ST = ['stun', 'crit', 'combo', 'dodge', 'counter', 'steal'], SN = ['Stun', 'Crit', 'Combo', 'Dodge', 'Counter', 'Lifesteal'];
const SX = ['The enemy may miss its next turn.', 'Attacks may deal 1.75 times the damage.', 'Attacks may trigger another attack.', 'Attacks against you may miss.', 'You may strike back when hit.', 'Heals you by a part of the damage dealt.'];
const REALM = ['Qi Gathering', 'Foundation', 'Golden Core', 'Spirit Child', 'Soul Shaping', 'Void Walking', 'Unity', 'Great Ascent', 'Earth Immortal', 'Sky Immortal', 'True Immortal', 'Golden Immortal', 'Star Lord', 'Moon Lord', 'Sun Lord', 'Dao Seeker', 'Dao Master', 'Dao Ancestor', 'Heaven Fox', 'Nine-Tailed Sage'];
const PLACE = ['Mossy Hollow', 'Lantern Village', 'Reed Marsh', 'Whisper Bamboo', 'Scorpion Flats', 'Mist Peaks', 'Red Maple Pass', 'Sunken Shrine', 'Frost Steps', 'Ember Gorge', 'Cloud Sea', 'Moon Gate'];
const FOE = ['Moss Slime', 'Lantern Ghost', 'Reed Serpent', 'Bamboo Boar', 'Dusk Scorpion', 'Mist Bat', 'Moss Giant', 'Ink Dragon'];
const MOUNT = [['Nimbus', 0, -1], ['Lotus Seat', 480, 5], ['Paper Crane', 600, 3], ['Spirit Koi', 800, 0], ['Stone Turtle', 1000, 4], ['Flame Wheel', 1300, 1], ['White Tiger', 1800, 2], ['Jade Dragon', 2600, 1]];
const BEAST = [['Tanuki', 2], ['Moon Rabbit', 3], ['Lucky Hen', 5], ['Thunder Mole', 0], ['Ash Raven', 1], ['Bell Goat', 4], ['Snow Owl', 3], ['Baku', 5], ['Kirin', 2], ['Phoenix', 1]];
const RELIC = [['Dawn Bell', 'atk'], ['Turtle Shell', 'def'], ['Peach Pit', 'hp'], ['Wind Chime', 'agl'], ['Ghost Lantern', 'atk'], ['Dragon Pearl', 'hp']];
const LOOK = [['Shrine Fox', 0, 'Your first form'], ['Autumn Fox', 200, 'Red fur, maple robe'], ['Night Fox', 400, 'Black fur, silver eyes'], ['Frost Fox', 1200, 'Ice blue with a snow aura'], ['Bloom Fox', 2500, 'Cherry blossom robe and petals'], ['Ember Fox', 5000, 'Fire aura and golden robe'], ['Storm Fox', 9000, 'Violet fur and lightning'], ['Jade Sage', 16000, 'Green robe and jade halo'], ['Nine-Tailed Sage', 30000, 'Nine tails and a sun halo']];
const PATHS = [['Path of the Blade', 'crit', 'atk', 'Crit +8%, Attack +10%'], ['Path of the Shadow', 'combo', 'agl', 'Combo +8%, Agility +15%'], ['Path of the Mountain', 'counter', 'hp', 'Counter +8%, Health +10%']];
const MAT = { peach: 'Peach', stone: 'Spirit stone', jade: 'Jade', feather: 'Cloud feather', petal: 'Spirit petal', charm: 'Beast charm', tome: 'Bloodline tome', shard: 'Relic shard', duel: 'Duel scroll', herb: 'Herb' };
const MAXLV = 200, MAXTREE = 20, PER = 36; // one peach grows every 36 seconds
const DAY = t => { const d = new Date(t); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };

const fresh = now => ({ v: 1, name: 'Zenko', lv: 1, exp: 0, realm: 0, tree: 1, treeAt: 0, stage: 0, chap: 0, gear: Array(12).fill(null), has: { peach: 200, stone: 0, jade: 200, feather: 0, petal: 0, charm: 0, tome: 0, shard: 0, duel: 3, herb: 0 }, wait: null,
  mount: 0, mounts: [0], mlv: 1, mxp: 0, beast: -1, beasts: {}, wisp: 0, blood: Array(6).fill(null), relic: Array(6).fill(0), fire: 0, kind: 0, vipGot: 0, look: 0, looks: [0], path: -1, pills: 0, tower: 0, rank: 500, kin: 0, kinxp: 0, land: 1, landAt: now, last: now, frac: 0,
  quest: 0, done: { chop: 0, win: 0, duel: 0, epic: 0 }, ach: {}, day: 0, today: {}, sign: 0, signDay: 0, played: 0, auto: { on: false, show: 9, stop: false, stat: -1, wear: true, grow: true, road: true, fast: false }, tut: 0, seen: 1, sound: true });
/** Fills what an older save does not have yet and drops broken numbers. */
function load(o, now) {
  const f = fresh(now); if (!o || typeof o !== 'object') return f;
  const mix = (a, b) => { for (const k in a) if (b[k] === undefined || b[k] === null && a[k] !== null || typeof a[k] === 'number' && !Number.isFinite(b[k])) b[k] = a[k]; else if (a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) mix(a[k], b[k]); return b; };
  const s = mix(f, JSON.parse(JSON.stringify(o))); if (s.last > now) s.last = now; if (s.landAt > now) s.landAt = now; return s;
}

/* ---------- gear ---------- */
const pow = (l, r) => { const a = Math.floor(r), m = RM[Math.min(8, a)] + (RM[Math.min(8, a + 1)] - RM[Math.min(8, a)]) * (r - a); return (10 + 2 * l) * Math.pow(1.03, l) * m; };
const odds = t => { const c = (t - 1) * .4, w = RM.map((_, r) => r - c < 5 ? Math.exp(-((r - c) ** 2) / 1.3) : 0), n = w.reduce((a, b) => a + b); return w.map(x => x / n < .0002 ? 0 : x / n); };
function roll(s, rnd = Math.random) {
  let r = 0, q = rnd(); const o = odds(s.tree), n = o.reduce((a, b) => a + b); q *= n; while (r < 8 && (q -= o[r]) >= 0) r++; while (r > 0 && !o[r]) r--;
  return make(Math.floor(rnd() * 12), r, Math.max(1, s.lv - 2 + Math.floor(rnd() * 4)), rnd);
}
function make(s, r, l, rnd = Math.random) {
  const p = pow(l, r) * (.92 + rnd() * .16), x = [], v = () => Math.round((1.5 + rnd() * (1 + r * .7)) * 10) / 10;
  if (r >= 3) x.push([Math.floor(rnd() * 6), v()]); if (r >= 5) x.push([6 + Math.floor(rnd() * 6), v()]); if (r >= 7) { let k; do k = Math.floor(rnd() * 6); while (k === x[0][0]); x.push([k, v()]); }
  return { s, r, l, a: Math.max(1, Math.round(p * .5)), h: Math.max(1, Math.round(p * 3.2)), d: Math.max(1, Math.round(p * .12)), g: Math.max(1, Math.round(p * .1)), x };
}
/** What auto mode does with a find: 'wear', 'show' it to the player, or 'melt' it. */
function judge(s, i) { const a = s.auto, up = gain(s, i) > 0, fits = a.stat < 0 || i.r < 3 || i.x.some(q => q[0] === a.stat); if (i.r >= a.show || up && a.stop) return 'show'; return up && a.wear && (fits || !s.gear[i.s]) ? 'wear' : 'melt'; }
const itemName = i => RAR[i.r] + ' ' + KIND[i.s][i.r < 3 ? 0 : i.r < 6 ? 1 : 2], statName = k => k < 6 ? SN[k] : SN[k - 6] + ' Res.';
const salvage = i => ({ stone: Math.round((25 + i.l) * (1 + i.r * .15)) });

/* ---------- strength ---------- */
function stats(s) {
  const o = { atk: 20 + 4 * s.lv, hp: 140 + 26 * s.lv, def: 4 + s.lv, agl: 5 + s.lv, st: Array(6).fill(0), res: Array(6).fill(0) };
  for (const i of s.gear) if (i) { o.atk += i.a; o.hp += i.h; o.def += i.d; o.agl += i.g; for (const [k, v] of i.x) (k < 6 ? o.st : o.res)[k % 6] += v; }
  let all = 1 + s.realm * .05 + (s.looks.length - 1) * .02 + s.wisp * .01 + s.kin * .01 + s.pills * .003, m = { atk: 1, hp: 1, def: 1, agl: 1 };
  const mp = s.mlv * .006 + Math.floor((s.mlv - 1) / 10) * .02; m.atk += mp; m.hp += mp; m.def += mp;
  s.relic.forEach((n, i) => { m[RELIC[i][1]] += n * .012; });
  for (const b of s.blood) if (b) { if (b[0] < 4) m[['atk', 'hp', 'def', 'agl'][b[0]]] += b[1] / 100; else o.st[b[0] - 4] += b[1]; }
  if (s.beast >= 0) { const n = s.beasts[s.beast] || 1; o.st[BEAST[s.beast][1]] += 4 + n; } all += Object.values(s.beasts).reduce((a, n) => a + n * .005, 0);
  if (MOUNT[s.mount][2] >= 0) o.res[MOUNT[s.mount][2]] += 12;
  if (s.path >= 0) { o.st[ST.indexOf(PATHS[s.path][1])] += 8; m[PATHS[s.path][2]] += s.path === 1 ? .15 : .1; }
  for (const k in m) o[k] = Math.round(o[k] * m[k] * all);
  for (let i = 0; i < 6; i++) { o.st[i] = Math.min(75, Math.round(o.st[i] * 10) / 10); o.res[i] = Math.round(o.res[i] * 10) / 10; }
  o.cp = cp(o); return o;
}
const cp = o => Math.round((o.atk * 8 + o.hp * 1.25 + o.def * 10 + o.agl * 6) * (1 + (o.st.reduce((a, b) => a + b, 0) + .5 * o.res.reduce((a, b) => a + b, 0)) / 130));
/** What wearing the item would change. */
const gain = (s, i) => { const old = s.gear[i.s], a = stats(s).cp; s.gear[i.s] = i; const b = stats(s).cp; s.gear[i.s] = old; return b - a; };

/* ---------- growing ---------- */
const need = l => Math.round((40 + l * 18) * (1 + Math.pow(l / 22, 2)) / 10) * 10, gated = s => s.lv >= (s.realm + 1) * 10 && s.realm < REALM.length - 1;
function addExp(s, n) { s.exp += n; let up = 0; while (s.lv < MAXLV && !gated(s) && s.exp >= need(s.lv)) { s.exp -= need(s.lv); s.lv++; up++; } if (s.lv >= MAXLV || gated(s)) s.exp = Math.min(s.exp, need(s.lv)); return up; }
const give = (s, o) => { for (const k in o) s.has[k] = (s.has[k] || 0) + o[k]; return o; };
const pay = (s, o) => { for (const k in o) if ((s.has[k] || 0) < o[k]) return false; for (const k in o) s.has[k] -= o[k]; return true; };
const FIRE = 40, BURN = 8, burning = s => s.fire >= FIRE; // forty chops fill the foxfire, then eight finds come as if the tree were three levels higher
/** The golden crystal on the trunk. */
const spark = (s, rnd = Math.random) => { const n = rnd(); return give(s, n < .4 ? { peach: 6 + Math.floor(rnd() * 7) } : n < .75 ? { stone: Math.round((150 + s.lv * 20) * (1 + rnd())) } : n < .95 ? { jade: 10 } : { charm: 1, jade: 20 }); };
/** One swing. The item stays in s.wait until it is worn or salvaged, so closing the app loses nothing. */
function chop(s, rnd = Math.random) {
  if (s.wait || !pay(s, { peach: 1 })) return null; const i = s.wait = roll(burning(s) ? { ...s, tree: s.tree + 3 } : s, rnd); s.fire = (s.fire + 1) % (FIRE + BURN); s.done.chop++; s.today.chop = (s.today.chop || 0) + 1; if (i.r >= 5) s.done.epic++;
  i.extra = null; const T = [[2, 'feather', .05], [3, 'duel', .02], [4, 'charm', .025], [5, 'petal', .06], [7, 'tome', .03], [9, 'shard', .03], [11, 'herb', .08], [14, 'jade', .05]].filter(e => s.tree >= e[0]);
  for (const [, k, p] of T) if (rnd() < p) { const n = k === 'jade' ? 5 : 1; give(s, { [k]: n }); i.extra = [k, n]; break; } return i;
}
function settle(s, wear) { const i = s.wait; if (!i) return null; s.wait = null; let out = i; if (wear) { out = s.gear[i.s]; const { extra, ...clean } = i; s.gear[i.s] = clean; } const g = out ? give(s, salvage(out)) : {}; return { got: g, up: addExp(s, 10) }; }
const treeCost = t => Math.round(500 * Math.pow(t, 3.3) / 100) * 100, treeTime = t => Math.round(Math.pow(t, 2.4) * 160); // seconds
function treeUp(s, now) { if (s.treeAt || s.tree >= MAXTREE || !pay(s, { stone: treeCost(s.tree) })) return false; s.treeAt = now + treeTime(s.tree) * 1000; return true; }
const rush = (s, now) => Math.max(1, Math.ceil((s.treeAt - now) / 60000 / 3));
function treeRush(s, now) { if (!s.treeAt || !pay(s, { jade: rush(s, now) })) return false; s.treeAt = now; return true; }
/** Time passes, also while the app is closed. Returns what grew. */
function tick(s, now) {
  const d = DAY(now); if (s.day !== d) { s.day = d; s.today = {}; s.has.duel = Math.max(s.has.duel, 5); }
  const sec = Math.max(0, Math.min((now - s.last) / 1000, 12 * 3600)); s.last = now; s.frac += sec / PER; const n = Math.floor(s.frac); s.frac -= n; s.has.peach += n;
  if (s.treeAt && now >= s.treeAt) { s.treeAt = 0; s.tree++; return { peach: n, tree: true }; } return { peach: n };
}

/* ---------- fighting ---------- */
const hero = (l, r, k = 1) => { const p = pow(l, r) * 12 * k, all = 1 + l * .009; return { atk: Math.round((20 + 4 * l + p * .5) * all), hp: Math.round((140 + 26 * l + p * 3.2) * all), def: Math.round((4 + l + p * .12) * all), agl: Math.round((5 + l + p * .1) * all), st: Array(6).fill(0), res: Array(6).fill(0) }; };
function foe(n, k = 1) { // n: how far on the road
  const l = 1 + n * .8, r = Math.min(8, n * .045), o = hero(l, r, k * .7 * (n % 10 === 9 ? 1.18 : 1) * Math.min(1, .35 + n * .03)); const c = Math.min(28, 2 + n * .16), t = Math.floor(n / 10) % 8;
  o.st[t % 6] = Math.round(c * 10) / 10; o.st[(t + 2) % 6] = Math.round(c * 5) / 10; o.res[(t + 3) % 6] = Math.round(c * 5) / 10; o.kind = t; o.boss = n % 10 === 9; o.cp = cp(o); return o;
}
function fight(a, b, rnd = Math.random, rounds = 15) {
  const h = [a.hp, b.hp], u = [a, b], stun = [0, 0], log = []; let dealt = 0, r = 1; const chance = (i, k) => rnd() * 100 < u[i].st[k] - u[1 - i].res[k];
  const hit = (i, how) => { const t = 1 - i; if (h[0] <= 0 || h[1] <= 0) return; if (chance(t, 3)) { log.push([r, i, 'miss', 0, h[0], h[1]]); return; }
    const crit = chance(i, 1); let d = Math.max(u[i].atk * .12, u[i].atk - u[t].def) * (.9 + rnd() * .2) * (crit ? 1.75 : 1); d = Math.max(1, Math.round(d)); h[t] = Math.max(0, h[t] - d); if (!i) dealt += d;
    const heal = Math.max(0, u[i].st[5] - u[t].res[5]); if (heal) h[i] = Math.min(u[i].hp, h[i] + Math.round(d * heal / 100)); log.push([r, i, crit ? 'crit' : how, d, h[0], h[1]]);
    if (h[t] > 0) { if (chance(i, 0)) { stun[t] = 1; log.push([r, i, 'stun', 0, h[0], h[1]]); } if (how !== 'counter' && chance(t, 4)) hit(t, 'counter'); } };
  const first = a.agl >= b.agl ? 0 : 1;
  for (; r <= rounds && h[0] > 0 && h[1] > 0; r++) for (const i of [first, 1 - first]) { if (h[0] <= 0 || h[1] <= 0) break; if (stun[i]) { stun[i] = 0; log.push([r, i, 'dizzy', 0, h[0], h[1]]); continue; } hit(i, 'hit'); for (let c = 0; c < 3 && h[1 - i] > 0 && h[i] > 0 && rnd() * 100 < (u[i].st[2] - u[1 - i].res[2]) / (c + 1); c++) hit(i, 'combo'); }
  return { win: h[1] <= 0, log, dealt, rounds: Math.min(r - 1, rounds) };
}
const placeOf = n => PLACE[Math.floor(n / 10) % 12] + ' ' + (Math.floor(n / 10) + 1) + '-' + (n % 10 + 1), foeName = n => (n % 10 === 9 ? 'Elder ' : '') + FOE[Math.floor(n / 10) % 8];
const stageGift = n => ({ peach: 6 + Math.floor(n / 20), stone: 60 + n * 8, ...(n % 10 === 9 ? { jade: 30, feather: 2 } : n % 3 === 2 ? { feather: 1 } : { jade: 5 }) });
const chapGift = c => ({ jade: 40 + c * 10, peach: 40, charm: 1 + Math.floor(c / 3), tome: 1 + Math.floor(c / 4) });
const trial = s => { const o = hero((s.realm + 1) * 10, Math.min(8, s.realm * .42), .62); o.st[s.realm % 6] = 5 + s.realm; o.kind = 7; o.boss = true; o.cp = cp(o); return o; };
const towerFoe = f => { const o = foe(f * 1.15 + 6, 1); o.kind = f % 8; o.boss = f % 5 === 4; return o; };
const ladderFoe = r => { const n = (500 - r) / 500; return Object.assign(hero(4 + n * 150, Math.min(8, n * 8), .72), { kind: 'fox', st: [0, 4, 4, 4, 0, 0].map(x => x + Math.round(n * 12)), res: Array(6).fill(Math.round(n * 8)) }); };
const rivals = (s, rnd = Math.random) => [.8, .95, 1.1].map(k => { const o = stats(s), f = k * (.95 + rnd() * .1); for (const q of ['atk', 'hp', 'def', 'agl']) o[q] = Math.round(o[q] * f); o.st = o.st.map(() => Math.round(rnd() * 12)); o.res = o.res.map(() => Math.round(rnd() * 6)); o.kind = 'fox'; o.look = Math.floor(rnd() * LOOK.length); o.cp = cp(o); o.name = ['Hibiki', 'Momiji', 'Kaede', 'Sora', 'Tsuki', 'Ren', 'Yuzu', 'Koharu', 'Shion', 'Akane'][Math.floor(rnd() * 10)]; return o; });
/** All fights share this: who is met, and what a win or a loss brings. */
const MODES = {
  stage: { open: () => true, foe: s => foe(s.stage), name: s => foeName(s.stage), win: s => { const g = stageGift(s.stage); s.stage++; return g; } },
  trial: { open: s => gated(s) && s.exp >= need(s.lv), foe: trial, name: () => 'Tribulation Dragon', win: s => { s.realm++; addExp(s, 0); return { jade: 50 + s.realm * 10, peach: 40 }; } },
  duel: { lv: 8, left: s => s.has.duel, foe: (s, r) => r, name: (s, r) => r.name, cost: s => pay(s, { duel: 1 }), win: s => ({ stone: 200 + s.lv * 25, peach: 8, jade: 5 }), lose: s => ({ stone: 60 + s.lv * 8 }), after: s => s.done.duel++ },
  king: { lv: 20, left: s => 3 - (s.today.king || 0), foe: s => Object.assign(foe(Math.max(8, Math.round(s.lv * 1.1)), 1.02), { kind: 6, boss: true }), name: () => 'Demon King', cost: s => (s.today.king = (s.today.king || 0) + 1), win: s => ({ petal: 5 + Math.floor(s.lv / 15), jade: 15 }), lose: () => ({ petal: 2 }) },
  raid: { lv: 30, left: s => 2 - (s.today.raid || 0), foe: s => Object.assign(foe(s.lv, 1), { hp: 1e12, atk: Math.round(foe(s.lv, 1).atk * .45), kind: 3, boss: true }), name: () => 'Great Boar', cost: s => (s.today.raid = (s.today.raid || 0) + 1), any: (s, d) => ({ charm: 1 + Math.min(4, Math.floor(d / (stats(s).atk * 6))), stone: 300 + s.lv * 20 }) },
  tower: { lv: 25, foe: s => towerFoe(s.tower), name: s => 'Pagoda floor ' + (s.tower + 1), win: s => { s.tower++; return { shard: 1 + Math.floor(s.tower / 20), stone: 100 + s.tower * 8, ...(s.tower % 5 ? {} : { jade: 30 }) }; } },
  ladder: { lv: 40, left: s => 5 - (s.today.ladder || 0), foe: s => ladderFoe(s.rank), name: s => 'Rank ' + Math.max(1, s.rank - 1), cost: s => (s.today.ladder = (s.today.ladder || 0) + 1), win: s => { s.rank = Math.max(1, s.rank - Math.max(1, Math.round(s.rank * .04))); return { jade: 10, tome: 1 }; }, lose: () => ({ stone: 200 }) },
};
const can = (s, m) => { const q = MODES[m]; return s.lv >= (q.lv || 1) && (!q.open || q.open(s)) && (!q.left || q.left(s) > 0); };
function battle(s, m, arg, rnd = Math.random) {
  if (!can(s, m)) return null; const q = MODES[m], b = q.foe(s, arg), name = q.name(s, arg), a = stats(s); if (q.cost) q.cost(s); const f = fight(a, b, rnd); f.a = a; f.b = b; f.name = name; f.mode = m; f.where = m === 'stage' ? placeOf(s.stage) : name;
  f.got = give(s, q.any ? q.any(s, f.dealt) : f.win ? q.win(s) : q.lose ? q.lose(s) : {}); if (q.any) f.win = true; if (f.win) s.done.win++; if (q.after) q.after(s); return f;
}
/** How often the fight would be won, from a few tries. */
const hope = (s, m) => { const a = stats(s), b = MODES[m].foe(s); let n = 0; for (let i = 0; i < 6; i++) if (fight(a, b).win) n++; return n / 6; };

/* ---------- companions and other growth ---------- */
const mountNeed = l => 2 + Math.floor(l * l / 60), wispCost = l => 2 + Math.floor(l / 2), relicCost = l => 2 + l, kinNeed = l => 300 + l * 200, pillCost = 5;
const feed = s => { if (s.mlv >= 100 || !pay(s, { feather: 1 })) return false; if (++s.mxp >= mountNeed(s.mlv)) { s.mxp = 0; s.mlv++; } return true; };
const buyMount = (s, i) => !s.mounts.includes(i) && pay(s, { jade: MOUNT[i][1] }) && (s.mounts.push(i), s.mount = i, true), buyLook = (s, i) => !s.looks.includes(i) && pay(s, { jade: LOOK[i][1] }) && (s.looks.push(i), s.look = i, true);
function hatch(s, rnd = Math.random) { if (!pay(s, { charm: 1 })) return -1; const q = rnd(), i = q < .04 ? 9 : q < .1 ? 8 : Math.floor(rnd() * 8); s.beasts[i] = Math.min(20, (s.beasts[i] || 0) + 1); if (s.beast < 0) s.beast = i; return i; }
const wispUp = s => s.wisp < 60 && pay(s, { petal: wispCost(s.wisp) }) && (s.wisp++, true), relicUp = (s, i) => s.relic[i] < 40 && pay(s, { shard: relicCost(s.relic[i]) }) && (s.relic[i]++, true), pill = s => s.pills < 100 && pay(s, { herb: pillCost }) && (s.pills++, true);
/** Rolls a bloodline node; the better of old and new stays, so a roll is never a loss. */
function blood(s, i, rnd = Math.random) { if (!pay(s, { tome: 1 })) return null; const k = Math.floor(rnd() * 10), n = [k, Math.round((k < 4 ? 2 + rnd() * rnd() * 14 : 1 + rnd() * rnd() * 7) * 10) / 10], w = b => b ? b[1] * (b[0] < 4 ? 1 : 1.9) : 0, kept = w(n) > w(s.blood[i]); if (kept) s.blood[i] = n; return { n, kept }; }
const donate = s => { if (s.today.kin >= 5 || s.kin >= 30 || !pay(s, { stone: 500 + s.lv * 20 })) return false; s.today.kin = (s.today.kin || 0) + 1; s.kinxp += 100; give(s, { jade: 5 }); while (s.kinxp >= kinNeed(s.kin)) { s.kinxp -= kinNeed(s.kin); s.kin++; } return true; };
const landCost = l => 2000 * l * l, landMade = (s, now) => { const h = Math.min(12, (now - s.landAt) / 3.6e6); return { stone: Math.floor(h * (60 + s.lv * 6) * s.land), peach: Math.floor(h * 10 * (1 + s.land * .2)), herb: Math.floor(h * s.land * .5) }; };
const landTake = (s, now) => { const g = landMade(s, now); if (!g.stone) return null; s.landAt = now; return give(s, g); }, landUp = s => s.land < 10 && pay(s, { stone: landCost(s.land) }) && (s.land++, true);
const SIGN = [{ peach: 100, jade: 50 }, { feather: 10 }, { charm: 5 }, { jade: 200 }, { petal: 25 }, { tome: 6 }, { jade: 400, peach: 300 }], signOpen = s => s.signDay !== s.day, sign = s => { if (!signOpen(s)) return null; const g = SIGN[s.sign % 7]; s.sign++; s.signDay = s.day; return give(s, { ...g }); };
const SHOP = [['peach', 60, 60, 3], ['stone', 2000, 80, 5], ['feather', 5, 80, 4], ['petal', 5, 90, 4], ['charm', 1, 90, 5], ['tome', 1, 100, 5], ['shard', 4, 90, 4], ['duel', 2, 30, 3], ['herb', 5, 70, 4]];
const shopLeft = (s, i) => SHOP[i][3] - (s.today['b' + i] || 0), buy = (s, i) => { const [k, n, c] = SHOP[i]; if (shopLeft(s, i) < 1 || !pay(s, { jade: c })) return null; s.today['b' + i] = (s.today['b' + i] || 0) + 1; return give(s, { [k]: k === 'stone' ? n + s.lv * 100 : n }); };
const gift = s => { if (s.today.gift) return null; s.today.gift = 1; return give(s, { peach: 80, jade: 40, feather: 2 }); }, shrine = (s, rnd = Math.random) => { if (s.today.shrine) return null; s.today.shrine = 1; const n = rnd(); return give(s, n < .5 ? { peach: 50 } : n < .8 ? { jade: 60 } : n < .97 ? { charm: 3 } : { jade: 300 }); };

/* ---------- the wishing shop: a top-up shop without money. You pay with something nice for yourself. ---------- */
const WISH = [['A sip of water', 'Drink a glass of water', { jade: 120, peach: 40 }, 1], ['Ten deep breaths', 'Breathe in and out ten times', { jade: 200, petal: 6 }, 2], ['One good spin', 'Give your fidget spinner one spin', { jade: 150, feather: 6 }, 1], ['A stretch', 'Stand up and stretch', { jade: 250, charm: 2 }, 2], ['A smile', 'Smile at somebody, or at the fox', { jade: 180, tome: 2 }, 1], ['Fresh air', 'Open a window for a moment', { jade: 220, shard: 5 }, 2], ['One tidy thing', 'Put one thing back in its place', { jade: 300, herb: 6 }, 3], ['A kind message', 'Write something nice to a friend', { jade: 500, charm: 3, tome: 2 }, 5]];
const VIPN = v => 5 * v * (v + 1), vip = s => { let v = 0; while (v < 12 && (s.kind || 0) >= VIPN(v + 1)) v++; return v; }; // kindness points: 10, 30, 60 ...
function wish(s, i) { if (s.today['w' + i]) return null; s.today['w' + i] = 1; const v = vip(s), k = 1 + v * .1, first = !s.kind, g = {}; for (const q in WISH[i][2]) g[q] = Math.round(WISH[i][2][q] * k * (first ? 2 : 1)); s.kind = (s.kind || 0) + WISH[i][3]; return give(s, g); }
const vipGift = s => { if ((s.vipGot || 0) >= vip(s)) return null; const v = s.vipGot = (s.vipGot || 0) + 1; return give(s, { jade: 200 * v, peach: 50 * v, charm: v }); };

/* ---------- quests ---------- */
function quest(n) { const k = n % 5, c = Math.floor(n / 5); return [['Chop the tree', n ? 15 + c * 25 : 5, s => s.done.chop], ['Win fights', 2 + c * 4, s => s.done.win], ['Reach level', Math.min(MAXLV, 4 + c * 4), s => s.lv], ['Clear the road to stage', 5 + c * 5, s => s.stage], ['Grow the tree to level', Math.min(MAXTREE, 2 + Math.floor(c * .7)), s => s.tree]][k]; }
const questDone = s => { const q = quest(s.quest); return q[2](s) >= q[1]; }, questGift = n => ({ peach: 20 + Math.min(60, n), jade: 10 + Math.min(30, Math.floor(n / 3)) }), questTake = s => { if (!questDone(s)) return null; return give(s, questGift(s.quest++)); };
const ACH = [['chop', 'Chops', [100, 500, 2000, 8000, 30000], s => s.done.chop], ['lv', 'Level', [10, 30, 60, 100, 150], s => s.lv], ['stage', 'Stages cleared', [10, 40, 90, 150, 220], s => s.stage], ['epic', 'Epic or better finds', [1, 10, 60, 300, 1500], s => s.done.epic], ['tower', 'Pagoda floors', [5, 20, 50, 90, 140], s => s.tower], ['duel', 'Duels fought', [5, 30, 100, 300, 800], s => s.done.duel], ['beast', 'Beasts found', [1, 3, 5, 8, 10], s => Object.keys(s.beasts).length], ['look', 'Forms owned', [2, 3, 5, 7, 9], s => s.looks.length]];
const achDone = (s, i) => { const n = s.ach[ACH[i][0]] || 0; return n < 5 && ACH[i][3](s) >= ACH[i][2][n]; }, achTake = (s, i) => { if (!achDone(s, i)) return null; const n = s.ach[ACH[i][0]] || 0; s.ach[ACH[i][0]] = n + 1; return give(s, { jade: 40 + n * 60 }); };
/** Does everything that has no downside. Jade is left alone: what to buy is the player's choice. */
function grow(s, now) {
  let n = 0; const go = f => { while (f() && n < 400) n++; }; go(() => questTake(s)); ACH.forEach((_, i) => go(() => achTake(s, i))); go(() => feed(s)); go(() => wispUp(s)); go(() => pill(s)); if (s.lv >= 12) go(() => hatch(s) >= 0); if (s.lv >= 35) go(() => { const i = s.blood.findIndex(b => !b); return blood(s, i >= 0 ? i : Math.floor(Math.random() * 6)); }); go(() => { const i = s.relic.indexOf(Math.min(...s.relic)); return s.lv >= 25 && relicUp(s, i); });
  for (let c = s.chap; c < Math.floor(s.stage / 10); c++) { give(s, chapGift(s.chap++)); n++; } if (!s.treeAt && treeUp(s, now)) n++; return n;
}
if (typeof module !== 'undefined') module.exports = { RAR, RM, SLOT, fresh, load, pow, odds, roll, make, stats, gain, chop, settle, tick, treeUp, treeRush, treeCost, treeTime, gated, fight, foe, battle, can, hope, rivals, grow, landTake, landUp, sign, gift, shrine, buy, donate, blood, hatch, give, quest, questDone, LOOK, MOUNT, MODES, MAXTREE, addExp, SHOP, buyLook, judge, burning, spark, need, DAY, wish, vip, vipGift, WISH };
