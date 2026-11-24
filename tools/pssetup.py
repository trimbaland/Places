# usage: python3 tools/pssetup.py PREFIX [hour] — renders each Exeter photoshoot setup on its own (stand-in, phone/tripod, viewfinder, moved desk chair)
# from a high corner chosen so the phone and the stand-in are both in view: /tmp/PREFIX<n>.jpg and /tmp/PREFIXsheet.jpg
import base64, os, sys, io
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pre = sys.argv[1]; hour = float(sys.argv[2]) if len(sys.argv) > 2 else 15.5
errs = []
JS = '''i => { psSolo(i); __qa.render(1);
  const c = PS.shots[i], L = c.lens.clone(), A = c.aim.clone(), bath = L.z > 3.95 && L.x < 1.9;
  const bx = bath ? [0.2, 1.75, 4.15, 6.0] : [0.2, 3.2, 0.2, 3.8], y = bath ? 1.85 : 1.95; PS_PW = 960; PS_PH = 720;
  let best = null;
  for (let x = bx[0]; x <= bx[1] + 1e-6; x += 0.15) for (let z = bx[2]; z <= bx[3] + 1e-6; z += 0.15) {
    const V = new THREE.Vector3(x, y, z), a = L.clone().sub(V), b = A.clone().sub(V);
    if (a.length() < 0.7 || b.length() < 0.9) continue;
    const sep = a.angleTo(b); if (sep > 1.12) continue;
    const s = sep + 0.15 * Math.min(a.length(), b.length()); if (!best || s > best.s) best = { s, V };
  }
  const T = L.clone().add(A).multiplyScalar(0.5); T.y = Math.min(T.y, 1.0);
  const cam = new THREE.PerspectiveCamera(64, 4 / 3, 0.03, 4000); cam.position.copy(best.V); cam.lookAt(T); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const u = psPxCanvas(psRenderPx(cam), false).toDataURL("image/jpeg", 0.88); PS_PW = 720; PS_PH = 960; return u; }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': 412, 'height': 860}).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + os.environ.get('HTML', ROOT + '/dist/bar-da-praia.html') + '?qa#exeter'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    print('boot', pg.evaluate('window.__qaError || "ok"'), flush=True)
    pg.evaluate('h => { __qa.view({spot: "ro-room", hour: h}); __qa.render(3); }', hour)
    ims = []
    for i in range(7):
        u = pg.evaluate(JS, i)
        im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))); im.save(f'/tmp/{pre}{i + 1}.jpg', quality=88); ims.append(im); print('setup', i + 1, flush=True)
    b.close()
w, h = 480, 360; sheet = Image.new('RGB', (w * 2 + 30, h * 4 + 50), 'white')
for k, im in enumerate(ims): sheet.paste(im.resize((w, h)), (10 + (k % 2) * (w + 10), 10 + (k // 2) * (h + 10)))
sheet.save(f'/tmp/{pre}sheet.jpg', quality=85); print('errors', [e for e in errs if 'map\' parameter' not in e][:5])
