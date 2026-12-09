const M=require('./load.cjs')(['config.js','util.js','physics.js','machines.js','world.js'],['getStage','STG']);
let t0=Date.now(), worst=[];
for(const L of [1,2,3,5,8,12,25,49,50,51,77,120,150,333,500,777,999,1000]){ const s=M.getStage(L); worst.push([L,s.F.toFixed(2),s.Fh.toFixed(2),s.fall.toFixed(1),s.pegs.length,s.segs.length,s.spins.length]); }
console.log(worst.map(x=>x.join(' ')).join('\n')); console.log('ms',Date.now()-t0);
let maxFall=0,minF=99,maxF=0; for(let L=1;L<=1000;L++){ const s=M.getStage(L); maxFall=Math.max(maxFall,s.fall); minF=Math.min(minF,s.F); maxF=Math.max(maxF,s.F);} console.log('all 1000 ms',Date.now()-t0,'maxFall',maxFall.toFixed(1),'F',minF.toFixed(2),maxF.toFixed(2));
let lost=0,bad=[]; for(let L=1;L<=1000;L++){ const s=M.getStage(L); if(s.lost){ lost+=s.lost; bad.push(L+':'+s.lost); } } console.log('lost balls',lost,bad.slice(0,20).join(' '));
let mh=0; for(let L=1;L<=1000;L++) mh=Math.max(mh,M.getStage(L).Fh); console.log('max Fh',mh.toFixed(2));
