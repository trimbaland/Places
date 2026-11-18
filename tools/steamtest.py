import base64
from playwright.sync_api import sync_playwright
ROOT='/home/claude/places'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': 480, 'height': 480}).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#capri'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    for i, t in enumerate([0, 1.3, 2.6, 3.9]):
        u = pg.evaluate('''(t) => { const s = CP.steamAt; __qa.view({ pos: [s[0] + 0.25, s[1] + 0.12, s[2] + 0.25], look: [s[0], s[1] + 0.12, s[2]], hour: 16 }); ENV.time = 100 + t; SHU.uTime.value = 100 + t; QA_STATE.freeze = true; __qa.render(1); return __qa.render(1); }''', t)
        open(f'/tmp/steam_{i}.jpg', 'wb').write(base64.b64decode(u.split(',')[1]))
    print('errors', errs[:3]); b.close()
