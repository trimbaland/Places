# usage: PLACE=bangkok python3 test.py checks|shots|all   (shots read views.json)
import os, sys, json, time, base64
from playwright.sync_api import sync_playwright
mode, place = sys.argv[1], os.environ.get('PLACE', 'paraty'); errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_context(viewport={'width': 412, 'height': 860}, device_scale_factor=1).new_page()
    pg.on('pageerror', lambda e: errs.append('PAGEERROR ' + str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path='vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + os.path.abspath('dist/bar-da-praia.html') + '?qa#' + place)
    pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    e = pg.evaluate('window.__qaError || null')
    if e: print('BOOT ERROR', e); sys.exit(1)
    if mode in ('checks', 'all'):
        R = pg.evaluate('() => __qa.checks()')
        for k, v in R.items():
            print(f'== {k}: {len(v)}')
            for s in v[:6]: print('    ' + str(s)[:200])
    if mode in ('shots', 'all'):
        for v in json.load(open('views.json')):
            t = time.time(); pg.evaluate('o => __qa.view(o)', v); u = pg.evaluate('() => { __qa.render(3); return __qa.render(2); }')
            open(f"shots/{v['name']}.jpg", 'wb').write(base64.b64decode(u.split(',')[1])); print('shot', v['name'], round(time.time() - t, 1), 's', flush=True)
    b.close()
for x in errs[:8]: print(x)
