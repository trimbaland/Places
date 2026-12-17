# R9 round 5: the flag must fall back safely. Boots with ?bake=1 three times: as built (expects 'on'), from a copy of dist/ whose
# bake bundle has one receiver's position hash altered (stands for any geometry change since the bake: expects 'fallback', nothing
# split), and from a copy with the bundle deleted (expects 'fallback'). Reports BAKE.status, the logged reason, the console line,
# whether any baked mesh exists and the gePaint batch's index count.
import sys, json, pathlib, re, shutil, glob
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from harness import boot, ROOT
CHK = "() => { let baked = 0; scene.traverse(o => { if (o.name && o.name.endsWith(':baked')) baked++; }); const g = scene.getObjectByName('static:gePaint').geometry; return { status: BAKE.status, log: BAKE.log, baked, paintIndex: g.index.count }; }"
tmp = pathlib.Path('/tmp/bake_fallback'); shutil.rmtree(tmp, ignore_errors=True)
cases = {'as built': ROOT / 'dist'}
for c in ('geometry changed', 'bundle missing'):
    d = tmp / c.replace(' ', '_'); shutil.copytree(ROOT / 'dist', d); f = glob.glob(str(d / 'places/eiffel-bake.*.js'))[0]
    if c == 'bundle missing': pathlib.Path(f).unlink()
    else: s = open(f).read(); s = re.sub(r'"p":"([0-9a-f])', lambda m: '"p":"' + ('0' if m.group(1) != '0' else '1'), s, count=1); open(f, 'w').write(s)
    cases[c] = d
res = {}
for c, d in cases.items():
    with boot(bake=True, W=480, H=360, html=d / 'bar-da-praia.html') as pg:
        res[c] = {**pg.evaluate(CHK), 'console': [e for e in pg.errs if '[bake]' in e or 'bake' in e.lower()][:4]}
    print(c, res[c], flush=True)
shutil.rmtree(tmp, ignore_errors=True)
ok = res['as built']['status'].startswith('on') and res['as built']['baked'] == 2 and all(res[c]['status'].startswith('fallback') and res[c]['baked'] == 0 for c in ('geometry changed', 'bundle missing'))
res['pass'] = ok; print('PASS' if ok else 'FAIL'); pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/fallback.json').write_text(json.dumps(res, indent=1))
