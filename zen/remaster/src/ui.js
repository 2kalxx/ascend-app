/* ============ ui.js – HUD, sheets (Upgrades, Kingdom, Ascension, Worlds, Menu), one modal queue, onboarding ============ */
let sheet = null, buyMode = 1;
/* ---------- modal queue: exactly one modal at a time, the rest waits ---------- */
const mq = [];
function modal(html, btns, opts){ mq.push({ html, btns: btns || [["OK"]], opts: opts || {} }); if (mq.length === 1) showModal(); }
function showModal(){ const m = mq[0], el = $("modal"); if (!m){ el.className = ""; el.innerHTML = ""; return; }
  el.innerHTML = `<div class="mbox">${m.html}<div class="mbtns">${m.btns.map((b, i) => `<button class="btn ${i ? "g" : ""}" data-i="${i}">${b[0]}</button>`).join("")}</div></div>`; el.className = "on";
  el.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { const f = m.btns[+b.dataset.i][1]; mq.shift(); showModal(); if (f) f(); }); }
const modalOpen = () => mq.length > 0;
function toast(t){ const box = $("toasts"); while (box.children.length >= 3) box.firstChild.remove(); const d = document.createElement("div"); d.className = "toast"; d.innerHTML = t; $("toasts").appendChild(d); setTimeout(() => d.classList.add("out"), 2200); setTimeout(() => d.remove(), 2700); }
/* ---------- sheets with back-gesture support ---------- */
function openSheet(name){ if (sheet === name){ closeSheet(); return; } sheet = name; if (!histPushed) try { history.pushState({ zdr: 1 }, ""); histPushed = true; } catch (e) {} renderSheet(); navSync(); if (name === "up") S.seen.up = 1; if (name === "kd") S.seen.kd = 1; }
/* the phone's back gesture closes a sheet: one history entry is kept while sheets are in use (never history.back(), which could leave the page) */
let histPushed = false;
function closeSheet(){ if (!sheet) return; sheet = null; $("sheet").className = ""; navSync(); }
addEventListener("popstate", () => { histPushed = false; if (sheet) closeSheet(); });
function navSync(){ document.querySelectorAll("#nav [data-n]").forEach(b => b.classList.toggle("on", b.dataset.n === (sheet || "tower"))); }
function renderSheet(){ const el = $("sheet"); if (!sheet){ el.className = ""; return; } el.className = "on";
  const H = { up: upHTML, kd: kdHTML, asc: ascHTML, worlds: worldsHTML, menu: menuHTML, pets: petsHTML, rift: riftHTML, event: eventHTML, missions: missionsHTML, camp: campHTML, editor: editHTML }[sheet];
  el.innerHTML = `<div class="sh-head"><b>${{ up: "⬆️ Upgrades", kd: "🏰 Kingdom", asc: "🔭 Ascension", worlds: "🏟️ Journey", menu: "⚙️ Menu", pets: "🐾 Kennel", rift: "🌀 Rift Gate", event: evDef().ic + " " + evDef().name, missions: "📜 Guild Hall", camp: "📖 Library", editor: "📐 Architect" }[sheet]}</b><button class="x" id="shX">✕</button></div><div class="sh-body">${H()}</div>`;
  $("shX").onclick = () => closeSheet(); bindSheet(el); if (sheet === "pets" || sheet === "rift") featFill(); }
/* ---------- HUD ---------- */
function hudTick(){
  $("cash").textContent = money(S.cash);
  $("rate").textContent = money(Math.max(incomeNow, 0)) + "/s";
  $("gems").textContent = fmt(S.gems); $("ess").textContent = fmt(S.ess); $("essW").style.display = S.essTot > 0 ? "" : "none";
  $("stageN").textContent = `${WORLDS[worldOf(S.unlocked)][0]} Stage ${S.unlocked}`;
  const L = S.unlocked + 1, ub = $("unl");
  if (S.unlocked >= STAGES){ ub.innerHTML = "🏁 All 1000 stages!"; ub.className = "unl done"; }
  else if (bossBlocks()){ const bs = BOSSES[worldOf(S.unlocked)]; ub.innerHTML = `${bs[0]} Beat ${bs[1]} · ${Math.ceil(100 * S.boss.hp / (S.boss.max || 1))}% HP`; ub.className = "unl boss"; }
  else { const p = stagePrice(L), ok = S.cash >= p; ub.innerHTML = `🔓 Unlock stage ${L} · <b>${money(p)}</b>${ok ? "" : `<small>${incomeNow > 0 ? " · " + fmtTime((p - S.cash) / incomeNow) : ""}</small>`}`; ub.className = "unl" + (ok ? " ok" : ""); }
  $("goal").innerHTML = goalText();
  const fb = $("jFol"); fb.classList.toggle("on", S.opt.cam === "lead" || S.opt.cam === "rand"); fb.textContent = S.opt.cam === "rand" ? "🎲" : "👁"; $("jEnd").classList.toggle("on", S.opt.cam === "newest");
  const kdLock = S.best < 20; const kb = document.querySelector('#nav [data-n="kd"]'); kb.classList.toggle("lock", kdLock); kb.querySelector("small").textContent = kdLock ? "Stage 20" : "Kingdom"; kb.classList.toggle("dot", !kdLock && msReady());
  if (sheet === "missions"){ const sg = "ms" + S.ms.list.map(m => Math.floor(10 * Math.min(1, msProg(m) / m.n))).join(); if (sg !== hudTick.ms){ hudTick.ms = sg; const sc = $("sheet").querySelector(".sh-body").scrollTop; renderSheet(); $("sheet").querySelector(".sh-body").scrollTop = sc; } }
  const ub2 = document.querySelector('#nav [data-n="up"] i'); ub2.style.display = anyUpgradeCheap() && sheet !== "up" ? "" : "none";
  if (sheet === "up") upRefresh(); else if (sheet === "pets" || sheet === "rift" || sheet === "event") featRefresh(); else if (sheet === "kd" || sheet === "asc") { /* cheap enough to redraw only on change */ const sig = sheet + S.gems + S.ess + JSON.stringify(S.bld) + JSON.stringify(S.asc) + S.runBest; if (sig !== hudTick.sig){ hudTick.sig = sig; const sc = $("sheet").querySelector(".sh-body").scrollTop; renderSheet(); $("sheet").querySelector(".sh-body").scrollTop = sc; } }
}
function anyUpgradeCheap(){ for (let i = 0; i < COLORS.length; i++){ const c = S.colors[i]; if (c.on && (S.cash >= valPrice(i, c.val) || (c.rate < BAL.rateMax && S.cash >= ratePrice(i, c.rate)))) return true; if (colorCan(i)) return true; } return false; }
function goalText(){
  if (S.rift.run){ const r = S.rift.run; return `🌀 <b>Rift floor ${r.f}</b> on stage ${r.L} · ${Math.ceil(r.t)}s · guardian ${Math.ceil(100 * Math.max(0, r.hp) / r.max)}%`; }
  if (S.boss.L && S.boss.hp > 0){ const bs = BOSSES[worldOf(S.boss.L)]; return `⚔️ <b>${bs[1]}</b> blocks the tower: everything stage ${S.boss.L} earns hits it.`; }
  if (S.unlocked === 1 && S.ascN === 0) return S.cash >= stagePrice(2) ? "👇 Tap <b>Unlock stage 2</b> – more stages, more gates, more money." : "Balls earn money when they pass a gate – the brighter the lane, the bigger the multiplier.";
  if (!S.seen.up && S.unlocked >= 2 && S.ascN === 0) return "Open <b>⬆️ Upgrades</b> to make your balls worth more.";
  const nc = BAL.colorUnlock.findIndex((u, i) => !S.colors[i].on);
  if (nc > 0 && S.unlocked >= BAL.colorUnlock[nc]) return `🎨 A new colour is ready: <b>${COLORS[nc][0]}</b> balls (⬆️ Upgrades).`;
  if (S.best < 20) return `🏰 The Kingdom opens at stage 20 (${S.unlocked}/20).`;
  if (S.best >= 20 && !S.seen.kd) return "🏰 Your Kingdom is open – spend 💎 gems on buildings.";
  if (S.bossEver < 1) return `${BOSSES[0][0]} The first boss waits on stage 50 (${S.unlocked}/50).`;
  if (canAscend() && S.ascN === 0) return `✨ Ascend in the 🔭 Observatory for <b>${essGain()}</b> essence – start over much stronger.`;
  if (canAscend()) return `✨ Ascending now gives <b>${essGain()}</b> essence.`;
  return `Next world in ${WORLD_LEN - ((S.unlocked - 1) % WORLD_LEN) - 1} stages · best ${S.best}`;
}
/* ---------- Upgrades ---------- */
function upHTML(){
  return `<div class="seg">${[1, 10, "max"].map(m => `<button class="${buyMode === m ? "on" : ""}" data-bm="${m}">${m === "max" ? "MAX" : "×" + m}</button>`).join("")}</div>` +
    COLORS.map((c, i) => `<div class="crow" id="cr${i}"></div>`).join("");
}
function upRefresh(){ for (let i = 0; i < COLORS.length; i++){ const el = $("cr" + i); if (!el) return; const h = colorRow(i); if (el.dataset.h !== h){ el.innerHTML = h; el.dataset.h = h; } } }
function colorRow(i){ const c = S.colors[i], nm = COLORS[i][0], col = COLORS[i][1] === "rainbow" ? "conic-gradient(#ff5a5a,#ffe94a,#5aff7a,#4ad8ff,#8a6bff,#ff5a5a)" : COLORS[i][1];
  const dot = `<span class="dot" style="background:${col}"></span>`;
  if (!c.on){ const need = BAL.colorUnlock[i], ok = S.unlocked >= need;
    return `${dot}<div class="cinfo"><b>${nm}</b><small>${ok ? "worth " + fmt(BAL.colorVal[i]) + "× a White ball" : "🔒 from stage " + need}</small></div>${ok ? `<button class="bb ${S.cash >= BAL.colorPrice[i] ? "ok" : ""}" data-col="${i}">Unlock<br><b>${money(BAL.colorPrice[i])}</b></button>` : ""}`; }
  const [vn, vc] = bulk(lv => valPrice(i, lv), c.val, buyMode), [rn, rc] = bulk(lv => ratePrice(i, lv), c.rate, buyMode, BAL.rateMax);
  const vOk = vn > 0 && S.cash >= vc, rOk = rn > 0 && S.cash >= rc, nextMs = BAL.valMilestone - c.val % BAL.valMilestone;
  return `${dot}<div class="cinfo"><b>${nm}</b><small>${money(colorValue(i) * globalMult())} · ${colorRate(i).toFixed(2)}/s per stage</small><small class="ms">×2 in ${nextMs} value levels</small></div>
    <button class="bb ${vOk ? "ok" : ""}" data-val="${i}">💵 Lv ${c.val}${vn > 1 ? " +" + vn : ""}<br><b>${money(vn ? vc : valPrice(i, c.val))}</b></button>
    <button class="bb ${rOk ? "ok" : ""}" data-rate="${i}" ${c.rate >= BAL.rateMax ? "disabled" : ""}>⏩ ${c.rate >= BAL.rateMax ? "MAX" : "Lv " + c.rate + (rn > 1 ? " +" + rn : "")}<br><b>${c.rate >= BAL.rateMax ? "" : money(rn ? rc : ratePrice(i, c.rate))}</b></button>`; }
/* ---------- Kingdom (the hub) ---------- */
let kdSel = null;
function kdHTML(){
  if (S.best < 20) return `<p class="note">🔒 The Kingdom opens at stage 20.</p>`;
  let h = `<div class="kmap">${BUILDINGS.map(b => { const lv = bl(b.id), open = bldOpen(b);
    return `<button class="kb ${kdSel === b.id ? "sel" : ""} ${b.soon ? "soon" : !open ? "lock" : ""}" data-kb="${b.id}"><span class="ki">${b.ic}</span><span class="kn">${b.name}</span><span class="kl">${b.soon ? b.soon : !open ? "🔒" : b.max > 1 ? "Lv " + lv : lv ? "✓" : "build"}</span></button>`; }).join("")}</div>`;
  const b = BUILDINGS.find(x => x.id === kdSel);
  if (b){ const lv = bl(b.id), open = bldOpen(b);
    h += `<div class="kdet"><b>${b.ic} ${b.name}${b.max > 1 && !b.soon ? " · Lv " + lv + "/" + b.max : ""}</b><p>${b.d(lv)}</p>`;
    if (b.soon) h += `<p class="note">Not built yet – this part of the remaster arrives in ${b.soon}.</p>`;
    else if (!open) h += `<p class="note">🔒 ${b.needBoss ? "Beat the first boss (stage 50)" : "Reach stage " + b.need}.</p>`;
    else { if (b.max > 1 && lv < b.max){ const c = Math.ceil(b.cost(lv)); h += `<p>${lv ? "Next: " + b.d(lv + 1) : ""}</p><button class="btn ${S.gems >= c ? "" : "g"}" data-kup="${b.id}">${lv ? "⬆️ Upgrade" : "🔨 Build"}${c ? " · 💎 " + c : " (free)"}</button>`; }
      if (b.max === 1 && !lv) h += `<button class="btn" data-kup="${b.id}">🔨 Build (free)</button>`;
      if (b.open && lv) h += `<button class="btn" data-kopen="${b.open}">Open ${b.name}</button>`; }
    h += `</div>`; }
  else h += `<p class="note">Tap a building. 💎 Gems come from every 10th stage, bosses and the daily gift. You have <b>💎 ${fmt(S.gems)}</b>.</p>`;
  return h; }
/* ---------- Ascension tree ---------- */
function ascHTML(){
  const g = essGain();
  let h = `<div class="ascTop"><div><b>✨ ${fmt(S.ess)}</b> essence<small>each unspent one: +${Math.round(essPer() * 100)}% income</small></div>
    <button class="btn ${canAscend() ? "" : "g"}" id="ascGo">${S.runBest < BAL.essNeed ? "Ascend from stage " + BAL.essNeed : "Ascend · +" + g + " ✨"}</button></div>
    <p class="note">Ascending restarts the tower at stage ${[1, 5, 10, 20, 30, 40][al("head")]}. You keep essence, gems, the Kingdom, this tree and your best stage (${S.best}). Gain grows fast with depth: stage 75 → ${Math.floor(BAL.essFormula(75))}, 100 → ${Math.floor(BAL.essFormula(100))}, 150 → ${Math.floor(BAL.essFormula(150))}.</p><div class="tree">`;
  for (let br = 0; br < ASC_BR.length; br++){
    h += `<div class="br"><div class="brh">${ASC_BR[br]}</div>`;
    ASC.filter(a => a.br === br).forEach((a, k) => { const lv = al(a.id), open = ascOpen(a), mx = lv >= a.max, c = mx ? 0 : a.cost(lv), ok = open && !mx && S.ess >= c;
      h += `${k ? '<div class="link ' + (open ? "on" : "") + '"></div>' : ""}<button class="node ${mx ? "max" : ok ? "ok" : !open ? "lock" : ""}" data-asc="${a.id}"><span>${a.ic}</span><b>${a.name}</b><small>${mx ? a.d(lv) : (lv ? "Now: " + a.d(lv) + "<br>" : "") + "Next: " + a.d(lv + 1)}</small><em>${mx ? "MAX" : !open ? "🔒" : "✨ " + c}</em><i>${lv}/${a.max}</i></button>`; });
    h += `</div>`; }
  return h + `</div>`; }
/* ---------- Journey ---------- */
function worldsHTML(){
  return lgHTML() + `<p class="note">20 worlds of 50 stages. Every world changes the physics a little and ends with a boss. Best stage: <b>${S.best}</b> · ascensions: ${S.ascN}.</p>` + WORLDS.map((w, i) => { const a = i * WORLD_LEN + 1, b = a + WORLD_LEN - 1, reached = S.best >= a, done = S.bossEver > i, fx = w[4];
    const d = worldDesc(i);
    return `<div class="wrow ${reached ? "" : "dim"}"><span class="wi">${reached ? w[0] : "❔"}</span><div><b>${reached ? w[1] : "World " + (i + 1)}</b><small>Stages ${a}–${b}${reached ? " · " + d : ""}</small></div><span class="wb">${done ? "✅ " + BOSSES[i][0] : reached ? BOSSES[i][0] + " " + Math.min(100, Math.round(100 * (S.best - a + 1) / WORLD_LEN)) + "%" : "🔒"}</span></div>`; }).join(""); }
function worldDesc(i){ const fx = WORLDS[i][4]; return Object.keys(fx).length ? Object.entries(fx).map(([k, v]) => ({ drag: "thick air slows the balls", fric: "slippery ramps", bounce: v > 0.5 ? "bouncy" : "soft bounces", lava: "extra gold pegs", grav: v < 1 ? "low gravity" : "", wind: "wind", spin: "fast spinners", gold: "rich gates" }[k])).filter(Boolean).join(" · ") : "calm start"; }
/* ---------- Menu ---------- */
function menuHTML(){ const z = SEASONS[seasonNow()];
  return `<div class="mrow"><span>🔊 Sound</span><button class="tg ${S.opt.sound ? "on" : ""}" data-opt="sound"></button></div>
  <div class="mrow"><span>🎵 Music <small>${z.ic} ${seasonNow()} theme (changes with the season)</small></span><button class="tg ${S.opt.music ? "on" : ""}" data-opt="music"></button></div>
  ${S.pals.length ? `<div class="mrow"><span>🎨 Ball colours</span><span>${["", ...S.pals].map(p => `<button class="pal ${S.opt.pal === p ? "on" : ""}" data-pal="${p}">${p ? EVENTS[p].ic : "Classic"}</button>`).join("")}</span></div>` : ""}
  <div class="stats"><div><b>${money(S.total)}</b><small>earned ever</small></div><div><b>${S.best}</b><small>best stage</small></div><div><b>${S.ascN}</b><small>ascensions</small></div><div><b>${fmt(S.stats.drops)}</b><small>balls dropped</small></div><div><b>${S.bossEver}</b><small>worlds cleared</small></div><div><b>${fmtTime(S.stats.play)}</b><small>played</small></div></div>
  <button class="btn g" id="mExp">📤 Copy save code</button><button class="btn g" id="mImp">📥 Load save code</button>
  ${window.__zdrLauncher ? `<button class="btn" id="mClassic">↩️ Back to classic Zen Drop</button>` : ""}
  <button class="btn red" id="mReset">🗑️ Start over</button><p class="note">Zen Drop · v${ZEN_WEB_VERSION} (R${ZDR_VERSION})${window.AppNative && AppNative.apkVersion ? " · app " + AppNative.apkVersion() : ""}</p>
  ${window.AppNative && AppNative.checkUpdates ? `<button class="btn g" id="mUpd">🔄 Check for updates</button>` : ""}${window.AppNative && AppNative.installApk && apkNew ? `<button class="btn" id="mApk">📦 Install app update</button>` : ""}`; }
/* the phone app: is a newer app (APK) on GitHub? */
let apkNew = false;
function apkCheck(){ if (!(window.AppNative && AppNative.apkVersion)) return; fetch("https://raw.githubusercontent.com/2kalxx/ascend-app/main/zen/version.json?t=" + Date.now()).then(r => r.json()).then(v => { apkNew = +v.apk > +AppNative.apkVersion(); }).catch(() => {}); }
/* ---------- one place for every sheet's buttons ---------- */
function bindSheet(el){
  el.querySelectorAll("[data-bm]").forEach(b => b.onclick = () => { buyMode = b.dataset.bm === "max" ? "max" : +b.dataset.bm; renderSheet(); });
  el.querySelector(".sh-body").onclick = e => { const t = e.target.closest("button"); if (!t) return; const d = t.dataset; if (featClick(t, d) || modesClick(t, d)){ hudTick(); return; }
    if (d.col !== undefined){ if (buyColor(+d.col)){ sfx("unlock"); toast(`🎨 ${COLORS[+d.col][0]} balls are dropping!`); } }
    else if (d.val !== undefined){ if (buyVal(+d.val, buyMode)) sfx("buy"); }
    else if (d.rate !== undefined){ if (buyRate(+d.rate, buyMode)) sfx("buy"); }
    else if (d.kb){ kdSel = kdSel === d.kb ? null : d.kb; renderSheet(); return; }
    else if (d.kup){ if (buyBld(d.kup)){ sfx("unlock"); renderSheet(); } return; }
    else if (d.kopen){ sheet = null; openSheet(d.kopen); return; }
    else if (d.asc){ if (buyAsc(d.asc)){ sfx("buy"); renderSheet(); } return; }
    else if (d.opt){ S.opt[d.opt] = S.opt[d.opt] ? 0 : 1; if (d.opt === "music" && S.opt.music) audioInit(); renderSheet(); return; }
    else if (t.id === "ascGo"){ if (!canAscend()) return; modal(`<div class="big">✨</div><h2>Ascend?</h2><p>The tower restarts, you get <b>${essGain()} essence</b>. Everything in the Kingdom and the tree stays.</p>`, [["✨ Ascend", () => { const g = ascend(); balls.length = 0; cam = 0; incomeNow = 0; incAcc = 0; incT = 0; sfx("win"); modal(`<div class="big">✨</div><h2>+${g} essence</h2><p>Spend it in the tree – unspent essence also adds +${Math.round(essPer() * 100)}% income each.</p>`); renderSheet(); }], ["Not yet"]]); return; }
    else if (t.id === "mExp"){ const code = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); try { navigator.clipboard.writeText(code); toast("📋 Save code copied"); } catch (e) { modal(`<p>Copy this code:</p><textarea readonly style="width:100%;height:120px">${code}</textarea>`); } return; }
    else if (t.id === "mImp"){ const c = prompt("Paste a save code"); if (!c) return; try { const s = migrate(JSON.parse(decodeURIComponent(escape(atob(c.trim()))))); S = s; balls.length = 0; saveState(true); toast("✅ Save loaded"); closeSheet(); } catch (e) { toast("❌ That code doesn't work"); } return; }
    else if (t.id === "mUpd"){ try { AppNative.checkUpdates(); } catch (e) {} return; }
    else if (t.id === "mApk"){ try { AppNative.installApk(); } catch (e) {} return; }
    else if (t.id === "mClassic"){ saveState(true); try { localStorage.setItem("zd_mode", "classic"); } catch (e) {} location.reload(); return; }
    else if (t.id === "mReset"){ modal(`<h2>Start over?</h2><p>All your progress is deleted.</p>`, [["🗑️ Delete", () => { window.__zdrNoSave = 1; localStorage.removeItem(SAVE_KEY); location.reload(); }], ["Cancel"]]); return; }
    hudTick(); };
}
/* ---------- events from the economy ---------- */
EV.on = (n, d) => {
  if (n === "stage"){ sfx("unlock"); if (S.opt.cam === "newest") followTo(d.L); if (d.L === 3) modal(`<div class="big">🎨</div><h2>A new colour</h2><p>Cyan balls can now be bought in ⬆️ Upgrades. Every colour drops on every stage and is worth far more than the last.</p>`);
    if (d.L === 20 && !S.seen.kdIntro){ S.seen.kdIntro = 1; modal(`<div class="big">🏰</div><h2>Your Kingdom</h2><p>The Kingdom is your hub: every building is a feature. The <b>Forge</b> boosts all values, the <b>Mint</b> works while you're away, the <b>Workshop</b> automates, the <b>Arena</b> shows your journey. Build them with 💎 gems.</p>`, [["Open Kingdom", () => openSheet("kd")], ["Later"]]); } }
  else if (n === "gems"){ sfx("gem"); toast(`💎 +${d.g} gems · ${d.why}`); }
  else if (n === "bossStart"){ const bs = BOSSES[worldOf(d.L)]; shake = 1; sfx("boss"); modal(`<div class="big">${bs[0]}</div><h2>${bs[1]}</h2><p>The world boss blocks the tower. <b>Everything stage ${d.L} earns hits it</b> – make that stage strong.</p>`, [["⚔️ Fight", () => followTo(d.L)]]); }
  else if (n === "boss"){ const bs = BOSSES[d.w]; shake = 1.4; sfx("win");
    modal(`<div class="big">🏆</div><h2>${bs[1]} defeated!</h2><p>${d.first ? `World ${d.w + 1} cleared for the first time: <b>💎 ${d.gems}</b>.` : `💎 +${d.gems}`}</p>${d.w === 0 && S.ascN === 0 ? `<p>✨ <b>Ascension</b> is now open: build the 🔭 Observatory in your Kingdom.</p>` : ""}`); }
  else if (n === "world"){ const w = WORLDS[d.w]; shake = 0.6; modal(`<div class="big">${w[0]}</div><h2>World ${d.w + 1}: ${w[1]}</h2><p>Stages ${d.w * WORLD_LEN + 1}–${(d.w + 1) * WORLD_LEN}: <b>${worldDesc(d.w)}</b>. Its boss waits on stage ${(d.w + 1) * WORLD_LEN}.</p>`); }
};
function followTo(L){ followTarget = Math.max(0, (L - 1) * STAGE_H - 20); }
let followTarget = null;
