# Trombeta Bath's patrons: keys Ollie's Grok stills (or one frame of a clip) off their green, whatever shade it is.
# python3 tools/tex/tb_patrons.py IN_DIR OUT_DIR   -> OUT/<name>.png (RGBA, cropped) + OUT/check.jpg on the club's own dark magenta and on white
# key(bgr) works a frame at a time: the backdrop's green is fitted across the picture (it is never quite even), alpha is how much of it is left in a pixel.
import cv2, numpy as np, sys, os
NAMES = {'8b33a32c': 'dj', 'b126e9f6': 'barman', 'bbac65ee': 'curls', 'c3509b30': 'bear', '29244490': 'glass', 'ad71f74a': 'pair'}
def key(im):
    P = im.astype(np.float32) / 255; H, W = P.shape[:2]; b, g, r = cv2.split(P); mx = np.maximum(b, r); d = g - mx
    y, x = np.mgrid[0:H, 0:W].astype(np.float32); x = x / W - .5; y = y / H - .5; F = np.stack([np.ones_like(x), x, y, x * x, y * y, x * y], -1)
    m = d > .55 * np.median(d[:, :int(W * .06)]); m = cv2.erode(m.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0; s = np.flatnonzero(m)[::37]
    c, *_ = np.linalg.lstsq(F.reshape(-1, 6)[s], d.reshape(-1)[s], rcond=None); d0 = np.maximum(F @ c, .08)
    A = 1 - np.clip((d / d0 - .10) / .68, 0, 1)
    n, lb, st, _ = cv2.connectedComponentsWithStats((A > .5).astype(np.uint8)); big = np.flatnonzero(st[:, 4] > H * W * .004); keep = np.isin(lb, big[big > 0]); keep = cv2.dilate(keep.astype(np.uint8), np.ones((9, 9), np.uint8)); A = A * keep
    C = P.copy(); lim = np.maximum((b + r) * .5, mx * .9) * 1.03 + .004; C[..., 1] = np.minimum(g, lim)     # spill: green never leads
    sol = cv2.erode((A > .97).astype(np.uint8), np.ones((3, 3), np.uint8)); _, lab = cv2.distanceTransformWithLabels(1 - sol, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); mp = np.zeros(lab.max() + 1, np.int64); yy, xx = np.where(sol); mp[lab[yy, xx]] = yy * W + xx
    C = np.where(sol[..., None] > 0, C, C.reshape(-1, 3)[mp[lab]]); A = np.clip((cv2.GaussianBlur(A, (0, 0), .7) - .22) / .66, 0, 1)
    return C, A
if __name__ == '__main__':
    I, O = sys.argv[1], sys.argv[2]; os.makedirs(O, exist_ok=True); tiles = []
    for f in sorted(os.listdir(I)):
        n = NAMES.get(f[:8]);
        if not n: continue
        C, A = key(cv2.imread(os.path.join(I, f))); yy, xx = np.where(A > .5); x0, x1, y0, y1 = xx.min() - 6, xx.max() + 7, yy.min() - 6, yy.max() + 4; x0, y0 = max(x0, 0), max(y0, 0)
        c, a = C[y0:y1, x0:x1], A[y0:y1, x0:x1]; cv2.imwrite(f'{O}/{n}.png', (np.dstack([c, a]) * 255 + .5).astype(np.uint8)); print(n, 'box', x0, y0, x1, y1, 'soft edge %.2f%%' % (100 * ((a > .05) & (a < .95)).mean()))
        for bg in ([.16, .05, .20], [1, 1, 1]):
            k = c * a[..., None] + (1 - a[..., None]) * np.array(bg, np.float32); s = 700 / k.shape[0]; tiles.append(cv2.resize(k, (int(k.shape[1] * s), 700), interpolation=cv2.INTER_AREA))
    cv2.imwrite(f'{O}/check.jpg', np.hstack(tiles) * 255)
