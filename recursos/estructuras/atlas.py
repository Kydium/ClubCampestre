import cv2,numpy as np,json,base64
from scipy.ndimage import binary_fill_holes
# nombre: [escala, tipo (s=suelo, i=isla, o=objeto suelto, d=adorno que asoma), zonas construidas (px del recorte)]
P={'cerrocasa':[.47,'s',[[370,0,730,250],[450,240,660,400],[30,150,430,260]]],'cerrobunker':[.47,'s',[[190,0,540,110],[170,150,450,350],[410,160,640,340]]],
'trinchera':[.47,'s',[[40,30,742,205]]],'puente':[.47,'s',[[60,60,690,237]]],'cripta':[.47,'s',[[200,0,370,200],[280,180,600,360],[60,230,280,360],[500,280,600,370]]],
'muralla':[.47,'s',[[40,0,700,300],[260,300,430,390]]],'mina2':[.47,'s',[[80,120,500,440],[420,260,720,440]]],'tren':[.47,'s',[[200,90,560,400],[100,0,700,120]]],
'barco':[.45,'s',[[70,0,580,290]]],'templo':[.45,'s',[[160,0,660,440],[560,280,730,430]]],'fabrica2':[.42,'s',[[85,0,640,500],[400,480,560,600]]],'valleavion':[.42,'s',[[20,20,860,250]]],
'islatorre':[.45,'i',[[130,0,400,330],[60,480,400,640]]],'islacasa':[.42,'i',[[50,0,700,340],[240,390,440,560]]],'islacastillo':[.42,'i',[[90,0,640,360],[280,470,480,700]]],'pueblo':[.4,'i',[[330,120,665,600],[170,420,350,560]]]}
for n,e in dict(casa=.42,edificio=.46,torre=.44,iglesia=.42,fabrica=.44,hangar=.42,bunker=.36,chimenea=.34,tanquevolcado=.34,rampa=.4,tanque=.3,avion=.32,camion=.32,vagon=.3,torrecaida=.36,escombros=.3,sacos=.24).items(): P[n]=[e,'o',None]
for n,e in dict(tubo=.27,tuberias=.24,mina=.29,muro=.25,ventana=.22,puerta=.25,rueda=.21,oruga=.24,cajas=.2,barriles=.21,hueso=.34,tablas=.25).items(): P[n]=[e,'d',None]
for n,e in dict(roca1=.8,roca2=.78,roca3=.8,roca4=.8).items(): P[n]=[e,'r',[]]
P['escalon']=[.4,'s',[]]
P['fortaleza']=[.47,'s',[[230,0,690,560],[90,240,190,290]]];P['refineria']=[.47,'s',[[430,0,720,480],[160,180,520,620],[540,530,660,610]]];P['refugio']=[.47,'s',[[60,250,560,440],[380,130,560,260]]]
for n,e in dict(ra1=.5,ra2=.48,ra4=.5,ra5=.42,ra7=.46,ra8=.46,rb1=.52,rb2=.46,rb4=.5,rb5=.42,rb7=.44,rb8=.46).items(): P[n]=[e,'r',[]]
import os
if not os.path.exists('p/refugio_ok.png'): a=cv2.imread('p/refugio.png',-1);b=cv2.imread('p/refugio_in.png',-1);cv2.imwrite('p/refugio_in.png',cv2.resize(b,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA));cv2.imwrite('p/refugio_ok.png',a)
P['refugio_in']=[.47,'x',[]]
# sin enterrados ni rocas sueltas: el relieve lo hace la propia tierra
P={k:v for k,v in P.items() if v[1] not in 'dr'}
it=[]
for n,(e,t,z) in P.items():
    I=cv2.imread(f'p/{n}.png',-1).astype(np.float32); h,w=I.shape[:2]; a=I[...,3]/255; C=I[...,:3]
    ex=np.clip(np.minimum(C[...,0],C[...,2])-C[...,1],0,60); C[...,0]-=ex*.9; C[...,2]-=ex*.75        # tinte rosado
    sol=a>.5
    if t not in 'drx':
        f=sol.copy()
        if n=='puente': f[-6:, 40:-40]=True
        lleno=binary_fill_holes(f) if n in('puente','cripta','islacastillo','valleavion','iglesia','hangar','casa') else sol; hue=lleno&~sol                                                     # arcos y ventanas: interior oscuro
        yy=np.linspace(0,1,h)[:,None]; osc=np.dstack([np.full((h,w),v)*(1.25-.5*yy) for v in (20,26,34)]).astype(np.float32); m=(cv2.dilate(hue.astype(np.uint8),np.ones((3,3)))>0)[...,None]&(a<.98)[...,None]
        q=a[...,None]; C=np.where(m,C*q+osc*(1-q),C); a=np.where(lleno,1,a)
        k=15 if t!='o' else 9; s=cv2.morphologyEx(lleno.astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(k,k)))
        if t!='o': d=9; u=np.zeros_like(s); u[d:]=s[:-d]; s=s&u                                          # el pasto asoma por encima del suelo sólido
        c,l,st,_=cv2.connectedComponentsWithStats(s); s=(l==1+st[1:,4].argmax()).astype(np.float32)
    else: s=sol.astype(np.float32)
    W2,H2=round(w*e),round(h*e); pm=np.dstack([C*a[...,None],a*255]); r=cv2.resize(pm,(W2,H2),interpolation=cv2.INTER_AREA); al=np.maximum(r[...,3:]/255,1e-3); r[...,:3]=np.clip(r[...,:3]/al,0,255)
    bl=cv2.GaussianBlur(r[...,:3],(0,0),1.); r[...,:3]=np.clip(r[...,:3]*1.45-bl*.45,0,255)              # un poco de nitidez tras reducir
    m=cv2.resize(s,(W2,H2),interpolation=cv2.INTER_AREA)>.5; rr=r.round().astype(np.uint8); rr[rr[...,3]<10]=0
    L=R=0
    if t in 'so':
        top=lambda x:int(m[:,x].argmax()); xs=np.where(m.any(0))[0]; x0,x1=xs[0],xs[-1]; L=max(top(x) for x in range(x0+4,x0+16)); R=max(top(x) for x in range(x1-15,x1-3))
    if n=='refugio': L=round(490*e)
    if n=='refugio_in':
        rr=cv2.resize(rr,(it_ref[1],it_ref[0]))
    if n=='refugio': it_ref=rr.shape[:2]
    if t=='o': L=R=H2-9
    it.append((n,rr,m,t,L,R,[[round(v*e) for v in q] for q in z] if z is not None else 0))
AW=1024;X=Y=2;rh=0;at=np.zeros((10,AW,4),np.uint8);J={}
for n,q,m,t,L,R,z in sorted(it,key=lambda t:-t[1].shape[0]):
    h,w=q.shape[:2]
    if X+w+2>AW:X=2;Y+=rh+2;rh=0
    if Y+h+2>at.shape[0]: at=np.vstack([at,np.zeros((Y+h+2-at.shape[0],AW,4),np.uint8)])
    at[Y:Y+h,X:X+w]=q; e=''
    if t not in 'drx':
        b=[];cur=0;run=0
        for v in m.reshape(-1).astype(int):
            if v==cur: run+=1
            else: b.append(run);cur=v;run=1
        b.append(run);bb=bytearray()
        for r in b:
            while r>127: bb.append((r&127)|128);r>>=7
            bb.append(r)
        e=base64.b64encode(bytes(bb)).decode()
    J[n]=[X,Y,w,h,e,t,int(L),int(R),z]; print(n,t,w,h,L,R); X+=w+2;rh=max(rh,h)
cv2.imwrite('hitos.webp',at,[cv2.IMWRITE_WEBP_QUALITY,88]);cv2.imwrite('/tmp/at.png',at);json.dump(J,open('hitos.json','w'),separators=(',',':'))
import os;print(at.shape,os.path.getsize('hitos.webp'),os.path.getsize('hitos.json'))
