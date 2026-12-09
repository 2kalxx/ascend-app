/* ============ render.js – draws the tower (canvas 2D, balls batched by colour) ============ */
let cv, ctx, DPR = 1, SC = 1, VW = 360, VH = 640, cam = 0, shake = 0;
const pops = [];                         /* floating "+$" texts, pooled */
function setupCanvas(){
  cv = $("cv"); ctx = cv.getContext("2d", { alpha: false });
  const fit = () => { const r = cv.getBoundingClientRect(); DPR = S.opt.eco ? 1 : Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(r.width * DPR); cv.height = Math.round(r.height * DPR); SC = r.width / W; VW = r.width; VH = r.height; clampCam(); };
  addEventListener("resize", fit); fit();
}
const viewH = () => VH / SC;
const maxCam = () => Math.max(0, S.unlocked * STAGE_H - viewH() + 40);
function clampCam(){ cam = clamp(cam, -10, maxCam()); }
function stagesOnScreen(){ const a = Math.max(1, Math.floor(cam / STAGE_H) + 1), b = Math.min(S.unlocked, Math.floor((cam + viewH()) / STAGE_H) + 1); return [a, b]; }
function addPop(x, y, txt, col){ if (pops.length > 40) pops.shift(); pops.push({ x, y, txt, col: col || "#ffe066", t: 1 }); }
const PRISM = ["#ff5a5a", "#ffb84a", "#ffe94a", "#5aff7a", "#4ad8ff", "#8a6bff", "#ff6bd8"];
function draw(now){
  const t = now / 1000, vh = viewH();
  if (solo){ drawSolo(t); return; }
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = "#0e0f12"; ctx.fillRect(0, 0, VW, VH);
  let sx = 0, sy = 0; if (shake > 0){ sx = (Math.random() - 0.5) * shake * 10; sy = (Math.random() - 0.5) * shake * 10; }
  ctx.setTransform(DPR * SC, 0, 0, DPR * SC, sx * DPR, sy * DPR);
  ctx.translate(0, -cam);
  const [a, b] = stagesOnScreen();
  for (let L = a; L <= b; L++) drawStage(getStage(L), t);
  /* locked stage below the newest */
  const yl = S.unlocked * STAGE_H; if (yl < cam + vh){ ctx.fillStyle = "#15161b"; ctx.fillRect(0, yl, W, vh); ctx.fillStyle = "#3a3d46"; ctx.font = "900 22px system-ui"; ctx.textAlign = "center";
    ctx.fillText(S.unlocked >= STAGES ? "🏁 The top of the tower" : "🔒 Stage " + (S.unlocked + 1), W / 2, yl + 70); ctx.textAlign = "left"; }
  drawBalls(t);
  /* pops */
  ctx.font = "800 11px system-ui"; ctx.textAlign = "center";
  for (let i = pops.length - 1; i >= 0; i--){ const p = pops[i]; p.t -= 0.016; p.y -= 0.5; if (p.t <= 0){ pops.splice(i, 1); continue; } ctx.globalAlpha = Math.min(1, p.t * 2); ctx.fillStyle = p.col; ctx.fillText(p.txt, p.x, p.y); }
  ctx.globalAlpha = 1; ctx.textAlign = "left";
  if (shake > 0) shake = Math.max(0, shake - 0.03);
}
function drawStage(s, t){
  const y0 = s.y0, wd = WORLDS[s.w], col = wd[2];
  ctx.fillStyle = wd[3]; ctx.fillRect(0, y0, W, STAGE_H);
  /* soft world glow */
  const gr = ctx.createLinearGradient(0, y0, 0, y0 + STAGE_H); gr.addColorStop(0, col + "14"); gr.addColorStop(1, "#00000000"); ctx.fillStyle = gr; ctx.fillRect(0, y0, W, STAGE_H);
  /* header + dropper */
  ctx.fillStyle = "#00000055"; ctx.fillRect(0, y0, W, 18); ctx.fillStyle = col; ctx.font = "800 11px system-ui";
  ctx.fillText(s.camp ? `📖 Board ${s.name}` : `${wd[0]} Stage ${s.L} · ${s.name}${s.boss ? " · " + BOSSES[s.w][1] : ""}${s.mod ? " · " + STAGE_MODS[s.mod][0] + " " + STAGE_MODS[s.mod][1] : ""}`, 8, y0 + 13);
  ctx.textAlign = "right"; ctx.fillStyle = "#ffffff88"; if (!s.camp) ctx.fillText("≈" + money(stageIncome(s.L)) + "/s", W - 8, y0 + 13); ctx.textAlign = "left";
  ctx.save(); ctx.translate(0, y0);
  /* gates: lanes coloured by multiplier */
  for (const g of s.gates) for (const l of g.lanes){
    const m = l.m, c = l.jack ? "#ff3df5" : m >= 10 ? "#ff4ad8" : m >= 5 ? "#ffb02e" : m >= 3 ? "#ffe94a" : m >= 2 ? "#5adfff" : "#6c7380";
    ctx.fillStyle = c + "33"; ctx.fillRect(l.x0 + 1, g.y - 9, l.x1 - l.x0 - 2, 18); ctx.fillStyle = c; ctx.fillRect(l.x0 + 1, g.y - 1.5, l.x1 - l.x0 - 2, 3);
    ctx.font = "900 11px system-ui"; ctx.textAlign = "center"; ctx.fillText("×" + (m % 1 ? m.toFixed(1) : m), (l.x0 + l.x1) / 2, g.y - 12); ctx.textAlign = "left"; }
  /* turbo boosters: animated chevrons */
  for (const z of s.boosts){ ctx.fillStyle = "#3aa0ff18"; ctx.fillRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0); ctx.strokeStyle = "#5ac8ff88"; ctx.lineWidth = 2; const cx = (z.x0 + z.x1) / 2, ph = (simT * 120) % 30;
    ctx.beginPath(); for (let y = z.y0 + ph; y < z.y1 - 6; y += 30){ ctx.moveTo(cx - 8, y); ctx.lineTo(cx, y + 7); ctx.lineTo(cx + 8, y); } ctx.stroke(); }
  /* lane magnets: a magnet over the lane they pull to + field lines */
  for (const m of s.mags){ ctx.strokeStyle = "#ff5a7a44"; ctx.lineWidth = 1.5; ctx.setLineDash([4, 6]); ctx.lineDashOffset = -simT * 30; ctx.beginPath();
    for (const xo of [-60, -30, 30, 60]){ ctx.moveTo(m.x + xo * 2, m.y0 + 10); ctx.quadraticCurveTo(m.x + xo, (m.y0 + m.y1) / 2, m.x, m.y1 - 6); } ctx.stroke(); ctx.setLineDash([]);
    ctx.font = "22px system-ui"; ctx.textAlign = "center"; ctx.fillText("🧲", m.x, m.y0 + 4); ctx.textAlign = "left"; }
  /* coin rings */
  for (const q of s.rings){ ctx.strokeStyle = q.lit > 0 ? "#fff6a0" : "#ffd400"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.w, 5, 0, 0, 7); ctx.stroke(); if (q.lit > 0) q.lit -= 0.06; }
  /* portals */
  for (const q of s.portals){ for (const [x, y, c] of [[q.ax, q.ay, "#3aa0ff"], [q.bx, q.by, "#ff9a2e"]]){ ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, q.r, simT * 3, simT * 3 + 5); ctx.stroke();
      ctx.fillStyle = c + "33"; ctx.beginPath(); ctx.arc(x, y, q.r - 3, 0, 7); ctx.fill(); } }
  /* ramps and conveyor belts */
  ctx.lineCap = "round"; ctx.strokeStyle = col; ctx.globalAlpha = 0.85;
  for (const q of s.segs){ ctx.lineWidth = q.w; if (q.tramp || q.cane || q.harp || q.ice) ctx.strokeStyle = q.tramp ? "#5aff9a" : q.cane ? "#fff" : q.harp ? "#ffe9a0" : "#bfefff"; ctx.beginPath(); ctx.moveTo(q.x1, q.y1); ctx.lineTo(q.x2, q.y2); ctx.stroke();
    if (q.cane){ ctx.strokeStyle = "#ff3a4a"; ctx.lineWidth = q.w; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(q.x1, q.y1); ctx.lineTo(q.x2, q.y2); ctx.stroke(); ctx.setLineDash([]); }
    if (q.tramp || q.cane || q.harp || q.ice) ctx.strokeStyle = col;
    if (q.belt){ ctx.strokeStyle = "#1118"; ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -simT * q.belt / 4; ctx.beginPath(); ctx.moveTo(q.x1, q.y1); ctx.lineTo(q.x2, q.y2); ctx.stroke(); ctx.setLineDash([]); ctx.strokeStyle = col; } }
  ctx.globalAlpha = 1;
  /* movers: sliding hatches, pistons and walls */
  ctx.strokeStyle = "#ff9a4a"; for (const m of s.movs){ const u = movAt(m, simT); ctx.lineWidth = m.w; ctx.beginPath(); ctx.moveTo(m.x1 + m.dx * u, m.y1 + m.dy * u); ctx.lineTo(m.x2 + m.dx * u, m.y2 + m.dy * u); ctx.stroke(); }
  /* vortex swirl */
  for (const v of s.vorts){ ctx.strokeStyle = col + "55"; ctx.lineWidth = 2; for (let k = 0; k < 3; k++){ ctx.beginPath(); ctx.arc(v.x, v.y, v.R * (0.35 + k * 0.2), simT * 2 * v.dir + k, simT * 2 * v.dir + k + 3.5); ctx.stroke(); } }
  /* spinners */
  ctx.strokeStyle = "#e8e8ee";
  for (const p of s.spins){ ctx.lineWidth = p.w; ctx.strokeStyle = p.kind === "tray" ? "#c8a46a" : p.kind === "wiper" ? "#b8c4d8" : p.kind === "flipper" ? "#ff6bb5" : p.kind === "drum" ? col : "#e8e8ee"; const bars = spinBars(p, simT);
    for (const q of bars){ ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[2], q[3]); ctx.stroke(); }
    if (p.kind === "xballs" || p.kind === "ferris") for (const q of bars) for (const [x, y] of p.kind === "ferris" ? [[q[2], q[3]]] : [[q[0], q[1]], [q[2], q[3]]]){ ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, p.br, 0, 7); ctx.fill(); ctx.fillStyle = wd[3]; ctx.beginPath(); ctx.arc(x, y, p.br * 0.45, 0, 7); ctx.fill(); }
    if (p.kind === "wiper"){ const q = bars[0]; ctx.fillStyle = "#b8c4d8"; ctx.beginPath(); ctx.arc(q[2], q[3], 9, 0, 7); ctx.fill(); }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); }
  /* pegs: normal batch, then gold, then bumpers */
  ctx.fillStyle = "#d9dbe3"; ctx.beginPath(); for (const p of s.pegs) if (!p.gold && !p.bump && !p.roll && p.pop === undefined){ ctx.moveTo(p.x + p.r, p.y); ctx.arc(p.x, p.y, p.r, 0, 7); } ctx.fill();
  ctx.fillStyle = "#ffd400"; ctx.beginPath(); for (const p of s.pegs) if (p.gold && !p.roll && p.pop === undefined){ ctx.moveTo(p.x + p.r + 1, p.y); ctx.arc(p.x, p.y, p.r + 1, 0, 7); } ctx.fill();
  for (const p of s.pegs) if (p.split || p.snow){ ctx.fillStyle = p.split ? "#ff6bd8" : "#f4f8ff"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + (p.split ? 1 : 0), 0, 7); ctx.fill(); }
  for (const p of s.pegs) if (p.bump){ ctx.fillStyle = p.lit > 0 ? "#fff" : p.jelly ? "#ff8ad8" : col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.fillStyle = wd[3]; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.45, 0, 7); ctx.fill(); }
  /* rollers: drums with turning stripes */
  for (const p of s.pegs) if (p.roll){ ctx.fillStyle = p.gold ? "#c9a400" : "#8a909c"; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.strokeStyle = p.gold ? "#ffe066" : "#d9dbe3"; ctx.lineWidth = 3;
    const a = simT * p.roll; ctx.beginPath(); for (let j = 0; j < 3; j++){ const aa = a + j * 2.094; ctx.moveTo(p.x + Math.cos(aa) * 5, p.y + Math.sin(aa) * 5); ctx.lineTo(p.x + Math.cos(aa) * (p.r - 3), p.y + Math.sin(aa) * (p.r - 3)); } ctx.stroke(); }
  /* pop-up pins: bright when up, a dark hole when down */
  for (const p of s.pegs) if (p.pop !== undefined){ const up = popUp(p, simT); ctx.fillStyle = up ? (p.gold ? "#ffd400" : "#d9dbe3") : "#00000066"; ctx.beginPath(); ctx.arc(p.x, p.y, up ? p.r : p.r * 0.7, 0, 7); ctx.fill(); }
  for (const p of s.pegs) if (p.lit > 0){ p.lit -= 0.08; ctx.fillStyle = `rgba(255,255,255,${p.lit * 0.7})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 2, 0, 7); ctx.fill(); }
  /* collector */
  ctx.fillStyle = "#00000066"; ctx.fillRect(0, STAGE_H - 22, W, 22); ctx.fillStyle = col + "55"; ctx.fillRect(0, STAGE_H - 22, W, 2);
  /* pets working this stage walk along the collector */
  let pi = 0; if (!s.camp) for (const p of PETS){ if (!petOwned(p.id) || p.global || petStage(p.id) !== s.L) continue; const ph = simT * 0.25 + pi * 0.37, u = ph % 2 < 1 ? ph % 1 : 2 - ph % 2, x = 30 + u * (W - 60);
    ctx.font = "22px system-ui"; ctx.textAlign = "center"; ctx.save(); ctx.translate(x, STAGE_H - 26 - Math.abs(Math.sin(simT * 6 + pi)) * 5); if (ph % 2 >= 1) ctx.scale(-1, 1); ctx.fillText(p.ic, 0, 0); ctx.restore(); ctx.textAlign = "left"; pi++; }
  /* a rift run on this stage: a portal with the floor guardian */
  const rr = S.rift.run; if (rr && rr.L === s.L && !s.camp){ const gd = riftGuard(rr.f), gx = W / 2 + Math.cos(t * 0.7) * 100, gy = 190 + Math.sin(t * 1.3) * 10;
    ctx.fillStyle = "#7a3aff14"; ctx.fillRect(0, 0, W, STAGE_H);
    ctx.strokeStyle = "#b86bff"; ctx.lineWidth = 3; for (let k = 0; k < 3; k++){ ctx.beginPath(); ctx.arc(gx, gy, 34 + k * 7, t * (2 + k) + k, t * (2 + k) + k + 4); ctx.stroke(); }
    ctx.font = "48px system-ui"; ctx.textAlign = "center"; ctx.fillText(gd[0], gx, gy + 16);
    ctx.fillStyle = "#000a"; ctx.fillRect(40, 24, W - 80, 30); ctx.fillStyle = "#2a1440"; ctx.fillRect(48, 40, W - 96, 8); ctx.fillStyle = "#b86bff"; ctx.fillRect(48, 40, (W - 96) * Math.max(0, rr.hp / rr.max), 8);
    ctx.fillStyle = "#fff"; ctx.font = "900 11px system-ui"; ctx.fillText(`🌀 Floor ${rr.f} · ${gd[1]} · ${Math.ceil(rr.t)}s`, W / 2, 36); ctx.textAlign = "left"; }
  /* boss */
  if (s.boss && S.boss.L === s.L){ const bs = BOSSES[s.w], bx = W / 2 + Math.sin(t * 0.9) * 90, by = 470 + Math.sin(t * 1.7) * 12, p = S.boss.hp / S.boss.max;
    ctx.globalAlpha = 0.9; ctx.font = "84px system-ui"; ctx.textAlign = "center"; ctx.fillText(bs[0], bx, by + 30); ctx.globalAlpha = 1;
    ctx.fillStyle = "#000a"; ctx.fillRect(40, 30, W - 80, 30); ctx.fillStyle = "#3a1414"; ctx.fillRect(48, 46, W - 96, 8); ctx.fillStyle = "#ff4a3a"; ctx.fillRect(48, 46, (W - 96) * p, 8);
    ctx.fillStyle = "#fff"; ctx.font = "900 11px system-ui"; ctx.fillText(`${bs[1]} · ${Math.ceil(p * 100)}%`, W / 2, 42); ctx.textAlign = "left"; }
  ctx.restore();
}
function ballCol(c){ const p = S.opt.pal && S.pals.includes(S.opt.pal) ? EVENTS[S.opt.pal].pal : null; return p ? p[c] : COLORS[c][1]; }
function drawBalls(t){
  const byC = [[], [], [], [], [], [], [], []];
  for (const b of balls) byC[b.c].push(b);
  for (let c = 0; c < byC.length; c++){ const arr = byC[c]; if (!arr.length) continue;
    if (ballCol(c) === "rainbow"){ for (const b of arr){ ctx.fillStyle = PRISM[Math.floor(t * 6 + b.x / 30) % PRISM.length]; ctx.beginPath(); ctx.arc(b.x, b.y + (b.L - 1) * STAGE_H, BALL_R, 0, 7); ctx.fill(); } continue; }
    ctx.fillStyle = ballCol(c); ctx.beginPath();
    for (const b of arr){ const y = b.y + (b.L - 1) * STAGE_H; ctx.moveTo(b.x + BALL_R, y); ctx.arc(b.x, y, BALL_R, 0, 7); }
    ctx.fill(); }
  /* banked balls (carrying the overflow bonus) get a ring */
  ctx.strokeStyle = "#ffe066"; ctx.lineWidth = 1.5; ctx.beginPath();
  for (const b of balls) if (b.m > 1.5){ const y = b.y + (b.L - 1) * STAGE_H; ctx.moveTo(b.x + BALL_R + 2, y); ctx.arc(b.x, y, BALL_R + 2, 0, 7); }
  ctx.stroke();
  /* event balls carry a token */
  let evb = 0; for (const b of balls) if (b.ev && evb++ < 40){ const y = b.y + (b.L - 1) * STAGE_H; ctx.font = "13px system-ui"; ctx.textAlign = "center"; ctx.fillText(evDef().tok, b.x, y + 5); ctx.textAlign = "left"; }
  /* the ball the camera follows */
  if (folB && balls.includes(folB)){ const y = folB.y + (folB.L - 1) * STAGE_H, rr = BALL_R + 5 + Math.sin(t * 8) * 1.5; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(folB.x, y, rr, 0, 7); ctx.stroke(); }
}
