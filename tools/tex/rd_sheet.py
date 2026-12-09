#!/usr/bin/env python3
"""R5 offline candidate tiles. Python 3, Pillow, NumPy, SciPy. Never edits inputs."""
import argparse, base64, io, json, re, time
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from height_despeckle import despeckle

CLASSES={ # class: relief metres (maximum), roughness, joint mode
 'paving':(.018,.86,'mortar'),'brick':(.010,.82,'mortar'),'cobbles':(.024,.85,'mortar'),
 'plaster':(.003,.92,'micro'),'planks':(.003,.72,'linear'),'roof':(.008,.82,'linear'),
 'zellige':(.002,.35,'flat'),'marble':(.0003,.23,'flat'),'carpet':(.001,.95,'micro')}
ROOT=Path(__file__).resolve().parents[2]
PAT=re.compile(r'''(?:^|[\s,{])["']?(\w+)["']?\s*:\s*["'`](data:image/[a-z]+;base64,[A-Za-z0-9+/=]+)''')
def rgb(im):
 if im.mode=='RGBA' and im.getextrema()[3][0]<255:raise ValueError('cut-out/raw alpha is out of scope')
 return np.asarray(im.convert('RGB'),dtype=np.float32)/255

def linear(a):return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
def srgb(a):
 a=np.clip(a,0,1);return np.where(a<=.0031308,12.92*a,1.055*a**(1/2.4)-.055)
def lum(a):return a@np.array([.2126,.7152,.0722],np.float32)
def image(a):return Image.fromarray(np.rint(np.clip(a,0,1)*255).astype(np.uint8))
def smooth(a,b,x):
 t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)

def split3(im,inset=3):
 a=rgb(im);L=lum(a);h,w=L.shape
 def runs(v):
  sd=v.std(0);mu=v.mean(0);n=len(sd);out=[]
  for c in (n//3,2*n//3):
   rad=max(3,round(n*.035));lo=max(1,c-rad);hi=min(n-1,c+rad)
   # Prefer very uniform bright gutters, not uniform dark material features.
   score=sd[lo:hi]+.25*(1-mu[lo:hi]);i=lo+int(np.argmin(score))
   if sd[i]>.045 or mu[i]<.85:raise ValueError('ambiguous gutter: provide explicit boxes')
   j=k=i
   while j>lo and sd[j-1]<.05 and mu[j-1]>.85:j-=1
   while k+1<hi and sd[k+1]<.05 and mu[k+1]>.85:k+=1
   out.append((j,k+1))
  return [(0,out[0][0]),(out[0][1],out[1][0]),(out[1][1],n)]
 xs,ys=runs(L),runs(L.T)
 return [(x0+inset,y0+inset,x1-inset,y1-inset) for y0,y1 in ys for x0,x1 in xs]

def heal(a):
 # Detect narrow anomalous boundary rows by median linear-light difference.
 a=a.copy();counts=[]
 for axis in (0,1):
  b=np.moveaxis(a,axis,0);n=len(b);p=lum(b).mean(1);ref=max(5,min(12,n//8));depth=[]
  for q in (p,p[::-1]):
   mid=np.median(q[ref:3*ref]);noise=max(.025,4*np.median(np.abs(np.diff(q[ref:3*ref]))))
   k=0
   while k<min(8,ref) and abs(q[k]-mid)>noise:k+=1
   depth.append(k)
  l,r=depth
  if l+r:
   # Interpolate only the detected damaged strip (not the quilting seam).
   start,end=b[n-r-1].copy(),b[l].copy();ids=list(range(n-r,n))+list(range(l))
   for i,j in enumerate(ids):t=(i+1)/(len(ids)+1);b[j]=start*(1-t)+end*t
  counts.append(l+r)
 return a,counts

def delight(a,strength=.65):
 # Robust low-order log-luminance fit on block medians. Limit gain to avoid whitening material.
 h,w=a.shape[:2];L=np.log(np.maximum(lum(a),.015));ys,xs=np.mgrid[-1:1:complex(h),-1:1:complex(w)]
 basis=np.stack([np.ones_like(xs),xs,ys,xs*ys,xs*xs,ys*ys],-1)
 by,bx=np.array_split(np.arange(h),12),np.array_split(np.arange(w),12)
 X=np.array([basis[y[len(y)//2],x[len(x)//2]] for y in by for x in bx]);Y=np.array([np.median(L[np.ix_(y,x)]) for y in by for x in bx]);wt=np.ones(len(Y))
 for _ in range(5):
  beta=np.linalg.lstsq(X*wt[:,None],Y*wt,rcond=None)[0];e=Y-X@beta;s=max(.025,1.4826*np.median(abs(e-np.median(e))));wt=np.sqrt(np.minimum(1,1.5*s/np.maximum(abs(e),1e-8)))
 fit=basis@beta;gain=np.exp(np.clip(-strength*(fit-np.median(fit)),-.35,.35));b=a*gain[...,None]
 return np.clip(b*lum(a).mean()/max(lum(b).mean(),1e-6),0,1)

def cut(cost):
 # Minimum-error boundary cut; endpoints fixed to centre so perpendicular wrap is consistent.
 h,w=cost.shape;d=np.full(w,np.inf);d[w//2]=cost[0,w//2];prev=np.empty((h,w),np.int16)
 for y in range(1,h):
  q=np.stack([np.r_[np.inf,d[:-1]],d,np.r_[d[1:],np.inf]])
  k=q.argmin(0);prev[y]=np.arange(w)+k-1;d=cost[y]+q[k,np.arange(w)]
 p=np.empty(h,int);p[-1]=w//2
 for y in range(h-1,0,-1):p[y-1]=prev[y,p[y]]
 return p

def seam(a):
 # A single hard source choice, no broad crossfade. Find coherent interior strip then quilt both edges.
 a=a.copy();changes=[]
 for axis in (1,0):
  b=np.moveaxis(a,axis,1);h,w=b.shape[:2];band=max(8,w//9);edge=band//2;end=band
  old=float(abs(b[:,0]-b[:,-1]).mean());internal=float(abs(np.diff(b,axis=1)).mean())
  if old<=max(.012,internal*1.3):changes.append(False);continue
  best=None
  for shift in range(w//4,3*w//4+1,max(1,w//48)):
   c=np.roll(b,shift,axis=1);err=float(((b[:,edge:end]-c[:,edge:end])**2).mean()+((b[:,-end:-edge]-c[:,-end:-edge])**2).mean())
   if best is None or err<best[0]:best=(err,c)
  c=best[1];mask=np.zeros((h,w),bool);mask[:,:edge]=True;mask[:,-edge:]=True
  for rev in (False,True):
   x=b[:,::-1] if rev else b;y=c[:,::-1] if rev else c;m=mask[:,::-1] if rev else mask
   p=cut(((x[:,edge:end]-y[:,edge:end])**2).mean(2))+edge
   m[:,:end]=np.arange(end)[None,:]<p[:,None]
  candidate=np.where(mask[...,None],c,b)
  # Preserve an already good orthogonal boundary; reject cuts that increase aggregate wrap error.
  def err(t):return abs(t[:,0]-t[:,-1]).mean()+abs(t[0]-t[-1]).mean()
  ok=err(candidate)<err(b)
  if ok:b[:]=candidate
  changes.append(bool(ok))
 return a,changes

def relief(a,kind,polarity="dark",clean=True):
 depth,r,mode=CLASSES[kind];L=lum(a);fine=nd.gaussian_filter(L,1,mode='wrap');local=nd.gaussian_filter(L,8,mode='wrap');v=fine-local
 detail=np.clip(v/max(.025,3*v.std()),-1,1);confidence='micro only; art review'
 if mode=='mortar':
  # Dark, narrow local valleys; contrast & area gate, not physical reconstruction.
  if polarity not in ('dark','bright'):raise ValueError('polarity must be dark or bright')
  sign=1 if polarity=='dark' else -1;f=sign*fine
  valley=np.maximum(0,nd.maximum_filter(f,size=9,mode='wrap')-f);m=smooth(.035,.14,valley)*smooth(.012,.075,-sign*v);removed=0
  if clean:
   m,bad,stats=despeckle(m);removed=stats['removed_components']
  coverage=float((m>.5).mean())
  if .015<=coverage<=.40:
   H=.85-.70*nd.gaussian_filter(m,.8,mode='wrap')+.06*detail;confidence=f'candidate joints; {removed} isolated pits removed; verify against albedo'
  else:H=.72+.06*detail;confidence='joint confidence low: shallow micro only'
 elif mode=='linear':
  # Identify straight joint troughs by the strongest row/column average contrast.
  p=[v.mean(0),v.mean(1)];axis=int(np.argmax([q.std() for q in p]));q=p[axis];j=smooth(.012,.06,-q)
  if q.std()>.009 and .01<(j>.5).mean()<.30:
   H=.85-.60*(j[None,:] if axis==0 else j[:,None])+.08*detail;confidence='candidate straight joints; verify direction'
  else:H=.72+.06*detail;confidence='joint confidence low: shallow micro only'
 elif mode=='flat':H=np.full_like(L,.8);confidence='flat; avoid treating coloured patterns as depth';depth=0
 else:H=.75+.18*detail
 R=np.clip(r-.045*detail,.08,.98) if mode!='flat' else np.full_like(L,r)
 return np.clip(H,0,1),R,depth,confidence

def metrics(a):
 L=lum(a);g=float((nd.gaussian_filter(L,max(2,len(L)/10),mode='wrap').std()/max(L.mean(),1e-6)))
 seam=float((abs(a[:,0]-a[:,-1]).mean()+abs(a[0]-a[-1]).mean())/2)
 sharp=float((abs(np.diff(a,axis=0)).mean()+abs(np.diff(a,axis=1)).mean())/2)
 q=L-nd.gaussian_filter(L,8,mode='wrap');q-=q.mean();ac=np.fft.ifft2(abs(np.fft.fft2(q))**2).real
 yy,xx=np.indices(ac.shape);d=np.hypot(np.minimum(yy,len(L)-yy),np.minimum(xx,L.shape[1]-xx));mask=(d>=12)&(d<=min(L.shape)/2)
 return {'seam':seam,'low_frequency_cv':g,'gradient':sharp,'internal_repeat':float(ac[mask].max()/ac[0,0]) if ac[0,0]>1e-9 and mask.any() else 0.0}

def process(im,kind,size=512,strength=.65,polarity="dark",clean=True):
 if size<64 or size>1024 or size & (size-1):raise ValueError("size must be power of two 64..1024")
 if kind not in CLASSES:raise ValueError('unknown material class '+kind)
 before=linear(rgb(im.resize((size,size),Image.Resampling.LANCZOS)));a,edges=heal(before);a=delight(a,strength);a,cuts=seam(a);H,R,d,confidence=relief(a,kind,polarity,clean)
 return srgb(before),srgb(a),H,R,{'class':kind,'polarity':polarity,'before':metrics(before),'after':metrics(a),'edge_rows_cols':edges,'quilt_xy':cuts,'depth_m_max':d,'height_convention':'1=top; linear','confidence':confidence}

def uri(im,lossless=False):
 b=io.BytesIO();im.save(b,'WEBP',lossless=lossless,quality=84,method=4);return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
def load_entry(e,root):
 f=root/e['file']
 if 'key' in e:
  urls=dict(PAT.findall(f.read_text()));im=Image.open(io.BytesIO(base64.b64decode(urls[e['key']].split(',')[1])))
 else:im=Image.open(f)
 if 'cell' in e:im=im.crop(split3(im,e.get('inset',3))[e['cell']])
 if 'box' in e:im=im.crop(e['box'])
 return im

def run(spec,out,root):
 out.mkdir(parents=True,exist_ok=True);data={};report={};sheet=Image.new('RGB',(840,len(spec['tiles'])*240),'#20272c');draw=ImageDraw.Draw(sheet)
 for i,e in enumerate(spec['tiles']):
  t=time.perf_counter();name=e['name'];im=load_entry(e,root);a,b,h,r,info=process(im,e['class'],e.get('size',512),e.get('strength',.65),e.get('polarity','dark'),e.get('despeckle',True))
  data[name]=uri(image(b));data[name+'H']=uri(image(h).convert('RGB'),True);data[name+'R']=uri(image(r).convert('RGB'),True)
  info['decoded_after']=metrics(linear(rgb(Image.open(io.BytesIO(base64.b64decode(data[name].split(',')[1]))))))
  info['seconds']=round(time.perf_counter()-t,3);info['encoded_bytes']=sum(len(base64.b64decode(data[k].split(',')[1])) for k in [name,name+'H',name+'R']);report[name]=info
  y=i*240;draw.text((8,y+4),name+' / '+e['class']+'  |  '+info['confidence'],fill='white')
  for j,(label,arr) in enumerate([('Before 2x2',np.tile(a,(2,2,1))),('After 2x2',np.tile(b,(2,2,1))),('Height',h),('Roughness',r)]):
   thumb=image(arr).convert('RGB').resize((196,196));sheet.paste(thumb,(j*210+4,y+38));draw.text((j*210+8,y+21),label,fill='white')
  image(b).save(out/(name+'_color.png'));image(h).save(out/(name+'_height.png'));image(r).save(out/(name+'_rough.png'))
 var=spec.get('var','RD_TEXP');assert re.fullmatch(r'[A-Za-z_$][\w$]*',var)
 (out/'candidate_tex_data.js').write_text('const '+var+' = '+json.dumps(data,indent=2)+';\n');(out/'metrics.json').write_text(json.dumps(report,indent=2));sheet.save(out/'comparison.png');return report

def main():
 p=argparse.ArgumentParser();p.add_argument('spec',type=Path);p.add_argument('--out',type=Path,required=True);p.add_argument('--root',type=Path,default=ROOT);a=p.parse_args();print(json.dumps(run(json.loads(a.spec.read_text()),a.out,a.root),indent=2))
if __name__=='__main__':main()
