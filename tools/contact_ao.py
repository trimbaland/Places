#!/usr/bin/env python3
"""Static receiver-local AO study. Python + NumPy + Pillow; no Places renderer.
Run: python3 tools/contact_ao.py --out /tmp/contact_ao.png
"""
import argparse, time
import numpy as np
from PIL import Image, ImageDraw, ImageFont

# Metres, tabletop XY, Z up. Geometry and colour shared by every render.
SX,SY=1.20,.80
PROPS=[('box',(-.43,-.19,0.),(-.14,.035,.055),(.25,.075,.035)),
       ('sphere',(.14,.10,.125),.125,(.23,.48,.43)),
       ('cylinder',(.39,-.19,0.),(.063,.14),(.73,.65,.48))]
INF=np.float32(1e8)

def hit(kind,o,d,a,b):
    if kind=='sphere':
        q=o-np.array(a); v=np.sum(q*d,axis=-1); disc=v*v-np.sum(q*q,axis=-1)+b*b
        s=np.sqrt(np.maximum(disc,0)); t=-v-s; t=np.where(t>1e-5,t,-v+s)
        return np.where((disc>=0)&(t>1e-5),t,INF)
    if kind=='box':
        inv=1/np.where(np.abs(d)<1e-9,1e-9,d)
        p=(np.array(a)-o)*inv; q=(np.array(b)-o)*inv
        lo=np.max(np.minimum(p,q),axis=-1); hi=np.min(np.maximum(p,q),axis=-1)
        return np.where((hi>=np.maximum(lo,1e-5)),np.where(lo>1e-5,lo,hi),INF)
    # Closed upright cylinder; side and cap intersections.
    q=o-np.array(a); rad,h=b; A=np.sum(d[...,:2]**2,axis=-1); B=np.sum(q[...,:2]*d[...,:2],axis=-1)
    disc=B*B-A*(np.sum(q[...,:2]**2,axis=-1)-rad*rad); s=np.sqrt(np.maximum(disc,0)); den=np.maximum(A,1e-12)
    best=np.full(q.shape[:-1],INF)
    for t in ((-B-s)/den,(-B+s)/den):
        z=q[...,2]+t*d[...,2];best=np.minimum(best,np.where((disc>=0)&(A>1e-12)&(t>1e-5)&(z>=0)&(z<=h),t,INF))
    for z in (0.,h):
        t=(z-q[...,2])/np.where(np.abs(d[...,2])<1e-9,1e-9,d[...,2]); xy=q[...,:2]+t[...,None]*d[...,:2]
        best=np.minimum(best,np.where((t>1e-5)&(np.sum(xy*xy,axis=-1)<=rad*rad),t,INF))
    return best

def bake(n=256,rays=512,props=PROPS):
    yy,xx=np.mgrid[0:n,0:n].astype(np.float32)
    o=np.stack([(xx+.5)/n*SX-SX/2,(yy+.5)/n*SY-SY/2,np.full_like(xx,.0001)],-1)
    blocked=np.zeros((n,n),np.float32)
    # Deterministic cosine-weighted hemisphere, local 0.30m distance limit.
    for i in range(rays):
        u=(i+.5)/rays; phi=i*2.399963229728653
        d=np.array([np.sqrt(u)*np.cos(phi),np.sqrt(u)*np.sin(phi),np.sqrt(1-u)],np.float32)
        closest=np.full((n,n),INF)
        for kind,a,b,c in props:closest=np.minimum(closest,hit(kind,o,d,a,b))
        blocked+=np.clip(1-closest/.30,0,1)
    return 1-blocked/rays

def reduce_map(ref,n):
    k=ref.shape[0]//n;return ref.reshape(n,k,n,k).mean(axis=(1,3))

def lookup(m,xy):
    n=m.shape[0]; uv=xy/np.array([SX,SY])+.5; p=np.clip(uv*n-.5,0,n-1)
    i=np.floor(p).astype(int);j=np.minimum(i+1,n-1);f=p-i
    return (m[i[...,1],i[...,0]]*(1-f[...,0])+m[i[...,1],j[...,0]]*f[...,0])*(1-f[...,1])+(m[j[...,1],i[...,0]]*(1-f[...,0])+m[j[...,1],j[...,0]]*f[...,0])*f[...,1]

def render(ao,W=640,H=440,strength=.85):
    yy,xx=np.mgrid[0:H,0:W]; forward=np.array([-.42,.65,-.83]);forward/=np.linalg.norm(forward)
    right=np.cross(forward,[0,0,1.]);right/=np.linalg.norm(right);up=np.cross(right,forward)
    o=np.array([.85,-1.3,1.66])+right*((xx+.5-W/2)/W*1.62)[...,None]+up*((H/2-yy-.5)/W*1.62)[...,None]
    d=forward; table=('box',(-SX/2,-SY/2,-.065),(SX/2,SY/2,0.),(.43,.29,.17))
    t=hit(*table[:1],o,d,*table[1:3]); idx=np.where(t<INF,0,-1)
    for i,(kind,a,b,c) in enumerate(PROPS,1):
        q=hit(kind,o,d,a,b);idx=np.where(q<t,i,idx);t=np.minimum(t,q)
    p=o+np.minimum(t,5)[...,None]*d
    rgb=np.broadcast_to(np.array([.07,.085,.095]),(*idx.shape,3)).copy();light=np.array([-.5,-.6,.8]);light/=np.linalg.norm(light)
    for i,(kind,a,b,c) in enumerate([table]+PROPS):
        mask=idx==i;q=p[mask];n=np.zeros_like(q)
        if kind=='sphere':n=(q-np.array(a))/b
        elif kind=='box':
            dist=np.concatenate([np.abs(q-np.array(a)),np.abs(q-np.array(b))],axis=1); k=np.argmin(dist,axis=1);n[np.arange(len(q)),k%3]=np.where(k<3,-1,1)
        else:
            z=q[:,2]-a[2];n[:,:2]=(q[:,:2]-np.array(a[:2]))/b[0];cap=(np.abs(z)<1e-4)|(np.abs(z-b[1])<1e-4);n[cap]=0;n[cap,2]=np.where(z[cap]>b[1]/2,1,-1)
        amb=np.ones(len(q));base=np.broadcast_to(np.array(c),(len(q),3)).copy()
        if i==0:
            top=n[:,2]>.99;amb[top]=1-strength*(1-lookup(ao,q[top,:2]));grain=1+.06*np.sin(q[:,1]*120+np.sin(q[:,0]*9));base*=grain[:,None]
        # Only the indirect diffuse term is changed by AO; direct and specular unchanged.
        direct=np.maximum(n@light,0); half=light-d;half/=np.linalg.norm(half)
        spec=np.maximum(n@half,0)**32*.09
        rgb[mask]=base*(.62*amb+.48*direct)[:,None]+spec[:,None]
    return np.round(np.clip(rgb,0,1)**(1/2.2)*255).astype(np.uint8)

def main():
    p=argparse.ArgumentParser();p.add_argument('--out',default='contact_ao.png');a=p.parse_args()
    start=time.perf_counter();ref=bake();print(f'256x256 reference bake: {time.perf_counter()-start:.2f}s; min visibility {ref.min():.4f}')
    assert np.all(bake(8,32,[])==1) and np.all((ref>=0)&(ref<=1))
    assert np.array_equal(render(ref,strength=0),render(np.ones_like(ref)))
    target=render(ref);base=render(np.ones_like(ref));err=lambda im:np.abs(im.astype(float)-target).mean()
    print(f'No local AO RGB MAE {err(base):.4f}')
    imgs={}
    for n in (32,64,128):
        q=np.round(reduce_map(ref,n)*255).astype(np.uint8);im=render(q/255.);imgs[n]=im
        print(f'{n}x{n} R8: {q.nbytes} base bytes; RGB MAE {err(im):.4f}')
    assert err(imgs[64])<err(base) and err(imgs[128])<err(base)
    W,H=640,440; canvas=Image.new('RGB',(W*3,H+92),'#182126');draw=ImageDraw.Draw(canvas)
    font=ImageFont.truetype('DejaVuSans.ttf',24);small=ImageFont.truetype('DejaVuSans.ttf',17)
    for i,(label,im) in enumerate([('A  No tabletop contact AO',base),('B  64 x 64 baked local AO',imgs[64]),('C  256 x 256 reference',target)]):
        draw.text((i*W+12,12),label,font=font,fill='white');canvas.paste(Image.fromarray(im),(i*W,48));draw.text((i*W+12,H+58),f'RGB MAE vs reference: {err(im):.3f}',font=small,fill='white')
    canvas.save(a.out);print('PASS: no-occluder identity, zero-strength exact fallback, bounded visibility, reduced render error.')
if __name__=='__main__':main()
