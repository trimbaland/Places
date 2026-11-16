import sys, base64, json; sys.path.insert(0, '.')
from phlib import *
from scipy import ndimage as nd
import numpy as np
from PIL import Image
OUT = json.load(open(sys.argv[1]))
def enc(name): OUT[name] = 'data:image/webp;base64,' + base64.b64encode(open(f'out_{name}.webp', 'rb').read()).decode()
def tree(name, size=400, q=76):
    a = np.asarray(Image.open(f'raw_{name}.png').convert('RGB')).astype(np.float32) / 255; a = nd.gaussian_filter(a, (0.4, 0.4, 0))
    L = lum(a); bgL = 0.996
    D = np.clip((bgL - L - 0.04) / 0.22, 0, 1)                         # bark and twigs: darker than the white backdrop
    near = nd.binary_dilation(D > 0.45, iterations=2)
    S = ((L > 0.78) & (L < 0.972) & near).astype(np.float32)                          # snow lying on the branches
    S = nd.gaussian_filter(S, 0.6) * 0.92
    A = np.maximum(D, S); A[-12:] *= np.linspace(1, 0, 12)[:, None]     # fade the snow mound at the foot
    bg = np.array([0.996] * 3, np.float32)
    C = (a - (1 - A[..., None]) * bg) / np.maximum(A[..., None], 0.08); C = np.clip(C, 0, 1)
    solid = A > 0.6; idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True); C = np.where(solid[..., None], C, C[idx[0], idx[1]])
    H0, W0 = A.shape; sh = int(round(size * H0 / W0)); C = rs(C, size, sh); A = rs(np.dstack([A] * 3), size, sh)[..., 0]
    im = np.dstack([np.clip(C, 0, 1), np.clip(A, 0, 1)]); Image.fromarray((im * 255 + 0.5).astype(np.uint8), 'RGBA').save(f'out_{name}.webp', quality=q, method=6, alpha_quality=55); enc(name); print(name, round(float(A.mean()), 3))
for n in ['oak', 'lime', 'cedar']: tree(n)
a, info = process('wrapR', size=320, px=True, plo=40, flat=0.05); save('wrapR', a, q=80); enc('wrapR'); print('wrapR', info)
a = np.asarray(Image.open('raw_rug.png').convert('RGB')).astype(np.float32) / 255; save('rug', rs(a, 448, 448), q=76); enc('rug')
open(sys.argv[1], 'w').write(json.dumps(OUT)); print('TOTAL KB', sum(len(v) for v in OUT.values()) // 1024, {k: len(OUT[k]) // 1024 for k in ['oak', 'lime', 'cedar', 'rug', 'wrapR']})
