# green-screen keying for Ollie's Keystone images: exact matte against the local green, spill taken out, colour bled past the edge
import cv2, numpy as np
def key(bgr, lo=0.10, hi=0.93, soft=False):
    f = bgr.astype(np.float32); B, G, R = f[..., 0], f[..., 1], f[..., 2]
    k = G - np.maximum(R, B)
    sure = (k > 55) & (k > 0.42 * G)
    if soft:   # a duller or darker green, with soft shadows on it: go by how green the picture's own border is, not by a fixed amount
        e = np.concatenate([k[:40].ravel() / np.maximum(G[:40].ravel(), 1), k[:, :24].ravel() / np.maximum(G[:, :24].ravel(), 1), k[:, -24:].ravel() / np.maximum(G[:, -24:].ravel(), 1)]); q = float(np.median(e)); sure = (k > 0.74 * q * G) & (k > 16) & (G < 235)
    # the local green, filled in behind the figure
    s = 4; h, w = k.shape; small = cv2.resize(f, (w // s, h // s), interpolation=cv2.INTER_AREA); m = cv2.erode(cv2.resize(sure.astype(np.uint8), (w // s, h // s), interpolation=cv2.INTER_NEAREST), np.ones((3, 3), np.uint8)).astype(np.float32)
    acc = small * m[..., None]; wt = m.copy()
    out = np.zeros_like(small); have = np.zeros_like(m)
    for sig in (3, 8, 20, 50, 120):
        a = cv2.GaussianBlur(acc, (0, 0), sig); b = cv2.GaussianBlur(wt, (0, 0), sig); g = np.clip(b / 0.15, 0, 1) * (1 - have); out += a / np.maximum(b, 1e-4)[..., None] * g[..., None]; have += g
    bg = cv2.resize(out / np.maximum(have, 1e-3)[..., None], (w, h), interpolation=cv2.INTER_LINEAR)
    kb = np.maximum(bg[..., 1] - np.maximum(bg[..., 2], bg[..., 0]), 18 if soft else 40)
    a = 1 - k / kb; a = np.clip((a - lo) / (hi - lo), 0, 1)
    # un-mix the green, then hold back what is left of the spill
    raw = np.clip(1 - k / kb, 0.02, 1)[..., None]; c = np.clip((f - (1 - raw) * bg) / raw, 0, 255); c = np.where(a[..., None] > 0.02, c, f)
    lim = np.maximum(c[..., 2], c[..., 0]); near = cv2.GaussianBlur((a < 0.5).astype(np.float32), (0, 0), 6); t = np.clip(near * 3, 0, 1)
    c[..., 1] = c[..., 1] * (1 - t) + np.minimum(c[..., 1], (c[..., 2] * 0.55 + c[..., 0] * 0.45) * 1.02 + 2) * t; c[..., 1] = np.minimum(c[..., 1], lim * 1.06 + 3)
    return c, a
def clean(a, minpx=400, holes=60):
    b = (a > 0.35).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(b, connectivity=8); keep = np.zeros_like(b)
    for i in range(1, n):
        if st[i, 4] >= minpx: keep[lab == i] = 1
    near = cv2.dilate(keep, np.ones((5, 5), np.uint8)); a = a * near
    inv = (a < 0.5).astype(np.uint8); n, lab, st, _ = cv2.connectedComponentsWithStats(inv, connectivity=4)
    for i in range(1, n):
        if st[i, 4] < holes: a[lab == i] = np.maximum(a[lab == i], 1.0)
    return a
def bleed(c, a, it=5):
    # push the figure's colour out under the transparent part, so the small mip levels never pick up green
    m = (a > 0.75).astype(np.float32); out = c * m[..., None]; w = m.copy(); res = c.copy(); have = m.copy()
    for sig in (1.2, 3, 8, 24, 80):
        x = cv2.GaussianBlur(out, (0, 0), sig); y = cv2.GaussianBlur(w, (0, 0), sig); g = np.clip(y / 0.08, 0, 1) * (1 - have); res = res * (1 - g[..., None]) + x / np.maximum(y, 1e-4)[..., None] * g[..., None]; have = np.clip(have + g, 0, 1)
    miss = have < 0.5; res[miss] = (out.sum((0, 1)) / max(w.sum(), 1)); return res
