# Old Town Square, Prague: keys the house fronts and the Tyn, takes invented shop signs off, puts snow on roofs and ledges, finds the windows to light, cuts the people.
# Run before sheet.py with ot_spec.json.   usage: python3 ot_extra.py IMAGES_DIR WORK_DIR
import sys, cv2, numpy as np
from PIL import Image
I, W = sys.argv[1] + '/prague_', sys.argv[2] + '/'
G = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
def ss(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def rd(n): return cv2.imread(I + n + '.jpg').astype(np.float32) / 255
rn = np.random.RandomState(7)
def noise(h, w, s): n = G(rn.rand(h, w).astype(np.float32), s); return (n - n.mean()) / (n.std() + 1e-6)
def webp(a, n, q=84):
    a = np.clip(a, 0, 1); im = np.dstack([a[..., 2], a[..., 1], a[..., 0]] + ([a[..., 3]] if a.shape[2] == 4 else [])); Image.fromarray((im * 255 + .5).astype(np.uint8)).save(W + f'c_{n}.webp', quality=q, method=6, alpha_quality=90, exact=True)
    if a.shape[2] == 4: m = a[..., :3] * a[..., 3:] + (1 - a[..., 3:]) * np.array([.55, .25, .15]); cv2.imwrite(W + f'chk_{n}.jpg', (m * 255).astype(np.uint8))
    else: cv2.imwrite(W + f'chk_{n}.jpg', (a * 255).astype(np.uint8))
    print(n, a.shape)
def bleed(C, A):
    s = cv2.erode((A > .97).astype(np.uint8), np.ones((3, 3), np.uint8)); _, lb = cv2.distanceTransformWithLabels(1 - s, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    m = np.zeros(lb.max() + 1, np.int64); ys, xs = np.where(s); m[lb[ys, xs]] = ys * C.shape[1] + xs; return np.where(s[..., None] > 0, C, C.reshape(-1, 3)[m[lb]])
def key(a, th=.955, holes=False, bottom=False):
    mn = G(a.min(2), .6); wh = (mn > th).astype(np.uint8); pad = cv2.copyMakeBorder(wh, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1)
    if not bottom: pad[-1, :] = 0
    n, lab, st, _ = cv2.connectedComponentsWithStats(pad, connectivity=4); keep = lab == lab[0, 0]
    if holes:
        for q in range(1, n):
            if st[q, 4] > 14 and q != lab[0, 0] and mn[lab[1:-1, 1:-1] == q].mean() > .96: keep |= lab == q
    bg = keep[1:-1, 1:-1].astype(np.float32); A = 1 - ss(G(bg, .8), .25, .8); return bleed(a, A), A
def inpaint(a, boxes, r=5):
    m = np.zeros(a.shape[:2], np.uint8)
    for x0, y0, x1, y1 in boxes: m[y0:y1, x0:x1] = 1
    return cv2.inpaint((a * 255).astype(np.uint8), m, r, cv2.INPAINT_TELEA).astype(np.float32) / 255
SN = np.array([.97, .93, .90])   # snow, BGR
def snowroof(C, A, y1, x0=0, x1=None, k=.86, sel=None):   # roofs (slate or tile, above row y1) go mostly white, tiles showing through in streaks and at the eaves
    h, w = C.shape[:2]; x1 = w if x1 is None else x1; b, g, r = C[..., 0], C[..., 1], C[..., 2]; L = C.mean(2); sat = C.max(2) - C.min(2)
    roof = ((L < .50) & (((r > b + .03) & (r > .18)) | (sat < .10))) if sel is None else sel(C); m = np.zeros((h, w), np.float32); m[:y1, x0:x1] = roof[:y1, x0:x1]; m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8)); m = G(m, 1.0)
    n = noise(h, w, 5) * .6 + noise(h, w, 1.6) * .4; f = m * np.clip(k + .16 * n, 0, .97); sh = .80 + .5 * np.clip(L, 0, .4); return C * (1 - f[..., None]) + (SN * sh[..., None]) * f[..., None]
def ledge(C, y, x0, x1, t=3):   # a line of snow lying along a cornice
    n = noise(1, x1 - x0, 9)[0]
    for i, x in enumerate(range(x0, x1)):
        q = t + .8 * n[i]; y0 = y - q
        for yy in range(int(y0) - 1, y + 2): C[yy, x] = C[yy, x] * (1 - (f := np.clip(yy - y0 + 1, 0, 1) * np.clip(y + 1.2 - yy, 0, 1))) + SN * f * (.98 if yy < y - 1 else .86)
def windows(C, A, lo, minw, maxw, minh, maxh, fill, p, dark=.42, y0=0, y1=None):   # upright dark panes, each with its own number (0 = none): the number says when it lights
    y1 = y1 or C.shape[0]; L = C.mean(2); b8 = (L < dark) & (C[..., 2] - C[..., 0] < .10) & (A > .9); b8[:y0] = 0; b8[y1:] = 0
    b8 = cv2.morphologyEx(b8.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((lo, lo), np.uint8)); n, lab, st, _ = cv2.connectedComponentsWithStats(b8, connectivity=4); wn = np.zeros(L.shape, np.float32); k = 0
    for q in range(1, n):
        x, y, w, h, a = st[q]
        if minw <= w <= maxw and minh <= h <= maxh and h > w * .95 and a > fill * .85 * w * h and rn.rand() < p: wn[y:y + h, x:x + w] = rn.uniform(.30, 1); k += 1
    print('  windows', k); return wn
# ---------- the east side ----------
E = rd('east')
def cut(a, x0, y0, x1, y1, **k): C, A = key(a[y0:y1, x0:x1].copy(), **k); return C, A
# Kinsky Palace has two gabled fronts, the picture one: the middle is used twice, with a plain bay between and the slate roof carried across
KC, KA = cut(E, 28, 262, 600, 822); L_, R_ = (0, 540), (166, 572); g0, g1 = 412, 448
def roofrun(C, A, x0, x1): s = slice(0, 158); C[s, x0:x1] = cv2.resize(C[s, g0:g1], (x1 - x0, 158)); A[s, x0:x1] = cv2.resize(A[s, g0:g1], (x1 - x0, 158))
Kc, Ka = KC.copy(), KA.copy(); roofrun(Kc, Ka, 430, 545)
KC2 = np.hstack([Kc[:, L_[0]:L_[1]], KC[:, R_[0]:R_[1]]]); KA2 = np.hstack([Ka[:, L_[0]:L_[1]], KA[:, R_[0]:R_[1]]]); KC2 = snowroof(KC2, KA2, 156); ledge(KC2, 157, 4, KC2.shape[1] - 6, 3); ledge(KC2, 436, 10, KC2.shape[1] - 10, 2)
# House at the Stone Bell: a tower house, so everything above its cornice goes (it gets a hipped roof in 3-D)
BC, BA = cut(E, 598, 436, 822, 822); BA[:] = 1; ledge(BC, 5, 0, BC.shape[1], 4)
SC, SA = cut(E, 918, 400, 1720, 822); SC = snowroof(SC, SA, 118, sel=lambda C: (C.mean(2) < .36) & (C[..., 2] > C[..., 0] + .05) & (C[..., 2] < .56)); ledge(SC, 146, 2, 498, 3); ledge(SC, 268, 2, 498, 2); ledge(SC, 122, 506, 660, 2); ledge(SC, 66, 668, 790, 2)
# ---------- south side, St Nicholas, the corner house ----------
Q = rd('rows'); Q = inpaint(Q, [(356, 508, 498, 531), (668, 494, 850, 530), (1226, 510, 1364, 533), (102, 520, 176, 546), (24, 530, 44, 550)]); Q[1238:1254, 988:1099] = np.median(Q[1237:1240, 988:1099].reshape(-1, 3), 0)
RC, RA = cut(Q, 22, 84, 1392, 603); RC = snowroof(RC, RA, 236, sel=lambda C: (C.mean(2) < .42) & (C[..., 2] > C[..., 0] + .04) & (C[..., 2] > C[..., 1] + .03) & (C[..., 2] < .62))
for y, a, b in ((247, 4, 172), (232, 176, 334), (234, 336, 482), (210, 484, 596), (230, 896, 1028), (226, 1030, 1186), (226, 1190, 1366)): ledge(RC, y, a, b, 3)
NC, NA = cut(Q, 118, 742, 842, 1318, holes=True, th=.972); ledge(NC, 372, 8, 160, 2); ledge(NC, 350, 180, 540, 3); ledge(NC, 366, 546, 716, 2)
CC, CA = cut(Q, 852, 824, 1312, 1322); CC = snowroof(CC, CA, 134, sel=lambda C: (C.mean(2) < .40)); ledge(CC, 148, 16, 446, 3); ledge(CC, 332, 14, 452, 2)
# ---------- the Tyn, from the eaves of its aisles up to the cornice of its towers (the spires are 3-D) ----------
T = rd('tyn'); TC, TA = cut(T, 30, 624, 1124, 1706, holes=True); TA[:1000 - 624 + 200, :] = TA[:1000 - 624 + 200, :]; tm = np.zeros(TC.shape[:2], np.uint8)
for poly in ([[74, 926], [216, 640], [296, 700], [296, 926]], [[785, 926], [785, 700], [870, 636], [1034, 926]], [[322, 818], [772, 818], [772, 930], [322, 930]]): cv2.fillPoly(tm, [np.array(poly)], 1)
tl = TC.mean(2); tm = tm * (tl < .36); TC = snowroof(TC, TA, 1082, k=.74, sel=lambda C: tm)
# the Tyn's glass, which glows while Mass is sung (one number of its own, 0.16)
tg = np.zeros(TC.shape[:2], np.uint8); cv2.fillPoly(tg, [np.array([[424, 800], [424, 600], [470, 500], [540, 455], [610, 500], [656, 600], [656, 800]])], 1); cv2.rectangle(tg, (326, 700), (400, 806), 1, -1); cv2.rectangle(tg, (682, 700), (752, 806), 1, -1); cv2.rectangle(tg, (130, 1000), (1000, 1082), 1, -1)
tL = TC.mean(2); TW = ((tg > 0) & (tL < .40) & (TC[..., 0] > TC[..., 2] - .03)).astype(np.float32) * .16
# ---------- the atlas ----------
def grid(xs, ys, w, h, W_, H_, p):   # windows given by hand: column centres, row tops
    m = np.zeros((H_, W_), np.float32)
    for y in ys:
        for x in xs:
            if rn.rand() < p: m[y:y + h, x - w // 2:x + w // 2] = rn.uniform(.30, 1)
    return m
AT = np.zeros((2048, 2048, 4), np.float32); WN = np.zeros((2048, 2048), np.float32); rects = {}
def put(n, C, A, x, y, w=None, wn=None):
    h0, w0 = C.shape[:2]; w = w or w0; h = int(round(h0 * w / w0)); f = cv2.INTER_AREA; c = cv2.resize(C.astype(np.float32), (w, h), interpolation=f); a = cv2.resize(A.astype(np.float32), (w, h), interpolation=f); assert x + w <= 2048 and y + h <= 2048, (n, x + w, y + h)
    x0, y0 = max(0, x - 3), max(0, y - 3); AT[y:y + h, x:x + w, :3] = c; AT[y:y + h, x:x + w, 3] = a
    if y + h + 3 <= 2048: AT[y + h:y + h + 3, x:x + w] = AT[y + h - 1:y + h, x:x + w]
    if wn is not None: WN[y:y + h, x:x + w] = cv2.resize(wn, (w, h), interpolation=cv2.INTER_NEAREST)
    rects[n] = [round(v, 5) for v in (x / 2048, 1 - (y + h) / 2048, (x + w) / 2048, 1 - y / 2048)] + [w, h]
put('row', RC, RA, 4, 4, wn=windows(RC, RA, 7, 9, 46, 12, 56, .55, .42, dark=.42, y0=130, y1=420)); put('corner', CC, CA, 1390, 4, wn=windows(CC, CA, 7, 9, 44, 12, 50, .5, .50, y0=90, y1=405)); put('bell', BC, BA, 1836, 4 + 110, 196, wn=windows(BC, BA, 7, 14, 40, 40, 90, .5, .5, dark=.24))
KX = [99, 170, 250, 327, 403, 485, 538]; KX = [x - 28 for x in KX] + [540 + x - 28 - 166 for x in KX[2:]]; put('kinsky', KC2, KA2, 4, 532, wn=grid(KX, [206, 333], 30, 60, KC2.shape[1], KC2.shape[0], .42)); put('school', SC, SA, 966, 532, wn=windows(SC, SA, 7, 10, 40, 18, 60, .6, .40, y0=100, y1=330))
put('nich', NC, NA, 4, 1100, wn=windows(NC, NA, 7, 12, 30, 24, 70, .5, .0)); put('tyn', TC, TA, 744, 1100, 900, wn=TW)
webp(AT, 'fac', 82); m = cv2.resize(WN, (1024, 1024), interpolation=cv2.INTER_NEAREST); Image.fromarray((m * 255).astype(np.uint8)).save(W + 'c_facW.webp', quality=90, method=6); cv2.imwrite(W + 'chk_facW.jpg', (np.clip(AT[..., :3] * .5 + WN[..., None] * np.array([.1, .6, 1]), 0, 1) * 255).astype(np.uint8))
print('RECTS', rects)
# ---------- people ----------
P = rd('people'); cols = [(14, 346), (354, 700), (708, 1054), (1062, 1396)]; rows = [(10, 684), (694, 1396)]; PA = np.zeros((1024, 1024, 4), np.float32); pr = []
for j, (y0, y1) in enumerate(rows):
    for i, (x0, x1) in enumerate(cols):
        a = P[y0:y1, x0:x1].copy(); mn = a.min(2); C, A = key(a, th=(.972 if j == 0 and i == 3 else .945), holes=not (j == 0 and i == 2), bottom=True); A = cv2.erode(A, np.ones((3, 3), np.uint8)); yy, xx = np.where(A > .5); soft = (C.min(2) > .80) & (np.ptp(C, 2) < .05); foot = np.zeros_like(A); foot[int(yy.max()) - 34:] = 1; A = A * (1 - (soft & (foot > 0)).astype(np.float32)); yy, xx = np.where(A > .6)
        bx = (max(0, xx.min() - 3), max(0, yy.min() - 3), min(a.shape[1], xx.max() + 4), min(a.shape[0], yy.max() + 4)); C, A = C[bx[1]:bx[3], bx[0]:bx[2]], A[bx[1]:bx[3], bx[0]:bx[2]]; s = min(250 / C.shape[1], 506 / C.shape[0]); w, h = int(C.shape[1] * s), int(C.shape[0] * s); X, Y = i * 256 + 3, j * 512 + 3
        C = bleed(C, A); PA[Y:Y + h, X:X + w] = np.dstack([cv2.resize(C.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA), cv2.resize(A.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA)]); pr.append([round(v, 5) for v in (X / 1024, 1 - (Y + h) / 1024, (X + w) / 1024, 1 - Y / 1024)] + [round(w / h, 4)])
webp(PA, 'ppl', 80); print('PPL', pr)
# ---------- the clock: the picture as it is, and a hand-built depth map (how far each part stands out from the wall) ----------
K = rd('clock'); webp(cv2.resize(K, (1024, 1536), interpolation=cv2.INTER_AREA), 'clock', 84)
D = np.zeros((1728, 1152), np.float32)
def el(cx, cy, rx, ry, d, p=.5): Y, X = np.mgrid[0:1728, 0:1152]; r = ((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2; m = r < 1; D[m] = np.maximum(D[m], d * (1 - r[m]) ** p + D0[m])
def ring(cx, cy, r0, r1, d): Y, X = np.mgrid[0:1728, 0:1152]; r = np.hypot(X - cx, Y - cy); t = (r - r0) / (r1 - r0); m = (t > 0) & (t < 1); D[m] = np.maximum(D[m], d * np.sin(np.pi * t[m]) ** .6)
def colm(x0, x1, y0, y1, d): X = np.arange(x0, x1); t = (X - x0) / (x1 - x0); D[y0:y1, x0:x1] = np.maximum(D[y0:y1, x0:x1], d * np.sin(np.pi * t)[None] ** .5)
D[560:1728, 262:900] = .10
for x0, x1 in ((262, 296), (296, 336), (822, 860), (858, 898)): colm(x0, x1, 400 if x1 < 340 else 400, 1728, .34)
ring(582, 848, 236, 262, .42); ring(582, 1335, 208, 246, .42); D[1040:1068, 66:856] = np.maximum(D[1040:1068, 66:856], .52); D[1550:1592, 330:832] = np.maximum(D[1550:1592, 330:832], .40); D[536:572, 410:744] = np.maximum(D[536:572, 410:744], .34); D[1048:1180, 78:300] = np.maximum(D[1048:1180, 78:300], .30); D[776:806, 80:256] = .3; D[840:1046, 86:132] = .16; D[840:1046, 224:256] = .16
Y, X = np.mgrid[0:1728, 0:1152]; r = np.hypot(X - 582, Y - 848); D[r < 236] = .04; r2 = np.hypot(X - 582, Y - 1335); D[r2 < 208] = .10
# the ogee hood: a shell that stands well out, deepest along its lower edge
hd = np.zeros_like(D); poly = np.array([[196, 388], [236, 462], [386, 448], [386, 330], [440, 210], [576, 160], [716, 210], [776, 330], [776, 440], [930, 462], [962, 398], [860, 340], [800, 250], [690, 150], [610, 100], [576, 0], [545, 100], [470, 150], [360, 250], [300, 340]]); cv2.fillPoly(hd, [poly], 1); D = np.where(G(hd, 2) > .5, np.maximum(D, .95), D)
for x in (300, 856): D[60:400, x - 26:x + 26] = np.maximum(D[60:400, x - 26:x + 26], .5)
D[372:524, 456:544] = -.25; D[372:524, 614:700] = -.25
D0 = G(D, 1.5) * 1.0
for cx, cy, rx, ry in ((370, 542, 27, 92), (783, 540, 40, 100), (272, 734, 26, 66), (324, 734, 24, 66), (832, 738, 24, 66), (888, 736, 28, 68), (246, 1326, 28, 80), (320, 1300, 34, 104), (834, 1330, 28, 80), (906, 1328, 28, 78), (576, 500, 36, 48)): el(cx, cy, rx, ry, .26)
D = G(D, 2.2); Dm = cv2.resize(D, (128, 192), interpolation=cv2.INTER_AREA); Image.fromarray(((np.clip(Dm, -.3, 1.3) + .3) / 1.6 * 255).astype(np.uint8)).save(W + 'c_clockD.webp', lossless=True); cv2.imwrite(W + 'chk_clockD.jpg', ((np.clip(D, -.3, 1.3) + .3) / 1.6 * 255).astype(np.uint8))
# ---------- the moon out of the night picture; plain wall stone out of the clock picture; slate out of the Tyn ----------
H = rd('hero_moon'); m = H[70:156, 878:964].copy(); m = cv2.resize(m, (192, 192), interpolation=cv2.INTER_CUBIC); webp(m, 'moonP', 90)
# the wall: four plain stretches of it side by side, feathered into each other, so it doesn't repeat every metre and a half
a, b = K[96:700, 4:206], K[96:700, 912:1146]; Pc = [a, b, np.roll(a[:, ::-1], 260, 0), np.roll(b[:, ::-1], 330, 0)]; ov = 26; out = Pc[0].copy()
for q in Pc[1:]: t = ss(np.arange(ov), 0, ov - 1)[None, :, None]; out = np.hstack([out[:, :-ov], out[:, -ov:] * (1 - t) + q[:, :ov] * t, q[:, ov:]])
print('TSTONE metres', out.shape[1] / 141, out.shape[0] / 141); cv2.imwrite(W + 'x_tstone.png', (out * 255).astype(np.uint8)); cv2.imwrite(W + 'x_slate.png', (T[1404:1542, 256:322] * 255).astype(np.uint8))
