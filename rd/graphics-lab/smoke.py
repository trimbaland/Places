"""Standalone CPU Blender smoke: Paris-inspired static room, two prelit diffuse states."""
import bpy, math, sys, pathlib, json, struct
import numpy as np
from mathutils import Vector
out = pathlib.Path(sys.argv[sys.argv.index('--') + 1]).resolve()
out.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.device='CPU'
s.cycles.samples=16
s.cycles.use_denoising=True
for layer in s.view_layers:
    layer.cycles.use_denoising=True
s.cycles.max_bounces=4
s.render.resolution_x=720
s.render.resolution_y=480
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.threads_mode='FIXED'
s.render.threads=4
s.view_settings.view_transform='Standard'
s.view_settings.exposure=0.0
s.view_settings.gamma=1.0
def mat(name, rgb, rough=.65, metal=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*rgb,1)
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    return m
ivory=mat('Ivory plaster',(.73,.65,.53))
trim=mat('Cream moulding',(.88,.79,.63))
gold=mat('Muted gilt',(.65,.39,.12),.42)
wood=mat('Walnut',(.22,.105,.055),.48)
velvet=mat('Champagne velvet',(.57,.39,.24),.85)
blue=mat('Dusty blue silk',(.17,.29,.32),.75)
rug=mat('Warm wool',(.43,.25,.15),.95)
marble=mat('Pale marble',(.78,.72,.64),.32)
shade=mat('Linen shade',(.9,.75,.5),.8)
objects=[]
def box(name, loc, dims, m, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object; o.name=name; o.dimensions=dims
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        b=o.modifiers.new('Soft edges','BEVEL'); b.width=bevel; b.segments=2
        bpy.ops.object.modifier_apply(modifier=b.name)
    o.data.materials.append(m); objects.append(o); return o
def cylinder(name,loc,r,depth,m,vertices=24):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices,radius=r,depth=depth,location=loc)
    o=bpy.context.object; o.name=name; o.data.materials.append(m); objects.append(o); return o
box('Floor',(0,0,-.10),(5.6,7,.2),wood)
box('Ceiling',(0,0,3.15),(5.6,7,.2),ivory)
box('Left wall',(-2.85,0,1.55),(.18,7,3.1),ivory)
box('Right wall',(2.85,0,1.55),(.18,7,3.1),ivory)
box('Rear wall',(0,3.55,1.55),(5.6,.18,3.1),ivory)
# Front wall leaves two actual tall openings.
for x,w in [(-2.45,.7),(0,.7),(2.45,.7)]:
    box('Window pier',(x,-3.55,1.55),(w,.18,3.1),ivory)
box('Window head',(0,-3.55,2.94),(5.6,.18,.32),trim)
box('Window sill',(0,-3.55,.15),(5.6,.18,.30),trim)
for x in (-2.08,-.35,.35,2.08):
    box('Window frame',(x,-3.39,1.55),(.055,.09,2.50),gold,.009)
for side in (-1,1):
    x=side*2.73
    for y in (-2.6,-.9,.8,2.5):
        for yy in (y-.72,y+.72):
            box('Wall panel vertical',(x,yy,1.55),(.035,.035,2.35),trim,.008)
        for z in (.38,2.72):
            box('Wall panel horizontal',(x,y,z),(.035,1.44,.035),trim,.008)
    for z in (.12,2.88):
        box('Cornice',(x,0,z),(.10,6.9,.10),trim,.015)
box('Rug',(0,.1,.035),(3.1,4.6,.045),rug,.015)
# Sofa and two chairs, all genuine solid geometry.
box('Sofa plinth',(-1.78,.3,.26),(.90,2.5,.25),wood,.05)
box('Sofa seat',(-1.76,.3,.51),(.85,2.32,.27),velvet,.10)
box('Sofa back',(-2.13,.3,.83),(.26,2.45,.80),velvet,.11)
for y in (-.9,1.5):
    box('Sofa arm',(-1.77,y,.69),(.92,.23,.43),velvet,.09)
for y in (-.48,.35,1.05):
    box('Silk cushion',(-1.97,y,.91),(.24,.47,.42),blue,.10)
for y in (-1.1,1.25):
    box('Chair frame',(1.65,y,.25),(.83,.88,.23),wood,.04)
    box('Chair seat',(1.65,y,.51),(.79,.80,.22),velvet,.08)
    box('Chair back',(2.02,y,.87),(.20,.84,.78),velvet,.08)
    for dy in (-.39,.39):
        box('Chair arm',(1.65,y+dy,.71),(.75,.10,.17),gold,.035)
cylinder('Table base',(0,.05,.16),.34,.13,gold)
cylinder('Table column',(0,.05,.34),.065,.31,gold)
cylinder('Marble tabletop',(0,.05,.52),.59,.09,marble,48)
box('Book',(-.16,.06,.60),(.26,.19,.05),blue,.008)
for x,y in [(-1.8,-1.78),(-1.8,2.05)]:
    cylinder('Side table',(x,y,.33),.25,.65,wood)
    cylinder('Lamp base',(x,y,.68),.11,.045,gold)
    cylinder('Lamp stem',(x,y,.88),.024,.37,gold)
    # shade represented by opaque linen shell, not an emitting material
    bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=.22,radius2=.13,depth=.26,location=(x,y,1.14))
    o=bpy.context.object;o.data.materials.append(shade);objects.append(o)
# Static scene atlas: one UV set for a fully prelit diffuse experiment.
bpy.ops.object.select_all(action='DESELECT')
for o in objects:o.select_set(True)
bpy.context.view_layer.objects.active=objects[0]
bpy.ops.object.join()
mesh=bpy.context.object;mesh.name='R9 Paris room static'
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.012)
bpy.ops.object.mode_set(mode='OBJECT')
mesh.data.calc_loop_triangles()
tri=len(mesh.data.loop_triangles)
assert tri <=25000, tri
# fixed camera inside the room, sees furniture and window openings.
bpy.ops.object.camera_add(location=(.45,2.98,1.34))
cam=bpy.context.object
cam.rotation_euler=(Vector((0,-2.65,1.35))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=23;s.camera=cam
def area(name, loc, target, size, color):
    d=bpy.data.lights.new(name,'AREA'); d.shape='DISK';d.size=size;d.color=color
    o=bpy.data.objects.new(name,d);s.collection.objects.link(o);o.location=loc
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
    return d
window=area('Sky through openings',(0,-4.1,2.15),(0,.9,.5),3.0,(1,.83,.62))
lamps=[area('Lamp pool '+str(i),(-1.8,y,1.04),(-1.15,y,.2),.3,(1,.57,.27)) for i,y in enumerate((-1.78,2.05))]
s.world=bpy.data.worlds.new('Sky');s.world.use_nodes=True
bg=s.world.node_tree.nodes.get('Background')
original=list(mesh.data.materials)
def bake(state):
    day=state=='day'
    window.energy=950 if day else 12
    for l in lamps:l.energy=14 if day else 95
    bg.inputs['Color'].default_value=(.50,.64,1,1)
    bg.inputs['Strength'].default_value=.28 if day else .018
    s.cycles.samples=16
    s.render.filepath=str(out/(state+'_reference.png'))
    bpy.ops.render.render(write_still=True)
    s.cycles.samples=128
    img=bpy.data.images.new('bake_'+state,width=512,height=512,alpha=False,float_buffer=False)
    for m in original:
        m.use_nodes=True;nt=m.node_tree
        node=nt.nodes.new('ShaderNodeTexImage');node.image=img
        for n in nt.nodes:n.select=False
        node.select=True;nt.nodes.active=node
    bpy.ops.object.select_all(action='DESELECT');mesh.select_set(True);bpy.context.view_layer.objects.active=mesh
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'COLOR','DIRECT','INDIRECT'},margin=6)
    img.filepath_raw=str(out/(state+'_baked.png'));img.file_format='PNG';img.save()
    for m in original:
        for n in list(m.node_tree.nodes):
            if n.type=='TEX_IMAGE' and n.image==img:m.node_tree.nodes.remove(n)
for state in ('day','night'):bake(state)

# Production-direction proof: isolate two contributions on exactly the same UVs.
# Float EXR is the source of truth. Cycles diffuse without COLOR is a
# light-transfer factor, not automatically calibrated engine irradiance.
# Keep real material colours on scene geometry for bounced light.
def bake_group(group):
    window.energy=950 if group=='sky' else 0
    bg.inputs['Strength'].default_value=.28 if group=='sky' else 0
    for l in lamps:
        l.energy=95 if group=='lamps' else 0
        l.color=(1,1,1)
    s.cycles.samples=256
    img=bpy.data.images.new('linear_'+group,width=512,height=512,alpha=False,float_buffer=True)
    img.colorspace_settings.name='Non-Color'
    for m in original:
        nt=m.node_tree
        node=nt.nodes.new('ShaderNodeTexImage');node.image=img
        for n in nt.nodes:n.select=False
        node.select=True;nt.nodes.active=node
    bpy.ops.object.select_all(action='DESELECT');mesh.select_set(True);bpy.context.view_layer.objects.active=mesh
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=6)
    import array
    pixels=array.array('f',[0])*(512*512*4)
    img.pixels.foreach_get(pixels)
    rgb=[pixels[i] for i in range(len(pixels)) if i%4!=3]
    assert all(math.isfinite(x) for x in rgb),group
    assert max(rgb)>0,group
    # Preserve the exact bake buffer, without Blender image-save colour transforms.
    # Blender pixels begin at bottom-left; file rows are explicitly top-down.
    data=np.asarray(pixels,dtype=np.float32).reshape(512,512,4)[::-1,:,:3].copy()
    np.save(out/(group+'_irradiance.npy'),data,allow_pickle=False)
    for m in original:
        for n in list(m.node_tree.nodes):
            if n.type=='TEX_IMAGE' and n.image==img:m.node_tree.nodes.remove(n)
    return {'min':min(rgb),'max':max(rgb),'mean':sum(rgb)/len(rgb),'samples':256}
groups={g:bake_group(g) for g in ('sky','lamps')}
(out/'irradiance.json').write_text(json.dumps({'groups':groups,'pass_filter':['DIRECT','INDIRECT'],'encoding':'raw float32 RGB, top-down rows; independent EXR encoding follows; engine scale not calibrated','scope':'two groups on proxy room only; no runtime integration'},indent=2))
# Export the same geometry and one embedded atlas per lighting state.
# Explicitly rewrite glTF material to KHR_materials_unlit; no extra light.
def unlit_glb(path):
    raw=path.read_bytes();magic,version,total=struct.unpack_from('<4sII',raw)
    assert magic==b'glTF' and version==2 and total==len(raw)
    n,kind=struct.unpack_from('<I4s',raw,12);assert kind==b'JSON'
    g=json.loads(raw[20:20+n]);rest=raw[20+n:]
    for m in g['materials']:
        assert 'baseColorTexture' in m['pbrMetallicRoughness']
        m.setdefault('extensions',{})['KHR_materials_unlit']={}
        m['pbrMetallicRoughness']['metallicFactor']=0
        m['pbrMetallicRoughness']['roughnessFactor']=1
    for key in ('extensionsUsed','extensionsRequired'):
        if 'KHR_materials_unlit' not in g.setdefault(key,[]):g[key].append('KHR_materials_unlit')
    data=json.dumps(g,separators=(',',':')).encode();data+=b' '*((-len(data))%4)
    path.write_bytes(struct.pack('<4sII',b'glTF',2,20+len(data)+len(rest))+struct.pack('<I4s',len(data),b'JSON')+data+rest)
for state in ('day','night'):
    m=mat('Prelit '+state,(1,1,1),1)
    nt=m.node_tree;n=nt.nodes.new('ShaderNodeTexImage')
    n.image=bpy.data.images.load(str(out/(state+'_baked.png')),check_existing=False)
    nt.links.new(n.outputs['Color'],nt.nodes.get('Principled BSDF').inputs['Base Color'])
    mesh.data.materials.clear();mesh.data.materials.append(m)
    for p in mesh.data.polygons:p.material_index=0
    bpy.ops.object.select_all(action='DESELECT');mesh.select_set(True);bpy.context.view_layer.objects.active=mesh
    path=out/(state+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True)
    unlit_glb(path)
(out/'blender.json').write_text(json.dumps({'version':bpy.app.version_string,'triangles':tri,'atlas':512,'reference_samples':16,'prelit_bake_samples':128,'irradiance_bake_samples':256,'reference_denoising':True,'kind':'offline diffuse smoke plus isolated light-transfer proof only'},indent=2))
