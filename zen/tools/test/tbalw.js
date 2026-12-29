const {chromium}=require('playwright');
const [file,mins,seed]=[process.argv[2],+process.argv[3],process.argv[4]||'{}'];
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:412,height:915}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(sd=>{ const st=Object.assign({v:3,intro:1,auto:1},JSON.parse(sd)); localStorage.setItem('zen_state_v3',JSON.stringify(st)); },seed);
 await p.goto('file://'+process.cwd()+'/'+file); await p.waitForTimeout(2000);
 await p.evaluate(()=>{ const S=window.__z.v146.S; S.auto=1; setInterval(()=>{ const l=document.getElementById('layer'); const ok=l&&l.querySelector('#ok,#close,#yes'); if(ok&&!l.querySelector('[data-p]')) ok.click(); },1500); });
 const t0=Date.now(); const out=[];
 while(Date.now()-t0<mins*60000){ await p.waitForTimeout(30000);
  out.push(await p.evaluate(()=>{ const z=window.__z.v146, S=z.S; const c=S.coins, r=z.rateNow; return Math.round((performance.now())/1000)+'s st'+S.unlocked+' log$'+(c>0?Math.log10(c).toFixed(1):'0')+(S.ZE?'+'+S.ZE*100:'')+' log/s '+(r>0?Math.log10(r).toFixed(1):'0')+' wMax '+[0,1,2].map(w=>Math.max(0,...(S.sbV||[]).slice(w*30,w*30+30).map(x=>x|0))).join('/')+' perks '+Object.values(S.perks||{}).reduce((a,b)=>a+b,0)+' fin '+(isFinite(c)&&isFinite(r)); })); }
 console.log(file+'\n'+out.join('\n')+'\nstLog '+JSON.stringify(await p.evaluate(()=>window.__z.v146.S.stLog))+'\n'+(errs.slice(0,3).join('|')||'no errors')); await b.close(); process.exit(0); })();
