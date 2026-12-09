/* ============ config.js – every balance number of Zen Drop Remastered lives here ============
   Tuned with tools/sim.mjs (plays the first hours greedily and prints when stages, bosses and ascensions happen). */
const ZDR_VERSION = 6;
const ZEN_WEB_VERSION = 128;   /* the apps' update number: zen/version.json "web" (the phone and PC apps look for this line) */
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
  {id:"arena",  ic:"🏟️", name:"Arena",  max:1, cost:()=>0, need:20, d:()=>"The weekly league against 5 rivals, your worlds and bosses", open:"worlds"},
  {id:"kennel", ic:"🐾", name:"Kennel", max:1, cost:()=>0, need:25, d:()=>"Hatch and train pets that work your stages", open:"pets"},
  {id:"rift",   ic:"🌀", name:"Rift Gate", max:10, cost:l=>l?12*Math.pow(1.6,l-1):0, need:50, needBoss:1, d:l=>l?`Rift keys: hold ${3+Math.floor(l/2)}, one every ${30-2*l} min`:"Timed dungeon runs on your newest stage", open:"rift"},
  {id:"guild",  ic:"📜", name:"Guild Hall", max:1, cost:()=>0, need:20, d:()=>"Daily missions, a daily chest and a weekly reward", open:"missions"},
  {id:"library",ic:"📖", name:"Library", max:1, cost:()=>0, need:20, d:()=>"The story campaign: 30 puzzle boards, every ⭐ is +1% income", open:"camp"},
  {id:"architect",ic:"📐", name:"Architect", max:1, cost:()=>0, need:30, d:()=>"The stage editor: add your own pegs, bumpers and spinners", open:"editor"},
  {id:"plaza",  ic:"🎪", name:"Event Plaza", max:1, cost:()=>0, need:15, d:()=>"The seasonal event: tokens, a reward track and its own shop", open:"event"},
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

/* Pets: hatched and trained with gems in the Kennel. Most work the stage you put them on (or always your newest one). */
const PETS = [
  {id:"bird", ic:"🐦", name:"Sparrow", hatch:8,  eff:"rate", b:0.5,  p:0.1,  d:v=>`Its stage drops +${Math.round(v*100)}% balls`},
  {id:"dog",  ic:"🐶", name:"Hound",   hatch:12, eff:"gate", b:0.5,  p:0.1,  d:v=>`Its stage pays +${Math.round(v*100)}%`},
  {id:"frog", ic:"🐸", name:"Toad",    hatch:15, eff:"gold", b:2,    p:0.25, d:v=>`Gold pegs on its stage pay ×${(1+v).toFixed(2)}`},
  {id:"cat",  ic:"🐱", name:"Cat",     hatch:25, eff:"near", b:0.25, p:0.05, d:v=>`Its stage and the 4 above pay +${Math.round(v*100)}%`},
  {id:"owl",  ic:"🦉", name:"Owl",     hatch:40, eff:"all",  b:0.05, p:0.01, d:v=>`Every stage pays +${Math.round(v*100)}%`, global:1},
  {id:"drake",ic:"🐉", name:"Drake",   hatch:60, eff:"boss", b:1,    p:0.2,  d:v=>`Bosses and rift guardians take ×${(1+v).toFixed(1)} damage`, global:1},
  /* event pets: only from the Event Plaza shop of their season */
  {id:"peng", ic:"🐧", name:"Penguin", ev:"winter", eff:"duo",  b:0.35, p:0.07, d:v=>`Its stage drops +${Math.round(v*100)}% balls and pays +${Math.round(v*100)}%`},
  {id:"bun",  ic:"🐰", name:"Bunny",   ev:"spring", eff:"gold", b:3,    p:0.3,  d:v=>`Gold pegs on its stage pay ×${(1+v).toFixed(2)}`},
  {id:"crab", ic:"🦀", name:"Crab",    ev:"summer", eff:"near", b:0.4,  p:0.06, d:v=>`Its stage and the 4 above pay +${Math.round(v*100)}%`},
  {id:"hog",  ic:"🦔", name:"Hedgehog",ev:"autumn", eff:"all",  b:0.08, p:0.012,d:v=>`Every stage pays +${Math.round(v*100)}%`, global:1},
];
const PET_MAX = 20, petCost = lv => Math.ceil(5 * Math.pow(1.35, lv));
/* Rift dungeons: 60 s on your newest stage, its gates pay ×2 and everything it earns hits the floor guardian */
const RIFT = { time: 60, add: 8, hpSec: 9, hpGrow: 1.28, regenMin: 30, keyCap: 3,
  guard: [["👺","Rift Imp"],["🦇","Shade Bat"],["🕷️","Void Spider"],["👻","Wraith"],["🐺","Dire Wolf"],["🦂","Glass Scorpion"],["🐲","Rift Wyrm"],["💀","Bone King"],["🌑","Eclipse"],["👁️","The Watcher"]] };
/* Seasonal events: one at a time, chosen by the date. Tokens only live as long as their event. */
const EVENTS = {
  winter: { ic:"❄️", name:"Winter Festival", tok:"❄️", ball:"#bfefff", pal:["#ffffff","#bfefff","#9fd8ff","#7ab8ff","#b8a8ff","#e0d0ff","#fff6c8","rainbow"], pet:"peng" },
  spring: { ic:"🌸", name:"Blossom Days",    tok:"🌸", ball:"#ffb8d8", pal:["#fff4f8","#ffd0e4","#ffb8d8","#c8f0a0","#a0e0a8","#f8e080","#ffc8a0","rainbow"], pet:"bun" },
  summer: { ic:"☀️", name:"Sunset Splash",   tok:"🐚", ball:"#ffd27a", pal:["#fff2d0","#ffd27a","#ffae5a","#ff7a5a","#4ad8e8","#3aa0ff","#ffe94a","rainbow"], pet:"crab" },
  autumn: { ic:"🍂", name:"Harvest Moon",    tok:"🍁", ball:"#ff9a4a", pal:["#fff0d8","#ffc86a","#ff9a4a","#d8602a","#a8582a","#c8a86a","#ffd400","rainbow"], pet:"hog" },
};
const EV_SHOP = [
  { id:"pal",  ic:"🎨", name:"Season colours", cost:60,  max:1, d:"Your balls in this season's colours (switch in ⚙️ Menu)" },
  { id:"pet",  ic:"🐾", name:"Season pet",     cost:150, max:1, d:"This season's pet joins your Kennel" },
  { id:"tro",  ic:"🏅", name:"Season trophy",  cost:120, max:1, d:"+10% income forever (one per event)" },
  { id:"gem",  ic:"💎", name:"10 gems",        cost:35,  max:6, d:"10 gems" },
  { id:"key",  ic:"🗝️", name:"Rift key",       cost:30,  max:6, d:"One extra rift key" },
  { id:"ess",  ic:"✨", name:"3 essence",      cost:50,  max:4, d:"3 essence" },
];
const EV_TRACK = [[10,"gem",5],[30,"key",1],[60,"gem",10],[100,"ess",3],[160,"gem",15],[250,"key",2],[400,"gem",25]];
