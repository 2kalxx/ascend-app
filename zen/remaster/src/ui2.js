/* ============ ui2.js – the Kennel, Rift Gate and Event Plaza screens ============ */
const shownStage = () => stagesOnScreen()[0];
function petsHTML(){
  const sn = seasonNow();
  return `<p class="note">Pets work the stage you put them on – or always your newest stage. 🦉 Owl and 🐉 Drake help everywhere. Hatch and train them with 💎 gems (you have <b>${fmt(S.gems)}</b>).</p>` +
    PETS.filter(p => !p.ev || petOwned(p.id) || p.ev === sn).map(p => `<div class="prow" id="pr_${p.id}"></div>`).join(""); }
function petRow(p){ const q = S.pets[p.id], own = petOwned(p.id), lv = own ? q.lv : 0;
  let h = `<span class="pi">${p.ic}</span><div class="cinfo"><b>${p.name}${own ? " · Lv " + lv : ""}</b><small>${p.d(own ? petVal(p.id) : p.b)}</small>`;
  if (own && !p.global) h += `<small class="ms">📍 ${q.L > 0 ? "Stage " + Math.min(q.L, S.unlocked) : "Always the newest stage (" + S.unlocked + ")"}</small>`;
  h += `</div><div class="pbtn">`;
  if (!own){ if (p.ev) h += `<small class="evl">${EVENTS[p.ev].ic} Event Plaza shop</small>`; else h += `<button class="bb ${S.gems >= p.hatch ? "ok" : ""}" data-hatch="${p.id}">🥚 Hatch<br><b>💎 ${p.hatch}</b></button>`; }
  else { if (lv < PET_MAX){ const c = petCost(lv); h += `<button class="bb ${S.gems >= c ? "ok" : ""}" data-train="${p.id}">🍖 Train<br><b>💎 ${c}</b></button>`; } else h += `<button class="bb" disabled>MAX</button>`;
    if (!p.global) h += `<button class="bb sm" data-place="${p.id}">${q.L > 0 ? "📍 Follow newest" : "📍 Put on stage " + shownStage()}</button>`; }
  return h + `</div>`; }
function riftHTML(){ const R = S.rift; riftKeys(); const next = R.k >= riftCap() ? "full" : fmtTime((riftRegen() - (Date.now() - R.kt)) / 1000);
  return `<div class="rtop"><div><b>🗝️ ${R.k} / ${riftCap()}</b><small>next key ${next === "full" ? "– full" : "in " + next}</small></div><div><b>🏆 ${R.best}</b><small>best floor · all stages +${Math.min(100, R.best)}%</small></div></div>
  <div id="riftNow"></div>
  <p class="note">A key opens the rift on your <b>newest stage</b> for ${RIFT.time} s: its gates pay <b>×2</b> and everything it earns hits the floor guardian. Every floor cleared adds +${RIFT.add} s and pays 20 s of that stage's income. Every 3rd floor: 💎 · every 5th: ✨ essence · each floor: event tokens. Your best run raises <b>every stage by +1% per floor</b> (up to +100%). 🐉 Drake hits guardians harder; the 🌀 Rift Gate building holds more keys and refills faster.</p>`; }
function riftNowHTML(){ const R = S.rift, r = R.run;
  if (r) return `<div class="kdet"><b>🌀 Floor ${r.f} · ${riftGuard(r.f)[0]} ${riftGuard(r.f)[1]}</b><div class="bar"><i style="width:${Math.max(0, 100 * r.hp / r.max)}%"></i></div><p>${Math.ceil(r.t)} s left on stage ${r.L} · so far ${money(r.got.cash)}${r.got.gems ? " · 💎 " + r.got.gems : ""}${r.got.ess ? " · ✨ " + r.got.ess : ""}</p><button class="btn g" data-rgo="1">👁 Watch the run</button></div>`;
  const why = S.boss.L && S.boss.hp > 0 ? "Beat the world boss first" : R.k < 1 ? "No key – wait for the next one" : "";
  return `<button class="btn ${why ? "g" : ""}" data-rstart="1">${why || "🌀 Enter the rift · 1 🗝️"}</button>`; }
function eventHTML(){ const E = evCheck(), z = evDef(), sn = seasonNow();
  const nx = EV_TRACK.find(x => x[0] > E.earned), prev = [...EV_TRACK].reverse().find(x => x[0] <= E.earned);
  return `<div class="rtop"><div><b>${z.tok} ${fmt(E.tok)}</b><small>tokens · ends in ${fmtTime((seasonEnd() - Date.now()) / 1000)}</small></div><div><b>${E.earned}</b><small>earned this event</small></div></div>
  <p class="note">Tokens come from ${z.tok} event balls (they pass a gate), rift floors and 1 every 30 s of play. When the event ends, leftover tokens turn into 💎 (10 : 1) and the next season's event starts.</p>
  <div class="track">${EV_TRACK.map(x => `<div class="${E.earned >= x[0] ? "got" : ""}"><b>${x[0]}</b><span>${x[1] === "gem" ? "💎" : x[1] === "key" ? "🗝️" : "✨"} ${x[2]}</span></div>`).join("")}</div>
  ${nx ? `<div class="bar"><i style="width:${100 * (E.earned - (prev ? prev[0] : 0)) / (nx[0] - (prev ? prev[0] : 0))}%"></i></div>` : ""}
  <div class="shop">${EV_SHOP.map(it => { const n = E.buy[it.id] | 0, soldOut = n >= it.max || (it.id === "pal" && S.pals.includes(sn)) || (it.id === "pet" && petOwned(z.pet)); const ok = !soldOut && E.tok >= it.cost; const nm = it.id === "pet" ? petDef(z.pet).ic + " " + petDef(z.pet).name : it.id === "pal" ? z.ic + " " + it.name : it.ic + " " + it.name;
    return `<button class="si ${ok ? "ok" : ""} ${soldOut ? "out" : ""}" data-evb="${it.id}"><b>${nm}</b><small>${it.id === "pet" ? petDef(z.pet).d(petDef(z.pet).b) : it.d}</small><em>${soldOut ? "✓ owned" : z.tok + " " + it.cost}${it.max > 1 ? ` · ${n}/${it.max}` : ""}</em></button>`; }).join("")}</div>
  ${S.evTro ? `<p class="note">🏅 Season trophies: ${S.evTro} → income +${10 * S.evTro}% forever.</p>` : ""}`; }
let featSig = "";
function featFill(){ if (sheet === "pets") PETS.forEach(p => { const el = $("pr_" + p.id); if (el){ const h = petRow(p); if (el.dataset.h !== h){ el.innerHTML = h; el.dataset.h = h; } } });
  else if (sheet === "rift"){ const el = $("riftNow"); if (el){ const h = riftNowHTML(); if (el.dataset.h !== h){ el.innerHTML = h; el.dataset.h = h; } } } }
function featRefresh(){ if (sheet === "pets") featFill();
  else if (sheet === "rift"){ const sig = S.rift.k + "|" + S.rift.best; if (sig !== featSig){ featSig = sig; const sc = $("sheet").querySelector(".sh-body").scrollTop; renderSheet(); $("sheet").querySelector(".sh-body").scrollTop = sc; } else featFill(); }
  else if (sheet === "event"){ const sig = S.ev.tok + "|" + S.ev.earned + JSON.stringify(S.ev.buy); if (sig !== featSig){ featSig = sig; const sc = $("sheet").querySelector(".sh-body").scrollTop; renderSheet(); $("sheet").querySelector(".sh-body").scrollTop = sc; } } }
function featClick(t, d){
  if (d.hatch){ if (hatchPet(d.hatch)) sfx("unlock"); featRefresh(); return true; }
  if (d.train){ if (trainPet(d.train)) sfx("buy"); featRefresh(); return true; }
  if (d.place){ const q = S.pets[d.place]; placePet(d.place, q.L > 0 ? 0 : shownStage()); toast(q.L > 0 ? `📍 ${petDef(d.place).name} works stage ${q.L}` : `📍 ${petDef(d.place).name} follows your newest stage`); featRefresh(); return true; }
  if (d.rstart){ if (riftStart()){ closeSheet(); } else toast(S.rift.k < 1 ? "🗝️ No rift key yet" : "⚔️ Beat the world boss first"); return true; }
  if (d.rgo){ closeSheet(); S.opt.cam = "free"; followTo(S.rift.run ? S.rift.run.L : S.unlocked); return true; }
  if (d.evb){ if (evBuy(d.evb)) sfx("unlock"); else toast("Not enough tokens"); featSig = ""; featRefresh(); return true; }
  if (d.pal !== undefined){ S.opt.pal = d.pal; renderSheet(); return true; }
  return false; }
/* events from the new features */
const EV_UI_BASE = EV.on;
EV.on = (n, d) => {
  if (n === "pet"){ const p = petDef(d.id); toast(`${p.ic} ${p.name} hatched! ${p.global ? "It helps every stage." : "It works your newest stage."}`); }
  else if (n === "riftStart"){ sfx("boss"); shake = 0.8; S.opt.cam = "free"; followTo(d.L); toast("🌀 The rift is open – everything stage " + d.L + " earns hits the guardian!"); }
  else if (n === "riftFloor"){ sfx("win"); shake = 0.5; toast(`🌀 Floor ${d.f} cleared · +${RIFT.add}s`); }
  else if (n === "riftEnd"){ const g = d.got; modal(`<div class="big">🌀</div><h2>${d.cleared ? d.cleared + " floor" + (d.cleared > 1 ? "s" : "") + " cleared" : "The rift closed"}</h2><p>${d.rec ? `<b>New record!</b> All stages now pay +${Math.min(100, S.rift.best)}%.<br>` : ""}${money(g.cash)}${g.gems ? " · 💎 " + g.gems : ""}${g.ess ? " · ✨ " + g.ess : ""}${g.tok && bl("plaza") ? " · " + evDef().tok + " " + g.tok : ""}</p>`); }
  else if (n === "evTrack") toast(`${evDef().ic} Event reward: ${d.k === "gem" ? "💎" : d.k === "key" ? "🗝️" : "✨"} ${d.v}`);
  else if (n === "evBuy") toast(`${evDef().ic} Bought!`);
  else if (n === "evNew"){ const z = evDef(); modal(`<div class="big">${z.ic}</div><h2>${z.name}</h2><p>A new season, a new event in the 🎪 Event Plaza: new pet, new ball colours, new rewards.${d.gems ? ` Your leftover tokens became <b>💎 ${d.gems}</b>.` : ""}</p>`); }
  else EV_UI_BASE(n, d);
  if (n === "stage" || n === "boss") introCheck();
};
/* feature intros – also shown once to players who passed the stage before this update */
function introCheck(){
  if (S.best >= 25 && !S.seen.petIntro){ S.seen.petIntro = 1; modal(`<div class="big">🐾</div><h2>The Kennel</h2><p>Pets can now be hatched in your Kingdom's 🐾 Kennel: a Sparrow drops more balls, a Hound makes a stage pay more, a Toad loves gold pegs…</p>`, [["Open Kennel", () => { S.bld.kennel = 1; openSheet("pets"); }], ["Later"]]); }
  if (S.best >= 15 && !S.seen.evIntro){ S.seen.evIntro = 1; S.bld.plaza = 1; evCheck(); const z = evDef(); modal(`<div class="big">${z.ic}</div><h2>${z.name}</h2><p>The 🎪 Event Plaza is open in your Kingdom. Catch ${z.tok} event balls for tokens and spend them on this season's pet, ball colours and rewards.</p>`, [["Open event", () => openSheet("event")], ["Later"]]); }
  if (S.best >= 20 && !S.seen.r5){ S.seen.r5 = 1; modal(`<div class="big">📜</div><h2>New in your Kingdom</h2><p><b>📜 Guild Hall</b>: daily missions and chests · <b>📖 Library</b>: a story campaign of puzzle boards (every ⭐ is +1% income) · <b>📐 Architect</b> (stage 30): build your own stage layouts · <b>🏆 League</b> in the 🏟️ Arena: race 5 rivals every week.</p>`, [["Open Kingdom", () => openSheet("kd")], ["Later"]]); }
  if (S.bossEver >= 1 && !S.seen.riftIntro){ S.seen.riftIntro = 1; modal(`<div class="big">🌀</div><h2>Rift Dungeons</h2><p>Build the 🌀 Rift Gate in your Kingdom: rift keys open 60-second runs on your newest stage with floor guardians, gems, essence – and a record bonus for every stage.</p>`); }
};
