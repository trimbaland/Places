# The Painter's Terrace, Rome: keys the landmarks, builds the city strips (day / sunset / night in one atlas), the roof strip for the sides and the painting's stages. Run before sheet.py with mg_spec.json.
# usage: python3 mg_extra.py IMAGES_DIR WORK_DIR
import sys, cv2, numpy as np
from PIL import Image
I, W = sys.argv[1] + '/margutta_', sys.argv[2] + '/'
G = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
def ss(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def rd(n): return cv2.imread(I + n + '.jpg').astype(np.float32) / 255
def webp(rgbA, n, q=84):   # BGR(A) float -> webp + a check picture on magenta
    a = np.clip(rgbA, 0, 1); im = np.dstack([a[..., 2], a[..., 1], a[..., 0]] + ([a[..., 3]] if a.shape[2] == 4 else [])); Image.fromarray((im * 255 + .5).astype(np.uint8)).save(W + f'c_{n}.webp', quality=q, method=6, alpha_quality=92, exact=True)
    if a.shape[2] == 4: m = a[..., :3] * a[..., 3:] + (1 - a[..., 3:]) * np.array([.85, .15, .85]); cv2.imwrite(W + f'chk_{n}.png', (m * 255).astype(np.uint8))
    else: cv2.imwrite(W + f'chk_{n}.png', (a * 255).astype(np.uint8))
    print(n, a.shape)
def bleed(C, A):   # colour pushed out past the edge, so mips never pick up the white backdrop
    s = cv2.erode((A > .97).astype(np.uint8), np.ones((3, 3), np.uint8)); _, lb = cv2.distanceTransformWithLabels(1 - s, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    m = np.zeros(lb.max() + 1, np.int64); ys, xs = np.where(s); m[lb[ys, xs]] = ys * C.shape[1] + xs; return np.where(s[..., None] > 0, C, C.reshape(-1, 3)[m[lb]])
def key(a, holes=False):   # white backdrop reached from the border goes clear (pale stone inside stays); holes: also enclosed pure white (sky through a belfry)
    mn = a.min(2); wh = (mn > .955).astype(np.uint8); pad = cv2.copyMakeBorder(wh, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1); pad[-1, :] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats(pad, connectivity=4); keep = lab == lab[0, 0]
    if holes:
        for q in range(1, n):
            if st[q, 4] > 60 and q != lab[0, 0] and (mn[(lab[1:-1, 1:-1] == q)].mean() > .975): keep |= lab == q
    bg = keep[1:-1, 1:-1].astype(np.float32); A = 1 - ss(G(bg, .9), .25, .8); return bleed(a, A), A
# ---------- landmarks: one atlas. rects printed for the builder (u0, v0, u1, v1 from the bottom left) ----------
S, D = rd('skyline'), rd('domes')
def cut(img, x0, y0, x1, y1, h, holes=False, pre=None):
    a = img[y0:y1, x0:x1].copy(); a = pre(a) if pre else a; C, A = key(a, holes); w = int(round(a.shape[1] * h / a.shape[0])); f = cv2.INTER_AREA
    return np.dstack([cv2.resize(C, (w, h), interpolation=f), cv2.resize(A, (w, h), interpolation=f)])
def noflag(a): a[:90, 345:397] = 1; return a          # the castle's flagpole and its stays would only shimmer
def whitespire(a):   # the real spire of All Saints' is white travertine, the picture's is slate
    m = np.zeros(a.shape[:2], np.float32); cv2.fillPoly(m, [np.array([[128, 42], [104, 210], [82, 344], [174, 344], [152, 210]])], 1); L = a.mean(2); sl = (L < .62) & (a[..., 0] > a[..., 2] - .01); m = G(m, 1) * G(sl.astype(np.float32), 1.2)
    t = np.clip(.55 + (L - .3) * 1.25, 0, .92)[..., None] * np.array([.86, .94, 1.0]); return a * (1 - m[..., None]) + t * m[..., None]
items = {'dome': cut(S, 898, 30, 1776, 962, 560), 'castle': cut(S, 18, 372, 826, 960, 410, pre=noflag), 'carlo': cut(D, 78, 652, 616, 1366, 520, True), 'spire': cut(D, 904, 632, 1174, 1370, 560, True, whitespire), 'mont': cut(D, 92, 42, 628, 602, 450, True), 'mira': cut(D, 778, 48, 1320, 604, 450, True)}
AT = np.zeros((1024, 1700, 4), np.float32); pos = {'dome': (4, 4), 'castle': (4, 580), 'carlo': (546, 4), 'spire': (950, 4), 'mont': (600, 572), 'mira': (1050, 572)}; rects = {}
for n, im in items.items():
    x, y = pos[n]; h, w = im.shape[:2]; assert x + w <= 1700 and y + h <= 1024, (n, x + w, y + h); AT[y:y + h, x:x + w] = im; rects[n] = [round(v, 5) for v in (x / 1700, 1 - (y + h) / 1024, (x + w) / 1700, 1 - y / 1024)] + [w, h]
print('MARKS', rects); webp(AT, 'marks', 86)
# ---------- the city ahead, from the hero pictures ----------
HS, HN = rd('hero_sunset'), rd('hero_night'); X0, X1, Y0, Y1 = 300, 1792, 318, 560
def patch(a, dst, src, fe, flip=False, bot=True):   # copy src box over dst box (same size) with a feathered edge
    x0, y0, x1, y1 = dst; sx, sy = src; s = a[sy:sy + y1 - y0, sx:sx + x1 - x0].copy(); s = s[:, ::-1] if flip else s; m = np.ones(s.shape[:2], np.float32); r = np.arange(x1 - x0); c = np.arange(y1 - y0)
    m *= ss(np.minimum(r, r[::-1]), 0, fe)[None]; m = m * ss(c[::-1], 0, fe)[:, None] if bot else m; m = m * (1 if y0 < 330 else ss(c, 0, fe)[:, None]); m = m[..., None]; lo = a[y0:y1, x0:x1]; k = (G(lo, 60).mean((0, 1)) + .02) / (G(s, 60).mean((0, 1)) + .02) if False else 1; a[y0:y1, x0:x1] = lo * (1 - m) + s * k * m
for a in (HS, HN):
    patch(a, (1140, 100, 1505, 452), (760, 100), 26); patch(a, (445, 230, 738, 432), (850, 230), 22)
    patch(a, (1352, 440, 1792, 562), (326, 440), 30, True, False)                     # behind the geraniums
    patch(a, (300, 470, 380, 562), (900, 470), 24, False, False)
sky = HS.mean(2); H = HS.shape[0]; ys = np.arange(H)[:, None]; dark = (G(HS, .8).mean(2) < .60) & (ys > 318); top = np.argmax(dark, 0).astype(np.float32); top = cv2.medianBlur(top[None].astype(np.float32), 5)[0]; top = np.clip(top, 326, 362)
A = ss(ys - top[None], -.6, 1.4); cs, cn = HS[Y0:Y1, X0:X1], HN[Y0:Y1, X0:X1]; ca = A[Y0:Y1, X0:X1]
# day: the sunset's own light divided out, down to local colour on an even ground
L = cs + .02; lo = np.dstack([cv2.GaussianBlur(L[..., c] * ca, (0, 0), 46) / (cv2.GaussianBlur(ca.astype(np.float32), (0, 0), 46) + .02) for c in range(3)]); roofs = rd('roofs'); tgt = roofs[640:1000].mean((0, 1)); cd = np.clip(L / lo * tgt * 1.02, 0, 1); cd = np.clip((cd - tgt) * .92 + tgt, 0, 1)
h, w = ca.shape
# the front layer: from a seam that runs along roof edges, so the landmarks stand behind something
g = cv2.cvtColor((cs * 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32); e = G(g, 1); gy = np.abs(np.roll(e, -2, 0) - np.roll(e, 2, 0)); lo_, hi_ = 66, 100; c = 30 - np.clip(gy, 0, 30); D_ = c[lo_:hi_].copy(); n = hi_ - lo_
for x in range(1, w): p = np.pad(D_[:, x - 1], 2, constant_values=1e9); D_[:, x] += np.min([p[1:-3] + 2, p[2:-2], p[3:-1] + 2, p[:-4] + 6, p[4:] + 6], 0)
y = int(D_[:, -1].argmin()); seam = np.zeros(w)
for x in range(w - 1, -1, -1):
    seam[x] = lo_ + y
    if x: l0 = max(0, y - 2); y = l0 + int(D_[l0:y + 3, x - 1].argmin())
fr = ss(np.arange(h)[:, None] - seam[None], -.5, 1.5); edge = ss(np.arange(w), 0, 90)[None] * ss(np.arange(w)[::-1], 0, 90)[None]; low = 1 - ss(np.arange(h), h - 34, h - 3)[:, None]; a1 = ca * edge * low; a2 = fr * edge * low
def pad(x, n=4): return cv2.copyMakeBorder(x, n, n, 0, 0, cv2.BORDER_REPLICATE)
def ext(c): return bleed(c.astype(np.float32), np.ones(c.shape[:2], np.float32) * (ca > .97))   # sky colour out of the clear part
R = [np.dstack([pad(ext(cd)), pad(a1)]), np.dstack([pad(ext(cs)), pad(a2)]), np.dstack([pad(ext(cn)), pad(a1)])]; CT = np.vstack(R); print('CITY rows', len(R), 'row h', R[0].shape[0], 'size', CT.shape, 'horizon row', 348 - Y0 + 4); webp(CT, 'city', 88)
# ---------- roofs to either side: the overcast strip, sky keyed, aerials dropped; the night windows are found by the shader from the dark panes ----------
r = roofs[540:1008]; mn = r.min(2); A = 1 - ss(G(mn, .7), .90, .965); col = np.argmax(A > .5, 0); s = cv2.morphologyEx((A > .5).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 5), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(s, connectivity=4); big = 1 + int(st[1:, 4].argmax()); m = (lab == big).astype(np.float32); inside = np.maximum.accumulate(m, 0); A = G(inside, .7)
C = bleed(r, A); m = 70; L_, R_ = np.dstack([C, A])[:, :m], np.dstack([C, A])[:, -m:]; B = np.dstack([C, A]); t = ss(np.arange(m), 0, m - 1)[None, :, None]; B[:, :m] = L_ * t + R_ * (1 - t); B = B[:, :-m]; print('SIDE', B.shape, 'horizon row about', 590 - 540); webp(B, 'side', 86)
# which panes light after dark: dark upright patches of window size, each with its own number (0 = none)
b8 = (B[..., :3].mean(2) < .27) & (B[..., 3] > .9) & (np.ptp(B[..., :3], 2) < .16); b8 = cv2.morphologyEx(b8.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(b8, connectivity=4); wn = np.zeros(b8.shape, np.float32); rw = np.random.RandomState(9); k = 0
for q in range(1, n):
    x, y, w_, h_, a_ = st[q]
    if 3 <= w_ <= 26 and 5 <= h_ <= 42 and h_ > w_ * 1.05 and a_ > .52 * w_ * h_ and rw.rand() < .8: wn[y:y + h_, x:x + w_] = rw.uniform(.35, 1); k += 1
print('lit windows', k, 'of', n); Image.fromarray((cv2.resize(wn, (wn.shape[1] // 2, wn.shape[0] // 2), interpolation=cv2.INTER_AREA) * 255).astype(np.uint8)).save(W + 'c_winS.webp', quality=88)
# ---------- the painting: this same view, seven stages ----------
P = rd('hero_sunset')[5:566, 470:1470]; N = rd('hero_night')[5:566, 470:1470]; pw, ph = 512, 288; rs = lambda a: cv2.resize(a, (pw, ph), interpolation=cv2.INTER_AREA)
rn = np.random.RandomState(5)
def oil(a, sp=9, sr=26):
    q = cv2.pyrMeanShiftFiltering((np.clip(rs(a), 0, 1) * 255).astype(np.uint8), sp, sr).astype(np.float32) / 255; n = G(rn.rand(ph, pw).astype(np.float32), 1.0); n = cv2.blur(n, (9, 1)) + cv2.blur(n, (3, 5)); n = (n - n.mean()) / n.std(); dx = cv2.remap(q, (np.arange(pw)[None] + n * .55).astype(np.float32), (np.arange(ph)[:, None] + G(n, 2) * .9).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); return np.clip(dx * (1 + n[..., None] * .025), 0, 1)
full = P.copy(); nob = P.copy(); nob[:300, :340] = cv2.inpaint((P[:300, :340] * 255).astype(np.uint8), cv2.dilate((cv2.morphologyEx(P[:300, :340].mean(2), cv2.MORPH_CLOSE, np.ones((25, 25))) - P[:300, :340].mean(2) > .06).astype(np.uint8), np.ones((5, 5), np.uint8)), 5, cv2.INPAINT_TELEA).astype(np.float32) / 255
canvas = np.ones((ph, pw, 3), np.float32) * np.array([.74, .83, .88]) * (1 + (G(rn.rand(ph, pw).astype(np.float32), .7)[..., None] - .5) * .12)
g = rs(nob).mean(2); ed = np.clip(np.hypot(cv2.Sobel(G(g, .9), cv2.CV_32F, 1, 0), cv2.Sobel(G(g, .9), cv2.CV_32F, 0, 1)) * 2.0 - .16, 0, .62); sk = canvas * (1 - ed[..., None] * np.array([.75, .8, .8]))
lay = oil(G(nob, 14), 12, 40); o1 = oil(nob); o2 = oil(full); on = oil(N); yy = np.arange(ph)[:, None, None] / ph; top_ = 1 - ss(yy + G(rn.rand(ph, pw).astype(np.float32), 6)[..., None] * .5 - .25, .42, .56)
nosun = o1.copy(); sx, sy = int((1228 - 470) / 1000 * pw), int((325 - 5) / 561 * ph); mm = np.exp(-(((np.arange(pw)[None] - sx) / 34) ** 2 + ((np.arange(ph)[:, None] - sy) / 26) ** 2))[..., None]; nosun = nosun * (1 - mm * .85) + np.array([.60, .68, .84]) * mm * .85
st = [sk, sk * .45 + lay * .55, sk * (1 - top_) + (lay * .5 + nosun * .5) * top_, nosun, o1, o2, np.clip(on * 1.6 + .02, 0, 1), on * 0 + canvas]; PA = np.vstack([np.hstack(st[:4]), np.hstack(st[4:])]); webp(PA, 'paint', 86)
