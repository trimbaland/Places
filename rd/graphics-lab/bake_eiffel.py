"""Actual Eiffel floor/wall receiver bake. Context is approximate diffuse, not calibrated production lighting."""
import bpy, numpy as np, json,sys,pathlib,base64,hashlib,math
from mathutils import Vector
inp=pathlib.Path(sys.argv[sys.argv.index('--')+1]);out=pathlib.Path(sys.argv[sys.argv.index('--')+2]);out.mkdir(parents=True,exist_ok=True)
d=json.loads(inp.read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=256;s.cycles.max_bounces=4;s.cycles.use_denoising=False
for layer in s.view_layers:layer.cycles.use_denoising=False
s.render.threads_mode='FIXED';s.render.threads=4
s.view_settings.view_transform='Standard';s.view_settings.exposure=0;s.view_settings.gamma=1
# Three (x,y,z) -> Blender (x,-z,y), positive determinant; preserve winding.
def xyz(p):return (float(p[0]),-float(p[2]),float(p[1]))
def raw(m,k,dtype):
 b=base64.b64decode(m[k]);assert hashlib.sha256(b).hexdigest()==m[k+'_sha256'];return np.frombuffer(b,dtype=dtype)
def material(name,c):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes.get('Principled BSDF');n.inputs['Base Color'].default_value=(*[max(0,min(1,float(x))) for x in c],1);n.inputs['Roughness'].default_value=.8;return m
def obj(name,verts,faces,mats,mi):
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update()
 assert len(mesh.polygons)==len(faces),'Topology changed'
 o=bpy.data.objects.new(name,mesh);s.collection.objects.link(o)
 for m in mats:mesh.materials.append(m)
 for p,i in zip(mesh.polygons,mi):p.material_index=i
 return o
verts=[];faces=[];mi=[];mapping=[];mats=[];receivers=[]
for m in d['meshes']:
 p=raw(m,'positions','<f4').reshape(-1,3);ix=raw(m,'indices','<u4').reshape(-1,3);target=set(m['receiver_triangles'])
 assert np.isfinite(p).all() and np.max(ix)<len(p)
 mat=material(m['name'],m['color'])
 # Retain original source vertex sharing within each batch, not coincident vertices across batches.
 def compact(ts):
  src=ix[ts].reshape(-1);unique,inv=np.unique(src,return_inverse=True);return [xyz(v) for v in p[unique]],inv.reshape(-1,3).tolist(),unique
 ctx=[t for t in m['context_triangles'] if t not in target]
 if ctx:
  v,f,_=compact(ctx);obj('context:'+m['name'],v,f,[mat],[0]*len(f))
 if target:
  ts=sorted(target);v,f,_=compact(ts);off=len(verts);verts.extend(v);faces.extend([[i+off for i in face] for face in f]);mi.extend([len(mats)]*len(f));mats.append(mat)
  mapping.extend({'batch':m['name'],'triangle':t,'source_indices':ix[t].tolist()} for t in ts)
  receivers.append({'batch':m['name'],'positions_sha256':m['positions_sha256'],'indices_sha256':m['indices_sha256'],'uv0_sha256':m['uv0_sha256'],'source_vertex_count':m['source_vertex_count'],'source_index_count':m['source_index_count']})
o=obj('actual Eiffel receiver atlas',verts,faces,mats,mi)
bpy.context.view_layer.objects.active=o;o.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.02);bpy.ops.object.mode_set(mode='OBJECT')
uv=o.data.uv_layers.active.data
for poly,entry in zip(o.data.polygons,mapping):
 assert len(poly.loop_indices)==3
 entry['uv2_corners']=[[float(c) for c in uv[i].uv] for i in poly.loop_indices]
 assert all(0<=c<=1 for u in entry['uv2_corners'] for c in u)
 # Confirm Blender retained face corner order against exact source indices.
 assert list(poly.vertices)==faces[poly.index]
# Per-corner contract: cannot attach directly to indexed vertices when seams differ.
seen={};conflicts=set()
for e in mapping:
 for i,u in zip(e['source_indices'],e['uv2_corners']):
  key=(e['batch'],i)
  if key in seen and max(abs(a-b) for a,b in zip(seen[key],u))>1e-6:conflicts.add(key)
  seen[key]=u
(out/'uv2_contract.json').write_text(json.dumps({'schema':1,'source_geometry_sha256':hashlib.sha256(inp.read_bytes()).hexdigest(),'receivers':receivers,'corners':mapping,'vertices_with_uv_seams':len(conflicts),'attach_policy':'Per corner: split indexed vertices if UV2 differs, preserving every other attribute. Nonreceiver triangles remain original. Reject position/index hash mismatch; no runtime code included. UV origin bottom-left.'},separators=(',',':')))
# Use actual Places light positions; illustrative wattage and sky, NOT calibrated.
s.world=bpy.data.worlds.new('neutral sky');s.world.use_nodes=True;bg=s.world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(.65,.77,1,1)
lights=[]
for l in d['lights']:
 if l['group'] not in (0,1,2,3):continue
 ld=bpy.data.lights.new(l['key'],'POINT');ld.color=(1,1,1);ld.shadow_soft_size=.12
 ob=bpy.data.objects.new(l['key'],ld);s.collection.objects.link(ob);ob.location=xyz(l['position'])
 lights.append((l,ld))
size=1024
stats={}
for group in ('sky','chandelier','lamps','terrace','bed'):
 bg.inputs['Strength'].default_value=.35 if group=='sky' else 0
 for l,ld in lights:ld.energy=45*float(l['mult']) if group==['chandelier','lamps','terrace','bed'][l['group']] else 0
 img=bpy.data.images.new('irr_'+group,width=size,height=size,alpha=False,float_buffer=True);img.colorspace_settings.name='Non-Color'
 for m in mats:
  nodes=m.node_tree.nodes
  for n in nodes:n.select=False
  node=nodes.new('ShaderNodeTexImage');node.image=img;node.select=True;nodes.active=node
 bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
 bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=12)
 a=np.empty(size*size*4,dtype=np.float32);img.pixels.foreach_get(a);a=a.reshape(size,size,4)[::-1,:,:3].copy()
 assert np.isfinite(a).all() and a.min()>=-1e-5
 np.save(out/(group+'.npy'),a,allow_pickle=False)
 stats[group]={'min':float(a.min()),'max':float(a.max()),'mean':float(a.mean(dtype=np.float64)),'nonzero':int(np.count_nonzero(a))}
 for m in mats:
  for n in list(m.node_tree.nodes):
   if n.type=='TEX_IMAGE' and n.image==img:m.node_tree.nodes.remove(n)
 bpy.data.images.remove(img)
 print(group,stats[group],flush=True)
(out/'bake_report.json').write_text(json.dumps({'resolution':size,'samples':256,'receiver_triangles':len(faces),'context_triangles':d['context_triangles'],'uv_seam_vertices':len(conflicts),'groups':stats,'warning':'Actual Places geometry, approximate diffuse context and arbitrary light power; not calibrated or a production visual result. No direct sun baked.'},indent=2))
