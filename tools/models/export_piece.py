"""Export one existing piece of a place, as its builder makes it, to a reference GLB for remodelling (any place).

usage: python3 tools/models/export_piece.py PLACE NAME 'JS that builds into B' OUTDIR [QS]
  e.g. python3 tools/models/export_piece.py eiffel sofa_blush 'geRollSofa(B, 0, 0, Math.PI, 2.3)' /tmp/pieces
The JS runs in the booted place with B = a fresh Builder (calls to SB.add are caught into B as well, for builders that add
straight to the static batcher). Build it at x = z = 0, turned so its front faces -Z (Places' model convention; most kitP
builders face +z before ry, so pass ry = Math.PI). Writes NAME.glb (one mesh per Places material, named after it; uv0 as
the Builder made it, i.e. already divided by the material's tile) and NAME.json (bounds, triangles, each material's name,
tile, colour, map mean if any, the call). Origin: centre of the footprint, floor at y = 0 (the offset is in the json:
place the new model at the call's position + 'origin').
"""
import json, os, pathlib, struct, sys
import numpy as np
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
place, name, call, out = sys.argv[1:5]; qs = sys.argv[5] if len(sys.argv) > 5 else ''
out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
JS = r"""(call) => {
  const B = new Builder(), sbAdd = SB.add; SB.add = function (g, m, mt, o) { return B.add(g, m, mt, o); };
  try { (new Function('B', call))(B); } finally { SB.add = sbAdd; }
  const grp = new THREE.Group(); B.build(grp, 'piece'); const out = [];
  for (const o of grp.children) { const g = o.geometry.index ? o.geometry : o.geometry, m = o.material, A = g.attributes;
    const idx = g.index ? Array.from(g.index.array) : [...Array(A.position.count).keys()];
    out.push({ material: m.name, tile: (m.userData && m.userData.tile) || 1, color: m.color ? m.color.toArray() : [1, 1, 1], hasMap: !!m.map,
      pos: Array.from(A.position.array), nrm: Array.from(A.normal.array), uv: A.uv ? Array.from(A.uv.array) : null, idx }); }
  return out; }"""
with sync_playwright() as w:
    b = w.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 640, 'height': 480})
    pg.route('**/three.min.js', lambda r: r.fulfill(path=str(ROOT / 'vendor/three.min.js'), content_type='application/javascript'))
    pg.goto((ROOT / 'dist/bar-da-praia.html').as_uri() + '?qa' + qs + '#' + place)
    pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    if pg.evaluate('window.__qaError || null'): raise RuntimeError(pg.evaluate('window.__qaError'))
    parts = pg.evaluate(JS, call); b.close()
if not parts: raise SystemExit('the call built nothing')
P = np.concatenate([np.array(p['pos'], np.float32).reshape(-1, 3) for p in parts])
lo, hi = P.min(0), P.max(0); origin = np.array([(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2], np.float32)
# GLB: one buffer, one mesh + node per material; glTF's v runs down (1 - v)
bins, views, accs, meshes, nodes, mats = bytearray(), [], [], [], [], []
def add(arr, target, comp, typ, mn=None, mx=None):
    while len(bins) % 4: bins.append(0)
    off = len(bins); bins.extend(arr.tobytes()); views.append({'buffer': 0, 'byteOffset': off, 'byteLength': arr.nbytes, **({'target': target} if target else {})})
    a = {'bufferView': len(views) - 1, 'componentType': comp, 'count': int(arr.shape[0]), 'type': typ}
    if mn is not None: a['min'], a['max'] = mn, mx
    accs.append(a); return len(accs) - 1
for i, p in enumerate(parts):
    pos = (np.array(p['pos'], np.float32).reshape(-1, 3) - origin); nrm = np.array(p['nrm'], np.float32).reshape(-1, 3)
    uv = np.array(p['uv'] or [0] * (len(pos) * 2), np.float32).reshape(-1, 2).copy(); uv[:, 1] = 1 - uv[:, 1]
    idx = np.array(p['idx'], np.uint32)
    at = {'POSITION': add(pos, 34962, 5126, 'VEC3', pos.min(0).tolist(), pos.max(0).tolist()), 'NORMAL': add(nrm, 34962, 5126, 'VEC3'), 'TEXCOORD_0': add(uv, 34962, 5126, 'VEC2')}
    ia = add(idx, 34963, 5125, 'SCALAR')
    c = p['color']; mats.append({'name': p['material'], 'pbrMetallicRoughness': {'baseColorFactor': [c[0], c[1], c[2], 1], 'metallicFactor': 0, 'roughnessFactor': 0.8}})
    meshes.append({'name': p['material'], 'primitives': [{'attributes': at, 'indices': ia, 'material': i}]}); nodes.append({'name': p['material'], 'mesh': i})
gj = {'asset': {'version': '2.0', 'generator': 'Places tools/models/export_piece.py'}, 'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}],
      'nodes': nodes, 'meshes': meshes, 'materials': mats, 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(bins)}]}
js = json.dumps(gj, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
while len(bins) % 4: bins.append(0)
glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(bins)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(bins), 0x004E4942) + bytes(bins)
(out / (name + '.glb')).write_bytes(glb)
info = {'place': place, 'piece': name, 'call': call, 'qs': qs, 'origin': origin.round(5).tolist(), 'bounds': {'min': (lo - origin).round(5).tolist(), 'max': (hi - origin).round(5).tolist()},
        'triangles': int(sum(len(p['idx']) for p in parts) // 3), 'materials': [{k: p[k] for k in ('material', 'tile', 'color', 'hasMap')} | {'triangles': len(p['idx']) // 3} for p in parts]}
(out / (name + '.json')).write_text(json.dumps(info, indent=1))
print(json.dumps({k: info[k] for k in ('piece', 'triangles', 'bounds')}), [m['material'] for m in info['materials']])
