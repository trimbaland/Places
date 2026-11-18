# usage: python3 tools/booktest.py PREFIX — checks the Audiobook feature: the panel's Audiobook tab (drawn to /tmp/PREFIXbook.png and
# shown in place in /tmp/PREFIXscene.jpg), its level buttons (master gain, remembered level, kept through an in-VR place switch),
# and the flat page's More sheet and headset VR card (/tmp/PREFIXmenu.png, /tmp/PREFIXcard.png).
import os, sys, json, base64
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); pre = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_context(viewport={'width': 412, 'height': 860}).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#lisbon'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    print('boot', pg.evaluate('window.__qaError || "ok"'), flush=True)
    st = "() => ({ on: SND.on, master: SND.master ? +SND.master.gain.value.toFixed(3) : null, duck: sndDuck(), saved: localStorage.getItem('places-duck'), place: LOC.id })"
    tick = "() => { QA_STATE.noRender = true; for (let i = 0; i < 40; i++) step(0.05); QA_STATE.noRender = false; }"
    def settle(): pg.evaluate(tick); pg.wait_for_timeout(2500)   # gain ramps run on the audio clock, in real time
    pg.evaluate('() => { sndUnlock(); soundToggle(); }'); settle(); print('sound on', pg.evaluate(st))
    pg.evaluate('() => { if (!XR.rig) xrBuildRig(); XUI.tab = "book"; xuiDraw(); }')
    print('book buttons', pg.evaluate('() => XUI.btns.filter(b => !b.id.startsWith("tab:")).map(b => b.id + (b.on ? "*" : ""))'))
    pg.evaluate('() => { XUI.lastPress = -9; xuiPress(XUI.btns.find(b => b.id === "duck:quiet")); }'); settle(); print('quiet', pg.evaluate(st))
    u = pg.evaluate('() => { XUI.flash = null; xuiDraw(); return XUI.panel.cv.toDataURL("image/png"); }'); open(f'/tmp/{pre}book.png', 'wb').write(base64.b64decode(u.split(',')[1]))
    pg.evaluate('() => soundToggle()'); settle(); print('off', pg.evaluate(st))
    pg.evaluate('() => soundToggle()'); settle(); print('on again', pg.evaluate(st))
    r = pg.evaluate('() => __qa.swap("paraty")'); settle(); print('swap', r.get('ok'), pg.evaluate(st))
    r = pg.evaluate('''() => { __qa.view({ seat: LOC.seats()[0].id, hour: 17 }); XUI.tab = 'book'; xuiShow(true); XUI.needPlace = 0; xuiPlaceNow(); xuiDraw(); XR.rig.visible = true;
        for (const m of XR.marks) m.g.visible = false; XR.veil.visible = false; return true; }''')
    u = pg.evaluate('() => { __qa.render(2); return __qa.render(2); }'); open(f'/tmp/{pre}scene.jpg', 'wb').write(base64.b64decode(u.split(',')[1]))
    pg.evaluate('() => { sndDuck("full"); openSheet("sheetMenu"); const s = document.getElementById("sheetMenu"); s.scrollTop = s.querySelector("[data-book]").offsetTop - 160; }')
    pg.wait_for_timeout(600); pg.screenshot(path=f'/tmp/{pre}menu.png')
    pg.evaluate('() => { closeSheets(); XR.ok = true; xrCard(); document.getElementById("vrIntro").style.display = "flex"; }')
    pg.wait_for_timeout(400); pg.screenshot(path=f'/tmp/{pre}card.png')
    print('links', pg.evaluate('() => [...document.querySelectorAll("[data-book]")].map(a => a.href + " " + a.target + " " + getComputedStyle(a).display)'), pg.evaluate(st))
    print('errors', errs[:6]); b.close()
