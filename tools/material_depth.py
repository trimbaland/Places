#!/usr/bin/env python3
"""Standalone Places material depth experiment. Python 3, numpy, Pillow.
CPU reference, synthetic stone; not Three.js or GPU performance.
Run: python material_depth.py [output-directory]
"""
import sys, time
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

N=512; PERIOD=0.8; DEPTH=0.022; W=640; H=400
rng=np.random.default_rng(42)
y,x=np.mgrid[0:N,0:N].astype(np.float32)/N
# Four staggered rows of three stones; the pattern is periodic at tile edges.
row=np.floor(y*4).astype(int); sy=y*4-row
xx=x*3+(row%2)*.5; col=np.floor(xx).astype(int)%3; sx=xx-np.floor(xx)
noise=sum(np.sin(2*np.pi*(a*x+b*y)+p)/k for a,b,p,k in [(7,11,.3,3),(17,-13,1,5),(31,23,2,8),(63,-47,.4,13),(113,97,2.4,22)])
def smooth(a,b,t):
    u=np.clip((t-a)/(b-a),0,1);return u*u*(3-2*u)
edge=np.minimum(np.minimum(sx,1-sx)*PERIOD/3,np.minimum(sy,1-sy)*PERIOD/4)+.004*noise
stone=smooth(.003,.016,edge)
depth=np.clip(1-stone + stone*(.075+.09*noise),0,1).astype(np.float32)
tints=rng.uniform(-.045,.045,(4,3)); tint=tints[row,col]
base=np.stack([.55+tint+.085*noise,.49+tint+.075*noise,.40+tint+.065*noise],-1)
mortar=np.stack([.20+.035*noise,.18+.03*noise,.15+.025*noise],-1)
albedo=(base*stone[...,None]+mortar*(1-stone[...,None])).astype(np.float32)
# Surface normal from the exact same depth field in every variant.
du=(np.roll(depth,-1,1)-np.roll(depth,1,1))*(N/2)*DEPTH/PERIOD
dv=(np.roll(depth,-1,0)-np.roll(depth,1,0))*(N/2)*DEPTH/PERIOD
normal=np.stack([du,dv,np.ones_like(du)],-1).astype(np.float32)
def sample(tex,uv):
    p=(uv%1)*N-.5; q=np.floor(p).astype(np.int32); f=p-q
    a=q[...,0]%N;b=q[...,1]%N;c=(a+1)%N;d=(b+1)%N
    fx=f[...,0];fy=f[...,1]
    if tex.ndim==3: fx=fx[...,None];fy=fy[...,None]
    return (tex[b,a]*(1-fx)+tex[b,c]*fx)*(1-fy)+(tex[d,a]*(1-fx)+tex[d,c]*fx)*fy

def camera(angle):
    a=np.deg2rad(angle); eye=np.array([.15,-.65,.52 if angle>25 else .32]);
    forward=np.array([0,np.cos(a),-np.sin(a)]);right=np.array([1,0,0]);up=np.cross(right,forward)
    yy,xx=np.mgrid[0:H,0:W]; sx=(2*(xx+.5)/W-1)*.50;sy=(1-2*(yy+.5)/H)*.50*H/W
    ray=forward+sx[...,None]*right+sy[...,None]*up
    # Keep rays below horizon for repeatable surface-only comparison.
    ray[...,2]=np.minimum(ray[...,2],-.055)
    xy=eye[:2]+ray[...,:2]*(-eye[2]/ray[...,2,None])
    path=ray[...,:2]/(-ray[...,2,None])*DEPTH/PERIOD
    return (xy/PERIOD).astype(np.float32),path.astype(np.float32)

def trace(uv,path,steps):
    if not steps:return uv
    prev=np.zeros(uv.shape[:2],np.float32); last=sample(depth,uv)
    lo=prev.copy(); hi=np.ones_like(lo); found=last<=0
    hi[found]=0
    for i in range(1,steps+1):
        t=i/steps; value=sample(depth,uv+path*t)-t
        hit=(~found)&(value<=0)
        lo[hit]=prev[hit];hi[hit]=t;found|=hit
        prev.fill(t)
    # Two fixed binary refinements, stable bounded cost.
    for _ in range(2):
        mid=(lo+hi)*.5; inside=sample(depth,uv+path*mid[...,None])<=mid
        hi=np.where(inside,mid,hi);lo=np.where(inside,lo,mid)
    return uv+path*((lo+hi)*.5)[...,None]

def render(uv,path,steps):
    start=time.perf_counter(); hit=trace(uv,path,steps)
    n=sample(normal,hit); n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-6)
    c=sample(albedo,hit); h=sample(depth,hit)
    light=np.array([-.62,-.36,.70]);light/=np.linalg.norm(light)
    lam=np.maximum(n@light,0); ao=1-.38*h
    rgb=np.clip(c*(.36+.78*lam[...,None])*ao[...,None],0,1)**(1/2.2)
    return np.round(rgb*255).astype(np.uint8),time.perf_counter()-start

def main():
    out=Path(sys.argv[1] if len(sys.argv)>1 else '.');out.mkdir(parents=True,exist_ok=True)
    canvas=Image.new('RGB',(W*3,H*2+88),'#182126');draw=ImageDraw.Draw(canvas)
    try: font=ImageFont.truetype('DejaVuSans.ttf',22); small=ImageFont.truetype('DejaVuSans.ttf',16)
    except OSError:font=small=ImageFont.load_default()
    for i,label in enumerate(['A  Normal mapping','B  12-step relief','C  96-step reference']):draw.text((i*W+15,13),label,font=font,fill='white')
    for j,angle in enumerate([22,43]):
        uv,path=camera(angle); frames=[]
        for steps in [0,12,96]:
            img,elapsed=render(uv,path,steps);frames.append(img);print(f'{angle} deg / {steps} steps: {elapsed:.3f} s CPU')
        ref=frames[-1].astype(float)
        for i,im in enumerate(frames):
            mae=np.abs(im.astype(float)-ref).mean();print(f'{angle} deg / {i}: RGB MAE vs reference {mae:.3f}')
            canvas.paste(Image.fromarray(im),(i*W,44+j*(H+22)))
            draw.text((i*W+10,44+j*(H+22)+H+2),f'{angle}° camera depression  |  MAE {mae:.2f}',font=small,fill='white')
    canvas.save(out/'material_depth_comparison.png')
if __name__=='__main__':main()
