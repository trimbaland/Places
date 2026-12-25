# the worst case the shader ever draws: half-way between two sheet frames, for every step
import cv2,numpy as np,json,sys
m=json.load(open('/home/claude/work/kg/meta.json')); W=[]
for c in sys.argv[2:]:
    M=m[c]; cw,ch=M['cell']; C=cv2.imread(f'/home/claude/work/kg/{c}_c.png').astype(np.float32); A=cv2.imread(f'/home/claude/work/kg/{c}_a.png',0).astype(np.float32)/255; F=cv2.imread(f'/home/claude/work/kg/{c}_f.png').astype(np.float32)
    F=cv2.resize(F,(C.shape[1],C.shape[0]),interpolation=1); yy,xx=np.mgrid[0:ch,0:cw].astype(np.float32); R=[]
    def cell(X,k): j,i=divmod(k,M['cols']); return X[j*ch:(j+1)*ch,i*cw:(i+1)*cw]
    bg=np.array([38,30,30],np.float32)
    for k in range(M['n']-1):
        f=cell(F,k); fx=(f[...,2]-127.5)/127.5*M['fmax']*cw; fy=(f[...,1]-127.5)/127.5*M['fmax']*ch; t=.5
        g=lambda q,s:(cv2.remap(cell(C,q),xx+s*fx,yy+s*fy,1),cv2.remap(cell(A,q),xx+s*fx,yy+s*fy,1))
        c0,a0=g(k,-t); c1,a1=g(k+1,1-t); a=a0*(1-t)+a1*t; col=(c0*a0[...,None]*(1-t)+c1*a1[...,None]*t)/np.maximum(a,.001)[...,None]; a=np.clip((a-.5)*6+.5,0,1)[...,None]
        o=(col*a+bg*(1-a)).astype(np.uint8); o=o[:int(ch*.62)] if c.endswith(('_t','_p')) else o; s=300/o.shape[0]; o=cv2.resize(o,None,fx=s,fy=s,interpolation=3); cv2.putText(o,f'{k}',(3,14),0,.45,(255,255,255),1); R.append(o)
    h=len(R)//2+len(R)%2; rows=[np.hstack(R[:h]),np.hstack(R[h:])]; W+=rows
w=max(r.shape[1] for r in W); cv2.imwrite(sys.argv[1],np.vstack([cv2.copyMakeBorder(r,0,4,0,w-r.shape[1],0) for r in W]),[1,88])
