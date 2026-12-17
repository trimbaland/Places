# R9 round 5: with the flag off the place must be unchanged. Renders the same views from a baseline build (main, before this
# branch) and from this build without ?bake=1, and compares the pixels. Also boots one other place.
# usage: python3 tools/bake/flagoff_check.py BASE_HTML OUTDIR
import sys, json, pathlib, numpy as np
from PIL import Image
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from harness import boot, shot
base, out = sys.argv[1], pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
V = {'living16': {'spot': 'ge-living', 'hour': 16.5}, 'sofa23': {'spot': 'ge-sofa', 'hour': 23.0}, 'terrace21': {'spot': 'ge-terrace', 'hour': 21.6}}
res = {}
for tag, html in (('base', base), ('base2', base), ('new', None)):
    with boot(bake=False, html=html) as pg:
        for k, v in V.items(): shot(pg, v, str(out / f'{tag}_{k}.jpg'))
        res[tag + '_status'] = pg.evaluate('typeof BAKE === "undefined" ? "no BAKE (old build)" : BAKE.status')
for k in V:
    a = np.asarray(Image.open(out / f'base_{k}.jpg')).astype(int); b = np.asarray(Image.open(out / f'new_{k}.jpg')).astype(int); d = np.abs(a - b)
    c = np.asarray(Image.open(out / f'base2_{k}.jpg')).astype(int); e = np.abs(a - c)
    res[k] = {'new_vs_base': {'max_abs': int(d.max()), 'mean_abs': round(float(d.mean()), 3), 'pixels_over_8': int((d.max(-1) > 8).sum())},
              'base_vs_base_again (load-to-load noise: random bouquets, mirror refresh)': {'max_abs': int(e.max()), 'mean_abs': round(float(e.mean()), 3), 'pixels_over_8': int((e.max(-1) > 8).sum())}}
print(json.dumps(res, indent=1)); (out / 'flagoff.json').write_text(json.dumps(res, indent=1))
