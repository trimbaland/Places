"""Baked light v2, step 2: simulate the light of an exported place and write its data module.
usage: python3 tools/bake2/bake.py PLACE SCENEDIR [--fast] [--preview]   -> src/<NNN>_<place>_bake_data.js   (numbers: build.py BAKE_N)
See docs/BAKED_LIGHT.md for what each channel means."""
import base64, ctypes, io, json, os, pathlib, re, subprocess, sys, time, zlib
import numpy as np, cv2
from PIL import Image
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parents[1]; PLACE, SD = sys.argv[1], pathlib.Path(sys.argv[2]); FAST = '--fast' in sys.argv
PROF = json.load(open(HERE / 'places.json')).get(PLACE, {}); J = json.load(open(SD / 'scene.json')); BIN = np.memmap(SD / 'scene.bin', np.uint8, 'r'); T0 = time.time()
def arr(ref, dt): n = np.dtype(dt).itemsize; return np.frombuffer(BIN[ref[0]:ref[0] + ref[1] * n].tobytes(), dt)
so = pathlib.Path('/tmp/baker.so'); src = HERE / 'baker.cpp'
if not so.exists() or so.stat().st_mtime < src.stat().st_mtime: subprocess.check_call(['g++', '-O3', '-march=native', '-ffast-math', '-fopenmp', '-shared', '-fPIC', '-o', str(so), str(src)])
C = ctypes.CDLL(str(so)); ptr = lambda a: a.ctypes.data_as(ctypes.c_void_p); F = lambda a: np.ascontiguousarray(a, np.float32); fl = ctypes.c_float
def log(*a): print(f'  [{time.time() - T0:5.0f} s]', *a, flush=True)
# ---------- the scene ----------
nt = J['ctx']['nt']; ctxp = F(arr(J['ctx']['p'], '<f4')); ctxa = F(arr(J['ctx']['a'], '<f4')); C.build(nt, ptr(ctxp), ptr(ctxa)); eyes = np.array(J['eyes'] + J['walk'], np.float32).reshape(-1, 3); mainE = np.array(J['eyes'], np.float32).reshape(-1, 3); log('built', nt, 'triangles')
R = J['receivers']; G = []
for r in R: G.append({'p': arr(r['p'], '<f4').reshape(-1, 3), 'n': arr(r['n'], '<f4').reshape(-1, 3), 'i': arr(r['i'], '<u4').reshape(-1, 3).astype(np.int64), 'uv': arr(r['uv'], '<f4').reshape(-1, 2).copy(), 'cid': arr(r['cid'], '<u2').astype(int), 'charts': arr(r['charts'], '<f4').reshape(-1, 9), 'cr': arr(r['crect'], '<f4').reshape(-1, 6)})
def deye(P, E=mainE):
    d = np.full(len(P), 1e9, np.float32)
    for e in E: d = np.minimum(d, ((P - e) ** 2).sum(1))
    return np.sqrt(d)
lob = lambda v, e0, e1: (lambda t: t * t * (3 - 2 * t))(np.clip((v - e0) / (e1 - e0), 0, 1))
# ---------- lamps (the five that matter most) and three directions of the sun ----------
lamps = [l for l in J['lights'] if l['k'] not in PROF.get('dynamic', []) and l['d'] > 0]; sel = []
near = np.concatenate([g['p'][::7] for g in G]); near = near[deye(near) < J['near']]
for l in lamps: q = np.array(l['pos']); d = np.sqrt(((near - q) ** 2).sum(1)); l['pow'] = float((np.clip(1 - d / l['d'], 0, 1) ** 2).sum() * l['mult'])
lamps = sorted(lamps, key=lambda l: -l['pow'])[:5]; lamps = [l for l in lamps if l['pow'] > 0]
S = np.array(J['suns']); up = S[S[:, 1] > 1.5]; ss = J['sunset']; h0 = J['hour0']; suns = []
if len(up) and not PROF.get('nosun'):
    lo = PROF.get('sunFrom', min(max(up[0, 0] + .5, min(h0, ss - 2.5)), ss - 1.5)); keys = PROF.get('sunHours') or [lo, (lo + ss - .45) / 2, ss - .45]
    for h in keys:
        if h > up[-1, 0] + .3 or h < up[0, 0] - .3: continue
        i = np.searchsorted(S[:, 0], h); i = min(max(i, 1), len(S) - 1); w = (h - S[i - 1, 0]) / .25; d = S[i - 1, 2:5] * (1 - w) + S[i, 2:5] * w; suns.append({'h': round(float(h), 2), 'd': (d / np.linalg.norm(d)).tolist()})
    if len(suns) > 1: g_ = max(np.arccos(np.clip(np.dot(suns[i]['d'], suns[i + 1]['d']), -1, 1)) for i in range(len(suns) - 1)); WS = float(np.clip(g_ * 1.02, .3, .95))
    else: WS = .6
nl, ns = len(lamps), len(suns); cnt = np.array([min(24, len(l['at'])) for l in lamps] or [0], np.int32); at = F([p for l in lamps for p in l['at'][:24]] or [[0, 0, 0]]); rng = F([l['d'] for l in lamps] or [0]); rad = F([PROF.get('bulb', .07)] * max(nl, 1)); sd = F([s['d'] for s in suns] or [[0, 1, 0]])
C.clearance(fl(PROF.get('clear', .14))); C.lights(nl, ptr(cnt), ptr(at), ptr(rng), ptr(rad), ns, ptr(sd), fl(PROF.get('ground', .22)), fl(1)); log('lamps', [(l['k'], len(l['at'])) for l in lamps], 'suns', [s['h'] for s in suns])
NC = C.cells(len(mainE), ptr(F(mainE)), fl(PROF.get('cell', .25)), fl(J['near'] + 5), 8, 32 if FAST else 72, 4); log('cache', NC, 'cells')
def gather(P, N, ds, rays, lr, seed=1):
    n = len(P); oT = np.zeros((n, 3), np.float32); oA = np.zeros(n, np.float32); oL = np.zeros((n, max(nl, 1)), np.float32); oU = oL.copy(); oI = oL.copy(); oS = np.zeros((n, max(ns, 1), 3), np.float32); oB = np.zeros(n, np.float32); oD = np.zeros(n, np.float32)
    if n: P, N, ds = F(P), F(N), np.ascontiguousarray(ds, np.uint8); C.gather(n, ptr(P), ptr(N), ptr(ds), rays, lr, seed, ptr(oT), ptr(oA), ptr(oL), ptr(oI), ptr(oU), ptr(oS), ptr(oB), ptr(oD))
    return oT, oA, oL, oI, oU, oS, oB, oD
# ---------- the lightmap page: a rectangle per chart ----------
ch = []; PAD = 2
for ri, (r, g) in enumerate(zip(R, G)):
    for c in range(len(g['charts'])):
        o, u, v = g['charts'][c, :3], g['charts'][c, 3:6], g['charts'][c, 6:9]; w, h, *nn, ar = g['cr'][c]; k = np.stack(np.meshgrid(np.linspace(0, w, 9), np.linspace(0, h, 9)), -1).reshape(-1, 2); q = o + k[:, :1] * u + k[:, 1:] * v; d = float(deye(q).min())
        ch.append({'r': ri, 'c': c, 'o': o, 'u': u, 'v': v, 'w': w, 'h': h, 'n': np.array(nn), 'd': d, 't': (.013 if ar < 1.6 else .022) * float(np.clip(d / 2.2, 1, 9))})
# which charts can be seen at all from the viewpoints and the walkable floor (up to 300 points each): the hidden ones get next to nothing
if ch:
    q, qn, qi = [], [], []
    for i, c in enumerate(ch): m = int(np.clip(np.ceil(np.sqrt(c['w'] * c['h']) / .22), 5, 17)); k = (np.stack(np.meshgrid(np.arange(m), np.arange(m)), -1).reshape(-1, 2) + .5) / m; q.append(c['o'] + k[:, :1] * c['w'] * c['u'] + k[:, 1:] * c['h'] * c['v']); qn.append(np.tile(c['n'], (m * m, 1))); qi.append(np.full(m * m, i))
    q, qn, qi = F(np.concatenate(q)), F(np.concatenate(qn)), np.concatenate(qi); o_ = np.zeros(len(q), np.uint8); C.seen(len(q), ptr(q), ptr(qn), len(eyes), ptr(F(eyes)), ptr(o_)); vf = np.bincount(qi, o_, len(ch)) / np.bincount(qi, minlength=len(ch))
    for c, v_ in zip(ch, vf): c['vis'] = float(v_)
def pack(k, W):
    it = []
    for c in ch: tx = c['t'] * k * (1 if c['vis'] > .02 else 12 if c['vis'] == 0 else 2); a = int(np.clip(np.ceil(c['w'] / tx) + 1, 3, 1000)); b = int(np.clip(np.ceil(c['h'] / tx) + 1, 3, 1000)); it.append((a, b, c))
    it.sort(key=lambda q: -q[1]); x = y = sh = 0
    for a, b, c in it:
        if x + a + PAD * 2 > W: x = 0; y += sh; sh = 0
        c['x'], c['y'], c['a'], c['b'] = x + PAD, y + PAD, a, b; x += a + PAD * 2; sh = max(sh, b + PAD * 2)
    return y + sh
MW = PROF.get('page', 1024); k = .55; MH = MW   # a page of 1024 x 1024, or twice as tall where a place has more to look at (4 maps of 8 MB at most)
while pack(k, MW) > MH and k < 12:
    k *= 1.05
    if k > 1.25 and MH == MW and not PROF.get('small'): MH = 2 * MW; k = .8
H = pack(k, MW); H = (H + 7) // 8 * 8 if ch else 8; W = MW if ch else 8; log(len(ch), 'charts,', f'{sum(c["w"] * c["h"] for c in ch):.0f} m2 ({sum(c["w"] * c["h"] for c in ch if c["vis"] > .02):.0f} seen), page {W}x{H}, texel {.022 * k * 100:.1f} cm near')
# ---------- samples: every texel of every chart, every near vertex ----------
mask = np.zeros((H, W), np.uint8); own = np.full((H, W), -1, np.int32); TP = np.zeros((H, W, 3), np.float32); TN = np.zeros((H, W, 3), np.float32); TD = np.zeros((H, W), np.uint8)
by = {(c['r'], c['c']): i for i, c in enumerate(ch)}
for ri, (r, g) in enumerate(zip(R, G)):
    if not len(g['charts']): continue
    for c in range(len(g['charts'])): q = ch[by[(ri, c)]]; q['tri'] = []
    tc = g['cid'][g['i'][:, 0]]
    for t in np.nonzero(tc)[0]: q = ch[by[(ri, tc[t] - 1)]]; q['tri'].append(np.concatenate([g['uv'][g['i'][t]], ((g['p'][g['i'][t]] - q['o']) @ q['n'])[:, None]], 1))   # u, v on the chart and the real surface's height off its plane
    for c in range(len(g['charts'])):
        q = ch[by[(ri, c)]]; sx, sy = (q['a'] - 1) / q['w'], (q['b'] - 1) / q['h']; q['sx'], q['sy'] = sx, sy; m = np.zeros((q['b'], q['a']), np.uint8); tr = np.array(q['tri']); P = (tr[..., :2] * [sx, sy] * 16).round().astype(np.int32); idm = np.zeros((q['b'], q['a']), np.int32)
        for t in range(len(P)): cv2.polylines(idm, [P[t].reshape(-1, 1, 2)], True, t + 1, 1, cv2.LINE_8, 4)
        for t in range(len(P)): cv2.fillConvexPoly(idm, P[t].reshape(-1, 1, 2), t + 1, cv2.LINE_8, 4)
        m[:] = idm > 0; ys, xs = np.mgrid[0:q['b'], 0:q['a']]; hgt = np.zeros(m.shape)
        if np.abs(tr[..., 2]).max() > 4e-4:
            A_3 = np.concatenate([tr[..., :2], np.ones((len(tr), 3, 1))], -1); good_ = np.abs(np.linalg.det(A_3)) > 1e-7; co = np.zeros((len(tr), 3)); co[good_] = np.linalg.solve(A_3[good_], tr[good_][..., 2:])[..., 0]; k_ = np.maximum(idm - 1, 0); hgt = np.clip(co[k_, 0] * xs / sx + co[k_, 1] * ys / sy + co[k_, 2], tr[..., 2].min(), tr[..., 2].max()) * m
        pos = hgt[..., None] * q['n'] + q['o'] + (np.clip(xs / sx, .004, q['w'] - .004))[..., None] * q['u'] + (np.clip(ys / sy, .004, q['h'] - .004))[..., None] * q['v']; sl = np.s_[q['y']:q['y'] + q['b'], q['x']:q['x'] + q['a']]; mask[sl] = m; own[sl] = by[(ri, c)]; TP[sl] = pos; TN[sl] = q['n']; TD[sl] = r['ds']
ti = np.nonzero(mask); tP, tN, tD = TP[ti], TN[ti], TD[ti]; sv = np.zeros(len(tP), np.uint8)
if len(tP): C.seen(len(tP), ptr(F(tP)), ptr(F(tN)), len(eyes), ptr(F(eyes)), ptr(sv))
vP, vN, vD, vR, vI = [], [], [], [], []
for ri, (r, g) in enumerate(zip(R, G)):
    n = len(g['p']); cen = g['p'][g['i']].mean(1); s = np.zeros((n, 3)); w = np.zeros(n)
    for k3 in range(3): np.add.at(s, g['i'][:, k3], cen); np.add.at(w, g['i'][:, k3], 1)
    c = s / np.maximum(w, 1)[:, None] - g['p']; l = np.linalg.norm(c, axis=1, keepdims=True); g['q'] = g['p'] + c * np.minimum(.16, .035 / np.maximum(l, 1e-6)); isv = g['cid'] == 0; nr = isv & ((deye(g['p']) < J['near'] + 2.5) | np.any([np.all((g['p'] > np.array(b['a']) - .4) & (g['p'] < np.array(b['b']) + .4), 1) for b in J['rooms']] or [np.zeros(n, bool)], axis=0)); g['nr'] = nr
    k4 = np.nonzero(nr)[0]; vP.append(g['q'][k4]); vN.append(g['n'][k4]); vD.append(np.full(len(k4), r['ds'])); vR.append(np.full(len(k4), ri)); vI.append(k4)
# more samples across the bigger vertex-lit triangles (their middle and near each corner): the corner values are then fitted to all of them, so a contact shadow
# no wider than a finger is not stretched over the whole triangle, and one odd corner can't stain it
XS = []; lim = PROF.get('fitEdge', .10)
while True:
    XS = []
    for ri, (r, g) in enumerate(zip(R, G)):
        I_ = g['i']; use = ((g['cid'][I_] == 0) & g['nr'][I_]).all(1); a_, b_, c_ = g['p'][I_[:, 0]], g['p'][I_[:, 1]], g['p'][I_[:, 2]]; le = np.maximum(np.maximum(np.linalg.norm(a_ - b_, axis=1), np.linalg.norm(b_ - c_, axis=1)), np.linalg.norm(c_ - a_, axis=1)); ar_ = np.linalg.norm(np.cross(b_ - a_, c_ - a_), axis=1) / 2; t_ = np.nonzero(use & (le > lim) & (ar_ > .12 * lim * lim) & (deye(g['p'][I_].mean(1)) < J['near'] + 2))[0]; XS.append((t_, ar_))
    if sum(len(x[0]) for x in XS) * 4 <= PROF.get('fitMax', 170000): break
    lim *= 1.2
BA = np.array([[1 / 3, 1 / 3, 1 / 3], [.72, .14, .14], [.14, .72, .14], [.14, .14, .72]])
for ri, ((t_, _), g, r) in enumerate(zip(XS, G, R)):
    if not len(t_): continue
    I_ = g['i'][t_]; vP.append(np.einsum('kj,tjx->tkx', BA, g['p'][I_]).reshape(-1, 3)); vN.append(np.nan_to_num((lambda q: q / np.maximum(np.linalg.norm(q, axis=-1, keepdims=True), 1e-6))(np.einsum('kj,tjx->tkx', BA, g['n'][I_]).reshape(-1, 3)))); vD.append(np.full(len(t_) * 4, r['ds'])); vR.append(np.full(len(t_) * 4, -ri - 2)); vI.append(np.zeros(len(t_) * 4, int))
log('fitting', sum(len(x[0]) for x in XS), f'triangles with edges over {lim * 100:.0f} cm')
vP, vN, vD, vR, vI = map(np.concatenate, (vP, vN, vD, vR, vI)); log(len(tP), 'texels', f'({100 * sv.mean() if len(sv) else 0:.0f} % in sight),', len(vP), 'vertices')
RT, RV = (64, 96) if FAST else (PROF.get('rays', 256), PROF.get('vrays', 320)); go = sv > 0
tex = [a[:] for a in gather(tP[go], tN[go], tD[go], RT, 30)]; log('texels done'); ver = gather(vP, vN, vD, RV, 40, 9); log('vertices done')
# ---------- what the engine does today at these points (its site AO and cover, LOC.rooms' falloff and corner AO) ----------
Eg = J['engine']; site = arr(Eg['site'], np.uint8).reshape(Eg['sh'], Eg['sw'], 4) / 255.
def ff(z, s2):
    s2 = np.clip(s2, 1e-5, .999); a = s2 * np.maximum(z, 0); st = np.sqrt(np.maximum(1 - z * z, 1e-6)); x = np.sqrt(1 / s2 - 1); y = np.clip(-x * z / st, -1, 1); sy = st * np.sqrt(np.maximum(1 - y * y, 0)); return np.where(z * z > s2, a, np.maximum(((z * np.arccos(y) - x * sy) * s2 + np.arctan(sy / x)) * .31830989, 0))
def engine(P, N):
    r = Eg['siteRect']; u, v = (P[:, 0] - r[0]) * r[2], (P[:, 2] - r[1]) * r[3]; ins = (u >= 0) & (u <= 1) & (v >= 0) & (v <= 1); s = site[np.clip((v * Eg['sh']).astype(int), 0, Eg['sh'] - 1), np.clip((u * Eg['sw']).astype(int), 0, Eg['sw'] - 1)]; y, ny = P[:, 1], N[:, 1]; hab = y - (s[:, 2] * 6 - 1)
    aoK = ins * (1 - lob(hab, .02, .8)); aoS = 1 + (s[:, 0] - 1) * aoK * (1 - (hab >= .06) * lob(ny, .55, .85)); cov = ins * s[:, 1] * (y <= s[:, 3] * 8 - .04); cov = np.where((ny < -.2) & (y < s[:, 3] * 8 + .3), ins * s[:, 1], cov); und = ins * (1 - lob(hab, -.3, -.08)); f = aoS * (1 + (Eg['coverAmb'] - 1) * cov) * (1 - .72 * und); f2 = f.copy(); zone = np.full(len(P), -1)
    A, B = np.array(Eg['rmA']), np.array(Eg['rmB']); an = np.abs(N)
    for i in range(int(Eg['rmN'])):
        m = (zone < 0) & np.all((P >= A[i] - .03) & (P <= B[i] + .03), 1); zone[m] = i
        if not m.any(): continue
        p, n, a_ = P[m], N[m], an[m]; oc = (np.array(Eg['rmFL'][i]) * np.exp(-np.maximum(p - A[i], 0) / Eg['ao'][1]) + np.array(Eg['rmFH'][i]) * np.exp(-np.maximum(B[i] - p, 0) / Eg['ao'][1])) * (1 - a_); ao = np.clip(1 - Eg['ao'][0] * oc.sum(1), Eg['ao'][2], 1); q = np.zeros(m.sum())
        for j in range(int(Eg['wnN'])):
            w = Eg['wnR'][j]
            if int(w[0]) != i: continue
            dv = np.array(Eg['wnO'][j]) - p; d2 = (dv ** 2).sum(1); dp = -(dv @ np.array(Eg['wnI'][j])); ok = dp >= .005; d = np.sqrt(d2); q += np.where(ok, ff((dv * n).sum(1) / d, w[2] * dp / d / (w[2] + d2)) * w[1] * lob(dp, .005, .12), 0)
        rr = np.array(Eg['rmRef'][i]); l = np.linalg.norm(rr[:3]); fr = ff((n @ rr[:3]) / max(l, 1e-6), np.full(len(p), l)) if l > 1e-6 else np.zeros(len(p)); mW = 1 + (np.clip(((q + .004) / (fr + .004)) ** Eg['dl'][1], Eg['dl'][2], Eg['dl'][3]) - 1) * rr[3]; f[m] *= mW * ao; f2[m] *= ao
    return np.maximum(f, .02), np.maximum(f2, .02), zone
base = int(go.sum()); aP = np.concatenate([tP[go], vP]); aN = np.nan_to_num(np.concatenate([tN[go], vN])); T, A_, Ld, Li, U, Sn, B_, Dn = [np.concatenate([a, b]) for a, b in zip(tex, ver)]; f, f2, zone = engine(aP, aN); bad = B_ > .4; ok = ~bad
# ---------- smoothing. Indirect light can only change as fast as the things around are near, so it is averaged over a share of that distance
# (what irradiance caching relies on); direct lamp light keeps its shadows and only loses the grain of its few shadow rays
def smooth_tex():
    from scipy.ndimage import gaussian_filter
    gi = (ti[0][go], ti[1][go]); I = np.concatenate([T, A_[:, None], Li[:, :nl], Sn.reshape(len(Sn), -1)], 1)[:base]; nI = I.shape[1]; pg = np.zeros((H, W, nI), np.float32); pd = np.zeros((H, W, nl), np.float32); D = np.zeros((H, W), np.float32); vv = np.zeros((H, W), np.float32); pg[gi] = I; D[gi] = Dn[:base]; vv[gi] = ok[:base]; pd[gi] = Ld[:base, :nl]
    for c in ch:
        if 'sx' not in c: continue
        sl = np.s_[c['y']:c['y'] + c['b'], c['x']:c['x'] + c['a']]; v = vv[sl]
        if v.sum() < 9: continue
        q, tx = pg[sl], 1 / min(c['sx'], c['sy']); want = np.clip(PROF.get('smooth', .30) * D[sl] / tx, .7, 40); lv = np.log2(want / .7); out = np.zeros_like(q); wsum = np.zeros(v.shape, np.float32); mx = int(np.ceil(lv[v > 0].max())) + 1
        for k in range(mx + 1):
            w = np.clip(1 - np.abs(lv - k), 0, 1)
            if not (w > 0).any(): continue
            sg = .7 * 2 ** k; kw = dict(sigmaX=sg, sigmaY=sg, borderType=cv2.BORDER_CONSTANT); wv = np.float32(1); b = cv2.GaussianBlur(v * wv, (0, 0), **kw)
            for j in range(0, nI, 4): z_ = q[..., j:j + 4] * (v * wv)[..., None]; g_ = cv2.GaussianBlur(z_, (0, 0), **kw).reshape(*v.shape, -1); out[..., j:j + 4] += g_ / np.maximum(b, 1e-9)[..., None] * w[..., None]
            wsum += w
        out = np.where((v > 0)[..., None], out / np.maximum(wsum, 1e-6)[..., None], q); sg = max(.12 / tx, 1.5)   # and nowhere much brighter than its surroundings: that is only a stray ray
        wb = cv2.GaussianBlur(v, (0, 0), sigmaX=sg, borderType=cv2.BORDER_CONSTANT)
        for j in range(0, nI, 4): o4 = out[..., j:j + 4]; b4 = cv2.GaussianBlur(o4 * v[..., None], (0, 0), sigmaX=sg, borderType=cv2.BORDER_CONSTANT).reshape(*v.shape, -1) / np.maximum(wb, 1e-6)[..., None]; out[..., j:j + 4] = np.minimum(o4, b4 * 1.18)
        pg[sl] = out
        for j in range(nl): z_ = pd[sl][..., j]; m_ = float(z_.max()); pd[sl + (j,)] = np.where(v > 0, cv2.bilateralFilter(z_.copy(), 5, .06 * m_, 1.4), z_) if m_ > 0 and min(z_.shape) > 4 else z_
    r = pg[gi]; T[:base] = r[:, :3]; A_[:base] = r[:, 3]; Li[:base, :nl] = r[:, 4:4 + nl]; Sn[:base] = r[:, 4 + nl:].reshape(base, Sn.shape[1], 3) if ns else 0; Ld[:base, :nl] = pd[gi]
def smooth_ver():
    I = np.concatenate([T, A_[:, None], Li[:, :nl], Sn.reshape(len(Sn), -1)], 1); o = base
    for ri, g in enumerate(G):
        m = np.nonzero(vR == ri)[0]
        if not len(m): continue
        lk = np.full(len(g['p']), -1); lk[vI[m]] = np.arange(len(m)); q = I[base + m].astype(np.float64); good = ok[base + m].astype(float); D = Dn[base + m]; p, n = g['p'][vI[m]], g['n'][vI[m]]; key = np.concatenate([np.round(p * 400), np.round(n * 4)], 1).astype(np.int64); _, wv = np.unique(key, axis=0, return_inverse=True); wv = wv.ravel(); M = wv.max() + 1; e = lk[g['i']]; e = e[(e >= 0).all(1)]; e = np.concatenate([e[:, [0, 1]], e[:, [1, 2]], e[:, [2, 0]]]); el = np.linalg.norm(p[e[:, 0]] - p[e[:, 1]], axis=1); w = np.exp(-(el / (.33 * np.minimum(D[e[:, 0]], D[e[:, 1]]) + 1e-4)) ** 2) * np.clip((n[e[:, 0]] * n[e[:, 1]]).sum(1), 0, 1) ** 3
        a, b = wv[e[:, 0]], wv[e[:, 1]]; c = np.zeros(M); np.add.at(c, wv, good); s = np.zeros((M, q.shape[1])); np.add.at(s, wv, q * good[:, None]); v = s / np.maximum(c, 1e-9)[:, None]; h = (c > 0).astype(float)
        for it in range(3): s2 = v * (h * .7)[:, None]; w2 = h * .7; np.add.at(s2, a, v[b] * (w * h[b])[:, None]); np.add.at(w2, a, w * h[b]); np.add.at(s2, b, v[a] * (w * h[a])[:, None]); np.add.at(w2, b, w * h[a]); v = np.where((w2 > 1e-6)[:, None], s2 / np.maximum(w2, 1e-9)[:, None], v)
        r = v[wv]; k = base + m; T[k] = r[:, :3]; A_[k] = r[:, 3]; Li[k, :nl] = r[:, 4:4 + nl]
        if ns: Sn[k] = r[:, 4 + nl:].reshape(len(k), Sn.shape[1], 3)
if len(tP): smooth_tex()
smooth_ver(); L = Ld + Li; log('smoothed')
# areas: a texel's own, a vertex's share of its triangles, so means count surface, not vertex density
wT = np.concatenate([np.array([1 / (c['sx'] * c['sy']) if 'sx' in c else 0 for c in ch] or [0])[own[ti][go]] if len(tP) else np.zeros(0), np.zeros(len(vP))]); 
for ri, g in enumerate(G):
    e1, e2 = g['p'][g['i'][:, 1]] - g['p'][g['i'][:, 0]], g['p'][g['i'][:, 2]] - g['p'][g['i'][:, 0]]; ta = np.linalg.norm(np.cross(e1, e2), axis=1) / 6; s = np.zeros(len(g['p']))
    for k3 in range(3): np.add.at(s, g['i'][:, k3], ta)
    g['va'] = s; m = vR == ri; wT[base:][m] = s[vI[m]]
vs = np.zeros(len(vP), np.uint8); C.seen(len(vP), ptr(F(vP)), ptr(F(vN)), len(eyes), ptr(F(eyes)), ptr(vs)); inT = np.concatenate([np.ones(base), np.where(vs | (vD > 0), 1, .02)])
def local(v, m, sg=2.2):   # the level of a quantity round each point: a weighted mean over a few metres
    from scipy.ndimage import gaussian_filter, map_coordinates
    q = aP[m]; lo = q.min(0) - 1; k = np.floor(q - lo).astype(int); sh = tuple(k.max(0) + 2); a, b = np.zeros(sh), np.zeros(sh); np.add.at(a, tuple(k.T), v * (wt[m] + 1e-9)); np.add.at(b, tuple(k.T), wt[m] + 1e-9); a, b = gaussian_filter(a, sg, mode='constant'), gaussian_filter(b, sg, mode='constant'); c = (q - lo - .5).T
    return map_coordinates(a, c, order=1, mode='nearest') / np.maximum(map_coordinates(b, c, order=1, mode='nearest'), 1e-30)
wt = wT * ok * inT / (1 + (deye(aP) / 4) ** 2); wm = lambda x, m: float((x[m] * wt[m]).sum() / max(wt[m].sum(), 1e-12)); lum = np.array([.2126, .7152, .0722])
# ---------- R: the sky's (or the room's daylight's) share, relative to the level the place already has ----------
gam, gao = PROF.get('gamma', .62), PROF.get('gammaOut', .85); Tl = np.maximum(T @ lum, 1e-5); Rd = np.zeros((len(aP), 3)); Rn = np.zeros(len(aP)); LB = np.array([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]); info = {}
for z in range(-1, int(Eg['rmN'])):
    m = zone == z
    if not m.any(): continue
    chro = T[m] / Tl[m][:, None]; w3 = wt[m] * np.minimum(Tl[m], .3); mc = (chro * w3[:, None]).sum(0) / max(w3.sum(), 1e-9); mc = np.where(mc > 0, mc, 1); mc = mc / (mc @ lum)
    # a room without daylight still has the level the place gave it: a little even light from everywhere, shaped by how enclosed each point is (and stray light through a crack stays stray)
    kA = PROF.get('fill', .05) if z < 0 else .25 * float(np.median(Tl[m])) / max(float(np.median(A_[m])), .02); T[m] = T[m] + kA * A_[m][:, None] * mc; Tl[m] = np.maximum(T[m] @ lum, 1e-5); chro = T[m] / Tl[m][:, None]; cr = np.clip(chro / mc, .5, 2) ** PROF.get('bleed', .8)
    if z < 0:   # outside, and anywhere the place describes no room: shaped by the open sky each point sees, at the level the engine has there now, taken over a couple of metres (so no seams)
        u = (1 + aN[m][:, 1]) / 2; x = (Tl[m] / (u + .22 * (1 - u))) ** gao; a = np.clip(A_[m], .03, 1) ** gao; x = np.clip(x, .02, 1.7)
        x *= np.exp(np.clip(local(np.log(f[m]) - np.log(x), m), np.log(.7), np.log(20))); a *= np.exp(np.clip(local(np.log(f2[m]) - np.log(a), m), np.log(.7), np.log(4))); lohi = (.05, 2.2); gl = (.9, 1.12)
    else:
        w = np.maximum(aN[m] @ LB.T, 0) ** 2 + 1e-6; w /= w.sum(1, keepdims=True); W_ = w * wt[m][:, None]; tk = np.exp((W_ * np.log(Tl[m])[:, None]).sum(0) / np.maximum(W_.sum(0), 1e-9)); tk = np.where(W_.sum(0) > 1e-6, tk, np.median(Tl[m])); x = (Tl[m] / np.exp(w @ np.log(tk))) ** gam; a = (np.maximum(A_[m], .02) / wm(np.maximum(A_, .02), m)) ** PROF.get('gammaNight', 1.15); lohi = (min(.14, Eg['dl'][2] * .4), max(Eg['dl'][3], 1.25) * 1.12); gl = (.12, 1.7)
    x = np.clip(x, *lohi); g1 = np.clip(np.exp(wm(np.log(f), m) - (np.log(x) * wt[m]).sum() / max(wt[m].sum(), 1e-9)), *gl); g2 = np.clip(np.exp(wm(np.log(f2), m) - (np.log(np.maximum(a, .02)) * wt[m]).sum() / max(wt[m].sum(), 1e-9)), *gl)
    Rd[m] = (x * g1)[:, None] * cr * (np.array(PROF.get('inDay', [1, 1, 1])) if z >= 0 else 1); Rn[m] = np.clip(a, .06, 1.8) * g2 * (PROF.get('inNight', 1) if z >= 0 else 1); info[z] = (round(float(g1), 2), round(float(g2), 2), int(m.sum())); pc = np.percentile(x * g1, [5, 50, 95]); log(f'zone {z}: engine {np.exp(wm(np.log(f), m)):.2f}, sky share {np.exp(wm(np.log(Tl), m)):.3f}, gain {g1:.2f}/{g2:.2f}, R {pc.round(2)}')
Rs = float(np.clip(np.percentile(Rd[ok], 99.9), 1, 2.6)) if ok.any() else 1.
# ---------- lamps: level kept (what a lamp lights in plain sight averages as before), shadows and bounces added ----------
LS = []
for j, l in enumerate(lamps):
    lit = ok & (U[:, j] > .02) & (L[:, j] > .35 * U[:, j]); k_ = float(np.clip(wm(U[:, j], lit) / max(wm(L[:, j], lit), 1e-9), .5, 1.05)) if lit.any() else 1; k_ *= PROF.get('lampK', 1.12); v = L[:, j] * k_; s = float(max(np.percentile(v[ok], 99.95), 1e-4)); LS.append(s); L[:, j] = v / s; l['lvl'] = k_
SS = []
for j, s in enumerate(suns):
    v = Sn[:, j]; lm = v @ lum; mt = (v * wt[:, None]).sum(0) / max((lm * wt).sum(), 1e-9); t = np.clip(mt, .3, 2.2) if lm.max() > 0 else np.ones(3); q = float(max(np.percentile(lm[ok], 99.95), 1e-4)); SS.append((q * PROF.get('sunK', 1.), t.round(3).tolist())); Sn[:, j, 0] = lm / q
log('lamps kept at', [round(l['lvl'], 2) for l in lamps], 'sun bounce up to', [round(s[0], 3) for s in SS])
X = np.zeros((len(aP), 12), np.float32); X[:, :3] = Rd / Rs; X[:, 9] = Rn / Rs   # R rgb | sun 0 | lamps 0-3 | lamp 4 | night R | sun 1, 2
for j in range(ns): X[:, [3, 10, 11][j]] = Sn[:, j, 0]
for j in range(nl): X[:, 4 + j] = L[:, j]
assert np.isfinite(X).all(), 'a bad number in the light'; X = np.sqrt(np.clip(X, 0, 1))
# ---------- texels: fill what is hidden or inside something from its neighbours ----------
page = np.zeros((H, W, 12), np.float32); valid = np.zeros((H, W), np.uint8); gi = (ti[0][go], ti[1][go]); page[gi] = X[:base]; valid[gi] = ok[:base]
for c in ch:
    if 'sx' not in c: continue
    sl = np.s_[c['y'] - PAD:c['y'] + c['b'] + PAD, c['x'] - PAD:c['x'] + c['a'] + PAD]; v = valid[sl]; q = page[sl]
    if not v.any(): q[:] = [np.sqrt(.8 / Rs)] * 3 + [0] * 6 + [np.sqrt(.8 / Rs)] + [0] * 2; continue
    if not v.all(): _, lb = cv2.distanceTransformWithLabels((1 - v).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); yy, xx = np.nonzero(v); lut = np.zeros(lb.max() + 1, int); lut[lb[yy, xx]] = np.arange(len(yy)); s = lut[lb]; q[:] = q[yy[s], xx[s]]
# ---------- vertices: fill the bad ones, smooth across the joins ----------
off = base; VX = []
for ri, (r, g) in enumerate(zip(R, G)):
    n = len(g['p']); out = np.zeros((n, 12), np.float32); m = np.nonzero(vR == ri)[0]; good = np.zeros(n, bool); idx = vI[m]; out[idx] = X[base + m]; good[idx] = ok[base + m]; far = (g['cid'] == 0) & ~g['nr']
    if far.any(): e, e2_, _ = engine(g['p'][far], g['n'][far]); out[far] = 0; out[far, :3] = np.sqrt(np.clip(e / Rs, 0, 1))[:, None]; out[far, 9] = np.sqrt(np.clip(e2_ / Rs, 0, 1)); good[far] = True
    nr = g['nr']
    if nr.any():
        key = np.concatenate([np.round(g['p'] * 400), np.round(g['n'] * 3)], 1).astype(np.int64); _, wv = np.unique(key, axis=0, return_inverse=True); wv = wv.ravel(); M = wv.max() + 1; ed = np.concatenate([g['i'][:, [0, 1]], g['i'][:, [1, 2]], g['i'][:, [2, 0]]]); el = np.linalg.norm(g['p'][ed[:, 0]] - g['p'][ed[:, 1]], axis=1); nd = (g['n'][ed[:, 0]] * g['n'][ed[:, 1]]).sum(1); ew = np.clip(nd, 0, 1) ** 4 / (1 + (el / .05) ** 2)
        for it in range(6):
            s = np.zeros((M, 12)); w = np.zeros(M); gv = (good & (g['cid'] == 0)).astype(float); np.add.at(s, wv, out * gv[:, None]); np.add.at(w, wv, gv); av = s / np.maximum(w, 1e-9)[:, None]; has = w > 0
            s2, w2 = np.zeros((M, 12)), np.zeros(M); a, b = wv[ed[:, 0]], wv[ed[:, 1]]; e = ew + 1e-4; np.add.at(s2, a, av[b] * (e * has[b])[:, None]); np.add.at(w2, a, e * has[b]); np.add.at(s2, b, av[a] * (e * has[a])[:, None]); np.add.at(w2, b, e * has[a]); nb = s2 / np.maximum(w2, 1e-9)[:, None]
            lam = np.where(has, 0., 1.)[:, None]; new = np.where((w2 > 0)[:, None], av * (1 - lam) + nb * lam, av); hn = has | (w2 > 0); u = g['cid'] == 0; out[u & nr] = new[wv][u & nr]; good |= hn[wv] & u
            if good[g['cid'] == 0].all(): break
        rest = (g['cid'] == 0) & ~good
        if rest.any():
            gd = np.nonzero(good & (g['cid'] == 0))[0]
            if len(gd): from scipy.spatial import cKDTree; _, q = cKDTree(g['p'][gd]).query(g['p'][rest]); out[rest] = out[gd[q]]
            else: out[rest] = [np.sqrt(.5 / Rs)] * 3 + [0] * 6 + [np.sqrt(.5 / Rs)] + [0] * 2
    t_, ar_ = XS[ri]
    if nr.any() and len(t_):   # least squares: what the shader will draw between the corners against what was sampled there
        from scipy.sparse import csr_matrix, diags; from scipy.sparse.linalg import splu
        use = (g['cid'] == 0) & nr; I_ = g['i']; cl = np.where(use, wv, -1); y = X[base + np.nonzero(vR == -ri - 2)[0]].astype(np.float64) ** 2; yk = ok[base + np.nonzero(vR == -ri - 2)[0]].astype(float); W_ = np.repeat(ar_[t_] / 4, 4) * yk; rw = np.repeat(np.arange(len(t_) * 4), 3); cw = np.repeat(cl[I_[t_]][:, None], 4, 1).reshape(-1, 3).ravel(); A = csr_matrix((np.tile(BA, (len(t_), 1)).ravel(), (rw, cw)), (len(t_) * 4, M))
        v0 = np.zeros((M, 12)); c0 = np.zeros(M); np.add.at(v0, wv[use], out[use].astype(np.float64) ** 2); np.add.at(c0, wv[use], 1); v0 /= np.maximum(c0, 1)[:, None]; fitted = np.zeros(len(I_), bool); fitted[t_] = True; d0 = np.zeros(M); 
        for k3 in range(3): j_ = cl[I_[:, k3]]; q_ = j_ >= 0; np.add.at(d0, j_[q_], (ar_ * np.where(fitted, .06, 1) / 3)[q_])
        d0 += 1e-8; K = (A.T @ diags(W_) @ A + diags(d0)).tocsc(); f_ = splu(K).solve(A.T @ (W_[:, None] * y) + d0[:, None] * v0); lo_, hi_ = v0.copy(), v0.copy(); s_ = np.nonzero(yk > 0)[0]
        for k3 in range(3): j_ = cw.reshape(-1, 3)[s_, k3]; np.minimum.at(lo_, j_, y[s_]); np.maximum.at(hi_, j_, y[s_])
        f_ = np.clip(f_, lo_ * .8, hi_ * 1.1); out[use] = np.sqrt(np.clip(f_, 0, 1))[wv][use]
    VX.append(out)
# ---------- write ----------
buf = bytearray()
def put(a):
    while len(buf) % 4: buf.append(0)
    o = len(buf); buf.extend(a.tobytes()); return o
rec = []
for ri, (r, g) in enumerate(zip(R, G)):
    v = np.clip(np.round(VX[ri] * 255), 0, 255).astype(np.uint8); rc = np.zeros((len(g['charts']), 4), '<f4')
    for c in range(len(g['charts'])): q = ch[by[(ri, c)]]; rc[c] = [(q['x'] + .5) / W, (q['y'] + .5) / H, q['sx'] / W, q['sy'] / H]
    # stored a channel at a time as differences would pack better, but the GPU wants them side by side: deflate copes
    rec.append({'name': r['name'], 'vc': r['vc'], 'ic': r['ic'], 'nt': r['nt'], 'nv': r['nv'], 'at': r['at'], 'p': r['sp'], 'codes': [put(arr(r['codes'], '<u4')), r['codes'][1] // 2], 'charts': [put(g['charts'].astype('<f4')), len(rc)], 'rects': [put(rc)], 'cid': [put(g['cid'].astype('<u2'))] if len(rc) else [0], 'v': [put(v[:, 0:4]), put(v[:, 4:8]), put(v[:, 8:12])]})
def img(a):
    b = io.BytesIO(); Image.fromarray(np.clip(np.round(a * 255), 0, 255).astype(np.uint8)).save(b, 'AVIF', quality=PROF.get('q', 88), subsampling='4:4:4', speed=4); return 'data:image/avif;base64,' + base64.b64encode(b.getvalue()).decode()
maps = [img(page[..., :3]), img(page[..., [3, 10, 11]]) if ns else img(page[..., :3] * 0), img(page[..., 4:7]), img(page[..., 7:10])] if ch else []
z = base64.b64encode(zlib.compress(bytes(buf), 9)).decode()
D = {'schema': 4, 'place': PLACE, 'ver': time.strftime('%d %b'), 'Rs': round(Rs, 4), 'page': [W, H], 'maps': maps, 'lamps': [{'k': l['k'], 's': round(LS[j], 5), 't': [1, 1, 1]} for j, l in enumerate(lamps)], 'suns': [{'d': [round(x, 4) for x in s['d']], 's': round(SS[j][0], 5), 't': SS[j][1], 'w': round(WS, 3)} for j, s in enumerate(suns)], 'receivers': rec, 'z': z}
sys.path.insert(0, str(ROOT)); num = json.load(open(HERE / 'numbers.json'))[PLACE]; out = ROOT / f'src/{num}_{PLACE}_bake_data.js'; out.write_text('// Baked light for ' + PLACE + ' (tools/bake2, docs/BAKED_LIGHT.md): generated, do not edit or Read\nbakeData(' + json.dumps(D, separators=(',', ':')) + ');\n'); log(f'{out.name}: {out.stat().st_size / 1e6:.2f} MB (maps {[len(m) // 1024 for m in maps]} KB, vertices {len(z) // 1024} KB)')
if '--preview' in sys.argv:
    pv = np.concatenate([page[..., :3], page[..., 4:7]], 1); Image.fromarray((np.clip(pv, 0, 1) * 255).astype(np.uint8)).save(f'/tmp/bk_{PLACE}.jpg', quality=88)
