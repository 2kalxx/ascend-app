// Rules added on the way from version 20 to 100. No drawing. Loaded after engine.js.
// every class has one talent of its own, used in damage() and cast() in battle.js
const TALENT_LV = 20, TALENTS = [['Fifth Edge', 'Every fifth blow hits twice as hard.'], ['Far Sight', '25% more damage to enemies far away.'], ['Restless Staff', 'Critical hits shorten the wait of all skills.'], ['Last Stand', '30% more damage below half health.'], ['Mercy', 'Every skill heals you a little.'], ['Iron Skin', 'You take 12% less damage.'], ['Fox Bite', 'Skill hits give you health.']];
const talent = (s, k) => s.lv >= TALENT_LV && s.cls === k;
const TRAITS = { swift: ['Swift', '#8fe8ff'], stone: ['Stone', '#d8c8a0'], vampire: ['Vampire', '#ff7a9a'], thorn: ['Thorned', '#9aff8a'] };
const BOSS_LINE = { 'Kuan the Mad Blade': 'He sold a mountain for a sword', 'Yi Ran, Demon Monk': 'His prayers have teeth', 'Nan, Keeper of the Sealed Book': 'Nobody turns the page', 'Bai the Laughing Master': 'The joke is on you', 'Blackweed, Lord of Tides': 'He holds the sea on a chain', 'Empress of the White Silence': 'Once a queen, now the weather', 'The Black Lotus': 'It wears the face of the hero', 'The Lotus Reborn': 'Cut it, and it grows again', 'Ember Matriarch': 'Mother of every fire' };
const PILL_LV = 12, PILL_WAIT = 45, CHAMP_WAIT = 420; // seconds
const PRIZE = { fox: s => ({ ingot: 12, tael: 30 * T(s.lv), mats: bundle(s, .4) }), champ: s => ({ ingot: 15, tael: 40 * T(s.lv), mats: bundle(s, .6), items: [drop(s, s.lv + 3, 0, Math.random, 3)] }) };
const comboPower = n => 1 + Math.min(.15, Math.floor(n / 10) * .01), spreePower = n => 1 + Math.min(.3, n * .01);
