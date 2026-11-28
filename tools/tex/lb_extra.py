# Lake Library extras made from the raw_ crops that sheet.py leaves in the working folder (run sheet.py once, then this, then sheet.py again):
#   lb_books.webp: an atlas of single book spines cut from five shelf rows (the country house's books plus Ollie's four rows), one book per cell,
#                  each 256 px tall, packed into rows; a cream page-block patch at the end for the books' tops. Prints LB_BOOKS for 77_lb_room.js.
#   lb_globe.webp: Ollie's double-hemisphere world map re-projected (stereographic, each hemisphere centred on lon -90 / +90) to equirectangular 1024x512.
import numpy as np, json, re, base64, io, os
from PIL import Image
from scipy import ndimage as nd
# [x0, x1, top, bottom] in each raw tile's own pixels, read off rulers; cls 0 octavo, 1 small, 2 folio, 3 vellum
BOOKS = {
 'booksA': {'b': 385, 'cls': 0, 'k': [[1, 67, 8], [69, 134, 8], [137, 200, 30], [202, 274, 20], [278, 347, 21], [348, 408, 22]]},
 'booksB': {'b': 385, 'cls': 0, 'k': [[24, 73, 21, 3], [75, 150, 46], [153, 182, 44], [186, 237, 26], [241, 288, 30, 3], [289, 301, 97, 3], [302, 315, 97, 3], [318, 384, 22]]},
 'booksC': {'b': 269, 'cls': 1, 'k': [[1, 25, 24], [27, 55, 28], [58, 80, 29, 3], [84, 114, 44], [116, 143, 47, 3], [146, 174, 31], [175, 195, 47], [198, 226, 44], [229, 265, 24], [268, 298, 24], [300, 334, 43], [425, 454, 27], [456, 490, 24]]},
 'booksD': {'b': 285, 'cls': 2, 'k': [[3, 50, 12], [55, 147, 8], [153, 250, 10], [259, 364, 3], [371, 458, 3], [463, 515, 9]]},
 'booksO': {'b': 512, 'cls': 0, 'k': [[5, 82, 0], [84, 163, 0], [167, 256, 0], [263, 340, 0], [346, 432, 0], [435, 508, 0]]},
}
def books():
    s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', '45_country_tex_data.js')).read()
    m = re.search(r'\bbooks\b"?\s*:\s*["\'`]data:image/[a-z]+;base64,([A-Za-z0-9+/=]+)', s)
    Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGB').save('raw_booksO.png')
    AW, CH = 1024, 256; cells = []
    for n, d in BOOKS.items():
        im = Image.open(f'raw_{n}.png').convert('RGB')
        for e in d['k']:
            x0, x1, top = e[:3]; cls = e[3] if len(e) > 3 else d['cls']; h = d['b'] - top
            c = im.crop((x0, top, x1, d['b'])); w = max(8, int(round((x1 - x0) * CH / h * 1.07)))   # 1.07: a little more detail across the spine
            cells.append((c.resize((w, CH), Image.LANCZOS), cls, (x1 - x0) / h))
    # page block: cream paper edges with fine lines, for the books' tops
    rng = np.random.default_rng(3); pb = np.ones((CH, 96, 3)) * np.array([0.86, 0.80, 0.66])
    pb *= (0.94 + 0.06 * nd.gaussian_filter1d(rng.random(96), 0.6))[None, :, None]; pb *= (0.97 + 0.03 * rng.random((CH, 1, 1)))
    rows, x, y, out = [], 0, 0, []
    A = np.zeros((CH * 4, AW, 3), np.float32)  # trimmed to the rows used
    for c, cls, asp in cells:
        w = c.width
        if x + w > AW: x = 0; y += CH
        A[y:y + CH, x:x + w] = np.asarray(c, np.float32) / 255; out.append([round(x / AW, 5), round(1 - (y + CH) / A.shape[0], 5), round((x + w) / AW, 5), round(1 - y / A.shape[0], 5), round(asp, 4), cls]); x += w + 2
    if x + 96 > AW: x = 0; y += CH
    A[y:y + CH, x:x + 96] = pb; page = [round(x / AW, 5), round(1 - (y + CH) / A.shape[0], 5), round((x + 96) / AW, 5), round(1 - y / A.shape[0], 5)]
    A = A[:y + CH]; out = [[u0, 1 - (1 - v0) * (CH * 4) / A.shape[0], u1, 1 - (1 - v1) * (CH * 4) / A.shape[0], asp, cls] for u0, v0, u1, v1, asp, cls in out]
    page = [page[0], 1 - (1 - page[1]) * (CH * 4) / A.shape[0], page[2], 1 - (1 - page[3]) * (CH * 4) / A.shape[0]]
    Image.fromarray((np.clip(A, 0, 1) * 255).astype(np.uint8)).save('lb_books.webp', quality=82, method=6); Image.fromarray((np.clip(A, 0, 1) * 255).astype(np.uint8)).save('chk_books.png')
    r5 = lambda v: [round(float(t), 4) for t in v]
    print('const LB_BOOKS = ' + json.dumps([r5(o[:5]) + [o[5]] for o in out]) + ';  // [u0, v0, u1, v1, width/height, class 0 octavo 1 small 2 folio 3 vellum]')
    print('const LB_PAGE = ' + json.dumps(r5(page)) + ';')
def globe():
    g = np.asarray(Image.open('raw_globeMap.png').convert('RGB')).astype(np.float32) / 255; H0, W0 = g.shape[:2]
    E = [(165, 162, 160, 138, -90), (483, 162, 158, 138, 90)]   # ellipse centre x, y, radii, centre longitude (raw pixels)
    W, H = 1024, 512; lon = (np.arange(W) + 0.5) / W * 360 - 180; lat = 90 - (np.arange(H) + 0.5) / H * 180
    LO, LA = np.meshgrid(np.radians(lon), np.radians(lat)); out = np.zeros((H, W, 3), np.float32)
    for cx, cy, rx, ry, l0 in E:
        dl = LO - np.radians(l0); k = 1 / (1 + np.cos(LA) * np.cos(dl)); X = np.cos(LA) * np.sin(dl) * k; Y = np.sin(LA) * k
        px = np.clip(cx + X * rx, 0, W0 - 1); py = np.clip(cy - Y * ry, 0, H0 - 1); m = (np.abs(dl) <= np.pi / 2 + 1e-6)
        for ch in range(3):
            v = nd.map_coordinates(g[..., ch], [py, px], order=1); out[..., ch] = np.where(m, v, out[..., ch])
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save('lb_globe.webp', quality=82, method=6); Image.fromarray((out * 255).astype(np.uint8)).save('chk_globe.png')
books(); globe()
