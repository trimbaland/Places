"""R6.5 A/B: the same views with the engine's lighting, the baked pages runtime and the baked arrays runtime (plus the arrays'
debug views), and per view: draw calls, triangles, programs, render time (SwiftShader: compare modes with each other only).
usage: python3 tools/bake/r65_ab.py OUTDIR [modes]   (modes default off,pages,arrays)
"""
import json, pathlib, sys, time
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from harness import boot, shot
from PIL import Image, ImageDraw
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
MODES = (sys.argv[2] if len(sys.argv) > 2 else 'off,pages,arrays').split(',')
VIEWS = {'living': {'spot': 'ge-living'}, 'sofa': {'spot': 'ge-sofa'}, 'fire': {'pos': [2.2, 1.55, 4.6], 'look': [1.0, 1.2, 0.2]},
         'bed': {'spot': 'ge-bed'}, 'bath': {'spot': 'ge-bath'}}
HOURS = {'day': 15.0, 'night': 22.6}
INFO = '''() => { const i = renderer.info; i.autoReset = false; i.reset(); const t0 = performance.now(); __qa.render(1); const ms = performance.now() - t0;
  const r = { calls: i.render.calls, tris: i.render.triangles, programs: i.programs.length, ms: Math.round(ms), bake: bakeInfo() }; i.autoReset = true; return r; }'''
import os
res = json.loads((OUT / 'ab.json').read_text()) if os.environ.get('SHEETS_ONLY') else {}
for mode in ([] if os.environ.get('SHEETS_ONLY') else MODES):
    with boot('eiffel', bake=False, W=640, H=480, extra_qs='&bake=' + mode + '&models=1') as pg:
        st = pg.evaluate('BAKE.status'); print(mode, st, flush=True); res[mode] = {'status': st, 'views': {}}
        dbg = [0, 1, 2] if mode == 'arrays' else [0]
        for vn, v in VIEWS.items():
            for hn, h in HOURS.items():
                for d in dbg:
                    if d and hn == 'night': continue
                    key = f'{vn}_{hn}' + (f'_dbg{d}' if d else '')
                    # settle first: a jump in time leaves the room capture (and so the room's diffuse light) at the old hour
                    for _ in range(2): shot(pg, dict(v, hour=h), str(OUT / f'{mode}_{key}.jpg'), pre=f'window.__bkDbg = {d}; sceneEnvUpdate(true);')
                    res[mode]['views'][key] = pg.evaluate(INFO)
        pg.evaluate('window.__bkDbg = 0')
        res[mode]['errors'] = [e for e in pg.errs if e.startswith('error') or 'pageerror' in e][:10]
if not os.environ.get('SHEETS_ONLY'): (OUT / 'ab.json').write_text(json.dumps(res, indent=1))
# one sheet per hour: rows = views, columns = modes
for hn in HOURS:
    cols = [m for m in MODES]; W, H = 320, 240; sheet = Image.new('RGB', (W * len(cols), (H + 18) * len(VIEWS)), (20, 20, 20)); dr = ImageDraw.Draw(sheet)
    for r, vn in enumerate(VIEWS):
        for c, m in enumerate(cols):
            p = OUT / f'{m}_{vn}_{hn}.jpg'
            if p.exists(): sheet.paste(Image.open(p).resize((W, H)), (c * W, r * (H + 18) + 18))
            inf = res[m]['views'].get(f'{vn}_{hn}', {})
            dr.text((c * W + 4, r * (H + 18) + 3), f"{m} {vn}  {inf.get('calls')} calls  {round((inf.get('tris') or 0) / 1000)}k tris", fill=(240, 220, 160))
    sheet.save(OUT / f'sheet_{hn}.jpg', quality=88)
if 'arrays' in MODES:
    sheet = Image.new('RGB', (320 * 3, 258 * len(VIEWS)), (20, 20, 20)); dr = ImageDraw.Draw(sheet)
    for r, vn in enumerate(VIEWS):
        for c, (sfx, lab) in enumerate([('', 'arrays'), ('_dbg1', 'page/layer colours'), ('_dbg2', 'baked light only')]):
            p = OUT / f'arrays_{vn}_day{sfx}.jpg'
            if p.exists(): sheet.paste(Image.open(p).resize((320, 240)), (c * 320, r * 258 + 18))
            dr.text((c * 320 + 4, r * 258 + 3), f'{vn}: {lab}', fill=(240, 220, 160))
    sheet.save(OUT / 'sheet_debug.jpg', quality=88)
print(json.dumps({m: {k: (v['calls'], v['tris'], v['ms']) for k, v in res[m]['views'].items() if 'dbg' not in k} for m in res}))
