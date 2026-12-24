# Farme Beach (186): Ollie's six images -> the pieces sheet.py can't cut. Run in /tmp/faw before sheet.py fa_spec.json.
# skyline (alpha + a hillside-lights map), facade atlas (rgb + a mask of the glass), people atlas, the two sand swatches straightened, single repeats.
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
I='/tmp/farme_in/farme_'
rd=lambda n: cv2.cvtColor(cv2.imread(I+n+'.jpg'),cv2.COLOR_BGR2RGB).astype(np.float32)/255
def save(n,C,A=None,q=84): im=np.clip(C if A is None else np.dstack([C,A]),0,1); Image.fromarray((im*255+.5).astype(np.uint8)).save(f'c_{n}.webp',quality=q,method=6,alpha_quality=92,exact=True); print(n,im.shape)
def bleed(C,A,th=.7): idx=nd.distance_transform_edt(~(A>th),return_distances=False,return_indices=True); return np.where((A>th)[...,None],C,C[idx[0],idx[1]])
def flood(bg): L,n=nd.label(bg); e=np.unique(np.concatenate([L[0],L[-1],L[:,0],L[:,-1]])); return np.isin(L,e[e>0])
# ---------- the skyline ----------
a=rd('skyline'); H,W=a.shape[:2]; M=np.float32([[1,0,0],[-11/1770,1,22*11/1770]]); a=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)   # level the waterline
mn=a.min(2); bg=flood(mn>.90); bg=nd.binary_dilation(bg,iterations=1); hard=(~bg).astype(np.float32); A=cv2.GaussianBlur(hard,(0,0),.8); A=np.clip((A-.35)/.5,0,1)
wl=int(np.max(np.where((~bg)[:,300:1700].mean(1)>.9)[0])); print('waterline',wl); A[wl:]=0
C=bleed(a,A,.95); y0=96; x0=16; C=C[y0:wl,x0:]; A=A[y0:wl,x0:]
# houses: light, not green, below the tree line on the left slope; one dot of light per house or so, the hotel and the towers as windows
R=np.random.default_rng(9); lum=C.mean(2); grn=C[...,1]-.5*(C[...,0]+C[...,2]); hh,ww=lum.shape; hs=((lum>.44)&(grn<.03)&(A>.9)).astype(np.float32); rock=np.zeros_like(hs); 
yy,xx=np.mgrid[0:hh,0:ww]; reg=((xx>270)&(xx<960)&(yy>400)&(yy>640-.42*(xx-270)))|((xx>1070)&(xx<1290)&(yy>540)&(yy<700))|((xx>760)&(yy>655))
hs*=reg; dens=cv2.GaussianBlur(hs,(0,0),6); L=np.zeros((hh,ww),np.float32); K=np.zeros((hh,ww),np.float32); n=0
ys,xs=np.where((dens>.10)&reg&(yy<hh-10)); order=R.permutation(len(ys)); occ=np.zeros((hh,ww),bool)
for k in order:
    y,x=ys[k],xs[k]
    if R.random()>min(1,dens[y,x]*2.2) or occ[max(0,y-3):y+4,max(0,x-3):x+4].any(): continue
    occ[y,x]=True; n+=1; r=1.0+.7*R.random(); v=(.35+.65*R.random()**1.5); s=R.random()
    for dy in range(-4,5):
        for dx in range(-4,5):
            q=y+dy,x+dx
            if 0<=q[0]<hh and 0<=q[1]<ww: g=v*np.exp(-(dx*dx+dy*dy)/(r*r)); 
            else: continue
            if g>L[q]: L[q]=g; K[q]=s
    if n>1500: break
# the road along the shore
for x in range(330,ww,17):
    y=hh-9-int(R.integers(0,3)); L[y-1:y+2,x-1:x+2]=np.maximum(L[y-1:y+2,x-1:x+2],.95); K[y-3:y+4,x-3:x+4]=.05
print('lights',n); sz=(1536,int(round(hh*1536/ww))); rs=lambda m: cv2.resize(m,sz,interpolation=cv2.INTER_AREA)
save('skyline',rs(C),rs(A),86); idx=nd.distance_transform_edt(L<.02,return_distances=False,return_indices=True); K=K[idx[0],idx[1]]; k=np.dstack([np.clip(rs(L)*1.25,0,1),np.round(cv2.resize(K,sz,interpolation=cv2.INTER_NEAREST)*24)/24,np.zeros(sz[::-1],np.float32)]); k[...,0]=np.where(k[...,0]<.03,0,np.round(k[...,0]*40)/40); Image.fromarray((k*255+.5).astype(np.uint8)).save('c_skylights.webp',lossless=True,exact=True,quality=100,method=6)
print('skyline px',hh,ww,'peak row',int(np.argmax(A[:,1229-x0+16]>.5)))
f=a[540:720,1560:1700]; Image.fromarray((np.clip(a[545:690,1560:1735],0,1)*255).astype(np.uint8)).save('e_forest.png')
# ---------- façades: x0 y0 x1 y1 floors ----------
c=rd('city'); F=[(1416,346,1525,554,8),(1633,355,1746,514,6),(738,370,832,544,6),(404,383,527,527,5),(1118,371,1258,514,5),(1545,392,1625,519,5)]; at=np.zeros((512,1536,4),np.float32)
for k,(X0,Y0,X1,Y1,n) in enumerate(F):
    t=cv2.resize(c[Y0:Y1,X0:X1],(256,512),interpolation=cv2.INTER_LANCZOS4); t=np.clip(t+.55*(t-cv2.GaussianBlur(t,(0,0),2.2)),0,1); w=t[...,0]-t[...,2]; wm=np.clip((cv2.GaussianBlur(w,(0,0),1.5)-.14)/.10,0,1)[...,None]   # windows lit in the photo go dark: the shader lights its own
    l=t.mean(2,keepdims=True); t=t*(1-wm)+wm*(.30+.25*l)*np.array([.92,.98,1.02]); t=t/np.percentile(t.mean(2),92)*.80
    l=t.mean(2); f=512/n; row=(np.arange(512)%f)/f; gl=np.clip((.60-l)/.16,0,1)*np.where((row>.18)&(row<.94),1,0)[:,None]; gl=np.maximum(cv2.morphologyEx(gl.astype(np.float32),cv2.MORPH_CLOSE,np.ones((5,9))),0); at[:,k*256:(k+1)*256]=np.dstack([np.clip(t,0,1),gl])
save('facade',at[...,:3],np.clip(at[...,3]*.5+.5,0,1),86)   # alpha 0.5..1 so that no encoder drops the colour under it
# ---------- people ----------
p=rd('people'); mn=p.min(2); bg=flood(mn>.93); bg=nd.binary_opening(bg,iterations=1); e=nd.binary_opening((mn>.957)&~bg,iterations=2); e[115:300,1405:1705]=False; e[500:,1590:1720]=False; bg|=nd.binary_dilation(e,iterations=3)&(mn>.90); hard=(~nd.binary_dilation(bg,iterations=1)).astype(np.float32); A=np.clip((cv2.GaussianBlur(hard,(0,0),.7)-.3)/.55,0,1); C=bleed(p,A,.95)
B=[(60,20,285,474),(405,28,655,474),(805,58,945,480),(1112,4,1268,476),(1405,62,1702,474),(44,470,282,972),(352,680,642,925),(640,655,1135,946),(1150,510,1385,948),(1482,500,1720,954)]; out=np.zeros((960,1536,4),np.float32); x=y=2; rh=0; T=[]
for k,(X0,Y0,X1,Y1) in enumerate(B):
    s=.92; w,h=int((X1-X0)*s),int((Y1-Y0)*s)
    if x+w+2>1536: x=2; y+=rh+4; rh=0
    q=cv2.resize(np.dstack([C,A])[Y0:Y1,X0:X1],(w,h),interpolation=cv2.INTER_AREA); m=q[...,3]; l,nn=nd.label(m>.3); 
    if nn>1: z=nd.sum(m>.3,l,range(1,nn+1)); bad=np.isin(l,1+np.where(z<.02*z.max())[0]); m=np.where(nd.binary_dilation(bad,iterations=2),0,m); q[...,3]=m
    ys=np.where((m>.4).any(1))[0]; xs=np.where((m>.4).any(0))[0]; q=q[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; h,w=q.shape[:2]; out[y:y+h,x:x+w]=q; T.append([round(x/1536,4),round(1-(y+h)/960,4),round((x+w)/1536,4),round(1-y/960,4),round(w/h,3),h]); x+=w+6; rh=max(rh,h)
print('people rows',y+rh); print('FA_PPL =',T); save('people',bleed(out[...,:3],out[...,3],.9),out[...,3],86)
# ---------- the sheet ----------
s=rd('sheet'); cut=lambda X0,Y0,X1,Y1: s[Y0:Y1,X0:X1]; pn=lambda n,a: Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8)).save(f'e_{n}.png')
def straight(a,k,S=460): h,w=a.shape[:2]; m=w*(1-k)/2; return cv2.warpPerspective(a,cv2.getPerspectiveTransform(np.float32([[m,0],[w-m,0],[w,h],[0,h]]),np.float32([[0,0],[S,0],[S,S],[0,S]])),(S,S),flags=cv2.INTER_CUBIC)
pn('sand',straight(cut(8,8,450,452),.62)); pn('wet',straight(cut(474,150,926,452),.70)); pn('stripe',cut(950,8,1402,452)); pn('kangaA',cut(8,480,450,926)); pn('kangaB',cut(476,480,926,926)); pn('pave',cut(1131,490,1384,926)); pn('gran',cut(8,956,450,1400)); pn('turq',cut(476,956,926,1400)); pn('sequin',cut(952,956,1400,1400))

# the toucan cloth: two framed panels, the second turned round (a mirrored repeat made two-headed birds)
def cloth():
    from PIL import Image, ImageDraw
    im = Image.open('e_kangaB.png').convert('RGB'); W, H = 1024, 668; o = Image.new('RGB', (W, H), (13, 96, 108)); d = ImageDraw.Draw(o)
    d.rectangle([16, 16, W - 17, H - 17], outline=(236, 172, 58), width=7); pw, ph = 456, 588; k = pw / ph * 446
    p = im.crop((int(450 - k), 0, 450, 446)).resize((pw, ph), Image.LANCZOS)
    for x, q in ((44, p), (W - 44 - pw, p.rotate(180))): o.paste(q, (x, 40)); d.rectangle([x - 5, 35, x + pw + 4, 40 + ph + 4], outline=(236, 172, 58), width=5)
    o.save('e_clothB.png')
cloth()
