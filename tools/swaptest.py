# usage: python3 tools/swaptest.py first 'p2,p3,...' PREFIX — boots `first`, then switches place in the page (as the
# headset does) through the list, rendering each one at 16:00 to /tmp/PREFIX<n>_<place>.jpg and printing GPU memory counts.
import os, sys, json, base64
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
first, seq, pre = sys.argv[1], sys.argv[2].split(','), sys.argv[3]
W = int(os.environ.get('W', 640)); H = int(os.environ.get('H', 480)); VIEW = json.loads(os.environ.get('VIEW', '{"hour": 16}'))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': W, 'height': H}).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)[:300])); pg.on('console', lambda m: errs.append(m.type + ': ' + m.text[:300]) if m.type in ('error', 'warning') and 'GL_' not in m.text and 'WebGL' not in m.text else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa' + os.environ.get('QS', '') + '#' + first); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    print('boot', first, pg.evaluate('window.__qaError || "ok"'), pg.evaluate('JSON.stringify(renderer.info.memory)'), flush=True)
    shot = lambda name: open(f'/tmp/{pre}{name}.jpg', 'wb').write(base64.b64decode(pg.evaluate('(v) => { __qa.view(v); __qa.render(3); return __qa.render(2); }', VIEW).split(',')[1]))
    shot('0_' + first)
    for i, pl in enumerate(seq, 1):
        r = pg.evaluate('(id) => __qa.swap(id)', pl); print('swap', pl, json.dumps(r), flush=True)
        shot(f'{i}_{pl}'); print(' errors so far', errs[-4:], flush=True)
    b.close()
print('all errors', errs[:12])
