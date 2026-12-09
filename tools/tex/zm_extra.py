# custom tiles for Zermatt: the snowy larch and spruce re-keyed against their white backdrop (sheet.py's tree mode left the
# snow half transparent: pink in the check images), and the cut-out balcony boards cropped to whole repeats with the tulip and
# heart holes keyed out. Run sheet.py, then this, then sheet.py again (the spec's "extra" picks up the x_*.webp files).
import sys, numpy as np
sys.path.insert(0, '/home/claude/places/tools/tex')
from phlib import rs
from PIL import Image
from scipy import ndimage as nd
def save_rgba(path, C, A, q=84):
    im = np.dstack([np.clip(C, 0, 1), np.clip(A, 0, 1)]); Image.fromarray((im * 255 + 0.5).astype(np.uint8), 'RGBA').save(path, quality=q, method=6, alpha_quality=90)
    chk = C * A[..., None] + (1 - A[..., None]) * np.array([0.85, 0.15, 0.85]); Image.fromarray((np.clip(chk, 0, 1) * 255).astype(np.uint8)).save(path.replace('.webp', '_chk.png'))
def bleed(C, A, th=0.5):
    solid = A > th; idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True); return np.where(solid[..., None], C, C[idx[0], idx[1]])
def snowtree(name, out, size=400):
    a = np.asarray(Image.open(f'raw_{name}.png').convert('RGB')).astype(np.float32) / 255
    a = nd.gaussian_filter(a, (0.35, 0.35, 0)); mn = a.min(2)
    A = np.clip((0.986 - mn) / 0.04, 0, 1); A = A * A * (3 - 2 * A)
    lab, k = nd.label(A > 0.05); sizes = nd.sum(np.ones_like(lab), lab, index=np.arange(k + 1)); A[np.isin(lab, np.where(sizes < 20)[0])] = 0
    C = np.clip((a - (1 - A[..., None]) * 0.993) / np.maximum(A[..., None], 0.15), 0, 1)
    A = A * (0.4 + 0.6 * nd.minimum_filter(A, 3)); A[-6:] *= np.linspace(1, 0.6, 6)[:, None]
    C = bleed(C, A); h = int(round(size * a.shape[0] / a.shape[1])); save_rgba(out, rs(C, size, h), rs(np.dstack([A] * 3), size, h)[..., 0]); print(out, size, h)
def balus(out):
    a = np.asarray(Image.open('raw_balusR.png').convert('RGB')).astype(np.float32) / 255
    m = np.abs(a - 1).max(2) > 0.08; rows = np.where(m.mean(1) > 0.5)[0]; y0, y1 = rows.min() - 1, rows.max() + 2; b = a[y0:y1]
    mid = b[60:-60]; wh = (mid.min(2) > 0.85).mean(0) > 0.15
    lab, k = nd.label(nd.binary_closing(wh, iterations=4)); runs = [np.where(lab == i)[0] for i in range(1, k + 1)]
    cen = [r.mean() for r in runs if len(r) > 20 and r[0] > 0 and r[-1] < len(wh) - 1]; per = np.median(np.diff(cen)) * 2; print('holes', cen, 'period', per)
    x0 = int(round(cen[0] + per / 4)); x1 = int(round(x0 + 2 * per)); b = b[:, x0:min(x1, b.shape[1])]
    mn = b.min(2); sat = b.max(2) - b.min(2); A = 1 - np.clip((mn - 0.8) / 0.1, 0, 1) * np.clip((0.12 - sat) / 0.08, 0, 1)
    A = nd.gaussian_filter(A, 0.6); A = np.clip((A - 0.3) / 0.5, 0, 1); C = bleed(b, A)
    W = 512; H = int(round(W * b.shape[0] / b.shape[1])); save_rgba(out, rs(C, W, H), rs(np.dstack([A] * 3), W, H)[..., 0]); print(out, W, H, b.shape)
snowtree('larchT', 'x_larch.webp'); snowtree('spruceT', 'x_spruce.webp'); balus('x_balus.webp')
