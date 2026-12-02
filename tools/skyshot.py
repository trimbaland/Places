# Sky close-ups at headset pixel density, one boot for many views (used for the v56 sky pass).
# usage: python3 tools/skyshot.py PLACE PREFIX '{"name": {"pos": [x,y,z], "look": [x,y,z], "hour": 12.5, "weather": "clear", "fov": 36}, ...}'
#   -> /tmp/PREFIX<name>.png. Env: W, H (default 960x720), HTML (another build), FOV (default 36: about the Quest 3S's 20 px per degree at 720 px).
# A view may also give "t" (seconds of cloud drift to add), "pre" (JS run before the render), "seat0": n (the place's n-th seat)
# and "tilt" (degrees to pitch the camera up from a seat or pos view).
import base64, os, sys, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
place, pre, views = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
W = int(os.environ.get('W', 960)); H = int(os.environ.get('H', 720)); FOV = float(os.environ.get('FOV', 36))
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': W, 'height': H}).new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + os.environ.get('HTML', ROOT + '/dist/bar-da-praia.html') + '?qa#' + place)
    pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    print('boot', pg.evaluate('window.__qaError || "ok"'), flush=True)
    for name, v in views.items():
        u = pg.evaluate('''([v, fov]) => { QUALITY.level = 'high'; applyQuality(); if (v.seat0) v.seat = LOC.seats()[v.seat0 - 1].id; __qa.view(v);
            if (v.tilt) { camera.rotateX(v.tilt * Math.PI / 180); camera.updateMatrixWorld(); }
            if (v.t) { SHU.uCloudOff.value.x += v.t * 0.004; SHU.uCloudOff.value.y += v.t * 0.002; }
            if (v.pre) (0, eval)(v.pre);
            const f = v.fov || fov; camera.fov = f; camera.updateProjectionMatrix(); __qa.render(3); camera.fov = f; camera.updateProjectionMatrix(); __qa.render(1);
            return renderer.domElement.toDataURL('image/png'); }''', [v, FOV])
        open(f'/tmp/{pre}{name}.png', 'wb').write(base64.b64decode(u.split(',')[1])); print('shot', name, flush=True)
    b.close()
print('errors', errs[:6])
