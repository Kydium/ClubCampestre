import cv2,numpy as np
S=.47
src=[]  # recortes de tierra sin pasto ni construcciones: (pieza, x0,y0,x1,y1 en px del recorte)
Z=[('escalon',60,730,1480,930),('escalon',640,420,1480,960),('escalon',330,590,820,900),('escalon',1000,150,1480,620),('escalon',700,390,1240,600),('barco',330,215,755,440),('barco',20,330,755,450),('fabrica2',10,520,720,670),('pueblo',40,620,700,880),('pueblo',90,340,300,470),('valleavion',10,250,935,420),('cerrobunker',10,310,725,410),('cerrocasa',10,290,470,395),('muralla',10,400,715,500),('cripta',10,360,710,470),('mina2',10,360,130,440),('tren',10,170,120,320),('tren',570,170,715,320),('islatorre',30,370,500,480),('islacasa',40,400,240,560)]
for n,x0,y0,x1,y1 in Z:
    I=cv2.imread(f'p/{n}.png',-1).astype(np.float32)[y0:y1,x0:x1]; b,g,r,a=[I[...,k] for k in range(4)]
    ex=np.clip(np.minimum(b,r)-g,0,60); I[...,0]-=ex*.9; I[...,2]-=ex*.75
    mal=((a<250)|((g>r*.93)&(g>b*1.25))).astype(np.uint8)
    # contorno negro de la silueta y sombra del pasto
    mal=cv2.dilate(mal,np.ones((13,13),np.uint8))
    I=I[...,:3]; h,w=int((y1-y0)*S),int((x1-x0)*S); I=cv2.resize(I[:],(w,h),interpolation=cv2.INTER_AREA); m=cv2.resize(mal,(w,h),interpolation=cv2.INTER_NEAREST)
    for f in (0,1): src.append((I[:,::-1].copy() if f else I, m[:,::-1].copy() if f else m, n))
# mismo tono medio para todos
ref=np.array([40.,68,104]); 
for i,(I,m,n) in enumerate(src):
    ok=m==0
    if ok.sum()<500: src[i]=None; continue
    lo=cv2.GaussianBlur(I,(0,0),45); mu=I[ok].mean(0); src[i]=((I*(ref/mu)**.75),m,n)
src=[s for s in src if s is not None]; print(len(src),[(s[2],int((s[1]==0).sum())) for s in src[::2]])
N=1024;B=72;ov=26;st=(N)//22; st=N/ round(N/(B-ov)); K=round(N/st); T=np.zeros((N,N,3),np.float32); L=np.zeros((N,N),np.uint8); rng=np.random.default_rng(3); uso=[np.zeros(s[1].shape,np.float32) for s in src]
pos=[]
for s in src:
    v=cv2.boxFilter(s[1].astype(np.float32),-1,(B,B),anchor=(0,0),normalize=False,borderType=cv2.BORDER_CONSTANT); v=np.where((np.arange(v.shape[0])[:,None]<=v.shape[0]-B)&(np.arange(v.shape[1])[None]<=v.shape[1]-B),v,1e9); pos.append(v[:max(0,v.shape[0]-B+1),:max(0,v.shape[1]-B+1)]<1)
print('sitios',[int(p.sum()) for p in pos][::2])
def corte(c):   # camino vertical de menor costo
    c=c.copy();h,w=c.shape
    for y in range(1,h): p=c[y-1]; c[y]+=np.minimum(p,np.minimum(np.r_[1e12,p[:-1]],np.r_[p[1:],1e12]))
    x=int(c[-1].argmin());o=[x]
    for y in range(h-2,-1,-1): lo=max(0,x-1); x=lo+int(c[y,lo:x+2].argmin()); o.append(x)
    return np.array(o[::-1])
for j in range(K):
    for i in range(K):
        y,x=round(j*st),round(i*st); yy=np.arange(y,y+B)%N; xx=np.arange(x,x+B)%N; D=T[np.ix_(yy,xx)]; m=L[np.ix_(yy,xx)]; best=[]
        for k,(I,_,_) in enumerate(src):
            if not pos[k].any(): continue
            if m.any():
                M=np.dstack([m]*3).astype(np.float32); c=cv2.matchTemplate(I.astype(np.float32),(D*M).astype(np.float32),cv2.TM_SQDIFF,mask=M)/(m.sum()*3)
            else: c=np.zeros((I.shape[0]-B+1,I.shape[1]-B+1),np.float32)
            c=np.sqrt(np.maximum(c,0))+uso[k][:c.shape[0],:c.shape[1]]+rng.random(c.shape)*2; c[~pos[k]]=1e9; q=np.unravel_index(c.argmin(),c.shape); best.append((c[q],k,q))
        _,k,(sy,sx)=min(best); P=src[k][0][sy:sy+B,sx:sx+B]; e=((P-D)**2).sum(2); w=np.ones((B,B),np.float32)
        # costura por cada lado que ya tenga dibujo
        if m[B//2,:ov].all(): c=corte(e[:,:ov]); w*=(np.arange(B)[None]>=c[:,None])
        if m[B//2,-ov:].all() and i==K-1: c=corte(e[:,-ov:]); w*=(np.arange(B)[None]<=B-ov+c[:,None])
        if m[:ov,B//2].all(): c=corte(e[:ov].T); w*=(np.arange(B)[:,None]>=c[None])
        if m[-ov:,B//2].all() and j==K-1: c=corte(e[-ov:].T); w*=(np.arange(B)[:,None]<=B-ov+c[None])
        w=cv2.GaussianBlur(w,(0,0),.8); w=np.where(m>0,w,1)[...,None]; T[np.ix_(yy,xx)]=D*(1-w)+P*w; L[np.ix_(yy,xx)]=1
        g=src[k][1].shape; a,b=np.ogrid[:g[0],:g[1]]
        for kk in (k,k^1) if len(src)%2==0 else (k,): 
            sx2=sx if kk==k else g[1]-B-sx; uso[kk]+=16*np.exp(-((a-sy)**2+(b-sx2)**2)/(2*34**2)).astype(np.float32)
# luz pareja: se quita la variación grande (con bordes que dan la vuelta)
W3=np.tile(T,(3,3,1)); lo=cv2.GaussianBlur(cv2.resize(W3,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),30); lo=cv2.resize(lo,(N*3,N*3))[N:2*N,N:2*N]; T=np.clip(T*(lo.mean((0,1))/lo)**.8,0,255)
np.save('T.npy',T); cv2.imwrite('tierra.png',T)
R=cv2.imread('/home/claude/clubcampestre/worms/terreno/pradera_c_roca.webp').astype(np.float32); print('tono viejo',R.mean((0,1)),R.std(),'nuevo',T.mean((0,1)),T.std())
cv2.imwrite('/tmp/t.jpg',np.hstack([cv2.resize(np.tile(R,(2,2,1)),(1000,1000)),cv2.resize(np.tile(T,(2,2,1)),(1000,1000))]))
