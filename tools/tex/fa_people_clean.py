# Farme's people atlas: white left between arms, legs and bodies becomes see-through (once: 29 Dec 2026). python3 tools/tex/fa_people_clean.py [write]
import base64, io, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
P = 'src/186_fa_tex_data.js'; s = open(P).read(); m = re.search(r'(["\']?people["\']?: ?["\'])([^"\']+)', s); raw = m[2]; head, b = raw.split(',', 1) if ',' in raw else ('', raw)
im = np.array(Image.open(io.BytesIO(base64.b64decode(b))).convert('RGBA')).astype(np.int16); H, W = im.shape[:2]
R = [[0.0013, 0.5813, 0.1217, 0.9979], [0.1257, 0.5875, 0.2617, 0.9979], [0.2656, 0.6094, 0.3353, 0.9979], [0.3392, 0.5583, 0.416, 0.9979], [0.4199, 0.6156, 0.5885, 0.9979], [0.5924, 0.5333, 0.7181, 0.9979], [0.722, 0.775, 0.8848, 0.9979], [0.0013, 0.2646, 0.2845, 0.5292], [0.2884, 0.124, 0.4147, 0.5292], [0.4186, 0.1083, 0.5482, 0.5292]]
rgb, a = im[..., :3], im[..., 3]; mn, mx = rgb.min(2), rgb.max(2); w = (mn > 226) & (mx - mn < 14) & (a > 20); kill = np.zeros_like(w)
for k, (u0, v0, u1, v1) in enumerate(R):
    x0, x1, y0, y1 = int(u0 * W), int(np.ceil(u1 * W)), int((1 - v1) * H), int(np.ceil((1 - v0) * H)); q = w[y0:y1, x0:x1].copy(); h = y1 - y0
    if k == 4: q[:int(h * .50)] = False            # the two white shirts
    if k == 9: q[:, int((x1 - x0) * .50):] = False   # the white surfboard
    if k == 7: q[int(h * .72):] = False            # the blanket
    if k == 5: q[:int(h * .25)] = False            # the feathers
    L, n = nd.label(q); sz = nd.sum(q, L, range(1, n + 1)); keep = [i + 1 for i in range(n) if sz[i] > 18]; g = nd.binary_dilation(np.isin(L, keep), iterations=2); kill[y0:y1, x0:x1] |= g & ((mn[y0:y1, x0:x1] > 170) & ((mx - mn)[y0:y1, x0:x1] < 40))
im[..., 3][kill] = 0; ix = nd.distance_transform_edt(kill | (a < 200), return_distances=False, return_indices=True); near = nd.binary_dilation(kill, iterations=3) & (im[..., 3] < 200); im[..., :3][near] = im[..., :3][ix[0][near], ix[1][near]]; print(kill.sum(), 'points cleared'); o = Image.fromarray(im.astype(np.uint8), 'RGBA'); bg = Image.new('RGBA', o.size, (90, 120, 150, 255)); bg.alpha_composite(o); bg.convert('RGB').save('/tmp/ppl.jpg')
if 'write' in sys.argv: f = io.BytesIO(); o.save(f, 'WEBP', quality=88, method=6, exact=True); open(P, 'w').write(s[:m.start(2)] + (head + ',' if head else '') + base64.b64encode(f.getvalue()).decode() + s[m.end(2):]); print(len(f.getvalue()) // 1024, 'KB, was', len(b) * 3 // 4096)
