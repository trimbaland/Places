# R9 R6: --full delegates schema-3 page bake with independent bath and sun bounce keys; legacy Round 5 unchanged.
# R9 round 5: bake the receivers' irradiance groups with Cycles (bpy, CPU). Based on ChatGPT's rd/graphics-lab/bake_eiffel.py
# (round 4). Changes: context albedo from the export (colour x map mean), a WHITE sky and white lamps (the runtime tints each group
# with its light's live colour, so a coloured sky here would tint twice), size / samples as arguments, supersampling (bake at
# SS x size and box-filter down), lamp shades as translucent occluders, the export's FNV hashes carried into the contract, timings.
# usage: python3 tools/bake/bake_cycles.py EXPORT.json OUTDIR [size=512] [samples=256 or one per group, comma-separated] [ss=2] [groups=sky,chandelier,lamps,terrace,bed]
import bpy, numpy as np, json, sys, pathlib, base64, hashlib, math, time
if '--full' in sys.argv:
    sys.argv.remove('--full'); sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent))
    from round6_cycles import main
    main(); sys.exit(0)
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
inp, out = pathlib.Path(args[0]), pathlib.Path(args[1]); out.mkdir(parents=True, exist_ok=True)
SIZE = int(args[2]) if len(args) > 2 else 512; SAMPLES = [int(x) for x in args[3].split(',')] if len(args) > 3 else [256]; SS = int(args[4]) if len(args) > 4 else 2
GROUPS = args[5].split(',') if len(args) > 5 else ['sky', 'chandelier', 'lamps', 'terrace', 'bed']
GROUP_OF = {0: 'chandelier', 1: 'lamps', 2: 'terrace', 3: 'bed'}
LAMP_W = 45.0     # watts per unit of the engine light's mult (round 4's value; the runtime calibration sets the real scale)
SKY_STRENGTH = 1.0
d = json.loads(inp.read_text())
bpy.ops.wm.read_factory_settings(use_empty=True)
s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = SAMPLES[0]; s.cycles.max_bounces = 4; s.cycles.diffuse_bounces = 4; s.cycles.use_denoising = False
for layer in s.view_layers: layer.cycles.use_denoising = False
s.render.threads_mode = 'AUTO'
s.view_settings.view_transform = 'Standard'; s.view_settings.exposure = 0; s.view_settings.gamma = 1
def xyz(p): return (float(p[0]), -float(p[2]), float(p[1]))          # three (x,y,z) -> Blender (x,-z,y), det +1
def raw(m, k, dtype):
    b = base64.b64decode(m[k]); assert hashlib.sha256(b).hexdigest() == m[k + '_sha256']; return np.frombuffer(b, dtype=dtype)
def material(name, c):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes.get('Principled BSDF')
    n.inputs['Base Color'].default_value = (*[max(0, min(0.95, float(x))) for x in c], 1); n.inputs['Roughness'].default_value = .8
    if 'Specular IOR Level' in n.inputs: n.inputs['Specular IOR Level'].default_value = 0.2
    return m
def shade_material(name, c):   # a lamp shade: a fifth of the light through (diffused), the rest bounced off its inside and outside (round 5's first try, half through, blew the wall behind each lamp out)
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial')
    d = nt.nodes.new('ShaderNodeBsdfDiffuse'); t = nt.nodes.new('ShaderNodeBsdfTranslucent'); x = nt.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value = 0.2
    col = (*[max(0, min(0.9, float(v))) for v in c], 1); d.inputs['Color'].default_value = col; t.inputs['Color'].default_value = col
    nt.links.new(d.outputs[0], x.inputs[1]); nt.links.new(t.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], o.inputs['Surface']); return m
def obj(name, verts, faces, mats, mi):
    mesh = bpy.data.meshes.new(name); mesh.from_pydata(verts, [], faces); mesh.update()
    assert len(mesh.polygons) == len(faces), 'Topology changed'
    o = bpy.data.objects.new(name, mesh); s.collection.objects.link(o)
    for m in mats: mesh.materials.append(m)
    for p, i in zip(mesh.polygons, mi): p.material_index = i
    return o
verts, faces, mi, mapping, mats, receivers = [], [], [], [], [], []
for m in d['meshes']:
    p = raw(m, 'positions', '<f4').reshape(-1, 3); ix = raw(m, 'indices', '<u4').reshape(-1, 3); target = set(m['receiver_triangles'])
    assert np.isfinite(p).all() and np.max(ix) < len(p)
    mat = shade_material(m['name'], m.get('albedo') or m['color']) if m.get('translucent') else material(m['name'], m.get('albedo') or m['color'])
    def compact(ts):
        src = ix[ts].reshape(-1); unique, inv = np.unique(src, return_inverse=True); return [xyz(v) for v in p[unique]], inv.reshape(-1, 3).tolist(), unique
    ctx = [t for t in m['context_triangles'] if t not in target]
    if ctx: v, f, _ = compact(ctx); obj('context:' + m['name'], v, f, [mat], [0] * len(f))
    if target:
        ts = sorted(target); v, f, _ = compact(ts); off = len(verts); verts.extend(v); faces.extend([[i + off for i in face] for face in f]); mi.extend([len(mats)] * len(f)); mats.append(mat)
        mapping.extend({'batch': m['name'], 'triangle': t, 'source_indices': ix[t].tolist()} for t in ts)
        receivers.append({'batch': m['name'], 'fnv': m['fnv'], 'positions_sha256': m['positions_sha256'], 'indices_sha256': m['indices_sha256'], 'uv0_sha256': m['uv0_sha256'], 'source_vertex_count': m['source_vertex_count'], 'source_index_count': m['source_index_count']})
o = obj('receivers', verts, faces, mats, mi)
bpy.context.view_layer.objects.active = o; o.select_set(True)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.03); bpy.ops.object.mode_set(mode='OBJECT')
uv = o.data.uv_layers.active.data
for poly, entry in zip(o.data.polygons, mapping):
    assert len(poly.loop_indices) == 3 and list(poly.vertices) == faces[poly.index]
    entry['uv2_corners'] = [[float(c) for c in uv[i].uv] for i in poly.loop_indices]
    assert all(0 <= c <= 1 for u in entry['uv2_corners'] for c in u)
seen, conflicts = {}, set()
for e in mapping:
    for i, u in zip(e['source_indices'], e['uv2_corners']):
        key = (e['batch'], i)
        if key in seen and max(abs(a - b) for a, b in zip(seen[key], u)) > 1e-6: conflicts.add(key)
        seen[key] = u
(out / 'uv2_contract.json').write_text(json.dumps({'schema': 2, 'source_geometry_sha256': hashlib.sha256(inp.read_bytes()).hexdigest(), 'receivers': receivers, 'corners': mapping, 'vertices_with_uv_seams': len(conflicts),
    'attach_policy': 'Per corner: split indexed vertices where UV2 differs, keep every other attribute; other triangles keep their batch. Refuse on hash mismatch. UV origin bottom-left.'}, separators=(',', ':')))
s.world = bpy.data.worlds.new('white sky'); s.world.use_nodes = True; bg = s.world.node_tree.nodes.get('Background'); bg.inputs['Color'].default_value = (1, 1, 1, 1)
lights = []
SKIP = {'geBathL'}   # cannot reach the receivers (behind two walls); stays a dynamic light (encode.py skips it too)
for l in d['lights']:
    if l['key'] in SKIP: continue
    at = l.get('bake_at') or [l['position']]          # a merged engine light is baked in each real lamp it stands for
    for j, pos in enumerate(at):
        ld = bpy.data.lights.new(l['key'] + str(j), 'POINT'); ld.color = (1, 1, 1); ld.shadow_soft_size = .05 if l.get('bake_at') else .12
        ob = bpy.data.objects.new(l['key'] + str(j), ld); s.collection.objects.link(ob); ob.location = xyz(pos); lights.append(({**l, 'mult': l['mult'] / len(at)}, ld))
N = SIZE * SS; stats = {}; t00 = time.time()
for gi, group in enumerate(GROUPS):
    t0 = time.time(); s.cycles.samples = SAMPLES[min(gi, len(SAMPLES) - 1)]
    bg.inputs['Strength'].default_value = SKY_STRENGTH if group == 'sky' else 0
    for l, ld in lights: ld.energy = LAMP_W * float(l['mult']) if GROUP_OF.get(l['group']) == group else 0
    img = bpy.data.images.new('irr_' + group, width=N, height=N, alpha=False, float_buffer=True); img.colorspace_settings.name = 'Non-Color'
    for m in mats:
        nodes = m.node_tree.nodes
        for n in nodes: n.select = False
        node = nodes.new('ShaderNodeTexImage'); node.image = img; node.select = True; nodes.active = node
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=8 * SS)
    a = np.empty(N * N * 4, dtype=np.float32); img.pixels.foreach_get(a); a = a.reshape(N, N, 4)[::-1, :, :3].copy()   # top-down rows
    assert np.isfinite(a).all() and a.min() >= -1e-5
    if SS > 1: a = a.reshape(SIZE, SS, SIZE, SS, 3).mean(axis=(1, 3)).astype(np.float32)
    np.save(out / (group + '.npy'), a, allow_pickle=False)
    stats[group] = {'min': float(a.min()), 'max': float(a.max()), 'mean': float(a.mean(dtype=np.float64)), 'p999': float(np.percentile(a, 99.9)), 'seconds': round(time.time() - t0, 1), 'samples': s.cycles.samples}
    for m in mats:
        for n in list(m.node_tree.nodes):
            if n.type == 'TEX_IMAGE' and n.image == img: m.node_tree.nodes.remove(n)
    bpy.data.images.remove(img)
    print(group, stats[group], flush=True)
(out / 'bake_report.json').write_text(json.dumps({'blender': bpy.app.version_string, 'resolution': SIZE, 'supersample': SS, 'samples': SAMPLES, 'bounces': 4, 'receiver_triangles': len(faces), 'context_triangles': d['context_triangles'],
    'uv_seam_vertices': len(conflicts), 'groups': stats, 'lamp_watts_per_mult': LAMP_W, 'sky_strength': SKY_STRENGTH, 'seconds': round(time.time() - t00, 1),
    'warning': 'Actual Places geometry from this build; context albedo = colour x map mean; uncalibrated (the runtime calibration sets each scale). White sky and lamps; no direct sun.'}, indent=2))
