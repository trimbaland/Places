"""Exact lossless EXR round-trip, plus UV chart coverage/overlap checks and previews."""
import pathlib,sys,json, numpy as np, OpenEXR, Imath
from PIL import Image,ImageDraw
p=pathlib.Path(sys.argv[1]);r=json.loads((p/'bake_report.json').read_text());n=r['resolution']
u=json.loads((p/'uv2_contract.json').read_text())
# Rasterize each triangle separately with pixel-centre coverage; skip shared edges using a strict interior test.
coverage=np.zeros((n,n),np.uint16)
for e in u['corners']:
 t=np.array(e['uv2_corners'],np.float64)*n;t[:,1]=n-t[:,1]
 lo=np.maximum(np.floor(t.min(axis=0)).astype(int),0);hi=np.minimum(np.ceil(t.max(axis=0)).astype(int),n)
 if np.any(hi<=lo):continue
 x,y=np.meshgrid(np.arange(lo[0],hi[0])+.5,np.arange(lo[1],hi[1])+.5)
 a,b,c=t;v=b-a;w=c-a;det=v[0]*w[1]-v[1]*w[0]
 if abs(det)<1e-10:raise ValueError('Degenerate UV triangle')
 xx=x-a[0];yy=y-a[1];s=(xx*w[1]-yy*w[0])/det;z=(v[0]*yy-v[1]*xx)/det
 coverage[lo[1]:hi[1],lo[0]:hi[0]]+=((s>1e-7)&(z>1e-7)&(s+z<1-1e-7))
r['uv_coverage_fraction']=float((coverage>0).mean());r['overlapping_interior_pixels']=int((coverage>1).sum())
Image.fromarray(np.where(coverage>1,255,np.where(coverage>0,110,0)).astype(np.uint8)).save(p/'uv_coverage.png')
assert r['uv_coverage_fraction']>0 and r['overlapping_interior_pixels']==0,r
for group,stats in r['groups'].items():
 a=np.load(p/(group+'.npy'),allow_pickle=False);assert a.shape==(n,n,3) and a.dtype==np.float32 and np.isfinite(a).all()
 h=OpenEXR.Header(n,n);pt=Imath.PixelType(Imath.PixelType.FLOAT);h['channels']={k:Imath.Channel(pt) for k in 'RGB'};h['compression']=Imath.Compression(Imath.Compression.ZIP_COMPRESSION)
 path=str(p/(group+'.exr'));f=OpenEXR.OutputFile(path,h);f.writePixels({k:a[:,:,i].copy().tobytes() for i,k in enumerate('RGB')});f.close()
 f=OpenEXR.InputFile(path);b=np.stack([np.frombuffer(f.channel(k,pt),np.float32).reshape(n,n) for k in 'RGB'],-1);f.close();assert np.array_equal(a,b)
 stats['max_abs_error']=float(np.max(np.abs(a-b)))
 # Diagnostic preview only, fixed exposure with simple Reinhard mapping.
 rgb=np.clip((np.maximum(a,0)/(1+np.maximum(a,0)))**(1/2.2)*255,0,255).astype(np.uint8)
 Image.fromarray(rgb).save(p/(group+'_preview.png'))
(p/'bake_report.json').write_text(json.dumps(r,indent=2));print(json.dumps(r,indent=2),flush=True)
