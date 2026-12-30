# usage: python3 tools/xrpanel.py PLACE SEAT PREFIX — draws the headset control panel's tabs to /tmp/PREFIXtab_<tab>.png
# and renders the seated view with the panel placed where the headset would put it (/tmp/PREFIXscene.jpg).
# It also pokes the panel with a fake fingertip and pinch-ray to check the hit maths.
import os, sys, json, base64
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
place, seat, pre = sys.argv[1], sys.argv[2], sys.argv[3]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': int(os.environ.get('W', 960)), 'height': int(os.environ.get('H', 720))}).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    print('boot', pg.evaluate('window.__qaError || "ok"'), flush=True)
    for tab in (['room'] if pg.evaluate('typeof xlHas === "function" && xlHas()') else []) + ['views', 'places', 'time', 'wx', 'book', 'settings']:
        u = pg.evaluate('(t) => { if (!XR.rig) xrBuildRig(); XUI.tab = t; xuiDraw(); return XUI.panel.cv.toDataURL("image/png"); }', tab)
        open(f'/tmp/{pre}tab_{tab}.png', 'wb').write(base64.b64decode(u.split(',')[1]))
    r = pg.evaluate('''(s) => { __qa.view({ seat: s, hour: 17 }); XUI.tab = 'wx'; xuiShow(true); XUI.needPlace = 0; xuiPlaceNow(); xuiDraw(); XR.rig.visible = true;
        for (const m of XR.marks) m.g.visible = false; XR.veil.visible = false;
        // a pinch ray from just below the eye at the centre of the panel, and a fingertip pushed through the "Clear" button
        const c = XUI.panel.m.getWorldPosition(new THREE.Vector3()), o = camera.position.clone().add(new THREE.Vector3(0.1, -0.15, 0)), d = c.clone().sub(o).normalize();
        const hit = xrUiRay(o, d, { handed: 'right' }); const b = XUI.btns.find(q => q.id === 'w:clear');
        const lp = new THREE.Vector3((b.x + b.w / 2) / XUI.W * XUI.PW - XUI.PW / 2, (1 - (b.y + b.h / 2) / XUI.H) * XUI.PH - XUI.PH / 2, 0);
        const before = ENV.weather; setWeather('rain'); const out = { hit: hit && { kind: hit.kind, u: +hit.u.toFixed(3), v: +hit.v.toFixed(3), d: +hit.d.toFixed(3) }, btnAtHit: hit && (xuiAt(hit.u, hit.v) || {}).id };
        const W = new THREE.Vector3(); const press = (z) => { W.copy(lp); W.z = z; XUI.panel.m.localToWorld(W); return W.clone(); };
        // simulate a fingertip coming in from 5 cm in front to 1 cm behind the glass
        const fake = { hand: { joints: { 'index-finger-tip': { visible: true, matrix: new THREE.Matrix4() } } }, handed: 'right', isHand: true, near: false };
        const saved = XR.aims.slice(); XR.aims.length = 0; XR.aims.push(fake, { hand: { joints: {} }, handed: 'left' });
        for (const z of [0.05, 0.03, 0.012, 0.004, -0.01]) { fake.hand.joints['index-finger-tip'].matrix.makeTranslation(...press(z).toArray()); XUI.t += 0.05; xrUiUpdate(0.05); }
        out.weatherAfterPoke = ENV.weather; out.near = fake.near; XR.aims.length = 0; saved.forEach(a => XR.aims.push(a));
        XUI.needPlace = 0; xuiDraw(); return out; }''', seat)
    print(json.dumps(r))
    u = pg.evaluate('() => { __qa.render(2); return __qa.render(2); }')
    open(f'/tmp/{pre}scene.jpg', 'wb').write(base64.b64decode(u.split(',')[1]))
    print('errors', errs[:5]); b.close()
