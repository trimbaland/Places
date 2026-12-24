import cv2,numpy as np,json,sys,base64,subprocess
from scipy import ndimage as ndi
sys.path.insert(0,'/home/claude/work/kg'); from keylib import *
S='/home/claude/work/keystone_src/'; PPM=320.0; out={}
class E(json.JSONEncoder):
    def default(self,o): return float(o)
import os
META=json.load(open('loops.json')) if os.path.exists('loops.json') else {}
def shave(a): e=cv2.erode(a,np.ones((3,3),np.uint8)); return np.clip(a*.45+e*.55,0,1)
def rs(x,w,h): return cv2.resize(x,(w,h),interpolation=cv2.INTER_AREA)
def relief(a):   # how far each part stands out of the card, 0..1: a rounded swell from the outline inwards
    h,w=a.shape; b=(a>.5).astype(np.uint8); d=cv2.distanceTransform(cv2.copyMakeBorder(b,1,1,1,1,cv2.BORDER_REPLICATE),cv2.DIST_L2,5)[1:-1,1:-1]; R=h*0.085; q=np.clip(d/R,0,1); z=np.sqrt(np.clip(1-(1-q)**2,0,1)); return z
def grow(z,a,it=40):  # carry the outline's depth outwards, so the card's mesh has no cliff at the edge
    m=(a>.5).astype(np.float32); o=cv2.GaussianBlur(z*m,(0,0),7); w=cv2.GaussianBlur(m,(0,0),7); return np.where(m>0,z,np.where(w>.02,o/np.maximum(w,.02)*np.clip(w*2,0,1),0))
SKIP='--stills' in sys.argv
LOOP={'kwame':dict(rng=(4,38),ppm=597,n=24,cols=6,idx=[4,9,12,14,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,33,35,36,38]),'tane':dict(rng=(1,49),ppm=583,n=12,cols=4),'husbands':dict(rng=(1,37),ppm=587,n=12,cols=4)}
def pick(c,a,b,n):
    F=[cv2.resize(cv2.cvtColor(cv2.imread(f'/home/claude/work/fr/{c}/{i:03d}.png'),6),None,fx=.25,fy=.25,interpolation=3).astype(np.float32) for i in range(a,b+1)]
    s=np.concatenate([[0],np.cumsum([np.abs(F[i+1]-F[i]).mean()**.8 for i in range(len(F)-1)])]); return [a+int(np.argmin(np.abs(s-s[-1]*k/(n-1)))) for k in range(n)]
for c,o in ({} if SKIP else LOOP).items():
    idx=o.get('idx') or pick(c,*o['rng'],o['n']); C=[];A=[]
    for i in idx:
        im=cv2.imread(f'/home/claude/work/fr/{c}/{i:03d}.png'); col,a=key(im); a=clean(a,300,80); C.append(col); A.append(a)
    H,W=A[0].shape; att=None
    if c=='kwame':   # plain shoes: no maker's stripe
        for q in C:
            z=q[1120:]; l=z.max(2,keepdims=True); z[...]=np.where(l<112,z*np.clip(.62-.0025*l,.3,1),z)
    if c=='tane':   # the cable is drawn in 3-D: cut it off above the clip, and note where it joins on
        att=[]
        for k in range(o['n']):
            a=A[k]; cx=int(np.median(np.where(a[60:160]>.4)[1])); rows=(a[:,cx-14:cx+15]>.4).sum(1); y=next(y for y in range(20,H) if rows[y]>=8); a[:y+3]=0 ; att.append((cx,y+3)); A[k]=a
    un=np.max(np.stack(A),0)>.1; ys=np.where(un.any(1))[0]; xs=np.where(un.any(0))[0]; m=14
    x0,x1=max(0,xs[0]-m),min(W,xs[-1]+m+1); y0=max(0,ys[0]-m); y1=min(H,ys[-1]+m+1); bot=(ys[-1] if ys[-1]<H-3 else H)
    sc=PPM/o['ppm']; cw=int(np.ceil((x1-x0)*sc/8)*8); ch=int(np.ceil((y1-y0)*sc/8)*8); n=o['n']; cols=o['cols']; rows=n//cols
    fw,fh=cw//8,ch//8; CA=np.zeros((ch*rows,cw*cols,3),np.uint8); AA=np.zeros((ch*rows,cw*cols),np.uint8); FA=np.zeros((fh*rows,fw*cols,3),np.uint8); cells=[]
    for k in range(n):
        col=bleed(C[k],A[k]); a=shave(A[k]); cc=rs(col[y0:y1,x0:x1],cw,ch); aa=rs(a[y0:y1,x0:x1],cw,ch); cells.append((cc,aa)); j,i=divmod(k,cols); CA[j*ch:(j+1)*ch,i*cw:(i+1)*cw]=np.clip(cc,0,255); AA[j*ch:(j+1)*ch,i*cw:(i+1)*cw]=np.clip(aa*255,0,255)
    # motion from each frame to the next, on a grey backdrop
    dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); dis.setFinestScale(0); flows=[]
    comp=[(cells[k][0]*cells[k][1][...,None]+np.array([120,110,90])*(1-cells[k][1][...,None])).astype(np.uint8) for k in range(n)]
    gray=[cv2.cvtColor(x,6) for x in comp]
    for k in range(n-1):
        f=dis.calc(gray[k],gray[k+1],None); b=dis.calc(gray[k+1],gray[k],None)
        yy,xx=np.mgrid[0:ch,0:cw].astype(np.float32)
        # the shift that takes A forward and B back to the same half-way place: the mean of the two, felt from the middle
        fm=.5*(cv2.remap(f,xx-.5*f[...,0],yy-.5*f[...,1],1,borderMode=cv2.BORDER_REPLICATE)-cv2.remap(b,xx-.5*b[...,0],yy-.5*b[...,1],1,borderMode=cv2.BORDER_REPLICATE))
        un=np.maximum(cells[k][1],cells[k+1][1]); mag=np.linalg.norm(fm,axis=2); w=(un>.3).astype(np.float32)*(mag+.3); num=cv2.GaussianBlur(fm*w[...,None],(0,0),5); den=cv2.GaussianBlur(w,(0,0),5); ff=np.where((den>.02)[...,None],num/np.maximum(den,.02)[...,None],0); ff=np.where((un>.3)[...,None],cv2.GaussianBlur(fm,(0,0),1.6),ff); flows.append(ff)
    mx=max(np.abs(np.stack([f/np.array([cw,ch]) for f in flows])).max(),.01); err=[]
    for k in range(n):
        f=flows[min(k,n-2)] if k<n-1 else np.zeros_like(flows[0]); u=f/np.array([cw,ch])/mx; z=grow(relief(cells[k][1]),cells[k][1]); j,i=divmod(k,cols)
        FA[j*fh:(j+1)*fh,i*fw:(i+1)*fw]=np.dstack([rs(z,fw,fh)*255,np.clip(rs(u[...,1].astype(np.float32),fw,fh)*127.5+127.5,0,255),np.clip(rs(u[...,0].astype(np.float32),fw,fh)*127.5+127.5,0,255)])
    # how good is it? rebuild the clip's own in-between frames
    yy,xx=np.mgrid[0:ch,0:cw].astype(np.float32); show=[]
    for k in (4,7):
        mid=(idx[k]+idx[k+1])//2
        t=(mid-idx[k])/max(1,idx[k+1]-idx[k]); im=cv2.imread(f'/home/claude/work/fr/{c}/{mid:03d}.png'); col,a=key(im); a=clean(a,300,80); 
        real=rs(col[y0:y1,x0:x1],cw,ch)*rs(a[y0:y1,x0:x1],cw,ch)[...,None]; f=flows[k].astype(np.float32)
        P=[cells[q][0]*cells[q][1][...,None] for q in (k,k+1)]; a_=cv2.remap(P[0].astype(np.float32),xx-t*f[...,0],yy-t*f[...,1],1); b_=cv2.remap(P[1].astype(np.float32),xx+(1-t)*f[...,0],yy+(1-t)*f[...,1],1); est=a_*(1-t)+b_*t; blend=P[0]*(1-t)+P[1]*t
        err.append((float(np.abs(est-real).mean()),float(np.abs(blend-real).mean()))); show+= [real,est,blend]
    cv2.imwrite(f'/home/claude/work/prev/flow_{c}.jpg',np.clip(np.hstack(show),0,255).astype(np.uint8),[1,85])
    META[c]=dict(cols=cols,rows=rows,n=n,w=round((x1-x0)/o['ppm'],4),h=round((y1-y0)/o['ppm'],4),foot=round((y1-bot)/o['ppm'],4),fmax=round(float(mx),5),cell=[cw,ch])
    if att: META[c]['att']=[[round((x-(x0+x1)/2)/o['ppm'],4),round((y1-y)/o['ppm'],4)] for x,y in att]
    cv2.imwrite(f'{c}_c.png',CA); cv2.imwrite(f'{c}_a.png',AA); cv2.imwrite(f'{c}_f.png',FA); print(c,idx,CA.shape,'err flow/blend',err,META[c])
json.dump(META,open('loops.json','w'),cls=E)
# ---------- the standing men ----------
FIG=[]
CEN={'cast':[(239,130),(428,130),(633,130),(838,130),(157,380),(425,380),(640,385),(910,380)],'poses':[(212,120),(425,120),(642,120),(858,120),(187,400),(425,400),(645,405),(888,410)],'groups':[(105,230),(312,230),(500,235),(735,230),(935,270)]}
def comps(name,ppm,names,minpx=6000):
    d=np.load(name+'.npz'); c=d['c'].astype(np.float32); a=d['a'].astype(np.float32)/255
    m=(a>.3); L,k=ndi.label(m); K=1792/1100.; cen=[(int(x*K),int(y*K)) for x,y in CEN[name]]; lab=np.zeros(m.shape,np.int32); own={}
    for i,(x,y) in enumerate(cen): own.setdefault(int(L[y,x]),[]).append(i)
    for l,who in own.items():
        assert l>0,(name,who); M=L==l
        if len(who)==1: lab[M]=who[0]+1; continue
        for er in range(1,40):   # touching men are parted where the join is thinnest
            q,_=ndi.label(cv2.erode((M&(a>.5)).astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*er+1,2*er+1)))); ids=[int(q[cen[i][1],cen[i][0]]) for i in who]
            if 0 not in ids and len(set(ids))==len(ids): break
        print(name,'parted',who,'at',er); keep=np.zeros(m.shape,np.int32)
        for i,d_ in zip(who,ids): keep[q==d_]=i+1
        di=ndi.distance_transform_edt(keep==0,return_distances=False,return_indices=True); lab[M]=keep[di[0],di[1]][M]
    if name=='cast':   # the back row's shoes stand beside the front row's heads: give them back
        yy,xx=np.mgrid[0:m.shape[0],0:m.shape[1]]
        for up,dn in ((0,4),(1,5),(2,6),(3,7)): lab[(lab==dn+1)&(yy<335*K)&(np.abs(xx-cen[dn][0])>24*K)]=up+1
    di=ndi.distance_transform_edt(lab==0,return_distances=False,return_indices=True); ds=ndi.distance_transform_edt(lab==0); near=lab[di[0],di[1]]; lab=np.where((ds<=5),near,0); bs=[(i+1,ndi.find_objects((lab==i+1).astype(int))[0]) for i in range(len(cen))]
    for (i,sl),nm in zip(bs,names):
        m=(lab==i).astype(np.uint8); aa=shave(a*m); y0,y1,x0,x1=max(sl[0].start-8,0),min(sl[0].stop+8,a.shape[0]),max(sl[1].start-8,0),min(sl[1].stop+8,a.shape[1]); FIG.append((nm,bleed(c,aa)[y0:y1,x0:x1],aa[y0:y1,x0:x1],ppm,8))
comps('cast',(270,270,270,270,283,283,283,283),['c_kwame','c_rafael','c_tane','c_joon','c_callum','c_harpreet','c_karim','c_diego'])
comps('poses',262,['p_kwame','p_rafael','p_tane','p_luca','p_callum','p_harpreet','p_karim','p_diego'])
comps('groups',326,['g_kback','g_kfront','g_pair','g_hug','g_kiss'])
d=np.load('aud.npz'); im=cv2.imread(S+'keystone_hero_run.jpg')[280:940,120:1700].astype(np.float32); cover={'callum':(488,None),'kwame':(515,250),'rafael':(505,None),'tane':(488,None),'harpreet':(495,1110),'karim':(9999,None),'joon':(9999,None)}
for n in ['callum','kwame','rafael','tane','harpreet','karim','joon']:
    m=d[n].astype(np.float32); c=255*(im/255)**.62; lum=c.max(2); yy,xx=np.mgrid[0:m.shape[0],0:m.shape[1]]
    glow=((lum>118)&(yy<215)&(m>0)).astype(np.uint8); k,l,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(glow,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)))
    for i in range(1,k):
        if st[i,4]>90 and st[i,2]<60: m[cv2.dilate((l==i).astype(np.uint8),np.ones((3,3),np.uint8))>0]=0
    yc,xc=cover[n]; t=np.clip((yy-yc)/14.,0,1)*(1. if xc is None else (xx<xc)*1.); 
    if n=='rafael': t=t*(xx>470)
    if n=='joon': t=np.clip((yy-590)/8.,0,1)*(xx>1515)
    leg=np.array([26,34,46],np.float32); c=c*(1-t[...,None])+leg*t[...,None]
    aa=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)),(0,0),.9); ys=np.where(aa.any(1))[0]; xs=np.where(aa.any(0))[0]; y0,y1,x0,x1=max(ys[0]-8,0),min(ys[-1]+9,660),max(xs[0]-8,0),min(xs[-1]+9,1580)
    FIG.append(('a_'+n,bleed(c,aa)[y0:y1,x0:x1],aa[y0:y1,x0:x1],316,y1-ys[-1]))
W=2048; T=246.0; pos={}; rowsL=[]; cur=[];wx=0
def ppm_of(f,k): return f[3][k] if isinstance(f[3],tuple) else f[3]
FIG=[f for f in FIG if f[0]!='g_kback']; items=[]; ci=0
for f in FIG:
    p=f[3]
    if isinstance(p,tuple): p=p[ci]; ci+=1
    s=T/p; items.append([f[0],f[1],f[2],p,f[4],int(round(f[2].shape[1]*s)),int(round(f[2].shape[0]*s))])
items.sort(key=lambda q:(-(q[6]//14),-q[5])); shelves=[]
for it in items:
    w,h=it[5]+6,it[6]+6; ok=False
    for sh in shelves:
        if sh[1]+w<=W: it+= [sh[1],sh[0]]; sh[1]+=w; ok=True; break
    if not ok: y=sum(s[2] for s in shelves); shelves.append([y,w,h]); it+=[0,y]
Ht=sum(s[2] for s in shelves); print('stills sheet',W,Ht); HH=int(np.ceil(Ht/256)*256); CA=np.zeros((HH,W,3),np.uint8); AA=np.zeros((HH,W),np.uint8); FA=np.zeros((HH//8,W//8,3),np.uint8); Z=np.zeros((HH,W),np.float32); ST={}
for nm,c,a,p,ft,w,h,x,y in items:
    CA[y:y+h,x:x+w]=np.clip(rs(c,w,h),0,255); q=rs(a,w,h); AA[y:y+h,x:x+w]=np.clip(q*255,0,255); Z[y:y+h,x:x+w]=grow(relief(q),q); ST[nm]=[x,y,w,h,round(w/T,4),round(h/T,4),round(ft/p,4)]
FA[...]=rs(Z,W//8,HH//8)[...,None]*255
cv2.imwrite('stills_c.png',CA); cv2.imwrite('stills_a.png',AA); cv2.imwrite('stills_f.png',FA); META['stills']=dict(W=W,H=HH,f=ST); json.dump(META,open('meta.json','w'),cls=E)
o=CA*(AA[...,None]/255.)+np.array([30,36,48])*(1-AA[...,None]/255.); cv2.imwrite('/home/claude/work/prev/stills.jpg',cv2.resize(o.astype(np.uint8),None,fx=.6,fy=.6,interpolation=3),[1,85])
