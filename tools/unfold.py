# moments of a place's unfolding story (src/18_unfold.js, docs/notes/unfolding.md), whatever the clock:
#   python3 tools/unfold.py PLACE PREFIX '{"name": {"beat": "serenade", "u": 90, "spot"|"seat"|"pos"+"look": ..., "hour": h, "weather": w, "yaw": .., "tilt": .., "fov": .., "keep": true, "pre": "js"}}'
# writes /tmp/PREFIX<name>.jpg. The hour defaults to the beat's own. "list" as the third argument prints the beats instead. Env: W, H, HTML.
import base64, json, os, sys, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); place, pre = sys.argv[1], sys.argv[2]; V = {} if sys.argv[3] == 'list' else json.loads(sys.argv[3])
W, H = int(os.environ.get('W', 960)), int(os.environ.get('H', 720)); errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_context(viewport={'width': W, 'height': H}).new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:400])); pg.on('console', lambda m: errs.append('console: ' + m.text[:500]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript')); t0 = time.time()
    pg.goto('file://' + os.environ.get('HTML', ROOT + '/dist/bar-da-praia.html') + '?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=500); print('boot', pg.evaluate('window.__qaError || "ok"'), round(time.time() - t0), 's', flush=True)
    print(pg.evaluate('UNF.beats.map(b => b.id + " " + b.h.toFixed(2) + (b.cues ? " cues " + b.cues.length : "")).join(" | ")'))
    if not V: print(pg.evaluate('JSON.stringify({spots: SPOTS.map(s => s.id), seats: (LOC.seats ? LOC.seats() : []).map(s => s.id), sunset: SUNSET_H})'))
    for n, v in V.items():
        u = pg.evaluate('''(v) => { QUALITY.level = 'high'; applyQuality(); UNF.forced = null; for (const b of UNF.beats) { if (b.on) { b.on = false; if (b.stop) b.stop(b); } if (b.keep) b.keep(false, b); } const b = UNF.beats.find(x => x.id === v.beat); if (b && v.hour === undefined) v.hour = b.h + (v.u || 0) * UNF.C.rate;
          __qa.view(v); if (v.fov) { camera.fov = v.fov; camera.updateProjectionMatrix(); } if (b) { if (v.keep) { if (b.keep) b.keep(true, b); } else UNF.force(v.beat, v.u || 0); } if (v.pre) (0, eval)(v.pre); __qa.render(3); const r = __qa.render(2); return [r, renderer.info.render.calls, renderer.info.render.triangles]; }''', v)
        open(f'/tmp/{pre}{n}.jpg', 'wb').write(base64.b64decode(u[0].split(',')[1])); print('shot', n, 'calls', u[1], 'tris', u[2], flush=True)
    b.close()
print('errors', errs[:6])
