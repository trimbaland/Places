// ===================== 46 COUNTRY HOUSE: WALLS, WINDOWS, DOORS, CEILING, THE FIREPLACE AND THE CHANDELIER =====================
const DR_DADO = 0.98, DR_CORN = 3.42, DR_WIN = { s0: 0.55, s1: 3.25, w: 1.5, rd: 0.42 }, DR_DOOR = { zc: 1.6, w: 1.6, h: 2.75 };
// raised panel mouldings on the dado (thin cream beads)
function drDadoPanels(B, W, a0, a1) { const n = Math.max(1, Math.round((a1 - a0) / 1.15)), w = (a1 - a0) / n;
  for (let k = 0; k < n; k++) { const b0 = a0 + k * w + 0.12, b1 = a0 + (k + 1) * w - 0.12, m = (b0 + b1) / 2; if (b1 - b0 < 0.2) continue;
    for (const y of [0.34, 0.84]) drWallBox(B, W, m, y, b1 - b0, 0.025, 0.012, MATS.drCreamD); for (const b of [b0, b1]) drWallBox(B, W, b, 0.59, 0.025, 0.5, 0.012, MATS.drCreamD); } }
function drWallRun(B, W, a0, a1, y0, y1) {   // damask above the dado rail, painted panelling below, as far as each band reaches
  if (y1 > DR_DADO) drWallRect(B, W, a0, a1, Math.max(y0, DR_DADO), Math.min(y1, DR_CORN), MATS.drDamask);
  if (y0 < DR_DADO) drWallRect(B, W, a0, a1, y0, Math.min(y1, DR_DADO), MATS.drCream);
}
function drSkirt(B, W, a0, a1) { const m = (a0 + a1) / 2, w = a1 - a0; drWallBox(B, W, m, 0.11, w, 0.22, 0.026, MATS.drCream); drWallBox(B, W, m, 0.225, w, 0.025, 0.034, MATS.drCreamD); drWallBox(B, W, m, DR_DADO, w, 0.055, 0.04, MATS.drCream); drWallBox(B, W, m, DR_DADO - 0.04, w, 0.02, 0.028, MATS.drCreamD); drDadoPanels(B, W, a0, a1); }
function drRoom() {
  const B = SB, fx = DR.fx, FW = DR.FW, FH = DR.FH, C = DR_CORN, H = 3.8, W = DR_WIN, D = DR_DOOR;
  { const g = planeM(9, 7); g.rotateX(-PI / 2); B.add(g, MATS.drParquet, mtx(0, 0, 0)); }
  // the Persian rug under the fireside chairs, fringed at both ends
  { const g = planeUV(4.6, 3.2, [0, 0, 1, 1]); g.rotateX(-PI / 2); B.add(g, MATS.drRug, mtx(0.5, 0.005, -0.95));
    for (const s of [-1, 1]) { const g2 = new THREE.PlaneGeometry(3.2, 0.09), uv = g2.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 16); g2.rotateX(-PI / 2); g2.rotateY(PI / 2); B.add(g2, MATS.drFringe, mtx(0.5 + s * 2.345, 0.004, -0.95, 0, s > 0 ? PI : 0, 0)); }
    aoBlob(0.5, -0.95, 2.3, 1.6, 0.08); }
  // walls
  drWallRun(B, DR_WN, -4.5, DR.oL - 0.06, 0, C); drWallRun(B, DR_WN, DR.oR + 0.06, 4.5, 0, C); drWallRect(B, DR_WN, fx - FW / 2, fx + FW / 2, FH - 0.02, C, MATS.drDamask);
  drSkirt(B, DR_WN, -4.5, fx - FW / 2 - 0.03); drSkirt(B, DR_WN, fx + FW / 2 + 0.03, 4.5);
  drWallRun(B, DR_WS, -4.5, 4.5, 0, C); drSkirt(B, DR_WS, -4.5, 4.5);
  { const z0 = D.zc - D.w / 2, z1 = D.zc + D.w / 2; drWallRun(B, DR_WE, -3.5, z0 - 0.16, 0, C); drWallRun(B, DR_WE, z1 + 0.16, 3.5, 0, C); drWallRect(B, DR_WE, z0 - 0.16, z1 + 0.16, D.h + 0.16, C, MATS.drDamask); drSkirt(B, DR_WE, -3.5, z0 - 0.18); drSkirt(B, DR_WE, z1 + 0.18, 3.5); }
  { let a = -3.5; for (const zc of DR.wins) { const z0 = zc - W.w / 2, z1 = zc + W.w / 2; drWallRun(B, DR_WW, a, z0, 0, C); drWallRect(B, DR_WW, z0, z1, W.s1, C, MATS.drDamask); drWallRect(B, DR_WW, z0, z1, 0, W.s0, MATS.drCream); a = z1; } drWallRun(B, DR_WW, a, 3.5, 0, C);
    a = -3.5; for (const zc of DR.wins) { const z0 = zc - W.w / 2; drSkirt(B, DR_WW, a, z0 - 0.02); a = zc + W.w / 2 + 0.02; } drSkirt(B, DR_WW, a, 3.5);
    for (const zc of DR.wins) { const m = zc; drWallBox(B, DR_WW, m, 0.11, W.w, 0.22, 0.026, MATS.drCream); drWallBox(B, DR_WW, m, 0.225, W.w, 0.025, 0.034, MATS.drCreamD); } }
  // gilt panel mouldings on the silk
  const gp = [[DR_WN, -4.3, -1.0, 1.18, 3.24], [DR_WN, 2.0, 4.3, 1.18, 3.24], [DR_WN, fx - 0.95, fx + 0.95, 1.98, 3.3], [DR_WS, -4.3, -3.15, 1.18, 3.24], [DR_WS, -3.05, -1.35, 1.18, 3.24], [DR_WS, -1.0, 1.0, 1.18, 3.24], [DR_WS, 2.95, 4.3, 1.18, 3.24], [DR_WE, -3.3, 0.38, 1.18, 3.24], [DR_WE, 2.62, 3.3, 1.18, 3.24]];
  for (const [Wl, a0, a1, y0, y1] of gp) drGiltRect(B, Wl, a0, a1, y0, y1, 0.04);
  // cornice: a cove of carved plaster along the top of every wall, with a gilt line under it
  for (const [Wl, a0, a1] of [[DR_WN, -4.5, 4.5], [DR_WS, -4.5, 4.5], [DR_WW, -3.5, 3.5], [DR_WE, -3.5, 3.5]]) { const am = (a0 + a1) / 2, L = a1 - a0, hh = Math.hypot(0.38, 0.26), ang = Math.atan2(0.26, 0.38);
    B.add(drStripG(L, hh, hh * 1.83), MATS.drCornice, drWM(Wl, am, C + 0.19, 0.13).multiply(mtx(0, 0, 0, ang, 0, 0)));
    B.add(drStripG(L, 0.03, 0.03 * 2.72), MATS.drGilt, drWM(Wl, am, C - 0.018, 0.004)); drWallBox(B, Wl, am, C - 0.004, L, 0.012, 0.02, MATS.drIvory); }
  // ceiling, plaster ribs and the ceiling rose
  { const g = new THREE.PlaneGeometry(9, 7); g.rotateX(PI / 2); B.add(g, MATS.drIvory, mtx(0, H, 0));
    for (const [w, d, x, z] of [[7.6, 0.08, 0, -2.85], [7.6, 0.08, 0, 2.85], [0.08, 5.78, -3.8, 0], [0.08, 5.78, 3.8, 0]]) addBox(B, MATS.drIvory, w, 0.03, d, x, H - 0.015, z);
    B.add(new THREE.TorusGeometry(1.05, 0.03, 6, 64), MATS.drIvory, mtx(0, H - 0.01, 0, PI / 2, 0, 0));
    if (DR.img.rose) { const g2 = new THREE.PlaneGeometry(0.95, 0.95); g2.rotateX(PI / 2); B.add(g2, MATS.drRose, mtx(0, H - 0.004, 0)); } }
  drWindows(); drDoors(); drChandelier(); drSconces();
  cover(-4.5, -3.5, 4.5, 3.5, () => H - 0.05, 0.3);
}
// ---------- the tall sash windows on the west wall, with velvet curtains and pelmets ----------
function drWindows() {
  const B = SB, W = DR_WIN, xw = -4.5, xr = xw - W.rd, xs = xw - 0.3, bar = MATS.drSash || MATS.drCream, hS = (W.s1 - W.s0) / 2;
  for (const zc of DR.wins) {
    const z0 = zc - W.w / 2, z1 = zc + W.w / 2;
    for (const zz of [z0, z1]) B.add(new THREE.PlaneGeometry(W.rd, W.s1 - W.s0), MATS.drCream, mtx(xw - W.rd / 2, (W.s0 + W.s1) / 2, zz, 0, zz === z0 ? 0 : PI, 0));
    { const g = new THREE.PlaneGeometry(W.rd, W.w); g.rotateX(PI / 2); B.add(g, MATS.drCream, mtx(xw - W.rd / 2, W.s1, zc)); }
    addBox(B, MATS.drCream, W.rd + 0.07, 0.04, W.w + 0.08, xw - W.rd / 2 + 0.035, W.s0 - 0.02, zc);
    // folded shutters in the reveals: raised panels
    for (const zz of [z0, z1]) { const sz = zz === z0 ? 1 : -1; for (const [y0, y1] of [[W.s0 + 0.08, W.s0 + 1.05], [W.s0 + 1.18, W.s1 - 0.1]]) { addBox(B, MATS.drCreamD, 0.22, y1 - y0, 0.012, xw - 0.13, (y0 + y1) / 2, zz + sz * 0.008); } }
    // sash frames and glazing bars (nine over nine)
    for (const yy of [W.s0 + 0.03, W.s1 - 0.03]) addBox(B, bar, 0.07, 0.06, W.w, xs, yy, zc);
    for (const zz of [z0 + 0.03, z1 - 0.03]) addBox(B, bar, 0.07, W.s1 - W.s0, 0.06, xs, (W.s0 + W.s1) / 2, zz);
    addBox(B, bar, 0.06, 0.05, W.w, xs + 0.012, W.s0 + hS, zc);
    // v36: moulded glazing bars (lamb's tongue towards the room) instead of plain sticks
    const hb = drBarG(W.w - 0.06, false), vb = drBarG(hS - 0.04, true);
    for (let s = 0; s < 2; s++) { const y0 = W.s0 + s * hS, xb = xs + (s ? -0.018 : 0.018);
      for (let k = 1; k < 3; k++) { B.add(hb, bar, mtx(xb, y0 + k * hS / 3, zc)); B.add(vb, bar, mtx(xb, y0 + hS / 2, z0 + k * W.w / 3)); } }
    { const g = new THREE.PlaneGeometry(W.w - 0.06, W.s1 - W.s0 - 0.06); B.add(g, MATS.drGlass, mtx(xs, (W.s0 + W.s1) / 2, zc, 0, PI / 2, 0)); }
    if (MATS.drFrost) B.add(drFrostG(xs + 0.004, z0, z1, W.s0, W.s1, hS), MATS.drFrost, null);
    // the outside sill in weathered limestone, with a soft ridge of snow on it
    addBox(B, MATS.drLimeS || MATS.drStone, 0.2, 0.06, W.w + 0.1, xr - 0.08, W.s0 - 0.08, zc);
    if (MATS.drSnowG) B.add(drLumpBox(0.18, 0.035, W.w, { r: 0.015, lump: 0.008, cush: 0.03, step: 0.04, seed: zc * 9 }), MATS.drSnowG, mtx(xr - 0.08, W.s0 - 0.052, zc)); else addBox(B, MATS.drPlainSnow, 0.17, 0.035, W.w, xr - 0.08, W.s0 - 0.035, zc);
    // curtains, tied back with gold cords
    for (const sd of [-1, 1]) { const cz0 = zc + sd * (W.w / 2 + 0.1), sx = 9, sy = 26, g = new THREE.PlaneGeometry(1, 1, sx, sy), p = g.attributes.position, uv = g.attributes.uv, Y1 = 3.34, tieY = 1.05;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5, y = v * Y1, tie = Math.exp(-Math.pow((y - tieY) / 0.2, 2));
        const wd = y > tieY ? lerp(0.24, 0.66, Math.pow(sstep(tieY, Y1, y), 0.6)) : lerp(0.24, 0.6, sstep(tieY, 0.05, y)), shift = sd * (y > tieY ? 0.1 * (1 - sstep(tieY, Y1, y)) : 0.1 * sstep(0, tieY, y) + 0.04);
        const zz = cz0 + (u - 0.5) * wd + shift, xx = xw + 0.075 + 0.032 * Math.sin(u * PI * 7 + sd) * (0.55 + 0.45 * (1 - tie)) + (y < 0.06 ? (0.06 - y) * 1.5 : 0);
        p.setXYZ(i, xx, Math.max(y - 0.0, 0.004), zz); uv.setXY(i, u * 1.1, y / 0.6); }
      g.computeVertexNormals(); B.add(g, MATS.drCurtain, null);
      const tz = cz0 + sd * 0.16; B.add(new THREE.TorusGeometry(0.07, 0.01, 6, 16), MATS.drGold, mtx(xw + 0.1, tieY, tz, 0, PI / 2, 0, 1, 0.6, 1)); B.add(cylG(0.014, 0.03, 0.15, 10), MATS.drGold, mtx(xw + 0.12, tieY - 0.12, tz)); B.add(new THREE.ConeGeometry(0.032, 0.09, 10), MATS.drGold, mtx(xw + 0.12, tieY - 0.23, tz, PI, 0, 0));
      B.add(latheG([[0, 0], [0.02, 0], [0.025, 0.012], [0, 0.03]], 10), MATS.drBrass, mtx(xw + 0.01, tieY, tz + sd * 0.05, 0, 0, -PI / 2)); }
    // pelmet with a gilt edge and a bullion fringe
    addBox(B, MATS.drVelB, 0.16, 0.3, W.w + 0.95, xw + 0.09, 3.48, zc); addBox(B, MATS.drGilt, 0.012, 0.035, W.w + 0.97, xw + 0.174, 3.35, zc);
    { const g = new THREE.PlaneGeometry(W.w + 0.95, 0.1), u2 = g.attributes.uv; for (let i = 0; i < u2.count; i++) u2.setX(i, u2.getX(i) * (W.w + 0.95) / 0.04); B.add(g, MATS.drFringeG, mtx(xw + 0.172, 3.28, zc, 0, PI / 2, 0)); }
    pool(xw + 1.2, zc, 1.5, 0.75, 2); hitBox('Window', xw - 0.25, 1.9, zc, 0.4, 2.6, W.w, 'window');
  }
}
// a glazing bar: a lamb's-tongue profile (22 mm at the glass, narrowing to a rounded nose towards the room, +x), along z, or along y if vert
function drBarG(len, vert) { const sh = new THREE.Shape(), P = [[-0.015, -0.011], [-0.004, -0.011], [0.0, -0.0095], [0.005, -0.0072], [0.0095, -0.0058], [0.0128, -0.0046], [0.015, -0.003], [0.015, 0.003], [0.0128, 0.0046], [0.0095, 0.0058], [0.005, 0.0072], [0.0, 0.0095], [-0.004, 0.011], [-0.015, 0.011]];
  sh.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) sh.lineTo(P[i][0], P[i][1]); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false, steps: 1 }); g.translate(0, 0, -len / 2); if (vert) g.rotateX(-PI / 2); return g; }
// frost on the inside of the panes: a quad of Ollie's frost growing in from a bottom corner of each pane, heavier on the lower panes
function drFrostG(x, z0, z1, s0, s1, hS) { const pos = [], uv = [], idx = []; let n = 0; const fr = [0.5, 0.32, 0.2, 0, 0, 0];
  for (let s = 0; s < 2; s++) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const za = Math.max(z0 + 0.06, z0 + c * (z1 - z0) / 3 + 0.011), zb = Math.min(z1 - 0.06, z0 + (c + 1) * (z1 - z0) / 3 - 0.011), y0 = s0 + s * hS, ya = Math.max(s0 + 0.06, y0 + r * hS / 3 + (r ? 0.011 : 0.025)), yb = Math.min(s1 - 0.06, y0 + (r + 1) * hS / 3 - (r < 2 ? 0.011 : 0.025));
    const f = fr[s * 3 + r] * rnd(0.85, 1.1), fw = (zb - za) * Math.min(1, f), fh = (yb - ya) * Math.min(1, f * rnd(0.8, 1.05)), left = rnd() < 0.5, zq0 = left ? zb - fw : za, zq1 = left ? zb : za + fw;
    // corners: 0 (z at the viewer's left side of the frost image, bottom), quad facing +x (the room)
    if (!f) continue; // the upper sash stays clear (its frost read as white trees against the sky); rnd() still runs so the room's RNG is unchanged
    const P = [[zq1, ya], [zq0, ya], [zq1, ya + fh], [zq0, ya + fh]], U = left ? [[0, 0], [1, 0], [0, 1], [1, 1]] : [[1, 0], [0, 0], [1, 1], [0, 1]];
    for (let i = 0; i < 4; i++) { pos.push(x, P[i][1], P[i][0]); uv.push(U[i][0], U[i][1]); } idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); n += 4; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
// ---------- the carved double doors on the east wall ----------
function drDoors() {
  const B = SB, D = DR_DOOR, x = 4.5, z0 = D.zc - D.w / 2, z1 = D.zc + D.w / 2, Wd = { ax: 'x', c: x + 0.035, n: -1, k: 1 };
  for (const zz of [z0, z1]) B.add(new THREE.PlaneGeometry(0.3, D.h), MATS.drCream, mtx(x + 0.15, D.h / 2, zz, 0, zz === z0 ? 0 : PI, 0));
  { const g = new THREE.PlaneGeometry(0.3, D.w); g.rotateX(PI / 2); B.add(g, MATS.drCream, mtx(x + 0.15, D.h, D.zc)); }
  for (const s of [-1, 1]) { const lw = D.w / 2 - 0.006, lz = D.zc + s * (D.w / 4); addBox(B, MATS.drCream, 0.05, D.h, lw, x + 0.06, D.h / 2, lz);
    for (const [y0, y1] of [[0.2, 0.92], [1.06, 1.34], [1.48, 2.58]]) { const pz0 = lz - lw / 2 + 0.11, pz1 = lz + lw / 2 - 0.11;
      addBox(B, MATS.drCreamD, 0.012, y1 - y0 - 0.1, pz1 - pz0 - 0.1, x + 0.03, (y0 + y1) / 2, (pz0 + pz1) / 2); drGiltRect(B, Wd, pz0, pz1, y0, y1, 0.022, 0.003); }
    const kz = D.zc - s * 0.07; B.add(new THREE.SphereGeometry(0.028, 12, 8), MATS.drBrass, mtx(x - 0.01, 1.05, kz)); addBox(B, MATS.drBrass, 0.008, 0.16, 0.05, x + 0.03, 1.05, kz); }
  addBox(B, MATS.drGilt, 0.01, D.h - 0.04, 0.012, x + 0.03, D.h / 2, D.zc);
  // architrave and overdoor
  for (const zz of [z0 - 0.08, z1 + 0.08]) drWallBox(B, DR_WE, zz, (D.h + 0.16) / 2, 0.16, D.h + 0.16, 0.045, MATS.drCream);
  drWallBox(B, DR_WE, D.zc, D.h + 0.08, D.w + 0.32, 0.16, 0.045, MATS.drCream);
  drGiltRect(B, DR_WE, z0 - 0.02, z1 + 0.02, 0.02, D.h + 0.02, 0.02, 0.05);
  drWallBox(B, DR_WE, D.zc, D.h + 0.3, D.w + 0.2, 0.26, 0.03, MATS.drCreamD);
  B.add(drStripG(D.w + 0.6, 0.2, 0.2 * 1.83), MATS.drCornice, drWM(DR_WE, D.zc, D.h + 0.52, 0.09).multiply(mtx(0, 0, 0, 0.55, 0, 0)));
  drWallBox(B, DR_WE, D.zc, D.h + 0.64, D.w + 0.7, 0.04, 0.2, MATS.drCream);
  hitBox('Doors', x - 0.05, 1.4, D.zc, 0.2, 2.7, D.w, 'xmas'); colRect(x - 0.1, D.zc, 0.1, D.w / 2, 0, 'doors');
}
// ---------- the marble chimneypiece, the firebox, grate, logs, fender and fire irons ----------
function drFireplace() {
  const B = SB, fx = DR.fx, FW = DR.FW, FH = DR.FH, Z = -3.5, oL = DR.oL, oR = DR.oR, oT = DR.oT, M = MATS.drMarble, F = MATS.drFp, xa = fx - FW / 2, xb = fx + FW / 2;
  const U = x => (x - xa) / FW, V = y => y / FH, front = (x0, x1, y0, y1, z) => B.add(planeUV(x1 - x0, y1 - y0, [U(x0), V(y0), U(x1), V(y1)]), F, mtx((x0 + x1) / 2, (y0 + y1) / 2, z));
  const sh0 = FH - 0.07, jx0 = xa + 0.03 * FW, jx1 = xb - 0.03 * FW;
  addBox(B, M, FW + 0.08, 0.07, 0.42, fx, FH - 0.035, Z + 0.21); B.add(planeUV(FW + 0.08, 0.07, [0, V(sh0), 1, 1]), F, mtx(fx, FH - 0.035, Z + 0.421));
  addBox(B, M, FW - 0.03, sh0 - oT, 0.3, fx, (oT + sh0) / 2, Z + 0.15); front(xa + 0.015, xb - 0.015, oT, sh0, Z + 0.301);
  addBox(B, M, oL - jx0, oT, 0.32, (jx0 + oL) / 2, oT / 2, Z + 0.16); front(jx0, oL, 0, oT, Z + 0.321);
  addBox(B, M, jx1 - oR, oT, 0.32, (oR + jx1) / 2, oT / 2, Z + 0.16); front(oR, jx1, 0, oT, Z + 0.321);
  // hearth slab
  addBox(B, M, FW + 0.34, 0.05, 0.64, fx, 0.025, Z + 0.32 + 0.32);
  // cast-iron slips around the opening, the firebox in sooty brick
  for (const x of [oL + 0.015, oR - 0.015]) addBox(B, MATS.drIron, 0.03, oT - 0.05, 0.05, x, (oT + 0.05) / 2, Z + 0.295);
  addBox(B, MATS.drIron, oR - oL, 0.03, 0.05, fx, oT - 0.015, Z + 0.295);
  for (const [x, ry] of [[oL + 0.006, PI / 2], [oR - 0.006, -PI / 2]]) B.add(new THREE.PlaneGeometry(0.3, oT), MATS.drBrick, mtx(x, oT / 2, Z + 0.15, 0, ry, 0));
  { const g = new THREE.PlaneGeometry(oR - oL, 0.3); g.rotateX(PI / 2); B.add(g, MATS.drBrick, mtx(fx, oT - 0.006, Z + 0.15)); }
  const D = 0.5, zb = Z - D, sp = 0.17, w0 = oR - oL - 0.08;
  { const g = new THREE.PlaneGeometry(w0 - 2 * sp, oT); B.add(g, MATS.drBrick, mtx(fx, oT / 2, zb)); }
  addBeam(B, MATS.drBrick, [oL + 0.01, oT / 2, Z + 0.01], [oL + 0.04 + sp, oT / 2, zb], 0.03, oT); addBeam(B, MATS.drBrick, [oR - 0.01, oT / 2, Z + 0.01], [oR - 0.04 - sp, oT / 2, zb], 0.03, oT);
  addBox(B, MATS.drSoot, w0, 0.03, D * 0.55, fx, oT - 0.04, Z - D * 0.28); addBox(B, MATS.drSoot, w0, 0.4, 0.03, fx, oT + 0.15, zb + 0.2);
  { const g = new THREE.PlaneGeometry(w0, D + 0.32); g.rotateX(-PI / 2); B.add(g, MATS.drEmb2, mtx(fx, 0.052, Z - D / 2 + 0.16)); }
  // the grate: an iron basket on legs, brass-topped andirons in front
  const gz = -3.7, gw = 0.72, gd = 0.32, gy0 = 0.14, gy1 = 0.34, I = MATS.drIron;
  for (let k = 0; k < 6; k++) addRod(B, I, [fx - gw / 2, gy0, gz - gd / 2 + k * gd / 5], [fx + gw / 2, gy0, gz - gd / 2 + k * gd / 5], 0.009, 6);
  for (let k = 0; k <= 12; k++) { const x = fx - gw / 2 + k * gw / 12; addRod(B, I, [x, gy0, gz + gd / 2], [x, gy1, gz + gd / 2 + 0.03], 0.007, 5); }
  for (const [y, dz] of [[gy0, 0], [gy0 + 0.1, 0.015], [gy1, 0.03]]) addRod(B, I, [fx - gw / 2 - 0.02, y, gz + gd / 2 + dz], [fx + gw / 2 + 0.02, y, gz + gd / 2 + dz], 0.011, 6);
  for (const s of [-1, 1]) { for (const y of [gy0, gy1 - 0.06]) addRod(B, I, [fx + s * gw / 2, y, gz - gd / 2], [fx + s * gw / 2, y, gz + gd / 2], 0.009, 5);
    for (const zz of [gz - gd / 2, gz + gd / 2]) addRod(B, I, [fx + s * gw / 2, 0.05, zz], [fx + s * gw / 2, gy0, zz], 0.012, 5);
    const ax = fx + s * (gw / 2 + 0.03), az = gz + gd / 2 + 0.06; addRod(B, I, [ax, 0.05, az], [ax, 0.4, az], 0.016, 8); addRod(B, I, [ax, 0.06, az], [ax, 0.06, gz - gd / 2], 0.012, 6);
    B.add(latheG([[0, 0], [0.024, 0], [0.032, 0.022], [0.02, 0.05], [0.034, 0.085], [0.038, 0.11], [0.022, 0.14], [0, 0.152]], 14), MATS.drBrass, mtx(ax, 0.39, az)); }
  { const g = new THREE.PlaneGeometry(gw - 0.03, gd - 0.03); g.rotateX(-PI / 2); B.add(g, MATS.drEmb, mtx(fx, gy0 + 0.025, gz)); }
  // oak logs: charred bark with glowing cracks
  const log = (x, y, z, r, L, ry, rz, seed) => { const g = lumpy(cylG(r, r * 0.9, L, 12), 0.07, 8, seed); g.rotateZ(PI / 2); B.add(g, MATS.drChar, mtx(x, y, z, 0, ry, rz)); };
  log(fx, gy0 + 0.1, gz - 0.07, 0.085, 0.64, 0.04, 0.02, 1); log(fx + 0.03, gy0 + 0.085, gz + 0.08, 0.075, 0.6, -0.1, -0.02, 2);
  log(fx - 0.05, gy0 + 0.21, gz, 0.064, 0.56, 0.35, 0.16, 3); log(fx + 0.17, gy0 + 0.19, gz - 0.03, 0.05, 0.42, -0.9, -0.22, 4);
  DR.fireAt = [fx, gy0 + 0.12, gz];
  // a low pierced brass fender along the hearth
  { const zf = Z + 0.32 + 0.6, L = FW + 0.22; B.add(drStripG(L, 0.13, 0.52), MATS.drFender, mtx(fx, 0.05 + 0.065, zf)); addRod(B, MATS.drBrass, [fx - L / 2, 0.185, zf], [fx + L / 2, 0.185, zf], 0.013, 8); addRod(B, MATS.drBrass, [fx - L / 2, 0.055, zf], [fx + L / 2, 0.055, zf], 0.01, 6);
    for (const s of [-1, 1]) { const xs = fx + s * L / 2; B.add(drStripG(0.5, 0.13, 0.52), MATS.drFender, mtx(xs, 0.115, zf - 0.25, 0, PI / 2, 0)); addRod(B, MATS.drBrass, [xs, 0.185, zf], [xs, 0.185, zf - 0.5], 0.013, 8); B.add(new THREE.SphereGeometry(0.024, 10, 8), MATS.drBrass, mtx(xs, 0.2, zf)); } }
  // fire irons on their stand at the right of the hearth
  { const tx = fx + 1.0, tz = -2.95, Br = MATS.drBrass; B.add(latheG([[0, 0], [0.11, 0], [0.11, 0.015], [0.07, 0.03], [0.02, 0.045], [0, 0.05]], 18), Br, mtx(tx, 0.05, tz)); addRod(B, Br, [tx, 0.09, tz], [tx, 0.74, tz], 0.012, 8);
    B.add(new THREE.TorusGeometry(0.05, 0.007, 6, 18), Br, mtx(tx, 0.69, tz, PI / 2, 0, 0)); B.add(new THREE.SphereGeometry(0.022, 10, 8), Br, mtx(tx, 0.77, tz));
    [[0, 'poker'], [PI / 2, 'shovel'], [PI, 'tongs'], [PI * 1.5, 'brush']].forEach(([a, k]) => { const x = tx + Math.cos(a) * 0.05, z = tz + Math.sin(a) * 0.05; addRod(B, Br, [x, 0.7, z], [x, 0.14, z], 0.007, 6); B.add(new THREE.SphereGeometry(0.016, 8, 6), Br, mtx(x, 0.72, z));
      if (k === 'shovel') addBox(B, Br, 0.09, 0.11, 0.008, x, 0.12, z, a); else if (k === 'brush') B.add(cylG(0.026, 0.02, 0.1, 10), MATS.drSoot, mtx(x, 0.13, z)); else if (k === 'tongs') { addRod(B, Br, [x - 0.012, 0.6, z], [x - 0.02, 0.1, z], 0.005, 5); } else addRod(B, MATS.drIron, [x, 0.16, z], [x + 0.02, 0.08, z], 0.006, 5); });
    aoBlob(tx, tz, 0.15, 0.15, 0.4); }
  // a wicker basket of logs on the left, and a neat stack on the hearth
  { const bx = fx - 1.62, bz = -2.98; B.add(drLathe([[0, 0.01], [0.16, 0.01], [0.2, 0.03], [0.24, 0.31], [0.25, 0.33], [0.235, 0.335], [0.225, 0.31], [0.19, 0.04], [0.0, 0.04]], 24, 3, 1), MATS.drRattan, mtx(bx, 0, bz));
    B.add(new THREE.TorusGeometry(0.13, 0.014, 6, 16, PI), MATS.drRattan, mtx(bx, 0.33, bz, 0, PI / 2, 0));
    for (let k = 0; k < 7; k++) { const a = k * 2.3, r = k < 5 ? 0.11 : 0.04, g = lumpy(cylG(0.045, 0.042, 0.5, 9), 0.06, 7, k + 10); B.add(g, MATS.drBark, mtx(bx + Math.cos(a) * r, 0.3 + (k % 2) * 0.04, bz + Math.sin(a) * r, 0.25 * Math.cos(a), 0, 0.25 * Math.sin(a))); }
    aoBlob(bx, bz, 0.3, 0.3, 0.55); colCirc(bx, bz, 0.28, 'basket');
    const sx = fx - 0.92, sz = -2.9; for (let row = 0; row < 3; row++) for (let k = 0; k < 3 - row; k++) { const g = lumpy(cylG(0.048, 0.044, 0.44, 9), 0.06, 7, row * 5 + k); g.rotateX(PI / 2); B.add(g, MATS.drBark, mtx(sx - 0.1 + k * 0.1 + row * 0.05, 0.05 + 0.048 + row * 0.085, sz)); } }
  pool(fx, -2.25, 1.4, 0.6, 3); colRect(fx, -3.0, FW / 2 + 0.2, 0.42, 0, 'hearth');
  hitBox('Fire', fx, 0.6, -3.4, 1.2, 1.0, 0.4, 'fire');
}
// ---------- the chandelier and the wall lights ----------
function drChandelier() {
  const B = SB, cx = 0, cz = 0, Br = MATS.drBrass, N = 8, R = 0.44;
  B.add(latheG([[0, -0.075], [0.03, -0.07], [0.09, -0.04], [0.11, 0]], 16), Br, mtx(cx, 3.8, cz));
  for (let k = 0; k < 8; k++) B.add(new THREE.TorusGeometry(0.022, 0.005, 5, 10), Br, mtx(cx, 3.71 - k * 0.075, cz, 0, k % 2 ? PI / 2 : 0, 0, 1, 1.5, 1));
  B.add(latheG([[0, 2.56], [0.04, 2.6], [0.03, 2.66], [0.08, 2.7], [0.1, 2.74], [0.06, 2.78], [0.09, 2.84], [0.07, 2.9], [0.03, 2.98], [0.05, 3.05], [0.03, 3.11], [0, 3.13]], 18), Br, mtx(cx, 0, cz));
  B.add(latheG([[0, 2.43], [0.03, 2.45], [0.08, 2.5], [0.1, 2.55], [0, 2.56]], 16), MATS.drCrystal, mtx(cx, 0, cz));
  for (let k = 0; k < N; k++) { const a = k / N * TAU, ca = Math.cos(a), sa = Math.sin(a), bx = cx + ca * R, bz = cz + sa * R;
    const c = new THREE.CubicBezierCurve3(new THREE.Vector3(cx + ca * 0.07, 2.83, cz + sa * 0.07), new THREE.Vector3(cx + ca * 0.26, 2.64, cz + sa * 0.26), new THREE.Vector3(bx, 2.66, bz), new THREE.Vector3(bx, 2.84, bz));
    B.add(new THREE.TubeGeometry(c, 14, 0.011, 6, false), Br, null);
    B.add(latheG([[0, 0.03], [0.04, 0.035], [0.045, 0.025], [0.02, 0], [0, 0]].reverse(), 12), Br, mtx(bx, 2.84, bz));
    B.add(cylG(0.012, 0.012, 0.09, 8), MATS.drWax, mtx(bx, 2.915, bz));
    { const gb = new THREE.SphereGeometry(0.014, 8, 6); gb.scale(1, 1.9, 1); B.add(gb, MATS.drBulb, mtx(bx, 2.978, bz)); }
    B.add(cylG(0.036, 0.062, 0.078, 16, true), MATS.drShadeD, mtx(bx, 3.0, bz)); halo(bx, 2.99, bz, 0.32, [1, 0.76, 0.48], 0);
    { const g = new THREE.OctahedronGeometry(0.018); g.scale(1, 2.3, 1); B.add(g, MATS.drCrystal, mtx(bx, 2.78, bz)); }
    const a2 = (k + 1) / N * TAU, nx = cx + Math.cos(a2) * R, nz = cz + Math.sin(a2) * R;
    for (let j = 1; j < 8; j++) { const t = j / 8; B.add(new THREE.SphereGeometry(0.0075, 6, 4), MATS.drCrystal, mtx(lerp(bx, nx, t), 2.82 - Math.sin(t * PI) * 0.075, lerp(bz, nz, t))); } }
  PL.drChand = [cx, 2.86, cz]; pool(cx, cz, 2.9, 0.4, 0); hitBox('Chandelier', cx, 2.85, cz, 1.0, 0.6, 1.0, 'string');
}
function drSconces() {
  const B = SB, fx = DR.fx;
  for (const s of [-1, 1]) { const x = fx + s * 1.12;
    B.add(latheG([[0, 0.14], [0.05, 0.12], [0.04, 0.07], [0.06, 0.03], [0.05, 0], [0, 0]].reverse(), 12), MATS.drBrass, mtx(x, 2.4, -3.5, PI / 2, 0, 0));
    for (const t of [-1, 1]) { const ax = x + t * 0.15, c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x, 2.42, -3.42), new THREE.Vector3(ax, 2.3, -3.3), new THREE.Vector3(ax, 2.46, -3.3)); B.add(new THREE.TubeGeometry(c, 10, 0.008, 6, false), MATS.drBrass, null);
      B.add(latheG([[0, 0], [0.026, 0], [0.032, 0.02], [0, 0.02]], 10), MATS.drBrass, mtx(ax, 2.46, -3.3)); B.add(cylG(0.011, 0.011, 0.07, 8), MATS.drWax, mtx(ax, 2.515, -3.3));
      { const gb = new THREE.SphereGeometry(0.012, 8, 6); gb.scale(1, 1.8, 1); B.add(gb, MATS.drBulb, mtx(ax, 2.565, -3.3)); }
      B.add(cylG(0.03, 0.055, 0.07, 14, true), MATS.drShadeD, mtx(ax, 2.6, -3.3)); halo(ax, 2.585, -3.3, 0.28, [1, 0.74, 0.45], 0); } }
}
