/* ============ ui3.js – Guild Hall, League, Library (campaign) and Architect (editor) screens + the solo board view ============ */
/* ---------- 📜 Guild Hall ---------- */
function missionsHTML(){ const M = msCheck(), all = M.list.length && M.list.every(m => m.done);
  return `<p class="note">Three new missions every day. Each pays 💎 ${MS_GEM}; finish all three for a chest. ${MS_WEEK} missions in a week pay 💎 ${MS_WEEK_GEM} more.</p>` +
    M.list.map((m, i) => { const d = MISSIONS[m.k], p = Math.min(m.n, msProg(m)), ok = !m.done && p >= m.n;
      return `<div class="prow"><span class="pi">${d.ic}</span><div class="cinfo"><b>${d.t(m.k === "earn" ? m.n : Math.round(m.n))}</b><div class="bar"><i style="width:${100 * p / m.n}%"></i></div><small>${m.done ? "✅ done" : (m.k === "earn" ? money(p) : fmt(Math.floor(p))) + " / " + (m.k === "earn" ? money(m.n) : fmt(m.n))}</small></div>
        <button class="bb ${ok ? "ok" : ""}" data-msc="${i}" ${m.done ? "disabled" : ""}>${m.done ? "✓" : "Claim<br><b>💎 " + MS_GEM + "</b>"}</button></div>`; }).join("") +
    `<div class="rtop"><div><b>🎁 ${M.chest ? "opened" : all ? "ready!" : M.list.filter(m => m.done).length + " / 3"}</b><small>daily chest: 🗝️ rift key + ${S.essTot > 0 ? "✨ essence" : "💎 gems"}</small></div><div><b>📅 ${Math.min(M.wkN, MS_WEEK)} / ${MS_WEEK}</b><small>this week${M.wkDone ? " · claimed" : ""}</small></div></div>
    <button class="btn ${!M.chest && all ? "" : "g"}" data-mchest="1">${M.chest ? "Chest opened – new missions tomorrow" : "🎁 Open the daily chest"}</button>
    <button class="btn ${!M.wkDone && M.wkN >= MS_WEEK ? "" : "g"}" data-mweek="1">${M.wkDone ? "Weekly reward claimed" : `📅 Weekly reward · 💎 ${MS_WEEK_GEM}`}</button>`; }
/* ---------- 🏆 League (top of the Arena) ---------- */
function lgHTML(){ lgCheck(); const G = S.lg, t = lgTable(), tr = TIERS[G.tier], left = weekStart() + WEEK_MS - Date.now();
  return `<div class="kdet lg"><b>${tr[0]} ${tr[1]} League</b><small class="note"> · ends in ${fmtTime(left / 1000)}</small>
    <p class="note">Score: stages unlocked this week (they count again after ascending) + 10 per boss. Top 2 move up a league, the last 2 move down. Rewards: 💎 ${LG_REWARD.map(g => Math.round(g * (1 + 0.5 * G.tier))).join(" / ")}.</p>
    ${t.map((r, i) => `<div class="lrow ${r.me ? "me" : ""} ${i < 2 ? "up" : i >= 4 ? "dn" : ""}"><span>${i + 1}</span><span>${r.ic}</span><b>${esc(r.n)}</b><em>${fmt(r.s)}</em></div>`).join("")}</div>`; }
/* ---------- 📖 Library ---------- */
function campHTML(){ let h = `<p class="note">Story boards: a few balls, tap where each one drops. Machines keep moving, so timing matters. Every ⭐ adds <b>+1% to all income</b> forever and pays 💎 2 the first time. Stars: <b>${campStars()} / ${CHAPTERS.length * CAMP_PER * 3}</b> (+${campStars()}%).</p>`;
  CHAPTERS.forEach((ch, c) => { const first = c * CAMP_PER, open = campOpen(first);
    h += `<div class="kdet"><b>${ch.ic} Chapter ${c + 1}: ${ch.name}</b>${open ? `<p class="note">${ch.txt}</p>` : `<p class="note">🔒 Finish the chapter before.</p>`}<div class="cgrid">`;
    for (let k = 0; k < CAMP_PER; k++){ const i = first + k, st = S.camp[i] | 0, op = campOpen(i);
      h += `<button class="cb ${st ? "got" : ""} ${op ? "" : "lock"}" data-camp="${i}"><b>${c + 1}-${k + 1}</b><span>${op ? "⭐".repeat(st) + "☆".repeat(3 - st) : "🔒"}</span></button>`; }
    h += `</div></div>`; });
  return h; }
/* ---------- 📐 Architect ---------- */
function editHTML(){ const L = editOpen(shownStage()) ? shownStage() : S.unlocked;
  return `<p class="note">Add your own pegs, gold pegs, bumpers and spinners to any stage you own from stage 6 (up to ${EDIT_MAX} per stage). Every change is tested with 48 balls first – a spot where balls could get stuck is refused. The stage's $/s updates live, and layouts can be shared as codes.</p>
    <p class="note">Edited stages: ${Object.keys(S.edits).length ? Object.keys(S.edits).map(k => `<b>${k}</b>`).join(", ") : "none yet"}.</p>
    <button class="btn" data-edit="${L}" ${editOpen(L) ? "" : "disabled"}>📐 Edit stage ${L}</button>`; }

/* ---------- the solo view: one board filling the screen (campaign or editor) ---------- */
let solo = null;     /* { kind: "camp" } or { kind: "edit", L, tool, F0, balls, t } */
const soloPops = [];
function soloOpen(o){ closeSheet(); solo = o; $("app").classList.add("solo"); soloBar(); }
function soloClose(){ solo = null; play = null; $("app").classList.remove("solo"); const b = $("soloBar"); if (b) b.remove(); hudTick(); }
function soloGeo(){ const k = Math.min(VW / W, (VH - 64) / STAGE_H), ox = (VW - W * k) / 2, oy = 60; return { k, ox, oy }; }
function soloStage(){ return solo.kind === "camp" ? play.s : getStage(solo.L); }
function drawSolo(t){ const s = soloStage(), g = soloGeo();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = "#0b0c0f"; ctx.fillRect(0, 0, VW, VH);
  ctx.setTransform(DPR * g.k, 0, 0, DPR * g.k, DPR * g.ox, DPR * g.oy); ctx.translate(0, -s.y0);
  drawStage(s, t);
  const bl = solo.kind === "camp" ? play.balls : solo.balls;
  ctx.fillStyle = solo.kind === "camp" ? "#fff" : "#ffffffaa"; ctx.beginPath(); for (const b of bl){ ctx.moveTo(b.x + BALL_R, b.y + s.y0); ctx.arc(b.x, b.y + s.y0, BALL_R, 0, 7); } ctx.fill();
  if (solo.kind === "camp" && play.left > 0 && !play.end){ ctx.strokeStyle = "#ffe06688"; ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(solo.aim, s.y0 + 20); ctx.lineTo(solo.aim, s.y0 + 70); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#ffe066"; ctx.beginPath(); ctx.arc(solo.aim, s.y0 + 24, BALL_R, 0, 7); ctx.fill(); }
  if (solo.kind === "edit"){ ctx.strokeStyle = "#ffe066"; ctx.lineWidth = 2; for (const it of S.edits[solo.L] || []){ ctx.beginPath(); ctx.arc(it[1], it[2] + s.y0, (it[0] === "s" ? 38 : EDIT_KINDS[it[0]].r + 5), 0, 7); ctx.stroke(); }
    ctx.fillStyle = "#ffffff10"; for (const [a, b] of BANDS) ctx.fillRect(0, a + s.y0, W, b - a); }
  ctx.font = "900 14px system-ui"; ctx.textAlign = "center";
  for (let i = soloPops.length - 1; i >= 0; i--){ const p = soloPops[i]; p.t -= 0.016; p.y -= 0.6; if (p.t <= 0){ soloPops.splice(i, 1); continue; } ctx.globalAlpha = Math.min(1, p.t * 2); ctx.fillStyle = p.col; ctx.fillText(p.txt, p.x, p.y + s.y0); }
  ctx.globalAlpha = 1; ctx.textAlign = "left"; }
function soloStep(dt){ if (!solo) return; if (solo.kind === "camp"){ campStep(dt); return; }
  /* the editor drops test balls so you can watch your layout work */
  const s = getStage(solo.L); solo.t += dt; if (solo.t > 0.3 && solo.balls.length < 40){ solo.t = 0; solo.balls.push({ L: s.L, x: 24 + Math.random() * (W - 48), y: 24, vx: (Math.random() - 0.5) * 40, vy: 0, c: 0, m: 1, gh: 0, slow: 0, sy: 24, py: 24, done: 0, pc: 0, sim: 1 }); }
  for (let i = solo.balls.length - 1; i >= 0; i--){ const b = solo.balls[i], v = moveBall(b, s, dt, simT); if (v >= 5) soloPops.push({ x: b.x, y: b.y - 6, txt: "×" + v, col: "#ffe066", t: 0.7 }); if (b.done) solo.balls.splice(i, 1); } }
function soloTap(e){ const r = cv.getBoundingClientRect(), g = soloGeo(), x = (e.clientX - r.left - g.ox) / g.k, y = (e.clientY - r.top - g.oy) / g.k; if (x < 0 || x > W) return;
  if (solo.kind === "camp"){ solo.aim = clamp(x, 10, W - 10); if (campDrop(solo.aim)){ sfx("buy"); soloBar(); } return; }
  const L = solo.L; if (solo.tool === "x"){ if (editRemoveAt(L, x, y)){ sfx("buy"); solo.balls.length = 0; } soloBar(); return; }
  const res = editAdd(L, solo.tool, x, y);
  if (res === "ok"){ sfx("unlock"); solo.balls.length = 0; } else toast({ lock: "🔒 Not your stage yet", full: `Up to ${EDIT_MAX} items per stage`, max: `Up to ${EDIT_KINDS[solo.tool].max} of these per stage`, bad: "🚫 Not there – too close to something, outside a machine area, or balls could get stuck" }[res]);
  soloBar(); }
function soloBar(){ let b = $("soloBar"); if (!b){ b = document.createElement("div"); b.id = "soloBar"; $("stage").appendChild(b); b.onclick = soloClick; }
  if (solo.kind === "camp"){ const p = play, g = p.s.goal, st = p.score >= g[2] ? 3 : p.score >= g[1] ? 2 : p.score >= g[0] ? 1 : 0;
    b.innerHTML = `<div class="sb1"><b>${p.s.camp.name}</b><span>⚪ ${p.left} left</span><span>🎯 <b>${fmt(p.score)}</b></span><span class="stars">${"⭐".repeat(st)}${"☆".repeat(3 - st)}</span><button data-so="x">✕</button></div><div class="sb2">⭐ ${g[0]} · ⭐⭐ ${g[1]} · ⭐⭐⭐ ${g[2]} — tap the board to drop</div>`; }
  else { const L = solo.L, s = getStage(L), d = solo.F0 ? Math.round(100 * (s.F + 0.25 * s.Fh * goldMult()) / solo.F0 - 100) : 0;
    b.innerHTML = `<div class="sb1"><button data-so="prev">◀</button><b>📐 Stage ${L}</b><button data-so="next">▶</button><span>≈${money(stageIncome(L))}/s <em class="${d >= 0 ? "pos" : "neg"}">${d >= 0 ? "+" : ""}${d}%</em></span><span>${editCount(L)}/${EDIT_MAX}</span><button data-so="x">✓</button></div>
      <div class="sb2">${Object.entries(EDIT_KINDS).map(([k, v]) => `<button class="${solo.tool === k ? "on" : ""}" data-tool="${k}">${v.ic} ${v.name}${v.max ? " " + editCount(L, k) + "/" + v.max : ""}</button>`).join("")}<button class="${solo.tool === "x" ? "on" : ""}" data-tool="x">🧽 Remove</button><button data-so="share">📤</button><button data-so="load">📥</button><button data-so="clear">🗑️</button></div>`; } }
function soloClick(e){ const t = e.target.closest("button"); if (!t) return; const d = t.dataset;
  if (d.tool){ solo.tool = d.tool; soloBar(); return; }
  if (d.so === "x"){ if (solo.kind === "camp" && play && !play.end && play.left < play.s.camp.balls){ modal(`<h2>Leave the board?</h2><p>This try is lost.</p>`, [["Leave", () => { soloClose(); openSheet("camp"); }], ["Stay"]]); return; } const k = solo.kind; soloClose(); openSheet(k === "camp" ? "camp" : "editor"); return; }
  if (d.so === "prev" || d.so === "next"){ let L = solo.L + (d.so === "next" ? 1 : -1); if (!editOpen(L)) return; editEnter(L); return; }
  if (d.so === "share"){ const c = editCode(solo.L); try { navigator.clipboard.writeText(c); toast("📋 Layout code copied"); } catch (er) { modal(`<p>Layout code:</p><textarea readonly style="width:100%;height:80px">${c}</textarea>`); } return; }
  if (d.so === "load"){ const c = prompt("Paste a layout code"); if (!c) return; toast(editImport(solo.L, c) ? "✅ Layout loaded" : "❌ That layout doesn't fit this stage"); solo.balls.length = 0; soloBar(); return; }
  if (d.so === "clear"){ editClear(solo.L); solo.balls.length = 0; soloBar(); return; } }
function editEnter(L){ const old = S.edits[L]; delete S.edits[L]; STG[L] = undefined; const s0 = getStage(L), F0 = s0.F + 0.25 * s0.Fh * goldMult();
  if (old) S.edits[L] = old; STG[L] = undefined; getStage(L);
  soloOpen({ kind: "edit", L, tool: solo && solo.tool || "p", F0, balls: [], t: 0 }); }
function campEnter(i){ if (!campStart(i)) return; soloPops.length = 0; soloOpen({ kind: "camp", aim: W / 2 }); }
/* ---------- sheet glue ---------- */
function modesClick(t, d){
  if (d.msc !== undefined){ if (msClaim(+d.msc)) sfx("gem"); renderSheet(); return true; }
  if (d.mchest){ const r = msChest(); if (r){ sfx("win"); toast(`🎁 🗝️ +1${r.ess ? " · ✨ +" + r.ess : ""}${r.gems ? " · 💎 +" + r.gems : ""}`); } renderSheet(); return true; }
  if (d.mweek){ const g = msWeek(); if (g){ sfx("win"); toast(`📅 Weekly reward: 💎 +${g}`); } renderSheet(); return true; }
  if (d.camp !== undefined){ const i = +d.camp; if (!campOpen(i)){ toast("🔒 Get at least ⭐ on the board before"); return true; } campEnter(i); return true; }
  if (d.edit){ editEnter(+d.edit); return true; }
  return false; }
const EV_UI3_BASE = EV.on;
EV.on = (n, d) => {
  if (n === "campPts"){ soloPops.push({ x: d.b.x, y: d.b.y - 8, txt: d.gold ? "🟡+1" : "+" + fmt(d.v), col: d.gold ? "#ffd400" : d.v >= 5 ? "#ff6bd8" : "#ffe066", t: 0.9 }); if (d.v >= 5) sfx("gate", d.v); if (solo) soloBar(); }
  else if (n === "campEnd"){ if (solo) soloBar(); const i = d.i, nx = i + 1 < CHAPTERS.length * CAMP_PER && campOpen(i + 1);
    const chEnd = d.st && !d.old && (i + 1) % CAMP_PER === 0 && i + 1 < CHAPTERS.length * CAMP_PER, ch2 = chEnd ? CHAPTERS[(i + 1) / CAMP_PER] : null;
    setTimeout(() => modal(`<div class="big">${d.st ? "⭐".repeat(d.st) : "💨"}</div><h2>${d.st ? (d.st === 3 ? "Perfect!" : "Board cleared") : "Not quite"}</h2><p>Score <b>${fmt(d.score)}</b>${d.gems ? ` · 💎 +${d.gems} · income +${campStars()}% now` : ""}.</p>${ch2 ? `<p><b>${ch2.ic} Chapter ${(i + 1) / CAMP_PER + 1}: ${ch2.name}</b><br>${ch2.txt}</p>` : ""}`,
      [["🔁 Retry", () => campEnter(i)], ...(nx ? [["▶ Next", () => campEnter(i + 1)]] : []), ["Library", () => { soloClose(); openSheet("camp"); }]]), 500); }
  else if (n === "ms") toast(`📜 Mission done · 💎 +${d.g}`);
  else EV_UI3_BASE(n, d);
};
function leagueTick(){ const r = lgCheck(); if (r){ const tr = TIERS[S.lg.tier]; modal(`<div class="big">${r.rank <= 3 ? ["🥇", "🥈", "🥉"][r.rank - 1] : "🏁"}</div><h2>League week over: #${r.rank}</h2><p>You scored <b>${r.score}</b>. Reward: <b>💎 ${r.g}</b>.${r.up ? `<br>⬆️ Promoted to <b>${tr[0]} ${tr[1]}</b>!` : r.down ? `<br>⬇️ Down to ${tr[0]} ${tr[1]}.` : ""}</p>`); } }
