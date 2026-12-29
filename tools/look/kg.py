# Render Keystone Gym at chosen moments: python3 tools/look/kg.py PREFIX '{"name": {"spot": "kg-chair", "hour": 19.8, "vip": "tane", "vu": 7, "u": 3.2, "dx": 0.4, "dy": 0, "dz": 0, "fov": 40, "look": [x,y,z], "pre": "js"}}' [cols]
# vip = who has come over, vu = seconds since the lamps died (walkers: steps from 0.6, there at 8.47), u = seconds into everybody's clip, dx dy dz = head moved from the seat (metres).
# Env W, H, HTML (another build, for before and after). Writes /tmp/PREFIX<name>.jpg and PREFIXsheet.jpg; prints shader and page errors.
import base64, json, os, sys
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
pre, views, cols = sys.argv[1], json.loads(sys.argv[2]), int(sys.argv[3]) if len(sys.argv) > 3 else 3
W, H = int(os.environ.get('W', 720)), int(os.environ.get('H', 720)); errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': W, 'height': H}).new_page(); pg.on('pageerror', lambda e: errs.append('PAGE ' + str(e)[:900])); pg.on('console', lambda m: errs.append(m.type + ' ' + m.text[:1500]) if m.type == 'error' or '[bake]' in m.text else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + os.environ.get('HTML', ROOT + '/dist/bar-da-praia.html') + '?qa#keystone'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=500)
    print('boot', pg.evaluate('window.__qaError || "ok"'), pg.evaluate('BAKE.status'), flush=True)
    for n, v in views.items():
        u = pg.evaluate('''([v]) => { QUALITY.level = 'high'; applyQuality(); KG.qaVip = v.vip || ''; KG.qaVu = v.vu; KG.qaU = v.u; KG.subW = v.sub || 0; const s = kgSpots().find(q => q.id === (v.spot || 'kg-chair')); let o = v;
          if (v.dx !== undefined || v.fov || v.look) { const e = [s.p[0] + (v.dx || 0), (s.y || 1.61) + (v.dy || 0), s.p[1] + (v.dz || 0)]; o = Object.assign({}, v, { pos: e, look: v.look || s.look }); delete o.spot; }
          __qa.view(o); if (v.fov) { camera.fov = v.fov; camera.updateProjectionMatrix(); } if (v.pre) (0, eval)(v.pre); __qa.render(3); return __qa.render(2); }''', [v])
        open(f'/tmp/{pre}{n}.jpg', 'wb').write(base64.b64decode(u.split(',')[1]))
    b.close()
for e in errs[:8]: print(e)
ims = [Image.open(f'/tmp/{pre}{n}.jpg') for n in views]; w, h = ims[0].size; rows = (len(ims) + cols - 1) // cols; s = Image.new('RGB', (w * cols, h * rows))
for k, i in enumerate(ims): s.paste(i, ((k % cols) * w, (k // cols) * h))
s.save(f'/tmp/{pre}sheet.jpg', quality=88); print('/tmp/' + pre + 'sheet.jpg', s.size)
