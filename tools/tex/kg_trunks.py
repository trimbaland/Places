# Mateo's trunks: metallic gold in the clip, but under a warm lamp and ten metres off gold reads as bare skin. Recoloured to electric blue foil, keeping every fold and glint
import cv2,numpy as np
def trunks(col,a):
    H,W=a.shape; f=cv2.GaussianBlur(np.clip(col,0,255),(0,0),1.2); B,G,R=[f[...,i] for i in range(3)]; q=(G-B)/np.maximum(R-B,8); sp=R-B
    g=(q>.55)&(sp>34)&(R>40)&(a>.5); hi=(R>226)&(G>205)&(a>.8); z=np.zeros((H,W),np.uint8); y0,y1,x0,x1=int(H*.44),int(H*.60),int(W*.33),int(W*.70); z[y0:y1,x0:x1]=g[y0:y1,x0:x1]
    z=cv2.morphologyEx(z,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); big=cv2.dilate(z,np.ones((9,9),np.uint8)); z|=(hi&(big>0)).astype(np.uint8); z=cv2.morphologyEx(z,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(15,15)))
    n,l,st,_=cv2.connectedComponentsWithStats(z); k=1+int(np.argmax(st[1:,4])); z=(l==k).astype(np.uint8); cs,_=cv2.findContours(z,0,2); z[:]=0; cv2.drawContours(z,cs,-1,1,-1); soft=((q>.445)&(sp>24)&(a>.5)).astype(np.uint8)
    for _ in range(5): z|=cv2.dilate(z,np.ones((3,3),np.uint8))&soft
    z=cv2.morphologyEx(z,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(7,7))); z=cv2.morphologyEx(z,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(5,5))); z=cv2.dilate(z,cv2.getStructuringElement(2,(3,3)))
    m=cv2.GaussianBlur(z.astype(np.float32),(0,0),1.0)[...,None]; L=(col*np.array([.11,.59,.30],np.float32)).sum(2)/255; t=np.clip(L,0,1)[...,None]
    blue=np.array([262,92,18],np.float32)*(t**1.15)*1.3+np.maximum(t-.70,0)*np.array([200,420,560],np.float32); return col*(1-m)+np.clip(blue,0,255)*m, int(z.sum())
