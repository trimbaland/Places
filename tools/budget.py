# Headset budget check (v84). Boots a place and, from every viewpoint, draws one headset eye (960x960, 90 degrees, the
# Quest 3S's density) under SwiftShader, timing it against SS Aurora's seated view drawn the same way. Aurora is the
# reference: on the Quest 3S it ran at 72 Hz with the eyes at 0.74, so at full resolution it sits at about 1.35x the
# 13.9 ms budget (see CLAUDE.md "Headset budget rules"). SwiftShader's time tracks per-pixel work (shader maths and
# texture reads), which the cost maps showed is what limits the Quest. Also reports triangles and draw calls per eye and
# the point lights. A place passes when every viewpoint's estimate is under the budget.
# usage: python3 tools/budget.py PLACE [PLACE2 ...]    (env REF=aurora, N=5 frames per view)
import os, sys, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.environ.get('REF', 'aurora'); N = int(os.environ.get('N', 5))
REF_X = 1.35          # Aurora's measured cost on the Quest at full resolution, in budgets
CAP = dict(tris=350000, calls=150, lights=4)
JS = """async ([N]) => {
  QUALITY.level = 'high'; applyQuality(); window.__skyB = 1;
  const out = [], gl = renderer.getContext(), px = new Uint8Array(4);
  renderer.setPixelRatio(1); renderer.setSize(960, 960, false); camera.aspect = 1; camera.fov = 90; camera.updateProjectionMatrix();
  const spots = SPOTS.filter(s => s.seat || s === SPOTS[0]);
  for (const s of spots) {
    __qa.view({ spot: s.id }); camera.fov = 90; camera.aspect = 1; camera.updateProjectionMatrix(); __qa.render(2);
    const t = []; let info = null;
    for (let i = 0; i < N; i++) { const t0 = performance.now(); renderFrame(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - t0); }
    const I = renderer.info; I.autoReset = false; I.reset(); renderer.render(scene, camera); info = { tris: I.render.triangles, calls: I.render.calls }; I.autoReset = true;
    t.sort((a, b) => a - b); out.push({ spot: s.id, ms: t[Math.floor(t.length / 2)], tris: info.tris, calls: info.calls });
  }
  let pl = 0; scene.traverse(o => { if (o.isPointLight) pl++; });
  return { views: out, lights: pl };
}"""
def run(b, place):
    pg = b.new_page(viewport={'width': 960, 'height': 960})
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    r = pg.evaluate(JS, [N]); pg.close(); return r
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ref = run(b, REF); rms = min(v['ms'] for v in ref['views'] if v['spot'] != ref['views'][0]['spot'] or len(ref['views']) == 1)
    print(f'reference {REF}: {rms:.0f} ms SwiftShader = {REF_X} budgets', flush=True)
    worst = 0
    for place in sys.argv[1:]:
        r = run(b, place); fail = []
        print(f'\n{place}: point lights {r["lights"]}' + ('  OVER (cap %d)' % CAP['lights'] if r['lights'] > CAP['lights'] else ''))
        for v in r['views']:
            est = v['ms'] / rms * REF_X; flags = []
            if est > 1.0: flags.append('cost %.1fx' % est)
            if v['tris'] > CAP['tris']: flags.append('tris')
            if v['calls'] > CAP['calls']: flags.append('calls')
            print(f"  {v['spot']:<14} {est:4.2f} budgets ({est * 13.9:5.1f} ms)  tris {v['tris']:>8}  calls {v['calls']:>4}  {'OVER: ' + ', '.join(flags) if flags else 'ok'}")
            worst = max(worst, est)
            if flags: fail.append(v['spot'])
        print(f'  {"PASS" if not fail and r["lights"] <= CAP["lights"] else "FAIL"}', flush=True)
