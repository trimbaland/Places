import json
from playwright.sync_api import sync_playwright
ROOT='/home/claude/places'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_context(viewport={'width': 400, 'height': 300}).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' or 'skipped' in m.text or 'sound' in m.text else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#orient'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    st = "() => ({ ctx: !!SND.ctx, spare: !!SND.spare, state: SND.ctx ? SND.ctx.state : null, on: SND.on, ready: SND.ready, live: SND.live ? SND.live.size : -1, master: SND.master ? SND.master.gain.value : null, place: LOC.id })"
    print('boot', pg.evaluate(st))
    pg.evaluate('() => { sndUnlock(); }'); print('unlocked', pg.evaluate(st))
    pg.evaluate('() => { soundToggle(); __qa.render(3); }'); print('on', pg.evaluate(st))
    r = pg.evaluate('() => __qa.swap("capri")'); print('swap', r['ok'], r['ms'])
    pg.evaluate('() => { QA_STATE.noRender = true; for (let i = 0; i < 20; i++) step(0.05); QA_STATE.noRender = false; }'); print('after swap', pg.evaluate(st))
    pg.evaluate('() => soundToggle()'); print('toggled off', pg.evaluate(st), pg.evaluate('localStorage.getItem("places-sound")'))
    r = pg.evaluate('() => __qa.swap("country")'); print('swap2', r['ok'], pg.evaluate(st))
    print('errors', errs[:8]); b.close()
