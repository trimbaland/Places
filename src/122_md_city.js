// ===================== 122 MADRID: the city in the frame =====================
// Terrace y = 0, -Z looks WSW. Street level is MD.ST (-11). v2 (Claude): the palace stands 150 m off at real proportions,
// Plaza de Oriente gardens in front of it, the Almudena to its right, a roofscape on every side, and two photo-free bands
// (a roofline at 900 m, the Sierra at 1.6 km). Façade photos carry their own windows; the shared 'mdwin' shader lights them
// window by window after dark (each cell its own state) and floodlights the stone of the grand buildings.
const MP = { x0: -78, x1: 50, zf: -112, zb: -134, H: 30 };   // the palace
const MC = { x: 88, z: -112 };                                 // the cathedral

function mdSheet(B, x0, x1, y0, y1, z, mat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z], 3));
  const tile = (mat && mat.userData && mat.userData.tile) || 6;
  // whole repeats only, so a window is never cut through at the edge of a sheet
  const u = Math.max(1, Math.round(Math.abs(x1 - x0) / tile)), v = Math.max(1, Math.round(Math.abs(y1 - y0) / tile));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, v], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  B.add(g, mat, null);
}
function mdRand(seed) {
  let a = seed % 2147483646; if (a < 1) a += 2147483646;
  return () => { a = a * 16807 % 2147483647; return (a - 1) / 2147483646; };
}
// a triangular prism: the pediment (flat-shaded, 6 faces' worth of vertices)
function mdPrism(B, x0, x1, y, z0, z1, h, mat) {
  const xm = (x0 + x1) / 2, P = [], I = [];
  const tri = (a, b, c) => { const n = P.length / 3; P.push(...a, ...b, ...c); I.push(n, n + 1, n + 2); };
  tri([x0, y, z1], [x1, y, z1], [xm, y + h, z1]);
  tri([x1, y, z0], [x0, y, z0], [xm, y + h, z0]);
  tri([x0, y, z0], [x0, y, z1], [xm, y + h, z1]); tri([x0, y, z0], [xm, y + h, z1], [xm, y + h, z0]);
  tri([x1, y, z1], [x1, y, z0], [xm, y + h, z0]); tri([x1, y, z1], [xm, y + h, z0], [xm, y + h, z1]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2));
  g.setIndex(I); g.computeVertexNormals();
  B.add(g, mat, null);
}
function mdLampPost(B, x, z, h) {   // a cast-iron farola: stepped plinth, fluted foot, collar, slim shaft, two scrolled arms with glazed lanterns
  const y = MD.ST, M = MATS;
  mdBox(x - 0.2, x + 0.2, y, y + 0.14, z - 0.2, z + 0.2, M.mdStone, B);
  B.add(latheG([[0, 0], [0.17, 0], [0.15, 0.05], [0.11, 0.2], [0.1, 0.9], [0.13, 0.96], [0.13, 1.0], [0.07, 1.06], [0.045, 1.12], [0.04, h - 0.95], [0.065, h - 0.9], [0.05, h - 0.84], [0, h - 0.84]], 6), M.mdMetal, mtx(x, y + 0.14, z));
  const lant = (lx, lz, ly) => {
    B.add(latheG([[0, 0], [0.07, 0], [0.12, 0.05], [0.13, 0.09], [0.15, 0.1], [0.15, 0.13], [0.0, 0.13]], 6), M.mdMetal, mtx(lx, ly, lz));
    B.add(latheG([[0, 0], [0.13, 0], [0.145, 0.16], [0.115, 0.3], [0, 0.3]], 6), M.mdBulb, mtx(lx, ly + 0.13, lz));
    B.add(latheG([[0, 0], [0.17, 0], [0.12, 0.06], [0.05, 0.14], [0.02, 0.2], [0.03, 0.26], [0, 0.3]], 6), M.mdMetal, mtx(lx, ly + 0.43, lz));
    halo(lx, ly + 0.3, lz, 0.75, [1, 0.8, 0.45], 2);
  };
  const ty = y + 0.14 + h - 0.84;
  mdBox(x - 0.55, x + 0.55, ty - 0.02, ty + 0.03, z - 0.02, z + 0.02, M.mdMetal, B);
  for (const sx of [-1, 1]) { B.add(cylG(0.012, 0.012, 0.3, 5), M.mdMetal, mtx(x + sx * 0.5, ty + 0.13, z)); lant(x + sx * 0.5, z, ty + 0.03 - 0.0); }
  B.add(new THREE.SphereGeometry(0.06, 8, 6), M.mdMetal, mtx(x, ty + 0.06, z));
  if (M.mdPool && z < -16) { const r = h > 4 ? 3.2 : 2.5, g = new THREE.PlaneGeometry(r * 2, r * 2); B.add(g, M.mdPool, mtx(x, y + 0.15, z + 0.3, -Math.PI / 2, 0, 0)); }
  colCirc(x, z, 0.2, 'lamp');
}
function mdBalcony(B, x0, x1, y, z) {
  mdBox(x0, x1, y, y + 0.08, z, z + 0.62, MATS.mdStone, B);
  mdBox(x0, x1, y + 0.72, y + 0.8, z + 0.48, z + 0.62, MATS.mdMetal, B);
  mdBox(x0 - 0.04, x0 + 0.04, y, y + 0.8, z + 0.48, z + 0.62, MATS.mdMetal, B);
  mdBox(x1 - 0.04, x1 + 0.04, y, y + 0.8, z + 0.48, z + 0.62, MATS.mdMetal, B);
}
// A town house facing +z (towards us): body, the photo sheet, cornice, roof, chimneys, balcony, awning. No loose "window boxes":
// the photo's own windows light up in the shader.
function mdHouse(B, x, z, w, d, top, mat, seed) {
  const R = mdRand(seed), y0 = MD.ST;
  if (top < y0 + 4 || w < 4) return;
  mdBox(x, x + w, y0, top - 0.35, z, z + d, mat, B);
  mdSheet(B, x + 0.15, x + w - 0.15, y0 + 0.15, top - 0.9, z + d + 0.05, mat);
  mdBox(x - 0.18, x + w + 0.18, top - 0.7, top - 0.28, z - 0.1, z + d + 0.12, MATS.mdStone, B);
  mdBox(x + 0.2, x + w - 0.2, top - 0.2, top + 0.65, z + 0.35, z + d - 0.25, MATS.mdRoof, B);
  mdBox(x + 0.85, x + w - 0.85, top + 0.65, top + 0.95, z + 1.0, z + d - 0.8, MATS.mdZinc, B);
  const chim = 1 + (R() > 0.55 ? 1 : 0);
  for (let i = 0; i < chim; i++) {
    const cx = x + 0.7 + R() * Math.max(0.4, w - 1.8), cz = z + 0.7 + R() * Math.max(0.4, d - 1.6);
    mdBox(cx, cx + 0.4, top + 0.5, top + 1.55 + R() * 0.7, cz, cz + 0.4, MATS.mdBrick, B);
    mdBox(cx - 0.04, cx + 0.44, top + 1.5, top + 1.62, cz - 0.04, cz + 0.44, MATS.mdStone, B);
  }
  const face = z + d;
  if (w > 8 && top > y0 + 7) mdBalcony(B, x + 0.55, x + w - 0.55, y0 + 6.4, face);
  if (R() < 0.65) mdBox(x + 0.4, x + Math.min(w - 0.3, 4.2), y0 + 3.15, y0 + 3.32, face, face + 0.85, MATS.mdCream, B);
  if (R() < 0.4) {
    const tx = x + w * 0.5;
    mdBox(tx - 0.55, tx + 0.55, top + 0.95, top + 1.7, z + d * 0.4, z + d * 0.4 + 0.7, MATS.mdMetal, B);
  }
}
function mdRow(B, z, x0, x1, depth, seed, topAt) {
  const R = mdRand(seed);
  const faces = [MATS.mdOchre, MATS.mdLime, MATS.mdStucco, MATS.mdBrick, MATS.mdPalaceF, MATS.mdClose];
  let x = x0, i = 0;
  while (x < x1 - 7) {
    const gap = 0.55 + R() * 0.85;
    const w = Math.min(8 + R() * 9, x1 - x - 0.2);
    if (w < 7) break;
    const top = topAt(x + w * 0.5, i, R);
    const dd = depth * (0.82 + R() * 0.2), fc = faces[Math.floor(R() * faces.length)];
    if (!mdBuilding(B, x, z, w, dd, top, 'mdW' + Math.floor(R() * 6), seed + i * 17)) mdHouse(B, x, z, w, dd, top, fc, seed + i * 17);
    x += w + gap; i++;
  }
}
function mdParked(B, x, z, ry, colr) {
  const P = kitP(B, x, MD.ST + 0.06, z, ry);
  const m = stdMat('mdCar' + Math.round(x * 10) + '_' + Math.round(z * 10), { color: colr, roughness: 0.5, metalness: 0.3 }, { noWet: true, key: 'mdcar' });
  P(boxG(1.85, 0.42, 0.82), m, 0, 0.36, 0);
  P(boxG(0.9, 0.34, 0.74), MATS.mdDark, -0.05, 0.7, 0);
  P(boxG(0.1, 0.08, 0.7), MATS.mdHead, 0.92, 0.32, 0);
  P(boxG(0.08, 0.08, 0.5), MATS.mdGlow, -0.92, 0.34, 0);
}
function mdPerson(B, x, z, h) {
  const y = MD.ST;
  B.add(cylG(0.16, 0.2, 0.85 * h, 7), MATS.mdPerson, mtx(x, y + 0.5 * h, z));
  B.add(new THREE.SphereGeometry(0.11 * h, 8, 6), MATS.mdCream, mtx(x, y + 1.05 * h, z));
}
function mdOurFace(B) {
  const T = MD.TER, y0 = MD.ST;
  mdBox(T.x0 - 0.15, T.x1 + 0.15, y0, -0.05, T.z0 - 0.7, T.z1 + 0.3, MATS.mdClose, B);
  mdBox(T.x0 - 0.3, T.x1 + 0.3, -0.14, 0.0, T.z0 - 0.9, T.z0 - 0.12, MATS.mdStone, B);
  mdBox(T.x0 - 11, T.x0 - 0.35, -1.6, 0.25, T.z0 - 0.15, T.z0 + 3.2, MATS.mdRoof, B);
  mdBox(T.x1 + 0.35, T.x1 + 12, -2.4, -0.2, T.z0 - 0.1, T.z0 + 2.8, MATS.mdStucco, B);
  mdBox(T.x1 + 0.5, T.x1 + 10, -0.2, 1.15, T.z0 + 0.4, T.z0 + 3.4, MATS.mdRoof, B);
  mdBox(T.x0 - 8, T.x0 - 0.6, -0.2, 1.8, -12.4, -9.6, MATS.mdBrick, B);
  for (const [x, z] of [[-12.2, -10.6], [12.4, -10.8]])
    mdBox(x, x + 0.42, -0.2, 1.35, z, z + 0.42, MATS.mdBrick, B);
}
// One slab of asphalt under everything (so every gap between blocks is a street, never sky), gardens on top of it.
function mdGround(B) {
  const y = MD.ST;
  mdBox(-2600, 2600, y - 3, y, -2600, 1800, MATS.mdGround, B);
  // Plaza de Oriente: lawns with gravel walks, not one gravel slab (which read as a pale wall from the terrace)
  mdBox(-120, 150, y, y + 0.03, -176, -16.2, MATS.mdLawn, B);
  mdBox(-5.5, 5.5, y + 0.03, y + 0.06, -98, -37, MATS.mdGravel, B);
  mdBox(-110, 140, y + 0.03, y + 0.06, -66, -62, MATS.mdGravel, B);
  mdBox(-110, 140, y + 0.03, y + 0.06, -42.5, -39.5, MATS.mdGravel, B);
  mdBox(-110, -106, y + 0.03, y + 0.06, -98, -16.2, MATS.mdGravel, B);
  mdBox(104, 108, y + 0.03, y + 0.06, -98, -16.2, MATS.mdGravel, B);
  mdBox(-110, 140, y + 0.03, y + 0.06, -101, -97, MATS.mdGravel, B);
}
function mdAvenue(B) {
  const y = MD.ST;
  mdBox(-78, 82, y, y + 0.05, -16.35, -9.7, MATS.mdStreet, B);
  mdBox(-78, 82, y + 0.05, y + 0.16, -9.95, -9.55, MATS.mdStone, B);
  mdBox(-78, 82, y + 0.05, y + 0.16, -16.55, -16.15, MATS.mdStone, B);
  mdBox(-9.2, -8.55, y + 0.05, y + 0.14, -16.2, -9.7, MATS.mdStone, B);
  for (let i = 0; i < 16; i++) mdLampPost(B, -70 + i * 9.2, -9.7, 4.6);
  for (let i = 0; i < 14; i++) mdLampPost(B, -64 + i * 9.6, -16.35, 4.6);
  const cols = [0x1c1a18, 0x8a3030, 0xe4e0d8, 0x243044, 0x3e342c, 0x1a3048];
  const parked = [[-22, -10.15, 0], [-8, -10.2, 0.04], [14, -10.1, -0.05], [28, -10.25, 0.08], [-40, -15.7, Math.PI], [-18, -15.65, Math.PI], [6, -15.75, Math.PI + 0.05], [36, -15.6, Math.PI]];
  parked.forEach((p, i) => mdParked(B, p[0], p[1], p[2], cols[i % cols.length]));
  const walkers = [[-16, -9.2], [-4, -9.35], [8, -9.15], [22, -9.4], [-28, -16.7], [-12, -16.85], [4, -16.7], [18, -16.9]];
  walkers.forEach((p, i) => mdPerson(B, p[0], p[1], 1.25 + (i % 3) * 0.06));
}
// A lumpy leaf mass: an icosahedron with its vertices pushed in and out by a function of position (so shared vertices stay joined),
// soft radial normals so it lights as a ball. Three greens make a crown read as clumps, not one lollipop.
function mdBlob(r, seed, sy) {
  const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = Math.hypot(x, y, z) || 1;
    const h = Math.sin(x * 2.9 + seed) * Math.cos(z * 2.4 + seed * 1.3) * Math.sin(y * 2.1 + seed * 0.7);
    const k = 1 + 0.22 * h;
    n.setXYZ(i, x / l, y / l, z / l);
    p.setXYZ(i, x * k, y * k * (sy || 0.85), z * k);
  }
  return g;
}
function mdTree(B, x, z, s, seed, cyp) {
  const y = MD.ST + 0.03, R = mdRand(seed);
  const cardM = cyp ? MATS.mdCypressC : (seed % 2 ? MATS.mdPlaneA : MATS.mdPlaneB);
  if (!cardM) return mdTreeOld(B, x, z, s, seed, cyp);
  // two crossed cut-out cards, one turned to the terrace: the photo of a plane tree (or a cypress) is the whole tree
  const h = cyp ? 6.2 * s + 2 : 8.8 * s, w = cyp ? h * 0.36 : h * 1.02, u0 = cyp ? 0.33 : 0, u1 = cyp ? 0.66 : 1;
  const face = Math.atan2(-x, -z) + (R() - 0.5) * 0.5;
  for (let k = 0; k < 2; k++) {
    const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + uv.getX(i) * (u1 - u0));
    g.translate(0, h / 2, 0); B.add(g, cardM, mtx(x + (k ? 0.04 : 0), y, z, 0, face + k * Math.PI / 2, 0));
  }
}
function mdTreeOld(B, x, z, s, seed, cyp) {
  const y = MD.ST + 0.03, R = mdRand(seed);
  if (cyp) {
    // clipped cypress: a tall dark flame
    B.add(mdBlob(1.25 * s, seed, 3.6), MATS.mdLeaf3, mtx(x, y + 4.6 * s, z));
    B.add(mdBlob(0.8 * s, seed + 3, 2.4), MATS.mdLeaf, mtx(x + 0.15 * s, y + 8.2 * s, z));
    return;
  }
  const lean = (R() - 0.5) * 0.12;
  B.add(cylG(0.14 * s, 0.26 * s, 3.8 * s, 6), MATS.mdDoor, mtx(x, y + 1.9 * s, z, lean, 0, 0));
  B.add(cylG(0.07 * s, 0.12 * s, 2.2 * s, 5), MATS.mdDoor, mtx(x + 0.55 * s, y + 4.3 * s, z + 0.2 * s, 0.1, 0, -0.6));
  B.add(cylG(0.07 * s, 0.12 * s, 2.2 * s, 5), MATS.mdDoor, mtx(x - 0.5 * s, y + 4.2 * s, z - 0.25 * s, -0.1, 0, 0.6));
  const mats = [MATS.mdLeaf3, MATS.mdLeaf, MATS.mdLeaf2];
  for (let i = 0; i < 5; i++) {
    const a = R() * Math.PI * 2, d = (0.9 + R() * 1.4) * s, up = (i < 2 ? 4.3 : 5.0 + R() * 1.6) * s;
    B.add(mdBlob((1.25 + R() * 0.55) * s, seed + i * 7, 0.78), mats[i < 2 ? 0 : (i % 2 ? 1 : 2)], mtx(x + Math.cos(a) * d, y + up, z + Math.sin(a) * d));
  }
}
// The plaza and the gardens in front of the palace: a stone square with the fountain, gravel walks, clipped hedges, rows of planes.
function mdPlaza(B) {
  const y = MD.ST;
  mdBox(-14, 20, y + 0.06, y + 0.1, -37.6, -16.5, MATS.mdFloor, B);
  mdBox(-14.3, 20.3, y + 0.03, y + 0.14, -37.9, -37.55, MATS.mdStone, B); mdBox(-14.3, -13.95, y + 0.03, y + 0.14, -37.9, -16.5, MATS.mdStone, B); mdBox(19.95, 20.3, y + 0.03, y + 0.14, -37.9, -16.5, MATS.mdStone, B);
  mdBox(-14, 20, y + 0.03, y + 0.06, -16.5, -16.2, MATS.mdFloor, B);
  // paved rings and radial inlay round the fountain
  B.add(cylG(6.4, 6.4, 0.03, 40), MATS.mdStone, mtx(0, y + 0.115, -24));
  B.add(cylG(5.4, 5.4, 0.03, 40), MATS.mdCream, mtx(0, y + 0.135, -24));
  B.add(cylG(4.9, 4.9, 0.03, 40), MATS.mdStone, mtx(0, y + 0.155, -24));
  // tiered fountain: stepped basin with a moulded rim, pedestal, two bowls, finial and eight jets
  B.add(cylG(4.0, 4.1, 0.16, 36), MATS.mdStone, mtx(0, y + 0.22, -24));
  B.add(cylG(3.55, 3.55, 0.5, 36), MATS.mdStone, mtx(0, y + 0.42, -24));
  B.add(cylG(3.7, 3.7, 0.09, 36), MATS.mdCream, mtx(0, y + 0.7, -24));
  B.add(cylG(3.4, 3.4, 0.03, 36), MATS.mdWater, mtx(0, y + 0.6, -24));
  B.add(latheG([[0, 0], [0.9, 0], [0.95, 0.12], [0.5, 0.2], [0.42, 1.0], [0.8, 1.15], [1.35, 1.5], [1.5, 1.62], [1.2, 1.62], [0.6, 1.4], [0.2, 1.3], [0.14, 2.1], [0.6, 2.25], [0.95, 2.55], [1.0, 2.62], [0.8, 2.62], [0.3, 2.4], [0.12, 2.35], [0.1, 3.0], [0.18, 3.1], [0.05, 3.4], [0, 3.5]], 24), MATS.mdStone, mtx(0, y + 0.45, -24));
  B.add(cylG(0.7, 0.7, 0.02, 20), MATS.mdWater, mtx(0, y + 0.45 + 2.5, -24));
  B.add(cylG(1.2, 1.2, 0.02, 20), MATS.mdWater, mtx(0, y + 0.45 + 1.58, -24));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, g = cylG(0.012, 0.03, 1.0, 5); g.rotateZ(-0.9); g.rotateY(-a); B.add(g, MATS.mdWater, mtx(Math.cos(a) * 1.6, y + 0.45 + 1.9, -24 + Math.sin(a) * 1.6)); }
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + 0.3, x = Math.cos(a) * 5.2, z = -24 + Math.sin(a) * 3.3;
    mdLampPost(B, x, z, 3.4);
  }
  for (const [x, z] of [[-10, -20], [-10, -30], [10, -20], [10, -30], [-5, -18], [5, -18]])
    kitShrub(B, x, y + 0.12, z, { kind: 'box', h: 0.55, r: 0.38, n: 70, seed: Math.round(x * 5 + z) });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.26; kitShrub(B, Math.cos(a) * 6.9, y + 0.12, -24 + Math.sin(a) * 4.9, { kind: 'box', h: 0.6, r: 0.42, n: 70, seed: i * 7 + 3 }); }
  for (const bx of [-9.4, 9.4]) for (const bz of [-20.5, -27.5]) { mdBox(bx - 0.3, bx + 0.3, y + 0.38, y + 0.46, bz - 1.0, bz + 1.0, MATS.mdWood, B); mdBox(bx - 0.28, bx - 0.2, y + 0.1, y + 0.38, bz - 0.9, bz - 0.8, MATS.mdMetal, B); mdBox(bx - 0.28, bx - 0.2, y + 0.1, y + 0.38, bz + 0.8, bz + 0.9, MATS.mdMetal, B); }
  mdBox(-13.2, -12.4, y + 0.12, y + 1.15, -22.2, -21.2, MATS.mdWood, B);
  mdBox(12.4, 13.2, y + 0.12, y + 1.15, -27.4, -26.4, MATS.mdWood, B);
  // gardens: clipped hedges either side of the central walk, planes in rows, lamps along the walks
  const R = mdRand(33);
  for (const s of [-1, 1]) {
    mdBox(s * 5.2 - 0.5, s * 5.2 + 0.5, y + 0.03, y + 1.0, -44, -100, MATS.mdLeaf, B);
    mdBox(s * 12 - 5, s * 12 + 5, y + 0.03, y + 0.1, -42, -100, MATS.mdLawn, B);
    mdBox(s * 36 - 14, s * 36 + 14, y + 0.03, y + 0.1, -42, -100, MATS.mdLawn, B);
    for (let z = -46; z > -102; z -= 14) mdTree(B, s * 18.5, z - R() * 3, 1.15 + R() * 0.3, Math.round(z * 3 + s));
    for (let z = -50; z > -100; z -= 10) mdTree(B, s * 8.6, z, 0.9 + R() * 0.2, Math.round(z * 2 + s * 5), true);
    for (let z = -52; z > -102; z -= 20) mdTree(B, s * 52, z - R() * 4, 1.3 + R() * 0.4, Math.round(z * 5 + s * 7));
    for (let z = -50; z > -102; z -= 16) mdLampPost(B, s * 7.5, z, 3.6);
  }
  // clipped box-hedge parterres either side of the walk: four panels each with a low hedge frame and a round bed
  for (const s of [-1, 1]) for (const [px, pz, w, d] of [[s * 16, -51, 14, 20], [s * 16, -80, 14, 28], [s * 38, -51, 16, 20], [s * 38, -80, 16, 28]]) {
    const hh = 0.75;
    mdBox(px - w / 2, px + w / 2, y + 0.03, y + 0.03 + hh, pz - d / 2, pz - d / 2 + 0.6, MATS.mdLeaf, B);
    mdBox(px - w / 2, px + w / 2, y + 0.03, y + 0.03 + hh, pz + d / 2 - 0.6, pz + d / 2, MATS.mdLeaf, B);
    mdBox(px - w / 2, px - w / 2 + 0.6, y + 0.03, y + 0.03 + hh, pz - d / 2, pz + d / 2, MATS.mdLeaf, B);
    mdBox(px + w / 2 - 0.6, px + w / 2, y + 0.03, y + 0.03 + hh, pz - d / 2, pz + d / 2, MATS.mdLeaf, B);
    B.add(cylG(w * 0.22, w * 0.22, 0.2, 20), MATS.mdSoil, mtx(px, y + 0.13, pz));
    B.add(mdBlob(w * 0.16, Math.round(px + pz), 0.5), MATS.mdLeaf2, mtx(px, y + 0.5, pz));
  }
  for (const [bx, bz, ry] of [[-6.9, -60, 0], [6.9, -60, Math.PI], [-6.9, -84, 0], [6.9, -84, Math.PI]]) {
    B.add(boxG(0.5, 0.06, 1.7), MATS.mdWood, mtx(bx, y + 0.5, bz));
    B.add(boxG(0.06, 0.5, 1.7), MATS.mdWood, mtx(bx + (bx < 0 ? -0.22 : 0.22), y + 0.75, bz));
    mdBox(bx - 0.22, bx - 0.14, y + 0.03, y + 0.48, bz - 0.7, bz - 0.62, MATS.mdMetal, B); mdBox(bx - 0.22, bx - 0.14, y + 0.03, y + 0.48, bz + 0.62, bz + 0.7, MATS.mdMetal, B);
  }
  mdGardenCards(B);
  // a statue on its plinth at the foot of the palace steps
  mdBox(-1.8, 1.8, y + 0.03, y + 0.4, -100.8, -97.2, MATS.mdStone, B);
  mdBox(-1.4, 1.4, y + 0.4, y + 0.8, -100.4, -97.6, MATS.mdStone, B);
  mdBox(-1.15, 1.15, y + 0.8, y + 2.7, -100.15, -97.85, MATS.mdStone, B);
  mdBox(-1.35, 1.35, y + 2.7, y + 3.0, -100.35, -97.65, MATS.mdCream, B);
  B.add(latheG([[0, 0], [0.9, 0], [0.75, 0.6], [0.45, 1.4], [0.5, 1.9], [0.36, 2.2], [0.2, 2.3], [0.18, 2.7], [0.27, 2.85], [0.26, 3.1], [0.1, 3.2], [0, 3.2]], 14), MATS.mdStone, mtx(0, y + 3.0, -99));
}
// Garden planting as crossed cut-out cards (Grok's photos): box balls, lavender, rosemary, geraniums, olives. Far enough from the terrace (40 m +) that
// a card never reads as one; anything you could walk up to stays 3-D (kitShrub).
function mdCard(B, mat, x, z, h, asp, seed, y) {
  if (!mat) return false;
  const R = mdRand(seed), ry = Math.atan2(-x, -z) + (R() - 0.5) * 0.6, w = h * asp;
  for (let k = 0; k < 2; k++) { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); B.add(g, mat, mtx(x + (k ? 0.03 : 0), (y === undefined ? MD.ST + 0.03 : y), z, 0, ry + k * Math.PI / 2, 0)); }
  return true;
}
function mdGardenCards(B) {
  if (!MATS.mdBoxC) return;
  const R = mdRand(71);
  for (const s of [-1, 1]) for (const [px, pz, w, d] of [[s * 16, -51, 14, 20], [s * 16, -80, 14, 28], [s * 38, -51, 16, 20], [s * 38, -80, 16, 28]]) {
    // box balls at the corners of each panel, lavender and rosemary in a ring round the round bed, geraniums in a pair of urns on its axis
    for (const [cx, cz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mdCard(B, MATS.mdBoxC, px + cx * (w / 2 - 1.6), pz + cz * (d / 2 - 1.6), 1.0 + R() * 0.25, 1.04, Math.round(px * 3 + pz + cx * 5 + cz));
    const rr = w * 0.3, n = 10;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.2; mdCard(B, i % 3 ? MATS.mdLavC : MATS.mdRosemC, px + Math.cos(a) * rr, pz + Math.sin(a) * rr * 1.05, 0.55 + R() * 0.2, i % 3 ? 0.86 : 1.14, Math.round(px + pz * 7 + i)); }
    mdCard(B, MATS.mdGeraC, px, pz, 0.7, 1.19, Math.round(px - pz));
  }
  // olives beside the palace steps and along the plaza's back edge
  for (const x of [-9, 9, -22, 22]) mdCard(B, MATS.mdOlive2C, x, -96, 3.6 + R() * 0.5, 1.0, Math.round(x * 3));
}
// A wing of the palace or cathedral: body, photo sheet above a rusticated plinth, cornice, balustrade. x edges are flush so
// neighbouring wings never overlap; only the front projections stand proud.
function mdWing(B, xa, xb, zf, zb, y0, yt, G, bal, bk) {
  const L = MATS.mdLit;
  mdBox(xa, xb, y0, yt, zb, zf, G, B);
  mdSheet(B, xa + 0.3, xb - 0.3, y0 + 1.7, yt - 1.2, zf + 0.06, G);
  // Real relief over the photo (it already has its pilasters and balconies painted in): stone pilasters at its bay lines with capitals,
  // and slab balconies at its two balustrade levels per repeat, so the sun and floodlights throw real shadow across the front.
  if (G === MATS.mdPalaceG) {
    const x0 = xa + 0.3, x1 = xb - 0.3, w = x1 - x0, reps = Math.max(1, Math.round(w / 16)), pitch = w / (reps * 4);
    const ys = y0 + 1.7, ye = yt - 1.2, vr = Math.max(1, Math.round((ye - ys) / 16)), th = (ye - ys) / vr;
    for (let k = 0; k <= reps * 4; k++) {
      const px = x0 + k * pitch;
      mdBox(px - 0.4, px + 0.4, ys, ye, zf + 0.04, zf + 0.62, L, B);
      for (let j = 0; j < vr; j++) for (const f of [0.49, 0.94]) {
        const cy = ys + (j + f) * th - 0.3;
        mdBox(px - 0.58, px + 0.58, cy, cy + 0.5, zf + 0.04, zf + 0.82, L, B);
      }
    }
    for (let j = 0; j < vr; j++) for (const f of [0.1, 0.59]) {
      const by = ys + (j + f) * th;
      for (let k = 0; k < reps * 4; k++) {
        const cx = x0 + (k + 0.5) * pitch, hw = pitch * 0.3;
        if (bk) { mdBox(cx - hw, cx + hw, by, by + 0.14, zf + 0.04, zf + 0.9, L, B); mdBox(cx - hw, cx + hw, by + 0.95, by + 1.03, zf + 0.82, zf + 0.9, L, B); }
      }
    }
  }
  mdBox(xa, xb, y0, y0 + 1.6, zb, zf + 0.4, L, B);
  mdBox(xa, xb, yt - 1.0, yt + 0.3, zb, zf + 0.9, L, B);
  if (bal) {
    mdBox(xa, xb, yt + 0.3, yt + 0.55, zf + 0.25, zf + 0.7, L, B);
    mdBox(xa, xb, yt + 1.2, yt + 1.4, zf + 0.25, zf + 0.7, L, B);
    for (let x = xa + 1; x <= xb - 0.6; x += 6) mdBox(x - 0.35, x + 0.35, yt + 0.3, yt + 1.7, zf + 0.2, zf + 0.75, L, B);
    for (let x = xa + 1.4; x <= xb - 1; x += 0.7) mdBox(x - 0.07, x + 0.07, yt + 0.55, yt + 1.2, zf + 0.4, zf + 0.55, L, B);
  }
}
function mdDormer(B, x, y, z) {
  mdBox(x - 0.7, x + 0.7, y, y + 1.7, z, z + 0.6, MATS.mdLit, B);
  mdBox(x - 0.45, x + 0.45, y + 0.25, y + 1.45, z + 0.58, z + 0.64, MATS.mdGlow, B);
  mdPrism(B, x - 0.85, x + 0.85, y + 1.7, z, z + 0.7, 0.55, MATS.mdLit);
}
function mdPalace(B) {
  const P = MP, y0 = MD.ST, W = P.x1 - P.x0, Hh = W * 683 / 2048, M = MATS.mdPalaceP;
  if (!M) return mdPalaceOld(B);
  // Ollie's elevation, one image across the whole front (ground line 1.0 m above the card's foot, balustrade at 27.8 m). A shallow box behind it
  // keeps the back of the card out of sight and the sky out of its windows.
  mdSheet(B, P.x0, P.x1, y0 - 1.0, y0 - 1.0 + Hh, P.zf + 0.1, M);
  mdBox(P.x0, P.x1, y0, y0 + 27.6, P.zb, P.zf - 0.05, MATS.mdLit, B);
}
function mdPalaceOld(B) {
  const P = MP, y0 = MD.ST, yt = y0 + P.H, G = MATS.mdPalaceG, Z = MATS.mdZinc, L = MATS.mdLit;
  const pw = 16, y4 = yt + 4;
  mdWing(B, P.x0 + pw, P.x1 - pw, P.zf, P.zb, y0, yt, G, true, true);
  for (const px of [P.x0, P.x1 - pw]) {
    mdWing(B, px, px + pw, P.zf + 3, P.zb, y0, y4, G, false);
    // mansard in two lead-grey steps, dormers lit after dark, a pair of chimneys
    mdBox(px + 0.6, px + pw - 0.6, y4 + 0.3, y4 + 3.2, P.zb + 2, P.zf + 2.2, Z, B);
    mdBox(px + 3, px + pw - 3, y4 + 3.2, y4 + 5.4, P.zb + 4, P.zf - 0.5, Z, B);
    for (let k = 0; k < 4; k++) mdDormer(B, px + 2.6 + k * 3.6, y4 + 0.3, P.zf + 2.2);
    mdBox(px + 4, px + 5, y4 + 5.4, y4 + 8.2, P.zb + 6, P.zb + 7, L, B);
    mdBox(px + pw - 5, px + pw - 4, y4 + 5.4, y4 + 8.0, P.zb + 6, P.zb + 7, L, B);
  }
  // the centre: a raised attic under a pediment
  const cx0 = -38, cx1 = 8;
  mdWing(B, cx0, cx1, P.zf + 3, P.zb + 3, yt, yt + 6.5, G, false);
  mdPrism(B, cx0 - 0.5, cx1 + 0.5, yt + 6.8, P.zf + 1.4, P.zf + 3.9, 5.5, L);
  // the lead roof between, seen only against the sky
  mdBox(P.x0 + pw, P.x1 - pw, yt + 0.3, yt + 0.9, P.zb + 3, P.zf - 0.4, Z, B);
  for (const dx of [-30, -22, -4, 2]) mdBox(dx, dx + 1.0, yt + 6.5, yt + 9.2, P.zb + 8, P.zb + 9, L, B);
  // steps up to the central door
  mdBox(-8, 8, y0, y0 + 0.5, P.zf, P.zf + 5.5, L, B);
  mdBox(-7, 7, y0, y0 + 1.0, P.zf, P.zf + 4.2, L, B);
}
function mdCathedral(B) {
  const M = MATS.mdCathP; if (!M) return mdCathedralOld(B);
  // the Almudena as one keyed photo elevation (Grok's, 16 Dec): 96 m wide, 54 m tall, its ground line 1.8 m up the card; wings low, the dome behind
  const W = 96, Hc = W * 864 / 1536, x0 = 56, z = -100;
  mdSheet(B, x0, x0 + W, MD.ST - 0.033 * Hc, MD.ST - 0.033 * Hc + Hc, z, M);
  mdBox(x0 + 1, x0 + W - 1, MD.ST, MD.ST + 17, z - 6, z - 0.05, MATS.mdLit, B);
}
function mdCathedralOld(B) {
  const y0 = MD.ST, cx = MC.x, cz = MC.z, G = MATS.mdPalaceG, L = MATS.mdLit;
  mdWing(B, cx - 22, cx + 22, cz + 19, cz - 19, y0, y0 + 24, G, true, false);
  for (const tx of [cx - 22, cx + 12]) {
    mdWing(B, tx, tx + 10, cz + 21.5, cz + 4, y0, y0 + 34, G, false);
    mdBox(tx + 1, tx + 9, y0 + 34.3, y0 + 36.8, cz + 6, cz + 20, MATS.mdZinc, B);
    mdBox(tx + 3, tx + 7, y0 + 36.8, y0 + 40, cz + 8, cz + 18, MATS.mdZinc, B);
    // belfry: tall dark arched openings on the front, a spire with a cross
    for (const ax of [tx + 2.4, tx + 5, tx + 7.6]) mdBox(ax - 0.6, ax + 0.6, y0 + 27, y0 + 32, cz + 21.45, cz + 21.6, MATS.mdGlow, B);
    B.add(new THREE.ConeGeometry(3.6, 9, 8), MATS.mdZinc, mtx(tx + 5, y0 + 44.5, cz + 13));
    mdBox(tx + 4.93, tx + 5.07, y0 + 49, y0 + 51.4, cz + 12.93, cz + 13.07, L, B);
    mdBox(tx + 4.55, tx + 5.45, y0 + 50.1, y0 + 50.25, cz + 12.93, cz + 13.07, L, B);
  }
  for (let i = 0; i < 7; i++) { const wx = cx - 18 + i * 6; mdBox(wx - 0.7, wx + 0.7, y0 + 9, y0 + 16, cz + 19.02, cz + 19.14, MATS.mdGlow, B); mdBox(wx - 0.9, wx + 0.9, y0 + 16, y0 + 16.5, cz + 19.02, cz + 19.2, MATS.mdLit, B); }
  // the front: a portico of six columns under a pediment, a rose window above, steps below
  const fz = cz + 19;
  for (let i = 0; i < 6; i++) B.add(cylG(0.7, 0.78, 12, 14), L, mtx(cx - 7 + i * 2.8, y0 + 7.6, fz + 3.4));
  mdBox(cx - 8.4, cx + 8.4, y0 + 13.6, y0 + 15.2, fz + 0.4, fz + 4.4, L, B);
  mdPrism(B, cx - 8.6, cx + 8.6, y0 + 15.2, fz + 0.3, fz + 4.5, 3.4, L);
  mdBox(cx - 9, cx + 9, y0, y0 + 0.9, fz, fz + 5.4, L, B);
  mdBox(cx - 8.6, cx + 8.6, y0 + 0.9, y0 + 1.5, fz, fz + 4.6, L, B);
  B.add(cylG(2.6, 2.6, 0.2, 20), MATS.mdGlow, mtx(cx, y0 + 20.2, fz + 0.12, Math.PI / 2, 0, 0));
  B.add(cylG(3.0, 3.0, 0.12, 20), L, mtx(cx, y0 + 20.2, fz + 0.1, Math.PI / 2, 0, 0));
  {
  const dy = y0 + 24.3;
  B.add(cylG(10.2, 10.6, 11, 32), L, mtx(cx, dy + 5.5, cz));
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2, rad = 10.4;
    mdBox(cx + Math.cos(a) * rad - 0.3, cx + Math.cos(a) * rad + 0.3, dy + 3, dy + 8.6, cz + Math.sin(a) * rad - 0.3, cz + Math.sin(a) * rad + 0.3, MATS.mdGlow, B);
  }
  B.add(cylG(11.0, 11.0, 0.8, 32), L, mtx(cx, dy + 11.4, cz));
  B.add(new THREE.SphereGeometry(10.4, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), MATS.mdDome, mtx(cx, dy + 11.8, cz));
  B.add(cylG(1.4, 2.2, 4.2, 12), L, mtx(cx, dy + 11.8 + 12.4, cz));
  B.add(new THREE.SphereGeometry(0.8, 8, 6), L, mtx(cx, dy + 11.8 + 14.9, cz));
  halo(cx, dy + 11.8 + 15.4, cz, 3.4, [1, 0.88, 0.55], 2);
  }
}
function mdFlanks(B) {
  const low = (x) => 0.4 + Math.abs(Math.sin(x * 0.17)) * 1.1;
  mdRow(B, -29.5, -72, -15, 11, 11, (x) => low(x));
  mdRow(B, -29.5, 48, 78, 10.5, 31, (x) => 1.2 + Math.abs(Math.sin(x * 0.2)) * 2.4);
  mdRow(B, -60, -125, -86, 12, 41, (x, i) => 3 + (i % 3) * 3);
  mdRow(B, -60, 62, 120, 12, 47, (x, i) => 2 + (i % 4) * 2.5);
  const mats = [MATS.mdOchre, MATS.mdStucco, MATS.mdBrick, MATS.mdLime, MATS.mdDark, MATS.mdPalaceF];
  const far = [[-104, -84, 14, 12, 8], [-122, -100, 16, 11, 14], [128, -90, 15, 12, 16], [146, -98, 13, 11, 10], [-90, -96, 14, 11, 11]];
  far.forEach((b, i) => mdHouse(B, b[0], b[1], b[2], b[3], b[4], mats[i % mats.length], 80 + i));
}
function mdCrossStreets(B) {
  const y = MD.ST;
  mdBox(-47.2, -42.2, y, y + 0.05, -78, -31, MATS.mdStreet, B);
  mdBox(62, 67, y, y + 0.05, -80, -31, MATS.mdStreet, B);
  mdBox(30.15, 31.85, y, y + 0.05, -40, -16.5, MATS.mdStreet, B);
  for (let i = 0; i < 4; i++) {
    mdLampPost(B, -44.8, -36 - i * 8, 4.2);
    mdLampPost(B, 64.4, -36 - i * 8, 4.2);
    mdLampPost(B, 31.0, -19 - i * 4.5, 3.6);
  }
}
// Madrid all round: blocks on a jittered grid behind and to the sides (low near, rising to a skyline), and a deep roofscape
// behind the palace. Boxes only; the photo sheets' windows come from the box faces' own UVs.
function mdBlocks(B, R, x, z, w, d, top, faces, roof, face) {
  const y0 = MD.ST;
  if (top < y0 + 3) return;
  const f = faces[Math.floor(R() * faces.length)];
  if (face !== undefined && mdBuilding(B, x, z, w, d, top, 'mdW' + Math.floor(R() * 6), Math.floor(R() * 1e6) + 3, face)) return;
  mdBox(x, x + w, y0, top, z, z + d, f, B);
  if (roof) {
    mdBox(x - 0.2, x + w + 0.2, top, top + 0.4, z - 0.2, z + d + 0.2, MATS.mdStone, B);
    if (R() < 0.7) mdBox(x + 0.5, x + w - 0.5, top + 0.4, top + 1.2, z + 0.5, z + d - 0.5, MATS.mdRoof, B);
    if (R() < 0.6) { const cx = x + 1 + R() * (w - 2.4), cz = z + 1 + R() * (d - 2.4); mdBox(cx, cx + 0.5, top + 0.4, top + 2.0 + R(), cz, cz + 0.5, MATS.mdBrick, B); }
  }
}
function mdRing(B) {
  const R = mdRand(21), faces = [MATS.mdOchre, MATS.mdLime, MATS.mdStucco, MATS.mdBrick, MATS.mdPalaceF, MATS.mdClose, MATS.mdDark];
  // behind us (east): z > 18
  for (let gz = 20; gz < 220; gz += 21) for (let gx = -190; gx < 190; gx += 23) {
    const x = gx + (R() - 0.5) * 6, z = gz + (R() - 0.5) * 5, w = 14 + R() * 6, d = 13 + R() * 6, r = Math.hypot(x, z);
    const top = r < 55 ? -7 + R() * 7.2 : r < 120 ? -3 + R() * 9 : 2 + R() * 13;
    mdBlocks(B, R, x, z, w, d, r < 130 ? Math.max(top, MD.ST + 9.9) : top, faces, true, r < 130 ? -1 : undefined);
  }
  // either side of our building, below the terrace and beyond the avenue's ends
  for (const s of [-1, 1]) for (let gx = 26; gx < 200; gx += 22) for (const gz of [-6, 14]) {
    const x = s * gx - (s < 0 ? 16 : 0) + (R() - 0.5) * 4, w = 14 + R() * 5, d = 12 + R() * 5;
    const top = -9 + R() * 6 + (gx > 120 ? 6 + R() * 6 : 0);
    mdBlocks(B, R, x, gz + (R() - 0.5) * 3, w, d, Math.max(top, MD.ST + 9.9), faces, true, -1);
  }
  // the deep city behind the palace and the cathedral
  for (let z = -196; z > -560; z -= 26) for (let x = -440; x < 440; x += 30) {
    const xx = x + (R() - 0.5) * 8, zz = z - R() * 6, w = 18 + R() * 8, d = 16 + R() * 6;
    const dist = -zz;
    const top = MD.ST + 9 + R() * 13 + (dist - 200) * 0.025;
    mdBlocks(B, R, xx, zz, w, d, top, faces, false);
  }
}
// Two bands at the far edge: a roofline at 900 m (silhouettes with lit windows at night, on an emissive map) and the Sierra at 1.6 km.
function mdBands() {
  const R = mdRand(5);
  // the roofline
  {
    const W = 2048, H = 128, c = document.createElement('canvas'), e = document.createElement('canvas');
    c.width = e.width = W; c.height = e.height = H;
    const g = c.getContext('2d'), ge = e.getContext('2d');
    ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
    let x = 0;
    while (x < W) {
      const w = 14 + Math.floor(R() * 30), h = 16 + Math.floor(R() * 40) + (R() < 0.08 ? 28 : 0);
      const v = 54 + Math.floor(R() * 26);
      g.fillStyle = 'rgb(' + (v + 10) + ',' + (v - 2) + ',' + (v + 16) + ')';
      g.fillRect(x, H - h, w, h);
      if (R() < 0.3) { g.fillRect(x + w * 0.3, H - h - 5, 2, 5); }
      if (R() < 0.12) { g.beginPath(); g.arc(x + w / 2, H - h, Math.min(w / 2, 9), Math.PI, 0); g.fill(); }
      for (let yy = H - h + 4; yy < H - 3; yy += 6) for (let xx = x + 2; xx < x + w - 2; xx += 5)
        if (R() < 0.34) { ge.fillStyle = R() < 0.5 ? '#ff9a44' : '#ffd08a'; ge.fillRect(xx, yy, 2, 3); }
      x += w + (R() < 0.2 ? 2 : 0);
    }
    g.fillStyle = 'rgb(62,52,74)'; g.fillRect(0, H - 4, W, 4);
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    const etx = new THREE.CanvasTexture(e); etx.encoding = THREE.sRGBEncoding;
    const mat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: etx, emissive: new THREE.Color(1, 1, 1), emissiveIntensity: 0, transparent: true, roughness: 1, metalness: 0, depthWrite: false });
    mat.name = 'mdRoofline'; patchStd(mat, { noWet: true, key: 'mdband' });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2600, 122), mat);
    mesh.position.set(-250, MD.ST + 61, -900); mesh.frustumCulled = false; mesh.renderOrder = -1; scene.add(mesh);
    MD.bandCity = mat;
  }
  // the Sierra de Guadarrama
  {
    const W = 2048, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    const ridge = (base, amp, ph, f1, c0, c1) => {
      const gr = g.createLinearGradient(0, base - amp, 0, H); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
      g.fillStyle = gr; g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 4) {
        const n = Math.sin(x * f1 + ph) * 0.5 + Math.sin(x * f1 * 2.7 + ph * 1.7) * 0.28 + Math.sin(x * f1 * 6.1 + ph * 0.6) * 0.12 + 0.5;
        const edge = Math.min(1, x / 140, (W - x) / 140);
        g.lineTo(x, base - amp * Math.max(0, n) * (0.25 + 0.75 * edge));
      }
      g.lineTo(W, H); g.closePath(); g.fill();
    };
    ridge(232, 105, 0.4, 0.0042, 'rgba(108,90,132,1)', 'rgba(170,140,160,1)');
    ridge(238, 62, 2.1, 0.0063, 'rgba(92,76,116,1)', 'rgba(160,130,150,1)');
    // a little snow on the highest crests
    g.globalAlpha = 0.28; g.fillStyle = '#f2e6ee';
    for (let x = 0; x < W; x += 4) {
      const n = Math.sin(x * 0.0042 + 0.4) * 0.5 + Math.sin(x * 0.0042 * 2.7 + 0.68) * 0.28 + Math.sin(x * 0.0042 * 6.1 + 0.24) * 0.12 + 0.5;
      const edge = Math.min(1, x / 140, (W - x) / 140), top = 232 - 105 * Math.max(0, n) * (0.25 + 0.75 * edge);
      if (n > 0.95) g.fillRect(x, top, 4, 5 + (n - 0.95) * 30);
    }
    g.globalAlpha = 1;
    const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
    const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 1, metalness: 0, depthWrite: false });
    mat.name = 'mdRidge'; patchStd(mat, { noWet: true, key: 'mdband' });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(4800, 600), mat);
    mesh.position.set(-300, 219, -1600); mesh.frustumCulled = false; mesh.renderOrder = -2; scene.add(mesh);
    MD.bandMat = mat;
  }
}
function mdCityBuild() {
  const B = SB;
  mdGround(B);
  mdOurFace(B);
  mdAvenue(B);
  mdPlaza(B);
  mdFlanks(B);
  mdPalace(B);
  mdCathedral(B);
  mdRing(B);
  mdBands();
}
function mdCityLife() {
  const y = MD.ST + 0.06;
  MD.cars = [];
  const cols = [0x1e1c1a, 0x8e3030, 0xd8d4cc, 0x243044, 0x3a332c, 0x14283c, 0x4a4038];
  const part = (w, h, d, x, yy) => { const g = boxG(w, h, d).clone(); g.applyMatrix4(new THREE.Matrix4().makeTranslation(x, yy, 0)); return g; };
  const hullG = mergeGeos([part(1.9, 0.46, 0.84, 0, 0.36), part(0.86, 0.34, 0.72, -0.06, 0.72)]);
  const lampG = mergeGeos([part(0.08, 0.1, 0.62, 0.96, 0.32), part(0.06, 0.08, 0.5, -0.96, 0.34)]);
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group();
    const m = MATS.mdCar.clone(); m.color = col(cols[i % cols.length]);
    g.add(new THREE.Mesh(hullG, m));
    g.add(new THREE.Mesh(lampG, MATS.mdHead));
    const lane = i % 2;
    g.position.set(-46 + i * 19, y, lane ? -11.7 : -14.5);
    g.rotation.y = lane ? Math.PI / 2 : -Math.PI / 2;
    scene.add(g);
    MD.cars.push({ g: g, dir: lane ? 1 : -1, v: 4.2 + (i % 3) * 0.7 });
  }
  MD.birds = [];
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), MATS.mdBird);
    body.scale.set(2.1, 0.35, 0.7); g.add(body);
    const wing = new THREE.Mesh(boxG(0.55, 0.02, 0.12), MATS.mdBird);
    wing.position.y = 0.02; g.add(wing);
    scene.add(g);
    MD.birds.push({ g: g, a: i * 1.2, r: 8 + (i % 4) * 3.5, y: 9 + (i % 5) * 1.5, s: 0.22 + (i % 3) * 0.05, cx: (i % 2 ? 6 : -4) });
  }
}
function mdCityUpdate(dt) {
  const t = (typeof ENV !== 'undefined' && ENV.time) || 0;
  if (MD.cars) for (const c of MD.cars) {
    c.g.position.x += c.dir * c.v * dt;
    if (c.g.position.x > 70) c.g.position.x = -70;
    if (c.g.position.x < -70) c.g.position.x = 70;
  }
  if (MD.birds) for (const b of MD.birds) {
    b.a += dt * b.s;
    const y = b.y + Math.sin(t * 3.1 + b.a) * 0.45;
    b.g.position.set(b.cx + Math.cos(b.a) * b.r, y, -30 + Math.sin(b.a * 0.8) * 8);
    b.g.rotation.y = -b.a + Math.PI / 2;
    const wing = b.g.children[1];
    if (wing) wing.rotation.z = Math.sin(t * 11 + b.a) * 0.5;
  }
}
