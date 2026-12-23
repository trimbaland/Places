// ===================== 78 THE LAKE LIBRARY: FURNITURE (the daybed in its alcove, the two bergères, the footstool, tables, lamps, sconces, the globe, paintings, flowers, rugs) =====================
// Louis XV pieces: carved giltwood frames with cabriole legs, upholstered in Ollie's moss-green velvet, powder-blue damask and dusty-rose velvet,
// needlepoint cushions, an Aubusson rug and gallery runners. Seats are measured for the headset (eye = cushion top + 0.72..0.78).
// a cabriole leg in giltwood: knee out, ankle in, a little scroll foot; (x, z) is the top of the leg, (ox, oz) the outward direction
function lbLeg(B, x, y, z, ox, oz, h, r) { const k = h / 0.3, l = Math.hypot(ox, oz) || 1; ox /= l; oz /= l; r = r || 0.03;
  B.add(lbTubeG([[x, y, z], [x + ox * 0.03 * k, y - 0.08 * k, z + oz * 0.03 * k], [x + ox * 0.005 * k, y - 0.2 * k, z + oz * 0.005 * k], [x - ox * 0.012 * k, y - 0.27 * k, z - oz * 0.012 * k], [x + ox * 0.02 * k, y - 0.3 * k + 0.012, z + oz * 0.02 * k]], [r, r * 0.55], 18, 8), MATS.lbGoldP, null);
  B.add(new THREE.SphereGeometry(r * 0.75, 10, 6), MATS.lbGoldP, mtx(x + ox * 0.024 * k, y - 0.3 * k + 0.012, z + oz * 0.024 * k, 0, 0, 0, 1, 0.6, 1)); }
// a Louis XV bergère: serpentine giltwood rail, cabriole legs, an arched padded back framed in gilt, closed padded sides, a loose cushion.
// Faces local +z; (x, y, z) is the floor under its centre. o: { uph, cushion }
function lbBergere(B, x, y, z, ry, o) {
  const M = MATS, U = o.uph, G = M.lbGoldP, cs = Math.cos(ry), sn = Math.sin(ry), W = (lx, ly, lz) => [x + lx * cs + lz * sn, y + ly, z - lx * sn + lz * cs], P = kitP(B, x, y, z, ry);
  if (modelPutRef('seat' + Math.round(x * 10), 'bergere', mtx(x, y, z, 0, ry - PI, 0), { geGold: G, geDamC: U, geVelM: o.cushion || U })) { aoBlob(x, z, 0.46, 0.44, 0.55, ry); colCirc(x, z, 0.42, 'chair'); return; }   // the Eiffel suite's modelled bergere (18_models.js)
  // the seat rail: serpentine at the front, straight sides and back
  B.add(lbTubeG([W(-0.33, 0.31, 0.29), W(-0.16, 0.29, 0.33), W(0, 0.285, 0.345), W(0.16, 0.29, 0.33), W(0.33, 0.31, 0.29)], 0.032, 24, 8), G, null);
  for (const s of [-1, 1]) B.add(lbTubeG([W(s * 0.33, 0.31, 0.29), W(s * 0.35, 0.31, 0), W(s * 0.31, 0.31, -0.27)], 0.028, 12, 8), G, null);
  B.add(lbTubeG([W(-0.31, 0.31, -0.27), W(0, 0.31, -0.29), W(0.31, 0.31, -0.27)], 0.028, 12, 8), G, null);
  P(lbRB(0.64, 0.08, 0.58, 0.03), U, 0, 0.3, 0.01);
  for (const [lx, lz] of [[-0.33, 0.29], [0.33, 0.29], [-0.31, -0.27], [0.31, -0.27]]) { const p = W(lx, 0.3, lz), q = W(lx * 1.3, 0, lz * 1.3); lbLeg(B, p[0], y + 0.3, p[2], q[0] - p[0], q[2] - p[2], 0.3, 0.03); }
  // seat cushion
  P(lbRB(0.62, 0.13, 0.58, 0.055, 3), U, 0, 0.385, 0.02);
  // the back: an arched cartouche outline, padded (bevelled extrusion), framed by a gilt moulding, raked back
  const sh = new THREE.Shape(); sh.moveTo(-0.3, 0); sh.lineTo(0.3, 0); sh.lineTo(0.31, 0.38); sh.quadraticCurveTo(0.29, 0.56, 0.12, 0.6); sh.quadraticCurveTo(0, 0.64, -0.12, 0.6); sh.quadraticCurveTo(-0.29, 0.56, -0.31, 0.38); sh.lineTo(-0.3, 0);
  const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 3, curveSegments: 16 }); lbUV(bg);
  const BM = mtx(0, 0.44, -0.28, -0.2, 0, 0);
  { const g = bg.clone(); g.applyMatrix4(BM); P(g, U, 0, 0, 0); }
  const outl = sh.getPoints(18).map(p => { const v = new THREE.Vector3(p.x * 1.07, p.y * 1.04 - 0.01, 0.075).applyMatrix4(BM); return W(v.x, v.y, v.z); }); outl.pop(); outl.push(outl[0]);
  B.add(lbTubeG(outl, 0.018, 60, 6), G, null);
  // arms: a gilt support rising from the front of the rail and running back under a padded rest; the sides are closed and padded
  for (const s of [-1, 1]) { B.add(lbTubeG([W(s * 0.33, 0.32, 0.28), W(s * 0.345, 0.47, 0.27), W(s * 0.35, 0.6, 0.2), W(s * 0.34, 0.63, 0.05), W(s * 0.33, 0.64, -0.2)], 0.022, 24, 8), G, null);
    P(lbRB(0.085, 0.06, 0.4, 0.028), U, s * 0.335, 0.665, -0.02); P(lbRB(0.05, 0.27, 0.46, 0.02), U, s * 0.33, 0.5, -0.03); }
  if (o.cushion) { const c = lbRB(0.4, 0.34, 0.11, 0.055, 3); P(c, o.cushion, 0, 0.66, -0.16, -0.25); }
  aoBlob(x, z, 0.46, 0.44, 0.55, ry); colCirc(x, z, 0.42, 'chair');
}
function lbFootstool(B, x, y, z, ry, U) { const P = kitP(B, x, y, z, ry), cs = Math.cos(ry), sn = Math.sin(ry);
  P(lbRB(0.5, 0.07, 0.4, 0.025), MATS.lbGold, 0, 0.26, 0); P(lbRB(0.48, 0.12, 0.38, 0.05, 3), U, 0, 0.34, 0);
  for (const [lx, lz] of [[-0.22, 0.17], [0.22, 0.17], [-0.22, -0.17], [0.22, -0.17]]) { const px = x + lx * cs + lz * sn, pz = z - lx * sn + lz * cs; lbLeg(B, px, y + 0.25, pz, lx * cs + lz * sn, -lx * sn + lz * cs, 0.24, 0.022); }
  aoBlob(x, z, 0.32, 0.26, 0.45, ry); colCirc(x, z, 0.28, 'stool'); }
// a round gilt guéridon with a marble top (h = top height)
function lbGueridon(B, x, y, z, R, h, top) { const M = MATS; B.add(cylG(R, R, 0.03, 40), top || M.lbMarb, mtx(x, y + h - 0.015, z)); B.add(new THREE.TorusGeometry(R + 0.005, 0.014, 6, 48), M.lbGoldP, mtx(x, y + h - 0.03, z, PI / 2, 0, 0));
  B.add(new THREE.TorusGeometry(R - 0.02, 0.022, 6, 40), M.lbGoldP, mtx(x, y + h - 0.07, z, PI / 2, 0, 0));
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + 0.4, ca = Math.cos(a), sa = Math.sin(a); lbLeg(B, x + ca * (R - 0.04), y + h - 0.06, z + sa * (R - 0.04), ca, sa, h - 0.06, 0.022); }
  B.add(new THREE.TorusGeometry(R * 0.55, 0.01, 6, 32), M.lbGoldP, mtx(x, y + h * 0.3, z, PI / 2, 0, 0)); B.add(cylG(R * 0.55, R * 0.55, 0.015, 32), M.lbMarb, mtx(x, y + h * 0.3, z));
  aoBlob(x, z, R + 0.05, R + 0.05, 0.4); colCirc(x, z, R, 'table'); }
// a bouquet: three crossed cut-out cards rising from a vase rim at (x, y, z)
// heads of hydrangea in 3-D (v90; indoors they were crossed photo cards)
function lbHyd(B, x, y, z, s, col) { kitBouquet(B, x, y + 0.02, z, { R: s * 0.34, h: s * 0.06, n: Math.max(5, Math.round(s * 24)), s: s * 0.13, th: 1.3, lv: 8, mix: [['hyd', col, 4], ['rose', col === 'white' ? 'ivory' : 'blush', 1]] }); }
function lbFlowers(B, x, y, z, s, mats, rot) { const r = rot || 0; mats.forEach((m, i) => { for (let k = 0; k < 3; k++) { const g = new THREE.PlaneGeometry(s, s); g.translate(0, s * 0.42, 0); B.add(g, m, mtx(x + (i - (mats.length - 1) / 2) * s * 0.18, y, z, 0, r + k * PI / 3 + i * 0.5, 0)); } }); }
function lbBowl(B, x, y, z, r, mat) { B.add(latheG([[0, 0], [r * 0.45, 0], [r * 0.5, 0.02], [r * 0.3, 0.05], [r * 0.32, 0.07], [r * 0.85, 0.14], [r, 0.22], [r * 0.97, 0.235], [r * 0.9, 0.17], [r * 0.4, 0.08], [0, 0.075]].map(p => [p[0], p[1] * r / 0.22 * 0.8]), 28), mat || MATS.lbSilver, mtx(x, y, z)); return y + r * 0.8; }
function lbVase(B, x, y, z, s) { B.add(latheG([[0, 0], [0.05, 0], [0.055, 0.01], [0.04, 0.03], [0.06, 0.09], [0.075, 0.15], [0.06, 0.2], [0.045, 0.23], [0.055, 0.25], [0.05, 0.255], [0.04, 0.24], [0, 0.23]].map(p => [p[0] * s, p[1] * s]), 24), MATS.lbCrystal, mtx(x, y, z)); return y + 0.25 * s; }
// a closed book lying flat (atlas spine on the edge, leather on the boards)
function lbFlatBook(x, y, z, ry, L, th, D, k) { LB.books.push([x, y, z, ry, L, th, D, k, 1, 0.95]); }
// a giltwood table lamp with a pleated silk shade; registers PL[key], a halo and a tap
function lbLamp(B, x, y, z, key, sc, act) { sc = sc || 1; const M = MATS;
  B.add(latheG([[0, 0], [0.08, 0], [0.085, 0.015], [0.06, 0.03], [0.035, 0.05], [0.028, 0.12], [0.05, 0.16], [0.06, 0.2], [0.05, 0.24], [0.026, 0.27], [0.02, 0.38], [0.03, 0.4], [0.012, 0.42], [0, 0.43]].map(p => [p[0] * sc, p[1] * sc]), 20), M.lbGoldP, mtx(x, y, z));
  const hS = 0.24 * sc, r0 = 0.1 * sc, r1 = 0.19 * sc, yS = y + 0.4 * sc; B.add(cylG(r0, r1, hS, 40, true), M.lbShade, mtx(x, yS + hS / 2, z));
  for (const [yy, r] of [[yS, r1], [yS + hS, r0]]) B.add(new THREE.TorusGeometry(r * 1.01, 0.005, 4, 40), M.lbGoldP, mtx(x, yy, z, PI / 2, 0, 0));
  B.add(new THREE.SphereGeometry(0.028 * sc, 10, 8), M.lbBulb, mtx(x, yS + 0.06 * sc, z)); PL[key] = [x, yS + hS * 0.4, z]; halo(x, yS + hS * 0.45, z, 0.55 * sc, [1, 0.74, 0.46], 1);
  hitBox('Lamp', x, yS + hS / 2, z, r1 * 2.2, hS + 0.15, r1 * 2.2, act || 'lanterns'); }
// a three-light giltwood sconce on a wall: backplate, scrolled arms, candle cups, candles and flames
function lbSconce(B, W, a, y) { const M = MATS, p0 = kitOnWall(W, a, y, 0.0), cs = Math.cos(p0.ry), sn = Math.sin(p0.ry), T = (lx, ly, lz) => { const q = kitOnWall(W, a, y, 0); return [q.x + lx * cs + lz * sn, q.y + ly, q.z - lx * sn + lz * cs]; };
  if (M.lbCart) B.add(new THREE.PlaneGeometry(0.2, 0.2), M.lbCart, kitWM(W, a, y + 0.06, 0.006, 0)); B.add(latheG([[0, 0], [0.03, 0.02], [0.036, 0.1], [0.02, 0.18], [0, 0.2]], 12), M.lbGoldP, mtx(...T(0, -0.12, 0.03)));
  for (const lx of [-0.16, 0, 0.16]) { const top = T(lx, 0.1 + (lx === 0 ? 0.08 : 0), 0.15); B.add(lbTubeG([T(0, -0.04, 0.03), T(lx * 0.5, -0.07, 0.1), T(lx, 0.0, 0.15), top], 0.011, 16, 6), M.lbGoldP, null);
    B.add(latheG([[0, 0], [0.012, 0], [0.034, 0.02], [0.04, 0.035], [0.02, 0.035], [0, 0.03]], 14), M.lbGoldP, mtx(top[0], top[1], top[2]));
    B.add(cylG(0.011, 0.012, 0.13, 10), M.lbWax, mtx(top[0], top[1] + 0.035 + 0.065, top[2])); const fy = top[1] + 0.035 + 0.13 + 0.018;
    B.add(new THREE.ConeGeometry(0.006, 0.03, 8), M.lbFlame, mtx(top[0], fy, top[2])); halo(top[0], fy + 0.005, top[2], 0.16, [1, 0.72, 0.38], 0); }
  const c = T(0, 0.08, 0.14); hitBox('Candles', c[0], c[1], c[2], 0.45, 0.4, 0.45, 'string'); return T(0, 0.12, 0.2); }
// ---------- the daybed in its alcove, with the landscape and two sconces over it ----------
function lbDaybed() {
  const B = SB, M = MATS, A = LB.alc, xb = -LB.W - A.d, x0 = xb + 0.04, x1 = -LB.W + 0.28, z0 = A.z0 + 0.32, z1 = A.z1 - 0.32, zc = (z0 + z1) / 2, L = z1 - z0, dp = x1 - x0, xc = (x0 + x1) / 2;
  // base: a carved gilt apron on turned feet, the bullion fringe below the mattress
  lbBox(x0, x1, 0.14, 0.33, z0, z1, M.lbGold); B.add(kitStripG(L, 0.15, 0.15), M.lbGild, mtx(x1 + 0.002, 0.235, zc, 0, PI / 2, 0));
  for (const s of [-1, 1]) B.add(kitStripG(dp, 0.15, 0.15), M.lbGild, mtx(xc, 0.235, s < 0 ? z0 - 0.002 : z1 + 0.002, 0, s < 0 ? PI : 0, 0));
  for (const [x, z] of [[x0 + 0.06, z0 + 0.06], [x1 - 0.06, z0 + 0.06], [x0 + 0.06, z1 - 0.06], [x1 - 0.06, z1 - 0.06], [x1 - 0.06, zc]]) B.add(latheG([[0, 0], [0.03, 0], [0.04, 0.03], [0.026, 0.07], [0.045, 0.1], [0.04, 0.14], [0, 0.14]], 12), M.lbGoldP, mtx(x, 0, z));
  if (M.lbFringe) { const fh = 0.16, rp = fh * 512 / 211, g = new THREE.PlaneGeometry(L + 0.04, fh), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (L + 0.04) / rp);
    B.add(g, M.lbFringe, mtx(x1 + 0.02, 0.36 - fh / 2, zc, 0, PI / 2, 0));
    for (const s of [-1, 1]) { const g2 = new THREE.PlaneGeometry(dp + 0.04, fh), u2 = g2.attributes.uv; for (let i = 0; i < u2.count; i++) u2.setX(i, u2.getX(i) * (dp + 0.04) / rp); B.add(g2, M.lbFringe, mtx(xc, 0.36 - fh / 2, s < 0 ? z0 - 0.02 : z1 + 0.02, 0, s < 0 ? PI : 0, 0)); } }
  // mattress, back cushion, bolsters with gilt ends, two needlepoint cushions, the cream throw
  B.add(lbRB(dp + 0.02, 0.2, L + 0.02, 0.07, 3), M.lbVelO, mtx(xc, 0.43, zc));
  B.add(lbRB(0.2, 0.5, L - 0.02, 0.09, 3), M.lbVelO, mtx(x0 + 0.11, 0.79, zc, 0, 0, 0.12));
  for (const s of [-1, 1]) { const z = s < 0 ? z0 + 0.13 : z1 - 0.13; const g = cylG(0.13, 0.13, dp - 0.12, 24); g.rotateZ(PI / 2); lbUV(g); B.add(g, M.lbVelO, mtx(xc + 0.03, 0.66, z));
    for (const e of [-1, 1]) { B.add(cylG(0.11, 0.11, 0.012, 24), M.lbGoldP, mtx(xc + 0.03 + e * (dp - 0.12) / 2, 0.66, z, 0, 0, PI / 2)); B.add(new THREE.SphereGeometry(0.03, 10, 8), M.lbGoldP, mtx(xc + 0.03 + e * ((dp - 0.12) / 2 + 0.012), 0.66, z)); } }
  for (const [z, r] of [[zc - 0.42, 0.1], [zc + 0.36, -0.08]]) B.add(lbRB(0.13, 0.44, 0.46, 0.07, 3), M.lbNeed, mtx(x0 + 0.3, 0.78, z, 0, r, 0.22));
  { // the throw: lies on the mattress near one end and falls over the front edge
    const zt = zc + 0.62, w = 0.62, path = [[x0 + 0.3, 0.538], [x1 - 0.12, 0.54], [x1 - 0.01, 0.52], [x1 + 0.035, 0.46], [x1 + 0.04, 0.36], [x1 + 0.03, 0.22]], pos = [], uv = [], idx = []; let Lp = 0;
    path.forEach((p, i) => { if (i) Lp += Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]); for (let k = 0; k <= 6; k++) { const f = k / 6, wob = Math.sin(f * PI * 3 + i) * 0.012 * (i > 2 ? 1 : 0.3); pos.push(p[0] + wob, p[1] + Math.sin(f * PI) * 0.01, zt - w / 2 + f * w); uv.push(f * w, Lp); } });
    for (let i = 0; i < path.length - 1; i++) for (let k = 0; k < 6; k++) { const a = i * 7 + k, b = a + 7; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.metric = true; B.add(g, M.lbThrow, null, { uvOff: [0, 0] });
    if (M.lbFringe) { const g2 = new THREE.PlaneGeometry(w, 0.07); B.add(g2, M.lbFringe, mtx(x1 + 0.033, 0.19, zt, 0, PI / 2, 0)); } }
  // the landscape over the daybed, between two three-light sconces
  const AW = kitWall('x', xb, 1); kitFrame(B, AW, zc, 1.98, 1.42, 1.07, 0.085, M.lbArt_lakeArt, [0, 0.12, 1, 0.88], { frame: M.lbGild, back: M.lbDark, asp: 1 });
  lbOrn(B, M.lbCart, AW, zc, 1.98 + 0.535 + 0.17, 0.42, 512 / 511, 0.05);
  const s1 = lbSconce(B, AW, zc - 1.06, 1.95), s2 = lbSconce(B, AW, zc + 1.06, 1.95); PL.lbAlc = [xb + 0.45, 2.15, zc];
  aoBlob(xc, zc, dp / 2 + 0.1, L / 2 + 0.1, 0.5);   // no collider: the alcove is outside the walkable floor, and the seat is on it
  LB.daybed = { x: xc + 0.06, z: zc - 0.25, top: 0.53 };
}
// ---------- the window group: the powder-blue bergère, its footstool and the little table ----------
function lbWindowGroup() {
  const B = SB, M = MATS, cx = LB.seatBlue.x, cz = LB.seatBlue.z, dx = LB.seatBlue.dx, dz = LB.seatBlue.dz, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, ry = Math.atan2(ux, uz);
  lbBergere(B, cx, 0, cz, ry, { uph: M.lbBlue, cushion: M.lbBlue });
  lbFootstool(B, cx + ux * 0.72, 0, cz + uz * 0.72, ry, M.lbBlue);
  const tx = cx + 0.78, tz = cz - 0.12; lbGueridon(B, tx, 0, tz, 0.27, 0.66);
  const vy = lbVase(B, tx - 0.06, 0.675, tz + 0.04, 0.9); lbHyd(B, tx - 0.06, vy - 0.02, tz + 0.04, 0.34, 'blush');
  if (photoCup(B, tx + 0.13, 0.66, tz + 0.12, 1.2, MATS.lbTea || (MATS.lbTea = stdMat('lbTea', { color: 0x7a3d14, roughness: 0.08 })))) photoPut('teapot', tx - 0.09, 0.66, tz - 0.14, -0.6, 0.92);
  lbFlatBook(tx + 0.09, 0.675, tz - 0.08, 0.5, 0.24, 0.035, 0.17, 30); lbFlatBook(tx + 0.09, 0.71, tz - 0.08, 0.62, 0.2, 0.03, 0.14, 2);
  LB.blue = { x: cx - ux * 0.06, z: cz - uz * 0.06, ux, uz };
}
// ---------- the gallery corner: the dusty-rose bergère, the lamp table, the oval portrait over them ----------
function lbGalleryCorner() {
  const B = SB, M = MATS, Y = LB.GY, cx = LB.seatRose.x, cz = LB.seatRose.z, dx = LB.seatRose.dx, dz = LB.seatRose.dz, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, ry = Math.atan2(ux, uz);
  lbBergere(B, cx, Y, cz, ry, { uph: M.lbRose, cushion: M.lbNeed });
  // a throw over the chair's left arm
  { const g = new THREE.PlaneGeometry(0.36, 0.6, 4, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const yy = p.getY(i), xx = p.getX(i); p.setXYZ(i, xx, yy, Math.sin((yy + 0.3) / 0.6 * PI) * 0.09 + Math.sin(xx * 12) * 0.008); } g.computeVertexNormals(); lbUV(g);
    const cs = Math.cos(ry), sn = Math.sin(ry), ax = 0.36, px = cx + ax * cs + 0.02 * sn, pz = cz - ax * sn + 0.02 * cs; B.add(g, M.lbThrow, mtx(px, Y + 0.52, pz, 0, ry + PI / 2, 0)); }
  const tx = 4.5, tz = 0.4; lbGueridon(B, tx, Y, tz, 0.25, 0.68, M.lbMarb); lbLamp(B, tx + 0.03, Y + 0.695, tz - 0.02, 'lbGal', 1.0, 'barlamps');
  const vy = lbBowl(B, tx - 0.13, Y + 0.695, tz + 0.12, 0.09); lbHyd(B, tx - 0.13, vy - 0.03, tz + 0.12, 0.28, 'blush');
  B.add(new THREE.PlaneGeometry(0.3, 0.21), M.lbOpenBook, mtx(tx - 0.02, Y + 0.70, tz + 0.18, -PI / 2, 0, 0.5));
  // the oval portrait on the gallery's end wall, with a gilt crest
  { const Wz = kitWall('z', 0, 1), ox = 4.72, oy = Y + 1.92, rx = 0.36, rh = 0.46, p = kitOnWall(Wz, ox, oy, 0.04);
    const c = new THREE.CircleGeometry(1, 48); c.scale(rx, rh, 1); const uv = c.attributes.uv, pp = c.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + pp.getX(i) / rx * 0.5 * 0.92, 0.5 + pp.getY(i) / rh * 0.5 * 0.94);
    B.add(c, M.lbArt_pLady, mtx(p.x, p.y, p.z)); const t = new THREE.TorusGeometry(1, 0.11, 10, 64); t.scale(rx + 0.03, rh + 0.03, 0.5); B.add(t, M.lbGilt, mtx(p.x, p.y, p.z));
    lbOrn(B, M.lbCart, Wz, ox, oy + rh + 0.12, 0.42, 512 / 511, 0.06); }
  // the gallery runners
  for (const s of [-1, 1]) { const x = s * 4.76, z0 = s > 0 ? 1.7 : 0.45, z1 = s > 0 ? 10.7 : 11.6, g = new THREE.PlaneGeometry(0.82, z1 - z0); g.rotateX(-PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * (z1 - z0) / 0.82); B.add(g, M.lbRun, mtx(x, Y + 0.004, (z0 + z1) / 2, 0, s > 0 ? 0 : PI, 0)); }
  LB.rose = { x: cx - ux * 0.06, z: cz - uz * 0.06, ux, uz };
}
// ---------- the centre of the room: the Aubusson rug, the marble table with hydrangeas in silver ----------
function lbCentre() {
  const B = SB, M = MATS;
  { const w = 4.6, d = 6.0, g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); B.add(g, M.lbRug, mtx(0, 0.006, 4.75)); lbBox(-w / 2, w / 2, 0, 0.005, 4.75 - d / 2, 4.75 + d / 2, M.lbRugEdge || M.lbPaintD); }
  // the coffee table: a serpentine marble top on a gilt apron and cabriole legs
  { const x = 0, z = 5.6, w = 1.3, d = 0.76, h = 0.46, s = new THREE.Shape(); s.moveTo(-w / 2, -d / 2); s.quadraticCurveTo(0, -d / 2 - 0.06, w / 2, -d / 2); s.quadraticCurveTo(w / 2 + 0.05, 0, w / 2, d / 2); s.quadraticCurveTo(0, d / 2 + 0.06, -w / 2, d / 2); s.quadraticCurveTo(-w / 2 - 0.05, 0, -w / 2, -d / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 18 }); g.rotateX(-PI / 2); lbUV(g); B.add(g, M.lbMarb, mtx(x, h - 0.035, z));
    const ed = s.getPoints(16).map(p => [x + p.x * 0.97, h - 0.06, z - p.y * 0.97]); ed.push(ed[0]); B.add(lbTubeG(ed, 0.03, 96, 8), M.lbGoldP, null);
    for (const [lx, lz] of [[-0.56, -0.3], [0.56, -0.3], [-0.56, 0.3], [0.56, 0.3]]) lbLeg(B, x + lx, h - 0.06, z + lz, lx, lz, h - 0.06, 0.028);
    const by = lbBowl(B, x - 0.18, h + 0.003, z, 0.16); lbHyd(B, x - 0.24, by - 0.04, z, 0.42, 'white'); lbHyd(B, x - 0.1, by - 0.05, z + 0.03, 0.36, 'blush');
    lbFlatBook(x + 0.33, h + 0.002, z + 0.08, 0.2, 0.3, 0.04, 0.22, 27); lbFlatBook(x + 0.33, h + 0.042, z + 0.08, 0.32, 0.26, 0.035, 0.19, 7); lbFlatBook(x + 0.33, h + 0.077, z + 0.08, 0.15, 0.22, 0.03, 0.16, 21);
    lbBox(x + 0.22, x + 0.38, h, h + 0.07, z - 0.24, z - 0.12, M.lbGold); lbBox(x + 0.21, x + 0.39, h + 0.07, h + 0.08, z - 0.25, z - 0.11, M.lbGold);
    aoBlob(x, z, 0.8, 0.5, 0.45); colRect(x, z, 0.68, 0.42, 0, 'table'); }
}
// ---------- the library table, its lamp and the globe on its stand ----------
function lbStudy() {
  const B = SB, M = MATS, x = -3.0, z = 9.5, w = 1.5, d = 0.78, h = 0.76;
  B.add(lbRB(w, 0.04, d, 0.012), M.lbMahog, mtx(x, h - 0.02, z)); B.add(planeM(w - 0.12, d - 0.12), M.lbLeath, mtx(x, h + 0.0012, z, -PI / 2, 0, 0));
  { const ed = [[x - w / 2, h - 0.045, z - d / 2], [x + w / 2, h - 0.045, z - d / 2], [x + w / 2, h - 0.045, z + d / 2], [x - w / 2, h - 0.045, z + d / 2], [x - w / 2, h - 0.045, z - d / 2]]; for (let i = 0; i < 4; i++) addRod(B, M.lbGoldP, ed[i], ed[i + 1], 0.012, 8); }
  lbBox(x - w / 2 + 0.02, x + w / 2 - 0.02, h - 0.14, h - 0.04, z - d / 2 + 0.02, z + d / 2 - 0.02, M.lbMahog);
  for (const [lx, lz] of [[-0.68, -0.33], [0.68, -0.33], [-0.68, 0.33], [0.68, 0.33]]) lbLeg(B, x + lx, h - 0.06, z + lz, lx, lz, h - 0.06, 0.03);
  lbLamp(B, x - 0.52, h, z - 0.18, 'lbDesk', 1.1, 'lanterns');
  for (const [i, k] of [[0, 28], [1, 4], [2, 33]]) lbFlatBook(x + 0.25, h + i * 0.04, z - 0.1, 0.1 + i * 0.12, 0.3 - i * 0.03, 0.04, 0.22, k);
  B.add(new THREE.PlaneGeometry(0.36, 0.25), M.lbOpenBook, mtx(x + 0.05, h + 0.004, z + 0.12, -PI / 2, 0, -0.2));
  // a carved fauteuil drawn up to it, and a pair of marble heads on mahogany stands between the windows
  if (photoPut('fauteuil', x + 0.1, 0, z + 0.78, PI + 0.25, 1)) colCirc(x + 0.1, z + 0.78, 0.34, 'chair');
  for (const s of [-1, 1]) if (photoPut('plantstand', s * 1.62, 0, 0.36, 0, 1.25)) { photoPut('bust', s * 1.62, 0.95, 0.36, -s * 0.35, 1); colCirc(s * 1.62, 0.36, 0.22, 'bust'); aoBlob(s * 1.62, 0.36, 0.26, 0.26, 0.4); }
  // a game of chess laid out between two fauteuils, on the way from the daybed to the globe
  { const cx = -3.2, cz = 6.95; if (photoPut('tilttop', 0, 0, 0, 0, 1, null, { cluster: 'chess', m: mtx(cx, 0, cz, 0, 0.4, 0, 0.58, 0.7, 0.58) })) { photoPut('chess', cx, 0.7035, cz, 0, 0.88, null, { cluster: 'chess' });
      for (const s of [-1, 1]) { photoPut('fauteuil', cx + s * 0.03, 0, cz + s * 0.76, s > 0 ? PI + 0.12 : 0.1, 1, null, { cluster: 'chess' }); colCirc(cx, cz + s * 0.78, 0.33, 'chair'); aoBlob(cx, cz + s * 0.76, 0.34, 0.34, 0.45); }
      colCirc(cx, cz, 0.42, 'chess table'); aoBlob(cx, cz, 0.4, 0.4, 0.4); } }
  // a gilt bracket clock (its tick is in the sound)
  { const cx = x + 0.55, cz = z + 0.12, P = kitP(B, cx, h, cz, -0.35); P(lbRB(0.2, 0.3, 0.13, 0.02), M.lbMahog, 0, 0.17, 0); P(lbRB(0.22, 0.03, 0.15, 0.01), M.lbGoldP, 0, 0.015, 0); P(new THREE.SphereGeometry(0.1, 16, 8, 0, TAU, 0, PI / 2), M.lbMahog, 0, 0.32, 0, 0, 0, 0, 1, 0.5, 0.65);
    P(new THREE.CircleGeometry(0.062, 32), M.lbPorc, 0, 0.21, 0.066); P(new THREE.TorusGeometry(0.064, 0.007, 6, 32), M.lbGoldP, 0, 0.21, 0.067); P(boxF(0.004, 0.045, 0.002), M.lbBlack, 0.01, 0.225, 0.07, 0, 0, -0.4); P(boxF(0.003, 0.035, 0.002), M.lbBlack, -0.008, 0.212, 0.07, 0, 0, 1.2);
    P(new THREE.SphereGeometry(0.02, 10, 8), M.lbGoldP, 0, 0.38, 0); LB.clockP = [cx, h + 0.2, cz]; }
  aoBlob(x, z, 0.85, 0.5, 0.45); colRect(x, z, w / 2 + 0.05, d / 2 + 0.05, 0, 'table');
  // the globe: a turned stand on three cabriole legs, the horizon ring, the brass meridian; the sphere turns when tapped
  { const gx = -1.55, gz = 10.05, R = 0.3, cy = 0.84;
    B.add(latheG([[0, 0.1], [0.05, 0.1], [0.07, 0.14], [0.04, 0.2], [0.035, 0.4], [0.055, 0.44], [0.03, 0.5], [0.025, 0.56], [0, 0.56]], 16), M.lbMahog, mtx(gx, 0, gz));
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU, ca = Math.cos(a), sa = Math.sin(a); lbLeg(B, gx + ca * 0.05, 0.22, gz + sa * 0.05, ca, sa, 0.22, 0.022);
      addRod(B, M.lbMahog, [gx + ca * 0.04, 0.5, gz + sa * 0.04], [gx + ca * (R + 0.06), cy - 0.02, gz + sa * (R + 0.06)], 0.014, 8); }
    B.add(new THREE.TorusGeometry(R + 0.06, 0.022, 6, 64), M.lbMahog, mtx(gx, cy, gz, PI / 2, 0, 0)); B.add(new THREE.RingGeometry(R + 0.04, R + 0.08, 64), M.lbPage, mtx(gx, cy + 0.023, gz, -PI / 2, 0, 0));
    B.add(new THREE.TorusGeometry(R + 0.02, 0.008, 6, 64), M.lbGoldP, mtx(gx, cy, gz, 0, 0.4, 0.41));
    // the sphere turns about its own tilted axis (23.4 degrees, leaning the way the meridian does)
    const m = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), M.lbGlobe); m.castShadow = true; m.receiveShadow = true; m.name = 'lbGlobe';
    const piv = new THREE.Group(); piv.name = 'lbGlobePiv'; piv.position.set(gx, cy, gz); piv.rotation.set(0, 0.4, 0.41); piv.add(m); scene.add(piv); LB.globe = m; m.rotation.y = 2.2; STATS.draws++;
    hitBox('Globe', gx, cy, gz, R * 2.2, R * 2.2, R * 2.2, 'lbGlobe'); colCirc(gx, gz, R + 0.12, 'globe'); aoBlob(gx, gz, 0.42, 0.42, 0.45); }
}
// ---------- paintings ----------
function lbPaintings() {
  const B = SB, M = MATS, o = { frame: M.lbGild, back: M.lbDark, asp: 1 }, GY = LB.GY;
  // the lady in white on the left gallery's window end
  kitFrame(B, kitWall('x', -LB.W, 1), 1.35, GY + 1.95, 0.98, 1.18, 0.09, M.lbArt_portrait, [0, 0, 1, 1], o); lbOrn(B, M.lbCart, kitWall('x', -LB.W, 1), 1.35, GY + 1.95 + 0.59 + 0.2, 0.46, 512 / 511, 0.06);
  // the pastoral over the entrance doors
  kitFrame(B, kitWall('z', LB.D, -1), 0, 5.35, 2.5, 1.95, 0.12, M.lbArt_pastoral, [0, 0, 1, 1], o); lbOrn(B, M.lbCart, kitWall('z', LB.D, -1), 0, 5.35 + 0.98 + 0.28, 0.7, 512 / 511, 0.06);
  // under the galleries on the window wall's outer piers: the flower piece (right) and the lake house (left)
  kitFrame(B, kitWall('z', 0, 1), 4.62, 1.8, 0.78, 0.98, 0.075, M.lbArt_stillLife, [0, 0, 1, 1], o); kitFrame(B, kitWall('z', 0, 1), -4.62, 1.8, 1.08, 0.86, 0.075, M.lbArt_pLand, [0, 0.1, 1, 0.9], o);
  // sconces on the piers between the windows
  for (const s of [-1, 1]) lbSconce(B, kitWall('z', 0, 1), s * 1.475, 2.45); PL.lbPierL = [-1.475, 2.65, 0.45]; PL.lbPierR = [1.475, 2.65, 0.45];
}
// ---------- a giltwood and crystal chandelier from the ceiling rose: eight candle arms, drops and swags ----------
function lbChandelier() { const B = SB, M = MATS, x = 0, z = 6, y = 5.35, H = LB.H;
  addRod(B, M.lbGoldP, [x, H, z], [x, y + 1.05, z], 0.012, 6); for (let i = 0; i < 9; i++) B.add(new THREE.TorusGeometry(0.035, 0.008, 4, 10), M.lbGoldP, mtx(x, H - 0.12 - i * 0.14, z, 0, i * PI / 2, 0));
  B.add(latheG([[0, -0.32], [0.03, -0.3], [0.05, -0.2], [0.035, -0.1], [0.1, 0.0], [0.12, 0.06], [0.05, 0.12], [0.035, 0.4], [0.07, 0.48], [0.04, 0.56], [0.03, 0.9], [0.06, 0.96], [0.02, 1.05], [0, 1.06]], 20), M.lbGoldP, mtx(x, y, z));
  for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, ca = Math.cos(a), sa = Math.sin(a), R = 0.62, tip = [x + ca * R, y + 0.16, z + sa * R];
    B.add(lbTubeG([[x + ca * 0.08, y + 0.04, z + sa * 0.08], [x + ca * 0.3, y - 0.12, z + sa * 0.3], [x + ca * 0.55, y - 0.05, z + sa * 0.55], tip], 0.013, 18, 6), M.lbGoldP, null);
    B.add(latheG([[0, 0], [0.015, 0], [0.045, 0.025], [0.05, 0.04], [0.02, 0.04], [0, 0.035]], 14), M.lbGoldP, mtx(tip[0], tip[1], tip[2]));
    B.add(cylG(0.012, 0.013, 0.14, 10), M.lbWax, mtx(tip[0], tip[1] + 0.04 + 0.07, tip[2])); const fy = tip[1] + 0.04 + 0.14 + 0.018;
    B.add(new THREE.ConeGeometry(0.006, 0.03, 8), M.lbFlame, mtx(tip[0], fy, tip[2])); halo(tip[0], fy + 0.005, tip[2], 0.18, [1, 0.72, 0.38], 0);
    // crystal drops under each cup and a swag of beads to the next arm
    B.add(new THREE.OctahedronGeometry(0.03, 0), M.lbCrystal, mtx(tip[0], tip[1] - 0.06, tip[2], 0, 0, 0, 0.6, 1.4, 0.6));
    const b = (k + 1) / 8 * TAU, nx = x + Math.cos(b) * R, nz = z + Math.sin(b) * R; for (let j = 1; j < 8; j++) { const t = j / 8, px = lerp(tip[0], nx, t), pz = lerp(tip[2], nz, t), py = tip[1] - 0.02 - Math.sin(t * PI) * 0.12; B.add(new THREE.OctahedronGeometry(0.012, 0), M.lbCrystal, mtx(px, py, pz)); } }
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; B.add(new THREE.OctahedronGeometry(0.022, 0), M.lbCrystal, mtx(x + Math.cos(a) * 0.14, y - 0.06, z + Math.sin(a) * 0.14, 0, 0, 0, 0.6, 1.6, 0.6)); }
  B.add(new THREE.OctahedronGeometry(0.05, 0), M.lbCrystal, mtx(x, y - 0.42, z, 0, 0, 0, 0.7, 1.5, 0.7)); PL.lbChand = [x, y + 0.1, z]; hitBox('Chandelier', x, y + 0.2, z, 1.4, 0.8, 1.4, 'string'); }
function lbFurnish() { lbDaybed(); lbWindowGroup(); lbGalleryCorner(); lbCentre(); lbStudy(); lbPaintings(); lbChandelier();
  // daylight fill (v52): the light the garden and sky throw in through 36 m2 of glass, as two soft lights in the room (country and Lisbon do the same)
  PL.lbDay1 = [0, 2.7, 2.6]; PL.lbDay2 = [0, 3.0, 8.4]; }
