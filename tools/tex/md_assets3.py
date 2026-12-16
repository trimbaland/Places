# Madrid third round (16 Dec 2026): turns Grok's images into the inputs of md_spec3.json (module 125, MD_TEXP3).
# usage: python3 -I md_assets3.py WORKDIR LIME.jpg PLANTS.jpg CATHEDRAL.jpg   (brass and knit go straight into the spec, no prep)
#   limestone: the picture has its joints mid-image and none at the edge, so it tiled as double-width blocks; this rolls it so the joints sit at the wrap
#              edge and copies them to the middle: exactly 2 x 2 blocks a tile.
#   plants: the 3x3 cut-out sheet cut with explicit boxes (the gutter finder clipped the first tree), keyed (clean on a dark backdrop), trimmed to the plant, resized premultiplied.
#   cathedral: md_extra.py (key + normal), then 1536 wide, and a HAND-PLACED window mask (the palace's grid does not fit; auto-detection of dark panes found junk).
import sys, os, subprocess, numpy as np
from PIL import Image
from scipy import ndimage as nd
W, LIME, PLANTS, CATH = sys.argv[1:5]; os.makedirs(W, exist_ok=True); os.chdir(W)
a = np.asarray(Image.open(LIME).convert('RGB')); h, w, _ = a.shape; L = a.astype(float).mean(2)
cx = int(np.argmin(L.mean(0)[w // 2 - 60:w // 2 + 60])) + w // 2 - 60; cy = int(np.argmin(L.mean(1)[h // 2 - 60:h // 2 + 60])) + h // 2 - 60
b = np.roll(a, (-cy + 6, -cx + 6), (0, 1)); hw = 8
b[:, w // 2 - 6:w // 2 - 6 + 2 * hw] = b[:, 0:2 * hw].copy(); b[h // 2 - 6:h // 2 - 6 + 2 * hw, :] = b[0:2 * hw, :].copy()
Image.fromarray(b).save('limeB.png')
im = Image.open(PLANTS).convert('RGB'); X = [0, 520, 960, 1408]; Y = [0, 528, 985, 1408]
def key(a):
    a = nd.gaussian_filter(a, (0.35, 0.35, 0)); d = 1 - a.min(2); sat = a.max(2) - a.min(2)
    A = np.clip((d - 0.07) / 0.2, 0, 1); A = np.maximum(A, np.clip((sat - 0.1) / 0.15, 0, 1) * (d > 0.05)); A = A * A * (3 - 2 * A)
    lab, k = nd.label(A > 0.02); sizes = nd.sum(np.ones_like(lab), lab, index=np.arange(k + 1)); A[np.isin(lab, np.where(sizes < 12)[0])] = 0
    C = np.clip((a - (1 - A[..., None])) / np.maximum(A[..., None], 0.12), 0, 1); A = A * (0.35 + 0.65 * nd.minimum_filter(A, 3))
    solid = A > 0.5; idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True); return np.where(solid[..., None], C, C[idx[0], idx[1]]), A
def rs(C, A, Wd):
    Hh = round(Wd * A.shape[0] / A.shape[1]); r = lambda x: np.asarray(Image.fromarray((x * 255).astype(np.uint8)).resize((Wd, Hh), Image.LANCZOS)).astype(float) / 255
    P2, A2 = r(C * A[..., None]), r(A); C2 = np.clip(np.where(A2[..., None] > 0.02, P2 / np.maximum(A2[..., None], 0.02), 0), 0, 1)
    solid = A2 > 0.5; idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True); return np.where(solid[..., None], C2, C2[idx[0], idx[1]]), A2
def save(n, C, A): Image.fromarray((np.dstack([C, A]) * 255 + .5).astype(np.uint8), 'RGBA').save(n, quality=80, method=6, alpha_quality=85)
for k, n in {5: 'box', 6: 'lav', 7: 'gera', 8: 'rosem', 4: 'olive'}.items():
    r, c = divmod(k, 3); C, A = key(np.asarray(im.crop((X[c], Y[r], X[c + 1], Y[r + 1]))).astype(np.float32) / 255)
    ys, xs = np.where(A > 0.1); C, A = C[max(0, ys.min() - 2):ys.max() + 3, max(0, xs.min() - 2):xs.max() + 3], A[max(0, ys.min() - 2):ys.max() + 3, max(0, xs.min() - 2):xs.max() + 3]
    C, A = rs(C, A, 320 if n in ('box', 'olive') else 256); save(f'x_{n}.webp', C, A)
os.makedirs('cx', exist_ok=True); subprocess.run([sys.executable, '-I', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'md_extra.py'), CATH, 'cx'], check=True)
rgba = np.asarray(Image.open('cx/x_palace.webp').convert('RGBA')).astype(float) / 255; C, A = rs(rgba[..., :3], rgba[..., 3], 1536); save('x_cath.webp', C, A)
Image.open('cx/x_palaceN.webp').convert('RGB').resize((1536, A.shape[0]), Image.LANCZOS).save('x_cathN.webp', quality=80, method=6)
rng = np.random.RandomState(11); S = 1024 / 1792.; M = np.zeros((round(1008 * S), 1024), np.float32)   # (centre x, y0, y1, half width) on the 1792 x 1008 elevation
def win(cx, y0, y1, hw): M[int(y0 * S):int(y1 * S), int((cx - hw) * S):int((cx + hw) * S)] = rng.rand() * .9 + .08
for x in [75, 155, 236, 317, 399, 481, 1306, 1386, 1467, 1548, 1630, 1714]: win(x, 758, 796, 11); win(x, 882, 936, 13)
for x in (399, 483, 1305, 1386, 1467, 1548, 1630): win(x, 838, 857, 8)
win(636, 322, 392, 16); win(1155, 320, 392, 16); win(633, 628, 682, 11); win(1158, 628, 682, 11); win(895, 618, 682, 17)
for x in (755, 825, 895, 967, 1037): win(x, 772, 806, 17)
for x in (800, 840, 950, 988): win(x, 395, 426, 7)
win(515, 634, 664, 15); win(1222, 634, 664, 15)
Image.fromarray((M * 255).astype(np.uint8)).save('x_cathW.webp', quality=90, method=6)
print('done; now: python3 -I sheet.py md_spec3.json (spec paths point at /tmp/mdtex3: edit them to WORKDIR; brass2.jpg and knit2.jpg are Grok\'s single swatches copied there)')
