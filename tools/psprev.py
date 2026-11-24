# usage: python3 tools/psprev.py PREFIX [hour] — renders Exeter's seven photoshoot previews (psPhoto, Galaxy S24 framing) to /tmp/PREFIX<n>.jpg and a sheet /tmp/PREFIXsheet.jpg
import base64, os, sys, io
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pre = sys.argv[1]; hour = float(sys.argv[2]) if len(sys.argv) > 2 else 18.0
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': 412, 'height': 860}).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + os.environ.get('HTML', ROOT + '/dist/bar-da-praia.html') + '?qa#exeter'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    print('boot', pg.evaluate('window.__qaError || "ok"'), flush=True)
    pg.evaluate('h => { __qa.view({spot: "ro-room", hour: h}); __qa.render(3); }', hour)
    print('nan', pg.evaluate('(() => { const L = []; scene.traverse(o => { const a = o.geometry && o.geometry.attributes && o.geometry.attributes.position; if (a) for (const v of a.array) if (Number.isNaN(v)) { L.push(o.name || (o.type + ":" + (o.material && o.material.name))); break; } }); return L; })()'), flush=True)
    ims = []
    for i in range(7):
        u = pg.evaluate('i => { const c = psPhoto(i); __qa.render(1); const c2 = psPhoto(i); return c2.toDataURL("image/jpeg", 0.88); }', i)
        im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))); im.save(f'/tmp/{pre}{i + 1}.jpg', quality=88); ims.append(im); print('shot', i + 1, flush=True)
    pg.evaluate('() => { psUI(); psPreview(0); }'); pg.wait_for_timeout(400); pg.screenshot(path=f'/tmp/{pre}ui.png')
    b.close()
w, h = 300, 400; sheet = Image.new('RGB', (w * 4 + 50, h * 2 + 30), 'white')
for k, im in enumerate(ims): sheet.paste(im.resize((w, h)), (10 + (k % 4) * (w + 10), 10 + (k // 4) * (h + 10)))
sheet.save(f'/tmp/{pre}sheet.jpg', quality=85); print('errors', [e for e in errs if 'map\' parameter' not in e][:5])
