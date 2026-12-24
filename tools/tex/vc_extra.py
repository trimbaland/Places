# Casuarina (Miami Beach): composes the fountain wall and the pool floor, repairs the swatches. Run before sheet.py with vc_spec.json.
# usage: python3 vc_extra.py IMAGES_DIR WORK_DIR
import sys, cv2, numpy as np
I, W = sys.argv[1] + '/', sys.argv[2] + '/'
def even(a, sg, k=1.0): a = a.astype(np.float32) + 1; lo = cv2.GaussianBlur(a, (0, 0), sg, borderType=cv2.BORDER_REFLECT); return np.clip(a * (a.mean((0, 1)) / lo) ** k - 1, 0, 255).astype(np.uint8)
rng = np.random.default_rng(7)
# ---------- the wall: the picture is 9.3 m wide at the height wanted, the wall 17.6 m: a second pair of fruit panels beside the end piers and two wide dolphin panels are let in ----------
w = cv2.imread(I + 'casuarina_wall.jpg'); TOP, BOT = 16, 966; P = cv2.imread(I + 'casuarina_poolfloor.jpg'); sh = cv2.imread(I + 'casuarina_sheet.jpg')
def join(parts, f=4):
    out = parts[0].astype(np.float32)
    for p in parts[1:]:
        p = p.astype(np.float32); t = np.linspace(0, 1, 2 * f)[None, :, None]; m = out[:, -2 * f:] * (1 - t) + p[:, :2 * f] * t; out = np.concatenate([out[:, :-2 * f], m, p[:, 2 * f:]], 1)
    return out.astype(np.uint8)
def cutobj(box, flip=False):   # an animal, shell or star cut from the pool picture: whatever isn't the blue ground
    a = P[box[1]:box[3], box[0]:box[2]]; a = a[:, ::-1] if flip else a; hsv = cv2.cvtColor(a, cv2.COLOR_BGR2HSV); m = ((hsv[..., 0] < 88) & (hsv[..., 1] > 40) & (hsv[..., 2] > 60)).astype(np.uint8); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9))); k, lab, st, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
    cn, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); return a, cv2.drawContours(np.zeros(m.shape, np.float32), cn, -1, 1.0, -1)
def lay(F, box, x, y, s, flip=False, tone=1.0):
    a, m = cutobj(box, flip); hh, ww = a.shape[:2]; ww, hh = int(ww * s), int(hh * s); a = cv2.resize(a, (ww, hh), interpolation=cv2.INTER_AREA).astype(np.float32); m = cv2.resize(m, (ww, hh), interpolation=cv2.INTER_AREA)[..., None]
    if tone < 1: g = a.mean(2, keepdims=True); a = (g + (a - g) * tone) * 1.02 + np.array([10, 16, 20]) * (1 - tone)
    x, y = int(x), int(y); F[y:y + hh, x:x + ww] = F[y:y + hh, x:x + ww] * (1 - m) + a * m
D1, D2, ST, SHL = (150, 128, 462, 362), (466, 610, 652, 764), (486, 138, 582, 232), (614, 116, 748, 254)
f = 4; A, B, C = 124, 437, 670   # cuts: pier | niche bay | fruit bay | centre (the key pattern's gaps)
def wide():
    seg = lambda a, b: w[:, a - f:b + f].copy(); q = join([seg(B, 623), seg(B, 623), seg(B, 623)], f).astype(np.float32); W = q.shape[1]; H = q.shape[0]
    st = np.concatenate([w[322:426, B + 5:C - 24][:, ::-1], w[322:426, B + 5:C - 24], w[322:426, B + 5:C - 24][:, ::-1]], 1)[:, :W - 0]; st = cv2.resize(st, (W, 104)).astype(np.float32); tall = np.concatenate([st, st[::-1], st, st[::-1], st], 0); y0, y1 = 322, 768; blk = tall[:y1 - y0]; e = np.clip(np.minimum(np.arange(y1 - y0), np.arange(y1 - y0)[::-1]) / 5, 0, 1)[:, None, None]; q[y0:y1] = q[y0:y1] * (1 - e) + blk * e
    fx0, fy0, fx1, fy1, t = 453, 434, 663, 721, 21; px0, px1 = 18, W - 18; fr = w[fy0:fy1, fx0:fx1].astype(np.float32); PH = fy1 - fy0; PW = px1 - px0; pan = np.zeros((PH, PW, 3), np.float32)
    def rep(strip, n, ax): L = strip.shape[ax]; k = int(np.ceil(n / L)); parts = [strip if i % 2 == 0 else np.flip(strip, ax) for i in range(k)]; o = np.concatenate(parts, ax); return o[:, :n] if ax == 1 else o[:n]
    g0 = fr[24:60, 26:150].reshape(-1, 3); th, tw = 4, 6; R = np.random.default_rng(3)
    for r in range(PH // th + 1):   # small worn tesserae in the fruit panels' own colours
        off = (r % 2) * 3 + int(R.integers(0, 2))
        for k in range(-1, PW // tw + 2): c = g0[R.integers(0, len(g0))] * .7 + g0.mean(0) * .3 + R.normal(0, 8) + np.array([13, 2, -13]); x = k * tw + off; pan[r * th:(r + 1) * th - 1, max(0, x):max(0, x + tw - 1)] = c
    gap = pan.sum(2) == 0; pan[gap] = g0.mean(0) * .72; pan = cv2.GaussianBlur(pan, (0, 0), .7)
    lay(pan, D1, 34, 34, .74, False, .6); s = int(312 * .74); lay(pan, D1, PW - 34 - s, 34, .74, True, .6); cx = PW / 2; lay(pan, SHL, cx - 54, 146, .8, False, .55); lay(pan, ST, cx - 30, 40, .62, False, .6); lay(pan, ST, 60, 214, .5, False, .6); lay(pan, ST, PW - 108, 214, .5, True, .6); lay(pan, ST, 176, 208, .4, False, .6); lay(pan, ST, PW - 214, 208, .4, True, .6)
    pan[:t, t:PW - t] = rep(fr[:t, t:-t], PW - 2 * t, 1); pan[-t:, t:PW - t] = rep(fr[-t:, t:-t], PW - 2 * t, 1); pan[t:PH - t, :t] = fr[t:-t, :t]; pan[t:PH - t, -t:] = fr[t:-t, -t:]
    pan[:t, :t] = fr[:t, :t]; pan[:t, -t:] = fr[:t, -t:]; pan[-t:, :t] = fr[-t:, :t]; pan[-t:, -t:] = fr[-t:, -t:]; q[fy0:fy1, px0:px1] = pan; return np.clip(q, 0, 255).astype(np.uint8)
S = lambda a, b: w[:, max(0, a - f):b + f]; WD = wide(); mir = lambda a: a[:, ::-1]
parts = [w[:, :A + f], S(B, C), S(A, B), WD, S(C, 1792 - C), mir(WD), S(1792 - B, 1792 - A), S(1792 - C, 1792 - B), w[:, 1792 - A - f:]]; W2 = join(parts, f); wd = [p.shape[1] - (f if i in (0, len(parts) - 1) else 2 * f) for i, p in enumerate(parts)]; print('wall', W2.shape, 'bays', wd, 'edges', np.cumsum(wd).tolist())
W2 = W2[TOP:BOT]; g = W2.astype(np.float32); sat = g.max(2) - g.min(2); bgm = ((g.min(2) > 226) & (sat < 9)).astype(np.uint8); H, WW = bgm.shape
k, lab = cv2.connectedComponents(bgm); keep = set(lab[0][bgm[0] > 0]) | set(lab[:, 0][bgm[:, 0] > 0]) | set(lab[:, -1][bgm[:, -1] > 0]); sky = np.isin(lab, list(keep)) & (bgm > 0)
solid = ~cv2.dilate(sky.astype(np.uint8), np.ones((5, 5))).astype(bool); _, lb = cv2.distanceTransformWithLabels((~solid).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); m = np.zeros(lb.max() + 1, np.int64); ys, xs = np.where(solid); m[lb[ys, xs]] = ys * WW + xs
W2 = W2.reshape(-1, 3)[m[lb]].reshape(W2.shape)   # the sky takes the stone's colour: the outline is real geometry, no alpha needed
cv2.imwrite(W + 'wall_full.png', cv2.resize(W2, (2560, 848), interpolation=cv2.INTER_AREA)); cv2.imwrite(W + 'wall_native.png', W2)
# ---------- the pool floor: 16.9 x 7.9 m, 124 px a metre; the picture as a great rug in the middle, open sea round it ----------
# the medallion: a real comet in small tesserae laid along its tails, a gold and ivory dust tail and a thin blue one (the picture's read as a squid)
from scipy.spatial import cKDTree
cx, cy, r = 897, 498, 268; S = 4; N = 2 * r * S; yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); X, Y = (xx / S - r), (yy / S - r); d = np.hypot(X, Y); hx, hy = 88, 80; T0 = 6.6
def hsh(a, b): return np.abs(np.modf(np.sin(a * 127.1 + b * 311.7) * 43758.5453)[0])
def rings(D, ang, t): r_ = np.floor(D / t); n_ = np.maximum(1, np.floor(2 * np.pi * (r_ + .5))); q = (ang + np.pi) / (2 * np.pi) * n_; c_ = np.floor(q); e1 = D / t - r_; e2 = q - c_; return r_, c_, (e1 < .1) | (e1 > .9) | (e2 < .1) | (e2 > .9)
r1, c1, gr = rings(d, np.arctan2(Y, X), T0); h = hsh(r1, c1); col = np.array([92, 32, 8], np.float32) * (.7 + .66 * h[..., None]); st_ = (h > .985) & (d < 190); col[st_] = [196, 222, 236]
for r0, r9, c in ((205, 219, (58, 176, 226)), (219, 241, (206, 224, 234)), (241, 263, (52, 82, 196))): q = (d >= r0) & (d < r9); col[q] = (np.array(c, np.float32) * (.8 + .32 * h[..., None]))[q]
A = np.zeros((N, N), bool)
def tail(p1, p2, w0, w1, pal, thin, n=700):
    global A, col, gr
    t = np.linspace(0, 1, n)[:, None]; p0 = np.array([hx, hy]); q = (1 - t) ** 2 * p0 + 2 * t * (1 - t) * np.array(p1) + t ** 2 * np.array(p2); seg = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]; D, i = cKDTree(q).query(np.c_[X.ravel(), Y.ravel()], workers=-1); i = i.reshape(N, N); D = D.reshape(N, N).astype(np.float32); tn = np.gradient(q, axis=0); tn /= np.linalg.norm(tn, axis=1)[:, None]; sd = np.sign(tn[i, 0] * (Y - q[i, 1]) - tn[i, 1] * (X - q[i, 0])) * D; u = seg[i]; b = np.floor(u / T0); c = np.floor(sd / T0 + 50); tt = (b + .5) * T0 / seg[-1]; wd = w0 + (w1 - w0) * np.clip(tt, 0, 1) ** .7; vv = np.abs((c - 50 + .5) * T0) / np.maximum(wd, 1); hh = hsh(b + 3, c + 7)
    on = (vv < 1) & (i < n - 2) & (d < 203) & (hh > np.clip(thin * tt ** 1.6 + .55 * np.clip(vv - .55, 0, 1) * tt, 0, .93)); new = on & ~A; k = np.clip(tt * 1.25 + (hh - .5) * .5, 0, .999); pc = np.array(pal, np.float32)[(k * len(pal)).astype(int)] * (.86 + .24 * hh[..., None]); col = np.where(new[..., None], pc, col); e1, e2 = u / T0 - b, sd / T0 + 50 - c; gr = np.where(new, (e1 < .1) | (e1 > .9) | (e2 < .1) | (e2 > .9), gr); A |= on
tail((-30, 78), (-172, -58), 20, 50, [(214, 238, 250), (150, 214, 246), (92, 190, 236), (60, 158, 210), (52, 128, 176)], .8); tail((18, -26), (-70, -186), 8, 13, [(250, 240, 214), (240, 206, 140), (222, 170, 84), (196, 132, 52)], .7)
r2, c2, g2 = rings(np.hypot(X - hx, Y - hy), np.arctan2(Y - hy, X - hx), T0); hd = r2 < 5; h2 = hsh(r2, c2 + 5); col = np.where(hd[..., None], np.stack([250 - 26 * r2, 252 - 9 * r2, 254 - 2 * r2], -1) * (.92 + .08 * h2[..., None]), col); gr = np.where(hd, g2, gr)
col = np.where(gr[..., None], col * .5 + np.array([34, 34, 32]), col); col = cv2.resize(np.clip(col, 0, 255).astype(np.uint8), (2 * r, 2 * r), interpolation=cv2.INTER_AREA)
mk = cv2.resize((d < 262).astype(np.float32), (2 * r, 2 * r), interpolation=cv2.INTER_AREA)[..., None]; roi = P[cy - r:cy + r, cx - r:cx + r]; P[cy - r:cy + r, cx - r:cx + r] = (roi * (1 - mk) + col * mk).astype(np.uint8)
cv2.imwrite(W + 'medal.png', P[cy - 280:cy + 280, cx - 300:cx + 300])
PPM = 124; fw, fh = int(16.9 * PPM), int(7.9 * PPM); F = np.zeros((fh, fw, 3), np.float32)
sw = sh[478:920, 10:458]; ts = cv2.resize(sw, (int(448 * .30), int(442 * .30)), interpolation=cv2.INTER_AREA).astype(np.float32); ts = np.tile(ts, (fh // ts.shape[0] + 2, fw // ts.shape[1] + 2, 1))[:fh, :fw]
lum = ts.mean(2, keepdims=True) / ts.mean(); n = cv2.resize(rng.random((9, 18)).astype(np.float32), (fw, fh), interpolation=cv2.INTER_CUBIC); n = np.clip((n - .45) * 2.4, 0, 1)[..., None]; q = 10; n = cv2.resize(cv2.resize(n, (fw // q, fh // q), interpolation=cv2.INTER_AREA), (fw, fh), interpolation=cv2.INTER_NEAREST)[..., None]
F = lum * (np.array([142, 72, 16]) * (1 - n) + np.array([164, 128, 30]) * n)
pw = int(10.3 * PPM); ph = int(pw * 1008 / 1792); small = cv2.resize(P, (pw, ph), interpolation=cv2.INTER_AREA); x0 = (fw - pw) // 2; y0 = int(.62 * PPM); F[y0:y0 + ph, x0:x0 + pw] = small
def paste(box, X, Z, s, flip=False): lay(F, box, X * PPM, Z * PPM, s, flip)
paste(D1, .55, .7, .92, True); paste(D2, 1.3, 3.0, 1.0); paste(ST, .7, 2.6, .9); paste(ST, 2.55, 1.0, .75); paste(ST, 2.3, 4.6, .85); paste(D1, 14.0, .7, .92); paste(D2, 14.2, 3.0, 1.0, True); paste(ST, 15.5, 2.6, .9); paste(ST, 13.7, 1.0, .75); paste(ST, 13.9, 4.6, .85); paste(ST, 5.0, 7.1, .8); paste(ST, 11.2, 7.1, .8); paste(ST, 8.2, 7.05, .95)
F = np.clip(F, 0, 255).astype(np.uint8); cv2.imwrite(W + 'floor_full.png', cv2.resize(F, (2048, 1024), interpolation=cv2.INTER_AREA)); cv2.imwrite(W + 'floor_chk.jpg', F)
# ---------- swatches ----------
def sq(x0, y0, x1, y1): return sh[y0:y1, x0:x1]
cv2.imwrite(W + 'e_pave.png', even(sq(57, 51, 57 + 351, 51 + 351), 60, .8)); cv2.imwrite(W + 'e_tri.png', even(sq(475, 1 + 0, 475 + 456, 1 + 457), 90, .4))
cv2.imwrite(W + 'e_lat.png', cv2.resize(even(sq(1190, 77, 1190 + 204, 77 + 296), 70, .6), (352, 512), interpolation=cv2.INTER_CUBIC))
cv2.imwrite(W + 'e_blue.png', even(sq(5, 473, 5 + 456, 473 + 451), 70, .5)); cv2.imwrite(W + 'e_goldM.png', even(sq(475, 473, 475 + 456, 473 + 451), 60, .95)); cv2.imwrite(W + 'e_key.png', even(sq(945, 473, 945 + 456, 473 + 451), 70, .7))
cv2.imwrite(W + 'e_velB.png', even(sq(12, 945, 455, 1393), 50, .95)); cv2.imwrite(W + 'e_satin.png', even(sq(505, 945, 505 + 376, 1393), 120, .9)); cv2.imwrite(W + 'e_trunk.png', np.rot90(even(sq(960, 945, 1390, 1393), 50, .95)))
