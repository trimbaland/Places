import os, sys
from playwright.sync_api import sync_playwright
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': 412, 'height': 860}).new_page(); pg.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)[:600])); pg.on('console', lambda m: errs.append(m.type + ': ' + m.text) if m.type in ('error', 'warning') else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + sys.argv[1]); 
    try: pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=240000, polling=1000)
    except Exception as e: print('timeout', e)
    print(pg.evaluate('window.__qaError || "no qaError"'))
    b.close()
for e in errs[:12]: print(e[:600])
import re
import os as _os; ROOT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))
for e in errs:
    if 'shader error' in e: open('/tmp/shader_err.txt','w').write(e)
