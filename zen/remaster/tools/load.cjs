/* loads the pure game modules into node (no DOM) for tests and the balance sim */
const fs=require('fs'), path=require('path');
module.exports=function(files, expose){ const src=files.map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8')).join('\n');
  const fn=new Function('window','localStorage','document', src+'\nreturn {'+expose.join(',')+'};');
  const ls={_:{},getItem(k){return this._[k]??null},setItem(k,v){this._[k]=String(v)}};
  return fn({}, ls, {}); };
