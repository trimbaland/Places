# Heal light or dark lines along the edges of tileable photo tiles in a src/NN_*_tex_data.js file (in place).
# usage: python3 -I tools/tex/heal_edges.py src/86_ge_tex_data.js key1 key2 ...   (no keys: every opaque 512 px tile, listed first)
# A row/column near an edge that differs from the rows just inside it is replaced by a blend across the wrap seam
# between the last good row on one side and the first good row on the other, so the tile still tiles. (v66: copied tiles
# from Paris, the riad, the library, the country house and Exeter carry such lines; re-run after sheet.py, which re-copies them.)
import sys, re, io, base64
import numpy as np
from PIL import Image
path, keys = sys.argv[1], sys.argv[2:]
s = open(path).read()
pat = re.compile(r'(["\']?)(\w+)\1(\s*:\s*["\'])data:image/(\w+);base64,([^"\']+)')
def depth(a, rev):
    rows = a[::-1] if rev else a; ref = rows[9:15].mean(0); sd = max(4.0, np.abs(np.diff(rows[9:40].mean(1))).mean() * 3)
    d = 0
    for k in range(8):
        if abs(rows[k].mean() - ref.mean()) > sd: d = k + 1
    return d
def heal_axis(a):
    H = a.shape[0]; d0, d1 = depth(a, False), depth(a, True)
    if not (d0 or d1): return a, 0
    A, B, g = a[H - d1 - 1].copy(), a[d0].copy(), d0 + d1
    idx = list(range(H - d1, H)) + list(range(d0))
    for i, r in enumerate(idx): t = (i + 1) / (g + 1); a[r] = A * (1 - t) + B * t
    return a, g
out = []
def fix(m):
    k = m.group(2)
    if keys and k not in keys: return m.group(0)
    im = Image.open(io.BytesIO(base64.b64decode(m.group(5))))
    if im.mode == 'RGBA' or min(im.size) < 128: return m.group(0)
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    a, gy = heal_axis(a); a = a.transpose(1, 0, 2).copy(); a, gx = heal_axis(a); a = a.transpose(1, 0, 2)
    if not (gx or gy): return m.group(0)
    if not keys: out.append(k); return m.group(0)
    b = io.BytesIO(); Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).save(b, 'webp', quality=82, method=6)
    out.append(f'{k} rows {gy} cols {gx}'); return f'{m.group(1)}{k}{m.group(1)}{m.group(3)}data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
s2 = pat.sub(fix, s)
if keys: open(path, 'w').write(s2)
print('\n'.join(out) if out else 'nothing to heal')
