#!/usr/bin/env python3
"""Standalone metal swatches; Python, NumPy, Pillow, Mesa EGL/GL.
Run from repo root: python3 tools/metal_gl.py --out /tmp/metal.png
Synthetic direct-light BRDF, not Places integration or hardware benchmark.
"""
import argparse,time
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from roughness_gl_test import C,I,U,P,F,gl,shader,make_tex,check,noerr

VERT='''#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}'''
FRAG='''#version 300 es
precision highp float;
uniform vec2 uSize;uniform int uMetal;uniform float uBlend,uRotation;
out vec4 frag;
const float PI=3.14159265;
float sat(float x){return clamp(x,0.,1.);}
float maskA(vec3 w,vec3 n,vec3 t,vec3 b,vec2 a){
 float z=max(dot(n,w),.001);vec2 q=vec2(dot(t,w),dot(b,w))*a;
 return .5*(sqrt(1.+dot(q,q)/(z*z))-1.);
}
vec3 lobe(vec3 n,vec3 t,vec3 b,vec3 v,vec3 l,vec3 f0,vec2 a,float metal){
 float nl=sat(dot(n,l)),nv=max(dot(n,v),.001);
 vec3 h=normalize(v+l);float nh=sat(dot(n,h)),vh=sat(dot(v,h));
 vec2 q=vec2(dot(t,h),dot(b,h))/a;
 float d=1./(PI*a.x*a.y*pow(dot(q,q)+nh*nh,2.));
 float g=1./(1.+maskA(v,n,t,b,a)+maskA(l,n,t,b,a));
 vec3 f=f0+(1.-f0)*pow(1.-vh,5.);
 return nl*(d*g*f/max(4.*nl*nv,.001)+(1.-metal)*(1.-f)*vec3(.15,.09,.035)/PI);
}
void main(){
 vec2 p=(2.*gl_FragCoord.xy-uSize)/uSize.y/.84;
 float r2=dot(p,p);vec3 n=normalize(vec3(p,sqrt(max(1.-r2,.00001)))),v=vec3(0.,0.,1.);
 vec3 t=normalize(vec3(n.z,0.,-n.x)+vec3(.00001,0.,0.)),b=normalize(cross(n,t));
 vec3 tr=cos(uRotation)*t+sin(uRotation)*b;b=normalize(cross(n,tr));t=tr;
 vec2 uv=vec2(atan(n.x,n.z),asin(clamp(n.y,-.9999,.9999)))*.3183099;
 float broad=.50+.23*sin(uv.x*23.+sin(uv.y*17.))+.18*cos(uv.y*29.-uv.x*7.);
 float grain=uv.y*180.+sin(uv.x*12.)*.4;
 float fade=1.-smoothstep(.25,.7,fwidth(grain));
 float stripe=cos(2.*PI*grain)*fade;
 vec3 base;float rough;vec2 a;float coat=0.,metal=1.;
 if(uMetal==0){base=vec3(.68,.39,.13);rough=.43;
  coat=uBlend*smoothstep(.47,.82,broad)*.65;
  a=vec2(mix(rough*rough,.13+.25*broad,uBlend));}
 else if(uMetal==1){base=vec3(.82,.56,.22);rough=.34;
  a=mix(vec2(rough*rough),vec2(.095,.30),uBlend)*(1.+uBlend*.10*stripe);}
 else{base=vec3(.90,.92,.94);rough=.27;
  a=vec2(mix(rough*rough,.035+.07*broad,uBlend));}
 metal=1.-coat;vec3 f0=mix(base,vec3(.04),coat);a=max(a,vec2(.025));
 vec3 l1=normalize(vec3(-.50,.58,.72)),l2=normalize(vec3(.83,.10,.46)),l3=normalize(vec3(.0,-.8,.6));
 // Same three broad-direction light proxies and constant ambient in all variants.
 vec3 rgb=f0*.10+lobe(n,t,b,v,l1,f0,a,metal)*1.45+lobe(n,t,b,v,l2,f0,a,metal)*.95+lobe(n,t,b,v,l3,f0,a,metal)*.28;
 rgb=pow(rgb/(1.+rgb),vec3(1./2.2));
 frag=vec4(mix(rgb,vec3(.075,.09,.105),smoothstep(.992,1.005,r2)),1.);
}'''

def main():
 p=argparse.ArgumentParser();p.add_argument('--out',default='metal_comparison.png');args=p.parse_args()
 pr=gl('glCreateProgram',U)();attach=gl('glAttachShader',None,U,U)
 attach(pr,shader(0x8B31,VERT));attach(pr,shader(0x8B30,FRAG));gl('glLinkProgram',None,U)(pr)
 status=I();gl('glGetProgramiv',None,U,U,P)(pr,0x8B82,C.byref(status));check(status.value,'metal link')
 gl('glUseProgram',None,U)(pr);loc=lambda n:gl('glGetUniformLocation',I,U,C.c_char_p)(pr,n.encode())
 W,H=480,320;target=make_tex(W,H,None,mips=False);fbo=U();gl('glGenFramebuffers',None,I,P)(1,C.byref(fbo));gl('glBindFramebuffer',None,U,U)(0x8D40,fbo.value)
 gl('glFramebufferTexture2D',None,U,U,U,U,I)(0x8D40,0x8CE0,0x0DE1,target.value,0);check(gl('glCheckFramebufferStatus',U,U)(0x8D40)==0x8CD5,'metal FBO')
 gl('glViewport',None,I,I,I,I)(0,0,W,H);gl('glUniform2f',None,I,F,F)(loc('uSize'),W,H)
 def render(m,blend,rot=0.):
  gl('glUniform1i',None,I,I)(loc('uMetal'),m);gl('glUniform1f',None,I,F)(loc('uBlend'),blend);gl('glUniform1f',None,I,F)(loc('uRotation'),rot)
  start=time.perf_counter();gl('glDrawArrays',None,U,I,I)(4,0,3)
  buf=C.create_string_buffer(W*H*4);gl('glReadPixels',None,I,I,I,I,U,U,P)(0,0,W,H,0x1908,0x1401,buf);noerr('metal readback')
  return np.frombuffer(buf.raw,np.uint8).reshape(H,W,4)[::-1,:,:3].copy(),(time.perf_counter()-start)*1000
 canvas=Image.new('RGB',(W*3,H*2+116),'#182126');draw=ImageDraw.Draw(canvas)
 font=ImageFont.truetype('DejaVuSans.ttf',25);small=ImageFont.truetype('DejaVuSans.ttf',18)
 yy,xx=np.mgrid[0:H,0:W];mask=((2*(xx+.5)-W)/H/.84)**2+((2*(yy+.5)-H)/H/.84)**2<.98
 for i,name in enumerate(['Antique brass','Brushed gold','Polished silver']):
  base,_=render(i,0);new,_=render(i,1);rot0,_=render(i,0,np.pi/2);rot1,_=render(i,1,np.pi/2)
  check(np.max(np.abs(base.astype(int)-rot0.astype(int)))<=1,'isotropic rotation tolerance')
  diff=np.abs(base[mask].astype(float)-new[mask]).mean();check(diff>0,'no response')
  rotation=np.abs(new[mask].astype(float)-rot1[mask]).mean()
  if i==1:check(rotation>1,'brushed direction missing')
  times=[]
  for blend in (0,1):
   render(i,blend);times.append(np.median([render(i,blend)[1] for _ in range(12)]))
  print(f'{name}: RGB change {diff:.3f}, rotation {rotation:.3f}, median draw/read {times[0]:.3f}/{times[1]:.3f} ms')
  draw.text((i*W+16,10),name,font=font,fill='white');canvas.paste(Image.fromarray(base),(i*W,48));canvas.paste(Image.fromarray(new),(i*W,H+86))
  draw.text((i*W+16,H+51),'A  Uniform isotropic metal',font=small,fill='white')
  draw.text((i*W+16,2*H+89),['B  Patina + roughness','B  Directional brushing','B  Variable polish'][i],font=small,fill='white')
 canvas.save(args.out);print('PASS: compiled, rotation control and brushed response; all three variants differ from baseline.')
if __name__=='__main__':main()
