# R9 round 5: matched A/B renders inside the actual place. One ?bake=1 boot; each view is rendered with the baked meshes on the
# engine's own lighting (A, window.__bkOff = 1, i.e. what the flag-off build draws) and with baked lighting (B), same camera, same
# hour, same exposure logic and environment. Writes OUT/<name>_A.jpg, _B.jpg, and a labelled side-by-side OUT/<name>.jpg.
# usage: python3 tools/bake/abviews.py OUTDIR [W H]
import sys, json, pathlib
from PIL import Image, ImageDraw
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from harness import boot, shot
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
W, H = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (960, 720)
LIGHTS_UP, TURN_DOWN = "GE.tdMode = 'off'", "GE.tdMode = 'on'"
V = [('living_afternoon', {'spot': 'ge-living', 'hour': 16.5}, LIGHTS_UP), ('living_sunset', {'spot': 'ge-living', 'rel': 0}, LIGHTS_UP),
     ('living_night', {'spot': 'ge-living', 'hour': 23.0}, LIGHTS_UP), ('living_turndown', {'spot': 'ge-living', 'hour': 23.0}, TURN_DOWN),
     ('sofa_afternoon', {'spot': 'ge-sofa', 'hour': 16.5}, LIGHTS_UP), ('sofa_sunset', {'spot': 'ge-sofa', 'rel': 0}, LIGHTS_UP),
     ('sofa_night', {'spot': 'ge-sofa', 'hour': 23.0}, LIGHTS_UP), ('sofa_turndown', {'spot': 'ge-sofa', 'hour': 23.0}, TURN_DOWN),
     ('close_mouldings', {'pos': [3.9, 1.55, 4.1], 'look': [5.6, 1.45, 4.7], 'hour': 16.5}, LIGHTS_UP),
     ('close_mouldings_night', {'pos': [3.9, 1.55, 4.1], 'look': [5.6, 1.45, 4.7], 'hour': 23.0}, LIGHTS_UP),
     ('close_floor_shadows', {'pos': [1.7, 1.35, 3.9], 'look': [2.9, 0.0, 2.4], 'hour': 16.5}, LIGHTS_UP),
     ('close_floor_night', {'pos': [1.7, 1.35, 3.9], 'look': [2.9, 0.0, 2.4], 'hour': 23.0}, LIGHTS_UP),
     ('close_transition', {'pos': [3.4, 1.45, 3.6], 'look': [5.2, 0.2, 1.0], 'hour': 19.5}, LIGHTS_UP),
     ('close_wall_floor_corner', {'pos': [1.2, 1.2, 5.6], 'look': [0.0, 0.5, 6.9], 'hour': 21.0}, LIGHTS_UP)]
only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None
with boot(W=W, H=H) as pg:
    st = pg.evaluate('BAKE.status'); print(st, flush=True)
    for name, v, pre in V:
        if only and name not in only: continue
        for m, flag in (('A', 1), ('B', 0)): shot(pg, v, str(out / f'{name}_{m}.jpg'), pre + f'; window.__bkOff = {flag}; bakeTick(); sceneEnvUpdate(true);')
        a, b = Image.open(out / f'{name}_A.jpg'), Image.open(out / f'{name}_B.jpg'); c = Image.new('RGB', (a.width * 2, a.height)); c.paste(a, (0, 0)); c.paste(b, (a.width, 0))
        d = ImageDraw.Draw(c); d.rectangle([0, 0, 330, 26], fill=(0, 0, 0)); d.text((8, 6), 'A engine lighting  ' + name, fill=(255, 255, 255)); d.rectangle([a.width, 0, a.width + 330, 26], fill=(0, 0, 0)); d.text((a.width + 8, 6), 'B baked (?bake=1)  ' + name, fill=(255, 255, 255))
        c.save(out / f'{name}.jpg', quality=90); print('ok', name, flush=True)
    print([e for e in pg.errs if 'map' not in e and 'ReadPixels' not in e][:5])
