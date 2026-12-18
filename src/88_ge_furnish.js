// ===================== 88 LA SUITE GUSTAVE EIFFEL: FURNISHING (the living room, the bedroom, the bathroom, the foyer; lamps, the chandelier, pictures) =====================
// Pale marquetry with crystal handles and gilt mounts, champagne velvet and gold-on-ivory damask, a white marble chimneypiece, Ollie's
// chinoiserie panel over the sofa and his ink landscape in the bedroom, Calacatta in the bathroom.
// a cabriole leg in gilt (copied from the library's lbLeg), from (x, y, z) down by h, kicking out along (ox, oz)
function geCabLeg(B, x, y, z, ox, oz, h, r, mat) { const k = h / 0.3, l = Math.hypot(ox, oz) || 1; ox /= l; oz /= l; r = r || 0.03; const G = mat || MATS.geGold;
  B.add(geTubeG([[x, y, z], [x + ox * 0.03 * k, y - 0.08 * k, z + oz * 0.03 * k], [x + ox * 0.005 * k, y - 0.2 * k, z + oz * 0.005 * k], [x - ox * 0.012 * k, y - 0.27 * k, z - oz * 0.012 * k], [x + ox * 0.02 * k, y - 0.3 * k + 0.012, z + oz * 0.02 * k]], [r, r * 0.55], 18, 8), G, null);
  B.add(new THREE.SphereGeometry(r * 0.75, 10, 6), G, mtx(x + ox * 0.024 * k, y - 0.3 * k + 0.012, z + oz * 0.024 * k, 0, 0, 0, 1, 0.6, 1)); }
// an Empire leg: turned and tapering, gilt, with a collar
function geTurned(B, x, y0, z, h, r, mat) { B.add(latheG([[0, 0], [r * 0.55, 0], [r * 0.6, 0.03], [r * 0.75, h * 0.62], [r, h * 0.7], [r * 0.8, h * 0.76], [r * 1.05, h * 0.92], [r * 1.15, h], [0, h]], 14), mat || MATS.geGold, mtx(x, y0, z)); }
// a Louis XV bergère (copied from the library's lbBergere): faces local +z; o: { uph, cushion }
function geBergere(B, x, y, z, ry, o) {
  const M = MATS, U = o.uph, G = M.geGold, cs = Math.cos(ry), sn = Math.sin(ry), W = (lx, ly, lz) => [x + lx * cs + lz * sn, y + ly, z - lx * sn + lz * cs], P = kitP(B, x, y, z, ry);
  B.add(geTubeG([W(-0.33, 0.31, 0.29), W(-0.16, 0.29, 0.33), W(0, 0.285, 0.345), W(0.16, 0.29, 0.33), W(0.33, 0.31, 0.29)], 0.032, 24, 8), G, null);
  for (const s of [-1, 1]) B.add(geTubeG([W(s * 0.33, 0.31, 0.29), W(s * 0.35, 0.31, 0), W(s * 0.31, 0.31, -0.27)], 0.028, 12, 8), G, null);
  B.add(geTubeG([W(-0.31, 0.31, -0.27), W(0, 0.31, -0.29), W(0.31, 0.31, -0.27)], 0.028, 12, 8), G, null);
  P(geRB(0.64, 0.08, 0.58, 0.03), U, 0, 0.3, 0.01);
  for (const [lx, lz] of [[-0.33, 0.29], [0.33, 0.29], [-0.31, -0.27], [0.31, -0.27]]) { const p = W(lx, 0.3, lz), q = W(lx * 1.3, 0, lz * 1.3); geCabLeg(B, p[0], y + 0.3, p[2], q[0] - p[0], q[2] - p[2], 0.3, 0.03); }
  P(geRB(0.62, 0.13, 0.58, 0.055, 3), U, 0, 0.385, 0.02);
  const sh = new THREE.Shape(); sh.moveTo(-0.3, 0); sh.lineTo(0.3, 0); sh.lineTo(0.31, 0.38); sh.quadraticCurveTo(0.29, 0.56, 0.12, 0.6); sh.quadraticCurveTo(0, 0.64, -0.12, 0.6); sh.quadraticCurveTo(-0.29, 0.56, -0.31, 0.38); sh.lineTo(-0.3, 0);
  const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 3, curveSegments: 16 }); geUV(bg);
  const BM = mtx(0, 0.44, -0.28, -0.2, 0, 0); { const g = bg.clone(); g.applyMatrix4(BM); P(g, U, 0, 0, 0); }
  const outl = sh.getPoints(18).map(p => { const v = new THREE.Vector3(p.x * 1.07, p.y * 1.04 - 0.01, 0.075).applyMatrix4(BM); return W(v.x, v.y, v.z); }); outl.pop(); outl.push(outl[0]);
  B.add(geTubeG(outl, 0.018, 60, 6), G, null);
  for (const s of [-1, 1]) { B.add(geTubeG([W(s * 0.33, 0.32, 0.28), W(s * 0.345, 0.47, 0.27), W(s * 0.35, 0.6, 0.2), W(s * 0.34, 0.63, 0.05), W(s * 0.33, 0.64, -0.2)], 0.022, 24, 8), G, null);
    P(geRB(0.085, 0.06, 0.4, 0.028), U, s * 0.335, 0.665, -0.02); P(geRB(0.05, 0.27, 0.46, 0.02), U, s * 0.33, 0.5, -0.03); }
  if (o.cushion) P(geRB(0.4, 0.34, 0.11, 0.055, 3), o.cushion, 0, 0.66, -0.16, -0.25);
  aoBlob(x, z, 0.46, 0.44, 0.55, ry); colCirc(x, z, 0.42, 'chair');
}
// a marquetry case piece (commode, bedside table, chest): pale marquetry fronts in gilt beads, a marble or marquetry top, crystal handles,
// tapering gilt legs. Faces local +z; (x, z) the floor under its front centre's back... (x, z) = centre of the footprint
function geCase(B, x, z, ry, w, d, h, o) { o = o || {}; const M = MATS, P = kitP(B, x, 0, z, ry), leg = o.leg || 0.16, n = o.drawers || 2, top = o.top || M.geMarble;
  P(boxG(w, h - leg - 0.03, d), M.geOak, 0, leg + (h - leg - 0.03) / 2, 0); P(boxG(w + 0.03, 0.03, d + 0.03), top, 0, h - 0.015, 0);
  const fh = (h - leg - 0.07) / n; for (let k = 0; k < n; k++) { const yc = leg + 0.02 + fh * (k + 0.5); P(planeUV(w - 0.06, fh - 0.03, [0, 0, 1, 1]), M.geMarq, 0, yc, d / 2 + 0.002);
    for (const [bx, by, bw, bh] of [[0, (fh - 0.03) / 2, w - 0.05, 0.01], [0, -(fh - 0.03) / 2, w - 0.05, 0.01], [(w - 0.06) / 2, 0, 0.01, fh - 0.03], [-(w - 0.06) / 2, 0, 0.01, fh - 0.03]]) P(boxG(bw, bh, 0.008), M.geGoldM, bx, yc + by, d / 2 + 0.005);
    for (const s of (w > 0.7 ? [-1, 1] : [0])) P(new THREE.SphereGeometry(0.018, 10, 8), M.geCrysH, s * w * 0.25, yc, d / 2 + 0.024); }
  for (const [lx, lz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { const px = x + (lx * (w / 2 - 0.04)) * Math.cos(ry) + (lz * (d / 2 - 0.04)) * Math.sin(ry), pz = z - (lx * (w / 2 - 0.04)) * Math.sin(ry) + (lz * (d / 2 - 0.04)) * Math.cos(ry); geTurned(B, px, 0, pz, leg + 0.005, 0.022); }
  // gilt corner mounts and an apron bead
  for (const s of [-1, 1]) P(boxG(0.025, h - leg - 0.05, 0.025), M.geGold, s * (w / 2 - 0.005), leg + (h - leg - 0.05) / 2, d / 2 - 0.005);
  aoBlob(x, z, w / 2 + 0.05, d / 2 + 0.05, 0.45, ry); colRect(x, z, w / 2, d / 2, ry, 'case'); }
// ---------- flowers and plants in 3-D (v66, Ollie: anything seen close must be modelled): petals, leaves and stems as geometry, each flower
// coloured by vertex colours (two materials for all of them: petals and greenery), so every bouquet in the suite merges into two meshes ----------
const GEF = {};
function geFlMats() { if (MATS.geFlowerV) return;
  stdMat('geFlowerV', { color: 0xffffff, roughness: 0.62, vertexColors: true, side: THREE.DoubleSide, envMapIntensity: 0.45 }, { noWet: true, key: 'geflv' });
  stdMat('geLeafV', { color: 0xffffff, roughness: 0.48, vertexColors: true, side: THREE.DoubleSide, envMapIntensity: 0.6 }, { noWet: true, key: 'gelfv' }); }
// a unit petal: base at the origin, 1 long up +y, cupped towards +z (the flower's axis); rf curls the tip back
function gePetalG(rf, seg) { const k = (rf || 0).toFixed(2) + (seg || 3); if (GEF[k]) return GEF[k]; const n = seg || 3, g = new THREE.PlaneGeometry(1, 1, n, n); g.translate(0, 0.5, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), w = Math.pow(Math.sin(PI * (0.1 + 0.88 * y)), 0.65) * (0.3 + 0.7 * Math.min(1, y * 1.8)), X = x * w; p.setXYZ(i, X, y, 1.0 * X * X - (rf || 0) * y * y * y); }
  g.computeVertexNormals(); return GEF[k] = g; }
// a unit leaf: 1 long up +y, folded along the midrib, arching back
function geLeafG(seg) { const k = 'leaf' + (seg || 5); if (GEF[k]) return GEF[k]; const g = new THREE.PlaneGeometry(1, 1, 2, seg || 5); g.translate(0, 0.5, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), w = 0.4 * Math.pow(Math.sin(PI * Math.min(0.999, y * 0.96 + 0.02)), 0.8), X = x * w; p.setXYZ(i, X, y, 0.3 * Math.abs(X) - 0.28 * y * y); }
  g.computeVertexNormals(); return GEF[k] = g; }
const _gq = new THREE.Quaternion(), _gv = new THREE.Vector3(), _gu = new THREE.Vector3(0, 1, 0);
// a piece with vertex colours (c0 at the base -> c1 at the tip, by local y), transformed by m
function geColG(g, m, c0, c1, jit) { const q = g.clone(); q.applyMatrix4(m); const n = q.attributes.position.count, a = new Float32Array(n * 3), py = g.attributes.position, j = jit || 0;
  const r = 1 + (Math.random() - 0.5) * j; for (let i = 0; i < n; i++) { const t = clamp(py.getY(i), 0, 1); for (let c = 0; c < 3; c++) a[i * 3 + c] = (c0[c] + (c1[c] - c0[c]) * t) * r; }
  q.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); return q; }
// the frame of a flower head: axis along dir, at p
function geHeadM(p, dir, s, spin) { _gv.set(dir[0], dir[1], dir[2]).normalize(); _gq.setFromUnitVectors(_gu, _gv); const m = new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1], p[2]), _gq, new THREE.Vector3(s, s, s));
  return m.multiply(new THREE.Matrix4().makeRotationY(spin || 0)); }
const GE_FCOL = { white: [[0.78, 0.8, 0.66], [0.98, 0.97, 0.92]], ivory: [[0.8, 0.74, 0.55], [0.98, 0.93, 0.82]], blush: [[0.86, 0.6, 0.58], [0.99, 0.86, 0.84]], pink: [[0.8, 0.42, 0.5], [0.97, 0.7, 0.76]],
  peach: [[0.9, 0.62, 0.42], [0.99, 0.84, 0.7]], lav: [[0.62, 0.62, 0.86], [0.86, 0.86, 0.98]], cream: [[0.86, 0.8, 0.5], [0.99, 0.96, 0.8]] };
// petals of one bloom into L (kind: rose, peony, hyd), head frame m
function geBloom(L, m, kind, colr) { const C = GE_FCOL[colr] || GE_FCOL.white, tmp = new THREE.Matrix4(), ring = (n, th, len, r0, yb, rf, ph, wd) => {
    for (let i = 0; i < n; i++) { const f = (i + ph) / n * TAU + (Math.random() - 0.5) * 0.3, l = len * (0.9 + Math.random() * 0.2), w = (wd || 0.8) * l;
      tmp.makeRotationY(f).multiply(new THREE.Matrix4().makeTranslation(0, yb, r0)).multiply(new THREE.Matrix4().makeRotationX(th + (Math.random() - 0.5) * 0.15)).multiply(new THREE.Matrix4().makeRotationY(PI)).multiply(new THREE.Matrix4().makeScale(w, l, w));
      L.push(geColG(gePetalG(rf, kind === 'hyd' ? 1 : 2), m.clone().multiply(tmp), C[0], C[1], 0.08)); } };
  if (kind === 'rose') { ring(3, 0.12, 0.5, 0.02, 0.1, 0, 0, 1.0); ring(5, 0.3, 0.64, 0.06, 0.06, 0, 0.5, 1.1); ring(7, 0.55, 0.8, 0.1, 0.02, 0.06, 0.2, 1.15); ring(8, 0.85, 0.92, 0.14, -0.02, 0.2, 0.7, 1.2); ring(8, 1.15, 0.95, 0.16, -0.06, 0.35, 0.1, 1.2); }
  else if (kind === 'peony') { ring(8, 0.2, 0.5, 0.05, 0.14, 0, 0, 0.9); ring(10, 0.45, 0.62, 0.1, 0.1, 0.05, 0.3, 1.0); ring(12, 0.75, 0.78, 0.15, 0.05, 0.12, 0.6, 1.1); ring(13, 1.05, 0.92, 0.2, 0.0, 0.25, 0.1, 1.15); ring(12, 1.35, 0.95, 0.24, -0.05, 0.35, 0.4, 1.2); }
  else if (kind === 'hyd') { // a dome of four-petalled florets
    const n = 46; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = Math.acos(1 - t * 1.25), az = i * 2.39996, d = [Math.sin(a) * Math.cos(az), Math.cos(a), Math.sin(a) * Math.sin(az)], fm = m.clone().multiply(geHeadM([d[0] * 0.8, d[1] * 0.8, d[2] * 0.8], d, 0.32, az));
      for (let k = 0; k < 4; k++) { tmp.makeRotationY(k * PI / 2 + 0.4).multiply(new THREE.Matrix4().makeRotationX(1.35)).multiply(new THREE.Matrix4().makeRotationY(PI)).multiply(new THREE.Matrix4().makeScale(0.75, 0.62, 0.75)); L.push(geColG(gePetalG(0, 1), fm.clone().multiply(tmp), C[0], C[1], 0.12)); } } } }
// a stem from a to b and a few leaves along it (into G)
function geStem(G, a, b, r, nl, ls) { const q = beamM(a[0], a[1], a[2], b[0], b[1], b[2]), g = cylG(r, r * 1.2, q.L, 4, true); g.rotateZ(-PI / 2); G.push(geColG(g, q.m || q, [0.2, 0.32, 0.12], [0.26, 0.4, 0.16]));
  for (let k = 0; k < (nl || 0); k++) { const t = 0.3 + 0.5 * k / Math.max(1, nl), p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], az = Math.random() * TAU, d = [Math.cos(az) * 0.8, 0.45, Math.sin(az) * 0.8];
    G.push(geColG(geLeafG(), geHeadM(p, d, ls || 0.07, Math.random() * TAU), [0.08, 0.2, 0.06], [0.16, 0.32, 0.1], 0.2)); } }
// a bouquet: heads on a dome over the vase's mouth (x, y, z = the mouth's centre). o: { R, h, n, mix: [[kind, colour, weight]...], s (head size), lv (rim leaves) }
function geBouquet(B, x, y, z, o) { geFlMats(); const L = [], G = [], R = o.R, n = o.n, mixW = o.mix.reduce((t, k) => t + k[2], 0), th = o.th || 1.25, c = [x, y + o.h, z];
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = Math.acos(1 - t * (1 - Math.cos(th))), az = i * 2.39996 + (o.spin || 0), d = [Math.sin(a) * Math.cos(az), Math.cos(a), Math.sin(a) * Math.sin(az)];
    let pick = Math.random() * mixW, kd = o.mix[0]; for (const k of o.mix) { if ((pick -= k[2]) <= 0) { kd = k; break; } }
    const rr = R * (0.88 + Math.random() * 0.18), p = [c[0] + d[0] * rr * (o.sx || 1), c[1] + d[1] * rr * (o.sy || 1), c[2] + d[2] * rr * (o.sx || 1)], sz = (o.s || 0.05) * (kd[0] === 'peony' ? 1.5 : kd[0] === 'hyd' ? 1.9 : 1) * (0.85 + Math.random() * 0.3);
    geBloom(L, geHeadM(p, [d[0] * 0.8, d[1] * 0.8 + 0.35, d[2] * 0.8], sz, Math.random() * TAU), kd[0], kd[1]);
    // the sepals under a rose, the stem down into the vase
    if (kd[0] === 'rose') for (let k = 0; k < 5; k++) { const sm = geHeadM(p, [d[0] * 0.8, d[1] * 0.8 + 0.35, d[2] * 0.8], sz, k * TAU / 5).multiply(new THREE.Matrix4().makeTranslation(0, -0.06, 0)).multiply(new THREE.Matrix4().makeRotationX(2.0)).multiply(new THREE.Matrix4().makeScale(0.5, 0.75, 0.5)); G.push(geColG(geLeafG(3), sm, [0.14, 0.26, 0.08], [0.2, 0.34, 0.12])); }
    geStem(G, [x + (Math.random() - 0.5) * 0.03, y - 0.04, z + (Math.random() - 0.5) * 0.03], [p[0] - d[0] * sz * 0.4, p[1] - d[1] * sz * 0.4 - sz * 0.3, p[2] - d[2] * sz * 0.4], 0.0035 * (o.s || 0.05) / 0.05, 0, (o.s || 0.05) * 1.3);
    for (let k = 0; k < 2; k++) { const az2 = Math.random() * TAU, dl = [d[0] + Math.cos(az2) * 0.7, d[1] * 0.5 - 0.1, d[2] + Math.sin(az2) * 0.7]; G.push(geColG(geLeafG(), geHeadM([p[0] - d[0] * sz * 0.9, p[1] - d[1] * sz * 0.9 - sz * 0.4, p[2] - d[2] * sz * 0.9], dl, (o.s || 0.05) * 1.9 * (0.8 + Math.random() * 0.4), Math.random() * TAU), [0.06, 0.17, 0.05], [0.15, 0.3, 0.1], 0.25)); } }
  // greenery round the rim, arching out over the vase
  for (let k = 0; k < (o.lv || 10); k++) { const az = k / (o.lv || 10) * TAU + Math.random() * 0.4, d = [Math.cos(az), 0.1 + Math.random() * 0.4, Math.sin(az)];
    G.push(geColG(geLeafG(), geHeadM([x + d[0] * R * 0.3, y + o.h * 0.5 + R * 0.1, z + d[2] * R * 0.3], d, (o.s || 0.05) * 2.6 * (0.8 + Math.random() * 0.4), Math.random() * TAU), [0.06, 0.16, 0.05], [0.14, 0.28, 0.09], 0.25)); }
  for (const g of L) B.add(g, MATS.geFlowerV, null); for (const g of G) B.add(g, MATS.geLeafV, null); }
// vases (the mouth's height is returned): crystal, silver or blanc-de-chine porcelain
function geVase(B, x, y, z, s, kind) { const M = MATS, pr = kind === 'urn' ? [[0, 0], [0.07, 0], [0.075, 0.02], [0.04, 0.05], [0.05, 0.09], [0.11, 0.17], [0.12, 0.24], [0.09, 0.3], [0.07, 0.33], [0.1, 0.36], [0, 0.36]] : kind === 'bud' ? [[0, 0], [0.035, 0], [0.04, 0.02], [0.03, 0.12], [0.012, 0.2], [0.016, 0.22], [0, 0.22]] : [[0, 0], [0.05, 0], [0.06, 0.02], [0.045, 0.06], [0.07, 0.16], [0.075, 0.2], [0, 0.2]];
  B.add(latheG(pr.map(p => [p[0] * s, p[1] * s]), 20), kind === 'urn' ? M.gePorc : kind === 'silver' ? M.geSilver : M.geCrysH, mtx(x, y, z)); return y + pr[pr.length - 1][1] * s; }
// the old signature, now in 3-D: s = 1 is a table bouquet about 0.35 m across
function geFlowers(B, x, y, z, s, kind) { const top = geVase(B, x, y, z, s, kind === 'urn' ? 'urn' : 'crystal');
  geBouquet(B, x, top, z, { R: 0.12 * s, h: 0.015 * s, n: Math.round(12 * Math.min(1.6, s)), s: 0.036 * s, th: 1.35, lv: 12, mix: kind === 'grand' ? [['peony', 'blush', 3], ['rose', 'ivory', 4], ['hyd', 'white', 2], ['rose', 'peach', 2]] : kind === 'blush' ? [['rose', 'blush', 3], ['peony', 'blush', 1], ['rose', 'ivory', 2]] : [['rose', 'white', 5], ['rose', 'ivory', 2]] }); }
// a white Phalaenopsis in a porcelain cachepot: broad leaves, two arching spikes of flowers
function geOrchid(B, x, y, z, s, ry) { geFlMats(); const M = MATS, L = [], G = [], tmp = new THREE.Matrix4();
  B.add(latheG([[0, 0], [0.06, 0], [0.07, 0.01], [0.075, 0.11], [0.08, 0.12], [0.0, 0.12]].map(p => [p[0] * s, p[1] * s]), 20), M.gePorc, mtx(x, y, z)); const top = y + 0.12 * s;
  for (let k = 0; k < 4; k++) { const az = (ry || 0) + k * PI / 2 + 0.3, d = [Math.cos(az), 0.35, Math.sin(az)]; G.push(geColG(geLeafG(), geHeadM([x, top, z], d, 0.2 * s, az + PI / 2).multiply(new THREE.Matrix4().makeScale(2.0, 1, 1)), [0.1, 0.22, 0.08], [0.18, 0.34, 0.12], 0.1)); }
  for (const sd of [-1, 1]) { const az = (ry || 0) + (sd > 0 ? 0.2 : PI + 0.5), pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8, r = 0.2 * s * t * t, h = 0.42 * s * Math.sin(t * PI * 0.62) / Math.sin(PI * 0.62); pts.push([x + Math.cos(az) * r, top + h + (sd > 0 ? 0.04 * s : 0), z + Math.sin(az) * r]); }
    for (let i = 0; i < 8; i++) geStem(G, pts[i], pts[i + 1], 0.0025 * s, 0);
    for (let i = 3; i <= 8; i++) { const p = pts[i], f = 0.035 * s * (i === 8 ? 0.6 : 1), fm = geHeadM(p, [Math.cos(az) * 0.9, -0.15, Math.sin(az) * 0.9], f, i);
      for (let k = 0; k < 5; k++) { const wide = k % 2 === 0 && k < 4; tmp.makeRotationY(k * TAU / 5).multiply(new THREE.Matrix4().makeRotationX(1.45)).multiply(new THREE.Matrix4().makeRotationY(PI)).multiply(new THREE.Matrix4().makeScale(wide ? 1.5 : 0.8, 1, wide ? 1.5 : 0.8)); L.push(geColG(gePetalG(0.05, 2), fm.clone().multiply(tmp), [0.92, 0.88, 0.86], [0.99, 0.98, 0.97])); }
      L.push(geColG(gePetalG(0, 1), fm.clone().multiply(new THREE.Matrix4().makeRotationX(0.6)).multiply(new THREE.Matrix4().makeScale(0.5, 0.55, 0.5)), [0.85, 0.5, 0.55], [0.95, 0.85, 0.5])); } }
  for (const g of L) B.add(g, M.geFlowerV, null); for (const g of G) B.add(g, M.geLeafV, null); }
// a kentia palm in a jardinière: arching fronds of paired leaflets
function geKentia(B, x, z, h) { geFlMats(); const M = MATS, G = [];
  B.add(latheG([[0, 0], [0.16, 0], [0.18, 0.04], [0.2, 0.36], [0.23, 0.4], [0.22, 0.43], [0, 0.43]], 24), M.gePorc, mtx(x, 0, z)); for (const y of [0.05, 0.36]) geCyl(x, z, y, y + 0.025, y > 0.2 ? 0.205 : 0.185, y > 0.2 ? 0.205 : 0.185, M.geGold, 24);
  for (let f = 0; f < 9; f++) { const az = f * 2.39996, up = 0.45 + (f % 3) * 0.35, L = h * (0.75 + (f % 4) * 0.08), pts = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10, r = L * t * Math.cos(up) * (0.6 + 0.4 * t), hh = L * Math.sin(up + 0.6) * Math.sin(t * PI * 0.55) - 0.25 * L * t * t * t; pts.push([x + Math.cos(az) * r, 0.43 + 0.15 + hh, z + Math.sin(az) * r]); }
    for (let i = 0; i < 10; i++) geStem(G, pts[i], pts[i + 1], 0.006 * (1 - i / 12), 0);
    for (let i = 1; i < 10; i++) for (let hf = 0; hf < 2; hf++) { const p = hf ? pts[i].map((v, j) => (v + pts[i + 1][j]) / 2) : pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], ll = Math.hypot(dx, dz) || 1;
      for (const sd of [-1, 1]) { const d = [dx * 0.4 - dz / ll * sd * 0.9, dy * 0.4 - 0.25, dz * 0.4 + dx / ll * sd * 0.9]; G.push(geColG(geLeafG(3), geHeadM(p, d, 0.24 * h * (1 - Math.abs(i - 5.5) / 8), az).multiply(new THREE.Matrix4().makeScale(0.16, 1, 1)), [0.1, 0.2, 0.07], [0.2, 0.36, 0.13], 0.15)); } } }
  for (const g of G) B.add(g, M.geLeafV, null); colCirc(x, z, 0.26, 'plant'); aoBlob(x, z, 0.3, 0.3, 0.45); }
// a puffy pillow (w wide, h tall, t thick), from a sphere pushed into a squircle with thin seams
function gePillowG(w, h, t) { const g = new THREE.SphereGeometry(1, 28, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sx = Math.sign(x) * Math.pow(Math.abs(x), 0.3), sy = Math.sign(y) * Math.pow(Math.abs(y), 0.3), e = 1 - 0.5 * Math.pow(Math.max(Math.abs(sx), Math.abs(sy)), 5);
    p.setXYZ(i, sx * w / 2, sy * h / 2, z * t / 2 * e); }
  g.computeVertexNormals(); return g; }
// a Venetian mirror's etched border: four mitred strips of Ollie's engraved glass round a w x h mirror, bw wide
function geVeniceFrame(W, a, y, w, h, bw, off) { const M = MATS; if (!M.geVenice) return; const asp = 1024 / 639, pos = [], uv = [], idx = [];
  const side = (ox, oy, ux, uy, nx, ny, Lo) => { const n = Math.max(1, Math.round(Lo / (bw * asp))), per = Lo / n, b = pos.length / 3,
      P = [[ox - ux * Lo / 2, oy - uy * Lo / 2], [ox + ux * Lo / 2, oy + uy * Lo / 2], [ox + ux * (Lo / 2 - bw) - nx * bw, oy + uy * (Lo / 2 - bw) - ny * bw], [ox - ux * (Lo / 2 - bw) - nx * bw, oy - uy * (Lo / 2 - bw) - ny * bw]];
    const U = [0, Lo / per, (Lo - bw) / per, bw / per], V = [1, 1, 0, 0]; for (let k = 0; k < 4; k++) { pos.push(P[k][0], P[k][1], 0); uv.push(U[k], V[k]); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  side(0, h / 2, 1, 0, 0, 1, w); side(w / 2, 0, 0, -1, 1, 0, h); side(0, -h / 2, -1, 0, 0, -1, w); side(-w / 2, 0, 0, 1, -1, 0, h);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); if (g.attributes.normal.getZ(0) < 0) geFlip(g);
  SB.add(g, M.geVenice, kitWM(W, a, y, off || 0.016)); }
// a back-to-wall WC (lid down, the flush plate on the wall) or a bidet with its deck mixer; against a wall at (x, z), facing ry
function geWC(B, x, z, ry, bidet) { const M = MATS, P = kitP(B, x, 0, z, ry), zz = 0.34;
  const prof = [[0, 0], [0.13, 0], [0.125, 0.03], [0.105, 0.12], [0.11, 0.22], [0.16, 0.3], [0.185, 0.36], [0.19, 0.39]];
  P(latheG(bidet ? prof.concat([[0.172, 0.4], [0.15, 0.33], [0.08, 0.25], [0, 0.24]]) : prof.concat([[0.17, 0.395], [0, 0.39]]), 28), M.gePorc, 0, 0, zz, 0, 0, 0, 1, 1, 1.42);
  P(boxG(0.34, 0.39, 0.2), M.gePorc, 0, 0.195, 0.1);
  if (!bidet) { P(cylG(0.19, 0.19, 0.022, 32), M.gePorc, 0, 0.401, zz, 0, 0, 0, 1, 1, 1.4); P(cylG(0.18, 0.186, 0.028, 32), M.gePorc, 0, 0.425, zz + 0.01, 0, 0, 0, 1, 1, 1.38); P(boxG(0.24, 0.03, 0.08), M.gePorc, 0, 0.415, 0.06);
    P(boxG(0.24, 0.16, 0.012), M.geChrome, 0, 1.0, 0.006); for (const lx of [-0.05, 0.05]) P(boxG(0.08, 0.1, 0.008), M.geChrome, lx, 1.0, 0.014); }
  else { P(cylG(0.016, 0.02, 0.1, 12), M.geChrome, 0, 0.44, 0.1); P(geTubeG([[0, 0.49, 0.1], [0, 0.51, 0.14], [0, 0.48, 0.18]], 0.008, 8, 6), M.geChrome, 0, 0, 0); P(boxG(0.012, 0.012, 0.06), M.geChrome, 0, 0.5, 0.08); }
  colRect(x - Math.sin(ry) * -0.32, z - Math.cos(ry) * -0.32, 0.2, 0.3, ry, bidet ? 'bidet' : 'wc'); aoBlob(x + Math.sin(ry) * 0.3, z + Math.cos(ry) * 0.3, 0.22, 0.32, 0.4, ry); }
// a table lamp with a gilt column and a pleated silk shade (kitLamp)
function geLamp(B, x, y, z, key, grp, sc) { kitLamp(B, x, y, z, key, grp, sc || 1, { base: MATS.geGold, shade: MATS.geShade, trim: MATS.geGoldM, bulb: MATS.geBulb }); }
// a picture in a gilt frame on a wall
function gePicture(W, a, y, w, h, mat, fw) { const M = MATS, p = kitOnWall(W, a, y, 0.03), M0 = mtx(p.x, p.y, p.z, 0, p.ry, 0), L = (g, m, lx, ly, lz) => SB.add(g, m, M0.clone().multiply(mtx(lx, ly, lz)));
  L(planeUV(w, h, [0, 0, 1, 1]), mat, 0, 0, 0.004); fw = fw || 0.07; L(boxG(w + fw * 2, h + fw * 2, 0.03), M.geGoldM, 0, 0, -0.016);
  for (const s of [-1, 1]) { L(geRB(w + fw * 2, fw, 0.045, 0.012, 2), M.geGild, 0, s * (h / 2 + fw / 2), 0.012); L(geRB(fw, h, 0.045, 0.012, 2), M.geGild, s * (w / 2 + fw / 2), 0, 0.012); } }
// ---------- pieces from the hotel's photos (v65) ----------
// a club armchair in mustard velvet: a rounded back, flared track arms, dark tapered legs, a damask cushion. Faces +z before ry
function geClubChair(B, x, z, ry, o) { o = o || {}; const M = MATS, U = o.uph || M.geVelM, P = kitP(B, x, 0, z, ry), cs = Math.cos(ry), sn = Math.sin(ry), W = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
  // R9 round 6: ChatGPT's model (18_models.js; only with the Models switch). It is the old chair turned by PI, so ry - PI places it
  if (modelPut(x < 0 ? 'bedroom' : 'salon', 'club_chair', mtx(x, 0, z, 0, ry - PI, 0), { velMust: U, damaskC: o.cushion || M.geDamC, geLegWood: M.geLacq })) { aoBlob(x, z, 0.46, 0.46, 0.5, ry); colCirc(x, z, 0.42, 'chair'); return; }
  P(geRB(0.78, 0.26, 0.8, 0.05, 3), U, 0, 0.29, 0); P(geRB(0.6, 0.12, 0.62, 0.05, 3), U, 0, 0.47, 0.06);
  for (const s of [-1, 1]) { P(geRB(0.16, 0.36, 0.82, 0.07, 3), U, s * 0.33, 0.5, 0.0, 0, s * 0.06, 0); P(new THREE.CylinderGeometry(0.085, 0.08, 0.84, 18), U, s * 0.34, 0.66, 0.0, PI / 2, s * 0.06, 0); }
  P(geRB(0.76, 0.5, 0.2, 0.09, 3), U, 0, 0.72, -0.32, -0.1, 0, 0); P(new THREE.CylinderGeometry(0.1, 0.1, 0.72, 20), U, 0, 0.94, -0.34, 0, 0, PI / 2);
  if (o.tuft) for (const [bx, by] of [[-0.18, 0.62], [0, 0.62], [0.18, 0.62], [-0.09, 0.8], [0.09, 0.8]]) P(new THREE.SphereGeometry(0.012, 8, 6), U, bx, by, -0.215);
  P(geRB(0.42, 0.4, 0.12, 0.06, 3), o.cushion || M.geDamC, 0.02, 0.68, -0.18, -0.25, 0.1, 0);
  for (const [lx, lz] of [[-0.32, 0.3], [0.32, 0.3], [-0.32, -0.32], [0.32, -0.32]]) { const [px, pz] = W(lx, lz); geLeg(B, M.geLacq, [px, 0, pz], [px, 0.17, pz], 0.017, 0.026, 10); }
  aoBlob(x, z, 0.46, 0.46, 0.5, ry); colCirc(x, z, 0.42, 'chair'); }
// a roll-arm sofa in blush crushed velvet: two seat cushions, three back cushions, damask throw pillows. Faces +z before ry
function geRollSofa(B, x, z, ry, wd) { const M = MATS, U = M.geVelB, P = kitP(B, x, 0, z, ry), cs = Math.cos(ry), sn = Math.sin(ry), W = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
  if (Math.abs(wd - 2.3) < 0.01 && modelPut('salon', 'sofa_blush', mtx(x, 0, z, 0, ry - PI, 0), { velBlush: U, damaskC: M.geDamC, geLegWood: M.geLacq })) { aoBlob(x, z, wd / 2 + 0.1, 0.52, 0.55, ry); return; }
  P(geRB(wd, 0.3, 0.92, 0.05, 3), U, 0, 0.27, 0); for (const s of [-1, 1]) { P(geRB(wd / 2 - 0.2, 0.16, 0.66, 0.07, 3), U, s * (wd / 4 - 0.05), 0.5, 0.08);
    P(geRB(0.2, 0.36, 0.9, 0.06, 3), U, s * (wd / 2 - 0.1), 0.5, 0); P(new THREE.CylinderGeometry(0.11, 0.1, 0.92, 20), U, s * (wd / 2 - 0.1), 0.7, 0, PI / 2, 0, 0); }
  P(geRB(wd - 0.1, 0.44, 0.2, 0.08, 3), U, 0, 0.66, -0.36, -0.06, 0, 0); const nb = 3; for (let k = 0; k < nb; k++) P(geRB((wd - 0.46) / nb - 0.02, 0.46, 0.2, 0.1, 3), U, -((wd - 0.46) / 2) + ((wd - 0.46) / nb) * (k + 0.5), 0.78, -0.2, -0.22, 0, 0);
  for (const [lx, m, r] of [[-(wd / 2 - 0.42), M.geDamC, 0.18], [wd / 2 - 0.42, M.geDamC, -0.16]]) P(geRB(0.4, 0.4, 0.13, 0.06, 3), m, lx, 0.72, -0.05, -0.3, r, 0);
  for (const [lx, lz] of [[-(wd / 2 - 0.08), 0.36], [wd / 2 - 0.08, 0.36], [-(wd / 2 - 0.08), -0.36], [wd / 2 - 0.08, -0.36]]) { const [px, pz] = W(lx, lz); geLeg(B, M.geLacq, [px, 0, pz], [px, 0.13, pz], 0.02, 0.026, 10); }
  aoBlob(x, z, wd / 2 + 0.1, 0.52, 0.55, ry); }
// a Directoire side table: black iron frame with brass collars and cross stretchers, two white marble shelves
function geEtagere(B, x, z, w, d, h) { const M = MATS; for (const y of [0.16, h - 0.02]) geBox(x - w / 2, x + w / 2, y, y + 0.025, z - d / 2, z + d / 2, M.geMarble);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const px = x + sx * (w / 2 - 0.015), pz = z + sz * (d / 2 - 0.015); geLeg(B, M.geIronB, [px, 0, pz], [px, h, pz], 0.011, 0.011, 8); for (const y of [0.04, h - 0.04]) geCyl(px, pz, y - 0.012, y + 0.012, 0.016, 0.016, M.geBrass, 10); geCyl(px, pz, h + 0.003, h + 0.018, 0.018, 0.014, M.geBrass, 10); }
  for (const sz of [-1, 1]) { const zz = z + sz * (d / 2 - 0.015); geLeg(B, M.geIronB, [x - w / 2 + 0.02, 0.2, zz], [x + w / 2 - 0.02, h - 0.06, zz], 0.006, 0.006, 6); geLeg(B, M.geIronB, [x + w / 2 - 0.02, 0.2, zz], [x - w / 2 + 0.02, h - 0.06, zz], 0.006, 0.006, 6); }
  geBox(x - w / 2 + 0.01, x + w / 2 - 0.01, h - 0.035, h - 0.02, z - d / 2 - 0.003, z - d / 2 + 0.003, M.geBrass); colRect(x, z, w / 2, d / 2, 0, 'table'); }
// a ginger-jar lamp: a glazed porcelain jar on a gilt foot, a brass fitting and a pleated ivory shade
function geJarLamp(B, x, y, z, key, grp, sc) { const M = MATS; sc = sc || 1; const j = [[0, 0], [0.06, 0], [0.065, 0.015], [0.09, 0.04], [0.125, 0.12], [0.13, 0.19], [0.11, 0.27], [0.07, 0.31], [0.05, 0.33], [0, 0.335]].map(p => [p[0] * sc, p[1] * sc]);
  B.add(cylG(0.075 * sc, 0.085 * sc, 0.03 * sc, 24), M.geGold, mtx(x, y + 0.015 * sc, z)); B.add(latheG(j, 28), M.gePorcJ, mtx(x, y + 0.03 * sc, z));
  kitLamp(B, x, y + 0.36 * sc, z, key, grp, sc * 1.15, { base: M.geGold, shade: M.geShade, trim: M.geGoldM, bulb: M.geBulb }); }
// a brass swing-arm reading lamp on a wall (W), its cone shade turned towards the bed
function geSwingLamp(W, a, y, side) { const M = MATS, p = kitOnWall(W, a, y, 0.0), cs = Math.cos(p.ry), sn = Math.sin(p.ry), T = (lx, ly, lz) => [p.x + lx * cs + lz * sn, p.y + ly, p.z - lx * sn + lz * cs];
  SB.add(geRB(0.07, 0.14, 0.02, 0.008, 2), M.geGold, mtx(...T(0, 0, 0.01), 0, p.ry, 0)); SB.add(geTubeG([T(0, 0, 0.02), T(0, 0.02, 0.12), T(side * 0.1, 0.03, 0.26), T(side * 0.18, 0.06, 0.3), T(side * 0.2, 0.12, 0.3)], 0.007, 16, 6), M.geGold, null);
  const q = T(side * 0.2, 0.1, 0.3); SB.add(cylG(0.018, 0.04, 0.08, 16, true), M.geGold, mtx(q[0], q[1], q[2], 0.5, 0, 0)); SB.add(new THREE.SphereGeometry(0.014, 8, 6), M.geBulb, mtx(q[0], q[1] - 0.03, q[2])); }
// a plain side chair: mahogany frame, a seat in mustard velvet, two back rails. Faces +z before ry
function geChairS(B, x, z, ry, seat) { const M = MATS, P = kitP(B, x, 0, z, ry), cs = Math.cos(ry), sn = Math.sin(ry), W = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
  for (const [lx, lz, h] of [[-0.2, 0.2, 0.44], [0.2, 0.2, 0.44], [-0.2, -0.2, 0.92], [0.2, -0.2, 0.92]]) { const [px, pz] = W(lx, lz); geLeg(B, M.geMahog, [px, 0, pz], [px, h, pz], 0.018, 0.016, 8); }
  P(boxG(0.44, 0.04, 0.44), M.geMahog, 0, 0.43, 0); P(geRB(0.42, 0.06, 0.42, 0.025, 2), seat || M.geVelM, 0, 0.475, 0.0);
  for (const y of [0.66, 0.86]) P(boxG(0.4, 0.05, 0.022), M.geMahog, 0, y, -0.205); aoBlob(x, z, 0.26, 0.26, 0.4, ry); colCirc(x, z, 0.25, 'chair'); }
// a mirror in a dark wood frame on a wall
function geMirrorFrame(W, a, y, w, h) { const M = MATS, p = kitOnWall(W, a, y, 0.02), M0 = mtx(p.x, p.y, p.z, 0, p.ry, 0), L = (g, m, lx, ly, lz) => SB.add(g, m, M0.clone().multiply(mtx(lx, ly, lz)));
  L(planeUV(w, h, [0, 0, 1, 1]), M.geMirror, 0, 0, 0.002); for (const s of [-1, 1]) { L(geRB(w + 0.16, 0.08, 0.04, 0.012, 2), M.geMahog, 0, s * (h / 2 + 0.04), 0.01); L(geRB(0.08, h, 0.04, 0.012, 2), M.geMahog, s * (w / 2 + 0.04), 0, 0.01); }
  for (const s of [-1, 1]) L(boxG(w + 0.02, 0.008, 0.012), M.geGoldM, 0, s * (h / 2 + 0.004), 0.02); }
// ---------- the living room ----------
function geLiving() {
  const B = SB, M = MATS, H = GE.H, sx = GE.sofaX, sz = GE.seatS[1];
  // the sofa: roll arms in blush crushed velvet in the deep north bay, facing the tower; iron-and-brass étagères with ginger-jar lamps at its ends
  { const wd = 2.3; geRollSofa(B, sx, sz, PI, wd); colRect(sx, sz + 0.27, wd / 2, 0.2, 0, 'sofa'); for (const s of [-1, 1]) colRect(sx + s * (wd / 2 - 0.1), sz, 0.1, 0.46, 0, 'sofa');
    for (const gx of [sx - wd / 2 - 0.3, sx + wd / 2 + 0.32]) { const z = sz + 0.21; geEtagere(B, gx, z, 0.5, 0.5, 0.6); geJarLamp(B, gx, 0.625, z, gx < sx ? 'geLampA' : 'geLampB', 1, 0.95); }
    PL.geLampS = [sx, 1.55, sz + 0.1];
    // a cashmere throw over the right arm, a book left open face-down on the left cushion
    { const P = kitP(B, sx, 0, sz, PI); P(geRB(0.36, 0.03, 0.7, 0.012, 2), M.geThrow || M.geLinenW, wd / 2 - 0.12, 0.79, 0.02, 0, 0, 0.35); P(geRB(0.34, 0.02, 0.62, 0.008, 2), M.geThrow || M.geLinenW, wd / 2 - 0.02, 0.6, 0.02, 0, 0, 1.45);
      P(boxG(0.15, 0.022, 0.21), M.geLacqG, -0.42, 0.6, 0.12, 0, 0.3, 0); P(boxG(0.142, 0.018, 0.2), M.geLinenW, -0.42, 0.596, 0.12, 0, 0.3, 0); } }
  // the coffee table: black glass on a black-and-brass frame with crossed stretchers; white roses, macarons on silver, books
  { const x = sx, z = sz - 1.3, w = 1.25, d = 0.7, h = 0.43; geBox(x - w / 2, x + w / 2, h - 0.018, h, z - d / 2, z + d / 2, M.geGlassBk); geBox(x - w / 2 - 0.012, x + w / 2 + 0.012, h - 0.03, h - 0.018, z - d / 2 - 0.012, z + d / 2 + 0.012, M.geBrass);
    for (const [ax, az] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const px = x + ax * (w / 2 - 0.02), pz = z + az * (d / 2 - 0.02); geLeg(B, M.geIronB, [px, 0, pz], [px, h - 0.03, pz], 0.012, 0.012, 8); geCyl(px, pz, 0, 0.03, 0.017, 0.017, M.geBrass, 10); }
    geLeg(B, M.geIronB, [x - w / 2 + 0.03, 0.12, z - d / 2 + 0.03], [x + w / 2 - 0.03, 0.12, z + d / 2 - 0.03], 0.008, 0.008, 6); geLeg(B, M.geIronB, [x + w / 2 - 0.03, 0.12, z - d / 2 + 0.03], [x - w / 2 + 0.03, 0.12, z + d / 2 - 0.03], 0.008, 0.008, 6);
    geFlowers(B, x - 0.4, h, z + 0.08, 0.85); geCyl(x + 0.26, z + 0.02, h, h + 0.012, 0.17, 0.17, M.geSilver, 32);
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, r = k === 8 ? 0 : 0.095; geMacaron(B, x + 0.26 + Math.cos(a) * r, h + 0.018, z + 0.02 + Math.sin(a) * r, [M.geMacP, M.geMacG, M.geMacY][k % 3]); }
    geBox(x - 0.13, x + 0.17, h, h + 0.035, z - 0.28, z - 0.06, M.geLinenW); geBox(x - 0.12, x + 0.16, h + 0.035, h + 0.065, z - 0.27, z - 0.07, M.geBlack); geBox(x - 0.1, x + 0.14, h + 0.065, h + 0.08, z - 0.25, z - 0.09, M.geLacqG);
    aoBlob(x, z, 0.68, 0.42, 0.35); colRect(x, z, w / 2 + 0.02, d / 2 + 0.02, 0, 'table'); }
  // two mustard velvet armchairs at the table's front corners, turned in to the sofa
  geClubChair(B, sx - 1.25, sz - 2.05, 0.83); geClubChair(B, sx + 1.25, sz - 2.05, -0.83);
  // the centre table under the chandelier: a round gilt guéridon with a marble top, a grand bouquet of peonies, roses and hydrangeas, candles
  { const x = GE.ctr[0], z = GE.ctr[1], h = 0.76, r = 0.55; geCyl(x, z, h - 0.04, h, r, r, M.geMarble, 40); geCyl(x, z, h - 0.07, h - 0.04, r - 0.02, r - 0.02, M.geGold, 40); B.add(new THREE.TorusGeometry(r - 0.025, 0.012, 6, 48), M.geGold, mtx(x, h - 0.06, z, PI / 2, 0, 0));
    B.add(latheG([[0, 0], [0.2, 0], [0.21, 0.03], [0.13, 0.08], [0.06, 0.14], [0.045, 0.3], [0.07, 0.36], [0.04, 0.42], [0.04, 0.6], [0.08, 0.64], [0.12, 0.69], [0, 0.69]], 20), M.geGold, mtx(x, 0, z));
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + 0.5; geCabLeg(B, x + Math.cos(a) * 0.12, 0.2, z + Math.sin(a) * 0.12, Math.cos(a), Math.sin(a), 0.2, 0.02); }
    const top = geVase(B, x, h, z, 1.6, 'urn'); geBouquet(B, x, top, z, { R: 0.32, h: 0.05, n: 40, s: 0.052, th: 1.55, sy: 0.92, lv: 26, mix: [['peony', 'blush', 4], ['rose', 'ivory', 5], ['hyd', 'white', 3], ['rose', 'peach', 2], ['peony', 'cream', 1]] });
    for (const [a, rr] of [[0.6, 0.38], [2.5, 0.4], [4.4, 0.37]]) { const cx = x + Math.cos(a) * rr, cz = z + Math.sin(a) * rr; B.add(latheG([[0, 0], [0.04, 0], [0.035, 0.012], [0.012, 0.03], [0.01, 0.1], [0.024, 0.11], [0, 0.11]], 12), M.geGold, mtx(cx, h, cz)); geCyl(cx, cz, h + 0.11, h + 0.27, 0.011, 0.011, M.geWax, 8); geCyl(cx, cz, h + 0.27, h + 0.29, 0.004, 0.007, M.geFlame, 6); }
    aoBlob(x, z, r + 0.05, r + 0.05, 0.5); colCirc(x, z, r, 'table'); }
  // by the fire: a bergère in damask turned to the hearth, a little marble table, a footstool
  { const unBg = modelPutRef('salon', 'bergere', mtx(1.02, 0, 3.8, 0, -2.76 - PI, 0)) ? modelHide() : null;   // R9 R6 model (18_models.js), only with the Models switch
    geBergere(B, 1.02, 0, 3.8, -2.76, { uph: M.geDamC || M.geDamask, cushion: M.geVelM }); if (unBg) unBg(); geCyl(0.5, 4.3, 0.6, 0.625, 0.19, 0.19, M.geMarble, 28); geLeg(B, M.geGold, [0.5, 0, 4.3], [0.5, 0.6, 4.3], 0.018, 0.014, 10); geCyl(0.5, 4.3, 0, 0.02, 0.12, 0.12, M.geGold, 20);
    geOrchid(B, 0.5, 0.625, 4.3, 0.75, 0.8); colCirc(0.5, 4.3, 0.2, 'table'); }
  // the chimneypiece on the east wall: white marble, a mirror in a gilt frame above it, a clock and candlesticks on the shelf
  { let cut = modelPutRef('salon', 'chimneypiece');   // R9 R6 model: its marble surround and hearth (to the mirror) come from the model
    const W = kitWall('x', 0, 1), zc = 2.35, w = 1.56, h = 1.16, d = 0.36, P = (g, m, a, y, off) => cut && m === MATS.geMarble ? g : SB.add(g, m, kitWM(W, zc + a, y, off));
    P(boxG(w, 0.06, d + 0.06), M.geMarble, 0, h - 0.03, (d + 0.06) / 2); P(boxG(w - 0.08, 0.05, d), M.geMarble, 0, h - 0.085, d / 2);
    for (const s of [-1, 1]) { P(boxG(0.22, h - 0.11, d), M.geMarble, s * (w / 2 - 0.11), (h - 0.11) / 2, d / 2); P(geRB(0.06, h - 0.25, 0.05, 0.02), M.geMarble, s * (w / 2 - 0.12), (h - 0.11) / 2, d + 0.02); }
    P(boxG(w - 0.44, 0.24, d), M.geMarble, 0, h - 0.23, d / 2); P(boxG(w - 0.36, 0.06, 0.02), M.geBrass, 0, 0.04, d + 0.12);
    { const ih = h - 0.35, iw = w / 2 - 0.22;   // the opening: 2*iw wide, ih high, d deep
      P(boxG(2 * iw - 0.12, ih - 0.02, 0.03), M.geIronF, 0, (ih - 0.02) / 2 + 0.02, 0.015); P(geRB(0.62, 0.44, 0.012, 0.05, 3), M.geIronF, 0, 0.36, 0.037);
      for (const sd of [-1, 1]) { const a0 = sd * (iw - 0.06), a1 = sd * (iw - 0.002), L = Math.hypot(a1 - a0, d - 0.03), g = boxG(0.02, ih, L).rotateY(Math.atan2(a1 - a0, d - 0.03)); P(g, M.geBrick, (a0 + a1) / 2, ih / 2, 0.03 + (d - 0.03) / 2); }
      P(boxG(2 * iw - 0.02, 0.008, d - 0.02), M.geBrick, 0, 0.018, d / 2);
      // the basket grate on its legs, three logs, embers under them
      P(boxG(0.48, 0.012, 0.2), M.geIronF, 0, 0.1, 0.17); for (const lx of [-0.21, 0.21]) { P(boxG(0.025, 0.1, 0.025), M.geIronF, lx, 0.05, 0.09); P(boxG(0.025, 0.1, 0.025), M.geIronF, lx, 0.05, 0.25); }
      for (let k = 0; k < 6; k++) P(cylG(0.007, 0.007, 0.12, 6), M.geIronF, -0.2 + k * 0.08, 0.16, 0.275); P(cylG(0.009, 0.009, 0.5, 8).rotateZ(PI / 2), M.geIronF, 0, 0.215, 0.276);
      for (const sd of [-1, 1]) P(new THREE.SphereGeometry(0.022, 10, 8), M.geBrass, sd * 0.25, 0.235, 0.28);
      P(boxG(0.44, 0.004, 0.17), M.geEmber, 0, 0.11, 0.17);
      for (const [lx, ly, lz, r, rz] of [[-0.02, 0.155, 0.13, 0.05, 0.05], [0.03, 0.15, 0.215, 0.045, -0.06], [0, 0.225, 0.17, 0.042, 0.12]]) { P(cylG(r, r * 0.92, 0.46, 10).rotateZ(PI / 2 + rz), M.geLog, lx, ly, lz); }
      const fa = kitOnWall(W, zc, 0.16, 0.18), fl = kitOnWall(W, zc, 0.55, 0.9);
      GE.fire = kitFire([fa.x, fa.y, fa.z], { flames: [[0.0, -0.15, 0.15, 0.24, 0.1], [0.01, -0.04, 0.19, 0.32, 0.37], [-0.01, 0.07, 0.17, 0.28, 0.71], [0.0, 0.17, 0.12, 0.19, 0.93], [0.02, 0.0, 0.22, 0.18, 0.55]],
        light: { pos: [fl.x, fl.y, fl.z], color: 0xff8a3c, intensity: 0.75, range: 4.2 }, sparkTop: ih - 0.04 }); }
    P(boxG(w + 0.3, 0.02, 0.6), M.geMarble, 0, 0.004, 0.3);
    cut = false; P(planeUV(1.24, 1.32, [0, 0, 1, 1]), M.geMirror, 0, h + 0.82, 0.02);
    for (const s of [-1, 1]) { P(geRB(1.4, 0.08, 0.05, 0.015, 2), M.geGild, 0, h + 0.82 + s * 0.7, 0.03); P(geRB(0.08, 1.32, 0.05, 0.015, 2), M.geGild, s * 0.66, h + 0.82, 0.03); }
    P(geRB(0.3, 0.14, 0.06, 0.02, 2), M.geGild, 0, h + 1.56, 0.03);
    // the clock: a Louis XVI pendule in white marble and ormolu, an enamel dial with Roman hours and blued hands, columns, an urn on top
    { const y = h, o = 0.2; P(boxG(0.38, 0.035, 0.15), M.geGold, 0, y + 0.0175, o); P(boxG(0.34, 0.03, 0.13), M.geMarbleW, 0, y + 0.05, o); P(boxG(0.35, 0.008, 0.14), M.geGold, 0, y + 0.069, o);
      P(boxG(0.22, 0.25, 0.1), M.geMarbleW, 0, y + 0.198, o); P(boxG(0.24, 0.012, 0.12), M.geGold, 0, y + 0.329, o); P(boxG(0.2, 0.03, 0.09), M.geMarbleW, 0, y + 0.35, o);
      P(new THREE.CircleGeometry(0.07, 48), M.geDial, 0, y + 0.205, o + 0.0505); P(new THREE.TorusGeometry(0.073, 0.009, 8, 48), M.geGold, 0, y + 0.205, o + 0.051);
      P(new THREE.TorusGeometry(0.081, 0.004, 6, 48), M.geGold, 0, y + 0.205, o + 0.05);
      for (const sd of [-1, 1]) { P(cylG(0.013, 0.015, 0.24, 14), M.geGold, sd * 0.145, y + 0.193, o + 0.03); P(boxG(0.04, 0.012, 0.04), M.geGold, sd * 0.145, y + 0.079, o + 0.03); P(boxG(0.04, 0.012, 0.04), M.geGold, sd * 0.145, y + 0.317, o + 0.03);
        P(new THREE.SphereGeometry(0.012, 10, 8), M.geGold, sd * 0.17, y + 0.012, o + 0.06); P(new THREE.SphereGeometry(0.012, 10, 8), M.geGold, sd * 0.17, y + 0.012, o - 0.06);
      }
      P(latheG([[0, 0], [0.025, 0], [0.018, 0.012], [0.012, 0.02], [0.032, 0.05], [0.036, 0.07], [0.028, 0.09], [0.014, 0.1], [0.018, 0.11], [0.006, 0.125], [0, 0.13]], 16), M.geGold, 0, y + 0.365, o);
      P(geRB(0.16, 0.05, 0.012, 0.004, 2), M.geGold, 0, y + 0.115, o + 0.052); }
    for (const s of [-1, 1]) { const q = kitOnWall(W, zc + s * 0.55, h, 0.18); B.add(latheG([[0, 0], [0.06, 0], [0.05, 0.02], [0.018, 0.05], [0.014, 0.22], [0.03, 0.25], [0.01, 0.26], [0, 0.26]], 12), M.geGold, mtx(q.x, q.y, q.z)); geCyl(q.x, q.z, q.y + 0.26, q.y + 0.36, 0.011, 0.011, M.geWax, 8); geCyl(q.x, q.z, q.y + 0.36, q.y + 0.38, 0.004, 0.007, M.geFlame, 6); }
    colRect(d / 2 + 0.05, zc, d / 2 + 0.08, w / 2 + 0.02, 0, 'fireplace'); }
  // the chinoiserie panel over the sofa, between a pair of gilt sconces
  { const W = kitWall('z', GE.L.z1, -1); gePicture(W, sx, 1.95, 1.1, 1.1, M.geChin, 0.075); for (const s of [-1, 1]) geSconce(W, sx + s * 0.95, 1.85); }
  // the west wall: a marquetry commode under a gilt mirror, a bowl of roses and a pair of candlesticks on it
  { const z = 2.95; geCase(B, GE.L.x1 - 0.26, z, -PI / 2, 1.2, 0.5, 0.88, { drawers: 3 }); geMirrorFrame(kitWall('x', GE.L.x1, -1), z, 1.78, 0.95, 1.15); geFlowers(B, GE.L.x1 - 0.27, 0.88, z, 0.9, 'blush');
    for (const dz of [-0.44, 0.44]) { const cx = GE.L.x1 - 0.27, cz = z + dz; B.add(latheG([[0, 0], [0.055, 0], [0.05, 0.02], [0.016, 0.05], [0.012, 0.24], [0.028, 0.27], [0.01, 0.28], [0, 0.28]], 12), M.geGold, mtx(cx, 0.88, cz)); geCyl(cx, cz, 1.16, 1.27, 0.011, 0.011, M.geWax, 8); geCyl(cx, cz, 1.27, 1.29, 0.004, 0.007, M.geFlame, 6); } }
  // a kentia palm in a blanc-de-chine jardinière in the corner by the French door
  geKentia(B, 5.12, 0.5, 1.5);
  // the writing desk on the pier between the French doors: mahogany with a brass fillet, a leather writing top, a ginger-jar lamp, a mirror above
  { const x = 2.62, z = 0.36, P = kitP(B, x, 0, z, 0); P(boxG(1.12, 0.035, 0.6), M.geMahog, 0, 0.755, 0); P(boxG(1.0, 0.004, 0.46), M.geLacqG, 0, 0.774, 0.02);
    P(boxG(1.06, 0.1, 0.56), M.geMahog, 0, 0.69, 0); for (const lx of [-0.27, 0.27]) { P(boxG(0.44, 0.065, 0.006), M.geMahog, lx, 0.69, 0.282); P(boxG(0.4, 0.008, 0.008), M.geGoldM, lx, 0.69, 0.286); P(new THREE.SphereGeometry(0.012, 10, 8), M.geGold, lx, 0.69, 0.292); }
    P(boxG(1.13, 0.006, 0.61), M.geGoldM, 0, 0.733, 0); for (const [lx, lz] of [[-0.5, 0.24], [0.5, 0.24], [-0.5, -0.24], [0.5, -0.24]]) { geLeg(B, M.geMahog, [x + lx, 0, z + lz], [x + lx, 0.64, z + lz], 0.016, 0.026, 10); geCyl(x + lx, z + lz, 0, 0.03, 0.018, 0.018, M.geBrass, 10); }
    geJarLamp(B, x - 0.36, 0.773, z - 0.08, 'geLampC', 1, 0.75); geFlowers(B, x + 0.36, 0.773, z - 0.1, 0.7); P(boxG(0.22, 0.012, 0.16), M.geLinenW, 0.08, 0.781, 0.06, 0, 0.1, 0);
    aoBlob(x, z, 0.6, 0.34, 0.4); colRect(x, z, 0.56, 0.3, 0, 'desk'); geChairS(B, x + 0.05, z + 0.62, PI, M.geStripe);
    geMirrorFrame(kitWall('z', 0, 1), x, 1.75, 0.82, 1.05); }
  // the chandelier: gilt and crystal, eight arms, hung from a plaster rose
  { const unCh = modelPutRef('salon', 'chandelier_salon', mtx(GE.ctr[0], H - GE.H, GE.ctr[1])) ? modelHide() : null;   // R9 R6 model: lights, halo and hit box stay the builder's
    geChandelier(SB, GE.ctr[0], GE.ctr[1], H, 'geChand', true); if (unCh) unCh(); }
}
// a gilt sconce with two candle bulbs on a wall
function geSconce(W, a, y) { const M = MATS, p = kitOnWall(W, a, y, 0.0), cs = Math.cos(p.ry), sn = Math.sin(p.ry), T = (lx, ly, lz) => [p.x + lx * cs + lz * sn, p.y + ly, p.z - lx * sn + lz * cs];
  SB.add(geRB(0.08, 0.22, 0.03, 0.012, 2), M.geGold, mtx(p.x + sn * 0.015, p.y, p.z + cs * 0.015, 0, p.ry, 0));
  for (const s of [-1, 1]) { SB.add(geTubeG([T(0, -0.02, 0.03), T(s * 0.06, -0.06, 0.1), T(s * 0.12, -0.02, 0.15), T(s * 0.13, 0.03, 0.15)], 0.009, 12, 6), M.geGold, null);
    const q = T(s * 0.13, 0.03, 0.15); SB.add(cylG(0.032, 0.022, 0.025, 14), M.geGold, mtx(q[0], q[1] + 0.012, q[2])); SB.add(cylG(0.011, 0.011, 0.09, 8), M.geWax, mtx(q[0], q[1] + 0.07, q[2])); SB.add(new THREE.SphereGeometry(0.018, 10, 8), M.geBulb, mtx(q[0], q[1] + 0.13, q[2], 0, 0, 0, 1, 1.4, 1));
    halo(q[0], q[1] + 0.13, q[2], 0.22, [1, 0.74, 0.46], 1); } }
// a chandelier: a gilt baluster stem, eight curving arms with candle bulbs, strings of crystal drops, a crystal bowl below
function geChandelier(B, x, z, H, key, big) { const M = MATS, yc = H - (big ? 0.84 : 0.95);
  B.add(cylG(0.2, 0.22, 0.03, 32), M.geCeil, mtx(x, H - 0.015, z)); B.add(new THREE.TorusGeometry(0.19, 0.012, 6, 32), M.geCeil, mtx(x, H - 0.03, z, PI / 2, 0, 0));
  B.add(cylG(0.006, 0.006, 0.42, 6), M.geGold, mtx(x, H - 0.24, z));
  B.add(latheG([[0, 0], [0.05, 0], [0.09, 0.05], [0.06, 0.12], [0.035, 0.18], [0.05, 0.26], [0.03, 0.34], [0.045, 0.42], [0.02, 0.5], [0, 0.52]], 16), M.geGold, mtx(x, yc - 0.12, z));
  B.add(new THREE.SphereGeometry(0.16, 20, 12, 0, TAU, PI / 2, PI / 2), M.geCrysH, mtx(x, yc - 0.1, z));
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, ca = Math.cos(a), sa = Math.sin(a), R = 0.42;
    B.add(geTubeG([[x + ca * 0.05, yc + 0.02, z + sa * 0.05], [x + ca * 0.2, yc - 0.08, z + sa * 0.2], [x + ca * 0.36, yc - 0.04, z + sa * 0.36], [x + ca * R, yc + 0.05, z + sa * R]], 0.012, 14, 6), M.geGold, null);
    B.add(cylG(0.045, 0.03, 0.03, 14), M.geGold, mtx(x + ca * R, yc + 0.065, z + sa * R)); B.add(cylG(0.013, 0.013, 0.1, 8), M.geWax, mtx(x + ca * R, yc + 0.13, z + sa * R));
    B.add(new THREE.SphereGeometry(0.02, 10, 8), M.geBulb, mtx(x + ca * R, yc + 0.2, z + sa * R, 0, 0, 0, 1, 1.5, 1)); halo(x + ca * R, yc + 0.2, z + sa * R, 0.26, [1, 0.76, 0.5], 0);
    // a swag of drops between this arm and the next, and a pendant under each candle cup
    const b = (k + 0.5) / 8 * TAU; for (let j = 0; j < 7; j++) { const t = j / 6, aa = a + (b - a) * 2 * t, rr = R * (0.94 - 0.08 * Math.sin(t * PI)), yy = yc + 0.04 - 0.11 * Math.sin(t * PI);
      B.add(new THREE.OctahedronGeometry(0.012, 0), M.geCrysH, mtx(x + Math.cos(aa) * rr, yy, z + Math.sin(aa) * rr)); }
    B.add(new THREE.OctahedronGeometry(0.022, 0), M.geCrysH, mtx(x + ca * R, yc - 0.0, z + sa * R, 0, 0, 0, 1, 1.8, 1)); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; for (let j = 0; j < 4; j++) B.add(new THREE.OctahedronGeometry(0.014, 0), M.geCrysH, mtx(x + Math.cos(a) * 0.15, yc - 0.15 - j * 0.045, z + Math.sin(a) * 0.15, 0, 0, 0, 1, 1.5, 1)); }
  B.add(new THREE.OctahedronGeometry(0.04, 0), M.geCrysH, mtx(x, yc - 0.36, z, 0, 0, 0, 1, 1.7, 1));
  // (v66) the salon's is grander: a second tier of six candle arms, a gilt crown hung with pendants, chains of crystal looping down to the lower arms
  if (big) { const y2 = yc + 0.3, R2 = 0.27, yk = yc + 0.62; B.add(cylG(0.012, 0.012, yk - yc, 8), M.geGold, mtx(x, (yk + yc) / 2, z));
    for (let k = 0; k < 6; k++) { const a = (k + 0.5) / 6 * TAU, ca = Math.cos(a), sa = Math.sin(a);
      B.add(geTubeG([[x + ca * 0.03, y2 - 0.04, z + sa * 0.03], [x + ca * 0.14, y2 - 0.1, z + sa * 0.14], [x + ca * 0.24, y2 - 0.06, z + sa * 0.24], [x + ca * R2, y2 + 0.02, z + sa * R2]], 0.01, 12, 6), M.geGold, null);
      B.add(cylG(0.038, 0.026, 0.026, 12), M.geGold, mtx(x + ca * R2, y2 + 0.035, z + sa * R2)); B.add(cylG(0.011, 0.011, 0.085, 8), M.geWax, mtx(x + ca * R2, y2 + 0.09, z + sa * R2));
      B.add(new THREE.SphereGeometry(0.017, 10, 8), M.geBulb, mtx(x + ca * R2, y2 + 0.15, z + sa * R2, 0, 0, 0, 1, 1.5, 1)); halo(x + ca * R2, y2 + 0.15, z + sa * R2, 0.2, [1, 0.76, 0.5], 0);
      B.add(new THREE.OctahedronGeometry(0.018, 0), M.geCrysH, mtx(x + ca * R2, y2 - 0.03, z + sa * R2, 0, 0, 0, 1, 1.8, 1)); }
    B.add(new THREE.TorusGeometry(0.17, 0.012, 6, 32), M.geGold, mtx(x, yk, z, PI / 2, 0, 0)); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; B.add(new THREE.OctahedronGeometry(0.016, 0), M.geCrysH, mtx(x + Math.cos(a) * 0.17, yk - 0.04, z + Math.sin(a) * 0.17, 0, 0, 0, 1, 1.9, 1)); }
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, ex = x + Math.cos(a) * 0.42, ez = z + Math.sin(a) * 0.42, sx = x + Math.cos(a) * 0.17, sz = z + Math.sin(a) * 0.17;
      for (let j = 1; j < 9; j++) { const t = j / 9, sag = Math.sin(t * PI) * 0.12; B.add(new THREE.OctahedronGeometry(0.0095, 0), M.geCrysH, mtx(sx + (ex - sx) * t, yk + (yc + 0.06 - yk) * t - sag, sz + (ez - sz) * t)); } } }
  PL[key] = [x, yc + 0.1, z]; hitBox('Chandelier', x, yc, z, 0.9, 0.7, 0.9, 'string'); }
// ---------- the bedroom ----------
function geBedroom() {
  const B = SB, M = MATS, bx = GE.seatBed[0], zw = 4.4;
  // the bed: a black lacquer headboard frame round an ochre silk panel with a gilt fillet, a gold silk skirt, white bedding with gold piping
  { const W = 1.95, Lg = 2.12, z0 = zw - 0.06, P = kitP(B, bx, 0, z0, PI), hw = 2.15, y0 = 0.42, y1 = 1.72, hz = zw - 0.05;
    const unBd = modelRef('bed_frame') && modelRef('bed_bedding') && modelPutRef('bedroom', 'bed_frame') && modelPutRef('bedroom', 'bed_bedding') ? modelHide() : null;   // R9 R6 model
    geBox(bx - hw / 2 + 0.07, bx + hw / 2 - 0.07, y0 + 0.07, y1 - 0.07, hz - 0.035, hz, M.geSilkO); geBox(bx - hw / 2 + 0.085, bx + hw / 2 - 0.085, y0 + 0.085, y1 - 0.085, hz - 0.042, hz - 0.034, M.geGoldM);
    geBox(bx - hw / 2 + 0.1, bx + hw / 2 - 0.1, y0 + 0.1, y1 - 0.1, hz - 0.045, hz - 0.036, M.geSilkO);
    for (const [a0, a1, b0, b1] of [[bx - hw / 2, bx + hw / 2, y1 - 0.07, y1], [bx - hw / 2, bx + hw / 2, y0, y0 + 0.07], [bx - hw / 2, bx - hw / 2 + 0.07, y0 + 0.07, y1 - 0.07], [bx + hw / 2 - 0.07, bx + hw / 2, y0 + 0.07, y1 - 0.07]]) geBox(a0, a1, b0, b1, hz - 0.08, hz, M.geLacq);
    P(geRB(W + 0.06, 0.4, Lg, 0.02, 2), M.geSilkO, 0, 0.205, Lg / 2);
    P(geRB(W - 0.02, 0.28, Lg - 0.08, 0.08, 3), M.geBed, 0, 0.55, Lg / 2 + 0.02); P(geRB(W + 0.02, 0.06, Lg * 0.62, 0.03, 2), M.geBed, 0, 0.71, Lg * 0.62);
    P(boxG(W + 0.03, 0.008, 0.012), M.geGoldM, 0, 0.71, Lg * 0.31 + 0.005);
    // the pillows, as a palace bed is dressed: Euro shams upright against the headboard, sleeping pillows leaning on them, an ochre silk bolster in front
    for (const s of [-1, 1]) { P(gePillowG(0.68, 0.66, 0.2), M.geBed, s * 0.47, 1.03, 0.2, -0.12, s * 0.03, 0); P(gePillowG(0.7, 0.48, 0.19), M.geBed, s * 0.45, 0.93, 0.4, -0.5, -s * 0.05, s * 0.02); }
    P(gePillowG(1.0, 0.3, 0.15), M.geSilkO, 0, 0.87, 0.58, -0.62, 0, 0); P(gePillowG(0.36, 0.36, 0.13), M.geDamC || M.geSilkO, 0.02, 0.92, 0.62, -0.45, 0, 0.06);
    // a gold runner across the foot of the bed
    P(geRB(W + 0.12, 0.02, 0.5, 0.008, 2), M.geSilkO, 0, 0.752, Lg - 0.42); for (const s of [-1, 1]) P(geRB(0.5, 0.25, 0.012, 0.004, 2), M.geSilkO, s * (W / 2 + 0.06), 0.62, Lg - 0.42, 0, PI / 2, 0);
    if (unBd) unBd(); aoBlob(bx, z0 - Lg / 2, W / 2 + 0.12, Lg / 2 + 0.05, 0.5); colRect(bx, z0 - Lg + 0.5, W / 2 + 0.04, 0.48, 0, 'bed'); colRect(bx, z0 - 0.08, W / 2 + 0.04, 0.08, 0, 'bed'); }
  // the turn-down (shown at night, see geEnvPost): the duvet's corner folded back on the bathroom side, chocolates and a card on the pillow,
  // towelling slippers on a mat, a carafe of water and a glass on the bedside chest
  { const W = 1.95, Lg = 2.12, z0 = zw - 0.06, B2 = new Builder(), P = kitP(B2, bx, 0, z0, PI), yt = 0.742, c0 = 0.66, f = 0.72;
    const tri = (pts, y, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(q => [q[0], y, q[1]]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2)); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) geFlip(g); P(g, m, 0, 0, 0); };
    const xa = W / 2 + 0.01, xb = W / 2 - f;
    const unF = modelPutRef('bedroom', 'bed_turndown', null, {}, { parent: () => GE.tdG, parentName: 'td' }) ? modelHide() : null;   // R9 R6 model, in the turn-down group
    tri([[xa, c0], [xb, c0], [xa, c0 + f]], yt + 0.004, M.geLinenW); tri([[xb, c0 + 0.002], [xa - 0.002, c0 + f], [xb, c0 + f]], yt + 0.045, M.geBed);
    { const L = Math.hypot(f, f), g = boxG(L, 0.045, 0.02); P(g, M.geBed, (xa + xb) / 2, yt + 0.023, c0 + f / 2, 0, -PI / 4, 0); P(cylG(0.006, 0.006, L, 6).rotateZ(PI / 2), M.geGoldM, (xa + xb) / 2 - 0.005, yt + 0.046, c0 + f / 2 + 0.005, 0, -PI / 4, 0); }
    if (unF) unF();
    { const yf = yt + 0.048; P(boxG(0.1, 0.003, 0.14), M.geLinenW, xb + 0.22, yf + 0.0015, c0 + 0.56, 0, 0.3, 0);
      for (const [lx, lz, ry] of [[0.2, 0.42, 0.2], [0.26, 0.46, -0.3]]) { P(boxG(0.04, 0.012, 0.04), M.geBlack, xb + lx, yf + 0.006, c0 + lz, 0, ry, 0); P(boxG(0.03, 0.002, 0.03), M.geGold, xb + lx, yf + 0.0125, c0 + lz, 0, ry, 0); } }
    const sx = bx - (W / 2 + 0.38), sz = z0 - 0.9, Q = kitP(B2, sx, 0, sz, 0.1); Q(boxG(0.42, 0.006, 0.6), M.geTowel, 0, 0.008, 0);
    for (const lx of [-0.07, 0.07]) { Q(geRB(0.1, 0.035, 0.27, 0.015, 2), M.geTowel, lx, 0.03, 0); Q(geRB(0.1, 0.03, 0.12, 0.014, 2), M.geTowel, lx, 0.055, -0.06); }
    const cx = bx - 1.36 + 0.13, cz = zw - 0.3; B2.add(latheG([[0, 0], [0.04, 0], [0.042, 0.02], [0.04, 0.16], [0.02, 0.2], [0.014, 0.24], [0.017, 0.25], [0, 0.25]], 16), M.geGlass, mtx(cx, 0.665, cz)); B2.add(latheG([[0, 0], [0.032, 0], [0.034, 0.1], [0, 0.098]], 14), M.geGlass, mtx(cx + 0.08, 0.665, cz + 0.06));
    const g = new THREE.Group(); g.name = 'geTurnDown'; B2.build(g, 'geTD'); scene.add(g); GE.tdG = g; }
  // Empire bedside chests: mahogany with green-black drawer fronts, gilt fillets and bronze mounts, black marble tops; crystal lamps; brass swing-arm reading lights
  for (const s of [-1, 1]) { const x = bx + s * 1.36, z = zw - 0.26, w = 0.56, d = 0.42, h = 0.66, P = kitP(B, x, 0, z, PI);
    P(boxG(w, h - 0.08, d), M.geMahog, 0, 0.04 + (h - 0.08) / 2, 0); P(boxG(w + 0.03, 0.03, d + 0.03), M.geBlackM, 0, h - 0.025, 0); P(boxG(w + 0.02, 0.04, d + 0.02), M.geMahog, 0, 0.02, 0);
    for (let k = 0; k < 3; k++) { const yc = 0.1 + 0.17 * (k + 0.5); P(boxG(w - 0.08, 0.13, 0.006), M.geLacqG, 0, yc, d / 2 + 0.003); for (const [bxx, byy, bw, bh] of [[0, 0.06, w - 0.1, 0.007], [0, -0.06, w - 0.1, 0.007], [(w - 0.1) / 2, 0, 0.007, 0.127], [-(w - 0.1) / 2, 0, 0.007, 0.127]]) P(boxG(bw, bh, 0.006), M.geGoldM, bxx, yc + byy, d / 2 + 0.008);
      if (M.geMountC) { const r = k === 2 ? [0.033, 0.059, 0.951, 0.355] : [0.58, 0.48, 0.992, 0.908], g = k === 2 ? planeUV(0.3, 0.1, r) : planeUV(0.07, 0.07, r); P(g, M.geMountC, 0, yc, d / 2 + 0.012); } }
    P(boxG(0.012, h - 0.12, 0.012), M.geGold, -(w / 2 - 0.006), 0.06 + (h - 0.12) / 2, d / 2 - 0.006); P(boxG(0.012, h - 0.12, 0.012), M.geGold, w / 2 - 0.006, 0.06 + (h - 0.12) / 2, d / 2 - 0.006);
    aoBlob(x, z, w / 2 + 0.05, d / 2 + 0.05, 0.45); colRect(x, z, w / 2, d / 2, 0, 'case');
    kitLamp(B, x, h, z, s < 0 ? 'geBedL0' : 'geBedR', 3, 1.05, { base: M.geCrystal, shade: M.geShade, trim: M.geGoldM, bulb: M.geBulb }); geSwingLamp(kitWall('z', zw, -1), bx + s * 1.2, 1.32, s); } PL.geBedL = [bx, 1.05, zw - 0.55];
  // the bench at the foot of the bed: buttoned ivory leather on black lacquer legs, brass nailheads
  { const z = zw - 2.32, P = kitP(B, bx, 0, z, 0); P(geRB(1.4, 0.12, 0.44, 0.04, 3), M.geLeathI, 0, 0.47, 0); P(boxG(1.38, 0.06, 0.42), M.geLacq, 0, 0.385, 0);
    for (const [bxx, bz] of [[-0.42, 0], [0, 0], [0.42, 0], [-0.21, 0.1], [0.21, 0.1], [-0.21, -0.1], [0.21, -0.1]]) P(new THREE.SphereGeometry(0.01, 8, 6), M.geLeathI, bxx, 0.53, bz);
    P(boxG(1.385, 0.008, 0.425), M.geBrass, 0, 0.351, 0);
    for (const [lx, lz] of [[-0.64, 0.17], [0.64, 0.17], [-0.64, -0.17], [0.64, -0.17]]) { geLeg(B, M.geLacq, [bx + lx, 0, z + lz], [bx + lx, 0.36, z + lz], 0.016, 0.022, 4); geCyl(bx + lx, z + lz, 0, 0.03, 0.017, 0.017, M.geBrass, 8); } colRect(bx, z, 0.7, 0.24, 0, 'bench'); }
  // the writing desk on the west wall beside the window: mahogany with brass, a lamp, a chair with a mustard seat
  { const x = GE.B.x0 + 0.33, z = 1.15, P = kitP(B, x, 0, z, PI / 2), W2 = (lx, lz) => [x + lz, z - lx]; P(boxG(1.2, 0.035, 0.6), M.geMahog, 0, 0.755, 0); P(boxG(1.08, 0.004, 0.46), M.geLacqG, 0, 0.774, 0.02);
    P(boxG(1.14, 0.1, 0.56), M.geMahog, 0, 0.69, 0); P(boxG(1.21, 0.006, 0.61), M.geGoldM, 0, 0.737, 0); for (const lx of [-0.29, 0.29]) { P(boxG(0.46, 0.065, 0.006), M.geMahog, lx, 0.69, 0.282); P(new THREE.SphereGeometry(0.012, 10, 8), M.geGold, lx, 0.69, 0.292); }
    for (const [lx, lz] of [[-0.54, 0.24], [0.54, 0.24], [-0.54, -0.24], [0.54, -0.24]]) { const [px, pz] = W2(lx, lz); geLeg(B, M.geMahog, [px, 0, pz], [px, 0.64, pz], 0.016, 0.026, 10); }
    { const [lx, lz] = W2(0.42, -0.14); kitLamp(B, lx, 0.773, lz, 'geDeskL', 3, 0.75, { base: M.geBrass, shade: M.geShade, trim: M.geGoldM, bulb: M.geBulb }); } colRect(x, z, 0.3, 0.6, 0, 'desk');
    geChairS(B, x + 0.62, z, -PI / 2); }
  // a mustard buttoned club chair by the west wall with a round mahogany gueridon; a black lacquer chest with the ink landscape on the east wall
  geClubChair(B, -4.82, 2.85, PI / 2 + 0.35, { tuft: true, cushion: M.geLinenW });
  { const x = -4.95, z = 2.12; geCyl(x, z, 0.62, 0.65, 0.26, 0.26, M.geMahog, 32); geCyl(x, z, 0.2, 0.22, 0.2, 0.2, M.geMahog, 28); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + 0.5; geLeg(B, M.geMahog, [x + Math.cos(a) * 0.2, 0.62, z + Math.sin(a) * 0.2], [x + Math.cos(a) * 0.27, 0, z + Math.sin(a) * 0.27], 0.016, 0.012, 6); }
    geFlowers(B, x, 0.65, z, 0.8); colCirc(x, z, 0.27, 'gueridon'); }
  { const x = -0.47, z = 2.6, w = 1.2, d = 0.5, h = 0.86, P = kitP(B, x, 0, z, -PI / 2); P(boxG(w, h - 0.12, d), M.geLacq, 0, 0.1 + (h - 0.12) / 2, 0); P(boxG(w + 0.03, 0.03, d + 0.03), M.geLacq, 0, h - 0.005, 0);
    for (let k = 0; k < 3; k++) { const yc = 0.16 + 0.22 * (k + 0.5); P(boxG(w - 0.06, 0.006, 0.004), M.geGoldM, 0, yc + 0.11, d / 2 + 0.002); for (const lx of [-0.3, 0.3]) P(new THREE.SphereGeometry(0.016, 10, 8), M.geBrass, lx, yc, d / 2 + 0.012); }
    for (const [lx, lz] of [[-0.56, 0.21], [0.56, 0.21], [-0.56, -0.21], [0.56, -0.21]]) { const px = x - lz, pz = z + lx; geCyl(px, pz, 0, 0.1, 0.022, 0.018, M.geBrass, 10); }
    geFlowers(B, x, h + 0.025, z + 0.38, 1.0); aoBlob(x, z, d / 2 + 0.05, w / 2 + 0.05, 0.45); colRect(x, z, d / 2, w / 2, 0, 'case');
    gePicture(kitWall('x', -0.2, -1), 2.6, 1.75, 0.95, 0.95, M.geInk, 0.06); }
}
// ---------- the bathroom: the deep tub under the back wall, double vanity with the mirror TV, the walk-in shower ----------
function geBath() {
  const B = SB, M = MATS, Ba = GE.bath, H = Ba.H;
  // the tub: a deep freestanding oval along the back wall, a floor-standing filler in front of it with a hand shower, a bath bridge with a book left open and a coupe
  { const x = -3.9, z = Ba.z1 - 0.52, g = latheG([[0, 0], [0.3, 0], [0.34, 0.06], [0.36, 0.4], [0.37, 0.6], [0.345, 0.62], [0.315, 0.58], [0.28, 0.2], [0, 0.18]], 40); B.add(g, M.gePorc, mtx(x, 0, z, 0, 0, 0, 2.4, 1, 1.0));
    B.add(new THREE.TorusGeometry(0.33, 0.006, 6, 48), M.geGold, mtx(x, 0.06, z, PI / 2, 0, 0, 2.6, 1.1, 1));
    const fz = z - 0.5; geCyl(x, fz, 0, 0.015, 0.06, 0.06, M.geChrome, 20); geLeg(B, M.geChrome, [x, 0, fz], [x, 0.96, fz], 0.022, 0.018, 14);
    B.add(geTubeG([[x, 0.96, fz], [x, 1.06, fz + 0.06], [x, 1.03, fz + 0.24], [x, 0.9, fz + 0.32]], 0.013, 12, 8), M.geChrome, null);
    for (const sd of [-1, 1]) { geLeg(B, M.geChrome, [x, 0.74, fz], [x + sd * 0.07, 0.76, fz], 0.012, 0.012, 8); geLeg(B, M.geChrome, [x + sd * 0.07, 0.76, fz], [x + sd * 0.07, 0.8, fz - 0.03], 0.006, 0.006, 6); }
    geLeg(B, M.geChrome, [x - 0.03, 0.6, fz - 0.03], [x - 0.03, 0.82, fz - 0.03], 0.016, 0.014, 10); geCyl(x - 0.03, fz - 0.03, 0.82, 0.86, 0.022, 0.016, M.geChrome, 12);
    { const P = kitP(B, x + 0.15, 0.62, z, 0); P(boxG(0.18, 0.02, 0.86), M.geTeak || M.geMahog, 0, 0.012, 0); P(boxG(0.13, 0.016, 0.19), M.geLacqG, 0, 0.03, -0.12, 0, 0.25, 0); P(boxG(0.122, 0.013, 0.18), M.geLinenW, 0, 0.026, -0.12, 0, 0.25, 0);
      P(latheG([[0, 0], [0.03, 0], [0.004, 0.006], [0.003, 0.08], [0.045, 0.1], [0.05, 0.13], [0, 0.125]], 14), M.geGlass, 0, 0.022, 0.18); }
    colRect(x, z, 0.9, 0.38, 0, 'tub'); colCirc(x, fz, 0.1, 'tap');
    // the bath mat
    geBox(x - 0.42, x + 0.42, 0.006, 0.016, z - 0.95, z - 0.55, M.geTowel); }
  // a little marble table by the tub: candles, a bud vase of roses, a rolled towel
  { const x = -2.66, z = Ba.z1 - 0.32; geCyl(x, z, 0.58, 0.61, 0.2, 0.2, M.geCmar || M.geMarble, 28); geLeg(B, M.geGold, [x, 0, z], [x, 0.58, z], 0.02, 0.015, 10); geCyl(x, z, 0, 0.02, 0.13, 0.13, M.geGold, 20);
    for (const [dx, dz, hh] of [[-0.08, -0.06, 0.14], [0.02, -0.1, 0.1], [-0.02, 0.0, 0.18]]) { geCyl(x + dx, z + dz, 0.61, 0.61 + hh, 0.025, 0.025, M.geWax, 12); geCyl(x + dx, z + dz, 0.61 + hh, 0.63 + hh, 0.005, 0.008, M.geFlame, 6); }
    const top = geVase(B, x + 0.09, 0.61, z + 0.05, 1.0, 'bud'); geBouquet(B, x + 0.09, top, z + 0.05, { R: 0.05, h: 0.04, n: 4, s: 0.03, th: 0.9, lv: 3, mix: [['rose', 'blush', 1]] });
    B.add(cylG(0.035, 0.035, 0.2, 14).rotateZ(PI / 2), M.geTowel, mtx(x + 0.02, 0.645, z + 0.12)); colCirc(x, z, 0.21, 'table'); }
  // the vanity on the west wall: cream lacquer with gilt fillets and fluted end columns, a Crema Marfil top with two basins, towels on the open shelf;
  // the Venetian mirror above it with engraved borders and the TV behind the glass; gilt sconces with pleated shades either side
  { const x0 = -5.4, x1 = -4.86, z0 = 5.45, z1 = 7.25, zc = (z0 + z1) / 2;
    geBox(x0, x1 + 0.03, 0.86, 0.9, z0 - 0.03, z1 + 0.03, M.geCmar); geBox(x0 + 0.01, x1 - 0.02, 0.08, 0.86, z0 + 0.05, z1 - 0.05, M.geCream); geBox(x0 + 0.01, x1 - 0.03, 0.0, 0.08, z0 + 0.07, z1 - 0.07, M.geCream);
    geBox(x0 + 0.02, x1 - 0.06, 0.2, 0.215, z0 + 0.06, z1 - 0.06, M.geCream); for (let k = 0; k < 4; k++) geBox(x1 - 0.17, x1 - 0.03, 0.22, 0.29 + (k % 2) * 0.02, z0 + 0.2 + k * 0.36, z0 + 0.5 + k * 0.36, M.geTowel);
    for (const zz of [zc - 0.45, zc + 0.45]) { const w = 0.66; geBox(x1 - 0.022, x1 - 0.012, 0.5, 0.8, zz - w / 2 + 0.02, zz + w / 2 - 0.02, M.geCream); for (const [ya, yb, za, zb] of [[0.505, 0.512, zz - w / 2 + 0.05, zz + w / 2 - 0.05], [0.788, 0.795, zz - w / 2 + 0.05, zz + w / 2 - 0.05], [0.512, 0.788, zz - w / 2 + 0.05, zz - w / 2 + 0.057], [0.512, 0.788, zz + w / 2 - 0.057, zz + w / 2 - 0.05]]) geBox(x1 - 0.013, x1 - 0.008, ya, yb, za, zb, M.geGoldM);
      B.add(new THREE.SphereGeometry(0.014, 10, 8), M.geGold, mtx(x1 - 0.004, 0.65, zz)); }
    for (const zz of [z0 + 0.05, z1 - 0.05]) { geCyl(x1 - 0.06, zz, 0.08, 0.86, 0.045, 0.045, M.geCream, 16); for (const y of [0.12, 0.8]) geCyl(x1 - 0.06, zz, y - 0.02, y + 0.02, 0.05, 0.05, M.geGold, 16); }
    for (const zz of [zc - 0.45, zc + 0.45]) { B.add(cylG(0.17, 0.17, 0.004, 28), M.gePorc, mtx(-5.12, 0.902, zz, 0, 0, 0, 0.8, 1, 1)); geLeg(B, M.geChrome, [-5.33, 0.9, zz], [-5.33, 1.13, zz], 0.014, 0.012, 10); B.add(geTubeG([[-5.33, 1.13, zz], [-5.28, 1.17, zz], [-5.2, 1.14, zz]], 0.01, 8, 6), M.geChrome, null);
      for (const dz of [-0.09, 0.09]) { geCyl(-5.33, zz + dz, 0.9, 0.97, 0.016, 0.016, M.geGold, 10); geBox(-5.34, -5.26, 0.965, 0.975, zz + dz - 0.008, zz + dz + 0.008, M.geChrome); } }
    // Guerlain bottles, a soap dish, a folded hand towel, a white orchid between the basins
    for (const [dz, c] of [[-0.12, 0.12], [-0.05, 0.16], [0.05, 0.1]]) geCyl(-5.3, zc + dz, 0.9, 0.9 + c, 0.022, 0.022, M.geCham || M.geGlass, 10);
    geOrchid(B, -5.18, 0.9, zc + 0.16, 0.8, 0.3); geBox(-5.32, -5.06, 0.9, 0.93, zc + 0.75, zc + 0.95, M.geTowel);
    const W = kitWall('x', x0, 1), y0m = 1.06, y1m = 2.38, ym = (y0m + y1m) / 2, hm = y1m - y0m, wm = z1 - z0 + 0.06;
    SB.add(planeUV(wm - 0.04, hm - 0.04, [0, 0, 1, 1]), M.geMirrorB, kitWM(W, zc, ym, 0.012)); SB.add(planeUV(0.7, 0.4, [0, 0, 1, 1]), M.geTv, kitWM(W, zc, ym + 0.08, 0.0136));
    geVeniceFrame(W, zc, ym, wm, hm, 0.15, 0.016); for (const sd of [-1, 1]) { const a = zc + sd * (wm / 2 + 0.006); SB.add(W.ax === 'x' ? boxG(0.022, hm + 0.012, 0.012) : boxG(0.012, hm + 0.012, 0.022), M.geSilver, (() => { const p = kitOnWall(W, a, ym, 0.011); return mtx(p.x, p.y, p.z); })());
      const p = kitOnWall(W, zc, ym + sd * (hm / 2 + 0.006), 0.011); SB.add(boxG(0.022, 0.012, wm + 0.024), M.geSilver, mtx(p.x, p.y, p.z)); }
    for (const sd of [-1, 1]) geSconce(W, zc + sd * (wm / 2 + 0.24), 1.86); colRect(-5.13, zc, 0.27, (z1 - z0) / 2 + 0.03, 0, 'vanity'); }
  // the walk-in shower in the corner: frameless glass, a ceiling rain head, a thermostatic mixer and hand shower, a linear drain
  { const sx0 = -3.25, sz1 = 6.0, xe = Ba.x1; geBox(sx0, xe, 0.0, 2.1, sz1 - 0.005, sz1 + 0.005, M.geGlass); geBox(sx0, xe, 2.1, 2.115, sz1 - 0.008, sz1 + 0.008, M.geChrome);
    geBox(sx0 - 0.005, sx0 + 0.005, 0, 2.1, 4.6, 5.2, M.geGlass); geBox(sx0 - 0.008, sx0 + 0.008, 2.1, 2.115, 4.6, 5.2, M.geChrome);
    geBox(sx0 - 0.004, sx0 + 0.004, 0, 2.1, 5.19, 5.21, M.geChrome); geBox(sx0, xe, 0.005, 0.012, 4.66, 4.7, M.geChrome);
    geBox(-2.85, -2.25, H - 0.02, H - 0.005, 5.0, 5.6, M.geChrome); geBox(-2.6, -2.5, H - 0.12, H - 0.02, 5.27, 5.33, M.geChrome);
    const Wm = kitWall('x', xe, -1), P = (g, m, a, y, off) => SB.add(g, m, kitWM(Wm, a, y, off)); P(boxG(0.18, 0.3, 0.015), M.geChrome, 5.3, 1.1, 0.008); for (const yy of [1.04, 1.16]) P(cylG(0.026, 0.026, 0.03, 16).rotateX(PI / 2), M.geChrome, 5.3, yy, 0.03);
    P(boxG(0.025, 0.7, 0.02), M.geChrome, 4.98, 1.25, 0.012); P(cylG(0.03, 0.02, 0.2, 14).rotateX(-0.3), M.geChrome, 4.98, 1.55, 0.06);
    colRect((sx0 + xe) / 2, sz1, (xe - sx0) / 2, 0.03, 0, 'glass'); colRect(sx0, 4.9, 0.03, 0.3, 0, 'glass'); }
  // the WC and the bidet side by side on the east wall, a paper holder, a brush; a little shelf with a candle and a dish of soaps above
  { const xe = Ba.x1; geWC(B, xe, 6.72, -PI / 2, true); geWC(B, xe, 7.52, -PI / 2, false);
    const Wm = kitWall('x', xe, -1), P = (g, m, a, y, off) => SB.add(g, m, kitWM(Wm, a, y, off)); P(boxG(0.14, 0.02, 0.06), M.geChrome, 7.95, 0.68, 0.03); P(cylG(0.055, 0.055, 0.11, 18).rotateZ(PI / 2), M.geTowel, 7.95, 0.62, 0.07);
    geCyl(xe - 0.12, 8.15, 0, 0.32, 0.05, 0.045, M.geChrome, 14); geCyl(xe - 0.12, 8.15, 0.32, 0.42, 0.008, 0.008, M.geChrome, 6);
    P(boxG(0.7, 0.03, 0.14), M.geCmar, 7.12, 1.3, 0.07); geCyl(xe - 0.07, 7.0, 1.315, 1.4, 0.03, 0.03, M.geWax, 12); geCyl(xe - 0.07, 7.0, 1.4, 1.42, 0.005, 0.008, M.geFlame, 6); geCyl(xe - 0.07, 7.25, 1.315, 1.33, 0.05, 0.05, M.geSilver, 16); }
  // a heated towel ladder by the door with folded towels and a robe
  { const zw = Ba.z0, x0 = -4.25, x1 = -3.5; for (const x of [x0, x1]) geCyl(x, zw + 0.06, 0.25, 1.4, 0.014, 0.014, M.geChrome, 10); for (let k = 0; k < 7; k++) geBox(x0, x1, 0.32 + k * 0.17, 0.34 + k * 0.17, zw + 0.05, zw + 0.07, M.geChrome);
    geBox(x0 + 0.04, x1 - 0.04, 0.82, 1.36, zw + 0.075, zw + 0.1, M.geTowel); geBox(x0 + 0.08, x1 - 0.08, 0.95, 1.36, zw + 0.1, zw + 0.115, M.geTowel); colRect((x0 + x1) / 2, zw + 0.07, 0.4, 0.06, 0, 'rail'); }
  // a picture over the tub; the ceiling: a small crystal chandelier from a plaster rose
  gePicture(kitWall('z', Ba.z1, -1), -3.9, 1.72, 0.72, 0.56, M.geInk, 0.06);
  { const x = -3.65, z = 6.6; PL.geBathL = [x, H - 0.45, z]; B.add(cylG(0.14, 0.15, 0.025, 28), M.geCeil, mtx(x, H - 0.012, z)); B.add(cylG(0.005, 0.005, 0.2, 6), M.geGold, mtx(x, H - 0.12, z));
    B.add(new THREE.TorusGeometry(0.16, 0.008, 6, 32), M.geGold, mtx(x, H - 0.3, z, PI / 2, 0, 0)); B.add(new THREE.SphereGeometry(0.06, 16, 10), M.geBulb, mtx(x, H - 0.34, z));
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; B.add(new THREE.OctahedronGeometry(0.018, 0), M.geCrysH, mtx(x + Math.cos(a) * 0.16, H - 0.36, z + Math.sin(a) * 0.16, 0, 0, 0, 0.7, 1.6, 0.7)); } }
}
// ---------- the foyer and the hall ----------
function geFoyer() {
  const B = SB, M = MATS, F = GE.foy, zc = (F.z0 + F.z1) / 2, dx = (0.55 + 1.45) / 2;
  // a marquetry console on the west wall under a gilt mirror, white roses
  { const x = F.x1 - 0.19, z = zc, P = kitP(B, x, 0, z, -PI / 2); P(boxG(1.1, 0.03, 0.36), M.geMarble, 0, 0.86, 0); P(boxG(1.06, 0.1, 0.32), M.geMarq, 0, 0.79, 0);
    for (const [lx, lz] of [[-0.5, 0.13], [0.5, 0.13], [-0.5, -0.13], [0.5, -0.13]]) geCabLeg(B, x + lz, 0.74, z + lx, lz, lx, 0.74, 0.024); geFlowers(B, x, 0.875, z + 0.3, 1.1); colRect(x, z, 0.2, 0.56, 0, 'console');
    B.add(boxG(0.09, 0.012, 0.06), M.geBrass, mtx(x - 0.05, 0.881, z - 0.3, 0, 0.4, 0)); B.add(boxG(0.05, 0.004, 0.022), M.geGold, mtx(x - 0.05, 0.89, z - 0.3, 0, 0.4, 0));
    const W = kitWall('x', F.x1, -1), Q = (g, m, a, y, off) => SB.add(g, m, kitWM(W, a, y, off)); Q(planeUV(0.66, 0.9, [0, 0, 1, 1]), M.geMirror, z, 1.58, 0.02);
    for (const sd of [-1, 1]) { Q(geRB(0.78, 0.06, 0.04, 0.012, 2), M.geGild, z, 1.58 + sd * 0.48, 0.03); Q(geRB(0.06, 0.9, 0.04, 0.012, 2), M.geGild, z + sd * 0.36, 1.58, 0.03); } Q(geRB(0.24, 0.12, 0.05, 0.02, 2), M.geGild, z, 2.08, 0.03); }
  // the east wall: a painting between two sconces
  { const W = kitWall('x', F.x0, 1); gePicture(W, zc, 1.6, 0.8, 0.62, M.geCanvas, 0.07); for (const sd of [-1, 1]) geSconce(W, zc + sd * 0.62, 1.7); }
  // an Aubusson rug square to the entrance door, on its axis
  if (TEX.geAubT) SB.add(planeUV(1.2, 1.1, [0, 0, 1, 1]).rotateX(-PI / 2), M.geAub, mtx(dx, 0.007, zc - 0.05));
  // a lantern in the foyer, downlights in the hall, a demi-lune console in the hall with a bud vase under a small picture
  { const yl = GE.H - 0.95; B.add(cylG(0.008, 0.008, 0.5, 6), M.geGold, mtx(dx, GE.H - 0.25, zc)); B.add(cylG(0.16, 0.16, 0.42, 6, true), M.geGlass, mtx(dx, yl, zc)); B.add(new THREE.SphereGeometry(0.035, 10, 8), M.geBulb, mtx(dx, yl, zc));
    for (const y of [yl - 0.21, yl + 0.21]) B.add(new THREE.TorusGeometry(0.165, 0.01, 6, 6), M.geGold, mtx(dx, y, zc, PI / 2, 0, PI / 6)); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; B.add(cylG(0.007, 0.007, 0.44, 6), M.geGold, mtx(dx + Math.cos(a) * 0.16, yl, zc + Math.sin(a) * 0.16)); }
    B.add(latheG([[0, 0], [0.18, 0], [0.12, 0.06], [0.04, 0.12], [0, 0.14]], 6), M.geGold, mtx(dx, yl + 0.21, zc)); B.add(latheG([[0, 0], [0.04, -0.04], [0.12, -0.02], [0.18, 0]], 6), M.geGold, mtx(dx, yl - 0.21, zc)); halo(dx, yl, zc, 0.5, [1, 0.8, 0.55], 1); }
  { const P = kitP(B, 0.22, 0, zc, PI / 2); P(geRB(0.9, 0.13, 0.38, 0.04, 3), M.geVelB, 0, 0.44, 0); P(boxG(0.88, 0.06, 0.36), M.geGold, 0, 0.35, 0); for (const lx of [-0.4, 0.4]) for (const lz of [-0.15, 0.15]) geCabLeg(B, 0.22 + lz, 0.33, zc + lx, lz, lx, 0.33, 0.016); colRect(0.22, zc, 0.2, 0.46, 0, 'bench'); }
  for (const x of [-1.35, -0.6]) geCyl(x, 5.3, 2.75 - 0.012, 2.75, 0.05, 0.05, M.geBulb, 16);
  { const W = kitWall('x', GE.hall.x0, 1), p = kitOnWall(W, 5.3, 0, 0); B.add(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 24, 1, false, 0, PI), M.geMarble, mtx(p.x, 0.86, p.z, 0, 0, 0, 0.7, 1, 1)); geLeg(B, M.geGold, [p.x + 0.12, 0, 5.1], [p.x + 0.12, 0.85, 5.1], 0.016, 0.014, 8); geLeg(B, M.geGold, [p.x + 0.12, 0, 5.5], [p.x + 0.12, 0.85, 5.5], 0.016, 0.014, 8);
    const top = geVase(B, p.x + 0.1, 0.875, 5.3, 1.1, 'bud'); geBouquet(B, p.x + 0.1, top, 5.3, { R: 0.05, h: 0.05, n: 3, s: 0.032, th: 0.8, lv: 3, mix: [['rose', 'ivory', 1]] }); gePicture(W, 5.3, 1.6, 0.45, 0.55, M.geInk, 0.05); colRect(p.x + 0.11, 5.3, 0.13, 0.3, 0, 'console'); }
}
function geFurnish() { geLiving(); geBedroom(); geBath(); geFoyer(); }
