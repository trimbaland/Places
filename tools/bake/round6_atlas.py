"""R9 R6: produce schema-3 per-corner multi-page UV contract using xatlas CPU.
No engine geometry is changed. UVs are validated independently by round6_encode.py.
"""
import argparse,base64,hashlib,json,pathlib,time,math
from collections import defaultdict
import numpy as np
import xatlas
import os
SIZE=int(os.environ.get("ATLAS_SIZE","1024"))   # R6.5: 512 for the array test (all layers one size)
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
    # Deterministic descending shelf pack; each rectangle includes >=4px of
    # guard band on both sides, including the atlas perimeter.
    objects.sort(key=lambda x:(-max(x[1:]),-min(x[1:]),x[0][0]['chart']))
    pages=[]
    for es,w,h in objects:
        if h>w:
            for e in es:
                U=e['_u'];e['_u']=np.stack([U[:,1],-U[:,0]],axis=1)
            uv=np.concatenate([e['_u'] for e in es]);lo=uv.min(0)
            for e in es:e['_u']-=lo
            w,h=h,w
        if w>SIZE or h>SIZE:raise ValueError(('one chart exceeds page at target',es[0]['batch'],es[0]['triangle'],w,h))
        choice=None
        for k,p in enumerate(pages):
            for shelf in p['_shelves']:
                if shelf[1]>=h and shelf[2]+w<=SIZE:
                    cost=(shelf[1]-h,SIZE-shelf[2]-w)
                    if choice is None or cost<choice[0]:choice=(cost,k,shelf)
        if choice is None:
            for k,p in enumerate(pages):
                if p['_y']+h<=SIZE:
                    shelf=[p['_y'],h,0];p['_shelves'].append(shelf);p['_y']+=h;choice=((0,0),k,shelf);break
        if choice is None:
            k=len(pages);shelf=[0,h,0];pages.append(dict(id=f'{room}-{k:02d}',room=room,size=SIZE,corners=[],_shelves=[shelf],_y=h));choice=((0,0),k,shelf)
        _,k,shelf=choice;x,y=shelf[2]+4.5,shelf[0]+4.5;shelf[2]+=w
        for e in es:
            e['uv2_corners']=((e.pop('_u')+[x,y])/SIZE).tolist();e.pop('_ratio');pages[k]['corners'].append(e)
    for p in pages:p.pop('_shelves');p.pop('_y')
    return pages
def make_contract(source,out,density_multiplier=1.15):
    start=time.monotonic()
    source=pathlib.Path(source);out=pathlib.Path(out);out.mkdir(parents=True,exist_ok=True)
    d=json.loads(source.read_text());assert d['schema']==3
    by_room={}; batches=[]; world_pos={}
    for m in d['meshes']:
        if not m['receiver_triangles']:continue
        ps=raw(m,'positions','<f4',3);world_pos[m['name']]=ps;ns=raw(m,'normals','<f4',3);ix=raw(m,'indices','<u4',3)
        ts=np.asarray(m['receiver_triangles'],np.int64);rr=np.asarray(m['receiver_rooms']);target=np.asarray(m['receiver_target_m'])
        assert len(ts)==len(rr)==len(target) and len(set(ts.tolist()))==len(ts)
        batches.append({k:m[k] for k in ('name','mesh_name','occurrence','world_matrix','mirrored','fnv','source_vertex_count','source_index_count','positions_sha256','normals_sha256','uv0_sha256','indices_sha256','attributes','material')})
        for room in sorted(set(rr)):
            for v in sorted(set(target[rr==room])):
                sel=ts[(rr==room)&(target==v)]
                vertices,new_ix=np.unique(ix[sel].reshape(-1),return_inverse=True)
                # Scaling within each independently charted input allows one
                # room atlas to pack the three metric density classes.
                pos=ps[vertices].copy()*(.02/v)
                by_room.setdefault(room,[]).append((m['name'],sel,vertices,pos,ns[vertices].copy(),new_ix.reshape(-1,3).astype('uint32'),float(v)))
    pages=[];corner_count=0;seams={};conflicts=set()
    for room,meshes in sorted(by_room.items()):
        atlas=xatlas.Atlas()
        for name,ts,vertices,ps,ns,ix,target in meshes:atlas.add_mesh(ps,ix,ns)
        chart=xatlas.ChartOptions();chart.fix_winding=True
        pack=xatlas.PackOptions();pack.resolution=SIZE-8;pack.padding=4;pack.bilinear=True;pack.texels_per_unit=50*density_multiplier
        pack.max_chart_size=SIZE-24;pack.create_image=False
        atlas.generate(chart,pack)
        assert atlas.width<=SIZE-8 and atlas.height<=SIZE-8,(room,atlas.width,atlas.height)
        pp=[dict(id=f'{room}-{i:02d}',room=room,size=SIZE,corners=[]) for i in range(atlas.atlas_count)]
        for i,(name,ts,vertices,ps,ns,ix,target) in enumerate(meshes):
            vm,fi,uv=atlas[i];aa,cc=atlas.get_mesh_vertex_assignment(i)
            assert fi.shape==ix.shape and np.array_equal(vm[fi],ix),f'xatlas changed triangle order: {name}'
            assert np.max(aa)<len(pp)
            # xatlas normalizes to its actual atlas dimensions.
            uv=(uv*np.array([atlas.width,atlas.height])+4)/SIZE
            for j,t in enumerate(ts):
                dst=fi[j];ai=aa[dst];ch=cc[dst]
                assert len(set(ai))==len(set(ch))==1 and ai[0]!=np.uint32(0xffffffff),(room,name,int(t),ai,ch)
                pg=pp[int(ai[0])];source_ix=vertices[vm[dst]].tolist();u=uv[dst].tolist()
                e={'batch':name,'triangle':int(t),'source_indices':source_ix,'uv2_corners':u,'chart':f'{i}:{int(ch[0])}','target_m':target/density_multiplier}   # R6.5: the texel size actually asked for (a multiplier < 1 made every face 'distorted')
                pg['corners'].append(e);corner_count+=1
                for v,x in zip(source_ix,u):
                    k=(name,v);val=(pg['id'],*x)
                    if k in seams and (val[0]!=seams[k][0] or max(abs(a-b) for a,b in zip(val[1:],seams[k][1:]))>1e-6):conflicts.add(k)
                    seams[k]=val
        pp=repack_room(room,[e for pg in pp for e in pg['corners']],world_pos)
        for pg in pp:
            assert pg['corners'],pg['id']
            pg['corners'].sort(key=lambda e:(e['batch'],e['triangle']))
        pages.extend(pp)
        print(room,'pages',len(pp),'triangles',sum(len(p['corners']) for p in pp),flush=True)
    seams={};conflicts=set()
    for pg in pages:
        for e in pg['corners']:
            for v,x in zip(e['source_indices'],e['uv2_corners']):
                k=(e['batch'],v); val=(pg['id'],*x)
                if k in seams and (val[0]!=seams[k][0] or max(abs(a-b) for a,b in zip(val[1:],seams[k][1:]))>1e-6):conflicts.add(k)
                seams[k]=val
    assert corner_count==sum(len(m['receiver_triangles']) for m in d['meshes'])
    con={'schema':3,'place':d.get('place','eiffel'),'source_commit':d['source_commit'],'source_geometry_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'receivers':batches,
       'pages':pages,'receiver_triangles':corner_count,'vertices_with_uv_seams':len(conflicts),'density_multiplier':density_multiplier,
       'attach_policy':'Atomic precheck all original meshes by mesh_name+occurrence, original FNV + world matrix; split by page AND UV corner. Preserve all original attributes, index order and parent transform; unselected triangles remain. UV origin bottom-left; schema3 requires R6 loader, not R5.'}
    (out/'uv2_contract.json').write_text(json.dumps(con,separators=(',',':')))
    print('pages',len(pages),'triangles',corner_count,'seam vertices',len(conflicts),'seconds',time.monotonic()-start,flush=True)
    return con
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('export');p.add_argument('out');p.add_argument('--density-multiplier',type=float,default=1.15);a=p.parse_args();make_contract(a.export,a.out,a.density_multiplier)
