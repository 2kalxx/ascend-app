/* ============ features.js – 🐾 pets, 🌀 rift dungeons, 🎪 seasonal events (no DOM here) ============ */
/* ---------- pets ---------- */
const petOwned = id => !!(S.pets[id] && S.pets[id].lv > 0);
const petDef = id => PETS.find(p => p.id === id);
const petVal = id => { const p = petDef(id), lv = S.pets[id] ? S.pets[id].lv : 0; return lv ? p.b + p.p * (lv - 1) : 0; };
const petStage = id => { const q = S.pets[id]; return !q ? 0 : q.L > 0 ? Math.min(q.L, S.unlocked) : S.unlocked; }; /* L 0 = always the newest stage */
let petCache = null, petSig = "";
/* per-stage pet multipliers, cached until pets or the newest stage change */
function petFx(){ const sig = S.unlocked + JSON.stringify(S.pets); if (sig === petSig) return petCache; petSig = sig;
  const c = { rate: {}, pay: {}, gold: {}, all: 1, boss: 1 };
  const add = (o, L, v) => { o[L] = (o[L] || 0) + v; };
  for (const p of PETS){ if (!petOwned(p.id)) continue; const v = petVal(p.id), L = petStage(p.id);
    if (p.eff === "rate") add(c.rate, L, v); else if (p.eff === "gate") add(c.pay, L, v); else if (p.eff === "gold") add(c.gold, L, v);
    else if (p.eff === "duo"){ add(c.rate, L, v); add(c.pay, L, v); }
    else if (p.eff === "near") for (let k = Math.max(1, L - 4); k <= L; k++) add(c.pay, k, v);
    else if (p.eff === "all") c.all *= 1 + v; else if (p.eff === "boss") c.boss *= 1 + v; }
  return petCache = c; }
const petRate = L => 1 + (petFx().rate[L] || 0);
const petPay = L => (1 + (petFx().pay[L] || 0)) * petFx().all;
const petGold = L => 1 + (petFx().gold[L] || 0);
const petBoss = () => petFx().boss;
function hatchPet(id){ const p = petDef(id); if (!p || petOwned(id) || p.ev) return false; if (S.gems < p.hatch) return false; S.gems -= p.hatch; S.pets[id] = { lv: 1, L: 0 }; emit("pet", { id }); return true; }
function trainPet(id){ const q = S.pets[id]; if (!q || q.lv >= PET_MAX) return false; const c = petCost(q.lv); if (S.gems < c) return false; S.gems -= c; q.lv++; return true; }
function placePet(id, L){ const q = S.pets[id]; if (!q) return; q.L = L > 0 ? clamp(L, 1, S.unlocked) : 0; }

/* ---------- rift dungeons ---------- */
const riftLv = () => bl("rift");
const riftCap = () => RIFT.keyCap + Math.floor(riftLv() / 2);
const riftRegen = () => (RIFT.regenMin - 2 * Math.max(0, riftLv() - 1)) * 60000;
const riftOpen = () => riftLv() > 0;
const riftRecord = () => 1 + 0.01 * Math.min(100, S.rift.best);   /* every floor of your best run: +1% on all stages, up to +100% */
function riftKeys(){ const R = S.rift, now = Date.now(); if (R.k >= riftCap()){ R.kt = now; return; } while (R.k < riftCap() && now - R.kt >= riftRegen()){ R.k++; R.kt += riftRegen(); } if (R.k >= riftCap()) R.kt = now; }
const riftGuard = f => RIFT.guard[(f - 1) % RIFT.guard.length];
function riftHpOf(f, base){ return base * RIFT.hpSec * Math.pow(RIFT.hpGrow, f - 1); }
function riftStart(){ const R = S.rift; riftKeys(); if (!riftOpen() || R.run || R.k < 1) return false; if (S.boss.L && S.boss.hp > 0) return false;
  R.k--; const L = S.unlocked, base = stageIncome(L) * 2; /* the run doubles that stage's gates */
  R.run = { L, f: 1, t: RIFT.time, base, hp: riftHpOf(1, base), max: riftHpOf(1, base), got: { cash: 0, gems: 0, ess: 0, tok: 0 } }; R.n++; emit("riftStart", { L }); return true; }
const riftMul = L => S.rift.run && S.rift.run.L === L ? 2 : 1;
function riftHit(v, L){ const r = S.rift.run; if (!r || r.L !== L) return; r.hp -= v * petBoss(); while (r && r.hp <= 0) riftFloor(); }
function riftFloor(){ const R = S.rift, r = R.run, f = r.f; statAdd("rf"); const cash = stageIncome(r.L) * 20; S.cash += cash; S.total += cash; r.got.cash += cash;
  if (f % 3 === 0){ const g = gain(2); S.gems += g; r.got.gems += g; }
  if (f % 5 === 0){ S.ess += 1; S.essTot += 1; r.got.ess += 1; }
  r.got.tok += 2; evTokens(2);
  emit("riftFloor", { f });
  r.f++; r.t += RIFT.add; const over = -r.hp; r.hp = riftHpOf(r.f, r.base) - over; r.max = riftHpOf(r.f, r.base); }
function riftTick(dt){ const R = S.rift; if (!R.run) return; R.run.t -= dt; if (R.run.t <= 0) riftEnd(); }
function riftEnd(){ const R = S.rift, r = R.run; if (!r) return; const cleared = r.f - 1, rec = cleared > R.best; if (rec) R.best = cleared; R.run = null; emit("riftEnd", { cleared, rec, got: r.got }); }

/* ---------- seasonal events ---------- */
function evCheck(){ const id = eventId(); const E = S.ev;
  if (E.id !== id){ let gems = 0; if (E.id && E.tok > 0){ gems = Math.floor(E.tok / 10); S.gems += gems; }
    const old = E.id; S.ev = { id, tok: 0, earned: 0, buy: {}, track: 0 }; if (old) emit("evNew", { gems }); }
  return S.ev; }
const evDef = () => EVENTS[seasonNow()];
function evTokens(n){ if (!(n > 0) || bl("plaza") < 1) return; evCheck(); S.ev.tok += n; S.ev.earned += n; statAdd("tok", n);
  while (S.ev.track < EV_TRACK.length && S.ev.earned >= EV_TRACK[S.ev.track][0]){ const [, k, v] = EV_TRACK[S.ev.track]; evGive(k, v); emit("evTrack", { k, v }); S.ev.track++; } }
function evGive(k, v){ if (k === "gem") S.gems += v; else if (k === "key") S.rift.k += v; else if (k === "ess"){ S.ess += v; S.essTot += v; } }
let evPassive = 0;
function evTick(dt){ if (bl("plaza") < 1) return; evPassive += dt; if (evPassive >= 30){ evPassive -= 30; evTokens(1); } } /* 1 token per 30 s of play, event balls give more */
function evBuy(id){ const it = EV_SHOP.find(x => x.id === id), E = evCheck(), sn = seasonNow(); if (!it) return false; const n = E.buy[id] | 0; if (n >= it.max || E.tok < it.cost) return false;
  if (id === "pal" && S.pals.includes(sn)) return false;
  if (id === "pet" && petOwned(EVENTS[sn].pet)) return false;
  E.tok -= it.cost; E.buy[id] = n + 1;
  if (id === "pal"){ S.pals.push(sn); S.opt.pal = sn; } else if (id === "pet"){ S.pets[EVENTS[sn].pet] = { lv: 1, L: 0 }; } else if (id === "tro") S.evTro++;
  else if (id === "gem") S.gems += 10; else if (id === "key") S.rift.k++; else if (id === "ess"){ S.ess += 3; S.essTot += 3; }
  emit("evBuy", { id }); return true; }
const evTroMult = () => 1 + 0.1 * S.evTro;
