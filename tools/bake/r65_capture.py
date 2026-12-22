"""R6.5: test lightmaps for the remodelled Eiffel suite, captured from the ENGINE's own lighting (not a Cycles bake).

Why: R6.4's texture-array runtime needs maps in the remodel's own UV2 charts to be tested end to end, and no Cycles bake exists
for the remodel yet. So each group (sky, chandelier, lamps, terrace, bed, bath) is drawn into every page with bakeProbe('engine')
(18% grey card, sun off), with only that group lighting the scene. Baked and engine lighting should then look nearly the same:
any difference is the pipeline (charts, seams, encoding, page ids), not a lighting model. Quality is NOT a bake's.

usage:
  python3 tools/bake/r65_capture.py shell CONTRACT GEOMETRY OUT.js     # receivers + pages, no maps (for the capture boot)
  python3 tools/bake/r65_capture.py capture OUTDIR                      # boots dist with ?bake=pages&models=1, writes npy
  python3 tools/bake/r65_capture.py encode CONTRACT GEOMETRY OUTDIR OUT.js
"""
import base64, io, json, os, pathlib, sys, time
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
sys.path.insert(0, str(pathlib.Path(__file__).parent))
GROUPS = ['sky', 'chandelier', 'lamps', 'terrace', 'bed', 'bath']
DOT = 'data:image/webp;base64,' + base64.b64encode((lambda b: (Image.new('RGBA', (1, 1), (0, 0, 0, 255)).save(b, 'WEBP', lossless=True), b.getvalue())[1])(io.BytesIO())).decode()


def receivers(contract, geometry):
    C = json.loads(pathlib.Path(contract).read_text()); G = json.loads(pathlib.Path(geometry).read_text())
    meta = {r['name']: r for r in C['receivers']}
    by = {}
    for p in C['pages']:
        for e in p['corners']:
            key = (e['batch'], p['id']); R = by.get(key)
            if not R:
                m = meta[e['batch']]
                R = by[key] = {'batch': e['batch'], 'h': m['fnv'], 'wm': m['world_matrix'], 'page': p['id'], 'tris': [], 'uv2': []}
            R['tris'].append(e['triangle']); R['uv2'] += [round(v, 7) for c in e['uv2_corners'] for v in c]
    lights = [{'key': l['key'], 'group': l['bake_group'], 'pos': l['position'], 'mult': l['mult'], 'w': 1, 'grp': l['group']} for l in G['lights']]
    return C, list(by.values()), lights


def write(out, D):
    pathlib.Path(out).write_text('bakeData(' + json.dumps(D, separators=(',', ':')) + ');\n')


def shell(contract, geometry, out):
    C, R, L = receivers(contract, geometry)
    pages = [{'id': p['id'], 'room': p['room'], 'size': p['size'], 'sky': DOT, 'lamps': [], 'ch': [], 'sSky': 1, 'sCh': []} for p in C['pages']]
    write(out, {'schema': 3, 'place': 'eiffel', 'ver': 'r65-shell', 'enc': {'Rs': 1}, 'maxMiB': 64, 'groups': [{'id': g, 'k': 1} for g in GROUPS],
                'pages': pages, 'receivers': R, 'lights': L, 'source': {'contract_commit': C['source_commit'], 'geometry_sha256': C['source_geometry_sha256']}})
    print('shell', len(pages), 'pages', len(R), 'receivers', sum(len(r['tris']) for r in R), 'triangles')


JS = r"""
window.__cap = {
  save() { return { pl: PLIGHTS.map(p => [p.L.intensity, p.L.color.clone()]), hemi: hemi.intensity, sun: sunLight.intensity, on: SHU.uLightOn.value.clone(),
    other: (() => { const a = []; scene.traverse(o => { if (o.isLight && !o.isHemisphereLight && !o.isDirectionalLight) a.push([o, o.intensity]); }); return a; })() }; },
  restore(S) { PLIGHTS.forEach((p, i) => { p.L.intensity = S.pl[i][0]; p.L.color.copy(S.pl[i][1]); }); hemi.intensity = S.hemi; sunLight.intensity = S.sun; SHU.uLightOn.value.copy(S.on); S.other.forEach(([o, v]) => o.intensity = v); },
  // only group gid lights the scene; a lamp group's lights at intensity = mult and white, so its map is per unit of the runtime gain
  iso(gid) { const D = BAKE.D;
    scene.traverse(o => { if (o.isLight && !o.isHemisphereLight && !o.isDirectionalLight) o.intensity = 0; });
    const v = SHU.uLightOn.value; v.set(0, 0, 0, 0);
    if (gid !== 'sky') { hemi.intensity = 0; scene.traverse(o => { if (o.isAmbientLight) o.intensity = 0; });
      for (const b of D.lights) if (b.group === gid && b.L) { b.L.intensity = b.mult * 10; b.L.color.setRGB(1, 1, 1); v.setComponent(b.grp, 1); } }
    sunLight.intensity = 0; sceneEnvUpdate(true); BAKE.U.uBkEnv.value = -1; },   // the room capture's diffuse stays live at runtime (keepEnv)
  start(gid, hour) { __qa.view({ spot: 'ge-living', hour }); __qa.render(2); QA_STATE.paused = true; window.__bkHold = 1; this.S = this.save(); this.iso(gid);
    const i = hemi.intensity; return gid === 'sky' ? { s: [hemi.color.r * i, hemi.color.g * i, hemi.color.b * i], g: [hemi.groundColor.r * i, hemi.groundColor.g * i, hemi.groundColor.b * i] } : null; },
  page(id, mono) { const b = atob(bakeProbe('engine', 512, id)), f = new Float32Array(new Uint8Array([...b].map(c => c.charCodeAt(0))).buffer);
    const n = f.length / 4, o = new Float32Array(n * (mono ? 2 : 4));
    for (let i = 0; i < n; i++) { if (mono) { o[i * 2] = (f[i * 4] + f[i * 4 + 1] + f[i * 4 + 2]) / 3; o[i * 2 + 1] = f[i * 4 + 3]; } else for (let c = 0; c < 4; c++) o[i * 4 + c] = f[i * 4 + c]; }
    const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); },
  end() { BAKE.U.uBkEnv.value = 0; this.restore(this.S); sceneEnvUpdate(true); window.__bkHold = 0; QA_STATE.paused = false; requestAnimationFrame(frame); } };
"""


def capture(outdir):
    from harness import boot
    out = pathlib.Path(outdir); out.mkdir(parents=True, exist_ok=True); t0 = time.time()
    with boot('eiffel', bake=False, extra_qs='&bake=pages&models=1') as pg:
        st = pg.evaluate('BAKE.status'); print(st, flush=True)
        if not st.startswith('pages'): raise SystemExit('bake did not attach: ' + st)
        pg.evaluate(JS); pages = pg.evaluate('BAKE.D.pages.map(p => p.id)'); meta = {}
        for gid, hour in [('sky', 15.0), ('none', 23.0)] + [(g, 23.0) for g in GROUPS[1:]]:
            meta[gid] = pg.evaluate('([g, h]) => __cap.start(g, h)', [gid, hour])
            for pid in pages:
                a = np.frombuffer(base64.b64decode(pg.evaluate('([p, m]) => __cap.page(p, m)', [pid, gid != 'sky'])), np.float32).reshape(512, 512, 2 if gid != 'sky' else 4)[::-1]
                np.save(out / f'{gid}__{pid}.npy', a.astype(np.float16) if gid != 'sky' else a)
            pg.evaluate('__cap.end()'); print(gid, round(time.time() - t0), 's', flush=True)
        meta['errors'] = [e for e in pg.errs if 'error' in e.lower()][:20]
        (out / 'meta.json').write_text(json.dumps(meta, indent=1))


def dilate(a, cov):
    if cov.all() or not cov.any(): return a
    _, (iy, ix) = distance_transform_edt(~cov, return_indices=True); return a[iy, ix]


def webp(a):
    b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', lossless=True, exact=True); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def encode(contract, geometry, outdir, out):
    C, R, L = receivers(contract, geometry); d = pathlib.Path(outdir); meta = json.loads((d / 'meta.json').read_text())
    sky = meta['sky'] if isinstance(meta['sky'], dict) else {'s': meta['sky'], 'g': json.loads(os.environ['HEMI_G'])}; pages = []; report = []
    for p in C['pages']:
        pid = p['id']; s = np.load(d / f'sky__{pid}.npy'); cov = s[..., 3] > 0.5
        E = np.maximum(s[..., :3], 0) / 0.18; E = dilate(E, cov)   # bakeIrr = L / 0.18 at the capture's sky gain
        sS = float(E.max()) or 1.0; q = np.sqrt(E / sS); m = np.maximum(np.ceil(q.max(2) * 255) / 255, 1 / 255)
        rgbm = np.dstack([np.round(q / m[..., None] * 255), np.round(m * 255)]).clip(0, 255).astype(np.uint8)
        lam = {}
        for g in GROUPS[1:]:
            # the group at 10 x its mult, minus the same night with every light off (the room capture's own residue), / 10
            a = np.load(d / f'{g}__{pid}.npy').astype(np.float32); z = np.load(d / f'none__{pid}.npy').astype(np.float32); e = np.maximum(a[..., 0] - z[..., 0], 0) / 10 / 0.18
            lam[g] = (float(e[cov].sum()), dilate(e, cov))
        pick = sorted([g for g in lam if lam[g][0] > 0], key=lambda g: -lam[g][0])[:3]
        dropped = {g: lam[g][0] for g in lam if g not in pick and lam[g][0] > 0}
        ch, sc, chans = [], [], []
        for g in pick:
            e = lam[g][1]; mx = float(e.max()) or 1.0; ch.append(g); sc.append(mx); chans.append(np.round(np.sqrt(e / mx) * 255).clip(0, 255).astype(np.uint8))
        while len(chans) < 3: chans.append(np.zeros((p['size'], p['size']), np.uint8))
        lamps = [webp(np.dstack(chans + [np.full_like(chans[0], 255)]))] if pick else []
        pages.append({'id': pid, 'room': p['room'], 'size': p['size'], 'sky': webp(rgbm), 'lamps': lamps, 'ch': ch, 'sSky': sS, 'sCh': sc})
        tot = sum(v[0] for v in lam.values()) or 1; report.append({'page': pid, 'coverage': round(float(cov.mean()), 3), 'channels': ch, 'dropped_share': {g: round(v / tot, 4) for g, v in dropped.items()}})
    groups = [{'id': 'sky', 'k': 1, 'hemi0': {'s': [round(v, 6) for v in sky['s']], 'g': [round(v, 6) for v in sky['g']]}}] + [{'id': g, 'k': 1} for g in GROUPS[1:]]
    D = {'schema': 3, 'place': 'eiffel', 'ver': 'r65-engine-capture', 'enc': {'Rs': 1}, 'maxMiB': 64, 'keepEnv': True, 'groups': groups, 'pages': pages, 'receivers': R, 'lights': L,
         'source': {'kind': 'engine capture (bakeProbe), NOT a Cycles bake', 'contract_commit': C['source_commit'], 'geometry_sha256': C['source_geometry_sha256']}}
    write(out, D); (d / 'encode_report.json').write_text(json.dumps(report, indent=1))
    print('wrote', out, round(pathlib.Path(out).stat().st_size / 1048576, 1), 'MiB;', sum(1 for r in report if r['dropped_share']), 'pages dropped a 4th+ group; worst share',
          max([v for r in report for v in r['dropped_share'].values()] + [0]))


if __name__ == '__main__':
    a = sys.argv[1:]
    {'shell': lambda: shell(*a[1:4]), 'capture': lambda: capture(a[1]), 'encode': lambda: encode(*a[1:5])}[a[0]]()
