# Ollie's ten jock clips (24 Dec 2026, round two) -> frame sheets with motion maps, as kg_men.py does for the first three.
# idx = the source frames in the order they are played along the sheet; tm = the time (in source frames, 24 a second) at which each is reached
import cv2,numpy as np,json,sys,os
sys.path.insert(0,'/home/claude/work/kg'); from keylib import *; from trunks import trunks
from multiprocessing import Pool
src=open('/home/claude/work/kg/men.py').read(); exec(src[src.index('def shave'):src.index('SKIP=')])
FR='/home/claude/work/jfr/'
# d = clip, ppm = source pixels a metre, out = sheet pixels a metre
J={'dre_t':dict(d='jock_1_dre',ppm=597,out=256,rng=(0,104),n=29,end=[0]),'jake_t':dict(d='jock_2_jake',ppm=620,out=256,rng=(0,126),n=29,end=[0]),
'mateo_u':dict(d='jock_3_mateo',ppm=514,out=250,rng=(0,38),n=12),'arjun':dict(d='jock_4_arjun',ppm=449,out=240,pre=(34,0,11),rng=(72,115),n=9),
'kai_b':dict(d='jock_5_kai',ppm=640,out=264,rng=(0,144),n=17,end=[132,120,0]),'pair':dict(d='jock_6_pair',ppm=474,out=360,rng=(0,140),n=15,end=[0]),
'dre_p':dict(d='jock_7_dre',ppm=603,out=360,rng=(0,110),n=25),'jake_p':dict(d='jock_8_jake',ppm=625,out=360,rng=(0,96),n=21),
'mateo_p':dict(d='jock_9_mateo',ppm=600,out=360,rng=(0,108),n=21),'kai_p':dict(d='jock_10_kai',ppm=637,out=360,rng=(0,112),n=18)}
def load(d,i): return cv2.imread(f'{FR}{d}/{i:03d}.png')
def pick(d,a,b,n,p=1.0):   # equal steps of how far the fastest part (a hand, usually) travels, so no arm ever ghosts
    st=1 if b>=a else -1; R=list(range(a,b+st,st)); F=[cv2.resize(cv2.cvtColor(load(d,i),6),None,fx=.25,fy=.25,interpolation=3) for i in R]
    dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); D=[]
    for i in range(len(F)-1):
        m=np.linalg.norm(dis.calc(F[i],F[i+1],None),axis=2); c=np.maximum(cv2.absdiff(F[i],F[i+1]).astype(np.float32)-6,0); c=float(np.sort(c.ravel())[-900:].mean()); D.append(max(float(np.sort(m.ravel())[-500:].mean()),c*.16)*4**0+.22)
    s=np.concatenate([[0],np.cumsum(D)]); out=[R[int(np.argmin(np.abs(s-s[-1]*k/(n-1))))] for k in range(n)]
    for k in range(1,n):
        if (out[k]-out[k-1])*st<=0: out[k]=out[k-1]+st
    out[-1]=b; return [min(max(x,min(a,b)),max(a,b)) for x in out]
def capfix(d,im,a):   # the maker's mark on the side of the cap: painted over with the cap's own black
    if d not in ('jock_7_dre','jock_1_dre','jock_6_pair'): return
    g=im.max(2); H=int(im.shape[0]*.24); z=g[:H]; dark=cv2.boxFilter(((z<62)&(a[:H]>.9)).astype(np.float32),-1,(31,31)); m=((z>62)&(dark>.78)&(a[:H]>.95)).astype(np.uint8)
    n,l,s,_=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((3,3),np.uint8))); M=np.zeros_like(m)
    for i in range(1,n):
        if 6<s[i,4]<420: M[l==i]=1
    if M.any(): im[:H]=cv2.inpaint(im[:H],cv2.dilate(M,np.ones((5,5),np.uint8)),5,cv2.INPAINT_TELEA)
def make(c):
    o=J[c]; d=o['d']; idx=(pick(d,*o['pre']) if 'pre' in o else [])+pick(d,*o['rng'],o['n'])+o.get('end',[]); n=len(idx); C=[];A=[]
    for i in idx:
        im=load(d,i); _,a=key(im,soft=True); capfix(d,im,a); col,a=key(im,soft=True); a=clean(a,300,80); col=trunks(col,a)[0] if d=='jock_9_mateo' else col; C.append(col); A.append(a)
    H,W=A[0].shape; un=np.max(np.stack(A),0)>.1; ys=np.where(un.any(1))[0]; xs=np.where(un.any(0))[0]; m=14; x0,x1=max(0,xs[0]-m),min(W,xs[-1]+m+1); y0=max(0,ys[0]-m); y1=min(H,ys[-1]+m+1)
    sc=o['out']/o['ppm']; cw=int(np.ceil((x1-x0)*sc/8)*8); ch=int(np.ceil((y1-y0)*sc/8)*8); best=None
    for cols in range(3,9):
        rows=-(-n//cols)
        if cols*cw<=4000 and rows*ch<=4000:
            q=(cols*rows-n)*.5+abs(cols*cw-rows*ch)/600
            if best is None or q<best[0]: best=(q,cols,rows)
    cols,rows=best[1:]; fw,fh=cw//8,ch//8; CA=np.zeros((ch*rows,cw*cols,3),np.uint8); AA=np.zeros((ch*rows,cw*cols),np.uint8); FA=np.zeros((fh*rows,fw*cols,3),np.uint8); cells=[]
    for k in range(n):
        col=bleed(C[k],A[k]); a=shave(A[k]); cc=rs(col[y0:y1,x0:x1],cw,ch); aa=rs(a[y0:y1,x0:x1],cw,ch); bl=cv2.GaussianBlur(cc,(0,0),1.0); cc=np.clip(cc+(cc-bl)*.35,0,255); cells.append((cc,aa)); j,i=divmod(k,cols); CA[j*ch:(j+1)*ch,i*cw:(i+1)*cw]=cc; AA[j*ch:(j+1)*ch,i*cw:(i+1)*cw]=np.clip(aa*255,0,255)
    dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(0); flows=[]
    gray=[cv2.cvtColor((cc*aa[...,None]+np.array([120,110,90])*(1-aa[...,None])).astype(np.uint8),6) for cc,aa in cells]; yy,xx=np.mgrid[0:ch,0:cw].astype(np.float32)
    for k in range(n-1):
        f=dis.calc(gray[k],gray[k+1],None); b=dis.calc(gray[k+1],gray[k],None)
        fm=.5*(cv2.remap(f,xx-.5*f[...,0],yy-.5*f[...,1],1,borderMode=cv2.BORDER_REPLICATE)-cv2.remap(b,xx-.5*b[...,0],yy-.5*b[...,1],1,borderMode=cv2.BORDER_REPLICATE))
        u=np.maximum(cells[k][1],cells[k+1][1]); mag=np.linalg.norm(fm,axis=2); w=(u>.3).astype(np.float32)*(mag+.3); num=cv2.GaussianBlur(fm*w[...,None],(0,0),5); den=cv2.GaussianBlur(w,(0,0),5); ff=np.where((den>.02)[...,None],num/np.maximum(den,.02)[...,None],0); flows.append(np.where((u>.3)[...,None],cv2.GaussianBlur(fm,(0,0),1.6),ff))
    mx=max(np.abs(np.stack([f/np.array([cw,ch]) for f in flows])).max(),.01)
    for k in range(n):
        f=flows[k] if k<n-1 else np.zeros_like(flows[0]); u=f/np.array([cw,ch])/mx; z=grow(relief(cells[k][1]),cells[k][1]); j,i=divmod(k,cols)
        FA[j*fh:(j+1)*fh,i*fw:(i+1)*fw]=np.dstack([rs(z,fw,fh)*255,np.clip(rs(u[...,1].astype(np.float32),fw,fh)*127.5+127.5,0,255),np.clip(rs(u[...,0].astype(np.float32),fw,fh)*127.5+127.5,0,255)])
    err=[]
    for k in range(n-1):   # rebuild a real in-between frame wherever there is one
        a,b=idx[k],idx[k+1]
        if abs(b-a)<2 or abs(b-a)>14: continue
        mid=(a+b)//2; t=(mid-a)/(b-a); im=load(d,mid); col,al=key(im,soft=True); al=clean(al,300,80); real=rs(col[y0:y1,x0:x1],cw,ch)*rs(al[y0:y1,x0:x1],cw,ch)[...,None]; f=flows[k].astype(np.float32); P=[(cells[q][0]*cells[q][1][...,None]).astype(np.float32) for q in (k,k+1)]
        est=cv2.remap(P[0],xx-t*f[...,0],yy-t*f[...,1],1)*(1-t)+cv2.remap(P[1],xx+(1-t)*f[...,0],yy+(1-t)*f[...,1],1)*t; err.append((round(float(np.abs(est-real).mean()),1),a,b))
    tm=[0]
    for k in range(1,n): dd=abs(idx[k]-idx[k-1]); tm.append(tm[-1]+(dd if dd<=20 else 12))
    M=dict(cols=cols,rows=rows,n=n,w=round((x1-x0)/o['ppm'],4),h=round((y1-y0)/o['ppm'],4),foot=round((y1-(ys[-1] if ys[-1]<H-3 else H))/o['ppm'],4),fmax=round(float(mx),5),cell=[cw,ch],tm=tm)
    if c=='arjun': M['mid']=o['pre'][2]-1; M['tm']=[0]+[int(x) for x in np.cumsum([abs(idx[k]-idx[k-1]) if k!=o['pre'][2] else 1 for k in range(1,n)])]
    if c=='mateo_u':   # where the bar crosses, metres above the card's foot
        s=(A[0][:,x0+20:x0+60]>.6).mean(1); b=np.where(s>.5)[0]; M['bar']=round((y1-float(b.mean()))/o['ppm'],4); M['barw']=round(float(np.ptp(np.where((A[0][int(b.mean())]>.5))[0]))/o['ppm'],3)
    for e,q in (('c',CA),('a',AA),('f',FA)): cv2.imwrite(f'/home/claude/work/kg/{c}_{e}.png',q)
    return c,M,idx,sorted(err)[-4:],CA.shape
if __name__=='__main__':
    want=sys.argv[1].split(',') if len(sys.argv)>1 else list(J); cv2.setNumThreads(1); p='/home/claude/work/kg/meta.json'; m=json.load(open(p))
    with Pool(2) as P:
        for c,M,idx,err,sh in P.imap(make,want): m[c]=M; print(c,sh,'idx',idx,'worst in-betweens',err,{k:v for k,v in M.items() if k!='tm'},flush=True)
    t=json.dumps(m); open(p,'w').write(t)
