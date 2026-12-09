/* balance sim: a greedy player plays N hours on average stage income (no rendering). Usage: node tools/sim.cjs [hours] */
const H=+(process.argv[2]||10);
const M=require('./load.cjs')(['config.js','util.js','save.js','snaps.js','physics.js','machines.js','ftab.js','world.js','prices.js','econ.js','features.js','modes.js'],
 ['freshState','getStage','stageIncome','totalIncome','stagePrice','valPrice','ratePrice','canUnlock','unlockNext','buyVal','buyRate','buyColor','colorCan','ascend','canAscend','essGain','buyAsc','ASC','BUILDINGS','buyBld','EV','setS:(s)=>{S=s}','getS:()=>S','autoTick','BAL','colorValue','ascOpen','bldOpen','hitBoss:(v,L)=>earn(v,L)']);
let cache=[]; const S=M.freshState(); M.setS(S); const log=[]; let t=0, lastUnl=0; const dt=1;
M.EV.on=(n,d)=>{ if(n==='boss') log.push(`${(t/60).toFixed(1)}m BOSS ${d.L} beaten`); if(n==='ascend') log.push(`${(t/60).toFixed(1)}m ASCEND +${d.g} ess (total ${S.ess})`); };
const SNAP={}; let snapBest=0;
const marks=new Set([2,5,10,20,30,40,50,60,75,100,125,150,200,250,300,400,500]);
function buyStuff(){ let guard=0;
  while(guard++<500){ const inc=Math.max(1e-9,M.totalIncome()); const opts=[];
    if(M.canUnlock()||(!S.boss.L&&S.unlocked<1000)) opts.push(['unl',M.stagePrice(S.unlocked+1),3]);
    for(let i=0;i<8;i++){ if(!S.colors[i].on){ if(S.best>=M.BAL.colorUnlock[i]&&S.unlocked>=M.BAL.colorUnlock[i]) opts.push(['col'+i,M.BAL.colorPrice[i],2.5]); continue; }
      opts.push(['val'+i,M.valPrice(i,S.colors[i].val),1]); if(S.colors[i].rate<M.BAL.rateMax) opts.push(['rate'+i,M.ratePrice(i,S.colors[i].rate),1.2]); }
    /* pick the option with the best (benefit-weighted) price, if affordable now; otherwise wait */
    opts.sort((a,b)=>a[1]/a[2]-b[1]/b[2]); const o=opts[0]; if(!o||o[1]>S.cash) break;
    if(o[0]==='unl'){ if(!M.unlockNext()) break; if(marks.has(S.unlocked)) log.push(`${(t/60).toFixed(1)}m stage ${S.unlocked} ($/s ${M.totalIncome().toExponential(1)})`); lastUnl=t; if(S.unlocked>snapBest&&S.unlocked%5===0){ snapBest=S.unlocked; SNAP[S.unlocked]={c:S.colors.map(c=>c.on?[c.val,c.rate]:0),a:Object.assign({},S.asc),b:Object.assign({},S.bld),e:S.ess,et:S.essTot,n:S.ascN,g:S.gems,bd:S.bossDone,be:S.bossEver,t:Math.round(t/60)}; } }
    else if(o[0].startsWith('col')) M.buyColor(+o[0][3]); else if(o[0].startsWith('val')) M.buyVal(+o[0][3],1); else M.buyRate(+o[0][4],1);
  }
  for(const b of ['forge','castle','workshop','mint','forge']) M.buyBld(b);
  let g=0; while(g++<100){ const a=M.ASC.filter(a=>M.ascOpen(a)&&(S.asc[a.id]|0)<a.max).sort((x,y)=>x.cost(S.asc[x.id]|0)-y.cost(S.asc[y.id]|0))[0]; if(!a||!M.buyAsc(a.id)) break; }
}
for(t=0;t<H*3600;t+=dt){ if(t%5===0){ buyStuff(); cache=[]; for(let L=Math.max(1,S.unlocked-60);L<=S.unlocked;L++) cache.push([L,M.stageIncome(L)]); } for(const [L,v] of cache) M.hitBoss(v*dt,L);
  if(M.canAscend() && t-lastUnl>600 && M.essGain()>=Math.max(3,S.essTot*0.5)){ M.ascend(); lastUnl=t; } }
console.log(log.join('\n')); if(process.env.SNAP) require('fs').writeFileSync(process.env.SNAP, JSON.stringify(SNAP)); console.log('end', (t/3600)+'h', 'stage',S.unlocked,'best',S.best,'ess',S.ess,'gems',S.gems,'asc',S.ascN, JSON.stringify(S.bld), JSON.stringify(S.asc));
