# R9 round 5: a small Playwright harness for the bake work (boot a place with or without ?bake=1, render views, run JS).
import os, sys, json, base64, contextlib, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
@contextlib.contextmanager
def boot(place='eiffel', bake=True, W=960, H=720, html=None, extra_qs=''):
    errs = []
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = b.new_context(viewport={'width': W, 'height': H}).new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)[:400])); pg.on('console', lambda m: errs.append(m.type + ': ' + m.text[:400]) if m.type in ('error', 'warning') or '[bake]' in m.text else None)
        pg.route('**/three.min.js', lambda r: r.fulfill(path=str(ROOT / 'vendor/three.min.js'), content_type='application/javascript'))
        url = 'file://' + str(html or ROOT / 'dist/bar-da-praia.html') + '?qa' + ('&bake=1' if bake else '') + extra_qs + '#' + place
        pg.goto(url); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
        err = pg.evaluate('window.__qaError || null')
        if err: raise RuntimeError('boot failed: ' + err)
        pg.errs = errs
        yield pg
        b.close()
def shot(pg, view, path, pre='', q='high'):
    u = pg.evaluate('([v, q, pre]) => { QUALITY.level = q; applyQuality(); __qa.view(v); if (pre) (0, eval)(pre); __qa.render(3); return __qa.render(2); }', [view, q, pre])
    open(path, 'wb').write(base64.b64decode(u.split(',')[1]))
