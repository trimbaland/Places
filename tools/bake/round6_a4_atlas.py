"""A4-only MaxRects packing, same density/winding/padding checks as schema3."""
import argparse,base64,hashlib,json,pathlib,time,math
from collections import defaultdict
import numpy as np
import xatlas
SIZE=1024
def raw(m,k,dtype,n):
    b=base64.b64decode(m[k]);assert hashlib.sha256(b).hexdigest()==m[k+'_sha256']
    return np.frombuffer(b,dtype).reshape(-1,n)
def repack_room(room, entries, pos):
    """xatlas charts may be mirrored or distorted. Preserve chart coherence
    where possible, split high-distortion triangles, and re-pack with explicit
    4px margins rather than reflecting a chart in an occupied xatlas page."""
    charts=defaultdict(list)
    for e in entries:
        U=np.array(e['uv2_corners'])*SIZE; P=pos[e['batch']][e['source_indices']].astype('float64')
        v,w=P[1]-P[0],P[2]-P[0];D=np.stack([U[1]-U[0],U[2]-U[0]],axis=1);det=np.linalg.det(D)
        ratio=np.inf if abs(det)<1e-9 else np.linalg.svd(np.stack([v,w],axis=1)@np.linalg.inv(D),compute_uv=False)[0]/e['target_m']
        if not np.isfinite(ratio) or ratio>1.15:
            # An exact planar chart for a severely distorted face. Maintain
            # original source corner ordering and positive winding.
            x=np.linalg.norm(v);y=np.dot(v,w)/x;z=np.linalg.norm(np.cross(v,w))/x
            U=np.array([[0,0],[x,0],[y,z]])/e['target_m']*1.005
            tag='single:'+str(e['batch'])+':'+str(e['triangle']);ratio=1/1.005
        else:
            if det<0:U[:,1]*=-1
            tag=e['chart']+(':-' if det<0 else ':+')
        e['chart']=tag;e['_u']=U;e['_ratio']=float(ratio);charts[tag].append(e)
    objects=[]
    for tag,es in charts.items():
        uv=np.concatenate([e['_u'] for e in es]);lo=uv.min(0);scale=max(1,max(e['_ratio'] for e in es)*1.005)
        span=(uv.max(0)-lo)*scale
        if span.max()>SIZE-10:
            # Large charts don't fit; their faces are individually planar.
            # This should only be reached for unusually large shell charts.
            for e in es:
                P=pos[e['batch']][e['source_indices']].astype('float64');v,w=P[1]-P[0],P[2]-P[0]
                x=np.linalg.norm(v);u=np.dot(v,w)/x;z=np.linalg.norm(np.cross(v,w))/x
                U=np.array([[0,0],[x,0],[u,z]])/e['target_m']*1.005;U-=U.min(0);span=U.max(0)
                e['chart']=tag+':split:'+str(e['triangle']);e['_u']=U
                objects.append(([e],int(math.ceil(span[0]))+9,int(math.ceil(span[1]))+9))
            continue
        for e in es:e['_u']=(e['_u']-lo)*scale
        objects.append((es,int(math.ceil(span[0]))+9,int(math.ceil(span[1]))+9))
    # MaxRects accommodates large bed charts among the padded small charts.
    # No scaling/density relaxation; 9px guard bands remain unchanged.
    from rectpack import newPacker, PackingBin, MaxRectsBssf, SORT_AREA
    packer=newPacker(bin_algo=PackingBin.BBF,pack_algo=MaxRectsBssf,sort_algo=SORT_AREA,rotation=True)
    for i,(_,w,h) in enumerate(objects):packer.add_rect(w,h,rid=i)
    packer.add_bin(SIZE,SIZE,count=max(1,len(objects)));packer.pack()
    pages=[dict(id=f'{room}-{k:02d}',room=room,size=SIZE,corners=[]) for k in range(len(packer))]
    for binid,x,y,ww,hh,i in packer.rect_list():
        es,w,h=objects[i]
        if ww!=w or hh!=h:
            assert ww==h and hh==w
            for e in es:
                U=e['_u'];e['_u']=np.stack([U[:,1],-U[:,0]],axis=1)
            uv=np.concatenate([e['_u'] for e in es]);lo=uv.min(0)
            for e in es:e['_u']-=lo
        for e in es:
            e['uv2_corners']=((e.pop('_u')+[x+4.5,y+4.5])/SIZE).tolist();e.pop('_ratio')
            pages[binid]['corners'].append(e)
    assert sum(len(p['corners']) for p in pages)==len(entries)
    return pages

from round6_encode import raster
ATLAS_DENSITY=1.005
def safe_atlas(meshes,target):
 a=xatlas.Atlas();slots=list(meshes)
 pos={k:np.asarray(meshes[k].p) for k in slots}
 for k in slots:a.add_mesh(pos[k].astype('float32'),np.asarray(meshes[k].f,'uint32'))
 c=xatlas.ChartOptions();c.fix_winding=True;p=xatlas.PackOptions();p.resolution=1016;p.padding=4;p.texels_per_unit=ATLAS_DENSITY/target;p.bilinear=True;p.max_chart_size=1000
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
