import sys; sys.path.insert(0, '.')
from phlib import *
def do(name, **kw):
    a, info = process(name, **kw); save(name, a); print(name, info, round(float(lum(a).mean()), 3)); return a
do('hill', crop=(0, 120, 410, 410), flat=0.35)
do('cliff2', crop=(0, 140, 410, 352), flat=0.3)
def cutout2(name, tol=0.03, size=448, minhole=6, darken=None, sat=1.0, fit=None):
    a = np.asarray(Image.open(f'raw_{name}.png').convert('RGB')).astype(np.float32) / 255
    a = nd.gaussian_filter(a, (0.5, 0.5, 0))
    edge = np.concatenate([a[:3].reshape(-1, 3), a[-3:].reshape(-1, 3), a[:, :3].reshape(-1, 3), a[:, -3:].reshape(-1, 3)])
    bg = np.median(edge, axis=0); d = np.abs(a - bg).max(2)
    bright = lum(a) > lum(bg[None, None, :])[0, 0] + 0.012
    m = (d < tol) & ~bright; lab, n = nd.label(m); bl = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = nd.sum(np.ones_like(lab), lab, index=np.arange(n + 1)); big = set(np.where(sizes >= minhole)[0]) - {0}
    bgm = np.isin(lab, list(bl | big))
    A = 1 - bgm.astype(np.float32)
    A = nd.binary_opening(A > 0.5, iterations=1).astype(np.float32)
    A = nd.gaussian_filter(A, 0.8); A = np.clip((A - 0.38) / 0.5, 0, 1)
    C = (a - (1 - A[..., None]) * bg) / np.maximum(A[..., None], 0.05)
    solid = A > 0.9
    idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    C = np.where(solid[..., None], C, C[idx[0], idx[1]]); C = np.clip(C, 0, 1)
    if darken: C = C * darken
    if sat != 1.0: g = lum(C)[..., None]; C = np.clip(g + (C - g) * sat, 0, 1)
    C = rs(C, size, size); A = rs(np.dstack([A, A, A]), size, size)[..., 0]
    save(name, C, alpha=A, q=86); print(name, 'bg', bg.round(3), 'alpha mean', round(float(A.mean()), 3))
    chk = C * A[..., None] + (1 - A[..., None]) * np.array([0.85, 0.15, 0.85]); Image.fromarray((chk * 255).astype(np.uint8)).save(f'chk_{name}.png')
for n in ['pine', 'oak', 'lentisk', 'broom', 'cypress', 'agave']: cutout2(n)
# cloud on black: keep RGB as is, alpha from brightness (the shader works out the light from it)
a = np.asarray(Image.open('raw_cloud.png').convert('RGB')).astype(np.float32) / 255; L = lum(a)
A = np.clip((L - 0.03) / 0.45, 0, 1); A = A * A * (3 - 2 * A); C = np.clip(L / np.maximum(A, 0.05), 0, 1)
im = np.dstack([C, C, C]); save('cloud', rs(im, 512, 512), alpha=rs(np.dstack([A, A, A]), 512, 512)[..., 0], q=86)
Image.fromarray((np.dstack([C * A + (1 - A) * 0.3] * 3) * 255).astype(np.uint8)).save('chk_cloud.png')
