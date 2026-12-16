# Madrid: key the Palacio Real elevation (sky -> transparent), bake a normal map from its luminance and a window-id mask for the night.
# usage: python3 md_extra.py ELEVATION.png OUTDIR   -> OUTDIR/x_palace.webp (RGBA), x_palaceN.webp (normal), x_palaceW.webp (window ids in R)
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
im = Image.open(sys.argv[1]).convert('RGB'); out = sys.argv[2]
W0, H0 = im.size; W = 2048; H = round(H0 * W / W0); im = im.resize((W, H), Image.LANCZOS); a = np.asarray(im).astype(np.float32) / 255
L = a @ np.array([0.299, 0.587, 0.114]); r, g, b = a[..., 0], a[..., 1], a[..., 2]
# sky: light, neutral-or-bluish, connected to the top edge or the sides above the roofline
sky0 = (L > 0.70) & (b >= r - 0.012)
lab, k = nd.label(sky0); seeds = set(np.unique(np.concatenate([lab[0], lab[:, 0][:int(H * .5)], lab[:, -1][:int(H * .5)]]))) - {0}
sky = np.isin(lab, list(seeds))
A = 1 - sky.astype(np.float32); A = nd.binary_opening(A > .5, iterations=1).astype(np.float32); A = np.clip((nd.gaussian_filter(A, 0.8) - 0.35) / 0.5, 0, 1)
# un-mix the sky colour at the fringe
bg = np.array([0.86, 0.87, 0.88], np.float32); C = np.clip((a - (1 - A[..., None]) * bg) / np.maximum(A[..., None], 0.1), 0, 1)
idx = nd.distance_transform_edt(A < 0.6, return_distances=False, return_indices=True); C = np.where((A > 0.6)[..., None], C, C[idx[0], idx[1]])
# the elevation is lit by overcast sky: lift it a touch and warm it slightly so the engine's sun does the rest
Image.fromarray((np.dstack([np.clip(C, 0, 1), A]) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{out}/x_palace.webp', quality=82, method=6, alpha_quality=85)
# normal map from luminance (dark = recessed)
hgt = nd.gaussian_filter(L, 1.1); dx = nd.sobel(hgt, 1) / 8; dy = -nd.sobel(hgt, 0) / 8; s = 2.4
n = np.dstack([-dx * s, -dy * s, np.ones_like(dx)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
Image.fromarray(((n * .5 + .5) * 255 + .5).astype(np.uint8)).save(f'{out}/x_palaceN.webp', quality=80, method=6)
# window ids: the windows stand on a regular grid (columns found from the elevation, four rows), one random id per window in R
COLS = [92, 164, 238, 345, 436, 559, 690, 805, 904, 1003, 1083, 1170, 1266, 1372, 1474, 1602, 1732, 1823, 1931, 2005, 2082]
ROWS = [(336, 372, 15), (458, 524, 19), (563, 581, 13), (606, 668, 17)]   # (y0, y1, half width) in the 2172-px elevation
rng = np.random.RandomState(7); sc = W / W0; M = np.zeros((H, W), np.float32)
for (y0, y1, hw) in ROWS:
    for x in COLS:
        v = rng.rand() * .9 + .08
        M[int(y0 * sc):int(y1 * sc), int((x - hw) * sc):int((x + hw) * sc)] = v
Image.fromarray((M * 255).astype(np.uint8)).resize((1024, round(H / 2)), Image.NEAREST).save(f'{out}/x_palaceW.webp', quality=90, method=6)
print('size', W, H, 'windows', int(len(COLS) * len(ROWS)), 'sky frac', float(sky.mean()))
Image.fromarray((np.dstack([C * A[..., None] + (1 - A[..., None]) * np.array([.85, .15, .85]), ])*255).astype(np.uint8)).save(f'{out}/chk_palace.png')
Image.fromarray((M * 255).astype(np.uint8)).save(f'{out}/chk_win.png')
