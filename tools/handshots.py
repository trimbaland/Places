# Pictures of the things for your hands: make-believe hands holding, turning, stroking (as from the headset), and the phone's held views.
# usage: python3 tools/handshots.py PLACE PREFIX [shot,shot]    -> /tmp/PREFIX<shot>.jpg      env HOUR=h, QS='&lean=1' (the headset's own shaders)
import base64, os, sys, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
place, pre = sys.argv[1:3]; only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
SETUP = r"""() => { window.V = (x, y, z) => new THREE.Vector3(x, y, z); XR.aims = ['left', 'right'].map(h => ({ handed: h, isHand: true, ctrl: new THREE.Group(), hand: Object.assign(new THREE.Group(), { joints: {} }) })); xhBuild(scene); window.HT = handsTick;
  window.eye = (e, t, fov) => { MODE.cur = 'walk'; WALK.path = null; WALK.x = e.x; WALK.y = e.y; WALK.z = e.z; WALK.yaw = Math.atan2(-(t.x - e.x), -(t.z - e.z)); WALK.pitch = Math.atan2(t.y - e.y, Math.hypot(t.x - e.x, t.z - e.z)); WALK.seat = { eye: e.y - surfaceY(e.x, e.z), stand: [e.x, e.z] }; handsTick = () => { }; step(1 / 60); };
  window.hand = (h, o) => { FH.set(h, o); FH.put(); const i = h === 'right' ? 1 : 0, a = XR.aims[i], H = HD.H[i]; for (let k = 0; k < 3; k++) hdRead(H, 0.014); xhPose(a); return H; };
  window.hold = (h, T, o, lift, tilt) => { hdSwitch(T, true); T.st = 'held'; T.pos.copy(T.home).add(lift); T.q.setFromAxisAngle(V(0, 0, 1), tilt || 0); hdMat(T); const at = V(...T.hb0).setY(T.hh * (T.grip || 0.6)); at.x += o.dx || 0; at.z += o.dz === undefined ? T.r * 0.7 : o.dz; at.applyQuaternion(T.q).add(T.pos); return hand(h, Object.assign({ at, pinch: 0.72 }, o)); }; window.off = () => { for (const h of ['left', 'right']) { FH.set(h, null); XH.mesh[h].visible = false; } FH.S.left = FH.S.right = null; }; }"""
SEAT = "const seat = id => { const s = SPOTS.find(s => s.id === id); return V(s.p[0], s.y, s.p[1]); };"
two = lambda a, b, d: f"const A = hdTh('{a}'), B = hdTh('{b}'), m = A.home.clone(); const T = m.clone().add(V(0, 0.28, 0)); eye(T.clone().add({d}), T.clone().add(V(0, 0.02, 0)), 1); const ax = V(1, 0, 0).applyQuaternion(camera.quaternion); const k = A.r + B.r; hold('right', A, {{}}, V(0, 0.2, 0).addScaledVector(ax, k / 2), -0.06); hold('left', B, {{}}, m.clone().add(V(0, 0.2, 0)).addScaledVector(ax, -k / 2).sub(B.home), 0.06); hdHints(0.01);"
S = {'country': {
  'cup': "const T = hdTh('tea'); eye(T.home.clone().add(V(-0.12, 0.52, 0.42)), T.home.clone().add(V(0, 0.2, 0))); hold('right', T, { dz: 0.03, dx: 0.045 }, V(0, 0.18, 0));",
  'book': "const T = hdTh('visitors'); eye(T.home.clone().add(V(0.12, 0.5, 0.3)), T.home); T.dir = 1; hdBookFaces(T); hdLeaf(T, 0.45); const p = V(T.w * 0.12, T.w * 0.9, 0.05).applyQuaternion(T.q).add(T.pos); hand('right', { at: p, tip: 1, point: 1 });",
  'pages': "const T = hdTh('visitors'); T.dir = 0; T.leaf.visible = false; T.sp = 2; hdBookFaces(T); eye(T.home.clone().add(V(0.1, 0.42, 0.12)), T.home);",
  'dog': "const T = hdTh('biscuit'), c = T.caps[0]; const m = V((c[0] + c[3]) / 2, c[1] + c[6], (c[2] + c[5]) / 2); eye(m.clone().add(V(-0.35, 0.75, 0.75)), m); T.on(1, m, 1); DX.pet.k = 1; DX.lift.value = 0.55; hand('right', { at: m.clone().add(V(0, 0.015, 0)), tip: 1, curl: 0.15 });",
  'keys': "const [cx, cz] = DX.piano; const m = V(cx + 0.75, 0.77, cz); eye(V(1.71, 1.26, 1.75), m); DX.keyT; const T = hdTh('pianokeys'); hand('right', { at: V(cx + 0.74, 0.762, cz - 0.15), tip: 1, curl: 0.45, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)) }); hand('left', { at: V(cx + 0.74, 0.762, cz + 0.2), tip: 1, curl: 0.45, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)) });"},
 'venice': {'clink': two('spritz1', 'spritz2', 'V(0.0, 0.2, 0.5)'), 'window': "const T = hdTh('casement0l'), U = hdTh('casement0r'); for (const X of [T, U]) hdSwitch(X, true); T.ang = 0.5; hdHinge(T); U.ang = -0.9; hdHinge(U); const c = V((T.home.x + U.home.x) / 2, 1.4, T.home.z); eye(c.clone().add(V(0.4, 0.2, 2)), c);",
   'winshut': "const T = hdTh('casement0l'), U = hdTh('casement0r'); for (const X of [T, U]) { X.ang = X.a[0] ? X.a[0] : X.a[1]; hdSwitch(X, true); hdHinge(X); } const c = V((T.home.x + U.home.x) / 2, 1.4, T.home.z); eye(c.clone().add(V(0.4, 0.2, 2)), c);"},
 'capri': {'granita': "const T = hdTh('granita'); eye(T.home.clone().add(V(-0.25, 0.5, 0.35)), T.home.clone().add(V(0, 0.25, 0))); hold('right', T, {}, V(0, 0.16, 0), 0.25);"},
 'paris': {'cafe': "const T = hdTh('cafe'); eye(T.home.clone().add(V(-0.45, 0.5, 0.1)), T.home.clone().add(V(0, 0.2, 0))); hold('right', T, {}, V(-0.08, 0.17, 0), 0.1);"}, 'orient': {}, 'zermatt': {}, 'margutta': {}, 'maldives': {'clink': two('flute1', 'flute2', 'V(0, 0.2, 0.5)')}}[place]
PH = lambda i: f"const T = hdTh('{i}'); let e = SPOTS.filter(s => s.seat).map(s => V(s.p[0], s.y, s.p[1])).sort((a, b) => a.distanceTo(T.home) - b.distanceTo(T.home))[0]; if (e.distanceTo(T.home) > 1.6) e = T.home.clone().add(V(0.5, 0.6, 0.5)); eye(e, T.home); handsTick = HT; HD.tp = null; handsAct('{i}'); if (HD.tp && HD.tp.T !== T) throw 0; for (let k = 0; k < 40; k++) step(1 / 60); const bb = document.getElementById('hdBar');"
P = {'country': ['tea', 'visitors'], 'orient': ['coffee', 'menu'], 'paris': ['cafe', 'croissant'], 'capri': ['granita', 'news'], 'venice': ['spritz1', 'letter'], 'zermatt': ['fendant', 'whisky'], 'margutta': ['vino', 'sketch'], 'maldives': ['flute1', 'coco1']}[place]
def go(p, wh, L):
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_context(viewport={'width': wh[0], 'height': wh[1]}).new_page(); er = []
    pg.on('pageerror', lambda e: er.append(str(e)[:300])); pg.on('console', lambda m: er.append(m.text[:300]) if m.type == 'error' else None); pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa' + os.environ.get('QS', '') + '#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=500); pg.evaluate(open(ROOT + '/tools/fakehands.js').read()); pg.evaluate(SETUP); print(place, 'ready', pg.evaluate("window.__qaError||'ok'"), flush=True)
    if os.environ.get('HOUR'): pg.evaluate("h => { ENV.hour = h; step(1/60); }", float(os.environ['HOUR']))
    for n, js in L:
        u = pg.evaluate("([js]) => { off(); for (const T of HD.T) if (T.st !== 'home' && T.kind === 'hold') hdHome(T); (0, eval)('(() => {' + js + '})()'); scene.updateMatrixWorld(true); __qa.render(1); return __qa.render(1); }", [SEAT + js]); open(f'/tmp/{pre}{n}.jpg', 'wb').write(base64.b64decode(u.split(',')[1])); print('shot', n, flush=True)
    print('errors', er[:5]); b.close()
A = [(k, v) for k, v in S.items() if not only or k in only or 'hands' in only]; B = [('ph_' + i, PH(i)) for i in P if not only or 'ph_' + i in only]
with sync_playwright() as p:
    if A: go(p, (900, 720), A)
    if B: go(p, (412, 860), B)
