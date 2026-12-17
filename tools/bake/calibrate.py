# R9 round 5: the grey-card calibration. For each baked light group, the receivers are drawn into their uv2 charts (one texel per
# baked texel) as an 18% grey card, and the linear pre-tonemap radiance each texel sends is read twice: lit by the engine's own
# lighting with only that group on (no sun; the room capture re-taken in that state), and lit by the baked map with the runtime's
# gain formula at k = 1. The least-squares ratio is the group's calibration factor. Sky: two runtime terms (the hemisphere light
# and the daylight fill lights) fitted jointly over several hours. Also measured: how much of the engine's indirect light by day
# comes from the sun (the bake has no sun yet). Writes calib.json and atlas-space comparison images.
# usage: python3 tools/bake/calibrate.py OUTDIR      (needs a build with the bake data, tools/bake/encode.py)
import sys, json, base64, pathlib, numpy as np
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from harness import boot
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
SKY_HOURS = [12.0, 16.5, 19.5, 20.9, 21.6, 22.2, 23.0]; LAMP_HOUR = 23.0
JS = r"""
window.__cal = {
  save() { const D = BAKE.D; return { pl: PLIGHTS.map(p => p.L.intensity), pt: [], hemi: hemi.intensity, sun: sunLight.intensity, on: SHU.uLightOn.value.clone(),
    other: (() => { const a = []; scene.traverse(o => { if (o.isLight && !o.isHemisphereLight && !o.isDirectionalLight) a.push([o, o.intensity]); }); return a; })() }; },
  restore(S) { PLIGHTS.forEach((p, i) => p.L.intensity = S.pl[i]); hemi.intensity = S.hemi; sunLight.intensity = S.sun; SHU.uLightOn.value.copy(S.on); S.other.forEach(([o, v]) => o.intensity = v); },
  iso(gid, keepSun) {   // only group gid lights the engine; the capture is re-taken in that state
    const D = BAKE.D, grpOf = L => { const b = D.lights.find(b => b.L === L); return b ? b.group : null; };
    scene.traverse(o => { if (o.isLight && !o.isHemisphereLight && !o.isDirectionalLight && grpOf(o) !== gid) o.intensity = 0; });
    if (gid !== 'sky') { hemi.intensity = 0; scene.traverse(o => { if (o.isAmbientLight) o.intensity = 0; }); }
    const comp = { chandelier: 'x', lamps: 'y', terrace: 'z', bed: 'w' }, v = SHU.uLightOn.value; for (const c of ['x', 'y', 'z', 'w']) if (comp[gid] !== c) v[c] = 0;
    if (!keepSun) sunLight.intensity = 0; sceneEnvUpdate(true); },
  gain(gid, comp) {   // the runtime formula (bakeTick) with k = 1, only this group (and for the sky only one of its two terms)
    const D = BAKE.D, U = BAKE.U; U.uBkG.value.forEach(v => v.set(0, 0, 0));
    const i = D.groups.findIndex(g => g.id === gid), G = D.groups[i], v = U.uBkG.value[i];
    if (gid === 'sky') { if (comp === 'h') v.set(hemi.color.r, hemi.color.g, hemi.color.b).multiplyScalar(hemi.intensity);
      else for (const b of D.lights) if (b.group === 'sky' && b.L) v.addScaledVector(new THREE.Vector3(b.L.color.r, b.L.color.g, b.L.color.b), b.L.intensity); }
    else for (const b of D.lights) if (b.group === gid && b.L) { const f = b.L.intensity / (b.mult || 1) * b.w; v.x += b.L.color.r * f; v.y += b.L.color.g * f; v.z += b.L.color.b * f; }
    v.multiplyScalar(G.scale); return [v.x, v.y, v.z]; },
  run(gid, hour, comps, keepSun) {
    __qa.view({ spot: 'ge-living', hour }); window.__bkHold = 1; BAKE.U.uBk.value = 1;
    const S = this.save(); this.iso(gid, keepSun); const r = { eng: bakeProbe('engine'), hemi: [hemi.color.r * hemi.intensity, hemi.color.g * hemi.intensity, hemi.color.b * hemi.intensity], bake: {}, gains: {} };
    for (const c of comps) { r.gains[c] = this.gain(gid, c); r.bake[c] = bakeProbe('bake'); }
    this.restore(S); sceneEnvUpdate(true); window.__bkHold = 0; return r; } };
"""
lumW = np.array([0.2126, 0.7152, 0.0722])
def arr(b64, n): return np.frombuffer(base64.b64decode(b64), np.float32).reshape(n, n, 4)[::-1]   # rows top-down, like the bake
def tm(x, ex): y = x * ex; return np.clip((y / (1 + y)) ** (1 / 2.2) * 255, 0, 255).astype(np.uint8)
res = {'method': 'uv2-space probe: receivers drawn into their charts with an 18% grey albedo; linear radiance without the sun, before tone mapping; engine = place lighting with one group on (room capture re-taken), bake = maps with the runtime gain at k = 1',
       'groups': {}}
with boot(W=640, H=480) as pg:
    pg.evaluate(JS); n = pg.evaluate('BAKE.D.size'); groups = pg.evaluate('BAKE.D.groups.map(g => g.id)')
    sky = []
    for h in SKY_HOURS:
        r = pg.evaluate('([h]) => __cal.run("sky", h, ["h", "f"], false)', [h]); sky.append((h, r)); print('sky', h, flush=True)
    sun = {}
    for h in (16.5, 20.9):
        r = pg.evaluate('([h]) => __cal.run("sky", h, [], true)', [h]); sun[h] = r; print('sun', h, flush=True)
    lamp = {}
    for g in groups:
        if g == 'sky': continue
        lamp[g] = pg.evaluate('([g, h]) => __cal.run(g, h, ["l"], false)', [g, LAMP_HOUR]); print(g, flush=True)
    status = pg.evaluate('BAKE.status'); errs = pg.errs
mask = None
# ---------- sky: mean(E) = a * mean(Rh) + b * mean(Rf), one equation per hour ----------
# Mean matching, not a per-texel least-squares fit: the bake's falloff from the windows is steeper than the engine's (whose rooms
# falloff is clamped to [lo, hi]) and it is dark where furniture really occludes, so a per-texel fit is pulled about by the shape
# difference. Matching the mean keeps the room's overall level, which the existing exposure system was tuned for. Texels the bake
# finds occluded (under the sofa, behind the commode) are left out of the means: the engine lights them, nobody sees them.
for h, r in sky:
    E = arr(r['eng'], n); m = E[..., 3] > 0.5; mask = m if mask is None else mask & m
Rh0 = arr(sky[1][1]['bake']['h'], n)[..., :3] @ lumW; vis = mask & (Rh0 > 0.15 * np.median(Rh0[mask]))
# per channel, so the bake keeps the engine's colour balance by day (the engine's room capture warms the sky light with the carpet's
# bounce; the bake has that bounce too, but its sky term is tinted by the hemisphere colour, which is bluer)
A, Bc = [], []
for c in range(3):
    X, Y = [], []
    for h, r in sky:
        E = arr(r['eng'], n)[..., c]; Rh = arr(r['bake']['h'], n)[..., c]; Rf = arr(r['bake']['f'], n)[..., c]
        X.append([Rh[vis].mean(), Rf[vis].mean()]); Y.append(E[vis].mean())
    X = np.array(X); Y = np.array(Y); W = 1 / np.maximum(Y, 1e-6)          # relative error per hour (night counts as much as noon)
    (ac, bc), *_ = np.linalg.lstsq(X * W[:, None], Y * W, rcond=None)
    if bc < 0: ac = float(((X[:, 0] * W) @ (Y * W)) / ((X[:, 0] * W) @ (X[:, 0] * W))); bc = 0.0
    A.append(float(ac)); Bc.append(float(bc))
a, b = np.array(A), np.array(Bc)
skyrep = []
for h, r in sky:
    E = arr(r['eng'], n)[..., :3]; B = a[None, None] * arr(r['bake']['h'], n)[..., :3] + b[None, None] * arr(r['bake']['f'], n)[..., :3]
    q = (E @ lumW)[vis] / np.maximum((B @ lumW)[vis], 1e-9)
    skyrep.append({'hour': h, 'engine_mean': float((E @ lumW)[vis].mean()), 'bake_mean': float((B @ lumW)[vis].mean()), 'mean_ratio': float((E @ lumW)[vis].mean() / max((B @ lumW)[vis].mean(), 1e-9)),
                   'texel_ratio_p10': float(np.percentile(q, 10)), 'texel_ratio_p50': float(np.median(q)), 'texel_ratio_p90': float(np.percentile(q, 90)),
                   'engine_rgb_mean': E[vis].mean(0).round(5).tolist(), 'bake_rgb_mean': B[vis].mean(0).round(5).tolist()})
    if h in (16.5, 21.6, 23.0):
        ex = 0.6 / max(np.percentile((E @ lumW)[mask], 90), 1e-6); img = np.concatenate([tm(E, ex), tm(B, ex)], 1); Image.fromarray(img).save(out / f'atlas_sky_{h}.png')
res['groups']['sky'] = {'k': 1.0, 'a': a.round(5).tolist(), 'b': b.round(5).tolist(), 'hours': skyrep}
for h, r in sun.items():
    Es = arr(r['eng'], n)[..., :3] @ lumW; E0 = arr(dict(sky)[h]['eng'], n)[..., :3] @ lumW
    res.setdefault('sun_bounce', {})[str(h)] = {'engine_with_sun_mean': float(Es[mask].mean()), 'engine_without_sun_mean': float(E0[mask].mean()), 'sun_share_of_indirect': float(1 - E0[mask].mean() / max(Es[mask].mean(), 1e-9))}
# ---------- lamps: k per group in the room; groups outside the room use the in-room mean (physical prior) ----------
ks = {}
for g, r in lamp.items():
    E = arr(r['eng'], n)[..., :3]; R = arr(r['bake']['l'], n)[..., :3]; e = (E @ lumW)[mask]; rr = (R @ lumW)[mask]
    lit = rr > 0.15 * np.median(rr[rr > 0]) if (rr > 0).any() else rr >= 0
    k = float(e[lit].mean() / max(rr[lit].mean(), 1e-12)); ks[g] = k
    q = e / np.maximum(k * rr, 1e-9); sig = lit & (e > 0.02 * max(e.max(), 1e-9))
    res['groups'][g] = {'k_fit': k, 'engine_mean': float(e.mean()), 'bake_mean_at_k1': float(rr.mean()), 'gain_at_k1': r['gains']['l'],
                        'ratio_p10': float(np.percentile(q[sig], 10)) if sig.any() else None, 'ratio_p50': float(np.median(q[sig])) if sig.any() else None, 'ratio_p90': float(np.percentile(q[sig], 90)) if sig.any() else None}
    ex = 0.6 / max(np.percentile(e, 90), 1e-6); Image.fromarray(np.concatenate([tm(E, ex), tm(k * R, ex)], 1)).save(out / f'atlas_{g}.png')
inroom = [ks[g] for g in ('chandelier', 'lamps') if g in ks]; kin = float(np.exp(np.mean(np.log(inroom)))) if inroom else 1.0
for g in ks:
    res['groups'][g]['k'] = ks[g] if g in ('chandelier', 'lamps') else kin
    res['groups'][g]['k_rule'] = 'own fit (light in the room)' if g in ('chandelier', 'lamps') else 'geometric mean of the in-room fits (the engine light is outside the room: it reaches it only through the doors, or through the walls, which the engine does not occlude)'
res['summary'] = 'sky a=%s b=%s; lamps k: %s' % (np.round(a, 3).tolist(), np.round(b, 3).tolist(), ', '.join('%s %.3f' % (g, res['groups'][g]['k']) for g in ks))
res['status'] = status; res['texels'] = int(mask.sum()); res['texels_in_means'] = int(vis.sum())
(out / 'calib.json').write_text(json.dumps(res, indent=1)); print(json.dumps(res, indent=1)); print('\n'.join(e for e in errs if 'map' not in e and 'ReadPixels' not in e)[:2000])
