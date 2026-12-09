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
/* one-time gift for players of the classic Zen Drop: their best stage turns into gems and essence */
function classicBonus(){
  try {
    const c = JSON.parse(localStorage.getItem("zen_state_v3") || "null");
    const best = c && (c.best || c.unlocked) || 0;
    if (best < 2) return null;
    return { best, gems: Math.min(400, 5 + Math.floor(best / 10) * 4), ess: Math.min(150, Math.floor(Math.pow(best / 25, 1.5))) };
  } catch (e) { return null; }
}
