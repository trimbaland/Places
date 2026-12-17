// ===================== 122 MADRID: the city in the frame (rebuilt from scratch, v90) =====================
// Terrace y = 0, -Z looks WSW. Street level is MD.ST (-11). Rules: every building is ONE solid box from the street to its cornice (nothing is
// a slab on top of nothing), roofs are closed solids that start exactly where the walls end, the ground paths are painted into one canvas
// (no stacked boxes), and everything on the ground stands on it.
const MP = { x0: -78, x1: 50, zf: -112, zb: -134, H: 30 };   // the palace
const MC = { x: 88, z: -112 };                                 // the cathedral
const MDP = { X0: -130, X1: 160, Z0: -172, Z1: -18, cx: -14, fz: -62 };   // the plaza's painted ground, its axis and its fountain

function mdRand(seed) {
  let a = seed % 2147483646; if (a < 1) a += 2147483646;
  return () => { a = a * 16807 % 2147483647; return (a - 1) / 2147483646; };
}
function mdSheet(B, x0, x1, y0, y1, z, mat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z], 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
  B.add(g, mat, null);
}
// a closed frustum (mansard): base rectangle at y0, top rectangle (inset) at y1, flat-shaded sides and a lid
function mdFrustum(B, x0, x1, z0, z1, y0, y1, ins, mat) {
  const a = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], b = [[x0 + ins, y1, z0 + ins], [x1 - ins, y1, z0 + ins], [x1 - ins, y1, z1 - ins], [x0 + ins, y1, z1 - ins]];
  const P = [], UV = []; const quad = (p, q, r, s) => { P.push(...p, ...q, ...r, ...p, ...r, ...s); UV.push(0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1); };
  quad(a[0], b[0], b[1], a[1]);        // north (-z) face
  quad(a[1], b[1], b[2], a[2]);        // east
  quad(a[2], b[2], b[3], a[3]);        // south
  quad(a[3], b[3], b[0], a[0]);        // west
  quad(b[0], b[3], b[2], b[1]);        // lid
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.computeVertexNormals(); B.add(g, mat, null);
}

// ---------------------------------------------------------------- a town building: solid from the street to its cornice
// mode 'full' (near): stone base, stringcourse, cornice, slate mansard, chimneys. mode 'far': box, cornice, flat roof with a rooftop box.
function mdBlock(B, x, z, w, d, top, mat, seed, far) {
  const R = mdRand(seed), y0 = MD.ST - 0.3;
  if (top < y0 + 4 || w < 3) return;
  mdBox(x, x + w, y0, top, z, z + d, mat, B);                                                                   // the whole body, one solid
  mdBox(x - 0.2, x + w + 0.2, top - 0.45, top + 0.1, z - 0.2, z + d + 0.2, MATS.mdStone, B);                    // cornice, overlapping the body's top
  if (!far) {
    mdBox(x - 0.06, x + w + 0.06, y0, MD.ST + 3.8, z - 0.06, z + d + 0.06, MATS.mdStone, B);                    // stone base
    mdBox(x - 0.12, x + w + 0.12, MD.ST + 3.8, MD.ST + 4.0, z - 0.12, z + d + 0.12, MATS.mdCream, B);           // stringcourse
    const mans = R() < 0.75;
    if (mans) {
      mdFrustum(B, x + 0.5, x + w - 0.5, z + 0.5, z + d - 0.5, top + 0.1, top + 1.8, 1.4, MATS.mdZinc);          // slate mansard, exactly on the cornice
      const n = Math.max(1, Math.round(w / 6));
      for (let i = 0; i < 2; i++) {
        const cx = x + 1.2 + R() * Math.max(0.5, w - 3.2), cz = z + 1.2 + R() * Math.max(0.5, d - 3.2);
        mdBox(cx, cx + 0.5, top + 0.3, top + 2.8, cz, cz + 0.5, MATS.mdBrick, B);                                // chimney, rooted inside the mansard
        mdBox(cx - 0.05, cx + 0.55, top + 2.8, top + 2.9, cz - 0.05, cz + 0.55, MATS.mdStone, B);
      }
    } else {
      mdBox(x + 0.3, x + w - 0.3, top + 0.1, top + 0.55, z + 0.3, z + d - 0.3, MATS.mdRoof, B);                  // a low terracotta roof sitting on the cornice
    }
  } else if (R() < 0.7) {
    mdBox(x + 1, x + Math.min(w - 1, 4), top + 0.1, top + 1.6, z + 1, z + Math.min(d - 1, 4), MATS.mdStone, B);
  }
}

// ---------------------------------------------------------------- our own building and its neighbours (the street frontage)
function mdOurBuilding(B) {
  const T = MD.TER, y0 = MD.ST - 0.3, fz = T.z0 - 0.65;
  mdBox(T.x0, T.x1, y0, -0.4, fz, T.z1, MATS.mdClose, B);                                                       // our façade, ground to the terrace's edge
  mdBox(T.x0 - 0.12, T.x1 + 0.12, -0.4, 0.0, fz - 0.15, T.z1 + 0.12, MATS.mdStone, B);                           // the cornice under the parapet
  mdBox(T.x0 - 0.05, T.x1 + 0.05, y0, MD.ST + 3.8, fz - 0.05, T.z1 + 0.05, MATS.mdStone, B);                    // stone base
  mdBox(T.x0 - 0.1, T.x1 + 0.1, MD.ST + 3.8, MD.ST + 4.0, fz - 0.1, T.z1 + 0.1, MATS.mdCream, B);
  // the entrance: a dark door in a stone surround on the base
  mdBox(-1.2, 1.2, MD.ST, MD.ST + 3.0, fz - 0.14, fz - 0.05, MATS.mdStone, B);
  mdBox(-0.95, 0.95, MD.ST, MD.ST + 2.7, fz - 0.17, fz - 0.14, MATS.mdDoor, B);
  mdBox(-1.4, 1.4, MD.ST, MD.ST + 0.2, fz - 0.6, fz - 0.05, MATS.mdStone, B);                                    // the step on the pavement
  // neighbours, flush with our front, their roofs below the terrace
  mdBlock(B, T.x0 - 15, fz, 15, 14, -1.6, MATS.mdOchre, 3, false);
  mdBlock(B, T.x1, fz, 13, 14, -2.4, MATS.mdStucco, 4, false);
  mdBlock(B, T.x0 - 31, fz, 16, 14, 1.4, MATS.mdLime, 5, false);
  mdBlock(B, T.x1 + 13, fz, 17, 14, 3.2, MATS.mdBrick, 6, false);
}

// ---------------------------------------------------------------- the avenue
function mdLampPost(B, x, z, h, y) {   // cast iron, standing on a stone plinth on the ground y; every part rests on the one below
  const M = MATS;
  B.add(latheG([[0, 0], [0.22, 0], [0.22, 0.12], [0.17, 0.16], [0.17, 0.5], [0.12, 0.56], [0.12, 0.9], [0.09, 0.96], [0.09, 1.1], [0.05, 1.18], [0.04, h - 0.7], [0.0, h - 0.7]], 12), M.mdMetal, mtx(x, y, z));
  const ty = y + h - 0.7;
  B.add(cylG(0.14, 0.14, 0.04, 12), M.mdMetal, mtx(x, ty + 0.02, z));                                         // collar
  B.add(latheG([[0, 0], [0.1, 0], [0.16, 0.05], [0.17, 0.4], [0.13, 0.5], [0, 0.5]], 8), M.mdBulb, mtx(x, ty + 0.04, z));   // lantern, sitting on the collar
  B.add(latheG([[0, 0], [0.2, 0], [0.12, 0.08], [0.04, 0.16], [0, 0.2]], 8), M.mdMetal, mtx(x, ty + 0.54, z));   // roof
  B.add(new THREE.SphereGeometry(0.035, 8, 6), M.mdMetal, mtx(x, ty + 0.76, z));
  halo(x, ty + 0.3, z, 0.9, [1, 0.8, 0.45], 2);
  colCirc(x, z, 0.22, 'lamp');
}
function mdPerson(B, x, z, h, y, c) {   // a figure standing on y: trousers, coat, head
  const m = c || MATS.mdPerson;
  B.add(latheG([[0, 0], [0.09, 0], [0.1, 0.8 * h], [0.17, 0.82 * h], [0.17, 1.4 * h], [0.08, 1.5 * h], [0.05, 1.56 * h], [0, 1.56 * h]], 10), m, mtx(x, y, z));
  B.add(new THREE.SphereGeometry(0.11 * h, 10, 8), MATS.mdCream, mtx(x, y + 1.66 * h, z));
}
function mdCarBits(P, bodyM, glassM) {   // a car in the local frame of P (front +x): body, cabin, glass strip, wheels on the ground, lamps
  P(roundBoxG(4.2, 0.6, 1.78, 0.14, 2), bodyM, 0, 0.6, 0);                       // body 0.30-0.90
  P(roundBoxG(2.2, 0.5, 1.58, 0.18, 2), bodyM, -0.15, 1.14, 0);                  // cabin, on the body
  P(roundBoxG(2.04, 0.34, 1.62, 0.12, 2), glassM, -0.15, 1.16, 0);               // glass band slightly proud of the cabin sides
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P(cylG(0.31, 0.31, 0.22, 14), MATS.mdMetal, sx * 1.35, 0.31, sz * 0.8, Math.PI / 2, 0, 0);
  P(boxG(0.06, 0.12, 1.3), MATS.mdHead, 2.1, 0.65, 0); P(boxG(0.05, 0.1, 1.2), MATS.mdGlow, -2.1, 0.68, 0);
}
function mdParked(B, x, z, ry, colr) {
  const m = stdMat('mdCarP' + Math.round(x * 10) + '_' + Math.round(z * 10), { color: colr, roughness: 0.45, metalness: 0.3, envMapIntensity: 0.2 }, { noWet: true, key: 'mdcar' });
  mdCarBits(kitP(B, x, MD.ST + 0.04, z, ry), m, MATS.mdDark);
}
function mdAvenue(B) {
  const y = MD.ST, Z0 = -17.8, Z1 = -9.7;
  mdBox(-95, 110, y - 0.2, y + 0.04, Z0, Z1, MATS.mdStreet, B);                                                       // asphalt
  mdBox(-95, 110, y - 0.2, y + 0.18, Z1 - 0.02, -7.5, MATS.mdStone, B);                                               // near pavement (kerb face built in)
  mdBox(-95, 110, y - 0.2, y + 0.18, -20.6, Z0 + 0.02, MATS.mdStone, B);                                              // far pavement
  mdBox(-95, 110, y + 0.04, y + 0.06, -13.55, -13.45, MATS.mdCream, B);                                               // centre line, a thin slab on the asphalt
  const nl = 15;
  for (let i = 0; i < nl; i++) { mdLampPost(B, -76 + i * 12.6, -9.1, 4.8, y + 0.18); mdLampPost(B, -70 + i * 12.6, -19.6, 4.8, y + 0.18); }
  const cols = [0x1c1a18, 0x8a3030, 0xe4e0d8, 0x243044, 0x3e342c, 0x1a3048];
  [[-30, -11.1, 0], [-12, -11.0, 0.03], [10, -11.2, 0], [34, -11.1, 0.02], [-44, -16.5, Math.PI], [-16, -16.6, Math.PI], [18, -16.5, Math.PI + 0.02], [42, -16.6, Math.PI]]
    .forEach((p, i) => mdParked(B, p[0], p[1], p[2], cols[i % cols.length]));
  [[-20, -8.4], [-6, -8.6], [9, -8.3], [26, -8.5], [-30, -19.2], [-12, -19.4], [6, -19.1], [22, -19.3]].forEach((p, i) => mdPerson(B, p[0], p[1], 1.0 + (i % 3) * 0.04, y + 0.18, i % 2 ? MATS.mdAcc3 : MATS.mdAcc1));
  // plane trees along the far pavement, standing in the pavement
  for (let i = 0; i < 12; i++) mdTree(B, -60 + i * 12.2, -21.6, 1.0, 100 + i, false, y + 0.18);
}

// ---------------------------------------------------------------- trees
// A crown is lumpy blobs (an icosahedron whose vertices are moved by a smooth function of position, normals pushed out radially: soft shading).
function mdBlob(r, seed, sy) {
  const g = new THREE.IcosahedronGeometry(r, 2), p = g.attributes.position, n = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = Math.hypot(x, y, z) || 1;
    const k = 1 + 0.2 * Math.sin(x * 2.9 + seed) * Math.cos(z * 2.3 - seed * 1.3) + 0.12 * Math.sin(y * 4.1 + seed * 2.0);
    n[i * 3] = x / l; n[i * 3 + 1] = y / l; n[i * 3 + 2] = z / l;
    p.setXYZ(i, x * k, y * k * (sy || 1), z * k);
  }
  g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  return g;
}
function mdTree(B, x, z, s, seed, cyp, y) {
  y = y === undefined ? MD.ST : y;
  const R = mdRand(seed * 7 + 3);
  if (cyp) {
    B.add(cylG(0.12 * s, 0.16 * s, 1.0 * s, 8), MATS.mdBark, mtx(x, y + 0.5 * s, z));
    B.add(mdBlob(1.0 * s, seed, 3.4), MATS.mdLeaf3, mtx(x, y + 0.7 * s + 3.0 * s, z));
    return;
  }
  const th = (3.2 + R()) * s;
  B.add(latheG([[0, 0], [0.26 * s, 0], [0.2 * s, 0.6 * s], [0.14 * s, th], [0, th]], 8), MATS.mdBark, mtx(x, y, z));         // trunk, from the ground
  for (let i = 0; i < 5; i++) {
    const a = i * 1.26 + seed, rr = (1.15 + R() * 0.4) * s, ring = i === 4 ? 0 : 1.05 * s;
    B.add(mdBlob(rr, seed + i * 3, 0.85), i % 2 ? MATS.mdLeaf2 : MATS.mdLeaf, mtx(x + Math.cos(a) * ring, y + th + (i === 4 ? 1.9 : 0.7 + R() * 0.7) * s, z + Math.sin(a) * ring));
  }
  colCirc(x, z, 0.3 * s, 'tree');
}

// ---------------------------------------------------------------- the plaza: one painted ground, trees, fountain, lamps, benches
function mdPlazaTex() {
  const { X0, X1, Z0, Z1, cx, fz } = MDP, W = 2048, H = Math.round(W * (Z1 - Z0) / (X1 - X0));
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const px = x => (x - X0) / (X1 - X0) * W, pz = z => (z - Z0) / (Z1 - Z0) * H, m = W / (X1 - X0);
  const R = mdRand(11);
  g.fillStyle = '#62803f'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9000; i++) { g.fillStyle = R() < 0.5 ? 'rgba(96,126,64,0.35)' : 'rgba(40,62,30,0.3)'; const r = 1.5 + R() * 3.5; g.beginPath(); g.ellipse(R() * W, R() * H, r * 1.6, r, R() * 3, 0, 6.3); g.fill(); }
  const path = (pts, w) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [col, ww] of [['#7c6c50', w + 0.9], ['#cbb88c', w]]) {
      g.strokeStyle = col; g.lineWidth = ww * m; g.beginPath(); g.moveTo(px(pts[0][0]), pz(pts[0][1]));
      for (let i = 1; i < pts.length; i++) g.lineTo(px(pts[i][0]), pz(pts[i][1])); g.stroke();
    }
  };
  const ring = (x, z, r, w) => { for (const [col, ww] of [['#7c6c50', w + 0.9], ['#cbb88c', w]]) { g.strokeStyle = col; g.lineWidth = ww * m; g.beginPath(); g.arc(px(x), pz(z), r * m, 0, 6.3); g.stroke(); } };
  // hedged parterre beds: four rounded lawns round the fountain, a dark border line each
  for (const [bx, bz, bw, bd] of [[-84, -50, 58, 30], [38, -50, 58, 30], [-84, -86, 58, 22], [38, -86, 58, 22]]) {
    g.strokeStyle = '#2c4426'; g.lineWidth = 1.1 * m; g.beginPath();
    const x0 = px(bx), z0 = pz(bz - bd / 2), x1 = px(bx + bw), z1 = pz(bz + bd / 2), rr = 5 * m;
    g.moveTo(x0 + rr, z0); g.arcTo(x1, z0, x1, z1, rr); g.arcTo(x1, z1, x0, z1, rr); g.arcTo(x0, z1, x0, z0, rr); g.arcTo(x0, z0, x1, z0, rr); g.closePath(); g.stroke();
  }
  // the walks: the axis to the palace, the cross walk, diagonals into the fountain, the ring, and walks along the edges
  path([[cx, -18], [cx, fz + 14]], 9); path([[cx, fz - 14], [cx, -112]], 9);
  path([[-128, fz], [cx - 14, fz]], 7); path([[cx + 14, fz], [158, fz]], 7);
  path([[-110, -18], [-110, -112]], 5); path([[100, -18], [100, -112]], 5);
  path([[-128, -100], [158, -100]], 6);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) path([[cx + sx * 12, fz + sz * 12], [cx + sx * 52, fz + sz * 26]], 4);
  ring(cx, fz, 15, 5);
  g.fillStyle = '#8d7c5c'; g.beginPath(); g.arc(px(cx), pz(fz), 9.5 * m, 0, 6.3); g.fill();      // paved apron round the basin
  g.fillStyle = '#b4a47c'; g.beginPath(); g.arc(px(cx), pz(fz), 9.0 * m, 0, 6.3); g.fill();
  // the forecourt before the palace
  g.fillStyle = '#b8a780'; g.fillRect(px(MP.x0 - 8), pz(-112), (MP.x1 - MP.x0 + 16) * m, 14 * m);
  for (let i = 0; i < 7000; i++) { g.fillStyle = R() < 0.5 ? 'rgba(120,104,76,0.25)' : 'rgba(230,214,170,0.22)'; g.fillRect(R() * W, R() * H, 2, 2); }   // grain on everything
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}
function mdFountain(B, x, z, y) {
  const S = MATS.mdStoneD, Wt = MATS.mdWater;
  B.add(latheG([[5.6, 0.0], [5.6, 0.62], [5.85, 0.62], [5.95, 0.7], [6.25, 0.7], [6.25, 0.0]], 40), S, mtx(x, y, z));          // basin wall: a closed ring, rim on top
  B.add(cylG(5.62, 5.62, 0.02, 40), Wt, mtx(x, y + 0.5, z));                                                                      // water inside it
  B.add(cylG(1.6, 1.8, 0.4, 24), S, mtx(x, y + 0.2, z));                                                                         // plinth in the basin
  B.add(latheG([[0, 0], [1.1, 0], [1.1, 0.25], [0.7, 0.5], [0.55, 0.9], [0.5, 2.6], [0.7, 2.7], [1.9, 3.2], [2.1, 3.5], [1.9, 3.6], [0.5, 3.35], [0, 3.35]], 28), S, mtx(x, y + 0.4, z));   // pedestal and upper bowl, one lathe
  B.add(cylG(1.85, 1.85, 0.02, 28), Wt, mtx(x, y + 0.4 + 3.5, z));
  B.add(latheG([[0, 0], [0.35, 0], [0.25, 0.5], [0.1, 1.2], [0.03, 1.6], [0, 1.6]], 14), S, mtx(x, y + 0.4 + 3.55, z));           // the finial column on the bowl
  colCirc(x, z, 6.3, 'fountain');
}
function mdBench(B, x, z, ry, y) {
  const P = kitP(B, x, y, z, ry), S = MATS.mdStone;
  for (const sx of [-1, 1]) P(boxG(0.18, 0.44, 0.5), S, sx * 0.85, 0.22, 0);
  P(boxG(1.9, 0.08, 0.5), S, 0, 0.48, 0); P(boxG(1.9, 0.4, 0.08), S, 0, 0.72, -0.21);
}
function mdPlaza(B) {
  const y = MD.ST, { X0, X1, Z0, Z1, cx, fz } = MDP;
  const gm = stdMat('mdPlazaG', { map: mdPlazaTex(), color: 0xffffff, roughness: 0.97, metalness: 0, envMapIntensity: 0 }, { noWet: true, key: 'mdplain' });
  const g = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0); g.rotateX(-Math.PI / 2);
  B.add(g, gm, mtx((X0 + X1) / 2, y + 0.03, (Z0 + Z1) / 2));
  mdFountain(B, cx, fz, y + 0.03);
  // plane trees in files along the walks, cypresses at the corners
  for (const gx of [-110, -96, 86, 114]) for (let gz = -30; gz > -96; gz -= 13) mdTree(B, gx, gz, 1.0 + 0.1 * Math.sin(gx + gz), Math.abs(Math.round(gx * 3 + gz)) + 1, false, y + 0.03);
  for (let i = 0; i < 10; i++) { const zz = -28 - i * 7.5; mdTree(B, cx - 7.5, zz, 1.0, 200 + i, false, y + 0.03); mdTree(B, cx + 7.5, zz, 1.0, 230 + i, false, y + 0.03); }
  for (const [tx, tz] of [[-90, -104], [-60, -104], [30, -104], [60, -104], [-46, -22], [20, -22], [-80, -22], [64, -22]]) mdTree(B, tx, tz, 1.1, Math.round(tx + tz * 3) & 255, true, y + 0.03);
  for (let i = 0; i < 6; i++) { mdLampPost(B, cx - 5.5, -26 - i * 8, 4.5, y + 0.03); mdLampPost(B, cx + 5.5, -26 - i * 8, 4.5, y + 0.03); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) mdBench(B, cx + s * 6.4, -34 - i * 14, s > 0 ? Math.PI / 2 : -Math.PI / 2, y + 0.03);
}

// ---------------------------------------------------------------- the palace and the Almudena: keyed photo elevations on solid bodies
function mdPalace(B) {
  const P = MP, y0 = MD.ST, W = P.x1 - P.x0, Hh = W * 683 / 2048, M = MATS.mdPalaceP;
  if (M) mdSheet(B, P.x0, P.x1, y0 - 1.0, y0 - 1.0 + Hh, P.zf + 0.1, M);
  mdBox(P.x0 + 2, P.x1 - 2, y0 - 0.3, y0 + 27.6, P.zb, P.zf - 0.05, MATS.mdLit, B);
}
function mdCathedral(B) {
  const M = MATS.mdCathP; if (!M) return;
  const W = 96, Hc = W * 864 / 1536, x0 = 56, z = -100;
  mdSheet(B, x0, x0 + W, MD.ST - 0.033 * Hc, MD.ST - 0.033 * Hc + Hc, z, M);
  mdBox(x0 + 4, x0 + W - 4, MD.ST - 0.3, MD.ST + 17, z - 6, z - 0.05, MATS.mdLit, B);
}

// ---------------------------------------------------------------- the rest of Madrid: rows beside the plaza, blocks all round
function mdRows(B) {
  const R = mdRand(21), faces = [MATS.mdOchre, MATS.mdLime, MATS.mdStucco, MATS.mdBrick, MATS.mdPalaceF, MATS.mdClose, MATS.mdDark];
  const row = (z, x0, x1, depth, seed, lo, hi) => { const Q = mdRand(seed); let x = x0; while (x < x1 - 7) { const w = Math.min(9 + Q() * 8, x1 - x); mdBlock(B, x, z, w, depth, MD.ST + lo + Q() * (hi - lo), faces[Math.floor(Q() * faces.length)], seed + Math.floor(x), false); x += w + 0.1; } };
  // the plaza's two near sides, kept low so the palace shows over them
  row(-34, -128, -114, 12, 31, 7, 9); row(-34, 108, 160, 12, 32, 7, 9);
  row(-30, 162, 190, 12, 33, 8, 14); row(-30, -156, -128, 12, 34, 8, 14);
  // the avenue's far side, behind the pavement: low and long, with the plaza's trees in front
  // behind us (+z): a deep roofscape, all solid blocks to the street
  for (let gz = 20; gz < 240; gz += 22) for (let gx = -200; gx < 200; gx += 24) {
    const x = gx + (R() - 0.5) * 5, z = gz + (R() - 0.5) * 4, w = 14 + R() * 6, d = 13 + R() * 6, r = Math.hypot(x, z);
    if (Math.abs(x) < 12 && z < 28) continue;            // our own building
    const top = r < 130 ? MD.ST + 11 + R() * 3 : MD.ST + 12 + R() * 14;
    mdBlock(B, x, z, w, d, top, faces[Math.floor(R() * faces.length)], 500 + gz * 3 + gx, r > 70);
  }
  // either side of us and out along the avenue
  for (const s of [-1, 1]) for (let gx = 40; gx < 200; gx += 20) {
    const x = s * gx - (s < 0 ? 18 : 0), top = MD.ST + 10 + R() * 5 + (gx > 120 ? 6 : 0);
    mdBlock(B, x, -7.8, 18, 14, top, faces[Math.floor(R() * faces.length)], 700 + gx + s * 50, gx > 90);
  }
  // beyond the palace and the cathedral: a far city of plain boxes
  for (let z = -200; z > -560; z -= 26) for (let x = -440; x < 440; x += 30) {
    const xx = x + (R() - 0.5) * 8, zz = z - R() * 6, w = 18 + R() * 8, d = 16 + R() * 6;
    mdBlock(B, xx, zz, w, d, MD.ST + 9 + R() * 13 + (-zz - 200) * 0.025, faces[Math.floor(R() * faces.length)], 900 + z + x, true);
  }
}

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
  const B = SB, y = MD.ST;
  mdBox(-2600, 2600, y - 3, y - 0.2, -2600, 1800, MATS.mdGround, B);                          // the ground under everything
  mdOurBuilding(B);
  mdAvenue(B);
  mdPlaza(B);
  mdPalace(B);
  mdCathedral(B);
  mdRows(B);
  mdBands();
}
function mdCityLife() {
  const y = MD.ST + 0.04;
  MD.cars = [];
  const cols = [0x1e1c1a, 0x8e3030, 0xd8d4cc, 0x243044, 0x3a332c, 0x14283c, 0x4a4038];
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group(), Bm = { add: (geo, mat, m) => { const me = new THREE.Mesh(geo, mat); me.applyMatrix4(m); g.add(me); } };
    const m = stdMat('mdCarM' + i, { color: cols[i % cols.length], roughness: 0.45, metalness: 0.3, envMapIntensity: 0.2 }, { noWet: true, key: 'mdcar' });
    mdCarBits(kitP(Bm, 0, 0, 0, 0), m, MATS.mdDark);
    const lane = i % 2;
    g.position.set(-60 + i * 20, y, lane ? -15.2 : -12.0);
    g.rotation.y = lane ? Math.PI : 0;
    scene.add(g);
    MD.cars.push({ g: g, dir: lane ? -1 : 1, v: 4.4 + (i % 3) * 0.8 });
  }
  MD.birds = [];
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), MATS.mdBird); body.scale.set(2.1, 0.35, 0.7); g.add(body);
    const wing = new THREE.Mesh(boxG(0.55, 0.02, 0.12), MATS.mdBird); wing.position.y = 0.02; g.add(wing);
    scene.add(g);
    MD.birds.push({ g: g, a: i * 1.2, r: 8 + (i % 4) * 3.5, y: 9 + (i % 5) * 1.5, s: 0.22 + (i % 3) * 0.05, cx: (i % 2 ? 6 : -4) });
  }
}
function mdCityUpdate(dt) {
  const t = (typeof ENV !== 'undefined' && ENV.time) || 0;
  if (MD.cars) for (const c of MD.cars) {
    c.g.position.x += c.dir * c.v * dt;
    if (c.g.position.x > 90) c.g.position.x = -90;
    if (c.g.position.x < -90) c.g.position.x = 90;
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
