(()=>{
 simStep=()=>{};decoVigila=()=>{};
 const ps=paintStructures;paintStructures=()=>{estrPos=[]};setupMap({sz:'s',th:'pradera',ter:'isla'},77);
 world.crates=[];world.mines=[];world.barrels=[];CASAS=[];
 /* suelo de la escena: puntos de la superficie */
 const P=[[330,900],[380,700],[430,640],[700,630],[760,650],[800,760],[850,830],[960,850],[1060,835],[1110,740],[1150,690],[1290,680],[1420,690],[1500,740],[1560,760],[1800,750],[1880,700],[2050,690],[2130,780],[2200,900]];
 const nz=x=>Math.sin(x*.031)*4+Math.sin(x*.083+1)*3;
 mask.fill(0);const sup=x=>{for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];if(x>=a[0]&&x<=b[0]){const t=(x-a[0])/(b[0]-a[0]),s=t*t*(3-2*t);return a[1]+(b[1]-a[1])*s+nz(x)}}return 1e9};
 for(let x=330;x<=2200;x++){const y0=Math.round(sup(x)),fin=Math.min(1165,1180);for(let y=y0;y<fin;y++)mask[y*W+x]=1}
 terr.width=W;terr.height=H;tctx=terr.getContext('2d');OPS=null;PTB.fijo=null;
 paintTerrain();
 const c2=document.createElement('canvas');
 /* pone una pieza: (cx, pie) en el mundo; solido = entra en la máscara; hund = px que se hunden y se funden con la tierra */
 const pon=(k,cx,pie,e,o)=>{o=o||{};const i=IM[k],w=Math.round(i.width*e),h=Math.round(i.height*e);c2.width=w;c2.height=h;const g=c2.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';
  g.save();if(o.flip){g.translate(w,0);g.scale(-1,1)}g.drawImage(i,0,0,w,h);g.restore();
  const x0=Math.round(cx-w/2),y0=Math.round(pie-h);
  if(o.funde){g.globalCompositeOperation='destination-out';const q=g.createLinearGradient(0,h-o.funde,0,h);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=q;g.fillRect(0,h-o.funde,w,o.funde);
   for(const s of[0,1]){const q=g.createLinearGradient(s?w:0,0,s?w-26:26,0);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(s?w-26:0,h*.62,26,h*.38)}g.globalCompositeOperation='source-over'}
  if(o.osc){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(38,22,12,'+o.osc+')';g.fillRect(0,0,w,h);g.globalCompositeOperation='source-over'}
  tctx.save();tctx.imageSmoothingQuality='high';if(o.emp){tctx.globalCompositeOperation='source-atop'}
  tctx.shadowColor='rgba(18,9,4,.75)';tctx.shadowBlur=o.emp?9:5;tctx.shadowOffsetY=o.emp?1:0;
  if(o.rot){tctx.translate(cx,pie-h/2);tctx.rotate(o.rot);tctx.drawImage(c2,-w/2,-h/2)}else tctx.drawImage(c2,x0,y0);tctx.restore();
  if(!o.emp&&!o.deco){const d=g.getImageData(0,0,w,h).data;for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>120){const X=x0+x,Y=y0+y;if(X>0&&X<W&&Y>0&&Y<H)mask[Y*W+X]=1}}
  return{x0,y0,w,h}};
 const S=x=>Math.round(sup(x));
 /* ---- cosas que asoman de la tierra (solo dibujo) ---- */
 pon('hueso',560,850,.42,{emp:1,osc:.12});pon('tuberias',470,770,.26,{emp:1});pon('ventana',640,740,.24,{emp:1});pon('tubo',700,935,.3,{emp:1});
 pon('mina',1010,985,.34,{emp:1});pon('muro',900,985,.3,{emp:1,osc:.1});pon('oruga',1190,1010,.26,{emp:1,osc:.12});
 pon('puerta',1230,800,.27,{emp:1});pon('tuberias',1360,850,.27,{emp:1,flip:1});pon('tablas',1440,960,.3,{emp:1,osc:.12});pon('rueda',1580,900,.24,{emp:1,osc:.1});pon('ventana',1720,880,.24,{emp:1});pon('tubo',1890,870,.32,{emp:1});pon('barriles',1990,960,.25,{emp:1,osc:.1});pon('hueso',1750,1040,.36,{emp:1,osc:.18});
 /* ---- estructuras ---- */
 const ed=pon('edificio',545,S(545)+16,.56);
 pon('sacos',690,S(690)+8,.2);
 pon('torrecaida',955,S(955)+8,.42);pon('escombros',1085,S(1070)+10,.2,{deco:0});
 const cb=pon('cerrobunker',1290,S(1290)+66,.47,{funde:52});
 pon('camion',1520,S(1520)+14,.32);
 pon('casa',1690,S(1690)+13,.44);pon('cajas',1815,S(1815)+6,.15);pon('barriles',1845,S(1845)+5,.14);
 pon('torre',1960,S(1960)+12,.5);pon('tanque',2060,S(2050)+12,.28,{flip:1});
 const is=pon('islatorre',1090,560,.42);
 pon('rampa',815,S(860)+4,.36,{flip:1});
 /* ---- interior del edificio: hueco de verdad, pisos y escaleras ---- */
 const X0=ed.x0+24,X1=ed.x0+ed.w-52,yB=ed.y0+ed.h-17,PA=52,N=3,yT=yB-PA*N+4;
 const muro=document.createElement('canvas');muro.width=X1-X0;muro.height=yB-yT;{const g=muro.getContext('2d');g.imageSmoothingQuality='high';for(let y=0;y<muro.height;y+=38)for(let x=-20;x<muro.width;x+=56)g.drawImage(IM.muro,14,70,130,125,x+((y/38|0)%2)*14,y,58,40);
  g.fillStyle='rgba(24,17,14,.66)';g.fillRect(0,0,muro.width,muro.height);
  for(let k=0;k<N;k++)for(const u of[.24,.72]){const wx=muro.width*u-9,wy=k*PA+12;if(k===0&&u>.5)continue;const q=g.createLinearGradient(0,wy,0,wy+24);q.addColorStop(0,'#a9c4cf');q.addColorStop(1,'#d9c79c');g.fillStyle=q;g.fillRect(wx,wy,18,24);g.fillStyle='#4a3220';g.fillRect(wx+8,wy,2,24);g.fillRect(wx,wy+11,18,2);g.strokeStyle='#5d4028';g.lineWidth=2.5;g.strokeRect(wx,wy,18,24);
   const l=g.createRadialGradient(wx+9,wy+14,2,wx+9,wy+24,38);l.addColorStop(0,'rgba(255,226,160,.26)');l.addColorStop(1,'rgba(255,226,160,0)');g.fillStyle=l;g.fillRect(wx-34,wy-20,86,84)}}
 const abre=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)mask[y*W+x]=0};
 const tapa=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)mask[y*W+x]=1};
 window.ABRIR=()=>{
  tctx.drawImage(muro,X0,yT);abre(X0,yT,X1,yB);
  const tabla=(x,y,w,h,c)=>{tctx.fillStyle='#2a190e';tctx.fillRect(x-1,y-1,w+2,h+2);tctx.fillStyle=c||'#8a5c34';tctx.fillRect(x,y,w,h);tctx.fillStyle='rgba(255,220,160,.35)';tctx.fillRect(x,y,w,1.4);tctx.fillStyle='rgba(0,0,0,.25)';for(let k=x+17;k<x+w;k+=21)tctx.fillRect(k,y,1,h)};
  for(let k=1;k<N;k++){const y=yB-PA*k,izq=k%2,hx0=izq?X0+6:X1-44,hx1=hx0+38;   /* hueco de la escalera, alternado */
   const a=[X0,hx0-1],c=[hx1+1,X1];for(const[u,v]of[a,c])if(v-u>4){tabla(u,y,v-u+1,5);tapa(u,y,v,y+4)}
   /* escalera de mano: peldaños en los que se puede parar */
   tctx.fillStyle='#2a190e';tctx.fillRect(hx0+7,y-4,4,PA+4);tctx.fillRect(hx1-11,y-4,4,PA+4);tctx.fillStyle='#a8753f';tctx.fillRect(hx0+8,y-3,2,PA+3);tctx.fillRect(hx1-10,y-3,2,PA+3);
   for(let s=6;s<PA;s+=8){tctx.fillStyle='#2a190e';tctx.fillRect(hx0+8,y+s-1,22,4);tctx.fillStyle='#b98549';tctx.fillRect(hx0+9,y+s,20,2)}}
  const im=(k,cx,pie,e,f)=>{const i=IM[k],w=i.width*e,h=i.height*e;tctx.save();tctx.translate(cx,pie);if(f)tctx.scale(-1,1);tctx.imageSmoothingQuality='high';tctx.drawImage(i,-w/2,-h,w,h);tctx.restore()};
  im('cajas',X1-24,yB+1,.1);im('barriles',X0+22,yB-PA*2+1,.09);im('cajas',X0+70,yB-PA*3+1,.08);
  /* puerta a la calle */abre(X1,yB-40,X1+34,yB);tctx.save();tctx.globalCompositeOperation='destination-out';tctx.fillRect(X1+1,yB-38,34,38);tctx.restore();tabla(X1-1,yB-43,24,5);tabla(X1-1,yB-39,4,38,'#6d4526');
  return[X0,X1,yB,PA]};
 buildGhost();
 /* personajes a su tamaño real */
 const V=[[760,0],[1000,1],[1180,2],[1400,1],[1610,0],[1380,2],[1700,1],[1093,0]],W0=world.worms;const cae=(x,y)=>{while(y<H-2&&!solid(x,y+1))y++;return y};
 W0.forEach((w,i)=>{w.np=1;w.x=2180;w.y=600});const por=[0,1,2].map(t=>W0.filter(w=>w.t===t));
 V.forEach(([x,t],i)=>{const w=por[t].shift();if(!w)return;w.np=0;w.x=x;w.y=cae(x,i===7?380:330);w.air=false;w.vx=w.vy=0;w.f=i%2?-1:1;w.dhp=w.hp=100-i*7});
 world.waterY=1130;window.PORR=por;window.CAE=cae;
 return{fotos:[['1',870,690,.44],['2',1610,730,.44],['3',1290,650,.8]],ed:[X0,X1,yB,PA],z:[cam.z,baseScale()]}})()
