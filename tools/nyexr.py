# The New Year's Eve show inside the fake headset (tools/fakexr.py): started from the panel's Evening row, stepped through its acts, a change of
# place in the middle of it, the show again in the second place, then a place without one. Lists shaders compiled after loading (should be none).
# python3 tools/nyexr.py venice eiffel capri      -> /tmp/nyexr_<place>.jpg (the left eye)
import os, sys, json, base64
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A, B, C = (sys.argv[1:4] + ['venice', 'eiffel', 'capri'][len(sys.argv) - 1:])[:3]
src = open(ROOT + '/tools/fakexr.py').read(); INIT = src.split('INIT = r"""')[1].split('"""')[0]
STEP = """(T) => { const P = () => new Set(renderer.info.programs.map(p => p.cacheKey)), p0 = P(), r = []; let js = 0, n = 0; const t0 = nyeTick; const gl = renderer.getContext(); let raw = null;
  for (const t of T) { nyeSeek(t); const a = performance.now(); __xrTick(4, 13.9); r.push({ t, shells: Math.round(NYE.g.instanceCount / NYE_ST), smoke: NYE.sg.instanceCount, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, on: NYE.on, F: +Math.max(...NYE.F).toFixed(2), frameMs: Math.round((performance.now() - a) / 4) });
    if (t === T[T.length - 1]) { const c = renderer.domElement, w = c.width, h = c.height, px = new Uint8Array(w / 2 * h * 4); gl.readPixels(0, 0, w / 2, h, gl.RGBA, gl.UNSIGNED_BYTE, px); const k = document.createElement('canvas'); k.width = w / 2; k.height = h; const x = k.getContext('2d'), im = x.createImageData(w / 2, h); for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 2, (h - y) * w * 2), y * w * 2); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; x.putImageData(im, 0, 0); raw = k.toDataURL('image/jpeg', 0.92); } }
  { const s = performance.now(); for (let i = 0; i < 200; i++) { const rs = NYE.rs; NYE.rs = null; nyeTick(0.0139); NYE.rs = rs; } js = (performance.now() - s) / 200; }
  return { r, newPrograms: [...P()].filter(k => !p0.has(k)).map(k => k.slice(0, 80)), tickMs: +js.toFixed(3), glErr: gl.getError(), raw }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); ctx = b.new_context(viewport={'width': 1200, 'height': 620}); ctx.add_init_script(INIT); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript')); pg.goto('file://' + ROOT + '/dist/bar-da-praia.html#' + A)
    pg.wait_for_function('typeof LOC !== "undefined" && LOC && LOC.id && typeof SPOTS !== "undefined" && SPOTS.length && typeof renderer !== "undefined" && renderer && !document.getElementById("loading") || window.__qaError', timeout=900000, polling=1000); pg.wait_for_timeout(4000)
    print('start', pg.evaluate("""async () => { await xrStart(); await new Promise(r => setTimeout(r, 200)); __xrTick(12, 13.9); XUI.tab = 'time'; xuiShow(true); __xrTick(2, 13.9); const o = LOC.xrOptions().map(o => o.label); XUI.lastPress = -9; xuiPress({ id: 'opt:nye' }); const on = NYE.on, t = NYE.t; return { options: o, on, t, spot: SPOTS[XR.si] && SPOTS[XR.si].id, panel: XUI.open, toast: document.getElementById('toast').textContent, err: window.__qaError || null }; }"""), flush=True)
    def acts(pl):
        o = pg.evaluate(STEP, [-3.4, 1.2, 30, 60, 95, 125, 172, 187]); open('/tmp/nyexr_%s.jpg' % pl, 'wb').write(base64.b64decode(o.pop('raw').split(',')[1])); print(pl, json.dumps(o), flush=True)
    acts(A)
    SW = """async (B) => { const iv = setInterval(() => { try { __xrTick(1, 13.9); } catch (e) { } }, 30); const ok = await placeSwap(B); await new Promise(r => setTimeout(r, 800)); clearInterval(iv); __xrTick(6, 13.9); return { ok, place: LOC.id, ready: NYE.ready, live: NYE.live, k: SHU.uNyeK.value, aim: NYE.aim, hour: +ENV.hour.toFixed(2), opts: (LOC.xrOptions ? LOC.xrOptions() : []).map(o => o.label), err: window.__qaError || null }; }"""
    print('swap', pg.evaluate(SW, B), flush=True); pg.evaluate('nyeStart()'); acts(B)
    print('swap', pg.evaluate(SW, C), flush=True); print('errors', errs[:6]); b.close()
