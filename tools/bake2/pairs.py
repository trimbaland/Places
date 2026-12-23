"""Before | after (engine light | baked) of a place's viewpoints, day and night, as one sheet. usage: pairs.py OUTDIR place,place  (env N = views by day, M = by night, W, H, QS)"""
import base64, io, math, os, pathlib, sys, time
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True); N, M, W, H = (int(os.environ.get(k, d)) for k, d in (('N', 5), ('M', 3), ('W', 480), ('H', 360)))
for place in sys.argv[2].split(','):
    t0 = time.time()
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': W, 'height': H}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else print('  ', m.text[:300]) if '[bake]' in m.text else None)
        pg.route('**/three.min.js', lambda r: r.fulfill(path=str(ROOT / 'vendor/three.min.js'), content_type='application/javascript')); pg.goto('file://' + str(ROOT / 'dist/bar-da-praia.html') + '?qa' + os.environ.get('QS', '') + '#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=500); pg.wait_for_function('!BAKE.D || BAKE.D.wait === 0', timeout=60000)
        ids, h0, ss = pg.evaluate('[SPOTS.map(s => s.id), ENV.hour, SUNSET_H]'); day = max(10, min(h0, ss - 2)) if place not in ('lyngen', 'trombeta') else h0; night = ss + 2 if place not in ('lyngen', 'trombeta') else 25 if place == 'trombeta' else 20
        pick = [ids[round(i * (len(ids) - 1) / max(1, min(N, len(ids)) - 1))] for i in range(min(N, len(ids)))]; nn = [ids[round(i * (len(ids) - 1) / max(1, min(M, len(ids)) - 1))] for i in range(min(M, len(ids)))]; im = []
        for i, h in [(i, day) for i in pick] + [(i, night) for i in nn]:
            for off in (1, 0):
                u = pg.evaluate('([v, off]) => { QUALITY.level = "high"; applyQuality(); window.__bkOff = off; __qa.view(v); __qa.render(2); return __qa.render(1); }', [{'spot': i, 'hour': h}, off]); q = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); ImageDraw.Draw(q).text((4, 3), f'{i} {h:.1f} ' + ('before' if off else 'AFTER'), fill=(255, 255, 0)); im.append(q)
        b.close()
    s = Image.new('RGB', (W * 4, H * math.ceil(len(im) / 4)))
    for k, q in enumerate(im): s.paste(q, (W * (k % 4), H * (k // 4)))
    s.save(OUT / f'{place}.jpg', quality=88); print(place, len(im), 'renders', round(time.time() - t0), 's', errs[:4], flush=True)
