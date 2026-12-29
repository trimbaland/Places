# The headset menu by bare hands (v125), in the fake headset of fakexr.py: a first session goes through the hand lesson with a fingertip,
# a pinch, the x and the round Menu button; then the menu is used only by touch: a viewpoint, a turn (the menu must stay in front), settings,
# and a place change through that place's page. Also: a pinch at the sky must do nothing, one poke must press once, and the Menu button follows.
# usage: python3 tools/xrhands.py [place] [place to go to] [OUT prefix for pictures]
import sys, json, re, os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PL, TO = (sys.argv[1:3] + ['lisbon', 'paraty'][len(sys.argv[1:3]):])[:2]; OUT = sys.argv[3] if len(sys.argv) > 3 else None
INIT = re.search(r'INIT = r"""(.*?)"""', open(ROOT + '/tools/fakexr.py').read(), re.S).group(1)
SETUP = r"""
window.__rr = renderer.render.bind(renderer); window.draw = on => { renderer.render = on ? window.__rr : () => { }; }; window.run = n => __xrTick(n, 13.9);
window.R = () => { const a = XR.aims[1]; a.handed = 'right'; a.isHand = true; const J = a.hand.joints || (a.hand.joints = {}); if (!J['index-finger-tip']) { const g = J['index-finger-tip'] = new THREE.Group(); g.matrixAutoUpdate = false; a.hand.add(g); } return a; };
window.tip = v => { const j = R().hand.joints['index-finger-tip']; j.visible = !!v; if (v) j.matrix.makeTranslation(v.x, v.y, v.z); };
window.on3 = (b, z) => XUI.panel.m.localToWorld(new THREE.Vector3(((b.x + b.w / 2) / XUI.W - 0.5) * XUI.PW, (0.5 - (b.y + b.h / 2) / XUI.H) * XUI.PH, z));
window.btn = id => { xuiLayout(); const b = XUI.btns.find(q => q.id === id); if (!b) throw new Error('no button ' + id + ' in ' + XUI.btns.map(q => q.id)); return b; };
// a finger that goes 3 cm through the glass, lingers, and comes out again
window.PRESSES = 0; { const f = xuiPress; window.xuiPress = xuiPress = b => { if (b && !b.dim) window.PRESSES++; return f(b); }; }
window.touchIt = id => { XUI.t += 0.5; const b = btn(id); for (const z of [0.06, 0.045, 0.03, 0.015, 0.003, -0.01, -0.02, -0.012, 0.004, 0.018, 0.03, 0.06]) { if (!XUI.open || XUI.far) break; tip(on3(b, z)); run(1); } tip(null); run(4); };
window.pinch = (o, d, drift) => { XUI.t += 0.5; const a = R(), c = a.ctrl; let vis = true; Object.defineProperty(c, 'visible', { get: () => vis, set() { }, configurable: true }); c.matrixAutoUpdate = false; const aim = d2 => { c.matrix.lookAt(o, o.clone().add(d2), new THREE.Vector3(0, 1, 0)); c.matrix.setPosition(o); c.updateMatrixWorld(true); }; aim(d); run(2); c.dispatchEvent({ type: 'selectstart' }); if (drift) { aim(d.clone().add(new THREE.Vector3(0, drift, 0)).normalize()); run(1); } c.dispatchEvent({ type: 'select' }); vis = false; run(4); };
window.inFront = () => +(xuiOff(XUI.g.position) * 180 / PI).toFixed(1);
void 0;
"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': 960, 'height': 540}); ctx.add_init_script(INIT); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type in ('error',) else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html#' + PL)
    pg.wait_for_function('document.body && !document.getElementById("loading") && typeof SPOTS !== "undefined" && SPOTS.length || window.__qaError', timeout=900000, polling=1000)
    pg.evaluate("localStorage.removeItem('xr-lesson')"); pg.evaluate(SETUP); r = {}
    def shot(n):
        if OUT: pg.evaluate("() => { XR.settle = null; XR.fade = 0; draw(true); run(2); draw(false); }"); pg.screenshot(path=f'{OUT}{n}.png')
    r['start'] = pg.evaluate("async () => { await xrStart(); draw(false); await new Promise(r => setTimeout(r, 200)); run(40); return { on: XR.on, lesson: XUI.lesson, open: XUI.open, front: inFront() }; }")
    shot('lesson1'); r['touch'] = pg.evaluate("() => { touchIt('ls:1'); return { lesson: XUI.lesson, far: XUI.far, presses: PRESSES }; }")
    shot('lesson2'); r['pinch'] = pg.evaluate("() => { const b = btn('ls:2'), o = camera.position.clone().add(new THREE.Vector3(0.15, -0.3, 0)); pinch(o, on3(b, 0).sub(o).normalize()); return { lesson: XUI.lesson, far: XUI.far }; }")
    r['away'] = pg.evaluate("() => { XUI.t += 1; touchIt('hide'); return { lesson: XUI.lesson, open: XUI.open, orb: XUI.orb.m.visible }; }")
    shot('menubutton'); r['back'] = pg.evaluate("() => { XUI.t += 1; const o = XUI.orb.m.position; for (const z of [0.12, 0.09, 0.05, 0.02, 0]) { if (XUI.open) break; tip(o.clone().add(new THREE.Vector3(0, 0, z))); run(1); } tip(null); run(4); return { lesson: XUI.lesson, open: XUI.open, tab: XUI.tab, seen: xuiLessonSeen() }; }")
    shot('menu'); r['spot'] = pg.evaluate("() => { XUI.tab = 'views'; XUI.dirty = true; run(2); const s = XUI.btns.filter(q => q.id.startsWith('sp:') && !q.on)[0].id, n = PRESSES; touchIt(s); return { asked: s, at: XR.cur && XR.cur.id, presses: PRESSES - n }; }")
    r['turn'] = pg.evaluate("() => { run(10); const y = XR.yaw, n = PRESSES; touchIt('turn:1'); run(4); const f1 = inFront(); touchIt('turn:1'); run(4); return { turned: +((XR.yaw - y) * 180 / PI).toFixed(1), front: [f1, inFront()], presses: PRESSES - n }; }")
    r['sky'] = pg.evaluate("() => { const c = XR.cur && XR.cur.id, p = camera.position.clone(); pinch(p.clone().add(new THREE.Vector3(0.2, -0.2, 0)), new THREE.Vector3(0.1, 0.9, -0.4).normalize()); return { same: (XR.cur && XR.cur.id) === c, moved: +camera.position.distanceTo(p).toFixed(3) }; }")
    r['drift'] = pg.evaluate("() => { run(4); touchIt('tab:time'); const h = ENV.hour, b = btn('h:60'), o = camera.position.clone().add(new THREE.Vector3(0.15, -0.35, 0)).lerp(on3(b, 0.2), 0.3); XUI.t += 1; pinch(o, on3(b, 0).sub(o).normalize(), -0.25); return { tab: XUI.tab, hours: +(ENV.hour - h).toFixed(2) }; }")
    r['tabs'] = pg.evaluate("() => { const t = []; for (const k of ['wx', 'book', 'settings', 'places']) { touchIt('tab:' + k); t.push(XUI.tab); } return t; }")
    r['swap'] = pg.evaluate("async (to) => { touchIt('pf:all'); for (let i = 0; i < 9 && !XUI.btns.some(q => q.id === 'pp:-1' && q.dim); i++) touchIt('pp:-1'); for (let i = 0; i < 9 && !XUI.btns.some(q => q.id === 'pl:' + to); i++) touchIt('pp:1'); touchIt('pl:' + to); const page = XUI.confirm; let done = false; const f = placeSwap; let ret; window.placeSwap = placeSwap = id => (ret = f(id)); touchIt('go:' + to); const t = setInterval(() => run(1), 30); const ok = await ret; clearInterval(t); run(60); return { page, ok, at: LOC.id, open: XUI.open, front: inFront(), lesson: XUI.lesson, err: window.__qaError || null }; }", TO)
    shot('arrived')
    for k, v in r.items(): print(k, json.dumps(v))
    print('errors', errs[:8]); b.close()
