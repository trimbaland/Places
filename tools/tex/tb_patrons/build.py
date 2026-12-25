# Trombeta Bath's patrons: Ollie's six Grok clips -> one VP9 film (colour on top, cut-out mask at half size underneath) that runs on the show's beat clock.
# 1. python3 key.py  (keys every clip into /tmp/cl/<name>.npy)   2. python3 build.py  (writes src/294_tb_patrons_data.js)
# T: each man's film as [beat, source frame] points, 32 beats round (8 bars; beat 0 is where the drop lands). Dancers' weight shifts (found from their hips) sit on whole beats.
import cv2, numpy as np, json, base64, struct, subprocess, sys, os
FPB, BEATS = 10, 32; N = FPB * BEATS; W, HH = 2048, 1024
C = [14, 21, 30, 40, 48, 57, 67, 77, 84, 92, 101]; B = [15, 29, 38, 48, 58]
def walk(P, path, b0): return [[b0 + i, P[k]] for i, k in enumerate(path)]
T = {
 'curls': walk(C, list(range(0, 11)) + list(range(9, 1, -1)) + list(range(3, 9)) + list(range(7, -1, -1)), 0),
 'bear': [[0, 84], [1, 92], [2, 85], [3, 93], [4, 86], [5, 98], [7, 122], [8, 15]] + walk(B, [1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4, 3, 4], 9) + [[32, 84]],
 'pair': [[0, 47], [8, 107], [16, 47], [24, 107], [32, 47]],
 'glass': [[0, 0], [7, 80], [12, 62], [17, 84], [22, 62], [24, 84], [29.5, 144], [32, 144]],
 'barman': [[0, 0], [2, 18], [6, 64], [10, 18], [14, 64], [21, 144], [23.75, 127], [26.5, 144], [29.25, 127], [32, 144]],
 'dj': [[0, 0], [12, 144], [14, 134], [16, 144], [28, 0], [30, 9], [32, 0]]}
ROLL = {'glass': 6, 'barman': 11, 'dj': 3}     # so nobody winks, sips and grins in unison
CUT = {'bear': (7, 8)}                          # between these beats the frame number jumps: a straight blend of two standing poses
HM = {'dj': 1.80, 'barman': 1.83, 'curls': 1.78, 'bear': 1.82, 'glass': 1.86, 'pair': 1.84}; O = ['curls', 'bear', 'pair', 'glass', 'barman', 'dj']
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); YY, XX = np.mgrid[0:752, 0:416].astype(np.float32)
def pm(f): f = f.astype(np.float32) / 255; return np.dstack([f[..., :3] * f[..., 3:], f[..., 3]])
def grey(f): return (cv2.cvtColor((f[..., :3] * 255).astype(np.uint8), cv2.COLOR_BGR2GRAY) * .75 + f[..., 3] * 60).astype(np.uint8)
def between(a, b, t):   # motion-compensated in-between; where the two directions disagree (a fast hand) it takes the nearer frame
    if t < .06: return a
    if t > .94: return b
    ga, gb = grey(a), grey(b); f, g = dis.calc(ga, gb, None), dis.calc(gb, ga, None)
    A = cv2.remap(a, XX - f[..., 0] * t, YY - f[..., 1] * t, cv2.INTER_LINEAR); Bm = cv2.remap(b, XX - g[..., 0] * (1 - t), YY - g[..., 1] * (1 - t), cv2.INTER_LINEAR)
    e = cv2.GaussianBlur(np.abs(A - Bm).max(2), (0, 0), 3); k = np.clip((e - .10) / .10, 0, 1)[..., None]; near = A if t < .5 else Bm
    return (A * (1 - t) + Bm * t) * (1 - k) + near * k
def clip(n):
    F = np.load(f'/tmp/cl/{n}.npy', mmap_mode='r'); P = np.array(T[n], float); out = np.lib.format.open_memmap(f'/tmp/cl/o_{n}.npy', 'w+', np.uint8, (N, 752, 416, 4)); u8 = lambda f: (np.clip(f, 0, 1) * 255 + .5).astype(np.uint8)   # premultiplied, on disk
    for i in range(N):
        b = ((i / FPB) - ROLL.get(n, 0)) % BEATS; c = CUT.get(n)
        if c and c[0] < b < c[1]: k = (b - c[0]) / (c[1] - c[0]); k = k * k * (3 - 2 * k); lo, hi = P[np.searchsorted(P[:, 0], c[0])][1], P[np.searchsorted(P[:, 0], c[1])][1]; out[i] = u8(between(pm(F[int(lo)]), pm(F[int(hi)]), k)); continue
        f = float(np.interp(b, P[:, 0], P[:, 1])); i0 = min(int(f), 143); out[i] = u8(between(pm(F[i0]), pm(F[i0 + 1]), f - i0))
    a = np.zeros((752, 416), bool)
    for i in range(N): a |= out[i, ..., 3] > 90
    ys, xs = np.where(a); st = np.load(f'/tmp/cl/{n}.npy', mmap_mode='r')[0, ..., 3] > 128; sy, sx = np.where(st)
    return out, (max(xs.min() - 4, 0), max(ys.min() - 4, 0), min(xs.max() + 5, 416), min(ys.max() + 4, 752)), (sy.min(), sy.max(), (sx.min() + sx.max()) / 2)
if __name__ == '__main__':
    cv2.setNumThreads(2); K = {n: clip(n) for n in O}; G = 18; tw = sum(K[n][1][2] - K[n][1][0] for n in O); th = max(K[n][1][3] - K[n][1][1] for n in O)
    s = min((W - G * (len(O) + 1)) / tw, (HH - 3 * G) / (th * 1.5)); Hc = int(th * s); yA = 2 * G + Hc; x = G; R = {}; pl = {}
    for n in O:
        x0, y0, x1, y1 = K[n][1]; w, h = int((x1 - x0) * s) // 2 * 2, int((y1 - y0) * s) // 2 * 2; m = HM[n] / (K[n][2][1] - K[n][2][0])   # metres per source pixel
        pl[n] = (x, w, h); R[n] = {'uv': [x / W, G / HH, (x + w) / W, (G + h) / HH], 'a': [x / 2 / W, yA / HH, (x + w) / 2 / W, (yA + h / 2) / HH], 'm': [round((x0 - K[n][2][2]) * m, 4), round((K[n][2][1] - y1) * m, 4), round((x1 - K[n][2][2]) * m, 4), round((K[n][2][1] - y0) * m, 4)]}; x += w // 2 * 2 + G
    print('scale %.3f' % s, 'right edge', x, 'mask ends', yA + Hc // 2, {n: K[n][1] for n in O})
    raw = '/tmp/cl/film.y4m'; p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{HH}', '-r', '24', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', raw], stdin=subprocess.PIPE)
    for i in range(N):
        A = np.zeros((HH, W, 3), np.uint8); A[:yA - G // 2] = (52, 68, 104)
        for n in O:
            x0, y0, x1, y1 = K[n][1]; X, w, h = pl[n]; f = K[n][0][i, y0:y1, x0:x1].astype(np.float32) / 255; f = cv2.resize(f, (w, h), interpolation=cv2.INTER_AREA); a = f[..., 3]
            q = cv2.copyMakeBorder(f, 8, 8, 8, 8, cv2.BORDER_CONSTANT); acc = q.copy()       # colour bled a few pixels past the outline, then the flat ground (cheap to code)
            for sg in (1.5, 4): bl = cv2.GaussianBlur(q, (0, 0), sg); acc += bl * np.clip(1 - acc[..., 3:], 0, 1)
            k = np.clip(acc[..., 3:], 0, 1); c = acc[..., :3] / np.maximum(acc[..., 3:], 1e-3); g = np.array([52, 68, 104], np.float32) / 255; c = c * np.clip(k * 1.6, 0, 1) + g * (1 - np.clip(k * 1.6, 0, 1))
            A[G - 8:G + h + 8, X - 8:X + w + 8] = (np.clip(c, 0, 1) * 255 + .5).astype(np.uint8)
            am = cv2.resize(a, (w // 2, h // 2), interpolation=cv2.INTER_AREA); A[yA:yA + h // 2, X // 2:X // 2 + w // 2] = (np.clip(am, 0, 1)[..., None] * 255 + .5).astype(np.uint8)
        p.stdin.write(A.tobytes());
        if i in (0, 50, 165): cv2.imwrite(f'/tmp/cl/film{i}.png', A)
    p.stdin.close(); p.wait(); json.dump(R, open('/tmp/cl/rects.json', 'w'))
