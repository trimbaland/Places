# Farme Beach in motion: python3 tools/look/fa_men.py PREFIX '{"name": {"spot": "fa-chair", "hour": 17.83, "t": 6, "pre": "js", "do": "js"}}'   pre runs before, do after; t = seconds of the beach's life to run (the films really decoded) before the picture
# SEQ=n FPS=f: n more frames after it, f a second, as /tmp/PREFIX<name>_0001.jpg ... (for a preview film)
import base64, os, sys, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); pre, views = sys.argv[1], json.loads(sys.argv[2]); W, H = int(os.environ.get('W', 960)), int(os.environ.get('H', 640)); errs = []; SEQ, FPS = int(os.environ.get('SEQ', 0)), float(os.environ.get('FPS', 12))
STEP = '''async ([t, first]) => { const K = FAM, w = ms => new Promise(r => setTimeout(r, ms)); if (first) for (let i = 0; i < 400 && (!K.all || K.men.some(m => m.film && !m.film.ok && !m.film.why)); i++) await w(50); let n = Math.round(t * 24);
 for (let i = 0; i < n; i++) { faMenUpdate(1 / 24); faLifeUpdate(1 / 24); ENV.time += 1 / 24; SHU.uTime.value += 1 / 24; for (let j = 0; j < 40 && K.men.some(m => m.o.visible && m.film && m.film.ok && m.film.fed > 0 && m.film.out < m.film.clk - 1.5); j++) { await w(4); K.men.forEach(m => m.film && m.film.step(0)); } }
 return K.men.filter(m => m.film && m.st !== 'off').map(m => m.c.n + ' ' + m.st + ' ' + m.film.seg + ' ' + m.film.i + ' x' + m.x.toFixed(1) + ' z' + m.z.toFixed(1) + ' k' + m.k.toFixed(2) + ' ' + (m.film.why || '')).join(' | '); }'''
SHOT = 'n => { const a = faMenUpdate, b = faLifeUpdate; faMenUpdate = () => { }; faLifeUpdate = () => { }; let u; for (let i = 0; i < n; i++) u = __qa.render(1); faMenUpdate = a; faLifeUpdate = b; return u; }'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_context(viewport={'width': W, 'height': H}).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:600]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript')); pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#farme'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=500); print('boot', pg.evaluate('window.__qaError || "ok"'), flush=True)
    for name, v in views.items():
        pg.evaluate('([v, s]) => { QUALITY.level = "high"; applyQuality(); __qa.view(v); if (s) (0, eval)(s); }', [v, v.get('pre', '')]); print(name, pg.evaluate(STEP, [v.get('t', 2), True]), flush=True)
        if v.get('do'): pg.evaluate('s => { (0, eval)(s); }', v['do'])
        def shot(f, n): u = pg.evaluate(SHOT, n); open(f, 'wb').write(base64.b64decode(u.split(',')[1]))
        shot(f'/tmp/{pre}{name}.jpg', 3)
        for i in range(SEQ): pg.evaluate(STEP, [1 / FPS, False]); shot(f'/tmp/{pre}{name}_{i + 1:04d}.jpg', 1)
    b.close()
print('errors', errs[:8])
