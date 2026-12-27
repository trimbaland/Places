# Tuscan villa: the tree cut-outs without their white fringes (run before sheet.py tu_spec.json). python3 tools/tex/tu_extra.py
import re, io, base64, os, numpy as np
from PIL import Image, ImageFilter
os.makedirs('/tmp/tu', exist_ok=True); R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
for k, f in {'pine': 'src/196_mg_tex_data.js', 'cypress': 'src/196_mg_tex_data.js', 'oakt': 'src/196_mg_tex_data.js', 'olive': 'src/81_gr_tex_data.js'}.items():
    s = open(os.path.join(R, f)).read(); m = re.search(r'(?:^|[\s,{])"?' + k + r'"?\s*:\s*["\'`]data:image/[a-z]+;base64,([A-Za-z0-9+/=]+)', s)
    a = np.asarray(Image.open(io.BytesIO(base64.b64decode(m[1]))).convert('RGBA')).astype(float) / 255; lo = a[..., :3].min(2); al = a[..., 3] * np.clip((0.62 - lo) / 0.16, 0, 1)
    A = Image.fromarray((al * 255).astype('uint8')); A = Image.blend(A, A.filter(ImageFilter.MinFilter(3)), 0.6); al = np.asarray(A) / 255.0
    rgb = a[..., :3].copy(); w = np.clip((lo - 0.35) / 0.3, 0, 1)[..., None]; leaf = rgb[(al > 0.9) & (lo < 0.3)].mean(0); rgb = rgb * (1 - w) + leaf * w
    c = rgb * al[..., None]; n = al.copy()   # bleed colour into the empty texels
    for r in (2, 6, 18): 
        q = [np.asarray(Image.fromarray(x.astype('float32')).filter(ImageFilter.GaussianBlur(r))) if False else __import__('scipy.ndimage').ndimage.gaussian_filter(x, r) for x in (c[..., 0], c[..., 1], c[..., 2], n)]
        fill = np.stack([q[0], q[1], q[2]], 2) / np.maximum(q[3], 1e-4)[..., None]; e = (al < 0.2)[..., None] & (q[3] > 1e-3)[..., None]; rgb = np.where(e & (r == 18), fill, rgb) if r == 18 else rgb
    Image.fromarray((np.clip(np.dstack([rgb, al]), 0, 1) * 255).astype('uint8'), 'RGBA').save(f'/tmp/tu/{k}.webp', quality=82, exact=True); print(k, round(al.mean(), 3))
