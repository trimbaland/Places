import os, sys, json, base64
from playwright.sync_api import sync_playwright
import os as _os; ROOT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
places = sys.argv[1].split(',')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for place in places:
        errs = []
        pg = b.new_context(viewport={'width': 640, 'height': 480}).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type in ('error', 'warning') and 'GL_' not in m.text else None)
        pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
        pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
        print(place, 'boot', pg.evaluate('window.__qaError || "ok"'), flush=True)
        print(' bake', pg.evaluate('typeof BAKE !== "undefined" ? JSON.stringify(BAKE.status) : null'), flush=True)
        u = pg.evaluate('() => { __qa.view({hour: 16}); __qa.render(3); return __qa.render(2); }'); open(f'/tmp/qa_{place}.jpg', 'wb').write(base64.b64decode(u.split(',')[1]))
        if place == "capri" and os.environ.get("MOTION"):
            print(' motion', json.dumps(pg.evaluate('__qa.motion ? __qa.motion() : null'))[:600], flush=True)
            print(' audio', json.dumps(pg.evaluate('__qa.audio ? __qa.audio() : null'))[:300], flush=True)
        errs = [e for e in errs if "'map' parameter is undefined" not in e]; print(' errors', errs[:5], flush=True); pg.close()
    b.close()
