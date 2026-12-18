# R9 round 5: the Round 3 benchmark, repeated on the real replacement shader. SwiftShader, one headset eye (960x960, 90 deg,
# standard quality, uLite 1, the sky from its cache, the 4-read shadow filter), as tools/budget.py and rd/graphics-lab/cost_bound.py.
# Per view: the build without the flag (pure baseline), then in one ?bake=1 boot interleaved A/B/A/B/A runs (A = the baked meshes
# drawn with the engine's own lighting, uBk 0; B = baked lighting), each the median of 7 frames; plus draw calls, triangles, the
# receivers' share of the eye's pixels, and shader programs.
# usage: python3 tools/bake/bench.py OUT.json [spot@hour ...]   (default ge-living@16 ge-sofa@16 ge-living@23 ge-sofa@23)
import sys, json, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from harness import boot
views = [a.split('@') for a in sys.argv[2:]] or [['ge-living', '16'], ['ge-sofa', '16'], ['ge-living', '23'], ['ge-sofa', '23']]
JS = r"""async ([spot, hour, ab]) => {
  QUALITY.level = 'standard'; applyQuality(); window.__skyB = 1; window.__soft = 1.9; window.__lite = 1; SHU.uLite.value = 1; if (typeof shadowLite === 'function') shadowLite(1);
  const gl = renderer.getContext(), px = new Uint8Array(4); renderer.setPixelRatio(1); renderer.setSize(960, 960, false);
  const setCam = () => { camera.fov = 90; camera.aspect = 1; camera.updateProjectionMatrix(); };
  __qa.view({ spot, hour: +hour }); setCam(); __qa.render(2); setCam(); skyBigStep('qa'); renderer.shadowMap.needsUpdate = true;
  const frame = () => { skyCubeStep(); if (typeof BAKE !== 'undefined' && BAKE.live) bakeTick(); renderer.setRenderTarget(null); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  frame(); frame(); renderer.shadowMap.autoUpdate = false;
  const med = () => { frame(); frame(); const t = []; for (let i = 0; i < 7; i++) { const t0 = performance.now(); frame(); t.push(performance.now() - t0); } t.sort((a, b) => a - b); return t[3]; };
  const count = () => { const I = renderer.info; I.autoReset = false; I.reset(); renderer.render(scene, camera); const r = { tris: I.render.triangles, calls: I.render.calls }; I.autoReset = true; return r; };
  const out = { spot, hour: +hour, runs: [] };
  if (!ab) { out.runs.push(['base', med()]); out.runs.push(['base', med()]); Object.assign(out, count()); out.programs = renderer.info.programs.length; return out; }
  for (const m of ['A', 'B', 'A', 'B', 'A']) { window.__bkOff = m === 'A' ? 1 : 0; frame(); out.runs.push([m, med()]); }
  window.__bkOff = 0; frame(); Object.assign(out, count()); out.programs = renderer.info.programs.length;
  // the receivers' share of the eye: draw them white over black with depth from the full scene
  const ov = new THREE.MeshBasicMaterial({ color: 0xffffff }), blk = new THREE.MeshBasicMaterial({ color: 0x000000 }), sv = [];
  const hid = []; scene.traverse(o => { if (!o.isMesh || !o.material || !o.visible) return; if (o.isInstancedMesh || o.geometry.isInstancedBufferGeometry || Array.isArray(o.material) || !o.material.isMeshStandardMaterial) { if (!BAKE.meshes.includes(o)) { o.visible = false; hid.push(o); } return; } sv.push([o, o.material]); o.material = BAKE.meshes.includes(o) ? ov : blk; });
  const rt = new THREE.WebGLRenderTarget(240, 240); const cam = camera; renderer.setRenderTarget(rt); renderer.render(scene, cam); const b = new Uint8Array(240 * 240 * 4); renderer.readRenderTargetPixels(rt, 0, 0, 240, 240, b); renderer.setRenderTarget(null);
  sv.forEach(([o, m]) => o.material = m); hid.forEach(o => o.visible = true); let n = 0; for (let i = 0; i < b.length; i += 4) if (b[i] > 128) n++; out.receiverShare = n / (240 * 240); rt.dispose();
  out.bake = { status: BAKE.status, size: BAKE.D.size, groups: BAKE.D.groups.length, gpuBytes: BAKE.D.groups.length * BAKE.D.size * BAKE.D.size * 4 };
  return out; }"""
res = {'renderer': 'SwiftShader, one eye 960x960 at 90 deg, standard quality, uLite 1 (tools/budget.py settings); CPU timing, not the Quest GPU', 'views': []}
with boot(bake=False, W=960, H=960) as pg:
    for s, h in views: r = pg.evaluate(JS, [s, h, False]); res['views'].append({'mode': 'flag off', **r}); print(r, flush=True)
with boot(bake=True, W=960, H=960) as pg:
    for s, h in views:
        r = pg.evaluate(JS, [s, h, True]); A = [t for m, t in r['runs'] if m == 'A']; B = [t for m, t in r['runs'] if m == 'B']
        r['A_mean'] = sum(A) / len(A); r['B_mean'] = sum(B) / len(B); r['change_pct'] = 100 * (r['B_mean'] / r['A_mean'] - 1); r['A_drift_pct'] = 100 * (A[-1] / A[0] - 1)
        res['views'].append({'mode': '?bake=1', **r}); print({k: r[k] for k in ('spot', 'hour', 'A_mean', 'B_mean', 'change_pct', 'A_drift_pct', 'receiverShare', 'calls', 'tris', 'programs')}, flush=True)
    res['errors'] = [e for e in pg.errs if 'map' not in e and 'ReadPixels' not in e][:10]
pathlib.Path(sys.argv[1]).write_text(json.dumps(res, indent=1))
