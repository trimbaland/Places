# The Crimson Room's people on film, from Ollie's Gemini clips (GIFs, 360x640, 10 frames a second) -> films/cr-<name>.js (the format of 18_films.js; the player is crFilm in 217).
# python3 tools/tex/cr_band.py [name ...]     clips in /mnt/project-files/crimson/clips (CLIPS=folder). Needs ffmpeg, opencv. Contact sheets: /tmp/crb_<name>.jpg
# A film's parts: calm (waits), idle / idle2 (performs), lift + idle + lower (a saxophone up to the lips, played, and down again). Every part starts and ends on frame 0 of his still, except idle after a lift.
# 'loop' = cut where the clip comes nearest to its start and glide home; 'there' = play there and back (the clip never comes home).
import base64, glob, json, os, struct, subprocess, sys
import cv2, numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(ROOT, 'tools', 'tex'))
import bk_men as B
CLIPS = os.environ.get('CLIPS', '/mnt/project-files/crimson/clips'); FPS = 20
CAST = {  # h: metres from the top to the bottom of the cut-out on its first picture
 'viv':  dict(h=1.80, parts=[('idle', 'ec195be5', 'loop'), ('idle2', '59e320fc', 'loop')]),
 'theo': dict(h=1.86, crf=29,      # at 30 the base64 happened to hold a string that looks like a cloud key, and GitHub refused the push
    parts=[('idle', '77172772', 'there')]),
 'sol':  dict(h=1.86, parts=[('lift', '5c605f4a', 'sax'), ('rest', '20625c51', 'loop')]),
 'bass': dict(h=2.01, parts=[('idle', '17410e35', 'loop')]),
 'drum': dict(h=1.36, parts=[('idle', '80c5be53', 'loop')]),
 'pian': dict(h=1.36, parts=[('idle', '06a22e06', 'loop')]),
 'men3': dict(h=1.28, parts=[('idle', '75b1e3b0', 'loop')]) }
def key(f):   # how green a pixel is for its own brightness, so the shaded side of a green box and the shadow on the backdrop go too
    f = cv2.bilateralFilter(f, 5, 18, 2); P = f.astype(np.float32) / 255; S = cv2.GaussianBlur(P, (0, 0), .7); b, g, r = cv2.split(S); mx = np.maximum(b, r); q = (g - mx) / np.maximum(g, .05); q = q * np.clip((g - .05) / .08, 0, 1); H, W = g.shape
    A = 1 - np.clip((q - .09) / .17, 0, 1); n, lb, st, _ = cv2.connectedComponentsWithStats((A > .5).astype(np.uint8)); big = 1 + np.flatnonzero(st[1:, 4] > H * W * .004); A = A * cv2.dilate(np.isin(lb, big).astype(np.uint8), np.ones((5, 5), np.uint8))
    n, lb, st, _ = cv2.connectedComponentsWithStats((A < .5).astype(np.uint8)); A = np.where(np.isin(lb, 1 + np.flatnonzero(st[1:, 4] < 25)), 1, A).astype(np.float32)
    C = P.copy(); C[..., 1] = np.minimum(P[..., 1], np.maximum((P[..., 0] + P[..., 2]) * .5, np.maximum(P[..., 0], P[..., 2]) * .92) * 1.02 + .004); sol = cv2.erode((A > .96).astype(np.uint8), np.ones((3, 3), np.uint8))
    _, lab = cv2.distanceTransformWithLabels(1 - sol, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); mp = np.zeros(lab.max() + 1, np.int64); yy, xx = np.where(sol); mp[lab[yy, xx]] = yy * W + xx
    return (np.dstack([np.where(sol[..., None] > 0, C, C.reshape(-1, 3)[mp[lab]]), np.clip((A - .2) / .7, 0, 1)]) * 255 + .5).clip(0, 255).astype(np.uint8)
WIPE = {'80c5be53': [(300, 480, 360, 640), (0, 540, 52, 640)], '06a22e06': [(106, 468, 256, 640), (0, 568, 360, 640), (296, 480, 360, 640)], 'ec195be5': [(256, 545, 360, 640)], '59e320fc': [(256, 545, 360, 640)]}   # bits of lit floor and box the key leaves
def read(p):
    im = Image.open(glob.glob(f'{CLIPS}/{p}*')[0]); F = []
    for i in range(im.n_frames):
        im.seek(i); f = key(np.asarray(im.convert('RGB'))[..., ::-1].copy()); F.append(f); [f.__setitem__((slice(b, d), slice(a, c), 3), 0) for a, b, c, d in WIPE.get(p, [])]
        if p in ('ec195be5', '59e320fc'): z = f[540:].astype(int); z[..., 3][(z[..., 2] < 1.5 * z[..., 1]) & (z[..., 1] > 26)] = 0; f[540:] = z      # lit floor behind her red hem
    G = []                                            # ten pictures a second -> twenty, moved along the flow
    for a, b in zip(F, F[1:]): G += [a, B.between(a, b, .5)]
    return G + [F[-1]]
def make(n, c):
    F, seg, info = [], {}, []
    def add(k, G): seg[k] = [len(F), len(F) + len(G)]; F.extend(G)
    best = None
    for k, p, how in c['parts']:
        G = read(p); S = B.small(G); d = [B.dist(s, S[0]) for s in S]
        if how == 'sax': a = int(len(G) * .42); z = int(len(G) * .80); add('lift', G[:a]); add('idle', G[a:z] + G[z:a:-1]); add('lower', G[a:0:-1]); info.append(f'up in {a}, plays {2 * (z - a)} f')
        elif how == 'there': add(k, G + G[-2:0:-1]); info.append(f'{k} there and back {2 * len(G) - 2} f (end {d[-1]:.3f} from the start)')
        else: L, _, e = B.back(G, S, lim=9); add(k, L); info.append(f'{k} {len(L)} f, join {e:.3f}')
        C, m = B.calm(G, S); best = max(best or (0, None), (m, C), key=lambda t: t[0])
    add('calm', best[1])
    h0, w0 = F[0].shape[:2]; A = np.max([f[..., 3] for f in F[::3]], 0) > 90; ys, xs = np.where(A); x0, x1, y0, y1 = max(xs.min() - 6, 0), min(xs.max() + 7, w0), max(ys.min() - 6, 0), min(ys.max() + 6, h0); f0 = F[0][..., 3] > 128; r = np.where(f0.sum(1) > 3)[0]; cc = np.where(f0.any(0))[0]; cx = (cc.min() + cc.max()) / 2; ppm = (r[-1] - r[0]) / c['h']
    W, H = [int(np.ceil(v / 16) * 16) for v in (x1 - x0, y1 - y0)]; TW = W + 8 + W // 2; TW += -TW % 16
    os.makedirs('/tmp/crb', exist_ok=True); enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{TW}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', str(c.get('crf', 30)), '-cpu-used', '3', '-row-mt', '1', '-g', '9999', '-auto-alt-ref', '0', '-lag-in-frames', '0', '-force_key_frames', 'expr:' + '+'.join(f'eq(n,{s[0]})' for s in seg.values()),
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-f', 'ivf', f'/tmp/crb/{n}.ivf'], stdin=subprocess.PIPE); still = None
    for f in F:
        g = cv2.resize(B.pre(f[y0:y1, x0:x1]), (W, H)); a = np.clip(g[..., 3], 0, 1); b = g[..., :3].copy(); out = b.copy(); have = a.copy()
        for sg in (2, 6, 18, 60): x = cv2.GaussianBlur(b, (0, 0), sg); y = cv2.GaussianBlur(a, (0, 0), sg); t = np.clip(y / .08, 0, 1) * (1 - have); out += x / np.maximum(y, 1e-4)[..., None] * t[..., None]; have = np.clip(have + t, 0, 1)
        P = np.zeros((H, TW, 3), np.uint8); P[:, :W] = (out * 255).clip(0, 255); P[:H // 2, W + 8:W + 8 + W // 2] = cv2.resize(a, (W // 2, H // 2), interpolation=cv2.INTER_AREA)[..., None] * 255; enc.stdin.write(P.tobytes()); still = P if still is None else still
    enc.stdin.close(); assert enc.wait() == 0
    b = open(f'/tmp/crb/{n}.ivf', 'rb').read(); p, L, D = 32, [], b''
    while p < len(b): l = struct.unpack('<I', b[p:p + 4])[0]; D += b[p + 12:p + 12 + l]; L.append(l); p += 12 + l
    assert len(L) == len(F), (len(L), len(F))
    R = dict(w=TW, h=H, fps=FPS, seg=seg, uv=[0, 0, round(W / TW, 5), 1], a=[round((W + 8) / TW, 5), 0, round((W + 8 + W // 2) / TW, 5), .5], m=[round((x0 - cx) / ppm, 4), round((r[-1] - y1) / ppm, 4), round((x1 - cx) / ppm, 4), round((r[-1] - y0) / ppm, 4)], len=L, still=base64.b64encode(cv2.imencode('.webp', still, [cv2.IMWRITE_WEBP_QUALITY, 80])[1].tobytes()).decode(), data=base64.b64encode(D).decode())
    p = f'{ROOT}/films/cr-{n}.js'; open(p, 'w').write(f"// made by tools/tex/cr_band.py; base64, do not read\nfilmIn('cr-{n}', {json.dumps(R, separators=(',', ':'))});\n")
    cv2.imwrite(f'/tmp/crb_{n}.jpg', np.hstack([B.pre(F[i])[y0:y1, x0:x1, :3] * 255 + (1 - B.pre(F[i])[y0:y1, x0:x1, 3:]) * np.array([60, 20, 45]) for i in np.linspace(0, len(F) - 1, 6).astype(int)])); print(f'{n}: {len(F)} f {TW}x{H} {os.path.getsize(p) // 1024} KB', R['m'], seg, '; '.join(info), flush=True)
if __name__ == '__main__':
    for n in sys.argv[1:] or CAST: make(n, CAST[n])
