#!/usr/bin/env python3
"""Standalone GLSL ES 3 material relief probe. Run in tools/ or from repo root.
Dependencies: numpy, Pillow, Linux Mesa EGL/GL. Optional --photo path to 61_st_tex_data.js.
Software-rendered evidence, not Three.js integration or Quest timing.
"""
import argparse, base64, io, re, time
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import material_depth as m
# The existing probe establishes EGL and runs the roughness regression tests on import.
from roughness_gl_test import C,I,U,P,F,gl,shader,make_tex,check,noerr

FRAG = '''#version 300 es
precision highp float;
uniform sampler2D uColor,uNormal,uDepth;
uniform float uAngle,uHeight,uEye;
uniform int uSteps;
uniform vec2 uSize;
out vec4 frag;
float heightAt(vec2 uv,vec2 dx,vec2 dy){return textureGrad(uDepth,uv,dx,dy).r;}
// Precomputed gradients stay defined even through non-uniform control flow.
vec2 reliefUV(vec2 uv,vec2 path,vec2 dx,vec2 dy,int steps){
 if(steps==0||dot(path,path)<1e-12)return uv;
 float lo=0.,hi=0.; bool hit=heightAt(uv,dx,dy)<=0.;
 for(int i=1;i<=96;i++){
  if(i>steps||hit)break;
  hi=float(i)/float(steps);
  if(heightAt(uv+path*hi,dx,dy)<=hi)hit=true;else lo=hi;
 }
 for(int i=0;i<2;i++){
  float mid=(lo+hi)*.5;
  if(heightAt(uv+path*mid,dx,dy)<=mid)hi=mid;else lo=mid;
 }
 return uv+path*(lo+hi)*.5;
}
void main(){
 float a=radians(uAngle);vec3 forward=vec3(0.,cos(a),-sin(a));
 vec3 up=vec3(0.,sin(a),cos(a));vec2 s=(2.*gl_FragCoord.xy/uSize-1.)*.5;
 s.y*=uSize.y/uSize.x;vec3 ray=forward+vec3(s.x,0.,0.)+up*s.y;
 ray.z=min(ray.z,-.055);vec3 eye=vec3(.15+uEye,-.65,uAngle>25.? .52:.32);
 float t=-eye.z/ray.z;vec2 uv=(eye.xy+ray.xy*t)/.8;
 vec2 dx=dFdx(uv),dy=dFdy(uv);
 float footprint=max(length(dx),length(dy))*float(textureSize(uDepth,0).x);
 float fade=smoothstep(.12,.30,-normalize(ray).z)*(1.-smoothstep(2.,8.,footprint));
 vec2 path=ray.xy/(-ray.z)*uHeight/.8*fade;
 // Uniform mode / zero-depth fallback. No new derivatives after divergent traversal.
 vec2 hit=(uSteps==0||uHeight==0.)?uv:reliefUV(uv,path,dx,dy,uSteps);
 vec3 n=normalize(textureGrad(uNormal,hit,dx,dy).rgb*2.-1.);
 vec3 c=textureGrad(uColor,hit,dx,dy).rgb;
 float d=heightAt(hit,dx,dy);vec3 light=normalize(vec3(-.62,-.36,.70));
 vec3 rgb=c*(.36+.78*max(dot(n,light),0.))*(1.-.38*d);
 frag=vec4(pow(clamp(rgb,0.,1.),vec3(1./2.2)),1.);
}'''
VERT='''#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}'''

def photo(path):
    match=re.search(r'''["']?paving["']?\s*:\s*["']data:image/webp;base64,([A-Za-z0-9+/=]+)''',Path(path).read_text())
    if not match: raise ValueError('paving asset not found')
    im=Image.open(io.BytesIO(base64.b64decode(match[1]))).convert('RGB').resize((m.N,m.N))
    # Proxy only: dark broad features are treated as recesses, NOT measured physical height.
    # Do not promote this height estimate to production without art review.
    lum=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(2)),dtype=np.float32)/255
    lo,hi=np.percentile(lum,[8,85]);depth=np.clip((hi-lum)/max(hi-lo,.01),0,1).astype(np.float32)
    rgb=(np.asarray(im,dtype=np.float32)/255)**2.2
    du=(np.roll(depth,-1,1)-np.roll(depth,1,1))*(m.N/2)*m.DEPTH/m.PERIOD
    dv=(np.roll(depth,-1,0)-np.roll(depth,1,0))*(m.N/2)*m.DEPTH/m.PERIOD
    return rgb,depth,np.stack([du,dv,np.ones_like(du)],-1)

def rgba(x):
    if x.ndim==2:x=np.repeat(x[...,None],3,axis=-1)
    return np.concatenate([np.round(np.clip(x,0,1)*255).astype(np.uint8),np.full((*x.shape[:2],1),255,np.uint8)],-1).tobytes()

def main():
    p=argparse.ArgumentParser();p.add_argument('--photo');p.add_argument('--out',default='material_depth_gl.png');a=p.parse_args()
    color,depth,n=photo(a.photo) if a.photo else (m.albedo,m.depth,m.normal)
    n=n/np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-6)
    pr=gl('glCreateProgram',U)();attach=gl('glAttachShader',None,U,U)
    attach(pr,shader(0x8B31,VERT));attach(pr,shader(0x8B30,FRAG));gl('glLinkProgram',None,U)(pr)
    status=I();gl('glGetProgramiv',None,U,U,P)(pr,0x8B82,C.byref(status));check(status.value,'POM link')
    gl('glUseProgram',None,U)(pr);loc=lambda name:gl('glGetUniformLocation',I,U,C.c_char_p)(pr,name.encode())
    uniform1i=gl('glUniform1i',None,I,I);uniform1f=gl('glUniform1f',None,I,F)
    W,H=640,400
    target=make_tex(W,H,None,mips=False);fbo=U();gl('glGenFramebuffers',None,I,P)(1,C.byref(fbo));gl('glBindFramebuffer',None,U,U)(0x8D40,fbo.value)
    gl('glFramebufferTexture2D',None,U,U,U,U,I)(0x8D40,0x8CE0,0x0DE1,target.value,0);check(gl('glCheckFramebufferStatus',U,U)(0x8D40)==0x8CD5,'POM FBO')
    for i,(name,arr) in enumerate([('uColor',color),('uNormal',n*.5+.5),('uDepth',depth)]):
        gl('glActiveTexture',None,U)(0x84C0+i);make_tex(m.N,m.N,rgba(arr));uniform1i(loc(name),i)
    gl('glViewport',None,I,I,I,I)(0,0,W,H);gl('glUniform2f',None,I,F,F)(loc('uSize'),W,H)
    def render(angle,steps,height=m.DEPTH,eye=0.):
        uniform1i(loc('uSteps'),steps);uniform1f(loc('uAngle'),angle);uniform1f(loc('uHeight'),height);uniform1f(loc('uEye'),eye)
        start=time.perf_counter();gl('glDrawArrays',None,U,I,I)(4,0,3)
        buf=C.create_string_buffer(W*H*4);gl('glReadPixels',None,I,I,I,I,U,U,P)(0,0,W,H,0x1908,0x1401,buf);noerr('POM readback')
        return np.frombuffer(buf.raw,np.uint8).reshape(H,W,4)[::-1,:,:3].copy(),time.perf_counter()-start
    canvas=Image.new('RGB',(W*3,H*2+92),'#182126');draw=ImageDraw.Draw(canvas)
    font=ImageFont.truetype('DejaVuSans.ttf',21);small=ImageFont.truetype('DejaVuSans.ttf',16)
    for i,l in enumerate(['A  Normal mapping','B  12-step relief + fade','C  96-step reference + fade']):draw.text((i*W+12,10),l,font=font,fill='white')
    for j,angle in enumerate([22,43]):
        ref,_=render(angle,96);base,_=render(angle,0);zero,_=render(angle,12,0.)
        check(np.array_equal(base,zero),'zero-depth fallback mismatch')
        for steps in [0,4,8,12,16,96]:
            im,sec=render(angle,steps);mae=np.abs(im.astype(float)-ref).mean();print(f'{angle}deg {steps:2} steps: MAE {mae:.4f}; software draw/read {sec*1000:.1f}ms')
            if steps in [0,12,96]:
                i=[0,12,96].index(steps);y=40+j*(H+24);canvas.paste(Image.fromarray(im),(i*W,y));draw.text((i*W+10,y+H+2),f'{angle}° | RGB MAE {mae:.2f}',font=small,fill='white')
        center,_=render(angle,12);check(np.any(base!=center),'relief had no visible effect')
        left,_=render(angle,12,eye=-.032);right,_=render(angle,12,eye=.032)
        check(np.any(left!=center) and np.any(right!=center) and np.any(left!=right),'eye offset not reflected')
    canvas.save(a.out);print('PASS: compiled GLES3, zero-depth exact fallback at both angles, visible relief and independent eye-offset draws. Stereo comfort untested.')
if __name__=='__main__':main()
