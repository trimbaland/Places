# Before/after renders of the same views from two builds, side by side: /tmp/ab_<place>.jpg (left: A, right: B).
# usage: A=/path/a.html B=/path/b.html python3 tools/abview.py place1,place2 ['{"name": VIEW, ...}']
# Without views: the place's first two spots at 14:00 and 35 minutes after sunset.
import os, sys, json, base64, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
places = sys.argv[1].split(','); views = json.loads(sys.argv[2]) if len(sys.argv) > 2 else None
W = int(os.environ.get('W', 480)); H = int(os.environ.get('H', 640))
builds = [os.environ.get('A', ROOT + '/dist/bar-da-praia.html'), os.environ['B']]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for place in places:
        shots = []
        for html in builds:
            errs = []; pg = b.new_context(viewport={'width': W, 'height': H}).new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' else None)
            pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
            pg.goto('file://' + html + '?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
            e = pg.evaluate('window.__qaError || null')
            if e: print(place, html, 'BOOT ERROR', e[:300], flush=True); pg.close(); shots.append(None); continue
            vs = views or (lambda sp: {'a': {'spot': sp[0], 'hour': 14}, 'b': {'spot': sp[min(1, len(sp) - 1)], 'hour': 14}, 'c': {'spot': sp[0], 'rel': 35}, 'd': {'spot': sp[min(1, len(sp) - 1)], 'rel': 35}})(pg.evaluate('SPOTS.map(s => s.id)'))
            row = []
            for name, v in vs.items():
                u = pg.evaluate('([v, pre]) => { QUALITY.level = "high"; applyQuality(); __qa.view(v); if (pre) (0, eval)(pre); __qa.render(3); __qa.view(v); __qa.render(3); return __qa.render(2); }', [v, os.environ.get('PRE', '')])
                row.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'))
            print(place, os.path.basename(os.path.dirname(os.path.dirname(html))), 'ok', 'errors', errs[:3], flush=True); shots.append(row); pg.close()
        rows = [r for r in shots if r]
        if len(rows) < 2: continue
        n = len(rows[0]); sheet = Image.new('RGB', (W * 2 + 8, (H + 4) * n), (255, 255, 255))
        for i in range(n):
            sheet.paste(rows[0][i], (0, i * (H + 4))); sheet.paste(rows[1][i], (W + 8, i * (H + 4)))
        sheet = sheet.resize((sheet.width // 2, sheet.height // 2)); sheet.save(f'/tmp/ab_{place}.jpg', quality=85); print('sheet', f'/tmp/ab_{place}.jpg', flush=True)
    b.close()
