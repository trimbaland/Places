# The Star's Dressing Room: evens out the light in the swatches, lifts the flat things off the photographed table top as reliefs
# (picture + height), packs the silhouettes, cuts the film pictures.
# usage: python3 vy_extra.py IMAGES_DIR WORK_DIR   (then sheet.py with vy_spec.json, in WORK_DIR)
import sys, cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd
I, W = sys.argv[1] + '/', sys.argv[2] + '/'
S = cv2.imread(I + 'dress_sheet.jpg'); X = ([6, 456], [476, 932], [953, 1402]); Y = ([6, 456], [477, 930], [951, 1402])
def cell(c, r, im=S): x, y = X[c], Y[r]; return im[y[0]:y[1], x[0]:x[1]]
def even(a, sg, k=1.0):
    a = a.astype(np.float32) + 1; lo = cv2.GaussianBlur(a, (0, 0), sg, borderType=cv2.BORDER_REFLECT); return np.clip(a * (a.mean((0, 1)) / lo) ** k - 1, 0, 255).astype(np.uint8)
def tile(a, m):
    a = a.astype(np.float32); t = np.linspace(0, 1, m, dtype=np.float32); t = t * t * (3 - 2 * t)
    b = a[:, m:].copy(); b[:, -m:] = b[:, -m:] * (1 - t[None, :, None]) + a[:, :m] * t[None, :, None]; a = b
    b = a[m:].copy(); b[-m:] = b[-m:] * (1 - t[:, None, None]) + a[:m] * t[:, None, None]; return np.clip(b, 0, 255).astype(np.uint8)
def out(n, a, sz=None, q=84, chk=2):
    if sz: a = cv2.resize(a, sz, interpolation=cv2.INTER_AREA if sz[0] < a.shape[1] else cv2.INTER_CUBIC)
    if a.ndim == 3 and a.shape[2] == 4: Image.fromarray(cv2.cvtColor(a, cv2.COLOR_BGRA2RGBA)).save(W + 'x_' + n + '.webp', quality=q, method=6, alpha_quality=90)
    else: Image.fromarray(a[..., ::-1] if a.ndim == 3 else a).save(W + 'x_' + n + '.webp', quality=q, method=6)
    if a.ndim == 3 and a.shape[2] == 3: cv2.imwrite(W + 'chk_' + n + '.png', np.tile(a, (chk, chk, 1)))
    print(n, a.shape)
def period(a, axis, lo, hi):   # the repeat of a pattern, from its autocorrelation
    g = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY).astype(np.float32); g -= cv2.GaussianBlur(g, (0, 0), 12); best = (-1, 0)
    for p in range(lo, hi):
        u, v = (g[:, :-p], g[:, p:]) if axis else (g[:-p], g[p:]); c = float((u * v).mean() / (np.sqrt((u * u).mean() * (v * v).mean()) + 1e-6)); best = max(best, (c, p))
    return best
d = even(cell(0, 0), 40, .9); cx, px = period(d, 1, 60, 230); cy, py = period(d, 0, 60, 230); print('damask period', cx, px, cy, py)
nx, ny = (d.shape[1] - 16) // px, (d.shape[0] - 16) // py; dd = d[:ny * py + 16, :nx * px + 16]; dt = tile(dd, 16); hc = cv2.cvtColor(dt, cv2.COLOR_BGR2LAB).astype(np.float32); m = hc[..., 0].mean(); hc[..., 0] = np.clip(m + (hc[..., 0] - m) * 2.1 - 26, 0, 255); out('damask', cv2.cvtColor(hc.astype(np.uint8), cv2.COLOR_LAB2BGR), (512, 512)); print('damask repeats', nx, ny)
out('carpet', tile(even(even(cell(1, 0), 40, .95), 12, .5), 70), (384, 384)); out('velvet', tile(even(cell(2, 0), 40, .95), 60), (256, 256))
b = cell(0, 1); cb, pb = period(b, 0, 150, 200); print('brick courses', cb, pb); bb = b[8:8 + 2 * pb + 12]; bx = 292; print(b.shape, bb.shape)
c2, p2 = period(b, 1, 240, 330); print('brick across', c2, p2); bt = b[8:8 + 2 * pb + 14, 4:4 + p2 + 14]; out('brick', tile(even(bt, 60, .6), 14), (384, 448))
s = cell(1, 1); s = even(s, 16, 1.0); s = even(s, 60, 1.0); out('satin', tile(s, 90), (256, 256))
q = cell(2, 1); cqx, qx = period(q, 1, 100, 300); cqy, qy = period(q, 0, 100, 300); print('sequins', qx, qy); out('sequin', tile(q[:, :], 20), (384, 384))
f = even(cell(0, 2), 14, 1.0); out('frost', tile(f, 60), (384, 384)); out('lacq', tile(even(cell(1, 2), 60, .9), 50), (384, 384)); out('paper', tile(even(cell(2, 2), 60, .9), 50), (256, 256))
P = cv2.imread(I + 'dress_posters.jpg')
for n, (c, r) in {'pStair': (0, 0), 'pShip': (1, 0), 'pDoor': (2, 0), 'pVeil': (0, 1), 'pPiano': (1, 1), 'pRain': (2, 1), 'pMask': (0, 2), 'pDance': (1, 2)}.items(): out(n, cell(c, r, P)[3:-3, 3:-3], (320, 320), 80, 1)
# ---------- reliefs off the table: the object's mask (grab cut round a hand-drawn box), its picture, and a height that domes up from its edge ----------
T = cv2.imread(I + 'dress_table.jpg'); bg0 = cv2.GaussianBlur(T, (0, 0), 3)
def relief(n, poly, r, w, core=None, flat=False, keep=1):
    p = np.array(poly, np.int32); x0, y0 = np.maximum(p.min(0) - 14, 0); x1, y1 = np.minimum(p.max(0) + 14, [T.shape[1], T.shape[0]]); im = T[y0:y1, x0:x1].copy(); q = p - [x0, y0]
    mk = np.full(im.shape[:2], cv2.GC_BGD, np.uint8); cv2.fillPoly(mk, [q], cv2.GC_PR_FGD)
    if core is not None:
        for c in core: cv2.fillPoly(mk, [np.array(c, np.int32) - [x0, y0]], cv2.GC_FGD)
    a, b = np.zeros((1, 65)), np.zeros((1, 65)); cv2.grabCut(im, mk, None, a, b, 7, cv2.GC_INIT_WITH_MASK); m = ((mk == 1) | (mk == 3)).astype(np.uint8)
    if flat: m = np.zeros_like(m); cv2.fillPoly(m, [q], 1)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((7, 7))); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5))); k, l, st, _ = cv2.connectedComponentsWithStats(m); o = np.argsort(-st[1:, 4])[:keep] + 1; m = np.isin(l, o).astype(np.uint8); m = nd.binary_fill_holes(m).astype(np.uint8)
    ys, xs = np.where(m); bx = (max(xs.min() - 4, 0), max(ys.min() - 4, 0), xs.max() + 5, ys.max() + 5); m, im = m[bx[1]:bx[3], bx[0]:bx[2]], im[bx[1]:bx[3], bx[0]:bx[2]]
    dist = cv2.distanceTransform(m, cv2.DIST_L2, 5); h = np.sqrt(np.clip(1 - (1 - np.clip(dist / r, 0, 1)) ** 2, 0, 1)); g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32); g = (cv2.GaussianBlur(g, (0, 0), 2) - cv2.GaussianBlur(g, (0, 0), 26)) / 255; h = np.clip(h * (1 + g * 1.1), 0, 1.25) / 1.25 * m; h = cv2.GaussianBlur(h.astype(np.float32), (0, 0), 1.5)
    idx = nd.distance_transform_edt(cv2.erode(m, np.ones((5, 5))) == 0, return_distances=False, return_indices=True); im = im[idx[0], idx[1]]; al = cv2.GaussianBlur((m * 255).astype(np.uint8), (0, 0), 1.0)
    H = int(round(w * im.shape[0] / im.shape[1])); out(n, np.dstack([cv2.resize(im, (w, H), interpolation=cv2.INTER_AREA), cv2.resize(al, (w, H), interpolation=cv2.INTER_AREA)]), None, 86); hh = 72; ww = int(round(hh * w / H)); hh = 72
    Image.fromarray((np.clip(cv2.resize(h, (ww, hh), interpolation=cv2.INTER_AREA), 0, 1) * 255).astype(np.uint8)).save(W + 'x_' + n + 'H.webp', quality=92, method=6); chk = im * (m[..., None]) + (1 - m[..., None]) * np.array([200, 40, 200], np.uint8); cv2.imwrite(W + 'chk_' + n + '.png', np.hstack([chk, cv2.cvtColor((np.clip(h, 0, 1) * 255).astype(np.uint8), cv2.COLOR_GRAY2BGR)])); print('  aspect', w / H, 'cm hint px', im.shape)
relief('gloves', [(40, 860), (70, 800), (110, 765), (170, 720), (250, 680), (300, 690), (355, 690), (420, 770), (600, 990), (755, 1080), (752, 1110), (690, 1200), (470, 1200), (300, 1110), (60, 970), (75, 935), (40, 900)], 46, 512, [[(330, 900), (520, 1000), (600, 1140), (480, 1140), (330, 1000)], [(120, 900), (220, 940), (200, 950)]])
relief('brush', [(170, 350), (160, 300), (215, 230), (330, 195), (400, 120), (445, 88), (490, 95), (488, 130), (440, 175), (385, 225), (395, 300), (290, 415), (200, 405)], 40, 320, [[(230, 260), (330, 215), (360, 240), (280, 330), (210, 320)]])
relief('hmirror', [(462, 230), (480, 150), (560, 118), (640, 160), (672, 240), (650, 310), (620, 345), (672, 470), (640, 500), (600, 480), (580, 340), (510, 310)], 22, 320, [[(500, 180), (560, 150), (630, 190), (630, 260), (580, 300), (510, 260)]])
relief('letters', [(1022, 818), (1410, 860), (1424, 1138), (1400, 1148), (968, 1100), (985, 850)], 14, 384, flat=True)
relief('matches', [(788, 680), (965, 697), (958, 808), (776, 787)], 8, 160, flat=True)
relief('earring', [(664, 830), (716, 822), (718, 870), (714, 912), (660, 915), (660, 870)], 16, 96, [[(675, 880), (700, 875), (702, 900), (678, 902)]])
# ---------- the people outside: ten silhouettes packed as darkness, 1024 x 512 ----------
A = 255 - cv2.cvtColor(cv2.imread(I + 'dress_shadows.jpg'), cv2.COLOR_BGR2GRAY); A = np.where(A > 40, np.clip(A.astype(int) * 2, 0, 255), 0).astype(np.uint8); A = cv2.morphologyEx(A, cv2.MORPH_CLOSE, np.ones((9, 9)))
BOX = [(60, 22, 262, 604), (390, 52, 640, 392), (724, 46, 1012, 412), (1090, 38, 1380, 482), (1436, 38, 1714, 602), (284, 466, 448, 964), (584, 406, 758, 966), (830, 508, 1062, 942), (1060, 516, 1284, 942), (1322, 628, 1508, 896), (1528, 634, 1710, 898)]
C = np.zeros((512, 1024), np.uint8); H = 236; x, y, rec = 6, 6, []
for i, (a, b, c, e) in enumerate(BOX):
    s = A[b:e, a:c].copy(); hh = H if i < 9 else 150; w = int(round((c - a) * hh / (e - b)))
    if i in (7, 8):   # the two whisperers overlap in the picture: keep each one's own side
        k, l, st, _ = cv2.connectedComponentsWithStats((s > 60).astype(np.uint8)); s = np.where(l == 1 + np.argmax(st[1:, 4]), s, 0).astype(np.uint8)
    if x + w + 6 > 1024: x, y = 6, y + H + 14
    C[y:y + hh, x:x + w] = cv2.resize(s, (w, hh), interpolation=cv2.INTER_AREA); rec.append([round(x / 1024, 4), round(1 - (y + hh) / 512, 4), round(w / 1024, 4), round(hh / 512, 4), round(w / hh, 3)]); x += w + 12
Image.fromarray(C).save(W + 'x_people.webp', quality=88, method=6); cv2.imwrite(W + 'chk_people.png', C); print('PEOPLE', rec)
