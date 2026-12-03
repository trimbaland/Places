# Checks the installable offline app (v58): serves dist/ on localhost (a secure context, like the real HTTPS host), boots a
# place, waits for the service worker to cache every file, then goes offline and reloads: the place must boot again from the
# cache, three.js included. Also checks the manifest and the icons the Quest Browser needs to offer the install.
# usage: python3 tools/offlinetest.py [place]   (default lisbon, one of the quickest to boot)
import os, sys, json, threading, http.server, socketserver, functools, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DIST = os.path.join(ROOT, 'dist')
place = sys.argv[1] if len(sys.argv) > 1 else 'lisbon'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.TCPServer(('127.0.0.1', 0), functools.partial(Q, directory=DIST)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://localhost:{port}/?qa#{place}'; ok = True; errs = []
man = json.load(open(os.path.join(DIST, 'manifest.webmanifest')))
for k in ('name', 'start_url', 'display', 'icons'): assert k in man, k
assert any(i['sizes'] == '512x512' for i in man['icons']) and any(i['sizes'] == '192x192' for i in man['icons'])
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    ctx = b.new_context(viewport={'width': 412, 'height': 860}, service_workers='allow'); pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    toasts = []; pg.expose_function('__toastSeen', lambda m: toasts.append(m))
    pg.add_init_script('window.addEventListener("load", () => { const t = document.getElementById("toast"); if (t) new MutationObserver(() => t.textContent && window.__toastSeen(t.textContent)).observe(t, { childList: true, characterData: true, subtree: true }); });')
    t0 = time.time(); pg.goto(url); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    print('online boot', pg.evaluate('window.__qaError || "ok"'), f'{time.time() - t0:.0f} s', '· app mode', pg.evaluate('!!window.__APP'))
    n = pg.evaluate('''async () => { for (let i = 0; i < 240; i++) { const ks = (await caches.keys()).filter(k => k.startsWith('places-'));
        if (ks.length) { const c = await caches.open(ks[0]), n = (await c.keys()).length; if (n >= 20 && navigator.serviceWorker.controller) return [ks[0], n]; }
        await new Promise(r => setTimeout(r, 500)); } return null; }''')
    print('cached', n); ok &= bool(n)
    time.sleep(1); print('toasts', toasts[-2:])
    ctx.set_offline(True); t0 = time.time()
    pg.goto(url); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    r = pg.evaluate('window.__qaError || "ok"'); print('offline boot', r, f'{time.time() - t0:.0f} s', '· place', pg.evaluate('LOC && LOC.id'), '· three', pg.evaluate('THREE.REVISION'))
    ok &= r == 'ok'
    # another place, still offline (its file comes from the cache)
    pg.goto(url.replace('?qa#' + place, '?qa&n=2#paris')); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    r2 = pg.evaluate('window.__qaError || (LOC && LOC.id)'); print('offline switch to paris:', r2); ok &= r2 == 'paris'
    b.close()
srv.shutdown()
print('errors', errs[:4]); print('OFFLINE_OK' if ok else 'OFFLINE_FAIL')
