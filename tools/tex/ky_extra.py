# Kyoto villa: evens out the light in five swatches and keys the plants (white backdrop trapped between leaves). Run before sheet.py with ky_spec.json.
# usage: python3 ky_extra.py IMAGES_DIR WORK_DIR
import sys, cv2, numpy as np
from PIL import Image
I, W = sys.argv[1] + '/', sys.argv[2] + '/'
S = {'i': cv2.imread(I + 'kyoto_sheet_inside.jpg'), 'g': cv2.imread(I + 'kyoto_sheet_garden.jpg')}
X = {'i': ([5, 459], [474, 934], [949, 1403]), 'g': ([6, 458], [476, 931], [950, 1402])}; Y = {'i': ([5, 456], [471, 930], [944, 1403]), 'g': ([6, 456], [474, 930], [948, 1402])}
def cell(s, c, r): x, y = X[s][c], Y[s][r]; return S[s][y[0]:y[1], x[0]:x[1]]
def even(a, sg, k=1.0):   # divide out everything slower than sg pixels, keep the mean colour
    a = a.astype(np.float32) + 1; lo = cv2.GaussianBlur(a, (0, 0), sg, borderType=cv2.BORDER_REFLECT); return np.clip(a * (a.mean((0, 1)) / lo) ** k - 1, 0, 255).astype(np.uint8)
g = even(cell('i', 0, 1), 34, .95); cv2.imwrite(W + 'e_goldleaf.png', g[60:421, 50:409])
cv2.imwrite(W + 'e_moss.png', even(cell('g', 0, 0), 45, .9)); cv2.imwrite(W + 'e_barkM.png', np.rot90(even(cell('g', 0, 2)[:, 70:400], 40, .95)))   # wood, bark and bamboo: the grain runs along u, as the builder's boxes and rods want it
cv2.imwrite(W + 'e_slate.png', even(cell('g', 1, 2), 45, .95))
c = cell('g', 2, 1); cv2.imwrite(W + 'e_culm.png', np.rot90(even(c, 40, .9)[:240]))   # above the joint; the joint is modelled as a ring
cv2.imwrite(W + 'e_hinoki.png', np.rot90(even(cell('i', 1, 1), 60, .95))); cv2.imwrite(W + 'e_cedarV.png', np.rot90(even(cell('i', 2, 1), 60, .8)))
P = cv2.imread(I + 'kyoto_plants.jpg').astype(np.float32) / 255; cx = ([4, 459], [471, 931], [943, 1404]); cy = ([4, 451], [463, 920], [932, 1404])
N = ["spray", "sprayG", "bough", "leaf1", "bamboo", "bambooS", "fern", "azalea", "nandina"]
def ss(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
for i, n in enumerate(N):
    x, y = cx[i % 3], cy[i // 3]; a = P[y[0]:y[1], x[0]:x[1]]; mn, mx = a.min(2), a.max(2); A = ss(1 - mn, .10, .52)
    grey = (mx - mn < .10) & (mn > .45); A = A * (1 - cv2.GaussianBlur(grey.astype(np.float32), (0, 0), .7)) if n in ('fern', 'azalea') else A
    if n in ('azalea', 'leaf1'):   # highlights inside a leaf or berry are not holes
        inv = (A < .5).astype(np.uint8); k, lab, st, _ = cv2.connectedComponentsWithStats(inv, connectivity=4)
        for q in range(1, k):
            if st[q, 4] < 14: A[lab == q] = 1
    C = np.clip((a - (1 - A[..., None])) / np.maximum(A[..., None], .12), 0, 1); solid = cv2.erode((A > .97).astype(np.uint8), np.ones((3, 3), np.uint8)); solid = solid if solid.sum() > 500 else (A > .93).astype(np.uint8)
    _, lb = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); m = np.zeros(lb.max() + 1, np.int64); ys, xs = np.where(solid); m[lb[ys, xs]] = ys * a.shape[1] + xs
    C = np.where(solid[..., None] > 0, C, C.reshape(-1, 3)[m[lb]])   # edge pixels take the colour of the nearest solid one: no white fringe
    ys, xs = np.where(A > .3); b = [max(0, xs.min() - 4), max(0, ys.min() - 4), xs.max() + 5, ys.max() + 5]; C, A = C[b[1]:b[3], b[0]:b[2]], A[b[1]:b[3], b[0]:b[2]]
    im = Image.fromarray((np.dstack([C[..., ::-1], A]) * 255 + .5).astype(np.uint8), 'RGBA'); im.save(W + f'c_{n}.webp', quality=86, method=6, alpha_quality=92)
    bg = np.array([.85, .15, .85]); Image.fromarray(((C[..., ::-1] * A[..., None] + (1 - A[..., None]) * bg) * 255).astype(np.uint8)).save(W + f'chk_{n}.png'); print(n, im.size)

# roof tiles: the picture leans outwards; four columns by five rows, squared up from the measured round tile ends
rows = [32, 92, 154, 218, 285, 353, 427]
c = np.array([[34,30],[110,32],[184,34],[258,34],[330,30],[406,34],[108,92],[182,92],[256,90],[332,94],[408,92],[106,154],[182,154],[258,154],[336,154],[412,154],[26,216],[104,218],[182,218],[262,220],[334,220],[412,220],[22,284],[102,284],[182,286],[260,286],[340,284],[418,286],[16,350],[98,352],[178,354],[260,354],[340,356],[422,356],[12,426],[94,428],[178,426],[260,428],[344,428],[426,428]], np.float32); g = []
for x, y in c: j = int(np.argmin([abs(y - q) for q in rows])); x0 = 34 - (y - 32) * 22 / 395; sp = 74.4 + (y - 32) * 8.4 / 395; g.append([round((x - x0) / sp) * 96 + 60, j * 80 + 40])
H, _ = cv2.findHomography(c, np.array(g, np.float32), cv2.RANSAC, 5); cv2.imwrite(W + 'roof_flat.png', cv2.warpPerspective(S['g'][4:460, 946:1404], H, (620, 600), flags=cv2.INTER_CUBIC)[45:445, 108:492])
# the painting: its bright patch at the top evened out, cropped to 16:10
p = cv2.imread(I + 'kyoto_goldscreen.jpg').astype(np.float32); lab = cv2.cvtColor(p / 255, cv2.COLOR_BGR2LAB); gold = ((lab[..., 2] > 28) & (lab[..., 0] > 45)).astype(np.float32); L = lab[..., 0]
lo = cv2.GaussianBlur(L * gold, (0, 0), 150) / np.maximum(cv2.GaussianBlur(gold, (0, 0), 150), 1e-3); lab[..., 0] = np.clip(L - .75 * (lo - np.median(lo)), 0, 100)
cv2.imwrite(W + 'screen_flat.png', np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR) * 255, 0, 255).astype(np.uint8)[:, 90:1702])
