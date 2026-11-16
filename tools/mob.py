import time
from playwright.sync_api import sync_playwright
import os as _os; ROOT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(**p.devices['Pixel 7']); pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html#capri')
    pg.wait_for_function('document.body.classList.contains("clean") && !document.getElementById("loading")', timeout=900000, polling=1000)
    time.sleep(1); pg.screenshot(path='/tmp/mob_a.jpg', quality=70)
    r = {'clean0': pg.evaluate('document.body.classList.contains("clean")'), 'btn': pg.evaluate('getComputedStyle(document.getElementById("uiBtn")).display')}
    pg.tap('#uiBtn', timeout=300000); time.sleep(0.5); r['afterTap'] = pg.evaluate('document.body.classList.contains("clean")'); pg.screenshot(path='/tmp/mob_b.jpg', quality=70)
    pg.evaluate('cpToggleUI()'); r['back'] = pg.evaluate('document.body.classList.contains("clean")')
    cdp = ctx.new_cdp_session(pg)
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': 200, 'y': 450}]}); time.sleep(1.2)
    cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); time.sleep(0.6)
    r['afterHold'] = pg.evaluate('document.body.classList.contains("clean")')
    print(r); b.close()
print('errors', errs[:3])
