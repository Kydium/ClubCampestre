import cv2,numpy as np
I=cv2.imread('p/escalon.png',-1); B=I[...,:3].copy()
P={'roca1':[(510,770),(545,717),(620,722),(690,745),(718,790),(712,835),(655,854),(595,845),(525,805)],'roca2':[(852,790),(938,710),(1052,760),(1050,782),(1000,810),(910,855),(880,850),(856,815)],'roca3':[(190,815),(262,765),(318,795),(330,845),(318,890),(285,925),(228,932),(206,905),(190,860)],
'roca4':[(1216,820),(1240,765),(1290,750),(1390,752),(1440,780),(1482,830),(1478,940),(1410,940),(1380,960),(1345,935),(1290,920),(1270,880),(1225,860)],'roca5':[(1318,360),(1345,295),(1395,275),(1422,365),(1395,400),(1350,445),(1325,400)],'roca6':[(886,470),(920,420),(985,415),(1008,455),(1020,505),(995,530),(910,530),(890,505)]}
for k,p in P.items():
    m=np.zeros(B.shape[:2],np.uint8); cv2.fillPoly(m,[np.array(p)],1); e=cv2.erode(m,np.ones((17,17),np.uint8)); d=cv2.dilate(m,np.ones((15,15),np.uint8)); g=np.where(e,1,np.where(m,3,np.where(d,2,0))).astype(np.uint8)
    x,y,w,h=cv2.boundingRect(d); x0,y0=max(0,x-20),max(0,y-20); s=np.s_[y0:y+h+20,x0:x+w+20]; q=g[s].copy(); cv2.grabCut(B[s],q,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK); r=((q==1)|(q==3)).astype(np.uint8)
    r=cv2.morphologyEx(r,cv2.MORPH_OPEN,np.ones((7,7),np.uint8)); r=cv2.morphologyEx(r,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(r); r=(l==1+st[1:,4].argmax()).astype(np.uint8); r=cv2.dilate(r,np.ones((3,3),np.uint8))
    a=cv2.GaussianBlur(r.astype(np.float32),(0,0),1.1); a*=I[s][...,3]/255.; O=np.dstack([B[s],(a*255).astype(np.uint8)]); ys,xs=np.where(a>.4); O=O[ys.min():ys.max()+1,xs.min():xs.max()+1]; cv2.imwrite(f'p/{k}.png',O); print(k,O.shape)
