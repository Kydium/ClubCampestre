import cv2,numpy as np,json,sys
U='/mnt/user-data/uploads/'
S={'caidas':'22b79104','ruinas':'d1e4a18e','vehiculos':'06a2eeaa','escalon':'d8609e24','isla':'e26dfa0d','cerro':'0ae3bd50','asoma':'82a10640'}
N={'caidas':['torrecaida','tanquevolcado','radio','rampa','chimenea','escombros'],'ruinas':['casa','edificio','torre','iglesia','fabrica','hangar'],'vehiculos':['tanque','avion','camion','vagon','sacos','bunker'],'escalon':['escalon'],'isla':['islatorre','valleavion'],'cerro':['cerrocasa','cerrobunker'],'asoma':['tubo','tuberias','mina','muro','ventana','puerta','rueda','oruga','cajas','barriles','hueso','tablas']}
import os;os.makedirs('p',exist_ok=True);out={}
for k,v in S.items():
    I=cv2.imread(U+v+'-image.png').astype(np.float32);b,g,r=I[...,0],I[...,1],I[...,2]
    ex=np.minimum(r,b)-g                      # cuánto magenta hay
    a=1-np.clip((ex-45)/(150-45),0,1)
    # quita el tinte magenta de lo que queda (bordes y zonas entre fierros)
    lim=np.maximum(ex-8,0); C=I.copy(); C[...,0]-=np.where(b>g*1.02,lim,0); C[...,2]-=np.where((b>g*1.12),np.minimum(lim,np.maximum(r-g*1.35,0)),0)
    a=np.where(a<.12,0,a); sol=(a>.35).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(cv2.dilate(sol,np.ones((9,9),np.uint8)))
    ids=[i for i in range(1,n) if st[i,4]>9000]; ids.sort(key=lambda i:(round((st[i,1]+st[i,3])/ (170 if k!='ruinas' else 230)),st[i,0]))
    print(k,len(ids),len(N[k]))
    for i,nm in zip(ids,N[k]):
        x,y,w,h=st[i,:4]; m=(l[y:y+h,x:x+w]==i); al=(a[y:y+h,x:x+w]*m); P=np.dstack([C[y:y+h,x:x+w],al*255]).clip(0,255).astype(np.uint8)
        ys,xs=np.where(al>.35); P=P[ys.min():ys.max()+1,xs.min():xs.max()+1]; cv2.imwrite(f'p/{nm}.png',P); out[nm]=[P.shape[1],P.shape[0]]
json.dump(out,open('p/tam.json','w')); print(out)
