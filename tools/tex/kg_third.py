# Ollie's third pack (24 Dec 2026, evening): two men who really walk, Kwame, Arjun and Tane up close, Mateo and Kai with the oil, and two who are arm wrestling.
# Same sheets as kg_jocks.py makes. For a walker the frames start and end as a heel lands, so every step can fall on the beat.
import sys
sys.argv=[sys.argv[0]]+sys.argv[1:]
_JK=open('/home/claude/work/kg/jocks.py').read(); _JK=_JK[:_JK.index("if __name__=='__main__'")]; exec(_JK)
import cv2,numpy as np,json
J.clear()
J.update({'w_marcus':dict(d='n_marcus',m=1.90,out=400,walk=(28,40),n=20),'w_finn':dict(d='n_finn',m=1.86,out=400,walk=(80,35),n=20),
'kwame_v':dict(d='n_kwame',m=1.93,out=430,rng=(12,75),n=14),'arjun_v':dict(d='n_arjun',m=1.81,out=400,idx=[0,13,16,19,23,28,32,36,40,44,49,53,57,60,63,67,70,72,74,76,78,80,83,87,96,114]),'tane_v':dict(d='n_tane',m=1.90,out=400,rng=(6,98),n=25),
'oil':dict(d='n_oil',m=1.86,out=400,rng=(0,132),n=17,end=[0]),'duel':dict(d='n_duel',m=1.72,out=380,rng=(0,132),n=14,end=[0])})
def extent(d,i): 
    _,a=key(load(d,i),soft=True); a=clean(a,300,80); r=np.where((a>.5).sum(1)>8)[0]; return r[0],r[-1],a
def prep(c):
    o=J[c]; h,f,_=extent(o['d'],0); o['ppm']=round((f-h)/(o['m']+(0.06 if c=='tane_v' else 0)),1)   # (Tane's topknot stands above his height)
    if 'walk' in o:   # the start that joins up best, near where a heel has just landed
        s0,p=o['walk']; b=None; S={}
        def g(i):
            if i not in S: S[i]=cv2.resize(load(o['d'],i),None,fx=.25,fy=.25,interpolation=3).astype(np.float32)
            return S[i]
        for s in range(s0,min(145-p,s0+30)):
            e=float(np.abs(g(s)-g(s+p)).mean())
            if b is None or e<b[0]: b=(e,s)
        o['s']=b[1]; o['loop']=b[0]
    return o
def feet(d,i):
    _,f,a=extent(d,i); return f

# the sheet maker from kg_jocks.py, with two changes: a walker's frames are given (and slid, so the last meets the first), and the top edge is feathered where a vest leaves the picture
ms=_JK[_JK.index('def make(c):'):]
ms=ms.replace("idx=(pick(d,*o['pre']) if 'pre' in o else [])+pick(d,*o['rng'],o['n'])+o.get('end',[])","idx=o['idx'] if 'idx' in o else pick(d,*o['rng'],o['n'])+o.get('end',[])")
ms=ms.replace("for i in idx:\n        im=load(d,i);","for q,i in enumerate(idx):\n        im=slid(o,q,load(d,i));")
ms=ms.replace("a=clean(a,300,80); col=trunks","a=clean(a,300,80); a=feather(c,a); col=olive(col); col=trunks").replace("if c=='arjun': M['mid']","if 'gr' in o: M['foot']=round((y1-o['gr'])/o['ppm'],4); M['hs']=o['hs']\n    if c=='arjun': M['mid']").replace("if abs(b-a)<2 or abs(b-a)>14: continue","if abs(b-a)<2 or abs(b-a)>14 or 'idx' in o: continue")
def slid(o,q,im):
    if 'sl' not in o: return im
    dx,dy=o['sl'][0]*q/(len(o['idx'])-1)*(q<len(o['idx'])-1),o['sl'][1]*q/(len(o['idx'])-1)*(q<len(o['idx'])-1); return cv2.warpAffine(im,np.float32([[1,0,-dx],[0,1,-dy]]),(im.shape[1],im.shape[0]),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE) if q else im
def feather(c,a):
    if c=='tane_v': a=a.copy(); a[:14]*=np.linspace(0,1,14,dtype=np.float32)[:,None]
    return a
def olive(c):   # green light bounced up from the floor turns shaded legs olive: skin never has that much green in it
    B,G,R=c[...,0],c[...,1],c[...,2]; h=c.shape[0]; w=np.clip((np.arange(h,dtype=np.float32)/h-.45)/.2,0,1)[:,None]*np.clip((G-B-6)/14,0,1)*np.clip((R*1.12-G)/12,0,1); lim=np.minimum(G,.70*R+.06*B+3); c=c.copy(); c[...,1]=G*(1-w)+lim*w; return c
exec(ms)
def walkidx(o):
    s,p,n=o['s'],o['walk'][1],o['n']; F=np.array([feet(o['d'],i) for i in range(s,s+p+1)]); o['idx']=[int(round(s+p*k/n)) for k in range(n)]+[s]
    A=cv2.cvtColor(load(o['d'],s),6); B=cv2.cvtColor(load(o['d'],s+p),6); (dx,dy),_=cv2.phaseCorrelate(A.astype(np.float32),B.astype(np.float32),cv2.createHanningWindow(A.shape[::-1],cv2.CV_32F)); o['sl']=(float(np.clip(dx,-8,8)),float(np.clip(dy,-8,8)))
    j=[i for i in range(1,p) if F[i]-F[i-1]>=5 and F[min(i+2,p)]>F.max()-8]; hs=[]   # the frames in which a heel lands
    for i in j:
        if not hs or i-hs[-1]>6: hs.append(i)
        else: hs[-1]=i
    o['hs']=[round(x/p,4) for x in hs]; o['gr']=float(F.max()+F.min()+6)/2
    return o
if __name__=='__main__':
    want=sys.argv[1].split(',') if len(sys.argv)>1 else list(J); cv2.setNumThreads(1); p='/home/claude/work/kg/meta.json'; m=json.load(open(p))
    for c in want:
        o=prep(c)
        if 'walk' in o: walkidx(o); print(c,'slide',o['sl'],'heels',o['hs'],'ground',o['gr'],flush=True)
    with Pool(2) as P:
        for c,M,idx,err,sh in P.imap(make,want): m[c]=M; print(c,sh,'idx',idx,'worst',err,{k:v for k,v in M.items() if k!='tm'},flush=True)
    json.dump(m,open(p,'w'))
