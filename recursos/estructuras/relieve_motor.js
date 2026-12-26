/* ================= RELIEVE DE LA TIERRA =================
   La tierra no es una pared lisa: son placas de roca en tres planos, unas delante
   de otras, con su canto iluminado y la sombra que dejan caer. No se le pega ningún
   objeto. Los dos planos de atrás, además, se mueven un poco menos que la cámara
   (parallax). Es sólo dibujo: lo que choca sigue siendo el borde de siempre. */
const REL={T:912,C:12,F:16,k1:.075,k2:.14,amp:1,lento:0,off:false};let _placas=null,relV=null;
function placas(){
 if(_placas)return _placas;const T=REL.T,NC=REL.C,NF=REL.F,cw=T/NC,ch=T/NF,rng=mulberry32(4471),n=NC*NF,sx=new Float32Array(n),sy=new Float32Array(n),tx=new Float32Array(n),ty=new Float32Array(n),jt=new Float32Array(n);
 for(let j=0;j<NF;j++)for(let i=0;i<NC;i++){const k=j*NC+i;sx[k]=(i+.1+.8*rng()+(j&1)*.5)*cw;sy[k]=(j+.1+.8*rng())*ch;tx[k]=(rng()+rng()+rng()-1.5)*.34;ty[k]=(rng()+rng()+rng()-1.5)*.34;jt[k]=(rng()-.5)*.13}
 /* ruido que se repite en la tesela, para que los cantos no salgan rectos */
 const red=(m)=>{const g=new Float32Array(m*m);for(let i=0;i<g.length;i++)g[i]=rng()-.5;return(x,y)=>{const u=x/T*m,v=y/T*m;let a=Math.floor(u),b=Math.floor(v),p=u-a,q=v-b;p=p*p*(3-2*p);q=q*q*(3-2*q);a%=m;b%=m;const c=(a+1)%m,d=(b+1)%m;return(g[b*m+a]*(1-p)+g[b*m+c]*p)*(1-q)+(g[d*m+a]*(1-p)+g[d*m+c]*p)*q}};
 const A=red(36),B=red(36),A2=red(100),B2=red(100),id=new Uint8Array(T*T),wr=new Uint8Array(T*T),e=new Uint8Array(T*T);
 for(let y=0;y<T;y++)for(let x=0;x<T;x++){const X=x+A(x,y)*17+A2(x,y)*7,Y=y+B(x,y)*17+B2(x,y)*7,cj=Math.floor(Y/ch),ci=Math.floor(X/cw);let d1=1e9,d2=1e9,k1=0,w1=0;
  for(let dj=-1;dj<=1;dj++)for(let di=-2;di<=1;di++){let i=ci+di,j=cj+dj,ox=0,oy=0,w=0;if(i<0){i+=NC;ox=-T;w|=1}else if(i>=NC){i-=NC;ox=T;w|=2}if(j<0){j+=NF;oy=-T;w|=4}else if(j>=NF){j-=NF;oy=T;w|=8}
   const k=j*NC+i,dx=X-sx[k]-ox,dy=Y-sy[k]-oy,d=Math.sqrt(dx*dx+dy*dy);if(d<d1){d2=d1;d1=d;k1=k;w1=w}else if(d<d2)d2=d}
  const o=y*T+x;id[o]=k1;wr[o]=w1;e[o]=Math.min(255,(d2-d1)*16)}
 return _placas={T,n,sx,sy,tx,ty,jt,id,wr,e}}
/* brillo de una placa: cara inclinada, grieta y filo claro */
function placaLuz(P,o){const k=P.id[o],e=P.e[o]/16;let f=1+(-P.tx[k]-P.ty[k]*1.1+P.jt[k])*.62;if(e<3.4)f*=1-.42*(1-e/3.4);else if(e<10){const u=1-Math.abs(e-6)/4;if(u>0)f*=1+.16*u*clamp(-P.ty[k]*4,-.4,1)}return f}
/* teselas de los planos de atrás: la misma tierra, más oscura y apagada */
function relTeselas(TI){
 if(TI.relT&&TI.relT.de===PTB.suelo)return TI.relT;const P=placas(),S=PTB.suelo,N=1024,L=[];
 for(const [dx,dy,sa,br]of[[0,0,.92,1.12],[371,233,.8,.86]]){const D=new Uint32Array(N*N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=S[((y+dy)&1023)*N+((x+dx)&1023)],f=placaLuz(P,Math.floor(y*P.T/N)*P.T+Math.floor(x*P.T/N))*br;let r=c&255,g=(c>>8)&255,b=(c>>16)&255;const m=(r+g+b)/3;r=(m+(r-m)*sa)*f;g=(m+(g-m)*sa)*f;b=(m+(b-m)*sa)*f;
   D[y*N+x]=(255<<24|Math.min(255,b)<<16|Math.min(255,g)<<8|Math.min(255,r))>>>0}
  const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d'),im=g.createImageData(N,N);new Uint32Array(im.data.buffer).set(D);g.putImageData(im,0,0);L.push({D,cv})}
 L.de=PTB.suelo;return TI.relT=L}
function hazRelieve(TI,d,seed){
 relV=null;const P=placas(),T=P.T,TT=relTeselas(TI),alb=PTB.alb;
 /* distancia al aire (o a una estructura) en rejilla de 4 px */
 const w=Math.ceil(W/4),h=Math.ceil(H/4),D=new Float32Array(w*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=Math.min(W-1,x*4),Y=Math.min(H-1,y*4);D[y*w+x]=mask[Y*W+X]?1e4:0}
 for(const o of HIT){const s=silueta(HITO[o.k],o.esp);for(let y=Math.max(0,Math.ceil(o.y/4));y*4<o.y+o.h&&y<h;y++)for(let x=Math.max(0,Math.ceil(o.x/4));x*4<o.x+o.w&&x<w;x++)if(s[(y*4-o.y)*o.w+x*4-o.x])D[y*w+x]=0}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let v=D[i];if(x)v=Math.min(v,D[i-1]+4);if(y){v=Math.min(v,D[i-w]+4);if(x)v=Math.min(v,D[i-w-1]+5.6);if(x<w-1)v=Math.min(v,D[i-w+1]+5.6)}D[i]=v}
 for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;let v=D[i];if(x<w-1)v=Math.min(v,D[i+1]+4);if(y<h-1){v=Math.min(v,D[i+w]+4);if(x)v=Math.min(v,D[i+w-1]+5.6);if(x<w-1)v=Math.min(v,D[i+w+1]+5.6)}D[i]=v}
 const dis=(x,y)=>{const u=Math.min(w-1.001,x/4),v=Math.min(h-1.001,y/4),a=u|0,b=v|0,p=u-a,q=v-b,i=b*w+a;return(D[i]*(1-p)+D[i+1]*p)*(1-q)+(D[i+w]*(1-p)+D[i+w+1]*p)*q};
 const hs=(a,b,s)=>{let q=(Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(seed^s,1274126177))|0;q=Math.imul(q^(q>>>13),1274126177);return((q^(q>>>16))>>>0)/4294967296};
 const rui=(x,y,s,k)=>{const u=x/s,v=y/s,a=Math.floor(u),b=Math.floor(v);let p=u-a,q=v-b;p=p*p*(3-2*p);q=q*q*(3-2*q);return(hs(a,b,k)*(1-p)+hs(a+1,b,k)*p)*(1-q)+(hs(a,b+1,k)*(1-p)+hs(a+1,b+1,k)*p)*q};
 /* plano de cada placa: 0 delante, 1 y 2 cada vez más atrás */
 const BX=Math.ceil(W/T)+2,BY=Math.ceil(H/T)+2,NL=new Uint8Array(BX*BY*P.n);
 for(let by=0;by<BY;by++)for(let bx=0;bx<BX;bx++)for(let k=0;k<P.n;k++){const X=(bx-1)*T+P.sx[k],Y=(by-1)*T+P.sy[k];if(X<-90||X>W+90||Y<-90||Y>H+90)continue;const ds=dis(clamp(X,0,W-1),clamp(Y,0,H-1));if(ds<82)continue;const n=rui(X,Y,340,7)*.7+rui(X,Y,150,8)*.3;NL[(by*BX+bx)*P.n+k]=n>.6&&ds>135?2:n>.48?1:0}
 const LV=new Uint8Array(W*H);let hay=0;
 for(let y=0;y<H;y++){const my=y%T,by=(y/T|0)+1;for(let x=0;x<W;x++){const i=y*W+x;if(!mask[i])continue;const di=D[(y>>2)*w+(x>>2)];if(di<38)continue;const o=my*T+x%T,q=P.wr[o],bx=(x/T|0)+1+(q&2?1:q&1?-1:0),b2=by+(q&8?1:q&4?-1:0),l=NL[(b2*BX+bx)*P.n+P.id[o]];if(l&&dis(x,y)>42){LV[i]=l;hay=1}}}
 /* sombra que cada plano deja caer sobre el de atrás, a mitad de tamaño */
 const w2=W>>1,h2=H>>1;let SH=new Float32Array(w2*h2);
 for(let y=14;y<h2;y++)for(let x=9;x<w2;x++){const l=LV[(y*2)*W+x*2];if(!l)continue;for(let k=1;k<=13;k++)if(LV[(y-k)*2*W+((x-(k*.62|0))*2)]<l){SH[y*w2+x]=1-k/14;break}}
 for(let t=0;t<2;t++){const B=new Float32Array(w2*h2);for(let y=1;y<h2-1;y++)for(let x=1;x<w2-1;x++){const i=y*w2+x;B[i]=(SH[i]*2+SH[i-1]+SH[i+1]+SH[i-w2]+SH[i+w2])/6}SH=B}
 /* lo que se mueve va en dos lienzos aparte: guardan la luz de cada punto, sin la tierra */
 const e=W>4600?3:2,vw=Math.ceil(W/e),vh=Math.ceil(H/e),mk=()=>{const c=document.createElement('canvas');c.width=vw;c.height=vh;const g=c.getContext('2d'),m=g.createImageData(vw,vh);return{c,g,m,p:new Uint32Array(m.data.buffer)}},V=hay?[mk(),mk()]:null;
 for(let y=0;y<H;y++){const my=y%T;for(let x=0;x<W;x++){const i=y*W+x;if(!mask[i])continue;const da=D[(y>>2)*w+(x>>2)];if(da<4)continue;const di=dis(x,y);if(di<7)continue;const l=LV[i];
   let ln=0,ri=0;if(da>34){const a=y>3?LV[i-4*W]:l,b=x>2?LV[i-3]:l;if(a>l)ri=1;else if(b>l)ri=.6;if((x&&LV[i-1]!==l)||(y&&LV[i-W]!==l)||(x<W-1&&LV[i+1]!==l)||(y<H-1&&LV[i+W]!==l))ln=1;else if((x>1&&LV[i-2]!==l)||(y>1&&LV[i-2*W]!==l)||(x<W-2&&LV[i+2]!==l)||(y<H-2&&LV[i+2*W]!==l))ln=.45}
   const li=(1+.4*ri)*(1-.55*ln);let r,g,b;
   if(!l){const u=clamp((di-7)/26,0,1),f=(1+(placaLuz(P,my*T+x%T)-1)*u)*li,c=d[i];r=(c&255)*f;g=((c>>8)&255)*f;b=((c>>16)&255)*f}
   else{const sx=Math.min(w2-1,x>>1),sy=Math.min(h2-1,y>>1),s=(1-.6*SH[sy*w2+sx])*(1-.26*clamp((di-90)/380,0,1))*li*(l===1?.66:.52),c=TT[l-1].D[(y&1023)*1024+(x&1023)];r=(c&255)*s;g=((c>>8)&255)*s;b=((c>>16)&255)*s;
    if(x%e===0&&y%e===0){const q=Math.min(255,Math.round(s/1.04*255));V[l-1].p[(y/e|0)*vw+(x/e|0)]=(255<<24|q<<16|q<<8|q)>>>0}}
   const c=(255<<24|Math.min(255,b)<<16|Math.min(255,g)<<8|Math.min(255,r))>>>0;d[i]=c;alb[i]=c}}
 if(V){for(const v of V){v.g.putImageData(v.m,0,0);v.m=v.p=null}relV={V,e,TT,O:null}}}
/* al abrir un cráter, el filo quemado queda por delante */
function relBoca(cx,cy,r){if(!relV)return;for(const v of relV.V){const g=v.g,e=relV.e;g.save();g.globalCompositeOperation='destination-out';const q=g.createRadialGradient(cx/e,cy/e,Math.max(1,(r+6)/e),cx/e,cy/e,(r+22)/e);q.addColorStop(0,'#000');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.arc(cx/e,cy/e,(r+22)/e,0,6.283);g.fill();g.restore()}}
/* cada cuadro: los planos de atrás, corridos según la cámara y recortados a la tierra que queda */
function dibRelieve(g,x0,y0,x1,y1,cx,cy,dt){
 if(!relV||REL.off)return;const w=Math.ceil(x1-x0),h=Math.ceil(y1-y0);
 /* si el equipo no da abasto, se queda quieto (el relieve ya está pintado debajo) */
 REL.lento=dt>.034&&dt<.2?REL.lento+dt:Math.max(0,REL.lento-dt*2);if(REL.lento>4){REL.off=true;return}
 const amp=clamp((1750-w)/500,0,1);if(amp<=0||w<2||h<2)return;
 let O=relV.O;if(!O||O.width<w||O.height<h){O=relV.O=document.createElement('canvas');O.width=Math.min(1760,w+64);O.height=h+64;relV.G=O.getContext('2d')}
 const G=relV.G,e=relV.e;x0=Math.floor(x0);y0=Math.floor(y0);
 for(let k=0;k<2;k++){const f=(k?REL.k2:REL.k1)*amp,ox=(cx-W/2)*f,oy=(cy-H/2)*f,v=relV.V[k].c;
  G.setTransform(1,0,0,1,0,0);G.globalCompositeOperation='source-over';G.clearRect(0,0,w+2,h+2);G.drawImage(v,x0/e,y0/e,w/e,h/e,0,0,w,h);
  G.globalCompositeOperation='multiply';if(!relV.TT[k].pt)relV.TT[k].pt=G.createPattern(relV.TT[k].cv,'repeat');G.setTransform(1,0,0,1,ox-x0,oy-y0);G.fillStyle=relV.TT[k].pt;G.fillRect(x0-ox,y0-oy,w,h);G.setTransform(1,0,0,1,0,0);
  G.globalCompositeOperation='destination-in';G.drawImage(v,x0/e,y0/e,w/e,h/e,0,0,w,h);G.drawImage(terr,x0,y0,w,h,0,0,w,h);
  g.drawImage(O,0,0,w,h,x0,y0,w,h)}
 G.globalCompositeOperation='source-over'}
