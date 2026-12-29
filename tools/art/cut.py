# The shared image library: Ollie's sheets of six (3 x 2) -> art/<id>.js (a small atlas plus a rectangle per picture).
# usage: python3 tools/art/cut.py SHEETS_DIR [id ...]     SHEETS_DIR holds trees.jpg people.jpg fronts.jpg clouds.jpg rooms.jpg boats.jpg climbers.jpg pictures.jpg
# Each picture is keyed off its flat backdrop (the backdrop un-mixed from the edges, its colour never left on them), boxed tightly and packed.
import sys, os, io, json, base64
import numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', '..', 'art')
S = {
 'trees':    dict(names=['plane', 'linden', 'chestnut', 'hornbeam', 'birch', 'oak'], key='magenta', cell=(448, 480), q=82, lo=12, hi=95),
 'people':   dict(names=['manwalk', 'womanwalk', 'couple', 'manstand', 'womanstand', 'friends'], key='green', cell=(192, 320), q=84, lo=24, hi=150, flip=['manwalk']),   # both side views face right
 'fronts':   dict(names=['ochre', 'cream', 'pink', 'decowhite', 'decogreen', 'brick'], key='magenta', cell=(416, 512), q=84, lo=45, hi=150),
 'clouds':   dict(names=['cumulus', 'puff', 'bank', 'cirrus', 'ripple', 'tower'], key='black', cell=(512, 288), q=80),
 'rooms':    dict(names=['library', 'kitchen', 'bedroom', 'study', 'dining', 'hall'], key=None, cell=(256, 256), q=80),
 'boats':    dict(names=['yacht', 'schooner', 'fishing', 'launch', 'motor', 'trawler'], key='green', cell=(448, 416), q=84, lo=30, hi=170),
 'climbers': dict(names=['ivy', 'jasmine', 'boug', 'wisteria', 'rose', 'creeper'], key='blue', cell=(384, 512), q=84, lo=28, hi=90),
 'leaves':   dict(names=['plane', 'drift', 'oak', 'maple', 'line', 'vine'], key='blue', cell=(416, 320), q=84, lo=6, hi=44),
 'cafe':     dict(names=['reader', 'coffee', 'wine', 'drinks', 'teacup', 'three'], key='green', cell=(320, 288), q=84, lo=24, hi=150),
 'winter':   dict(names=['manwalk', 'womanwalk', 'couple', 'manstand', 'womanstand', 'friends'], key='green', cell=(192, 320), q=84, lo=24, hi=150, flip=['manwalk', 'womanwalk']),
 'shops':    dict(names=['florist', 'bakery', 'books', 'tailor', 'deli', 'antiques'], key=None, cell=(320, 320), q=80),
 'roofs':    dict(names=['felt', 'gravel', 'tar', 'white', 'terrace', 'concrete'], key=None, cell=(256, 256), q=80),
 'conifers': dict(names=['spruce', 'broad', 'fir', 'larch', 'young', 'stone'], key='magenta', cell=(352, 512), q=84, lo=10, hi=110, white=1),
 'alpine':   dict(names=['chalet', 'church', 'halt', 'barn', 'hotel', 'castle'], key='green', cell=(512, 448), q=84, lo=24, hi=150),
 'platform': dict(names=['master', 'wave', 'porter', 'couple', 'man', 'skiers'], key='green', cell=(320, 512), q=86, lo=24, hi=150),
 'pictures': dict(names=['river', 'lemons', 'harbour', 'abstract', 'fig', 'sea'], key=None, cell=(512, 512), q=84),
 # his second set (29 Dec 2026), asked for in one list for all the places: docs/notes/shared-picture-library.md
 'tropic':   dict(names=['atlantic', 'mango', 'almond', 'cecropia', 'thicket', 'ipe'], key='magenta', cell=(448, 480), q=82, lo=12, hi=95, leaf=1),
 'palms':    dict(names=['lean', 'coco', 'royal', 'banana', 'heliconia', 'seagrape'], key='magenta', cell=(448, 512), q=84, lo=12, hi=95, leaf=1),
 'medtrees': dict(names=['umbrella', 'stonepine', 'holm', 'olive', 'juniper', 'macchia'], key='magenta', cell=(448, 480), q=82, lo=12, hi=95, leaf=1),
 'palazzi':  dict(names=['gothicred', 'istrian', 'ochre', 'pink', 'brick', 'cream'], key='magenta', cell=(512, 512), q=84, lo=45, hi=150, rim=1),
 'lisbonfronts': dict(names=['blue', 'yellow', 'green', 'pink', 'white', 'mansard'], key='magenta', cell=(480, 640), q=82, lo=45, hi=150, rim=1),
 'ipanema':  dict(names=['curves', 'stone', 'mosaic', 'plants', 'pink', 'hotel'], key='magenta', cell=(384, 448), q=82, lo=45, hi=150, rim=1),
 'lagoon':   dict(names=['turtle', 'ray', 'shark', 'fish', 'head', 'reef'], key='magenta', cell=(384, 384), q=84, lo=30, hi=130),
 'cyclades': dict(names=['chapel', 'vault', 'stepped', 'captain', 'pergola', 'belfry'], key='green', cell=(480, 512), q=84, lo=24, hi=150, rim=1),
 'costa':    dict(names=['loggia', 'arches', 'low', 'stair', 'arcade', 'tower'], key='green', cell=(512, 400), q=84, lo=24, hi=150, rim=1),
 'soi':      dict(names=['concrete', 'laundry', 'neon', 'tiled', 'wood', 'noodle'], key='green', cell=(480, 576), q=84, lo=24, hi=130, rim=1),
 'goreme':   dict(names=['cone', 'capped', 'three', 'cliff', 'house', 'ridge'], key='green', cell=(512, 480), q=84, lo=24, hi=150, rim=1),
 'liner':    dict(names=['linen', 'fur', 'couple', 'dinner', 'womanwalk', 'manwalk'], key='green', cell=(256, 448), q=86, lo=24, hi=130, rim=1),
 'panes':    dict(names=['sheer', 'drapes', 'open', 'blind', 'books', 'sash'], key=None, cell=(256, 256), q=82),
 'nyfronts': dict(names=['lime', 'brick', 'glass', 'bronze', 'white', 'loft'], key=None, cell=(512, 512), q=82),
 'salute':   dict(names=['salute'], key='green', grid=(1, 1), cell=(1024, 1024), q=86, lo=24, hi=150, rim=1),
 'faraglioni': dict(names=['rocks'], key='magenta', grid=(1, 1), cell=(1536, 900), q=84, lo=30, hi=130, rim=1),
 'lyngenalps': dict(names=['alps'], key='green', grid=(1, 1), cell=(2048, 512), q=84, lo=24, hi=130),
 'central':  dict(names=['station'], key='green', grid=(1, 1), cell=(2048, 640), q=84, lo=24, hi=150, rim=1),
 'parisbar': dict(names=['bar'], key=None, grid=(1, 1), cell=(1536, 512), q=82),
 'backbar':  dict(names=['bar'], key=None, grid=(1, 1), cell=(1536, 512), q=82),
 'bakery':   dict(names=['shop'], key=None, grid=(1, 1), cell=(1152, 768), q=82),
 'ceiling':  dict(names=['sky'], key=None, grid=(1, 1), cell=(1152, 768), q=82),
 'manor':    dict(names=['house'], key='magenta', grid=(1, 1), cell=(1024, 800), q=84, lo=45, hi=150, rim=1),
}
def key(a, o):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; k = o['key']
    m = {'magenta': np.minimum(r, b) - g, 'green': g - np.maximum(r, b), 'blue': b - np.maximum(r, g)}[k]
    bgm = m > 0.72 * m.max()
    bg = np.median(a[bgm], axis=0); hi = min(o['hi'], 0.86 * float(np.median(m[bgm]))); A = 1 - np.clip((m - o['lo']) / (hi - o['lo']), 0, 1)
    C = (a - (1 - A[..., None]) * bg) / np.maximum(A[..., None], 0.15); C = np.clip(C, 0, 255)
    if k == 'magenta' and (o['names'][0] == 'plane' or o.get('leaf')): 
        leaf = m > -9; C[..., 2] = np.where(leaf, np.minimum(C[..., 2], C[..., 1] * 0.72), C[..., 2]); C[..., 0] = np.where(leaf, np.minimum(C[..., 0], C[..., 1] * 0.94), C[..., 0])     # leaf edges soaked in the pink; bark is redder than it is blue and keeps its own colour
    if o.get('white'):      # snowy trees: no pink on the snow, no teal where the pink was taken out of thin twigs
        R, G, B = C[..., 0], C[..., 1], C[..., 2]; C[..., 1] = np.maximum(G, np.minimum(R, B) * 0.985); C[..., 0] = np.maximum(R, np.minimum(C[..., 1], B) * 0.95); C[..., 2] = np.minimum(np.maximum(B, C[..., 1] * 0.55), np.maximum(C[..., 0], C[..., 1]) * 1.05)
        L = C.mean(2); m = (C[..., 1] > C[..., 0] + 3) & (L > 62); q = np.clip((L - 62) / 30, 0, 1)[..., None] * 0.85; C = np.where(m[..., None], C + (L[..., None] * np.array([0.985, 1.0, 1.015]) - C) * q, C)
    if k == 'magenta' and o['names'][0] != 'plane' and not o.get('leaf'): e = np.minimum(C[..., 0], C[..., 2]) - C[..., 1]; e = np.maximum(e - 20, 0); C[..., 0] -= e; C[..., 2] -= e
    if k == 'green': C[..., 1] = np.minimum(C[..., 1], np.maximum(C[..., 0], C[..., 2]) + 2)
    if k == 'blue' and o['names'][1] == 'drift': C[..., 2] = np.minimum(C[..., 2], C[..., 1] * 0.8)
    elif k == 'blue': C[..., 2] = np.minimum(C[..., 2], np.maximum(C[..., 0], C[..., 1]) * 1.12 + 4); teal = (C[..., 0] < C[..., 1] * 0.82); C[..., 2] = np.where(teal, np.minimum(C[..., 2], C[..., 1] * 0.55), C[..., 2])
    return C, A
def bleed(C, A):
    solid = (A > 0.6).astype(np.uint8); _, lab = cv2.distanceTransformWithLabels(1 - solid, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(solid); m = np.zeros(lab.max() + 1, np.int64); m[lab[ys, xs]] = np.arange(len(ys)); i = m[lab]; return np.where(solid[..., None] > 0, C, C[ys[i], xs[i]])
def run(id, src):
    o = S[id]; a = np.asarray(Image.open(os.path.join(src, id + '.jpg')).convert('RGB')).astype(np.float32); H, W = a.shape[:2]; cw, ch = o['cell']; gx, gy = o.get('grid', (3, 2)); at = np.zeros((ch * gy, cw * gx, 4), np.float32); rc = {}
    if o['key'] in ('green', 'blue', 'magenta'): C, A = key(a, o)
    elif o['key'] == 'black':
        L = a.mean(2); A = np.clip((L - 5) / 95, 0, 1) ** 0.9; C = np.repeat(np.clip(L / np.maximum(A, 0.12), 0, 255)[..., None], 3, 2)
    else: C, A = a, np.ones((H, W), np.float32)
    def gap(p, c, r):      # the middle of the emptiest stretch near a third or a half: his pictures lean over the even grid
        w = p[c - r:c + r]; q = np.convolve((w <= w.min() + 0.02).astype(float), np.ones(9), 'same'); b = np.nonzero(q >= q.max() - 0.5)[0]; return c - r + int(b[np.argmin(np.abs(b - r))])
    ym = H if gy == 1 else H // 2 if o['key'] is None else gap(A.sum(1), H // 2, 60)
    for i, n in enumerate(o['names']):
        cx, cy = i % gx, i // gx; y0, y1 = (0, ym) if cy == 0 else (ym, H); P = A[y0:y1].sum(0); xs3 = [0, W] if gx == 1 else [0, W // 3, 2 * W // 3, W] if o['key'] is None else [0, gap(P, W // 3, 110), gap(P, 2 * W // 3, 110), W]; x0, x1 = xs3[cx], xs3[cx + 1]
        if o['key'] is None:
            t = 9; x0 += t; y0 += t; x1 -= t; y1 -= t; c, al = C[y0:y1, x0:x1], A[y0:y1, x0:x1]
        else:
            c, al = C[y0:y1, x0:x1], A[y0:y1, x0:x1].copy(); nl, lab, st, _ = cv2.connectedComponentsWithStats((al > 0.25).astype(np.uint8), connectivity=8)
            if id != 'clouds':
                big = st[1:, 4].max(); keep = np.zeros(nl, bool); keep[1:] = st[1:, 4] > (6 if id in ('trees', 'climbers', 'boats', 'conifers', 'tropic', 'palms', 'medtrees', 'lagoon') else big * 0.01); al[~keep[lab] & (al > 0.25)] = 0; al[al < 0.04] = 0
            ys, xs = np.nonzero(al > 0.3 if id != 'clouds' else al > 0.02); X0, X1, Y0, Y1 = max(xs.min() - 2, 0), xs.max() + 3, max(ys.min() - 2, 0), ys.max() + 1
            if id == 'boats': Y1 -= 4      # the soft shadow under the hull
            c, al = c[Y0:Y1, X0:X1], al[Y0:Y1, X0:X1]
            if n in ('lean', 'coco', 'royal'): c = c.copy(); c[..., 0] = np.minimum(c[..., 0], c[..., 1] * 1.04)      # frond tips soaked in the pink
            if n == 'alps': q = int(al.shape[0] * 0.742); c, al = c[:q], al[:q]      # his lake: the fjord is ours
            if id == 'platform': al = cv2.erode(al, np.ones((3, 3), np.uint8))
            if n == 'halt':      # the backdrop shone through its plaster: solid again, and cream like the middle panel
                h, w = al.shape; yy, xx = np.mgrid[0:h, 0:w] / np.array([h, w])[:, None, None]; m = (xx > 0.16) & (xx < 0.84) & (yy > 0.29) & (yy < 0.97); L = c.mean(2); g = m & (c[..., 1] > c[..., 0] * 0.985); al[m] = np.where(al[m] > 0.12, 1, al[m]); c = c.copy(); c[g] = np.stack([L * 1.09, L * 1.0, L * 0.84], -1)[g]
            if id == 'fronts' or o.get('rim'): al = cv2.erode(al, np.ones((3, 3), np.uint8))      # one pixel off: the pink rim
            if id != 'clouds': c = bleed(c, al)
        if n in o.get('flip', []): c, al = c[:, ::-1], al[:, ::-1]
        h, w = al.shape; pad = 4 if o['key'] else 0; s = min((cw - 2 * pad) / w, (ch - 2 * pad) / h, 1); w2, h2 = (cw, ch) if o['key'] is None else (int(w * s), int(h * s)); X, Y = cw * cx + pad, ch * cy + ch - pad - h2
        c2 = cv2.resize(np.ascontiguousarray(c), (w2, h2), interpolation=cv2.INTER_AREA); a2 = cv2.resize(np.ascontiguousarray(al), (w2, h2), interpolation=cv2.INTER_AREA)
        if id == 'rooms': c2 = 255 * np.clip(c2 / 255 * 1.25, 0, 1) ** 0.72       # his rooms are dim: lifted, or they vanish across a street
        at[Y:Y + h2, X:X + w2, :3] = c2; at[Y:Y + h2, X:X + w2, 3] = a2 * 255; e = 0.5 if o['key'] else 1.5
        rc[n] = [round(v, 5) for v in ((X + e) / (cw * gx), 1 - (Y + h2 - (0 if o['key'] else e)) / (ch * gy), (X + w2 - e) / (cw * gx), 1 - (Y + e) / (ch * gy), w2 / h2 if o['key'] else w / h)]
    if o['key'] and id != 'clouds': # colour under the clear parts, so small mip levels never pick up black
        cc = at[..., :3]; at[..., :3] = bleed(cc, at[..., 3] / 255)
    im = Image.fromarray(np.clip(at + 0.5, 0, 255).astype(np.uint8), 'RGBA'); im = im if o['key'] else im.convert('RGB'); b = io.BytesIO(); im.save(b, 'WEBP', quality=o['q'], method=6, alpha_quality=88, exact=True)
    open(os.path.join(OUT, id + '.js'), 'w').write('// made by tools/art/cut.py from Ollie\'s sheet\nartSheet(' + json.dumps({'id': id, 'r': rc}) [:-1] + ', "img": "data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode() + '"});\n')
    prev = np.asarray(im.convert('RGBA')).astype(np.float32); al = prev[..., 3:] / 255; back = np.array([70, 80, 100.]) if id != 'x' else 0; Image.fromarray((prev[..., :3] * al + (1 - al) * back).astype(np.uint8)).save(f'/tmp/art_{id}.jpg', quality=90); print(id, im.size, len(b.getvalue()) // 1024, 'KB', rc)
# sheets that repeat: one seamless tile each (tools/tex/phlib.py), no atlas
T = {'ground': (['lawn', 'gravel', 'gold', 'paving', 'cobbles', 'earth'], 384), 'forest': (['forest'], 768),
     'soils': (['meadow', 'lawn', 'clay', 'vineyard', 'moss', 'litter', 'snow', 'sand', 'gravel'], 448), 'ship': (['teak', 'burr', 'macassar', 'steel', 'oxblood', 'moquette', 'brass', 'stripe', 'mahogany'], 448)}      # his second set: nine to a sheet
def tiles(id, src):
    sys.path.insert(0, os.path.join(HERE, '..', 'tex')); import phlib; names, size = T[id]; im = Image.open(os.path.join(src, id + '.jpg')).convert('RGB'); W, H = im.size; out = {}; rows = 3 if len(names) == 9 else 2; m = 14 if rows == 3 else 9; os.makedirs('/tmp/arttiles', exist_ok=True); cwd = os.getcwd(); os.chdir('/tmp/arttiles')
    for i, n in enumerate(names):
        if n in ('paving', 'cobbles'): continue      # their joints don't meet across the wrap: they need a redo before anyone uses them
        c = im if len(names) == 1 else im.crop((W * (i % 3) // 3 + m, H * (i // 3) // rows + m, W * (i % 3 + 1) // 3 - m, H * (i // 3 + 1) // rows - m)); c.save(f'raw_{n}.png')
        r = phlib.process(n, size=size, flat=0.8 if id in ('ground', 'soils') else 0.95 if id == 'ship' else 0.5, **({} if id != 'forest' else dict(blo=0.02, bhi=0.12))); a = np.asarray(r[0]); a = a * 255 if a.max() <= 1.5 else a
        t = Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)); b = io.BytesIO(); t.save(b, 'WEBP', quality=78, method=6); out[n] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(); w = Image.new('RGB', (size * 2, size * 2)); [w.paste(t, (x * size, y * size)) for x in (0, 1) for y in (0, 1)]; w.save(f'/tmp/art_{n}.jpg'); print(n, r[1], len(b.getvalue()) // 1024, 'KB')
    os.chdir(cwd); open(os.path.join(OUT, id + '.js'), 'w').write('// made by tools/art/cut.py from Ollie\'s sheet\nartSheet(' + json.dumps({'id': id, 'tiles': out}) + ');\n')
if __name__ == '__main__':
    for id in sys.argv[2:] or list(S) + list(T): (tiles if id in T else run)(id, sys.argv[1])
