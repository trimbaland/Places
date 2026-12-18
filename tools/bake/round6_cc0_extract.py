"""R9 Round 6 CC0-first mesh preparation in Blender.
Source-specific component mapping; no source texture is retained.
Usage: blender -b --python tools/bake/round6_cc0_extract.py -- PIECE SOURCE OUT.json
Expected sources are documented in round6/models/SOURCES.md.
"""
import bpy,bmesh,json,sys,hashlib,numpy as np
from pathlib import Path
piece,source,out=sys.argv[sys.argv.index('--')+1:]
source=Path(source)
source_sha256=hashlib.sha256(source.read_bytes()).hexdigest()
if source.suffix.lower()=='.blend' and 'sofa_03' in source.name:
 assert source_sha256=='eba8ac9d253be11b942a544ffb1b1219a0d87576c8a49b531f86e72203466099', 'Sofa 03 source bytes changed; review region mapping before adapting'
bpy.ops.wm.read_factory_settings(use_empty=True)
if source.suffix.lower()=='.blend':bpy.ops.wm.open_mainfile(filepath=str(source.resolve()))
else:bpy.ops.import_scene.gltf(filepath=str(source.resolve()))
P=[];F=[];S=[];count=0
chair_from_sofa=(piece=='club_chair' and source.suffix.lower()=='.blend' and 'sofa_03' in source.name)
for o in list(bpy.context.scene.objects):
 if o.type!='MESH':continue
 dg=bpy.context.evaluated_depsgraph_get();ob=o.evaluated_get(dg);m=ob.to_mesh();m.calc_loop_triangles()
 p=np.array([list(ob.matrix_world@v.co) for v in m.vertices]);f=np.array([list(t.vertices) for t in m.loop_triangles]);count+=len(f)
 names=[m.materials[t.material_index].name if len(m.materials) else '' for t in m.loop_triangles]
 # Use welded connectivity only for source-region labels (seams are not new pieces).
 _,ids=np.unique(np.round(p,5),axis=0,return_inverse=True);par=list(range(len(p)))
 def find(k):
  while par[k]!=k:par[k]=par[par[k]];k=par[k]
  return k
 for a,b,c in ids[f]:
  par[find(b)]=find(a);par[find(c)]=find(a)
 groups={}
 for i,tri in enumerate(f):groups.setdefault(find(ids[tri[0]]),[]).append(i)
 groups=sorted(groups.values(),key=len,reverse=True)
 for rank,g in enumerate(groups):
  if piece=='sofa_blush' or chair_from_sofa:
   # Sofa 03: alpha fringe on the five toss pillows cannot use the
   # existing opaque Places materials. Keep all main upholstered geometry.
   if rank>=14:continue
   slot='geLegWood' if 5<=rank<=8 else 'damaskC' if rank>=9 else 'velBlush'
   if chair_from_sofa:
    # The downloaded vintage chair had tears. Derive a single-seat club
    # chair from the intact CC0 sofa instead: keep its rolled arm geometry,
    # frame, four feet, central loose seat and central throw cushion.
    if rank not in (0,1,4,5,6,7,8,13):continue
    if slot=='velBlush':slot='velMust'
   g=[i for i in g if 'fringe' not in names[i].lower()]
  else:
   slot='velMust'
  if not g:continue
  v=len(P);pp=p[f[g].ravel()].copy()
  if chair_from_sofa:
   x=pp[:,0];ax=abs(x);sg=np.sign(x)
   if rank in (0,1):
    pp[:,0]=sg*np.interp(ax,[0,.935,1.366],[0,.26,.4487])
   elif rank==4:pp[:,0]*=.80
   elif rank==13:pp[:,0]*=.62
   elif 5<=rank<=8:pp[:,0]=(x-sg*1.0775)*.63+sg*.322
  P.extend(pp.tolist());F.extend((np.arange(len(pp)).reshape(-1,3)+v).tolist());S.extend([slot]*len(g))
 ob.to_mesh_clear()
# Build a single welded mesh, preserve source-parts material boundary during decimation.
bpy.ops.wm.read_factory_settings(use_empty=True)
me=bpy.data.meshes.new('CC0 source geometry');me.from_pydata(P,[],F);me.update()
o=bpy.data.objects.new('CC0 source',me);bpy.context.collection.objects.link(o)
slots=sorted(set(S)|({'geLegWood'} if piece=='club_chair' else set()))
for k in slots:me.materials.append(bpy.data.materials.new(k))
for f,s in zip(me.polygons,S):f.material_index=slots.index(s)
bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=0.000007);bmesh.ops.dissolve_degenerate(bm,dist=0.0000001,edges=list(bm.edges));bm.to_mesh(me);bm.free();me.update()
levels={}
if piece=='club_chair' and not chair_from_sofa:
 # The source is scan-like and has many nonmanifold boundaries; Blender
 # Decimate stopped at 19k even with an aggressive ratio. Export welded
 # geometry for the separately pinned quadric simplifier.
 me.calc_loop_triangles()
 q=np.array([list(v.co) for v in me.vertices])[:,[0,2,1]]*[-1,1,1]
 raw={'positions':q.tolist(),'faces':[list(t.vertices) for t in me.loop_triangles]}
 Path(out).write_text(json.dumps({'piece':piece,'original_triangles':count,'source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'raw':raw},separators=(',',':')))
 sys.exit(0)
for lod in (0,1):
 copy=o.copy();copy.data=o.data.copy();bpy.context.collection.objects.link(copy);bpy.context.view_layer.objects.active=copy;copy.select_set(True);o.select_set(False)
 m=copy.data;m.calc_loop_triangles();target=14000 if piece=='sofa_blush' else 8800
 if lod:target=2350 if piece=='sofa_blush' else 1820
 if len(m.loop_triangles)>target:
  mod=copy.modifiers.new('Quadric decimation','DECIMATE');mod.ratio=target/len(m.loop_triangles)*.995;mod.use_collapse_triangulate=True
  bpy.ops.object.modifier_apply(modifier=mod.name)
 m=copy.data;m.calc_loop_triangles();p=np.array([list(v.co) for v in m.vertices])
 # All selected assets are authored in Blender Z-up, face toward -Y.
 # Rotation to Places local coordinates: [-x, z, y], face toward -Z.
 q=p[:,[0,2,1]]*[-1,1,1]
 groups={}
 for t in m.loop_triangles:
  f=list(t.vertices);slot=slots[t.material_index]
  if piece=='club_chair' and not chair_from_sofa:
   # Four lower turned feet of this single-material source; the dark leg
   # ends are remapped without preserving its leather texture.
   cp=q[f].mean(0)
   if cp[1]<.185:slot='geLegWood'
  g=groups.setdefault(slot,{'positions':[],'faces':[],'ids':{}})
  nf=[]
  for old in f:
   if old not in g['ids']:g['ids'][old]=len(g['positions']);g['positions'].append(q[old].tolist())
   nf.append(g['ids'][old])
  if len(set(nf))==3 and np.linalg.norm(np.cross(q[f[1]]-q[f[0]],q[f[2]]-q[f[0]]))>1e-10:g['faces'].append(nf)
 for g in groups.values():del g['ids']
 levels[str(lod)]=groups
 print(piece,'source',count,'LOD',lod,sum(len(g['faces']) for g in groups.values()),'slots',list(groups),flush=True)
 bpy.data.objects.remove(copy,do_unlink=True)
Path(out).write_text(json.dumps({'piece':piece,'original_triangles':count,'source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'levels':levels},separators=(',',':')))
