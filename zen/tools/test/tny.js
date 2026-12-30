// Turn of the year with a fake clock: Upcoming lines, power hour x2, gift once, resolutions, seasons off in time. node tny.js [page] [screenshot]
const {chromium}=require('playwright'),path=require('path'),assert=require('assert');
const page=path.resolve(process.argv[2]||__dirname+'/../../web/index.html');
const T=[['2026-12-30T09:00',['fireworks in','power hour (every','New Year gift and 5','Winterfest and'],1,0],['2026-12-31T20:00',['power hour (every','New Year gift and 5','Winterfest and'],1,0],['2026-12-31T23:40',['Power hour is on','New Year gift and 5','Winterfest and'],2,0],['2027-01-01T00:10',['Power hour is on','Resolutions end','Winterfest and'],2,1],['2027-01-06T12:00',['Resolutions end','Winterfest and'],1,1],['2027-01-07T12:00',['Resolutions end'],1,1],['2027-01-08T00:10',[],1,0]];
const ALL=['fireworks in','power hour (every','Power hour is on','New Year gift and 5','Resolutions end','Winterfest and'];
(async()=>{ const b=await chromium.launch(), errs=[];
 await Promise.all(T.map(async([t,want,m,res],i)=>{ const c=await b.newContext({viewport:{width:412,height:915},timezoneId:'Europe/Berlin'}), p=await c.newPage(); p.on('pageerror',e=>errs.push(t+' '+e.message));
  await p.clock.install({time:new Date(t+':00+01:00')}); await p.addInitScript(()=>localStorage.getItem('zen_state_v3')||localStorage.setItem('zen_state_v3',JSON.stringify({v:3,intro:1,coins:1e9,unlocked:12,best:12})));
  await p.goto('file://'+page); await p.waitForTimeout(9000);
  const r=await p.evaluate(()=>{ document.getElementById('layer').innerHTML=''; document.getElementById('menuB').click(); const x=document.getElementById('layer'); return {t:x.textContent,res:!!x.querySelector('#nyrB'),S:{ny:window.__z.v146.S.nyN||0}}; });
  for(const k of ALL) assert.equal(r.t.includes(k),want.includes(k),t+' '+k); assert.equal(r.res,!!res,t+' resolutions button'); assert.equal(r.S.ny,t>='2027-01-01'&&t<'2027-01-07'?1:0,t+' gift');
  if(process.argv[3]&&!i){ await p.evaluate(()=>{ const e=[...document.querySelectorAll('#layer .srow')].find(e=>e.textContent.includes('Upcoming')); for(let q=e;q;q=q.parentElement) if(q.tagName==='DETAILS') q.open=true; e.style.display=''; e.scrollIntoView({block:'center'}); }); await p.waitForTimeout(300); await p.screenshot({path:process.argv[3]}); }
  console.log('ok',t); await c.close(); }));
 console.log(errs.join('\n')||'no errors'); await b.close(); process.exit(errs.length?1:0); })().catch(e=>{ console.error(e.message); process.exit(1); });
