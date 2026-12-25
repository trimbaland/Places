# last pass over the stills sheet: drop stray bits of a neighbour's shoe, and tighten each box round its man so he stands on his own centre
import json,cv2,numpy as np
m=json.load(open('meta.json')); s=m['stills']; a=cv2.imread('stills_a.png',0); H,W=a.shape
for k,v in s['f'].items():
    x,y,w,h=[int(q) for q in v[:4]]; R=a[y:y+h,x:x+w]; n,l,st,c=cv2.connectedComponentsWithStats((R>60).astype(np.uint8)); b=1+int(np.argmax(st[1:,4])); keep=cv2.dilate((l==b).astype(np.uint8),np.ones((5,5),np.uint8)); R[keep==0]=0
    xs=np.where((R>60).any(0))[0]; x0=max(0,xs[0]-5); x1=min(w,xs[-1]+6); ppm=w/v[4]
    if x0>6 or w-x1>6: print(k,'box',w,'->',x1-x0)
    v[0]=int(x+x0); v[2]=int(x1-x0); v[4]=round(float((x1-x0)/ppm),4)
cv2.imwrite('stills_a.png',a); t=json.dumps(m); open('meta.json','w').write(t)
