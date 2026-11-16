import os, sys, time
from playwright.sync_api import sync_playwright
import os as _os; ROOT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': 412, 'height': 860}).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html#capri')
    pg.wait_for_function('document.getElementById("loading") && getComputedStyle(document.getElementById("loading")).display === "none" || document.getElementById("loading").classList.contains("done") || document.body.classList.contains("clean")', timeout=600000, polling=1000)
    time.sleep(4); pg.screenshot(path='/tmp/ui_a.jpg', quality=70)
    vis = pg.evaluate('["topbar","modes","minimap","sunChip","stick","panel"].map(id => [id, getComputedStyle(document.getElementById(id)).opacity])')
    print('dbg', pg.evaluate('(() => { const e = document.elementFromPoint(300, 400); const r = [document.body.classList.contains("clean"), renderer.domElement.id, e.id || e.tagName]; cpToggleUI(); r.push(document.body.classList.contains("clean")); cpToggleUI(); return r; })()'))
    pg.evaluate('window.__cl = []; new MutationObserver(() => window.__cl.push([performance.now() | 0, document.body.className, new Error().stack.split("\\n").slice(1, 4).join(" | ")])).observe(document.body, { attributes: true, attributeFilter: ["class"] }); const _a = document.body.classList.add.bind(document.body.classList); document.body.classList.add = (...x) => { window.__cl.push(["add", x.join(), new Error().stack.split("\\n").slice(2, 5).join(" | ")]); return _a(...x); }; 1')
    pg.mouse.move(300, 400); pg.mouse.down(); time.sleep(1.2); pg.mouse.up(); time.sleep(0.6); pg.screenshot(path='/tmp/ui_b.jpg', quality=70)
    vis2 = pg.evaluate('document.body.classList.contains("clean")')
    print('cl', pg.evaluate('window.__cl'))
    print('dbg2', pg.evaluate('[CP.lp, CP.cleanInit, typeof PTR_LAST, PTR_LAST.x, PTR_LAST.y]'))
    print('opacity while clean', vis, 'clean after long press:', vis2)
    b.close()
print('errors', errs[:4])
