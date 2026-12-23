"""What the baked light costs or saves per headset eye: the same views timed with the place's own light and with the baked one, turn about, the way tools/budget.py draws an eye.
SwiftShader overcharges texture reads, so on a real GPU the baked side should come out better than here. usage: cost.py place,place [spots per place]"""
import pathlib, sys
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; NS = int(sys.argv[2]) if len(sys.argv) > 2 else 2
JS = r"""async (NS) => { QUALITY.level = 'standard'; applyQuality(); window.__skyB = 1; window.__soft = 1.9; window.__lite = 1; SHU.uLite.value = 1; if (typeof shadowLite === 'function') shadowLite(1);
  const gl = renderer.getContext(), px = new Uint8Array(4); renderer.setPixelRatio(1); renderer.setSize(960, 960, false); const cam = () => { camera.fov = 90; camera.aspect = 1; camera.updateProjectionMatrix(); };
  const frame = () => { skyCubeStep(); renderer.setRenderTarget(null); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  const seats = SPOTS.filter(s => s.seat), pick = [SPOTS[0], ...seats].slice(0, NS), out = [], night = LOC.id === 'trombeta' ? 25 : LOC.id === 'lyngen' ? 20 : SUNSET_H + 2;
  for (const [s, h] of pick.map(s => [s, null]).concat([[pick[0], night]])) { const v = { spot: s.id }; if (h) v.hour = h; const t = [[], []];
    for (const off of [1, 0]) { window.__bkOff = off; __qa.view(v); cam(); __qa.render(1); cam(); }
    skyBigStep('qa'); renderer.shadowMap.needsUpdate = true; frame(); renderer.shadowMap.autoUpdate = false; let tris = 0;
    for (let k = 0; k < 3; k++) for (const off of k % 2 ? [0, 1] : [1, 0]) { window.__bkOff = off; bakeTick(); frame(); const t0 = performance.now(); frame(); t[off].push(performance.now() - t0); tris = Math.max(tris, renderer.info.render.triangles); }
    renderer.shadowMap.autoUpdate = true; const med = a => a.sort((x, y) => x - y)[1]; const I = renderer.info; out.push([s.id + (h ? ' night' : ''), Math.round(med(t[1])), Math.round(med(t[0])), Math.round(tris / 1000), I.render.calls]); }
  return out; }"""
with sync_playwright() as p:
    for place in sys.argv[1].split(','):
        b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 960, 'height': 960}); pg.route('**/three.min.js', lambda r: r.fulfill(path=str(ROOT / 'vendor/three.min.js'), content_type='application/javascript'))
        pg.goto('file://' + str(ROOT / 'dist/bar-da-praia.html') + '?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000); pg.wait_for_function('!BAKE.D || BAKE.D.wait === 0', timeout=60000)
        r = pg.evaluate(JS, NS); print(place, '| ' + ' | '.join(f'{s}: {a} -> {c} ms ({(c / a - 1) * 100:+.0f} %), {t}k tris, {n} calls' for s, a, c, t, n in r), flush=True); b.close()
