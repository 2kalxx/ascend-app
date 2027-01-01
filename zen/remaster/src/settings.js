/* ============ settings.js – the classic settings, back: AUTO with profiles, the music player with seasonal tracks, vibration,
   power saving, FPS + ball limits, number format, fullscreen + PC keys, backups and cloud sync ============ */
/* ---------- 🎵 the classic music player (seasonal + classic tracks) ---------- */
const MUSIC=(()=>{ let on=false, mg=null, rv=null, dry=null, timer=null, nextT=0, step=0, bar=0, noiseBuf=null, bag=[], tr=null, mel=null, curName="";
  const TRACKS=[
    {name:"Skyward Oath",bpm:92,root:50,minor:1,prog:[0,5,2,6],seed:11},{name:"Ember Crown",bpm:100,root:52,minor:1,prog:[0,3,5,4],seed:23},
    {name:"Last Light Rising",bpm:84,root:48,minor:0,prog:[0,4,5,3],seed:37},{name:"Iron Horizon",bpm:108,root:45,minor:1,prog:[0,6,5,6],seed:41},
    {name:"Glass Citadel",bpm:96,root:53,minor:0,prog:[3,0,4,5],seed:59},{name:"Northwind March",bpm:112,root:47,minor:1,prog:[5,6,0,0],seed:67},
    {name:"Heart of the Storm",bpm:120,root:50,minor:1,prog:[0,5,3,4],seed:73},{name:"Golden Dawn",bpm:88,root:55,minor:0,prog:[5,3,0,4],seed:89},
    {name:"Starfall Requiem",bpm:80,root:49,minor:1,prog:[0,2,6,5],seed:97},{name:"Titan's Promise",bpm:104,root:51,minor:0,prog:[0,5,3,4],seed:101},
    {name:"Phoenix Ascent",bpm:116,root:46,minor:1,prog:[0,6,5,4],seed:113},
    // v73: Celtic fire laments – drone, driving frame drums, a singing modal lead with ornaments, low whistle
    {name:"Ember Lament",bpm:146,root:48,minor:1,phry:1,prog:[0,6,5,6],seed:131,celt:1},{name:"Fires of Ys",bpm:140,root:50,minor:1,prog:[0,5,6,0],seed:137,celt:1},
    {name:"Stone Circle",bpm:150,root:45,minor:1,phry:1,prog:[0,1,0,6],seed:149,celt:1},{name:"Highland Pyre",bpm:144,root:52,minor:1,prog:[0,6,3,0],seed:151,celt:1},
    {name:"Sea of Embers",bpm:138,root:43,minor:1,prog:[0,5,6,4],seed:163,celt:1},
    // v85: four more for the second tower
    {name:"Crystal Spires",bpm:98,root:52,minor:0,prog:[0,3,4,5],seed:173},{name:"Void Sovereign",bpm:110,root:45,minor:1,prog:[0,6,5,1],seed:181},{name:"Moonlit Moor",bpm:142,root:47,minor:1,prog:[0,6,0,5],seed:191,celt:1},{name:"Tides of Avalon",bpm:136,root:50,minor:1,phry:1,prog:[0,1,6,0],seed:197,celt:1}];
  /* v125: seasonal tracks – they play automatically in their season (☰ → Music: Season mix / Season only / Classic) */
  const SSN_TR=[
    {name:"Snowfall Waltz",ssn:"winter",bpm:100,root:53,minor:0,prog:[0,5,3,4],seed:211},{name:"Silver Bells Ride",ssn:"winter",bpm:120,root:55,minor:0,prog:[0,3,4,0],seed:223},
    {name:"Frosted Hearth",ssn:"winter",bpm:88,root:50,minor:1,prog:[0,5,3,6],seed:227},{name:"Northern Lights",ssn:"winter",bpm:96,root:52,minor:0,prog:[5,3,0,4],seed:229},
    {name:"Petal Breeze",ssn:"spring",bpm:108,root:55,minor:0,prog:[0,4,5,3],seed:233},{name:"Morning Dew",ssn:"spring",bpm:96,root:53,minor:0,prog:[3,0,4,0],seed:239},
    {name:"Blossom Parade",ssn:"spring",bpm:116,root:57,minor:0,prog:[0,3,0,4],seed:241},{name:"Meadow Song",ssn:"spring",bpm:100,root:52,minor:0,prog:[0,5,3,4],seed:251},
    {name:"Coral Sunset",ssn:"summer",bpm:112,root:52,minor:0,prog:[0,4,5,3],seed:257},{name:"Island Hop",ssn:"summer",bpm:124,root:55,minor:0,prog:[0,3,4,4],seed:263},
    {name:"Sunlit Waves",ssn:"summer",bpm:118,root:50,minor:0,prog:[3,4,0,0],seed:269},{name:"Lemonade Sky",ssn:"summer",bpm:126,root:57,minor:0,prog:[0,5,3,4],seed:271},
    {name:"Amber Leaves",ssn:"autumn",bpm:86,root:50,minor:1,prog:[0,5,6,4],seed:277},{name:"Harvest Moon",ssn:"autumn",bpm:92,root:48,minor:0,prog:[0,5,3,4],seed:281},
    {name:"Hearthside Tale",ssn:"autumn",bpm:84,root:45,minor:1,prog:[0,3,6,5],seed:283},{name:"Misty Orchard",ssn:"autumn",bpm:94,root:52,minor:1,prog:[0,6,5,6],seed:293}];
  const SSN_IC={winter:"❄️",spring:"🌸",summer:"☀️",autumn:"🍂"};
  const SEC0=[["intro",4],["build",8],["climax",16],["outro",4]], SEC1=[["intro",8],["build",8],["climax",16],["outro",8]]; let SEC=SEC0, BARS=32;
  const hz=m=>440*Math.pow(2,(m-69)/12);
  const scale=()=>tr.phry?[0,1,3,5,7,8,10]:tr.minor?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11];
  const deg=(d,oct)=>{ const sc=scale(), o=Math.floor(d/7); return tr.root+12*(oct+o)+sc[((d%7)+7)%7]; };
  const chordOf=b=>{ const d=tr.prog[b%4]; return [deg(d,0),deg(d+2,0),deg(d+4,0)]; };
  const secOf=b=>{ let a=0; for(const [n,l] of SEC){ if(b<a+l) return [n,b-a]; a+=l; } return ["outro",3]; };
  function noise(){ if(noiseBuf) return noiseBuf; const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate), d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; return noiseBuf=b; }
  function out(node,wet){ node.connect(dry); if(wet) { const s=AC.createGain(); s.gain.value=wet; node.connect(s).connect(rv); } }
  function env(g,t,a,peak,hold,rel){ g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(peak,t+a); g.gain.setValueAtTime(peak,t+a+hold); g.gain.exponentialRampToValueAtTime(0.0001,t+a+hold+rel); }
  function strings(m,t,len,vol){ const f=AC.createBiquadFilter(), g=AC.createGain(); f.type="lowpass"; f.frequency.value=1300; env(g,t,0.5,vol,Math.max(0.1,len-0.5),0.8); f.connect(g); out(g,0.55);
    for(const det of [-9,0,8]){ const o=AC.createOscillator(); o.type="sawtooth"; o.frequency.value=hz(m); o.detune.value=det; o.connect(f); o.start(t); o.stop(t+len+1); } }
  function choir(m,t,len,vol){ const f=AC.createBiquadFilter(), g=AC.createGain(); f.type="bandpass"; f.frequency.value=750; f.Q.value=1.4; env(g,t,0.7,vol,Math.max(0.1,len-0.7),1); f.connect(g); out(g,0.7);
    for(const det of [-6,6]){ const o=AC.createOscillator(), lfo=AC.createOscillator(), lg=AC.createGain(); o.type="triangle"; o.frequency.value=hz(m); o.detune.value=det; lfo.frequency.value=5; lg.gain.value=6; lfo.connect(lg).connect(o.detune); o.connect(f); o.start(t); o.stop(t+len+1.2); lfo.start(t); lfo.stop(t+len+1.2); } }
  function pluck(m,t,vol){ const o=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(); o.type="sawtooth"; o.frequency.value=hz(m); f.type="lowpass"; f.frequency.setValueAtTime(2600,t); f.frequency.exponentialRampToValueAtTime(500,t+0.12); env(g,t,0.004,vol,0.02,0.12); o.connect(f).connect(g); out(g,0.3); o.start(t); o.stop(t+0.25); }
  function brass(m,t,len,vol){ const f=AC.createBiquadFilter(), g=AC.createGain(); f.type="lowpass"; f.frequency.setValueAtTime(500,t); f.frequency.linearRampToValueAtTime(2400,t+0.12); f.frequency.linearRampToValueAtTime(1500,t+len); env(g,t,0.05,vol,Math.max(0.05,len-0.1),0.3); f.connect(g); out(g,0.45);
    for(const det of [-7,7]){ const o=AC.createOscillator(); o.type="sawtooth"; o.frequency.value=hz(m); o.detune.value=det; o.connect(f); o.start(t); o.stop(t+len+0.5); } }
  function bell(m,t,vol){ const o=AC.createOscillator(), g=AC.createGain(); o.type="triangle"; o.frequency.value=hz(m); env(g,t,0.003,vol,0.01,0.9); o.connect(g); out(g,0.6); o.start(t); o.stop(t+1.1); }
  function taiko(t,vol,pitch){ const o=AC.createOscillator(), g=AC.createGain(); o.frequency.setValueAtTime(pitch||90,t); o.frequency.exponentialRampToValueAtTime(38,t+0.3); env(g,t,0.003,vol,0.02,0.45); o.connect(g); out(g,0.35); o.start(t); o.stop(t+0.6);
    const n=AC.createBufferSource(), f=AC.createBiquadFilter(), ng=AC.createGain(); n.buffer=noise(); f.type="lowpass"; f.frequency.value=900; env(ng,t,0.002,vol*0.5,0.01,0.12); n.connect(f).connect(ng); out(ng,0.3); n.start(t,Math.random()*0.5); n.stop(t+0.2); }
  function snare(t,vol){ const n=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); n.buffer=noise(); f.type="bandpass"; f.frequency.value=1900; f.Q.value=0.7; env(g,t,0.002,vol,0.01,0.18); n.connect(f).connect(g); out(g,0.5); n.start(t,Math.random()*0.5); n.stop(t+0.3); }
  function cymbal(t,vol){ const n=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); n.buffer=noise(); n.loop=true; f.type="highpass"; f.frequency.value=6000; env(g,t,0.01,vol,0.05,2.2); n.connect(f).connect(g); out(g,0.6); n.start(t); n.stop(t+2.5); }
  function voice(m,t,len,vol,grace){ /* a singing lead: sawtooth through "ah" formants, delayed vibrato, grace-note ornaments */ const o=AC.createOscillator(), f1=AC.createBiquadFilter(), f2=AC.createBiquadFilter(), lp=AC.createBiquadFilter(), g=AC.createGain(), lfo=AC.createOscillator(), lg=AC.createGain();
    o.type="sawtooth"; if(grace){ o.frequency.setValueAtTime(hz(m+grace),t); o.frequency.setTargetAtTime(hz(m),t+0.07,0.025); } else { o.frequency.setValueAtTime(hz(m-0.5),t); o.frequency.setTargetAtTime(hz(m),t,0.03); }
    lfo.frequency.value=5.4; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(len>0.5?22:6,t+Math.min(0.6,len)); lfo.connect(lg).connect(o.detune);
    f1.type="bandpass"; f1.frequency.value=720; f1.Q.value=5; f2.type="bandpass"; f2.frequency.value=1180; f2.Q.value=7; lp.type="lowpass"; lp.frequency.value=3200;
    env(g,t,0.07,vol,Math.max(0.05,len-0.12),0.35); o.connect(f1).connect(g); o.connect(f2).connect(g); g.connect(lp); out(lp,0.65); o.start(t); o.stop(t+len+0.5); lfo.start(t); lfo.stop(t+len+0.5); }
  function whistle(m,t,len,vol){ const o=AC.createOscillator(), g=AC.createGain(), lfo=AC.createOscillator(), lg=AC.createGain(); o.type="sine"; o.frequency.value=hz(m); lfo.frequency.value=6; lg.gain.value=10; lfo.connect(lg).connect(o.detune); env(g,t,0.04,vol,Math.max(0.05,len-0.08),0.2); o.connect(g); out(g,0.6); o.start(t); o.stop(t+len+0.3); lfo.start(t); lfo.stop(t+len+0.3);
    const n=AC.createBufferSource(), f=AC.createBiquadFilter(), ng=AC.createGain(); n.buffer=noise(); f.type="bandpass"; f.frequency.value=hz(m)*2; f.Q.value=8; env(ng,t,0.02,vol*0.25,Math.max(0.05,len-0.08),0.15); n.connect(f).connect(ng); out(ng,0.5); n.start(t,Math.random()*0.5); n.stop(t+len+0.2); }
  function drone(m,t,len,vol){ const f=AC.createBiquadFilter(), g=AC.createGain(); f.type="lowpass"; f.frequency.value=900; env(g,t,0.3,vol,Math.max(0.1,len-0.3),0.5); f.connect(g); out(g,0.4);
    for(const [mm,det] of [[m,-5],[m,5],[m+7,0]]){ const o=AC.createOscillator(); o.type="sawtooth"; o.frequency.value=hz(mm); o.detune.value=det; o.connect(f); o.start(t); o.stop(t+len+0.6); } }
  function makeVox(seed){ let a=seed>>>0; const r=()=>{ a=(a*1664525+1013904223)>>>0; return a/4294967296; };
    const RH=[[8,4,4],[12,4],[6,2,8],[16],[4,4,8],[8,8],[2,2,4,8]], out=[]; let d=4+Math.floor(r()*2);
    for(let b=0;b<4;b++){ const rh=RH[Math.floor(r()*RH.length)]; let s=0; rh.forEach((len,i)=>{ d+=(r()<0.5?-1:1)*(r()<0.75?1:2); if(b===3&&i===rh.length-1) d=7; d=Math.max(3,Math.min(11,d)); out.push([b,s,len,d,len>=6&&r()<0.6?(r()<0.5?1:2):0]); s+=len; }); }
    return out; }
  function scheduleCelt(t,SP){ const [sec,sb]=secOf(bar), ph=bar%4, d0=tr.prog[ph];
    if(step===0){ drone(tr.root-12,t,SP*16,sec==="intro"?0.02:0.028); if(sec!=="intro") choir(deg(d0+4,0)+12,t,SP*16,sec==="climax"?0.035:0.022); if(sec==="climax"||sec==="outro") strings(deg(d0,0),t,SP*16,0.014);
      if((sec==="intro"&&sb===0)||(sec==="climax"&&sb===0)) cymbal(t,0.06); }
    // voice: the whole song, quieter in the intro, an octave answer from the whistle in the climax
    if(sec!=="outro"||sb<4) for(const [b,s,len,d,gr] of mel) if(b===ph&&s===step){ voice(deg(d,1)-(sec==="intro"&&bar%8<4?12:0),t,SP*len*0.95,sec==="intro"?0.05:0.065,gr?(gr===1?1:2):0); if(sec==="climax"&&bar%8>=4) whistle(deg(d,2),t,SP*len*0.9,0.035); }
    if(sec==="build"||sec==="climax"){ if(step%2===0) pluck(tr.root+(step%8===4?7:0)+(step===12?12:0),t,0.02+(sec==="climax"?0.008:0)); // driving bass ostinato
      if(step===0||step===3||step===8||step===11) taiko(t,sec==="climax"?0.36:0.22+0.015*sb,step===3||step===11?120:85); if(step===4||step===12) snare(t,sec==="climax"?0.09:0.05);
      hissT(t,step%4===2?0.05:0.022); }
    if(sec==="intro"&&sb>=4&&step%8===0) taiko(t,0.15,70);
    if(sec==="outro"&&step===0&&sb%2===0) taiko(t,0.25,60); }
  function hissT(t,vol){ const n=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); n.buffer=noise(); f.type="highpass"; f.frequency.value=7000; env(g,t,0.002,vol,0.005,0.05); n.connect(f).connect(g); out(g,0.2); n.start(t,Math.random()*0.5); n.stop(t+0.1); }
  function makeMel(seed){ let a=seed>>>0; const r=()=>{ a=(a*1664525+1013904223)>>>0; return a/4294967296; };
    const RH=[[4,4,4,4],[8,4,4],[4,4,8],[6,2,8],[2,2,4,8],[12,4],[4,2,2,8]], out=[]; let d=4+Math.floor(r()*3);
    for(let b=0;b<4;b++){ const rh=RH[Math.floor(r()*RH.length)], cd=tr.prog[b]; let s=0; rh.forEach((len,i)=>{ const ct=[cd,cd+2,cd+4,cd+7].map(x=>x+(x<d-3?7:0));
        d=i===0?ct.reduce((p,c)=>Math.abs(c-d)<Math.abs(p-d)?c:p,ct[0]):d+(r()<0.5?-1:1)*(r()<0.7?1:2); d=Math.max(2,Math.min(12,d)); out.push([b,s,len,d]); s+=len; }); }
    out[out.length-1][3]=7; return out; }
  /* v125 seasonal instruments */
  function jingle(t,vol){ for(let i=0;i<3;i++){ const n=AC.createBufferSource(), f=AC.createBiquadFilter(), g=AC.createGain(); n.buffer=noise(); f.type="bandpass"; f.frequency.value=7500+i*900; f.Q.value=3; const tt=t+i*0.014; env(g,tt,0.001,vol,0.01,0.09); n.connect(f).connect(g); out(g,0.3); n.start(tt,Math.random()*0.5); n.stop(tt+0.15); } }
  function marimba(m,t,vol){ for(const [mul,v,d] of [[1,1,0.45],[4,0.25,0.08]]){ const o=AC.createOscillator(), g=AC.createGain(); o.type="sine"; o.frequency.value=hz(m)*mul; env(g,t,0.002,vol*v,0.005,d); o.connect(g); out(g,0.35); o.start(t); o.stop(t+d+0.1); } }
  function steel(m,t,vol){ for(const [mul,v,d] of [[1,1,0.55],[2,0.45,0.35],[3.01,0.22,0.22]]){ const o=AC.createOscillator(), g=AC.createGain(); o.type="sine"; o.frequency.setValueAtTime(hz(m)*mul*1.01,t); o.frequency.exponentialRampToValueAtTime(hz(m)*mul,t+0.05); env(g,t,0.003,vol*v,0.01,d); o.connect(g); out(g,0.4); o.start(t); o.stop(t+d+0.1); } }
  function harp(m,t,vol){ const o=AC.createOscillator(), f=AC.createBiquadFilter(), g=AC.createGain(); o.type="triangle"; o.frequency.value=hz(m); f.type="lowpass"; f.frequency.setValueAtTime(3000,t); f.frequency.exponentialRampToValueAtTime(700,t+0.4); env(g,t,0.003,vol,0.02,0.9); o.connect(f).connect(g); out(g,0.55); o.start(t); o.stop(t+1.1); }
  function celesta(m,t,vol){ for(const [mul,v] of [[1,1],[2,0.3]]){ const o=AC.createOscillator(), g=AC.createGain(); o.type="sine"; o.frequency.value=hz(m)*mul; env(g,t,0.002,vol*v,0.01,mul>1?0.4:1.1); o.connect(g); out(g,0.6); o.start(t); o.stop(t+1.3); } }
  function chirp(t,vol){ for(let i=0;i<2;i++){ const o=AC.createOscillator(), g=AC.createGain(), tt=t+i*0.11, f0=2600+Math.random()*800; o.type="sine"; o.frequency.setValueAtTime(f0,tt); o.frequency.exponentialRampToValueAtTime(f0*1.5,tt+0.07); env(g,tt,0.005,vol,0.02,0.05); o.connect(g); out(g,0.5); o.start(tt); o.stop(tt+0.12); } }
  function scheduleSsn(t,SP){ const [sec,sb]=secOf(bar), ch=chordOf(bar), ph=bar%4, z=tr.ssn, full=sec==="build"||sec==="climax", cl=sec==="climax";
    if(step===0){ const len=SP*16; if(sec==="intro"&&sb===0||cl&&sb===0) cymbal(t,z==="summer"?0.03:0.05);
      if(z==="winter"||z==="autumn"){ ch.forEach(m=>strings(m,t,len,sec==="intro"?0.01:0.015)); strings(ch[0]-12,t,len,0.016); if(cl&&z==="winter") choir(ch[2]+12,t,len,0.035); }
      else ch.forEach(m=>strings(m,t,len,0.008)); }
    /* bass */
    if(z==="winter"&&full&&(step===0||step===8)) pluck(ch[0]-12,t,0.03);
    if(z==="autumn"&&full&&(step===0||step===8)) harp(ch[0]-12+(step===8?7:0),t,0.06);
    if(z==="spring"&&full&&step%8===0) marimba(ch[0]-12,t,0.08);
    if(z==="summer"&&full&&[0,3,6,8,11,14].includes(step)) pluck(ch[0]-12+(step===6||step===14?12:0),t,0.03);
    /* comping */
    if(z==="winter"&&step%2===0&&sec!=="outro") celesta(ch[(step>>1)%3]+24,t,sec==="intro"?0.025:0.03);
    if(z==="spring"&&step%2===0&&sec!=="outro") marimba(ch[(step>>1)%3]+12,t,0.05);
    if(z==="summer"&&full&&[2,6,10,14].includes(step)) ch.forEach(m=>steel(m+12,t,0.018));
    if(z==="autumn"&&step%2===0) harp(ch[(step>>1)%3]+(step>=8?12:0),t,0.04);
    /* melody */
    if(full||sec==="outro"&&sb<2) for(const [b,s_,len,d] of mel) if(b===ph&&s_===step){ const v=cl?1:0.6;
      if(z==="winter"){ bell(deg(d,2),t,0.05*v); if(cl) strings(deg(d,1),t,SP*len*0.9,0.012); }
      else if(z==="spring") whistle(deg(d,2),t,SP*len*0.9,0.04*v);
      else if(z==="summer") steel(deg(d,1)+12,t,0.06*v);
      else { brass(deg(d,1),t,SP*len*0.9,0.03*v); if(cl&&bar%8>=4) whistle(deg(d,2),t,SP*len*0.85,0.025); } }
    /* percussion */
    if(z==="winter"&&full&&step%2===0) jingle(t,step%4===0?0.05:0.03); if(z==="winter"&&cl&&step===0) taiko(t,0.18,70);
    if(z==="spring"&&full&&step%2===0) hissT(t,0.015); if(z==="spring"&&(sec==="intro"||sec==="outro")&&step===4&&Math.random()<0.5) chirp(t,0.03);
    if(z==="summer"&&full){ if(step===0||step===8) taiko(t,0.25,62); if(step===4||step===12) snare(t,0.06); hissT(t,step%2?0.012:0.022); }
    if(z==="autumn"&&cl&&(step===0||step===6||step===10)) taiko(t,0.18,75); if(z==="autumn"&&full&&(step===4||step===12)) snare(t,0.025); }
  const bags={}; let lastSsn=false;
  function musSeason(){ if(window.__musSsn) return window.__musSsn; const d=new Date(), m=d.getMonth(); return m===11||m<=1||(m===10&&d.getDate()>=30)?"winter":m<=4?"spring":m<=7?"summer":"autumn"; }
  function pickFrom(key,list){ let b=bags[key]; if(!b||!b.length){ b=bags[key]=list.map((_,i)=>i).sort(()=>Math.random()-.5); if(tr&&list[b[0]]===tr) b.push(b.shift()); } return list[b.shift()]; }
  function nextTrack(){ const z=musSeason(), mode=(typeof S!=="undefined"&&S&&S.opt&&S.opt.musMode)||"mix", sl=SSN_TR.filter(x=>x.ssn===z), useS=mode==="season"||(mode==="mix"&&!lastSsn);
    tr=mode!=="classic"&&useS&&sl.length?pickFrom("s_"+z,sl):pickFrom("all",TRACKS); lastSsn=!!tr.ssn; SEC=tr.celt?SEC1:SEC0; BARS=SEC.reduce((a,x)=>a+x[1],0); mel=tr.celt?makeVox(tr.seed):makeMel(tr.seed); bar=0; step=0; curName=(tr.ssn?SSN_IC[tr.ssn]+" ":"")+tr.name; if(!document.hidden&&typeof floatText==="function") setTimeout(()=>floatText("🎵 "+curName,innerWidth/2-70,innerHeight/2+60),300); }
  function schedule(){ const SP=60/tr.bpm/4; // 16th notes
    while(nextT<AC.currentTime+0.4){ if(tr.ssn){ scheduleSsn(nextT,SP); step++; if(step>=16){ step=0; bar++; if(bar>=BARS){ nextTrack(); nextT+=SP; return; } } nextT+=SP; continue; } if(tr.celt){ scheduleCelt(nextT,SP); step++; if(step>=16){ step=0; bar++; if(bar>=BARS){ nextTrack(); nextT+=SP; return; } } nextT+=SP; continue; } const t=nextT, [sec,sb]=secOf(bar), ch=chordOf(bar), ph=bar%4, beat=step%4===0;
      if(step===0){ const len=SP*16;
        if(sec==="intro"&&sb===0||sec==="climax"&&sb===0) cymbal(t,sec==="climax"?0.09:0.04);
        strings(ch[0]-12,t,len,sec==="intro"?0.018:0.026); ch.forEach(m=>strings(m,t,len,sec==="intro"?0.012:0.018));
        if(sec!=="intro") choir(ch[2]+12,t,len,sec==="climax"?0.05:0.03);
        if(sec==="climax"){ brass(ch[0]-12,t,SP*6,0.05); brass(ch[0]-5,t,SP*6,0.035); } }
      if(sec==="intro"&&step%4===0) bell(ch[(step/4)%3]+24,t,0.035);
      if(sec==="build"||sec==="climax"){ const pat=[0,12,7,12]; if(step%2===0||sec==="climax") pluck(ch[0]+pat[(step>>1)%4],t,sec==="climax"?0.03:0.022+0.002*sb); }
      // drums: sparse in intro, building, full in climax
      if(sec==="intro"&&step===0) taiko(t,0.25,70);
      if(sec==="build"){ if(step===0||step===10) taiko(t,0.3+0.03*sb); if(sb>=4&&(step===6||step===14)) taiko(t,0.22,120); if(sb===7&&step>=8&&step%2===0) snare(t,0.05+0.012*(step-8)); }
      if(sec==="climax"){ if(step===0||step===6||step===10) taiko(t,0.42); if(step===4||step===12) snare(t,0.11); if(step===14) taiko(t,0.28,130); }
      if(sec==="outro"&&step===0&&sb<2) taiko(t,0.3,60);
      if(sec==="climax") for(const [b,s,len,d] of mel) if(b===ph&&s===step) brass(deg(d,1),t,SP*len*0.95,0.055);
      step++; if(step>=16){ step=0; bar++; if(bar>=BARS){ nextTrack(); nextT+=SP; return; } } nextT+=SP; } }
  function impulse(){ const len=AC.sampleRate*2.6, b=AC.createBuffer(2,len,AC.sampleRate); for(let c=0;c<2;c++){ const d=b.getChannelData(c); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.4); } return b; }
  return {
    get on(){ return on; }, get track(){ return curName; }, get season(){ return musSeason(); }, ssnTracks:SSN_TR, skip(){ nextTrack(); },
    start(){ if(on) return; try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume();
      mg=AC.createGain(); mg.gain.setValueAtTime(0.0001,AC.currentTime); mg.gain.linearRampToValueAtTime(0.75,AC.currentTime+2); const cp=AC.createDynamicsCompressor(); cp.threshold.value=-18; cp.ratio.value=4; mg.connect(cp).connect(AC.destination);
      dry=AC.createGain(); dry.gain.value=1; dry.connect(mg); rv=AC.createConvolver(); rv.buffer=impulse(); const rg=AC.createGain(); rg.gain.value=0.5; rv.connect(rg).connect(mg);
      if(!tr) nextTrack(); nextT=AC.currentTime+0.1; step=0; timer=setInterval(schedule,90); on=true; }catch(e){} },
    stop(){ if(!on) return; on=false; clearInterval(timer); try{ const g=mg; g.gain.setTargetAtTime(0.0001,AC.currentTime,0.25); setTimeout(()=>{ try{ g.disconnect(); }catch(e){} },1200); }catch(e){} }
  }; })();
function syncMusic(){ if (S.opt.music && !document.hidden && AC) MUSIC.start(); else MUSIC.stop(); }
/* ---------- 📳 vibration ---------- */
function buzz(){ if (!S.opt.haptic) return; try { if (window.AppNative && AppNative.buzz) AppNative.buzz(); else if (navigator.vibrate) navigator.vibrate(18); } catch (e) {} }
/* ---------- 🎞️ frame rate, power saving, ball limit ---------- */
let fpsA = 60, lastDraw = 0;
const fpsCap = () => S.opt.eco ? 30 : S.opt.fps > 0 ? S.opt.fps : 0;            /* -1 Auto (no cap, fewer balls when slow), 0 Max */
const visCapNow = () => S.opt.cap > 0 ? S.opt.cap : BAL.visCap * (S.opt.eco ? 0.5 : 1) * (fpsLow > 2 ? 0.5 : 1);
function frameSkip(now){ const c = fpsCap(); if (!c) return false; if (now - lastDraw < 1000 / c - 2) return true; lastDraw = now; return false; }
function fpsShow(){ let el = $("fpsC"); if (!S.opt.fpsShow){ if (el) el.remove(); return; } if (!el){ el = document.createElement("div"); el.id = "fpsC"; $("stage").appendChild(el); } el.textContent = Math.round(fpsA) + " fps · " + balls.length + " balls"; }
/* ---------- ⛶ fullscreen + PC keys ---------- */
function toggleFS(){ try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) {} }
addEventListener("keydown", e => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase();
  if (k === "f") toggleFS(); else if (k === "a") autoToggle();
  else if (k === "1" || k === "2" || k === "3" || k === "4"){ const n = ["tower", "up", "kd", "menu"][+k - 1], b = document.querySelector(`#nav [data-n="${n}"]`); if (b) b.click(); }
  else if (k === "q" || k === "w" || k === "e"){ buyMode = k === "q" ? 1 : k === "w" ? 10 : "max"; if (sheet === "up") renderSheet(); toast("Buy ×" + (buyMode === "max" ? "MAX" : buyMode)); }
  else if (k === "arrowup" || k === "arrowdown"){ if (solo || sheet) return; e.preventDefault(); S.opt.cam = "free"; folB = null; followTarget = null; cam += (k === "arrowup" ? -1 : 1) * viewH() * 0.35; clampCam(); hudTick(); } });
/* ---------- 🤖 AUTO ---------- */
function autoToggle(){ S.opt.auto = S.opt.auto ? 0 : 1; audioInit(); toast(S.opt.auto ? `🤖 AUTO on · ${{ stage: "Stages first", bal: "Balanced", ball: "Balls first" }[S.opt.autoP]}` : "🤖 AUTO off"); autoSync(); }
function autoSync(){ const b = $("autoB"); if (b){ b.classList.toggle("on", !!S.opt.auto); b.textContent = S.opt.auto ? "AUTO ✓" : "AUTO"; } }
/* ---------- 💾 backup: copy, download, restore ---------- */
const saveCode = () => btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function loadCode(c){ try { const s = migrate(JSON.parse(decodeURIComponent(escape(atob(String(c).trim()))))); if (!(s.unlocked >= 1)) return false; S = s; balls.length = 0; for (let i = 0; i < STG.length; i++) STG[i] = undefined; saveState(true); return true; } catch (e) { return false; } }
function backupModal(){ if (modalOpen()) return; modal(`<div class="big">💾</div><h2>Save backup</h2><p>Copy the code or download it as a file. Restoring replaces your current progress.</p>
  <button class="btn" id="bkCopy">📋 Copy save code</button><button class="btn" id="bkDl">⬇️ Download backup file</button><button class="btn g" id="bkPaste">📥 Restore from a code</button><button class="btn g" id="bkFile">📂 Restore from a file</button>`, [["Close"]]);
  const q = id => document.getElementById(id), done = msg => { mq.length = 0; showModal(); toast(msg); closeSheet(); hudTick(); };
  q("bkCopy").onclick = () => { const c = saveCode(); try { navigator.clipboard.writeText(c); toast("📋 Save code copied"); } catch (e) { prompt("Copy your save code:", c); } };
  q("bkDl").onclick = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([saveCode()], { type: "text/plain" })); a.download = "zendrop-backup-" + dayKey() + ".txt"; document.body.appendChild(a); a.click(); a.remove(); toast("⬇️ Backup downloaded"); };
  q("bkPaste").onclick = () => { const c = prompt("Paste a save code"); if (!c) return; if (loadCode(c)) done("✅ Save loaded"); else toast("❌ That code doesn't work"); };
  q("bkFile").onclick = () => { const inp = document.createElement("input"); inp.type = "file"; inp.accept = ".txt,text/plain"; inp.onchange = () => { const f = inp.files[0]; if (!f) return; f.text().then(t => { if (loadCode(t)) done("✅ Backup restored"); else toast("❌ That file is not a Zen Drop backup"); }); }; inp.click(); }; }
/* ---------- ☁️ cloud sync through a secret GitHub gist (a key set up in the classic game keeps working) ---------- */
const SYNC_KEY = "zen_sync", GHAPI = "https://api.github.com", GFILE = "zendrop6-save.json", GDESC = "Zen Drop 6 save (sync)";
let SY = (() => { try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || {}; } catch (e) { return {}; } })(); if (!SY.dev) SY.dev = Math.random().toString(36).slice(2, 10);
const syStore = () => { try { localStorage.setItem(SYNC_KEY, JSON.stringify(SY)); } catch (e) {} };
const devName = () => window.AppNative ? "Phone" : matchMedia("(pointer:fine)").matches ? "PC" : "Browser";
let syBusy = false, syMsg = "";
async function gh(path, opt){ const o = Object.assign({ headers: {} }, opt || {}); o.headers = Object.assign({ "Authorization": "Bearer " + SY.tok, "Accept": "application/vnd.github+json" }, o.headers);
  if (o.body && typeof o.body !== "string"){ o.body = JSON.stringify(o.body); o.headers["Content-Type"] = "application/json"; }
  const r = await fetch(GHAPI + path, o); if (r.status === 401){ SY.err = "key"; syStore(); throw new Error("401"); } if (!r.ok) throw new Error("gh " + r.status); return r.status === 204 ? null : r.json(); }
async function syFind(){ if (SY.g6) return SY.g6; for (let pg = 1; pg <= 3; pg++){ const l = await gh("/gists?per_page=100&page=" + pg); const g = (l || []).find(x => x.description === GDESC && x.files && x.files[GFILE]); if (g){ SY.g6 = g.id; syStore(); return g.id; } if (!l || l.length < 100) break; } return null; }
async function syGet(){ const id = await syFind(); if (!id) return null; const g = await gh("/gists/" + id); const f = g.files && g.files[GFILE]; if (!f) return null; let txt = f.content; if (f.truncated && f.raw_url) txt = await (await fetch(f.raw_url)).text(); try { return JSON.parse(txt); } catch (e) { return null; } }
const syBody = () => ({ dev: SY.dev, name: devName(), stage: S.unlocked, best: S.best, total: S.total, playT: S.stats.play, ver: ZEN_WEB_VERSION, code: saveCode() });
async function syPut(){ saveState(true); const body = syBody(), files = { [GFILE]: { content: JSON.stringify(body) } };
  if (!SY.g6 && !(await syFind())){ const g = await gh("/gists", { method: "POST", body: { description: GDESC, public: false, files } }); SY.g6 = g.id; }
  else await gh("/gists/" + SY.g6, { method: "PATCH", body: { files } }); SY.cPlay6 = body.playT; SY.at6 = Date.now(); SY.err = ""; syStore(); }
function syPutSync(){ if (!SY.tok || !SY.g6 || window.__zdrNoSave) return; try { saveState(true); if (!(S.stats.play > (SY.cPlay6 || 0) + 1)) return; const body = syBody();
    fetch(GHAPI + "/gists/" + SY.g6, { method: "PATCH", keepalive: true, headers: { "Authorization": "Bearer " + SY.tok, "Accept": "application/vnd.github+json", "Content-Type": "application/json" }, body: JSON.stringify({ files: { [GFILE]: { content: JSON.stringify(body) } } }) }).catch(() => {});
    SY.cPlay6 = body.playT; SY.at6 = Date.now(); syStore(); } catch (e) {} }
function syLoad(c, why){ if (!loadCode(c.code)) return false; SY.cPlay6 = c.playT || 0; syStore(); window.__zdrNoSave = 1; try { sessionStorage.setItem("zdr_synced", why || "☁️ Loaded your progress from the " + (c.name || "other device")); } catch (e) {} location.reload(); return true; }
let syAgain = false;
async function syncNow(mode){ if (!SY.tok || window.__zdrNoSave) return; if (syBusy){ syAgain = true; return; } syBusy = true; syAgain = false;
  try { /* the save that has been PLAYED longer wins, so two devices can never undo real progress */
    const c = await syGet(); if (c) SY.cPlay6 = c.playT || 0;
    if (c && c.dev !== SY.dev && (c.playT || 0) > S.stats.play + 5){ syLoad(c); return; }
    if (mode !== "down" && (!c || S.stats.play > (c.playT || 0) + 1)) await syPut(); syMsg = "";
  } catch (e) { syMsg = e.message === "401" ? "key not accepted" : "offline – will retry"; } finally { syBusy = false; if (syAgain){ syAgain = false; setTimeout(() => syncNow(), 200); } } }
setInterval(() => { if (SY.tok && !document.hidden) syncNow(); }, 30000);
document.addEventListener("visibilitychange", () => { syncMusic(); if (!SY.tok) return; if (document.hidden) syPutSync(); else syncNow(); });
addEventListener("pagehide", () => { if (SY.tok) syPutSync(); });
function syncModal(){ const on = !!SY.tok;
  modal(`<div class="big">☁️</div><h2>Cloud sync</h2>${on ? `<p>Sync is <b>on</b> on this ${devName()}. Your progress goes to a secret file on your GitHub every 30 s and when you close the game; the device that has played longer wins.</p><p class="note">${SY.err === "key" ? "⚠️ GitHub did not accept the key – connect again." : syMsg ? "⚠️ " + syMsg : SY.at6 ? "Last upload " + fmtTime((Date.now() - SY.at6) / 1000) + " ago" : "Not uploaded yet"}</p>`
    : `<p>Same progress on your PC and phone. One-time setup: on github.com open <b>Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token</b>, tick only <b>gist</b>, no expiration, and paste the key (ghp_…) here. Use the same key on your other device.</p><input id="sytok" placeholder="ghp_…" style="width:100%;margin-top:8px;padding:10px;border-radius:9px;background:#1d1e22;color:#fff;border:1px solid #444">`}`,
    on ? [["🔄 Sync now", () => syncNow().then(() => toast(syMsg ? "⚠️ " + syMsg : "☁️ Synced"))], ["Disconnect", () => { SY = { dev: SY.dev }; syStore(); toast("☁️ Sync off on this device"); }], ["Close"]]
       : [["☁️ Connect", () => syConnect(syTok)], ["Close"]]);
  syTok = ""; const inp = document.getElementById("sytok"); if (inp) inp.oninput = () => { syTok = inp.value; }; }
let syTok = "";
async function syConnect(t){ t = String(t).trim(); if (!/^(ghp_|github_pat_)[A-Za-z0-9_]{20,}$/.test(t)){ toast("❌ That doesn't look like a GitHub key (ghp_…)"); return; }
  SY.tok = t; SY.g6 = ""; SY.err = ""; syStore();
  try { await gh("/user"); const c = await syGet();
    if (c && c.dev !== SY.dev) modal(`<div class="big">☁️</div><h2>Which progress?</h2><p>The cloud has a save from your <b>${esc(c.name || "other device")}</b>: stage ${c.stage} (best ${c.best}). This ${devName()}: stage ${S.unlocked} (best ${S.best}).</p>`,
      [["Use the cloud save", () => syLoad(c, "☁️ Sync on – loaded your " + (c.name || "other device") + " progress")], ["Keep this one", async () => { if (S.stats.play <= (c.playT || 0)) S.stats.play = (c.playT || 0) + 10; await syPut(); toast("☁️ Sync on – this " + devName() + " is uploaded"); }]]);
    else { await syPut(); toast("☁️ Sync is on"); } }
  catch (e) { SY.tok = ""; syStore(); toast(e.message === "401" ? "❌ GitHub didn't accept that key" : "❌ No connection to GitHub – try again"); } }
function syStart(){ try { const m = sessionStorage.getItem("zdr_synced"); if (m){ sessionStorage.removeItem("zdr_synced"); setTimeout(() => toast(m), 800); } } catch (e) {} if (SY.tok) setTimeout(() => syncNow(), 1500); }
/* ---------- ℹ️ how to play ---------- */
function howModal(){ modal(`<div class="big">ℹ️</div><h2>How to play</h2><div style="text-align:left;font-size:13px">
  <p>• Every stage you own drops balls; they pay at the gates – the brighter the lane, the bigger the multiplier. Gold pegs pay extra.</p>
  <p>• Unlock the next stage with money. Every 10th stage gives 💎 gems; every 50th has a world boss that blocks the tower until everything that stage earns has worn down its HP.</p>
  <p>• ⬆️ Upgrades: value and drop speed per colour (×2 every 25 value levels). New colours from stages 3, 8, 15, 25, 40, 60, 90.</p>
  <p>• 🤖 AUTO buys for you (profile in ⚙️ Menu). 👁 follows a ball, 🎲 a random one, ⤒ ⤓ jump.</p>
  <p>• 🏰 Kingdom (stage 20): buildings for gems – Forge, Mint (offline), Workshop, Kennel (pets), Rift Gate, Event Plaza, Guild Hall (missions), Library (campaign), Architect (editor), Arena (league).</p>
  <p>• ✨ Ascend from stage 50 in the Observatory: start over with essence for the Ascension tree.</p>
  <p>• Every stage from 11 has a mechanic (🌬️ windy, 🪶 floaty, 🎰 jackpot …) shown in its header.</p>
  <p>• PC keys: F fullscreen · A AUTO · 1–4 tabs · Q/W/E buy ×1/×10/MAX · ↑↓ scroll.</p></div>`); }
/* ---------- the settings rows in ⚙️ Menu ---------- */
const segBtns = (key, list) => list.map(([v, n]) => `<button class="pal ${S.opt[key] === v ? "on" : ""}" data-set="${key}" data-v="${v}">${n}</button>`).join("");
function settingsHTML(){ const z = SEASONS[seasonNow()];
  return `<div class="mrow"><span>🎵 Music${S.opt.music && MUSIC.track ? `<small>now: ${MUSIC.track}</small>` : ""}</span><button class="tg ${S.opt.music ? "on" : ""}" data-opt="music"></button></div>
  <div class="mrow"><span>🎼 Tracks<small>seasonal tracks change by themselves: ${z.ic} ${seasonNow()} now</small></span><span class="segs">${segBtns("musMode", [["mix", "Season mix"], ["season", "Season only"], ["classic", "Classic"]])}<button class="pal" id="mSkip">⏭</button></span></div>
  <div class="mrow"><span>🔔 Sounds</span><button class="tg ${S.opt.sound ? "on" : ""}" data-opt="sound"></button></div>
  <div class="mrow"><span>📳 Vibration</span><button class="tg ${S.opt.haptic ? "on" : ""}" data-opt="haptic"></button></div>
  <div class="mrow"><span>🤖 AUTO<small>buys for you · also the AUTO button and key A</small></span><button class="tg ${S.opt.auto ? "on" : ""}" data-opt="auto"></button></div>
  <div class="mrow"><span>🤖 AUTO profile<small>what AUTO prefers to buy</small></span><span class="segs">${segBtns("autoP", [["stage", "Stages"], ["bal", "Balanced"], ["ball", "Balls"]])}</span></div>
  <div class="mrow"><span>🔋 Power saving<small>30 fps, lower resolution, half the balls on screen (same income)</small></span><button class="tg ${S.opt.eco ? "on" : ""}" data-opt="eco"></button></div>
  <div class="mrow"><span>🎞️ FPS limit<small>now ~${Math.round(fpsA)} fps</small></span><span class="segs">${segBtns("fps", [[-1, "Auto"], [0, "Max"], [30, "30"], [60, "60"], [120, "120"]])}</span></div>
  <div class="mrow"><span>📈 FPS counter</span><button class="tg ${S.opt.fpsShow ? "on" : ""}" data-opt="fpsShow"></button></div>
  <div class="mrow"><span>⚡ Ball limit<small>balls drawn on screen – extra drops ride on the next ball, so income stays the same · now ${Math.round(visCapNow())}</small></span><span class="segs">${segBtns("cap", [[0, "Auto"], [200, "200"], [420, "420"], [800, "800"], [1500, "1.5k"]])}</span></div>
  <div class="mrow"><span>🔢 Numbers<small>${fmt(1234567890123)}</small></span><span class="segs">${segBtns("nf", [["short", "1.23T"], ["sci", "1.23e12"]])}</span></div>
  ${document.fullscreenEnabled ? `<div class="mrow"><span>⛶ Fullscreen<small>PC keys: F fullscreen · A AUTO · 1–4 tabs · Q/W/E ×1/×10/MAX · ↑↓ scroll</small></span><button class="tg ${document.fullscreenElement ? "on" : ""}" id="mFs"></button></div>` : ""}
  <div class="mrow"><span>☁️ Cloud sync<small>${SY.tok ? (SY.err === "key" ? "⚠️ key not accepted" : "on" + (SY.at6 ? " · last upload " + fmtTime((Date.now() - SY.at6) / 1000) + " ago" : "")) : "same progress on PC and phone"}</small></span><button class="pal ${SY.tok ? "on" : ""}" id="mSync">${SY.tok ? "On" : "Set up"}</button></div>
  <div class="mrow"><span>💾 Save backup<small>copy / download / restore</small></span><button class="pal" id="mBak">Open</button></div>
  <div class="mrow"><span>ℹ️ How to play</span><button class="pal" id="mHow">Open</button></div>`; }
function settingsClick(t, d){
  if (d.set){ const v = isNaN(+d.v) ? d.v : +d.v; S.opt[d.set] = v; if (d.set === "musMode" && MUSIC.on) MUSIC.skip(); if (d.set === "cap" || d.set === "fps") fpsLow = 0; renderSheet(); return true; }
  if (d.opt === "music"){ S.opt.music = S.opt.music ? 0 : 1; audioInit(); syncMusic(); renderSheet(); return true; }
  if (d.opt === "auto"){ autoToggle(); renderSheet(); return true; }
  if (d.opt === "eco"){ S.opt.eco = S.opt.eco ? 0 : 1; dispatchEvent(new Event("resize")); renderSheet(); return true; }
  if (d.opt === "haptic"){ S.opt.haptic = S.opt.haptic ? 0 : 1; buzz(); renderSheet(); return true; }
  if (d.opt === "fpsShow"){ S.opt.fpsShow = S.opt.fpsShow ? 0 : 1; fpsShow(); renderSheet(); return true; }
  if (t.id === "mSkip"){ if (MUSIC.on) MUSIC.skip(); setTimeout(renderSheet, 300); return true; }
  if (t.id === "mFs"){ toggleFS(); setTimeout(renderSheet, 300); return true; }
  if (t.id === "mSync"){ syncModal(); return true; }
  if (t.id === "mBak"){ backupModal(); return true; }
  if (t.id === "mHow"){ howModal(); return true; }
  return false; }
/* vibration on the big moments */
const EV_SET_BASE = EV.on;
EV.on = (n, d) => { if (n === "stage" || n === "boss" || n === "bossStart" || n === "campEnd" || n === "riftFloor") buzz(); EV_SET_BASE(n, d); };
