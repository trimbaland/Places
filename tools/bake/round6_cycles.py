"""R9 R6 schema-3 per-page independent irradiance bake. Blender CPU, no
runtime calibration. Full scene context persists while each page is baked.
Run Blender -b -t 2 --python tools/bake/bake_cycles.py -- --full EXPORT BAKEDIR.
"""
import argparse,base64,hashlib,json,math,pathlib,sys,time
import bpy
import numpy as np
ALL=('sky','sunA','sunG','sunS','chandelier','lamps','bed','bath','terrace')
def xyz(p):return (float(p[0]),-float(p[2]),float(p[1]))
def raw(m,k,dtype,n):
    b=base64.b64decode(m[k]);assert hashlib.sha256(b).hexdigest()==m[k+'_sha256']
    return np.frombuffer(b,dtype).reshape(-1,n)
def material(m):
    mat=bpy.data.materials.new(m['name']);mat.use_nodes=True;nt=mat.node_tree;nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial');diff=nt.nodes.new('ShaderNodeBsdfDiffuse')
    c=(*[max(0,min(.95,float(x))) for x in m['albedo']],1);diff.inputs['Color'].default_value=c
    if m['translucent']:
        translucent=nt.nodes.new('ShaderNodeBsdfTranslucent');translucent.inputs['Color'].default_value=c
        mix=nt.nodes.new('ShaderNodeMixShader');mix.inputs[0].default_value=m.get('transmission',.2)
        nt.links.new(diff.outputs[0],mix.inputs[1]);nt.links.new(translucent.outputs[0],mix.inputs[2]);nt.links.new(mix.outputs[0],out.inputs['Surface'])
    else:nt.links.new(diff.outputs[0],out.inputs['Surface'])
    return mat
def make_obj(scene,name,verts,faces,normals,mats,mi,uv=None):
    mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
    ob=bpy.data.objects.new(name,mesh);scene.collection.objects.link(ob)
    for mat in mats:mesh.materials.append(mat)
    for f,i in zip(mesh.polygons,mi):f.material_index=int(i);f.use_smooth=True
    assert len(mesh.polygons)==len(faces)
    mesh.normals_split_custom_set_from_vertices(normals)
    if uv is not None:
        layer=mesh.uv_layers.new(name='UV2');assert len(mesh.loops)==len(uv)*3
        for poly,coords in zip(mesh.polygons,uv):
            for loop,v in zip(poly.loop_indices,coords):layer.data[loop].uv=v
    return ob
def main():
    p=argparse.ArgumentParser();p.add_argument('export');p.add_argument('out');p.add_argument('--samples',type=int,default=512)
    p.add_argument('--groups',default=','.join(ALL));p.add_argument('--page',action='append');p.add_argument('--room');p.add_argument('--seed',type=int,default=923601)
    p.add_argument('--threads',type=int,default=2);p.add_argument('--ss',type=int,default=1);p.add_argument('--no-guides',action='store_true');p.add_argument('--diagnostic-invalid-uv',action='store_true')
    a=p.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]);groups=a.groups.split(',')
    if any(g not in ALL and g not in [s+'_direct' for s in ALL if s.startswith('sun')] for g in groups):p.error('invalid group')
    source=pathlib.Path(a.export);out=pathlib.Path(a.out);d=json.loads(source.read_text());con=json.loads((out/'uv2_contract.json').read_text())
    assert hashlib.sha256(source.read_bytes()).hexdigest()==con['source_geometry_sha256']
    uv_report=json.loads((out/'uv_report.json').read_text())
    assert uv_report['source_geometry_sha256']==con['source_geometry_sha256']
    if not uv_report['uv_gate_pass'] and not a.diagnostic_invalid_uv:raise RuntimeError('UV preflight failed')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=a.samples;s.cycles.seed=a.seed;s.cycles.max_bounces=4;s.cycles.diffuse_bounces=4;s.cycles.use_denoising=False
    for layer in s.view_layers:layer.cycles.use_denoising=False
    s.render.threads_mode='FIXED';s.render.threads=a.threads;s.view_settings.view_transform='Standard';s.view_settings.exposure=0;s.view_settings.gamma=1
    s.world=bpy.data.worlds.new('white sky');s.world.use_nodes=True;bg=s.world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(1,1,1,1)
    data={};mats={}
    for m in d['meshes']:
        pos=raw(m,'positions','<f4',3);norm=raw(m,'normals','<f4',3);ix=raw(m,'indices','<u4',3)
        data[m['name']]=(m,pos,norm,ix);mat=mats[m['name']]=material(m)
        ts=sorted(set(m['context_triangles'])-set(m['receiver_triangles']))
        if ts:
            vi,f=np.unique(ix[ts].reshape(-1),return_inverse=True);f=f.reshape(-1,3)
            if m['mirrored']:f=f[:,[0,2,1]]
            make_obj(s,'context:'+m['name'],[xyz(v) for v in pos[vi]],f.tolist(),[xyz(v) for v in norm[vi]],[mat],[0]*len(f))
    pages={}
    for pg in con['pages']:
        verts=[];normals=[];faces=[];uv=[];mi=[];mp={};vmap={}
        for e in pg['corners']:
            name=e['batch'];m,pos,norm,ix=data[name]
            assert ix[e['triangle']].tolist()==e['source_indices']
            if name not in mp:mp[name]=len(mp)
            f=[];coords=e['uv2_corners']
            for i in e['source_indices']:
                k=name,i
                if k not in vmap:vmap[k]=len(verts);verts.append(xyz(pos[i]));normals.append(xyz(norm[i]))
                f.append(vmap[k])
            if m['mirrored']:f=[f[0],f[2],f[1]];coords=[coords[0],coords[2],coords[1]]
            faces.append(f);uv.append(coords);mi.append(mp[name])
        ob=make_obj(s,pg['id'],verts,faces,normals,[mats[k] for k in mp],mi,uv)
        pages[pg['id']]=(ob,pg)
    lights=[]
    for l in d['lights']:
        at=l['bake_at'] or [l['position']]
        for j,pos in enumerate(at):
            ld=bpy.data.lights.new(l['key']+str(j),'POINT');ld.color=(1,1,1);ld.shadow_soft_size=.05 if l['bake_at'] else .12
            ob=bpy.data.objects.new(ld.name,ld);s.collection.objects.link(ob);ob.location=xyz(pos);lights.append((l['bake_group'],45*l['mult']/len(at),ld))
    sun={}
    from mathutils import Vector
    for g,l in d['sun_keys'].items():
        ld=bpy.data.lights.new(g,'SUN');ld.color=(1,1,1);ld.angle=math.radians(.53);ld.energy=0
        ob=bpy.data.objects.new(g,ld);s.collection.objects.link(ob);ob.rotation_euler=Vector(tuple(-v for v in xyz(l['direction']))).to_track_quat('-Z','Y').to_euler();sun[g]=ld
    start=time.monotonic();stats={};chosen=[key for key in pages if (not a.page or key in a.page) and (not a.room or pages[key][1]['room']==a.room)];assert chosen
    for key in chosen:
        ob,pg=pages[key];folder=out/key;folder.mkdir(exist_ok=True);stats[key]={}
        for gi,g in enumerate(([] if a.no_guides else ['guide_albedo','guide_normal'])+groups):
            guide=g.startswith('guide_');t=time.monotonic();s.cycles.seed=a.seed+(0 if guide else ALL.index(g.removesuffix('_direct')));s.cycles.samples=1 if guide else a.samples
            bg.inputs['Strength'].default_value=1 if g=='sky' else 0
            for gg,energy,ld in lights:ld.energy=energy if g==gg else 0
            for gg,ld in sun.items():ld.energy=1 if g.removesuffix('_direct')==gg else 0
            N=pg['size']*a.ss;im=bpy.data.images.new('irr:'+key+':'+g,width=N,height=N,alpha=False,float_buffer=True);im.colorspace_settings.name='Non-Color'
            nodes=[]
            for mat in ob.data.materials:
                nt=mat.node_tree
                for node in nt.nodes:node.select=False
                node=nt.nodes.new('ShaderNodeTexImage');node.image=im;node.select=True;nt.nodes.active=node;nodes.append((nt,node))
            bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);bpy.context.view_layer.objects.active=ob
            pass_filter={'COLOR'} if g=='guide_albedo' else {'DIRECT'} if g.endswith('_direct') else {'INDIRECT'} if g.startswith('sun') else {'DIRECT','INDIRECT'}
            if g=='guide_normal':bpy.ops.object.bake(type='NORMAL',normal_space='OBJECT',margin=4*a.ss,margin_type='EXTEND')
            else:bpy.ops.object.bake(type='DIFFUSE',pass_filter=pass_filter,margin=4*a.ss,margin_type='EXTEND')
            v=np.empty(N*N*4,dtype=np.float32);im.pixels.foreach_get(v);v=v.reshape(N,N,4)[::-1,:,:3].copy()
            assert np.isfinite(v).all() and v.min()>=-1e-5
            if a.ss>1:v=v.reshape(pg['size'],a.ss,pg['size'],a.ss,3).mean(axis=(1,3)).astype('float32')
            path=folder/(g+'.npy');np.save(path,v,allow_pickle=False)
            assert np.array_equal(np.load(path,allow_pickle=False),v)
            stats[key][g]={'min':float(v.min()),'max':float(v.max()),'mean':float(v.mean(dtype=np.float64)),'p999':float(np.percentile(v,99.9)),'seconds':round(time.monotonic()-t,2),
              'samples':s.cycles.samples,'seed':s.cycles.seed,'pass_filter':['NORMAL_OBJECT'] if g=='guide_normal' else sorted(pass_filter),'float32_npy_roundtrip_exact':True,'sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
            for nt,node in nodes:nt.nodes.remove(node)
            bpy.data.images.remove(im);print(key,g,stats[key][g],flush=True)
            # Preserve per-page partial diagnostics if a long run is interrupted.
            (folder/'bake_page_report.json').write_text(json.dumps(stats[key],indent=2))
    report={'schema':3,'source_geometry_sha256':con['source_geometry_sha256'],'source_commit':con['source_commit'],'blender':bpy.app.version_string,
      'samples':a.samples,'supersample':a.ss,'threads':a.threads,'seconds':round(time.monotonic()-start,2),'groups':list(groups),'pages':stats,
      'context_triangles':d['context_triangles'],'receiver_triangles':con['receiver_triangles'],'lamp_watts_per_mult':45,
      'warning':'Uncalibrated original geometry diffuse context. Direct sun files are diagnostic only, never runtime maps. No actual Places image or headset claim.'}
    (out/'bake_report.json').write_text(json.dumps(report,indent=2))
if __name__=='__main__':main()
