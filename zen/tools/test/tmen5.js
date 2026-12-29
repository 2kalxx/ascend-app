const {chromium}=require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage({viewport:{width:412,height:915}}); const e=[]; p.on('pageerror',x=>e.push(x.message));
 await p.addInitScript(()=>{ localStorage.setItem('zen_state_v3','{"unlocked":40,"best":40,"seen":99,"wv":2,"ui132":1,"nx":{"intro":1},"auto":1,"lastVer":400}'); });
 await p.goto('file://'+process.cwd()+'/'+process.argv[2]); await p.waitForTimeout(1500);
 const log=[]; for(let t=0;t<30;t++){ await p.evaluate(()=>{ if(!/Version/.test(document.getElementById('layer').textContent)){ document.getElementById('layer').innerHTML=''; document.getElementById('menuB').click(); } }); await p.waitForTimeout(1000); const tx=await p.evaluate(()=>document.getElementById('layer').textContent); if(!/Version/.test(tx)) log.push(t+'s:'+tx.slice(0,40)); }
 console.log('menu replaced',log.length,'times',log.slice(0,6).join(' || ')); console.log(e[0]||'no errors'); await b.close(); })();
