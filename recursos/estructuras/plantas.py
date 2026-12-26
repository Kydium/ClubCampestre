import cv2,numpy as np,json,os
I=cv2.imread('/mnt/user-data/uploads/411e29f7-image.png').astype(np.float32);b,g,r=I[...,0],I[...,1],I[...,2]
ex=np.minimum(r,b)-g; a=1-np.clip((ex-40)/95,0,1); C=I.copy(); e=np.maximum(ex,0)
C[...,0]=np.where(b>g,np.minimum(b,g*.95),b); C[...,2]=np.where((ex>-6)&(r>g),np.clip(r-e*1.0,0,255),r)
a[a<.12]=0; sol=(a>.4).astype(np.uint8); n,l,st,ce=cv2.connectedComponentsWithStats(cv2.dilate(sol,np.ones((7,7),np.uint8)))
ids=[i for i in range(1,n) if st[i,4]>9000]; ids.sort(key=lambda i:(int(np.searchsorted([365,700],st[i,1]+st[i,3]-25)),st[i,0])); N=['arbol','pino','torcido','seco','palmera','cactus','bambu','tronco','arbustoG','arbusto','helecho','florhongo']; assert len(ids)==12,len(ids)
O='/home/claude/clubcampestre/worms/terreno/pradera_c_adornos.webp'; 
if not os.path.exists('ad0.webp'): os.system(f'cp {O} ad0.webp')
ad=cv2.imread('ad0.webp',-1); H0=606; ad=ad[:H0].copy(); W=ad.shape[1]
for x,y,w,h in [(4,4,266,262),(274,4,164,269),(442,4,261,175),(707,4,200,140),(911,4,100,104),(4,277,126,97),(134,277,164,109),(302,277,109,104),(889,277,169,96)]: ad[y:y+h,x:min(W,x+w)]=0
X=4;Y=H0+4;rh=0;co={};S=.5
for i,k in zip(ids,N):
    x,y,w,h=st[i,:4]; al=a[y:y+h,x:x+w]*(l[y:y+h,x:x+w]==i); P=np.dstack([C[y:y+h,x:x+w]*al[...,None],al*255]); s=S if k not in('florhongo','helecho','arbusto','arbustoG') else .36
    q=cv2.resize(P,(round(w*s),round(h*s)),interpolation=cv2.INTER_AREA); z=np.maximum(q[...,3:]/255,1e-3); q[...,:3]=np.clip(q[...,:3]/z,0,255)
    f=cv2.GaussianBlur(q[...,:3],(0,0),1); q[...,:3]=np.clip(q[...,:3]*1.4-f*.4,0,255); q=q.round().astype(np.uint8); q[q[...,3]<10]=0
    ys,xs=np.where(q[...,3]>60); q=q[ys.min():ys.max()+1,xs.min():xs.max()+1]; h,w=q.shape[:2]
    if X+w+4>W: X=4;Y+=rh+4;rh=0
    if Y+h+4>ad.shape[0]: ad=np.vstack([ad,np.zeros((Y+h+4-ad.shape[0],W,4),np.uint8)])
    ad[Y:Y+h,X:X+w]=q; co[k]=[int(v) for v in (X,Y,w,h)]; X+=w+4; rh=max(rh,h)
cv2.imwrite(O,ad,[cv2.IMWRITE_WEBP_QUALITY,90]); json.dump(co,open('plantas.json','w'),separators=(',',':')); print(ad.shape,os.path.getsize(O),co); cv2.imwrite('/tmp/ad.png',ad)
