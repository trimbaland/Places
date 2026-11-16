import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': 412, 'height': 860}).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path='vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + os.path.abspath('dist/bar-da-praia.html') + '?qa#paris'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    r = pg.evaluate("() => { const c = document.getElementById('fpsChk'); c.checked = true; c.onchange(); const h = document.getElementById('fpsHud'); const a = [h.style.display, h.textContent]; resTick(0.5); resTick(0.6); return a.concat([h.textContent, LOC.glow ? 'glow' : 'no glow', typeof LOC.preRender]); }"); print('fps toggle:', r)
    print('errors', errs[:3]); b.close()
