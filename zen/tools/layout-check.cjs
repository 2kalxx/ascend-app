/* Zen Drop layout check: opens the game on several phone/tablet/PC sizes and reports overlapping UI parts.
   Usage: node zen/tools/layout-check.cjs [path/to/index.html]   (needs Playwright + Chromium) */
const {chromium}=require('playwright'), path=require('path');
const file='file://'+path.resolve(process.argv[2]||path.join(__dirname,'../web/index.html'));
const SIZES=[["small phone",360,640],["Galaxy S",384,854],["Pixel",412,915],["iPhone Pro Max",430,932],["tablet",768,1024],["PC",1366,768]];
const IDS=["top","tl","fpsB","ballCount","news","mm","jump","unlockBar","autoF","bnav"];
(async()=>{ const b=await chromium.launch(); let bad=0;
  for(const [name,w,h] of SIZES){ const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<1000,hasTouch:w<1000,deviceScaleFactor:1}); const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); await p.route(/^https?:\/\//,r=>r.abort());
    await p.addInitScript(()=>{ if(sessionStorage.getItem('lc')) return; sessionStorage.setItem('lc',1); const T=30; localStorage.setItem('zen_state_v3',JSON.stringify({unlocked:50,best:50,coins:3.2e128,total:1e130,ui132:1,panelHidden:true,rebirths:3,pm:207.3,rate:Array(T).fill(0).map((_,i)=>i<10?20:0),val:Array(T).fill(0).map((_,i)=>i<10?60:1),seen:99,wv:2,strk:{n:8},fpsShow:1})); });
    await p.goto(file); await p.waitForTimeout(1500); await p.evaluate(()=>{ document.getElementById('layer').innerHTML=''; }); await p.waitForTimeout(2500); await p.evaluate(()=>{ document.getElementById('layer').innerHTML=''; });
    const r=await p.evaluate(ids=>{ const o={}; for(const id of ids){ const e=document.getElementById(id); if(!e) continue; const cs=getComputedStyle(e); if(cs.display==="none"||cs.visibility==="hidden"||!e.offsetParent&&cs.position!=="fixed") continue; const q=e.getBoundingClientRect(); if(q.width<2||q.height<2) continue; o[id]=[q.left,q.top,q.right,q.bottom]; } const off=[]; document.querySelectorAll('#top > *').forEach((e,i)=>{ const q=e.getBoundingClientRect(); if(q.width>0&&(q.right>innerWidth+1||q.left<-1)) off.push('top bar item '+(e.id||i)+' is cut off'); if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=="visible") off.push('top bar item '+(e.id||e.className||i)+' text is cut off'); }); ['coinT','rateT'].forEach(id=>{ const e=document.getElementById(id); if(e&&e.scrollWidth>e.clientWidth+2) off.push(id+' text is cut off'); }); return {o,off,W:innerWidth,H:innerHeight}; },IDS);
    const out=r.off.slice(); const ks=Object.keys(r.o);
    for(let i=0;i<ks.length;i++){ const a=r.o[ks[i]]; if(a[0]<-1||a[1]<-1||a[2]>r.W+1||a[3]>r.H+1) out.push(`${ks[i]} is off screen`);
      for(let j=i+1;j<ks.length;j++){ const q=r.o[ks[j]], ox=Math.min(a[2],q[2])-Math.max(a[0],q[0]), oy=Math.min(a[3],q[3])-Math.max(a[1],q[1]); if(ox>2&&oy>2) out.push(`${ks[i]} overlaps ${ks[j]} (${Math.round(ox)}×${Math.round(oy)} px)`); } }
    bad+=out.length+errs.length; console.log(`${out.length||errs.length?"✗":"✓"} ${name} ${w}×${h}${out.length?": "+out.join("; "):""}${errs.length?" · errors: "+errs.join(" | "):""}`);
    await p.screenshot({path:path.join(require('os').tmpdir(),`zd-layout-${w}x${h}.png`)}); await c.close(); }
  await b.close(); process.exit(bad?1:0); })();
