/* ============ machines.js – the classic Zen Drop machines, rebuilt for the remaster's machine bands ============
   Every builder fills one band [a, b] of a stage. Classic heights are squeezed to fit the band (Y maps 0..H into a..b). */
function classicMachines(c){
  const { s, r, L, peg, seg, spin } = c, row = y => c.B.row(y);
  const Y = (a, b, H) => yy => a + yy * Math.min(1, (b - a) / H);
  const mov = o => s.movs.push(Object.assign({ w: 10, per: 3, open: 0.45, ph: r() * 10, mode: "gate", dx: 0, dy: 0 }, o));
  const sgn = () => (r() < 0.5 ? -1 : 1);
  const guard = (y) => { seg(0, y, 44, y + 38, 10); seg(W, y, W - 44, y + 38, 10); };
  const dividers = (y1, y2, xs) => xs.forEach(x => seg(x, y1, x, y2, 6));
  return {
    hourglass(a, b){ const y = Y(a, b, 230), n1 = 52 + r() * 8, n2 = 54 + r() * 10, cx = 150 + r() * 60;
      seg(0, y(0), cx - n1 / 2, y(85)); seg(W, y(0), cx + n1 / 2, y(85)); seg(0, y(125), 180 - n2 / 2, y(215)); seg(W, y(125), 180 + n2 / 2, y(215)); },
    comb(a, b){ const gap = 46 + r() * 8, n = Math.floor((W - 60) / (gap + 10)) + 1, off = (W - (n - 1) * (gap + 10)) / 2, y = (a + b) / 2 - 50;
      for (let j = 0; j < n; j++){ const x = off + j * (gap + 10); seg(x - 6, y + 18, x, y, 5); seg(x, y, x + 6, y + 18, 5); seg(x, y + 18, x, y + 95, 8); } row(a + 12); },
    sieve(a, b){ const rows = (b - a) > 220 ? 3 : 2, w = 1.3 + r() * 0.7, st = (b - a - 30) / rows;
      for (let i = 0; i < rows; i++){ const yy = a + 30 + i * st, xs = i % 2 ? [125, 235] : [70, 180, 290]; xs.forEach((x, j) => spin({ x, y: yy, len: i % 2 ? 28 : 22, kind: "fan", arms: 2, om: ((i + j) % 2 ? -w : w) })); } },
    offset(a, b){ const nk = 62 + r() * 10, st = (b - a) > 220 ? 3 : 2, h = (b - a - 10) / st;
      for (let j = 0; j < st; j++){ const yy = a + 6 + j * h, cx = j % 2 ? 110 : 250; seg(0, yy, cx - nk / 2, yy + h * 0.7); seg(W, yy, cx + nk / 2, yy + h * 0.7); } },
    slalom(a, b){ const gap = 74 + r() * 10, n = (b - a) > 220 ? 3 : 2, h = (b - a - 10) / n;
      for (let j = 0; j < n; j++){ const yy = a + 8 + j * h; if (j % 2) seg(W, yy, gap, yy + h * 0.75, 10); else seg(0, yy, W - gap, yy + h * 0.75, 10); } },
    drums(a, b){ const two = r() < 0.5, R = Math.min(two ? 64 : 84, (b - a) / 2 - 14), gaps = r() < 0.5 ? 1 : 2, w = sgn() * (0.6 + r() * 0.6);
      (two ? [95, 265] : [180]).forEach((x, j) => spin({ x, y: (a + b) / 2, len: R, kind: "drum", gaps, om: j ? -w : w, w: 8 })); },
    sluice(a, b){ const y = Y(a, b, 200), nw = 104 + r() * 20, cx = 130 + r() * 100, x1 = cx - nw / 2, x2 = cx + nw / 2;
      seg(0, y(0), x1, y(70)); seg(W, y(0), x2, y(70)); seg(x1, y(70), x1, y(110), 8); seg(x2, y(70), x2, y(110), 8);
      mov({ x1, y1: y(118), x2, y2: y(118), dx: cx < 180 ? nw + 12 : -(nw + 12), per: 3 + r(), open: 0.42 }); row(y(170)); },
    piston(a, b){ const y = Y(a, b, 190), cx = 120 + r() * 120, g = 88 + r() * 12;
      seg(0, y(0), cx - g / 2, y(90)); seg(W, y(0), cx + g / 2, y(90)); mov({ x1: cx - g / 2 - 8, y1: y(102), x2: cx + g / 2 + 8, y2: y(102), dx: cx > 180 ? -(g + 30) : g + 30, per: 2.4 + r(), open: 0.45, w: 14 }); row(y(165)); },
    sliders(a, b){ const len = 120 + r() * 30, A = 180 - len / 2 - 14, per = 2.6 + r() * 1.4, y1 = a + (b - a) * 0.3, y2 = a + (b - a) * 0.72;
      mov({ x1: 180 - A - len / 2, y1, x2: 180 - A + len / 2, y2: y1 + 10, dx: 2 * A, mode: "sine", per, ph: 0 }); mov({ x1: 180 - A - len / 2, y1: y2 + 10, x2: 180 - A + len / 2, y2, dx: 2 * A, mode: "sine", per, ph: per / 2 }); },
    clock(a, b){ const len = Math.min(150, (b - a) / 2 - 6); spin({ x: 180, y: (a + b) / 2, len, kind: "fan", arms: 1, om: sgn() * (0.35 + r() * 0.3) }); peg(180, (a + b) / 2, 12); },
    stirrer(a, b){ const y = Y(a, b, 170), nk = 88 + r() * 10, sp = 4 + r() * 2;
      seg(0, y(0), 180 - nk / 2, y(90)); seg(W, y(0), 180 + nk / 2, y(90)); spin({ x: 180, y: y(104), len: nk / 2 - 18, kind: "fan", arms: 1, om: sgn() * sp }); row(y(160)); },
    ferris(a, b){ const R = Math.min(84, (b - a) / 2 - 26), n = 5 + Math.floor(r() * 3); spin({ x: 180, y: (a + b) / 2, len: R, kind: "ferris", arms: n, br: 13, om: sgn() * (0.55 + r() * 0.35) }); peg(180, (a + b) / 2, 14); },
    plinko(a, b){ const rows = Math.max(3, Math.floor((b - a - 60) / 34));
      for (let i = 0; i < rows; i++){ const yy = a + 18 + i * 34; for (let x = i % 2 ? 46 : 23; x <= W - 20; x += 46) peg(x, yy, 6, (i + x) % 7 === 0 ? { gold: 1 } : null); }
      dividers(b - 46, b - 6, [72, 144, 216, 288]); },
    seesaws(a, b){ const two = r() < 0.5, y = (a + b) / 2 + 10; guard(a + 6);
      (two ? [[100, 62], [260, 62]] : [[180, 104]]).forEach(([x, len], j) => spin({ x, y, len, kind: "tray", osc: { amp: 0.42, f: 1.3, ph: j * 2 }, w: 10 })); },
    vortex(a, b){ const cx = 180, cy = (a + b) / 2 + 6, R = Math.min(84, (b - a) / 2 - 12), N = 24, dir = sgn();
      seg(0, a, 92, a + 40); seg(W, a, 268, a + 40);
      for (let i = 0; i < N; i++){ const a0 = i * 2 * Math.PI / N, a1 = (i + 1) * 2 * Math.PI / N, m = (a0 + a1) / 2; if (Math.abs(m - Math.PI / 2) < 0.6 || Math.abs(m - 3 * Math.PI / 2) < 0.65) continue;
        seg(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R, cx + Math.cos(a1) * R, cy + Math.sin(a1) * R, 7); }
      s.vorts.push({ x: cx, y: cy, R, dir }); },
    spiral(a, b){ const n = (b - a) > 220 ? 4 : 3, h = (b - a - 20) / n;
      for (let j = 0; j < n; j++){ const yy = a + 10 + j * h; if (j % 2) seg(W, yy, 110, yy + h * 0.6, 10, { belt: 150 }); else seg(0, yy, 250, yy + h * 0.6, 10, { belt: 150 }); } },
    flippers(a, b){ const per = 1.6 + r() * 0.6, y = a + (b - a) * 0.55; seg(0, y - 50, 40, y, 10); seg(W, y - 50, W - 40, y, 10);
      spin({ x: 40, y, len: 88, kind: "flipper", rest: 0.45, rng: 0.8, per, t0: 0, side: 1, w: 10 }); spin({ x: W - 40, y, len: 88, kind: "flipper", rest: 0.45, rng: 0.8, per, t0: per / 2, side: -1, w: 10 }); row(a + 12); },
    catapults(a, b){ const per = 1.5 + r() * 0.5, y = Y(a, b, 220); seg(0, y(0), 116, y(56)); seg(W, y(0), 244, y(56));
      spin({ x: 126, y: y(110), len: 80, kind: "flipper", rest: 0.35, rng: 1.0, per, t0: 0, side: 1, w: 10 }); spin({ x: 234, y: y(185), len: 80, kind: "flipper", rest: 0.35, rng: 1.0, per, t0: per / 2, side: -1, w: 10 }); },
    waterfall(a, b){ const rows = Math.max(3, Math.floor((b - a - 60) / 30));
      for (let i = 0; i < rows; i++){ const yy = a + 16 + i * 30; for (let x = i % 2 ? 40 : 20; x <= W - 20; x += 40) peg(x, yy, 5, gpd(i, x)); } dividers(b - 46, b - 6, [72, 144, 216, 288]); },
    dominoes(a, b){ const y = Y(a, b, 250); guard(a + 4); [[90, 70], [180, 140], [270, 210]].forEach(([x, yy], j) => spin({ x, y: y(yy), len: 52, kind: "tray", osc: { amp: 0.42, f: 1.5, ph: j * 1.3 }, w: 10 })); },
    bells(a, b){ const y = Y(a, b, 250); seg(0, y(0), 90, y(40)); seg(W, y(0), 270, y(40));
      for (const [x, yy] of [[180, 95], [105, 150], [255, 150], [45, 210], [180, 210], [315, 210]]) peg(x, y(yy), 12, { gold: 1, bell: 1 }); },
    lanterns(a, b){ const y = Y(a, b, 220); guard(y(0)); peg(110, y(70), 12, { gold: 1, lantern: 1 }); peg(250, y(70), 12, { gold: 1, lantern: 1 }); peg(180, y(120), 14, { gold: 1, lantern: 1 });
      s.rings.push({ x: 180, y: y(170), w: 140, lit: 0 }); },
    snowman(a, b){ const y = Y(a, b, 220); guard(y(0)); peg(180, y(62), 7, { gold: 1 }); peg(180, y(86), 18, { snow: 1 }); peg(180, y(130), 30, { snow: 1 }); peg(104, y(124), 8, { gold: 1 }); peg(256, y(124), 8, { gold: 1 }); row(y(200)); },
    canes(a, b){ const y = Y(a, b, 210);
      const cane = (x, d) => { seg(x, y(160), x, y(95), 9, { cane: 1 }); let px = x, py = y(95); for (let k = 1; k <= 6; k++){ const an = Math.PI - k * Math.PI / 6, nx = x + d * (24 - 24 * Math.cos(Math.PI - an)), ny = y(95) - 24 * Math.sin(an); seg(px, py, nx, ny, 9, { cane: 1 }); px = nx; py = ny; } seg(px, py, px, py + 12, 9, { cane: 1 }); };
      cane(78, 1); cane(282, -1); peg(180, y(70), 11, { gold: 1, mint: 1 }); peg(146, y(132), 9, { gold: 1, mint: 1 }); peg(214, y(132), 9, { gold: 1, mint: 1 }); s.rings.push({ x: 180, y: y(190), w: 140, lit: 0 }); },
    harp(a, b){ const y = Y(a, b, 210); guard(y(0)); peg(120, y(50), 7, { gold: 1 }); peg(240, y(50), 7, { gold: 1 });
      for (let x = 100; x <= 260; x += 40){ peg(x, y(88), 6, { gold: 1, harp: 1 }); seg(x, y(96), x, y(160), 3, { harp: 1 }); } s.rings.push({ x: 180, y: y(190), w: 140, lit: 0 }); },
    pinwheels(a, b){ const y = Y(a, b, 200), sp = 1.4 + r() * 0.4; guard(y(0));
      spin({ x: 95, y: y(95), len: 28, kind: "fan", arms: 2, om: sp }); spin({ x: 180, y: y(95), len: 28, kind: "fan", arms: 2, om: -sp, a0: Math.PI / 4 }); spin({ x: 265, y: y(95), len: 28, kind: "fan", arms: 2, om: sp });
      peg(138, y(160), 9, { gold: 1 }); peg(222, y(160), 9, { gold: 1 }); },
    bowling(a, b){ const y = Y(a, b, 220); seg(0, y(0), 105, y(46)); seg(W, y(0), 255, y(46));
      for (const [x, yy] of [[180, 92], [148, 132], [212, 132], [116, 172], [180, 172], [244, 172]]) peg(x, y(yy), 9, { bump: 1, bpin: 1 }); },
    honey(a, b){ const y = Y(a, b, 210); guard(y(0)); for (let i = 0; i < 4; i++){ const yy = y(64 + i * 36); for (let x = i % 2 ? 84 : 60; x <= 300; x += 48) peg(x, yy, 6, Math.abs(x - 180) < 30 ? { gold: 1, hex: 1 } : { hex: 1 }); } },
    geyser(a, b){ const y = Y(a, b, 210); guard(y(0)); seg(0, y(60), 60, y(100), 9, { tramp: 1 }); seg(W, y(60), W - 60, y(100), 9, { tramp: 1 });
      s.rings.push({ x: 120, y: y(118), w: 48, lit: 0 }, { x: 240, y: y(118), w: 48, lit: 0 }); peg(150, y(165), 9, { gold: 1 }); peg(210, y(165), 9, { gold: 1 }); },
    mills(a, b){ const y = Y(a, b, 200), sp = 1.5 + r() * 0.4; guard(y(0));
      spin({ x: 100, y: y(100), len: 36, kind: "fan", arms: 2, om: sp }); spin({ x: 260, y: y(100), len: 36, kind: "fan", arms: 2, om: -sp, a0: Math.PI / 4 }); peg(180, y(66), 9, { gold: 1 }); peg(180, y(150), 10, { gold: 1 }); },
    jelly(a, b){ const y = Y(a, b, 220); peg(100, y(60), 24, { bump: 1, jelly: 1 }); peg(260, y(60), 24, { bump: 1, jelly: 1 }); peg(180, y(160), 28, { bump: 1, jelly: 1 }); },
    iceslide(a, b){ const n = (b - a) > 220 ? 3 : 2, h = (b - a - 10) / n;
      for (let j = 0; j < n; j++){ const yy = a + 8 + j * h; if (j % 2) seg(W, yy, 150, yy + h * 0.7, 10, { belt: 260, ice: 1 }); else seg(0, yy, W - 150, yy + h * 0.7, 10, { belt: 260, ice: 1 }); } },
    tulips(a, b){ const y = Y(a, b, 200), per = 1.7 + r() * 0.5;
      seg(0, y(0), 63, y(60)); seg(127, y(60), 180, y(0)); seg(180, y(0), 233, y(60)); seg(W, y(0), 297, y(60));
      for (const x of [63, 127, 233, 297]) seg(x, y(60), x, y(92), 8);
      mov({ x1: 63, y1: y(100), x2: 127, y2: y(100), dx: -70, per, open: 0.5, ph: 0 }); mov({ x1: 233, y1: y(100), x2: 297, y2: y(100), dx: 70, per, open: 0.5, ph: 0 }); row(y(170)); },
    wheel(a, b){ const R = Math.min(90, (b - a) / 2 - 8); spin({ x: 180, y: (a + b) / 2, len: R, kind: "fan", arms: 4, om: sgn() * (0.45 + r() * 0.25), w: 7, wheel: 1 }); },
    tramps(a, b){ const rows = (b - a) > 220 ? 3 : 2, h = (b - a - 20) / rows, t0 = sgn();
      for (let i = 0; i < rows; i++){ const yy = a + 30 + i * h, xs = i % 2 ? [90, 270] : [48, 180, 312]; xs.forEach((x, j) => { const d = ((i + j) % 2 ? 1 : -1) * t0 * 9; seg(x - 30, yy - d, x + 30, yy + d, 8, { tramp: 1 }); }); } },
  };
  function gpd(i, x){ return (i * 7 + x) % 11 === 0 ? { gold: 1 } : null; }
}
/* the classic catalogue in the order stages use it, with the names the classic game gave them */
const CLASSIC_MECHS = [["hourglass", "Hourglass"], ["comb", "Comb Slots"], ["sieve", "Spinner Sieve"], ["offset", "Offset Funnels"], ["slalom", "Slalom Baffles"], ["drums", "Tumble Drums"],
  ["sluice", "Sluice Gates"], ["piston", "Piston Pinch"], ["sliders", "Sliders"], ["clock", "Clock Tower"], ["stirrer", "Stir Necks"], ["ferris", "Ferris Wheel"], ["plinko", "Plinko"],
  ["seesaws", "Seesaws"], ["vortex", "Vortex"], ["spiral", "Spiral Belts"], ["flippers", "Flippers"], ["catapults", "Catapults"], ["waterfall", "Waterfall"], ["dominoes", "Domino Seesaws"],
  ["bells", "Bell Tower"], ["lanterns", "Lantern Festival"], ["snowman", "Snowman"], ["canes", "Candy Cane Lane"], ["harp", "Golden Harp"], ["pinwheels", "Pinwheel Garden"], ["bowling", "Bowling Pins"],
  ["honey", "Honeycomb"], ["geyser", "Geyser"], ["mills", "Twin Mills"], ["jelly", "Jelly Bumpers"], ["iceslide", "Ice Slides"], ["tulips", "Tulips"], ["wheel", "Big Wheel"], ["tramps", "Trampolines"]];
/* the classic per-stage mechanics: one per stage from stage 11, on top of the world's physics */
const STAGE_MODS = {
  wind:   ["🌬️", "Windy", "Gusts push the balls left and right"],
  float:  ["🪶", "Floaty", "Low gravity – balls drift down slowly"],
  bouncy: ["🏀", "Bouncy", "Every obstacle is extra bouncy"],
  flip:   ["🔄", "Flip", "Spinners reverse every few seconds"],
  pulse:  ["💓", "Pulse", "Spinners speed up and slow down in pulses"],
  belt:   ["➡️", "Conveyor", "Ramps are conveyor belts"],
  portal: ["🌀", "Portal", "A portal pair skips part of the stage"],
  magnet: ["🧲", "Magnet", "A magnet pulls balls to the best lane"],
  gold:   ["🪙", "Golden", "Many more gold pegs"],
  split:  ["✂️", "Split", "Pink pegs split a ball into two"],
  heavy:  ["🪨", "Heavy", "Strong gravity – balls fall fast"],
  sticky: ["🍯", "Sticky", "Thick air – balls move slowly"],
  boost:  ["🚀", "Boost", "Booster pads shoot balls down"],
  jackpot:["🎰", "Jackpot", "Every gate on this stage pays double"],
  ice:    ["🧊", "Icy", "Slippery ramps – balls slide fast"],
  shift:  ["↔️", "Shifting", "A wall slides back and forth"],
  rings:  ["💍", "Rings", "Golden rings pay when a ball flies through"],
};
const MOD_LIST = Object.keys(STAGE_MODS);
const modOf = L => L <= 10 ? null : MOD_LIST[(L * 3 + Math.floor(L / MOD_LIST.length)) % MOD_LIST.length];
