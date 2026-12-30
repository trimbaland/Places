# Boots a place for its geometry and logic only: nothing is compiled, warmed or drawn, so it takes seconds instead of minutes. For probes
# and logic tests (hands, colliders, boxes). from fastboot import fast;  with fast('country') as pg: pg.evaluate(...)
import os, contextlib
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INIT = "window.__noWarm = 1; const __iv = setInterval(() => { try { QA_STATE.noRender = true; if (renderer && !renderer.__f) { renderer.__f = renderer.compile; renderer.compile = () => { }; } } catch (e) { } if (window.__qa && window.__qa.ready) clearInterval(__iv); }, 4);"
@contextlib.contextmanager
def fast(place, w=412, h=860, extra='', html=None, q='?qa'):
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=True)
        ctx.add_init_script(INIT + extra); pg = ctx.new_page(); pg.errs = []
        pg.on('pageerror', lambda e: pg.errs.append(str(e)[:300])); pg.on('console', lambda m: pg.errs.append('console: ' + m.text[:300]) if m.type == 'error' else None)
        pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
        pg.goto('file://' + (html or ROOT + '/dist/bar-da-praia.html') + q + '#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=300000, polling=100)
        e = pg.evaluate('window.__qaError'); assert not e, e
        try: yield pg
        finally: b.close()
