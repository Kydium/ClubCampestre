/* ================= GENERADOR POR TROZOS (como Worms W.M.D) =================
   El mapa es una o varias cadenas de trozos dibujados que se enganchan por su
   altura de entrada y de salida. Un perfil al azar (montaña, valle, escalera…)
   dice hacia dónde sube o baja la cadena. Las construcciones (HITO, tipo s) son
   un trozo más. Encima van pisos altos con voladizo, agujas de roca, cuevas e
   islas. Todo sale de la semilla: igual para todos. */
function genTrozos(rng,seed,tipo){
 HIT=[];const PZ=TEMAIMG.pradera.pz,R=(a,b)=>a+rng()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1)),ag=H-70,OV=46,tam=tamMapa();
 const NOR=['llano','colina','meseta','ondulado','sube','baja','acantD','acantI','valle'],usoH={},mxH=[4,6,8][tam];let nH=0;
 const hq=k=>{const q=HITO[k];return{w:q[2],h:q[3],L:q[6],D:q[7],q}},pq=k=>{const q=PZ[k];return{w:q[2],h:q[3],L:q[5],D:q[6],q}};
 const sil=(o)=>silueta(o.q,o.esp);
 const pega=o=>{const s=sil(o);for(let j=0;j<o.h;j++){const Y=o.y+j;if(Y<0||Y>=H)continue;for(let i=0;i<o.w;i++)if(s[j*o.w+i]){const X=o.x+i;if(X>=0&&X<W)mask[Y*W+X]=1}}
  if(o.hito)HIT.push({k:o.k,x:o.x,y:o.y,w:o.w,h:o.h,esp:o.esp,t:'s'})};
 /* perfiles: 0 abajo … 1 arriba, según la posición u (0…1) en la cadena */
 const perfil=()=>{const a=rng(),b=rng(),c=rng(),t=x=>x*x*(3-2*x),bola=(u,p,s)=>{const d=clamp(1-Math.abs(u-p)/s,0,1);return t(d)};
  return[u=>.15+.85*bola(u,.3+a*.4,.42),                                             /* montaña */
   u=>.12+.8*Math.max(bola(u,.02,.4),bola(u,.98,.4)),                                /* valle */
   u=>.15+.75*(a<.5?u:1-u),                                                           /* escalera */
   u=>.15+.75*Math.max(bola(u,.22+b*.08,.24),bola(u,.74+c*.08,.26)*(.55+.45*a)),     /* dos cumbres */
   u=>.3+.45*vn1(u*5+a*90)][Math.floor(rng()*5)]};
 /* arma una cadena entre xa y xb; yA = altura más alta permitida, yB = más baja */
 const cadena=(xa,xb,yA,yB,op)=>{
  op=op||{};const P=op.perfil||perfil(),O=[],ult=[];let x=Math.round(xa),y=op.y!==undefined?op.y:yB-(yB-yA)*P(0),sinH=op.sinH||0;
  const mete=(k,hito,esp)=>{const o=Object.assign({k,esp,hito},hito?hq(k):pq(k));const L=esp?o.D:o.L,D=esp?o.L:o.D;o.x=x;o.y=Math.round(y-L);O.push(o);x+=o.w-(hito?26:OV);y=o.y+D;ult.push(k);if(ult.length>3)ult.shift();return o};
  if(op.ini)mete(op.ini,false,op.iniE);
  for(let g=0;g<60;g++){
   const resta=xb-x-(op.fin?PZ[op.fin][2]:0);if(resta<230)break;
   const cand=[];
   for(const k of NOR)for(const e of[false,true]){const q=pq(k);if(ult.includes(k)||q.w-OV>resta+70)continue;const ny=y-(e?q.D:q.L)+(e?q.L:q.D);if(ny<yA||ny>yB)continue;cand.push([k,false,e,ny,q.w])}
   if(nH<mxH&&sinH>=1&&!op.sinHitos)for(const k in HITO){if(HITO[k][5]!=='s'||usoH[k])continue;for(const e of[false,true]){const q=hq(k),oy=y-(e?q.D:q.L),ny=oy+(e?q.L:q.D);if(ny<yA||ny>yB+20||oy<CALIDAD.arriba+20||oy+q.h>ag+10||q.w>resta+70)continue;cand.push([k,true,e,ny,q.w])}}
   if(!cand.length)break;
   /* una construcción cada dos trozos, más o menos; de las piezas de tierra, la que mejor sigue el perfil */
   const quiere=sinH>=1&&rng()<(sinH>=2?.85:.6),L2=cand.filter(c=>c[1]===quiere),LL=L2.length?L2:cand;let b=null,bv=1e9;
   for(const c of LL){const u=clamp((x+c[4]-xa)/(xb-xa),0,1),v=Math.abs(c[3]-(yB-(yB-yA)*P(u)))+rng()*(c[1]?190:75)-(c[1]&&HITO_G.has(c[0])?95:0);if(v<bv){bv=v;b=c}}
   mete(b[0],b[1],b[2]);if(b[1]){usoH[b[0]]=1;nH++;sinH=0}else sinH++}
  if(op.fin)mete(op.fin,false,op.finE);
  return O};
 /* columnas de una cadena: tapa y fondo de cada una */
 const colum=O=>{const x0=O[0].x,x1=O[O.length-1].x+O[O.length-1].w,n=x1-x0,T=new Int32Array(n).fill(-1),B=new Int32Array(n).fill(-1);
  for(const o of O){const s=sil(o);for(let i=0;i<o.w;i++)for(let j=0;j<o.h;j++)if(s[j*o.w+i]){const c=o.x+i-x0;if(T[c]<0||o.y+j<T[c])T[c]=o.y+j;let z=o.h-1;while(!s[z*o.w+i])z--;if(o.y+z>B[c])B[c]=o.y+z;break}}
  return{x0,n,T,B}};
 /* suelta la cadena en el mapa. modo: 'mar' llega hasta el fondo · 'flota' isla con panza de roca · 'piso' se apoya en lo que haya debajo */
 const planta=(O,modo,hondo)=>{const K=colum(O),{x0,n,T,B}=K,s0=x0*.37+B[n>>1];
  if(modo==='flota'){for(const d of[1,-1]){let i=d>0?0:n-1;while(i>=0&&i<n&&(T[i]<0||T[i]-T[clamp(i+d*16,0,n-1)]>34)){T[i]=-1;i+=d}}
   const pan=new Int32Array(n);let mt=0;for(let i=0;i<n;i++){const u=Math.abs(2*(i+.5)/n-1),v=1-u*u;pan[i]=Math.round(34+hondo*v*(.55+.45*v)*(.72+.5*vn1(i*.021+s0))+(vn1(i*.11+s0)-.5)*22*v)}
   for(const o of O)if(o.hito)for(let i=0;i<o.w;i++){const c=o.x+i-x0;if(T[c]>=0)pan[c]=Math.max(pan[c],B[c]-T[c]+8+Math.round(vn1(c*.05+s0)*26+38*(1-(2*(c+.5)/n-1)*(2*(c+.5)/n-1))))}
   /* cerca de una construcción la panza no da saltos */
   for(const d of[1,-1])for(let i=d>0?1:n-2;i>=0&&i<n;i+=d)pan[i]=Math.max(pan[i],pan[i-d]-1);
   for(let i=0;i<n;i++){const e=Math.min(i,n-1-i),v=clamp(e/60,0,1);pan[i]=Math.round(Math.min(pan[i]+((vn1(i*.045+s0)-.4)*40+(vn1(i*.16+s0)-.5)*16)*v,64+e*2.1))}
   for(const o of O)if(o.hito)for(let i=0;i<o.w;i++){const c=o.x+i-x0;if(T[c]>=0)pan[c]=Math.max(pan[c],B[c]-T[c]+4)}
   for(let i=0;i<n;i++){const X=x0+i;if(X<1||X>W-2||T[i]<0)continue;for(let y=T[i];y<Math.min(ag-40,T[i]+pan[i]);y++)if(y>=0)mask[y*W+X]=1}
   for(const o of O)if(o.hito)pega(o);return K}
  for(const o of O)pega(o);
  for(const o of O){const s=sil(o),ultima=o===O[O.length-1],primera=o===O[0];
   /* primera y última columna con cuerpo (sin contar el voladizo) */
   let i0=0,i1=o.w-1;const cu=i=>{let z=o.h-1;while(z>=0&&!s[z*o.w+i])z--;return z>=0&&(o.hito||o.h-1-z<=26)};while(i0<o.w&&!cu(i0))i0++;while(i1>0&&!cu(i1))i1--;
   for(let i=0;i<o.w;i++){const X=o.x+i;if(X<0||X>=W)continue;let z=o.h-1;while(z>=0&&!s[z*o.w+i])z--;if(z<0)continue;
    const abierto=!o.hito&&o.h-1-z>26;                                                /* arco o voladizo: no se rellena pegado */
    if(modo==='mar'){let y0=o.y+z;if(abierto){if(primera&&(o.esp?o.k==='salD':o.k==='salI')||ultima&&(o.esp?o.k==='salI':o.k==='salD'))continue;y0=o.y+o.h+34+Math.round(vn1(X*.03+s0)*26)}
      for(let y=y0;y<H;y++){const m=clamp((y-o.y-o.h+24)/40,0,1),r=Math.round(m*((vn1(y*.017+s0)-.32)*58+(vn1(y*.07+s0+9)-.5)*18));
       if((primera&&i-i0<r||ultima&&i1-i<Math.round(m*((vn1(y*.017+s0+50)-.32)*58+(vn1(y*.07+s0+70)-.5)*18))))continue;mask[y*W+X]=1}}
    else{if(abierto)continue;for(let y=o.y+z;y<H&&(y<o.y+z+10||!mask[y*W+X])&&y<o.y+z+700;y++)mask[y*W+X]=1}}}
  for(let q=0;q+1<O.length;q++){const a=O[q],b=O[q+1],xm=b.x+20,y0=Math.min(a.y+(a.esp?a.L:a.D),b.y+(b.esp?b.D:b.L))+4;
   for(let y=Math.max(1,y0);y<H;y++){const o=y*W;let u=-1;for(let X=Math.max(1,xm-90);X<Math.min(W-1,xm+90);X++)if(mask[o+X]){if(u>=0&&X-u>1&&X-u<=(y-y0<130?74:24))mask.fill(1,o+u,o+X);u=X}}}
  return K};
 const CV=[];
 const caja=(K,m)=>{let a=1e9,b=0;for(let i=0;i<K.n;i++)if(K.T[i]>=0){a=Math.min(a,K.T[i]);b=Math.max(b,K.T[i])}return{x0:K.x0-m,x1:K.x0+K.n+m,y0:a-m,y1:b}};
 const vacio=(x0,y0,x1,y1)=>{for(let y=y0;y<y1;y+=6)for(let x=x0;x<x1;x+=6)if(x>=0&&x<W&&y>=0&&(y>=H||mask[y*W+x]))return false;return true};
 const supe=x=>{for(let y=0;y<H;y++)if(mask[y*W+x])return y;return H};
 /* ---- forma general ---- */
 let forma=tipo;if(tipo==='piezas')forma=['isla','isla','islas','islas','mezcla'][Math.floor(rng()*5)];
 
 const yA=Math.round(H*R(.36,.42)),yB=ag-Math.round(R(170,210)),lado=CALIDAD.lado+24,CAD=[];
 if(forma==='tierra')CAD.push(planta(cadena(lado,W-lado,yA,yB),'mar'));   /* continente: casi todo el ancho, con mar a los dos lados (sin paredes) */
 else if(forma==='isla'){const m=R(W*.07,W*.17),z=R(W*.07,W*.17);CAD.push(planta(cadena(m,W-z,yA,yB,rng()<.5?{ini:'salI',fin:'salD'}:{}),'mar'))}
 else if(forma==='islas'||forma==='mezcla'){
  const n=tam===0?2:RI(2,3),hue=R(190,330),ut=W-2*lado-hue*(n-1),p=[];let s=0;for(let i=0;i<n;i++){p.push(R(.75,1.25));s+=p[i]}
  let x=lado;for(let i=0;i<n;i++){const w=ut*p[i]/s,sube=R(-.05,.08)*H,mar=forma==='islas'||i%2===0;
   const O=cadena(x,x+w,Math.round(yA+sube),yB,{ini:rng()<.45?'salI':0,fin:rng()<.45?'salD':0,perfil:mar?undefined:(u=>.45)});
   if(O.length)CAD.push(planta(O,mar?'mar':'flota',R(170,260)));x+=w+hue}}
 else if(forma==='aire'){
  const n=[4,7,11][tam];let g=0;
  for(let t=0;t<260&&g<n;t++){const w=R(430,g<2?1250:900),x=R(lado,W-lado-w),y=R(H*.26,H*.74),O=cadena(x,x+w,Math.round(y-90),Math.round(y+90),{y,perfil:u=>.5,sinH:rng()<.6?1:0});
   if(!O.length)continue;const K=colum(O),c=caja(K,0),hd=R(110,210);
   if(c.x1>W-lado||c.y0<150||!vacio(c.x0-70,c.y0-130,c.x1+70,c.y1+hd+110)||c.y1+hd>ag-60){for(const o of O)if(o.hito){delete usoH[o.k];nH--}continue}
   CAD.push(planta(O,'flota',hd));g++}}
 /* ---- pisos altos: otra cadena corta encima, con voladizo a los dos lados ---- */
 if(forma!=='aire'){const nP=[1,RI(1,2),RI(2,3)][tam];let g=0;
  for(let t=0;t<260&&g<nP;t++){const w=R(840,tam?1500:1150),x=Math.round(R(lado,W-lado-w));let mn=1e9,mx=0;for(let i=0;i<w;i+=12){const s=supe(x+i);mn=Math.min(mn,s);mx=Math.max(mx,s)}
   if(mx>ag-60||mn<H*.36||mx-mn>250)continue;const y=mn-R(130,190);if(y<150||HIT.some(o=>x+w>o.x-30&&x<o.x+o.w+30))continue;
   const O=cadena(x,x+w,Math.round(y-70),Math.round(y+50),{y,ini:'salI',fin:'salD',perfil:u=>.5});const f=O[O.length-1];if(f.x+f.w>W-lado||O.length<2)continue;planta(O,'piso');g++}}
 /* ---- agujas de roca ---- */
 if(forma!=='aire'){const nA=[1,2,3][tam];let g=0;for(let t=0;t<120&&g<nA;t++){const k='pilar'+RI(1,4),o=Object.assign({k,esp:rng()<.5},pq(k));o.x=Math.round(R(lado+40,W-lado-40-o.w));
   const a=supe(o.x+30),b=supe(o.x+o.w-30),c=Math.max(a,b);if(c>ag-90||Math.abs(a-b)>70||HIT.some(q=>o.x+o.w>q.x-70&&o.x<q.x+q.w+70))continue;o.y=Math.round(c-R(170,290));if(o.y<130||!vacio(o.x-60,o.y-60,o.x+o.w+60,Math.min(a,b)-24))continue;pega(o);g++}}
 /* ---- cuevas: una cámara dentro de la masa, con una boca que sale a la superficie ---- */
 if(forma!=='aire'){const nC=[1,2,3][tam];let g=0;for(let t=0;t<260&&g<nC;t++){const cx=Math.round(R(lado+260,W-lado-260)),rx=R(105,170),ry=R(44,62);
   let yb=0,ok=true;for(let i=-rx-50;i<=rx+50;i+=16){const v=supe(clamp(Math.round(cx+i),0,W-1));if(v>ag-240)ok=false;yb=Math.max(yb,v)}
   for(const o of HIT)if(cx+rx+60>o.x&&cx-rx-60<o.x+o.w)yb=Math.max(yb,o.y+o.h);
   const cy=yb+ry+R(62,100);if(!ok||cy+ry>ag-40)continue;if(CV.some(c=>Math.abs(c-cx)<520))continue;
   /* bocas a los lados, donde no haya construcción */
   const B=[];for(const d of[-1,1])for(let q=rx+70;q<rx+330;q+=26){const X=Math.round(cx+d*q);if(X<50||X>W-50)break;const v=supe(X);if(v>cy+20||v<cy-330||HIT.some(o=>X>o.x-52&&X<o.x+o.w+52))continue;B.push([X,v,d]);break}
   if(!B.length)continue;if(B.length>1)B.splice(rng()<.5?0:1,1);   /* con dos bocas el techo quedaría flotando */
   const P=[],m=26;for(let i=0;i<m;i++){const q=DPI*2*i/m,f=.82+.36*vn1(i*.9+cx),cs=dcos(q),sn=dsin(q);P.push([cx+cs*rx*f,cy+(sn>0?Math.min(sn*ry*f,ry*.72):sn*ry*f)])}vaciaPoly(P);
   for(const[X,v,d]of B){const a=[cx+d*rx*.6,cy+ry*.2],e=[X,v-24];let ant=a;for(let q=1;q<=10;q++){const u=q/10,w2=u*u*(3-2*u),p=[a[0]+(e[0]-a[0])*u,a[1]+(e[1]-a[1])*w2];vaciaPoly(capsula(ant[0],ant[1],p[0],p[1],25+vn1(q*.8+X)*11));ant=p}}
   CV.push(cx);g++}}
 /* ---- islas de roca sueltas ---- */
 {const IS=['islaG','islaM','islaM2','islaP','islaP2'],nI=forma==='tierra'?Math.round(W/2300):Math.round(W/1500);let g=0;for(let t=0;t<500&&g<nI;t++){const k=IS[Math.floor(rng()*5)],o=Object.assign({k,esp:rng()<.5},pq(k));o.x=Math.round(R(lado+20,W-lado-20-o.w));o.y=Math.round(R(140,forma==='aire'?H*.72:H*.5));
   if(!vacio(o.x-60,o.y-110,o.x+o.w+60,o.y+o.h+80))continue;pega(o);g++}}
 const yaS=HIT.slice();ponHitos(seed|0,yaS);calidadTerreno();
 paintStructures(seed|0,1);paintTerrain();paintStructures(seed|0);buildGhost();paintDecor(seed|0);
}
const tamMapa=()=>MAPA.sz==='s'?0:MAPA.sz==='l'?2:1;
/* las grandes y la casa con interior salen más seguido */
const HITO_G=new Set(['refugio','fortaleza','refineria','escalon']);
