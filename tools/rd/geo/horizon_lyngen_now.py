# python3 tools/rd/geo/horizon_lyngen_now.py > now.json: Lyngen horizon from the tub seat in the current build (Claude, v75)
import json, sys
from playwright.sync_api import sync_playwright
ROOT='/home/claude/places'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(); pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#lyngen'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    r = pg.evaluate('''() => { const out = [], ex = 0.2, ez = -0.75, ey = 0.88; for (let bb = -180; bb < 180; bb += 2) { const a = bb * Math.PI / 180, dx = Math.sin(a), dz = -Math.cos(a); let m = -90;
        for (let d = 30; d < 62000; d *= 1.01) { const h = lyH(ex + dx * d, ez + dz * d); const e = Math.atan2(h - ey - d * d / 12.74e6, d) * 180 / Math.PI; if (e > m) m = e; } out.push([bb, +m.toFixed(2)]); } return out; }''')
    print(json.dumps(r)); b.close()
