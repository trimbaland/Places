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
// a vase of white hydrangeas (Ollie's cut-out on crossed cards) in a crystal vase
function geFlowers(B, x, y, z, s) { const M = MATS; B.add(latheG([[0, 0], [0.05, 0], [0.06, 0.02], [0.045, 0.06], [0.07, 0.16], [0.075, 0.2], [0, 0.2]].map(p => [p[0] * s, p[1] * s]), 16), M.geCrysH, mtx(x, y, z));
  if (MATS.geHyd) for (let k = 0; k < 3; k++) { const g = new THREE.PlaneGeometry(0.46 * s, 0.4 * s); g.translate(0, 0.2 * s, 0); B.add(g, MATS.geHyd, mtx(x, y + 0.14 * s, z, 0, k * PI / 3, 0)); } }
// a table lamp with a gilt column and a pleated silk shade (kitLamp)
function geLamp(B, x, y, z, key, grp, sc) { kitLamp(B, x, y, z, key, grp, sc || 1, { base: MATS.geGold, shade: MATS.geShade, trim: MATS.geGoldM, bulb: MATS.geBulb }); }
// a picture in a gilt frame on a wall
function gePicture(W, a, y, w, h, mat, fw) { const M = MATS, p = kitOnWall(W, a, y, 0.03), M0 = mtx(p.x, p.y, p.z, 0, p.ry, 0), L = (g, m, lx, ly, lz) => SB.add(g, m, M0.clone().multiply(mtx(lx, ly, lz)));
  L(planeUV(w, h, [0, 0, 1, 1]), mat, 0, 0, 0.004); fw = fw || 0.07; L(boxG(w + fw * 2, h + fw * 2, 0.03), M.geGoldM, 0, 0, -0.016);
  for (const s of [-1, 1]) { L(geRB(w + fw * 2, fw, 0.045, 0.012, 2), M.geGild, 0, s * (h / 2 + fw / 2), 0.012); L(geRB(fw, h, 0.045, 0.012, 2), M.geGild, s * (w / 2 + fw / 2), 0, 0.012); } }
// ---------- the living room ----------
function geLiving() {
  const B = SB, M = MATS, H = GE.H;
  if (TEX.geRugT) SB.add((() => { const g = planeUV(3.4, 2.5, [0, 0, 1, 1]); g.rotateX(-PI / 2); return g; })(), M.geRug, mtx(3.85, 0.008, 3.95));
  // the sofa: a long Empire settee in champagne velvet, gilt rail and turned legs, damask cushions
  { const x = GE.seatS[0], z = 5.3, P = kitP(B, x, 0, z, PI), Wd = 2.1;
    P(geRB(Wd, 0.2, 0.86, 0.04), M.geVelvet, 0, 0.3, 0); P(boxG(Wd - 0.04, 0.05, 0.84), M.geGold, 0, 0.19, 0);
    for (const s of [-1, 1]) { P(geRB(Wd / 2 - 0.02, 0.16, 0.66, 0.07, 3), M.geVelvet, s * (Wd / 4), 0.45, 0.06); geTurned(B, x - s * (Wd / 2 - 0.06), 0, z + 0.36, 0.17, 0.028); geTurned(B, x - s * (Wd / 2 - 0.06), 0, z - 0.36, 0.17, 0.028); }
    P(geRB(Wd, 0.6, 0.2, 0.07, 3), M.geVelvet, 0, 0.66, -0.34, -0.1); P(geTubeG([[-Wd / 2, 0.97, -0.38], [0, 0.99, -0.4], [Wd / 2, 0.97, -0.38]], 0.018, 16, 6), M.geGold, 0, 0, 0);
    for (const s of [-1, 1]) { P(geRB(0.16, 0.42, 0.86, 0.07, 3), M.geVelvet, s * (Wd / 2 - 0.05), 0.55, 0); P(new THREE.CylinderGeometry(0.085, 0.085, 0.86, 18), M.geVelvet, s * (Wd / 2 - 0.05), 0.78, 0, PI / 2, 0, 0);
      P(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 18), M.geGold, s * (Wd / 2 - 0.05), 0.78, 0.435, PI / 2, 0, 0); }
    for (const [lx, m, r] of [[-0.75, M.geDamask, 0.15], [-0.32, M.geStripe, -0.08], [0.35, M.geStripe, 0.06], [0.78, M.geDamask, -0.12]]) P(geRB(0.42, 0.42, 0.13, 0.06, 3), m, lx, 0.72, -0.2, -0.28, r, 0);
    aoBlob(x, z, 1.25, 0.5, 0.55); colRect(x, z + 0.25, Wd / 2, 0.2, 0, 'sofa'); for (const s of [-1, 1]) colRect(x + s * (Wd / 2 - 0.08), z, 0.08, 0.45, 0, 'sofa'); }
  // the coffee table: a marquetry top in a gilt frame on four tapering legs, with a tray of macarons, books and hydrangeas
  { const x = 4.0, z = 3.85, P = kitP(B, x, 0, z, 0); P(boxG(1.2, 0.035, 0.66), M.geMarq, 0, 0.42, 0); P(geRB(1.24, 0.03, 0.7, 0.012, 2), M.geGold, 0, 0.395, 0);
    for (const [lx, lz] of [[-0.55, 0.28], [0.55, 0.28], [-0.55, -0.28], [0.55, -0.28]]) geTurned(B, x + lx, 0, z + lz, 0.38, 0.02);
    P(boxG(1.0, 0.012, 0.5), M.geOak, 0, 0.1, 0); geFlowers(B, x - 0.42, 0.437, z + 0.12, 0.7);
    P(cylG(0.18, 0.18, 0.012, 32), M.geSilver, 0.28, 0.443, 0.02); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, r = k === 8 ? 0 : 0.1; geMacaron(B, x + 0.28 + Math.cos(a) * r, 0.449, z + 0.02 + Math.sin(a) * r, [M.geMacP, M.geMacG, M.geMacY][k % 3]); }
    for (const [h, c, rz] of [[0.035, 0xe8e0d0, 0.05], [0.03, 0x2f3a4a, -0.04]]) { /* books */ }
    P(boxG(0.3, 0.035, 0.22), M.geBlack, 0.0, 0.455, 0.18, 0, 0.12, 0); P(boxG(0.28, 0.03, 0.21), M.geLinenW, 0.0, 0.487, 0.18, 0, 0.05, 0);
    aoBlob(x, z, 0.7, 0.42, 0.35); colRect(x, z, 0.6, 0.33, 0, 'table'); }
  // the bergères either side
  geBergere(B, 2.05, 0, 4.05, PI / 2 + 0.2, { uph: M.geDamask, cushion: M.geVelvet }); geBergere(B, 5.02, 0, 4.05, -PI / 2 - 0.15, { uph: M.geDamask, cushion: M.geVelvet });
  // two gueridons flanking the sofa, each with a lamp
  for (const gx of [2.68, 5.33]) { const z = 5.42; geCyl(gx, z, 0.6, 0.625, 0.24, 0.24, M.geMarble, 32); geCyl(gx, z, 0.58, 0.6, 0.25, 0.25, M.geGold, 32, true); geTurned(B, gx, 0, z, 0.58, 0.035);
    geCyl(gx, z, 0.0, 0.03, 0.18, 0.2, M.geGold, 20); geLamp(B, gx, 0.625, z, gx < 3 ? 'geLampA' : 'geLampB', 1, 0.95); PL.geLampS = [4.0, 1.55, 5.0]; colCirc(gx, z, 0.25, 'gueridon'); }
  // the chimneypiece on the east wall: white marble, a mirror in a gilt frame above it, a clock and candlesticks on the shelf
  { const W = kitWall('x', 0, 1), zc = 2.35, w = 1.56, h = 1.16, d = 0.36, P = (g, m, a, y, off) => SB.add(g, m, kitWM(W, zc + a, y, off));
    P(boxG(w, 0.06, d + 0.06), M.geMarble, 0, h - 0.03, (d + 0.06) / 2); P(boxG(w - 0.08, 0.05, d), M.geMarble, 0, h - 0.085, d / 2);
    for (const s of [-1, 1]) { P(boxG(0.22, h - 0.11, d), M.geMarble, s * (w / 2 - 0.11), (h - 0.11) / 2, d / 2); P(geRB(0.06, h - 0.25, 0.05, 0.02), M.geMarble, s * (w / 2 - 0.12), (h - 0.11) / 2, d + 0.02); }
    P(boxG(w - 0.44, 0.24, d), M.geMarble, 0, h - 0.23, d / 2); P(boxG(w - 0.36, 0.06, 0.02), M.geBrass, 0, 0.04, d + 0.12);
    { const ih = h - 0.35, iw = w / 2 - 0.22;   // the opening: 2*iw wide, ih high, d deep
      P(boxG(2 * iw - 0.12, ih - 0.02, 0.03), M.geIronF, 0, (ih - 0.02) / 2 + 0.02, 0.015); P(geRB(0.62, 0.44, 0.012, 0.05, 3), M.geIronF, 0, 0.36, 0.035);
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
    P(planeUV(1.24, 1.32, [0, 0, 1, 1]), M.geMirror, 0, h + 0.82, 0.02);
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
  { const W = kitWall('z', GE.L.z1, -1); gePicture(W, GE.seatS[0], 1.92, 1.1, 1.1, M.geChin, 0.075); for (const s of [-1, 1]) geSconce(W, GE.seatS[0] + s * 0.95, 1.82); }
  // the console on the pier between the French doors, with a lamp and the ink landscape above
  { const x = 2.62, z = 0.24, P = kitP(B, x, 0, z, 0); P(boxG(0.96, 0.03, 0.38), M.geMarble, 0, 0.84, 0); P(boxG(0.92, 0.09, 0.34), M.geMarq, 0, 0.78, 0); P(boxG(0.93, 0.012, 0.35), M.geGold, 0, 0.73, 0);
    for (const [lx, lz] of [[-0.42, 0.13], [0.42, 0.13], [-0.42, -0.13], [0.42, -0.13]]) geTurned(B, x + lx, 0, z + lz, 0.73, 0.02); P(boxG(0.86, 0.015, 0.3), M.geOak, 0, 0.16, 0);
    geLamp(B, x - 0.22, 0.855, z, 'geLampC', 1, 0.85); geFlowers(B, x + 0.24, 0.855, z, 0.9); colRect(x, z, 0.5, 0.2, 0, 'console');
    gePicture(kitWall('z', 0, 1), x, 1.75, 0.62, 0.62, M.geInk, 0.05); }
  // the chandelier: gilt and crystal, eight arms, hung from a plaster rose
  geChandelier(SB, 2.8, 2.9, H, 'geChand');
}
// a gilt sconce with two candle bulbs on a wall
function geSconce(W, a, y) { const M = MATS, p = kitOnWall(W, a, y, 0.0), cs = Math.cos(p.ry), sn = Math.sin(p.ry), T = (lx, ly, lz) => [p.x + lx * cs + lz * sn, p.y + ly, p.z - lx * sn + lz * cs];
  SB.add(geRB(0.08, 0.22, 0.03, 0.012, 2), M.geGold, mtx(p.x + sn * 0.015, p.y, p.z + cs * 0.015, 0, p.ry, 0));
  for (const s of [-1, 1]) { SB.add(geTubeG([T(0, -0.02, 0.03), T(s * 0.06, -0.06, 0.1), T(s * 0.12, -0.02, 0.15), T(s * 0.13, 0.03, 0.15)], 0.009, 12, 6), M.geGold, null);
    const q = T(s * 0.13, 0.03, 0.15); SB.add(cylG(0.032, 0.022, 0.025, 14), M.geGold, mtx(q[0], q[1] + 0.012, q[2])); SB.add(cylG(0.011, 0.011, 0.09, 8), M.geWax, mtx(q[0], q[1] + 0.07, q[2])); SB.add(new THREE.SphereGeometry(0.018, 10, 8), M.geBulb, mtx(q[0], q[1] + 0.13, q[2], 0, 0, 0, 1, 1.4, 1));
    halo(q[0], q[1] + 0.13, q[2], 0.22, [1, 0.74, 0.46], 1); } }
// a chandelier: a gilt baluster stem, eight curving arms with candle bulbs, strings of crystal drops, a crystal bowl below
function geChandelier(B, x, z, H, key) { const M = MATS, yc = H - 0.95;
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
  PL[key] = [x, yc + 0.1, z]; hitBox('Chandelier', x, yc, z, 0.9, 0.7, 0.9, 'string'); }
// ---------- the bedroom ----------
function geBedroom() {
  const B = SB, M = MATS, bx = GE.seatBed[0], zw = 4.4;
  // the bed: a tall arched headboard padded in damask in a gilt frame, an upholstered frame, white bedding, the champagne throw
  { const W = 1.95, Lg = 2.12, z0 = zw - 0.06, P = kitP(B, bx, 0, z0, PI);
    const sh = new THREE.Shape(); sh.moveTo(-1.08, 0); sh.lineTo(1.08, 0); sh.lineTo(1.08, 1.32); sh.quadraticCurveTo(1.0, 1.58, 0.45, 1.62); sh.quadraticCurveTo(0, 1.78, -0.45, 1.62); sh.quadraticCurveTo(-1.0, 1.58, -1.08, 1.32); sh.lineTo(-1.08, 0);
    const hg = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.045, bevelSegments: 4, curveSegments: 20 }); geUV(hg); B.add(hg, M.geDamask, mtx(bx, 0.0, zw - 0.12, 0, PI, 0));
    const ol = sh.getPoints(24).map(p => [bx - p.x * 1.03, p.y * 1.02, zw - 0.235]); ol.push(ol[0]); B.add(geTubeG(ol, 0.026, 90, 6), M.geGold, null);
    P(geRB(W + 0.08, 0.3, Lg, 0.05), M.geDamask, 0, 0.27, Lg / 2); P(boxG(W + 0.06, 0.04, Lg - 0.02), M.geGold, 0, 0.11, Lg / 2);
    for (const [lx, lz] of [[-1, 0.08], [1, 0.08], [-1, Lg - 0.06], [1, Lg - 0.06]]) geTurned(B, bx - lx * (W / 2 - 0.02), 0, z0 - lz, 0.12, 0.03);
    P(geRB(W - 0.02, 0.28, Lg - 0.08, 0.08, 3), M.geBed, 0, 0.55, Lg / 2 + 0.02); P(geRB(W + 0.02, 0.06, Lg * 0.62, 0.03, 2), M.geBed, 0, 0.71, Lg * 0.62);
    P(geRB(W + 0.06, 0.05, 0.62, 0.025, 2), M.geThrow, 0, 0.74, Lg - 0.42); P(geRB(W + 0.08, 0.32, 0.05, 0.02, 2), M.geThrow, 0, 0.6, Lg - 0.11);
    for (const s of [-1, 1]) { P(geRB(0.72, 0.2, 0.42, 0.09, 3), M.geBed, s * 0.47, 0.8, 0.32, -0.55, 0, 0); P(geRB(0.68, 0.18, 0.4, 0.08, 3), M.geBed, s * 0.45, 0.82, 0.5, -0.35, 0, 0); P(geRB(0.48, 0.42, 0.13, 0.06, 3), M.geDamask, s * 0.3, 0.86, 0.72, -0.3, s * 0.08, 0); }
    P(geRB(0.62, 0.22, 0.14, 0.06, 3), M.geVelvet, 0, 0.82, 0.82, -0.25);
    aoBlob(bx, z0 - Lg / 2, W / 2 + 0.12, Lg / 2 + 0.05, 0.5); colRect(bx, z0 - Lg + 0.5, W / 2 + 0.04, 0.48, 0, 'bed'); colRect(bx, z0 - 0.08, W / 2 + 0.04, 0.08, 0, 'bed'); }
  // bedside tables with lamps; the bench at the foot of the bed
  for (const s of [-1, 1]) { const x = bx + s * 1.3; geCase(B, x, zw - 0.27, PI, 0.52, 0.4, 0.62, { drawers: 2 }); geLamp(B, x, 0.62, zw - 0.27, s < 0 ? 'geBedL0' : 'geBedR', 3, 0.9); } PL.geBedL = [bx, 1.05, zw - 0.55];
  { const z = zw - 2.3, P = kitP(B, bx, 0, z, 0); P(geRB(1.36, 0.14, 0.44, 0.05, 3), M.geStripe, 0, 0.44, 0); P(boxG(1.34, 0.05, 0.42), M.geGold, 0, 0.35, 0);
    for (const [lx, lz] of [[-0.62, 0.17], [0.62, 0.17], [-0.62, -0.17], [0.62, -0.17]]) geCabLeg(B, bx + lx, 0.35, z + lz, lx, lz, 0.33, 0.024); colRect(bx, z, 0.7, 0.24, 0, 'bench'); }
  // the writing desk on the west wall beside the window, with its chair; the chest and the ink landscape on the east wall
  { const x = GE.B.x0 + 0.37, z = 1.15, P = kitP(B, x, 0, z, PI / 2), W2 = (lx, lz) => [x + lz, z - lx]; P(boxG(1.4, 0.035, 0.7), M.geMarq, 0, 0.755, 0); P(geRB(1.44, 0.03, 0.74, 0.01, 2), M.geGold, 0, 0.73, 0);
    P(boxG(1.36, 0.1, 0.66), M.geOak, 0, 0.67, 0); for (const lx of [-0.4, 0.4]) { P(planeUV(0.5, 0.07, [0.2, 0.4, 0.8, 0.6]), M.geMarq, lx, 0.67, 0.332); P(new THREE.SphereGeometry(0.015, 10, 8), M.geCrysH, lx, 0.67, 0.35); }
    for (const [lx, lz] of [[-0.65, 0.3], [0.65, 0.3], [-0.65, -0.3], [0.65, -0.3]]) { const [px, pz] = W2(lx, lz); geTurned(B, px, 0, pz, 0.62, 0.024); }
    P(boxG(0.6, 0.006, 0.42), MATS.geBlack, 0, 0.776, 0.04); { const [lx, lz] = W2(0.5, -0.12); geLamp(B, lx, 0.773, lz, 'geDeskL', 3, 0.75); } colRect(x, z, 0.36, 0.72, 0, 'desk');
    geBergere(B, x + 0.8, 0, z, -PI / 2, { uph: M.geStripe }); }
  { geCase(B, -0.48, 2.6, -PI / 2, 1.2, 0.5, 0.86, { drawers: 3 }); geFlowers(B, -0.48, 0.86, 3.0, 1.0);
    const W = kitWall('x', -0.2, -1); gePicture(W, 2.6, 1.75, 0.95, 0.95, M.geInk, 0.06); }
}
// ---------- the bathroom: the deep tub under the back wall, double vanity with the mirror TV, the walk-in shower ----------
function geBath() {
  const B = SB, M = MATS, Ba = GE.bath;
  // the tub: a freestanding white oval, chrome floor filler
  { const x = -4.5, z = 7.05, g = latheG([[0, 0], [0.3, 0], [0.34, 0.06], [0.36, 0.4], [0.37, 0.58], [0.34, 0.6], [0.31, 0.56], [0.28, 0.2], [0, 0.18]], 32); B.add(g, M.gePorc, mtx(x, 0, z, 0, 0, 0, 2.05, 1, 1.0));
    
    geLeg(B, M.geChrome, [x + 0.8, 0, z - 0.42], [x + 0.8, 0.9, z - 0.42], 0.02, 0.016, 12); B.add(geTubeG([[x + 0.8, 0.9, z - 0.42], [x + 0.78, 1.0, z - 0.36], [x + 0.72, 0.95, z - 0.3]], 0.014, 10, 8), M.geChrome, null);
    colRect(x, z, 0.78, 0.38, 0, 'tub'); }
  // the vanity on the west wall: a marble top with two basins, an oak cabinet with crystal knobs, the big mirror with a TV in it
  { const x = -5.15, z0 = 4.95, z1 = 6.35, zc = (z0 + z1) / 2; geBox(-5.4, -4.9, 0.86, 0.9, z0, z1, M.geCalac); geBox(-5.38, -4.93, 0.14, 0.84, z0 + 0.02, z1 - 0.02, M.geOak);
    for (const zz of [z0 + 0.35, z1 - 0.35]) { B.add(cylG(0.18, 0.18, 0.004, 28), M.gePorc, mtx(-5.14, 0.902, zz, 0, 0, 0, 0.8, 1, 1)); geLeg(B, M.geChrome, [-5.33, 0.9, zz], [-5.33, 1.12, zz], 0.014, 0.012, 10); B.add(geTubeG([[-5.33, 1.12, zz], [-5.28, 1.16, zz], [-5.2, 1.13, zz]], 0.01, 8, 6), M.geChrome, null);
      geBox(-4.93, -4.915, 0.4, 0.62, zz - 0.25, zz + 0.25, M.geMarq); B.add(new THREE.SphereGeometry(0.014, 10, 8), M.geCrysH, mtx(-4.9, 0.5, zz)); }
    geBox(-5.4, -5.385, 1.0, 2.35, z0, z1, MATS.geMirrorB); geBox(-5.39, -5.38, 1.55, 1.95, zc - 0.3, zc + 0.3, MATS.geTv);
    for (const s of [-1, 1]) geBox(-5.4, -5.36, 1.0, 2.35, s < 0 ? z0 - 0.03 : z1, s < 0 ? z0 : z1 + 0.03, M.geGold);
    colRect(-5.15, zc, 0.25, 0.72, 0, 'vanity'); }
  // the walk-in shower: a glass screen, a rain head, the mosaic floor runs through
  { geBox(-4.17, -4.155, 0.0, 2.1, 5.05, 6.2, M.geGlass); geBox(-4.17, -4.15, 2.1, 2.12, 5.05, 6.2, M.geChrome); geCyl(-3.85, 5.6, Ba.H - 0.02, Ba.H, 0.15, 0.15, M.geChrome, 24); colRect(-4.16, 5.62, 0.02, 0.6, 0, 'glass'); }
  // a heated towel rail with folded towels, Guerlain bottles, a stool
  { geBox(-3.65, -3.62, 0.5, 1.4, 6.5, 6.52, M.geChrome); geBox(-3.65, -3.62, 0.5, 1.4, 7.1, 7.12, M.geChrome); for (let k = 0; k < 5; k++) geBox(-3.66, -3.63, 0.6 + k * 0.18, 0.62 + k * 0.18, 6.5, 7.12, M.geChrome);
    geBox(-3.72, -3.62, 0.8, 1.32, 6.58, 7.04, M.geTowel); for (const [zz, c] of [[5.15, 0xe8d9a8], [5.24, 0xd8b878], [6.1, 0xe8d9a8]]) geCyl(-5.25, zz, 0.9, 1.06, 0.022, 0.022, MATS.geCham, 10); }
  PL.geBathL = [-4.5, Ba.H - 0.3, 6.1]; geCyl(-4.5, 6.1, Ba.H - 0.012, Ba.H, 0.08, 0.08, MATS.geBulb, 20);
}
// ---------- the foyer and the hall ----------
function geFoyer() {
  const B = SB, M = MATS; { const x = GE.foy.x1 - 0.19, z = 6.85, P = kitP(B, x, 0, z, -PI / 2); P(boxG(1.1, 0.03, 0.36), M.geMarble, 0, 0.86, 0); P(boxG(1.06, 0.1, 0.32), M.geMarq, 0, 0.79, 0);
    for (const [lx, lz] of [[-0.5, 0.13], [0.5, 0.13], [-0.5, -0.13], [0.5, -0.13]]) geCabLeg(B, x + lz, 0.74, z + lx, lz, lx, 0.74, 0.024); geFlowers(B, x, 0.875, z + 0.3, 1.1); colRect(x, z, 0.2, 0.56, 0, 'console');
    const W = kitWall('x', GE.foy.x1, -1), Q = (g, m, a, y, off) => SB.add(g, m, kitWM(W, a, y, off)); Q(planeUV(0.66, 0.9, [0, 0, 1, 1]), M.geMirror, z, 1.58, 0.02);
    for (const sd of [-1, 1]) { Q(geRB(0.78, 0.06, 0.04, 0.012, 2), M.geGild, z, 1.58 + sd * 0.48, 0.03); Q(geRB(0.06, 0.9, 0.04, 0.012, 2), M.geGild, z + sd * 0.36, 1.58, 0.03); } Q(geRB(0.24, 0.12, 0.05, 0.02, 2), M.geGild, z, 2.08, 0.03); }
  // a lantern in the foyer, downlights in the hall
  for (const [x, z] of [[1.0, 6.7], [-1.0, 5.3], [-2.6, 5.3]]) { geCyl(x, z, (x > 0 ? GE.H : 2.75) - 0.012, x > 0 ? GE.H : 2.75, 0.06, 0.06, M.geBulb, 16); }
}
function geFurnish() { geLiving(); geBedroom(); geBath(); geFoyer(); }
