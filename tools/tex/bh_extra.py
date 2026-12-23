# Beverly Hills pool: keys the plants (white backdrop between leaves), cuts whole stripe periods, evens out swatches, crops the hotel wing. Run before sheet.py with bh_spec.json.
# usage: python3 bh_extra.py IMAGES_DIR WORK_DIR
import sys, cv2, numpy as np
from PIL import Image
I, W = sys.argv[1] + '/beverly_', sys.argv[2] + '/'
S = cv2.imread(I + 'sheet.jpg'); X = ([5, 458], [474, 933], [950, 1404]); Y = ([5, 456], [473, 932], [948, 1404])
def cell(c, r): return S[Y[r][0]:Y[r][1], X[c][0]:X[c][1]]
def even(a, sg, k=1.0): a = a.astype(np.float32) + 1; lo = cv2.GaussianBlur(a, (0, 0), sg, borderType=cv2.BORDER_REFLECT); return np.clip(a * (a.mean((0, 1)) / lo) ** k - 1, 0, 255).astype(np.uint8)
cv2.imwrite(W + 'e_stripeG.png', S[8:440, 504:936]); cv2.imwrite(W + 'e_stripeP.png', S[8:440, 979:1339])   # 6 and 5 whole periods (72 px each), starting on an edge

# the wallpaper: joined round both ways along a path that runs through the plain pink, so no bird or lemon is cut or ghosted
def wrapcut(a, m):
    a = a.astype(np.float32); H, w = a.shape[:2]; L, R = a[:, :m], a[:, w - m:]; bg = np.median(a.reshape(-1, 3), 0)
    c = np.abs(L - R).sum(2) + .5 * (np.abs(L - bg).sum(2) + np.abs(R - bg).sum(2)); D = c.copy()
    for y in range(1, H): q = np.pad(D[y - 1], 1, constant_values=1e9); D[y] += np.minimum(np.minimum(q[:-2], q[1:-1]), q[2:])
    x = int(D[-1].argmin()); M = np.zeros((H, m), np.float32)
    for y in range(H - 1, -1, -1):
        M[y, x:] = 1
        if y: lo = max(0, x - 1); x = lo + int(D[y - 1, lo:min(m, x + 2)].argmin())
    M = cv2.GaussianBlur(M, (0, 0), 1.2)[..., None]; return np.concatenate([L * M + R * (1 - M), a[:, m:w - m]], 1)
wp = even(cell(0, 0), 160, .8); wp = wrapcut(wp, 150); wp = np.rot90(wrapcut(np.rot90(wp), 150), -1); cv2.imwrite(W + 'e_wallp.png', wp); print('wallp', wp.shape)
cv2.imwrite(W + 'e_canvasP.png', even(cell(0, 1), 40)); cv2.imwrite(W + 'e_conc.png', even(cell(1, 1), 40)); cv2.imwrite(W + 'e_towelF.png', even(cell(0, 2), 30))
cv2.imwrite(W + 'e_barkP.png', np.rot90(even(cell(1, 2)[:, 40:420], 45, .95))); cv2.imwrite(W + 'e_ivy.png', even(cell(2, 2), 40, .95))
P = cv2.imread(I + 'plants.jpg').astype(np.float32) / 255; cx = ([4, 460], [474, 932], [948, 1404]); cy = ([4, 452], [466, 912], [926, 1404]); N = ["crown1", "crown2", "fan", "date", "strel", "leafS", "cypr", "spiral", "hibis"]
def ss(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
for i, n in enumerate(N):
    x, y = cx[i % 3], cy[i // 3]; a = P[y[0]:y[1], x[0]:x[1]]; mn, mx = a.min(2), a.max(2); A = ss(1 - mn, .10, .5)
    grey = (mx - mn < .10) & (mn > .5); A = A * (1 - cv2.GaussianBlur(grey.astype(np.float32), (0, 0), .7)) if n not in ('hibis', 'leafS', 'strel') else A
    if n in ('hibis', 'leafS', 'fan'):
        inv = (A < .5).astype(np.uint8); k, lab, st, _ = cv2.connectedComponentsWithStats(inv, connectivity=4)
        for q in range(1, k):
            if st[q, 4] < 14: A[lab == q] = 1
    C = np.clip((a - (1 - A[..., None])) / np.maximum(A[..., None], .12), 0, 1); solid = cv2.erode((A > .97).astype(np.uint8), np.ones((3, 3), np.uint8)); solid = solid if solid.sum() > 500 else (A > .93).astype(np.uint8)
    _, lb = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); m = np.zeros(lb.max() + 1, np.int64); ys, xs = np.where(solid); m[lb[ys, xs]] = ys * a.shape[1] + xs
    C = np.where(solid[..., None] > 0, C, C.reshape(-1, 3)[m[lb]])
    ys, xs = np.where(A > .3); b = [max(0, xs.min() - 3), max(0, ys.min() - 3), xs.max() + 4, ys.max() + 4]; C, A = C[b[1]:b[3], b[0]:b[2]], A[b[1]:b[3], b[0]:b[2]]
    im = Image.fromarray((np.dstack([C[..., ::-1], A]) * 255 + .5).astype(np.uint8), 'RGBA'); im.save(W + f'c_{n}.webp', quality=86, method=6, alpha_quality=92)
    bg = np.array([.85, .15, .85]); Image.fromarray(((C[..., ::-1] * A[..., None] + (1 - A[..., None]) * bg) * 255).astype(np.uint8)).save(W + f'chk_{n}.png'); print(n, im.size)
# the hotel wing's eight bays (parapet to ground) and its tower: photo pixels 62.4 a metre
w = cv2.imread(I + 'wing.jpg'); cv2.imwrite(W + 'e_wing.png', w[222:871, 66:1488]); cv2.imwrite(W + 'e_tower.png', w[200:871, 1497:1727])
