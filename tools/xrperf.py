# Frame-cost probe for the headset: per place, the main thread's cost of a frame (JS + WebGL submission, not GPU time),
# draw calls, the shadow pass, environment-map refreshes and the in-headset room capture, and whether any of them compiles
# shaders after loading (a compile in the headset is a stall of hundreds of ms: black edges when you turn your head).
# usage: python3 tools/xrperf.py paraty,capri,...   (HTML=... to test another build)
import os, sys, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
places = sys.argv[1].split(',')
JS = r"""
(o) => {
  const now = () => performance.now(), gl = renderer.getContext();
  const nprog = () => renderer.info.programs ? renderer.info.programs.length : -1;
  const R = { place: LOC.id };
  __qa.view(o.v); QA_STATE.freeze = false; ENV.rate = 0;
  // as in the headset: no bloom, the shadow map redrawn only when asked
  const xr0 = XR.on;
  const rend = () => { const t0 = now(); renderer.setRenderTarget(null); renderer.render(scene, camera); const t = now() - t0; gl.finish(); return t; };
  for (let i = 0; i < 4; i++) { QA_STATE.noRender = true; step(0.016); QA_STATE.noRender = false; rend(); }
  renderer.shadowMap.autoUpdate = false;
  const med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  const st = []; for (let i = 0; i < 9; i++) st.push(rend()); R.render = +med(st).toFixed(1); R.renderMin = +Math.min(...st).toFixed(1);
  R.calls = renderer.info.render.calls; R.tris = renderer.info.render.triangles;
  // both eyes, as WebXR draws them: one ArrayCamera, every object drawn once per eye
  const dw = renderer.domElement.width, dh = renderer.domElement.height, mk = (x) => { const c = camera.clone(); c.viewport = new THREE.Vector4(x, 0, dw / 2, dh); c.updateMatrixWorld(); return c; };
  const ac = new THREE.ArrayCamera([mk(0), mk(dw / 2)]); ac.position.copy(camera.position); ac.quaternion.copy(camera.quaternion); ac.projectionMatrix.copy(camera.projectionMatrix); ac.updateMatrixWorld();
  const rs = () => { const t0 = now(); renderer.render(scene, ac); const t = now() - t0; gl.finish(); return t; };
  rs(); const ss = []; for (let i = 0; i < 7; i++) ss.push(rs()); R.stereo = +med(ss).toFixed(1); R.stereoMin = +Math.min(...ss).toFixed(1); R.stereoCalls = renderer.info.render.calls;
  // v79: the same two eyes drawn one after the other (renderEyes, 03), as the headset now does
  if (typeof renderEyes === 'function') { const re = () => { const t0 = now(); renderEyes(scene, ac); const t = now() - t0; gl.finish(); return t; };
    re(); const es = []; for (let i = 0; i < 7; i++) es.push(re()); R.eyes = +med(es).toFixed(1); R.eyesMin = +Math.min(...es).toFixed(1); R.eyesCalls = renderer.info.render.calls;
    const rd = () => { const w = renderer.domElement.width, h = renderer.domElement.height, a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
    renderer.shadowMap.needsUpdate = true; rs(); rs(); const A = rd(); re(); const B = rd(); let d = 0, n = 0; for (let i = 0; i < A.length; i += 4) { const e = Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]); d += e; if (e > 9) n++; }
    R.eyesDiff = +(d / (A.length / 4 * 3)).toFixed(3); R.eyesDiffPx = +(100 * n / (A.length / 4)).toFixed(3); }
  const sh = []; for (let i = 0; i < 5; i++) { renderer.shadowMap.needsUpdate = true; sh.push(rs()); } R.stereoShadow = +med(sh).toFixed(1); R.callsShadow = renderer.info.render.calls;
  const sj = []; for (let i = 0; i < 5; i++) { const t0 = now(); QA_STATE.noRender = true; step(0.016); QA_STATE.noRender = false; sj.push(now() - t0); } R.stepJS = +med(sj).toFixed(1);
  let nObj = 0, nMesh = 0; const mats = new Set(); scene.traverse(x => { nObj++; if (x.isMesh) nMesh++; if (x.material) [].concat(x.material).forEach(m => mats.add(m)); });
  R.objects = nObj; R.meshes = nMesh; R.materials = mats.size; R.programs = nprog();
  { const t0 = now(); scene.updateMatrixWorld(true); R.matrixAll = +(now() - t0).toFixed(1); }
  // the refresh the headset runs every few seconds (outdoor places: the sky PMREM; indoor: one capture face per frame)
  const p0 = nprog();
  if (LOC.sceneEnv && SCENV.ok) {
    XR.on = true; SCENV.job = { face: 0 }; const f = [];
    for (let i = 0; i < 6; i++) { const t0 = now(); sceneEnvStep(); f.push(+(now() - t0).toFixed(1)); gl.finish(); R['after' + i] = 0; rend(); }
    XR.on = xr0; R.capFaces = f; R.capNewPrograms = nprog() - p0;
    const q0 = nprog(); SCENV.job = { face: 0 }; XR.on = true; const g = []; for (let i = 0; i < 6; i++) { const t0 = now(); sceneEnvStep(); g.push(+(now() - t0).toFixed(1)); gl.finish(); rend(); } XR.on = xr0; R.capFaces2 = g; R.capNewPrograms2 = nprog() - q0;
  } else {
    const f = []; for (let i = 0; i < 3; i++) { const t0 = now(); updateEnvMap(true); f.push(+(now() - t0).toFixed(1)); gl.finish(); }
    R.envRefresh = f; R.envNewPrograms = nprog() - p0;
  }
  { const t0 = now(); renderer.render(scene, camera); R.renderAfterEnv = +(now() - t0).toFixed(1); gl.finish(); }
  R.renderAgain = +rend().toFixed(1);
  // geometry/texture memory
  R.geos = renderer.info.memory.geometries; R.texs = renderer.info.memory.textures;
  renderer.shadowMap.autoUpdate = true;
  return R;
}
"""
VIEW = json.loads(os.environ.get('VIEW', '{"rel": -30}'))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for place in places:
        errs = []
        pg = b.new_context(viewport={'width': 960, 'height': 960}).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
        pg.goto('file://' + os.environ.get('HTML', ROOT + '/dist/bar-da-praia.html') + '?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
        e = pg.evaluate('window.__qaError || null')
        if e: print(place, 'BOOT ERROR', e[:300], flush=True); pg.close(); continue
        seat = pg.evaluate('(() => { const s = LOC.seats ? LOC.seats()[0] : null; return s ? s.id : null; })()')
        v = dict(VIEW); v.update({'seat': seat} if seat else {'spot': pg.evaluate('SPOTS[0].id')})
        r = pg.evaluate(JS, {'v': v})
        print(json.dumps(r), flush=True)
        if errs: print(' errors', errs[:4], flush=True)
        pg.close()
    b.close()
