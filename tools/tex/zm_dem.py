"""Real heights round Zermatt for src/302_zm_dem_data.js, from the Copernicus GLO-30 elevation model
(two tiles, N45 E007 and N46 E007, float GeoTIFFs from the public copernicus-dem-30m bucket).
    python3 tools/tex/zm_dem.py N45.tif N46.tif
Each grid is square, centred on the chalet, in metres east and north; stored as the residual of a planar
prediction, one byte each (255 = a 16-bit one follows), deflated, base64. Decoded by zmDemLoad (301)."""
import base64, os, struct, sys, zlib
import numpy as np, tifffile
from scipy.ndimage import map_coordinates
LA, LO = 46.0245, 7.7605
A = np.concatenate([tifffile.imread(sys.argv[2]), tifffile.imread(sys.argv[1])], 0).astype(np.float32)   # 3600 rows a degree from 47 N

def grid(n, step, q):
    a = (np.arange(n) - (n - 1) / 2) * step
    E, N = np.meshgrid(a, a)
    k = max(1, round(step / 30)); o = (np.arange(k) - (k - 1) / 2) * step / k; H = 0   # averaged over the cell
    for dx in o:
        for dy in o:
            H = H + map_coordinates(A, [(47 - LA - (N + dy) / 111200) * 3600, (LO + (E + dx) / 77330 - 7) * 3600], order=1, mode='nearest')
    v = np.rint((H / k / k - 1000) / q).astype(np.int32)
    p = np.zeros_like(v); p[0, 1:] = v[0, :-1]; p[1:, 0] = v[:-1, 0]; p[1:, 1:] = v[1:, :-1] + v[:-1, 1:] - v[:-1, :-1]
    r = (v - p).ravel(); z = np.where(r >= 0, r * 2, -r * 2 - 1); b = bytearray()
    for x in z:
        b += bytes([x]) if x < 255 else b'\xff' + struct.pack('<H', x)
    c = zlib.compressobj(9, zlib.DEFLATED, -15); d = c.compress(bytes(b)) + c.flush()
    print(n, step, q, len(d)); return "{ n: %d, s: %g, q: %g, d: '%s' }" % (n, step, q, base64.b64encode(d).decode())

out = os.path.join(os.path.dirname(__file__), '../../src/302_zm_dem_data.js')
open(out, 'w').write('// 302 ZERMATT: real heights (tools/tex/zm_dem.py). Produced using Copernicus WorldDEM-30 (c) DLR e.V. 2010-2014 and (c) Airbus Defence\n'
  '// and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved.\n'
  'const ZM_DEM = { far: %s,\n  near: %s };\n' % (grid(401, 75, 2), grid(215, 30, 1)))
print(os.path.getsize(out))
