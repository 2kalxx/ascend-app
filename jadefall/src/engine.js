// Jadefall rules without any drawing. Every system's strength is a share of the battle power (BP) expected at some level.
const CURVE = [[1, 544], [10, 1812], [30, 6554], [50, 16347], [70, 24828], [100, 45000], [130, 95000], [170, 2e5], [233, 5.1e5], [300, 1.2e6], [400, 4e6]];
const expBP = l => { if (l <= 0) return 0; if (l < 1) return 544 * l; let k = 1; while (k < CURVE.length - 1 && CURVE[k][0] < l) k++; const [a, x] = CURVE[k - 1], [b, y] = CURVE[k]; return x * Math.pow(y / x, (l - a) / (b - a)); };
const U = l => expBP(l) / 544, T = l => Math.round(100 * U(l));
const SK = (n, kind, mult, cd, r, d) => ({ n, kind, mult, cd, r, d });
const CLASSES = [
  { id: 'sword', n: 'Swordsman', c: '#8f7bff', w: 'sword', range: 2.6, d: 'Fast blade work and wide sword waves.', sk: [SK('Rolling Thunder', 'cone', 2.2, 5, 5, 'A sweeping arc in front of you'), SK('Falling Star', 'leap', 2.8, 8, 4, 'Leap onto the enemies and strike the ground'), SK('Sword Rain', 'rain', 4, 14, 6, 'Blades fall from the sky'), SK('Thousand Edges', 'spin', 5, 20, 5.5, 'Spin through everything near you')] },
  { id: 'archer', n: 'Archer', c: '#ff5d4a', w: 'bow', range: 8, d: 'Keeps a distance and pierces whole groups.', sk: [SK('Piercing Shot', 'line', 2.2, 5, 9, 'An arrow that passes through a line'), SK('Scatter Shot', 'cone', 2.5, 8, 8, 'A fan of arrows'), SK('Arrow Storm', 'rain', 4, 14, 6.5, 'Arrows rain on an area'), SK('Phoenix Arrow', 'line', 5.6, 20, 12, 'A burning bird crosses the field')] },
  { id: 'monkey', n: 'Monkey King', c: '#ffc23d', w: 'staff', range: 3, d: 'Quick staff blows with strong crowd control.', sk: [SK('Shadow Staff', 'cone', 2.2, 5, 5, 'Rapid thrusts that end in a golden spin'), SK('Cloud Leap', 'leap', 2.9, 8, 4.4, 'High leap and an overhead slam'), SK('Heavenly Pillar', 'line', 4.2, 14, 9, 'The staff grows into a giant golden pillar'), SK('Great Sage', 'spin', 5, 20, 6, 'Whirl like a storm')] },
  { id: 'fighter', n: 'Fighter', c: '#ff8a3d', w: 'spear', range: 3, d: 'Spear fighter with heavy shockwaves.', sk: [SK('Tiger Sweep', 'cone', 2.3, 5, 4.8, 'A roaring spear sweep'), SK('Quake Spear', 'circle', 2.7, 8, 5, 'Shakes the ground around you'), SK('Dragon Dive', 'leap', 4.2, 14, 5, 'A flying strike with a blast'), SK('Hundred Spears', 'spin', 5.2, 20, 5, 'A storm of blows')] },
  { id: 'saint', n: 'Saint', c: '#58d6ff', w: 'sword', range: 7, d: 'Commands a circle of flying swords.', sk: [SK('Flying Swords', 'cone', 2.2, 5, 7, 'Swords fly out in a fan'), SK('Light Seal', 'circle', 2.6, 8, 6, 'A seal of light bursts around you'), SK('Sword Judgement', 'rain', 4, 14, 6.5, 'Giant swords fall on an area'), SK('Sword Wheel', 'spin', 5.2, 20, 7, 'All swords circle around you')] },
  { id: 'monk', n: 'Ksiti Monk', c: '#ffd98a', w: 'staff', range: 3.2, d: 'Slow, hard blows and golden bells.', sk: [SK('Temple Bell', 'circle', 2.5, 5, 5, 'A golden bell rings out'), SK('Mighty Thrust', 'line', 2.8, 8, 7, 'A long thrust of the staff'), SK('Buddha Palm', 'rain', 4.3, 14, 6, 'A giant palm comes down'), SK('Arhat Wheel', 'spin', 5.2, 20, 6, 'Prayer beads circle and crush')] },
  { id: 'fox', n: 'Gumiho', c: '#ff7ac8', w: 'umbrella', range: 7, d: 'Fox fire and charming spirits.', sk: [SK('Fox Fire', 'line', 2.2, 5, 9, 'A blue flame flies ahead'), SK('Umbrella Dance', 'circle', 2.7, 8, 5.5, 'A spinning umbrella full of petals'), SK('Spirit Rain', 'rain', 4, 14, 6.5, 'Spirits dive from the sky'), SK('Nine Tails', 'spin', 5.2, 20, 6.5, 'All nine tails burn')] }];
const SK_LV = [6, 10, 28, 34], PASSIVE_LV = 45;
const SLOTS = ['Weapon', 'Helmet', 'Armor', 'Belt', 'Gauntlets', 'Boots', 'Necklace', 'Ring', 'Bracelet', 'Earrings'];
// gear rarities: colour, power, number of random bonuses. New ones only at the end, saves store the index.
const Q = [{ n: 'Common', c: '#58d07a', m: .7, b: 0 }, { n: 'Rare', c: '#4aa8ff', m: .85, b: 1 }, { n: 'Epic', c: '#b978ff', m: 1, b: 2 }, { n: 'Legendary', c: '#ffc23d', m: 1.2, b: 3 }, { n: 'Mythic', c: '#ff5a4a', m: 1.5, b: 4 }, { n: 'Divine', c: '#7ff5ff', m: 1.9, b: 5 }];
const BONUS = { atk: ['Attack', .012], hp: ['Health', .012], def: ['Defense', .012], crit: ['Critical', .003] }, SETB = [[3, .03], [6, .06], [10, .1]]; // set: worn pieces that are Legendary or better, share of all stats
const roll = (it, r = Math.random) => { it.b = Array.from({ length: Q[it.q].b }, () => [Object.keys(BONUS)[Math.floor(r() * 4)], Math.round((.6 + r() * .8) * 100) / 100]); return it; };
// artifacts: two sets of three. The weakest piece of a set decides its bonus.
const ARTS = ['Moon Mirror', 'White Lotus', 'Silent Bell', 'Ember Bowl', 'Thunder Gong', 'Dragon Orb'], ARTSET = ['Set of Stillness', 'Set of the Storm'], ARTB = [[1, .01], [10, .025], [20, .04]], ART_TOP = 20;
const artSets = s => [0, 3].map(k => { const n = Math.min(...s.arts.slice(k, k + 3)); return { n, v: ARTB.reduce((a, [l, v]) => n >= l ? v : a, 0) }; }), artCost = l => 6 + l * 3;
function artUp(s, k) { if (!open(s, 'art') || !(s.arts[k] < ART_TOP) || s.mats.art < artCost(s.arts[k])) return false; s.mats.art -= artCost(s.arts[k]); s.arts[k]++; return true; }
const setOf = s => { const n = s.gear.filter(g => g && g.q >= 3).length; return { n, v: SETB.reduce((a, [k, v]) => n >= k ? v : a, 0) }; };
const SETS = ['Wanderer', 'Bamboo', 'Longwind', 'Orchid', 'Solar', 'Seven-star', 'Skyfire', 'Moonlit', 'Dragonscale', 'Celestial'];
const W = { atk: [.7, .15, .15], hp: [.15, .7, .15], def: [.2, .2, .6], all: [.37, .37, .26] };
const SLOTW = ['atk', 'hp', 'def', 'hp', 'atk', 'def', 'hp', 'atk', 'atk', 'hp'];
const GROW = {
  mount: { n: 'Mount', lv: 14, eq: 15, sh: .07, w: 'hp', mat: 'Mount Stone', ranks: ['White Horse', 'Shadow Steed', 'Sacred Unicorn', 'Frost Wolf', 'Flame Drake', 'Storm Dragon'] },
  pet: { n: 'Pet', lv: 22, eq: 20, sh: .06, w: 'atk', mat: 'Pet Stone', ranks: ['Soul Fox', 'Moon Fox', 'Blossom Unicorn', 'Jade Drake', 'Fairy Drake', 'Star Drake'] },
  wing: { n: 'Wings', lv: 50, eq: 45, sh: .07, w: 'all', mat: 'Wing Feather', ranks: ['Icy Wings', 'Royal Wings', 'Wind Wings', 'Ember Wings', 'Lotus Wings', 'Heaven Wings'] },
  blade: { n: 'Divine Weapon', lv: 60, eq: 55, sh: .05, w: 'atk', mat: 'Divine Essence', ranks: ['Iron Soul', 'Lightning Rider', 'Moon Eater', 'Sun Breaker', 'Void Song', 'Heaven Splitter'] },
  halo: { n: 'Halo', lv: 120, eq: 100, sh: .04, w: 'def', mat: 'Halo Shard', ranks: ['Dawn Halo', 'Lotus Halo', 'Yin-Yang Halo', 'Dragon Halo', 'Star Halo', 'Heaven Halo'] } };
const GK = Object.keys(GROW), RANK_MAX = 14;
const UNLOCK = { mount: 14, pet: 22, enh: 26, gem: 40, wing: 50, clan: 55, blade: 60, inst: 65, awake: 70, gi: 72, mer: 75, arena: 80, art: 85, boss: 90, rune: 95, bf: 100, war: 105, nest: 110, halo: 120, esc: 135 };
const UNLOCK_N = { enh: 'Gear Enhancement', gem: 'Gems', clan: 'Clan', inst: 'Instances', awake: 'Awakening', mer: 'Meridians', arena: 'Arena', art: 'Artifacts', boss: 'World Bosses', rune: 'Rune Tower', bf: 'Battlefield', war: 'Clan War', nest: 'Dragon Nest', esc: 'Escort' };
const CHANNELS = ['Lung', 'Large Intestine', 'Stomach', 'Spleen', 'Heart', 'Small Intestine', 'Bladder', 'Kidney', 'Pericardium', 'Triple Burner', 'Gallbladder', 'Liver'];
const CH = [
  { lv: 1, n: 'Blossom Peak', th: 'sakura', mobs: [['Grey Bandit', 'human'], ['Stray Wolf', 'beast'], ['Cult Novice', 'cultist']], boss: ['Kuan the Mad Blade', 'human'], npc: ['Lin Yue', 'Old Beggar Tao'], story: ['The peak is quiet again, but bandits hold the lower path. Can you still lift a blade?', 'These men wear a black lotus. No bandit wears that.', 'The wolves ran from something in the valley. Clear the way.', 'A cult is gathering where the blossoms fall. Break their camp.', 'Kuan sold our mountain for a sword. Take both back.'] },
  { lv: 30, n: 'Mount Duskrock', th: 'dusk', mobs: [['Cult Guard', 'cultist'], ['Duskrock Troll', 'ape'], ['Stone Sentinel', 'golem']], boss: ['Yi Ran, Demon Monk', 'monk'], npc: ['Ye Xuan', 'Zhao the Smith'], story: ['The black lotus grows on every wall here. We follow the roots.', 'My forge is cold since the trolls came. Help me and I help you.', 'The statues walk at night. Someone woke them.', 'A monk preaches in the dark. Those who listen do not come home.', 'Yi Ran once taught me to pray. Do not listen, just strike.'] },
  { lv: 65, n: 'Jade Temple', th: 'temple', mobs: [['Temple Remnant', 'monk'], ['Axe Guard', 'human'], ['Paper Spirit', 'ghost']], boss: ['Nan, Keeper of the Sealed Book', 'golem'], npc: ['Abbess Qing', 'Crane Taoist'], story: ['The Sealed Book names the eighth heaven. The cult wants to read it.', 'I flew over the court. Too many axes, too few prayers.', 'Paper spirits guard the stairs. Burn them gently.', 'Your power is awakening. Do not be afraid of what you become.', 'The Keeper obeys the wrong master now. Free him.'] },
  { lv: 100, n: 'Hanging Monastery', th: 'autumn', mobs: [['Demon Scout', 'cultist'], ['Cannon Troll', 'ape'], ['Wine Brawler', 'monk']], boss: ['Bai the Laughing Master', 'human'], npc: ['Xiang Feng', 'Little Ping'], story: ['The bridges are cut. We cross the way heroes do: by jumping.', 'The trolls stole cannons! Real ones!', 'They drink here and they fight here. Mostly they fall off.', 'Bai laughs at everything. He will not laugh at you.', 'One master is left between us and the sea.'] },
  { lv: 135, n: 'Crimson Sea', th: 'blood', mobs: [['Drowned Soldier', 'human'], ['Sea Wraith', 'ghost'], ['Coral Golem', 'golem']], boss: ['Blackweed, Lord of Tides', 'golem'], npc: ['Captain Mu', 'Pearl Diver An'], story: ['The sea turned red the night the lotus bloomed.', 'My crew still marches under the waves. Let them rest.', 'Dive no deeper than your courage.', 'Blackweed pulls the tide on a chain. Cut it.', 'I can see the mountains of ice from here.'] },
  { lv: 170, n: 'Frostwind Pass', th: 'snow', mobs: [['Ice Wolf', 'beast'], ['Frost Cultist', 'cultist'], ['Snow Giant', 'golem']], boss: ['Empress of the White Silence', 'ghost'], npc: ['Hunter Bo', 'Snow Oracle'], story: ['Nothing lives here that does not bite.', 'The cult carries fire to melt the last gate.', 'I dreamed of you. You were taller.', 'She was a queen once. Now she is weather.', 'Behind the storm there is a city on the clouds.'] },
  { lv: 210, n: 'Cloud City', th: 'cloud', mobs: [['Fallen Immortal', 'human'], ['Thunder Hawk', 'beast'], ['Gate Colossus', 'golem']], boss: ['The Black Lotus', 'monk'], npc: ['Star Maiden', 'The Last Immortal'], story: ['Welcome to the eighth heaven. It is falling.', 'Each gate closes a road back.', 'You carry the whole mountain on your shoulders. It suits you.', 'The Lotus has your face. It always wears the face of the hero.', 'Cut the flower, and it grows again. So we cut it again.'] },
  { lv: 250, n: 'Eternal Garden', th: 'eden', mobs: [['Petal Guardian', 'human'], ['Dream Stag', 'beast'], ['Root Titan', 'golem']], boss: ['The First Gardener', 'monk'], npc: ['The Quiet Child', 'Your Old Master'], story: ['You came through the flower. Nobody does that.', 'I died on the mountain. And yet the tea is warm here.', 'He planted the lotus to see what a hero would do.', 'Every world is one of his seeds. He weeds without anger.', 'Finish it. Then plant something better.'] }];
const chapterOf = l => { let k = 0; while (k + 1 < CH.length && l >= CH[k + 1].lv) k++; return k; };
const need = l => Math.round(80 * Math.pow(l, 1.6) * U(l) / 4 + 60);
const questLevels = l => l < 50 ? 1.6 : l < 80 ? 1.1 : l < 100 ? .5 : l < 130 ? .16 : l < 170 ? .06 : l < 233 ? .025 : .012; // how much of a level one quest gives
const questLv = i => Math.floor(1 + i * 1.5);
const day = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() * 10000 + d.getMonth() * 100 + d.getDate(); };

const fresh = (cls = 0, name = 'Hero') => ({ v: 1, cls, name, lv: 1, xp: 0, tael: 500, ingot: 0, qi: 0, qn: 0, cur: -1, chain: 0, gear: SLOTS.map((_, k) => k ? null : { s: 0, t: 1, q: 0 }), bag: [], enh: SLOTS.map(() => 0), gem: SLOTS.map(() => 0),
  grow: {}, mats: { mount: 0, pet: 0, wing: 0, blade: 0, halo: 0, gem: 0, exp: 0, awake: 0, rune: 0, art: 0, dust: 0, star: 0, herb: 0 }, petx: 0, mer: 0, runes: Array(8).fill(0), awake: 0, sk: [0, 0, 0, 0], stage: {}, tower: 0, cart: 0, arena: 1000, bossAt: {}, day: 0, use: {}, act: {}, actGot: [], checkin: 0, checkDay: 0, packs: [], online: 0, onGot: 0, kills: 0, title: 0, tt: -1, look: {}, clan: -1, clanXp: 0, arts: Array(6).fill(0), smeltQ: 2, bagx: 0, x: { night: true, abyss: 0, hard: 0, chest: 0, insp: 0, rush: { wk: 0, best: 0, prev: 0 }, codex: {}, trophy: {}, won: {}, tree: Array(12).fill(0), star: 0, mast: [0, 0, 0, 0], plots: [0, 0, 0, 0, 0, 0], brew: {}, trip: { k: 0, t: 0 }, fish: {}, slot: -1, bond: [0, 0, 0, 0], mate: -1, nem: { wins: 0, wk: 0 }, boon: 0, mail: 0, realms: 0, path: [], st: { best: 0, down: 0, boss: 0, fox: 0, dodge: 0 }, end: 0, seen: 0, o: { mus: 2, sfx: 2, save: false, big: false, left: false, shake: true, nums: true, soft: false, letters: false } }, lost: {}, auto: { battle: true, grow: true, quest: true, next: true, inst: true, craft: true }, snd: true, last: Date.now(), played: 0 });
const mend = s => { // an older or damaged save keeps everything it has and gets the missing parts
  const f = fresh(); const fill = (a, b) => { for (const k in b) if (a[k] === undefined || a[k] === null && b[k] !== null || typeof a[k] !== typeof b[k] && b[k] !== null) a[k] = b[k]; else if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) fill(a[k], b[k]); return a; };
  if (!s || typeof s !== 'object' || !(s.lv >= 1) || !CLASSES[s.cls]) return null; s.lv = Math.min(400, Math.floor(s.lv)); fill(s, f); for (const k of ['gear', 'enh', 'gem', 'runes', 'sk', 'arts']) if (!Array.isArray(s[k]) || s[k].length !== f[k].length) s[k] = f[k]; s.bag = Array.isArray(s.bag) ? s.bag.filter(g => SLOTS[g?.s]) : []; for (const g of [...s.gear, ...s.bag]) if (g) { if (!Q[g.q]) g.q = 0; if (!Array.isArray(g.b)) roll(g); } return s; };

const open = (s, k) => s.lv >= UNLOCK[k];
const itemBP = g => g ? .2 / 10 * expBP(g.t) * Q[g.q].m * 1.35 : 0;
const worth = g => itemBP(g) * (1 + .1 * (g?.b || []).reduce((a, x) => a + x[1], 0)); // compares pieces, bonuses included
const itemName = g => SETS[Math.min(9, Math.floor(g.t / 25))] + ' ' + SLOTS[g.s];
const growEq = (k, g) => GROW[k].eq + 22 * (g.r - 1) + 2.2 * g.st;
function parts(s) { // [name, battle power, weights]
  const o = [['Level', (.34 + .35 * Math.exp((1 - s.lv) / 14)) * expBP(s.lv), 'all']];
  s.gear.forEach((g, k) => { if (g) o.push(['Gear', itemBP(g), SLOTW[k]]); if (s.enh[k]) o.push(['Enhancement', .012 * expBP(s.enh[k]), SLOTW[k]]); if (s.gem[k]) o.push(['Gems', .008 * expBP(s.gem[k] * 14), SLOTW[k]]); });
  for (const k in s.grow) o.push([GROW[k].n, GROW[k].sh * expBP(growEq(k, s.grow[k])), GROW[k].w]);
  if (s.petx) o.push(['Pet feeding', .02 * expBP(petLv(s)), 'hp']);
  if (s.mer) o.push(['Meridians', .06 * expBP(40 + s.mer * 1.1), 'all']);
  s.runes.forEach((r, k) => { if (r) o.push(['Runes', .05 / 8 * expBP(60 + r * 9), ['atk', 'hp', 'def'][k % 3]]); });
  s.arts.forEach((l, k) => { if (l) o.push(['Artifacts', .06 / 6 * expBP(70 + l * 8), ['hp', 'def', 'all', 'atk', 'atk', 'all'][k]]); });
  if (s.awake) o.push(['Awakening', .08 * expBP(50 + s.awake * 11), 'atk']);
  if (s.clan >= 0) o.push(['Clan', .05 * expBP(40 + clanLv(s) * 10), 'all']);
  o.push(...plusParts(s)); const cx = codexSum(s), tr = trophies(s); if (cx) o.push(['Codex', .03 * expBP(20 + cx * 3), 'all']); if (tr) o.push(['Trophies', .02 * expBP(60 + tr * 16), 'atk']);
  if (s.title) o.push(['Achievements', s.title * 12 * U(s.lv) / 3, 'all']);
  return o;
}
const petLv = s => Math.floor(Math.pow(s.petx / 3, .62));
function stats(s) { let atk = 50 * .66, hp = 660, def = 36 * .66; if (s.lv) { atk = hp = def = 0; } const by = {};
  for (const [n, v, w] of parts(s)) { const [a, h, d] = W[w]; atk += v * a / 4; hp += v * h / .2; def += v * d / 4; by[n] = (by[n] || 0) + v; }
  let crit = .1 + Math.min(.2, s.lv / 1500); if (s.gear) { const m = { atk: 1 + perk(s, 'atk'), hp: 1 + perk(s, 'hp'), def: 1 + perk(s, 'def'), crit: perk(s, 'crit') }, set = setOf(s).v + artSets(s).reduce((a, x) => a + x.v, 0); for (const g of s.gear) for (const [t, v] of g?.b || []) m[t] += v * BONUS[t][1]; const was = atk * 4 + hp * .2 + def * 4; atk *= m.atk + set; hp *= m.hp + set; def *= m.def + set; crit += m.crit; const more = atk * 4 + hp * .2 + def * 4 - was; if (more > 0) by['Gear bonuses'] = more; }
  const k = 1.42; atk *= k; hp *= k; def *= k; for (const n in by) by[n] *= k; // brings a new hero to the 544 BP start
  return { atk, hp, def, crit, by, bp: Math.round(atk * 4 + hp * .2 + def * 4) }; }

function addXP(s, x) { s.xp += x; let up = 0; while (s.lv < 400 && s.xp >= need(s.lv)) { s.xp -= need(s.lv); s.lv++; up++; } return up; }
function xpFor(s, quests) { let x = 0, l = s.lv, left = quests; const at = l => questLevels(l) * need(l); while (left > 0) { const f = Math.min(1, left); x += f * at(l); left -= f; } return Math.round(x); }

// quests: the story while your level allows it, otherwise the EXP chain
function quest(s) {
  const L = questLv(s.qi); if (!(s.cur >= 0)) s.cur = s.lv >= L ? 0 : s.lv; // a started quest stays the same after a level-up: 0 is the story, else the chain at that level
  if (!s.cur) { const c = chapterOf(L), first = CH[c].lv, k = s.qi, end = chapterOf(questLv(k + 1)) !== c, m = end ? 5 : k % 5, ch = CH[c], st = ch.story[end ? 4 : Math.floor((L - first) / 7) % 4];
    if (end) return { main: 1, ch: c, lv: L, kind: 'boss', n: 1, name: `Defeat ${ch.boss[0]}`, title: ch.n + ': the last fight', who: 0, text: ch.story[4], mob: 3 };
    if (m === 0 || m === 2) return { main: 1, ch: c, lv: L, kind: 'talk', n: 1, name: `Talk to ${ch.npc[m ? 1 : 0]}`, title: ch.n, who: m ? 1 : 0, text: st };
    if (m === 4) return { main: 1, ch: c, lv: L, kind: 'elite', n: 1, name: `Defeat the elite ${ch.mobs[k % 3][0]}`, title: ch.n, mob: k % 3, who: 0, text: st };
    return { main: 1, ch: c, lv: L, kind: 'kill', n: L < 30 ? 6 : 8, name: `Defeat ${ch.mobs[(k + 1) % 3][0]}`, title: ch.n, mob: (k + 1) % 3, who: 0, text: st }; }
  const c = chapterOf(Math.min(s.cur, questLv(Math.max(0, s.qi - 1)))); return { main: 0, ch: c, lv: s.cur, kind: 'kill', n: 10, name: `Defeat ${CH[c].mobs[s.chain % 3][0]}`, title: (s.use.chain || 0) < CHAIN ? `Daily EXP chain ${(s.use.chain || 0) + 1}/${CHAIN}` : 'EXP quest', mob: s.chain % 3, wait: L };
}
const rnd = (a, r = Math.random) => a[Math.floor(r() * a.length)];
function drop(s, lv, luck = 0, r = Math.random, fix) { const x = r() + luck, q = fix ?? (x > 1.25 ? r() < DIVINE ? 5 : 4 : x > .97 ? 3 : x > .8 ? 2 : x > .45 ? 1 : 0); return roll({ s: Math.floor(r() * 10), t: Math.max(1, Math.round(lv)), q }, r); }
const DIVINE = .1, odds = luck => { const at = x => Math.max(0, Math.min(1, 1 - x + luck)), c = [1, at(.45), at(.8), at(.97), at(1.25)], o = c.map((v, k) => v - (c[k + 1] || 0)); return [...o.slice(0, 4), o[4] * (1 - DIVINE), o[4] * DIVINE]; };
function gain(s, g) { // puts rewards into the save and says what was new
  g = { ...g, xp: g.xp && Math.round(g.xp * (1 + perk(s, 'xp'))), tael: g.tael && g.tael * (1 + perk(s, 'tael')) }; const out = [], d0 = s.mats.dust; const whole = x => Math.floor(x) + (Math.random() < x % 1 ? 1 : 0); if (g.tael) { s.tael += Math.round(g.tael); out.push(['Taels', Math.round(g.tael)]); } if (g.ingot) { s.ingot += g.ingot; out.push(['Ingots', g.ingot]); }
  for (const k in g.mats || {}) { const n = whole(g.mats[k]); if (n > 0) { s.mats[k] += n; out.push([matName(k), n]); } }
  for (const it of g.items || []) { s.bag.push(it); out.push([Q[it.q].n + ' ' + itemName(it), 1, Q[it.q].c, it.q]); }
  if (g.items?.length) { autoSmelt(s); while (s.bag.length > bagMax(s)) smelt(s, [s.bag.filter(b => !b.k).reduce((a, b) => gainOf(s, b) < gainOf(s, a) ? b : a)]); const n = s.mats.dust - d0 - (g.mats?.dust || 0); if (n > 0) out.push([matName('dust'), n]); }
  if (g.xp) { out.unshift(['EXP', g.xp]); out.up = addXP(s, g.xp); } return out; }
const matName = k => ({ gem: 'Gem Dust', exp: 'Expertise', awake: 'Martial Soul', rune: 'Rune Essence', art: 'Artifact Shard', dust: 'Gear Dust', star: 'Star Dust', herb: 'Herbs' })[k] || GROW[k].mat;
const devour = (s, it) => { s.petx += 1 + it.q * 2 + it.t / 40; };
function putOn(s, it) { const old = s.gear[it.s]; s.gear[it.s] = it; s.bag = s.bag.filter(b => b !== it); if (old) s.bag.push(old); autoSmelt(s); }
// backpack: every piece you find lands here. Spare ones are smelted into dust and still feed the pet; locked ones (k) never are.
const DUST = [1, 2, 5, 12, 30, 60], BAG_STEP = 10, BAG_TOP = 100, bagMax = s => 40 + s.bagx * BAG_STEP, bagCost = s => 50 + s.bagx * 50;
const gainOf = (s, it) => worth(it) / (worth(s.gear[it.s]) || 1), better = s => s.bag.filter(it => worth(it) > worth(s.gear[it.s])), spare = s => s.bag.filter(it => !it.k && worth(it) <= worth(s.gear[it.s]));
function smelt(s, list) { let n = 0; for (const it of list) if (!it.k && s.bag.includes(it)) { s.bag.splice(s.bag.indexOf(it), 1); devour(s, it); n += DUST[it.q]; } n = Math.round(n * (1 + perk(s, 'dust'))); s.mats.dust += n; return n; }
const autoSmelt = s => smelt(s, spare(s).filter(it => it.q <= s.smeltQ));
function wearBest(s) { let n = 0; for (const it of better(s).sort((a, b) => worth(b) - worth(a))) if (worth(it) > worth(s.gear[it.s])) { putOn(s, it); n++; } return n; }
function bagMore(s) { if (bagMax(s) >= BAG_TOP || s.ingot < bagCost(s)) return false; s.ingot -= bagCost(s); s.bagx++; return true; }
const CRAFT = { 2: 40, 3: 120, 4: 400 }, canCraft = (s, q) => s.mats.dust >= CRAFT[q] && (q < 4 || s.lv >= 50) && helps(s, q); // costs far more dust than the piece gives back
function craft(s, q) { if (!CRAFT[q] || !canCraft(s, q)) return false; s.mats.dust -= CRAFT[q]; const it = chest(s, +q); if (SLOTS[s.x.slot] && canSlot(s, q, s.x.slot)) it.s = s.x.slot; return gain(s, { items: [it] }); }
const canSlot = (s, q, k) => worth(s.gear[k]) < itemBP({ s: k, t: s.lv + 3, q });
function questReward(s, q) { const l = s.lv, ks = GK.filter(k => s.lv >= GROW[k].lv), m = {}; if (ks.length) for (const k of ks) m[k] = 5 + l * .03; if (open(s, 'gem')) m.gem = 2; if (open(s, 'mer')) m.exp = 14 + l * .06; if (open(s, 'awake')) m.awake = 1.4;
  const half = !q.main && (s.use.chain || 0) >= CHAIN ? .4 : 1; const slow = Math.max(.1, Math.min(1, questLevels(l) * 1.1)); for (const k in m) m[k] *= half * slow;
  return { xp: Math.round(xpFor(s, half)), tael: 12 * T(l) * half, ingot: q.kind === 'boss' ? 50 : 0, mats: m, items: q.kind === 'talk' ? [] : [drop(s, l, q.kind === 'boss' ? .4 : q.kind === 'elite' ? .2 : 0)] }; }
const CHAIN = 20; // short quests in the daily chain: a reward halfway and a bigger one at the end
const chainReward = (s, n) => n === CHAIN ? { ingot: 60, xp: xpFor(s, 4), tael: 80 * T(s.lv), mats: bundle(s, 2), items: [drop(s, s.lv + 3, 0, Math.random, 3)] } : n === CHAIN / 2 ? { ingot: 20, xp: xpFor(s, 1), tael: 30 * T(s.lv), mats: bundle(s, .7) } : null;
function finishQuest(s) { const q = quest(s), r = gain(s, questReward(s, q)); if (q.main) s.qi++; else { s.chain++; s.use.chain = (s.use.chain || 0) + 1; const g = chainReward(s, s.use.chain); if (g) { const x = gain(s, g); r.push(...x); r.up = r.up || x.up; r.chain = s.use.chain; } } s.qn = 0; s.cur = -1; act(s, 'quest'); return r; }

// growing: each function says what it costs and does one step; false means not possible
const enhCost = e => Math.round(T(e + 1) * .85);
function enhance(s, k) { const c = enhCost(s.enh[k]); if (!open(s, 'enh') || !s.gear[k] || s.enh[k] >= s.lv || s.tael < c) return false; s.tael -= c; s.enh[k]++; act(s, 'enh'); return true; }
const gemCost = g => 3 + g * 4;
function gemUp(s, k) { const c = gemCost(s.gem[k]); if (!open(s, 'gem') || s.gem[k] * 14 >= s.lv + 14 || s.mats.gem < c) return false; s.mats.gem -= c; s.gem[k]++; return true; }
const growNeed = g => 8 + g.r * 5 + g.r * g.r;
function advance(s, k, r = Math.random) { const g = s.grow[k], c = Math.round(T(s.lv) * .25); if (!g || s.mats[k] < 1 || s.tael < c || g.r >= RANK_MAX) return false; s.mats[k]--; s.tael -= c; g.b += r() < .1 ? 10 : 1 + Math.floor(r() * 3); act(s, 'grow'); let up = 0;
  if (g.b >= growNeed(g)) { g.b = 0; up = 1; if (++g.st >= 10) { g.st = 0; g.r++; up = 2; } } return { up }; }
const merCost = n => 12 + n * 2, merLv = n => UNLOCK.mer + Math.floor(n * 1.1), merChance = n => Math.max(.55, 1 - n * .004);
function meridian(s, r = Math.random) { const c = merCost(s.mer); if (!open(s, 'mer') || s.lv < merLv(s.mer) || s.mats.exp < c || s.mer >= 144) return false; if (r() < merChance(s.mer)) { s.mats.exp -= c; s.mer++; return { ok: true }; } s.mats.exp -= Math.ceil(c / 2); return { ok: false }; }
const runeSlots = s => Math.min(8, Math.floor(s.tower / 2)), runeCost = n => 8 + n * 7;
function runeUp(s, k) { const c = runeCost(s.runes[k]); if (k >= runeSlots(s) || s.mats.rune < c || s.runes[k] >= 30) return false; s.mats.rune -= c; s.runes[k]++; return true; }
const awakeCost = n => 10 + n * 8;
function awaken(s) { const c = awakeCost(s.awake); if (!open(s, 'awake') || s.mats.awake < c || s.awake >= 25) return false; s.mats.awake -= c; s.awake++; return true; }
const skCost = l => Math.round(T(l * 4 + 8) * 6);
function skillUp(s, k) { if (s.lv < SK_LV[k] || s.sk[k] * 4 + 4 > s.lv || s.tael < skCost(s.sk[k])) return false; s.tael -= skCost(s.sk[k]); s.sk[k]++; return true; }
const skMult = (s, k) => CLASSES[s.cls].sk[k].mult * (1 + s.sk[k] * .02) * (1 + mastery(s, k) * .015);
function growAll(s, hold) { // one round of everything that is affordable; used by AUTO and by the "Upgrade all" button
  let n = autoPlus(s); if (!hold) { n += wearBest(s); const q = s.auto.craft && Object.keys(CRAFT).find(q => canCraft(s, q)); if (q && craft(s, q)) n++; }
  for (let pass = 0; pass < 30; pass++) { const k = s.enh.reduce((a, e, i) => s.gear[i] && (a < 0 || e < s.enh[a]) ? i : a, -1); if (k < 0 || !enhance(s, k)) break; n++; }
  for (let k = 0; k < 10; k++) if (gemUp(s, k)) n++; for (const k of GK) for (let j = 0; j < 8; j++) if (advance(s, k)) n++; for (let j = 0; j < 3; j++) if (meridian(s)) n++;
  for (let k = 0; k < 8; k++) if (runeUp(s, k)) n++; for (let k = s.arts.indexOf(Math.min(...s.arts)); artUp(s, k); k = s.arts.indexOf(Math.min(...s.arts))) n++; if (awaken(s)) n++; for (let k = 0; k < 4; k++) if (s.tael > 3 * skCost(s.sk[k]) && skillUp(s, k)) n++; return n; }
function unlocks(s) { const got = []; for (const k of GK) if (s.lv >= GROW[k].lv && !s.grow[k]) { s.grow[k] = { r: 1, st: 0, b: 0 }; got.push(k); } return got; }

// daily things
const TASKS = [['quest', 'Finish 20 quests', 20, 20], ['kill', 'Defeat 200 enemies', 200, 20], ['inst', 'Clear 5 instances', 5, 20], ['boss', 'Defeat 2 world bosses', 2, 20], ['arena', 'Fight 5 arena duels', 5, 20], ['grow', 'Advance 20 times', 20, 10], ['enh', 'Enhance 20 times', 20, 10], ['bf', 'Play a battlefield', 1, 20]];
const act = (s, k, n = 1) => { s.act[k] = (s.act[k] || 0) + n; };
const activity = s => TASKS.reduce((a, [k, , n, p]) => a + ((s.act[k] || 0) >= n ? p : 0), 0);
function newDay(s, now = Date.now()) { const d = day(now); if (s.day === d) return false; s.day = d; s.use = {}; s.act = {}; s.actGot = []; s.online = 0; s.onGot = 0; if (s.clan >= 0) s.clanXp += CLAN_DAY; return true; }
const bundle = (s, x) => { const m = { gem: 6 * x }; for (const k of GK) if (s.grow[k]) m[k] = 14 * x; if (open(s, 'mer')) m.exp = 40 * x; if (open(s, 'awake')) m.awake = 4 * x; return m; };
const ACT_AT = [20, 40, 60, 80, 100];
function claimAct(s, k) { if (s.actGot.includes(k) || activity(s) < ACT_AT[k]) return false; s.actGot.push(k); return gain(s, { ingot: 20 + k * 10, tael: 40 * T(s.lv), mats: bundle(s, .5 + k * .25), xp: xpFor(s, 1 + k) }); }
function claimCheck(s) { if (s.checkDay === s.day) return false; s.checkDay = s.day; s.checkin++; const x = (s.checkin - 1) % 7; return gain(s, { ingot: 30 + x * 15, tael: 60 * T(s.lv), mats: bundle(s, 1 + x * .3), items: x === 6 ? [drop(s, s.lv + 5, 0, Math.random, 4)] : [] }); }
const ON_AT = [3, 10, 20, 40, 60];
function claimOnline(s) { if (s.onGot >= 5 || s.online < ON_AT[s.onGot] * 60) return false; const k = s.onGot++; return gain(s, { ingot: 10 + k * 10, tael: 30 * T(s.lv), mats: bundle(s, .5 + k * .3) }); }
const PACKS = [10, 20, 30, 50, 62, 70, 80, 95, 108, 120, 140, 160, 180, 200, 220, 240, 260, 280, 300];
function claimPack(s, l) { if (s.lv < l || s.packs.includes(l)) return false; s.packs.push(l); return gain(s, { ingot: 50 + l, tael: 50 * T(l), mats: bundle(s, 1.5), items: [drop(s, s.lv + 3, 0, Math.random, 3)] }); }
function away(s, now = Date.now()) { const h = Math.min(12, (now - s.last) / 36e5); s.last = now; if (!(h > .05)) return null; const r = gain(s, { xp: xpFor(s, Math.min(60, h * 10)), tael: h * 120 * T(s.lv), mats: Object.fromEntries(Object.entries(bundle(s, h * .4)).map(([k, v]) => [k, v])) }); return { h, r, up: r.up }; }

// clan: the other members are played by the computer and add their share once a day
const CLANS = [['Jade Lanterns', '#3fbf8a', 'Calm healers and patient fighters.'], ['Storm Cranes', '#6aa8ff', 'Fast blades from the high peaks.'], ['Crimson Lotus', '#e8506a', 'They never leave a duel early.']], CLAN_DAY = 60, CLAN_TOP = 30;
const CLANQ = [['kill', 'Defeat 150 enemies', 150], ['quest', 'Finish 10 quests', 10], ['inst', 'Clear 3 instances', 3]], GIVES = 3, giveCost = s => 40 * T(s.lv);
const clanLv = s => Math.min(CLAN_TOP, 1 + Math.floor(Math.sqrt(s.clanXp / 200))), clanAt = l => 200 * (l - 1) ** 2; // points where level l starts
function joinClan(s, k) { if (!open(s, 'clan') || s.clan >= 0 || !CLANS[k]) return false; s.clan = k; return true; }
function clanGive(s) { if (s.clan < 0 || (s.use.give || 0) >= GIVES || s.tael < giveCost(s)) return false; s.tael -= giveCost(s); s.use.give = (s.use.give || 0) + 1; s.clanXp += 40; return true; }
const clanDone = (s, k) => s.clan >= 0 && (s.act[CLANQ[k][0]] || 0) >= CLANQ[k][2] && !s.use['cq' + k];
function clanClaim(s, k) { if (!CLANQ[k] || !clanDone(s, k)) return false; s.use['cq' + k] = 1; s.clanXp += 60; return gain(s, { ingot: 15, tael: 40 * T(s.lv), mats: bundle(s, .5) }); }

// store: only ingots from playing, a fixed number per day. id: [price, per day, what you get, opens when]
const SHOP = { tael: [30, 5, s => ({ tael: 60 * T(s.lv) })], ...Object.fromEntries(GK.map(k => [k, [40, 3, () => ({ mats: { [k]: 20 } }), s => !!s.grow[k]]])), gem: [40, 3, () => ({ mats: { gem: 10 } }), s => open(s, 'gem')], exp: [40, 3, () => ({ mats: { exp: 60 } }), s => open(s, 'mer')], awake: [60, 2, () => ({ mats: { awake: 6 } }), s => open(s, 'awake')], rune: [60, 2, () => ({ mats: { rune: 20 } }), s => open(s, 'rune')], gold: [150, 1, s => ({ items: [chest(s, 3)] }), s => helps(s, 3)], red: [400, 1, s => ({ items: [chest(s, 4)] }), s => s.lv >= 50 && helps(s, 4)] };
const chest = (s, q) => ({ ...drop(s, s.lv + 3, 0, Math.random, q), s: s.gear.reduce((a, g, k) => worth(g) < worth(s.gear[a]) ? k : a, 0) }); // for the slot that needs it most
const helps = (s, q) => s.gear.some((g, k) => worth(g) < itemBP({ s: k, t: s.lv + 3, q })); // never sells a chest that could only feed the pet
const stock = (s, k) => SHOP[k][1] - (s.use['shop_' + k] || 0), sold = (s, k) => !SHOP[k][3] || SHOP[k][3](s);
function buy(s, k) { const x = SHOP[k]; if (!x || !sold(s, k) || stock(s, k) <= 0 || s.ingot < x[0]) return false; s.ingot -= x[0]; s.use['shop_' + k] = (s.use['shop_' + k] || 0) + 1; return gain(s, x[2](s)); }

// instances: what each run holds and what it pays
const ADV = GK, TRIES = { story: 6, adv: 3, exp: 2, arena: 10, bf: 3, war: 1, esc: 2, gi: 2 }, HALLS = { gear: ['Gear Instance', 'gear for your level'], wing: ['Wings Instance', 'wing feathers'] }, HALL_WAVES = 8;
const CARTS = [['Wooden', '#ffffff'], ['Bronze', '#ffb27a'], ['Silver', '#cfe0ff'], ['Golden', '#ffe066']], cartCost = s => Math.round(8 * T(s.lv));
function cartUp(s, r = Math.random) { if (!open(s, 'esc') || s.cart > 2 || s.tael < cartCost(s)) return false; s.tael -= cartCost(s); if (r() < .4) { s.cart++; return 2; } return 1; }
const storyLv = n => 60 + n * 5, towerLv = f => 88 + f * 3;
const left = (s, k, sub = '') => TRIES[k] - (s.use[k + sub] || 0);
function instBase(s, kind, x = {}) { const l = s.lv;
  if (kind === 'story') return { xp: xpFor(s, 3), tael: 40 * T(l), ingot: x.first ? 30 : 0, mats: { awake: 6, gem: 5 }, items: [drop(s, storyLv(x.n) + 4, .3), drop(s, storyLv(x.n) + 4, .1)] };
  if (kind === 'adv') return { tael: 25 * T(l), mats: { [x.k]: 34 + l * .3 } };
  if (kind === 'exp') return { xp: xpFor(s, Math.min(30, (x.kills || 0) / 6)), tael: (x.kills || 0) * T(l) * .5 };
  if (kind === 'gi') { const f = Math.min(1, (x.score || 0) / HALL_WAVES), t = { tael: 40 * f * T(l) }; return x.k === 'gear' ? { ...t, items: Array.from({ length: 1 + Math.floor(f * 3) }, (_, j) => drop(s, l + 2, (j ? .1 : .4) * f)) } : { ...t, mats: { wing: (40 + l * .35) * f } }; } // half the waves pay half
  if (kind === 'tower') return { tael: 20 * T(l), mats: { rune: 14 + x.n * 3, awake: 2 } };
  if (x.k === 'nest') return { xp: xpFor(s, 8), tael: 150 * T(l), ingot: 60, mats: { awake: 15, gem: 24, exp: 40, art: 40 }, items: [chest(s, Math.random() < .35 ? 4 : 3), drop(s, l + 5, .45)] };
  if (kind === 'boss') return { xp: xpFor(s, 4), tael: 60 * T(l), ingot: 15, mats: { awake: 5, gem: 8, art: 4 }, items: [drop(s, l + 4, .45), drop(s, l + 4, .3), drop(s, l, .2)] };
  if (kind === 'esc') { const f = 1 + (x.q || 0) * .5; return { xp: xpFor(s, 4 * f), tael: 45 * f * T(l), ingot: 8 + 4 * (x.q || 0), mats: { mount: 10 * f, gem: 6 * f } }; }
  if (kind === 'war') return { xp: xpFor(s, x.win ? 6 : 3), tael: 60 * T(l), ingot: x.win ? 40 : 15, mats: { ...bundle(s, x.win ? 1.5 : .75), art: x.win ? 15 : 6 } };
  if (kind === 'arena') return { tael: 20 * T(l), ingot: x.win ? 8 : 3, mats: { exp: x.win ? 30 : 12 } };
  return { xp: xpFor(s, 3 + (x.score || 0) / 400), tael: 40 * T(l), ingot: 10 + Math.min(40, Math.floor((x.score || 0) / 100)), mats: bundle(s, 1) }; }
// what AUTO enters next: new stages, trials, halls, bosses and the tower. Never the arena: the user wants to fight there alone. After a defeat it waits until the hero is 8 % stronger.
const failed = (s, k, bp) => bp < (s.lost[k] || 0) * 1.08;
function errand(s, bp, now = Date.now()) { const ok = (k, id = k) => open(s, k) && !failed(s, id, bp); const n = Object.keys(s.stage).length; if (ok('inst', 'story') && s.lv >= storyLv(n)) return ['story', n];
  if (open(s, 'inst') && left(s, 'story') > 0) { const k = Object.keys(s.stage).filter(k => s.stage[k] === 3).at(-1); if (k) return ['raid', +k]; }
  if (open(s, 'inst')) for (const k of GK) if (s.grow[k] && left(s, 'adv', k) > 0 && !failed(s, 'adv', bp)) return ['trial', k]; if (ok('inst', 'exp') && left(s, 'exp') > 0) return ['exp'];
  if (ok('gi')) for (const k in HALLS) if (left(s, 'gi', k) > 0) return ['hall', k];
  if (ok('nest', 'bossnest') && !(s.bossAt.nest > now)) return ['boss', 'nest'];
  if (open(s, 'boss')) for (let k = BOSS_LV.length - 1; k >= 0; k--) if (s.lv >= BOSS_LV[k] && !(s.bossAt[k] > now) && !failed(s, 'boss' + k, bp)) return ['boss', k]; if (ok('esc') && left(s, 'esc') > 0) return ['esc']; if (ok('bf') && left(s, 'bf') > 0) return ['bf']; if (s.clan >= 0 && open(s, 'war') && left(s, 'war') > 0) return ['war']; for (const k in PLUS) if (!PLUS[k].own && plusOpen(s, k) && !failed(s, k, bp)) return ['go', k]; if (ok('rune', 'tower')) return ['tower']; return null; }
const bossLv = (s, k) => k === 'nest' ? Math.max(UNLOCK.nest, s.lv - 2) : Math.max(BOSS_LV[k], s.lv - 6);
const monday = (t = Date.now()) => { const d = new Date(t); return +new Date(d.getFullYear(), d.getMonth(), d.getDate() + ((8 - d.getDay()) % 7 || 7)); }; // the next one, 0:00 local time
const BOSS_LV = [90, 105, 120, 140, 165, 190, 215, 240, 265], BOSS_WAIT = 15 * 60e3;
const fmt = n => n < 1e5 ? Math.round(n).toLocaleString('en') : n < 1e6 ? (n / 1e3).toFixed(0) + 'K' : n < 1e9 ? (n / 1e6).toFixed(n < 1e7 ? 2 : 1) + 'M' : (n / 1e9).toFixed(2) + 'B';
const ACHV = [['lv', 'Reach level', [10, 30, 50, 70, 100, 130, 170, 233, 300], s => s.lv], ['kill', 'Defeat enemies', [50, 300, 1000, 5000, 2e4, 1e5], s => s.kills], ['bp', 'Reach battle power', [2e3, 1e4, 3e4, 1e5, 3e5, 1e6], s => stats(s).bp], ['tower', 'Clear tower floors', [5, 15, 30, 60], s => s.tower], ['arena', 'Reach arena rank', [800, 500, 200, 50, 10, 1], s => s.arena, true]];
const lookIx = g => Math.min(5, Math.floor((g.r - 1) * 6 / 9)); // the look changes every one or two ranks
// what the hero wears on screen: the newest look, or an older one chosen in the Looks tab
const dress = s => Object.fromEntries(Object.entries(s.grow).map(([k, g]) => [k, { r: s.look[k] < lookIx(g) ? Math.ceil(s.look[k] * 1.5) + 1 : g.r }]));
const TITLES = [[0, 'Wanderer', '#d8d2e4'], [3, 'Disciple', '#8ff0a0'], [7, 'Blade Adept', '#7cc4ff'], [11, 'Temple Guardian', '#5fe0d8'], [15, 'Jade Knight', '#3fe07a'], [19, 'Storm Master', '#d9a0ff'], [23, 'Dragon Sage', '#ffb03a'], [27, 'Heaven Walker', '#ff8a6a'], [31, 'Immortal of Jade', '#ffe45a']];
const titleOf = s => TITLES[s.tt] && TITLES[s.tt][0] <= s.title ? TITLES[s.tt] : TITLES.filter(t => t[0] <= s.title).at(-1);
const achvCount = s => ACHV.reduce((a, [, , st, f, down]) => a + st.filter(x => down ? f(s) <= x : f(s) >= x).length, 0);
