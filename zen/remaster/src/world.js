/* ============ world.js – builds each of the 1000 stages from its number (same stage every time) ============
   A stage is 900 px tall: a dropper at the top, three bands of machines, two gate rows split into
   multiplier lanes (×1 … ×10) and a collector at the bottom. Machines decide which lanes the balls reach. */
const STG = [];
const getStage = L => STG[L] || (STG[L] = buildStage(L));
const BANDS = [[70, 270], [340, 590], [650, 860]];
function buildStage(L){
  const r = rng(L * 7919 + 17), w = worldOf(L), fx = WORLDS[w][4], y0 = (L - 1) * STAGE_H, boss = isBoss(L);
  const s = { L, y0, w, fx, boss, pegs: [], segs: [], spins: [], gates: [], rows: [], F: 0, Fn: 0, Fsum: 0, acc: new Float64Array(COLORS.length), bank: new Float64Array(COLORS.length), n: 0 };
  const peg = (x, y, rad, o) => {
    if (x - rad < 2 * BALL_R + 6 || x + rad > W - 2 * BALL_R - 6) return;
    for (const p of s.pegs) { const g = Math.hypot(p.x - x, p.y - y) - p.r - rad; if (g < 2 * BALL_R + 6) return; } /* never leave a gap a ball could get wedged in */
    for (const q of s.segs) if (segDist(x, y, q) - q.w / 2 - rad < 2 * BALL_R + 6) return;
    s.pegs.push(Object.assign({ x, y, r: rad, lit: 0 }, o || {}));
  };
  const seg = (x1, y1, x2, y2, wd) => s.segs.push({ x1, y1, x2, y2, w: wd || 8, lit: 0 });
  const spin = (x, y, len, om, kind) => s.spins.push({ x, y, len, om: om * (fx.spin || 1), a0: r() * 6, kind: kind || "bar", w: 8 });
  const goldP = () => r() < 0.12 + 0.04 * (fx.gold || 0) + 0.08 * (fx.lava || 0);
  /* ---- band patterns ---- */
  const P = {
    pegs(a, b){ const dx = 38 + Math.floor(r() * 3) * 6, dy = 32 + Math.floor(r() * 3) * 4, off = r() * dx;
      for (let y = a + 14, i = 0; y < b - 8; y += dy, i++) for (let x = (i % 2 ? dx / 2 : 0) + off % dx; x < W; x += dx) peg(x, y, 4.5, goldP() ? { gold: 1 } : null); },
    funnel(a, b){ const cx = 110 + r() * 140, neck = 56 + r() * 20, h = Math.min(b - a - 40, 150);
      seg(0, a + 10, cx - neck / 2, a + 10 + h); seg(W, a + 10, cx + neck / 2, a + 10 + h);
      peg(cx, a + h + 60, 9, { bump: 1 }); P.sprinkle(a + h + 90, b); },
    zigzag(a, b){ const n = (b - a) > 220 ? 2 : 1, step = (b - a) / n; for (let i = 0; i < n; i++){ const left = (i + (L % 2)) % 2 === 0, y = a + 14 + i * step, x2 = left ? 250 : 110;
        if (left) seg(0, y, x2, y + 0.42 * x2); else seg(W, y, x2, y + 0.42 * (W - x2)); }
      P.sprinkle(a + step * n - 30, b); },
    spinners(a, b){ const n = 2 + (r() < 0.5 ? 1 : 0), y = (a + b) / 2, sp = W / (n + 1);
      for (let i = 1; i <= n; i++) spin(sp * i, y, 34 + r() * 10, (i % 2 ? 1 : -1) * (1.2 + r() * 1.2), r() < 0.3 ? "plus" : "bar");
      P.sprinkleRow(a + 16); P.sprinkleRow(b - 16); },
    bumpers(a, b){ const n = 3 + Math.floor(r() * 3); for (let i = 0; i < n * 3 && s.pegs.length < 400; i++) peg(30 + r() * (W - 60), a + 20 + r() * (b - a - 40), 12 + r() * 4, { bump: 1 }); P.sprinkle(a, b); },
    split(a, b){ /* a roof that splits the stream, then two lanes */ const cx = 120 + r() * 120; seg(cx - 70, a + 70, cx, a + 20); seg(cx, a + 20, cx + 70, a + 70);
      seg(cx, a + 100, cx, b - 30, 6); P.sprinkle(a + 90, b); },
    sprinkle(a, b){ for (let y = a + 12; y < b - 10; y += 40) P.sprinkleRow(y); },
    sprinkleRow(y){ const dx = 46, off = r() * dx; for (let x = off; x < W; x += dx) if (r() < 0.6) peg(x, y, 4.5, goldP() ? { gold: 1 } : null); },
  };
  const pool = L <= 3 ? ["pegs"] : L <= 10 ? ["pegs", "funnel", "zigzag", "pegs"] : ["pegs", "funnel", "zigzag", "spinners", "bumpers", "split"];
  for (const [a, b] of BANDS) P[boss ? "pegs" : pool[Math.floor(r() * pool.length)]](a, b);
  /* ---- gate rows: lanes with multipliers; the world's gold bonus lifts them ---- */
  for (const gy of GATE_Y){
    const n = 3 + Math.floor(r() * 3), cuts = [0]; for (let i = 1; i < n; i++) cuts.push(Math.round(W * (i / n + (r() - 0.5) * 0.08))); cuts.push(W);
    const lanes = []; const top = Math.floor(r() * n);
    for (let i = 0; i < n; i++){ const d = Math.abs(i - top); let m = d === 0 ? (L < 5 ? 3 : [3, 5, 5, 10][Math.floor(r() * 4)]) : d === 1 ? 2 : 1; if (fx.gold) m *= 1 + 0.25 * fx.gold; lanes.push({ x0: cuts[i], x1: cuts[i + 1], m }); }
    s.gates.push({ y: gy, lanes });
  }
  /* ---- spatial rows so the physics only checks what is near a ball ---- */
  for (let i = 0; i < Math.ceil(STAGE_H / 30); i++) s.rows.push([]);
  const add = (o, t, ya, yb) => { for (let i = Math.max(0, Math.floor((ya - BALL_R - 4) / 30)); i <= Math.min(s.rows.length - 1, Math.floor((yb + BALL_R + 4) / 30)); i++) s.rows[i].push(o); };
  s.pegs.forEach(p => { p.t = 0; add(p, 0, p.y - p.r, p.y + p.r); });
  s.segs.forEach(q => { q.t = 1; add(q, 1, Math.min(q.y1, q.y2) - q.w, Math.max(q.y1, q.y2) + q.w); });
  s.F = presim(s);
  return s;
}
function segDist(px, py, q){ const dx = q.x2 - q.x1, dy = q.y2 - q.y1, t = clamp(((px - q.x1) * dx + (py - q.y1) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(px - (q.x1 + dx * t), py - (q.y1 + dy * t)); }
/* lane multiplier at x for a gate row */
function laneAt(g, x){ for (const l of g.lanes) if (x >= l.x0 && x < l.x1) return l.m; return 1; }
/* drop 48 test balls through the stage without drawing to learn what one ball earns on average (in "gate units") */
function presim(s){
  const balls = [], rr = rng(s.L * 31 + 5); let sum = 0;
  for (let i = 0; i < 48; i++){ const b = newBall(s, 0, 1, rr); b.sim = 1; balls.push(b); }
  let t = 0, gh = 0, tf = 0, n = 0;
  while (balls.length && t < 40){
    t += 1 / 60;
    for (let i = balls.length - 1; i >= 0; i--){ const b = balls[i]; const ev = moveBall(b, s, 1 / 60, t); if (ev) sum += ev; if (b.done){ gh += b.gh; tf += t; n++; balls.splice(i, 1); } }
  }
  s.Fh = gh / 48; s.fall = n ? tf / n : 8; s.lost = 48 - n;
  return sum / 48 || 3;
}
