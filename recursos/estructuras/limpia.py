import cv2,numpy as np,os
O='/home/claude/clubcampestre/worms/terreno/pradera_c_roca.webp'
if not os.path.exists('roca0.webp'): os.system(f'cp {O} roca0.webp')
R=cv2.imread('roca0.webp').astype(np.float32);N=1024
# matas verdes dentro de la tierra → tono de raíz
b,g,r=R[...,0],R[...,1],R[...,2]; ve=np.clip((g-r*.75)/(r*.08+1),0,1)*(g>b*1.45); ve=cv2.GaussianBlur(ve.astype(np.float32),(0,0),1.2); lu=(b*.11+g*.59+r*.3)*.82; br=np.dstack([lu*.52,lu*.86,lu*1.36]); R=R*(1-ve[...,None])+br*ve[...,None]
BAD=[(706,2,830,56),(596,156,668,218),(732,322,800,364),(878,340,934,366),(812,426,898,492),(216,594,290,650),(2,698,88,744),(444,698,502,748),(116,754,196,804),(-4,804,82,862),(228,822,298,860),(128,910,178,970),(284,282,334,308),(452,274,508,300),(340,926,356,950),(74,212,120,232),(824,662,860,682),(276,542,334,564),(0,0,0,0)][:-1]
P=14; W=np.tile(R,(3,3,1)); malo=np.zeros((N,N),np.float32)
for x0,y0,x1,y1 in BAD: malo[np.ix_(np.arange(y0,y1)%N,np.arange(x0,x1)%N)]=1
uso=np.zeros((N,N),np.float32)
for x0,y0,x1,y1 in BAD:
    X0,Y0,X1,Y1=x0-P,y0-P,x1+P,y1+P; h,w=Y1-Y0,X1-X0; yy=np.arange(Y0,Y1)%N; xx=np.arange(X0,X1)%N; D=R[np.ix_(yy,xx)]; best=(1e18,)
    M=np.ones((h,w),np.float32); M[P:-P,P:-P]=0; M*=1-malo[np.ix_(yy,xx)]*.98
    for f in (0,1):
        S=R[:,::-1].copy() if f else R; m2=malo[:,::-1].copy() if f else malo; u2=uso[:,::-1].copy() if f else uso
        c=cv2.matchTemplate(S,D.astype(np.float32),cv2.TM_SQDIFF,mask=np.dstack([M]*3)); q=cv2.boxFilter((m2+u2).astype(np.float32),-1,(w,h),anchor=(0,0),normalize=False,borderType=cv2.BORDER_CONSTANT)[:c.shape[0],:c.shape[1]]; c=np.where(q<1,c,1e18); a=np.unravel_index(c.argmin(),c.shape)
        if c[a]<best[0]: best=(c[a],S,a,f)
    c,S,(sy,sx),f=best; Q=S[sy:sy+h,sx:sx+w]; e=np.sqrt(((Q-D)**2).sum(2))
    # máscara: el centro siempre nuevo; el borde sigue el camino en que menos se nota (distancia ponderada por la diferencia)
    al=np.zeros((h,w),np.float32); al[P-3:-(P-3),P-3:-(P-3)]=1
    ring=(al<.5); suave=cv2.GaussianBlur(e,(0,0),2); al=np.where(ring&(suave<26)&(cv2.distanceTransform(ring.astype(np.uint8),cv2.DIST_L2,3)<8),1,al).astype(np.float32); al=cv2.GaussianBlur(al,(0,0),1.6); al[0]=al[-1]=0; al[:,0]=al[:,-1]=0
    R[np.ix_(yy,xx)]=D*(1-al[...,None])+Q*al[...,None]; malo[np.ix_(np.arange(y0,y1)%N,np.arange(x0,x1)%N)]=0; U=uso[:,::-1] if f else uso; U[sy:sy+h,sx:sx+w]=1; uso[np.ix_(yy,xx)]=1
cv2.imwrite('roca.png',R.clip(0,255).astype(np.uint8)); cv2.imwrite(O,R.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]); print(os.path.getsize(O))
cv2.imwrite('/tmp/r.png',cv2.resize(R.clip(0,255).astype(np.uint8),None,fx=1.8,fy=1.8,interpolation=cv2.INTER_CUBIC))
