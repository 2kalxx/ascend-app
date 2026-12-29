const PRIMORDIA_WEB_VERSION = 5; // keep equal to "web" in version.json
// Rules of the game, no drawing here. e = entropy, i = ideas, m = mutagen (valley).
// Tree rows: id, name, parent, price step k, column of the node, columns of its two upgrades, where it lives, upgrade names, fact.
const LIFE = [
 ['amino','Amino acids',null,0,2,[0,4],'w',['Warm pools','Lightning'],'The building blocks of proteins. Some have even been found inside meteorites.'],
 ['dna','DNA','amino',1,1,[3,4],'w',['Base pairs','Copying'],'A molecule that stores instructions and can be copied. All known cells use it.'],
 ['cell','First cells','dna',2,2,[0,4],'w',['Cell wall','Photosynthesis'],'Life on Earth is at least 3.5 billion years old, and for most of that time it was single cells.'],
 ['complex','Complex cells','cell',3,3,[1,0],'w',['Nucleus','Mitochondria'],'The power stations in your cells descend from bacteria that once lived on their own.'],
 ['sponge','Sponges','complex',4,2,[0,4],'w',['Filter feeding','Reef'],'Among the oldest animals. They have no brain, no nerves and no stomach.'],
 ['jelly','Jellyfish','sponge',5,1,[3,4],'w',['Stinging cells','Nerve net'],'They have pulsed through the seas for over 500 million years, without a brain.'],
 ['trilo','Trilobites','jelly',5.6,3,[1,0],'w',['Armour','Compound eyes'],'Their eyes had lenses of the mineral calcite. They lasted about 270 million years.'],
 ['worm','Flatworms','jelly',6,1,[3,4],'w',['Front end','Simple brain'],'Some can regrow a whole body, head included, from a small piece.'],
 ['plant','Green plants','complex',6.5,4,[0,1],'l',['Roots','Flowers'],'Plants moved onto land around 470 million years ago. Flowers came much later.'],
 ['fish','Fish','worm',7,2,[0,4],'w',['Backbone','Jaws'],'The first animals with a backbone. Every land animal with bones descends from them.'],
 ['shark','Sharks','fish',7.6,3,[1,0],'w',['Endless teeth','Electric sense'],'Sharks are older than trees.'],
 ['tetra','Four-legged animals','fish',8,1,[3,4],'l',['Lungs','Strong limbs'],'Around 370 million years ago, fish with sturdy fins began to walk.'],
 ['insect','Insects','trilo',8.5,4,[1,0],'a',['Wings','Metamorphosis'],'Insects were the first animals to fly. More than a million species have been named.'],
 ['reptile','Reptiles','tetra',9,2,[0,4],'l',['Scales','Shelled eggs'],'Eggs with a shell or tough skin let animals leave the water for good.'],
 ['dino','Dinosaurs','reptile',9.6,3,[1,0],'l',['Hollow bones','Feathers'],'They ruled the land for more than 130 million years. Opens the Dinosaur Valley.'],
 ['bird','Birds','dino',10.2,3,[1,4],'a',['Flight','Song'],'Birds are living dinosaurs.'],
 ['mammal','Mammals','reptile',10,1,[3,4],'l',['Fur','Milk'],'Early mammals were mostly small. After the asteroid they spread over the whole planet.'],
 ['whale','Whales','mammal',10.7,3,[1,0],'w',['Blowhole','Whale song'],'Their ancestors walked on land. The blue whale is the largest animal known.'],
 ['ape','Great apes','mammal',11,2,[0,4],'l',['Grasping hands','Tools'],'Chimpanzees are our closest living relatives, together with bonobos.'],
 ['human','Humans','ape',12,2,[0,4],'l',['Fire','Language'],'Our species is about 300,000 years old. Humans can found the first tribe.'],
];
const MIND = [
 ['tribe','Stone Age tribe','human',0,1,[3,4],'c',['Cave art','Hunting'],'Stone tools are over 3 million years old, much older than our own species.'],
 ['farm','First farms','tribe',1,2,[0,4],'c',['Grain store','Plough'],'Farming began about 12,000 years ago, in several places independently.'],
 ['town','Walled city','farm',2,3,[1,0],'c',['Writing','Bronze'],'The oldest writing we know was largely used to keep accounts.'],
 ['print','Age of print','town',3,1,[3,4],'c',['Universities','Telescope'],'Printing with movable type was used in China centuries before Gutenberg.'],
 ['steam','Steam factory','print',4,2,[0,4],'c',['Railways','Steel'],'Steam engines first pumped water out of mines.'],
 ['grid','Power grid','steam',5,3,[1,0],'c',['Radio','Antibiotics'],'The first public power stations opened in the 1880s.'],
 ['chip','Computers','grid',6,1,[3,4],'c',['Transistor','Moon landing'],'A phone today is far faster than the computers that guided the Moon landings.'],
 ['web','World network','chip',7,2,[0,4],'s',['Satellites','Open knowledge'],'The World Wide Web was invented at CERN in 1989.'],
 ['ai','Thinking machines','web',8,3,[1,0],'l',['Neural networks','Robots'],'Artificial neurons were first described in 1943.'],
 ['mars','Mars colony','ai',9,2,[0,4],'s',['Greenhouses','Fusion drive'],'Not built yet. A day on Mars lasts about 24 hours and 39 minutes.'],
];
const R2 = x => { const p = 10 ** Math.floor(Math.log10(x) - 1); return Math.round(x / p) * p; };
const mk = out => ([id, name, par, k, col, uc, hab, ups, fact]) => ({ id, name, par, col, uc, hab, ups, fact, out,
  cur: id === 'tribe' ? 'e' : out, base: id === 'tribe' ? R2(12 * 9.5 ** 12.4) : R2((out === 'e' ? 12 : 20) * 9.5 ** k), rate: R2((out === 'e' ? .4 : .3) * 6.9 ** k) });
const GENS = [...LIFE.map(mk('e')), ...MIND.map(mk('i'))], G = Object.fromEntries(GENS.map(g => [g.id, g]));
const UPS = GENS.flatMap(g => g.ups.map((name, n) => ({ id: g.id + n, g: g.id, n, name, mul: n ? 4 : 2, cur: g.cur, cost: R2(g.base * [12, 400][n]) })));
// Science: paid with ideas, speeds up all life.
const SCI = [['sci0', 'Medicine', 'farm', 400, 3], ['sci1', 'Evolution theory', 'print', 9e4, 4], ['sci2', 'Genetics', 'grid', 1e7, 5], ['sci3', 'Gene editing', 'web', 1.2e9, 6]]
  .map(([id, name, g, cost, mul]) => ({ id, name, g, cost, mul, cur: 'i', sci: true }));
const U = Object.fromEntries([...UPS, ...SCI].map(u => [u.id, u]));
const SING = { id: 'sing', name: 'The Singularity', e: 4e15, i: 1.5e11 };
const ENGINE = [
 ['tap1', 'Firm touch', 2, 'Taps are 5 times stronger'], ['sp1', 'Faster clock', 5, 'Everything runs 2 times faster'],
 ['off', 'Night shift', 8, 'Earn for up to 72 hours while away, not 24'], ['seed', 'Warm start', 15, 'Begin every run with 10 of the first five life forms'],
 ['cheap', 'Fine-tuned constants', 30, 'All life and ages cost 25% less'], ['dino', 'Lush valley', 60, 'The Dinosaur Valley makes 3 times more fossils'],
 ['star', 'Stellar forge', 75, 'Space makes 3 times more stardust'], ['sp2', 'Parallel worlds', 90, 'Everything runs 3 times faster'], ['life', 'Richer oceans', 200, '5 times more entropy'], ['mind', 'Curious minds', 200, '5 times more ideas'],
 ['tap2', 'Creator’s hand', 400, 'Taps are 10 times stronger'], ['sp3', 'Quantum core', 1000, 'Everything runs 5 times faster'], ['sp4', 'Pocket universe', 8000, 'Everything runs 10 times faster'],
].map(([id, name, cost, txt]) => ({ id, name, cost, txt }));
const DINOS = [
 ['Eoraptor', 'About 230 million years old, one of the earliest dinosaurs, and as light as a dog.'], ['Stegosaurus', 'The plates on its back may have been for show or for heat. Its brain was tiny.'],
 ['Triceratops', 'Three horns and a skull over two metres long.'], ['Brachiosaurus', 'Its front legs were longer than its back legs, so it stood like a giraffe.'],
 ['Pteranodon', 'A flying reptile, not a dinosaur, with wings up to about 7 metres across.'], ['Ankylosaurus', 'Armoured all over, with a bone club at the end of its tail.'], ['Tyrannosaurus', 'It lived closer in time to us than to Stegosaurus.'],
];
const STARS = [['Nebula', 'A cloud of gas and dust, light years across, where stars are born.'], ['Rocky planet', 'Dust grains stick together, then pebbles, then whole worlds.'], ['Yellow star', 'Our Sun is one. It turns about 600 million tonnes of hydrogen into helium every second.'],
 ['Gas giant', 'Jupiter has more mass than all the other planets of the Solar System together.'], ['Red giant', 'In about 5 billion years the Sun will swell into one.'], ['Neutron star', 'More mass than the Sun, squeezed into a ball the size of a city.'], ['Black hole', 'Gravity so strong that not even light escapes. The first picture of one came out in 2019.'], ['Spiral galaxy', 'The Milky Way holds at least 100 billion stars.']];
// A different exploration every week, by turns.
const EVENTS = [
 { id: 'f', name: 'Kingdom of fungi', cur: 'toadstools', list: [['Mould', 'Penicillin was discovered in 1928, when mould got into a lab dish.'], ['Toadstool', 'The mushroom is only the fruit. Most of a fungus is a hidden web of threads.'], ['Lichen', 'A partnership: a fungus gives shelter, an alga or bacterium makes the food.'], ['Glowing mushroom', 'Dozens of species glow green in the dark.']] },
 { id: 'c', name: 'The ice age', cur: 'frost', list: [['Snow hare', 'Its coat turns white for the winter.'], ['Giant deer', 'Its antlers could span more than 3 metres.'], ['Sabre-toothed cat', 'Its canine teeth were up to 28 centimetres long.'], ['Woolly mammoth', 'The last ones lived on Wrangel Island about 4,000 years ago, after the Great Pyramid was built.']] },
 { id: 's', name: 'Into the deep sea', cur: 'nutrients', list: [['Hot vent', 'Discovered in 1977. Life there runs on chemicals, not on sunlight.'], ['Tube worms', 'Adults have no mouth and no gut. Bacteria inside them make their food.'], ['Anglerfish', 'The light on its lure is made by bacteria.'], ['Giant squid', 'Its eyes are among the largest of any animal, about as wide as a dinner plate.']] }];
const zl = (a, id, c0, cg, r0, rg) => a.map(([name, fact], k) => ({ name, fact, k, art: id + k, base: R2(c0 * cg ** k), rate: R2(r0 * rg ** k) }));
EVENTS.forEach(e => e.list = zl(e.list, e.id, 10, 12, .5, 7));
const weekOf = t => Math.floor((t / 864e5 + 3) / 7), eventOf = s => EVENTS[s.evt.wk % EVENTS.length];
const EV_STEPS = [1e3, 3e4, 1e6, 3e7, 1e9, 2e10];
// Three side worlds with the same rules: val = valley, sp = space, evt = this week's exploration.
const ZONES = {
  val: { cur: 'fossils', trait: 'mutagen', list: () => zDino, start: 10, pct: 2, goal: r => 2e4 * 5 ** r, open: s => n(s, 'dino') > 0 || s.val.tot > 0, mul: s => s.eng.dino ? 3 : 1 },
  sp: { cur: 'stardust', trait: 'dark matter', list: () => zStar, start: 50, pct: 3, goal: r => 1e5 * 6 ** r, open: s => n(s, 'mars') > 0 || s.ever || s.sp.tot > 0, mul: s => s.eng.star ? 3 : 1 },
  evt: { cur: 'points', list: s => eventOf(s).list, start: 10, pct: 0, goal: () => Infinity, open: s => n(s, 'cell') > 0 || s.runs > 0, mul: () => 1 } };
const zDino = zl(DINOS, 'd', 10, 9, .6, 6), zStar = zl(STARS, 'x', 50, 10, 1, 6.3);
const GROW = 1.15;

const zone = m => ({ m, tot: 0, own: [], rank: 0, cards: [], t: 0 });
const fresh = () => ({ v: 1, e: 0, i: 0, runE: 0, own: {}, up: {}, meta: 0, metaAll: 0, runs: 0, eng: {}, sing: false, ever: false, played: 0, last: Date.now(), taps: 0, snd: true, auto: { on: false, grow: true, ups: true, val: true, eng: true, nano: true }, val: zone(10), sp: zone(50), evt: { ...zone(10), wk: weekOf(Date.now()), step: 0 },
  gem: 10, boost: 0, ffAt: 0, star: 0, nano: { until: 0, ready: 0 }, day: { k: '', n: 0 }, ach: {}, geo: 0, look: 'sea', looks: { sea: 1 }, music: false });
const n = (s, id) => s.own[id] || 0;
const speed = s => (1 + .05 * s.metaAll) * (1 + .02 * s.val.rank) * (1 + .03 * s.sp.rank) * (s.last < s.boost ? 2 : 1) * (s.last < s.star ? 10 : 1) * (s.eng.sp1 ? 2 : 1) * (s.eng.sp2 ? 3 : 1) * (s.eng.sp3 ? 5 : 1) * (s.eng.sp4 ? 10 : 1);
const one = (s, g) => { let r = g.rate * speed(s); if (s.up[g.id + 0]) r *= 2; if (s.up[g.id + 1]) r *= 4;
  if (g.out === 'e') { for (const c of SCI) if (s.up[c.id]) r *= c.mul; if (s.eng.life) r *= 5; } else if (s.eng.mind) r *= 5; return r; };
const rates = s => { const r = { e: 0, i: 0 }; for (const g of GENS) if (n(s, g.id)) r[g.out] += n(s, g.id) * one(s, g); return r; };
const tapGain = (s, r = rates(s)) => { const m = (s.eng.tap1 ? 5 : 1) * (s.eng.tap2 ? 10 : 1); return { e: (1 + r.e * .03) * m, i: r.i * .03 * m }; };
const price = (s, g, q = 1, have = n(s, g.id)) => g.base * (s.eng.cheap && g.id ? .75 : 1) * GROW ** have * (GROW ** q - 1) / (GROW - 1);
const most = (money, unit) => Math.max(0, Math.floor(Math.log(money * (GROW - 1) / unit + 1) / Math.log(GROW)));
const open = (s, g) => !g.par || n(s, g.par) > 0;
const upOpen = (s, u) => !s.up[u.id] && n(s, u.g) > 0 && (!u.n || !!s.up[u.g + 0]);
const singOpen = s => n(s, 'mars') > 0;
function buy(s, g, q) { const c = price(s, g, q); if (q < 1 || !open(s, g) || s[g.cur] < c) return false; s[g.cur] -= c; s.own[g.id] = n(s, g.id) + q; return true; }
function buyUp(s, u) { if (!upOpen(s, u) || s[u.cur] < u.cost) return false; s[u.cur] -= u.cost; s.up[u.id] = 1; return true; }
function buySing(s) { if (s.sing || !singOpen(s) || s.e < SING.e || s.i < SING.i) return false; s.e -= SING.e; s.i -= SING.i; s.sing = s.ever = true; return true; }
const gain = s => s.ever ? Math.floor(12 * (s.runE / 1e16) ** .22) : 0;
function reboot(s) { const g = gain(s); if (g < 1) return 0; s.meta += g; s.metaAll += g; s.runs++; Object.assign(s, { e: 0, i: 0, runE: 0, own: {}, up: {}, sing: false });
  if (s.eng.seed) for (const x of LIFE.slice(0, 5)) s.own[x[0]] = 10; return g; }
function buyEng(s, x) { if (s.eng[x.id] || s.meta < x.cost) return false; s.meta -= x.cost; s.eng[x.id] = 1; return true; }
// Side worlds
const zOpen = (s, z) => ZONES[z].open(s), dOpen = (s, z, d) => (z === 'evt' || s[z].rank >= d.k - 1) && (!d.k || s[z].own[d.k - 1] > 0);
const dOne = (s, z, d) => d.rate * (1 + .5 * (s[z].cards[d.k] || 0)) * ZONES[z].mul(s) * (s.last < s.boost ? 2 : 1);
const dRate = (s, z) => ZONES[z].list(s).reduce((a, d) => a + (s[z].own[d.k] || 0) * dOne(s, z, d), 0);
const dGoal = (s, z) => ZONES[z].goal(s[z].rank), dPrice = (s, z, d, q = 1) => price({ eng: {}, own: {} }, d, q, s[z].own[d.k] || 0);
function buyIn(s, z, d, q) { const c = dPrice(s, z, d, q); if (q < 1 || !dOpen(s, z, d) || s[z].m < c) return false; s[z].m -= c; s[z].own[d.k] = (s[z].own[d.k] || 0) + q; return true; }
// Traits last through every restart: mutagen in the valley, dark matter in space. cards[k] = trait level.
const TPACK = 45, tPrice = (s, z, d) => 5 * ((s[z].cards[d.k] || 0) + 1), tOpen = (s, z, d) => !!ZONES[z].trait && s[z].rank >= d.k - 1;
function buyTrait(s, z, d) { const c = tPrice(s, z, d); if (!tOpen(s, z, d) || s[z].t < c) return false; s[z].t -= c; s[z].cards[d.k] = (s[z].cards[d.k] || 0) + 1; return true; }
const tGain = (s, z) => 15 + 5 * s[z].rank;
function restart(s, z) { const v = s[z]; if (v.tot < dGoal(s, z)) return 0; const g = tGain(s, z); v.rank++; v.t += g; v.m = ZONES[z].start; v.tot = 1e-9; v.own = []; return g; }
function zEarn(s, z, m) { s[z].m += m; s[z].tot += m; if (z === 'evt') while (s.evt.step < EV_STEPS.length && s.evt.tot >= EV_STEPS[s.evt.step]) { s.evt.step++; s.gem += 5; } }
function week(s, now) { const w = weekOf(now); if (s.evt.wk !== w) s.evt = { ...zone(10), wk: w, step: 0 }; }
// Extras: gem = darwinium. It is only ever earned by playing.
const NANO = 600, NANO_WAIT = 3600, BOTS = 10;
function nano(s, now) { if (now < s.nano.ready) return false; s.nano = { until: now + NANO * 1e3, ready: now + NANO_WAIT * 1e3 }; return true; }
const FAST = 600, FAST_WAIT = 1800, STAR = 30; // free double speed for 10 minutes every half hour; a caught shooting star: ten times for 30 seconds
function fast(s, now) { if (now < s.ffAt) return false; s.boost = Math.max(now, s.boost) + FAST * 1e3; s.ffAt = now + FAST_WAIT * 1e3; return true; }
function burst(s, sec) { const r = rates(s); s.e += r.e * sec; s.runE += r.e * sec; s.i += r.i * sec; for (const z in ZONES) if (zOpen(s, z)) zEarn(s, z, dRate(s, z) * sec); return r.e * sec; }
const DAILY = [5, 5, 10, 5, 10, 10, 25], dayKey = d => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
function daily(s, d = new Date()) { if (s.day.k === dayKey(d)) return 0; const g = DAILY[s.day.n % 7]; s.day = { k: dayKey(d), n: s.day.n + 1 }; s.gem += g; return g; }
const SHOP = [['t1', 'Time jump, 1 hour', 10, 'One hour of everything at once'], ['t8', 'Time jump, 8 hours', 50, 'A whole night at once'], ['x2', 'Double earnings', 15, 'Everything twice as fast for 4 hours'], ['bots', 'Recharge nanobots', 5, 'Ready again right away'], ['cv', 'Mutagen, 45', 20, 'For the traits of your dinosaurs'], ['cs', 'Dark matter, 45', 20, 'For the traits of your stars']].map(([id, name, cost, txt]) => ({ id, name, cost, txt }));
const shopOk = (s, x, now) => s.gem >= x.cost && (x.id !== 'bots' || now < s.nano.ready) && (x.id !== 'cv' || zOpen(s, 'val')) && (x.id !== 'cs' || zOpen(s, 'sp'));
function shop(s, x, now) { if (!shopOk(s, x, now)) return false; s.gem -= x.cost; if (x.id === 't1') burst(s, 3600); else if (x.id === 't8') burst(s, 28800); else if (x.id === 'x2') s.boost = Math.max(now, s.boost) + 4 * 3600e3; else if (x.id === 'bots') s.nano.ready = 0; else s[x.id === 'cv' ? 'val' : 'sp'].t += TPACK; return true; }
function geode(s, now, x = Math.random()) { s.geo++; if (x < .5) { const g = burst(s, 900); return `15 minutes of income: +${fmt(g)} entropy`; } if (x < .8) { s.gem += 3; return '+3 darwinium'; } if (x < .9 && now < s.nano.ready) { s.nano.ready = 0; return 'Nanobots recharged'; }
  const z = zOpen(s, 'sp') && x > .95 ? 'sp' : zOpen(s, 'val') ? 'val' : null; if (!z) { s.gem += 2; return '+2 darwinium'; } s[z].t += 15; return `+15 ${ZONES[z].trait}`; }
const MILES = [10, 50, 100, 200], ACHS = [...GENS.map(g => [g.id, g.name, s => n(s, g.id), MILES]), ['taps', 'Taps', s => s.taps, [100, 1e3, 1e4, 1e5]], ['ups', 'Upgrades owned at once', s => Object.keys(s.up).length, [5, 20, 40, 60]], ['runs', 'Reboots', s => s.runs, [1, 3, 10, 30]], ['meta', 'Metabits earned', s => s.metaAll, [50, 250, 1e3, 1e4]],
  ['val', 'Valley rank', s => s.val.rank, [1, 5, 10, 20]], ['sp', 'Space rank', s => s.sp.rank, [1, 5, 10, 20]], ['geo', 'Geodes cracked', s => s.geo, [1, 10, 50, 200]], ['day', 'Daily gifts', s => s.day.n, [1, 7, 30, 100]]].map(([id, name, val, t]) => ({ id, name, val, t }));
function achieve(s) { const got = []; for (const a of ACHS) while ((s.ach[a.id] || 0) < 4 && a.val(s) >= a.t[s.ach[a.id] || 0]) { const k = s.ach[a.id] = (s.ach[a.id] || 0) + 1; if (k === 4) s.gem += 10; else burst(s, 60); got.push([a, k]); } return got; }
const achDone = s => Object.values(s.ach).reduce((a, b) => a + b, 0);
const LOOKS = { sea: ['Blue ocean', 0], coral: ['Coral lagoon', 30], night: ['Midnight glow', 30], candy: ['Candy sea', 30] };
function buyLook(s, k) { if (!s.looks[k]) { if (s.gem < LOOKS[k][1]) return false; s.gem -= LOOKS[k][1]; s.looks[k] = 1; } s.look = k; return true; }

function earn(s, sec) { const r = rates(s); if (s.last < s.nano.until) { const t = tapGain(s, r); r.e += t.e * BOTS; r.i += t.i * BOTS; } s.e += r.e * sec; s.runE += r.e * sec; s.i += r.i * sec; for (const z in ZONES) if (zOpen(s, z)) zEarn(s, z, dRate(s, z) * sec); return r; }
// AUTO: buys whatever pays back soonest. It only saves up for something better if that takes under SAVE seconds.
const SAVE = 90; let autoNext = null; // autoNext: what it is waiting for, shown in the mission bar
// The Singularity and the reboot stay manual.
function autoStep(s, max = 25) {
  if (!s.auto.on) return 0; let done = 0; const a = s.auto;
  if (a.grow && !rates(s).e && !n(s, 'amino')) s.e = Math.max(s.e, price(s, G.amino)); // nothing earns yet: found the first life, or AUTO would wait forever
  while (done < max) {
    const r = rates(s); let best = null, bv = 0, soon = null;
    const look = (act, cost, cur, inc, x) => { const wait = Math.max(0, cost - s[cur]) / (r[cur] + 1e-9); if (!soon || wait < soon.wait) soon = { wait, cost, cur, x }; if (wait > SAVE) return; const v = inc / cost / (1 + wait / 60); if (v > bv) { bv = v; best = { act, cost, cur, x }; } };
    if (a.grow) for (const g of GENS) if (open(s, g)) { const c = price(s, g), first = !n(s, g.id); if (g.cur !== g.out) { if (first || c < s.e * .02) look(() => buy(s, g, 1), c, 'e', first ? 1e300 : c * 1e-9, g); } else look(() => buy(s, g, 1), c, g.cur, one(s, g) * (first ? 6 : 1), g); }
    if (a.ups) for (const u of Object.values(U)) if (upOpen(s, u)) { if (u.sci) { if (s.i >= u.cost) look(() => buyUp(s, u), u.cost, 'i', 1e290, u); } else { const g = G[u.g]; look(() => buyUp(s, u), u.cost, u.cur, n(s, g.id) * one(s, g) * (u.mul - 1), u); } }
    if (best && s[best.cur] >= best.cost) { best.act(); done++; continue; }
    autoNext = best || soon;
    // While saving, still buy what pays itself back before the target is reached, and spend small change.
    const left = best ? (best.cost - s[best.cur]) / (r[best.cur] + 1e-9) : 0;
    const g = a.grow && GENS.filter(g => { const c = price(s, g); return open(s, g) && g.cur === g.out && (c <= s[g.cur] * .05 || (c <= s[g.cur] && c / one(s, g) < left / 2)); }).pop(); if (!g) break; buy(s, g, 1); done++;
  }
  if (a.val) for (const z in ZONES) if (zOpen(s, z)) { for (let k = 0; k < max; k++) { const d = ZONES[z].list(s).filter(d => dOpen(s, z, d)).sort((x, y) => dOne(s, z, y) / dPrice(s, z, y) - dOne(s, z, x) / dPrice(s, z, x)).find(d => dPrice(s, z, d) <= s[z].m); if (!d) break; buyIn(s, z, d, 1); done++; } if (restart(s, z)) done++;
    for (let d; ZONES[z].trait && (d = ZONES[z].list(s).filter(d => tOpen(s, z, d)).sort((x, y) => tPrice(s, z, x) - tPrice(s, z, y) || y.k - x.k)[0]) && buyTrait(s, z, d);) done++; }
  if (a.nano) { if (nano(s, s.last)) done++; if (fast(s, s.last)) done++; }
  if (a.eng) for (const x of ENGINE) if (!s.eng[x.id]) { if (buyEng(s, x)) done++; else break; }
  return done;
}
function away(s, now) {
  const from = s.last, sec = Math.min(Math.max(0, (now - from) / 1000), (s.eng.off ? 72 : 24) * 3600); if (sec < 60) { s.last = now; earn(s, sec); week(s, now); return null; }
  s.star = 0; // or it would count for the whole time away
  const own = () => Object.values(s.own).reduce((a, b) => a + b, 0), had = own(), g = { sec, e: 0, i: 0, z: {}, bought: 0 }, steps = s.auto.on || s.boost > from || s.nano.until > from ? 240 : 1;
  for (let k = 0; k < steps; k++) { s.last = from + sec * 1e3 * k / steps; const b = {}; for (const z in ZONES) b[z] = s[z].tot; const r = earn(s, sec / steps); g.e += r.e * sec / steps; g.i += r.i * sec / steps; for (const z in ZONES) g.z[z] = (g.z[z] || 0) + s[z].tot - b[z]; autoStep(s, 60); }
  s.last = now; week(s, now); g.bought = own() - had; return g; }
function tap(s) { const g = tapGain(s); s.e += g.e; s.runE += g.e; s.i += g.i; s.taps++; return g; }
function tapIn(s, z) { const m = 1 + dRate(s, z) * .05; zEarn(s, z, m); return m; }
const SUF = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
function fmt(x) { if (x < 1000) return x < 10 && x % 1 > .04 ? x.toFixed(1) : String(Math.floor(x + 1e-9)); let k = Math.floor(Math.log10(x) / 3 + 1e-9); if (k >= SUF.length) return x.toExponential(2).replace('+', '');
  let v = x / 1000 ** k; if (v >= 999.5) { v = 1; k++; } return (v < 9.995 ? v.toFixed(2) : v < 99.95 ? v.toFixed(1) : v.toFixed(0)) + ' ' + SUF[k]; }
