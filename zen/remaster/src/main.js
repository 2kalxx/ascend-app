/* ============ main.js – start-up, input, the frame loop, offline earnings, updates ============ */
S = loadState();
let acc = 0, lastF = 0, fpsN = 0, fpsT = 0, uiT = 0, drag = null, vcam = 0;
function start(){
  setupCanvas();
  document.querySelectorAll("#nav [data-n]").forEach(b => b.onclick = () => { audioInit(); const n = b.dataset.n; if (solo) soloClose(); if (n === "tower"){ closeSheet(); return; } if (n === "kd" && S.best < 20){ toast("🏰 The Kingdom opens at stage 20"); return; } openSheet(n); });
  $("autoB").onclick = () => autoToggle(); autoSync(); syStart();
  $("unl").onclick = () => { audioInit(); if (unlockNext()) hudTick(); else if (bossBlocks()) followTo(S.unlocked); };
  /* camera: 👁 follows the leading ball, tap again for a random ball (🎲), again to stop · ⤒ top · ⤓ newest stage */
  $("jFol").onclick = () => { S.opt.cam = S.opt.cam === "lead" ? "rand" : S.opt.cam === "rand" ? "free" : "lead"; folB = null; if (S.opt.cam === "free") followTarget = null; toast(S.opt.cam === "lead" ? "👁 Following the leading ball" : S.opt.cam === "rand" ? "🎲 Following a random ball" : "Camera free"); hudTick(); };
  $("jTop").onclick = () => { S.opt.cam = "free"; folB = null; followTarget = 0; hudTick(); };
  $("jEnd").onclick = () => { S.opt.cam = "newest"; folB = null; followTo(S.unlocked); hudTick(); };
  /* drag / wheel to scroll the tower; scrolling yourself turns "follow" off */
  cv.addEventListener("pointerdown", e => { audioInit(); if (solo){ soloTap(e); return; } drag = { y: e.clientY, c: cam, t: performance.now() }; vcam = 0; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => { if (!drag) return; const dy = (drag.y - e.clientY) / SC; if (Math.abs(dy) > 4 && S.opt.cam !== "free"){ S.opt.cam = "free"; folB = null; followTarget = null; hudTick(); } const n = performance.now(); vcam = (drag.c + dy - cam) / Math.max(1, n - drag.t) * 16; cam = drag.c + dy; drag.t = n; drag.c = cam; drag.y = e.clientY; clampCam(); });
  cv.addEventListener("pointerup", () => { drag = null; });
  cv.addEventListener("wheel", e => { e.preventDefault(); if (solo) return; if (S.opt.cam !== "free"){ S.opt.cam = "free"; folB = null; hudTick(); } followTarget = null; cam += e.deltaY / SC; clampCam(); }, { passive: false });
  addEventListener("keydown", e => { if (e.key === "Escape"){ if (sheet) closeSheet(); else if (solo) soloClose(); } });
  document.addEventListener("visibilitychange", () => { if (document.hidden){ saveState(true); hiddenAt = Date.now(); } else if (hiddenAt){ awayGain((Date.now() - hiddenAt) / 1000, false); hiddenAt = 0; lastF = 0; } });
  addEventListener("pagehide", () => saveState(true));
  /* first start / welcome back */
  const imp = classicImport(), wasNew = S.isNew;
  if (wasNew){ delete S.isNew; S.daily = dayKey(); S.seen.ovh = 1; }
  if (imp && !imp.kept){ S.seen.ovh = 1;
    modal(`<div class="big">🗼</div><h2>Zen Drop 6.0 – the overhaul</h2><p>Zen Drop got rebuilt from the ground up: 1000 stages in 20 worlds, 49 machines, 17 stage mechanics, the Kingdom, pets, rifts, events, missions, a league, a story campaign and a stage editor – with smoother physics and balls that fall through the whole tower.</p><p class="gift">✅ Your progress came with you:<br>🗼 Stage <b>${imp.best}</b> · ⚔️ ${imp.w} world${imp.w === 1 ? "" : "s"} cleared · 🎨 ${imp.cols} colours upgraded · ✨ ${fmt(imp.ess)} essence · 💎 +${imp.gift} thank-you gems<br>Your sound, music, AUTO and display settings too.</p>`, [["Let's go", null]]); }
  else if (wasNew)
    modal(`<div class="big">🗼</div><h2>Zen Drop</h2><p>One tower, 1000 stages, 20 worlds, 49 machines and 17 stage mechanics. Every stage you own drops balls that pay at its gates – the brighter the lane, the bigger the multiplier. Balls fall through every stage on screen down to the newest one. Unlock stages, upgrade your colours, beat the world bosses. 👁 follows the leading ball, 🎲 rides one ball all the way down, ⤒ ⤓ jump to the top and the newest stage.</p>`, [["Start", null]]);
  else if (!S.seen.ovh){ S.seen.ovh = 1; modal(`<div class="big">🗼</div><h2>Zen Drop 6.0</h2><p>This is now the one and only Zen Drop – your progress here stays exactly as it is. All the classic settings and the AUTO button are in ⚙️ Menu.</p>`, [["OK", null]]); }
  if (!wasNew) { awayGain((Date.now() - (S.last || Date.now())) / 1000, true); const g = dailyCheck(); if (g) toast(`💎 Daily gift: +${g} gems`); }
  if (S.opt.cam === "newest" || S.opt.cam === "lead" || S.opt.cam === "rand"){ followTo(S.unlocked); cam = followTarget; }
  introCheck(); hudTick(); navSync(); saveState(true);
  requestAnimationFrame(frame);
  if (window.__zdrLauncher) setTimeout(checkUpdate, 4000); setTimeout(apkCheck, 5000);
}
let hiddenAt = 0;
/* away from the game: up to 10 minutes count fully, longer is offline income (Mint) */
function awayGain(sec, cold){ if (!(sec > 2)) return; const full = !cold && sec <= 600; const cap = offlineH() * 3600, t = full ? sec : Math.min(sec, cap), share = full ? 1 : offlineShare();
  let v = 0; for (let L = Math.max(1, S.unlocked - 60); L <= S.unlocked; L++){ const x = stageIncome(L) * t * share; v += x; earn(x, L); }
  if (!full && sec > 60 && v > 0) modal(`<div class="big">🌙</div><h2>Welcome back</h2><p>You were away ${fmtTime(sec)}. Your tower earned <b>${money(v)}</b>${sec > cap ? ` (the 🏦 Mint stores up to ${offlineH()} h)` : ""} at ${Math.round(share * 100)}% speed.</p>`);
  else if (v > 0 && sec > 20) toast(`⏱️ +${money(v)} while you were gone`); }
function frame(now){
  requestAnimationFrame(frame);
  if (!lastF){ lastF = now; return; }
  if (frameSkip(now)) return;
  let dt = Math.min(0.25, (now - lastF) / 1000); lastF = now;
  /* frame-rate watch: if the phone struggles, fewer real balls (income stays the same) */
  fpsN++; fpsT += dt; if (fpsT >= 2){ const fps = fpsN / fpsT; fpsA = fps; fpsLow = fps < Math.min(40, (fpsCap() || 60) * 0.75) ? fpsLow + 1 : Math.max(0, fpsLow - 1); fpsN = 0; fpsT = 0; }
  S.stats.play += dt;
  acc += dt; let n = 0; while (acc >= SIM_DT && n < 6){ simStep(SIM_DT); acc -= SIM_DT; n++; } if (acc > SIM_DT * 6) { const lost = acc; acc = 0; earnAll(lost); }
  incomeTick(dt);
  if (!drag && Math.abs(vcam) > 0.1){ cam += vcam; vcam *= 0.92; clampCam(); }
  camTick();
  if (followTarget !== null && !drag){ const fol = (S.opt.cam === "lead" || S.opt.cam === "rand") && folB; cam += (followTarget - cam) * Math.min(1, dt * (fol ? 7 : 4)); if (Math.abs(followTarget - cam) < 1){ cam = followTarget; if (S.opt.cam === "free") followTarget = null; } clampCam(); }
  draw(now);
  uiT += dt; if (uiT > 0.25){ uiT = 0; riftKeys(); leagueTick(); fpsShow(); evOn = bl("plaza") > 0; if (evOn) evCheck(); hudTick(); saveState(); }
}
/* follow camera: 👁 rides the leading ball on screen, 🎲 a random one – through the stages until it is collected,
   then the next ball on screen */
function camTick(){ if (drag) return; const m = S.opt.cam;
  if (m === "newest"){ followTo(S.unlocked); return; }
  if (m !== "lead" && m !== "rand") return;
  const wy = b => b.y + (b.L - 1) * STAGE_H, top = cam - 40, bot = cam + viewH() + 40;
  const alive = folB && !folB.done && balls.includes(folB);
  if (m === "lead"){ if (!alive){ let best = -1e9; folB = null;   /* the lowest ball on screen; the camera then stays with it until it is collected */
      for (const b of balls){ const y = wy(b); if (y < top || y > bot - 120 || (b.L === S.unlocked && b.y > STAGE_H - 200)) continue; if (y > best){ best = y; folB = b; } }
      if (!folB) for (const b of balls){ const y = wy(b); if (y > best){ best = y; folB = b; } } } }
  else if (!alive){ const near = balls.filter(b => { const y = wy(b); return y > top && y < bot && !(b.L === S.unlocked && b.y > STAGE_H - 200); });
    const pool = near.length ? near : balls; folB = pool.length ? pool[(Math.random() * pool.length) | 0] : null; }
  if (folB) followTarget = clamp(wy(folB) - viewH() * 0.42, 0, maxCam()); }
function earnAll(sec){ for (let L = Math.max(1, S.unlocked - 60); L <= S.unlocked; L++) earn(stageIncome(L) * sec, L); }
/* the classic game's launcher keeps a copy of this page; fetch a newer one in the background */
function checkUpdate(){ const base = "https://raw.githubusercontent.com/2kalxx/ascend-app/main/zen/remaster/";
  fetch(base + "version.json?t=" + Date.now()).then(r => r.json()).then(v => { if (!(v.r > ZDR_VERSION)) return; return fetch(base + "index.html?t=" + Date.now()).then(r => r.text()).then(t => { if (t.indexOf("ZDR_VERSION") < 0) return; localStorage.setItem("zdr_code", t); toast(`⬇️ Zen Drop update downloaded – it starts next time`); }); }).catch(() => {}); }
window.__zdr = { get S(){ return S; }, get folB(){ return folB; }, get fpsA(){ return fpsA; }, get MUSIC(){ return MUSIC; }, loadCode, saveCode, get play(){ return play; }, get solo(){ return solo; }, campEnter, editEnter, editAdd, msCheck, lgTable, lgCheck, set S(v){ S = v; }, simStep, balls, getStage, stageIncome, totalIncome, unlockNext, buyVal, buyRate, buyColor, buyBld, buyAsc, ascend, canAscend, essGain, openSheet, closeSheet, hudTick, awayGain, get cam(){ return cam; }, set cam(v){ cam = v; }, get mq(){ return mq; }, stagePrice, followTo, earn };
start();
