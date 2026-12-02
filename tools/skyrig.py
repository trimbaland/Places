# Sky-only renders from tools/skyharness.html (no place boot: a few seconds per run). v56.
# usage: python3 tools/skyrig.py PREFIX '{"name": {"el": 30, "az": 200, "cloud": 0.45, "look": [200, 25], "fov": 60, "phys": 1}, ...}' [noise]
#   -> /tmp/PREFIX<name>.png (and /tmp/PREFIXnoise<ch>.png with "noise"). Env: W, H (default 960x720).
import base64, os, sys, json, shutil
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pre, views = sys.argv[1], json.loads(sys.argv[2]); W = int(os.environ.get('W', 960)); H = int(os.environ.get('H', 720))
D = os.environ.get('DIST', ROOT + '/dist')   # DIST=folder holding another build's app.js
shutil.copy(ROOT + '/tools/skyharness.html', D + '/skyharness.html'); shutil.copy(ROOT + '/vendor/three.min.js', D + '/three.min.js')
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': W, 'height': H}).new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:400])); pg.on('console', lambda m: errs.append('console: ' + m.text[:600]) if m.type in ('error', 'warning') else None)
    pg.goto('file://' + D + '/skyharness.html'); pg.wait_for_function('window.SKYH && typeof GLSL_SKY === "string"', timeout=60000)
    print('noise ms', round(pg.evaluate(f'SKYH.init({W}, {H})')))
    if 'noise' in sys.argv[3:]:
        for ch in (0, 1, 3):
            r = pg.evaluate(f'(() => {{ SKYH.ch = {ch}; return SKYH.noise(); }})()'); open(f'/tmp/{pre}noise{ch}.png', 'wb').write(base64.b64decode(r['url'].split(',')[1]))
            if ch == 0: print('shape histogram', r['hist'])
    for name, v in views.items():
        if v.get('perf'): print('perf', name, pg.evaluate('o => SKYH.perf(o, 9)', v), 'ms', flush=True); continue
        u = pg.evaluate('o => SKYH.draw(o)', v); open(f'/tmp/{pre}{name}.png', 'wb').write(base64.b64decode(u.split(',')[1])); print('shot', name, flush=True)
    b.close()
print('errors', [e for e in errs if 'GPU stall' not in e][:8])
