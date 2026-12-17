// ===================== 134 MADRID: the terrace, built from scratch (v90) =====================
// Rule for every object here: it is built upward from y = 0 (the floor's top is 0.01), each part resting on the one below it.
// No part is placed by eye in mid-air. Local frame of kitP pieces: the front faces +z, the back is -z.
// Budget: plain materials only (one linen read, no normal maps), a few hundred triangles a piece, 2 point lights (mdLampV, mdLampC).

function mdMats2() {
  const plain = { noWet: true, key: 'mdplain' };
  if (!MATS.mdMetalD) stdMat('mdMetalD', { color: 0x3c3832, roughness: 0.4, metalness: 0.75, side: THREE.DoubleSide }, plain);
  if (!MATS.mdStoneD) stdMat('mdStoneD', { color: 0xcfc3ad, roughness: 0.9, side: THREE.DoubleSide }, plain);
  if (!MATS.mdBark) stdMat('mdBark', { color: 0x4a3c30, roughness: 0.95 }, plain);
  if (!MATS.mdBottle) stdMat('mdBottle', { color: 0x24402c, roughness: 0.18, metalness: 0.1, envMapIntensity: 0.3 }, plain);
  if (!MATS.mdBottle2) stdMat('mdBottle2', { color: 0x8a6a2a, roughness: 0.2, metalness: 0.1, envMapIntensity: 0.3 }, plain);
  if (!MATS.mdLemon) stdMat('mdLemon', { color: 0xe8c43a, roughness: 0.7 }, plain);
  if (!MATS.mdTravS) stdMat('mdTravS', { color: 0xdccdb0, roughness: 0.6, metalness: 0.02, envMapIntensity: 0.12 }, plain);
}

// a cylinder between two points
function mdSeg(B, a, b, r, mat, seg) {
  const A = new THREE.Vector3(a[0], a[1], a[2]), Z = new THREE.Vector3(b[0], b[1], b[2]), d = Z.clone().sub(A), L = d.length();
  if (L < 1e-5) return;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  B.add(cylG(r, r, L, seg || 6), mat, new THREE.Matrix4().compose(A.clone().add(Z).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)));
}

// ---------------------------------------------------------------- seating
// A teak-framed sofa or armchair. Everything stacks: feet 0-0.10, frame 0.10-0.28, cushions 0.28-0.47 (seat top), arms and back rise from the frame.
function mdLounge(B, x, z, ry, len, acc, o) {
  o = o || {};
  const P = kitP(B, x, 0, z, ry), T = MATS.mdTeak, U = MATS.mdUph, D = 0.94, hl = len / 2, AW = 0.11;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P(boxG(0.06, 0.1, 0.06), T, sx * (hl - 0.06), 0.05, sz * (D / 2 - 0.06));
  P(boxG(len, 0.18, D), T, 0, 0.19, 0);                                   // frame box 0.10-0.28
  for (const s of [-1, 1]) {
    P(boxG(AW, 0.34, D), T, s * (hl - AW / 2), 0.45, 0);                  // arm 0.28-0.62
    P(boxG(AW + 0.03, 0.03, D + 0.03), T, s * (hl - AW / 2), 0.635, 0);   // arm cap
  }
  P(boxG(len - 2 * AW, 0.5, 0.1), T, 0, 0.53, -D / 2 + 0.05);            // back frame 0.28-0.78
  const iw = len - 2 * AW, n = Math.max(1, Math.round(iw / 0.72)), w = iw / n;
  for (let i = 0; i < n; i++) {
    const cx = -iw / 2 + w * (i + 0.5);
    P(roundBoxG(w - 0.01, 0.19, D - 0.2, 0.05, 2), U, cx, 0.375, 0.08);   // seat cushion 0.28-0.47
    P(roundBoxG(w - 0.01, 0.46, 0.17, 0.06, 2), U, cx, 0.7, -D / 2 + 0.19, -0.16);  // back cushion, resting on the seat cushion and the back frame
  }
  if (acc) for (let i = 0; i < acc.length; i++) {
    const s = i % 2 ? 1 : -1, px = s * (iw / 2 - 0.26 - (i >> 1) * 0.28);
    P(roundBoxG(0.4, 0.38, 0.12, 0.05, 2), acc[i], px, 0.68, -D / 2 + 0.37, -0.3, s * 0.15, 0);
  }
  aoBlob(x, z, hl + 0.05, D / 2 + 0.05, 0.34, ry); colRect(x, z, hl, D / 2, ry, o.tag || 'lounge');
}

// a dining armchair: four posts to the floor, seat frame, pad, back rails, arms resting on the front posts
function mdDiner(B, x, z, ry) {
  const P = kitP(B, x, 0, z, ry), T = MATS.mdTeak, U = MATS.mdUph;
  for (const sx of [-1, 1]) {
    P(boxG(0.04, 0.64, 0.04), T, sx * 0.22, 0.32, 0.2);                    // front post to the arm
    P(boxG(0.04, 0.9, 0.04), T, sx * 0.22, 0.45, -0.2);                    // back post
    P(boxG(0.045, 0.03, 0.46), T, sx * 0.22, 0.655, 0.0);                  // arm resting on both posts
    P(boxG(0.03, 0.03, 0.4), T, sx * 0.22, 0.15, 0.0);                     // side stretcher
  }
  P(boxG(0.44, 0.04, 0.44), T, 0, 0.42, 0);                                // seat frame 0.40-0.44
  P(roundBoxG(0.42, 0.07, 0.42, 0.03, 2), U, 0, 0.475, 0.01);             // pad 0.44-0.51
  for (const yy of [0.62, 0.78, 0.9]) P(boxG(0.4, 0.06, 0.03), T, 0, yy, -0.2);   // back rails between the posts
  aoBlob(x, z, 0.36, 0.36, 0.4, ry); colCirc(x, z, 0.3, 'chair');
}

// a drum table (travertine, solid to the floor): R radius, H height
function mdDrum(B, x, z, R, H, mat) {
  B.add(cylG(R, R, H - 0.04, 40), mat || MATS.mdTravS, mtx(x, (H - 0.04) / 2, z));
  B.add(cylG(R + 0.015, R + 0.015, 0.04, 40), mat || MATS.mdTravS, mtx(x, H - 0.02, z));
  aoBlob(x, z, R + 0.12, R + 0.12, 0.3, 0); colCirc(x, z, R, 'table');
}

// a round pedestal dining table: top 0.04 thick at H, foot disc on the floor, column between
function mdPedTable(B, x, z, R, H) {
  B.add(cylG(R, R, 0.04, 48), MATS.mdTravS, mtx(x, H - 0.02, z));
  B.add(cylG(R - 0.05, R - 0.05, 0.06, 40), MATS.mdTeak, mtx(x, H - 0.07, z));              // apron under the top
  B.add(cylG(0.07, 0.09, H - 0.1, 20), MATS.mdTeak, mtx(x, 0.02 + (H - 0.1) / 2, z));       // column
  B.add(cylG(0.34, 0.36, 0.04, 36), MATS.mdTeak, mtx(x, 0.02, z));                          // foot disc, resting on the floor
  aoBlob(x, z, R + 0.12, R + 0.12, 0.3, 0); colCirc(x, z, R * 0.75, 'table');
}

function mdDaybed(B, x, z) {
  // long axis along world z, front facing -x (into the terrace), bolster at the +z end; against the east parapet
  const P = kitP(B, x, 0, z, -Math.PI / 2), T = MATS.mdTeak, U = MATS.mdUph, L = 2.0, W = 0.9;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P(boxG(0.07, 0.12, 0.07), T, sx * (L / 2 - 0.07), 0.06, sz * (W / 2 - 0.07));
  P(boxG(L, 0.14, W), T, 0, 0.19, 0);                                      // frame 0.12-0.26
  P(boxG(0.1, 0.34, W), T, L / 2 - 0.05, 0.43, 0);                          // head board 0.26-0.60
  P(boxG(L - 0.1, 0.34, 0.1), T, -0.05, 0.43, -W / 2 + 0.05);               // back board
  P(roundBoxG(L - 0.12, 0.16, W - 0.14, 0.05, 2), U, -0.06, 0.34, 0.04);    // mattress 0.26-0.42
  P(roundBoxG(0.26, 0.22, W - 0.18, 0.09, 3), U, L / 2 - 0.25, 0.53, 0.04); // bolster resting on the mattress
  P(roundBoxG(0.45, 0.4, 0.14, 0.05, 2), MATS.mdAcc2, -0.35, 0.62, -W / 2 + 0.2, -0.3, 0, 0.1);
  P(roundBoxG(0.42, 0.38, 0.14, 0.05, 2), MATS.mdAcc1, -0.85, 0.61, -W / 2 + 0.2, -0.3, 0, -0.08);
  aoBlob(x, z, W / 2 + 0.05, L / 2 + 0.05, 0.34, -Math.PI / 2); colRect(x, z, L / 2, W / 2, -Math.PI / 2, 'daybed');
}

// ---------------------------------------------------------------- the parasol
// Canopy: eight gores with a scalloped edge, ribs UNDER the cloth along its own profile and stopping short of the rim, stretchers to the pole,
// a hub, a valance hanging from the rim, a finial. The pole stands in a heavy round base on the floor.
function mdParasol(B, x, z) {
  const Y = 2.1, R = 1.2, N = 8;
  const prof = [[R, 0], [1.02, 0.1], [0.8, 0.21], [0.55, 0.31], [0.3, 0.39], [0.12, 0.44], [0.0, 0.46]];
  const scal = (px, pz) => { const a = Math.atan2(pz, px), r = Math.hypot(px, pz), f = 1 - 0.05 * Math.pow(Math.sin(N / 2 * a), 2) * (r / R); return f; };
  const cg = latheG(prof, 64), p = cg.attributes.position;
  for (let i = 0; i < p.count; i++) { const f = scal(p.getX(i), p.getZ(i)); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); }
  cg.computeVertexNormals();
  B.add(cg, MATS.mdCanvas, mtx(x, Y, z));
  // valance: a short skirt from the scalloped rim
  const vg = cylG(R, R, 0.16, 64, true), vp = vg.attributes.position;
  for (let i = 0; i < vp.count; i++) { const f = scal(vp.getX(i), vp.getZ(i)); vp.setX(i, vp.getX(i) * f); vp.setZ(i, vp.getZ(i) * f); }
  vg.computeVertexNormals();
  B.add(vg, MATS.mdCanvas, mtx(x, Y - 0.08, z));
  // ribs under the cloth
  for (let k = 0; k < N; k++) {
    const a = k * Math.PI * 2 / N, c = Math.cos(a), s = Math.sin(a);
    const pts = prof.slice(0, 6).map(q => [x + c * q[0] * (q[0] === R ? 0.965 : 0.985), Y + q[1] - 0.02, z + s * q[0] * (q[0] === R ? 0.965 : 0.985)]);
    for (let i = 0; i < pts.length - 1; i++) mdSeg(B, pts[i], pts[i + 1], 0.011, MATS.mdTeak, 5);
    mdSeg(B, [x + c * 0.07, Y + 0.38, z + s * 0.07], pts[2], 0.007, MATS.mdTeak, 4);      // stretcher
  }
  B.add(cylG(0.07, 0.07, 0.12, 12), MATS.mdTeak, mtx(x, Y + 0.38, z));                    // hub under the cloth apex
  B.add(cylG(0.026, 0.026, Y + 0.42, 10), MATS.mdTeak, mtx(x, 0.04 + (Y + 0.42) / 2, z));   // pole, from the base to the apex
  B.add(cylG(0.075, 0.075, 0.03, 14), MATS.mdTeak, mtx(x, Y + 0.475, z));                 // cap on the apex
  B.add(new THREE.SphereGeometry(0.035, 10, 8), MATS.mdTeak, mtx(x, Y + 0.51, z));        // finial
  B.add(cylG(0.28, 0.3, 0.07, 28), MATS.mdStone, mtx(x, 0.045, z));                        // heavy base, on the floor
  B.add(cylG(0.07, 0.08, 0.1, 14), MATS.mdStone, mtx(x, 0.13, z));
  colCirc(x, z, 0.3, 'parasol');
}

// ---------------------------------------------------------------- the drinks trolley
// A brass bar cart: four posts from the casters up; two shelves resting between them; rims; a push handle; real wheels touching the floor.
function mdCart(B, x, z, ry) {
  const P = kitP(B, x, 0, z, ry), Br = MATS.mdBronze, L = 0.34, Wd = 0.2;   // half length, half width
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const px = sx * L, pz = sz * Wd;
    P(cylG(0.048, 0.048, 0.03, 16), MATS.mdMetal, px, 0.048, pz, Math.PI / 2, 0, 0);     // wheel: radius 0.048, axle along z (the cart rolls along x), touching y = 0
    P(boxG(0.03, 0.05, 0.05), MATS.mdMetal, px, 0.075, pz);                              // fork
    P(cylG(0.011, 0.011, 0.82, 8), Br, px, 0.1 + 0.41, pz);                               // post 0.10 -> 0.92
  }
  for (const yy of [0.26, 0.74]) {
    P(boxG(2 * L + 0.04, 0.03, 2 * Wd + 0.04), MATS.mdTravS, 0, yy, 0);                  // shelf, 0.03 thick, between the posts
    for (const sz of [-1, 1]) P(boxG(2 * L + 0.04, 0.035, 0.012), Br, 0, yy + 0.03, sz * (Wd + 0.02));     // rim
    for (const sx of [-1, 1]) P(boxG(0.012, 0.035, 2 * Wd + 0.04), Br, sx * (L + 0.02), yy + 0.03, 0);
  }
  P(cylG(0.011, 0.011, 2 * Wd + 0.02, 10), Br, -L, 0.905, 0, Math.PI / 2, 0, 0);     // handle bar across the two post tops, inside their ends
  // upper shelf: surface at 0.74 + 0.015 = 0.755
  const top = 0.755, low = 0.275;
  const bottle = (bx, bz, h, m) => { P(latheG([[0, 0], [0.036, 0], [0.04, 0.02], [0.04, h * 0.58], [0.034, h * 0.7], [0.014, h * 0.82], [0.013, h], [0.015, h + 0.012], [0, h + 0.012]], 16), m, bx, top, bz); };
  bottle(-0.18, -0.07, 0.3, MATS.mdBottle); bottle(-0.06, -0.1, 0.26, MATS.mdBottle2); bottle(0.04, -0.06, 0.28, MATS.mdBottle);
  const lowb = (bx, bz, h, m) => { P(latheG([[0, 0], [0.036, 0], [0.04, 0.02], [0.04, h * 0.58], [0.034, h * 0.7], [0.014, h * 0.82], [0.013, h], [0.015, h + 0.012], [0, h + 0.012]], 16), m, bx, low, bz); };
  lowb(-0.2, 0.05, 0.3, MATS.mdBottle2); lowb(-0.08, 0.0, 0.3, MATS.mdBottle); lowb(0.06, 0.06, 0.3, MATS.mdBottle2);
  const glass = (gx, gz) => P(latheG([[0, 0], [0.026, 0], [0.004, 0.006], [0.004, 0.07], [0.04, 0.1], [0.044, 0.15], [0.04, 0.152], [0.036, 0.1], [0, 0.075]], 16), MATS.mdRail, gx, top, gz);
  glass(0.2, -0.04); glass(0.26, 0.06); glass(0.14, 0.08);
  P(latheG([[0, 0], [0.09, 0], [0.1, 0.02], [0.115, 0.12], [0.11, 0.125], [0.1, 0.11], [0, 0.03]], 20), MATS.mdBronze, 0.22, low, 0.04);   // a bowl on the lower shelf
  aoBlob(x, z, 0.45, 0.3, 0.3, ry); colRect(x, z, L + 0.06, Wd + 0.06, ry, 'cart');
}

// ---------------------------------------------------------------- table settings
function mdWineGlass(P, gx, y, gz) { P(latheG([[0, 0], [0.03, 0], [0.032, 0.004], [0.005, 0.01], [0.004, 0.09], [0.012, 0.1], [0.035, 0.13], [0.04, 0.17], [0.036, 0.2], [0.03, 0.202], [0.032, 0.17], [0.0, 0.1]], 18), MATS.mdRail, gx, y, gz); }
function mdHurricane(B, x, y, z) {
  B.add(cylG(0.06, 0.06, 0.12, 14), MATS.mdCandle, mtx(x, y + 0.06, z));
  B.add(new THREE.SphereGeometry(0.014, 8, 6), MATS.mdFlame, mtx(x, y + 0.135, z));
  B.add(cylG(0.085, 0.085, 0.22, 20, true), MATS.mdRail, mtx(x, y + 0.11, z));
  B.add(cylG(0.09, 0.09, 0.012, 20), MATS.mdBronze, mtx(x, y + 0.006, z));
  halo(x, y + 0.14, z, 0.3, [1, 0.62, 0.28], 2);
}
function mdDiningSet(B) {
  const [tx, tz] = MD.table, H = 0.76;
  mdPedTable(B, tx, tz, 0.64, H);
  // three chairs; the fourth place (the far side, in the palace view) is left empty so the view stays open
  for (const a of [0, 1.9, -1.9]) {
    const cx = tx + Math.sin(a) * 1.04, cz = tz + Math.cos(a) * 1.04;
    mdDiner(B, cx, cz, Math.atan2(tx - cx, tz - cz));
  }
  const P = kitP(B, tx, H, tz, 0);
  P(cylG(0.2, 0.2, 0.006, 28), MATS.mdLinen, 0.18, 0.003, 0.2);                // a linen mat
  P(cylG(0.13, 0.13, 0.012, 28), MATS.mdCream, 0.18, 0.012, 0.2);              // plate
  P(cylG(0.13, 0.13, 0.012, 28), MATS.mdCream, -0.3, 0.006, 0.1);
  mdWineGlass(P, 0.36, 0, 0.12); mdWineGlass(P, -0.1, 0, 0.3);
  P(latheG([[0, 0], [0.04, 0], [0.043, 0.02], [0.043, 0.17], [0.034, 0.25], [0.014, 0.3], [0.013, 0.34], [0, 0.34]], 18), MATS.mdBottle, -0.25, 0, -0.18);
  P(latheG([[0, 0], [0.07, 0], [0.085, 0.01], [0.08, 0.05], [0, 0.03]], 20), MATS.mdBronze, 0.16, 0.0, -0.22);            // a bowl
  for (const [lx, lz] of [[0.14, -0.22], [0.2, -0.18], [0.17, -0.27]]) P(new THREE.SphereGeometry(0.03, 10, 8), MATS.mdLemon, lx, 0.04, lz);
  mdHurricane(B, tx - 0.02, H, tz - 0.02);
}

function mdLivingSet(B) {
  const [sx, sz] = MD.sofa;
  const g = boxG(3.3, 0.014, 2.5); B.add(g, MATS.mdRug, mtx(sx, 0.017, sz - 1.0));         // jute rug, a real slab on the floor
  mdLounge(B, sx, sz, Math.PI, 2.3, [MATS.mdAcc1, MATS.mdAcc2, MATS.mdAcc3], { tag: 'sofa' });
  mdLounge(B, sx - 2.15, sz - 1.25, Math.PI / 2, 1.0, [MATS.mdAcc3], { tag: 'chair' });   // armchair facing +x into the group
  mdLounge(B, sx + 2.15, sz - 1.25, -Math.PI / 2, 1.0, null, { tag: 'chair' });
  mdDrum(B, sx, sz - 1.55, 0.46, 0.4);
  const P = kitP(B, sx, 0.4, sz - 1.55, 0);
  P(cylG(0.17, 0.17, 0.012, 26), MATS.mdBronze, 0.04, 0.006, 0.03);                         // a brass tray on the table
  mdWineGlass(P, 0.0, 0.012, 0.05); mdWineGlass(P, 0.1, 0.012, 0.0);
  P(boxG(0.3, 0.035, 0.22), MATS.mdWood, -0.2, 0.0175, -0.15, 0, 0.3, 0);                  // two books, one on the other
  P(boxG(0.26, 0.03, 0.19), MATS.mdAcc3, -0.2, 0.05, -0.15, 0, 0.5, 0);
  mdHurricane(B, sx + 0.12, 0.4, sz - 1.7);
  // side table by the right armchair with a lamp
  mdDrum(B, sx + 2.15, sz - 2.45, 0.24, 0.52);
  kitLamp(B, sx + 2.15, 0.52, sz - 2.45, 'mdLampV', 2, 0.9, { base: MATS.mdBronze, shade: MATS.mdUph, bulb: MATS.mdBulb });
}
function mdCornerSet(B) {
  const [cx, cz] = MD.corner;
  const ry = Math.atan2(94, -103.65);
  mdLounge(B, cx, cz, ry, 1.0, [MATS.mdAcc1], { tag: 'chair' });
  mdDrum(B, cx + 1.1, cz - 0.7, 0.26, 0.5);
  kitLamp(B, cx + 1.1, 0.5, cz - 0.7, 'mdLampC', 2, 0.95, { base: MATS.mdBronze, shade: MATS.mdUph, bulb: MATS.mdBulb });
  const P = kitP(B, cx + 1.1, 0.5, cz - 0.7, 0);
  P(boxG(0.22, 0.03, 0.16), MATS.mdAcc3, 0.1, 0.015, 0.12, 0, 0.4, 0);
}

// ---------------------------------------------------------------- plants and troughs
function mdPot(B, x, z, kind, h, r, seed) {
  const k = 0.75 + r;
  B.add(latheG([[0, 0], [0.15, 0], [0.19, 0.02], [0.215, 0.1], [0.24, 0.28], [0.262, 0.41], [0.285, 0.435], [0.288, 0.462], [0.268, 0.474], [0.25, 0.448], [0.235, 0.43], [0, 0.42]], 30).scale(k, k, k), MATS.mdPot, mtx(x, 0, z));
  kitShrub(B, x, 0.42 * k, z, { kind: kind, h: h, r: r, seed: seed, n: kind === 'box' ? 160 : kind === 'olive' || kind === 'citrus' ? 200 : 80, lemon: kind === 'citrus', fruit: kind === 'citrus' ? 6 : 0 });
  colCirc(x, z, 0.28 * k, 'pot');
}
// a stone trough standing on the floor, soil in it, geraniums rooted in the soil
function mdTrough(B, x, z, len, alongZ, seed) {
  const hx = alongZ ? 0.2 : len / 2, hz = alongZ ? len / 2 : 0.2;
  mdBox(x - hx, x + hx, 0, 0.38, z - hz, z + hz, MATS.mdPot, B);
  mdBox(x - hx + 0.03, x + hx - 0.03, 0.38, 0.40, z - hz + 0.03, z + hz - 0.03, MATS.mdSoil, B);
  const n = Math.round(len / 0.45);
  for (let k = 0; k < n; k++) { const t = (k + 0.5) / n - 0.5; kitShrub(B, alongZ ? x : x + t * len * 0.94, 0.4, alongZ ? z + t * len * 0.94 : z, { kind: 'geranium', h: 0.34, r: 0.2, n: 40, seed: seed + k }); }
  colRect(x, z, hx, hz, 0, 'trough');
}

// ---------------------------------------------------------------- festoon lights
// Two posts, each standing in a stone planter on the floor, and a sagging wire between their tops with bulbs hung from it.
function mdPostPlanter(B, x, z) {
  mdBox(x - 0.28, x + 0.28, 0, 0.5, z - 0.28, z + 0.28, MATS.mdStone, B);
  mdBox(x - 0.25, x + 0.25, 0.5, 0.52, z - 0.25, z + 0.25, MATS.mdSoil, B);
  B.add(cylG(0.035, 0.04, 3.0, 10), MATS.mdMetal, mtx(x, 0.5 + 1.5, z));      // post 0.5 -> 3.5, standing in the soil
  B.add(cylG(0.06, 0.06, 0.04, 10), MATS.mdMetal, mtx(x, 3.52, z));
  colRect(x, z, 0.28, 0.28, 0, 'planter');
}
function mdFestoon(B, a, b, sag) {
  const N = 14; let prev = null;
  for (let i = 0; i <= N; i++) {
    const t = i / N, p = [a[0] + (b[0] - a[0]) * t, a[1] - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
    if (prev) mdSeg(B, prev, p, 0.004, MATS.mdMetal, 4);
    if (i > 0 && i < N) {
      mdSeg(B, p, [p[0], p[1] - 0.07, p[2]], 0.0025, MATS.mdMetal, 3);
      B.add(new THREE.SphereGeometry(0.032, 10, 8), MATS.mdBulb, mtx(p[0], p[1] - 0.1, p[2]));
      if (i % 3 === 0) halo(p[0], p[1] - 0.1, p[2], 0.34, [1, 0.74, 0.4], 2);
    }
    prev = p;
  }
}

// ---------------------------------------------------------------- heaters, lanterns
function mdHeater(B, x, z) {
  B.add(cylG(0.4, 0.42, 0.04, 28), MATS.mdMetal, mtx(x, 0.03, z));                          // base plate on the floor
  B.add(cylG(0.24, 0.26, 0.5, 24), MATS.mdMetal, mtx(x, 0.05 + 0.25, z));                   // housing for the gas bottle
  B.add(cylG(0.255, 0.255, 0.03, 24), MATS.mdBronze, mtx(x, 0.4, z));                        // brass band
  B.add(cylG(0.04, 0.04, 1.65, 12), MATS.mdMetal, mtx(x, 0.55 + 0.825, z));                  // pole to 2.2
  B.add(new THREE.TorusGeometry(0.17, 0.02, 8, 26), MATS.mdHeat, mtx(x, 2.1, z, Math.PI / 2, 0, 0));   // burner ring just under the dish
  B.add(latheG([[0.0, 0.0], [0.12, -0.02], [0.3, -0.07], [0.48, -0.15], [0.52, -0.17], [0.5, -0.18], [0.3, -0.12], [0.1, -0.05], [0, -0.03]], 28), MATS.mdMetalD, mtx(x, 2.3, z));   // reflector dish, joined at the pole's top
  B.add(new THREE.SphereGeometry(0.04, 10, 8), MATS.mdBronze, mtx(x, 2.29, z));
  halo(x, 2.1, z, 0.6, [1, 0.5, 0.2], 2);
  colCirc(x, z, 0.32, 'heater');
}
function mdLantern(B, x, z) {
  B.add(cylG(0.11, 0.12, 0.03, 8), MATS.mdMetal, mtx(x, 0.015, z));
  B.add(cylG(0.075, 0.075, 0.3, 8), MATS.mdGlow, mtx(x, 0.03 + 0.15, z));
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.78; B.add(cylG(0.006, 0.006, 0.3, 4), MATS.mdMetal, mtx(x + Math.cos(a) * 0.08, 0.18, z + Math.sin(a) * 0.08)); }
  B.add(cylG(0.09, 0.1, 0.03, 8), MATS.mdMetal, mtx(x, 0.345, z));
  B.add(cylG(0.016, 0.016, 0.12, 6), MATS.mdMetal, mtx(x, 0.42, z));
  halo(x, 0.2, z, 0.26, [1, 0.7, 0.35], 2);
  colCirc(x, z, 0.12, 'lantern');
}

// ---------------------------------------------------------------- the shell: floor, parapets, glass, stair housing
function mdShell(B) {
  const T = MD.TER, H = MD.housing, S = MATS.mdStone, P = MATS.mdPlaster, C = MATS.mdCream;
  const floor = planeM(T.x1 - T.x0, T.z1 - T.z0); floor.rotateX(-Math.PI / 2);
  B.add(floor, MATS.mdFloor, mtx(0, 0.01, (T.z0 + T.z1) / 2));
  // side and back parapets: solid from y 0 to 1.05, a stone coping, one block
  mdBox(T.x0, T.x0 + 0.2, 0, 1.05, T.z0, T.z1, S, B); mdBox(T.x0 - 0.04, T.x0 + 0.24, 1.05, 1.13, T.z0 - 0.04, T.z1 + 0.04, C, B);
  mdBox(T.x1 - 0.2, T.x1, 0, 1.05, T.z0, T.z1, S, B); mdBox(T.x1 - 0.24, T.x1 + 0.04, 1.05, 1.13, T.z0 - 0.04, T.z1 + 0.04, C, B);
  mdBox(T.x0 + 0.2, H.x0 - 0.02, 0, 1.05, T.z1 - 0.2, T.z1, S, B); mdBox(T.x0 + 0.2, H.x0 - 0.02, 1.05, 1.13, T.z1 - 0.24, T.z1 + 0.04, C, B);
  mdBox(H.x1 + 0.02, T.x1 - 0.2, 0, 1.05, T.z1 - 0.2, T.z1, S, B); mdBox(H.x1 + 0.02, T.x1 - 0.2, 1.05, 1.13, T.z1 - 0.24, T.z1 + 0.04, C, B);
  // the city edge: a low stone wall and coping, then a glass balustrade between steel posts, handrail below a seated eye (1.2)
  mdBox(T.x0 + 0.2, T.x1 - 0.2, 0, 0.42, T.z0, T.z0 + 0.2, S, B);
  mdBox(T.x0 + 0.2, T.x1 - 0.2, 0.42, 0.47, T.z0 - 0.03, T.z0 + 0.23, C, B);
  const gl = new THREE.PlaneGeometry(T.x1 - T.x0 - 0.4, 0.5); B.add(gl, MATS.mdRail, mtx((T.x0 + T.x1) / 2, 0.72, T.z0 + 0.1));
  const n = 9, x0 = T.x0 + 0.3, step = (T.x1 - T.x0 - 0.6) / n;
  for (let i = 0; i <= n; i++) mdBox(x0 + i * step - 0.025, x0 + i * step + 0.025, 0.47, 0.99, T.z0 + 0.07, T.z0 + 0.13, MATS.mdMetal, B);
  mdBox(T.x0 + 0.2, T.x1 - 0.2, 0.97, 1.0, T.z0 + 0.06, T.z0 + 0.14, MATS.mdMetal, B);
  // the stair housing: plaster block on a stone plinth, a roof slab with an overhang that sits ON the walls, a panelled door in a stone frame
  const hx0 = H.x0, hx1 = H.x1, hz0 = H.z0, hz1 = H.z1, hT = 2.7;
  mdBox(hx0, hx1, 0, hT, hz0, hz1, P, B);
  // the plinth stops either side of the doorway (it used to run across it and hide the door's lower half)
  mdBox(hx0 - 0.05, -0.45 - 0.08, 0, 0.45, hz0 - 0.05, hz1, S, B);
  mdBox(0.45 + 0.08, hx1 + 0.05, 0, 0.45, hz0 - 0.05, hz1, S, B);
  mdBox(hx0 - 0.1, hx1 + 0.1, hT, hT + 0.1, hz0 - 0.12, hz1 + 0.04, C, B);                  // cornice/slab directly on the walls
  mdBox(hx0 - 0.02, hx1 + 0.02, hT + 0.1, hT + 0.2, hz0 - 0.02, hz1 + 0.02, S, B);          // low upstand
  // the door: stone jambs and lintel, a leaf set in the opening, six raised panels, a brass handle
  const dx0 = -0.45, dx1 = 0.45, fz = hz0 - 0.05;
  mdBox(dx0 - 0.12, dx0, 0.0, 2.15, fz - 0.03, hz0 + 0.1, S, B);
  mdBox(dx1, dx1 + 0.12, 0.0, 2.15, fz - 0.03, hz0 + 0.1, S, B);
  mdBox(dx0 - 0.14, dx1 + 0.14, 2.15, 2.3, fz - 0.04, hz0 + 0.1, S, B);
  mdBox(dx0, dx1, 0.1, 2.15, hz0 - 0.01, hz0 + 0.1, MATS.mdDoor, B);
  for (const py of [0.15, 0.78, 1.42]) for (const sx of [-1, 1]) mdBox(sx > 0 ? 0.06 : -0.38, sx > 0 ? 0.38 : -0.06, py + 0.1, py + (py > 1.4 ? 0.58 : 0.5), hz0 - 0.03, hz0 - 0.005, MATS.mdWood, B);
  mdBox(0.28, 0.36, 1.0, 1.1, hz0 - 0.1, hz0 - 0.03, MATS.mdBronze, B);
  mdBox(dx0 - 0.4, dx1 + 0.4, 0, 0.1, fz - 0.45, hz0 + 0.1, S, B);                          // doorstep on the floor
  mdBox(-0.36, 0.36, 0.1, 0.115, fz - 0.4, fz - 0.02, MATS.mdRug, B);                        // doormat resting on the step
  // a louvred vent: frame, dark backing, slats between its jambs
  const vx0 = 0.8, vx1 = 1.4, vy0 = 1.35, vy1 = 1.95;
  mdBox(vx0 - 0.05, vx1 + 0.05, vy0 - 0.05, vy1 + 0.05, hz0 - 0.05, hz0 + 0.05, S, B);
  mdBox(vx0, vx1, vy0, vy1, hz0 - 0.03, hz0 + 0.05, MATS.mdMetal, B);
  for (let i = 0; i < 9; i++) mdBox(vx0 + 0.02, vx1 - 0.02, vy0 + 0.04 + i * 0.062, vy0 + 0.07 + i * 0.062, hz0 - 0.045, hz0 - 0.005, MATS.mdShutter, B);
  // a downpipe fixed to the wall by two brackets, a meter box
  B.add(cylG(0.035, 0.035, hT, 10), MATS.mdMetal, mtx(hx1 - 0.2, hT / 2, hz0 - 0.04));
  for (const yy of [0.6, 1.9]) mdBox(hx1 - 0.23, hx1 - 0.17, yy, yy + 0.04, hz0 - 0.07, hz0, MATS.mdMetal, B);
  mdBox(-1.2, -0.75, 0.6, 1.1, hz0 - 0.06, hz0, MATS.mdMetal, B);
  // wall lamp: a bracket from the wall holding a glass globe
  mdBox(-0.98, -0.94, 1.95, 2.15, hz0 - 0.1, hz0 - 0.02, MATS.mdMetal, B);
  B.add(new THREE.SphereGeometry(0.08, 14, 10), MATS.mdBulb, mtx(-0.96, 2.05, hz0 - 0.18));
  halo(-0.96, 2.05, hz0 - 0.18, 0.5, [1, 0.78, 0.42], 2);
  // a roof hatch and an aerial mast standing on the roof slab
  mdBox(-0.6, 0.6, hT + 0.2, hT + 0.34, hz0 + 0.5, hz0 + 1.4, MATS.mdZinc, B);
  mdSeg(B, [1.0, hT + 0.2, hz0 + 1.1], [1.0, hT + 1.4, hz0 + 1.1], 0.012, MATS.mdMetal, 5);
  mdBox(0.78, 1.22, hT + 1.18, hT + 1.2, hz0 + 1.09, hz0 + 1.11, MATS.mdMetal, B);
  colRect((hx0 + hx1) / 2, (hz0 + hz1) / 2, (hx1 - hx0) / 2, (hz1 - hz0) / 2, 0, 'housing');
}

function mdBuild() {
  if (MD.built) return;
  MD.built = true;
  mdLiteFacades(); mdMats2();
  const B = SB, T = MD.TER;
  mdShell(B);
  mdDiningSet(B); mdLivingSet(B); mdCornerSet(B);
  mdDaybed(B, MD.daybed[0], MD.daybed[1]);
  mdParasol(B, 6.4, -0.7);
  mdCart(B, -1.5, 2.15, 0.35);
  for (const [px, pz] of [[T.x0 + 0.5, T.z0 + 0.5], [T.x1 - 0.5, T.z0 + 0.5]]) mdPostPlanter(B, px, pz);
  mdFestoon(B, [T.x0 + 0.5, 3.5, T.z0 + 0.5], [T.x1 - 0.5, 3.5, T.z0 + 0.5], 0.7);
  mdTrough(B, T.x0 + 0.6, -1.0, 2.6, true, 40);
  mdTrough(B, T.x1 - 0.6, -5.2, 2.2, true, 70);
  mdPot(B, 7.9, -4.2, 'olive', 1.2, 0.52, 2);
  mdPot(B, -7.9, -1.0, 'citrus', 1.05, 0.46, 5);
  mdPot(B, -7.8, 2.6, 'box', 0.65, 0.36, 3);
  mdPot(B, 2.4, -6.3, 'lavender', 0.5, 0.26, 7);
  mdPot(B, -2.2, -6.3, 'rosemary', 0.55, 0.28, 6);
  mdPot(B, 3.2, 3.6, 'lavender', 0.5, 0.26, 9);
  mdHeater(B, 8.3, -3.0); mdHeater(B, -8.3, -3.4);
  mdLantern(B, -8.3, 0.9); mdLantern(B, 8.4, 3.6); mdLantern(B, 4.4, 4.7);
}
