"""One small picture of every viewpoint of a place, as a sheet (for judging furniture and light). usage: survey.py OUTDIR place,place [hour|rel:min]"""
import base64, io, math, os, pathlib, sys
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True); H_ = sys.argv[3] if len(sys.argv) > 3 else ''
for place in sys.argv[2].split(','):
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 480, 'height': 360}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else print('  ', m.text[:300]) if '[bake]' in m.text else None)
        pg.route('**/three.min.js', lambda r: r.fulfill(path=str(ROOT / 'vendor/three.min.js'), content_type='application/javascript')); pg.goto('file://' + str(ROOT / 'dist/bar-da-praia.html') + '?qa' + os.environ.get('QS', '') + '#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=500); pg.wait_for_function('!BAKE.D || BAKE.D.wait === 0', timeout=60000)
        ids, h0, ss = pg.evaluate('[SPOTS.map(s => s.id), ENV.hour, SUNSET_H]'); h = float(H_) if H_ and not H_.startswith('rel') else ss + float(H_[4:]) / 60 if H_ else min(h0, ss - 1.5) if h0 < ss else h0; im = []
        for i in ids:
            u = pg.evaluate('v => { QUALITY.level = "high"; applyQuality(); __qa.view(v); __qa.render(2); return __qa.render(2); }', {'spot': i, 'hour': h}); q = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); ImageDraw.Draw(q).text((4, 3), f'{i} {h:.1f}', fill=(255, 255, 0)); im.append(q)
        b.close()
    n = min(4, len(im)); s = Image.new('RGB', (480 * n, 360 * math.ceil(len(im) / n)))
    for k, q in enumerate(im): s.paste(q, (480 * (k % n), 360 * (k // n)))
    s.save(OUT / f'{place}.jpg', quality=85); print(place, len(im), 'views', errs[:4], flush=True)
