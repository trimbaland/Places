"""Before/after renders of a place in one boot: A = the engine's light (window.__bkOff), B = baked. usage: ab.py PLACE OUTPREFIX '{"name": VIEW}'  (VIEW as rv2.py; env W, H, LITE=1)"""
import base64, io, json, os, pathlib, sys
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; place, pre, views = sys.argv[1], sys.argv[2], json.loads(sys.argv[3]); W, H = int(os.environ.get('W', 640)), int(os.environ.get('H', 480)); errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': W, 'height': H}); pg.on('pageerror', lambda e: errs.append(str(e)[:400])); pg.on('console', lambda m: (print('  ', m.text[:600]) if '[bake]' in m.text else None, errs.append(m.text[:500]) if m.type == 'error' else None))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=str(ROOT / 'vendor/three.min.js'), content_type='application/javascript'))
    pg.goto('file://' + str(ROOT / 'dist/bar-da-praia.html') + '?qa' + os.environ.get('QS', '') + '#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=500); print('boot', pg.evaluate('window.__qaError || "ok"'), pg.evaluate('[SPOTS.map(s => s.id).join(" "), "sunset " + SUNSET_H.toFixed(2), "start " + ENV.hour.toFixed(2)].join(" | ")'), flush=True)
    pg.wait_for_function('!BAKE.D || BAKE.D.wait === 0', timeout=60000); rows = []
    for name, v in views.items():
        im = []
        for off in (1, 0):
            u = pg.evaluate('([v, off, pre]) => { QUALITY.level = "high"; applyQuality(); window.__bkOff = off; __qa.view(v); if (pre) (0, eval)(pre); __qa.render(3); return __qa.render(2); }', [v, off, os.environ.get('PRE', '')]); im.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'))
        s = Image.new('RGB', (im[0].width * 2, im[0].height)); s.paste(im[0], (0, 0)); s.paste(im[1], (im[0].width, 0)); ImageDraw.Draw(s).text((6, 4), name + '   before | after', fill=(255, 255, 0)); rows.append(s); print('shot', name, flush=True)
    b.close()
o = Image.new('RGB', (rows[0].width, sum(r.height for r in rows))); y = 0
for r in rows: o.paste(r, (0, y)); y += r.height
o.save(f'{pre}.jpg', quality=88); print('errors', errs[:6])
