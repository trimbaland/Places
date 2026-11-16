# Porto Cervo extras, after sheet.py has run with tools/tex/pc_spec.json (run from the same working folder):
# the arcade (cropped column to column so it repeats), the upper storey (edge cross-fade), the magazine (cropped to the cover),
# two wispy clouds keyed off their blue sky, and tiles borrowed from Capri. Writes src/54_pc_tex2_data.js (PC_TEXP2).
import sys, os, re, base64, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from phlib import *
from PIL import Image
SRC = '/home/claude/places/src/'; A_SHEET = '/mnt/user-data/uploads/95e6fd27-image.png'; B_SHEET = '/mnt/user-data/uploads/9d1b3ec5-image.png'
def tile(sheet, x0, x1, y0, y1): return np.asarray(Image.open(sheet).convert('RGB').crop((x0 + 3, y0 + 3, x1 - 3, y1 - 3))).astype(np.float32) / 255
OUT = {}
def enc(n): OUT[n] = 'data:image/webp;base64,' + base64.b64encode(open(f'out_{n}.webp', 'rb').read()).decode()
def wrapx(a, k):  # cross-fade the last k columns into the first k, so the strip repeats left to right without a seam
    W = a.shape[1] - k; o = a[:, :W].copy(); t = (np.arange(k) / k)[None, :, None]; o[:, :k] = a[:, :k] * t + a[:, W:W + k] * (1 - t); return o
# arcade: find the two column shafts (pale, unsaturated) and crop centre to centre
a = tile(A_SHEET, 420, 834, 837, 1254); H, W = a.shape[:2]; band = a[int(H * 0.55):int(H * 0.8)]
pale = lum(band) - (band.max(2) - band.min(2)) * 1.5; prof = nd.gaussian_filter1d(pale.mean(0), 3)
c1 = int(np.argmax(prof[60:160]) + 60); c2 = int(np.argmax(prof[230:340]) + 230); print('arcade columns', c1, c2, 'period', c2 - c1)
arc = wrapx(a[:, c1:c2 + 8], 8); save('arcade', rs(arc, 256, 512), q=84); enc('arcade')
# upper storey: plain stucco both sides, cross-fade the edges
u = tile(A_SHEET, 838, 1254, 837, 1254); save('upper', rs(wrapx(u, 28), 512, 512), q=84); enc('upper')
# magazine: crop to the cover
m = tile(B_SHEET, 419, 835, 0, 416); d = np.abs(m - 1).max(2) > 0.08; ys, xs = np.where(d); m = m[ys.min() + 3:ys.max() - 4, xs.min() + 3:xs.max() - 6]
print('mag', m.shape); save('mag', rs(m, 384, 432), q=86); enc('mag')
# wispy clouds: sky = a smooth low-percentile surface of the red channel; alpha from how far each pixel rises above it
for n, (x0, x1) in (('wispA', (0, 417)), ('wispB', (419, 835))):
    c = nd.gaussian_filter(tile(B_SHEET, x0, x1, 837, 1254), (0.6, 0.6, 0)); R = c[..., 0]
    sky = nd.gaussian_filter(nd.percentile_filter(R, 15, size=41), 12); skyc = np.dstack([nd.gaussian_filter(nd.percentile_filter(c[..., i], 15, size=41), 12) for i in range(3)])
    A = np.clip((R - sky - 0.025) / 0.42, 0, 1); A = A ** 0.85
    C = np.clip((c - (1 - A[..., None]) * skyc) / np.maximum(A[..., None], 0.06), 0, 1); L = np.clip(lum(C) * 1.05, 0, 1)
    fade = np.minimum.outer(*(np.clip(np.minimum(np.arange(s), s - 1 - np.arange(s)) / (s * 0.12), 0, 1) for s in A.shape)); A = A * fade
    save(n, rs(np.dstack([L] * 3), 512, 512), q=84, alpha=rs(np.dstack([A] * 3), 512, 512)[..., 0]); enc(n)
    Image.fromarray((np.dstack([A * L + (1 - A) * 0.25] * 3) * 255).astype(np.uint8)).save(f'chk_{n}.png'); print(n, 'alpha mean', round(float(A.mean()), 3))
# varnished teak for caprails, table edges and joinery: one plank cut from the deck tile (between two caulking seams), grain running along v
v = tile(A_SHEET, 0, 417, 0, 416); prof = nd.gaussian_filter1d(lum(v).mean(0), 2); seams = [i for i in range(3, len(prof) - 3) if prof[i] == prof[i - 3:i + 4].min() and prof[i] < np.median(prof) - 0.08]
gaps = sorted(((b - a, a, b) for a, b in zip(seams, seams[1:]) if b - a > 25), reverse=True); _, sa, sb = gaps[0]; pl = v[:, sa + 5:sb - 4]; print('varnish plank', sa, sb)
n = pl.shape[0]; k = 40; pv = pl[:n - k].copy(); t = (np.arange(k) / k)[:, None, None]; pv[:k] = pl[:k] * t + pl[n - k:] * (1 - t)
pv = np.clip((pv - pv.mean((0, 1))) * 1.25 + pv.mean((0, 1)) * np.array([1.0, 0.9, 0.78]) * 0.92, 0, 1); save('varnish', rs(pv, 128, 512), q=86); enc('varnish')
# borrowed from Capri (data files can't be shared between places, so the tiles are copied)
def grab(f, k):
    s = open(SRC + f).read(); mm = re.search(r'\b' + k + r': "(data:image/[^"]+)"', s); return mm.group(1)
for f, k in (('41_cp_tex_data.js', 'boug'), ('41_cp_tex_data.js', 'macchia'), ('43_cp_tex2_data.js', 'pine'), ('43_cp_tex2_data.js', 'oak'), ('43_cp_tex2_data.js', 'lentisk'),
             ('43_cp_tex2_data.js', 'cypress'), ('43_cp_tex2_data.js', 'cloud')): OUT[k] = grab(f, k)
js = "// ===================== 54 PORTO CERVO PHOTO TILES 2 (arcade, upper storey, magazine, wispy clouds; tiles borrowed from Capri) =====================\nconst PC_TEXP2 = {\n" + ',\n'.join(f'  {n}: "{v}"' for n, v in OUT.items()) + '\n};\n'
open(SRC + '54_pc_tex2_data.js', 'w').write(js); print('wrote 54', len(js) // 1024, 'KB', {n: len(v) // 1024 for n, v in OUT.items()})
