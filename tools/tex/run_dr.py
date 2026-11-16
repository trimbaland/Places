import sys, base64, json; sys.path.insert(0, '.')
from phlib import *
from scipy import ndimage as nd
import numpy as np
from PIL import Image
OUT = {}
def enc(name, q=80, alpha=False):
    OUT[name] = 'data:image/webp;base64,' + base64.b64encode(open(f'out_{name}.webp', 'rb').read()).decode()
def do(name, size=512, q=80, **kw):
    a, info = process(name, size=size, **kw); save(name, a, q=q); enc(name); print(name, info, round(float(lum(a).mean()), 3)); return a
def raw(name, crop=None, w=None, h=None, q=82, sharpen=False):
    a = np.asarray(Image.open(f'raw_{name}.png').convert('RGB')).astype(np.float32) / 255
    if crop: a = a[crop[1]:crop[3], crop[0]:crop[2]]
    if w: a = rs(a, w, h)
    save(name, a, q=q); enc(name); print(name, a.shape); return a
def strip(name, crop, size=(512, 192), flat=0.25, q=80):   # seamless along x only
    a = load(name)[crop[1]:crop[3], crop[0]:crop[2]]; a = rs(a, *size); a = flatten(a, size[0] * 0.4, flat); h = height(a)
    a, h = blend_axis(a, h, 1, lo=0.12, hi=0.42); save(name, a, q=q); enc(name); print(name, a.shape)
def cut_white(name, size=448, tol=0.045, minhole=30, q=84, keepTop=None):
    """cut-out on a flat white backdrop: flood from the edges through near-white, fill enclosed holes"""
    a = np.asarray(Image.open(f'raw_{name}.png').convert('RGB')).astype(np.float32) / 255
    a = nd.gaussian_filter(a, (0.5, 0.5, 0))
    edge = np.concatenate([a[:3].reshape(-1, 3), a[-3:].reshape(-1, 3), a[:, :3].reshape(-1, 3), a[:, -3:].reshape(-1, 3)])
    bg = np.median(edge, axis=0); d = np.abs(a - bg).max(2)
    m = d < tol; lab, n = nd.label(m); bl = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = nd.sum(np.ones_like(lab), lab, index=np.arange(n + 1)); big = set(np.where(sizes >= minhole)[0]) - {0}
    bgm = np.isin(lab, list(bl | big)) if minhole else np.isin(lab, list(bl))
    A = 1 - bgm.astype(np.float32); A = nd.binary_opening(A > 0.5, iterations=1).astype(np.float32)
    A = nd.gaussian_filter(A, 0.7); A = np.clip((A - 0.35) / 0.5, 0, 1)
    C = (a - (1 - A[..., None]) * bg) / np.maximum(A[..., None], 0.05)
    solid = A > 0.9; idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    C = np.where(solid[..., None], C, C[idx[0], idx[1]]); C = np.clip(C, 0, 1)
    H0, W0 = A.shape; sw = size; sh = int(round(size * H0 / W0))
    C = rs(C, sw, sh); A = rs(np.dstack([A, A, A]), sw, sh)[..., 0]
    save(name, C, alpha=A, q=q); enc(name); print(name, 'bg', bg.round(3), 'alpha', round(float(A.mean()), 3))
    chk = C * A[..., None] + (1 - A[..., None]) * np.array([0.85, 0.15, 0.85]); Image.fromarray((chk * 255).astype(np.uint8)).save(f'chk_{name}.png')
    return C, A
# ---------- sheet 1: fabrics and surfaces ----------
do('damask', px=True, py=True, plo=80, flat=0.45)
do('parquet', px=True, py=True, plo=60, flat=0.35)
do('velvetO', flat=0.6)
do('brocade', px=True, py=True, plo=80, flat=0.4)
do('needle', size=384, flat=0.3)
do('tartan', size=384, px=True, py=True, plo=60, flat=0.3)
do('yew', size=384, flat=0.4)
do('brick', size=384, px=True, py=True, plo=40, flat=0.25)
do('charlog', size=384, flat=0.2)
# ---------- sheet 2: fireplace and architecture ----------
raw('fireplace', crop=(4, 42, 406, 380), w=640, h=538)
raw('rug', w=512, h=512, q=84)
do('embers', size=384, flat=0.15)
strip('gilt', (0, 121, 410, 271), size=(512, 188), flat=0.15)
strip('cornice', (0, 86, 410, 310), size=(512, 280), flat=0.1)
do('books', size=512, wrap='x', flat=0.15)
do('china', size=384, flat=0.1)
do('bluew', size=384, flat=0.1)
# ceiling rose: cut from its grey backdrop with a round mask
a = np.asarray(Image.open('raw_rose.png').convert('RGB')).astype(np.float32) / 255; Hh, Ww = a.shape[:2]
bg = np.median(np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3)]), 0); d = np.abs(a - bg).max(2) > 0.05
ys, xs = np.where(d[20:-20, 20:-20]); cy, cx = (ys.min() + ys.max()) / 2 + 20, (xs.min() + xs.max()) / 2 + 20; r = min(ys.max() - ys.min(), xs.max() - xs.min()) / 2 + 1
yy, xx = np.mgrid[0:Hh, 0:Ww]; rr = np.hypot(yy - cy, xx - cx); A = np.clip((r - rr) / 2.0 + 0.5, 0, 1)
s = int(r * 2 + 4); y0 = int(cy - s / 2); x0 = int(cx - s / 2); C = a[max(0, y0):y0 + s, max(0, x0):x0 + s]; A = A[max(0, y0):y0 + s, max(0, x0):x0 + s]
save('rose', rs(C, 384, 384), alpha=rs(np.dstack([A] * 3), 384, 384)[..., 0], q=84); enc('rose'); print('rose', cx, cy, r)
# ---------- sheet 3: pictures and paper ----------
for n in ['pEarl', 'pLady', 'pVic', 'pLand']: raw(n, crop=(2, 2, 406, 405), w=512, h=512, q=84)
raw('photos', q=84)
raw('book', crop=(40, 30, 380, 376), w=512, h=520, q=82)
raw('news', crop=(16, 14, 398, 398), w=448, h=448, q=80)
do('wrapR', size=320, px=True, py=True, plo=30, flat=0.05)
do('wrapH', size=320, flat=0.05)
# ---------- sheet 4: garden and flowers ----------
for n in ['oak', 'lime', 'cedar']: cut_white(n, size=448, tol=0.05, minhole=40)
for n in ['flW', 'flR', 'holly']: cut_white(n, size=384, tol=0.035, minhole=0)
# garland: a band that runs off both sides; key the white above and below, then make it seamless along x
a = np.asarray(Image.open('raw_garland.png').convert('RGB')).astype(np.float32) / 255
rows = np.where((np.abs(a - 1).max(2) > 0.06).mean(1) > 0.08)[0]; y0, y1 = max(0, rows.min() - 4), min(a.shape[0], rows.max() + 5)
g = a[y0:y1]; bgm = np.abs(g - 1).max(2) < 0.05; lab, n = nd.label(bgm); bl = set(np.unique(np.concatenate([lab[0], lab[-1]]))) - {0}
A = 1 - np.isin(lab, list(bl)).astype(np.float32); A = nd.gaussian_filter(A, 0.7); A = np.clip((A - 0.35) / 0.5, 0, 1)
solid = A > 0.9; idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True); C = np.where(solid[..., None], g, g[idx[0], idx[1]])
W2 = 512; H2 = int(round(W2 * g.shape[0] / g.shape[1])); C = rs(C, W2, H2); A = rs(np.dstack([A] * 3), W2, H2)[..., 0]
# seamless in x: cross-fade the two ends over a quarter of the width (alpha too)
sh = W2 // 2; Cb = np.roll(C, sh, 1); Ab = np.roll(A, sh, 1); x = np.arange(W2); dd = np.minimum(x, W2 - 1 - x) / (W2 / 2); w = np.clip((dd - 0.08) / 0.3, 0, 1); w = w * w * (3 - 2 * w)
C = C * w[None, :, None] + Cb * (1 - w[None, :, None]); A = np.maximum(A * w[None, :], Ab * (1 - w[None, :])) * 0 + (A * w[None, :] + Ab * (1 - w[None, :]))
save('garland', C, alpha=A, q=84); enc('garland'); print('garland', C.shape, y0, y1)
# distant parkland band: hills and treeline above the lake, house patched out, sky made transparent
a = np.asarray(Image.open('raw_park.png').convert('RGB')).astype(np.float32) / 255
b = a.copy(); b[136:184, 248:322] = a[136:184, 176:250]          # replace the house with the trees to its left
b[136:139, 248:322] = 0.5 * (b[133:136, 248:322] + b[136:139, 248:322]); b = nd.gaussian_filter(b, (0.5, 0.5, 0))
band = b[78:236, 128:412]; Hb, Wb = band.shape[:2]
L = lum(band); sky = np.median(L[:6], axis=0)
A = np.zeros_like(L)
for xx in range(Wb):        # from the top of each column, sky until the first clearly darker pixel
    col = L[:, xx]; dlt = sky[xx] - col; k = np.argmax(dlt > 0.05) if (dlt > 0.05).any() else Hb
    A[k:, xx] = 1.0; A[:k, xx] = np.clip(dlt[:k] / 0.05, 0, 1) * 0.6
A = nd.gaussian_filter(A, 0.8); A = np.clip(A, 0, 1)
pano = np.concatenate([band[:, ::-1], band], 1); pA = np.concatenate([A[:, ::-1], A], 1)
pano = rs(pano, 1024, 288); pA = rs(np.dstack([pA] * 3), 1024, 288)[..., 0]
save('park', pano, alpha=pA, q=82); enc('park'); print('park', pano.shape)
chk = pano * pA[..., None] + (1 - pA[..., None]) * np.array([0.9, 0.2, 0.9]); Image.fromarray((chk * 255).astype(np.uint8)).save('chk_park.png')
open(sys.argv[1], 'w').write(json.dumps(OUT))
tot = sum(len(v) for v in OUT.values()); print('TOTAL KB', tot // 1024, {k: len(v) // 1024 for k, v in OUT.items()})
