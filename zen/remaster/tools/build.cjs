/* builds index.html from src/ (one file, so the apps can download it) */
const fs=require('fs'), path=require('path'), d=f=>path.join(__dirname,'..',f);
const order=['config.js','util.js','save.js','snaps.js','physics.js','machines.js','ftab.js','world.js','prices.js','econ.js','features.js','modes.js','render.js','game.js','audio.js','ui.js','ui2.js','ui3.js','settings.js','main.js'];
const js='(()=>{"use strict";\n'+order.map(f=>'/* ---- '+f+' ---- */\n'+fs.readFileSync(d('src/'+f),'utf8')).join('\n')+'\n})();';
new Function(js); /* syntax check */
const html=fs.readFileSync(d('src/template.html'),'utf8').replace('/*SCRIPT*/',()=>js);
fs.writeFileSync(d('index.html'),html);
const v=+(js.match(/ZDR_VERSION = (\d+)/)||[])[1]; fs.writeFileSync(d('version.json'),JSON.stringify({r:v},null,1)+'\n');
/* v132: the main game is the classic Zen Drop again (zen/web) – this build only writes zen/remaster/ */
console.log('built',(html.length/1024).toFixed(0)+' KB','R'+v);
