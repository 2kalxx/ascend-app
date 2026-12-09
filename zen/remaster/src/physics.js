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
function spinAt(p, t){
  if (p.kind === "flipper"){ const f = q => { const u = (((q + p.t0) % p.per) + p.per) % p.per / p.per, up = u < 0.08 ? u / 0.08 : u < 0.2 ? 1 : 1 - (u - 0.2) / 0.8, a = p.rest - p.rng * up; return p.side > 0 ? a : Math.PI - a; };
    const a = f(t); return [a, (f(t + 0.01) - a) / 0.01]; }
  if (p.md === 1){ const ph = t % 8, g = ph < 4 ? ph : 8 - ph; return [p.a0 + p.om * g * 2, p.om * (ph < 4 ? 2 : -2)]; }        /* flip: reverses every 4 s */
  if (p.md === 2) return [p.a0 + p.om * (t + 0.6 * Math.sin(1.6 * t) / 1.6), p.om * (1 + 0.6 * Math.cos(1.6 * t))];             /* pulse */
  if (p.osc){ const ph = p.osc.f * t + p.osc.ph; return [p.a0 * 0 + Math.sin(ph) * p.osc.amp + (p.kind === "wiper" ? Math.PI / 2 : 0), p.osc.amp * p.osc.f * Math.cos(ph)]; } return [p.a0 + p.om * t, p.om]; }
/* the bars a spinner is made of: [x1,y1,x2,y2] */
function spinBars(p, t){ const [a] = spinAt(p, t), out = [];
  if (p.kind === "wiper" || p.kind === "flipper"){ out.push([p.x, p.y, p.x + Math.cos(a) * p.len, p.y + Math.sin(a) * p.len]); return out; }
  if (p.kind === "ferris"){ for (let j = 0; j < p.arms; j++){ const aa = a + j * 2 * Math.PI / p.arms; out.push([p.x, p.y, p.x + Math.cos(aa) * p.len, p.y + Math.sin(aa) * p.len]); } return out; }
  if (p.kind === "drum"){ const N = 18, gw = p.gaps === 2 ? [0, Math.PI] : [0]; for (let j = 0; j < N; j++){ const a0 = a + j * 2 * Math.PI / N, a1 = a + (j + 1) * 2 * Math.PI / N, m = (j + 0.5) * 2 * Math.PI / N;
      if (gw.some(g => Math.abs(((m - g + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) < 0.62)) continue; out.push([p.x + Math.cos(a0) * p.len, p.y + Math.sin(a0) * p.len, p.x + Math.cos(a1) * p.len, p.y + Math.sin(a1) * p.len]); } return out; }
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
          if (o.split && !b.sp){ b.sp = 1; b.spl = 1; }
          if (vn < 0){ const e = o.bump ? (o.jelly ? 0.9 : 1.05) : e0; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; b.vx *= 1 - fr; if (o.bump){ const s2 = Math.hypot(b.vx, b.vy); if (s2 < 200){ b.vx *= 200 / (s2 || 1); b.vy *= 200 / (s2 || 1); } } o.lit = 1; } }
        if (o.gold && b.lg !== o && b.gh < 6){ b.lg = o; b.gh++; if (HOOK.gold && !b.sim) HOOK.gold(b, s, o); } }
    } else if (o.belt){ const l = Math.hypot(o.x2 - o.x1, o.y2 - o.y1); collideSeg(b, o.x1, o.y1, o.x2, o.y2, o.w / 2, o.belt * (o.x2 - o.x1) / l, o.belt * (o.y2 - o.y1) / l, 0, null, 0.1, 0.5, o); }
    else if (o.tramp){ if (collideSeg(b, o.x1, o.y1, o.x2, o.y2, o.w / 2, 0, 0, 0, null, 0.85, 0, o) && b.vy < -190) b.vy = -190; }
    else collideSeg(b, o.x1, o.y1, o.x2, o.y2, o.w / 2, 0, 0, 0, null, o.ice || fx.slick ? 0.2 : e0, o.ice || fx.slick ? 0 : fr, o);
  }
  /* spinners: bars, fans, trays, pendulums, bumper crosses */
  for (let k = 0; k < s.spins.length; k++){
    const p = s.spins[k], reach = p.len + 14 + (p.br || 0); if (Math.abs(b.y - p.y) > reach || Math.abs(b.x - p.x) > reach) continue;
    const [, om] = spinAt(p, t), bars = spinBars(p, t);
    for (const q of bars) collideSeg(b, q[0], q[1], q[2], q[3], p.w / 2, 0, 0, om, p, 0.5, 0.02, null);
    if (p.kind === "xballs" || p.kind === "ferris") for (const q of bars) for (const e of p.kind === "ferris" ? [[q[2], q[3]]] : [[q[0], q[1]], [q[2], q[3]]]){ const dx = b.x - e[0], dy = b.y - e[1], R = p.br + BALL_R, d2 = dx * dx + dy * dy;
      if (d2 < R * R){ const d = Math.sqrt(d2) || 0.01, nx = dx / d, ny = dy / d; b.x = e[0] + nx * R; b.y = e[1] + ny * R; hit(b, nx, ny, -om * (e[1] - p.y), om * (e[0] - p.x), 1.0, 0); const s2 = Math.hypot(b.vx, b.vy); if (s2 < 190){ b.vx *= 190 / (s2 || 1); b.vy *= 190 / (s2 || 1); } } }
  }
  /* movers: sliding hatches, pistons and walls */
  for (let k = 0; k < s.movs.length; k++){ const m = s.movs[k]; if (b.y < Math.min(m.y1, m.y2) - 20 || b.y > Math.max(m.y1, m.y2) + 20) continue;
    const u = movAt(m, t), u2 = movAt(m, t + 0.01), ox = m.dx * u, oy = m.dy * u; collideSeg(b, m.x1 + ox, m.y1 + oy, m.x2 + ox, m.y2 + oy, m.w / 2, m.dx * (u2 - u) / 0.01, m.dy * (u2 - u) / 0.01, 0, null, 0.3, 0.05, null); }
  /* vortex: a swirl inside a round housing */
  for (let k = 0; k < s.vorts.length; k++){ const v = s.vorts[k], dx = b.x - v.x, dy = b.y - v.y, d2 = dx * dx + dy * dy; if (d2 < v.R * v.R && (b.vt = (b.vt || 0) + dt) < 2.5){ const d = Math.sqrt(d2) || 1; b.vx += -dy / d * v.dir * 380 * dt; b.vy += dx / d * v.dir * 380 * dt; } }
  /* portals */
  for (let k = 0; k < s.portals.length; k++){ const q = s.portals[k]; if (t > b.pc && (b.x - q.ax) ** 2 + (b.y - q.ay) ** 2 < q.r * q.r){ b.x = q.bx; b.y = q.by; b.py = b.y; b.vy = Math.max(40, b.vy * 0.5); b.pc = t + 0.6; q.lit = 1; } }
  /* stuck guard: a ball that makes no progress downwards for 1.5 s hops past whatever holds it */
  b.slow += dt; if (b.slow > 2){ if (b.y - b.sy < 10){ b.y += 24; b.x = clamp(b.x + (b.x < W / 2 ? 30 : -30), BALL_R, W - BALL_R); b.vy = 60; b.vx = 0; } b.slow = 0; b.sy = b.y; }
  /* gates, coin rings and the collector */
  let pay = 0;
  for (let k = 0; k < s.gates.length; k++){ const gg = s.gates[k]; if (b.py < gg.y && b.y >= gg.y && !(b.gm & (1 << k))){ b.gm |= 1 << k; pay += laneAt(gg, b.x); } }   /* every gate pays a ball once */
  for (let k = 0; k < s.rings.length; k++){ const q = s.rings[k]; if (b.py < q.y && b.y >= q.y && Math.abs(b.x - q.x) < q.w && !(b.rm & (1 << k))){ b.rm |= 1 << k; pay += 0.5; q.lit = 1; } }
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
  if (d2 >= R * R) return false;
  const d = Math.sqrt(d2) || 0.01; let nx = ex / d, ny = ey / d;
  if (d2 < 0.0001){ nx = -dy / Math.sqrt(l2); ny = dx / Math.sqrt(l2); if (ny > 0){ nx = -nx; ny = -ny; } }
  b.x = qx + nx * R; b.y = qy + ny * R;
  let svx = svx0, svy = svy0; if (om){ svx = -om * (qy - piv.y); svy = om * (qx - piv.x); }
  hit(b, nx, ny, svx, svy, e0, fr); if (o) o.lit = 1; return true;
}
/* how far a mover has slid (0 = home, 1 = fully moved) at time t */
function movAt(m, t){ const q = (((t + m.ph) % m.per) + m.per) % m.per / m.per;
  if (m.mode === "sine") return 0.5 - 0.5 * Math.cos(q * 2 * Math.PI);
  const o = m.open, e = 0.08; return q < e ? q / e : q < o ? 1 : q < o + e ? 1 - (q - o) / e : 0; }
/* a ball that hit a split peg becomes two (callers add the twin) */
function splitTwin(b){ b.spl = 0; return Object.assign({}, b, { vx: -b.vx || 40, lg: null }); }
const HOOK = { gold: null };
