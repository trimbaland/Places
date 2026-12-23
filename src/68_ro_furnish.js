// ===================== 68 EXETER ROUGEMONT: FURNITURE (headboard and the yarn mural, the bed, bedside tables and reading lamps, the tub chair, the desk and its chair, the TV wall, the wardrobe) =====================
// a fabric tube along points (metric UVs so the bouclé keeps its scale)
function roTubeG(pts, r, seg, closed) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), !!closed), g = new THREE.TubeGeometry(c, seg || 40, r, 10, !!closed), uv = g.attributes.uv, L = c.getLength();
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L, uv.getY(i) * TAU * r); g.userData.metric = true; return g; }
// a puffed pillow standing up: t thick along x, h tall, w wide along z; thinner towards its edges
function roPillowG(t, h, w) { const g = new THREE.BoxGeometry(t, h, w, 2, 10, 12), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const fy = 2 * p.getY(i) / h, fz = 2 * p.getZ(i) / w, puff = Math.max(0, (1 - fy ** 4) * (1 - fz ** 4)); p.setX(i, p.getX(i) * (0.25 + 0.75 * puff)); p.setY(i, p.getY(i) * (1 - 0.06 * fz * fz)); p.setZ(i, p.getZ(i) * (1 - 0.05 * fy * fy)); }
  g.computeVertexNormals(); return roUV(g); }
// ---------- the headboard wall: the upholstered panel, the pale lilac wall and the purple yarn running off its ball ----------
function roHeadWall() {
  const M = MATS, Wh = kitWall('x', RO.W, -1), X = RO.W;
  roBox(X - 0.06, X - 0.002, 0.3, 1.3, 0.05, 3.02, M.roHead); roBox(X - 0.066, X - 0.06, 0.31, 1.29, 0.06, 3.01, M.roHead);
  // the mural: Ollie's yarn tile, 1.56 m square, its left edge cut by the corner as in the photo
  { const S = 1.56, z0 = -0.12, y0 = 1.32, za = 0, zb = z0 + S; SB.add(planeUV(zb - za, S, [(za - z0) / S, 0, 1, 1]), M.roMural, kitWM(Wh, (za + zb) / 2, y0 + S / 2, 0.004)); }
  // the strand leaves the tile's right edge at 1.874 m and drops to run along just above the panel to the far corner
  { const pts = []; for (let z = 1.2; z <= 3.93; z += 0.06) { const t = clamp((z - 1.36) / 1.15, 0, 1), y = 1.874 + (1.355 - 1.874) * (0.5 - 0.5 * Math.cos(PI * t)) + 0.003 * Math.sin(z * 9); pts.push([X - 0.0075, y, z]); }
    SB.add(roTubeG(pts, 0.0055, 160), M.roStrand, null); }
}
// ---------- the bed: charcoal divan, white duvet and pillows, the paisley runner across the foot ----------
function roBed() {
  const M = MATS, B = RO.bed, xc = (B.x0 + B.x1) / 2, zc = (B.z0 + B.z1) / 2, L = B.x1 - B.x0, Wd = B.z1 - B.z0;
  roBox(B.x0 + 0.1, B.x1 - 0.06, 0, 0.07, B.z0 + 0.08, B.z1 - 0.08, M.roMatte);
  SB.add(roRB(L, 0.33, Wd, 0.03), M.roBase, mtx(xc, 0.235, zc)); SB.add(roRB(L - 0.02, 0.2, Wd - 0.02, 0.05, 3), M.roLinenS, mtx(xc, 0.5, zc));
  // duvet: the top, its fall over both sides and the foot, a turned-down band by the pillows
  const dx0 = B.x0 - 0.04, dx1 = 3.02, dl = dx1 - dx0, dxc = (dx0 + dx1) / 2;
  SB.add(roRB(dl, 0.09, Wd + 0.1, 0.04, 3), M.roLinen, mtx(dxc, 0.645, zc));
  for (const s of [-1, 1]) SB.add(roRB(dl, 0.3, 0.05, 0.02), M.roLinen, mtx(dxc, 0.5, zc + s * (Wd / 2 + 0.03)));
  SB.add(roRB(0.05, 0.3, Wd + 0.1, 0.02), M.roLinen, mtx(dx0 - 0.005, 0.5, zc)); SB.add(roRB(0.3, 0.035, Wd + 0.1, 0.015, 2), M.roLinen, mtx(dx1 - 0.16, 0.703, zc));
  // pillows: two leaning on the headboard, two in front
  for (const z of [zc - 0.37, zc + 0.37]) { SB.add(roPillowG(0.2, 0.5, 0.7), M.roLinen, mtx(3.2, 0.88, z, 0, 0, -0.32)); SB.add(roPillowG(0.18, 0.44, 0.68), M.roLinenS, mtx(3.03, 0.83, z, 0, 0, -0.42)); }
  // turn-down (v67): the duvet's corner folded back on the window side, two chocolates and a card on the pillow, slippers on a mat
  { const T = new Builder(); { const cx = dx1 - 0.32, cz = B.z0 - 0.05; kitFold(T, M.roLinenS, [cx - 0.55, cz], [cx, cz + 0.55], [cx - 0.55, cz + 0.55], 0.69, 0.02); }
    for (const dz of [-0.03, 0.03]) T.add(boxG(0.035, 0.012, 0.035), M.roMatte, mtx(3.0, 0.93, zc - 0.37 + dz, 0, 0.3, -0.42)); T.add(boxG(0.06, 0.003, 0.09), M.roLinenS, mtx(3.0, 0.93, zc + 0.37, 0, 0.15, -0.42));
    T.add(boxG(0.3, 0.006, 0.42), M.roLinen, mtx(2.3, 0.003, B.z1 + 0.32)); for (const dz of [-0.07, 0.07]) T.add(roRB(0.26, 0.04, 0.1, 0.018, 2), M.roLinenS, mtx(2.3, 0.026, B.z1 + 0.32 + dz));
    const g = new THREE.Group(); g.name = 'roTurnDown'; T.build(g, 'roTD'); scene.add(g); RO.tdG = g; }
  // the paisley runner, straight across the foot and down both sides
  { const r0 = 1.62, r1 = 2.12; roBox(r0, r1, 0.69, 0.702, B.z0 - 0.06, B.z1 + 0.06, M.roPais); for (const s of [-1, 1]) { const z = zc + s * (Wd / 2 + 0.064); roBox(r0, r1, 0.36, 0.7, z - 0.004, z + 0.004, M.roPais); } }
  // the collider covers the foot of the bed only, so the sitting-up seat by the pillows is clear
  colRect((B.x0 - 0.03 + 2.62) / 2, zc, (2.62 - B.x0 + 0.03) / 2, Wd / 2 + 0.06, 0, 'bed'); for (const s of [-1, 1]) colRect((2.62 + B.x1) / 2, zc + s * (Wd / 2 - 0.05), (B.x1 - 2.62) / 2, 0.11, 0, 'bed'); aoBlob(xc, zc, L / 2 + 0.1, Wd / 2 + 0.12, 0.45);
}
// ---------- bedside tables and the swing-arm reading lamps on the panel ----------
function roBedside() {
  const M = MATS, X = RO.W;
  for (const [z, side] of [[0.52, 'L'], [2.68, 'R']]) { const x = 3.1;
    roCyl(x, z, 0.535, 0.555, 0.21, 0.21, M.roTop, 44); roCyl(x, z, 0.533, 0.537, 0.205, 0.205, M.roBlack, 44, true); roCyl(x, z, 0.015, 0.535, 0.016, 0.016, M.roBlack, 12); roCyl(x, z, 0, 0.015, 0.15, 0.15, M.roBlack, 36);
    colCirc(x, z, 0.23, 'side'); aoBlob(x, z, 0.24, 0.24, 0.3);
    // lamp: wall plate on the panel, chrome arm, a tapered cream drum shade
    const y = 1.29, xs = 3.08; roLeg(SB, M.roChrome, [X - 0.066, 1.18, z], [X - 0.086, 1.18, z], 0.045, 0.045, 24); roLeg(SB, M.roChrome, [X - 0.086, 1.18, z], [X - 0.13, y + 0.02, z], 0.008, 0.008, 8);
    roLeg(SB, M.roChrome, [X - 0.13, y + 0.02, z], [xs, y + 0.02, z], 0.007, 0.007, 8); roCyl(xs, z, y - 0.01, y + 0.025, 0.006, 0.006, M.roChrome, 8);
    roCyl(xs, z, y - 0.17, y, 0.075, 0.105, M.roShade, 36, true); roCyl(xs, z, y - 0.003, y + 0.003, 0.076, 0.076, M.roChrome, 36, true); SB.add(ellG(0.025, 0.03, 0.025, 12, 8), M.roBulb, mtx(xs, y - 0.06, z));
    PL['roLamp' + side] = [xs, y - 0.12, z]; halo(xs, y - 0.1, z, 0.45, [1, 0.74, 0.44], 3); pool(x, z, 0.9, 0.5, 3); hitBox('Lamp', xs, y - 0.08, z, 0.28, 0.28, 0.28, 'barlamps'); }
  // a bottle of water and a glass on the window side, the remote on the other
  roCyl(3.05, 0.46, 0.555, 0.78, 0.032, 0.032, M.roBottle, 16); roCyl(3.05, 0.46, 0.78, 0.8, 0.014, 0.014, M.roPlug, 10); roCyl(3.17, 0.58, 0.555, 0.655, 0.03, 0.026, M.roBottle, 16);
  roBox(3.06, 3.11, 0.555, 0.573, 2.6, 2.77, M.roBlack);
}
// ---------- the tub chair in the corner (navy-aubergine bouclé) ----------
function roTubChair(x, z, ry) {
  const M = MATS, U = M.roBoucle, P = kitP(SB, x, 0, z, ry), t0 = PI - 1.95, tl = 3.9, rr = 0.34, top = 0.76;
  for (const [lx, lz] of [[-0.2, 0.2], [0.2, 0.2], [-0.2, -0.2], [0.2, -0.2]]) P(cylG(0.011, 0.018, 0.22, 10), M.roBlack, lx, 0.11, lz);
  P(cylG(0.35, 0.33, 0.14, 44), U, 0, 0.29, 0); P(cylG(0.35, 0.35, 0.004, 44), M.roMatte, 0, 0.22, 0);
  P(roArcG(0.385, 0.365, top - 0.3, t0, tl, 44), U, 0, (top + 0.3) / 2, 0); P(roFlip(roArcG(0.3, 0.3, top - 0.36, t0, tl, 44)), U, 0, (top + 0.36) / 2, 0);
  { const pts = []; for (let k = 0; k <= 24; k++) { const t = t0 + tl * k / 24; pts.push([rr * Math.sin(t), top, rr * Math.cos(t)]); } P(roTubeG(pts, 0.045, 60), U, 0, 0, 0); }
  for (const t of [t0, t0 + tl]) { P(cylG(0.045, 0.045, top - 0.3, 14), U, rr * Math.sin(t), (top + 0.3) / 2, rr * Math.cos(t)); P(roUV(ellG(0.045, 0.045, 0.045, 14, 10)), U, rr * Math.sin(t), top, rr * Math.cos(t)); }
  P(cylG(0.31, 0.31, 0.1, 44), U, 0, 0.41, 0.02); P(roUV(ellG(0.31, 0.035, 0.31, 32, 8)), U, 0, 0.46, 0.02);
  P(roRB(0.42, 0.3, 0.13, 0.06, 3), U, 0, 0.6, -0.2, -0.22);
  colCirc(x, z, 0.4, 'chair'); aoBlob(x, z, 0.42, 0.42, 0.5);
}
// ---------- the desk (pale oak, splayed legs, the yellow-lined drawer), its chair, mirror, lamp, phone and tea tray ----------
function roDesk() {
  const M = MATS, O = M.roOak, z0 = 0.12, z1 = 1.32, d = 0.5, ty = 0.752;
  roBox(0, d, ty - 0.025, ty, z0, z1, O); roBox(0.04, d - 0.06, 0.64, ty - 0.025, 0.32, 1.12, O);
  for (const z of [0.318, 1.122]) roBox(0.05, d - 0.07, 0.645, ty - 0.03, z - 0.002, z + 0.002, M.roYellow);
  roBox(d - 0.061, d - 0.058, 0.69, 0.692, 0.34, 1.1, M.roMatte); roBox(d - 0.064, d - 0.058, 0.645, 0.652, 0.62, 0.82, M.roMatte);
  for (const [x, z, fx, fz] of [[0.08, 0.2, -0.03, -0.05], [d - 0.08, 0.2, 0.05, -0.05], [0.08, 1.24, -0.03, 0.05], [d - 0.08, 1.24, 0.05, 0.05]]) roLeg(SB, O, [x, ty - 0.025, z], [x + fx, 0, z + fz], 0.021, 0.013);
  colRect(d / 2, (z0 + z1) / 2, d / 2 + 0.02, (z1 - z0) / 2 + 0.02, 0, 'desk'); aoBlob(d / 2, (z0 + z1) / 2, 0.35, 0.7, 0.3);
  // mirror above the desk
  roBox(0, 0.025, 1.08, 1.98, 0.42, 1.02, O); kitWallRect(SB, kitWall('x', 0.025, 1), 0.445, 0.995, 1.105, 1.955, M.roMirrorD, 0.001);
  // the table lamp at the TV end, the phone beside it
  kitLamp(SB, 0.2, ty, 1.16, 'roDesk', 1, 0.72, { base: M.roPorc, shade: M.roShade, trim: M.roChrome, bulb: M.roBulb });
  roBox(0.2, 0.36, ty, ty + 0.035, 0.86, 1.0, M.roBlack); SB.add(roRB(0.05, 0.035, 0.19, 0.015), M.roBlack, mtx(0.24, ty + 0.05, 0.93)); roBox(0.3, 0.355, ty + 0.035, ty + 0.037, 0.88, 0.98, M.roMatte);
  // the hospitality tray: kettle, two cups and saucers, a pot of sachets
  { const ty2 = ty + 0.012; roBox(0.06, 0.42, ty, ty2, 0.2, 0.64, M.roTray);
    SB.add(latheG([[0, 0], [0.082, 0], [0.088, 0.02], [0.085, 0.12], [0.07, 0.19], [0.05, 0.21], [0, 0.215]], 28), M.roKettle, mtx(0.17, ty2, 0.32)); roCyl(0.17, 0.32, ty2, ty2 + 0.012, 0.09, 0.09, M.roBlack, 28);
    roLeg(SB, M.roKettle, [0.17, ty2 + 0.06, 0.4], [0.17, ty2 + 0.2, 0.39], 0.014, 0.014, 8); roLeg(SB, M.roKettle, [0.17, ty2 + 0.2, 0.39], [0.17, ty2 + 0.2, 0.33], 0.014, 0.014, 8); roLeg(SB, M.roKettle, [0.17, ty2 + 0.15, 0.245], [0.17, ty2 + 0.2, 0.215], 0.02, 0.012, 10);
    if (photoHas('cup')) { photoCup(SB, 0.31, ty2, 0.43, 0.8); photoCup(SB, 0.31, ty2, 0.575, 1.4); }
    else for (const z of [0.46, 0.57]) { roCyl(0.32, z, ty2, ty2 + 0.008, 0.07, 0.065, M.roCup, 24); SB.add(latheG([[0, 0], [0.03, 0], [0.04, 0.02], [0.044, 0.07], [0.04, 0.07], [0.036, 0.022], [0, 0.012]], 24), M.roCup, mtx(0.32, ty2 + 0.008, z)); }
    roCyl(0.12, 0.56, ty2, ty2 + 0.09, 0.045, 0.04, M.roPorc, 20); for (let k = 0; k < 5; k++) roBox(0.1 + (k % 3) * 0.012, 0.11 + (k % 3) * 0.012, ty2 + 0.07, ty2 + 0.13, 0.535 + k * 0.01, 0.545 + k * 0.01, k % 2 ? M.roSachet : M.roGreen); }
  // the desk chair: a navy upholstered shell on black tapered legs, pulled up to the desk. It's its own group (RO.dchair) so a photoshoot setup can move it (70)
  { const CB = new Builder(), P = kitP(CB, 0, 0, 0, 0), U = M.roBoucleN, t0 = PI - 1.25, tl = 2.5;
    for (const [lx, lz] of [[-0.19, 0.18], [0.19, 0.18], [-0.19, -0.18], [0.19, -0.18]]) P(cylG(0.011, 0.017, 0.43, 10), M.roBlack, lx * 1.05, 0.215, lz * 1.05);
    P(roRB(0.47, 0.075, 0.45, 0.035, 3), U, 0, 0.46, 0.02);
    P(roArcG(0.28, 0.27, 0.32, t0, tl, 32), U, 0, 0.67, 0.04); P(roFlip(roArcG(0.25, 0.24, 0.3, t0, tl, 32)), U, 0, 0.67, 0.04);
    const pts = []; for (let k = 0; k <= 16; k++) { const t = t0 + tl * k / 16; pts.push([0.265 * Math.sin(t), 0.83, 0.04 + 0.265 * Math.cos(t)]); } P(roTubeG(pts, 0.02, 40), U, 0, 0, 0);
    for (const t of [t0, t0 + tl]) P(cylG(0.02, 0.02, 0.32, 10), U, 0.265 * Math.sin(t), 0.67, 0.04 + 0.265 * Math.cos(t));
    RO.dchair = new THREE.Group(); CB.build(RO.dchair, 'dchair'); RO.dchairHome = [0.7, 0.76, -PI / 2 + 0.22]; roChairAt(RO.dchairHome); scene.add(RO.dchair); colCirc(0.68, 0.76, 0.2, 'dchair'); }
}
// ---------- the TV wall: an upholstered panel behind a 43-inch screen ----------
function roTvWall() {
  const M = MATS, zc = 2.1, yc = 1.45;
  roBox(0, 0.035, 0.86, 2.16, 1.45, 2.75, M.roPanel);
  roBox(0.05, 0.085, yc - 0.285, yc + 0.285, zc - 0.485, zc + 0.485, M.roTv); SB.add(planeUV(0.95, 0.55, [0, 0, 1, 1]), M.roScreen, kitWM(kitWall('x', 0.085, 1), zc, yc, 0.0012));
  roBox(0.085, 0.087, yc - 0.284, yc - 0.276, zc + 0.43, zc + 0.44, M.roLed);
  hitBox('TV', 0.07, yc, zc, 0.12, 0.62, 1.0, 'roTv');
}
// ---------- the wardrobe in the corridor ----------
function roWardrobe() {
  const M = MATS, x0 = 2.85, z0 = 4.35, z1 = 5.55, X = RO.W;
  roBox(x0, X, 0.06, 2.2, z0, z1, M.roOak); roBox(x0 + 0.03, X, 0, 0.06, z0 + 0.02, z1 - 0.02, M.roMatte);
  roBox(x0 - 0.004, x0, 0.08, 2.18, 4.948, 4.952, M.roMatte); for (const z of [4.9, 5.0]) roBox(x0 - 0.03, x0 - 0.012, 0.95, 1.35, z - 0.008, z + 0.008, M.roSteel);
  for (const z of [4.9, 5.0]) for (const y of [0.96, 1.34]) roBox(x0 - 0.016, x0, y - 0.006, y + 0.006, z - 0.006, z + 0.006, M.roSteel);
  colRect((x0 + X) / 2, (z0 + z1) / 2, (X - x0) / 2, (z1 - z0) / 2, 0, 'wardrobe');
}
function roChairAt(a) { if (!RO.dchair) return; RO.dchair.position.set(a[0], 0, a[1]); RO.dchair.rotation.y = a[2]; RO.dchair.updateMatrixWorld(true); }
function roFurnish() { roHeadWall(); roBed(); roBedside(); roTubChair(2.92, 3.38, Math.atan2(-0.55, -0.83)); roDesk(); roTvWall(); roWardrobe(); }
