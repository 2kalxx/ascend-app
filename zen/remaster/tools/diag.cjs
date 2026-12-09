const M=require('./load.cjs')(['config.js','util.js','physics.js','machines.js','world.js'],['getStage','mechOf','modOf','newBall','moveBall','splitTwin']);
const bad={}, hiF=[];
for(let L=1;L<=1000;L++){ const s=M.getStage(L); if(s.lost){ const k=(s.name)+'|'+s.mod; bad[k]=(bad[k]||0)+s.lost; } if(s.F>20) hiF.push(L+':'+s.name+'/'+s.mod+'='+s.F.toFixed(1)); }
console.log(JSON.stringify(bad,null,0)); console.log('hiF',hiF.length, hiF.slice(0,30).join(' '));
const byN={}, byM={}; for(let L=11;L<=1000;L++){ const s=M.getStage(L); (byN[s.name]=byN[s.name]||[]).push(s.F); (byM[s.mod]=byM[s.mod]||[]).push(s.F); }
const avg=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1); console.log('machines',Object.entries(byN).map(([k,v])=>k+' '+avg(v)).join(', ')); console.log('mods',Object.entries(byM).map(([k,v])=>k+' '+avg(v)).join(', '));
