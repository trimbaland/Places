"""Baked light v2, step 1: dump a place's geometry, lamps, sun directions and engine lighting state from the built page.
usage: python3 tools/bake2/export.py PLACE OUTDIR   (needs a fresh dist/; QS='&models=1' to include replacement furniture)
Writes OUTDIR/scene.json (everything small) and OUTDIR/scene.bin (arrays). See docs/BAKED_LIGHT.md."""
import base64, json, os, pathlib, sys, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]; PLACE, OUT = sys.argv[1], pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
PROF = json.load(open(ROOT / 'tools/bake2/places.json')).get(PLACE, {})
JS = open(ROOT / 'tools/bake2/export_page.js').read()
t0 = time.time()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 320, 'height': 240}); pg.on('console', lambda m: print('  page:', m.text[:300]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=str(ROOT / 'vendor/three.min.js'), content_type='application/javascript'))
    pg.goto('file://' + str(ROOT / 'dist/bar-da-praia.html') + '?qa&bake=0' + os.environ.get('QS', '') + '#' + PLACE)
    pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    err = pg.evaluate('window.__qaError || null'); assert not err, err
    J = pg.evaluate(JS, PROF); n = J.pop('bytes')
    with open(OUT / 'scene.bin', 'wb') as f:
        for o in range(0, n, 24 << 20): f.write(base64.b64decode(pg.evaluate('([o, n]) => __bkDump(o, n)', [o, min(24 << 20, n - o)])))
    b.close()
json.dump(J, open(OUT / 'scene.json', 'w'))
R = J['receivers']; print(f"{PLACE}: {len(R)} receivers, {sum(r['nt'] for r in R)} -> {sum(r['nq'] for r in R)} tris, {sum(r['nv'] for r in R)} verts, {sum(r['nch'] for r in R)} charts {sum(r['charea'] for r in R):.0f} m2; context {J['ctx']['nt']} tris; {len(J['lights'])} lamps; {n/1e6:.0f} MB; {time.time()-t0:.0f} s")
if J['skipped']: print('  not baked:', ', '.join(f"{k} {v}" for k, v in sorted(J['skipped'].items(), key=lambda q: -q[1])[:14]))
