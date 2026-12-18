# R9 round 6: --full delegates schema-3 page validation/encoding; does not overwrite the R5 runtime module.
# R9 round 5: validate a bake and encode it for the runtime (src/135_ge_bake_data.js, loaded only with ?bake=1).
#  - UV2 checks (after rd/graphics-lab/validate_eiffel.py): coverage, overlapping interior texels, chart orientation, texel density
#  - encoding: per map, E / scale (scale = the map's max), square root, RGBM 8-bit (m = max channel rounded up), PNG
#  - error report: decode(bilinear(encoded)) against bilinear(float) at random points inside the charts, at the shipped size
#    and at half size; GPU memory and download size
#  - calibration constants from calib.json (tools/bake/calibrate.py) when present, else neutral
# usage: python3 tools/bake/encode.py BAKEDIR EXPORT.json [calib.json] [size]
import sys, json, base64, io, pathlib, hashlib, numpy as np
from PIL import Image
if '--full' in sys.argv:
    import runpy
    sys.argv.remove('--full'); runpy.run_module('round6_encode',run_name='__main__'); sys.exit(0)
bd, exp = pathlib.Path(sys.argv[1]), json.loads(pathlib.Path(sys.argv[2]).read_text())
cal = json.loads(pathlib.Path(sys.argv[3]).read_text()) if len(sys.argv) > 3 and sys.argv[3] not in ('', '-') else {}
rep = json.loads((bd / 'bake_report.json').read_text()); con = json.loads((bd / 'uv2_contract.json').read_text())
N0 = rep['resolution']; N = int(sys.argv[4]) if len(sys.argv) > 4 else N0
groups = list(rep['groups'].keys()); out = {'bake': rep, 'size': N}; HALF = ('terrace', 'bed')
# ---------- UV2 ----------
cov = np.zeros((N0, N0), np.uint16); signs = []; dens = []
pos = {m['name']: np.frombuffer(base64.b64decode(m['positions']), '<f4').reshape(-1, 3) for m in exp['meshes'] if m['receiver_triangles']}
for e in con['corners']:
    t = np.array(e['uv2_corners'], np.float64) * N0; t[:, 1] = N0 - t[:, 1]
    P = pos[e['batch']][e['source_indices']]; a3 = 0.5 * np.linalg.norm(np.cross(P[1] - P[0], P[2] - P[0]))
    uvA = np.array(e['uv2_corners']); s2 = 0.5 * ((uvA[1, 0] - uvA[0, 0]) * (uvA[2, 1] - uvA[0, 1]) - (uvA[2, 0] - uvA[0, 0]) * (uvA[1, 1] - uvA[0, 1]))
    signs.append(np.sign(s2)); dens.append(np.sqrt(a3 / max(abs(s2) * N0 * N0, 1e-12)))
    lo = np.maximum(np.floor(t.min(0)).astype(int), 0); hi = np.minimum(np.ceil(t.max(0)).astype(int), N0)
    x, y = np.meshgrid(np.arange(lo[0], hi[0]) + .5, np.arange(lo[1], hi[1]) + .5); a, b, c = t; v = b - a; w = c - a; det = v[0] * w[1] - v[1] * w[0]
    xx = x - a[0]; yy = y - a[1]; ss = (xx * w[1] - yy * w[0]) / det; zz = (v[0] * yy - v[1] * xx) / det
    cov[lo[1]:hi[1], lo[0]:hi[0]] += ((ss > 1e-7) & (zz > 1e-7) & (ss + zz < 1 - 1e-7))
out['uv'] = {'coverage': float((cov > 0).mean()), 'overlap_texels': int((cov > 1).sum()), 'charts_ccw': int(sum(1 for s in signs if s > 0)), 'charts_cw': int(sum(1 for s in signs if s < 0)),
             'texel_m_at_bake': [round(float(min(dens)), 4), round(float(np.median(dens)), 4), round(float(max(dens)), 4)], 'texel_m_shipped': round(float(np.median(dens)) * N0 / N, 4)}
assert out['uv']['overlap_texels'] == 0, out['uv']
mask = cov > 0
# ---------- encode ----------
# grain: an edge-preserving filter inside the charts (11x11, spatial sigma 3 texels (6 cm), range sigma 12 % of the local level, empty texels never mixed in). Cycles'
# sample noise at 256 spp x 4 (supersampled) is a few per cent per texel: below the range sigma, so it is smoothed; real contact
# shading (the mouldings' shadow lines, furniture feet) changes by far more and is kept.
def denoise(E, m, r=5, sr=0.12):
    L = E @ np.array([0.2126, 0.7152, 0.0722]); acc = np.zeros_like(E); wsum = np.zeros(L.shape)
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            Es = np.roll(E, (dy, dx), (0, 1)); Ls = np.roll(L, (dy, dx), (0, 1)); ms = np.roll(m, (dy, dx), (0, 1))
            w = np.exp(-(dx * dx + dy * dy) / (2 * 3.0 ** 2)) * np.exp(-((Ls - L) / np.maximum(sr * L, 1e-6)) ** 2 / 2) * ms
            acc += Es * w[..., None]; wsum += w
    return np.where(m[..., None], acc / np.maximum(wsum, 1e-12)[..., None], E)
def grain(E, m):   # std of the difference to a 3x3 mean, relative to the level, over chart interiors (flat-ish texels)
    L = E @ np.array([0.2126, 0.7152, 0.0722]); k = sum(np.roll(L, (a, b), (0, 1)) for a in (-1, 0, 1) for b in (-1, 0, 1)) / 9
    inn = m & np.roll(m, 2, 0) & np.roll(m, -2, 0) & np.roll(m, 2, 1) & np.roll(m, -2, 1) & (L > 0.05 * L.max())
    return float(np.median(np.abs(L - k)[inn] / L[inn]))
def resize(a, n): return a if a.shape[0] == n else a.reshape(n, a.shape[0] // n, n, a.shape[0] // n, 3).mean(axis=(1, 3))
def enc(E):   # E (n, n, 3) float >= 0 -> uint8 RGBA, scale
    S = float(E.max()) or 1.0; s = np.sqrt(np.maximum(E, 0) / S); m = np.clip(np.ceil(s.max(-1) * 255) / 255, 1 / 255, 1)
    rgb = np.clip(np.round(s / m[..., None] * 255), 0, 255); return np.concatenate([rgb, np.round(m * 255)[..., None]], -1).astype(np.uint8), S
def dec(c, S): c = c.astype(np.float64) / 255; s = c[..., :3] * c[..., 3:4]; return s * s * S
def bil(a, u, v):   # bilinear at texel-space (u, v) arrays, clamp
    n = a.shape[0]; x = np.clip(u - .5, 0, n - 1.001); y = np.clip(v - .5, 0, n - 1.001); x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = (x - x0)[:, None]; fy = (y - y0)[:, None]
    return (a[y0, x0] * (1 - fx) + a[y0, x0 + 1] * fx) * (1 - fy) + (a[y0 + 1, x0] * (1 - fx) + a[y0 + 1, x0 + 1] * fx) * fy
rng = np.random.default_rng(5); my, mx = np.nonzero(mask[2:-2, 2:-2]); pick = rng.choice(len(my), 20000); pu = mx[pick] + 2 + rng.random(20000); pv = my[pick] + 2 + rng.random(20000)
lum = lambda a: a @ np.array([0.2126, 0.7152, 0.0722])
G, maps, err, bytes_png = [], {}, {}, 0
for g in groups:
    Ng = N // 2 if g in HALF else N   # the groups that only reach the room through its doors are soft: half size
    E0 = np.load(bd / (g + '.npy')).astype(np.float64); g0 = grain(E0, mask); E0 = denoise(E0, mask); E = resize(E0, Ng)
    c, S = enc(E); D = dec(c, S)
    ref = lum(bil(E0, pu, pv)); got = lum(bil(D, pu * Ng / N0, pv * Ng / N0)); fl = lum(bil(E, pu * Ng / N0, pv * Ng / N0))
    big = ref > 0.02 * ref.max()
    rel = np.abs(got - ref)[big] / ref[big]; relq = np.abs(got - fl)[big] / np.maximum(fl[big], 1e-9)
    err[g] = {'scale': S, 'encode_only_rel_err_p50': float(np.median(relq)), 'encode_only_rel_err_p99': float(np.percentile(relq, 99)), 'vs_bake_size_rel_err_p50': float(np.median(rel)), 'vs_bake_size_rel_err_p99': float(np.percentile(rel, 99)),
              'clipped_texels': 0, 'size': Ng}
    bio = io.BytesIO(); Image.fromarray(c, 'RGBA').save(bio, 'WEBP', lossless=True, quality=100, method=6, exact=True); png = bio.getvalue(); bytes_png += len(png)
    assert np.array_equal(np.asarray(Image.open(io.BytesIO(png)).convert('RGBA')), c), 'lossless WebP changed the texels'
    maps[g] = 'data:image/webp;base64,' + base64.b64encode(png).decode(); err[g]['webp_bytes'] = len(png); err[g]['grain_before'] = g0; err[g]['grain_after'] = grain(E0, mask)
    x = E / max(np.percentile(E, 99.5), 1e-9); Image.fromarray(np.clip((x / (1 + x)) ** (1 / 2.2) * 255 * 1.4, 0, 255).astype(np.uint8)).save(bd / (g + '_preview.png'))
    C = cal.get('groups', {}).get(g, {}); G.append({'id': g, 'size': Ng, 'map': maps[g], 'scale': S, 'k': C.get('k', 1.0), 'a': C.get('a', 1.0), 'b': C.get('b', 0.0)})
out['encoding'] = {'kind': 'RGBM 8-bit on sqrt(E / max), one lossless WebP per group (edge-preserving denoise first), no mipmaps, linear filtering', 'groups': err, 'webp_bytes_total': bytes_png, 'base64_bytes_total': sum(len(m) for m in maps.values()),
                   'gpu_bytes': sum((N // 2 if g in HALF else N) ** 2 * 4 for g in groups), 'gpu_bytes_rgba32f_reference': len(groups) * N0 * N0 * 12}
# ---------- runtime data ----------
mesh = {m['name']: m for m in exp['meshes']}; rec = []
for r in con['receivers']:
    es = [e for e in con['corners'] if e['batch'] == r['batch']]
    kb = cal.get('batch_k', {}).get(r['batch'], {}); kk = [round(kb.get(g, 1.0), 4) for g in groups]
    rec.append({'batch': r['batch'], 'h': r['fnv'], 'k': kk, 'tris': [e['triangle'] for e in es], 'uv2': [round(c, 6) for e in es for u in e['uv2_corners'] for c in u]})
GOF = {0: 'chandelier', 1: 'lamps', 2: 'terrace', 3: 'bed'}; L = []
# lights that cannot reach the receivers are not baked lights: they stay dynamic (and out of every group's gain). The bathroom's
# light shares the chandelier's switch group, and is on by day, so it would have shown the chandelier's map in daylight.
SKIP = {'geBathL'}
for l in exp['lights']:
    if l['key'] in SKIP: continue
    gg = GOF[l['group']]; tot = sum(x['mult'] for x in exp['lights'] if GOF[x['group']] == gg and x['key'] not in SKIP)
    L.append({'key': l['key'], 'group': gg, 'pos': [round(v, 4) for v in l['position']], 'mult': l['mult'], 'w': l['mult'] / tot})
for l in exp['other_point_lights']:
    if l['role'] in ('dayL', 'dayB'): L.append({'key': l['role'], 'group': 'sky', 'pos': [round(v, 4) for v in l['position']], 'mult': 1, 'w': 1})
ver = 'r9-5.' + hashlib.sha1((json.dumps([rep['groups'], cal], sort_keys=True) + ''.join(maps.values())).encode()).hexdigest()[:6]
D = {'place': 'eiffel', 'ver': ver, 'size': N, 'enc': {'kind': 'rgbm-sqrt', 'Rs': 1}, 'groups': G, 'receivers': rec, 'lights': L, 'calib': cal.get('summary', 'uncalibrated')}
js = ('// ===================== 135 LA SUITE GUSTAVE EIFFEL: BAKED LIGHT (R9 round 5; generated by tools/bake/encode.py, do not edit) =====================\n'
      '// Loaded only with ?bake=1 (build.py EXTRAS -> places/eiffel-bake.<hash>.js); read by 18_bake.js. ' + ver + '\n'
      'bakeData(' + json.dumps(D, separators=(',', ':')) + ');\n')
pathlib.Path('src/135_ge_bake_data.js').write_text(js)
out['data_js_bytes'] = len(js); out['version'] = ver
(bd / 'encode_report.json').write_text(json.dumps(out, indent=1)); print(json.dumps({k: out[k] for k in ('uv', 'encoding', 'data_js_bytes', 'version')}, indent=1))
