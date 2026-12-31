/* ---------- sound: everything is made by the device, no recordings ---------- */
/** Soft building blocks: a gliding tone and a puff of filtered noise. */
const NOISE = new WeakMap(), noise = c => { let b = NOISE.get(c); if (!b) { b = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; NOISE.set(c, b); } return b; };
const swell = (c, out, t, d, a, up) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(a, t + up); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(out); return g; };
const note = (c, out, t, d, a, q, to = q, type = 'sine', up = .004) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(q, t); o.frequency.exponentialRampToValueAtTime(to, t + d); o.connect(swell(c, out, t, d, a, up)); o.start(t); o.stop(t + d + .02); };
const puff = (c, out, t, d, a, q, to = q, wide = 1, up = .004) => { const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = noise(c); s.loop = true; f.type = 'bandpass'; f.Q.value = wide; f.frequency.setValueAtTime(q, t); f.frequency.exponentialRampToValueAtTime(to, t + d); s.connect(f).connect(swell(c, out, t, d, a, up)); s.start(t, Math.random() * .5); s.stop(t + d + .02); };
/** One short sound for every kind of building; p shifts the pitch a little, so it never sounds twice the same. */
const MACHINE = {
  tree: (c, o, t, p) => [0, .34].forEach(k => { puff(c, o, t + k, .07, .5, 900 * p, 500 * p); note(c, o, t + k, .1, .3, 190 * p, 110 * p, 'triangle'); }),
  mine: (c, o, t, p) => [0, .3].forEach(k => { note(c, o, t + k, .16, .1, 1500 * p); note(c, o, t + k, .1, .06, 2350 * p); puff(c, o, t + k, .04, .3, 2400); }),
  bush: (c, o, t, p) => [0, .16, .27].forEach(k => puff(c, o, t + k, .12, .22, 3000 * p, 2200 * p, 1, .03)),
  field: (c, o, t, p) => [0, .38].forEach(k => puff(c, o, t + k, .3, .25, 1500 * p, 2800 * p, 1, .12)),
  pen: (c, o, t, p) => [0, .13, .32].forEach(k => note(c, o, t + k, .08, .16, 520 * p, 400 * p, 'triangle', .012)),
  pier: (c, o, t, p) => { puff(c, o, t, .45, .3, 600 * p, 1500 * p, 1, .08); note(c, o, t + .2, .09, .1, 420 * p, 800 * p); },
  pit: (c, o, t, p) => { puff(c, o, t, .22, .35, 800 * p, 1700 * p, 1, .06); puff(c, o, t + .36, .14, .25, 500 * p, 350 * p); },
  pump: (c, o, t, p) => [0, .5].forEach(k => { note(c, o, t + k, .3, .35, 75 * p, 115 * p, 'sine', .08); puff(c, o, t + k + .22, .1, .08, 1300); }),
  mill: (c, o, t, p) => { puff(c, o, t, .5, .3, 1300 * p, 1900 * p, 3, .1); note(c, o, t, .5, .1, 120 * p, 150 * p, 'triangle', .1); },
  shed: (c, o, t, p) => [0, .17, .34].forEach(k => { note(c, o, t + k, .06, .28, 340 * p, 210 * p, 'triangle'); puff(c, o, t + k, .03, .25, 1500); }),
  food: (c, o, t, p) => [0, .11, .2, .36].forEach((k, i) => note(c, o, t + k, .08, .16, (320 + i * 45) * p, (560 + i * 70) * p, 'sine', .01)),
  cloth: (c, o, t, p) => { for (let k = 0; k < 7; k++) { puff(c, o, t + k * .065, .025, .28, 2100 * p); note(c, o, t + k * .065, .03, .07, 260 * p, 200 * p, 'triangle'); } },
  plant: (c, o, t, p) => { note(c, o, t, .2, .45, 105 * p, 55 * p); puff(c, o, t, .05, .25, 700); puff(c, o, t + .16, .35, .09, 3200, 2400, 1, .05); },
  lab: (c, o, t, p) => [0, .12].forEach((k, i) => note(c, o, t + k, .14, .1, [740, 988][i] * p, undefined, 'sine', .012)) };
/** Calm music that never ends: a chord every bar, a small tune that comes back, and quiet parts in between. */
const BEAT = 60 / 74, SONG = [[0, 5, 3, 4], [5, 3, 0, 4], [3, 0, 1, 4], [0, 2, 3, 3]], SCALE = [0, 2, 4, 5, 7, 9, 11], FIVE = [0, 2, 4, 7, 9], hz = n => 196 * 2 ** (n / 12), step = n => SCALE[(n % 7 + 7) % 7] + 12 * Math.floor(n / 7);
const tune = rnd => { let k = 5; return Array.from({ length: 16 }, (_, i) => { k = Math.max(2, Math.min(10, k + Math.round((rnd() - .5) * 4))); return rnd() < (i % 4 ? .4 : .75) ? FIVE[k % 5] + 12 * Math.floor(k / 5) : null; }); };
function composer(c, out, rnd = Math.random) { const soft = c.createBiquadFilter(), echo = c.createDelay(1), back = c.createGain(); soft.type = 'lowpass'; soft.frequency.value = 2200; echo.delayTime.value = BEAT * .75; back.gain.value = .3; soft.connect(out); soft.connect(echo); echo.connect(back).connect(echo); back.connect(out); let bar = 0, at = 0, song = SONG[0], A_ = tune(rnd), B_ = tune(rnd), sing = false;
  return until => { if (at < c.currentTime) at = c.currentTime + .08; while (at < until) { if (bar % 16 === 0 && bar) { song = SONG[Math.floor(rnd() * SONG.length)]; A_ = tune(rnd); B_ = tune(rnd); } if (bar % 8 === 0) sing = bar > 0 && rnd() < .72; const root = song[bar % 4], L = BEAT * 4;
    [0, 2, 4].forEach(k => note(c, soft, at, L * 1.15, .055, hz(step(root + k)), undefined, 'triangle', L * .35)); note(c, soft, at, BEAT * 2.6, .13, hz(step(root) - 12), undefined, 'sine', .05); note(c, soft, at + BEAT * 2.5, BEAT * 1.4, .07, hz(step(root) - 12), undefined, 'sine', .05);
    [0, 2, 4, 7, 4, 2].forEach((k, i) => { if (rnd() < .7) note(c, soft, at + BEAT * (.5 + i * .5), .7, .035, hz(step(root + k) + 12)); });
    if (sing) { const l = bar % 4 === 2 ? B_ : A_; for (let i = 0; i < 8; i++) { const n = l[(bar % 2) * 8 + i]; if (n === null) continue; const t = at + i * BEAT / 2 + (rnd() - .5) * .012; note(c, soft, t, 1.1, .09, hz(n)); note(c, soft, t, .18, .018, hz(n + 24)); } }
    at += L; bar++; } }; }
/** Volumes: the music leads, the machines stay in the background and lose their sharp highs. */
function mixer(c) { const all = c.createDynamicsCompressor(), music = c.createGain(), work = c.createGain(), dull = c.createBiquadFilter(); all.connect(c.destination); music.gain.value = .55; work.gain.value = .16; dull.type = 'lowpass'; dull.frequency.value = 3200; music.connect(all); work.connect(dull).connect(all); return { music, work }; }
