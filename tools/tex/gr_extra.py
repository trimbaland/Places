# custom tiles for the Grand Riad: keyed panoramas (per-pixel sky key), the mashrabiya and pierced brass as tileable alpha cut-outs
import sys, numpy as np
sys.path.insert(0, '/home/claude/places/tools/tex')
from phlib import period, rs
from PIL import Image
from scipy import ndimage as nd
def save_rgba(path, C, A, q=84):
    im = np.dstack([np.clip(C, 0, 1), np.clip(A, 0, 1)]); Image.fromarray((im * 255 + 0.5).astype(np.uint8), 'RGBA').save(path, quality=q, method=6, alpha_quality=90)
def sky_key(b, sky_rows, fill):
    H, W = b.shape[:2]
    # sky colour per row: median of the row where the row is mostly sky; above sky_rows fit and extrapolate (quadratic per channel)
    med = np.median(b[:sky_rows], 1); y = np.arange(sky_rows); yy = np.arange(H)
    S = np.stack([np.polyval(np.polyfit(y, med[:, c], 2), yy) for c in range(3)], 1)
    # refine: rows below sky_rows use the median of pixels already close to the extrapolated sky
    for r in range(sky_rows, H):
        d = np.abs(b[r] - S[r]).max(1); m = d < 0.06
        if m.sum() > W * 0.15: S[r] = np.median(b[r][m], 0)
        elif r > 0: S[r] = S[r - 1]
    d = nd.gaussian_filter(np.abs(b - S[:, None, :]).max(2), 0.6)
    A = np.clip((d - 0.035) / 0.06, 0, 1)
    if fill:   # solid below the first strongly non-sky pixel of each column (a mountain range)
        for x in range(W):
            k = np.argmax(A[:, x] > 0.9) if (A[:, x] > 0.9).any() else H; A[k + 3:, x] = 1
    A = np.clip(nd.gaussian_filter(A, 0.6), 0, 1)
    # un-mix the sky from partly covered pixels
    C = np.clip((b - (1 - A[..., None]) * S[:, None, :]) / np.maximum(A[..., None], 0.08), 0, 1)
    return C, A
def pano(src, crop, sky_rows, fill, size, out, mirror=True):
    a = np.asarray(Image.open(src).convert('RGB')).astype(np.float32) / 255
    b = nd.gaussian_filter(a, (0.4, 0.4, 0))[crop[1]:crop[3], crop[0]:crop[2]]
    C, A = sky_key(b, sky_rows, fill)
    if mirror: C = np.concatenate([C[:, ::-1], C], 1); A = np.concatenate([A[:, ::-1], A], 1)
    W2 = size; H2 = int(round(W2 * C.shape[0] / C.shape[1])); save_rgba(out, rs(C, W2, H2), rs(np.dstack([A] * 3), W2, H2)[..., 0])
    chk = rs(C, W2, H2) * rs(np.dstack([A] * 3), W2, H2) + (1 - rs(np.dstack([A] * 3), W2, H2)) * np.array([0.85, 0.15, 0.85])
    Image.fromarray((np.clip(chk, 0, 1) * 255).astype(np.uint8)).save(out.replace('.webp', '_chk.png')); print(out, W2, H2)
pano('/mnt/user-data/uploads/e8b7d589-image.png', [0, 300, 1774, 887], 120, True, 2048, 'out_atlas.webp')
pano('/mnt/user-data/uploads/0632d58a-image.png', [330, 360, 1774, 540], 25, False, 2048, 'out_medina.webp')
# the far left of the medina photo is a big near palm: leave it out (x < 330); top rows 360..385 are pure sky for the fit
def lattice(name, out, alpha_fn, size=256):
    a = np.asarray(Image.open(f'raw_{name}.png').convert('RGB')).astype(np.float32) / 255
    px = period(a, 1, lo=20)[0]; py = period(a, 0, lo=20)[0]; print(name, 'periods', px, py, a.shape)
    kx = max(1, int(a.shape[1] // px)); ky = max(1, int(a.shape[0] // py)); x0 = int((a.shape[1] - kx * px) / 2); y0 = int((a.shape[0] - ky * py) / 2)
    b = a[y0:y0 + int(round(ky * py)), x0:x0 + int(round(kx * px))]; A = alpha_fn(b)
    C = b.copy(); solid = A > 0.6; idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True); C = np.where(solid[..., None], C, C[idx[0], idx[1]])
    w = size; h = int(round(size * b.shape[0] / b.shape[1])); save_rgba(out, rs(C, w, h), rs(np.dstack([A] * 3), w, h)[..., 0]); print(out, kx, ky, w, h)
lum = lambda b: b[..., 0] * 0.3 + b[..., 1] * 0.59 + b[..., 2] * 0.11
lattice('mashr', 'out_mashr.webp', lambda b: np.clip((0.86 - np.minimum(lum(b), b.min(2) + 0.1)) / 0.12, 0, 1), 512)
lattice('pierce', 'out_pierce.webp', lambda b: np.clip((lum(b) - 0.12) / 0.12, 0, 1), 512)
# re-keyed plant cut-outs (v54b): AI cut-outs keep white trapped between leaflets and a white fringe that shows as light lines against
# the sky. Alpha from the distance to white in the darkest channel (leaves, bark and fruit all have one dark channel; the backdrop and
# its fringe don't), the white un-mixed from partly covered pixels, one pixel shaved off, colour bled into the clear areas for the mips.
def rekey_cut(name, out, size=448):
    a = np.asarray(Image.open(f'raw_{name}.png').convert('RGB')).astype(np.float32) / 255
    a = nd.gaussian_filter(a, (0.35, 0.35, 0)); d = 1 - a.min(2); sat = a.max(2) - a.min(2)
    A = np.clip((d - 0.07) / 0.2, 0, 1); A = np.maximum(A, np.clip((sat - 0.1) / 0.15, 0, 1) * (d > 0.05)); A = A * A * (3 - 2 * A)
    lab, k = nd.label(A > 0.02); sizes = nd.sum(np.ones_like(lab), lab, index=np.arange(k + 1)); A[np.isin(lab, np.where(sizes < 12)[0])] = 0   # specks
    C = np.clip((a - (1 - A[..., None])) / np.maximum(A[..., None], 0.12), 0, 1)
    A = A * (0.35 + 0.65 * nd.minimum_filter(A, 3))   # shave the outermost pixel
    solid = A > 0.5; idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True); C = np.where(solid[..., None], C, C[idx[0], idx[1]])
    h = int(round(size * a.shape[0] / a.shape[1])); save_rgba(out, rs(C, size, h), rs(np.dstack([A] * 3), size, h)[..., 0]); print(out, size, h)
for n in ['palm', 'olive', 'orange']: rekey_cut(n, f'out_{n}_rk.webp')
