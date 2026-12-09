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
    # 2. in a place: the Places sheet on the phone, and the headset panel
    pg = b.new_context(viewport={'width': 412, 'height': 860}, device_scale_factor=2).new_page(); rt(pg); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.goto(URL + '?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    print('boot', pg.evaluate('window.__qaError || "ok"'), flush=True)
    pg.wait_for_function('window.__placeThumbs', timeout=30000); pg.evaluate('() => { QA_STATE.paused = false; }'); time.sleep(1.0)
    pg.screenshot(path=f'/tmp/{pre}bar.png')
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
    # a poke on a tile: first press arms it ("Tap again to go"), and it draws that state
    u = pg.evaluate('''() => { XUI.tab = 'places'; XUI.ppage = 0; XUI.pplace = 'all'; xuiDraw(); const b = XUI.btns.find(q => q.tile && q.tile.id !== LOC.id);   // page 1 of All: the current place's own page can hold it alone (v70: 13 places, Venice alone on page 2)
    XUI.t = 10; XUI.lastPress = 0; xuiPress(b); xuiDraw(); return [b.id, XUI.confirm, XUI.panel.cv.toDataURL('image/png')]; }''')
    open(f'/tmp/{pre}panel_confirm.png', 'wb').write(base64.b64decode(u[2].split(',')[1])); print('armed', u[0], '->', u[1])
    u = pg.evaluate('''() => { XUI.tab = 'settings'; xuiDraw(); return XUI.panel.cv.toDataURL('image/png'); }''')
    open(f'/tmp/{pre}panel_settings.png', 'wb').write(base64.b64decode(u.split(',')[1]))
    b.close()
print('errors', errs[:6])
