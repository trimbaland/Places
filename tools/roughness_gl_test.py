#!/usr/bin/env python3
"""Standalone Linux Mesa EGL/GLES3 texture equivalence probe; no app or dependencies.
Run: EGL_PLATFORM=surfaceless LIBGL_ALWAYS_SOFTWARE=1 python3 tools/roughness_gl_test.py
Tests sampler output, not Three.js integration or physical GPU performance.
"""
import ctypes as C
import math
import os
os.environ.setdefault('EGL_PLATFORM', 'surfaceless')
os.environ.setdefault('LIBGL_ALWAYS_SOFTWARE', '1')
E = C.CDLL('libEGL.so.1')
G = C.CDLL('libGL.so.1')
I, U, P, F = C.c_int, C.c_uint, C.c_void_p, C.c_float

def fn(lib, name, ret, *args):
    f = getattr(lib, name); f.restype = ret; f.argtypes = args
    return f

def egl(name, ret, *args): return fn(E, name, ret, *args)
def gl(name, ret, *args): return fn(G, name, ret, *args)
def check(ok, label):
    if not ok: raise RuntimeError(label)

D = egl('eglGetDisplay', P, P)(None)
major, minor, n, cfg = I(), I(), I(), P()
check(egl('eglInitialize', I, P, P, P)(D,C.byref(major),C.byref(minor)), 'EGL init')
check(egl('eglBindAPI', I, U)(0x30A0), 'ES API')
attrs=(I*5)(0x3040,0x0040,0x3033,1,0x3038)
check(egl('eglChooseConfig', I, P,P,P,I,P)(D,attrs,C.byref(cfg),1,C.byref(n)) and n.value, 'config')
ctx=egl('eglCreateContext',P,P,P,P,P)(D,cfg,None,(I*3)(0x3098,3,0x3038))
check(ctx and egl('eglMakeCurrent',I,P,P,P,P)(D,None,None,ctx), 'context')
getstr=gl('glGetString',C.c_char_p,U)
print(getstr(0x1F02).decode(), '|', getstr(0x1F01).decode())
err=gl('glGetError',U)
def noerr(label):
    code=err(); check(code==0, f'{label}: GL error 0x{code:x}')

def shader(kind, src):
    s=gl('glCreateShader',U,U)(kind); b=C.c_char_p(src.encode()); status=I()
    gl('glShaderSource',None,U,I,P,P)(s,1,C.byref(b),None)
    gl('glCompileShader',None,U)(s)
    gl('glGetShaderiv',None,U,U,P)(s,0x8B81,C.byref(status))
    if not status.value:
        buf=C.create_string_buffer(4096); gl('glGetShaderInfoLog',None,U,I,P,P)(s,4096,None,buf); raise RuntimeError(buf.value.decode())
    return s

vs=shader(0x8B31,'''#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.0-1.0,0.,1.);}''')
fs=shader(0x8B30,'''#version 300 es
precision highp float;
uniform sampler2D src;uniform float maxLod;out vec4 frag;
void main(){vec2 uv=vec2(gl_FragCoord.x*0.137-4.2,gl_FragCoord.y*0.193-6.7);
float lod=mod(gl_FragCoord.x+gl_FragCoord.y*0.37,maxLod+1.0)-0.5;
frag=textureLod(src,uv,lod);}''')
pr=gl('glCreateProgram',U)(); attach=gl('glAttachShader',None,U,U); attach(pr,vs);attach(pr,fs)
gl('glLinkProgram',None,U)(pr); status=I(); gl('glGetProgramiv',None,U,U,P)(pr,0x8B82,C.byref(status));check(status.value,'link')
gl('glUseProgram',None,U)(pr);loc=gl('glGetUniformLocation',I,U,C.c_char_p)(pr,b'maxLod')

def make_tex(w,h,data,rg=False,mips=True,wrap=0x2901):
    t=U();gl('glGenTextures',None,I,P)(1,C.byref(t));gl('glBindTexture',None,U,U)(0x0DE1,t.value)
    gl('glPixelStorei',None,U,I)(0x0CF5,1)
    gl('glTexImage2D',None,U,I,I,I,I,I,U,U,P)(0x0DE1,0,0x822B if rg else 0x8058,w,h,0,0x8227 if rg else 0x1908,0x1401,data)
    param=gl('glTexParameteri',None,U,U,I)
    for key,val in [(0x2801,0x2703 if mips else 0x2601),(0x2800,0x2601),(0x2802,wrap),(0x2803,wrap)]:param(0x0DE1,key,val)
    if mips:gl('glGenerateMipmap',None,U)(0x0DE1)
    noerr('texture upload');return t

W=H=64
out=make_tex(W,H,None,mips=False)
fbo=U();gl('glGenFramebuffers',None,I,P)(1,C.byref(fbo));gl('glBindFramebuffer',None,U,U)(0x8D40,fbo.value)
gl('glFramebufferTexture2D',None,U,U,U,U,I)(0x8D40,0x8CE0,0x0DE1,out.value,0)
check(gl('glCheckFramebufferStatus',U,U)(0x8D40)==0x8CD5,'FBO')
gl('glViewport',None,I,I,I,I)(0,0,W,H)

def sample(t,lod):
    gl('glBindTexture',None,U,U)(0x0DE1,t.value);gl('glUniform1f',None,I,F)(loc,lod)
    gl('glDrawArrays',None,U,I,I)(4,0,3)
    buf=C.create_string_buffer(W*H*4);gl('glReadPixels',None,I,I,I,I,U,U,P)(0,0,W,H,0x1908,0x1401,buf)
    noerr('readback');return buf.raw

def delete(*ts):
    for t in ts:gl('glDeleteTextures',None,I,P)(1,C.byref(t))

# Same fixed roughness values and dimensions as the source-audited Santorini fixtures.
vals=[.93,.55,.9,.9,.85,.95,.95,.75,.12,.15,.93,.86,.95,.95,.8,.18,.9,.9]
count=0
for i,v in enumerate(vals):
    w=384 if i==7 else 512
    px=bytes([255,int(F(v).value*255),0,255]);lod=math.floor(math.log2(w))
    for wrap in (0x2901,0x812F): # repeat and clamp-to-edge
        a=make_tex(w,w,px*(w*w),wrap=wrap); b=make_tex(1,1,px,wrap=wrap)
        x,y=sample(a,lod),sample(b,lod)
        check(x==y==px*(W*H),f'constant mismatch {i}, {wrap}')
        count+=W*H;delete(a,b)
print(f'PASS: 18 constant fixtures, repeat and clamp, {count:,} RGBA pixel comparisons; exact.')
# Variable roughness: keep R/G and reconstruct B=0, A=1 via normalized RG8 sampling.
w=128;rg=bytes(v for y in range(w) for x in range(w) for v in (255,(x*17+y*31)%256))
rgba=bytes(v for i in range(0,len(rg),2) for v in (rg[i],rg[i+1],0,255))
maxdelta=0
for wrap in (0x2901,0x812F):
    a=make_tex(w,w,rgba,wrap=wrap);b=make_tex(w,w,rg,rg=True,wrap=wrap)
    x,y=sample(a,7),sample(b,7);maxdelta=max(maxdelta,max(abs(p-q) for p,q in zip(x,y)))
    check(x==y,'RG8 readback mismatch');delete(a,b)
print(f'PASS: variable RG8 vs RGBA8, {2*W*H:,} pixel comparisons, max channel delta {maxdelta}.')
