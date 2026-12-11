"""Independent analytic CPU room reference, NOT Three/WebGL or actual Places renders."""
import numpy as np
from PIL import Image, ImageDraw
from pathlib import Path
import time,sys
OUT=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/r8-cpu');OUT.mkdir(parents=True,exist_ok=True)
B=[(0,-.08,0,5,.16,5,0x9b795c),(0,3.08,0,5,.16,5,0xe6d9c1),(-2.58,1.5,0,.16,3,5,0xd7c3a2),(2.58,1.5,0,.16,3,5,0xd7c3a2),(0,1.5,-2.58,5,3,.16,0xc7b28e),(0,1.5,2.58,5,3,.16,0xc7b28e),(0,.25,-1.15,2,.5,2.25,0x806b52),(0,.57,-1.15,2,.16,2.25,0xe5d8b9),(0,.97,-2.24,2,1.1,.17,0x8d7058),(-1.65,.36,-1.7,.65,.72,.65,0x785b42),(1.65,.36,-1.7,.65,.72,.65,0x785b42)]
def rgb(c):
 a=np.array([(c>>16)&255,(c>>8)&255,c&255])/255
 return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
COL=np.array([rgb(b[-1]) for b in B]);lo=np.array([b[:3] for b in B])-np.array([b[3:6] for b in B])/2;hi=np.array([b[:3] for b in B])+np.array([b[3:6] for b in B])/2
LIGHTS=[(np.array([-2.15,2.15,.3]),rgb(0xc6deff),15),(np.array([-1.65,1.15,-1.7]),rgb(0xffc17b),3.6),(np.array([1.65,1.15,-1.7]),rgb(0xffc17b),3.6)]
def norm(a):return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-10)
def hit(o,d):
 o=np.broadcast_to(o,d.shape);N=len(d);best=np.full(N,np.inf);idx=np.full(N,-1,int);normal=np.zeros((N,3)); inv=1/np.where(abs(d)>1e-10,d,np.where(d<0,-1e-10,1e-10))
 for j,(l,h) in enumerate(zip(lo,hi)):
  a=(l-o)*inv;b=(h-o)*inv;near=np.minimum(a,b);far=np.maximum(a,b);t=near.max(1);end=far.min(1);ok=(end>=np.maximum(t,1e-5))&(t>1e-5)&(t<best)
  if not ok.any():continue
  axis=near[ok].argmax(1);v=np.zeros((ok.sum(),3));v[np.arange(len(axis)),axis]=-np.sign(d[ok][np.arange(len(axis)),axis]);best[ok]=t[ok];idx[ok]=j;normal[ok]=v
 return best,idx,normal
def direct(p,n,idx,state):
 a=np.zeros_like(p);good=idx>=0
 for k,(pos,col,intensity) in enumerate(LIGHTS):
  if (k==0)!=(state==0):continue
  delta=pos-p;dist=np.linalg.norm(delta,axis=1);d=norm(delta);cos=np.maximum(0,(n*d).sum(1));mask=good&(cos>0)
  if mask.any():
   t,_,_=hit(p[mask]+n[mask]*.001,d[mask]);vis=t>dist[mask]-.003
   a[mask]+=COL[idx[mask]]*col*(intensity/np.pi*cos[mask]*vis/np.maximum(dist[mask]**2,.12))[:,None]
 return a
def scene(o,d,state):
 t,idx,n=hit(o,d);p=o+d*np.where(np.isfinite(t),t,0)[:,None];return p,n,idx,direct(p,n,idx,state)
DIMS=np.array([3,2,3]);MIN=np.array([-1.95,1.35,-1.85]);MAX=np.array([1.95,2.65,1.85]);F=[([1,0,0],[0,-1,0]),([-1,0,0],[0,-1,0]),([0,1,0],[0,0,1]),([0,-1,0],[0,0,-1]),([0,0,1],[0,-1,0]),([0,0,-1],[0,-1,0])]
def bake():
 n=16;edge=np.linspace(-1,1,n+1);x,y=np.meshgrid((edge[1:]+edge[:-1])/2,(edge[1:]+edge[:-1])/2);X,Y=np.meshgrid(edge,edge);area=np.arctan2(X*Y,np.sqrt(1+X*X+Y*Y));w=np.diff(np.diff(area,axis=0),axis=1).ravel();ds=np.concatenate([norm(np.array(d)+x.ravel()[:,None]*np.cross(d,u)+y.ravel()[:,None]*np.array(u)) for d,u in F]);w=np.tile(w,6);basis=np.column_stack([np.ones(len(ds)),2*ds]);out=np.zeros((2,3,2,3,4,3))
 for st in range(2):
  for z,y,x in np.ndindex(3,2,3):
   p=MIN+(MAX-MIN)*np.array([x,y,z])/(DIMS-1);L=scene(p,ds,st)[3];out[st,z,y,x]=np.einsum('i,ij,ik->jk',w,basis,L)/w.sum()
 scale=abs(out).max();quant=np.round(out/scale*127).astype(np.int8).astype(float)*scale/127
 return quant,scale
def sample(q,p,n,st):
 g=np.clip((p-MIN)/(MAX-MIN),0,1)*(DIMS-1);b=np.floor(g).astype(int);f=g-b;coef=np.zeros((len(p),4,3))
 for z,y,x in np.ndindex(2,2,2):
  v=np.array([x,y,z]);i=np.minimum(b+v,DIMS-1);w=np.prod(np.where(v,f,1-f),1);coef+=q[st,i[:,2],i[:,1],i[:,0]]*w[:,None,None]
 return np.maximum(0,np.einsum('ni,nic->nc',np.column_stack([np.ones(len(p)),n]),coef))
def render(w,h,q):
 o=np.array([0,1.65,2.25]);f=norm(np.array([0,1.25,-1.8])-o);r=norm(np.cross(f,[0,1,0]));u=np.cross(r,f);x,y=np.meshgrid((np.arange(w)+.5)/w*2-1,1-(np.arange(h)+.5)/h*2);fov=np.deg2rad(58 if w<h else 36);d=norm(f+x.ravel()[:,None]*r*np.tan(fov/2)*w/h+y.ravel()[:,None]*u*np.tan(fov/2));out=[];stats=[]
 for st in range(2):
  p,n,idx,directL=scene(o,d,st);bounce=sample(q,p,n,st)*COL[np.maximum(idx,0)];bounce[idx<0]=0
  stats.append([float(directL.mean()),float(bounce.mean())])
  for a in (directL,directL+bounce):
   a=np.maximum(a,0);a=np.clip((a*(2.51*a+.03))/(a*(2.43*a+.59)+.14),0,1);a=np.where(a<=.0031308,a*12.92,1.055*a**(1/2.4)-.055);out.append(Image.fromarray(np.uint8(np.round(a.reshape(h,w,3)*255))))
 return out,stats
if __name__=='__main__':
 t=time.perf_counter();q,scale=bake();print('CPU bake seconds',time.perf_counter()-t,'scale',scale,flush=True)
 for w,h in [(412,860),(960,720)]:
  imgs,stats=render(w,h,q);print(w,h,stats,flush=True);canvas=Image.new('RGB',(2*w,2*(h+32)),(24,29,33));d=ImageDraw.Draw(canvas)
  for i,(im,label) in enumerate(zip(imgs,['DAY / direct only','DAY / direct + L1 bounce','NIGHT / direct only','NIGHT / direct + L1 bounce'])):
   x=i%2*w;y=i//2*(h+32);d.text((x+10,y+9),label,fill='white');canvas.paste(im,(x,y+32))
  canvas.save(OUT/f'cpu_room_{w}x{h}.png')
