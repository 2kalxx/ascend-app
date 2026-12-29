const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const errs=[]; const log=[];
 const saves={fresh:null, old:{v:3,coins:1e12,unlocked:30,best:30,pm:5,intro:1}, native:null};
 for(const [m,sv] of Object.entries(saves)){ const p=await b.newPage({viewport:{width:412,height:915}}); p.on('pageerror',e=>errs.push(m+': '+e.message));
  await p.addInitScript(([m,sv])=>{ if(m==='native') window.AppNative={report(){},checkUpdates(){},apkVersion(){return 5},setReminders(){},askPermission(){},test(){},installApk(){}}; if(sv) localStorage.setItem('zen_state_v3',JSON.stringify(sv)); },[m,sv]);
  await p.goto('file://'+process.cwd()+'/n.html'); await p.waitForTimeout(3000);
  const clr=()=>p.evaluate(()=>{ document.getElementById('layer').innerHTML=''; });
  for(const id of ['menuB','cardB','perkB','troB','hubB','questB','festB']){ await clr(); const ok=await p.evaluate(id=>{ const e=document.getElementById(id); if(e){ e.click(); return 1; } return 0; },id); await p.waitForTimeout(400); }
  // bottom tabs
  const tabs=await p.evaluate(()=>[...document.querySelectorAll('nav button')].map(x=>x.textContent.trim()));
  for(let i=0;i<tabs.length;i++){ await clr(); await p.evaluate(i=>document.querySelectorAll('nav button')[i].click(),i); await p.waitForTimeout(400); }
  await clr(); await p.evaluate(()=>{ const z=window.__z; z.showRelics(); }); await p.waitForTimeout(300);
  await clr(); await p.evaluate(()=>window.__z.showStats()); await p.waitForTimeout(300);
  await clr(); await p.evaluate(()=>window.__z.dbg.openAsc()); await p.waitForTimeout(300);
  if(m==='old'){ await clr(); const r=await p.evaluate(()=>{ const z=window.__z, S=z.v146.S; const out=[]; z.dbg.rebirth(); out.push('reb st'+S.unlocked+' pm'+S.pm); S.pm=1e6; z.dbg.ascend(); out.push('asc '+S.asc+' pm'+S.pm); S.asc=5; z.dbg.transcend(); out.push('trans '+(S.trans||0)+' fin '+isFinite(S.coins)); return out.join(' | '); }); log.push(r); await p.waitForTimeout(800);
   await p.reload(); await p.waitForTimeout(2500); log.push('reload st'+await p.evaluate(()=>window.__z.v146.S.unlocked)); }
  log.push(m+' tabs '+tabs.length); await p.close(); }
 console.log(log.join('\n')); console.log(errs.slice(0,6).join('\n')||'no errors'); await b.close(); })();
