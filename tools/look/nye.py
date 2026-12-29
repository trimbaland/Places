# The New Year's Eve show at given moments: python3 tools/look/nye.py PLACE PREFIX '{"name": {"t": 6, "spot": "ge-terrace", "yaw": 0, "tilt": 0, "fov": 60}}'
# env W, H (default 412x860, a phone held upright), N frames before each picture (default 7), LITE=1 for the headset's paths. Writes /tmp/PREFIX_<name>.jpg
import base64, sys, json, os, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); place, pre, views = sys.argv[1], sys.argv[2], json.loads(sys.argv[3]); W, H = int(os.environ.get('W', 412)), int(os.environ.get('H', 860)); N = int(os.environ.get('N', 7)); errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': W, 'height': H}, device_scale_factor=float(os.environ.get('DPR', 1))).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:900]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + place); pg.wait_for_function('window.__qa&&window.__qa.ready||window.__qaError', timeout=600000, polling=1000)
    e = pg.evaluate('window.__qaError'); print('boot', e or 'ok', 'show', pg.evaluate('NYE.ready'), flush=True)
    if os.environ.get('LITE'): pg.evaluate('window.__lite = 1')
    for n, v in views.items():
        t0 = time.time(); u = pg.evaluate('''([v, n]) => { QUALITY.level = "high"; applyQuality(); __qa.view(Object.assign({ hour: 23.99 }, v)); if (v.t !== undefined) nyeSeek(v.t - n * 0.033); else if (NYE.live) nyeOff();
          if (v.yaw || v.tilt) { const e = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ'); e.y -= (v.yaw || 0) * DEG; e.x += (v.tilt || 0) * DEG; camera.quaternion.setFromEuler(e); if (WALK) { WALK.yaw = e.y; WALK.pitch = e.x; } }
          if (v.fov) { camera.fov = v.fov; camera.updateProjectionMatrix(); } return __qa.render(n); }''', [v, N])
        open(f'/tmp/{pre}_{n}.jpg', 'wb').write(base64.b64decode(u.split(',')[1])); print(n, round(time.time() - t0, 1), 's', pg.evaluate('({shells: NYE.g.instanceCount / NYE_ST, F: NYE.F.map(x => +x.toFixed(2)), fov: camera.fov, live: NYE.live, hour: ENV.hour})'), flush=True)
    b.close()
print('errors', errs[:4], flush=True)
