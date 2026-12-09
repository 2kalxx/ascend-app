/* ============ render.js – draws the tower (canvas 2D, balls batched by colour) ============ */
let cv, ctx, DPR = 1, SC = 1, VW = 360, VH = 640, cam = 0, shake = 0;
const pops = [];                         /* floating "+$" texts, pooled */
function setupCanvas(){
  cv = $("cv"); ctx = cv.getContext("2d", { alpha: false });
  const fit = () => { const r = cv.getBoundingClientRect(); DPR = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(r.width * DPR); cv.height = Math.round(r.height * DPR); SC = r.width / W; VW = r.width; VH = r.height; clampCam(); };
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
  ctx.fillText(`${wd[0]} Stage ${s.L} · ${wd[1]}${s.boss ? " · BOSS" : ""}`, 8, y0 + 13);
  ctx.textAlign = "right"; ctx.fillStyle = "#ffffff88"; ctx.fillText("≈" + money(stageIncome(s.L)) + "/s", W - 8, y0 + 13); ctx.textAlign = "left";
  ctx.save(); ctx.translate(0, y0);
  /* gates: lanes coloured by multiplier */
  for (const g of s.gates) for (const l of g.lanes){
    const m = l.m, c = m >= 10 ? "#ff4ad8" : m >= 5 ? "#ffb02e" : m >= 3 ? "#ffe94a" : m >= 2 ? "#5adfff" : "#6c7380";
    ctx.fillStyle = c + "33"; ctx.fillRect(l.x0 + 1, g.y - 9, l.x1 - l.x0 - 2, 18); ctx.fillStyle = c; ctx.fillRect(l.x0 + 1, g.y - 1.5, l.x1 - l.x0 - 2, 3);
    ctx.font = "900 11px system-ui"; ctx.textAlign = "center"; ctx.fillText("×" + (m % 1 ? m.toFixed(1) : m), (l.x0 + l.x1) / 2, g.y - 12); ctx.textAlign = "left"; }
  /* ramps */
  ctx.lineCap = "round"; ctx.strokeStyle = col; ctx.globalAlpha = 0.85;
  for (const q of s.segs){ ctx.lineWidth = q.w; ctx.beginPath(); ctx.moveTo(q.x1, q.y1); ctx.lineTo(q.x2, q.y2); ctx.stroke(); }
  ctx.globalAlpha = 1;
  /* spinners */
  ctx.strokeStyle = "#e8e8ee";
  for (const p of s.spins){ const a = p.a0 + p.om * simT, arms = p.kind === "plus" ? 2 : 1; ctx.lineWidth = p.w;
    for (let j = 0; j < arms; j++){ const aa = a + j * Math.PI / 2, cx = Math.cos(aa) * p.len, cy = Math.sin(aa) * p.len; ctx.beginPath(); ctx.moveTo(p.x - cx, p.y - cy); ctx.lineTo(p.x + cx, p.y + cy); ctx.stroke(); }
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, 5, 0, 7); ctx.fill(); }
  /* pegs: normal batch, then gold, then bumpers */
  ctx.fillStyle = "#d9dbe3"; ctx.beginPath(); for (const p of s.pegs) if (!p.gold && !p.bump){ ctx.moveTo(p.x + p.r, p.y); ctx.arc(p.x, p.y, p.r, 0, 7); } ctx.fill();
  ctx.fillStyle = "#ffd400"; ctx.beginPath(); for (const p of s.pegs) if (p.gold){ ctx.moveTo(p.x + p.r + 1, p.y); ctx.arc(p.x, p.y, p.r + 1, 0, 7); } ctx.fill();
  for (const p of s.pegs) if (p.bump){ ctx.fillStyle = p.lit > 0 ? "#fff" : col; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.fillStyle = wd[3]; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.45, 0, 7); ctx.fill(); }
  for (const p of s.pegs) if (p.lit > 0){ p.lit -= 0.08; ctx.fillStyle = `rgba(255,255,255,${p.lit * 0.7})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + 2, 0, 7); ctx.fill(); }
  /* collector */
  ctx.fillStyle = "#00000066"; ctx.fillRect(0, STAGE_H - 22, W, 22); ctx.fillStyle = col + "55"; ctx.fillRect(0, STAGE_H - 22, W, 2);
  /* boss */
  if (s.boss && S.boss.L === s.L){ const bs = BOSSES[s.w], bx = W / 2 + Math.sin(t * 0.9) * 90, by = 470 + Math.sin(t * 1.7) * 12, p = S.boss.hp / S.boss.max;
    ctx.globalAlpha = 0.9; ctx.font = "84px system-ui"; ctx.textAlign = "center"; ctx.fillText(bs[0], bx, by + 30); ctx.globalAlpha = 1;
    ctx.fillStyle = "#000a"; ctx.fillRect(40, 30, W - 80, 30); ctx.fillStyle = "#3a1414"; ctx.fillRect(48, 46, W - 96, 8); ctx.fillStyle = "#ff4a3a"; ctx.fillRect(48, 46, (W - 96) * p, 8);
    ctx.fillStyle = "#fff"; ctx.font = "900 11px system-ui"; ctx.fillText(`${bs[1]} · ${Math.ceil(p * 100)}%`, W / 2, 42); ctx.textAlign = "left"; }
  ctx.restore();
}
function drawBalls(t){
  const byC = [[], [], [], [], [], [], [], []];
  for (const b of balls) byC[b.c].push(b);
  for (let c = 0; c < byC.length; c++){ const arr = byC[c]; if (!arr.length) continue;
    if (COLORS[c][1] === "rainbow"){ for (const b of arr){ ctx.fillStyle = PRISM[Math.floor(t * 6 + b.x / 30) % PRISM.length]; ctx.beginPath(); ctx.arc(b.x, b.y + (b.L - 1) * STAGE_H, BALL_R, 0, 7); ctx.fill(); } continue; }
    ctx.fillStyle = COLORS[c][1]; ctx.beginPath();
    for (const b of arr){ const y = b.y + (b.L - 1) * STAGE_H; ctx.moveTo(b.x + BALL_R, y); ctx.arc(b.x, y, BALL_R, 0, 7); }
    ctx.fill(); }
  /* banked balls (carrying the overflow bonus) get a ring */
  ctx.strokeStyle = "#ffe066"; ctx.lineWidth = 1.5; ctx.beginPath();
  for (const b of balls) if (b.m > 1.5){ const y = b.y + (b.L - 1) * STAGE_H; ctx.moveTo(b.x + BALL_R + 2, y); ctx.arc(b.x, y, BALL_R + 2, 0, 7); }
  ctx.stroke();
}
