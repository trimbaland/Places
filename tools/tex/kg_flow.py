"""kg_flow.py: the Keystone men's movement between frames (v121). Reads the sheets in src/231_kg_men_data.js, works out for every pair of frames where each
point of the half-way picture comes from (RIFE v4: MIT, github.com/hzwer/ECCV2022-RIFE), adds real in-between frames where a hand travels too fast, packs again.
  Set up (outside the repo): pip install torch opencv-python-headless; pip download vsrife==2.0.0 --no-deps, unzip it, and make a package folder `rnet` from its
  IFNet_HDv3.py, refine.py and warplayer.py (an empty __init__.py; its imports made relative). RIFE_DIR = the folder that holds rnet/ and flownet.pkl.
  RIFE_DIR=... python3 kg_flow.py unpack            sheets -> WORK (default /tmp/sh); run it on sheets kg_pack.py has just made (their f is the old three-channel kind)
  RIFE_DIR=... python3 kg_flow.py make dre_t oil .. about 90 s a sheet on one core; run four at once
  python3 kg_flow.py pack                           writes 231 again
f holds six grey planes, two wide and three high, each a quarter of the colour sheet: from-before x, y / from-after x, y / which to believe, relief.
Flow = (v - 128) / 127 * fs[k] of the cell. meta: fs = each step's scale, ix = where the clip's own frames now sit (kgOldF, KG_ACT in 234)."""
import sys,os,re,json,base64,time
W=os.environ.get('WORK','/tmp/sh'); OUT=W+'/out'; DATA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/231_kg_men_data.js'); CMD=sys.argv[1]; os.makedirs(OUT,exist_ok=True)
def read():
    s=open(DATA).read(); i=s.index('const KG_META = '); j=i+len('const KG_META = '); meta,e=json.JSONDecoder().raw_decode(s[j:]); return s,s[:i].split('\n'),meta,s[j+e:]
if CMD=='unpack':
    s,L,meta,_=read(); json.dump(meta,open(W+'/meta.json','w'))
    for l in L:
        m=re.match(r'  (\w+): (\{.*\}),?$',l)
        if m:
            for q,v in json.loads(m[2]).items(): open(f'{W}/{m[1]}_{q}.webp','wb').write(base64.b64decode(v.split(',')[1]))
    sys.exit()
if CMD=='pack':
    s,L,meta,tail=read()
    b=lambda f:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
    done=[]
    for k,l in enumerate(L):
        m=re.match(r'  (\w+): (\{.*\})(,?)$',l)
        if not m or not os.path.exists(f'{OUT}/{m[1]}.json'): continue
        n=m[1]; d=json.loads(m[2])
        for q in 'caf':
            f=f'{OUT}/{n}_{q}.webp'
            if os.path.exists(f): d[q]=b(f)
        L[k]=f'  {n}: '+json.dumps(d)+m[3]; meta[n]=json.load(open(f'{OUT}/{n}.json')); done.append(n)
    L=[l.replace('f = R, G the motion to the next frame (right, down), B how far a part stands out of the card','f = six grey planes, see kgMenLoad and tools/tex/kg_flow.py (stills: B is how far a part stands out of the card)') for l in L]
    s='\n'.join(L)+'const KG_META = '+json.dumps(meta)+tail
    open(DATA,'w').write(s); print(len(s),len(done),[n for n in meta if n not in done])
    sys.exit()
import cv2,numpy as np
M=json.load(open(W+'/meta.json'))
def load(n):
    c=cv2.imread(f'{W}/{n}_c.webp').astype(np.float32); a=cv2.imread(f'{W}/{n}_a.webp')[...,2].astype(np.float32)/255; f=cv2.imread(f'{W}/{n}_f.webp').astype(np.float32)
    m=M[n]; H,Wd=c.shape[:2]; cw=Wd//m['cols']; ch=H//m['rows']
    cell=lambda X,k,w=cw,h=ch:X[(k//m['cols'])*h:(k//m['cols']+1)*h,(k%m['cols'])*w:(k%m['cols']+1)*w]
    fw=f.shape[1]//m['cols'];fh=f.shape[0]//m['rows']
    return m,[cell(c,k) for k in range(m['n'])],[cell(a,k) for k in range(m['n'])],[cell(f,k,fw,fh) for k in range(m['n'])],cw,ch
import torch,torch.nn.functional as TF
sys.path.insert(0,os.environ['RIFE_DIR'])
from rnet.IFNet_HDv3 import IFNet
torch.set_grad_enabled(False)
dev=torch.device('cpu'); net=IFNet(dev); d=torch.load(os.environ['RIFE_DIR']+'/flownet.pkl',map_location='cpu',weights_only=True); r=net.load_state_dict({k.replace('module.',''):v for k,v in d.items()},False); assert not r.missing_keys,r; net.eval()
UP=2
def prem(c,a,bg): return c*a[...,None]+np.array(bg,np.float32)*(1-a[...,None])
def flows(c0,a0,c1,a1,t=.5,bg=(110,120,115),sc=(8,4,2,1)):
    """fields from the moment t back to the picture before and on to the one after, in cell pixels, and how much to trust the first"""
    h,w=a0.shape; P=lambda c,a:torch.from_numpy(cv2.resize(prem(c,a,bg),None,fx=UP,fy=UP,interpolation=2)[...,::-1].copy()/255).permute(2,0,1)[None].float().clamp(0,1)
    x0,x1=P(c0,a0),P(c1,a1); H,W=x0.shape[2:]; M=sc[0]*8; pw=(-W)%M+M; ph=(-H)%M+M; pad=(pw//2,pw-pw//2,ph//2,ph-ph//2); x0=TF.pad(x0,pad,value=.45); x1=TF.pad(x1,pad,value=.45)
    f,m,_=net(torch.cat((x0,x1),1),t,list(sc),ensemble=True); f=f[3][0,:,pad[2]:pad[2]+H,pad[0]:pad[0]+W].permute(1,2,0).numpy()/UP; m=m[0,0,pad[2]:pad[2]+H,pad[0]:pad[0]+W].numpy()
    q=lambda X:cv2.resize(X,(w,h),interpolation=cv2.INTER_AREA); return q(f[...,:2]),q(f[...,2:]),q(m)
torch.set_num_threads(1)
FIX={'kwame','tane','husbands','arjun','mateo_u','w_marcus','w_finn'}
def warp1(X,f,s,xx,yy): return cv2.remap(X,xx+s*f[...,0],yy+s*f[...,1],1,borderMode=cv2.BORDER_REPLICATE)
def synth(c0,a0,c1,a1,f0,f1,m):
    ch,cw=a0.shape; yy,xx=np.mgrid[0:ch,0:cw].astype(np.float32); p,q=warp1(a0,f0,1,xx,yy),warp1(a1,f1,1,xx,yy); a=p*m+q*(1-m)
    c=(warp1(c0,f0,1,xx,yy)*(p*m)[...,None]+warp1(c1,f1,1,xx,yy)*(q*(1-m))[...,None])/np.maximum(a,.02)[...,None]; b=cv2.GaussianBlur(c,(0,0),1.0); c=np.clip(c+(c-b)*.25,0,255)
    return np.where((a>.02)[...,None],c,(c0+c1)/2).astype(np.float32),a.astype(np.float32)
for n in sys.argv[2:]:
    T=time.time(); m,C,A,F,cw,ch=load(n); tm=list(m.get('tm',range(m['n']))); K=[(C[0],A[0],F[0][...,0])]; S=[]; ts=[tm[0]]; ix=[0]; big=[]
    FL=[]
    for k in range(m['n']-1):
        f0,f1,ma=flows(C[k],A[k],C[k+1],A[k+1]); u=np.maximum(A[k],A[k+1])>.5; v=np.maximum(np.linalg.norm(f0,axis=2),np.linalg.norm(f1,axis=2))*u; mv=float(np.sort(v.ravel())[-int(cw*ch*.004):].mean())/m['cell'][0]*m['w']   # metres the fastest hand moves in half a step
        if mv>.03: f0,f1,ma=flows(C[k],A[k],C[k+1],A[k+1],sc=(16,8,4,2))   # a hand that travels further than its own width: look for it from further off, or it comes apart
        FL.append((f0,f1,ma)); big.append(round(mv,3))
    cap=min(int(11.5e6/cw/ch),(4096//cw)*(4096//ch))   # what the headset's memory allows: the fastest steps get the extra frames
    INS=set() if n in FIX else set(sorted([k for k in range(m['n']-1) if big[k]>.038],key=lambda k:-big[k])[:max(0,cap-m['n'])])
    for k in range(m['n']-1):
        f0,f1,ma=FL[k]
        if k in INS:
            cm,am=synth(C[k],A[k],C[k+1],A[k+1],f0,f1,ma); dm=(F[k][...,0]+F[k+1][...,0])/2; S.append(flows(C[k],A[k],cm,am)); K.append((cm,am,dm)); ts.append((tm[k]+tm[k+1])/2); S.append(flows(cm,am,C[k+1],A[k+1]))
        else: S.append((f0,f1,ma))
        K.append((C[k+1],A[k+1],F[k+1][...,0])); ts.append(tm[k+1]); ix.append(len(K)-1)
    N=len(K); best=None
    for cols in range(3,10):
        rows=-(-N//cols)
        if cols*cw<=4096 and rows*ch<=4096:
            q=(cols*rows-N)*.5+abs(cols*cw-rows*ch)/600
            if best is None or q<best[0]: best=(q,cols,rows)
    if N==m['n']: cols,rows=m['cols'],m['rows']
    else: cols,rows=best[1:]
    w4,h4=cw//4,ch//4; PL=np.zeros((6,rows*h4,cols*w4),np.uint8); PL[:4]=128; PL[4]=128; fs=[]
    CA=np.zeros((rows*ch,cols*cw,3),np.uint8); AA=np.zeros((rows*ch,cols*cw),np.uint8)
    for k in range(N):
        j,i=divmod(k,cols); s=np.s_[j*h4:(j+1)*h4,i*w4:(i+1)*w4]; CA[j*ch:(j+1)*ch,i*cw:(i+1)*cw]=np.clip(K[k][0],0,255); AA[j*ch:(j+1)*ch,i*cw:(i+1)*cw]=np.clip(K[k][1]*255+.5,0,255); PL[5][s]=np.clip(cv2.resize(K[k][2],(w4,h4),interpolation=1),0,255)
        if k<N-1:
            f0,f1,ma=S[k]; G=[cv2.resize(X,(w4,h4),interpolation=cv2.INTER_AREA) for X in (f0[...,0]/cw,f0[...,1]/ch,f1[...,0]/cw,f1[...,1]/ch)]; mx=max(max(float(np.abs(g).max()) for g in G),.002); fs.append(round(mx,5))
            for q in range(4): PL[q][s]=np.clip(np.round(G[q]/mx*127+128),1,255)
            PL[4][s]=np.clip(cv2.resize(ma,(w4,h4),interpolation=cv2.INTER_AREA)*255,0,255)
        else: fs.append(.002)
    f=np.vstack([np.hstack([PL[0],PL[1]]),np.hstack([PL[2],PL[3]]),np.hstack([PL[4],PL[5]])])
    if N!=m['n']: cv2.imwrite(f'{OUT}/{n}_c.webp',CA,[64,88]); cv2.imwrite(f'{OUT}/{n}_a.webp',cv2.merge([AA]*3),[64,82])
    cv2.imwrite(f'{OUT}/{n}_f.webp',cv2.merge([f]*3),[64,86])
    M2=dict(m,cols=cols,rows=rows,n=N,fs=fs); M2.pop('fmax'); 
    if 'tm' in m: M2['tm']=ts
    if N!=m['n']: M2['ix']=ix
    json.dump(M2,open(f'{OUT}/{n}.json','w')); print(n,m['n'],'->',N,'fast',sorted(big)[-5:],{e:os.path.getsize(f'{OUT}/{n}_{e}.webp')//1000 for e in 'caf' if os.path.exists(f'{OUT}/{n}_{e}.webp')},round(time.time()-T),flush=True)
