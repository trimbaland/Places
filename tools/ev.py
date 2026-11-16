# usage: python3 /tmp/ev.py PLACE 'js expression returning JSON-able'
import os, sys, json
from playwright.sync_api import sync_playwright
import os as _os; ROOT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
place, expr = sys.argv[1], sys.argv[2]; errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required", '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': 300, 'height': 400}).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    res = pg.evaluate(expr)
    if os.environ.get('OUT'): open(os.environ['OUT'], 'w').write(json.dumps(res))
    else: print(json.dumps(res))
    b.close()
print('errors', errs[:4])
