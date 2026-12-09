/* ============ econ.js – money, prices, bosses, ascension, kingdom (no DOM here, the sim uses it too) ============ */
let S = null;
const EV = { on: null };                 /* UI hook: EV.on(name, data) */
const emit = (n, d) => { if (EV.on) EV.on(n, d); };
const bl = id => (S.bld[id] | 0), al = id => (S.asc[id] | 0);
/* ---- multipliers ---- */
const essPer = () => (BAL.essIncome + 0.01 * al("cap"));
const globalMult = () => Math.pow(1.5, al("val")) * BUILDINGS[1].eff(bl("forge")) * (1 + essPer() * S.ess) * riftRecord() * evTroMult() * campMult();
const stageVal = L => Math.pow(BAL.stageMult, L - 1);
const colorValue = i => { const lv = S.colors[i].val; return BAL.colorVal[i] * (1 + BAL.valStep * lv) * Math.pow(BAL.valMilestoneMult, Math.floor(lv / BAL.valMilestone)); };
const colorRate = i => S.colors[i].on ? BAL.rate0 * Math.pow(BAL.rateStep, S.colors[i].rate) * (1 + 0.1 * al("spd")) * (1 + 0.1 * bl("workshop")) : 0;
const goldMult = () => 1 + al("gold");
/* what one ball of colour c earns per gate unit on stage L */
const unitPay = (c, L) => colorValue(c) * stageVal(L) * globalMult() * petPay(L) * riftMul(L);
/* average income of stage L per second (all colours) */
function stageIncome(L){ const s = getStage(L), f = s.F + 0.25 * s.Fh * goldMult() * petGold(L); let v = 0; for (let c = 0; c < COLORS.length; c++) if (S.colors[c].on) v += colorRate(c) * colorValue(c); return v * stageVal(L) * globalMult() * f * petRate(L) * petPay(L) * riftMul(L); }
function totalIncome(){ let v = 0; for (let L = Math.max(1, S.unlocked - 60); L <= S.unlocked; L++) v += stageIncome(L); return v; } /* stages 60+ above the newest add < 1e-7 – skipped */
/* ---- prices ---- */
const stagePrice = L => (typeof PRICE_LOG !== "undefined" && PRICE_LOG[L] !== undefined ? Math.pow(10, PRICE_LOG[L]) : 25 * Math.pow(1.5, L - 2)) * (1 - 0.05 * al("cheap"));
const valPrice = (i, lv) => BAL.valCost0[i] * Math.pow(BAL.valCostGrow, lv);
const ratePrice = (i, lv) => BAL.rateCost0[i] * Math.pow(BAL.rateCostGrow, lv);
function bulk(priceFn, lv0, mode, cap){ /* mode: 1, 10 or "max" → [levels, cost] */
  let n = 0, cost = 0; const lim = mode === "max" ? 1e4 : mode;
  while (n < lim && lv0 + n < (cap || 1e9)){ const p = priceFn(lv0 + n); if (mode === "max" && cost + p > S.cash) break; cost += p; n++; }
  return [n, cost];
}
/* ---- earning ---- */
function earn(v, L){ if (!(v > 0)) return; S.cash += v; S.total += v; S.runTotal += v; if (S.boss.L === L && S.boss.hp > 0) hitBoss(v * petBoss()); if (S.rift.run && S.rift.run.L === L) riftHit(v, L); }
function hitBoss(v){ S.boss.hp -= v; if (S.boss.hp <= 0){ S.boss.hp = 0; const w = worldOf(S.boss.L); S.bossDone = Math.max(S.bossDone, w + 1); const first = w + 1 > S.bossEver; S.bossEver = Math.max(S.bossEver, w + 1); statAdd("bk");
  const g = gain(first ? BAL.gemBoss : 5); S.gems += g; emit("boss", { L: S.boss.L, w, gems: g, first }); S.boss.L = 0; } }
const gemMult = () => BUILDINGS[0].eff(bl("castle")) * (1 + 0.2 * al("gem"));
const gain = g => Math.max(1, Math.round(g * gemMult()));
/* ---- stages ---- */
const bossBlocks = () => isBoss(S.unlocked) && S.bossDone < S.unlocked / WORLD_LEN;
function canUnlock(){ return S.unlocked < STAGES && !bossBlocks() && S.cash >= stagePrice(S.unlocked + 1); }
function unlockNext(){ if (!canUnlock()) return false; S.cash -= stagePrice(S.unlocked + 1); S.unlocked++; statAdd("unl"); onReach(); return true; }
function onReach(){ const L = S.unlocked; S.runBest = Math.max(S.runBest, L);
  if (L > S.best){ const old = S.best; S.best = L; if (Math.floor(L / BAL.gemEvery) > Math.floor(old / BAL.gemEvery)){ const g = gain(BAL.gemStage); S.gems += g; emit("gems", { g, why: "Stage " + L }); } }
  if (isBoss(L) && S.bossDone < L / WORLD_LEN){ const hp = BAL.bossHpSec * stageIncome(L) * (1 - 0.06 * al("boss")); S.boss = { L, hp, max: hp }; emit("bossStart", { L }); }
  if (L % WORLD_LEN === 1 && L > 1) emit("world", { w: worldOf(L) });
  emit("stage", { L }); }
/* ---- colours ---- */
const colorCan = i => !S.colors[i].on && S.best >= BAL.colorUnlock[i] && S.unlocked >= BAL.colorUnlock[i] && S.cash >= BAL.colorPrice[i];
function buyColor(i){ if (!colorCan(i)) return false; S.cash -= BAL.colorPrice[i]; S.colors[i].on = true; emit("color", { i }); return true; }
function buyVal(i, mode){ const c = S.colors[i]; if (!c.on) return 0; const [n, cost] = bulk(lv => valPrice(i, lv), c.val, mode); if (!n || cost > S.cash) return 0; S.cash -= cost; c.val += n; statAdd("up", n); return n; }
function buyRate(i, mode){ const c = S.colors[i]; if (!c.on) return 0; const [n, cost] = bulk(lv => ratePrice(i, lv), c.rate, mode, BAL.rateMax); if (!n || cost > S.cash) return 0; S.cash -= cost; c.rate += n; statAdd("up", n); return n; }
/* ---- ascension ---- */
const essGain = () => Math.floor(BAL.essFormula(S.runBest) * (1 + 0.15 * al("ess")));
const canAscend = () => S.runBest >= BAL.essNeed && essGain() > 0;
function ascend(){ if (!canAscend()) return 0; const g = essGain(); S.ess += g; S.essTot += g; S.ascN++;
  const head = [1, 5, 10, 20, 30, 40][al("head")];
  S.rift.run = null; S.cash = 0; S.runTotal = 0; S.unlocked = 1; S.runBest = 1; S.bossDone = 0; S.boss = { hp: 0, max: 0, L: 0 };
  S.colors.forEach((c, i) => { c.on = i === 0; c.val = 0; c.rate = 0; });
  for (let L = 2; L <= head; L++){ S.unlocked = L; S.runBest = L; }
  S.colors.forEach((c, i) => { if (BAL.colorUnlock[i] <= head) c.on = true; });
  if (al("auto")) S.colors.forEach(c => { if (c.on) c.val = 10; });
  emit("ascend", { g }); return g; }
const ascCost = id => { const a = ASC.find(x => x.id === id); return a.cost(al(id)); };
const ascOpen = a => !a.req || al(a.req) > 0;
function buyAsc(id){ const a = ASC.find(x => x.id === id); if (!a || !ascOpen(a) || al(id) >= a.max) return false; const c = a.cost(al(id)); if (S.ess < c) return false; S.ess -= c; S.asc[id] = al(id) + 1; emit("asc", { id }); return true; }
/* ---- kingdom ---- */
const bldOpen = b => !b.soon && S.best >= b.need && (!b.needBoss || S.bossEver >= b.needBoss);
function buyBld(id){ const b = BUILDINGS.find(x => x.id === id); if (!b || !bldOpen(b) || bl(id) >= b.max) return false; const c = Math.ceil(b.cost(bl(id))); if (S.gems < c) return false; S.gems -= c; S.bld[id] = bl(id) + 1; emit("bld", { id }); return true; }
const offlineH = () => BAL.offlineBase + 2 * bl("mint") + 2 * al("off");
const offlineShare = () => Math.min(1, BAL.offlineRate + 0.05 * bl("mint"));
/* ---- 🤖 AUTO (the classic game's auto-buy, with its three profiles) ---- */
let autoT = 0;
const valAt = (i, lv) => BAL.colorVal[i] * (1 + BAL.valStep * lv) * Math.pow(BAL.valMilestoneMult, Math.floor(lv / BAL.valMilestone));
/* buys the upgrades that add the most income per dollar until `frac` of the cash is spent */
function autoBuy(frac){ let budget = S.cash * frac, n = 0;
  while (n++ < 400){ let best = null, be = 0, bp = 0;
    for (let i = 0; i < COLORS.length; i++){ const c = S.colors[i]; if (!c.on) continue; const r = colorRate(i), pv = valPrice(i, c.val), ev = r * (valAt(i, c.val + 1) - valAt(i, c.val)) / pv;
      if (ev > be){ be = ev; best = [0, i]; bp = pv; }
      if (c.rate < BAL.rateMax){ const pr = ratePrice(i, c.rate), er = colorValue(i) * r * (BAL.rateStep - 1) / pr; if (er > be){ be = er; best = [1, i]; bp = pr; } } }
    if (!best || bp > budget || bp > S.cash) break; budget -= bp; if (best[0]) buyRate(best[1], 1); else buyVal(best[1], 1); } }
function autoTick(dt){ if (!S.opt.auto) return; autoT += dt; if (autoT < 0.5) return; autoT = 0; const P = S.opt.autoP;
  for (let i = 0; i < COLORS.length; i++) if (colorCan(i)) buyColor(i);
  if (P === "stage"){ while (canUnlock()) unlockNext(); autoBuy(0.1); }
  else if (P === "ball"){ autoBuy(0.8); if (canUnlock()) unlockNext(); }
  else { if (canUnlock()) unlockNext(); autoBuy(0.35); } }
/* ---- daily gems ---- */
function dailyCheck(){ const k = dayKey(); if (S.daily === k) return 0; S.daily = k; const g = gain(BAL.gemDaily); S.gems += g; return g; }
