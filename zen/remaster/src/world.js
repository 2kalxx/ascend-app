/* ============ world.js – builds each of the 1000 stages from its number (same stage every time) ============
   A stage is 900 px tall: a dropper at the top, three bands of machines, two gate rows split into multiplier lanes
   and a collector at the bottom. Every stage has a named machine; stages 1–10 are hand-made showcases. */
const STG = [];
const getStage = L => STG[L] || (STG[L] = buildStage(L));
const BANDS = [[70, 270], [340, 590], [650, 860]];
const SHOW = [null, "Turbo Chutes", "Mangle Rollers", "Tilt Trays", "Revolving Doors", "Pop-up Pins", "Bumper Crosses", "Gear Wall", "Paddle Lanes", "Star Fans", "Portal Maze"];
const MECHS0 = [["rollers", "Rollers"], ["trays", "Tilt Trays"], ["doors", "Revolving Doors"], ["pins", "Pop-up Pins"], ["crosses", "Bumper Crosses"], ["gears", "Gear Wall"], ["paddles", "Paddle Lanes"],
  ["fans", "Star Fans"], ["portals", "Portals"], ["magnets", "Lane Magnets"], ["chutes", "Turbo Chutes"], ["belts", "Conveyor Belts"], ["wipers", "Pendulums"], ["jackpot", "Jackpot"]];
const MECHS = MECHS0.concat(CLASSIC_MECHS);   /* 14 remaster machines + 35 from the classic game */
const mechOf = L => L <= 10 ? null : MECHS[(L * 5 + Math.floor(L / MECHS.length)) % MECHS.length];
/* o (optional) builds a campaign board instead: { seed, w, plan, name } – same machines, its own layout */
function buildStage(L, o){
  const r = rng(o ? o.seed : L * 7919 + 17), w = o ? o.w : worldOf(L), fx = Object.assign({}, WORLDS[w][4]), mod = o ? null : modOf(L), y0 = o ? 0 : (L - 1) * STAGE_H, boss = !o && isBoss(L), mech = o ? null : mechOf(L);
  const s = { L, y0, w, fx, boss, camp: o || null, mod, movs: [], vorts: [], name: o ? o.name : L <= 10 ? SHOW[L] : boss ? "Boss Arena" : mech[1], pegs: [], segs: [], spins: [], boosts: [], rings: [], portals: [], mags: [], gates: [], rows: [],
    F: 0, acc: new Float64Array(COLORS.length), bank: new Float64Array(COLORS.length) };
  const GAP = 2 * BALL_R + 6;
  const free = (x, y, rad) => { for (const p of s.pegs) if (Math.hypot(p.x - x, p.y - y) - p.r - rad < GAP) return false;
    for (const q of s.segs) if (segDist(x, y, q) - q.w / 2 - rad < GAP) return false;
    for (const p of s.spins) if (Math.hypot(p.x - x, p.y - y) < p.len + rad + GAP + (p.br || 0)) return false; return true; };
  const peg = (x, y, rad, o) => { if (x - rad < GAP || x + rad > W - GAP || !free(x, y, rad)) return null; const p = Object.assign({ x, y, r: rad, lit: 0 }, o || {}); s.pegs.push(p); return p; };
  const seg = (x1, y1, x2, y2, wd, o) => { const q = Object.assign({ x1, y1, x2, y2, w: wd || 8, lit: 0 }, o || {}); s.segs.push(q); return q; };
  const spin = o => s.spins.push(Object.assign({ a0: r() * 6, w: 8, arms: 1, om: 0 }, o, o.om ? { om: o.om * (fx.spin || 1), md: fx.flip ? 1 : fx.pulse ? 2 : 0 } : {}));
  /* the stage mechanic changes the physics before anything is built */
  if (mod === "wind") fx.wind = (fx.wind || 0) + 45; else if (mod === "float") fx.grav = (fx.grav || 1) * 0.65; else if (mod === "heavy") fx.grav = (fx.grav || 1) * 1.3;
  else if (mod === "bouncy") fx.bounce = 0.8; else if (mod === "sticky") fx.drag = (fx.drag || 0) + 0.6; else if (mod === "ice"){ fx.fric = 0; fx.slick = 1; } else if (mod === "gold") fx.lava = (fx.lava || 0) + 1.5;
  else if (mod === "flip" || mod === "pulse") fx[mod] = 1;
  const goldP = () => r() < 0.12 + 0.04 * (fx.gold || 0) + 0.08 * (fx.lava || 0);
  const gp = () => goldP() ? { gold: 1 } : null;
  /* ---- building blocks ---- */
  const B = {
    pegs(a, b){ const dx = 38 + Math.floor(r() * 3) * 6, dy = 32 + Math.floor(r() * 3) * 4, off = r() * dx;
      for (let y = a + 14, i = 0; y < b - 8; y += dy, i++) for (let x = (i % 2 ? dx / 2 : 0) + off % dx; x < W; x += dx) peg(x, y, 4.5, gp()); },
    sprinkle(a, b){ for (let y = a + 12; y < b - 10; y += 40) B.row(y); },
    row(y){ const dx = 46, off = r() * dx; for (let x = off; x < W; x += dx) if (r() < 0.6) peg(x, y, 4.5, gp()); },
    funnel(a, b){ const cx = 110 + r() * 140, neck = 60 + r() * 20, h = Math.min(b - a - 40, 150);
      seg(0, a + 10, cx - neck / 2, a + 10 + h); seg(W, a + 10, cx + neck / 2, a + 10 + h); peg(cx, a + h + 60, 9, { bump: 1 }); B.sprinkle(a + h + 90, b); },
    zigzag(a, b){ const n = (b - a) > 220 ? 2 : 1, st = (b - a) / n; for (let i = 0; i < n; i++){ const left = (i + L) % 2 === 0, y = a + 14 + i * st, x2 = left ? 250 : 110;
        if (left) seg(0, y, x2, y + 0.42 * x2); else seg(W, y, x2, y + 0.42 * (W - x2)); } B.sprinkle(a + st * n - 30, b); },
    split(a, b){ const cx = 120 + r() * 120; seg(cx - 70, a + 70, cx, a + 20); seg(cx, a + 20, cx + 70, a + 70); seg(cx, a + 100, cx, b - 30, 6); B.sprinkle(a + 90, b); },
    bumpers(a, b){ for (let i = 0; i < 14; i++) peg(30 + r() * (W - 60), a + 20 + r() * (b - a - 40), 12 + r() * 4, { bump: 1 }); B.sprinkle(a, b); },
    /* ---- machines ---- */
    chutes(a, b){ /* lanes with turbo boosters and gold coin rings */ const n = 4 + (r() < 0.5 ? 1 : 0), lw = W / n;
      for (let i = 1; i < n; i++) seg(i * lw, a + 30, i * lw, b - 40, 6);
      for (let i = 0; i < n; i++){ const x0 = i * lw + 6, x1 = (i + 1) * lw - 6; s.boosts.push({ x0, x1, y0: a + 34, y1: b - 44, p: 380 });
        for (const f of [0.35, 0.7]) s.rings.push({ x: (x0 + x1) / 2, y: a + (b - a) * f, w: (x1 - x0) / 2 - 2, lit: 0 }); } },
    rollers(a, b){ /* mangle rollers: spinning drums that carry balls along their surface */ const rows = (b - a) > 220 ? 2 : 1;
      for (let j = 0; j < rows; j++){ const y = a + (b - a) * (j + 0.5) / rows, n = 3, o = (j + L) % 2 ? 1 : -1;
        for (let i = 0; i < n; i++) peg(W * (i + 0.5) / n, y, 22, { roll: (i % 2 ? -1 : 1) * o * 5, gold: i === 1 ? 1 : 0 }); }
      B.row(a + 12); B.row(b - 12); },
    trays(a, b){ /* tilt trays rock back and forth and fling balls sideways */ const n = (b - a) > 220 ? 2 : 1;
      for (let j = 0; j < n; j++){ const y = a + (b - a) * (j + 0.5) / n, x = j % 2 ? 250 : 110;
        spin({ x, y, len: 70, kind: "tray", osc: { amp: 0.45, f: 2.1, ph: r() * 6 }, w: 9 }); peg(x > W / 2 ? 80 : 280, y + 20, 10, { gold: 1 }); }
      B.row(b - 14); },
    doors(a, b){ /* revolving door: a round housing with two wide openings and a four-arm rotor */ const cx = W / 2, cy = (a + b) / 2, R0 = Math.min(78, (b - a) / 2 - 8), N = 24;
      for (let j = 0; j < N; j++){ const a0 = j * 2 * Math.PI / N, a1 = (j + 1) * 2 * Math.PI / N, m = (a0 + a1) / 2;
        if (Math.abs(m - 3 * Math.PI / 2) < 0.95 || Math.abs(m - Math.PI / 2) < 0.95) continue;
        seg(cx + Math.cos(a0) * R0, cy + Math.sin(a0) * R0, cx + Math.cos(a1) * R0, cy + Math.sin(a1) * R0, 7); }
      spin({ x: cx, y: cy, len: R0 - 26, kind: "fan", arms: 2, om: (L % 2 ? 1 : -1) * 2.4 }); },
    pins(a, b){ /* pop-up pins rise and sink in a wave; every third one is golden */
      for (let y = a + 16, i = 0; y < b - 10; y += 40, i++) for (let x = i % 2 ? 55 : 30; x <= W - 25; x += 50) peg(x, y, 6, { pop: i * 0.45 + x / 120, gold: (i + Math.round(x / 50)) % 3 === 0 ? 1 : 0 }); },
    crosses(a, b){ /* bumper crosses: spinning bars with bumpers on both ends */ const y = (a + b) / 2;
      spin({ x: 110, y: y - 40, len: 56, kind: "xballs", br: 13, om: 1.3 }); spin({ x: 250, y: y + 40, len: 56, kind: "xballs", br: 13, om: -1.3 });
      peg(40, a + 30, 14, { bump: 1 }); peg(W - 40, b - 30, 14, { bump: 1 }); B.row(a + 12); },
    gears(a, b){ /* gear wall: a row of four-arm gears turning against each other */ const y = a + (b - a) * 0.4;
      [48, 136, 224, 312].forEach((x, j) => spin({ x, y, len: 32, kind: "fan", arms: 2, om: (j % 2 ? -1 : 1) * 1.7 }));
      spin({ x: 180, y: b - 50, len: 48, kind: "fan", arms: 1, om: (L % 2 ? 2 : -2) }); },
    paddles(a, b){ /* three lanes with turning paddles */ seg(120, a + 10, 120, b - 20, 8); seg(240, a + 10, 240, b - 20, 8);
      for (let y = a + 55, j = 0; y < b - 40; y += 95, j++) for (const [x, q] of [[60, 0], [180, 1], [300, 2]]) spin({ x, y, len: 40, kind: "fan", arms: 1, om: ((j + q) % 2 ? -1 : 1) * 1.8 }); },
    fans(a, b){ /* star fans: three- and five-armed fans */ const y = (a + b) / 2;
      spin({ x: 180, y, len: 62, kind: "fan", arms: 3, om: L % 2 ? 0.8 : -0.8 }); spin({ x: 50, y: b - 40, len: 32, kind: "fan", arms: 2, om: 1.5 }); spin({ x: 310, y: b - 40, len: 32, kind: "fan", arms: 2, om: -1.5 }); B.row(a + 12); },
    portals(a, b){ /* blue portals send balls to their orange twin */ const ya = a + 40, yb = b - 70, left = r() < 0.5;
      s.portals.push({ ax: left ? 70 : 290, ay: ya, bx: left ? 290 : 70, by: yb, r: 22 }); s.portals.push({ ax: left ? 220 : 140, ay: ya + 50, bx: 180, by: yb + 30, r: 18 });
      B.sprinkle(ya + 90, yb - 30); },
    magnets(a, b){ /* lane magnets pull balls sideways towards the best lane of the next gate */ const g = Math.round(r() * 4); s.magNext = g; B.sprinkle(a, b); },
    belts(a, b){ /* conveyor belts carry balls across before they drop */ const n = (b - a) > 220 ? 2 : 1;
      for (let j = 0; j < n; j++){ const y = a + 30 + j * (b - a) / n, left = (j + L) % 2 === 0; if (left) seg(0, y, 250, y + 34, 10, { belt: 160 }); else seg(W, y, 110, y + 34, 10, { belt: 160 }); }
      B.row(b - 14); },
    wipers(a, b){ /* pendulums swing through the stream */ const y = a + 20;
      spin({ x: 120, y, len: (b - a) * 0.7, kind: "wiper", osc: { amp: 0.8, f: 1.6, ph: 0 } }); spin({ x: 240, y, len: (b - a) * 0.7, kind: "wiper", osc: { amp: 0.8, f: 1.6, ph: Math.PI } });
      B.row(b - 14); },
    jackpot(a, b){ s.jack = 1; B.funnel(a, b); },
  };
  Object.assign(B, classicMachines({ s, r, L, peg, seg, spin, B }));
  /* ---- the stage ---- */
  const generic = L <= 3 ? ["pegs"] : ["pegs", "funnel", "zigzag", "split", "bumpers", "sprinkle"];
  const pick = () => generic[Math.floor(r() * generic.length)];
  let plan;
  if (o) plan = o.plan;
  else if (L <= 10) plan = [[["chutes"], ["pegs"], ["chutes"]], [["rollers"], ["pegs"], ["rollers"]], [["trays"], ["trays"], ["pegs"]], [["doors"], ["fans"], ["pegs"]], [["pins"], ["pins"], ["pins"]],
    [["crosses"], ["bumpers"], ["crosses"]], [["gears"], ["pegs"], ["gears"]], [["paddles"], ["paddles"], ["pegs"]], [["fans"], ["fans"], ["pegs"]], [["portals"], ["magnets"], ["portals"]]][L - 1].map(x => x[0]);
  else if (boss) plan = ["pegs", "rollers", "pegs"];
  else { const m = mech[0], slot = Math.floor(r() * 3); plan = [pick(), pick(), pick()]; plan[slot] = m; if (r() < 0.35){ plan[(slot + 1) % 3] = MECHS[Math.floor(r() * MECHS.length)][0]; } }
  BANDS.forEach(([a, b], i) => B[plan[i]](a, b));
  /* ---- gate rows: lanes with multipliers; jackpot stages hide a tiny ×25 lane ---- */
  GATE_Y.forEach((gy, gi) => {
    const n = 3 + Math.floor(r() * 3), cuts = [0]; for (let i = 1; i < n; i++) cuts.push(Math.round(W * (i / n + (r() - 0.5) * 0.08))); cuts.push(W);
    const lanes = [], top = Math.floor(r() * n);
    for (let i = 0; i < n; i++){ const d = Math.abs(i - top); let m = d === 0 ? (!o && L < 5 ? 3 : [3, 5, 5, 10][Math.floor(r() * 4)]) : d === 1 ? 2 : 1; if (fx.gold) m *= 1 + 0.25 * fx.gold; lanes.push({ x0: cuts[i], x1: cuts[i + 1], m }); }
    if (s.jack && gi === 1){ const l = lanes[Math.floor(r() * lanes.length)], c = (l.x0 + l.x1) / 2; lanes.splice(lanes.indexOf(l), 1, { x0: l.x0, x1: c - 12, m: l.m }, { x0: c - 12, x1: c + 12, m: 25, jack: 1 }, { x0: c + 12, x1: l.x1, m: l.m }); }
    s.gates.push({ y: gy, lanes });
  });
  /* lane magnets pull towards the best lane of the gate below them */
  if (plan.includes("magnets")) BANDS.forEach(([a, b], i) => { if (plan[i] !== "magnets") return; const g = s.gates.find(gg => gg.y > b) || s.gates[1], best = g.lanes.reduce((p, q) => q.m > p.m ? q : p); s.mags.push({ x: (best.x0 + best.x1) / 2, y0: a, y1: Math.min(b, g.y - 10), p: 260 }); });
  /* ---- the stage mechanic's extra parts ---- */
  if (mod === "jackpot") s.gates.forEach(g => g.lanes.forEach(l => { l.m *= 2; }));
  else if (mod === "belt") s.segs.forEach(q => { if (q.belt || q.cane || q.harp || q.tramp) return; const dx = q.x2 - q.x1, dy = q.y2 - q.y1; if (Math.abs(dx) < 40 || Math.abs(dy) < 8) return; if (dy < 0){ [q.x1, q.y1, q.x2, q.y2] = [q.x2, q.y2, q.x1, q.y1]; } q.belt = 140; });
  else if (mod === "portal"){ const x = 60 + r() * 240; s.portals.push({ ax: x, ay: BANDS[0][1] - 30, bx: W - x, by: BANDS[1][0] + 30, r: 18 }); }
  else if (mod === "magnet"){ const g = s.gates[1], best = g.lanes.reduce((p, q) => q.m > p.m ? q : p); s.mags.push({ x: (best.x0 + best.x1) / 2, y0: BANDS[1][0], y1: g.y - 10, p: 220 }); }
  else if (mod === "boost") s.boosts.push({ x0: 6, x1: W - 6, y0: BANDS[0][0] + 10, y1: BANDS[0][0] + 60, p: 360 });
  else if (mod === "split"){ let n = 0; for (const p of s.pegs){ if (n >= 3) break; if (!p.gold && !p.bump && !p.roll && p.pop === undefined && p.r <= 7 && r() < 0.25){ p.split = 1; n++; } } }
  else if (mod === "shift"){ const y = BANDS[2][0] + 14; s.movs.push({ x1: 40, y1: y, x2: 140, y2: y + 26, w: 10, dx: 180, dy: 0, mode: "sine", per: 4 + r() * 2, ph: r() * 6 }); }
  else if (mod === "rings") for (const [a, b] of BANDS) s.rings.push({ x: 60 + r() * 240, y: (a + b) / 2, w: 44, lit: 0 });
  /* ---- your own additions from the 📐 Architect (stage editor) ---- */
  s.free = free; s.base = { pegs: s.pegs.length, spins: s.spins.length };
  if (!o && typeof S !== "undefined" && S && S.edits && S.edits[L]) for (const it of S.edits[L]) placeItem(s, it, peg, spin);
  /* ---- spatial rows so the physics only checks what is near a ball ---- */
  for (let i = 0; i < Math.ceil(STAGE_H / 30); i++) s.rows.push([]);
  const add = (o, ya, yb) => { for (let i = Math.max(0, Math.floor((ya - BALL_R - 4) / 30)); i <= Math.min(s.rows.length - 1, Math.floor((yb + BALL_R + 4) / 30)); i++) s.rows[i].push(o); };
  s.pegs.forEach(p => { p.t = 0; add(p, p.y - p.r, p.y + p.r); });
  s.segs.forEach(q => { q.t = 1; add(q, Math.min(q.y1, q.y2) - q.w, Math.max(q.y1, q.y2) + q.w); });
  /* what one ball earns here: measured once by tools/ftab.cjs (edited stages and campaign boards are measured now) */
  const ft = !o && typeof FTAB !== "undefined" && !(typeof S !== "undefined" && S && S.edits && S.edits[L]) ? FTAB[L] : null;
  if (ft){ s.F = ft[0]; s.Fh = ft[1]; s.fall = ft[2]; s.lost = 0; } else s.F = presim(s);
  return s;
}
/* editor items: [kind, x, y] – kind p peg, g gold peg, b bumper, s spinner */
const EDIT_KINDS = { p: { ic: "⚪", name: "Peg", r: 5 }, g: { ic: "🟡", name: "Gold peg", r: 5, max: 4 }, b: { ic: "🔴", name: "Bumper", r: 12, max: 4 }, s: { ic: "➖", name: "Spinner", r: 34, max: 3 } };
const EDIT_MAX = 14;
function placeItem(s, it, peg, spin){ const [k, x, y] = it, inBand = BANDS.some(([a, b]) => y > a + 6 && y < b - 6); if (!inBand) return false;
  if (k === "s"){ if (x < 50 || x > W - 50 || !s.free(x, y, 40)) return false; spin({ x, y, len: 34, om: 2.2, user: 1 }); return true; }
  return !!peg(x, y, EDIT_KINDS[k].r, k === "g" ? { gold: 1, user: 1 } : k === "b" ? { bump: 1, user: 1 } : { user: 1 }); }
function segDist(px, py, q){ const dx = q.x2 - q.x1, dy = q.y2 - q.y1, t = clamp(((px - q.x1) * dx + (py - q.y1) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - (q.x1 + dx * t), py - (q.y1 + dy * t)); }
function laneAt(g, x){ for (const l of g.lanes) if (x >= l.x0 && x < l.x1) return l.m; return 1; }
/* drop 48 test balls through the stage without drawing to learn what one ball earns on average (in "gate units") */
function presim(s){
  const balls = [], rr = rng(s.L * 31 + 5); let sum = 0;
  for (let i = 0; i < 48; i++){ const b = newBall(s, 0, 1, rr); b.sim = 1; balls.push(b); }
  let t = 0, gh = 0, tf = 0, n = 0;
  while (balls.length && t < 60){
    t += 1 / 60;
    for (let i = balls.length - 1; i >= 0; i--){ const b = balls[i]; const ev = moveBall(b, s, 1 / 60, t); if (ev) sum += ev; if (b.spl) balls.push(splitTwin(b)); if (b.done){ gh += b.gh; tf += t; n++; balls.splice(i, 1); } }
  }
  s.Fh = gh / 48; s.fall = n ? tf / n : 8; s.lost = balls.length;
  return sum / 48 || 3;
}
