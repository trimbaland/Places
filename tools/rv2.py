# usage: python3 /tmp/rv.py PLACE OUTPREFIX 'json views dict' [info]
import base64, os, sys, json
from playwright.sync_api import sync_playwright
import os as _os; ROOT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
place, pre, views = sys.argv[1], sys.argv[2], json.loads(sys.argv[3]); info = len(sys.argv) > 4
W = int(os.environ.get('W', 412)); H = int(os.environ.get('H', 860)); Q = os.environ.get('Q', 'high')
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': W, 'height': H}).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + os.environ.get('HTML', ROOT + '/dist/bar-da-praia.html') + '?qa' + os.environ.get('QS', '') + '#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    print('boot', pg.evaluate('window.__qaError || "ok"'), flush=True)
    if info: print(pg.evaluate('JSON.stringify({spots: SPOTS.map(s => s.id), seats: (LOC.seats ? LOC.seats() : []).map(s => s.id), stages: __qa.stats().stages, draws: __qa.stats().draws})'))
    for name, v in views.items():
        u = pg.evaluate('([v, q, pre]) => { QUALITY.level = q; applyQuality(); __qa.view(v); if (pre) (0, eval)(pre); __qa.render(3); return __qa.render(2); }', [v, Q, os.environ.get('PRE', '')])
        open(f'/tmp/{pre}{name}.jpg', 'wb').write(base64.b64decode(u.split(',')[1])); print('shot', name, flush=True)
    b.close()
print('errors', errs[:6])
