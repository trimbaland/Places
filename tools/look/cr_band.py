# The Crimson Room's films in motion: python3 tools/look/cr_band.py PREFIX '{"name": {"spot": "cr-booth", "hour": 21.9, "t": 3, "act": "croon"}}'   t = seconds of film really decoded first; SEQ=n FPS=f: n more pictures as /tmp/PREFIX<name>_0001.jpg ...
import base64, json, os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); pre, views = sys.argv[1], json.loads(sys.argv[2]); W, H = int(os.environ.get('W', 960)), int(os.environ.get('H', 640)); SEQ, FPS = int(os.environ.get('SEQ', 0)), float(os.environ.get('FPS', 10)); errs = []
STEP = '''async ([t, first]) => { const w = ms => new Promise(r => setTimeout(r, ms)), on = () => Object.values(CRB.f).filter(F => F.o.visible && F.film && F.film.ok && F.film.fed > 0); if (first) for (let i = 0; i < 600 && (!CRB.on || Object.values(CRB.f).some(F => F.film && !F.film.ok && !F.film.why)); i++) await w(50);
 CR.warmN = -1; SCORE.cur = { id: 'qa' }; for (let i = 0; i < Math.round(t * 20); i++) { CRB.step0(1 / 20, 1); ENV.time += 1 / 20; for (let j = 0; j < 40 && on().some(F => F.film.out < F.film.clk - 2); j++) { await w(4); CRB.step0(0, 1); } } return Object.values(CRB.f).filter(F => F.o.visible).map(F => F.n + ' ' + (F.film ? F.film.seg + ' ' + F.film.out + ' ' + (F.film.why || '') : 'no film')).join(' | '); }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_context(viewport={'width': W, 'height': H}).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript')); pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#crimson'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=200000, polling=500)
    pg.evaluate('() => { QUALITY.level = "high"; applyQuality(); CRB.step0 = crBandStep; crBandStep = () => crBandStill(); window.crBandStill = () => { for (const n in CRB.f) { const F = CRB.f[n]; if (F.c.who && F.o.visible && CR.pl) CR.pl[F.c.who].visible = false; } }; }')
    shot = lambda f, n: open(f, 'wb').write(base64.b64decode(pg.evaluate('n => { let u; for (let i = 0; i < n; i++) u = __qa.render(1); return u; }', n).split(',')[1]))
    for name, v in views.items():
        pg.evaluate('v => { if (v.act) { CR.pick = v.act; } __qa.view(v); __qa.render(2); }', v); print(name, pg.evaluate(STEP, [v.get('t', 2), True]), flush=True); shot(f'/tmp/{pre}{name}.jpg', 2)
        for i in range(SEQ): pg.evaluate(STEP, [1 / FPS, False]); shot(f'/tmp/{pre}{name}_{i + 1:04d}.jpg', 1)
    b.close()
print('errors', errs[:8])
