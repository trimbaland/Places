# The Crimson Room: evens out the light in the swatches, fills the back bar's shelves, keys the three players off their green backdrop.
# usage: python3 cr_extra.py IMAGES_DIR WORK_DIR   (then sheet.py with cr_spec.json, in WORK_DIR)
import sys, cv2, numpy as np
from PIL import Image
I, W = sys.argv[1] + '/', sys.argv[2] + '/'
S = cv2.imread(I + 'crimson_sheet.jpg'); X = ([5, 457], [476, 931], [951, 1402]); Y = ([5, 455], [474, 926], [946, 1400])
def cell(c, r): x, y = X[c], Y[r]; return S[y[0]:y[1], x[0]:x[1]]
def even(a, sg, k=1.0):
    a = a.astype(np.float32) + 1; lo = cv2.GaussianBlur(a, (0, 0), sg, borderType=cv2.BORDER_REFLECT); return np.clip(a * (a.mean((0, 1)) / lo) ** k - 1, 0, 255).astype(np.uint8)
def tile(a, m):   # wrap-blend: the last m pixels fade into the ones before the start, in both directions
    a = a.astype(np.float32); t = np.linspace(0, 1, m, dtype=np.float32); t = t * t * (3 - 2 * t)
    b = a[:, m:].copy(); b[:, -m:] = b[:, -m:] * (1 - t[None, :, None]) + a[:, :m] * t[None, :, None]; a = b
    b = a[m:].copy(); b[-m:] = b[-m:] * (1 - t[:, None, None]) + a[:m] * t[:, None, None]; return np.clip(b, 0, 255).astype(np.uint8)
def out(n, a, sz=None, q=84):
    if sz: a = cv2.resize(a, sz, interpolation=cv2.INTER_AREA if sz[0] < a.shape[1] else cv2.INTER_CUBIC)
    Image.fromarray(a[..., ::-1]).save(W + 'x_' + n + '.webp', quality=q, method=6); cv2.imwrite(W + 'chk_' + n + '.png', np.tile(a, (2, 2, 1)) if n not in ('backbar',) else a); print(n, a.shape)
v = even(even(cell(0, 0), 26, .97), 9, .55); out('velvet', tile(v, 70), (384, 384))
out('carpet', tile(even(cell(1, 0), 42, .9), 60), (384, 384))
# marble: veins cannot be cross-faded without ghosts, so the tile is mirrored once each way (a book-matched slab, as real ones are)
m = even(cell(2, 0), 90, .6); m = cv2.resize(m, (384, 384), interpolation=cv2.INTER_AREA); m = np.hstack([m, m[:, ::-1]]); m = np.vstack([m, m[::-1]]); out('marble', m, None, 82)
a = cell(0, 1).astype(np.float32); hsv = cv2.cvtColor(a / 255, cv2.COLOR_BGR2HSV); grey = np.clip((.36 - hsv[..., 1]) / .3, 0, 1)[..., None] * np.clip((hsv[..., 2] - .16) / .15, 0, 1)[..., None]
L = a.mean(2, keepdims=True); a = a * (1 - .62 * grey) + .62 * grey * L * np.array([.62, .98, 1.32], np.float32)   # the smoky panes warmed to pale honey
out('amber', np.clip(a, 0, 255).astype(np.uint8), (512, 512))
ve = tile(even(cell(1, 1), 60, .9), 50); out('veneer', ve, (384, 384)); out('veneerH', np.rot90(cv2.resize(ve, (384, 384), interpolation=cv2.INTER_AREA)).copy())
c = cell(2, 1); out('coffer', cv2.resize(c, (448, 448), interpolation=cv2.INTER_AREA))
out('mosaic', cell(0, 2), (384, 384)); bd = even(cell(1, 2), 60, .8).astype(np.float32); lu = bd.mean(2, keepdims=True); bd *= np.minimum(1, (lu.mean() * 1.35) / np.maximum(lu, 1)); bd = bd.mean((0, 1)) + (bd - bd.mean((0, 1))) * .62   # the pale chips in the paint held down: from the booths they read as stone
out('boards', tile(np.clip(bd, 0, 255).astype(np.uint8), 40), (448, 448))
r = cell(2, 2).astype(np.float32); g = r.mean((0, 2)); g -= g.mean(); f = np.abs(np.fft.rfft(g, 8192)); f[:80] = 0; per = 8192 / f.argmax(); n = int((r.shape[1] - 4) / per); print('rib period', per, 'n', n)
out('ribs', cv2.resize(np.repeat(r[:, :int(round(per * n))].mean(0, keepdims=True), 32, 0).astype(np.uint8), (512, 32), interpolation=cv2.INTER_AREA))
# back bar: three to four bottles a shelf instead of one. Each bottle is lifted as a ratio to its own lit backdrop and multiplied onto another shelf's
B = cv2.imread(I + 'crimson_backbar.jpg').astype(np.float32) + 1; xs = [52, 268, 482, 692, 901, 1120, 1339, 1562]; xe = [227, 450, 664, 886, 1097, 1306, 1521, 1736]; ys = [(50, 204), (238, 399), (428, 592), (614, 782)]
bot = []; clean = B.copy()
for j, (y0, y1) in enumerate(ys):
    for i in range(8):
        P = B[y0:y1, xs[i]:xe[i]]; w = P.shape[1]; lo = P[:, 6:30].mean(1); hi = P[:, w - 30:w - 6].mean(1); mid = np.maximum(lo, hi) * 1.12; t = np.linspace(-1, 1, w)[None, :, None]; bg = np.where(t < 0, mid[:, None] + (lo - mid)[:, None] * t ** 2, mid[:, None] + (hi - mid)[:, None] * t ** 2)
        R = np.clip(P / bg, .02, 1.12); d = np.abs(np.log(R)).max(2); col = np.where((d > .16).mean(0) > .06)[0]; col = col[(col > 20) & (col < w - 20)]; a, b = (col.min() - 3, col.max() + 4) if len(col) else (w // 2 - 32, w // 2 + 32); a, b = max(18, a), min(w - 18, b); bot.append((R[:, a:b], y1 - y0, b - a)); clean[y0:y1, xs[i]:xe[i]] = np.clip(bg, 0, 255)
rng = np.random.default_rng(4)
for j, (y0, y1) in enumerate(ys):
    last = []
    for i in range(8):
        w = xe[i] - xs[i]; row = []; tot = 8
        for _ in range(12):
            k = int(rng.integers(len(bot)))
            if k in last[-5:] or k in row: continue
            if tot + bot[k][2] + 3 > w - 6: break
            row.append(k); tot += bot[k][2] + 3
        last += row; x = xs[i] + (w - tot) // 2 + 4
        for k in row:
            R, h, bw = bot[k]; H = y1 - y0; q = R[max(0, h - H):] if h >= H else np.vstack([np.ones((H - h, bw, 3), np.float32), R]); e = np.minimum(np.arange(bw), np.arange(bw)[::-1]) / 5.; e = np.clip(e, 0, 1)[None, :, None]; clean[y0:y1, x:x + bw] *= 1 + (q - 1) * e; x += bw + 3
out('backbar', np.clip(clean - 1, 0, 255).astype(np.uint8), (1280, 720), 82)
# players: green keyed out, spill pulled to neutral, edge pixels take the colour just inside them
P = cv2.imread(I + 'crimson_players.jpg').astype(np.float32) / 255; b, g, r = P[..., 0], P[..., 1], P[..., 2]; mx = np.maximum(b, r); k = np.clip((g - mx - .05) / .42, 0, 1); A = 1 - np.clip((k - .06) / .62, 0, 1)
C = P.copy(); C[..., 1] = np.minimum(g, mx * 1.02 + .004); sol = (A > .98).astype(np.uint8); sol = cv2.erode(sol, np.ones((3, 3), np.uint8)); _, lb = cv2.distanceTransformWithLabels(1 - sol, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); mp = np.zeros(lb.max() + 1, np.int64); yy, xx = np.where(sol); mp[lb[yy, xx]] = yy * P.shape[1] + xx; C = np.where(sol[..., None] > 0, C, C.reshape(-1, 3)[mp[lb]])
A = cv2.GaussianBlur(A, (0, 0), .6); A = np.clip((A - .25) / .6, 0, 1); cells = []
for x0, x1 in ((190, 520), (700, 1090), (1255, 1570)):
    yy, xx = np.where(A[:, x0:x1] > .5); q = (x0 + xx.min() - 5, yy.min() - 5, x0 + xx.max() + 6, yy.max() + 2); cells.append(q); print('player', q)
for n, q in zip(('pianist', 'bassist', 'drummer'), cells):
    im = Image.fromarray((np.dstack([C[q[1]:q[3], q[0]:q[2]][..., ::-1], A[q[1]:q[3], q[0]:q[2]]]) * 255 + .5).astype(np.uint8), 'RGBA'); im.save(W + f'x_{n}.webp', quality=86, method=6, alpha_quality=92); c2 = C[q[1]:q[3], q[0]:q[2]] ** .6; al = A[q[1]:q[3], q[0]:q[2], None]; cv2.imwrite(W + f'chk_{n}.png', (c2 * al + (1 - al) * np.array([.35, .3, .55])) * 255)
