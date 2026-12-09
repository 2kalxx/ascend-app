/* ============ audio.js – small synth sound effects + a calm seasonal music loop (no files) ============ */
let AC = null, master = null, musGain = null, musT = 0, musStep = 0, sfxT = {};
function audioInit(){ if (AC) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.5; master.connect(AC.destination); musGain = AC.createGain(); musGain.gain.value = 0.18; musGain.connect(master); } catch (e) { AC = null; } }
function tone(f, d, v, type, dest, when){ if (!AC) return; const t0 = when || AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = type || "sine"; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v || 0.05, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g); g.connect(dest || master); o.start(t0); o.stop(t0 + d + 0.05); }
function sfx(n, x){ if (!AC || !S.opt.sound) return; const now = performance.now(); if (sfxT[n] && now - sfxT[n] < (n === "gate" ? 90 : 40)) return; sfxT[n] = now;
  if (n === "gate") tone(x >= 10 ? 1320 : 990, 0.08, 0.025, "triangle");
  else if (n === "buy") tone(660, 0.07, 0.04, "square");
  else if (n === "unlock") [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 0.06, "triangle", null, AC.currentTime + i * 0.07));
  else if (n === "boss") [196, 185, 174, 165].forEach((f, i) => tone(f, 0.3, 0.08, "sawtooth", null, AC.currentTime + i * 0.12));
  else if (n === "win") [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.3, 0.07, "triangle", null, AC.currentTime + i * 0.09));
  else if (n === "gem") tone(1568, 0.15, 0.05, "sine"); }
/* season by date: winter Dec–Feb, spring Mar–May, summer Jun–Aug, autumn Sep–Nov – each has its own scale and instrument */
const SEASONS = { winter: { ic: "❄️", root: 293.66, sc: [0, 2, 4, 7, 9], wave: "sine", bell: 1 }, spring: { ic: "🌸", root: 329.63, sc: [0, 2, 4, 7, 9], wave: "triangle" },
  summer: { ic: "☀️", root: 349.23, sc: [0, 2, 5, 7, 9], wave: "triangle", beat: 1 }, autumn: { ic: "🍂", root: 261.63, sc: [0, 3, 5, 7, 10], wave: "sine" } };
const seasonNow = () => { const m = new Date().getMonth(); return m === 11 || m < 2 ? "winter" : m < 5 ? "spring" : m < 8 ? "summer" : "autumn"; };
function musicTick(dt){ if (!AC || !S.opt.music || AC.state !== "running") return; musT -= dt; if (musT > 0) return; const z = SEASONS[seasonNow()], beat = 0.42; musT = beat;
  const st = musStep++, bar = Math.floor(st / 8) % 4, chord = [0, 3, 4, 2][bar], when = AC.currentTime + 0.05;
  const note = k => z.root * Math.pow(2, (z.sc[(k % 5 + 5) % 5] + 12 * Math.floor(k / 5)) / 12);
  if (st % 8 === 0){ tone(note(chord) / 2, beat * 7.5, 0.05, "sine", musGain, when); tone(note(chord + 2) / 2, beat * 7.5, 0.035, "sine", musGain, when); }
  const r = rng(st * 13 + bar)(); if (r < 0.6) tone(note(chord + [0, 2, 4, 5, 7][Math.floor(r * 8.3) % 5]), beat * 1.8, 0.04, z.wave, musGain, when);
  if (z.bell && st % 4 === 2) tone(note(chord + 10), 0.6, 0.015, "sine", musGain, when);
  if (z.beat && st % 2 === 0) tone(90, 0.08, 0.05, "sine", musGain, when); }
