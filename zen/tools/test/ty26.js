// "Your 2026" card with a fake clock: hidden on Dec 30 and Jan 7, there Dec 31 - Jan 6, and January does not change its numbers. node ty26.js [page] [screenshot]
const {chromium}=require('playwright'),path=require('path'),assert=require('assert');
const page=path.resolve(process.argv[2]||__dirname+'/../../web/index.html');
(async()=>{ const b=await chromium.launch(), errs=[];
 await Promise.all([['2026-12-30T12:00',0],['2026-12-31T09:00',1],['2027-01-06T12:00',1,1],['2027-01-07T00:10',0,1]].map(async([t,on,kept],i)=>{ const c=await b.newContext({viewport:{width:412,height:915},timezoneId:'Europe/Berlin'}), p=await c.newPage(); p.on('pageerror',e=>errs.push(t+' '+e.message));
  await p.clock.install({time:new Date(t+':00+01:00')}); await p.addInitScript(k=>localStorage.setItem('zen_state_v3',JSON.stringify({v:3,intro:1,coins:1e9,total:5e12,unlocked:12,best:12,playT:7300,dropN:12345,starN:3,...(k?{y26:[['⏱️ Time played','KEPT']]}:{})})),kept);
  await p.goto('file://'+page); await p.waitForTimeout(8000);
  const r=await p.evaluate(()=>{ document.getElementById('layer').innerHTML=''; document.getElementById('menuB').click(); const x=document.querySelector('#layer #y26B'); if(!x) return null; x.click(); return document.getElementById('layer').textContent; });
  assert.equal(!!r,!!on,t+' button'); if(on) assert(r.includes('Your 2026')&&(kept?r.includes('KEPT'):r.includes('Best stage')&&!/NaN|undefined/.test(r)),t+' '+r);
  if(i===1&&process.argv[3]){ await p.waitForTimeout(500); await p.screenshot({path:process.argv[3]}); } console.log('ok',t); await c.close(); }));
 console.log(errs.join('\n')||'no errors'); await b.close(); process.exit(errs.length?1:0); })().catch(e=>{ console.error(e.message); process.exit(1); });
