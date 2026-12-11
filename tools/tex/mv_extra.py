# custom tiles for the Lagoon Villa (v73): the plant cut-outs re-keyed against their white backdrop (as gr_extra.py does for the
# riad: alpha from the distance to white, white un-mixed, one pixel shaved, colour bled) and cropped to what they hold, and the
# palm frond straightened along its midrib into a strip (u base to tip, v across, the rib on v 0.5) for the 3-D palms' frond quads.
# Run sheet.py, then this (in the same working folder), then sheet.py again (the spec's "extra" picks up /tmp/mvtex/x_*.webp).
import sys, os, numpy as np
sys.path.insert(0, '/home/claude/places/tools/tex')
from phlib import rs
from PIL import Image
from scipy import ndimage as nd
from scipy.interpolate import splprep, splev
OUT = '/tmp/mvtex'; os.makedirs(OUT, exist_ok=True)
def save_rgba(path, C, A, q=84):
    im = np.dstack([np.clip(C, 0, 1), np.clip(A, 0, 1)]); Image.fromarray((im * 255 + 0.5).astype(np.uint8), 'RGBA').save(path, quality=q, method=6, alpha_quality=90)
    chk = C * A[..., None] + (1 - A[..., None]) * np.array([0.85, 0.15, 0.85]); Image.fromarray((np.clip(chk, 0, 1) * 255).astype(np.uint8)).save(path.replace('.webp', '_chk.png'))
def bleed(C, A, th=0.5):
    solid = A > th; idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True); return np.where(solid[..., None], C, C[idx[0], idx[1]])
def key(name, lo=0.07, w=0.2):
    a = np.asarray(Image.open(f'raw_{name}.png').convert('RGB')).astype(np.float32) / 255
    a = nd.gaussian_filter(a, (0.35, 0.35, 0)); d = 1 - a.min(2); sat = a.max(2) - a.min(2)
    A = np.clip((d - lo) / w, 0, 1); A = np.maximum(A, np.clip((sat - 0.1) / 0.15, 0, 1) * (d > 0.05)); A = A * A * (3 - 2 * A)
    lab, k = nd.label(A > 0.02); sizes = nd.sum(np.ones_like(lab), lab, index=np.arange(k + 1)); A[np.isin(lab, np.where(sizes < 12)[0])] = 0
    C = np.clip((a - (1 - A[..., None])) / np.maximum(A[..., None], 0.12), 0, 1)
    A = A * (0.35 + 0.65 * nd.minimum_filter(A, 3)); return bleed(C, A), A
def cut(name, out, size=448, pad=3, tight=False):
    # tight: the frangipani's white flowers sit 1-4 % under the backdrop's white, so key close to it and fill enclosed holes
    C, A = key(name, 0.013, 0.03) if tight else key(name)
    if tight:   # only small holes: the gaps between the branches are backdrop too
        m = A > 0.35; holes = nd.binary_fill_holes(m) & ~m; lab, k = nd.label(holes); sz = nd.sum(holes, lab, index=np.arange(k + 1))
        small = np.isin(lab, np.where((sz > 0) & (sz < 90))[0]); A = np.maximum(A, nd.gaussian_filter(small.astype(np.float32), 0.5) * 0.98)
    ys, xs = np.nonzero(A > 0.04); y0, y1, x0, x1 = max(0, ys.min() - pad), min(A.shape[0], ys.max() + pad + 1), max(0, xs.min() - pad), min(A.shape[1], xs.max() + pad + 1)
    C, A = C[y0:y1, x0:x1], A[y0:y1, x0:x1]; A[-2:] = np.maximum(A[-2:], 0) ; h = int(round(size * A.shape[0] / A.shape[1]))
    save_rgba(f'{OUT}/{out}', rs(C, size, h), rs(np.dstack([A] * 3), size, h)[..., 0]); print(out, size, h, 'aspect', round(A.shape[1] / A.shape[0], 3), 'crop', (x0, y0, x1, y1))
def frond(out, W=512, H=192, half=140):
    C, A = key('frondR')
    P = np.array([(32, 410), (62, 352), (87, 320), (112, 277), (137, 235), (162, 204), (187, 175), (212, 147), (237, 129), (262, 114), (300, 92), (350, 72), (392, 62)], float)
    tck, _ = splprep(P.T, s=400); t = np.linspace(0, 1, 2000); x, y = splev(t, tck); dx, dy = splev(t, tck, der=1)
    s = np.concatenate([[0], np.cumsum(np.hypot(np.diff(x), np.diff(y)))]); S = s[-1]; su = np.linspace(0, S, W)
    xu, yu = np.interp(su, s, x), np.interp(su, s, y); tx, ty = np.interp(su, s, dx), np.interp(su, s, dy); n = np.hypot(tx, ty); tx, ty = tx / n, ty / n
    nx, ny = -ty, tx; v = np.linspace(-half, half, H)
    X = xu[None, :] + nx[None, :] * v[:, None]; Y = yu[None, :] + ny[None, :] * v[:, None]
    smp = lambda ch: nd.map_coordinates(ch, [Y, X], order=1, mode='constant', cval=0)
    C2 = np.dstack([smp(C[..., i]) for i in range(3)]); A2 = smp(A); A2[:, :3] *= np.linspace(0, 1, 3)[None, :]; A2[:, -3:] *= np.linspace(1, 0, 3)[None, :]
    save_rgba(f'{OUT}/{out}', bleed(C2, A2), A2); print(out, W, H, 'arc px', round(S), 'half-width/length', round(half / S, 3))
frond('x_frond.webp')
for n, o, sz in [('crownR', 'x_crown.webp', 384), ('treeR', 'x_tree.webp', 512), ('pandanR', 'x_pandan.webp', 384), ('frangiR', 'x_frangi.webp', 384)]: cut(n, o, sz, tight=n == 'frangiR')
