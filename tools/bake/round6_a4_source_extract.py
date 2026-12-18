"""Read evaluated source geometry and original face UVs from verified CC0 assets.
Usage: blender -b --python-exit-code 1 --python FILE -- INPUT.blend OUTPUT.json
See the source register for exact bytes. Source textures are inspected for
material classification only; no source pixels are embedded in exports.
"""
import bpy,sys,numpy as np,json,hashlib
from pathlib import Path
from mathutils import Vector
path=sys.argv[sys.argv.index('--')+1];out=sys.argv[sys.argv.index('--')+2]
expected={'ArmChair_01_1k.blend':'aa537934808d89e42d36a2e0fa453f1b0d495317a65bb5d41d25c43318c31180','Chandelier_03_1k.blend':'360537b5ea6e80cdef7b0ad17912529adb02760aa013a757afe3f8504e2808f8'}
assert Path(path).name in expected and hashlib.sha256(Path(path).read_bytes()).hexdigest()==expected[Path(path).name], 'Wrong source version'
if path.endswith('.glb'):
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=path)
else:bpy.ops.wm.open_mainfile(filepath=path)
objs=[]
for o in bpy.context.scene.objects:
 if o.type!='MESH':continue
 dg=bpy.context.evaluated_depsgraph_get();ob=o.evaluated_get(dg);m=ob.to_mesh();m.calc_loop_triangles()
 P=[list(ob.matrix_world@v.co) for v in m.vertices];P=np.array(P);F=[list(f.vertices) for f in m.loop_triangles];UV=[[[*m.uv_layers.active.data[i].uv] for i in f.loops] for f in m.loop_triangles] if m.uv_layers.active else None
 mats=[m.materials[f.material_index].name if len(m.materials) else '' for f in m.loop_triangles]
 # connected components (position welding to get UV seam duplicates)
 keys=np.round(P,5);_,ids=np.unique(keys,axis=0,return_inverse=True);parent=list(range(len(P)))
 def find(x):
  while parent[x]!=x:
   parent[x]=parent[parent[x]];x=parent[x]
  return x
 for a,b,c in F:
  a,b,c=ids[[a,b,c]];parent[find(b)]=find(a);parent[find(c)]=find(a)
 groups={}
 for i,f in enumerate(F):groups.setdefault(find(ids[f[0]]),[]).append(i)
 print(o.name,len(P),len(F), P.min(0),P.max(0),set(mats),'components',len(groups))
 for n,ix in sorted(groups.items(),key=lambda x:-len(x[1]))[:40]:
  p=P[np.array(F)[ix].ravel()];print(n,len(ix),p.min(0).round(3),p.max(0).round(3),set(mats[i] for i in ix))
 objs.append({'name':o.name,'P':P.tolist(),'F':F,'UV':UV,'materials':mats,'groups':list(groups.values())});ob.to_mesh_clear()
json.dump(objs,open(out,'w'))
