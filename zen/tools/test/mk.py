import sys
s=open(sys.argv[1],encoding='utf-8').read()
i=s.find('const PORTFIX={'); j=s.find('\n',i)
s=s[:j+1]+'if(window.__PF) Object.assign(PORTFIX,window.__PF);\n'+s[j+1:]
k=s.rfind('})();',0,s.find('</script>',s.find('function getStage(')))
s=s[:k]+'\nwindow.__A={getStage,step,get balls(){return balls},get S(){return S},OY,HT,W,SCR,stageAt,mechOf,ptSeg,spR,isBoss,themeOf,stageName,GPAT,worldOf,WORLDS,radius,sigOf};\n'+s[k:]
s=s.replace('b.pc=gt+0.6; break;','b.pc=gt+0.6; p.use=(p.use||0)+1; break;')
for o in sys.argv[2:]: open(o,'w',encoding='utf-8').write(s)
