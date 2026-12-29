# The place picker (v56): screenshots of the phone's Places sheet and first-run picker, the headset panel's Places tab
# (every collection and page), and a check that every place shown can be reached from the panel.
# usage: python3 tools/pickertest.py PREFIX [place]   -> /tmp/PREFIX*.png
import os, sys, json, base64, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pre = sys.argv[1]; place = sys.argv[2] if len(sys.argv) > 2 else 'lisbon'
URL = 'file://' + os.environ.get('HTML', ROOT + '/dist/bar-da-praia.html')
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    rt = lambda pg: pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    # 1. first run: no place chosen yet
    pg = b.new_context(viewport={'width': 412, 'height': 860}, device_scale_factor=2).new_page(); rt(pg); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto(URL); pg.wait_for_selector('#pickGrid .ptile', timeout=60000); pg.wait_for_function('window.__placeThumbs', timeout=30000); time.sleep(0.8)
    pg.screenshot(path=f'/tmp/{pre}first.png')
    n = pg.evaluate('document.querySelectorAll("#pickGrid .ptile").length'); last = pg.evaluate('(() => { const t = [...document.querySelectorAll("#pickGrid .ptile")].pop(); t.scrollIntoView(); const r = t.getBoundingClientRect(); return [r.top, r.bottom, innerHeight, t.dataset.place]; })()')
    time.sleep(0.4); pg.screenshot(path=f'/tmp/{pre}first_end.png'); print('first-run tiles', n, 'last tile', last)
    pg.close()
    pg = b.new_context(viewport={'width': 1280, 'height': 720}).new_page(); rt(pg); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto(URL); pg.wait_for_selector('#pickGrid .ptile', timeout=60000); time.sleep(1.5); pg.screenshot(path=f'/tmp/{pre}first_quest.png')
    pg.evaluate('document.getElementById("pickGrid").scrollIntoView()'); time.sleep(0.4); pg.screenshot(path=f'/tmp/{pre}first_quest_grid.png'); pg.close()
    # 2. in a place: the Places sheet on the phone, and the headset panel
    pg = b.new_context(viewport={'width': 412, 'height': 860}, device_scale_factor=2).new_page(); rt(pg); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto(URL + '?qa#' + place); pg.evaluate('() => { window.__ld = document.getElementById("loading").cloneNode(true); }'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    print('boot', pg.evaluate('window.__qaError || "ok"'), flush=True)
    pg.wait_for_function('window.__placeThumbs', timeout=30000); pg.evaluate('() => { QA_STATE.paused = false; document.body.classList.remove("clean"); }'); time.sleep(1.0)
    pg.screenshot(path=f'/tmp/{pre}bar.png')
    pg.evaluate('() => { const l = window.__ld; document.body.append(l); l.style.display = "flex"; l.classList.remove("gone"); loadScreen(LOC); document.getElementById("lBar").style.width = "45%"; document.getElementById("lText").textContent = "Letting the light in…"; }'); time.sleep(2); pg.screenshot(path=f'/tmp/{pre}loading.png')
    pg.evaluate('document.getElementById("loading").style.display = "none"')
    pg.click('#placesBtn'); time.sleep(0.8); pg.screenshot(path=f'/tmp/{pre}sheet.png')
    pg.click('#placeGrid [data-pf="winter"]'); time.sleep(0.5); pg.screenshot(path=f'/tmp/{pre}sheet_winter.png')
    pg.click('#placeGrid [data-pf="all"]'); time.sleep(0.3)
    pg.evaluate('document.getElementById("sheetPlaces").scrollTop = 99999'); time.sleep(0.4); pg.screenshot(path=f'/tmp/{pre}sheet_end.png')
    # the headset panel: draw each collection and page, and collect the places each one offers
    R = pg.evaluate('''() => { if (!XR.rig) xrBuildRig(); XUI.tab = 'places'; const out = { pages: [], reach: [] }; const shown = placesShown(LOC.id).map(l => l.id);
        const fs = placeFilters(LOC.id).map(f => f[0]);
        for (const f of fs) { pickFilterSet(f); XUI.pplace = null; xuiLayout(); let guard = 0;
          XUI.ppage = 0; XUI.pplace = f;
          for (;;) { xuiDraw(); const ids = XUI.btns.filter(b => b.tile).map(b => b.tile.id); out.pages.push([f, XUI.ppage, ids, XUI.panel.cv.toDataURL('image/png')]); out.reach.push(...ids);
            const nx = XUI.btns.find(b => b.id === 'pp:1'); if (!nx || nx.dim || ++guard > 9) break; XUI.ppage++; } }
        pickFilterSet('all'); XUI.pplace = null;
        out.missing = shown.filter(id => !out.reach.includes(id)); out.shown = shown.length;
        // every tile sits inside the panel
        xuiDraw(); out.outside = XUI.btns.filter(b => b.x < 0 || b.y < 0 || b.x + b.w > XUI.W || b.y + b.h > XUI.H).map(b => b.id);
        return out; }''')
    for f, pgno, ids, url in R['pages']:
        open(f'/tmp/{pre}panel_{f}_{pgno}.png', 'wb').write(base64.b64decode(url.split(',')[1])); print('panel', f, 'page', pgno + 1, ids)
    print('shown', R['shown'], 'missing from the panel:', R['missing'], 'outside the panel:', R['outside'])
    # a press on a tile opens that place's own page, and its big button goes there (v125)
    u = pg.evaluate("""async () => { const png = () => { XUI.flash = null; xuiDraw(); return XUI.panel.cv.toDataURL('image/png'); }, tick = () => new Promise(r => setTimeout(r, 400)), out = {}, press = id => { XUI.t += 1; xuiPress(XUI.btns.find(q => q.id === id)); };
      XUI.tab = 'places'; XUI.ppage = 0; XUI.pplace = 'all'; xuiDraw(); const b = XUI.btns.find(q => q.tile && q.tile.id !== LOC.id); press(b.id); await posterLoad(b.tile.id); xuiDraw(); await tick(); out.place = png(); out.go = (XUI.btns.find(q => q.id.startsWith('go:')) || {}).id; press('pback'); out.back = XUI.confirm;
      for (const t of ['views', 'time', 'wx', 'book']) { XUI.tab = t; out[t] = png(); }
      XUI.tab = 'settings'; for (const t of ['comfort', 'picture', 'adv']) { XUI.set = t; out['set_' + t] = png(); }
      for (const n of [1, 2, 3]) { XUI.lesson = n; out['lesson' + n] = png(); } XUI.lesson = 0;
      xrLoadingShow(LOCS[b.tile.id]); await tick(); xrLoadingProgress('Letting the light in', 0.6); out.loading = XUI.load.card.cv.toDataURL('image/png'); XR.loading = null; return out; }""")
    print('place page', u.pop('go'), 'back ->', u.pop('back'))
    for k, v in u.items(): open(f'/tmp/{pre}panel_{k}.png', 'wb').write(base64.b64decode(v.split(',')[1]))
    # the way into VR: the phone's card, then as a headset browser shows it (wide window)
    pg.evaluate('closeSheets()'); time.sleep(0.4); pg.click('#vrBtn'); time.sleep(0.3); pg.screenshot(path=f'/tmp/{pre}vr_phone.png'); pg.click('#vrCancel')
    pg.set_viewport_size({'width': 1280, 'height': 720}); pg.evaluate('() => { XR.ok = true; xrCard(); hintShow(true); }'); time.sleep(0.8); pg.screenshot(path=f'/tmp/{pre}bar_quest.png')
    pg.click('#vrBtn'); time.sleep(0.3); pg.screenshot(path=f'/tmp/{pre}vr_quest.png'); pg.click('#vrCancel')
    # the menu's hit targets: every button on every page at least 32 mm across, at least 6 mm from its neighbours
    print('small or crowded', pg.evaluate("""() => { const bad = []; const mm = XUI.PW * 1000 / XUI.W; const see = (n) => { xuiLayout(); const B = XUI.btns; for (const b of B) if (Math.min(b.w, b.h) * mm < 32) bad.push([n, b.id, Math.round(b.w * mm), Math.round(b.h * mm)]);
        for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], d = Math.max(Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w), Math.max(a.y, b.y) - Math.min(a.y + a.h, b.y + b.h)); if (d * mm < 6) bad.push([n, a.id, b.id, +(d * mm).toFixed(1)]); } };
      for (const t of XTABS) { XUI.tab = t[0]; for (const st of t[0] === 'settings' ? ['comfort', 'picture', 'adv'] : ['']) { if (st) XUI.set = st; see(t[0] + st); } } return bad; }"""))
    b.close()
print('errors', errs[:6])
