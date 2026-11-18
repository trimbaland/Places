import base64, sys
from playwright.sync_api import sync_playwright
ROOT='/home/claude/places'; place = sys.argv[1]; seat = sys.argv[2]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': 640, 'height': 480}).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    sh = lambda n: open(f'/tmp/env_{n}.jpg', 'wb').write(base64.b64decode(pg.evaluate('() => { __qa.render(1); return __qa.render(1); }').split(',')[1]))
    pg.evaluate('(s) => { __qa.view({ seat: s, hour: 16.5 }); SCENV.key = ""; sceneEnvUpdate(true); }', seat); sh('a_immediate')
    print(pg.evaluate('''() => { XR.on = true; SCENV.key = ""; SCENV.last = 0; sceneEnvUpdate(false); const j = !!SCENV.job; for (let i = 0; i < 6; i++) sceneEnvStep(); XR.on = false; return { started: j, done: !SCENV.job }; }'''))
    sh('b_incremental'); print('errors', errs[:4]); b.close()
