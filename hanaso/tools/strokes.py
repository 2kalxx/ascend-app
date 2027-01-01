"""Fetches the stroke order of every kana and every kanji in src/data.js from KanjiVG."""
import re,urllib.request,concurrent.futures as c,json
import pathlib,subprocess
R=str(pathlib.Path(__file__).parent.parent)
C=json.loads(subprocess.check_output(['node','-e',"const D=new Function(require('fs').readFileSync(process.argv[1],'utf8')+';return[...ROWS.hiragana.join(``),...ROWS.katakana.join(``),...KANJI.map(k=>k[0])]')();console.log(JSON.stringify([...new Set(D)]))",R+'/src/data.js']))
def g(ch):
    s=urllib.request.urlopen('https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji/%05x.svg'%ord(ch),timeout=25).read().decode()
    P=re.findall(r'<path id="kvg:[0-9a-f]+-s\d+"[^>]* d="([Mm][-0-9.,cCsSzZ \n]+)"',s); n=len(re.findall(r'<path ',s)); assert P and len(P)==n,(ch,len(P),n); return ch,[re.sub(r'(\.\d)\d+',r'\1',p) for p in P]
with c.ThreadPoolExecutor(16) as e: D=dict(e.map(g,C))
o='/* Stroke order: KanjiVG, (c) Ulrich Apel, CC BY-SA 3.0, https://kanjivg.tagaini.net (coordinates rounded to one decimal) */\nconst STROKES = '+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\n'
open(R+'/src/strokes.js','w').write(o); print(len(D),len(o)//1024,'KB',sum(map(len,D.values())),'strokes')
