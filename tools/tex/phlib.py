"""Shared photo-tile processing: flat lighting, period-aligned crops, seamless wrap, WebP export."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd

S = 512
rng = np.random.default_rng(11)

def load(n):
    a = np.asarray(Image.open(f'raw_{n}.png').convert('RGB')).astype(np.float32) / 255
    return nd.gaussian_filter(a, (0.6, 0.6, 0))   # kills the generator's pixel-level checker pattern
def lum(a): return a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114

def flatten(a, sigma, k):
    if k <= 0: return a
    L = lum(a); B = nd.gaussian_filter(L, sigma, mode='wrap'); f = (B.mean() / np.maximum(B, 1e-3)) ** k
    return np.clip(a * f[..., None], 0, 1)

def height(a, fine=1.2, coarse=10):
    L = lum(a); h = nd.gaussian_filter(L, fine, mode='wrap') - nd.gaussian_filter(L, coarse, mode='wrap')
    return np.clip((h - h.mean()) / (h.std() * 4 + 1e-6) + 0.5, 0, 1)

def period(a, axis, lo=None, hi=None):
    """Dominant repeat length along an axis (pixels, sub-pixel), from the autocorrelation of edge energy."""
    L = lum(a); p = L.mean(axis=1 - axis)
    # use the gradient profile so grout/joint lines dominate
    gp = np.abs(nd.sobel(L, axis=axis)).mean(axis=1 - axis)
    best = None
    for prof in (gp - gp.mean(), p - p.mean()):
        N = len(prof); lo_ = lo or 12; hi_ = hi or N // 2
        ac = np.array([np.dot(prof[:N - k], prof[k:]) / (N - k) for k in range(hi_ + 2)]); ac /= ac[0]
        ks = [k for k in range(lo_, hi_) if ac[k] > ac[k - 1] and ac[k] >= ac[k + 1]]
        if not ks: continue
        k = max(ks, key=lambda k: ac[k])
        y0, y1, y2 = ac[k - 1], ac[k], ac[k + 1]; d = 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2 + 1e-9)
        if best is None or ac[k] > best[1]: best = (k + d, ac[k])
    return best

def blend_axis(a, h, axis, shift=None, lo=0.12, hi=0.42, hk=1.6, nk=0.12):
    n = a.shape[axis]; sh = n // 2 if shift is None else int(round(shift))
    b = np.roll(a, sh, axis=axis); hb = np.roll(h, sh, axis=axis)
    idx = np.arange(n); d = np.minimum(idx, n - 1 - idx) / (n / 2)
    d = d[:, None] if axis == 0 else d[None, :]
    noise = nd.gaussian_filter(rng.random(a.shape[:2]), 6, mode='wrap'); noise = (noise - noise.mean()) / noise.std()
    t = (d - lo) / (hi - lo) + (h - hb) * hk + noise * nk
    w = np.clip(t, 0, 1); w = w * w * (3 - 2 * w)
    return a * w[..., None] + b * (1 - w[..., None]), h * w + hb * (1 - w)

def rs(a, w=S, h=S):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(np.float32) / 255

def norm_level(a, target, sat=1.0):
    if target: a = a * (target / max(lum(a).mean(), 1e-3))
    if sat != 1.0: g = lum(a)[..., None]; a = g + (a - g) * sat
    return np.clip(a, 0, 1)

def process(name, *, crop=None, px=None, py=None, wrap='both', target=None, sat=1.0, flat=0.5, size=S, pshift=None, plo=30, blo=0.12, bhi=0.42):
    """px/py: True = detect a period on that axis and crop to whole repeats (so joints line up);
    a number = use that period (source pixels). wrap: 'both' | 'x' | 'y' | 'none'."""
    a = load(name)
    if crop: a = a[crop[1]:crop[3], crop[0]:crop[2]]
    info = {}
    per = {}
    for ax, P in ((1, px), (0, py)):
        if P is None or P is False: continue
        p = period(a, ax, lo=plo)[0] if P is True else float(P)
        n = a.shape[ax]; k = max(1, int(round(n / p))); k = k if k * p <= n + 4 else max(1, int(n // p)); L = min(n, int(round(k * p)))
        per[ax] = (p, k); info['p' + 'yx'[ax]] = (round(p, 2), k)
        a = a[:, :L] if ax == 1 else a[:L, :]
    a = rs(a, size, size); a = flatten(a, size * 0.4, flat)
    h = height(a)
    for ax in (1, 0):
        if wrap == 'none' or (wrap == 'x' and ax == 0) or (wrap == 'y' and ax == 1): continue
        if ax in per:
            p, k = per[ax]; ps = size / k; sh = round(k / 2) * ps if k > 1 else size / 2
            a, h = blend_axis(a, h, ax, shift=sh, lo=0.06, hi=0.26)
        else:
            a, h = blend_axis(a, h, ax, lo=blo, hi=bhi)
    a = norm_level(a, target, sat)
    return a, info

def save(name, rgb, q=80, alpha=None):
    if alpha is not None:
        im = np.dstack([np.clip(rgb, 0, 1), np.clip(alpha, 0, 1)])
        Image.fromarray((im * 255 + 0.5).astype(np.uint8), 'RGBA').save(f'out_{name}.webp', quality=q, method=6, alpha_quality=90)
    else:
        Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGB').save(f'out_{name}.webp', quality=q, method=6)
    Image.fromarray((np.clip(rgb, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f'out_{name}_rgb.png')

def preview(names, path, W=300, tiles=2):
    cols = 3; rows = (len(names) + cols - 1) // cols
    prev = Image.new('RGB', (cols * (W + 8), rows * (W + 8)), 'white')
    for i, n in enumerate(names):
        t = Image.open(f'out_{n}_rgb.png'); s = t.resize((W // tiles, W // tiles)); q = Image.new('RGB', (W, W))
        for a in range(tiles):
            for b in range(tiles): q.paste(s, (a * W // tiles, b * W // tiles))
        prev.paste(q, ((i % cols) * (W + 8), (i // cols) * (W + 8)))
    prev.save(path)
