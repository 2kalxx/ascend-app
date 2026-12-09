/* ============ util.js – small shared helpers ============ */
const $ = id => document.getElementById(id);
function rng(seed){ let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const SUFFIX = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
function fmt(n){
  if (!isFinite(n)) return "∞";
  if (n < 0) return "-" + fmt(-n);
  if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1) : Math.floor(n).toString();
  if (n >= 1e6 && typeof S !== "undefined" && S && S.opt && S.opt.nf === "sci") return n.toExponential(2).replace("e+", "e");
  const e = Math.floor(Math.log10(n) / 3);
  let s;
  if (e < SUFFIX.length) s = SUFFIX[e];
  else { const k = e - SUFFIX.length; s = String.fromCharCode(97 + Math.floor(k / 26) % 26) + String.fromCharCode(97 + k % 26); } /* aa, ab, … */
  const v = n / Math.pow(10, e * 3);
  return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + s;
}
const money = n => "$" + fmt(n);
function fmtTime(s){ s = Math.max(0, Math.round(s)); if (s < 60) return s + "s"; if (s < 3600) return Math.floor(s / 60) + "m " + (s % 60) + "s"; const h = Math.floor(s / 3600); return h < 48 ? h + "h " + Math.floor(s % 3600 / 60) + "m" : Math.floor(h / 24) + "d " + (h % 24) + "h"; }
const dayKey = () => { const d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
const worldOf = L => Math.floor((L - 1) / WORLD_LEN);         /* 0-based world index */
const isBoss = L => L % WORLD_LEN === 0;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const seasonNow = () => { if (typeof window !== "undefined" && window.__zdrSeason) return window.__zdrSeason; const m = new Date().getMonth(); return m === 11 || m < 2 ? "winter" : m < 5 ? "spring" : m < 8 ? "summer" : "autumn"; };
/* id of the current event: the season plus the year it started in (December belongs to the next winter's year) */
const eventId = () => { const d = new Date(), m = d.getMonth(), sn = seasonNow(); return sn + "-" + (m === 11 ? d.getFullYear() + 1 : d.getFullYear()); };
const seasonEnd = () => { const d = new Date(), m = d.getMonth(), y = d.getFullYear(); const nm = m === 11 ? 2 : m < 2 ? 2 : m < 5 ? 5 : m < 8 ? 8 : 11; return new Date(m === 11 ? y + 1 : y, nm, 1).getTime(); };
