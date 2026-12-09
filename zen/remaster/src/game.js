/* ============ game.js – the simulation loop: real balls on screen, measured averages everywhere else ============ */
const balls = [];
let simT = 0, incomeNow = 0, incT = 0, incAcc = 0, fpsLow = 0;
const SIM_DT = 1 / 60;
let visA = 1, visB = 1, anaT = 0, folB = null, evOn = false;
function simStep(dt){
  simT += dt;
  [visA, visB] = stagesOnScreenPad();
  /* 1) every stage that is NOT on screen pays its average directly */
  anaT += dt;
  if (anaT >= 0.25){ const lo = Math.max(1, S.unlocked - 60);
    for (let L = lo; L <= S.unlocked; L++){ if (L >= visA && L <= visB) continue; const v = stageIncome(L) * anaT; earn(v, L); incAcc += v; }
    anaT = 0; }
  /* 2) stages on screen drop real balls */
  const cap = BAL.visCap * (fpsLow > 2 ? 0.5 : 1);
  for (let L = visA; L <= visB; L++){ const s = getStage(L);
    for (let c = 0; c < COLORS.length; c++){ if (!S.colors[c].on) continue; s.acc[c] += colorRate(c) * petRate(L) * dt;
      while (s.acc[c] >= 1){ s.acc[c] -= 1; S.stats.drops++;
        if (balls.length >= cap){ s.bank[c] += 1; continue; }              /* too many balls: this drop rides on the next ball */
        const b = newBall(s, c, 1 + s.bank[c]); s.bank[c] = 0; if (evOn && Math.random() < 0.025) b.ev = 1; balls.push(b); } } }
  /* 3) move the real balls */
  for (let i = balls.length - 1; i >= 0; i--){ const b = balls[i];
    if (b.L < visA || b.L > visB){ balls[i] = balls[balls.length - 1]; balls.pop(); continue; }   /* scrolled away: its stage is back on averages */
    const s = getStage(b.L), m = moveBall(b, s, dt, simT); if (b.spl){ const t2 = splitTwin(b); if (balls.length < cap) balls.push(t2); }
    if (m && b.ev){ b.ev = 0; evTokens(1); addPop(b.x, b.y + s.y0 - 14, evDef().tok + "+1", "#bfefff"); }
    if (m){ const v = m * unitPay(b.c, b.L) * b.m; earn(v, b.L); incAcc += v; S.stats.gates++; if (Math.random() < 0.06 * (visB - visA + 1 > 2 ? 0.5 : 1)) addPop(b.x, b.y + s.y0 - 6, "+" + fmt(v)); if (m >= 5) sfx("gate", m); }
    if (b.done && !passDown(b)){ balls[i] = balls[balls.length - 1]; balls.pop(); } }
  autoTick(dt); riftTick(dt); evTick(dt); soloStep(dt);
}
/* while the camera follows a ball, the stage below the screen runs too, so the ball can keep falling into it */
function stagesOnScreenPad(){ const [a, b] = stagesOnScreen(); return [a, S.opt.cam === "lead" || S.opt.cam === "rand" ? Math.min(S.unlocked, b + 1) : b]; }
/* a ball that reaches the bottom of its stage falls into the next stage (like the classic tower) when that stage is running.
   It counts as one of that stage's own drops, so income is exactly the same as if it had been collected. */
function passDown(b){ const L2 = b.L + 1; if (L2 > S.unlocked || L2 > visB) return false;
  const s2 = getStage(L2); if (s2.acc[b.c] < -3) return false;
  s2.acc[b.c] -= 1; b.m = 1 + s2.bank[b.c]; s2.bank[b.c] = 0;
  b.L = L2; b.y -= STAGE_H; b.py -= STAGE_H; b.sy = b.y; b.slow = 0; b.done = 0; b.lg = null; b.gh = 0; b.pc = 0; b.sp = 0; b.gm = 0; b.rm = 0; b.vt = 0; b.vy = Math.min(b.vy, 160);
  return true; }
HOOK.gold = (b, s, o) => { const v = 0.25 * goldMult() * petGold(b.L) * unitPay(b.c, b.L) * b.m; earn(v, b.L); incAcc += v; addPop(o.x, o.y + s.y0 - 8, "+" + fmt(v), "#ffd400"); };
/* income meter: real earnings over the last 2 seconds */
function incomeTick(dt){ incT += dt; if (incT >= 2){ incomeNow = Math.max(incAcc / incT, 0); incAcc = 0; incT = 0; } }
