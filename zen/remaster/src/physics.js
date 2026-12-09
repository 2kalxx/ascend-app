/* ============ physics.js – fixed-step ball physics ============
   Balls never touch each other (so they can never jam), only pegs, ramps and spinners. Only stages on screen
   are simulated ball by ball; every other stage pays what its balls earn on average (measured by presim). */
const GRAV = 980, VMAX = 560;
function newBall(s, c, m, rr){
  const R = rr || Math.random;
  return { L: s.L, x: 24 + R() * (W - 48), y: 24 + R() * 16, vx: (R() - 0.5) * 40, vy: 0, c, m: m || 1, gh: 0, slow: 0, sy: 0, py: 0, done: 0, fl: 0 };
}
/* moves one ball one step; returns the gate multiplier it crossed this step (0 if none) */
function moveBall(b, s, dt, t){
  const fx = s.fx, g = GRAV * (fx.grav || 1);
  b.vy += g * dt;
  if (fx.wind) b.vx += fx.wind * Math.sin(t * 0.8 + s.L) * dt;
  if (fx.drag){ const k = 1 - fx.drag * dt; b.vx *= k; b.vy *= k; }
  const sp = Math.hypot(b.vx, b.vy); if (sp > VMAX){ b.vx *= VMAX / sp; b.vy *= VMAX / sp; }
  b.py = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
  const e0 = fx.bounce !== undefined ? fx.bounce : 0.45, fr = fx.fric !== undefined ? fx.fric : 0.04;
  /* side walls */
  if (b.x < BALL_R){ b.x = BALL_R; if (b.vx < 0) b.vx = -b.vx * e0; }
  else if (b.x > W - BALL_R){ b.x = W - BALL_R; if (b.vx > 0) b.vx = -b.vx * e0; }
  /* statics in this ball's row */
  const ri = Math.floor(b.y / 30), row = s.rows[ri];
  if (row) for (let k = 0; k < row.length; k++){
    const o = row[k];
    if (o.t === 0){
      const dx = b.x - o.x, dy = b.y - o.y, R = o.r + BALL_R, d2 = dx * dx + dy * dy;
      if (d2 < R * R){ const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d; b.x = o.x + nx * R; b.y = o.y + ny * R;
        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0){ const e = o.bump ? 1.05 : e0; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; b.vx *= 1 - fr; if (o.bump){ const s2 = Math.hypot(b.vx, b.vy); if (s2 < 260){ b.vx *= 260 / (s2 || 1); b.vy *= 260 / (s2 || 1); } }
          o.lit = 1; if (o.gold && b.lg !== o && b.gh < 6){ b.lg = o; b.gh++; if (HOOK.gold && !b.sim) HOOK.gold(b, s, o); } }
      }
    } else {
      collideSeg(b, o.x1, o.y1, o.x2, o.y2, o.w / 2, 0, 0, e0, fr, o);
    }
  }
  /* spinners: rotating bars (plus = two bars) */
  for (let k = 0; k < s.spins.length; k++){
    const p = s.spins[k]; if (Math.abs(b.y - p.y) > p.len + 12) continue;
    const a = p.a0 + p.om * t, arms = p.kind === "plus" ? 2 : 1;
    for (let j = 0; j < arms; j++){ const aa = a + j * Math.PI / 2, cx = Math.cos(aa) * p.len, cy = Math.sin(aa) * p.len;
      collideSeg(b, p.x - cx, p.y - cy, p.x + cx, p.y + cy, p.w / 2, p.om, p, 0.5, 0.02, null); }
  }
  /* stuck guard: a ball that makes no progress downwards for 1.5 s hops past whatever holds it */
  b.slow += dt; if (b.slow > 1.5){ if (b.y - b.sy < 10){ b.y += 24; b.x = clamp(b.x + (b.x < W / 2 ? 30 : -30), BALL_R, W - BALL_R); b.vy = 60; b.vx = 0; } b.slow = 0; b.sy = b.y; }
  /* gates and the collector */
  let pay = 0;
  for (let k = 0; k < s.gates.length; k++){ const gg = s.gates[k]; if (b.py < gg.y && b.y >= gg.y) pay += laneAt(gg, b.x); }
  if (b.y > STAGE_H - 22) b.done = 1;
  return pay;
}
function collideSeg(b, x1, y1, x2, y2, hw, om, piv, e0, fr, o){
  const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
  const t = clamp(((b.x - x1) * dx + (b.y - y1) * dy) / l2, 0, 1), qx = x1 + dx * t, qy = y1 + dy * t;
  const ex = b.x - qx, ey = b.y - qy, R = hw + BALL_R, d2 = ex * ex + ey * ey;
  if (d2 >= R * R) return;
  const d = Math.sqrt(d2) || 0.01; let nx = ex / d, ny = ey / d;
  if (d2 < 0.0001){ nx = -dy / Math.sqrt(l2); ny = dx / Math.sqrt(l2); if (ny > 0){ nx = -nx; ny = -ny; } }
  b.x = qx + nx * R; b.y = qy + ny * R;
  let svx = 0, svy = 0; if (om){ svx = -om * (qy - piv.y); svy = om * (qx - piv.x); }
  const rvx = b.vx - svx, rvy = b.vy - svy, vn = rvx * nx + rvy * ny;
  if (vn < 0){ b.vx -= (1 + e0) * vn * nx; b.vy -= (1 + e0) * vn * ny;
    const tx = -ny, ty = nx, vt = (b.vx - svx) * tx + (b.vy - svy) * ty; b.vx -= fr * vt * tx; b.vy -= fr * vt * ty; if (o) o.lit = 1; }
}
const HOOK = { gold: null };
