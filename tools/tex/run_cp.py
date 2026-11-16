import sys; sys.path.insert(0, '.')
from phlib import *
def do(name, **kw):
    a, info = process(name, **kw); save(name, a); print(name, info, round(float(lum(a).mean()), 3)); return a
# sheet 1: terrace surfaces
do('terra', px=True, py=True, plo=60)
do('plaster', flat=0.55)
do('rubble', flat=0.45)
do('sand', flat=0.6)
do('timber', flat=0.4)
do('shutter', crop=(6, 4, 402, 404), wrap='none', flat=0.0)
do('stripe', px=True, plo=30, wrap='both')
do('linen', flat=0.5)
do('majolica', crop=(4, 0, 401, 408), wrap='none', flat=0.15)
# sheet 2: rock, hillside, pot, cake
do('cliff', crop=(0, 0, 408, 372), flat=0.45)
do('macchia', crop=(0, 92, 408, 408), flat=0.4)
do('pot', crop=(0, 70, 408, 408), wrap='x', flat=0.35)
do('cake', crop=(72, 70, 332, 330), wrap='none', flat=0.15)

def cutout2(name, tol=0.03, size=448, darken=None, sat=1.0):
    a = np.asarray(Image.open(f'raw_{name}.png').convert('RGB')).astype(np.float32) / 255
    a = nd.gaussian_filter(a, (0.5, 0.5, 0))
    edge = np.concatenate([a[:3].reshape(-1, 3), a[-3:].reshape(-1, 3), a[:, :3].reshape(-1, 3), a[:, -3:].reshape(-1, 3)])
    bg = np.median(edge, axis=0); d = np.abs(a - bg).max(2)
    bright = lum(a) > lum(bg[None, None, :])[0, 0] + 0.012           # white petals are brighter than the backdrop
    m = (d < tol) & ~bright; lab, n = nd.label(m); bl = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = nd.sum(np.ones_like(lab), lab, index=np.arange(n + 1)); big = set(np.where(sizes >= 24)[0]) - {0}   # enclosed gaps between leaves too
    bgm = np.isin(lab, list(bl | big))
    A = 1 - bgm.astype(np.float32)
    A = nd.binary_opening(A > 0.5, iterations=1).astype(np.float32)            # drop stray specks
    A = nd.gaussian_filter(A, 0.8)
    A = np.clip((A - 0.38) / 0.5, 0, 1)
    C = (a - (1 - A[..., None]) * bg) / np.maximum(A[..., None], 0.05)
    solid = A > 0.9
    idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    C = np.where(solid[..., None], C, C[idx[0], idx[1]]); C = np.clip(C, 0, 1)
    if darken: C = C * darken
    if sat != 1.0: g = lum(C)[..., None]; C = np.clip(g + (C - g) * sat, 0, 1)
    C = rs(C, size, size); A = rs(np.dstack([A, A, A]), size, size)[..., 0]
    save(name, C, alpha=A, q=86); print(name, 'bg', bg.round(3), 'alpha mean', round(float(A.mean()), 3))
    chk = C * A[..., None] + (1 - A[..., None]) * np.array([0.85, 0.15, 0.85]); Image.fromarray((chk * 255).astype(np.uint8)).save(f'chk_{name}.png')
for n in ['boug', 'lemon', 'jasmine', 'rosemary', 'pine']: cutout2(n)
import sys
preview(['terra', 'plaster', 'rubble', 'sand', 'timber', 'stripe', 'linen', 'majolica', 'cliff', 'macchia', 'pot'], 'prev_tiles.png', W=300, tiles=2)
