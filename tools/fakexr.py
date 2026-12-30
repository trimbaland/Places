# A fake WebXR headset for the real session code (v79): polyfills navigator.xr, XRWebGLLayer, XRRigidTransform and XRFrame,
# starts xrStart() as the Quest would, and drives frames by hand. Checks the eyes are drawn one after the other (renderEyes),
# the veil opens after arriving, the resolution steps down and back up, an in-headset place change fades and settles, and the
# lab log's visit document (with a fake db) has the v79 fields.
# usage: python3 tools/fakexr.py riad newyork     (first place, place to switch to)
import os, sys, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A, B = (sys.argv[1:3] + ['riad', 'newyork'])[:2]
INIT = r"""
(() => {
  try { localStorage.setItem('xr-lesson', '1'); } catch (e) { }   // the first-time hand lesson has its own test (xrhands.py)
  const I = () => new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
  const fromPQ = (p, q) => { const x = q.x, y = q.y, z = q.z, w = q.w, m = I();
    m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y + z * w); m[2] = 2 * (x * z - y * w); m[4] = 2 * (x * y - z * w); m[5] = 1 - 2 * (x * x + z * z); m[6] = 2 * (y * z + x * w);
    m[8] = 2 * (x * z + y * w); m[9] = 2 * (y * z - x * w); m[10] = 1 - 2 * (x * x + y * y); m[12] = p.x; m[13] = p.y; m[14] = p.z; return m; };
  const inv = m => { // rigid inverse
    const o = I(); o[0] = m[0]; o[1] = m[4]; o[2] = m[8]; o[4] = m[1]; o[5] = m[5]; o[6] = m[9]; o[8] = m[2]; o[9] = m[6]; o[10] = m[10];
    o[12] = -(o[0] * m[12] + o[4] * m[13] + o[8] * m[14]); o[13] = -(o[1] * m[12] + o[5] * m[13] + o[9] * m[14]); o[14] = -(o[2] * m[12] + o[6] * m[13] + o[10] * m[14]); return o; };
  class XRRigidTransform { constructor(p, q) { p = p || { x: 0, y: 0, z: 0 }; q = q || { x: 0, y: 0, z: 0, w: 1 }; this.position = { x: p.x, y: p.y, z: p.z, w: 1 }; this.orientation = { x: q.x, y: q.y, z: q.z, w: q.w }; this.matrix = fromPQ(p, q); } }
  class Space { constructor(T) { this.T = T || I(); } getOffsetReferenceSpace(t) { return new Space(mul(this.T, t.matrix)); } }
  const persp = (l, r, b, t, n, f) => { const m = new Float32Array(16); m[0] = 2 * n / (r - l); m[5] = 2 * n / (t - b); m[8] = (r + l) / (r - l); m[9] = (t + b) / (t - b); m[10] = -(f + n) / (f - n); m[11] = -1; m[14] = -2 * f * n / (f - n); return m; };
  const HEAD = fromPQ({ x: 0, y: 1.2, z: 0 }, { x: 0, y: 0, z: 0, w: 1 });
  class XRFrame { constructor(s) { this.session = s; }
    getViewerPose(space) { const M = mul(inv(space.T), HEAD), pose = { transform: { matrix: M, position: { x: M[12], y: M[13], z: M[14] }, orientation: { x: 0, y: 0, z: 0, w: 1 } }, views: [] };
      for (const e of [-1, 1]) { const V = mul(M, fromPQ({ x: e * 0.032, y: 0, z: 0 }, { x: 0, y: 0, z: 0, w: 1 })); pose.views.push({ eye: e < 0 ? 'left' : 'right', transform: { matrix: V, inverse: { matrix: inv(V) } }, projectionMatrix: persp(-0.1, 0.1, -0.1, 0.1, 0.1, 1000) }); }
      return pose; }
    getPose() { return null; } }
  class XRWebGLLayer { constructor(s, gl, o) { this.scale = (o && o.framebufferScaleFactor) || 1; this.framebuffer = null; const c = gl.canvas; this.framebufferWidth = c.width; this.framebufferHeight = c.height; this.fixedFoveation = 0; (window.__layers = window.__layers || []).push(this.scale); }
    getViewport(v) { const w = this.framebufferWidth / 2, h = this.framebufferHeight; return { x: v.eye === 'left' ? 0 : w, y: 0, width: w, height: h }; } }
  class Session extends EventTarget { constructor() { super(); this.renderState = { baseLayer: null }; this.inputSources = []; this.frameRate = 72; this.supportedFrameRates = new Float32Array([72, 90]); this.cbs = []; this.id = 0; }
    updateRenderState(o) { Object.assign(this.renderState, o); } async requestReferenceSpace() { return new Space(); } requestAnimationFrame(cb) { this.cbs.push(cb); return ++this.id; } cancelAnimationFrame() { }
    async updateTargetFrameRate(r) { this.frameRate = r; } async end() { this.dispatchEvent(new Event('end')); } }
  window.XRRigidTransform = XRRigidTransform; window.XRFrame = XRFrame; window.XRWebGLLayer = XRWebGLLayer;
  window.__xrT = performance.now(); window.__xrTick = (n, ms) => { const s = window.__xrS; for (let i = 0; i < n; i++) { const cbs = s.cbs; s.cbs = []; window.__xrT = Math.max(window.__xrT + ms, performance.now()); const f = new XRFrame(s); for (const cb of cbs) cb(window.__xrT, f); } };
  Object.defineProperty(navigator, 'xr', { value: { isSessionSupported: async () => true, requestSession: async () => (window.__xrS = new Session()), addEventListener() { } }, configurable: true });
  const mx = WebGL2RenderingContext.prototype; mx.makeXRCompatible = function () { return Promise.resolve(); };
  window.__docs = []; window.claude = { use: async () => ({ doc: id => ({ set: async d => { window.__docs.push([id, d]); } }) }) };
})();
"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': 960, 'height': 540}); ctx.add_init_script(INIT); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type in ('error',) else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + os.environ.get('HTML', ROOT + '/dist/bar-da-praia.html') + os.environ.get('QS', '') + '#' + A)
    pg.wait_for_function('typeof LOC !== "undefined" && LOC && LOC.id && typeof SPOTS !== "undefined" && SPOTS.length && typeof renderer !== "undefined" && renderer && !document.getElementById("loader") || window.__qaError', timeout=900000, polling=1000)
    pg.wait_for_timeout(5000)
    out = {}
    out['start'] = pg.evaluate("""async () => { await xrStart(); await new Promise(r => setTimeout(r, 200)); const s0 = { on: XR.on, presenting: renderer.xr.isPresenting, settle: !!XR.settle, layers: (window.__layers || []).slice() };
      __xrTick(30, 13.9); const gl = renderer.getContext(); return Object.assign(s0, { afterSettle: !!XR.settle, fade: +XR.fade.toFixed(2), calls: renderer.info.render.calls, cpuMs: +(XR.cpuS * 1000).toFixed(1), eyesCams: EYES.cams.length, err: window.__qaError || null }); }""")
    out['frames'] = pg.evaluate("""() => { __xrTick(40, 13.9); const gl = renderer.getContext(), w = renderer.domElement.width, h = renderer.domElement.height, a = new Uint8Array(4 * 64);
      gl.readPixels(w / 4 - 4, h / 2 - 4, 8, 8, gl.RGBA, gl.UNSIGNED_BYTE, a); let lum = 0; for (let i = 0; i < a.length; i += 4) lum += a[i] + a[i + 1] + a[i + 2];
      return { fade: +XR.fade.toFixed(2), veil: XR.veil.visible, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, leftEyeLum: Math.round(lum / 64), fps: XR.st && +XR.st.fps.toFixed(1) }; }""")
    # resolution controller: fake a GPU-bound slow headset, then plenty of headroom
    out['res'] = pg.evaluate("""() => { const L0 = (window.__layers || []).length, r = [];
      XR.fov = XR.fovMax === undefined ? 0.5 : XR.fovMax; for (let i = 0; i < 1300; i++) { XR.ft = 1 / 30; XR.cpuS = 0.008; XR.t += 1 / 72; xrResTick(1 / 72); if (i % 100 === 0) r.push(XR.resI | 0); }
      const down = XR.resI | 0, mem = xrResMem(LOC.id); for (let i = 0; i < 3000; i++) { XR.ft = 1 / 80; XR.cpuS = 0.004; XR.t += 1 / 72; xrResTick(1 / 72); }
      const up = XR.resI | 0; for (let i = 0; i < 400; i++) { XR.ft = 1 / 30; XR.cpuS = 0.03; XR.t += 1 / 72; xrResTick(1 / 72); }
      __xrTick(4, 13.9); return { steps: r, down, remembered: mem, upAfterHeadroom: up, cpuBoundStays: XR.resI | 0, layers: (window.__layers || []).slice(L0), baseScale: XR.session.renderState.baseLayer.scale, err: window.__qaError || null }; }""")
    out['smooth'] = pg.evaluate("""() => { xrPicApply('smooth'); const r = []; XR.fov = XR.fovMax; for (let i = 0; i < 1300; i++) { XR.ft = 1 / 30; XR.cpuS = 0.008; XR.t += 1 / 72; xrResTick(1 / 72); if (i % 100 === 0) r.push(XR.resI); }
      const low = XR.resI; xrPicApply('sharp'); return { smoothSteps: r, smoothLow: low, sharpAfter: XR.resI, scale: XR.session.renderState.baseLayer.scale, fovMax: XR.fovMax }; }""")
    out['cost'] = pg.evaluate("""async () => { const vis0 = []; scene.traverse(o => { if (o.isMesh && o.visible) vis0.push(o); }); const sm = renderer.shadowMap, r0 = sm.render;
      XUI.tab = 'rdperf'; XUI.lastPress = -9; xuiPress({ id: 'rdperf' }); const started = !!XC; if (!XC) return { started, tab: XUI.tab, rd: !!window.__rdPerf }; const B = XC.B.map(b => b.id + ':' + b.n); let n = 0;
      while (XC && n < 20000) { const ms = 14 + (skyMesh.visible ? 6 : 0) + (sm.render === r0 ? 3 : 0) + (XR.scale < 0.9 ? 0 : 4); xrCostTick(ms / 1000); n++; }
      await new Promise(r => setTimeout(r, 300)); const d = window.__docs.filter(x => x[0].startsWith('perf/')), last = d.length ? d[d.length - 1][1] : null; let lost = 0; vis0.forEach(o => { if (!o.visible) lost++; });
      return { buckets: B, frames: n, running: !!XC, restoredShadow: sm.render === r0, skyVis: skyMesh.visible, lostVisible: lost, scale: XR.scale, rows: last && last.rows.map(r => r.id + ' ' + (r.saveMs == null ? '-' : r.saveMs.toFixed(1))), report: last && last.report.split(String.fromCharCode(10)).slice(0, 4) }; }""")
    out['swap'] = pg.evaluate("""async (B) => { const fades = []; let busy = true; const iv = setInterval(() => { try { __xrTick(1, 13.9); fades.push(+XR.fade.toFixed(2)); } catch (e) { fades.push('E:' + e.message); } }, 20);
      const t0 = performance.now(); const ok = await placeSwap(B); const ms = performance.now() - t0; const settleOn = !!XR.settle;
      await new Promise(r => setTimeout(r, 1500)); clearInterval(iv); __xrTick(60, 13.9);
      return { ok, place: LOC.id, swapMs: Math.round(ms), settleAtEnd: settleOn, settleNow: !!XR.settle, fadeNow: +XR.fade.toFixed(2), firstFades: fades.slice(0, 14), err: window.__qaError || null, calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; }""", B)
    out['log'] = pg.evaluate("""async () => { __xrTick(80, 13.9); for (let i = 0; i < 25; i++) { XR.st.acc = 0.999; __xrTick(1, 13.9); } labVisitSave(labS().vis, 'test'); await new Promise(r => setTimeout(r, 300));
      const d = window.__docs.filter(x => x[0].startsWith('smooth/')); const last = d.length ? d[d.length - 1][1] : null;
      return { docs: d.map(x => x[0]), last: last && { place: last.place, why: last.why, ver: last.ver, cpuMs: last.cpuMs, gpuMs: last.gpuMs, scale: last.scale, hitches: last.hitches && { n: last.hitches.n, worst: last.hitches.worst.slice(0, 3) }, calls: last.calls, fps: last.fps } }; }""")
    for k, v in out.items(): print(k, json.dumps(v)[:1500], flush=True)
    print('errors', errs[:8])
    b.close()
