import sys;sys.path.insert(0,'/tmp')
from ed import E
e=E('/home/claude/clubcampestre/worms/index.html');r=e.r
js=open('hitos.js').read().replace('@DATOS@',open('hitos.json').read())
if 'const HITO=' in e.t:
    a=e.t.index('/* ================= HITOS =================');b=e.t.index('function cierraPintado(TI,CP,M0){');e.t=e.t[:a]+js+e.t[b:];e.save();sys.exit()
r("const VER='20.86.1'","const VER='20.87.0'")
r("function cierraPintado(TI,CP,M0){",js+"function cierraPintado(TI,CP,M0){\n pintaHitos(TI,CP);const PR=PTB.prot;")
r(" calidadTerreno();\n paintStructures"," ponHitos(seed|0);calidadTerreno();\n paintStructures",3)
r(" OPS.m0=mask.slice();\n ponHitos(seed|0);calidadTerreno();"," ponHitos(seed|0);OPS.m0=mask.slice();\n calidadTerreno();")
r("else d[i]=A&&!M0[i]&&(suelo-y<=CUT||","else d[i]=A&&(PR&&PR[i]||!M0[i]&&(suelo-y<=CUT||")
r("(x<W-6&&mask[i+6])))?p:0}}","(x<W-6&&mask[i+6]))))?p:0}}")
r("if(d[i]>>>24){const c=t(d[i]);d[i]=c;","if(d[i]>>>24){let c=t(d[i]);const z=PR?PR[i]:0;if(z>8){const o=d[i],R=o&255,V=(o>>8)&255,B=(o>>16)&255,ve=V>R*.97&&V>B*1.15?1:0;if(!ve){const u=z/255,k=TI.es?TI.es(o):o,m=q=>Math.round(((k>>>q)&255)*u+((c>>>q)&255)*(1-u));c=((o&0xff000000)|m(16)<<16|m(8)<<8|m(0))>>>0}}d[i]=c;")
r("const t=Object.assign({},b,{bio:B,tn,","const t=Object.assign({},b,{bio:B,tn,es:B.e?es:null,")
r("'colinas','medias','pasto'];t.camp=null;","'colinas','medias','pasto','hitos'];t.camp=null;")
r("!(E&&E[y*W+x])&&!empinado(x,y)","!(E&&E[y*W+x])&&!enHito(x-2,x+2,y-3,y+3)&&!empinado(x,y)",2)
# estructuras viejas: menos, y nunca encima de un hito
r("const n=6+Math.floor(W/190),used={}","const n=3+Math.floor(W/520),used={}")
r("  if(gy-alto<8)continue;","  if(enHito(cx-hw-26,cx+hw+26,gy-alto-20,gy+30))continue;\n  if(gy-alto<8)continue;")
r("  if((estrPos||[]).some(e=>c.b+30>e.x-e.w/2","  if(enHito(c.a-40,c.b+40,yT-20,yB+20))continue;\n  if((estrPos||[]).some(e=>c.b+30>e.x-e.w/2")
r("  if(CASAS.some(C=>x>=C.bx0-6&&x<=C.bx1+6&&y>=C.by0-2&&y<=C.by1+6))return 0;","  if(CASAS.some(C=>x>=C.bx0-6&&x<=C.bx1+6&&y>=C.by0-2&&y<=C.by1+6)||enHito(x-12,x+12,y-6,y+4))return 0;")
e.save()
