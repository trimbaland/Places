# Versailles (vg): the ceiling strip, the garden panorama, the roof trophies and the relief figures, cut from Ollie's images.
# usage: python3 tools/tex/vg_extra.py IMAGES_DIR WORK_DIR     then sheet.py with vg_spec.json
import sys, json, base64, numpy as np, cv2
from scipy import ndimage as nd
I, W = sys.argv[1] + '/versailles_', sys.argv[2] + '/'
rd = lambda n: cv2.imread(I + n + '.jpg')
def wr(n, im, q=82):
    cv2.imwrite(W + n + '.webp', im, [cv2.IMWRITE_WEBP_QUALITY, q]); print(n, im.shape)

# ---------- the ceiling: his one picture cut into scenes and laid out along 73 m, the king once in the middle ----------
c = rd('ceiling'); H = 1008
king, ovL, ovR, batL, batR = c[:, 565:1240], c[:, 452:565], c[:, 1240:1366], c[:, 10:452], c[:, 1366:1786]
fl = lambda a: a[:, ::-1]
side = [ovR, batR, ovL, batL, ovR, fl(batR), ovL, fl(batL)]          # from the king outwards to the right
sidel = [ovL, batL, fl(ovR), batR, fl(ovL), fl(batL), ovR, fl(batR)]   # and to the left, in the order you meet them
def seam(parts, ov=10):
    out = parts[0].astype(np.float32)
    for p in parts[1:]:
        p = p.astype(np.float32); a = np.linspace(0, 1, ov)[None, :, None]; mix = out[:, -ov:] * (1 - a) + p[:, :ov] * a; out = np.concatenate([out[:, :-ov], mix, p[:, ov:]], 1)
    return out
R = seam([king] + side); L = seam([king[:, :40]] + [fl(q) for q in sidel])[:, 40:]; full = np.concatenate([L[:, ::-1], R], 1)
kx = L.shape[1] + king.shape[1] / 2; print('strip', full.shape, 'king centre', kx)
want = int(H * 73 / 13.9); half = want // 2; x0 = int(kx) - half; full = full[:, max(0, x0):x0 + want] if x0 >= 0 else np.pad(full, ((0, 0), (-x0, 0), (0, 0)), mode='reflect')[:, :want]
if full.shape[1] < want: full = np.pad(full, ((0, 0), (0, want - full.shape[1]), (0, 0)), mode='reflect')
full = np.clip(full, 0, 255).astype(np.uint8); s = cv2.resize(full, (4096, 768), interpolation=cv2.INTER_AREA); s = cv2.addWeighted(s, 1.35, cv2.GaussianBlur(s, (0, 0), 1.2), -0.35, 0)
wr('x_ceiling', s, 80)

# ---------- the garden: his view, focal length F px, horizon row HY, widened to +-80 degrees. Stored by bearing across and tan(depression) down ----------
g = rd('garden').astype(np.float32); F, CX, HY = 1552.0, 896.0, 387.0
hsv = cv2.cvtColor(np.clip(g, 0, 255).astype(np.uint8), cv2.COLOR_BGR2HSV).astype(np.float32); lum = g.mean(2)
sky = np.zeros(lum.shape, bool); sky[:372] = True; b = (lum > 150); lab, n = nd.label(b[:440]); top = np.unique(lab[0]); sk = np.isin(lab, top[top > 0]); sky = np.zeros_like(lum, bool); sky[:440] = sk
sky = nd.binary_opening(sky, iterations=1); A = 1 - cv2.GaussianBlur(sky.astype(np.float32), (0, 0), 0.8); A = np.clip((A - 0.25) / 0.6, 0, 1)
idx = nd.distance_transform_edt(sky | (A < 0.95), return_distances=False, return_indices=True); g2 = g[idx[0], idx[1]]   # tree colour under the soft edge
OW, OH, AZ, V0, V1 = 4096, 640, np.radians(80), -0.045, 0.40       # rows: tan(depression) * cos(bearing) = rectilinear row / F
u = (np.arange(OW) + 0.5) / OW * 2 - 1; az = u * AZ; px = np.tan(az) * F
# past the picture's edge: walk back and forth over its outer woods, never as far as the avenue
def pong(x, half):   # x = px from the centre (signed)
    s = np.sign(x); d = np.abs(x) - half; o = np.abs(x).copy(); m = d > 0; seg = [330, 300, 345, 280, 335, 310]; 
    for i in np.where(m)[0]:
        t = d[i]; k = 0; at = half
        lo = half
        while True:
            L_ = seg[k % 6]
            if t <= L_: o[i] = (half - t) if k % 2 == 0 else (half - seg[(k - 1) % 6] + t); break
            t -= L_; k += 1
            if k > 60: o[i] = half - 100; break
        o[i] = min(max(o[i], half - 345), half - 2)
    return s * o
pp = pong(px, 890.0); vv = V0 + (np.arange(OH) + 0.5) / OH * (V1 - V0)
mx = np.repeat((CX + pp)[None, :], OH, 0).astype(np.float32); my = np.repeat((HY + vv * F)[:, None], OW, 1).astype(np.float32); my = np.clip(my, 0, 1007)
P = cv2.remap(g2, mx, my, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); PA = cv2.remap(A.astype(np.float32), mx, my, cv2.INTER_LINEAR)
PA[my <= 340] = 0; out = np.dstack([np.clip(P, 0, 255), np.clip(PA, 0, 1) * 255]).astype(np.uint8); cv2.imwrite(W + 'x_garden.webp', out, [cv2.IMWRITE_WEBP_QUALITY, 82]); print('garden', out.shape)
ch = out[..., :3] * (out[..., 3:] / 255.0) + (1 - out[..., 3:] / 255.0) * np.array([220, 120, 220]); cv2.imwrite(W + 'chk_garden.jpg', ch.astype(np.uint8))

# ---------- cut-outs on white: roof trophies, statues, vases ----------
def key(im, lo=236, soft=10):
    m = im.min(2).astype(np.float32); a = np.clip((lo + soft - m) / (2 * soft), 0, 1); lab, n = nd.label(a < 0.5); edge = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])); bg = np.isin(lab, edge[edge > 0]); bg = nd.binary_dilation(bg, iterations=1); a = np.where(bg, a, 1.0); return a
f = rd('front'); crops = {'t0': (770, 292, 824, 342), 't1': (980, 292, 1032, 342), 't2': (564, 296, 606, 344), 't3': (288, 296, 330, 344), 'v0': (172, 308, 186, 344), 's0': (285, 378, 303, 432), 's1': (307, 378, 325, 432), 's2': (365, 378, 383, 432), 's3': (862, 378, 880, 432)}
at = np.zeros((512, 512, 4), np.uint8); x = 2; y = 2; rh = 0; UV = {}
for k, (a, b_, c_, d) in crops.items():
    im = f[b_:d, a:c_]; sc = 3.0 if k[0] == 't' else 2.6; big = cv2.resize(im, None, fx=sc, fy=sc, interpolation=cv2.INTER_CUBIC); big = cv2.addWeighted(big, 1.5, cv2.GaussianBlur(big, (0, 0), 2), -0.5, 0)
    if k[0] in 'tv': al = key(big)
    else:
        al = np.ones(big.shape[:2], np.float32)   # statues stand against the wall: keep them as reliefs, fading at the edge
        yy, xx = np.mgrid[0:big.shape[0], 0:big.shape[1]]; r = np.abs(xx / big.shape[1] - 0.5) * 2; al = np.clip((0.82 - r) / 0.12, 0, 1).astype(np.float32)
    h, w = big.shape[:2]
    if x + w + 2 > 512: x = 2; y += rh + 2; rh = 0
    at[y:y + h, x:x + w, :3] = big; at[y:y + h, x:x + w, 3] = (al * 255).astype(np.uint8); UV[k] = [x / 512, 1 - (y + h) / 512, w / 512, h / 512, w / h]; x += w + 2; rh = max(rh, h)
cv2.imwrite(W + 'x_roof.webp', at, [cv2.IMWRITE_WEBP_QUALITY, 88]); print('ROOF', json.dumps({k: [round(v, 4) for v in q] for k, q in UV.items()}))

# ---------- relief figures: outline and swell worked out once from the picture, so that they stand as solid shapes ----------
def relief(im, al, gw, gh, deep, det):
    a = cv2.resize(al.astype(np.float32), (gw * 8, gh * 8), interpolation=cv2.INTER_AREA); m = a > 0.5; m = nd.binary_fill_holes(nd.binary_opening(m, iterations=2)); d = nd.distance_transform_edt(m); R_ = 0.0
    # each limb swells by its own half-width: a round section, softened
    mxf = nd.maximum_filter(d, size=9); z = np.sqrt(np.clip(d * (2 * np.maximum(cv2.GaussianBlur(d.astype(np.float32), (0, 0), 14), d) - d), 0, None)); z = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 3)
    L = cv2.resize(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32), (gw * 8, gh * 8), interpolation=cv2.INTER_AREA); hp = cv2.GaussianBlur(L, (0, 0), 2) - cv2.GaussianBlur(L, (0, 0), 16); z = z * deep + hp * det * np.clip(d / 8, 0, 1); z = np.where(m, np.maximum(z, 0.6), 0)
    zz = cv2.resize(z.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA); mm = cv2.resize(m.astype(np.float32), (gw, gh), interpolation=cv2.INTER_AREA); k = 255 / zz.max(); return (zz * k).astype(np.uint8), (mm * 255).astype(np.uint8), float(zz.max() / (gw * 8))
REL = {}
sv = rd('silver'); w_ = sv[884:1238, 284:424]; al = key(w_, 232); big = cv2.resize(w_, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC); z, m, k = relief(w_, al, 56, 142, 1.0, 0.10); REL['lady'] = [56, 142, round(k, 4), base64.b64encode(z.tobytes()).decode(), base64.b64encode(m.tobytes()).decode()]
cv2.imwrite(W + 'x_lady.webp', cv2.addWeighted(big, 1.3, cv2.GaussianBlur(big, (0, 0), 2), -0.3, 0), [cv2.IMWRITE_WEBP_QUALITY, 86]); cv2.imwrite(W + 'chk_lady.png', cv2.hconcat([cv2.resize(z, (280, 710)), cv2.resize(m, (280, 710))]))
gd = rd('garden'); b2 = gd[806:884, 278:448]; lb = b2.mean(2); al = np.clip((92 - lb) / 26, 0, 1).astype(np.float32); al[70:, :] = 0; al[:33, :100] = 0; al[:33, 138:] = 0; al[:21] = np.where(lb[:21] < 74, al[:21], 0); lab, n = nd.label(al > 0.5); sz = nd.sum(al > 0.5, lab, range(1, n + 1)); al = np.where(lab == 1 + int(np.argmax(sz)), 1.0, 0.0).astype(np.float32); al = nd.binary_closing(al > 0.5, iterations=2).astype(np.float32)
z, m, k = relief(b2, al, 85, 39, 1.0, 0.05); REL['bronze'] = [85, 39, round(k, 4), base64.b64encode(z.tobytes()).decode(), base64.b64encode(m.tobytes()).decode()]; cv2.imwrite(W + 'chk_bronze.png', cv2.vconcat([cv2.resize(z, (850, 390)), cv2.resize(m, (850, 390)), cv2.resize(b2.mean(2).astype(np.uint8), (850, 390))]))
json.dump(REL, open(W + 'vg_relief.json', 'w')); print('relief', {k: (v[0], v[1], v[2], len(v[3])) for k, v in REL.items()})
