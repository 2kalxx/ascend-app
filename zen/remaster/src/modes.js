/* ============ modes.js – 📜 Guild Hall missions, 🏆 rival league, 📖 story campaign, 📐 stage editor (no DOM here) ============ */
const stat = k => S.stats[k] || 0;
const statAdd = (k, n) => { S.stats[k] = stat(k) + (n === undefined ? 1 : n); };

/* ---------- 📜 missions: 3 a day, picked by the date, sized to how far you are ---------- */
const MISSIONS = {
  unl:  { ic: "🔓", t: n => `Unlock ${n} stages`, n: () => 8, v: () => stat("unl") },
  gates:{ ic: "🚪", t: n => `${fmt(n)} gate passes`, n: () => 2500, v: () => stat("gates") },
  earn: { ic: "💵", t: n => `Earn ${money(n)}`, n: () => Math.max(1000, totalIncome() * 900), v: () => S.total, abs: 1 },
  up:   { ic: "⬆️", t: n => `Buy ${n} upgrade levels`, n: () => 25, v: () => stat("up") },
  play: { ic: "⏱️", t: n => `Play ${n} minutes`, n: () => 10, v: () => stat("play") / 60 },
  rift: { ic: "🌀", t: n => `Clear ${n} rift floors`, n: () => 3, v: () => stat("rf"), need: () => bl("rift") > 0 },
  tok:  { ic: "🎟️", t: n => `Collect ${n} event tokens`, n: () => 12, v: () => stat("tok"), need: () => bl("plaza") > 0 },
  camp: { ic: "📖", t: n => `Finish ${n} campaign boards`, n: () => 2, v: () => stat("cb"), need: () => bl("library") > 0 },
  boss: { ic: "⚔️", t: n => `Beat ${n} boss`, n: () => 1, v: () => stat("bk"), need: () => S.bossEver >= 1 },
};
const MS_GEM = 4, MS_WEEK = 15, MS_WEEK_GEM = 30;
function msCheck(){ const k = dayKey(), M = S.ms;
  if (M.day !== k){ const r = rng(hashStr(k) ^ 0x51ed), keys = Object.keys(MISSIONS).filter(x => !MISSIONS[x].need || MISSIONS[x].need()), list = [];
    while (list.length < 3 && keys.length){ const x = keys.splice(Math.floor(r() * keys.length), 1)[0]; const d = MISSIONS[x], n = d.n(); list.push({ k: x, n, b: d.v(), done: 0 }); }
    M.day = k; M.list = list; M.chest = 0; }
  const wk = weekKey(); if (M.wk !== wk){ M.wk = wk; M.wkN = 0; M.wkDone = 0; }
  return M; }
const msProg = m => Math.max(0, MISSIONS[m.k].v() - m.b);
function msClaim(i){ const M = msCheck(), m = M.list[i]; if (!m || m.done || msProg(m) < m.n) return 0; m.done = 1; M.wkN++; const g = gain(MS_GEM); S.gems += g; emit("ms", { g }); return g; }
function msChest(){ const M = msCheck(); if (M.chest || !M.list.length || M.list.some(m => !m.done)) return null;
  M.chest = 1; const r = { key: 1, ess: S.essTot > 0 ? 1 + Math.floor(S.essTot / 60) : 0, gems: S.essTot > 0 ? 0 : gain(6) };
  S.rift.k++; S.ess += r.ess; S.essTot += r.ess; S.gems += r.gems; return r; }
function msWeek(){ const M = msCheck(); if (M.wkDone || M.wkN < MS_WEEK) return 0; M.wkDone = 1; const g = gain(MS_WEEK_GEM); S.gems += g; return g; }
const msReady = () => { if (!bl("guild")) return false; const M = msCheck(); return M.list.some(m => !m.done && msProg(m) >= m.n) || (!M.chest && M.list.length && M.list.every(m => m.done)) || (!M.wkDone && M.wkN >= MS_WEEK); };

/* ---------- 🏆 league: 5 computer rivals race you for a week; score = stages unlocked + 10 per boss ---------- */
const TIERS = [["🥉", "Bronze"], ["🥈", "Silver"], ["🥇", "Gold"], ["💠", "Platinum"], ["💎", "Diamond"], ["☯️", "Zen"]];
const RIVAL_NAMES = ["Pebble", "Marble Max", "Lady Bounce", "Sir Plinko", "Nova", "Drip", "Gravity Gus", "Peg Leg", "Zig", "Luna", "Bolt", "Mochi", "Rook", "Echo", "Juno", "Kip", "Tango", "Wisp"];
const RIVAL_IC = ["🦊", "🐼", "🦁", "🐯", "🐨", "🐸", "🦉", "🐙", "🦄", "🐲", "🤖", "👾", "🐢", "🦩", "🐺", "🦝"];
const LG_REWARD = [40, 25, 15, 10, 6, 4];
const WEEK_MS = 7 * 864e5;
function weekStart(){ const d = new Date(); d.setHours(0, 0, 0, 0); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return d.getTime(); }
const weekKey = () => "w" + weekStart();
const lgScore = () => stat("unl") - S.lg.b.unl + 10 * (stat("bk") - S.lg.b.bk);
function lgCheck(){ const G = S.lg, wk = weekKey(); if (G.wk === wk) return null;
  let res = null;
  if (G.wk){ const my = lgScore(), all = G.rv.map(r => r.f).concat([my]).sort((a, b) => b - a), rank = all.indexOf(my) + 1;
    const g = gain(Math.round(LG_REWARD[rank - 1] * (1 + 0.5 * G.tier))), old = G.tier;
    if (rank <= 2) G.tier = Math.min(TIERS.length - 1, G.tier + 1); else if (rank >= 5) G.tier = Math.max(0, G.tier - 1);
    S.gems += g; G.pace = Math.max(G.pace * 0.5, my); res = { rank, g, score: my, up: G.tier > old, down: G.tier < old }; }
  const r = rng(hashStr(wk)), names = RIVAL_NAMES.slice(), goal = Math.max(40, G.pace || 120) * (1 + 0.12 * G.tier);
  const share = Math.max(0.15, 1 - (Date.now() - weekStart()) / WEEK_MS);      /* joining mid-week: rivals only race the rest of it */
  G.rv = [0.55, 0.8, 1.0, 1.2, 1.5].map(k => ({ n: names.splice(Math.floor(r() * names.length), 1)[0], ic: RIVAL_IC[Math.floor(r() * RIVAL_IC.length)], f: Math.round(goal * k * share * (0.9 + 0.2 * r())) }));
  G.wk = wk; G.t0 = Date.now(); G.b = { unl: stat("unl"), bk: stat("bk") };
  return res; }
/* rivals climb steadily through the week (a little faster in the evening, like real players) */
function rivalNow(rv){ const G = S.lg, span = weekStart() + WEEK_MS - G.t0, u = clamp((Date.now() - G.t0) / span, 0, 1); return Math.floor(rv.f * (u + 0.04 * Math.sin(u * 40)) ); }
function lgTable(){ const t = S.lg.rv.map(r => ({ n: r.n, ic: r.ic, s: Math.max(0, rivalNow(r)) })); t.push({ n: "You", ic: "⭐", s: lgScore(), me: 1 }); return t.sort((a, b) => b.s - a.s || (b.me ? 1 : 0) - (a.me ? 1 : 0)); }

/* ---------- 📖 story campaign: 30 hand-tuned boards, a few balls each, tap where to drop ---------- */
const CHAPTERS = [
  { ic: "🌿", name: "The Garden Gate", w: 0, txt: "The old tower keeper lost the seven garden keys in the hedges. Drop carefully – every lane counts.", mech: ["pegs", "funnel", "split", "zigzag"] },
  { ic: "⚙️", name: "The Clockwork Keep", w: 11, txt: "Deep in the keep the gears never stop. Time your drops: the machines move while your ball falls.", mech: ["gears", "paddles", "doors", "trays", "wipers"] },
  { ic: "🌌", name: "The Star Vault", w: 7, txt: "At the top of the world the vault opens only for perfect runs. Portals, magnets and jackpots guard it.", mech: ["portals", "magnets", "jackpot", "fans", "crosses"] },
];
const CAMP_PER = 10;
const campDef = i => { const ch = CHAPTERS[Math.floor(i / CAMP_PER)], k = i % CAMP_PER, r = rng(9001 + i * 131);
  const pick = a => a[Math.floor(r() * a.length)], gen = ["pegs", "sprinkle", "funnel", "split", "zigzag", "bumpers"];
  const plan = [k < 3 ? pick(gen) : pick(ch.mech), pick(ch.mech), k < 5 ? pick(gen) : pick(ch.mech)];
  return { i, ch, seed: 5000 + i * 977, w: ch.w, plan, balls: 3 + Math.floor(k / 4), name: `${ch.ic} ${Math.floor(i / CAMP_PER) + 1}-${k + 1}` }; };
const BOARDS = [];
function campBoard(i){ if (BOARDS[i]) return BOARDS[i]; const d = campDef(i), s = buildStage(100 + i, d); s.camp = d;
  /* star goals from test drops: 16 columns × 3 moments (each averaged over ±4 px); 3★ needs ~90% of the best column at every drop */
  const scores = [], best = []; for (let ph = 0; ph < 3; ph++){ let mx = 0; for (let c = 0; c < 16; c++){ const x = 16 + c * (W - 32) / 15, v = (campTry(s, x - 4, ph * 0.77) + campTry(s, x, ph * 0.77) + campTry(s, x + 4, ph * 0.77)) / 3;   /* a finger is never pixel-exact */ scores.push(v); mx = Math.max(mx, v); } best.push(mx); }
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length, top = best.reduce((a, b) => a + b, 0) / best.length;
  s.goal = [Math.max(1, Math.round(d.balls * avg * 0.8)), Math.round(d.balls * (avg + top) / 2), Math.round(d.balls * top * 0.9)];
  if (s.goal[1] <= s.goal[0]) s.goal[1] = s.goal[0] + 1; if (s.goal[2] <= s.goal[1]) s.goal[2] = s.goal[1] + 1;
  return BOARDS[i] = s; }
/* one test ball dropped at x at time t0: what it scores (gate units + 1 per gold peg) */
function campTry(s, x, t0){ const b = { L: s.L, x, y: 24, vx: 0, vy: 0, c: 0, m: 1, gh: 0, slow: 0, sy: 24, py: 24, done: 0, pc: 0, sim: 1 }; let t = t0, v = 0;
  while (!b.done && t < t0 + 40){ t += 1 / 60; v += moveBall(b, s, 1 / 60, t); } return v + b.gh; }
const campStars = () => S.camp.reduce((a, b) => a + (b | 0), 0);
const campMult = () => 1 + 0.01 * campStars();
const campOpen = i => i === 0 || (S.camp[i - 1] | 0) > 0;
let play = null;      /* the board being played: { i, s, left, score, balls: [] } */
function campStart(i){ if (!campOpen(i)) return false; const s = campBoard(i); play = { i, s, left: s.camp.balls, score: 0, balls: [], end: 0, cd: 0 }; return true; }
function campDrop(x){ const p = play; if (!p || p.left <= 0 || p.cd > 0) return false; p.left--; p.cd = 0.35;
  p.balls.push({ L: p.s.L, x: clamp(x, BALL_R + 2, W - BALL_R - 2), y: 24, vx: 0, vy: 0, c: 0, m: 1, gh: 0, slow: 0, sy: 24, py: 24, done: 0, pc: 0, sim: 1 }); return true; }
function campStep(dt){ const p = play; if (!p || p.end) return; p.cd = Math.max(0, p.cd - dt);
  for (let i = p.balls.length - 1; i >= 0; i--){ const b = p.balls[i], g0 = b.gh, v = moveBall(b, p.s, dt, simT); if (v){ p.score += v; emit("campPts", { b, v }); } if (b.gh > g0){ p.score += 1; emit("campPts", { b, v: 1, gold: 1 }); }
    if (b.done) p.balls.splice(i, 1); }
  if (p.left <= 0 && !p.balls.length) campFinish(); }
function campFinish(){ const p = play; p.end = 1; const g = p.s.goal, st = p.score >= g[2] ? 3 : p.score >= g[1] ? 2 : p.score >= g[0] ? 1 : 0, old = S.camp[p.i] | 0;
  let gems = 0; if (st > old){ gems = gain(2 * (st - old)); S.gems += gems; S.camp[p.i] = st; } if (st > 0) statAdd("cb");
  emit("campEnd", { i: p.i, st, old, gems, score: p.score }); }

/* ---------- 📐 stage editor (Architect): your own pegs, bumpers and spinners on stages you own ---------- */
const editOpen = L => L >= 6 && L <= S.unlocked;
function editCount(L, k){ const a = S.edits[L] || []; return k ? a.filter(it => it[0] === k).length : a.length; }
/* try a change: rebuild the stage, keep it only if no test ball gets stuck */
function editTry(L, items){ const old = S.edits[L]; S.edits[L] = items; STG[L] = undefined; const s = getStage(L);
  if (s.lost || s.pegs.length - s.base.pegs + s.spins.length - s.base.spins < items.length){ S.edits[L] = old; if (!old || !old.length) delete S.edits[L]; STG[L] = undefined; getStage(L); return false; }
  if (!items.length) delete S.edits[L]; return true; }
function editAdd(L, k, x, y){ if (!editOpen(L)) return "lock"; const d = EDIT_KINDS[k]; if (editCount(L) >= EDIT_MAX) return "full"; if (d.max && editCount(L, k) >= d.max) return "max";
  /* the nearest free spot within ~30 px of the tap (cheap check first, then the 48-ball test) */
  const st = getStage(L), rad = k === "s" ? 40 : d.r, inBand = yy => BANDS.some(([a, b]) => yy > a + 6 && yy < b - 6);
  for (const [dx, dy] of EDIT_SPIRAL){ const xx = Math.round(x + dx), yy = Math.round(y + dy);
    if (xx - rad < 2 * BALL_R + 6 || xx + rad > W - 2 * BALL_R - 6 || (k === "s" && (xx < 50 || xx > W - 50)) || !inBand(yy) || !st.free(xx, yy, rad)) continue;
    if (editTry(L, (S.edits[L] || []).concat([[k, xx, yy]]))) return "ok"; break; }
  return "bad"; }
const EDIT_SPIRAL = [[0, 0]]; for (let r = 8; r <= 32; r += 8) for (let a = 0; a < 8; a++) EDIT_SPIRAL.push([Math.round(r * Math.cos(a * Math.PI / 4)), Math.round(r * Math.sin(a * Math.PI / 4))]);
function editRemoveAt(L, x, y){ const a = S.edits[L] || []; let bi = -1, bd = 26; a.forEach((it, i) => { const d = Math.hypot(it[1] - x, it[2] - y); if (d < bd){ bd = d; bi = i; } }); if (bi < 0) return false; return editTry(L, a.filter((_, i) => i !== bi)); }
function editClear(L){ return editTry(L, []); }
const editCode = L => btoa(JSON.stringify({ z: 1, it: S.edits[L] || [] }));
function editImport(L, code){ try { const o = JSON.parse(atob(code.trim())); if (!o || !Array.isArray(o.it)) return false;
    const it = o.it.filter(a => Array.isArray(a) && EDIT_KINDS[a[0]] && isFinite(a[1]) && isFinite(a[2])).slice(0, EDIT_MAX).map(a => [a[0], Math.round(a[1]), Math.round(a[2])]);
    for (const k in EDIT_KINDS) if (EDIT_KINDS[k].max){ let n = 0; for (let j = it.length - 1; j >= 0; j--) if (it[j][0] === k && ++n > EDIT_KINDS[k].max) it.splice(j, 1); }
    return editTry(L, it); } catch (e) { return false; } }
