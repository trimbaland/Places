"""Synthetic fixtures, never evidence about real Places assets."""
import json,tempfile,time
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from rd_sheet import *

def test(out):
 t=time.perf_counter();out.mkdir(parents=True,exist_ok=True);N=256;y,x=np.mgrid[0:N,0:N];rng=np.random.default_rng(81)
 noise=nd.gaussian_filter(rng.normal(size=(N,N)),1.3,mode='wrap');noise/=noise.std()
 mortar=(np.minimum(y%64,64-y%64)<3)|(np.minimum((x+(y//64%2)*32)%64,64-(x+(y//64%2)*32)%64)<3)
 base=.50+.04*noise+.035*np.sin(x*.07+y*.04);gradient=.68+.58*x/N+.12*y/N
 p=np.clip(np.where(mortar,.24,base)*gradient,0,1);p[:3]=.92;p[:,-3:]=.92
 q=np.clip(np.where(mortar,.83,base)*gradient,0,1)
 plank=.42+.065*noise+.04*np.sin(x*.29+np.sin(y*.025));plank[:,(np.arange(N)%48)<3]*=.53
 marble=.62+.08*noise-.21*np.exp(-((np.sin(x*.035+y*.043+.5*np.sin(y*.044)))/.12)**2)
 weave=.48+.055*np.cos(x*np.pi/3)+.045*np.cos(y*np.pi/3)+.018*noise
 pat=.42+.18*np.sin(x*np.pi/24)*np.sin(y*np.pi/24)
 cases=[('dark_mortar','paving',p,'dark'),('bright_mortar','paving',q,'bright'),('wood','planks',plank,'dark'),('marble','marble',marble,'dark'),('carpet','carpet',weave,'dark'),('zellige','zellige',pat,'dark')]
 tiles=[]
 for name,kind,raw,pol in cases:
  a=np.clip(raw[...,None]*np.array([1.05,.95,.84]),0,1);f=out/(name+'.png');image(srgb(a)).save(f);tiles.append(dict(name=name,file=f.name,**{'class':kind},polarity=pol,size=256))
 spec={'var':'RD_SYNTH','tiles':tiles};(out/'spec.json').write_text(json.dumps(spec));report=run(spec,out/'results',out)
 a=report['dark_mortar'];assert a['after']['seam']<a['before']['seam']*.6,a
 assert a['after']['low_frequency_cv']<a['before']['low_frequency_cv'],a
 for name,raw,pol in [('dark_mortar',np.where(mortar,.24,.55),'dark'),('bright_mortar',np.where(mortar,.83,.55),'bright')]:
  h,r,d,c=relief(np.repeat(raw[...,None],3,2),'paving',pol);assert h[mortar].mean()<h[~mortar].mean()-.12,(name,c,h[mortar].mean(),h[~mortar].mean())
 for k in ('marble','zellige'):
  assert report[k]['depth_m_max']==0;assert np.asarray(Image.open(out/'results'/(k+'_height.png'))).std()==0
 # 3x3 sheet with explicit 6px gutters and 3px inset; reject alpha tiles.
 sheet=Image.new('RGB',(3*80+12,3*80+12),'white');cell=image(srgb(np.repeat(p[...,None],3,2))).resize((80,80))
 for j in range(3):
  for i in range(3):sheet.paste(cell,(i*86,j*86))
 boxes=split3(sheet);assert len(boxes)==9 and all(b[2]>b[0] and b[3]>b[1] for b in boxes)
 for b in boxes:assert max(np.asarray(sheet.crop(b)).mean((0,1)))<245
 try:rgb(Image.new('RGBA',(16,16),(1,2,3,10)));raise AssertionError('accepted alpha')
 except ValueError:pass
 # Exact non-colour data bytes after WebP roundtrip.
 sample=image(np.linspace(0,1,256).reshape(16,16)).convert('RGB');raw=uri(sample,True);assert np.array_equal(np.asarray(sample),np.asarray(Image.open(io.BytesIO(base64.b64decode(raw.split(',')[1])))))
 print(json.dumps(report,indent=2));print('PASS: 6 materials, two mortar polarities, flat safeguards, gutters, alpha guard, lossless map encoding; seconds',round(time.perf_counter()-t,2))
if __name__=='__main__':
 import sys
 test(Path(sys.argv[1]) if len(sys.argv)>1 else Path(tempfile.mkdtemp(prefix='rd-sheet-test-')))
