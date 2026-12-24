# Render Trombeta Bath at chosen moments of the song: python3 tools/look/tb.py PREFIX '{"name": {"spot": "tb-hall", "beat": 170, "pre": "js"}}' [cols]
# beat: 10 groove, 100 break, 150 build, 170 drop. Other keys as rv2.py. Env W, H, HTML. Writes /tmp/PREFIX<name>.jpg and PREFIXsheet.jpg; prints shader and page errors.
import base64, json, os, sys
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
pre, views, cols = sys.argv[1], json.loads(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 3
W, H = int(os.environ.get('W', 640)), int(os.environ.get('H', 480)); errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': W, 'height': H}).new_page(); pg.on('pageerror', lambda e: errs.append('PAGE ' + str(e)[:900])); pg.on('console', lambda m: errs.append(m.type + ' ' + m.text[:1500]) if m.type == 'error' or '[bake]' in m.text else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + os.environ.get('HTML', ROOT + '/dist/bar-da-praia.html') + '?qa' + os.environ.get('QS', '') + '#trombeta'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=500)
    print('boot', pg.evaluate('window.__qaError || "ok"'), pg.evaluate('MODELS.status + " | " + BAKE.status'), flush=True)
    for n, v in views.items():
        u = pg.evaluate('''([v]) => { QUALITY.level = 'high'; applyQuality(); TB.qaBeat = v.beat === undefined ? 10 : v.beat; __qa.view(v); if (v.pre) (0, eval)(v.pre); for (let k = 0; k < 3; k++) { tbFunUpdate(0.02); __qa.render(1); } return __qa.render(2); }''', [v])
        open(f'/tmp/{pre}{n}.jpg', 'wb').write(base64.b64decode(u.split(',')[1]))
    b.close()
for e in errs[:8]: print(e)
ims = [Image.open(f'/tmp/{pre}{n}.jpg') for n in views]; w, h = ims[0].size; rows = (len(ims) + cols - 1) // cols; s = Image.new('RGB', (w * cols, h * rows))
for k, i in enumerate(ims): s.paste(i, ((k % cols) * w, (k // cols) * h))
s.save(f'/tmp/{pre}sheet.jpg', quality=86); print('/tmp/' + pre + 'sheet.jpg', s.size)
