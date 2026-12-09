/* ============ save.js – one versioned save, migrations in one place ============ */
const SAVE_V = 1;
function freshState(){
  return {
    sv: SAVE_V, created: Date.now(), last: Date.now(),
    cash: 0, total: 0, runTotal: 0, gems: 0, ess: 0, essTot: 0, ascN: 0,
    unlocked: 1, runBest: 1, best: 1,
    colors: COLORS.map((_, i) => ({ on: i === 0, val: 0, rate: 0 })),
    boss: { hp: 0, max: 0, L: 0 }, bossDone: 0, bossEver: 0,   /* bossDone: bosses beaten this run, bossEver: all time */
    asc: {}, bld: {},
    pets: {}, rift: { k: 2, kt: Date.now(), best: 0, n: 0, run: null }, ev: { id: "", tok: 0, earned: 0, buy: {}, track: 0 }, pals: [], evTro: 0,
    ms: { day: "", list: [], chest: 0, wk: "", wkN: 0, wkDone: 0 }, lg: { wk: "", tier: 0, pace: 0, t0: 0, b: { unl: 0, bk: 0 }, rv: [] }, camp: [], edits: {},
    seen: {}, tut: 0, daily: "",
    opt: { sound: 1, music: 1, cam: "newest", buy: 1, pal: "", auto: 0, autoP: "bal", musMode: "mix", haptic: 1, eco: 0, fps: -1, fpsShow: 0, cap: 0, nf: "short" },
    stats: { drops: 0, gates: 0, play: 0, unl: 0, up: 0, rf: 0, tok: 0, bk: 0, cb: 0 },
  };
}
/* Every future save change gets one entry here: MIGRATIONS[n] turns a version-n save into version n+1. */
const MIGRATIONS = [];
function migrate(s){
  const f = freshState();
  for (let v = s.sv || 0; v < SAVE_V; v++) if (MIGRATIONS[v]) MIGRATIONS[v](s);
  /* fill any missing field from a fresh save so new fields never crash old saves */
  for (const k in f) if (s[k] === undefined || s[k] === null || typeof s[k] !== typeof f[k]) s[k] = f[k];
  for (const k in f.opt) if (s.opt[k] === undefined) s.opt[k] = f.opt[k];
  if (!Array.isArray(s.colors) || s.colors.length !== COLORS.length) s.colors = f.colors;
  s.colors.forEach((c, i) => { c.val = c.val | 0; c.rate = c.rate | 0; c.on = !!c.on || i === 0; });
  s.unlocked = clamp(s.unlocked | 0, 1, STAGES);
  for (const k in f.rift) if (s.rift[k] === undefined) s.rift[k] = f.rift[k];
  for (const k in f.ev) if (s.ev[k] === undefined) s.ev[k] = f.ev[k];
  if (!Array.isArray(s.pals)) s.pals = [];
  for (const k of ["ms", "lg", "stats"]) for (const j in f[k]) if (s[k][j] === undefined) s[k][j] = f[k][j];
  if (!Array.isArray(s.camp)) s.camp = []; if (!Array.isArray(s.ms.list)) s.ms.list = []; if (!Array.isArray(s.lg.rv)) s.lg.rv = [];
  s.sv = SAVE_V;
  return s;
}
function loadState(){
  let s = null;
  try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); } catch (e) { s = null; }
  if (!s || typeof s !== "object") { s = freshState(); s.isNew = 1; }
  return migrate(s);
}
let saveT = 0;
function saveState(force){
  if (window.__zdrNoSave) return;
  const n = Date.now(); if (!force && n - saveT < 4000) return; saveT = n;
  S.last = n;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {}
}
/* One-time carry-over from the pre-overhaul Zen Drop save (zen_state_v3): your best stage, worlds and settings come along,
   and colours, ascension tree, Kingdom and essence are set to where a typical player stands at that stage (CLASSIC_SNAP). */
function classicImport(){
  if (S.clImp) return null; S.clImp = 1;
  let c = null; try { c = JSON.parse(localStorage.getItem("zen_state_v3") || "null"); } catch (e) { c = null; }
  if (!c || typeof c !== "object") return null;
  const o = S.opt;
  if (c.sound === false) o.sound = 0; if (c.music === false) o.music = 0; if (c.haptic === false) o.haptic = 0;
  if (c.auto) o.auto = 1; if (["mix", "season", "classic"].includes(c.musMode)) o.musMode = c.musMode;
  if (c.nf === "sci") o.nf = "sci"; if ([-1, 0, 30, 60, 120].includes(c.fpsCap)) o.fps = c.fpsCap;
  const best = clamp(Math.max(c.best | 0, c.unlocked | 0), 1, STAGES);
  if (best <= S.best) return { best, kept: 1 };
  let k = 0; for (const key in CLASSIC_SNAP) if (+key <= best && +key > k) k = +key;
  const sn = CLASSIC_SNAP[k];
  if (sn){ const [col, asc, bld, e, et, n, g] = sn;
    col.forEach((x, i) => { if (!x) return; const cc = S.colors[i]; cc.on = true; cc.val = Math.max(cc.val, x[0]); cc.rate = Math.max(cc.rate, x[1]); });
    for (const a in asc) S.asc[a] = Math.max(S.asc[a] | 0, asc[a]);
    for (const b in bld) S.bld[b] = Math.max(S.bld[b] | 0, bld[b]);
    S.ess = Math.max(S.ess, e); S.essTot = Math.max(S.essTot, et); S.ascN = Math.max(S.ascN, n); S.gems = Math.max(S.gems, g); }
  S.ascN = Math.max(S.ascN, (c.asc | 0) + (c.trans | 0));
  const gift = 25 + Math.floor(best / 10) * 2; S.gems += gift;
  S.unlocked = best; S.runBest = Math.max(S.runBest, best); S.best = Math.max(S.best, best);
  const w = Math.floor((best - 1) / WORLD_LEN); S.bossDone = Math.max(S.bossDone, w); S.bossEver = Math.max(S.bossEver, w);
  S.boss = { hp: 0, max: 0, L: 0 }; S.rift.run = null;
  if (isBoss(best) && S.bossDone < best / WORLD_LEN){ const hp = BAL.bossHpSec * stageIncome(best); S.boss = { L: best, hp, max: hp }; }
  S.total = Math.max(S.total, +c.total || 0);
  return { best, gift, cols: S.colors.filter(x => x.on).length, ess: S.ess, w };
}
