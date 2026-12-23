// ===================== 63 SANTORINI: FURNISHING (the cave's bed, sofa, niches and lamps; the terrace's loungers, parasol, table and chairs; plants, lanterns and breakfast) =====================
// ---------- foliage cards: Ollie's cut-outs (bougainvillea, olive, rosemary) on quads that sway in the breeze ----------
const ST_SWAY = `{ float t = uTime; float g = 0.55 + 0.45 * uGust; float s = sin(t * 1.3 + aPh) * 0.6 + sin(t * 2.9 + aPh * 1.7) * 0.3 + sin(t * 0.47 + aPh * 0.3) * 0.5;
  transformed += vec3(s * 0.035, sin(t * 3.7 + aPh * 2.0) * 0.008, s * 0.025 + 0.012 * g) * aSw * g; }`;
function stLeafMat(name, key, img, at) { const im = PH_IMG[img]; if (!im) return null; const t = kitImgTex(im, false); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
  return stdMat(name, { map: t, alphaTest: at || 0.45, side: THREE.DoubleSide, roughness: 0.62, vertexColors: true, tile: 1 }, { key, trans: 0.6, a2c: true, vertPars: 'uniform float uTime; attribute float aSw; attribute float aPh; uniform float uGust;\n', vertMain: ST_SWAY, noWet: true, extraUniforms: ST.u }); }
function stCards() { return { pos: [], uv: [], col: [], sw: [], ph: [], idx: [] }; }
// a quad standing on (cx, cy, cz) (or hanging from it when hang), w × h, turned by an Euler (YXZ); r is the uv window; sway weight at its top and bottom
function stCard(C, cx, cy, cz, w, h, rx, ry, rz, hang, tint, r, s0, s1) {
  r = r || [0, 0, 1, 1]; const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx || 0, ry || 0, rz || 0, 'YXZ')), ph = Math.random() * TAU, n = C.pos.length / 3, tc = tint || [1, 1, 1];
  const cs = hang ? [[-w / 2, 0], [w / 2, 0], [w / 2, -h], [-w / 2, -h]] : [[-w / 2, h], [w / 2, h], [w / 2, 0], [-w / 2, 0]], uvs = [[r[0], r[3]], [r[2], r[3]], [r[2], r[1]], [r[0], r[1]]];
  const sT = s0 === undefined ? (hang ? 0.05 : 0.6) : s0, sB = s1 === undefined ? (hang ? 1 : 0.04) : s1;
  cs.forEach(([a, b], k) => { const v = new THREE.Vector3(a, b, 0).applyMatrix4(m); C.pos.push(cx + v.x, cy + v.y, cz + v.z); C.uv.push(uvs[k][0], uvs[k][1]); C.col.push(tc[0], tc[1], tc[2]); C.sw.push(k < 2 ? sT : sB); C.ph.push(ph); });
  C.idx.push(n, n + 2, n + 1, n, n + 3, n + 2); }
function stCardsMesh(C, M, cast) { if (!M || !C.idx.length) return null;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(C.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(C.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C.col, 3));
  g.setAttribute('aSw', new THREE.Float32BufferAttribute(C.sw, 1)); g.setAttribute('aPh', new THREE.Float32BufferAttribute(C.ph, 1)); g.setIndex(C.idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * 0.4, Math.abs(n.getY(i)) * 0.6 + 0.5, n.getZ(i) * 0.4);
  const mesh = new THREE.Mesh(g, M); mesh.castShadow = cast !== false; mesh.receiveShadow = true; mesh.renderOrder = 1;
  if (cast !== false) { const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: M.map, alphaTest: 0.45, side: THREE.DoubleSide });
    dm.onBeforeCompile = sh => { sh.uniforms.uTime = SHU.uTime; sh.uniforms.uGust = ST.u.uGust; sh.vertexShader = 'uniform float uTime; uniform float uGust; attribute float aSw; attribute float aPh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + ST_SWAY); }; mesh.customDepthMaterial = dm; }
  scene.add(mesh); return mesh; }
function stLathe(pts, seg, M, x, y, z, ur, vr, s) { SB.add(kitLathe(pts, seg, ur || 1, vr || 1), M, mtx(x, y, z, 0, 0, 0, s || 1, s || 1, s || 1)); }
// ---------- the cave: bed, bedside shelves and lamps, sofa, low table, rug, niche ceramics, the lit recess ----------
function buildStInterior() {
  const B = SB, PL_ = MATS.stPlas, L = MATS.stLinen;
  // the bed: a plastered platform in the alcove, mattress, white duvet turned down, pillows, cushions, a woven throw at the foot
  const bx = 0.9, bz0 = 2.85, bz1 = 4.95, bzc = (bz0 + bz1) / 2;
  stSoftBox(B, PL_, bx, 0.17, bzc, 1.98, 0.34, bz1 - bz0, 0.07);
  B.add(roundBoxG(1.8, 0.22, 2.02, 0.06, 2), MATS.stBed, mtx(bx, 0.45, bzc + 0.02));
  B.add(roundBoxG(1.9, 0.07, 1.45, 0.03, 2), MATS.stBed, mtx(bx, 0.585, bz0 + 0.72));
  for (const s of [-1, 1]) B.add(roundBoxG(0.025, 0.25, 1.45, 0.012, 1), MATS.stBed, mtx(bx + s * 0.94, 0.47, bz0 + 0.72));
  B.add(roundBoxG(1.9, 0.25, 0.025, 0.012, 1), MATS.stBed, mtx(bx, 0.47, bz0 - 0.012));
  B.add(roundBoxG(1.92, 0.05, 0.26, 0.025, 2), MATS.stBed, mtx(bx, 0.632, bz0 + 1.42));
  for (const s of [-1, 1]) { B.add(kitPillowG(0.72, 0.48, 0.17), MATS.stBed, mtx(bx + s * 0.4, 0.75, 4.6, 0.78, PI, s * 0.03));   // v67: puffy pillows leaning on upright shams
    B.add(kitPillowG(0.66, 0.56, 0.18), MATS.stLinenK, mtx(bx + s * 0.4, 0.9, 4.84, 0.14, PI, 0));
    B.add(roundBoxG(0.42, 0.38, 0.12, 0.05, 3), MATS.stWeave, mtx(bx + s * 0.27, 0.8, 4.52, 0.32, s * 0.08, 0)); }
  { const g = new THREE.CylinderGeometry(0.085, 0.085, 0.92, 18); g.rotateZ(PI / 2); B.add(g, MATS.stLinenB, mtx(bx, 0.68, 4.36)); }
  B.add(roundBoxG(1.98, 0.024, 0.52, 0.012, 2), MATS.stWeave, mtx(bx, 0.632, bz0 + 0.3)); for (const s of [-1, 1]) B.add(roundBoxG(0.02, 0.26, 0.52, 0.01, 1), MATS.stWeave, mtx(bx + s * 0.99, 0.51, bz0 + 0.3));
  colRect(bx, bzc, 1.0, (bz1 - bz0) / 2, 0, 'bed');
  // turn-down (v67): the duvet's corner folded back, two loukoumi on a saucer and a card on the pillow, slippers on a mat by the bed
  { const T = new Builder(); kitFold(T, MATS.stBed, [bx - 0.95, 3.57], [bx - 0.4, 4.12], [bx - 0.4, 3.57], 0.62, 0.02);
    T.add(cylG(0.055, 0.045, 0.012, 20), MATS.stPorc, mtx(bx + 0.42, 0.86, 4.5, 0.78, 0, 0)); for (const dx of [-0.02, 0.02]) T.add(roundBoxG(0.025, 0.02, 0.025, 0.008, 1), MATS.stLinen, mtx(bx + 0.42 + dx, 0.875, 4.49, 0.78, 0.3, 0));
    T.add(boxG(0.09, 0.003, 0.06), MATS.stLinen, mtx(bx - 0.38, 0.86, 4.5, 0.78, 0.15, 0));
    T.add(boxG(0.42, 0.006, 0.3), MATS.stWeave, mtx(bx - 1.3, 0.003, bz0 + 0.9, 0, 0.1, 0)); for (const dx of [-0.07, 0.07]) T.add(roundBoxG(0.1, 0.04, 0.26, 0.018, 2), MATS.stLinen, mtx(bx - 1.3 + dx, 0.026, bz0 + 0.9, 0, 0.1 + PI / 2 * 0, 0));
    const g = new THREE.Group(); g.name = 'stTurnDown'; T.build(g, 'stTD'); scene.add(g); ST.tdG = g; }
  // bedside shelves built into the alcove, a small brass lamp on each (the bedside lamps group)
  for (const [x, k] of [[-0.24, 'stBedL'], [2.04, 'stBedR']]) { stSoftBox(B, PL_, x, 0.31, 4.7, 0.3, 0.62, 0.48, 0.05);
    kitLamp(B, x, 0.62, 4.74, k, 3, 0.62, { base: MATS.stBrass, shade: MATS.lampShade, trim: MATS.stBrass, bulb: MATS.bulbBar }); }
  stLathe([[0, 0], [0.03, 0], [0.034, 0.03], [0.022, 0.07], [0.03, 0.1], [0, 0.1]], 14, MATS.stCeram, -0.16, 0.62, 4.6, 2, 1);
  // the sofa: a plastered banquette with rounded ends along the left wall, linen cushions and a few scatter cushions
  const sx = -2.0, sz0 = 1.22, sz1 = 3.72, szc = (sz0 + sz1) / 2;
  stSoftBox(B, PL_, sx, 0.18, szc, 0.86, 0.36, sz1 - sz0 - 0.3, 0.12);
  for (const z of [sz0 + 0.1, sz1 - 0.1]) stSoftBox(B, PL_, sx, 0.33, z, 0.86, 0.66, 0.2, 0.09);
  B.add(roundBoxG(0.74, 0.14, sz1 - sz0 - 0.42, 0.06, 2), L, mtx(sx + 0.02, 0.43, szc));
  for (let i = 0; i < 3; i++) B.add(roundBoxG(0.2, 0.5, 0.66, 0.08, 2), L, mtx(-2.3, 0.72, sz0 + 0.43 + i * 0.69, 0, 0, 0.17));
  B.add(roundBoxG(0.14, 0.4, 0.42, 0.06, 2), MATS.stWeave, mtx(-2.13, 0.69, sz0 + 0.42, 0, 0.25, 0.22)); B.add(roundBoxG(0.13, 0.38, 0.4, 0.06, 2), MATS.stLinenB, mtx(-2.13, 0.68, sz1 - 0.45, 0, -0.2, 0.22));
  B.add(roundBoxG(0.12, 0.34, 0.36, 0.05, 2), MATS.stLinenK, mtx(-2.08, 0.66, szc + 0.35, 0, -0.1, 0.2));
  colRect(sx, szc, 0.44, (sz1 - sz0) / 2, 0, 'sofa');
  // the low timber table and the rug
  { const x = -1.12, z = 2.45; B.add(cylG(0.33, 0.33, 0.045, 32), MATS.stPine, mtx(x, 0.39, z)); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; B.add(cylG(0.026, 0.022, 0.37, 8), MATS.stPine, mtx(x + Math.cos(a) * 0.22, 0.185, z + Math.sin(a) * 0.22)); }
    if (!photoPut('succulent', x - 0.08, 0.413, z - 0.08, 0.4, 0.8)) stLathe([[0, 0], [0.04, 0], [0.09, 0.04], [0.105, 0.065], [0.1, 0.068], [0.085, 0.045], [0, 0.03]], 20, MATS.stCeram, x - 0.06, 0.413, z - 0.08, 2, 1);
    B.add(boxF(0.22, 0.028, 0.16), MATS.stLinenB, mtx(x + 0.12, 0.427, z + 0.13, 0, 0.3, 0)); B.add(boxF(0.2, 0.024, 0.15), MATS.stLinenK, mtx(x + 0.12, 0.453, z + 0.13, 0, 0.18, 0));
    colCirc(x, z, 0.36, 'table'); }
  B.add(planeM(1.85, 2.45), MATS.stSisal, mtx(-1.32, 0.004, 2.47, -PI / 2, 0, 0));
  // ceramics in the niches: a blue-and-white jar and a terracotta amphora on the left, a white jug and a bowl on the right, a tall amphora in the lit recess
  const jar = [[0, 0], [0.05, 0], [0.075, 0.04], [0.085, 0.1], [0.07, 0.17], [0.04, 0.2], [0.042, 0.23], [0, 0.23]], amph = [[0, 0], [0.03, 0], [0.05, 0.03], [0.095, 0.13], [0.09, 0.22], [0.05, 0.3], [0.035, 0.36], [0.045, 0.38], [0, 0.38]];
  if (!photoPut('delft', -2.6, 1.12, 1.85, 0.4, 0.62)) stLathe(jar, 20, MATS.stCeram, -2.58, 1.12, 1.85, 2, 1); stLathe(amph, 18, MATS.stPot, -2.58, 1.12, 3.05, 1, 1, 0.9);
  if (!photoPut('jugwhite', 2.6, 0.98, 1.66, -1.2, 0.72)) stLathe([[0, 0], [0.05, 0], [0.065, 0.06], [0.05, 0.14], [0.035, 0.19], [0.045, 0.22], [0, 0.22]], 18, MATS.stPorc, 2.6, 0.98, 1.68); stLathe([[0, 0], [0.04, 0], [0.08, 0.04], [0.085, 0.055], [0, 0.03]], 18, MATS.stCeram, 2.6, 0.98, 1.88, 2, 1);
  stLathe(amph, 18, MATS.stPot, -1.45, 0.42, 4.52, 1, 1, 1.75);
  // the cave's own light: hidden in the vault's crown, warm (the 'cave lights' group)
  PL.stCave = [0.2, 2.75, 2.5]; halo(-1.45, 0.62, 4.45, 0.4, [1, 0.7, 0.42], 0);
  hitBox('Cave lights', 0.2, 2.6, 2.5, 3.6, 0.6, 3.2, 'string');
}
// ---------- lanterns: a little square lantern of dark iron and glass with a candle; registers a light when key is given ----------
function stLantern(x, y, z, s, key, ry) { const P = kitP(SB, x, y, z, ry || 0), I = MATS.stIron, w = 0.12 * s, h = 0.2 * s;
  P(boxF(w + 0.02 * s, 0.018 * s, w + 0.02 * s), I, 0, 0.009 * s, 0); P(boxF(w * 0.8, 0.012 * s, w * 0.8), I, 0, h + 0.006 * s, 0);
  P(new THREE.ConeGeometry(w * 0.78, 0.06 * s, 4, 1), I, 0, h + 0.042 * s, 0, 0, PI / 4, 0); P(new THREE.TorusGeometry(0.018 * s, 0.003 * s, 4, 12), I, 0, h + 0.09 * s, 0);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P(boxF(0.008 * s, h, 0.008 * s), I, a * w / 2, h / 2 + 0.009 * s, b * w / 2);
  for (let k = 0; k < 4; k++) { const a = k * PI / 2; P(new THREE.PlaneGeometry(w, h - 0.01 * s), MATS.stGlass, Math.sin(a) * w / 2, h / 2 + 0.01 * s, Math.cos(a) * w / 2, 0, a, 0); }
  P(cylG(0.022 * s, 0.022 * s, 0.06 * s, 10), MATS.stWax, 0, 0.048 * s, 0);
  { const g = new THREE.SphereGeometry(0.0075 * s, 6, 4); g.scale(1, 2.2, 1); P(g, MATS.flame, 0, 0.094 * s, 0); }
  halo(x, y + 0.1 * s, z, 0.26 * s, [1, 0.72, 0.42], 1); if (key) PL[key] = [x, y + 0.12 * s, z]; }
// ---------- the terrace: table and chairs, loungers, parasol ----------
function stChair(x, z, ry) { const P = kitP(SB, x, 0, z, ry), R = MATS.stRattan, T = MATS.stTeak;
  for (const [lx, lz] of [[-0.205, 0.19], [0.205, 0.19], [-0.205, -0.19], [0.205, -0.19]]) P(cylG(0.016, 0.021, 0.44, 8), T, lx, 0.22, lz, lz > 0 ? -0.045 : 0.045, 0, lx > 0 ? 0.045 : -0.045);
  P(roundBoxG(0.5, 0.05, 0.47, 0.02, 2), R, 0, 0.445, 0); P(roundBoxG(0.47, 0.065, 0.45, 0.028, 2), MATS.stLinen, 0, 0.5, 0.012);
  // a woven back wrapping round to the arms, with a teak rim
  { const g = new THREE.CylinderGeometry(0.29, 0.27, 0.34, 20, 1, true, PI - 1.3, 2.6); P(g, R, 0, 0.66, 0.04); }
  const rim = []; for (let i = 0; i <= 12; i++) { const a = PI - 1.3 + 2.6 * i / 12; rim.push([Math.sin(a) * 0.29, 0.83, 0.04 + Math.cos(a) * 0.29]); }
  const M0 = mtx(x, 0, z, 0, ry, 0), v = new THREE.Vector3(); const W = rim.map(p => { v.set(p[0], p[1], p[2]).applyMatrix4(M0); return [v.x, v.y, v.z]; });
  for (let i = 0; i < W.length - 1; i++) addRod(SB, T, W[i], W[i + 1], 0.011, 6);
  colRect(x, z, 0.27, 0.27, 0, 'chair'); }
function stLounger(x, zc, ry) { const P = kitP(SB, x, 0, zc, ry), T = MATS.stTeak, C = MATS.stLinen;
  for (const s of [-1, 1]) { P(boxF(0.05, 0.08, 2.0), T, s * 0.33, 0.27, 0); for (const lz of [-0.9, 0.9]) P(boxF(0.05, 0.25, 0.05), T, s * 0.33, 0.125, lz); }
  for (let i = 0; i < 11; i++) P(boxF(0.64, 0.022, 0.09), T, 0, 0.31, -0.32 + i * 0.125);
  P(boxF(0.64, 0.022, 0.7), T, 0, 0.55, -0.64, 0.72, 0, 0);
  P(roundBoxG(0.68, 0.11, 1.38, 0.05, 2), C, 0, 0.375, 0.32); P(roundBoxG(0.68, 0.1, 0.74, 0.05, 2), C, 0, 0.63, -0.62, 0.72, 0, 0);
  { const g = new THREE.CylinderGeometry(0.075, 0.075, 0.6, 16); g.rotateZ(PI / 2); P(g, C, 0, 0.88, -0.9); }
  P(roundBoxG(0.46, 0.06, 0.3, 0.025, 2), MATS.stStripe, 0.04, 0.46, 0.78, 0, 0.12, 0);
  colRect(x, zc, 0.37, 1.0, ry, 'lounger'); }
// v61: a market parasol built like the real thing. Eight ribs follow the canopy's curve just under the cloth, the cloth is
// eight taut panels from rib to rib (a slight sag between them), the valance hangs from the canopy's own rim vertices (the old
// one started 1.5 cm below a separate cone, and the sky showed through the gap all the way round), and a vent cap covers the
// apex. The old straight ribs also poked through the octagonal cone near the rim.
const ST_PAR = { R: 1.18, drop: 0.34, top: 2.32 };
function stParH(r) { const u = r / ST_PAR.R; return -ST_PAR.drop * (0.55 * u + 0.45 * u * u); } // the canopy's fall from the apex (local y)
function stParasolG() { const R = ST_PAR.R, NR = 12, NA = 8, r0 = 0.018, pos = [], uv = [], idx = [], ang = k => k * PI / 4 + PI / 8;
  const rib = (k, r) => [Math.cos(ang(k)) * r, stParH(r), Math.sin(ang(k)) * r];
  const sag = (r, t) => 0.016 * (r / R) * 4 * t * (1 - t);
  const vtx = (p, u, v) => { pos.push(p[0], p[1], p[2]); uv.push(u, v); return pos.length / 3 - 1; };
  for (let k = 0; k < 8; k++) { // the panel between rib k and rib k + 1: rows out from the apex, columns across
    const base = pos.length / 3, rim = [];
    for (let i = 0; i <= NR; i++) { const r = r0 + (R - r0) * Math.pow(i / NR, 0.9);
      for (let j = 0; j <= NA; j++) { const t = j / NA, a = rib(k, r), b = rib(k + 1, r), p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag(r, t), a[2] + (b[2] - a[2]) * t];
        vtx(p, p[0] / 0.35, p[2] / 0.35 + p[1] / 0.35); if (i === NR) rim.push(p); } }
    for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = base + i * (NA + 1) + j, b = a + 1, c = a + NA + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    // the valance: from the rim's own points straight down, scalloped (two scallops a panel), flaring out a touch
    const vb = pos.length / 3, chord = Math.hypot(rim[NA][0] - rim[0][0], rim[NA][2] - rim[0][2]);
    for (let j = 0; j <= NA; j++) { const t = j / NA, p = rim[j], dr = 0.1 + 0.03 * Math.abs(Math.sin(2 * PI * t)), rr = Math.hypot(p[0], p[2]), fx = p[0] / rr * 0.012, fz = p[2] / rr * 0.012, s = (k * chord + t * chord) / 0.35;
      vtx(p, s, p[1] / 0.35); vtx([p[0] + fx, p[1] - dr, p[2] + fz], s, (p[1] - dr) / 0.35); }
    for (let j = 0; j < NA; j++) { const a = vb + j * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, c, b, c, d, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // the vent cap over the apex: a shallow cone of the same cloth with a short skirt
  const cap = new THREE.CylinderGeometry(0.03, 0.17, 0.075, 16, 1, false); cap.translate(0, 0.055, 0); const skirt = new THREE.CylinderGeometry(0.17, 0.176, 0.06, 16, 1, true); skirt.translate(0, -0.005, 0);
  for (const q of [cap, skirt]) { const p = q.attributes.position, u = q.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 0.35, p.getZ(i) / 0.35 + p.getY(i) / 0.35); }
  return mergeGeos([g, cap.toNonIndexed(), skirt.toNonIndexed()].map(q => q.index ? q.toNonIndexed() : q)); }
function stParasol(x, z) { const T = MATS.stTeak, top = ST_PAR.top, Y = top + 0.02, R = ST_PAR.R;
  SB.add(cylG(0.17, 0.2, 0.08, 20), MATS.stStone, mtx(x, 0.04, z)); SB.add(cylG(0.024, 0.026, top, 10), T, mtx(x, 0.05 + top / 2, z)); SB.add(new THREE.SphereGeometry(0.03, 10, 8), T, mtx(x, Y + 0.115, z));
  // hubs: the top notch under the apex and the runner the struts push up from
  SB.add(cylG(0.045, 0.045, 0.06, 12), T, mtx(x, Y - 0.04, z)); const ry = top - 0.74; SB.add(cylG(0.04, 0.04, 0.1, 12), T, mtx(x, ry, z));
  const ribPt = (a, r, dn) => [x + Math.cos(a) * r, Y + stParH(r) - dn, z + Math.sin(a) * r];
  for (let k = 0; k < 8; k++) { const a = k * PI / 4 + PI / 8, rs = [0.04, 0.3, 0.6, 0.9, R - 0.015];
    for (let i = 0; i < rs.length - 1; i++) addRod(SB, T, ribPt(a, rs[i], 0.012), ribPt(a, rs[i + 1], 0.012), 0.009, 5);
    addRod(SB, T, [x + Math.cos(a) * 0.04, ry + 0.03, z + Math.sin(a) * 0.04], ribPt(a, 0.6, 0.026), 0.007, 4); }
  // cloth (canopy, valance, vent cap) as one moving mesh (the shader breathes it at the rim)
  const m = new THREE.Mesh(stParasolG(), MATS.stCanvas); m.position.set(x, Y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); ST.parasol = m;
  colCirc(x, z, 0.12, 'parasol'); }
function buildStTerraceFurniture() {
  const [tx, tz] = ST.table, Y = ST.TY, B = SB;
  // the breakfast table: a marble top on a slim white pedestal, against the parapet
  B.add(cylG(0.36, 0.36, 0.03, 40), MATS.stMarble, mtx(tx, Y - 0.015, tz)); B.add(new THREE.TorusGeometry(0.36, 0.015, 6, 48), MATS.stMarble, mtx(tx, Y - 0.016, tz, PI / 2, 0, 0));
  B.add(latheG([[0, 0], [0.22, 0], [0.22, 0.018], [0.07, 0.05], [0.036, 0.11], [0.03, Y - 0.1], [0.05, Y - 0.06], [0.12, Y - 0.034], [0, Y - 0.03]], 24), MATS.stWhitePaint, mtx(tx, 0, tz));
  colCirc(tx, tz, 0.38, 'table');
  stChair(tx, tz + 0.68, PI); stChair(tx - 0.72, tz - 0.12, PI / 2);
  // two loungers side by side, heads to the suite, looking out over the pool's edge; a parasol between them
  stLounger(-0.72, -2.3, PI - 0.42); stLounger(0.45, -2.45, PI - 0.42); stParasol(1.22, -2.55);
  // the sill-bench under the window gets a cushion
  B.add(roundBoxG(1.18, 0.08, 0.36, 0.035, 2), MATS.stLinen, mtx(1.55, 0.48, -0.2)); B.add(roundBoxG(0.4, 0.34, 0.12, 0.05, 2), MATS.stWeave, mtx(1.2, 0.68, -0.07, -0.2, 0.2, 0));
  colRect(1.55, -0.2, 0.66, 0.22, 0, 'bench');
}
// ---------- breakfast on the table: a freddo cappuccino, mineral water, yoghurt with honey and walnuts, figs and grapes, a vase of pink flowers, a napkin, a candle lantern ----------
function stMatsTable() {
  const ok = k => !!PH_IMG[k], im = (k) => { const t = kitImgTex(PH_IMG[k], false); t.generateMipmaps = true; return t; };
  const [tx, tz] = ST.table, gx = tx + 0.2, gz = tz + 0.08; ST.glassAt = [gx, ST.TY, gz];
  // the tall glass: clear, misted low down, with condensation beads catching the light. v58: the beads were 1 mm cells, smaller
  // than a headset pixel at the table, so they read as grain that crawled with every head movement (and the glints sparkled
  // per pixel). Now two scattered layers of beads 2-5 mm across (big enough to resolve at the seat), anti-aliased edges, each
  // fading to its average once a bead gets near a pixel, a glint only on a bead's lit side; the curved lip gets specular
  // anti-aliasing so its highlight doesn't flicker
  const STB = `
float stBead(vec2 qm, float sc, float sd, float fwm, float occ, out float hl) {
  vec2 q = qm * sc + sd, id = floor(q), f = fract(q) - 0.5; float h = h21(id + sd), r = 0.14 + 0.16 * h21(id + 5.3 + sd);
  vec2 o = (vec2(h21(id + 3.7), h21(id + 9.1)) - 0.5) * (0.9 - 2.0 * r), dv = (f - o) * vec2(1.0, 0.85);
  float fw = fwm * sc, ew = max(fw * 0.75, 0.03), aa = 1.0 - smoothstep(0.18, 0.45, fw), on = step(occ, h);
  float cov = on * (1.0 - smoothstep(r - ew, r + ew, length(dv)));
  hl = on * (1.0 - smoothstep(0.0, r * 0.45 + ew, length(dv - vec2(-0.35, 0.35) * r))) * aa;
  return mix((1.0 - occ) * 0.15, cov, aa); }
`;
  const glQ = (gx, gz) => 'vec2 qm = vec2(atan(vWPos.x - ' + gx.toFixed(4) + ', vWPos.z - ' + gz.toFixed(4) + ') * 0.042, vWPos.y); float fwm = length(fwidth(vWPos));'
    + ' float yy = vWPos.y - ' + ST.TY.toFixed(4) + ', zone = (1.0 - smoothstep(0.1, 0.15, yy)) * step(0.012, yy), h1, h2;'
    + ' float b = max(stBead(qm, 165.0, 0.0, fwm, 0.6, h1), stBead(mat2(0.8, 0.6, -0.6, 0.8) * qm, 240.0, 17.0, fwm, 0.7, h2)) * zone, hl = max(h1, h2) * zone;';
  stdMat('stFreddoGlass', { color: 0xf2fbff, transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0, envMapIntensity: 2.0, depthWrite: false, tile: 1, cast: false }, { noWet: true, key: 'stfg', fragPars: GLSL_NOISE + GLSL_SPECAA + STB,
    mapFrag: '#include <map_fragment>\n{ ' + glQ(gx, gz) + '\n  diffuseColor.a += 0.1 * (1.0 - smoothstep(0.02, 0.14, yy)) * step(0.004, yy); diffuseColor.a = mix(diffuseColor.a, 0.42, b); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), b * 0.25 + hl * 0.45); }',
    afterRough: '{ roughnessFactor = sqrt(min(1.0, roughnessFactor * roughnessFactor + specVar(normalize(vNormal)))); }',
    afterEmissive: '{ ' + glQ(gx, gz) + ' vec3 Vw = normalize(vWPos - cameraPosition); float gl = pow(max(dot(reflect(Vw, normalize((vec4(normal, 0.0) * viewMatrix).xyz)), uSunDir), 0.0), 24.0); totalEmissiveRadiance += uSunCol * gl * hl * 0.5; }' });
  MATS.stFreddoGlass.extensions = Object.assign(MATS.stFreddoGlass.extensions || {}, { derivatives: true });
  if (TEX.stFSideT) kitTM('stFreddo', 'stFSideT', { tile: 1, roughness: 0.25 }, { key: 'stfrd', noWet: true, trans: 0.7 }, 0x6a3e1c); else stdMat('stFreddo', { color: 0x5a3214, roughness: 0.3, tile: 1 }, { key: 'stfrd', noWet: true });
  stdMat('stFoam', { map: ok('fTop') ? im('fTop') : null, color: ok('fTop') ? 0xffffff : 0xe8cfa2, transparent: true, alphaTest: 0.3, roughness: 0.75, tile: 1 }, { key: 'stfoam', noWet: true, trans: 0.5 });
  stdMat('stYog', { map: ok('yog') ? im('yog') : null, color: ok('yog') ? 0xffffff : 0xf4f0e6, transparent: true, alphaTest: 0.3, roughness: 0.6, tile: 1 }, { key: 'styog', noWet: true });
  stdMat('stFigs', { map: ok('figs') ? im('figs') : null, color: ok('figs') ? 0xffffff : 0x8a3a5a, transparent: true, alphaTest: 0.3, roughness: 0.72, tile: 1 }, { key: 'stfigs', noWet: true });
  // the bottle's label (an invented spring)
  { const [cv, g] = kitCv(256, 128); g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#2a5aa0'; g.fillRect(0, 0, 256, 14); g.fillRect(0, 114, 256, 14);
    g.strokeStyle = '#2a5aa0'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); for (let x = 0; x <= 256; x += 8) g.lineTo(x, 34 + i * 6 + Math.sin(x * 0.08 + i) * 2); g.stroke(); }
    g.fillStyle = '#1e3f78'; g.textAlign = 'center'; g.font = 'bold 26px Georgia, serif'; g.fillText('KALDERA', 128, 82); g.font = '11px Georgia, serif'; g.fillText('NATURAL MINERAL WATER', 128, 100);
    stdMat('stLabel', { map: canvasTex(cv), roughness: 0.5, transparent: true, opacity: 0.96, tile: 1 }, { key: 'stlab', noWet: true }); }
}
function buildStBreakfast() {
  const [tx, tz] = ST.table, Y = ST.TY, B = SB, at = (dx, dz) => [tx + dx, tz + dz];
  // freddo cappuccino: tall glass, iced coffee inside, foam cap, a paper straw
  { const [x, z] = at(0.2, 0.08); stLathe([[0, 0], [0.036, 0], [0.039, 0.004], [0.041, 0.16], [0.0435, 0.162], [0.0415, 0.163], [0.0385, 0.16], [0.036, 0.006], [0, 0.006]], 28, MATS.stFreddoGlass, x, Y, z);
    { const g = new THREE.CylinderGeometry(0.0375, 0.0352, 0.135, 28, 1, true); g.translate(0, 0.0745, 0); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 2); B.add(g, MATS.stFreddo, mtx(x, Y, z)); }
    { const g = new THREE.CircleGeometry(0.0378, 28); g.rotateX(-PI / 2); B.add(g, MATS.stFoam, mtx(x, Y + 0.143, z, 0, 0.6, 0)); }
    addRod(B, MATS.stWhitePaint, [x - 0.012, Y + 0.02, z + 0.006], [x - 0.03, Y + 0.225, z + 0.022], 0.0032, 8); }
  // mineral water: bottle with a blue cap and label, and a tumbler of water
  { const [x, z] = at(-0.2, -0.17); stLathe([[0, 0], [0.033, 0], [0.035, 0.006], [0.035, 0.15], [0.026, 0.19], [0.0125, 0.215], [0.012, 0.235], [0, 0.235]], 24, MATS.stBottle, x, Y, z);
    stLathe([[0, 0], [0.0315, 0], [0.032, 0.138], [0.022, 0.18], [0.011, 0.21], [0, 0.21]], 16, MATS.stWaterIn, x, Y + 0.003, z);
    B.add(cylG(0.0135, 0.0135, 0.02, 14), MATS.stCap, mtx(x, Y + 0.243, z)); { const g = new THREE.CylinderGeometry(0.0356, 0.0356, 0.07, 28, 1, true, -0.4, PI * 1.6); B.add(g, MATS.stLabel, mtx(x, Y + 0.085, z, 0, 0.9, 0)); }
    const [wx, wz] = at(-0.08, -0.27); stLathe([[0, 0], [0.031, 0], [0.034, 0.095], [0.032, 0.096], [0.029, 0.006], [0, 0.006]], 22, MATS.stGlass, wx, Y, wz); stLathe([[0, 0], [0.029, 0], [0.0315, 0.07], [0, 0.07]], 18, MATS.stWaterIn, wx, Y + 0.006, wz); }
  // yoghurt with honey and walnuts in a white bowl, a spoon beside it
  { const [x, z] = at(-0.13, 0.15); stLathe([[0, 0], [0.035, 0], [0.04, 0.006], [0.06, 0.03], [0.068, 0.052], [0.066, 0.054], [0.06, 0.035], [0, 0.02]], 26, MATS.stPorc, x, Y, z);
    { const g = new THREE.CircleGeometry(0.069, 32); g.rotateX(-PI / 2); B.add(g, MATS.stYog, mtx(x, Y + 0.055, z, 0, 1.1, 0)); }
    { const P = kitP(B, x + 0.06, Y + 0.004, z + 0.08, 0.5); P(boxF(0.006, 0.0025, 0.1), MATS.stSilver, 0, 0, 0.03); const e = new THREE.SphereGeometry(0.016, 12, 8); e.scale(0.75, 0.22, 1); P(e, MATS.stSilver, 0, 0.002, -0.032); } }
  // figs and grapes on a white plate
  if (photoPut('burlbowl', tx + 0.02, Y, tz - 0.12, 0.6, 0.78)) { photoPut('pomegranate', tx + 0.045, Y + 0.028, tz - 0.1, 0.5, 0.72); photoPut('lemon', 0, 0, 0, 0, 1, null, { m: mtx(tx - 0.03, Y + 0.055, tz - 0.115, 1.35, 0.5, 0, 0.8, 0.8, 0.8) }); photoPut('lemon', 0, 0, 0, 0, 1, null, { m: mtx(tx + 0.01, Y + 0.06, tz - 0.17, 1.4, 2.1, 0.2, 0.78, 0.78, 0.78) }); }   // real fruit in a burl bowl (it was a flat photo of a plate)
  else { const [x, z] = at(0.02, -0.12); stLathe([[0, 0], [0.06, 0], [0.065, 0.006], [0.1, 0.014], [0.112, 0.022], [0.108, 0.023], [0.095, 0.017], [0, 0.012]], 30, MATS.stPorc, x, Y, z);
    { const g = new THREE.CircleGeometry(0.112, 36); g.rotateX(-PI / 2); B.add(g, MATS.stFigs, mtx(x, Y + 0.024, z, 0, -0.5, 0)); } }
  // a blue-and-white vase with a few sprigs of bougainvillea
  { const [x, z] = at(0.2, -0.2); stLathe([[0, 0], [0.028, 0], [0.034, 0.02], [0.042, 0.06], [0.036, 0.1], [0.02, 0.125], [0.019, 0.14], [0.024, 0.145], [0, 0.145]], 24, MATS.stCeram, x, Y, z, 2, 1);
    ST.vaseAt = [x, Y + 0.14, z]; }
  // the napkin, folded, by the glass
  { const [x, z] = at(0.05, 0.23); B.add(roundBoxG(0.11, 0.012, 0.17, 0.005, 1), MATS.stLinen, mtx(x, Y + 0.006, z, 0, 0.35, 0)); B.add(roundBoxG(0.1, 0.008, 0.16, 0.004, 1), MATS.stLinen, mtx(x + 0.004, Y + 0.016, z - 0.004, 0, 0.32, 0.02)); }
  // the candle lantern
  { const [x, z] = at(-0.27, 0.03); stLantern(x, Y, z, 0.62, 'stTable'); }
}
// ---------- plants: olive trees and rosemary in terracotta, the bougainvillea framing the door ----------
function stPot(x, z, r, h, soilY) { if (!photoPut('claypot', 0, 0, 0, 0, 1, null, { m: mtx(x, 0, z, 0, x * 5, 0, r * 2.12 / 0.266, h / 0.222, r * 2.12 / 0.266) })) stLathe([[0, 0], [r * 0.62, 0], [r * 0.7, h * 0.08], [r * 0.95, h * 0.62], [r, h * 0.9], [r * 1.06, h * 0.92], [r * 1.06, h], [r * 0.92, h], [r * 0.9, h * 0.93], [0, h * 0.93]], 22, MATS.stPot, x, 0, z, 1, 1);
  SB.add(new THREE.CircleGeometry(r * 0.9, 18).rotateX(-PI / 2), MATS.stSoil, mtx(x, soilY || h * 0.9, z)); colCirc(x, z, r + 0.04, 'pot'); }
function buildStPlants() {
  const Mo = stLeafMat('stOliveL', 'stoli', 'olive', 0.5), Mr = stLeafMat('stRoseL', 'stros', 'rosemary', 0.45), Mb = stLeafMat('stBougL', 'stboug', 'boug2', 0.45), Ms = stLeafMat('stBougS', 'stbougs', 'boug', 0.45);
  const O = stCards(), R = stCards(), Bc = stCards(), S = stCards();
  // olive trees in big pots: one in the left corner by the suite, one behind the pool by the right wall
  for (const [x, z, s, a0] of [[-3.55, -0.75, 1.0, 0.3], [3.55, -0.45, 0.92, 1.1]]) { stPot(x, z, 0.3, 0.58, 0.53); const w = 1.55 * s, h = w * (PH_IMG.olive ? PH_IMG.olive.height / PH_IMG.olive.width : 1);
    void w; void h; kitShrub(SB, x, 0.53, z, { kind: 'olive', h: 1.55 * s, r: 0.58 * s, seed: a0, n: 900 }); }   // v84: 900 leaves (headset budget)   // v67: 3-D (they were three crossed cards)
  // rosemary in smaller pots along the left wall and either side of the door
  for (const [x, z] of [[-3.7, -1.62], [-3.7, -2.3], [0.62, -0.42], [2.62, -0.36]]) { stPot(x, z, 0.17, 0.3, 0.27); kitShrub(SB, x, 0.27, z, { kind: 'rosemary', h: 0.48, r: 0.2 }); }
  // the bougainvillea: a planter at the foot of the façade left of the door, a twisting trunk up the wall, and cascades hanging
  // from the roof edge and over the privacy wall, in a few layers so it has depth
  stSoftBox(SB, MATS.stWash, -3.15, 0.22, -0.3, 0.72, 0.44, 0.46, 0.06); SB.add(new THREE.PlaneGeometry(0.62, 0.36).rotateX(-PI / 2), MATS.stSoil, mtx(-3.15, 0.43, -0.3)); colRect(-3.15, -0.3, 0.38, 0.25, 0, 'planter');
  { const pts = [[-3.15, 0.4, -0.32], [-3.05, 0.9, -0.2], [-3.2, 1.5, -0.13], [-3.0, 2.0, -0.1], [-2.85, 2.42, -0.1], [-2.4, 2.75, -0.12]]; for (let i = 0; i < pts.length - 1; i++) addRod(SB, MATS.stBark, pts[i], pts[i + 1], 0.035 - i * 0.004, 7);
    addRod(SB, MATS.stBark, [-3.2, 1.5, -0.13], [-3.7, 2.1, -0.11], 0.018, 6); addRod(SB, MATS.stBark, [-2.85, 2.42, -0.1], [-1.5, 2.95, -0.12], 0.016, 6); }
  const top = x => 2.3 + 1.15 * Math.sqrt(Math.max(0, 1 - (x / 2.85) ** 2));
  if (Mb) { for (let i = 0; i < 9; i++) { const x = -3.45 + i * 0.32 + rnd(-0.08, 0.08), yt = (Math.abs(x) < 2.85 ? top(x) : 2.36) + 0.05, w = rnd(0.75, 1.05), lay = i % 3;
      stCard(Bc, x, yt, -0.06 - lay * 0.07, w, w * rnd(1.05, 1.35), rnd(-0.22, -0.05), rnd(-0.25, 0.25) + (i % 2 ? PI : 0), rnd(-0.12, 0.12), true, [rnd(0.88, 1.02), rnd(0.9, 1), rnd(0.9, 1)]); }
    // over the top of the privacy wall towards the façade
    for (let i = 0; i < 4; i++) { const z = -1.15 + i * 0.32, yt = 1.75 + (z + 1.4) * 0.45; stCard(Bc, -3.9 + (i % 2) * 0.05, yt + 0.08, z, rnd(0.6, 0.85), rnd(0.7, 0.95), rnd(-0.2, 0), PI / 2 + rnd(-0.3, 0.3), 0, true, [rnd(0.88, 1), 1, 1]); } }
  if (Ms) { for (let i = 0; i < 26; i++) { const x = -3.4 + rnd(0, 2.4), yt = (Math.abs(x) < 2.85 ? top(x) : 2.36) - rnd(-0.15, 0.6), s = rnd(0.35, 0.55);
      stCard(S, x, yt - s * 0.5, -0.08 - rnd(0, 0.22), s, s, rnd(-0.6, 0.6), rnd(TAU), rnd(-0.6, 0.6), false, [rnd(0.9, 1.05), rnd(0.9, 1), 1], null, 0.7, 0.3); }
    for (let i = 0; i < 12; i++) { const z = -1.3 + rnd(0, 1.4), x = -3.86 + rnd(-0.02, 0.12), s = rnd(0.35, 0.5); stCard(S, x, 1.6 + (z + 1.4) * 0.45 + rnd(-0.1, 0.3), z, s, s, rnd(-0.6, 0.6), rnd(TAU), rnd(-0.5, 0.5), false, null, null, 0.7, 0.3); }
    // and a few sprigs in the vase on the table
    if (ST.vaseAt) { const [x, y, z] = ST.vaseAt; kitBouquet(SB, x, y, z, { R: 0.045, h: 0.03, n: 6, s: 0.016, th: 1.1, lv: 7, mix: [['hyd', 'magenta', 1]] }); } }   // v67: 3-D sprigs (they were cards)
  ST.olives = stCardsMesh(O, Mo); ST.rose = stCardsMesh(R, Mr); ST.boug = stCardsMesh(Bc, Mb); ST.bougS = stCardsMesh(S, Ms);
  // lanterns on the parapet, by the door and by the loungers
  stLantern(-3.72, 0.82, -5.15, 1.15, 'stParL'); stLantern(1.28, 0.64, -5.15, 1.15, null); stLantern(2.42, 1.86, -0.07, 1.1, 'stDoorL'); { SB.add(boxF(0.06, 0.12, 0.08), MATS.stIron, mtx(2.42, 1.98, -0.03)); }
  stLantern(-1.7, 0, -1.05, 1.6, null); stLantern(2.3, 0, -1.35, 1.45, 'stPoolL');
}
