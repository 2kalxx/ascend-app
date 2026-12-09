/* ============ config.js – every balance number of Zen Drop Remastered lives here ============
   Tuned with tools/sim.mjs (plays the first hours greedily and prints when stages, bosses and ascensions happen). */
const ZDR_VERSION = 1;
const SAVE_KEY = "zdr_save_v1";
const W = 360;            /* world width in world px (the canvas scales it to the screen) */
const STAGE_H = 900;      /* every stage is the same height */
const STAGES = 1000, WORLD_LEN = 50;
const GATE_Y = [300, 620];/* local y of the two gate rows on every stage */
const BALL_R = 6;

const BAL = {
  stageMult: 1.3,        /* each stage's gates pay ×1.32 more than the stage above */
  stageTime: L => 8 + 0.22 * Math.pow(L, 1.65),  /* seconds a reference player (no ascension, spends half on upgrades) needs per stage – tools/calib.cjs turns this into src/prices.js */
  bossHpSec: 75,          /* a boss has as much HP as ~75 s of that stage's income at the moment it is reached */
  colorUnlock: [1, 3, 8, 15, 25, 40, 60, 90],          /* stage needed to buy each colour */
  colorPrice:  [0, 60, 4e3, 1.5e6, 4e9, 2e14, 1e20, 5e27],
  colorVal:    [1, 6, 40, 300, 2500, 2.2e4, 2e5, 2e6],  /* base value per gate pass */
  valCost0:    [5, 50, 3e3, 1e6, 3e9, 1.5e14, 8e19, 4e27],
  valCostGrow: 1.16, valStep: 0.1, valMilestone: 25, valMilestoneMult: 2, /* every 25 levels ×2 */
  rateCost0:   [10, 120, 8e3, 3e6, 8e9, 4e14, 2e20, 1e28],
  rateCostGrow: 1.6, rateMax: 30, rate0: 1.2, rateStep: 1.1, /* drops per second per stage: 1.2 × 1.1^lv */
  gemEvery: 10, gemStage: 2, gemBoss: 25, gemDaily: 5,
  essNeed: 50,            /* first ascension needs stage 50 (the first boss) */
  essFormula: best => best < 50 ? 0 : Math.floor(Math.pow(best / 25, 2.2)),
  essIncome: 0.05,        /* every unspent essence: +5% income */
  offlineBase: 2, offlineRate: 0.5, /* hours, share of income */
  visCap: 420,            /* max simulated balls on screen; extra drops become a value bonus (income stays the same) */
};

/* 20 worlds × 50 stages – each world changes the physics a little and ends with a boss */
const WORLDS = [
  ["🌿","Garden","#7fc45a","#16261a",{}],
  ["🏜️","Desert","#e8b765","#2a2214",{drag:0.35}],
  ["🧊","Ice","#9fe6ff","#14222c",{fric:0.0,bounce:0.25}],
  ["🌋","Volcano","#ff6a3a","#2c1410",{lava:1}],
  ["🌊","Ocean","#5ab8ff","#0f1e2e",{drag:0.6,grav:0.8}],
  ["⚙️","Factory","#d8904c","#221a12",{spin:1.5}],
  ["🍬","Candy","#ff8ad8","#2a1424",{bounce:0.75}],
  ["🌌","Space","#c690ff","#140f26",{grav:0.55}],
  ["⛈️","Storm","#ffd24a","#1a1a22",{wind:60}],
  ["👑","Palace","#ffd400","#2a2410",{gold:2}],
  ["🌴","Jungle","#a8d84a","#142414",{wind:35}],
  ["⏰","Clockwork","#e6b450","#221c12",{spin:2}],
  ["💎","Crystal","#ff9ef0","#24142a",{bounce:0.6}],
  ["🐚","Deep Sea","#4ad8c8","#0c1e22",{drag:0.7,grav:0.75}],
  ["🌙","Moon","#f0e6d0","#1a1a20",{grav:0.45}],
  ["☁️","Sky Isles","#bfe4ff","#16202c",{grav:0.7,wind:40}],
  ["🔥","Inferno","#ff4a2a","#2a0e0c",{lava:2}],
  ["❄️","Glacier","#dff6ff","#121c24",{fric:0.0,bounce:0.3}],
  ["🌈","Aurora","#7affc8","#0e1e1c",{gold:2,bounce:0.55}],
  ["✨","Zenith","#ffffff","#141418",{gold:3,spin:2}],
];
const BOSSES = [["🐲","Hedge Dragon"],["🗿","Sand Golem"],["☃️","Frost Titan"],["👹","Magma King"],["🐙","Kraken"],["🤖","Iron Colossus"],["🍭","Sugar Queen"],["👁️","Void Eye"],["🦅","Thunder Roc"],["🤴","Golden Emperor"],
  ["🐍","Vine Serpent"],["🕰️","Gear Warden"],["🔮","Crystal Hydra"],["🦈","Abyss Shark"],["🌝","Lunar Golem"],["🦚","Sky Sovereign"],["😈","Inferno Lord"],["🐻‍❄️","Glacier Bear"],["🦄","Aurora Spirit"],["🌟","The Zenith"]];
const COLORS = [["White","#f4f4f4"],["Cyan","#3fd6e8"],["Lime","#a6e33b"],["Orange","#ff9f1c"],["Purple","#b86bff"],["Pink","#ff6bb5"],["Gold","#ffd400"],["Prism","rainbow"]];

/* Kingdom: the hub. Every building is a feature; levels cost gems. */
const BUILDINGS = [
  {id:"castle", ic:"🏰", name:"Castle", max:10, cost:l=>10*Math.pow(2,l), need:20, d:l=>`Gems from milestones and bosses +${25*l}%`, eff:l=>1+0.25*l},
  {id:"forge",  ic:"🔨", name:"Forge",  max:20, cost:l=>8*Math.pow(1.6,l), need:20, d:l=>`All ball values +${25*l}%`, eff:l=>1+0.25*l},
  {id:"mint",   ic:"🏦", name:"Mint",   max:10, cost:l=>6*Math.pow(1.7,l), need:20, d:l=>`Offline: ${BAL.offlineBase+2*l} h at ${Math.round(100*Math.min(1,BAL.offlineRate+0.05*l))}% income`},
  {id:"workshop",ic:"🛠️",name:"Workshop",max:3, cost:l=>[15,60,200][l]||1e9, need:30, d:l=>["Nothing automated yet","Auto-unlocks the next stage when you can afford it","…and auto-buys colour value upgrades","…and auto-buys drop speed upgrades"][l]},
  {id:"obs",    ic:"🔭", name:"Observatory", max:1, cost:()=>0, need:50, needBoss:1, d:()=>"Opens the Ascension tree", open:"asc"},
  {id:"arena",  ic:"🏟️", name:"Arena",  max:1, cost:()=>0, need:20, d:()=>"Your journey: worlds, bosses and records", open:"worlds"},
  {id:"rift",   ic:"🌀", name:"Rift Gate", soon:"R2", d:()=>"Timed dungeon runs – coming in Remastered R2"},
  {id:"kennel", ic:"🐾", name:"Kennel", soon:"R2", d:()=>"Pets that work your stages – coming in Remastered R2"},
  {id:"plaza",  ic:"🎪", name:"Event Plaza", soon:"R3", d:()=>"One rotating seasonal event with its own shop – coming in Remastered R3"},
];

/* Ascension tree: 4 branches, bought with essence, kept forever */
const ASC = [
  {id:"val", br:0, ic:"💵", name:"Value",       max:25, cost:l=>Math.ceil(2*Math.pow(1.5,l)), d:l=>`All values ×${Math.pow(1.5,l).toFixed(2)}`},
  {id:"spd", br:0, ic:"⏩", name:"Drop speed",  max:10, cost:l=>Math.ceil(3*Math.pow(1.7,l)), d:l=>`All drop rates ×${(1+0.1*l).toFixed(1)}`, req:"val"},
  {id:"gold",br:0, ic:"🟡", name:"Golden pegs", max:10, cost:l=>Math.ceil(4*Math.pow(1.6,l)), d:l=>`Gold pegs pay ×${1+l}`, req:"spd"},
  {id:"head",br:1, ic:"🚀", name:"Head start",  max:5,  cost:l=>[3,10,30,90,250][l], d:l=>`Start every ascension at stage ${[1,5,10,20,30,40][l]}`},
  {id:"cheap",br:1,ic:"🏷️", name:"Bargains",    max:10, cost:l=>Math.ceil(3*Math.pow(1.6,l)), d:l=>`Stages cost −${5*l}%`, req:"head"},
  {id:"boss",br:1, ic:"⚔️", name:"Boss slayer", max:10, cost:l=>Math.ceil(5*Math.pow(1.5,l)), d:l=>`Boss HP −${6*l}%`, req:"cheap"},
  {id:"gem", br:2, ic:"💎", name:"Gem finder",  max:10, cost:l=>Math.ceil(4*Math.pow(1.6,l)), d:l=>`Gems +${20*l}%`},
  {id:"off", br:2, ic:"🌙", name:"Night shift", max:5,  cost:l=>Math.ceil(5*Math.pow(2,l)), d:l=>`Offline +${2*l} h`, req:"gem"},
  {id:"ess", br:2, ic:"✨", name:"Deep roots",  max:10, cost:l=>Math.ceil(8*Math.pow(1.7,l)), d:l=>`Essence from ascending +${15*l}%`, req:"off"},
  {id:"cap", br:3, ic:"🫧", name:"Bigger tower",max:5,  cost:l=>Math.ceil(6*Math.pow(2,l)), d:l=>`Unspent essence gives +${5+l}% each`},
  {id:"auto",br:3, ic:"🤖", name:"Autopilot",   max:1,  cost:()=>40, d:()=>"Workshop automation works from the first second of every run", req:"cap"},
];
const ASC_BR = ["Power","Progress","Riches","Mastery"];
