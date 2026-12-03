# Finds faces that can z-fight: pairs of triangles from the place's visible meshes that lie in (nearly) the same plane and
# overlap. Renders often hide this (SwiftShader's depth is exact enough); the headset does not.
# usage: python3 tools/zfight.py PLACE [SEP_M=0.02] [x,y,z,r]   (region optional: only triangles within r of x,y,z)
# Prints groups: the two meshes/materials, how many triangle pairs, overlap area, separation, the nearest spot and its
# distance, and the separation that 16-bit and 24-bit depth need at that distance (near 0.1). Coplanar (sep < 0.5 mm)
# pairs always fight; separated pairs fight where sep < what the depth buffer resolves.
import os, sys, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
place = sys.argv[1]; SEP = float(sys.argv[2]) if len(sys.argv) > 2 else 0.02
REG = [float(v) for v in sys.argv[3].split(',')] if len(sys.argv) > 3 else None
JS = r'''
([SEP, REG]) => {
  const out = [], V = THREE.Vector3, a = new V(), b = new V(), c = new V(), e1 = new V(), e2 = new V(), n = new V(), M = new THREE.Matrix4(), IM = new THREE.Matrix4();
  const tris = []; let mi = 0; const meshes = [];
  const visible = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (!o.isMesh || !visible(o)) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || !m.visible) return;
    if (m.isShaderMaterial || m.isRawShaderMaterial) return; // sky, sea, clouds: custom vertex shaders
    if (m.colorWrite === false || (m.opacity !== undefined && m.transparent && m.opacity < 0.02)) return;
    const g = o.geometry; if (!g || !g.attributes.position) return; const P = g.attributes.position, I = g.index;
    const id = meshes.length; meshes.push({ name: o.name || o.type, mat: (m.name || '') + '|' + (m.customProgramCacheKey ? m.customProgramCacheKey() : m.type), side: m.side, tr: !!m.transparent, po: !!m.polygonOffset, at: m.alphaTest || 0 });
    const nInst = o.isInstancedMesh ? Math.min(o.count, 4000) : 1, nTri = (I ? I.count : P.count) / 3;
    for (let k = 0; k < nInst; k++) {
      M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, IM); M.multiply(IM); }
      for (let t = 0; t < nTri; t++) {
        const i0 = I ? I.getX(t * 3) : t * 3, i1 = I ? I.getX(t * 3 + 1) : t * 3 + 1, i2 = I ? I.getX(t * 3 + 2) : t * 3 + 2;
        a.fromBufferAttribute(P, i0).applyMatrix4(M); b.fromBufferAttribute(P, i1).applyMatrix4(M); c.fromBufferAttribute(P, i2).applyMatrix4(M);
        if (REG) { const cx = (a.x + b.x + c.x) / 3 - REG[0], cy = (a.y + b.y + c.y) / 3 - REG[1], cz = (a.z + b.z + c.z) / 3 - REG[2]; if (cx * cx + cy * cy + cz * cz > REG[3] * REG[3]) continue; }
        e1.subVectors(b, a); e2.subVectors(c, a); n.crossVectors(e1, e2); const ar = n.length() / 2; if (ar < 2e-6) continue; n.normalize();
        tris.push([id, a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, n.x, n.y, n.z, n.dot(a), ar]);
      }
    }
  });
  // bucket by quantised normal (sign kept, both directions checked for double-sided) and plane offset
  const Q = 40, DS = Math.max(SEP, 0.002), key = (nx, ny, nz, d) => Math.round(nx * Q) + ',' + Math.round(ny * Q) + ',' + Math.round(nz * Q) + ',' + Math.floor(d / DS);
  const bk = new Map(); tris.forEach((t, i) => { const k = key(t[10], t[11], t[12], t[13]); let l = bk.get(k); if (!l) bk.set(k, l = []); l.push(i); });
  // 2D overlap of two triangles in the plane of the first (Sutherland-Hodgman)
  const basis = (nx, ny, nz) => { const u = Math.abs(nx) < 0.9 ? new V(1, 0, 0) : new V(0, 1, 0); const N = new V(nx, ny, nz); const U = u.sub(N.clone().multiplyScalar(u.dot(N))).normalize(); const W = new V().crossVectors(N, U); return [U, W]; };
  const proj = (t, U, W) => [[t[1] * U.x + t[2] * U.y + t[3] * U.z, t[1] * W.x + t[2] * W.y + t[3] * W.z], [t[4] * U.x + t[5] * U.y + t[6] * U.z, t[4] * W.x + t[5] * W.y + t[6] * W.z], [t[7] * U.x + t[8] * U.y + t[9] * U.z, t[7] * W.x + t[8] * W.y + t[9] * W.z]];
  const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; s += q[0] * r[1] - r[0] * q[1]; } return s / 2; };
  const clip = (subj, cl) => { let o = subj; const ccw = area(cl) > 0 ? 1 : -1;
    for (let i = 0; i < cl.length && o.length; i++) { const A = cl[i], B = cl[(i + 1) % cl.length], inp = o; o = [];
      const side = p => ccw * ((B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]));
      for (let j = 0; j < inp.length; j++) { const P = inp[j], Qp = inp[(j + 1) % inp.length], sp = side(P), sq = side(Qp);
        if (sp >= 0) o.push(P); if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); o.push([P[0] + (Qp[0] - P[0]) * t, P[1] + (Qp[1] - P[1]) * t]); } } }
    if (o.length < 3) return [0, 0, 0]; let A2 = 0, cx = 0, cy = 0; for (let i = 0; i < o.length; i++) { const q = o[i], r = o[(i + 1) % o.length], c = q[0] * r[1] - r[0] * q[1]; A2 += c; cx += (q[0] + r[0]) * c; cy += (q[1] + r[1]) * c; }
    return Math.abs(A2) < 1e-12 ? [0, 0, 0] : [Math.abs(A2 / 2), cx / (3 * A2), cy / (3 * A2)]; };
  const groups = new Map(); let pairs = 0;
  const test = (i, j) => { const A = tris[i], B = tris[j]; if (A[0] === B[0] && i === j) return;
    const dotn = A[10] * B[10] + A[11] * B[11] + A[12] * B[12]; if (Math.abs(dotn) < 0.9995) return;
    const ma = meshes[A[0]], mb = meshes[B[0]];
    if (dotn < 0 && ma.side === THREE.FrontSide && mb.side === THREE.FrontSide) return; // facing away from each other: one is culled
    const sep = Math.abs((B[1] * A[10] + B[2] * A[11] + B[3] * A[12]) - A[13]); if (sep > SEP) return;
    const [U, W] = basis(A[10], A[11], A[12]); const [ov, oc1, oc2] = clip(proj(B, U, W), proj(A, U, W)); if (ov < 4e-5) return;
    const cx0 = U.x * oc1 + W.x * oc2 + A[10] * A[13], cy0 = U.y * oc1 + W.y * oc2 + A[11] * A[13], cz0 = U.z * oc1 + W.z * oc2 + A[12] * A[13];
    pairs++; const CELL = 1.0; const k = (A[0] < B[0] ? A[0] + ':' + B[0] : B[0] + ':' + A[0]) + '@' + Math.round(cx0 / CELL) + ',' + Math.round(cy0 / CELL) + ',' + Math.round(cz0 / CELL); let g = groups.get(k);
    if (!g) groups.set(k, g = { a: ma, b: mb, n: 0, area: 0, sep: 1e9, sepMax: 0, cx: 0, cy: 0, cz: 0, w: 0, nrm: [A[10], A[11], A[12]] });
    g.n++; g.area += ov; g.sep = Math.min(g.sep, sep); g.sepMax = Math.max(g.sepMax, sep);
    g.cx += cx0 * ov; g.cy += cy0 * ov; g.cz += cz0 * ov; g.w += ov; };
  for (const [k, l] of bk) { const [x, y, z, d] = k.split(',').map(Number);
    const others = [l]; for (const dd of [1]) { const l2 = bk.get(x + ',' + y + ',' + z + ',' + (d + dd)); if (l2) others.push(l2); }
    const opp = bk.get((-x) + ',' + (-y) + ',' + (-z) + ',' + Math.floor(-((d + 0.5) * DS) / DS)); if (opp) others.push(opp);
    for (let ii = 0; ii < l.length; ii++) for (const L of others) for (let jj = (L === l ? ii + 1 : 0); jj < L.length; jj++) { if (pairs > 200000) break; test(l[ii], L[jj]); } }
  const spots = (typeof SPOTS !== 'undefined' ? SPOTS : []).map(s => { const p = poseOf(s).pos; return [s.id, p.x, p.y, p.z]; });
  for (const g of groups.values()) { const x = g.cx / g.w, y = g.cy / g.w, z = g.cz / g.w; let best = ['-', 1e9];
    for (const s of spots) { const d = Math.hypot(s[1] - x, s[2] - y, s[3] - z); if (d < best[1]) best = [s[0], d]; }
    out.push({ a: g.a.name + ' [' + g.a.mat + (g.a.po ? ' po' : '') + ']', b: g.b.name + ' [' + g.b.mat + (g.b.po ? ' po' : '') + ']', n: g.n, area: +g.area.toFixed(4), sep: +g.sep.toFixed(4), sepMax: +g.sepMax.toFixed(4), at: [+x.toFixed(2), +y.toFixed(2), +z.toFixed(2)], nrm: g.nrm.map(v => +v.toFixed(2)), spot: best[0], dist: +best[1].toFixed(1) }); }
  out.sort((p, q) => q.area - p.area); return JSON.stringify({ tris: tris.length, meshes: meshes.length, pairs, groups: out.slice(0, +(window.__ZN || 80)) });
}
'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': 400, 'height': 300}).new_page()
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + os.environ.get('HTML', ROOT + '/dist/bar-da-praia.html') + '?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    if os.environ.get('PRE'): pg.evaluate('(s) => (0, eval)(s)', os.environ['PRE'])
    pg.evaluate('(n) => { window.__ZN = n; }', int(os.environ.get('ZN', 80)))
    r = json.loads(pg.evaluate(JS, [SEP, REG])); b.close()
print('triangles', r['tris'], 'meshes', r['meshes'], 'pairs', r['pairs'])
for g in r['groups']:
    d = max(g['dist'], 0.3); need16 = d * d / (0.1 * 65536) * 2; need24 = d * d / (0.1 * 16777216) * 2
    flag = 'COPLANAR' if g['sep'] < 0.0005 else ('fights@16bit' if g['sep'] < need16 else 'ok')
    print(f"{flag:13s} {g['n']:5d} tris {g['area']:8.4f} m2 sep {g['sep']:.4f}-{g['sepMax']:.4f} at {g['at']} n {g['nrm']} near {g['spot']} {g['dist']} m (16b needs {need16:.4f})\n      {g['a']}\n      {g['b']}")
