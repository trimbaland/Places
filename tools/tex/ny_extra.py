# custom tiles for the Penthouse on 57th: the cherry-blossom branch re-keyed against its white backdrop (as mv_extra.py does:
# alpha from the distance to white, white un-mixed, one pixel shaved, colour bled) and cropped. The white petals sit close to the
# backdrop's white, so it keys tightly and fills small enclosed holes (the frangipani's recipe).
# Run sheet.py, then this (in the same working folder), then sheet.py again (the spec's "extra" picks up /tmp/nytex/x_*.webp).
import sys, os, numpy as np
sys.path.insert(0, '/home/claude/places/tools/tex')
from phlib import rs
from PIL import Image
from scipy import ndimage as nd
OUT = '/tmp/nytex'; os.makedirs(OUT, exist_ok=True)
def save_rgba(path, C, A, q=86):
    im = np.dstack([np.clip(C, 0, 1), np.clip(A, 0, 1)]); Image.fromarray((im * 255 + 0.5).astype(np.uint8), 'RGBA').save(path, quality=q, method=6, alpha_quality=90)
    chk = C * A[..., None] + (1 - A[..., None]) * np.array([0.85, 0.15, 0.85]); Image.fromarray((np.clip(chk, 0, 1) * 255).astype(np.uint8)).save(path.replace('.webp', '_chk.png'))
def bleed(C, A, th=0.5):
    solid = A > th; idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True); return np.where(solid[..., None], C, C[idx[0], idx[1]])
a = np.asarray(Image.open('raw_blossomR.png').convert('RGB')).astype(np.float32) / 255
a = nd.gaussian_filter(a, (0.35, 0.35, 0)); bg = np.median(np.concatenate([a[:4].reshape(-1, 3), a[:, :4].reshape(-1, 3)]), 0)
d = np.abs(a - bg).max(2); sat = a.max(2) - a.min(2)
A = np.clip((d - 0.012) / 0.03, 0, 1); A = np.maximum(A, np.clip((sat - 0.06) / 0.1, 0, 1)); A = A * A * (3 - 2 * A)
lab, k = nd.label(A > 0.02); sizes = nd.sum(np.ones_like(lab), lab, index=np.arange(k + 1)); A[np.isin(lab, np.where(sizes < 30)[0])] = 0
m = A > 0.35; holes = nd.binary_fill_holes(m) & ~m; lab, k = nd.label(holes); sz = nd.sum(holes, lab, index=np.arange(k + 1))
small = np.isin(lab, np.where((sz > 0) & (sz < 400))[0]); A = np.maximum(A, nd.gaussian_filter(small.astype(np.float32), 0.5) * 0.98)
C = np.clip((a - (1 - A[..., None]) * bg) / np.maximum(A[..., None], 0.12), 0, 1)
A = A * (0.35 + 0.65 * nd.minimum_filter(A, 3)); C = bleed(C, A)
ys, xs = np.nonzero(A > 0.04); y0, y1, x0, x1 = max(0, ys.min() - 3), min(A.shape[0], ys.max() + 4), max(0, xs.min() - 3), min(A.shape[1], xs.max() + 4)
C, A = C[y0:y1, x0:x1], A[y0:y1, x0:x1]; W = 512; H = int(round(W * A.shape[0] / A.shape[1]))
save_rgba(f'{OUT}/x_blossom.webp', rs(C, W, H), rs(np.dstack([A] * 3), W, H)[..., 0]); print('blossom', W, H, 'crop', (x0, y0, x1, y1), 'aspect', round(A.shape[1] / A.shape[0], 3))
