"""R9 Round 6: fit CC0 geometry to exact Places piece bounds, unwrap UV1 and
derive chart-local metric UV0 oriented down upholstery. No external textures.
Usage: python tools/bake/round6_cc0_model.py REFERENCE OUTPUT EXTRACTED.json ...
"""
import argparse,json,pathlib
from collections import defaultdict
import numpy as np
from round6_model_geometry import Mesh,fit
from round6_atlas import repack_room
from round6_encode import raster
import xatlas
def safe_atlas(meshes,target):
 a=xatlas.Atlas();slots=list(meshes)
 pos={k:np.asarray(meshes[k].p) for k in slots}
 for k in slots:a.add_mesh(pos[k].astype('float32'),np.asarray(meshes[k].f,'uint32'))
 c=xatlas.ChartOptions();c.fix_winding=True;p=xatlas.PackOptions();p.resolution=1016;p.padding=4;p.texels_per_unit=1.15/target;p.bilinear=True;p.max_chart_size=1000
 a.generate(c,p);entries=[]
 for i,k in enumerate(slots):
  vm,ix,uv=a[i];aa,cc=a.get_mesh_vertex_assignment(i);assert np.array_equal(vm[ix],np.asarray(meshes[k].f))
  uv=(uv*np.array([a.width,a.height])+4)/1024
  for t,fi in enumerate(ix):entries.append({'batch':k,'triangle':t,'source_indices':vm[fi].tolist(),'uv2_corners':uv[fi].tolist(),'chart':str(i)+':'+str(cc[fi[0]]),'target_m':target})
 def overlap_charts(page):
  own=np.full((1024,1024),-1,np.int32);bad=set();es=page['corners']
  for i,e in enumerate(es):
   t=np.asarray(e['uv2_corners'])*1024;t[:,1]=1024-t[:,1]
   lo=np.maximum(np.floor(t.min(0)).astype(int),0);hi=np.minimum(np.ceil(t.max(0)).astype(int),1024)
   x,y=np.meshgrid(np.arange(lo[0],hi[0])+.5,np.arange(lo[1],hi[1])+.5)
   aa,bb,cc=t;v=bb-aa;w=cc-aa;d=v[0]*w[1]-v[1]*w[0];xx=x-aa[0];yy=y-aa[1]
   s=(xx*w[1]-yy*w[0])/d;z=(v[0]*yy-v[1]*xx)/d;hit=(s>1e-8)&(z>1e-8)&(s+z<1-1e-8)
   a=own[lo[1]:hi[1],lo[0]:hi[0]];old=np.unique(a[hit&(a>=0)])
   if len(old):
    bad.add(e['chart']);bad.update(es[j]['chart'] for j in old)
   a[hit]=i
  return bad
 for attempt in range(4):
  pages=repack_room('model',entries,pos)
  if len(pages)!=1:raise ValueError(('asset cannot fit single 1024 page',len(pages)))
  pg=pages[0];_,report=raster(pg,pos)
  if not report['overlap_texels']:break
  bad=overlap_charts(pg);print('splitting self-overlapping charts',len(bad),flush=True);entries=pg['corners']
  for e in entries:
   if e['chart'] not in bad:continue
   P=pos[e['batch']][e['source_indices']];v,w=P[1]-P[0],P[2]-P[0];x=np.linalg.norm(v);y=np.dot(v,w)/x;z=np.linalg.norm(np.cross(v,w))/x
   e['uv2_corners']=(np.array([[0,0],[x,0],[y,z]])/target*1.005/1024).tolist()
   e['chart']='fix:'+e['batch']+':'+str(e['triangle'])
 else:raise ValueError('UV overlap remained')
 assert not any(report[k] for k in ('overlap_texels','triangles_cw','degenerate_uv_triangles','padding_conflicting_texels','max_axis_target_violations')),report
 for k in slots:meshes[k].uv1=[None]*len(meshes[k].f)
 for e in pg['corners']:meshes[e['batch']].uv1[e['triangle']]=e['uv2_corners']
 return report
def metric_uv0(M):
 # Use UV1 connected chart boundaries, recovering chart-local metres. This
 # is not globally isometric on curved furniture. Orient +V along vertical
 # except approximately horizontal seat surfaces, where +V points rearward.
 P=np.array(M.p);F=np.array(M.f);V=np.array(M.uv1);par=list(range(len(F)));edge={}
 def find(i):
  while par[i]!=i:par[i]=par[par[i]];i=par[i]
  return i
 for i in range(len(F)):
  for a,b in [(0,1),(1,2),(2,0)]:
   key=tuple(sorted((tuple(np.round(V[i,a],7)),tuple(np.round(V[i,b],7)))))
   if key in edge:par[find(i)]=find(edge[key])
   else:edge[key]=i
 charts=defaultdict(list)
 for i in range(len(F)):charts[find(i)].append(i)
 U=np.empty_like(V);stats=[]
 for faces in charts.values():
  v=V[faces];p=P[F[faces]];tri=(v[:,1]-v[:,0],v[:,2]-v[:,0]);a_uv=abs(tri[0][:,0]*tri[1][:,1]-tri[0][:,1]*tri[1][:,0]).sum()
  a_real=np.linalg.norm(np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]),axis=1).sum()
  scale=np.sqrt(a_real/max(a_uv,1e-15));vf=v.reshape(-1,2);pf=p.reshape(-1,3)
  normal=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);vertical=np.mean(np.abs(normal[:,1]))<np.mean(np.linalg.norm(normal,axis=1))*.8
  direction=np.linalg.lstsq(vf-vf.mean(0),pf[:,1 if vertical else 2]-pf[:,1 if vertical else 2].mean(),rcond=None)[0]
  direction=direction/max(np.linalg.norm(direction),1e-12)
  if np.linalg.norm(direction)<.5:direction=np.array([0.,1.])
  R=np.stack([np.array([direction[1],-direction[0]]),direction],axis=1)
  U[faces]=(v-vf.mean(0))@R*scale
  # area geometric mean UV metres / metre = 1; worst axis may differ.
  for A,B in [(0,1),(1,2),(2,0)]:
   real=np.linalg.norm(p[:,A]-p[:,B],axis=1);uv=np.linalg.norm(U[faces,A]-U[faces,B],axis=1);m=real>1e-7;stats.extend((uv[m]/real[m]).tolist())
 M.uv=U.tolist();return {'metric_uv0_edge_ratio_p10_p50_p90':np.percentile(stats,[10,50,90]).tolist(),'charts':len(charts)}
def simplify_chair(raw):
 import fast_simplification
 P=np.asarray(raw['positions'],dtype=np.float64);F=np.asarray(raw['faces'],dtype=np.int32)
 # Explicit duplicate-face filtering and weld before QEM; preserve
 # the full connected silhouette then assign separate material regions.
 F=F[np.unique(np.sort(F,axis=1),axis=0,return_index=True)[1]]
 levels={}
 for lod,budget in [('0',8800),('1',2900)]:
  V,I=fast_simplification.simplify(P,F,target_count=budget,agg=10)
  print('QEM chair',lod,len(I),flush=True)
  if len(I)>budget:raise ValueError('chair simplification did not meet budget')
  slots={}
  for t in I:
   q=V[t];cent=q.mean(0)
   if np.linalg.norm(np.cross(q[1]-q[0],q[2]-q[0]))<1e-10:continue
   slot='geLegWood' if cent[1]<.185 else 'velMust'
   m=slots.setdefault(slot,{'positions':[],'faces':[],'ids':{}});f=[]
   for v in t:
    v=int(v)
    if v not in m['ids']:m['ids'][v]=len(m['positions']);m['positions'].append(V[v].tolist())
    f.append(m['ids'][v])
   m['faces'].append(f)
  for m in slots.values():del m['ids']
  levels[lod]=slots
 return levels
def main():
 p=argparse.ArgumentParser();p.add_argument('reference');p.add_argument('output');p.add_argument('extracted',nargs='+');a=p.parse_args();ref=json.load(open(a.reference));output={}
 for path in a.extracted:
  src=json.load(open(path));name=src['piece'];output[name]={}
  for lod,d in (simplify_chair(src['raw']) if 'raw' in src else src['levels']).items():
   meshes={}
   for k,g in d.items():
    M=Mesh();M.p=g['positions'];M.f=g['faces'];M.uv=np.zeros((len(M.f),3,2)).tolist();meshes[k]=M
   # Exact footprint & height: one anisotropic scale; no source pivot shift.
   fit(meshes,ref[name]['bounds'])
   # A source sliver of ~2e-10 m² collapsed when GLB stored its UV as
   # float32. Remove sub-0.1mm² triangles before charting, preserving all
   # visible geometry and independently validate the GLB again.
   for M in meshes.values():
    P=np.asarray(M.p);F=np.asarray(M.f);area=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1)/2
    keep=area>1e-8;M.f=F[keep].tolist();M.uv=np.asarray(M.uv)[keep].tolist()
   report=safe_atlas(meshes,.01);metric={k:metric_uv0(v) for k,v in meshes.items()}
   output[name][lod]={'meshes':{k:{'positions':v.p,'faces':v.f,'uv0':v.uv,'uv1':v.uv1} for k,v in meshes.items()},'uv_report':report,'metric_uv0':metric,'triangles':sum(len(v.f) for v in meshes.values()),'bounds':ref[name]['bounds'],'source_sha256':src['source_sha256'],'source_triangles':src['original_triangles']}
   print(name,lod,output[name][lod]['triangles'],report,metric,flush=True)
 pathlib.Path(a.output).write_text(json.dumps(output,separators=(',',':')))
if __name__=='__main__':main()
