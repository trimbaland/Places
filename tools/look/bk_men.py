# Bangkok's men in motion: python3 tools/look/bk_men.py PREFIX '{"name": {"spot": "bk-table", "t": 6, "pre": "js"}}'   t = seconds of the lane's life to run (the films are decoded as they would be) before the picture
import base64, os, sys, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); pre, views = sys.argv[1], json.loads(sys.argv[2]); W, H = int(os.environ.get('W', 960)), int(os.environ.get('H', 640)); errs = []
STEP = '''async ([t]) => { const w = ms => new Promise(r => setTimeout(r, ms)); for (let i = 0; i < 400 && (!BKM.all || BKM.men.some(m => m.film && !m.film.ok && !m.film.why)); i++) await w(50); let n = Math.round(t * 24);
 for (let i = 0; i < n; i++) { bkMenUpdate(1 / 24); for (let j = 0; j < 40 && BKM.men.some(m => m.o.visible && m.film && m.film.ok && m.film.fed > 0 && m.film.out < m.film.clk - 1.5); j++) { await w(4); BKM.men.forEach(m => m.film && m.film.step(0)); } }
 return BKM.men.filter(m => m.film && m.st !== 'off').map(m => m.c.n + ' ' + m.st + ' ' + m.film.seg + ' ' + m.film.i + ' x' + m.x.toFixed(1) + ' z' + m.z.toFixed(1) + ' k' + m.k.toFixed(2) + ' ' + (m.film.why || '')).join(' | '); }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_context(viewport={'width': W, 'height': H}).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:400]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript')); pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#bangkok'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=500); print('boot', pg.evaluate('window.__qaError || "ok"'), flush=True)
    for name, v in views.items():
        pg.evaluate('([v, pre]) => { QUALITY.level = "high"; applyQuality(); __qa.view(v); if (pre) (0, eval)(pre); }', [dict({'hour': 22.2}, **{k: x for k, x in v.items() if k not in ('t', 'pre')}), v.get('pre', '')]); print(name, pg.evaluate(STEP, [v.get('t', 1)]), flush=True)
        open(f'/tmp/{pre}{name}.jpg', 'wb').write(base64.b64decode(pg.evaluate('() => { __qa.render(2); return __qa.render(2); }').split(',')[1]))
    b.close()
print('errors', errs[:6])
