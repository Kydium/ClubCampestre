/* ================= HITOS =================
   Construcciones que forman parte del terreno (cerro con búnker, cripta, túnel
   de tren, islas con ruinas…), objetos sueltos (tanque, camión…) y adornos que
   asoman de la pared de tierra. Las siluetas van escritas aquí: el mapa sólido
   sale igual para todos aunque a alguien no le cargue el dibujo.
   [x,y,ancho,alto,silueta,tipo,hombroIzq,hombroDer,zonas construidas]
   tipo: s cerro · i isla · o suelto · d asoma (sólo dibujo) */
const HITO=@DATOS@;
const HITO_N={s:[3,4,6],i:[1,2,3],o:[3,5,7],d:[3,4,6],r:[8,13,19]};   /* cuántos por tamaño de mapa: chico, mediano, grande */
let HIT=[];
function ponHitos(seed,yaS){   /* yaS: los que ya puso el generador por trozos */
 HIT=yaS||[];const rng=mulberry32((seed^0x3c6ef372)|0),tam=tamMapa(),R=(a,b)=>a+rng()*(b-a),ag=H-70-CALIDAD.agua,X0=MAPA.cerrado?50:CALIDAD.lado+40;
 const mez=t=>{const L=Object.keys(HITO).filter(k=>HITO[k][5]===t);for(let i=L.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));const q=L[i];L[i]=L[j];L[j]=q}return L};
 const lejos=(x,y,w,h,mx,my)=>HIT.every(o=>x>o.x+o.w+mx||x+w<o.x-mx||y>o.y+o.h+my||y+h<o.y-my);
 const sella=(k,x,y,esp)=>{const q=HITO[k],s=silueta(q,esp),w=q[2],h=q[3];for(let j=0;j<h;j++){const Y=y+j;if(Y<0||Y>=H)continue;const o=Y*W+x;for(let i=0;i<w;i++)if(s[j*w+i])mask[o+i]=1}HIT.push({k,x,y,w,h,esp,t:q[5]})};
 /* superficie de la columna más cercana a yr (±90) con aire encima */
 const sup=(x,yr)=>{let m=null;for(let d=0;d<=90&&m===null;d++)for(const s of d?[-1,1]:[1]){const y=yr+s*d;if(y>2&&y<H-2&&mask[y*W+x]&&!mask[(y-1)*W+x]){m=y;break}}return m};
 const suelo=(k)=>{
  const q=HITO[k],w=q[2],h=q[3],esp=rng()<.5,s=silueta(q,esp),L=esp?q[7]:q[6],D=esp?q[6]:q[7],x=Math.round(R(X0,W-X0-w)),x1=x+w-1;
  /* una superficie al azar en el centro y se sigue hacia los dos lados */
  const xc=x+(w>>1),cs=[];for(let y=CALIDAD.arriba+40;y<ag;y++)if(mask[y*W+xc]&&!mask[(y-1)*W+xc])cs.push(y);
  if(!cs.length)return false;
  const T=new Int32Array(w),y0=cs[Math.floor(rng()*Math.min(cs.length,MAPA.cueva?9:2))];
  for(const d of[-1,1]){let y=y0;for(let i=w>>1;i>=0&&i<w;i+=d){const v=sup(x+i,y);if(v===null)return false;T[i]=y=v}}
  const a=T[6],b=T[w-7];
  /* el pie queda bajo tierra por los dos lados y los hombros, a ras o por encima */
  let Y=Math.min(a-L,b-D);const F=Math.max(a-(h-14),b-(h-14));if(Y<F){if(F-Y>46)return false;Y=Math.round((Y+F)/2)}
  if(Y<CALIDAD.arriba+20||Y+h>ag+20)return false;
  if(!lejos(x,Y,w,h,q[5]==='o'?80:130,50))return false;
  const pie=new Int32Array(w).fill(-1),tec=new Int32Array(w).fill(-1);
  for(let i=0;i<w;i++){for(let j=0;j<h;j++)if(s[j*w+i]){if(tec[i]<0)tec[i]=j;pie[i]=j}
   if(tec[i]<0)continue;if(Y+tec[i]-T[i]>70)return false;                      /* habría que rebanar demasiado cerro */
   if(T[i]-(Y+pie[i])>70)return false}                                          /* quedaría colgando */
  /* con una cueva justo debajo quedaría flotando sobre una rendija */
  {let v=0,n=0;for(let i=8;i<w-8;i+=6){if(pie[i]<0)continue;n++;for(let y=Math.max(T[i],Y+pie[i])+4;y<Y+pie[i]+80&&y<H;y+=4)if(!mask[y*W+x+i]&&y>T[i]){v++;break}}if(v>n*.18)return false}
  const libre=q[5]==='o'?46:70;
  for(let i=0;i<w;i+=5){const t=Math.min(T[i],tec[i]<0?1e9:Y+tec[i]);for(let y=Math.max(0,t-libre);y<T[i]-1;y+=4)if(mask[y*W+x+i])return false}
  /* se despeja lo que sobresale, se rellena bajo el pie y se sella */
  for(let i=0;i<w;i++){if(tec[i]<0)continue;for(let y=T[i];y<Y+tec[i];y++)mask[y*W+x+i]=0;for(let y=Y+pie[i];y<H&&(y<=Y+pie[i]+8||!mask[y*W+x+i])&&y<Y+pie[i]+84;y++)mask[y*W+x+i]=1}
  sella(k,x,Y,esp);
  /* a los lados, el suelo sube o baja en rampa hasta el hombro */
  for(const[xb,hy,d]of[[x+2,Math.max(Y+L,Math.min(a,Y+h-14)),-1],[x1-2,Math.max(Y+D,Math.min(b,Y+h-14)),1]]){let y=d<0?a:b;const df=Math.abs(y-hy);if(df<2)continue;const Rm=Math.round(clamp(df*2+16,16,110));
   for(let i=1;i<=Rm;i++){const X=xb+d*i;if(X<4||X>W-5)break;const v=sup(X,y);if(v===null)break;y=v;const u=i/Rm,g=Math.round(hy+(v-hy)*u*u*(3-2*u));
    if(g<v)for(let yy=g;yy<v;yy++)mask[yy*W+X]=1;else for(let yy=v;yy<g;yy++)mask[yy*W+X]=0}}
  /* rendijas entre el costado de la pieza y la tierra de al lado */
  for(let y=Math.max(1,Y+Math.min(L,D)-6);y<Math.min(ag,Y+h+90);y++){const o=y*W;for(const[p,q2]of[[x-30,x+40],[x1-40,x1+30]]){let u=-1;for(let X=Math.max(1,p);X<Math.min(W-1,q2);X++)if(mask[o+X]){if(u>=0&&X-u>1&&X-u<=20)mask.fill(1,o+u,o+X);u=X}}}
  return true};
 const isla=(k)=>{const q=HITO[k],w=q[2],h=q[3],x=Math.round(R(X0+20,W-X0-20-w)),y=Math.round(R(CALIDAD.arriba+60,H*.62-h*.5));
  if(!lejos(x,y,w,h,120,60))return false;
  for(let Y=y-60;Y<y+h+70;Y+=6)for(let X=x-50;X<x+w+50;X+=6)if(X>=0&&X<W&&Y>=0&&(Y>=ag||mask[Y*W+X]))return false;
  sella(k,x,y,rng()<.5);return true};
 const reparte=(t,f)=>{const L=mez(t);let n=HITO_N[t][tam],i=0;for(let z=0;z<L.length&&n>0;z++){for(let v=0;v<(t==='i'?90:70);v++)if(f(L[i%L.length])){n--;break}i++}};
 if(!yaS)reparte('s',suelo);if(!MAPA.cueva)reparte('i',isla);reparte('o',suelo);
 MAPA.hseed=seed;
}
const enHito=(x0,x1,y0,y1)=>HIT.some(o=>o.t!=='d'&&x1>o.x&&x0<o.x+o.w&&y1>o.y&&y0<o.y+o.h);
/* dibujo: va en la misma capa que el pasto pintado, así se tiñe por bioma, se rompe y se ilumina igual */
function pintaHitos(TI,CP){
 PTB.prot=null;const b=TI.base||TI;if(!b.hitos)return;
 if(!b.hitPx){const c=document.createElement('canvas');c.width=b.hitos.width;c.height=b.hitos.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(b.hitos,0,0);b.hitPx=new Uint32Array(g.getImageData(0,0,c.width,c.height).data.buffer)}
 const A=b.hitPx,AW=b.hitos.width,PR=PTB.prot=new Uint8Array(W*H);
 const mz=(p,c,u)=>{const m=k=>Math.round(((p>>>k)&255)*u+((c>>>k)&255)*(1-u));return(255<<24|m(16)<<16|m(8)<<8|m(0))>>>0};
 /* los que asoman de la tierra: pocos, sin repetir y sólo donde hay pared de sobra */
 const rng=mulberry32((MAPA.hseed^0x51ed270b)|0),L=Object.keys(HITO).filter(k=>HITO[k][5]==='d'),AS=[];let n=HITO_N.d[tamMapa()];
 for(let t=0;t<2600&&n>0&&L.length;t++){const i=Math.floor(rng()*L.length),k=L[i],q=HITO[k],w=q[2],h=q[3],x=Math.round(60+rng()*(W-120-w)),y=Math.round(40+rng()*(H-150-h));
  if(!lib(x,y,w,h))continue;AS.push({k,x,y,w,h,esp:rng()<.5,t:'d'});L.splice(i,1);n--}
 function lib(x,y,w,h){if(AS.some(o=>Math.abs(o.x+o.w/2-x-w/2)<520&&Math.abs(o.y-y)<700)||HIT.some(o=>x+w>o.x-60&&x<o.x+o.w+60&&y+h>o.y-40&&y<o.y+o.h+40)||(estrPos||[]).some(e=>Math.abs(e.x-x-w/2)<e.w/2+w/2&&y+h>e.y-e.h&&y<e.y+20))return false;
  for(let Y=y-26;Y<y+h+16;Y+=5)for(let X=x-14;X<x+w+14;X+=5)if(X<0||X>=W||Y<0||Y>=H||!mask[Y*W+X])return false;
  /* que no quede perdido en lo hondo: cerca de una superficie */
  for(let d=26;d<150;d+=6){const Y=y-d;if(Y<0)return true;if(!mask[Y*W+x+(w>>1)])return true}return false}
 /* rocas gigantes que sobresalen de la tierra (relieve): sólo dibujo */
 const RO=[],LR=Object.keys(HITO).filter(k=>HITO[k][5]==='r');let nr=HITO_N.r[tamMapa()];
 for(let t=0;t<4200&&nr>0;t++){const k=LR[Math.floor(rng()*LR.length)],q=HITO[k],w=q[2],h=q[3],x=Math.round(30+rng()*(W-60-w)),y=Math.round(40+rng()*(H-120-h)),esp=rng()<.5;
  if(RO.some(o=>Math.abs(o.x+o.w/2-x-w/2)<(o.k===k?700:230)&&Math.abs(o.y+o.h/2-y-h/2)<(o.k===k?420:170))||AS.some(o=>x+w>o.x-24&&x<o.x+o.w+24&&y+h>o.y-24&&y<o.y+o.h+24)||HIT.some(o=>x+w>o.x-14&&x<o.x+o.w+14&&y+h>o.y-6&&y<o.y+o.h+12))continue;
  let ok=true;for(let i=0;i<=10&&ok;i++)for(let j=0;j<=6;j++){const X=x+Math.round(w*i/10),Y=y+Math.round(h*j/6);if((A[(q[1]+Math.min(h-1,Math.round(h*j/6)))*AW+q[0]+(esp?w-1-Math.min(w-1,Math.round(w*i/10)):Math.min(w-1,Math.round(w*i/10)))]>>>24)>60&&!(mask[Y*W+X]&&mask[Math.max(0,Y-22)*W+X])){ok=false;break}}
  if(!ok)continue;
  /* cerca de un borde, que es donde luce el relieve */
  let c=false;for(const[u,v]of[[w/2,-110],[w/2,-60],[-90,h/2],[w+90,h/2]]){const X=Math.round(x+u),Y=Math.round(y+v);if(X>0&&X<W&&Y>0&&Y<H&&!mask[Y*W+X])c=true}if(!c&&rng()<.8)continue;
  RO.push({k,x,y,w,h,esp,t:'r'});nr--}
 for(const o of RO.concat(HIT,AS)){const q=HITO[o.k],w=o.w,h=o.h,d=o.t==='d'||o.t==='r',F=22,s=d?null:silueta(q,o.esp),Z=q[8];
  /* por dónde sigue la tierra: ahí el borde se funde en vez de cortarse */
  let pie=null,iz=null,de=null;
  if(o.t==='s'){pie=new Int16Array(w).fill(-1);iz=new Int16Array(h).fill(-1);de=new Int16Array(h).fill(-1);
   for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(s[j*w+i]){pie[i]=j;if(iz[j]<0)iz[j]=i;de[j]=i}
   for(let i=0;i<w;i++){const Y=o.y+pie[i]+6,X=o.x+i;if(pie[i]>=0&&!(Y<H&&X>=0&&X<W&&mask[Y*W+X]))pie[i]=-1}
   for(let j=0;j<h;j++){const Y=o.y+j;if(iz[j]>=0&&!(o.x+iz[j]-7>=0&&mask[Y*W+o.x+iz[j]-7]))iz[j]=-1;if(de[j]>=0&&!(o.x+de[j]+7<W&&mask[Y*W+o.x+de[j]+7]))de[j]=-1}}
  if(o.t==='r'){/* sombra que cae hacia abajo a la derecha: la roca queda por delante */
   for(let j=0;j<h+26;j++)for(let i=-6;i<w+22;i++){const X=o.x+i,Y=o.y+j,m=Y*W+X;if(X<0||X>=W||Y<0||Y>=H||!mask[m])continue;const a=(I,J)=>I<0||J<0||I>=w||J>=h?0:A[(q[1]+J)*AW+q[0]+(o.esp?w-1-I:I)]>>>24;let v=0;for(const[u,z]of[[0,0],[-4,-5],[-8,-10],[-12,-15],[-15,-20],[3,-7],[-3,-13]])if(a(i+u,j+z)>120)v++;
     if(v){const c=PTB.alb[m],f=1-v*.095,g=k=>Math.round(((c>>>k)&255)*f);PTB.alb[m]=(255<<24|g(16)<<16|g(8)<<8|g(0))>>>0}}}
  else if(d){/* sombra alrededor: parece metido en la tierra */
   for(let j=-9;j<h+9;j++)for(let i=-9;i<w+9;i++){const X=o.x+i,Y=o.y+j,m=Y*W+X;if(X<0||X>=W||Y<0||Y>=H||!mask[m])continue;const a=(I,J)=>I<0||J<0||I>=w||J>=h?0:A[(q[1]+J)*AW+q[0]+(o.esp?w-1-I:I)]>>>24;
     let v=0;for(const[u,z]of[[0,0],[-7,0],[7,0],[0,-7],[0,7],[-5,-5],[5,-5],[-5,5],[5,5],[-3,0],[3,0],[0,3],[0,-3]])if(a(i+u,j+z)>120)v++;
     if(v){const c=PTB.alb[m],f=1-v*.055,g=k=>Math.round(((c>>>k)&255)*f);PTB.alb[m]=(255<<24|g(16)<<16|g(8)<<8|g(0))>>>0}}}
  for(let j=0;j<h;j++){const Y=o.y+j;if(Y<0||Y>=H)continue;for(let i=0;i<w;i++){const X=o.x+i;if(X<0||X>=W)continue;const ii=o.esp?w-1-i:i,p=A[(q[1]+j)*AW+q[0]+ii];let a=(p>>>24)/255;if(a<.04)continue;const m=Y*W+X;
    if(d&&!mask[m])continue;
    if(pie){let u=1;if(pie[i]>=0)u=Math.min(u,(pie[i]-j)/(F+vn1(X*.09)*16));if(iz[j]>=0)u=Math.min(u,(i-iz[j])/(F*.8+vn1(Y*.11)*12));if(de[j]>=0)u=Math.min(u,(de[j]-i)/(F*.8+vn1(Y*.13+7)*12));u=clamp(u,0,1);a*=u*u*(3-2*u);if(a<.03)continue}
    else if(o.t==='o'){const u=clamp((h-j)/7,0,1);a*=u}
    let c=p;if(d){const f=o.t==='r'?.84:.93,g=k=>Math.round(((p>>>k)&255)*f);c=(p&0xff000000|g(16)<<16|g(8)<<8|g(0))>>>0}
    /* zona construida: el tinte del bioma apenas la toca */
    let z=0;if(!Z)z=1;else for(const r of Z){const v=clamp(Math.min(ii-r[0],r[2]-ii,j-r[1],r[3]-j)/9+.5,0,1);if(v>z)z=v}
    PR[m]=Math.max(PR[m]*(1-a),Math.round(z*254)*a);
    const v=CP[m];if(a>.985)CP[m]=(c|0xff000000)>>>0;
    else if(mask[m]){const f=(v>>>24)/255,al=PTB.alb[m],fo=f>.98?v:mz(v,al,f);CP[m]=mz(c,fo,a)}
    else{const f=v>>>24;CP[m]=f>a*255?v:((Math.round(a*255)<<24)|(c&0xffffff))>>>0}
    if(!mask[m]&&!d)PR[m]=Math.max(PR[m],1);
  }}}
}
/* ================= REFUGIO: la casa a la que se entra =================
   La lámina trae el mismo cerro por fuera y cortado. Medidas en px del dibujo
   original (escala .47): puerta y escalones, piso de abajo, tablas para subir,
   piso de arriba y salida por el techo. Por fuera se ve la fachada; el corte
   sólo lo ve el equipo que tiene a alguien dentro. */
const REF={S:.47,
 sala:[[[200,265],[200,235],[330,158],[545,145],[585,190],[585,266]],[[222,287],[585,287],[585,418],[222,418]]],
 paso:[[-6,355,223,490],[222,340,239,467],[238,320,256,443],[335,262,450,290],[332,-10,442,175]],
 tabla:[[285,354,337,363],[347,310,396,319],[468,203,522,212],[332,152,366,161],[408,108,442,117]]};
function hazRefugios(){
 for(const o of HIT){if(o.k!=='refugio')continue;const S=REF.S,w=o.w,h=o.h,s=silueta(HITO.refugio,o.esp),X=v=>Math.round(o.esp?o.x+w-1-v*S:o.x+v*S),Y=v=>Math.round(o.y+v*S);
  const C=nuevaSala('casa',Math.max(1,o.x-3),o.y,Math.min(W-2,o.x+w+2),o.y+h-1),cop=[];for(let y=C.by0;y<=C.by1;y++)cop.push(mask.slice(y*W+C.bx0,y*W+C.bx1+1));
  for(let y=0;y<C.h;y++)for(let x=0;x<C.w;x++){const i=x+C.bx0-o.x;C.fac[y*C.w+x]=i>=0&&i<w&&s[y*w+i]?1:0}
  const rect=q=>{const a=X(q[0]),b=X(q[2]);return[Math.min(a,b),Y(q[1]),Math.max(a,b),Y(q[3])]};
  for(const p of REF.sala){const P=p.map(v=>[X(v[0]),Y(v[1])]);let y0=1e9,y1=0;for(const v of P){y0=Math.min(y0,v[1]);y1=Math.max(y1,v[1])}
   for(let y=y0;y<y1;y++){const c=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]<=y)!==(b[1]<=y))c.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}c.sort((a,b)=>a-b);for(let i=0;i+1<c.length;i+=2)salaMarca(C,Math.round(c[i]),y,Math.round(c[i+1]),y)}}
  for(const q of REF.paso){const z=rect(q);salaMarca(C,z[0],z[1],z[2],z[3]-1)}
  /* delante de la puerta no puede quedar tierra del trozo vecino */
  {const a=rect([-78,340,-6,488]);for(let x=a[0];x<=a[2];x++)for(let y=a[1];y<a[3];y++)if(x>1&&x<W-2&&mask[y*W+x]){mask[y*W+x]=0;if(tctx)tctx.clearRect(x,y,1,1)}}
  C.tab=REF.tabla.map(rect);for(const z of C.tab)for(let y=z[1];y<z[3];y++)for(let x=z[0];x<=z[2];x++){mask[y*W+x]=1;C.room[(y-C.by0)*C.w+x-C.bx0]=0}
  const p=rect([0,355,110,490]),t=rect([332,60,442,170]),d=o.esp?1:-1,sl=rect([200,150,585,418]);
  C.puertas=[{d,x0:p[0],y0:p[1],x1:p[2],y1:p[3]-1}];C.huecos=[{t:'h',d:0,x0:t[0],y0:t[1],x1:t[2],y1:t[3]}];C.piso=2;C.ix0=sl[0];C.ix1=sl[2];C.iy0=sl[1];C.iy1=sl[3]-1;C.arte=o;
  /* nunca una sala sin salida */
  if(conectaHuecos('lista').some(q=>q.x1>=C.bx0&&q.x0<=C.bx1&&q.y1>=C.by0&&q.y0<=C.by1)){for(let y=C.by0;y<=C.by1;y++)mask.set(cop[y-C.by0],y*W+C.bx0);continue}
  /* lo tallado aquí no es un cráter: sin costado de tierra */
  if(PTB.fijo){const m=Math.round(80*S);for(let y=C.by0;y<=C.by1;y++)for(let x=Math.max(0,C.bx0-m);x<=Math.min(W-1,C.bx1+m);x++){const i=y*W+x;if(!mask[i])PTB.fijo[i]=0}}
  CASAS.push(C)}
}
function refugioVista(C,cv,g){
 const TI=temaImg(),o=C.arte,b=TI&&(TI.base||TI),q=HITO.refugio_in,A=b&&b.hitPx,AW=A&&b.hitos.width,im=g.createImageData(C.w,C.h),D=new Uint32Array(im.data.buffer);
 const px=(i,j)=>A&&i>=0&&j>=0&&i<q[2]&&j<q[3]?A[(q[1]+j)*AW+q[0]+(o.esp?q[2]-1-i:i)]:0,S=REF.S,osc=(p,k)=>(255<<24|Math.round(((p>>>16)&255)*k)<<16|Math.round(((p>>>8)&255)*k)<<8|Math.round((p&255)*k))>>>0;
 for(let y=0;y<C.h;y++)for(let x=0;x<C.w;x++){const n=y*C.w+x;if(!C.fac[n])continue;const i=x+C.bx0-o.x,mx=x+C.bx0,my=y+C.by0,p=px(i,y),R=p&255,V=(p>>>8)&255,B=(p>>>16)&255,sol=mask[my*W+mx];
  const u=(o.esp?q[2]-1-i:i)/S,v=y/S;
  /* aire: la sala se ve como en la lámina; lo que se abrió aparte (puerta, hueco del piso, chimenea del techo) va en penumbra */
  if(!sol){if(!C.room[n])continue;let c;const mur=k=>{const a=Math.round(455*S),l=Math.round(105*S),b=Math.round(182*S),m=Math.round(70*S);let e=((x%(2*l))+2*l)%(2*l),f=((y%(2*m))+2*m)%(2*m);if(e>=l)e=2*l-1-e;if(f>=m)f=2*m-1-f;const z=px(o.esp?q[2]-1-a-e:a+e,b+f);return z?osc(z,k):0xff241c1a};
   if(v>=262&&v<291&&u>330&&u<455){const z=px(i,y+Math.round(34*S));c=osc(z,.8)}
   else if(v<176&&u>330&&u<444&&(v<140||V>R*.97||R+V+B>200))c=mur(.8);
   else if(u<224&&v>335)c=u>112&&p?osc(p,.72):mur(.8);
   else if(u<262&&v>400)c=mur(1);
   else c=p?osc(p,1):mur(.9);
   D[n]=c;continue}
  let tb=false;for(const z of C.tab)if(mx>=z[0]&&mx<=z[2]&&my>=z[1]&&my<z[3]){D[n]=my===z[1]?0xff5f9bd0:my>=z[3]-1?0xff16263c:0xff35649a;tb=true;break}
  if(tb)continue;if(!p||u<98||u>606||v<128||v>500||V>R*.97&&V>B*1.15)continue;
  /* escalones de la entrada, con el filo claro */
  if(u>221&&u<258&&v>415&&v<492){const c=!mask[(my-1)*W+mx]||!mask[(my-2)*W+mx];D[n]=c?0xff5f9bd0:0xff223650;continue}
  D[n]=(p|0xff000000)>>>0}
 g.putImageData(im,0,0)}
/* la pared de atrás: lo que se ve por los boquetes */
function refugioFondo(C){
 const TI=temaImg(),o=C.arte,b=TI&&(TI.base||TI),q=HITO.refugio_in,A=b&&b.hitPx;if(!A)return null;const AW=b.hitos.width,S=REF.S,s=silueta(HITO.refugio,o.esp),a=Math.round(455*S),l=Math.round(105*S),bb=Math.round(182*S),m=Math.round(70*S);
 const cv=document.createElement('canvas');cv.width=C.w;cv.height=C.h;const g=cv.getContext('2d'),im=g.createImageData(C.w,C.h),D=new Uint32Array(im.data.buffer);
 for(let y=0;y<C.h;y++)for(let x=0;x<C.w;x++){const i=x+C.bx0-o.x;if(i<0||i>=o.w||!s[y*o.w+i])continue;const u=(o.esp?o.w-1-i:i)/S,v=y/S;if(!C.room[y*C.w+x]&&(u<196||u>590||v<150||v>424))continue;
  let e=x%(2*l),f=y%(2*m);if(e>=l)e=2*l-1-e;if(f>=m)f=2*m-1-f;const p=A[(q[1]+bb+f)*AW+q[0]+a+e];D[y*C.w+x]=(255<<24|((p>>>16&255)*.62)<<16|((p>>>8&255)*.62)<<8|(p&255)*.62)>>>0}
 g.putImageData(im,0,0);return cv}
