# Turn Ollie's 3x3 texture sheets into a src/NN_*_tex_data.js module, driven by a small JSON spec.
# usage: cd /tmp/work && python3 -I /home/claude/places/tools/tex/sheet.py spec.json        (writes raw_/out_/chk_ files in the working folder)
# spec: { "out": "/home/claude/places/src/50_x_tex_data.js", "var": "XX_TEXP", "title": "50 X PHOTO TILES (...)",
#         "sheets": [ { "file": "/mnt/user-data/uploads/abc-image.png", "tiles": ["a", "b", ... nine names, null to skip], ["cols"/"rows": [[0,416],[419,835],[838,1254]] to override the gutter search] } ],
#         "tiles": { "a": { "mode": "seamless", ... }, ... } }
# per sheet, "inset": px trimmed off each cell (default 3; 10 if the tiles show a light line at their edges), "boxes": [[x0, y0, x1, y1], ...] (one per tile) instead of the 3x3 gutter search; spec "copy" / "extra" add tiles (see the end)
# modes (keys in brackets are optional):
#   seamless  tileable in both directions          [size 512, px/py true or period, plo 30, flat 0.5, wrap both|x|y|none, crop, q 80]
#   raw       used as it is (paintings, a whole rug) [crop, trim (cut a white margin), w, h, q 82]
#   strip     a band tileable left to right        crop [x0,y0,x1,y1], [size [512, h], flat 0.2]
#   cutout    object on a flat white backdrop       [size 384, tol 0.035, minhole 0 (also clear enclosed white gaps this big), crop]
#   tree      bare or snowy tree on white (darkness matte keeps thin twigs and snow on them)   [size 400]
#   round     a round object (ceiling rose, plate) on a flat backdrop   [size 384]
#   band      a garland or fringe that runs off both sides, on white    [size 512, rekey (min channel above which grey-white goes clear, e.g. 0.86)]
#   rawonly   cropped to raw_<name>.png only, for another script; not encoded
#   skyline   a distant view: sky keyed out, mirrored into a wide panorama   crop [x0,y0,x1,y1], [size [1024, 288]]
import sys, os, json, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from phlib import *
from scipy import ndimage as nd
import numpy as np
from PIL import Image
spec = json.load(open(sys.argv[1])); OUT = {}
def enc(n): OUT[n] = 'data:image/webp;base64,' + base64.b64encode(open(f'out_{n}.webp', 'rb').read()).decode()
def rgb(n): return np.asarray(Image.open(f'raw_{n}.png').convert('RGB')).astype(np.float32) / 255
def save_a(n, C, A, q=80, aq=80):
    im = np.dstack([np.clip(C, 0, 1), np.clip(A, 0, 1)]); Image.fromarray((im * 255 + 0.5).astype(np.uint8), 'RGBA').save(f'out_{n}.webp', quality=q, method=6, alpha_quality=aq)
    chk = C * A[..., None] + (1 - A[..., None]) * np.array([0.85, 0.15, 0.85]); Image.fromarray((np.clip(chk, 0, 1) * 255).astype(np.uint8)).save(f'chk_{n}.png')
def bleed(C, A, th=0.6):
    solid = A > th; idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True); return np.where(solid[..., None], C, C[idx[0], idx[1]])
def gutters(a, axis):
    """the two gutter centres along an axis: the most uniform run of rows/columns within 25 px of each third"""
    L = a.mean(2); n = L.shape[1 - axis]; sd = L.std(axis=axis); mu = L.mean(axis=axis); cuts = []
    for t in (1 / 3, 2 / 3):
        c = int(n * t); lo, hi = max(1, c - 25), min(n - 1, c + 25); w = np.arange(lo, hi)
        score = sd[w] + 0.15 * np.abs(mu[w] - np.median(mu[w])) * 0; best = w[np.argmin(score)] if sd[w].min() < 14 else c
        run = [best];
        while run[-1] + 1 < n and sd[run[-1] + 1] < 14 and run[-1] + 1 - best < 10: run.append(run[-1] + 1)
        while run[0] - 1 > 0 and sd[run[0] - 1] < 14 and best - (run[0] - 1) < 10: run.insert(0, run[0] - 1)
        cuts.append((run[0], run[-1]))
    return cuts
def split(sheet):
    im = Image.open(sheet['file']).convert('RGB'); a = np.asarray(im).astype(np.float32); H, W = a.shape[:2]
    cx, cy = gutters(a, 0), gutters(a, 1); xs = [(0, cx[0][0]), (cx[0][1] + 1, cx[1][0]), (cx[1][1] + 1, W)]; ys = [(0, cy[0][0]), (cy[0][1] + 1, cy[1][0]), (cy[1][1] + 1, H)]
    xs = sheet.get('cols', xs); ys = sheet.get('rows', ys)   # override: [[x0, x1], [x0, x1], [x0, x1]] when the printed split looks wrong
    if 'boxes' in sheet:   # irregular sheets: one [x0, y0, x1, y1] per tile, in the order of 'tiles'
        for n, b in zip(sheet['tiles'], sheet['boxes']):
            if n: im.crop(tuple(b)).save(f'raw_{n}.png')
        print(os.path.basename(sheet['file']), 'boxes', sheet['boxes']); return
    for j, (y0, y1) in enumerate(ys):
        for i, (x0, x1) in enumerate(xs):
            n = sheet['tiles'][j * 3 + i]
            k = sheet.get('inset', 3)   # px cut off each cell's sides: AI sheets' gutters bleed a light line into the tiles (v66: 10)
            if n: im.crop((x0 + k, y0 + k, x1 - k, y1 - k)).save(f'raw_{n}.png')
    print(os.path.basename(sheet['file']), 'cols', xs, 'rows', ys)
def seamless(n, o):
    a, info = process(n, size=o.get('size', 512), crop=o.get('crop'), px=o.get('px'), py=o.get('py'), plo=o.get('plo', 30), flat=o.get('flat', 0.5), wrap=o.get('wrap', 'both'))
    save(n, a, q=o.get('q', 80)); print(n, info)
def raw(n, o):
    a = rgb(n); c = o.get('crop'); a = a[c[1]:c[3], c[0]:c[2]] if c else a
    if o.get('trim'):   # cut away a white margin (a painting floating on the sheet's backdrop)
        m = np.abs(a - 1).max(2) > 0.06; ys, xs = np.where(m[:, :].astype(bool)); r = (m.mean(1) > 0.5); k = (m.mean(0) > 0.5)
        yy = np.where(r)[0]; xx = np.where(k)[0]; a = a[yy.min() + 2:yy.max() - 1, xx.min() + 2:xx.max() - 1]
    if o.get('w'): a = rs(a, o['w'], o.get('h', o['w']))
    save(n, a, q=o.get('q', 82))
def strip(n, o):
    c = o['crop']; a = load(n)[c[1]:c[3], c[0]:c[2]]; sz = o.get('size', [512, int(512 * (c[3] - c[1]) / (c[2] - c[0]))]); a = rs(a, *sz); a = flatten(a, sz[0] * 0.4, o.get('flat', 0.2)); h = height(a)
    a, h = blend_axis(a, h, 1, lo=0.12, hi=0.42); save(n, a, q=o.get('q', 80))
def cutout(n, o):
    a = nd.gaussian_filter(rgb(n), (0.5, 0.5, 0)); c = o.get('crop'); a = a[c[1]:c[3], c[0]:c[2]] if c else a; edge = np.concatenate([a[:3].reshape(-1, 3), a[-3:].reshape(-1, 3), a[:, :3].reshape(-1, 3), a[:, -3:].reshape(-1, 3)]); bg = np.median(edge, 0)
    m = np.abs(a - bg).max(2) < o.get('tol', 0.035); lab, k = nd.label(m); bl = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    mh = o.get('minhole', 0)
    if mh: sizes = nd.sum(np.ones_like(lab), lab, index=np.arange(k + 1)); bl |= set(np.where(sizes >= mh)[0]) - {0}
    A = 1 - np.isin(lab, list(bl)).astype(np.float32); A = nd.binary_opening(A > 0.5, iterations=1).astype(np.float32); A = np.clip((nd.gaussian_filter(A, 0.7) - 0.35) / 0.5, 0, 1)
    C = bleed(np.clip((a - (1 - A[..., None]) * bg) / np.maximum(A[..., None], 0.05), 0, 1), A, 0.9); s = o.get('size', 384); sh = int(round(s * A.shape[0] / A.shape[1]))
    save_a(n, rs(C, s, sh), rs(np.dstack([A] * 3), s, sh)[..., 0], q=o.get('q', 84), aq=90)
def tree(n, o):
    a = nd.gaussian_filter(rgb(n), (0.4, 0.4, 0)); L = lum(a); D = np.clip((0.996 - L - 0.04) / 0.22, 0, 1); near = nd.binary_dilation(D > 0.45, iterations=2)
    S = nd.gaussian_filter(((L > 0.78) & (L < 0.972) & near).astype(np.float32), 0.6) * 0.92; A = np.maximum(D, S); A[-12:] *= np.linspace(1, 0, 12)[:, None]
    C = bleed(np.clip((a - (1 - A[..., None]) * 0.996) / np.maximum(A[..., None], 0.08), 0, 1), A); s = o.get('size', 400); sh = int(round(s * A.shape[0] / A.shape[1]))
    save_a(n, rs(C, s, sh), rs(np.dstack([A] * 3), s, sh)[..., 0], q=o.get('q', 76), aq=55)
def round_(n, o):
    a = rgb(n); H, W = a.shape[:2]; bg = np.median(np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3)]), 0); d = np.abs(a - bg).max(2) > 0.05
    ys, xs = np.where(d[20:-20, 20:-20]); cy, cx = (ys.min() + ys.max()) / 2 + 20, (xs.min() + xs.max()) / 2 + 20; r = min(ys.max() - ys.min(), xs.max() - xs.min()) / 2 + 1
    yy, xx = np.mgrid[0:H, 0:W]; A = np.clip((r - np.hypot(yy - cy, xx - cx)) / 2 + 0.5, 0, 1); s = int(r * 2 + 4); y0, x0 = max(0, int(cy - s / 2)), max(0, int(cx - s / 2))
    sz = o.get('size', 384); save_a(n, rs(a[y0:y0 + s, x0:x0 + s], sz, sz), rs(np.dstack([A[y0:y0 + s, x0:x0 + s]] * 3), sz, sz)[..., 0], q=84, aq=90)
def band(n, o):
    a = rgb(n); rows = np.where((np.abs(a - 1).max(2) > 0.06).mean(1) > 0.08)[0]; g = a[max(0, rows.min() - 4):rows.max() + 5]
    lab, k = nd.label(np.abs(g - 1).max(2) < 0.05); bl = set(np.unique(np.concatenate([lab[0], lab[-1]]))) - {0}
    A = np.clip((nd.gaussian_filter(1 - np.isin(lab, list(bl)).astype(np.float32), 0.7) - 0.35) / 0.5, 0, 1)
    if o.get('rekey'):   # white backdrop trapped between grass blades or plumes: near-white, low-saturation pixels go transparent
        mx, mn = g.max(2), g.min(2); wk = (mn > o['rekey']) & ((mx - mn) < 0.07); A = np.minimum(A, 1 - nd.gaussian_filter(wk.astype(np.float32), 0.6))
        A = np.clip((A - 0.25) / 0.6, 0, 1)
    C = bleed(g, A, 0.9)
    W2 = o.get('size', 512); H2 = int(round(W2 * g.shape[0] / g.shape[1])); C = rs(C, W2, H2); A = rs(np.dstack([A] * 3), W2, H2)[..., 0]
    sh = W2 // 2; x = np.arange(W2); w = np.clip((np.minimum(x, W2 - 1 - x) / (W2 / 2) - 0.08) / 0.3, 0, 1); w = w * w * (3 - 2 * w)
    C = C * w[None, :, None] + np.roll(C, sh, 1) * (1 - w[None, :, None]); A = A * w[None, :] + np.roll(A, sh, 1) * (1 - w[None, :]); save_a(n, C, A, q=84, aq=90)
def skyline(n, o):
    c = o['crop']; b = nd.gaussian_filter(rgb(n), (0.5, 0.5, 0))[c[1]:c[3], c[0]:c[2]]; Hb, Wb = b.shape[:2]; L = lum(b); sky = np.median(L[:6], 0); A = np.zeros_like(L)
    if o.get('key') == 'rgb':   # colour distance from a sky that fades towards the horizon (keeps white houses brighter than the sky)
        ns = o.get('skyrows', 60); yy = np.arange(Hb); fit = [np.polyfit(np.arange(ns), np.median(b[:ns, :, ch], 1), 1) for ch in range(3)]
        S = np.stack([np.polyval(f, yy) for f in fit], 1)[:, None, :]; d = nd.gaussian_filter(np.abs(b - S).max(2), 0.7)
        for x in range(Wb):
            k = np.argmax(d[:, x] > 0.1) if (d[:, x] > 0.1).any() else Hb; A[k:, x] = 1; A[:k, x] = np.clip((d[:k, x] - 0.03) / 0.06, 0, 1)
    else:
      for x in range(Wb):
        dl = sky[x] - L[:, x]; k = np.argmax(dl > 0.05) if (dl > 0.05).any() else Hb; A[k:, x] = 1; A[:k, x] = np.clip(dl[:k] / 0.05, 0, 1) * 0.6
    A = np.clip(nd.gaussian_filter(A, 0.8), 0, 1); P = np.concatenate([b[:, ::-1], b], 1); PA = np.concatenate([A[:, ::-1], A], 1); sz = o.get('size', [1024, 288])
    save_a(n, rs(P, *sz), rs(np.dstack([PA] * 3), *sz)[..., 0], q=82, aq=80)
def rawonly(n, o): pass   # keep raw_<n>.png for a later script (e.g. a book atlas); not encoded
MODES = {'rawonly': rawonly, 'seamless': seamless, 'raw': raw, 'strip': strip, 'cutout': cutout, 'tree': tree, 'round': round_, 'band': band, 'skyline': skyline}
for sh in spec['sheets']: split(sh)
order = [n for sh in spec['sheets'] for n in sh['tiles'] if n and spec['tiles'].get(n, {}).get('mode') != 'rawonly']
for n in [n for sh in spec['sheets'] for n in sh['tiles'] if n]:
    o = spec['tiles'].get(n, {'mode': 'seamless'}); MODES[o.get('mode', 'seamless')](n, o)
    if o.get('mode') != 'rawonly': enc(n)
import re as _re   # 'copy': {"newKey": ["src/NN_x_tex_data.js", "srcKey"]}: tiles copied from another place's data (place files can't share data)
for n, (f, k) in spec.get('copy', {}).items():
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', f)).read()
    m = _re.search(r'(?:^|[\s,{])"?' + k + r'"?\s*:\s*["\'`](data:image/[a-z]+;base64,[A-Za-z0-9+/=]+)', src); assert m, (f, k); OUT[n] = m.group(1); order.append(n)
for n, f in spec.get('extra', {}).items():   # pre-made webp files (e.g. an atlas) encoded as they are
    OUT[n] = 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode(); order.append(n)
js = f"// ===================== {spec.get('title', 'PHOTO TILES')} =====================\nconst {spec['var']} = {{\n" + ',\n'.join(f'  {n}: "{OUT[n]}"' for n in order) + '\n};\n'
open(spec['out'], 'w').write(js); print('wrote', spec['out'], len(js) // 1024, 'KB', {n: len(OUT[n]) // 1024 for n in order})
