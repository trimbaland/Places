"""R6.5 fail-closed checks: the bake must refuse geometry it was not made for and leave the place's own lighting in charge.
 1. the remodel's data on the ORIGINAL furniture (?models=0)
 2. a contract made from the ORIGINAL geometry (re-exported here with models off, the same steps as R6) attached to the remodel
 3. the remodel's data with one batch's world matrix nudged 1 cm (a moved door) and with one uv2 table cut short
usage: python3 tools/bake/r65_failclosed.py ORIG_CONTRACT ORIG_GEOMETRY OUTDIR
"""
import json, pathlib, re, shutil, subprocess, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from harness import boot
ROOT = pathlib.Path(__file__).resolve().parents[2]; OUT = pathlib.Path(sys.argv[3]); OUT.mkdir(parents=True, exist_ok=True)
html = ROOT / 'dist/bar-da-praia.html'; bake = next((ROOT / 'dist/places').glob('eiffel-bake.*.js'))
src = bake.read_text(); D = json.loads(src[src.index('bakeData(') + 9:src.rindex(')')])

def variant(name, data):
    d = OUT / ('dist_' + name); shutil.rmtree(d, ignore_errors=True); shutil.copytree(ROOT / 'dist', d, ignore=shutil.ignore_patterns('index.html', 'sw.js'))
    (d / 'places' / bake.name).write_text("'use strict';\nbakeData(" + json.dumps(data, separators=(',', ':')) + ');\n'); return d / 'bar-da-praia.html'

cases = []
subprocess.run([sys.executable, str(ROOT / 'tools/bake/r65_capture.py'), 'shell', sys.argv[1], sys.argv[2], str(OUT / 'orig_shell.js')], check=True)
o = (OUT / 'orig_shell.js').read_text(); orig = json.loads(o[o.index('bakeData(') + 9:o.rindex(')')]); orig['ver'] = 'original-geometry contract'
cases.append(('remodel data, original furniture', html, '&bake=arrays&models=0'))
cases.append(('original contract, remodel', variant('orig', orig), '&bake=arrays&models=1'))
m = json.loads(json.dumps(D)); m['receivers'][0]['wm'][12] += 0.01; cases.append(('one batch moved 1 cm', variant('moved', m), '&bake=arrays&models=1'))
u = json.loads(json.dumps(D)); u['receivers'][3]['uv2'] = u['receivers'][3]['uv2'][:-6]; cases.append(('uv2 table cut short', variant('uv2', u), '&bake=arrays&models=1'))
res = []
for name, h, qs in cases:
    with boot('eiffel', bake=False, W=480, H=360, html=h, extra_qs=qs) as pg:
        r = pg.evaluate('({ status: BAKE.status, live: BAKE.live, meshes: BAKE.meshes.length, baked: (() => { let n = 0; scene.traverse(o => { if (o.userData && o.userData.baked) n++; }); return n; })() })')
        r['case'] = name; res.append(r); print(json.dumps(r), flush=True)
(OUT / 'failclosed.json').write_text(json.dumps(res, indent=1))
ok = all(not r['live'] and r['baked'] == 0 and r['status'].startswith('fallback') for r in res)
print('ALL FAILED CLOSED' if ok else 'SOMETHING ATTACHED')
