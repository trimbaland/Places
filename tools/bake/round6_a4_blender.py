"""R9 R6: export A4 full-suite furniture test pieces (GLB/BLEND) and
matched Blender studio comparisons against real Places builder references.
Colours are source material swatches, not newly-authored textures or in-app
renderings. Usage: blender -b --python ... -- REF.json MODELS.json OUTPUT.
"""
import bpy,sys,json,pathlib,math
from mathutils import Vector
a=sys.argv[sys.argv.index('--')+1:];ref=json.loads(pathlib.Path(a[0]).read_text());models=json.loads(pathlib.Path(a[1]).read_text());out=pathlib.Path(a[2]);out.mkdir(parents=True,exist_ok=True);(out/'renders').mkdir(exist_ok=True)
def xyz(p):return (p[0],-p[2],p[1])
def mat(slot,color):
    m=bpy.data.materials.new(slot);m.diffuse_color=(*color,1);m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(*color,1)
    fabric=slot in ('velBlush','velMust','damaskC','sheer','geBed','geLinenW','geDamC','geVelM','geSilkO','geMarq')
    bs.inputs['Roughness'].default_value=.76 if fabric else .38
    if fabric and 'Sheen Weight' in bs.inputs:bs.inputs['Sheen Weight'].default_value=.20
    if slot in ('geBrass','fringe','gilt','geGold','geGoldM'):bs.inputs['Metallic'].default_value=.6 if slot!='fringe' else .18
    if slot=='geCrysH':
        bs.inputs['Roughness'].default_value=.16;bs.inputs['Transmission Weight'].default_value=.82
    if slot=='geBulb':
        bs.inputs['Emission Color'].default_value=(.8,.55,.25,1);bs.inputs['Emission Strength'].default_value=.25
    if slot=='sheer':
        # Diagnostic translucency: renderer sees approximately through the sheer.
        nt=m.node_tree;tr=nt.nodes.new('ShaderNodeBsdfTransparent');mix=nt.nodes.new('ShaderNodeMixShader');mix.inputs[0].default_value=.42
        nt.links.new(bs.outputs[0],mix.inputs[1]);nt.links.new(tr.outputs[0],mix.inputs[2]);nt.links.new(mix.outputs[0],nt.nodes.get('Material Output').inputs['Surface'])
    m.use_backface_culling=False
    return m
def build(name,P,F,material,UV0=None,UV1=None,N=None):
    me=bpy.data.meshes.new(name);me.from_pydata([xyz(v) for v in P],[],F);me.update()
    ob=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(ob);me.materials.append(material)
    for f in me.polygons:f.use_smooth=True
    if N:me.normals_split_custom_set_from_vertices([xyz(v) for v in N])
    for nm,uv in [('UV0',UV0),('UV1',UV1)]:
        if uv is None:continue
        lay=me.uv_layers.new(name=nm)
        for poly,coords in zip(me.polygons,uv):
            for li,v in zip(poly.loop_indices,coords):lay.data[li].uv=v
    if me.uv_layers:me.uv_layers.active_index=0
    return ob
def camera(position,target,scale):
    sc=bpy.context.scene;cam=bpy.data.objects.new('Camera',bpy.data.cameras.new('Camera'));sc.collection.objects.link(cam);cam.location=position
    cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=scale;sc.camera=cam;return cam
def light(name,pos,power,size,target):
    l=bpy.data.lights.new(name,'AREA');l.energy=power;l.shape='DISK';l.size=size
    o=bpy.data.objects.new(name,l);bpy.context.scene.collection.objects.link(o);o.location=pos;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def setup():
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=32;sc.cycles.use_denoising=False;sc.view_layers[0].cycles.use_denoising=False
    sc.render.threads_mode='FIXED';sc.render.threads=4;sc.render.resolution_x=400;sc.render.resolution_y=400;sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.film_transparent=True
    sc.world=bpy.data.worlds.new('studio');sc.world.use_nodes=True;sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.45,.45,.45,1);sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.37
    sc.view_settings.view_transform='AgX'
for name,levels in models.items():
    old=ref['bed' if name=='bed_review' else name];colors={b['slot']:b['color'] for b in old['batches']};colors.setdefault('geBrass',(.56,.39,.13))
    for lod in (['0'] if name=='bed_review' else ['0','1']):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        sc=bpy.context.scene;sc.unit_settings.system='METRIC';sc.unit_settings.scale_length=1
        objects=[];q=levels[lod];sources={}
        for slot,m in q['meshes'].items():
            material=mat(slot,colors.get(slot,(.5,.5,.5)));sources[slot]=material
            ob=build(slot,m['positions'],m['faces'],material,m['uv0'],m['uv1']);objects.append(ob)
        bpy.ops.object.select_all(action='DESELECT')
        for ob in objects:ob.select_set(True)
        bpy.context.view_layer.objects.active=objects[0]
        if name!='bed_review':
            path=out/(name+('_lod1' if lod=='1' else '')+'.glb')
            bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_yup=True,export_texcoords=True,export_normals=True,export_materials='EXPORT')
            bpy.ops.wm.save_as_mainfile(filepath=str(out/(name+('_lod1' if lod=='1' else '')+'.blend')),compress=True)
        if lod=='1' or name in ('bed_frame','bed_bedding'):continue
        # Matched reference, same materials and camera geometry, never a claimed
        # screenshot of Places. Blender's preview uses no tile colour textures.
        original=[]
        for i,m in enumerate(old['batches']):
            F=[m['indices'][j:j+3] for j in range(0,len(m['indices']),3)];P=[m['positions'][j:j+3] for j in range(0,len(m['positions']),3)]
            N=[m['normals'][j:j+3] for j in range(0,len(m['normals']),3)];UV=[m['uv'][j:j+2] for j in range(0,len(m['uv']),2)]
            slot=m['slot'];material=sources.get(slot) or mat(slot,m['color'])
            ob=build('old_'+slot+str(i),P,F,material,[[UV[i] for i in face] for face in F],N=N);original.append(ob)
        setup();height=q['bounds']['max'][1];width=q['bounds']['max'][0]-q['bounds']['min'][0];depth=q['bounds']['max'][2]-q['bounds']['min'][2];span=max(height,width,depth)
        target=(0,0,height*.48);cam=camera((0,span*3,height*.57),target,span*1.16)
        light('key',(span*1.1,span*1.5,height*1.8),span*span*85,span*.85,target)
        light('fill',(-span*1.4,span*.8,height*1.05),span*span*30,span*1.1,target)
        light('rim',(0,-span*1.3,height*1.6),span*span*75,span*.9,target)
        views={'front':((0,span*3,height*.52),target,span*1.16),
               'threequarter':((span*1.55,span*2.7,height*1.33),target,span*1.22)}
        if name in ('bed','bed_review','tub','bed_turndown'):
            views['front']=((0,span*2.4,max(height*1.3,span*.8)),target,span*1.3)
            views['threequarter']=((span*1.6,span*2.5,max(height*1.7,span*1.5)),target,span*1.4)
            views['detail']=((width*.40,span*1.7,max(height*1.45,span*.95)),(width*.18,depth*.12,height*.44),max(.35,span*.5))
        elif name.startswith('curtain'):
            views['detail']=((width*.55,span*2,height*.90),(width*.32,0,height*.78),height*.52)
        else:
            views['detail']=((width*.70,span*1.6,height*1.15),(width*.27,0,height*.65),max(.44,min(width*.58,.88)))
        for view,(cp,ct,scale) in views.items():
            cam.location=cp;cam.rotation_euler=(Vector(ct)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.ortho_scale=scale
            for style in ['old','new']:
                for ob in original:ob.hide_render=style!='old'
                for ob in objects:ob.hide_render=style!='new'
                sc.render.filepath=str(out/'renders'/f'{name}_{view}_{style}.png');bpy.ops.render.render(write_still=True)
        print('MODEL',name,'LOD0',q['triangles'],'LOD1',levels.get('1',{}).get('triangles','review only'),'old',old['triangles'],flush=True)
