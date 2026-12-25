# Room lock test (14_xr_lock + the place's LOC.lock) in the fake headset of fakexr.py: a make-believe office, turned and shifted against the
# headset's floor and a few cm bigger than the guess. Both fingertips on the desk's corners must pin the room to it, the measuring steps must
# find its walls, wardrobe and door, a recentre must ask again, and choosing a viewpoint must unlock.
# usage: python3 tools/xrlock.py [place] [OUT prefix for two pictures]
import os, sys, json, re
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PL = (sys.argv[1:] or ['dressing'])[0]; OUT = sys.argv[2] if len(sys.argv) > 2 else None
INIT = re.search(r'INIT = r"""(.*?)"""', open(ROOT + '/tools/fakexr.py').read(), re.S).group(1)
SETUP = r"""
// the real office, in its own coordinates (x from the middle of the desk, z from the mirror wall), and where it lies in the headset's floor space
window.REAL = { w: 1.46, h: 0.745, d: 0.62, x0: -1.04, x1: 1.03, len: 4.12, y0: 1.58, y1: 1.47, rz0: 1.2, rz1: 1.93, rh: 0.44, wz0: 2.61, wz1: 3.72, wx: -0.43, dz0: 2.83, dz1: 3.6, dx: 1.1, a: 0.41, ox: 0.35, oz: -0.62 };
window.toBase = p => { const c = Math.cos(REAL.a), s = Math.sin(REAL.a), z = p[2] - 0.62; return [REAL.ox + c * p[0] - s * z, p[1], REAL.oz + s * p[0] + c * z]; };
window.HANDS = { left: null, right: null };
window.putHands = () => { const W = XR.W || { x: 0, y: 0, z: 0 }, c = Math.cos(XR.yaw), s = Math.sin(XR.yaw); ['left', 'right'].forEach((h, i) => { const a = XR.aims[i]; a.handed = h; a.isHand = true; const J = a.hand.joints || (a.hand.joints = {}); for (const n of ['index-finger-tip', 'middle-finger-metacarpal', 'wrist']) { if (!J[n]) { J[n] = new THREE.Group(); J[n].matrixAutoUpdate = false; a.hand.add(J[n]); } const p = HANDS[h]; J[n].visible = !!p; if (p) { const q = toBase(p), X = q[0], Z = q[2]; J[n].matrix.makeTranslation(W.x + c * X + s * Z, W.y + q[1], W.z - s * X + c * Z); } } }); };
window.__rr = renderer.render.bind(renderer); window.draw = on => { renderer.render = on ? window.__rr : () => { }; }; window.run = n => { for (let i = 0; i < n; i++) { putHands(); __xrTick(1, 13.9); } };
"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': 960, 'height': 540}); ctx.add_init_script(INIT); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type in ('error', 'warning') and 'GL Driver' not in m.text else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html#' + PL)
    pg.wait_for_function('typeof LOC !== "undefined" && LOC && LOC.id && typeof SPOTS !== "undefined" && SPOTS.length && typeof renderer !== "undefined" && renderer && !document.getElementById("loader") || window.__qaError', timeout=900000, polling=1000)
    pg.wait_for_timeout(3000); pg.evaluate(SETUP); r = {}
    r['start'] = pg.evaluate("async () => { await xrStart(); await new Promise(r => setTimeout(r, 200)); __xrTick(3, 13.9); draw(false); __xrTick(60, 13.9); return { on: XR.on, tab: XUI.tab, hasLock: xlHas() }; }")
    r['lock'] = pg.evaluate("""() => { xuiDraw(); xuiPress(XUI.btns.find(b => b.id === 'rm:go')); run(3); const asked = XL.st; HANDS.left = [-REAL.w / 2, REAL.h + 0.008, REAL.d]; HANDS.right = [REAL.w / 2, REAL.h + 0.008, REAL.d]; run(60); const half = +XL.hold.toFixed(2); run(110);
      const L = xlTip('left'), R = xlTip('right'); run(2); const L2 = xlTip('left'), R2 = xlTip('right'); return { asked, half, on: XL.on, w: VY.F.w, h: VY.F.h, left: L2.toArray().map(v => +v.toFixed(3)), right: R2.toArray().map(v => +v.toFixed(3)), eye: camera.position.toArray().map(v => +v.toFixed(2)), say: XL.say }; }""")
    r['steps'] = pg.evaluate("""() => { HANDS.left = null; HANDS.right = null; xuiPress({ id: 'rm:more' }); XUI.lastPress = -9; if (XL.st !== 'steps') xlMore(); const Q = REAL, at = { x0: [Q.x0 + 0.008, 1.1, 0.8], d: [0.05, 1.5, 0.008], x1: [Q.x1 - 0.008, 1.1, 1.0], y0: [Q.x1 - 0.12, Q.y0, 0.7], y1: [Q.x1 - 0.12, Q.y1, 1.5], r0: [Q.x0 + 0.1, Q.rh + 0.03, Q.rz0], r1: [Q.x0 + 0.1, Q.rh + 0.03, Q.rz1], w0: [Q.wx + 0.008, 1.2, Q.wz0], w1: [Q.wx + 0.008, 1.2, Q.wz1], d0: [Q.dx - 0.008, 1.35, Q.dz0], d1: [Q.dx - 0.008, 1.35, Q.dz1], len: [0.2, 1.3, Q.len - 0.008] }; const log = [];
      for (let k = 0; k < 14 && XL.st === 'steps'; k++) { const S = XL.steps[XL.si], id = S.id; HANDS.right = at[id]; run(100); log.push(id + (XL.steps && XL.steps[XL.si] === S ? ' STUCK' : '')); HANDS.right = null; run(4); if (XL.steps && XL.steps[XL.si] === S) { XL.si++; xlStep(); } }
      const F = VY.F, err = {}; for (const k of ['w', 'h', 'd', 'x0', 'x1', 'len', 'y0', 'y1', 'rz0', 'rz1', 'rh', 'wz0', 'wz1', 'wx', 'dz0', 'dz1', 'dx']) err[k] = Math.round(((F[k] === undefined ? NaN : F[k]) - Q[k]) * 1000); return { log, errMm: err, say: XL.say, info: LOC.lock.info() }; }""")
    # is the table's front corner where the finger is, and the wardrobe's corner, and the pane?
    r['fits'] = pg.evaluate("""() => { const B = n => { const [mn, zn] = n.split('@'), m = VY.st.find(o => o.name === mn), P = m.geometry.attributes.position, Z = m.geometry.attributes.aZn, b = new THREE.Box3(), v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) if (!zn || VY_ZN[Z.array[i]] === zn) b.expandByPoint(v.fromBufferAttribute(P, i).add(m.position)); return { x: [b.min.x, b.max.x], y: [b.min.y, b.max.y], z: [b.min.z, b.max.z] }; }, r3 = o => JSON.parse(JSON.stringify(o, (k, v) => typeof v === 'number' ? +v.toFixed(3) : v)); const p = VY.paneM; return r3({ top: B('vyfront:vyTopM'), ward: B('vyback:vyCream@ward'), wall: B('vyfront:vyDamask'), pane: [p.position.x, p.position.z, p.scale.z], twins: VY.tws.length }); }""")
    if OUT:
        for i, (px, nm) in enumerate([(0, 'desk'), (1, 'outline')]):
            pg.evaluate("(o) => { XL.out = o ? 20 : 0; XUI.open = false; xuiShow(false); run(25); draw(true); run(2); draw(false); }", px); pg.screenshot(path=f'{OUT}{nm}.png')
    r['tap'] = pg.evaluate("""() => { const g0 = ENV.sw.lanterns; HANDS.right = [REAL.x0 + 0.14, 1.2, 0.42]; run(6); const g1 = ENV.sw.lanterns; HANDS.right = null; run(3); ENV.hour = 22.4; run(50); HANDS.right = [REAL.dx - 0.01, 1.35, 3.2]; run(8); const hand = VY.hand && { u: +VY.hand.u.toFixed(2), v: +VY.hand.v.toFixed(2) }; HANDS.right = [0.1, 1.0, 0.3]; run(20); const guard = +VY.guardM.opacity.toFixed(2); HANDS.right = null; run(5); return { globeToggled: g0 !== g1, shadowHand: hand, guardNearScreen: guard, sit: VY.lock && VY.lock.sit, chairShown: VY.dyn.chair.real.visible }; }""")
    r['gloves'] = pg.evaluate("""() => { ENV.hour = 21.4; VY.S.gloves = true; HANDS.left = [-0.2, 1.1, 0.7]; HANDS.right = [0.2, 1.1, 0.7]; run(60); const m = new THREE.Matrix4(); VY.gl.S[1].J.getMatrixAt(0, m); const w = xlTip('right', 'wrist'); return { on: VY.gl.on, vis: VY.gl.S[1].J.visible, wrist: w.toArray().map(v => +v.toFixed(3)), glove: [m.elements[12], m.elements[13], m.elements[14]].map(v => +v.toFixed(3)) }; }""")
    r['recentre'] = pg.evaluate("""() => { XL.on && xlLost(); run(4); const a = { on: XL.on, st: XL.st, light: ENV.sw.barlamps, say: XL.say }; HANDS.left = [-REAL.w / 2, REAL.h + 0.008, REAL.d]; HANDS.right = [REAL.w / 2, REAL.h + 0.008, REAL.d]; run(170); a.again = XL.on; a.lightAfter = ENV.sw.barlamps; HANDS.left = HANDS.right = null; run(3); xrGoSpot(SPOTS[2]); run(3); a.afterViewpoint = XL.on; a.at = camera.position.toArray().map(v => +v.toFixed(2)); return a; }""")
    for k, v in r.items(): print(k, json.dumps(v, ensure_ascii=False)[:1400], flush=True)
    print('errors', errs[:8]); b.close()
