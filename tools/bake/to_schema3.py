"""R9 round 6: rewrite round 5's baked data (schema 1, src/135_ge_bake_data.js) as schema 3, one page, to test the schema-3
runtime against the one it replaces: the sky map unchanged, the four lamp groups as sqrt-encoded mono channels in two RGB maps.
usage: python3 tools/bake/to_schema3.py IN.js OUT.js
"""
import base64, io, json, re, sys
import numpy as np
from PIL import Image

src = open(sys.argv[1]).read()
D = json.loads(re.search(r'bakeData\((\{.*\})\);', src, re.S).group(1))
Rs = D['enc']['Rs']


def dec(url):
    a = np.asarray(Image.open(io.BytesIO(base64.b64decode(url.split(',', 1)[1]))).convert('RGBA')).astype(np.float64) / 255
    s = a[..., :3] * a[..., 3:4] * Rs
    return s * s


def png(a):
    b = io.BytesIO(); Image.fromarray(a).save(b, 'WEBP', lossless=True, exact=True); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


G = {g['id']: g for g in D['groups']}
lamps = [g['id'] for g in D['groups'] if g['id'] != 'sky']
chans, sch = [], []
for gid in lamps:
    m = dec(G[gid]['map']).mean(2)
    if m.shape[0] != D['size']: m = np.asarray(Image.fromarray(m.astype(np.float32), 'F').resize((D['size'], D['size']), Image.BILINEAR)).astype(np.float64)
    mx = float(m.max()) or 1.0
    chans.append(np.round(np.sqrt(m / mx) * 255).clip(0, 255).astype(np.uint8)); sch.append(mx * G[gid].get('scale', 1))
while len(chans) % 3: chans.append(np.zeros_like(chans[0])); sch.append(0)
maps = [png(np.stack(chans[i:i + 3], 2)) for i in range(0, len(chans), 3)]
page = {'id': 'salon', 'room': 'salon', 'size': D['size'], 'sky': G['sky']['map'], 'lamps': maps, 'ch': lamps, 'sSky': G['sky'].get('scale', 1), 'sCh': sch[:len(lamps)]}
order = [g['id'] for g in D['groups']]
recv = [dict(R, page='salon', k=[R['k'][order.index('sky')]] + [R['k'][order.index(c)] for c in lamps]) for R in D['receivers']]
out = {'schema': 3, 'place': D['place'], 'ver': D['ver'] + '-s3', 'enc': D['enc'], 'maxMiB': 64,
       'groups': [{k: v for k, v in g.items() if k not in ('map', 'scale', 'size')} for g in D['groups']],
       'pages': [page], 'receivers': recv, 'lights': D['lights'], 'calib': D.get('calib')}
open(sys.argv[2], 'w').write('bakeData(' + json.dumps(out, separators=(',', ':')) + ');\n')
print(sys.argv[2], 'channels', lamps, 'scales', [round(x, 4) for x in sch[:len(lamps)]], 'maps', len(maps))
