const fs=require('fs'),A=require('assert');eval(fs.readFileSync(__dirname+'/../src/engine.js','utf8').replace(/^const /gm,'var ')+`
if(process.argv[2]==='check'){let s=fresh();A(!buy(s,G.amino,1));for(let k=0;k<12;k++)tap(s);A(buy(s,G.amino,1)&&!buy(s,G.cell,1));A.equal(fmt(999.6e3),'1.00 M');A.equal(fmt(1234),'1.23 K');
 s=fresh();s.e=1e6;const q=most(s.e,price(s,G.amino));A(price(s,G.amino,q)<=s.e&&price(s,G.amino,q+1)>s.e);
 s=fresh();s.own={amino:5};s.last=0;const w=away(s,3600e3);A(Math.abs(w.e-5*G.amino.rate*3600)<1);s.last=0;A.equal(Math.round(away(s,1e12).sec),86400);A.equal(away(s,5),null);
 s=fresh();s.own={amino:3};s.auto.on=true;s.last=0;const z=away(s,8*3600e3);A(z.bought>20&&s.e>=0&&isFinite(s.e));console.log('8 h away with AUTO bought',z.bought);
 s=fresh();s.ever=true;s.runE=1e19;s.own={fish:3};const g=gain(s);A(reboot(s)===g&&s.meta===g&&!s.own.fish&&s.runs===1&&reboot(s)===0);
 s=fresh();s.val.tot=2e4;A(restart(s,'val')===15&&s.val.rank===1&&s.val.t===15&&!restart(s,'val')&&zOpen(s,'val'));{const o=dOne(s,'val',zDino[0]);A(buyTrait(s,'val',zDino[0])&&s.val.t===10&&dOne(s,'val',zDino[0])===1.5*o&&!buyTrait(s,'val',zDino[5])&&buyTrait(s,'val',zDino[0])&&!buyTrait(s,'val',zDino[0])&&s.val.t===0);s.gem=20;A(shop(s,SHOP[4],0)&&s.val.t===45)}
 s=fresh();s.ever=true;A(zOpen(s,'sp')&&buyIn(s,'sp',zStar[0],1)&&!buyIn(s,'sp',zStar[0],1)&&!dOpen(s,'sp',zStar[2]));
 s=fresh();s.evt.wk=1;s.evt.own=[9];week(s,Date.now());A(s.evt.own.length===0&&s.evt.wk===weekOf(Date.now()));zEarn(s,'evt',4e4);A(s.evt.step===2&&s.gem===20);A.equal(new Date((weekOf(Date.UTC(2027,0,4))*7-3)*864e5).getUTCDay(),1);
 s=fresh();const d1=new Date(2027,0,1,9),g0=s.gem;A(daily(s,d1)===5&&daily(s,d1)===0&&daily(s,new Date(2027,0,2))===5&&s.gem===g0+10);
 s=fresh();s.own={amino:10};A(achieve(s).length===1&&achieve(s).length===0);s.own.amino=200;const g1=s.gem;achieve(s);A(s.gem===g1+10&&s.ach.amino===4);
 s=fresh();s.own={amino:10};const r1=rates(s).e;s.gem=100;A(shop(s,SHOP[2],s.last)&&rates(s).e===2*r1&&s.gem===85);s.last=s.boost+1;A(rates(s).e===r1);
 s=fresh();s.own={amino:10};A(nano(s,s.last)&&!nano(s,s.last+5e3));const e0=s.e;earn(s,1);A(s.e-e0>10&&s.e-e0<30);for(const x of[.1,.6,.85,.97])A(geode(s,0,x));A(!buyLook(s,'candy')&&s.look==='sea');
 s=fresh();s.own={amino:10};s.boost=1800e3;s.last=0;const w2=away(s,3600e3);A(Math.abs(w2.e/(r1*3600)-1.5)<.02,w2.e/(r1*3600));
 for(const st of [{},{ever:true,runE:1e19,nano:{until:0,ready:9e15}}]){s=Object.assign(fresh(),st);if(s.ever)reboot(s);s.auto.on=true;s.auto.nano=false;for(let k=0;k<600;k++){s.last+=500;earn(s,.5);autoStep(s,20)}A(s.own.amino>5&&s.own.dna,'AUTO starts from nothing')}
 s=fresh();s.own={amino:10};const v0=rates(s).e;A(fast(s,s.last)&&!fast(s,s.last+5e3)&&rates(s).e===2*v0);s.boost=0;s.star=s.last+3e4;A(rates(s).e===10*v0);const l0=s.last;s.last=l0;const w3=away(s,l0+3600e3);A(Math.abs(w3.e/(v0*3600)-1)<.01,'a shooting star does not count while away');
 const ids=[...GENS,...Object.values(U)].map(x=>x.id);A.equal(new Set(ids).size,ids.length);for(const g of GENS)A(!g.par||G[g.par]);console.log('checks ok');process.exit()}
const s=fresh();s.auto.on=true;let t=0;const h=x=>x<3600?(x/60).toFixed(1)+'m':(x/3600).toFixed(2)+'h';const T=+process.argv[2];
for(let run=0;run<+process.argv[3];run++){const t0=t,seen={},log=[];while(!s.sing&&t-t0<4e5){const dt=t-t0<600?1:10;t+=dt;earn(s,dt);for(let k=0;k<T*Math.min(dt,2);k++)tap(s);s.last+=dt*1e3;autoStep(s,25*dt);achieve(s);buySing(s);if(!run)for(const g of GENS)if(s.own[g.id]&&!seen[g.id]){seen[g.id]=1;log.push(g.id+' '+h(t-t0))}}
 console.log('taps',T,'run',run,s.sing?h(t-t0):'NOT REACHED','runE',s.runE.toExponential(1),'gain',gain(s),'rank',s.val.rank,s.sp.rank,'evt',s.evt.step,'darwinium',s.gem,'ach',achDone(s),'eng',Object.keys(s.eng).length);if(!run)console.log(log.join(', '));if(!s.sing)break;reboot(s)}
`);
