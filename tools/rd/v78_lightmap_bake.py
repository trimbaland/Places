#!/usr/bin/env python3
"""Offline Exeter lightmap pilot: real exported mesh, xatlas, Embree rays.
First bounce is diffuse only with approximate material-average albedo and
authored direct lights, not a calibrated full path trace. AO separate.
"""
import base64,json,sys,time
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
import trimesh,xatlas
from trimesh.ray.ray_pyembree import RayMeshIntersector

def enc(a):return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def dec(a,dt,n):return np.frombuffer(base64.b64decode(a),dtype=dt).reshape(-1,n).copy()
def norm(a):return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
def prepare(doc):
 meshes=[];sc=trimesh.Scene();vertices=[];faces=[];albedo=[];off=0
 for m in doc['meshes']:
  p=dec(m['position'],'<f4',3);n=dec(m['normal'],'<f4',3);uv=dec(m['uv'],'<f4',2);f=dec(m['indices'],'<u4',3)
  assert len(p)==len(n)==len(uv)==m['count'] and f.max()<len(p)
  assert np.isfinite(p).all() and np.isfinite(n).all()
  # Use material-mean albedo, and vertex colours when provided.
  color=np.broadcast_to(np.array(m['rgb'],np.float32),(len(p),3)).copy()
  if m['color']:color*=dec(m['color'],'<f4',3)
  color=np.clip(color,0,.96)
  g=trimesh.Trimesh(vertices=p,faces=f,vertex_normals=n,process=False)
  # GLB keeps world coordinates and original UVs; material-average albedo only.
  srgb=np.where(color<=.0031308,color*12.92,1.055*color**(1/2.4)-.055)
  rgba=np.column_stack([np.round(srgb*255).astype('uint8'),np.full(len(p),255,np.uint8)])
  g.visual=trimesh.visual.ColorVisuals(mesh=g,vertex_colors=rgba)
  # The original UV arrays remain in the JSON export. GLB uses vertex colors.
  sc.add_geometry(g,geom_name=m['name'],node_name=m['name'])
  meshes.append(dict(meta=m,p=p,n=n,uv=uv,f=f,albedo=color))
  vertices.append(p);faces.append(f.astype(np.int64)+off);albedo.append(color[f].mean(1));off+=len(p)
 return meshes,sc,np.concatenate(vertices),np.concatenate(faces),np.concatenate(albedo)

def atlas_mesh(meshes,res=512):
 a=xatlas.Atlas();receivers=[m for m in meshes if m['meta']['receiver']]
 for m in receivers:a.add_mesh(m['p'],m['f'])
 pack=xatlas.PackOptions();pack.resolution=res;pack.padding=4;pack.bilinear=True
 a.generate(pack_options=pack)
 W,H=int(a.width),int(a.height)
 assert 0<W<=1024 and 0<H<=1024,('atlas dimensions',W,H)
 assert getattr(a,'atlas_count',1)==1,'multi-atlas unsupported in pilot'
 remaps=[]
 for i,m in enumerate(receivers):
  vm,idx,uv=a[i];vm=np.asarray(vm,dtype=np.uint32);idx=np.asarray(idx,dtype=np.uint32).reshape(-1,3);uv=np.asarray(uv,dtype=np.float32)
  assert len(idx)==len(m['f']) and vm.max()<len(m['p']) and idx.max()<len(vm)
  # Keep topology and winding; xatlas must preserve face order for this pilot.
  assert np.array_equal(vm[idx],m['f']),('xatlas remap topology',m['meta']['name'])
  assert np.isfinite(uv).all() and uv.min()>=-1e-5 and uv.max()<=1.00001
  remaps.append(dict(m=m,vm=vm,idx=idx,uv=uv))
 return W,H,remaps

def raster(W,H,maps):
 pos=np.zeros((H,W,3),np.float32);nor=pos.copy();occupied=np.zeros((H,W),bool);overlaps=0
 for q in maps:
  m=q['m'];uv=q['uv']*np.array([W,H]);p=m['p'][q['vm']];n=m['n'][q['vm']]
  for ix in q['idx']:
   a,b,c=uv[ix];e=b-a;f=c-a;det=e[0]*f[1]-e[1]*f[0]
   if abs(det)<1e-8:continue
   x0=max(0,int(np.floor(min(a[0],b[0],c[0]))));x1=min(W,int(np.ceil(max(a[0],b[0],c[0]))))
   y0=max(0,int(np.floor(min(a[1],b[1],c[1]))));y1=min(H,int(np.ceil(max(a[1],b[1],c[1]))))
   if x1<=x0 or y1<=y0:continue
   y,x=np.mgrid[y0:y1,x0:x1];u=x+.5-a[0];v=y+.5-a[1]
   s=(u*f[1]-v*f[0])/det;t=(v*e[0]-u*e[1])/det
   inside=(s>=-1e-7)&(t>=-1e-7)&(s+t<=1+1e-7)
   yy=y[inside];xx=x[inside];ss=s[inside,None];tt=t[inside,None]
   # Shared triangle boundaries can hit same texel. Count different-position overlap only.
   pp=p[ix[0]]+ss*(p[ix[1]]-p[ix[0]])+tt*(p[ix[2]]-p[ix[0]])
   nn=norm(n[ix[0]]+ss*(n[ix[1]]-n[ix[0]])+tt*(n[ix[2]]-n[ix[0]]))
   overlaps+=int(np.sum(occupied[yy,xx] & (np.linalg.norm(pos[yy,xx]-pp,axis=1)>.01)))
   pos[yy,xx]=pp;nor[yy,xx]=nn;occupied[yy,xx]=True
 assert occupied.any() and overlaps==0,('overlap',overlaps)
 return pos,nor,occupied

def hit(ray,o,d):
 loc,idx,tri=ray.intersects_location(o,d,multiple_hits=False)
 dist=np.full(len(o),np.inf);face=np.full(len(o),-1,np.int64);pt=np.zeros_like(o)
 dist[idx]=np.linalg.norm(loc-o[idx],axis=1);face[idx]=tri;pt[idx]=loc
 return dist,face,pt

def direct(ray,p,n,lights):
 out=np.zeros_like(p)
 for l in lights:
  if l['type']=='point':
   delta=np.asarray(l['position'])-p;dist=np.linalg.norm(delta,axis=1);d=norm(delta)
   cutoff=l['distance'];decay=l['decay']
   if l['physicallyCorrect']:
    att=1/np.maximum(dist**max(decay,0),.01)
    if cutoff:att*=np.maximum(0,1-(dist/cutoff)**4)**2
   else:
    att=np.maximum(0,1-dist/cutoff)**decay if cutoff>0 and decay>0 else np.ones(len(p))
   maxdist=dist
  else:
   d=np.broadcast_to(np.asarray(l['direction']),p.shape);att=np.ones(len(p));maxdist=np.full(len(p),1e6)
  cosine=np.maximum(0,np.sum(n*d,1));ok=(cosine>1e-5)&(att>1e-7)
  if not ok.any():continue
  dd,_,_=hit(ray,p[ok]+n[ok]*.003,d[ok]);vis=dd>=maxdist[ok]-.005
  out[ok]+=np.asarray(l['color'])*(l['intensity']*att[ok]*cosine[ok]*vis/np.pi)[:,None]
 return out

def trace(p,n,ray,face_n,albedo,states,samples=16):
 count=len(p);ao=np.zeros(count,np.float32);bounce=np.zeros((2,count,3),np.float32)
 # Low-discrepancy cosine hemisphere with deterministic per-texel rotations.
 for start in range(0,count,8192):
  end=min(count,start+8192);pp=p[start:end];nn=n[start:end];axis=np.tile([0.,1.,0.],(len(pp),1));axis[np.abs(nn[:,1])>.95]=[1.,0.,0.]
  u=norm(np.cross(axis,nn));v=np.cross(nn,u)
  angle=np.mod(np.arange(start,end)*.61803398875,1)*2*np.pi
  for k in range(samples):
   rad=np.sqrt((k+.5)/samples);phi=angle+k*2.39996323
   d=u*(rad*np.cos(phi))[:,None]+v*(rad*np.sin(phi))[:,None]+nn*np.sqrt(1-rad*rad)
   dist,ix,loc=hit(ray,pp+nn*.003,d)
   ao[start:end]+=np.clip(dist/.65,0,1)/samples
   valid=ix>=0
   if not valid.any():continue
   ii=np.flatnonzero(valid);h=ix[ii];hn=face_n[h];front=np.sum(hn*d[ii],1)<-1e-5;ii=ii[front];h=h[front];hn=hn[front]
   if not len(ii):continue
   for st in range(2):
    b=direct(ray,loc[ii],hn,states[st]['lights'])*albedo[h]
    bounce[st,start+ii]+=b/samples
 return ao,bounce

def bake(doc,out):
 t=time.perf_counter();out.mkdir(parents=True,exist_ok=True)
 meshes,sc,p,f,col=prepare(doc);(out/'room.glb').write_bytes(sc.export(file_type='glb'))
 W,H,maps=atlas_mesh(meshes);pos,nor,mask=raster(W,H,maps)
 geo=trimesh.Trimesh(vertices=p,faces=f,process=False)
 ray=RayMeshIntersector(geo);ao,bounce=trace(pos[mask],nor[mask],ray,geo.face_normals,col,doc['states'])
 assert np.isfinite(ao).all() and np.isfinite(bounce).all()
 scale=max(float(np.percentile(bounce,99.9)),.001);clip=float(np.mean(bounce>scale))
 # nearest valid texel padding, no mips in the pilot. UV coordinates use
 # bottom-up raster indexing; DataTexture has flipY=false.
 dist,near=distance_transform_edt(~mask,return_indices=True)
 payload=[]
 for st in range(2):
  a=np.zeros((H,W,4),np.uint8);a[:,:,3]=255
  a[mask,:3]=np.round(np.clip(bounce[st]/scale,0,1)*255).astype(np.uint8)
  a[mask,3]=np.round(ao*255).astype(np.uint8)
  pad=(~mask)&(dist<=4);a[pad]=a[near[0][pad],near[1][pad]]
  payload.append(enc(a));Image.fromarray(a[::-1]).save(out/f'lightmap-{st}.png')
 Image.fromarray(np.where(mask,255,0).astype(np.uint8)[::-1]).save(out/'coverage.png')
 remap=[dict(name=q['m']['meta']['name'],sourceCount=len(q['m']['p']),count=len(q['vm']),vm=enc(q['vm'].astype('<u4')),indices=enc(q['idx'].astype('<u4')),uv=enc(q['uv'].astype('<f4'))) for q in maps]
 stats=dict(bakeSeconds=time.perf_counter()-t,width=W,height=H,receiverMeshes=len(maps),occluderMeshes=len(meshes),triangles=len(f),coveredTexels=int(mask.sum()),aoMean=float(ao.mean()),aoP05=float(np.percentile(ao,5)),bounceMean=[float(x.mean()) for x in bounce],bounceScale=scale,bounceClippedFraction=clip,textureBytes=W*H*8,sourceVertices=sum(x['sourceCount'] for x in remap),remappedVertices=sum(x['count'] for x in remap),skipped=doc['skipped'],albedoWarnings=[m['meta']['name'] for m in meshes if m['meta']['warning']])
 (out/'bake.json').write_text(json.dumps(dict(width=W,height=H,scale=scale,states=payload,remap=remap,stats=stats)))
 (out/'bake-stats.json').write_text(json.dumps(stats,indent=2));print(json.dumps(stats),flush=True)
if __name__=='__main__':bake(json.loads(Path(sys.argv[1]).read_text()),Path(sys.argv[2]))
