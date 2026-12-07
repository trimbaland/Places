#!/usr/bin/env python3
"""Isolated fabric BRDF study; Python, numpy, Pillow, Mesa EGL/GL.
Run from repo root: python3 tools/fabric_gl.py --out /tmp/fabric.png
Uses EGL helpers from roughness_gl_test (also runs that regression on import).
Synthetic swatches, not production materials or hardware performance.
"""
import argparse, time
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from roughness_gl_test import C,I,U,P,F,gl,shader,make_tex,check,noerr

VERT='''#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}'''
FRAG='''#version 300 es
precision highp float;
uniform vec2 uSize;
uniform int uFabric;
uniform float uBlend,uRotation;
out vec4 frag;
const float PI=3.14159265;
float sat(float x){return clamp(x,0.,1.);}
// Anisotropic GGX and correlated Smith visibility. Equal widths = isotropic.
float lambdaA(vec3 w,vec3 n,vec3 t,vec3 b,vec2 a){
 float z=max(dot(n,w),.001);vec2 q=vec2(dot(t,w),dot(b,w))*a;
 return .5*(sqrt(1.+dot(q,q)/(z*z))-1.);
}
vec3 directBRDF(vec3 n,vec3 t,vec3 b,vec3 v,vec3 l,vec3 c,vec2 a,float sheen){
 float nl=sat(dot(n,l)),nv=max(dot(n,v),.001);
 vec3 h=normalize(v+l);float nh=sat(dot(n,h)),vh=sat(dot(v,h));
 vec2 q=vec2(dot(t,h),dot(b,h))/a;
 float d=1./(PI*a.x*a.y*pow(dot(q,q)+nh*nh,2.));
 float g=1./(1.+lambdaA(v,n,t,b,a)+lambdaA(l,n,t,b,a));
 float f=.04+.96*pow(1.-vh,5.);
 float spec=d*g*f/max(4.*nl*nv,.001);
 // Charlie-style fibre distribution + Neubelt visibility, bounded artistic weight.
 float invR=2.5;
 float ds=(2.+invR)*pow(max(1.-nh*nh,0.),.5*invR)/(2.*PI);
 float vis=1./max(4.*(nl+nv-nl*nv),.001);
 vec3 fibre=mix(c,vec3(1.),.35);
 return nl*(c/PI*(1.-f)*(1.-.35*sheen)+vec3(spec)*(1.-.45*sheen)+fibre*ds*vis*sheen);
}
void main(){
 vec2 p=(2.*gl_FragCoord.xy-uSize)/uSize.y; p/=.84;
 float r2=dot(p,p);float z=sqrt(max(1.-r2,.00001));
 vec3 n=normalize(vec3(p,z)),v=vec3(0.,0.,1.);
 vec3 t=normalize(vec3(n.z,0.,-n.x)+vec3(.00001,0.,0.));vec3 b=normalize(cross(n,t));
 vec3 tr=cos(uRotation)*t+sin(uRotation)*b; b=normalize(cross(n,tr));t=tr;
 vec2 uv=vec2(atan(n.x,n.z),asin(clamp(n.y,-.9999,.9999)))*.3183099;
 vec2 phase=uv*130.;vec2 footprint=fwidth(phase);
 float fade=1.-smoothstep(.22,.65,max(footprint.x,footprint.y));
 vec2 weave=cos(2.*PI*phase);
 float low=1.+.035*sin(uv.x*25.)*cos(uv.y*31.);
 vec3 c;float rough,sheen;vec2 widths;
 if(uFabric==0){c=vec3(.12,.012,.038);rough=.66;sheen=.85;widths=vec2(.38,.52);}
 else if(uFabric==1){c=vec3(.48,.38,.24);rough=.78;sheen=.22;widths=vec2(.55,.68);}
 else{c=vec3(.035,.22,.19);rough=.40;sheen=.10;widths=vec2(.065,.32);}
 c*=low;
 float detail=uFabric==1?.13:(uFabric==2?.035:.025);
 c*=1.+uBlend*detail*fade*(weave.x+weave.y)*.5;
 vec2 a=mix(vec2(rough*rough),widths,uBlend);
 vec3 l1=normalize(vec3(-.62,.58,.64)),l2=normalize(vec3(.92,.32,.12));
 vec3 rgb=c*.18+directBRDF(n,t,b,v,l1,c,a,sheen*uBlend)*2.5+directBRDF(n,t,b,v,l2,c,a,sheen*uBlend)*1.8;
 // Same exposure and display transform in both modes, no auto exposure.
 rgb=pow(clamp(rgb,0.,1.),vec3(1./2.2));
 vec3 bg=vec3(.075,.09,.105);
 frag=vec4(mix(rgb,bg,smoothstep(.992,1.005,r2)),1.);
}'''

def main():
    p=argparse.ArgumentParser();p.add_argument('--out',default='fabric_comparison.png');args=p.parse_args()
    pr=gl('glCreateProgram',U)();attach=gl('glAttachShader',None,U,U)
    attach(pr,shader(0x8B31,VERT));attach(pr,shader(0x8B30,FRAG));gl('glLinkProgram',None,U)(pr)
    status=I();gl('glGetProgramiv',None,U,U,P)(pr,0x8B82,C.byref(status));check(status.value,'fabric link')
    gl('glUseProgram',None,U)(pr);loc=lambda name:gl('glGetUniformLocation',I,U,C.c_char_p)(pr,name.encode())
    W,H=480,320;target=make_tex(W,H,None,mips=False);fbo=U();gl('glGenFramebuffers',None,I,P)(1,C.byref(fbo));gl('glBindFramebuffer',None,U,U)(0x8D40,fbo.value)
    gl('glFramebufferTexture2D',None,U,U,U,U,I)(0x8D40,0x8CE0,0x0DE1,target.value,0);check(gl('glCheckFramebufferStatus',U,U)(0x8D40)==0x8CD5,'fabric FBO')
    gl('glViewport',None,I,I,I,I)(0,0,W,H);gl('glUniform2f',None,I,F,F)(loc('uSize'),W,H)
    def render(material,blend,rotation=0.):
        gl('glUniform1i',None,I,I)(loc('uFabric'),material);gl('glUniform1f',None,I,F)(loc('uBlend'),blend);gl('glUniform1f',None,I,F)(loc('uRotation'),rotation)
        start=time.perf_counter();gl('glDrawArrays',None,U,I,I)(4,0,3)
        buf=C.create_string_buffer(W*H*4);gl('glReadPixels',None,I,I,I,I,U,U,P)(0,0,W,H,0x1908,0x1401,buf);noerr('fabric readback')
        return np.frombuffer(buf.raw,np.uint8).reshape(H,W,4)[::-1,:,:3].copy(),(time.perf_counter()-start)*1000
    canvas=Image.new('RGB',(W*3,H*2+116),'#182126');draw=ImageDraw.Draw(canvas)
    font=ImageFont.truetype('DejaVuSans.ttf',25);small=ImageFont.truetype('DejaVuSans.ttf',18)
    names=['Burgundy velvet','Natural linen','Jade silk'];yy,xx=np.mgrid[0:H,0:W];mask=((2*(xx+.5)-W)/H/.84)**2+((2*(yy+.5)-H)/H/.84)**2<.98
    for i,name in enumerate(names):
        draw.text((i*W+16,10),name,font=font,fill='white')
        base,_=render(i,0);new,_=render(i,1);rot0,_=render(i,0,1.5707963);rot1,_=render(i,1,1.5707963)
        check(np.max(np.abs(base.astype(int)-rot0.astype(int)))<=1,'isotropic rotation tolerance')
        check(np.any(base[mask]!=new[mask]),'no visible material change')
        if i==2:check(np.mean(np.abs(new[mask].astype(float)-rot1[mask]))>1,'silk directional response')
        times=[]
        for blend in (0,1):
            render(i,blend);times.append(np.median([render(i,blend)[1] for _ in range(12)]))
        delta=np.mean(np.abs(base[mask].astype(float)-new[mask]));print(f'{name}: mean RGB change {delta:.3f}; clipped upgraded channels {(new[mask]==255).mean()*100:.3f}%; draw/read median {times[0]:.3f}/{times[1]:.3f} ms')
        if i==2:print(f'Silk 90-degree rotation mean RGB change {np.mean(np.abs(new[mask].astype(float)-rot1[mask])):.3f}')
        canvas.paste(Image.fromarray(base),(i*W,48));canvas.paste(Image.fromarray(new),(i*W,H+86))
        draw.text((i*W+16,H+51),'A  Isotropic GGX',font=small,fill='white')
        draw.text((i*W+16,2*H+89),['B  Fibre sheen','B  Filtered weave + sheen','B  Directional silk highlight'][i],font=small,fill='white')
    canvas.save(args.out);print('PASS: compiled, visible response for all fabrics, isotropic rotation invariant within 1 LSB, silk directional response.')
if __name__=='__main__':main()
