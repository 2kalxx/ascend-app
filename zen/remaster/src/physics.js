/* ============ physics.js – fixed-step ball physics ============
   Balls never touch each other (so they can never jam), only machines. Only stages on screen are simulated
   ball by ball; every other stage pays what its balls earn on average (measured by presim). */
const GRAV = 400, VMAX = 330;   /* close to the classic game's feel (classic: 300/300) */
function newBall(s, c, m, rr){
  const R = rr || Math.random;
  return { L: s.L, x: 24 + R() * (W - 48), y: 24 + R() * 16, vx: (R() - 0.5) * 40, vy: 0, c, m: m || 1, gh: 0, slow: 0, sy: 0, py: 0, done: 0, pc: 0 };
}
const popUp = (o, t) => Math.sin(t * 2.2 + o.pop) > -0.25;
/* angle and angular speed of a spinner at time t (constant spin or rocking) */
function spinAt(p, t){ if (p.osc){ const ph = p.osc.f * t + p.osc.ph; return [p.a0 * 0 + Math.sin(ph) * p.osc.amp + (p.kind === "wiper" ? Math.PI / 2 : 0), p.osc.amp * p.osc.f * Math.cos(ph)]; } return [p.a0 + p.om * t, p.om]; }
/* the bars a spinner is made of: [x1,y1,x2,y2] */
function spinBars(p, t){ const [a] = spinAt(p, t), out = [];
  if (p.kind === "wiper"){ out.push([p.x, p.y, p.x + Math.cos(a) * p.len, p.y + Math.sin(a) * p.len]); return out; }
  const n = p.kind === "fan" ? p.arms : 1;
  for (let j = 0; j < n; j++){ const aa = a + j * Math.PI / n, cx = Math.cos(aa) * p.len, cy = Math.sin(aa) * p.len; out.push([p.x - cx, p.y - cy, p.x + cx, p.y + cy]); }
  return out; }
/* moves one ball one step; returns the gate units it earned this step (gates + coin rings) */
function moveBall(b, s, dt, t){
  const fx = s.fx, g = GRAV * (fx.grav || 1);
  b.vy += g * dt;
  if (fx.wind) b.vx += fx.wind * Math.sin(t * 0.8 + s.L) * dt;
  if (fx.drag){ const k = 1 - fx.drag * dt; b.vx *= k; b.vy *= k; }
  /* zones: boosters, lane magnets */
  for (let k = 0; k < s.boosts.length; k++){ const z = s.boosts[k]; if (b.x > z.x0 && b.x < z.x1 && b.y > z.y0 && b.y < z.y1){ if (b.vy < z.p) b.vy += 1300 * dt; b.vx *= 0.9; b.bz = 1; } }
  for (let k = 0; k < s.mags.length; k++){ const m = s.mags[k]; if (b.y > m.y0 && b.y < m.y1){ const dx = m.x - b.x; b.vx += Math.sign(dx) * Math.min(1, Math.abs(dx) / 40) * m.p * dt; } }
  const vm = b.bz ? VMAX * 1.25 : VMAX; b.bz = 0; const sp = Math.hypot(b.vx, b.vy); if (sp > vm){ b.vx *= vm / sp; b.vy *= vm / sp; } if (0){ b.vx *= VMAX / sp; b.vy *= VMAX / sp; }
  b.py = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
  const e0 = fx.bounce !== undefined ? fx.bounce : 0.45, fr = fx.fric !== undefined ? fx.fric : 0.04;
  if (b.x < BALL_R){ b.x = BALL_R; if (b.vx < 0) b.vx = -b.vx * e0; }
  else if (b.x > W - BALL_R){ b.x = W - BALL_R; if (b.vx > 0) b.vx = -b.vx * e0; }
  /* pegs, rollers, pop-up pins, ramps and belts near this ball */
  const row = s.rows[Math.floor(b.y / 30)];
  if (row) for (let k = 0; k < row.length; k++){
    const o = row[k];
    if (o.t === 0){
      if (o.pop !== undefined && !popUp(o, t)) continue;
      const dx = b.x - o.x, dy = b.y - o.y, R = o.r + BALL_R, d2 = dx * dx + dy * dy;
      if (d2 < R * R){ const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d; b.x = o.x + nx * R; b.y = o.y + ny * R;
        if (o.roll){ hit(b, nx, ny, -o.roll * ny * o.r, o.roll * nx * o.r, 0.25, 0.35); o.lit = 1; }
        else { const vn = b.vx * nx + b.vy * ny;
          if (vn < 0){ const e = o.bump ? 1.05 : e0; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; b.vx *= 1 - fr; if (o.bump){ const s2 = Math.hypot(b.vx, b.vy); if (s2 < 200){ b.vx *= 200 / (s2 || 1); b.vy *= 200 / (s2 || 1); } } o.lit = 1; } }
        if (o.gold && b.lg !== o && b.gh < 6){ b.lg = o; b.gh++; if (HOOK.gold && !b.sim) HOOK.gold(b, s, o); } }
    } else if (o.belt){ const l = Math.hypot(o.x2 - o.x1, o.y2 - o.y1); collideSeg(b, o.x1, o.y1, o.x2, o.y2, o.w / 2, o.belt * (o.x2 - o.x1) / l, o.belt * (o.y2 - o.y1) / l, 0, null, 0.1, 0.5, o); }
    else collideSeg(b, o.x1, o.y1, o.x2, o.y2, o.w / 2, 0, 0, 0, null, e0, fr, o);
  }
  /* spinners: bars, fans, trays, pendulums, bumper crosses */
  for (let k = 0; k < s.spins.length; k++){
    const p = s.spins[k], reach = p.len + 14 + (p.br || 0); if (Math.abs(b.y - p.y) > reach || Math.abs(b.x - p.x) > reach) continue;
    const [, om] = spinAt(p, t), bars = spinBars(p, t);
    for (const q of bars) collideSeg(b, q[0], q[1], q[2], q[3], p.w / 2, 0, 0, om, p, 0.5, 0.02, null);
    if (p.kind === "xballs") for (const q of bars) for (const e of [[q[0], q[1]], [q[2], q[3]]]){ const dx = b.x - e[0], dy = b.y - e[1], R = p.br + BALL_R, d2 = dx * dx + dy * dy;
      if (d2 < R * R){ const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d; b.x = e[0] + nx * R; b.y = e[1] + ny * R; hit(b, nx, ny, -om * (e[1] - p.y), om * (e[0] - p.x), 1.0, 0); const s2 = Math.hypot(b.vx, b.vy); if (s2 < 190){ b.vx *= 190 / (s2 || 1); b.vy *= 190 / (s2 || 1); } } }
  }
  /* portals */
  for (let k = 0; k < s.portals.length; k++){ const q = s.portals[k]; if (t > b.pc && (b.x - q.ax) ** 2 + (b.y - q.ay) ** 2 < q.r * q.r){ b.x = q.bx; b.y = q.by; b.py = b.y; b.vy = Math.max(40, b.vy * 0.5); b.pc = t + 0.6; q.lit = 1; } }
  /* stuck guard: a ball that makes no progress downwards for 1.5 s hops past whatever holds it */
  b.slow += dt; if (b.slow > 2){ if (b.y - b.sy < 10){ b.y += 24; b.x = clamp(b.x + (b.x < W / 2 ? 30 : -30), BALL_R, W - BALL_R); b.vy = 60; b.vx = 0; } b.slow = 0; b.sy = b.y; }
  /* gates, coin rings and the collector */
  let pay = 0;
  for (let k = 0; k < s.gates.length; k++){ const gg = s.gates[k]; if (b.py < gg.y && b.y >= gg.y) pay += laneAt(gg, b.x); }
  for (let k = 0; k < s.rings.length; k++){ const q = s.rings[k]; if (b.py < q.y && b.y >= q.y && Math.abs(b.x - q.x) < q.w){ pay += 0.5; q.lit = 1; } }
  if (b.y > STAGE_H - 22) b.done = 1;
  return pay;
}
/* bounce off a moving surface with normal n and surface velocity sv */
function hit(b, nx, ny, svx, svy, e, grip){ const rvx = b.vx - svx, rvy = b.vy - svy, vn = rvx * nx + rvy * ny; if (vn >= 0 && !grip) return;
  let ux = rvx, uy = rvy; if (vn < 0){ ux -= (1 + e) * vn * nx; uy -= (1 + e) * vn * ny; }
  const tx = -ny, ty = nx, vt = ux * tx + uy * ty; ux -= grip * vt * tx; uy -= grip * vt * ty; b.vx = ux + svx; b.vy = uy + svy; }
function collideSeg(b, x1, y1, x2, y2, hw, svx0, svy0, om, piv, e0, fr, o){
  const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
  const t = clamp(((b.x - x1) * dx + (b.y - y1) * dy) / l2, 0, 1), qx = x1 + dx * t, qy = y1 + dy * t;
  const ex = b.x - qx, ey = b.y - qy, R = hw + BALL_R, d2 = ex * ex + ey * ey;
  if (d2 >= R * R) return;
  const d = Math.sqrt(d2) || 0.01; let nx = ex / d, ny = ey / d;
  if (d2 < 0.0001){ nx = -dy / Math.sqrt(l2); ny = dx / Math.sqrt(l2); if (ny > 0){ nx = -nx; ny = -ny; } }
  b.x = qx + nx * R; b.y = qy + ny * R;
  let svx = svx0, svy = svy0; if (om){ svx = -om * (qy - piv.y); svy = om * (qx - piv.x); }
  hit(b, nx, ny, svx, svy, e0, fr); if (o) o.lit = 1;
}
const HOOK = { gold: null };
