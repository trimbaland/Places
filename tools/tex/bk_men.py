# Bangkok's men: Ollie's Grok clips (one man on flat green) -> one small VP9 film per man, written to films/bk-<name>.js.
# python3 tools/tex/bk_men.py CAST.json [name ...]     (needs ffmpeg, numpy, opencv). Without names: the whole cast. Work files in /tmp/bkm.
# BK_PRE=fa names the films fa-<name> (Farme Beach's men, tools/tex/fa_men/cast.json).
# CAST: {"nat": {"h": 1.83, "clips": {"idle": "a.mp4", "notice": "b.mp4", "leave": "c.mp4", "come": "d.mp4"}}}
#   idle    stands there; loops for ever               notice  starts from the same picture, sees you, smiles, comes back to it
#   leave   turns round and strolls off on the spot    come    strolls towards you on the spot
#   idle2 (optional) takes turns with idle. calm (just breathing) is made from the first moments of notice, stop (coming to a halt) from his first steps in come, backwards; the film's "exit" is the moment of the stride it follows.
#   "clip.mp4#0-46" = only these frames, played there and back. "go": the frame of leave where his feet start walking (until then he turns or poses on the spot).
#   "home": 0.1 = play a wait or a notice backwards to get home if its end is further than this from its start (Bruno's lifted vest). A man may lack clips: see BK_CAST.
#   "away": [from, to] limits where leave's walking stride is looked for (Dante turns back at the end of his). CLIPS=folder[:folder] says where the videos are.
#   Every clip of a man is made from ONE still, so frame 0 is the same everywhere: that is the join. "stride" (m a cycle, 1.35) sets a walker's speed.
#   "key": "grass" for a clip on lawn green. A scene needs only one clip: notice (waits, then does it) or idle (does it now and then) or come (side-on walkers).
#   "walk": [from, to] does the same for come (the first steps are often a shuffle). "mirror": 1 walks off on one good step (looked for in away) and its mirror image. "skip": {"leave": [a, b]} leaves out a stretch of a clip.
# Stand-ins from clips already in the app: "film:barman" (Trombeta's 294) and "sheet:w_finn" (Keystone's 231).
# A film's picture: colour on the left, its cut-out at half size on the right. seg = frame ranges, a keyframe at each start; ex = idle frames close enough to frame 0 to leave from.
import base64, io, json, os, re, struct, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.join(ROOT, 'tools', 'tex'))
import tb_patrons as TP
OUT = os.environ.get('BK_OUT') or os.path.join(ROOT, 'films'); PRE = os.environ.get('BK_PRE', 'bk'); TMP = '/tmp/bkm'; FPS = 24; CH = 896; os.makedirs(TMP, exist_ok=True)
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def webp(s): return cv2.imdecode(np.frombuffer(base64.b64decode(s), np.uint8), cv2.IMREAD_COLOR)
def grass(im):      # a clip shot on lawn green (Ollie's beach towels): what counts is how green a pixel is for its brightness, softened so the blades don't show
    P = im.astype(np.float32) / 255; B = cv2.GaussianBlur(P, (0, 0), 1.1); b, g, r = cv2.split(B); q = (2 * g - r - b) / np.maximum(g, .08); H, W = g.shape; A = 1 - np.clip((q - .16) / .34, 0, 1)
    n, lb, st, _ = cv2.connectedComponentsWithStats((A > .5).astype(np.uint8)); A = A * cv2.dilate((np.isin(lb, 1 + np.flatnonzero(st[1:, 4] > H * W * .004))).astype(np.uint8), np.ones((5, 5), np.uint8))
    n, lb, st, _ = cv2.connectedComponentsWithStats((A < .5).astype(np.uint8)); A = np.where(np.isin(lb, 1 + np.flatnonzero(st[1:, 4] < 40)), 1, A)      # pinholes
    ys = np.where((A > .5).any(1))[0]; top = ys[0] + .35 * (ys[-1] - ys[0]); A = np.where(np.isin(lb, [i for i in range(1, n) if st[i, 4] < 300 and st[i, 1] + st[i, 3] < top]), 1, A)      # lawn mirrored in his sunglasses
    C = P.copy(); C[..., 1] = np.minimum(P[..., 1], np.maximum((P[..., 0] + P[..., 2]) * .5, np.maximum(P[..., 0], P[..., 2]) * .9) * 1.03 + .004); sol = cv2.erode((A > .97).astype(np.uint8), np.ones((3, 3), np.uint8))
    _, lab = cv2.distanceTransformWithLabels(1 - sol, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); mp = np.zeros(lab.max() + 1, np.int64); yy, xx = np.where(sol); mp[lab[yy, xx]] = yy * W + xx
    return np.where(sol[..., None] > 0, C, C.reshape(-1, 3)[mp[lab]]), np.clip((A - .25) / .6, 0, 1)
def from_mp4(p, key=None):
    c = cv2.VideoCapture(p); fps = c.get(cv2.CAP_PROP_FPS) or FPS; F = []
    while True:
        ok, f = c.read()
        if not ok: break
        F.append(f)
    if not F: sys.exit('cannot read ' + p)
    n = round(len(F) * FPS / fps); F = [F[min(len(F) - 1, round(i * fps / FPS))] for i in range(n)]
    def one(f): C, A = (key or TP.key)(f); return (np.dstack([C, A]) * 255 + .5).clip(0, 255).astype(np.uint8)
    with ThreadPoolExecutor(4) as ex: return list(ex.map(one, F))
def from_film(k):
    s = open(f'{ROOT}/src/294_tb_patrons_data.js').read(); R = json.loads(re.search(r'r: (\{.*?\}\}), len', s)[1])[k]; L = json.loads(re.search(r'len: (\[[^\]]*\])', s)[1]); b = base64.b64decode(re.search(r" data: '([^']+)'", s)[1]); p = f'{TMP}/tb.ivf'; o = 0
    with open(p, 'wb') as f:
        f.write(b'DKIF' + struct.pack('<HH4sHHIIII', 0, 32, b'VP90', 2048, 1024, 24, 1, len(L), 0))
        for i, l in enumerate(L): f.write(struct.pack('<IQ', l, i) + b[o:o + l]); o += l
    c = cv2.VideoCapture(p); F = []; u, a = R['uv'], R['a']; box = lambda r: (round(r[0] * 2048), round(r[1] * 1024), round(r[2] * 2048), round(r[3] * 1024)); U, A = box(u), box(a)
    while True:
        ok, f = c.read()
        if not ok: break
        k3 = f[U[1]:U[3], U[0]:U[2]]; m = cv2.resize(f[A[1]:A[3], A[0]:A[2]], (k3.shape[1], k3.shape[0]), interpolation=cv2.INTER_CUBIC); F.append(np.dstack([k3, m[..., 1]]))
    fps = 124 / 60 * 10; n = round(len(F) * FPS / fps); return [F[min(len(F) - 1, int(i * fps / FPS))] for i in range(n)]
def from_sheet(k, walk):
    s = open(f'{ROOT}/src/231_kg_men_data.js').read(); M = json.loads(re.search(r'const KG_META = (\{.*?\});\n', s, re.S)[1])[k]; m = re.search(r'\n  ' + k + r': \{"c": "data:image/webp;base64,([^"]+)", "a": "data:image/webp;base64,([^"]+)"', s)
    a = webp(m[2])[..., 1]; c = cv2.resize(webp(m[1]), (a.shape[1], a.shape[0]), interpolation=cv2.INTER_CUBIC); w, h = M['cell']; F = [np.dstack([c, a])[(i // M['cols']) * h:(i // M['cols'] + 1) * h, (i % M['cols']) * w:(i % M['cols'] + 1) * w] for i in range(M['n'])]
    t = np.array(M['tm'], float); t -= t[0]
    if walk: F, t = F[:-1], t[:-1]; end = t[-1] + (t[-1] - t[-2])
    else: end = t[-1]
    out = []
    for i in range(int(end) + (0 if walk else 1)):
        j = int(np.searchsorted(t, i, 'right') - 1); j2 = (j + 1) % len(F) if walk else min(j + 1, len(F) - 1); span = (t[j + 1] if j + 1 < len(t) else end) - t[j]; u = (i - t[j]) / span if span else 0; out.append(between(F[j], F[j2], u))
    return out
def pre(f): f = f.astype(np.float32) / 255; return np.dstack([f[..., :3] * f[..., 3:], f[..., 3]])
def un(p): a = np.clip(p[..., 3:], 0, 1); return (np.dstack([np.where(a > .02, p[..., :3] / np.maximum(a, .02), p[..., :3]), a]) * 255 + .5).clip(0, 255).astype(np.uint8)
def between(a, b, t):   # moved along the flow, not dissolved; where the two directions disagree (a fast hand) the nearer frame wins
    t = float(t)
    if t < .06: return a
    if t > .94: return b
    A, B = pre(a), pre(b); g = lambda f: (cv2.cvtColor((f[..., :3] * 255).astype(np.uint8), cv2.COLOR_BGR2GRAY) * .75 + f[..., 3] * 60).astype(np.uint8); d = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); f, h = d.calc(g(A), g(B), None), d.calc(g(B), g(A), None); y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]].astype(np.float32)
    P, Q = cv2.remap(A, x - f[..., 0] * t, y - f[..., 1] * t, 1), cv2.remap(B, x - h[..., 0] * (1 - t), y - h[..., 1] * (1 - t), 1); e = cv2.GaussianBlur(np.abs(P - Q).max(2), (0, 0), 3); k = np.clip((e - .1) / .1, 0, 1)[..., None]
    return un((P * (1 - t) + Q * t) * (1 - k) + (P if t < .5 else Q) * k)
def small(F): return np.stack([cv2.resize(pre(f), (72, 144), interpolation=cv2.INTER_AREA) for f in F])
def dist(a, b): return float(np.abs(a - b).sum() / max(a[..., 3].sum(), 1))
def back(F, S, lo=.7, lim=.3):   # cut where he is nearest to where he began, and glide the last third of a second home
    n = len(F); d = [dist(S[i], S[0]) for i in range(n)]; e = min(range(int(n * lo), n), key=lambda i: d[i] - .0004 * i)
    if d[e] > lim: G = F + [F[-1]] * 12 + F[-2:0:-1]; return G, [dist(S[min(i, n - 1)] if i < n + 12 else S[max(2 * n + 10 - i, 0)], S[0]) for i in range(len(G))], d[e]     # he never comes back: hold the last picture, then play it home again
    k = min(8, e // 2); G = F[:e + 1]
    for j in range(k): t = (j + 1) / (k + 1); t = t * t * (3 - 2 * t); G[e - k + 1 + j] = between(F[e - k + 1 + j], F[0], t)
    return G, d[:e + 1], d[e]
def steady(F, h):   # Grok lets a walker drift nearer or further: hold his height, his feet and his middle where they were (slowly, so his own bob and sway stay)
    B = []
    for f in F: a = f[..., 3] > 128; r = np.where(a.sum(1) > 3)[0]; m = a[:int(r[0] + (r[-1] - r[0]) * .55)]; B.append((r[0], r[-1], float((m.sum(0) * np.arange(a.shape[1])).sum() / max(m.sum(), 1))))
    B = np.array(B, float); from scipy.ndimage import gaussian_filter1d as gs; B = np.stack([gs(B[:, i], 7, mode='nearest') for i in range(3)], 1); out = []
    for i, f in enumerate(F):
        k = h[1] / (B[i, 1] - B[i, 0]); w = min(1, i / 10); k = 1 + (k - 1) * w; M = np.float32([[k, 0, (h[2] - B[i, 2] * k) * w + (B[i, 2] * (1 - k)) * (1 - w)], [0, k, (h[0] - B[i, 1] * k) * w + (B[i, 1] * (1 - k)) * (1 - w)]]); out.append(un(cv2.warpAffine(pre(f), M, (f.shape[1], f.shape[0]), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT).clip(0, 1)))
    return out
def feet(f): a = f[..., 3] > 128; r = np.where(a.sum(1) > 3)[0]; m = a[:int(r[0] + (r[-1] - r[0]) * .55)]; return r[-1], r[-1] - r[0], float((m.sum(0) * np.arange(a.shape[1])).sum() / m.sum())
def calm(F, S):     # he only stands and breathes: the first moments of a clip, there and back at an easy pace
    n = 3
    while n < 26 and dist(S[n], S[0]) < .10: n += 1
    T = 72; return [between(F[int(u)], F[int(u) + 1], u - int(u)) for u in ((n - 1) * (.5 - .5 * np.cos(2 * np.pi * i / T)) * .999 for i in range(T))], n
def stride(S, a, b1=None, lo=20, hi=44):   # the pair of moments, one full stride (two steps) apart, that match best
    b = None
    b1 = min(b1 or 9999, len(S) - 2)
    for p in range(lo, hi):
        for s in range(a, b1 - p):
            q = sum(dist(S[s + j], S[s + j + p]) for j in (0, 1, 2)) / 3
            if b is None or q + .0008 * s < b[3]: b = (q, s, p, q + .0008 * s)     # an early one: until then he walks on the spot
    return b[:3]
def mirrored(G, a, b, k=5):     # too few steps in the clip for a whole stride: the best single step, then the same step with the legs in a mirror and everything above mid-thigh swinging back (so a bottle or a wristband stays in its own hand)
    h, w = G[0].shape[:2]; al = np.max([f[..., 3] for f in G[a:b]], 0); ys = np.where(al.max(1) > 128)[0]; y0, y1 = ys[0], ys[-1]; hip = int(y0 + .46 * (y1 - y0)), int(y0 + .56 * (y1 - y0))
    cx = float(np.median([(lambda m: (m.sum(0) * np.arange(w)).sum() / max(m.sum(), 1))(f[hip[0]:hip[1], :, 3] / 255.) for f in G[a:b]]))
    a = max(a, k); R = G[a - k:b]; X = [un(cv2.warpAffine(pre(f), np.float32([[-1, 0, 2 * cx], [0, 1, 0]]), (w, h)).clip(0, 1)) for f in R]; lg = int(144 * hip[1] / h); S, T = small(R)[:, lg:], small(X)[:, lg:]
    e, s, p = min((sum(dist(S[i + p + j], T[i + j]) for j in (0, 1, 2)) / 3, i, p) for p in range(13, 23) for i in range(k, len(R) - p - 2)); L = []
    m = np.clip((np.arange(h) - (y0 + .57 * (y1 - y0))) / (.05 * (y1 - y0)), 0, 1)[:, None, None]; m = m * m * (3 - 2 * m)
    def ease(A, B):
        H = A[s:s + p]
        for j in range(k): t = (j + 1) / (k + 1); H[p - k + j] = between(H[p - k + j], B[s - k + j], t * t * (3 - 2 * t))
        return H
    one, two = ease(R, X), ease(X, R); up = R[s:s + p + 1]
    ys = np.arange(h); f = lambda t: int(y0 + t * (y1 - y0)); xx, yy = np.meshgrid(np.arange(w, dtype=np.float32), ys.astype(np.float32)); fall = np.clip((f(.8) - ys) / (f(.8) - f(.62)), 0, 1); fall = (fall * fall * (3 - 2 * fall))[:, None]
    def span(q):      # the thighs' outer edges at the seam, hands left out
        g = q[f(.585):f(.605), :, 3].mean(0) > .5; i = int(cx); L = [j for j in range(w) if g[j] and abs(j - cx) < .13 * (y1 - y0)]; return (L[0], L[-1]) if L else (cx - 1, cx + 1)
    E = []
    for u, l in zip(up[:p] + up[:0:-1], one + two): E.append((*span(pre(u)), *span(pre(l))))
    E = np.array(E, np.float32); E = np.stack([cv2.GaussianBlur(np.tile(E[:, i], 3).reshape(1, -1), (0, 0), 1)[0][len(E):2 * len(E)] for i in range(4)], 1); O = []
    for (a0, a1, b0, b1), u, l in zip(E, up[:p] + up[:0:-1], one + two):     # the legs' tops stretched onto the hips they hang from
        t = (xx - a0) / max(a1 - a0, 1); l = cv2.remap(pre(l), (xx + fall * (b0 + t * (b1 - b0) - xx)).astype(np.float32), yy, cv2.INTER_LINEAR); O.append(un(pre(u) * (1 - m) + l * m))
    return O, a - k + s, 2 * p, e
def loop(G, s, p, k=6):     # one stride, its last quarter second glided onto the frames that led up to its first
    L = G[s:s + p]
    for j in range(k): t = (j + 1) / (k + 1); L[p - k + j] = between(L[p - k + j], G[s - k + j], t * t * (3 - 2 * t))
    return L
def depop(F, tag):      # Grok sometimes freezes for a few frames and then jumps: spread the jump over six frames. A real cut can't be mended: use '#from-to' to stay on one side of it
    d = np.array([0] + [float(np.abs(cv2.resize(pre(F[i]), (90, 160)) - cv2.resize(pre(F[i - 1]), (90, 160))).mean()) for i in range(1, len(F))]) * 1000
    for i in range(6, len(F) - 6):
        m = np.median(np.r_[d[i - 6:i], d[i + 1:i + 7]])
        if d[i] > 4 and d[i] > 2.6 * m and d[i] == d[i - 5:i + 6].max():
            print(f'  {tag}: a jump at {i} ({d[i]:.1f} against {m:.1f})', flush=True); A, B = F[i - 4], F[i + 3]
            for j in range(1, 7): F[i - 4 + j] = between(A, B, j / 7)
    return F
def settle(G, S, s, p, k=7):    # coming to a halt: from the moment of the stride that looks most like one of his first steps, glide onto that step and play it back to standing
    b = min(((dist(S[s + j], S[i]) + .002 * i, j, i) for j in range(p) for i in range(12, min(s, 60))), key=lambda t: t[0]); _, j, i = b; T = []
    for a in range(k): t = (a + 1) / (k + 1); T.append(between(G[s + (j + a) % p], G[max(i - a, 0)], t * t * (3 - 2 * t)))
    return T + G[max(i - k, 0)::-1], j, dist(S[s + j], S[i])
def skip(F, a, b, k=7):     # leave out a stretch where he fidgets: the best-matching pair near its ends, glided together
    S = small(F[a - 5:a + 6]); T = small(F[b - 10:b + 11]); e, i, j = min((dist(x, y), i, j) for i, x in enumerate(S) for j, y in enumerate(T)); A, B = a - 5 + i, b - 10 + j
    G = [between(F[A], F[B], (lambda t: t * t * (3 - 2 * t))((q + 1) / (k + 1))) for q in range(k)]; return F[:A + 1] + G + F[B:], A, B, e
def unhurry(G, S):      # a turn so quick it looks like a glitch gets twice the frames
    out, idx = [], []
    for i in range(len(G)):
        idx.append(len(out)); out.append(G[i])
        if i + 1 < len(G) and dist(S[i], S[i + 1]) > .16: out.append(between(G[i], G[i + 1], .5))
    return out, lambda f: idx[min(f, len(idx) - 1)]
def find(p, dirs): return next((q for q in [p] + [os.path.join(d, p) for d in dirs.split(':')] if os.path.isfile(q)), p)
def make(n, c):
    segs, F, info = {}, [], []
    def add(k, G): segs[k] = [len(F), len(F) + len(G)]; F.extend(G)
    ex = None; per = {}; src = {}; ext = {}; done = set()
    if os.environ.get('BK_ONLY'): c = dict(c, clips={k: v for k, v in c['clips'].items() if k in os.environ['BK_ONLY'].split(',')})      # a quick look at some of his clips (use with BK_OUT)
    for k, p in c['clips'].items():
        w = k in ('come', 'leave'); p, _, cut = p.partition('#'); src[k] = from_film(p[5:]) if p.startswith('film:') else from_sheet(p[6:], w) if p.startswith('sheet:') else depop(from_mp4(find(p, c['_dir']), grass if c.get('key') == 'grass' else None), f'{n} {k}')
        if cut: a, b = map(int, cut.split('-')); src[k] = src[k][a:b]
        if k in c.get('skip', {}) and c.get('even'): src[k] = steady(src[k], feet(src[k][0])); done.add(k)      # "even": hold his size before the cut as well, for a clip in which he drifts
        if k in c.get('skip', {}): src[k], a, b, e = skip(src[k], *c['skip'][k]); info.append(f'{k}: {a} to {b} left out, join {e:.3f}')
    h0, w0 = next(iter(src.values()))[0].shape[:2]
    for k, G in src.items():
        if G[0].shape[:2] != (h0, w0): G = [cv2.resize(f, (w0, h0), interpolation=cv2.INTER_AREA) for f in G]
        part = '#' in c['clips'][k]; isheet = c['clips'][k].startswith(('film:', 'sheet:'))
        if not isheet:
            if k in ('come', 'leave') and k not in done: G = steady(G, feet(G[0]))
        S = small(G)
        if k == 'notice' and not isheet: C, n0 = calm(G, S); add('calm', C); info.append(f'calm from {n0} f')
        if k == 'come' and isheet: add('come', G); per['come'] = len(G)
        elif k == 'come': q, s, p = stride(S, *(c.get('walk') or [24])); add('come', loop(G, s, p)); T, j, e = settle(G, S, s, p); add('stop', T); per['come'] = p; info.append(f'come from {s}, stride {p} f, join {q:.3f}; halts from {j} in {len(T)} f, join {e:.3f}'); ext['exit'] = j
        elif k == 'leave':
            if c.get('mirror'): L, s, p, q = mirrored(G, *c['away'])
            else: q, s, p = stride(S, *(c.get('away') or [int(len(S) * .3)])); L = loop(G, s, p)
            T, at = unhurry(G[:s], S); add('leave', T); add('away', L); per['away'] = p; ext['go'] = at(c.get('go', 40)); info.append(f'leave: turns for {s} f, stride {p} f, join {q:.3f}')
        else:
            G, d, e = back(G, S, lim=-1 if part else c.get('home', .3)); info.append(f'{k} {len(G)} f, join {e:.3f}')
            if k == 'idle': ex = [i for i, v in enumerate(d) if i % 4 == 0 and v < max(.07, d[-1] * 1.3)]
            add(k, G)
    if 'calm' not in segs and not any(p.startswith(('film:', 'sheet:')) for p in c['clips'].values()):      # no notice clip: breathe on the stillest start he has
        C, n0, k = max(((*calm(G, small(G[:40])), k) for k, G in src.items()), key=lambda t: t[1]); add('calm', C); info.append(f'calm from {k}, {n0} f')
    if 'idle' not in segs and 'calm' not in segs and 'notice' in segs: add('idle', [F[segs['notice'][0]]] * 2)     # nothing but the notice: he waits on its first picture
    A = np.max([f[..., 3] for f in F[::3]], 0) > 90; ys, xs = np.where(A); x0, x1, y0, y1 = max(xs.min() - 6, 0), min(xs.max() + 7, w0), max(ys.min() - 6, 0), min(ys.max() + 6, h0)
    f0 = F[0][..., 3] > 128; r = np.where(f0.sum(1) > 3)[0]; cx = np.where(f0.any(0))[0]; cx = (cx.min() + cx.max()) / 2; ppm = (r[-1] - r[0]) / c['h']; sc = min(1, CH / (y1 - y0)); W = int(np.ceil((x1 - x0) * sc / 16) * 16); H = int(np.ceil((y1 - y0) * sc / 16) * 16); TW = W + W // 2 + 16
    TW += TW % 16; enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{TW}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', str(c.get('crf', 38)), '-cpu-used', '3', '-row-mt', '1', '-threads', '2', '-g', '9999', '-force_key_frames', '+'.join(f'eq(n,{a})' for a, _ in segs.values()).join(('expr:', '')),
        '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-f', 'ivf', f'{TMP}/{n}.ivf'], stdin=subprocess.PIPE)
    still = None
    for f in F:
        g = pre(f[y0:y1, x0:x1]); g = cv2.resize(g, (W, H), interpolation=cv2.INTER_AREA if sc < 1 else cv2.INTER_LINEAR); a = np.clip(g[..., 3], 0, 1); b = g[..., :3].copy(); w = a.copy(); out = b.copy(); have = a.copy()
        for sg in (2, 6, 18, 60): x = cv2.GaussianBlur(b, (0, 0), sg); y = cv2.GaussianBlur(w, (0, 0), sg); t = np.clip(y / .08, 0, 1) * (1 - have); out += x / np.maximum(y, 1e-4)[..., None] * t[..., None]; have = np.clip(have + t, 0, 1)   # his own colours carried past his outline
        P = np.zeros((H, TW, 3), np.uint8); P[:, :W] = (out * 255).clip(0, 255); m = cv2.resize(a, (W // 2, H // 2), interpolation=cv2.INTER_AREA); P[:H // 2, W + 8:W + 8 + W // 2] = (m[..., None] * 255); enc.stdin.write(P.tobytes()); still = P if still is None else still
    enc.stdin.close(); assert enc.wait() == 0
    b = open(f'{TMP}/{n}.ivf', 'rb').read(); p, L, D = 32, [], b''
    while p < len(b): l = struct.unpack('<I', b[p:p + 4])[0]; D += b[p + 12:p + 12 + l]; L.append(l); p += 12 + l
    assert len(L) == len(F), (len(L), len(F)); st = cv2.imencode('.webp', still, [cv2.IMWRITE_WEBP_QUALITY, 72])[1].tobytes()
    exc = [i for i in list(range(0, 12, 3)) + list(range(60, 72, 3))]
    R = dict(w=TW, h=H, fps=FPS, seg=segs, ex=ex or [0], exc=exc, **ext, v={k: round(c.get('stride', 1.35) * FPS / p, 3) for k, p in per.items()}, uv=[0, 0, round(W / TW, 5), 1], a=[round((W + 8) / TW, 5), 0, round((W + 8 + W // 2) / TW, 5), .5],
        m=[round((x0 - cx) / ppm, 4), round((r[-1] - y1) / ppm, 4), round((x1 - cx) / ppm, 4), round((r[-1] - y0) / ppm, 4)], len=L, still=base64.b64encode(st).decode(), data=base64.b64encode(D).decode())
    cv2.imwrite(f'{TMP}/{n}_check.jpg', np.hstack([cv2.resize(pre(F[i])[..., :3] * 255 + (1 - pre(F[i])[..., 3:]) * np.array([60, 20, 45]), None, fx=420 / h0, fy=420 / h0) for i in np.linspace(0, len(F) - 1, 10).astype(int)]))
    print(f'{n}: {len(F)} frames {TW}x{H}, {len(D) // 1024} KB;', '; '.join(info), flush=True); return R
if __name__ == '__main__':
    J = json.load(open(sys.argv[1])); names = sys.argv[2:] or list(J)
    from concurrent.futures import ProcessPoolExecutor
    cv2.setNumThreads(1)
    for n in names: J[n]['_dir'] = os.environ.get('CLIPS') or os.path.dirname(os.path.abspath(sys.argv[1]))
    def put(n, R): n = f'{PRE}-{n}'; p = f'{OUT}/{n}.js'; open(p, 'w').write(f"// made by tools/tex/bk_men.py; base64, do not read\nfilmIn('{n}', {json.dumps(R, separators=(',', ':'))});\n"); print('wrote', p, os.path.getsize(p) // 1024, 'KB', flush=True)
    from concurrent.futures import as_completed
    with ProcessPoolExecutor(3) as ex:      # each man is written as soon as he is done; one that fails doesn't stop the others
        Q = {ex.submit(make, n, J[n]): n for n in names}
        for f in as_completed(Q):
            try: put(Q[f], f.result())
            except Exception as e: print(Q[f], 'FAILED', repr(e), flush=True)
