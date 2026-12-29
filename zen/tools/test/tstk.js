const {chromium}=require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:412,height:915}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(sd=>{ localStorage.setItem('zen_state_v3',JSON.stringify(Object.assign({v:3,intro:1},JSON.parse(sd)))); },fs.readFileSync('s50.json','utf8'));
 await p.goto('file://'+process.cwd()+'/n.html'); await p.waitForTimeout(15000);
 await p.evaluate(()=>{ for(const b of window.__z.v146.balls){ b._sx=b.x; b._sy=b.y; b._m=1; } });
 await p.waitForTimeout(20000);
 const r=await p.evaluate(()=>{ const z=window.__z, out={}; let n=0,st=0; for(const b of z.v146.balls){ if(!b._m) continue; n++; if(Math.hypot(b.x-b._sx,b.y-b._sy)<4){ st++; const L=z.dbg.stageAt(b.y); out[L]=(out[L]||0)+1; } } return {n,st,by:out,names:Object.keys(out).map(L=>L+':'+(z.dbg.getStage(+L).name||''))}; });
 console.log(JSON.stringify(r)); console.log(errs.slice(0,3).join('|')||'no errors'); await b.close(); })();
