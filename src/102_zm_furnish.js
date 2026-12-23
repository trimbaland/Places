// ===================== 102 ZERMATT: FURNISHING THE CHALET (the stone fireplace and its fire, the loden sofa round a larch slab, the leather wing
// chair, the dining table with a fondue on, the Christmas tree and presents, the carved bed and the painted chest, the cuckoo clock, the iron
// chandelier, lamps and candles, rugs, the balcony's chairs, glühwein and telescope, and the turn-down) =====================
// Plan (x across, z from the glass at 0 to the back wall at 9): the fireplace on the right knee wall (x 3.6..4.6, z 3..4.8); the sofa's long run
// at z ~4.4 facing the glass, its return on the left facing the fire; the wing chair between the fire and the glass; the tree in the front
// left corner; the dining table along the left wall behind the sofa; the bed at the back right, its head against the back wall, so the
// Matterhorn is framed by the gable from the pillows.
function zmP(B, x, y, z, ry) { return kitP(B, x, y, z, ry); }
// ---------- the fireplace: a breast of split gneiss up through the ceiling, a raised hearth, a sooty firebox with firedogs and three logs, a hewn
// larch mantel beam with candles, a garland and two knitted stockings, a log basket and fire irons ----------
function zmFireplace(B) {
  const M = MATS, F = ZM.FIRE, x0 = F.x0, x1 = ZM.R.x1, z0 = F.z0, z1 = F.z1, zm = (z0 + z1) / 2, ow = 0.92, oy0 = 0.34, oy1 = 1.12, top = zmCeil(x0) + 0.08, hz0 = zm - ow / 2, hz1 = zm + ow / 2;
  // the breast round the opening, and the hearth slab in front of it and into the firebox
  zmBox(x0, x1, 0, top, z0, hz0, M.zmGneiss, B); zmBox(x0, x1, 0, top, hz1, z1, M.zmGneiss, B); zmBox(x0, x1, oy1, top, hz0, hz1, M.zmGneiss, B);
  zmBox(x0 - 0.55, x1 - 0.12, 0, oy0, z0 - 0.12, z1 + 0.12, M.zmGneiss, B); B.add(zmRB(0.58, 0.05, z1 - z0 + 0.3, 0.015, 2), M.zmGneissD, mtx(x0 - 0.27, oy0 + 0.02, zm));
  // inside the firebox: soot-black stone, a sloping back, firedogs and the logs, glowing embers under them
  zmBox(x0 + 0.05, x1 - 0.12, oy0, oy1, hz0 - 0.02, hz0 + 0.05, M.zmGneissD, B); zmBox(x0 + 0.05, x1 - 0.12, oy0, oy1, hz1 - 0.05, hz1 + 0.02, M.zmGneissD, B);
  zmBox(x1 - 0.22, x1 - 0.12, oy0, oy1 + 0.2, hz0, hz1, M.zmBlack, B); zmBox(x0 + 0.05, x1 - 0.12, oy1 - 0.02, oy1 + 0.06, hz0, hz1, M.zmBlack, B);
  const fx = x0 + 0.42; for (const s of [-1, 1]) { const z = zm + s * 0.3; zmBox(fx - 0.25, fx + 0.2, oy0, oy0 + 0.03, z - 0.02, z + 0.02, M.zmIron, B); B.add(cylG(0.016, 0.016, 0.22, 8), M.zmIron, mtx(fx - 0.24, oy0 + 0.11, z)); B.add(new THREE.SphereGeometry(0.03, 10, 8), M.zmBrass, mtx(fx - 0.24, oy0 + 0.24, z)); }
  { const g = new THREE.PlaneGeometry(0.62, 0.66); g.rotateX(-PI / 2); B.add(g, M.zmEmber, mtx(fx, oy0 + 0.006, zm)); }
  for (const [dz, ry, r, y] of [[-0.12, 0.12, 0.07, 0.1], [0.13, -0.1, 0.065, 0.1], [0.0, 1.45, 0.055, 0.2]]) B.add(zmUV(cylG(r, r * 1.08, 0.66, 10)), M.zmChar, mtx(fx, oy0 + y, zm + dz, PI / 2, ry, 0).multiply(mtx(0, 0, 0, 0, 0, PI / 2)));
  ZM.fireAt = [fx, oy0 + 0.04, zm];
  // the mantel: a hewn larch beam on two stone corbels; candles, a pewter jug, pine cones, a garland along it with holly, two stockings
  const my = 1.32; zmBox(x0 - 0.2, x0 + 0.02, my - 0.18, my, z0 - 0.15, z1 + 0.15, M.zmBeam, B); for (const z of [z0 + 0.1, z1 - 0.1]) zmBox(x0 - 0.14, x0, my - 0.34, my - 0.18, z - 0.08, z + 0.08, M.zmGneiss, B);
  ZM.candles = ZM.candles || [];
  for (const [z, h] of [[z0 + 0.12, 0.26], [z0 + 0.28, 0.2], [z1 - 0.2, 0.3]]) { B.add(latheG([[0, 0], [0.045, 0], [0.04, 0.02], [0.018, 0.03], [0.02, 0.05], [0, 0.05]], 10), M.zmPewter, mtx(x0 - 0.09, my, z)); B.add(cylG(0.018, 0.019, h, 10), M.zmWax, mtx(x0 - 0.09, my + 0.05 + h / 2, z)); ZM.candles.push([x0 - 0.09, my + 0.05 + h + 0.025, z]); }
  B.add(latheG([[0, 0], [0.05, 0], [0.06, 0.04], [0.045, 0.12], [0.03, 0.16], [0.04, 0.19], [0, 0.19]], 14), M.zmPewter, mtx(x0 - 0.1, my, zm + 0.42));
  for (const [dz, s] of [[0.15, 1], [0.24, 0.85], [-0.36, 0.9]]) B.add(ellG(0.03 * s, 0.045 * s, 0.03 * s, 8, 6), M.zmBeamD, mtx(x0 - 0.08, my + 0.04 * s, zm + dz));
  if (M.zmGarland && M.zmGarland.map) { const len = z1 - z0 + 0.25, g = new THREE.PlaneGeometry(len, 0.2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 0.44, uv.getY(i)); B.add(g, M.zmGarland, mtx(x0 - 0.205, my - 0.06, zm, 0, -PI / 2, 0)); }
  if (M.zmHolly && M.zmHolly.map) for (const z of [z0 + 0.05, z1 - 0.05]) B.add(new THREE.PlaneGeometry(0.2, 0.2), M.zmHolly, mtx(x0 - 0.215, my - 0.02, z, 0, -PI / 2, 0));
  for (const [z, m] of [[z0 + 0.24, M.zmCheck], [z1 - 0.24, M.zmCable]]) { const P = zmP(B, x0 - 0.23, my - 0.2, z, -PI / 2); P(zmRB(0.14, 0.3, 0.05, 0.03, 2), m, 0, -0.15, 0); P(zmRB(0.2, 0.1, 0.055, 0.035, 2), m, 0.04, -0.33, 0); P(zmRB(0.16, 0.05, 0.06, 0.02, 2), M.zmCream, 0, 0.0, 0); }
  // the log basket (birch logs in a woven tub) and the fire irons on their stand
  { const bx = x0 - 0.35, bz = z1 + 0.42; B.add(latheG([[0, 0], [0.24, 0], [0.27, 0.36], [0.28, 0.38], [0, 0.38]], 18), M.zmBeamD, mtx(bx, 0, bz)); for (let k = 0; k < 7; k++) B.add(zmUV(cylG(0.05, 0.055, 0.45, 8)), M.zmLogsB, mtx(bx + rnd(-0.12, 0.12), 0.42 + (k % 3) * 0.05, bz + rnd(-0.12, 0.12), PI / 2, rnd(0, TAU), 0).multiply(mtx(0, 0, 0, 0, 0, PI / 2))); colCirc(bx, bz, 0.3, 'basket'); }
  { const ix = x0 - 0.3, iz = z0 - 0.3; B.add(cylG(0.012, 0.012, 0.8, 6), M.zmIron, mtx(ix, 0.42, iz)); B.add(cylG(0.11, 0.11, 0.02, 12), M.zmIron, mtx(ix, 0.01, iz)); for (let k = 0; k < 3; k++) { const a = k * TAU / 3; addRod(B, M.zmIron, [ix + Math.cos(a) * 0.05, 0.05, iz + Math.sin(a) * 0.05], [ix + Math.cos(a) * 0.06, 0.78, iz + Math.sin(a) * 0.06], 0.007, 5); B.add(new THREE.SphereGeometry(0.016, 8, 6), M.zmBrass, mtx(ix + Math.cos(a) * 0.06, 0.8, iz + Math.sin(a) * 0.06)); } }
  colRect(x0 - 0.3, zm, 0.36, (z1 - z0) / 2 + 0.15, 0, 'hearth'); colRect((x0 + x1) / 2, zm, (x1 - x0) / 2, (z1 - z0) / 2, 0, 'fireplace');
  hitBox('The fire', fx, oy0 + 0.35, zm, 0.8, 0.7, ow, 'zmFire');
}
// ---------- the sofa: a deep loden sofa in an L (the long run faces the glass, the return faces the fire), plump cushions, red check and cable-knit
// cushions, a sheepskin over one end, a cable-knit throw ----------
function zmSofaRun(B, x, z, ry, len, armL, armR, back) {
  const M = MATS, P = zmP(B, x, 0, z, ry), U = M.zmLoden, d = 1.0;
  P(zmRB(len - 0.012, 0.3, d, 0.05), U, 0, 0.2, 0); P(zmRB(len, 0.07, d - 0.08, 0.03), M.zmBeamD, 0, 0.04, 0);
  const n = Math.max(1, Math.round((len - (armL ? 0.2 : 0) - (armR ? 0.2 : 0)) / 0.82)), cw = (len - (armL ? 0.22 : 0) - (armR ? 0.22 : 0)) / n, cx0 = -len / 2 + (armL ? 0.22 : 0);
  for (let i = 0; i < n; i++) { const cx = cx0 + cw * (i + 0.5); P(zmRB(cw - 0.02, 0.16, d - 0.22, 0.07, 3), U, cx, 0.43, 0.08); if (back) P(zmRB(cw - 0.03, 0.52, 0.22, 0.1, 3), U, cx, 0.72, -d / 2 + 0.2, -0.16); }
  if (back) P(zmRB(len - 0.004, 0.62, 0.18, 0.06), U, 0, 0.62, -d / 2 + 0.09);
  for (const [on, s] of [[armL, -1], [armR, 1]]) if (on) { P(zmRB(0.224, 0.6, d + 0.008, 0.08), U, s * (len / 2 - 0.11), 0.4, 0); }
}
function zmSofa(B) {
  const M = MATS, [sx, sz] = ZM.seatS;
  // the long run (x -2.1..1.0 along z 4.45) and the return (x -2.6..-1.6, z 2.5..4.95), sharing a corner block
  zmSofaRun(B, -0.315, 4.5, PI, 2.63, true, false, true); zmSofaRun(B, -2.1, 3.205, PI / 2, 1.61, false, true, true);
  zmBox(-2.6, -1.62, 0.05, 0.5, 4.0, 5.0, M.zmLoden, B); B.add(zmRB(0.94, 0.62, 0.2, 0.06), M.zmLoden, mtx(-2.12, 0.62, 4.91)); B.add(zmRB(0.2, 0.62, 0.98, 0.06), M.zmLoden, mtx(-2.51, 0.62, 4.5));
  B.add(zmRB(0.8, 0.16, 0.8, 0.07, 3), M.zmLoden, mtx(-2.06, 0.43, 4.44)); B.add(zmRB(0.62, 0.48, 0.2, 0.1, 3), M.zmLoden, mtx(-2.02, 0.73, 4.78, -0.16, 0.78, 0));
  // cushions: red check, cable knit, loden; leaning on the back, their bottoms on the seat
  const cush = (x, y, z, ry, m, s) => { const g = kitPillowG(0.46 * s, 0.44 * s, 0.17); B.add(g, m, mtx(x, y, z, 0, ry, 0).multiply(mtx(0, 0, 0, -0.28, 0, 0))); };
  cush(-1.42, 0.76, 4.6, PI - 0.3, M.zmCheck, 1); cush(-0.95, 0.74, 4.62, PI - 0.05, M.zmCable, 0.92); cush(0.6, 0.74, 4.62, PI + 0.12, M.zmCheck, 1); cush(0.12, 0.72, 4.64, PI - 0.08, M.zmCable, 0.85);
  cush(-2.29, 0.76, 2.95, PI / 2 - 0.1, M.zmCable, 0.95); cush(-2.29, 0.74, 3.55, PI / 2 + 0.15, M.zmCheck, 0.9);
  // a sheepskin flung over the return's end and a cable-knit throw folded over the right arm
  { const g = new THREE.PlaneGeometry(0.8, 1.15, 8, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i), w = Math.max(0, -v - 0.1); p.setXYZ(i, u * (1 - 0.15 * Math.abs(v)), v > -0.1 ? 0.53 + 0.01 * Math.sin(u * 9) : 0.53 - w * 0.9, v > -0.1 ? -v * 0.8 : 0.08 + w * 0.15); }
    g.computeVertexNormals(); B.add(g, M.zmSheep, mtx(-1.7, 0, 3.15, 0, PI / 2, 0)); }
  { const P = zmP(B, 0.95 - 0.11, 0.7, 4.35, 0); P(zmRB(0.36, 0.08, 0.62, 0.035, 2), M.zmCable, 0, 0.02, 0); P(zmRB(0.08, 0.38, 0.62, 0.035, 2), M.zmCable, 0.18, -0.16, 0); }
  colRect(-0.55, 4.84, 1.55, 0.18, 0, 'sofa'); colRect(-2.42, 3.65, 0.2, 1.3, 0, 'sofa'); colRect(0.89, 4.5, 0.11, 0.5, 0, 'sofa'); colRect(-2.1, 2.51, 0.5, 0.11, 0, 'sofa');
}
// ---------- the coffee table: a slab of old larch on black iron runners; hot chocolate in two mugs, a candle lantern, the welcome card, a bowl of
// mandarins and nuts, a book ----------
function zmCoffeeTable(B) {
  const M = MATS, x = -0.55, z = 3.15, w = 1.5, d = 0.78, ty = 0.42;
  B.add(zmRB(w, 0.1, d, 0.03, 3), M.zmBeam, mtx(x, ty - 0.05, z));
  for (const s of [-1, 1]) { addBeam(B, M.zmIron, [x + s * 0.6, 0.02, z - d / 2 + 0.06], [x + s * 0.6, 0.02, z + d / 2 - 0.06], 0.035, 0.03); for (const t of [-1, 1]) addBeam(B, M.zmIron, [x + s * 0.6, 0.02, z + t * (d / 2 - 0.06)], [x + s * 0.6, ty - 0.1, z + t * (d / 2 - 0.12)], 0.035, 0.03); }
  // the tray, the mugs (cream with a red rim) of chocolate with steam, a dusting of cocoa
  { const P = zmP(B, x + 0.25, ty, z - 0.05, 0.2); P(zmRB(0.46, 0.025, 0.3, 0.01, 2), M.zmBeamD, 0, 0.012, 0);
    for (const [dx, dz] of [[-0.1, 0.02], [0.1, -0.03]]) { P(latheG([[0, 0], [0.038, 0], [0.042, 0.005], [0.044, 0.095], [0.04, 0.095], [0.038, 0.01], [0, 0.01]], 16), M.zmCeramW, dx, 0.025, dz); P(cylG(0.039, 0.039, 0.004, 14), M.zmCocoa, dx, 0.11, dz);
      P(new THREE.TorusGeometry(0.025, 0.007, 6, 12, PI), M.zmCeramW, dx + 0.045, 0.072, dz, 0, 0, -PI / 2); }
    ZM.steamAt = [[x + 0.25 - 0.1 * Math.cos(0.2) + 0.02 * Math.sin(0.2), ty + 0.14, z - 0.05 + 0.02], [x + 0.25 + 0.1, ty + 0.14, z - 0.08]]; }
  // a candle lantern: iron frame, glass, a pillar candle
  photoFor(() => photoPut('woodlantern', x - 0.45, ty, z + 0.12, 0.3, 0.6), () => { const lx = x - 0.45, lz = z + 0.12, P = zmP(B, lx, ty, lz, 0.3); P(boxG(0.16, 0.02, 0.16), M.zmIron, 0, 0.01, 0); P(boxG(0.17, 0.02, 0.17), M.zmIron, 0, 0.27, 0); P(latheG([[0, 0], [0.06, 0], [0.02, 0.06], [0, 0.07]], 4), M.zmIron, 0, 0.28, 0, 0, PI / 4, 0);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P(boxG(0.012, 0.26, 0.012), M.zmIron, a * 0.075, 0.14, b * 0.075); P(boxG(0.14, 0.24, 0.14), M.zmGlassC, 0, 0.14, 0); P(cylG(0.035, 0.035, 0.09, 12), M.zmWax, 0, 0.065, 0);
    ZM.candles.push([lx, ty + 0.13, lz]); }, ['zmIron', 'zmGlassC']);
  // the welcome card propped against the lantern, a wooden bowl of mandarins and walnuts, the book
  { const g = planeUV(0.15, 0.1, [0, 0, 1, 1]); B.add(g, M.zmCardM, mtx(x - 0.3, ty + 0.05, z - 0.1, -0.35, 0.3, 0)); }
  { const bx = x - 0.05, bz = z + 0.18; if (!photoPut('burlbowl', bx, ty, bz, 2.2, 1.02)) B.add(latheG([[0, 0], [0.06, 0], [0.12, 0.04], [0.14, 0.07], [0.13, 0.072], [0.1, 0.04], [0, 0.03]], 18), M.zmBeam, mtx(bx, ty, bz));
    for (let k = 0; k < 6; k++) { const a = k * 1.1, r = k < 5 ? 0.06 : 0; B.add(ellG(0.03, 0.026, 0.03, 10, 8), M.zmOrange, mtx(bx + Math.cos(a) * r, ty + 0.065 + (k === 5 ? 0.04 : 0), bz + Math.sin(a) * r)); }
    for (let k = 0; k < 4; k++) B.add(ellG(0.015, 0.013, 0.017, 7, 5), M.zmBeamD, mtx(bx + 0.08 + k * 0.01, ty + 0.07, bz - 0.04 + k * 0.02)); }
  { const P = zmP(B, x + 0.45, ty, z + 0.2, -0.4); P(boxG(0.2, 0.035, 0.27), M.zmBookM, 0, 0.018, 0); P(boxG(0.19, 0.03, 0.26), M.zmPaperW, 0.004, 0.018, 0); }
  colRect(x, z, w / 2 + 0.02, d / 2 + 0.02, 0, 'table'); aoBlob(x, z, w / 2 + 0.1, d / 2 + 0.1, 0.35);
}
// ---------- the wing chair by the fire, its footstool, the reading lamp and a side table (a dram of whisky, the book left open, glasses) ----------
function zmReadingCorner(B) {
  const M = MATS, [ax, az] = ZM.seatA, ry = -2.55;
  kitChair(B, ax, az, ry, { uph: M.zmLeather, wood: M.zmBeamD, cushion: M.zmTartan, wings: true });
  { const fx = ax - 0.68, fz = az - 0.52; B.add(zmRB(0.52, 0.2, 0.42, 0.06), M.zmLeather, mtx(fx, 0.3, fz, 0, ry, 0)); for (const [a, b] of [[-0.2, -0.15], [0.2, -0.15], [-0.2, 0.15], [0.2, 0.15]]) { const p = new THREE.Vector3(a, 0, b).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); B.add(cylG(0.018, 0.014, 0.2, 8), M.zmBeamD, mtx(fx + p.x, 0.1, fz + p.z)); } colCirc(fx, fz, 0.3, 'stool'); }
  // the floor lamp: a brass column on a weighted foot, a pleated linen shade
  { const lx = ax + 0.55, lz = az + 0.45, sh = 1.42; B.add(latheG([[0, 0], [0.16, 0], [0.16, 0.02], [0.05, 0.05], [0.016, 0.07], [0.016, sh], [0.03, sh + 0.02], [0, sh + 0.02]], 18), M.zmBrass, mtx(lx, 0, lz));
    const g = cylG(0.15, 0.24, 0.3, 40, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + 0.03 * Math.cos(a * 24); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); } g.computeVertexNormals();
    B.add(g, M.zmShade, mtx(lx, sh + 0.12, lz)); B.add(new THREE.SphereGeometry(0.03, 10, 8), M.zmBulb, mtx(lx, sh + 0.06, lz)); PL.zmLampR = [lx, sh + 0.04, lz]; halo(lx, sh + 0.1, lz, 0.55, [1, 0.74, 0.46], 1); hitBox('Lamp', lx, sh + 0.1, lz, 0.5, 0.36, 0.5, 'lanterns'); colCirc(lx, lz, 0.18, 'lamp'); }
  // the side table: a round larch top on a turned column
  { const tx = ax + 0.62, tz = az - 0.3, ty = 0.55; B.add(cylG(0.26, 0.26, 0.035, 28), M.zmBeam, mtx(tx, ty - 0.018, tz)); B.add(latheG([[0, 0], [0.2, 0], [0.18, 0.03], [0.05, 0.06], [0.03, 0.2], [0.045, 0.32], [0.028, ty - 0.04], [0, ty - 0.035]], 14), M.zmBeam, mtx(tx, 0, tz));
    B.add(latheG([[0, 0], [0.034, 0], [0.036, 0.004], [0.036, 0.075], [0.033, 0.075], [0.032, 0.006], [0, 0.006]], 14), M.zmGlassC, mtx(tx + 0.1, ty, tz + 0.08)); B.add(cylG(0.03, 0.03, 0.022, 14), M.zmWhisky, mtx(tx + 0.1, ty + 0.014, tz + 0.08));
    { const P = zmP(B, tx - 0.06, ty, tz - 0.04, 0.9); for (const s of [-1, 1]) P(planeUV(0.13, 0.19, s < 0 ? [0, 0, 0.5, 1] : [0.5, 0, 1, 1]), M.zmPagesM, s * 0.066, 0.016, 0, -PI / 2, 0, -s * 0.06); P(boxG(0.27, 0.012, 0.2), M.zmBookM, 0, 0.006, 0); }
    { const P = zmP(B, tx + 0.02, ty + 0.012, tz + 0.15, 0.4); for (const s of [-1, 1]) P(new THREE.TorusGeometry(0.022, 0.0025, 5, 16), M.zmGold, s * 0.03, 0, 0, PI / 2 - 0.2, 0, 0); P(cylG(0.002, 0.002, 0.012, 4), M.zmGold, 0, 0, 0, 0, 0, PI / 2); }
    colCirc(tx, tz, 0.28, 'side'); }
}
// ---------- the dining table: a long larch table, a bench along the wall under sheepskins, carved stabelle chairs (a heart cut in each back);
// a fondue bubbling over its burner, bread, white wine, candles ----------
function zmStabelle(B, x, z, ry) { const M = MATS, P = zmP(B, x, 0, z, ry), sy = 0.46;
  P(zmRB(0.42, 0.05, 0.4, 0.012, 2), M.zmBeam, 0, sy, 0);
  for (const [a, b] of [[-0.15, -0.14], [0.15, -0.14], [-0.15, 0.14], [0.15, 0.14]]) P(latheG([[0, 0], [0.02, 0], [0.024, sy - 0.03], [0.03, sy - 0.02], [0, sy - 0.02]], 8), M.zmBeam, a * 1.0, 0, b, b < 0 ? -0.18 : 0.18, 0, a < 0 ? 0.16 : -0.16);
  // the back: a board shaped like a shield, a heart cut through it
  const sh = new THREE.Shape(); sh.moveTo(-0.15, 0); sh.lineTo(0.15, 0); sh.bezierCurveTo(0.2, 0.18, 0.22, 0.34, 0.17, 0.44); sh.bezierCurveTo(0.08, 0.5, -0.08, 0.5, -0.17, 0.44); sh.bezierCurveTo(-0.22, 0.34, -0.2, 0.18, -0.15, 0);
  const hh = new THREE.Path(); hh.moveTo(0, 0.17); hh.bezierCurveTo(0.03, 0.21, 0.09, 0.24, 0.07, 0.3); hh.bezierCurveTo(0.05, 0.35, 0.01, 0.33, 0, 0.29); hh.bezierCurveTo(-0.01, 0.33, -0.05, 0.35, -0.07, 0.3); hh.bezierCurveTo(-0.09, 0.24, -0.03, 0.21, 0, 0.17); sh.holes.push(hh);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1, curveSegments: 10 }); P(zmUV(g), M.zmBeam, 0, sy + 0.02, -0.19, -0.16, 0, 0); colCirc(x, z, 0.25, 'chair'); }
function zmDining(B) {
  const M = MATS, x = -3.0, z0 = 5.45, z1 = 7.6, w = 0.9, ty = 0.76, zm = (z0 + z1) / 2;
  B.add(zmRB(w, 0.06, z1 - z0, 0.015, 2), M.zmBeam, mtx(x, ty - 0.03, zm)); for (const z of [z0 + 0.3, z1 - 0.3]) { zmBox(x - 0.06, x + 0.06, 0.08, ty - 0.06, z - 0.05, z + 0.05, M.zmBeam, B); zmBox(x - 0.34, x + 0.34, 0, 0.08, z - 0.06, z + 0.06, M.zmBeam, B); } zmBox(x - 0.04, x + 0.04, 0.2, 0.28, z0 + 0.3, z1 - 0.3, M.zmBeam, B);
  // the bench along the knee wall, two sheepskins on it, and the chairs on the room side and at the head
  zmBox(-4.42, -3.82, 0.42, 0.47, z0 - 0.2, z1 + 0.2, M.zmBeam, B); for (const z of [z0, zm, z1]) zmBox(-4.36, -3.88, 0, 0.42, z - 0.04, z + 0.04, M.zmBeam, B);
  for (const z of [z0 + 0.45, z1 - 0.55]) { const g = new THREE.PlaneGeometry(0.55, 0.7, 6, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.01 * Math.sin(p.getX(i) * 11 + p.getY(i) * 7)); g.rotateX(-PI / 2); B.add(g, M.zmSheep, mtx(-4.12, 0.475, z, 0, 0.1, 0)); }
  colRect(-4.12, zm, 0.32, (z1 - z0) / 2 + 0.2, 0, 'bench');
  zmStabelle(B, ZM.seatT[0], ZM.seatT[1], -PI / 2); zmStabelle(B, -2.05, 7.05, -PI / 2 + 0.08); zmStabelle(B, x, z0 - 0.45, 0);
  // the fondue: a red caquelon on its iron réchaud over a blue flame, long forks, a basket of bread, two plates, glasses of white wine, a carafe
  { const fx = x, fz = zm + 0.05; B.add(latheG([[0, 0], [0.09, 0], [0.12, 0.012], [0.12, 0.022], [0, 0.022]], 16), M.zmIron, mtx(fx, ty, fz)); for (let k = 0; k < 3; k++) { const a = k * TAU / 3; addRod(B, M.zmIron, [fx + Math.cos(a) * 0.1, ty + 0.02, fz + Math.sin(a) * 0.1], [fx + Math.cos(a) * 0.12, ty + 0.16, fz + Math.sin(a) * 0.12], 0.006, 5); }
    B.add(new THREE.TorusGeometry(0.12, 0.007, 6, 24), M.zmIron, mtx(fx, ty + 0.16, fz, PI / 2, 0, 0)); B.add(cylG(0.03, 0.035, 0.04, 12), M.zmCopper, mtx(fx, ty + 0.04, fz));
    { const g = new THREE.ConeGeometry(0.025, 0.06, 10, 1, true); B.add(g, M.zmFondueF, mtx(fx, ty + 0.09, fz)); ZM.fondueAt = [fx, ty + 0.1, fz]; }
    B.add(latheG([[0, 0], [0.07, 0], [0.11, 0.03], [0.125, 0.08], [0.12, 0.1], [0.115, 0.1], [0.105, 0.035], [0, 0.03]], 20), M.zmCeram, mtx(fx, ty + 0.15, fz)); B.add(cylG(0.11, 0.11, 0.008, 20), M.zmCheese, mtx(fx, ty + 0.235, fz));
    addBeam(B, M.zmCeram, [fx + 0.11, ty + 0.23, fz], [fx + 0.3, ty + 0.24, fz], 0.035, 0.02);
    for (let k = 0; k < 3; k++) { const a = 0.5 + k * 1.9; addRod(B, M.zmSilver, [fx + Math.cos(a) * 0.04, ty + 0.22, fz + Math.sin(a) * 0.04], [fx + Math.cos(a) * 0.32, ty + 0.18, fz + Math.sin(a) * 0.32], 0.003, 4); B.add(cylG(0.008, 0.008, 0.09, 6), [M.zmRed, M.zmGreen, M.zmGold][k], mtx(fx + Math.cos(a) * 0.36, ty + 0.18, fz + Math.sin(a) * 0.36, 0, -a, PI / 2)); } }
  { const bx = x + 0.12, bz = z0 + 0.42; B.add(latheG([[0, 0], [0.1, 0], [0.13, 0.06], [0.14, 0.08], [0.12, 0.08], [0, 0.07]], 16), M.zmStraw, mtx(bx, ty, bz)); for (let k = 0; k < 9; k++) B.add(zmRB(0.04, 0.035, 0.04, 0.008, 1), M.zmBread, mtx(bx + rnd(-0.06, 0.06), ty + 0.085 + (k % 3) * 0.02, bz + rnd(-0.06, 0.06), rnd(0, 1), rnd(0, 3), 0)); }
  for (const [dz, dx] of [[-0.55, 0.22], [0.6, 0.22]]) { B.add(cylG(0.13, 0.12, 0.012, 24), M.zmCeramW, mtx(x + dx, ty + 0.006, zm + dz)); const gx = x + dx + 0.16, gz = zm + dz - 0.12;
    B.add(latheG([[0, 0], [0.035, 0], [0.008, 0.01], [0.006, 0.08], [0.03, 0.1], [0.04, 0.15], [0.036, 0.2], [0.034, 0.2], [0.037, 0.15], [0.028, 0.105], [0, 0.1]], 14), M.zmGlassC, mtx(gx, ty, gz));
    B.add(latheG([[0, 0.1], [0.028, 0.105], [0.035, 0.14], [0, 0.14]], 14), M.zmWineW, mtx(gx, ty, gz)); }
  if (!photoPut('w_alsace', x - 0.2, ty, zm + 0.26, 1.3, 1)) B.add(latheG([[0, 0], [0.06, 0], [0.065, 0.1], [0.04, 0.18], [0.025, 0.24], [0.03, 0.26], [0, 0.26]], 16), M.zmGlassC, mtx(x - 0.18, ty, zm + 0.3));
  for (const dz of [-0.25, 0.4]) { const cz = zm + dz, st = photoCandles('candle1', x - 0.1, ty, cz, dz, 0.92, B, null, 1); if (st) { ZM.candles.push(st[0] || [x - 0.1, ty + 0.31, cz]); continue; } B.add(latheG([[0, 0], [0.05, 0], [0.04, 0.02], [0.016, 0.03], [0.02, 0.06], [0, 0.06]], 10), M.zmPewter, mtx(x - 0.1, ty, cz)); B.add(cylG(0.014, 0.015, 0.22, 10), M.zmWax, mtx(x - 0.1, ty + 0.17, cz)); ZM.candles.push([x - 0.1, ty + 0.305, cz]); }
  colRect(x, zm, w / 2 + 0.02, (z1 - z0) / 2 + 0.02, 0, 'dining');
}
// ---------- the Christmas tree: a spruce in an iron stand on a little rug, branches as layered sprays, red and gold baubles, straw stars, warm
// candle lights, a straw star on top; presents round its foot ----------
function zmTree(B) {
  const M = MATS, [tx, tz] = ZM.tree, y0 = 0.32, y1 = 2.18, R0 = 0.68, coneR = y => R0 * Math.pow(clamp((y1 - y) / (y1 - y0), 0, 1), 0.9) + 0.03, rr = zmRng(31);
  B.add(latheG([[0, 0], [0.22, 0], [0.24, 0.22], [0.2, 0.26], [0, 0.26]], 20), M.zmRed, mtx(tx, 0, tz)); for (const y of [0.04, 0.2]) B.add(new THREE.TorusGeometry(0.228 + y * 0.08, 0.008, 5, 28), M.zmIron, mtx(tx, y, tz, PI / 2, 0, 0));
  B.add(cylG(0.035, 0.06, y1 - 0.2, 8), MATS.zmBeamD, mtx(tx, (y1 + 0.2) / 2, tz)); { const g = new THREE.ConeGeometry(R0 * 0.78, y1 - y0, 16, 1, true); B.add(g, M.zmTreeCore, mtx(tx, (y0 + y1) / 2 - 0.02, tz)); }
  if (M.zmBranch && M.zmBranch.map) { let tier = 0; for (let y = y0; y < y1 - 0.04; y += 0.09, tier++) { const R = coneR(y), n = Math.max(4, Math.round(5 + R * 15));
      for (let i = 0; i < n; i++) { const a = (i + (tier % 2) * 0.5) / n * TAU + (rr() - 0.5) * 0.36, L = R * (1.15 + rr() * 0.2) + 0.06, s = L / Math.SQRT2, dr = 0.26 + rr() * 0.18;
        const g = new THREE.PlaneGeometry(s, s); g.rotateZ(-PI / 4); g.translate(L / 2 - 0.02, 0, 0);
        const g1 = g.clone(); g1.rotateX(-PI / 2); g1.rotateZ(-dr); B.add(g1, M.zmBranch, mtx(tx, y, tz, 0, a, 0));
        const g2 = g.clone(); g2.rotateX((rr() - 0.5) * 0.6); g2.rotateZ(-dr); B.add(g2, M.zmBranch, mtx(tx, y + 0.02, tz, 0, a + 0.1, 0)); } }
    for (let k = 0; k < 5; k++) { const g = new THREE.PlaneGeometry(0.2, 0.2); g.rotateZ(PI / 4); g.translate(0, 0.08, 0); B.add(g, M.zmBranch, mtx(tx, y1 - 0.12 + k * 0.02, tz, (rr() - 0.5) * 0.4, k * 1.3, 0)); } }
  // baubles and straw stars
  for (let i = 0; i < 46; i++) { const y = y0 + 0.12 + rr() * (y1 - y0 - 0.3), a = rr() * TAU, r = coneR(y) * (0.85 + rr() * 0.12), s = (0.03 + rr() * 0.016) * (1.15 - (y - y0) / 3), x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r;
    B.add(new THREE.SphereGeometry(s, 14, 10), i % 3 === 0 ? M.zmBaubleG : M.zmBauble, mtx(x, y - s, z)); B.add(cylG(0.006, 0.006, 0.01, 6), M.zmGold, mtx(x, y + 0.004, z)); }
  const star = (r0, r1) => { const sh = new THREE.Shape(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + PI / 2, r = k % 2 ? r1 : r0; k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } sh.closePath(); return new THREE.ShapeGeometry(sh); };
  for (let i = 0; i < 22; i++) { const y = y0 + 0.15 + rr() * (y1 - y0 - 0.35), a = rr() * TAU, r = coneR(y) * 0.97, x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r, g = star(0.045, 0.018); B.add(g, M.zmStraw, mtx(x, y, z, 0, -a + PI / 2, rr() * 0.6));
    const g2 = g.clone(); g2.rotateY(PI); B.add(g2, M.zmStraw, mtx(x, y, z, 0, -a + PI / 2, rr() * 0.6)); }
  // the candle lights: small warm bulbs on clips, spiralling up
  ZM.treeLights = []; for (let i = 0; i < 64; i++) { const t = i / 64, y = y0 + 0.08 + t * (y1 - y0 - 0.18), a = t * TAU * 7.5 + (rr() - 0.5) * 0.3, r = coneR(y) * 0.98, x = tx + Math.cos(a) * r, z = tz + Math.sin(a) * r;
    B.add(cylG(0.006, 0.006, 0.035, 6), M.zmWax, mtx(x, y + 0.017, z)); B.add(new THREE.SphereGeometry(0.008, 6, 4), M.zmTreeBulb, mtx(x, y + 0.042, z)); halo(x, y + 0.045, z, 0.09, [1, 0.78, 0.48], 3); }
  { const sh = new THREE.Shape(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU + PI / 2, r = k % 2 ? 0.05 : 0.13; k ? sh.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sh.moveTo(Math.cos(a) * r, Math.sin(a) * r); } sh.closePath();
    const st = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 1 }); st.translate(0, 0, -0.006); B.add(st, M.zmStraw, mtx(tx, y1 + 0.1, tz, 0, Math.atan2(-tx, -tz) + PI, 0)); halo(tx, y1 + 0.1, tz, 0.25, [1, 0.85, 0.55], 3); }
  PL.zmTree = [tx + 0.3, 1.2, tz + 0.4];
  // the rug under it and the presents
  { const g = new THREE.CircleGeometry(0.95, 40); g.rotateX(-PI / 2); B.add(g, M.zmCheck, mtx(tx, 0.004, tz)); }
  const gifts = [[0.5, 0.25, 0.32, 0.22, 0.26, M.zmWrapR, M.zmRibbonG, 0.3], [0.32, 0.55, 0.26, 0.3, 0.22, M.zmWrapH, M.zmRibbon, -0.2], [-0.1, 0.58, 0.4, 0.14, 0.3, M.zmCheck, M.zmRibbonG, 0.1],
    [0.62, -0.2, 0.22, 0.17, 0.22, M.zmWrapH, M.zmRibbon, 0.6], [0.66, 0.52, 0.18, 0.12, 0.18, M.zmWrapR, M.zmRibbonG, -0.4], [0.36, 0.3, 0.16, 0.1, 0.2, M.zmTartan, M.zmRibbon, 0.9, 0.22]];
  for (const [dx, dz, w, h, d, m, rb, ry, yb0] of gifts) { const gx = tx + dx, gz = tz + dz, yb = yb0 || 0, Q = zmP(B, gx, yb, gz, ry);
    Q(boxG(w, h, d), m, 0, h / 2, 0); Q(boxG(w + 0.004, h + 0.004, 0.026), rb, 0, h / 2, 0); Q(boxG(0.026, h + 0.004, d + 0.004), rb, 0, h / 2, 0);
    for (const s of [-1, 1]) Q(new THREE.TorusGeometry(0.03, 0.009, 5, 12), rb, s * 0.026, h + 0.022, 0, 0, s * 0.5, 0, 1, 0.75, 1); Q(new THREE.SphereGeometry(0.013, 8, 6), rb, 0, h + 0.012, 0); aoBlob(gx, gz, w * 0.7, d * 0.7, 0.35, ry); }
  colCirc(tx, tz, 0.78, 'tree'); hitBox('The Christmas tree', tx, 1.2, tz, 1.3, 2.2, 1.3, 'zmTree');
}
// ---------- the bed: a carved stone-pine bed (a heart cut in the headboard), white linen, a red check duvet, pillows leaning on upright shams, a
// sheepskin and a folded cable-knit throw at the foot; bedside tables with lamps; the painted chest at its foot ----------
function zmBed(B) {
  const M = MATS, [bx, bz] = ZM.bed, w = 1.8, L = 2.1, zH = ZM.R.z1 - 0.06, zF = zH - L, my = 0.58;
  // the frame
  zmBox(bx - w / 2 - 0.05, bx + w / 2 + 0.05, 0.12, 0.38, zF - 0.04, zH, M.zmZirbe, B); for (const [a, b] of [[-1, zF], [1, zF], [-1, zH - 0.04], [1, zH - 0.04]]) zmBox(bx + a * (w / 2 + 0.05) - 0.05, bx + a * (w / 2 + 0.05) + 0.05, 0, 0.42, b - 0.04, b + 0.04, M.zmBeam, B);
  { const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.08, 0); sh.lineTo(w / 2 + 0.08, 0); sh.lineTo(w / 2 + 0.08, 0.9); sh.bezierCurveTo(w / 2, 1.05, 0.3, 1.02, 0, 1.18); sh.bezierCurveTo(-0.3, 1.02, -w / 2, 1.05, -w / 2 - 0.08, 0.9); sh.closePath();
    const hh = new THREE.Path(); const hy = 0.86; hh.moveTo(0, hy - 0.08); hh.bezierCurveTo(0.05, hy - 0.02, 0.15, hy + 0.04, 0.12, hy + 0.12); hh.bezierCurveTo(0.09, hy + 0.2, 0.02, hy + 0.17, 0, hy + 0.11); hh.bezierCurveTo(-0.02, hy + 0.17, -0.09, hy + 0.2, -0.12, hy + 0.12); hh.bezierCurveTo(-0.15, hy + 0.04, -0.05, hy - 0.02, 0, hy - 0.08); sh.holes.push(hh);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 12 }); B.add(zmUV(g), M.zmZirbe, mtx(bx, 0.0, zH - 0.02, 0, PI, 0)); }
  zmBox(bx - w / 2 - 0.08, bx + w / 2 + 0.08, 0.3, 0.62, zF - 0.08, zF - 0.03, M.zmZirbe, B);
  // mattress, duvet (check), the turned-back sheet, pillows and shams
  B.add(zmRB(w, 0.2, L - 0.08, 0.06), M.zmLinen, mtx(bx, 0.48, (zF + zH) / 2));
  { const g = new THREE.BoxGeometry(w + 0.08, 0.1, L - 0.6, 12, 1, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ex = Math.abs(x) / ((w + 0.08) / 2);
      p.setXYZ(i, x, y > 0 ? y + 0.03 * (1 - ex * ex) + 0.008 * Math.sin(z * 7 + x * 3) : y - (ex > 0.95 ? 0.14 : 0), z); } g.computeVertexNormals(); B.add(zmUV(g), M.zmCheck, mtx(bx, my + 0.05, zF + (L - 0.6) / 2 + 0.02)); }
  B.add(zmRB(w + 0.04, 0.05, 0.3, 0.025), M.zmLinen, mtx(bx, my + 0.07, zF + L - 0.75));
  for (const s of [-1, 1]) { B.add(kitPillowG(0.62, 0.62, 0.15), M.zmCheck, mtx(bx + s * 0.42, my + 0.35, zH - 0.12, -0.12, 0, 0)); B.add(kitPillowG(0.68, 0.46, 0.18), M.zmLinen, mtx(bx + s * 0.4, my + 0.24, zH - 0.32, -0.75, 0, 0)); }
  B.add(kitPillowG(0.46, 0.34, 0.16), M.zmCable, mtx(bx, my + 0.2, zH - 0.5, -0.9, 0, 0));
  { const g = new THREE.PlaneGeometry(1.0, 0.75, 8, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.015 * Math.sin(p.getX(i) * 9 + p.getY(i) * 6)); g.rotateX(-PI / 2); B.add(g, M.zmSheep, mtx(bx - 0.25, my + 0.11, zF + 0.4, 0, 0.2, 0)); }
  { const P = zmP(B, bx + 0.45, my + 0.1, zF + 0.32, 0.1); P(zmRB(0.62, 0.07, 0.36, 0.03, 2), M.zmCable, 0, 0.035, 0); }
  // bedside tables and their lamps
  ZM.bedLamps = []; for (const s of [-1, 1]) { const nx = bx + s * (w / 2 + 0.38), nz = zH - 0.28; zmBox(nx - 0.24, nx + 0.24, 0, 0.56, nz - 0.22, nz + 0.2, M.zmZirbe, B); zmBox(nx - 0.2, nx + 0.2, 0.32, 0.5, nz - 0.225, nz - 0.215, M.zmBeam, B);
    B.add(new THREE.SphereGeometry(0.014, 8, 6), M.zmIron, mtx(nx, 0.41, nz - 0.235)); kitLamp(B, nx, 0.56, nz + 0.02, s < 0 ? 'zmLampB1' : 'zmLampB2', 1, 0.82, { base: M.zmCeramW, shade: M.zmShade, trim: M.zmBrass, bulb: M.zmBulb }); colRect(nx, nz, 0.25, 0.22, 0, 'night'); }
  { const nx = bx - (w / 2 + 0.38), nz = zH - 0.36; B.add(latheG([[0, 0], [0.033, 0], [0.035, 0.12], [0, 0.12]], 14), M.zmGlassC, mtx(nx + 0.12, 0.56, nz - 0.05)); { const P = zmP(B, nx - 0.1, 0.56, nz - 0.05, 0.3); P(boxG(0.15, 0.03, 0.22), M.zmBookM, 0, 0.015, 0); } }
  // the painted chest at the foot of the bed (its front is Ollie's chest tile)
  { const cx = bx, cz = zF - 0.42, cw = 1.25, ch = 0.58, cd = 0.52; zmBox(cx - cw / 2, cx + cw / 2, 0.05, ch, cz - cd / 2 + 0.01, cz + cd / 2, MATS.zmBeamD, B);
    B.add(planeUV(cw, ch - 0.05, [0.02, 0.02, 0.98, 0.98]), M.zmChest, mtx(cx, 0.05 + (ch - 0.05) / 2, cz - cd / 2, 0, PI, 0)); B.add(zmRB(cw + 0.04, 0.05, cd + 0.04, 0.012, 2), MATS.zmBeamD, mtx(cx, ch + 0.02, cz));
    for (const s of [-1, 1]) zmBox(cx + s * (cw / 2 - 0.08) - 0.06, cx + s * (cw / 2 - 0.08) + 0.06, 0, 0.06, cz - cd / 2, cz + cd / 2, M.zmBeamD, B); colRect(cx, cz, cw / 2 + 0.02, cd / 2 + 0.02, 0, 'chest'); }
  colRect(bx, zF + 0.45, w / 2 + 0.08, 0.5, 0, 'bed'); colRect(bx + 0.55, (zF + zH) / 2 + 0.3, 0.4, L / 2 - 0.3, 0, 'bed');
  // a rug beside the bed
  { const g = new THREE.PlaneGeometry(0.9, 1.6); g.rotateX(-PI / 2); B.add(g, M.zmTartan, mtx(bx - w / 2 - 0.65, 0.004, zH - 1.1)); }
  // turn-down: the duvet's corner folded back, chocolates on the pillows, a hot-water bottle in a knitted cover, slippers, a card
  const T = new Builder(), tdM = M.zmLinen;
  kitFold(T, tdM, [bx + 0.05, zF + 1.15], [bx + w / 2 + 0.03, zF + 1.15], [bx + w / 2 + 0.03, zF + 0.55], my + 0.105, 0.03);
  for (const s of [-1, 1]) { const P = zmP(T, bx + s * 0.38, my + 0.34, zH - 0.42, 0.2 * s); P(boxG(0.06, 0.012, 0.04), M.zmGold, 0, 0, 0); P(boxG(0.062, 0.006, 0.042), M.zmRed, 0, 0.008, 0); }
  { const P = zmP(T, bx + 0.45, my + 0.14, zF + 1.0, 0.4); P(zmRB(0.22, 0.06, 0.3, 0.03, 2), M.zmCable, 0, 0.03, 0); P(cylG(0.02, 0.02, 0.05, 8), M.zmRed, 0, 0.04, -0.17, PI / 2, 0, 0); }
  for (const s of [-1, 1]) { const P = zmP(T, bx - w / 2 - 0.5 + s * 0.08, 0.004, zF + 1.2, -0.3); P(zmRB(0.1, 0.05, 0.27, 0.03, 2), M.zmSheep, 0, 0.025, 0); P(zmRB(0.1, 0.03, 0.14, 0.02, 2), M.zmTartan, 0, 0.06, -0.06); }
  { const g = planeUV(0.12, 0.08, [0, 0, 1, 1]); g.rotateX(-PI / 2); T.add(g, M.zmCardM, mtx(bx - 0.3, my + 0.37, zH - 0.42, 0, 0.3, 0)); }
  ZM.tdG = new THREE.Group(); T.build(ZM.tdG, 'zmTD'); scene.add(ZM.tdG);
}
// ---------- the wall things: a low bookcase along the left knee wall, the cuckoo clock (its pendulum swings, the bird comes out on the hour), old
// wooden skis crossed on the back wall, the poster, a cowbell on an embroidered strap ----------
function zmWalls(B) {
  const M = MATS, R = ZM.R;
  // the bookcase: three shelves of books under a top with a lamp's worth of things on it
  { const x = R.x0 + 0.2, z0 = 2.35, z1 = 4.35, h = 1.08; zmBox(x - 0.18, x + 0.18, 0, 0.06, z0, z1, M.zmBeamD, B); zmBox(x - 0.19, x + 0.19, h, h + 0.04, z0 - 0.02, z1 + 0.02, M.zmBeam, B);
    for (const z of [z0, z1]) zmBox(x - 0.18, x + 0.18, 0, h, z - 0.02, z + 0.02, M.zmBeam, B); for (const y of [0.37, 0.72]) zmBox(x - 0.17, x + 0.17, y - 0.02, y, z0, z1, M.zmBeam, B);
    for (const [y0, y1] of [[0.06, 0.35], [0.37, 0.7], [0.72, h - 0.02]]) { const g = new THREE.PlaneGeometry(z1 - z0 - 0.06, y1 - y0 - 0.02), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (z1 - z0) / 1.0, uv.getY(i)); B.add(g, M.zmBooks, mtx(x + 0.1, (y0 + y1) / 2, (z0 + z1) / 2, 0, PI / 2, 0)); }
    // on top: a carved wooden ibex, a candle in a jar, a small framed photo
    B.add(latheG([[0, 0], [0.05, 0], [0.055, 0.12], [0, 0.12]], 14), M.zmGlassC, mtx(x, h + 0.04, z0 + 0.3)); B.add(cylG(0.035, 0.035, 0.06, 12), M.zmWax, mtx(x, h + 0.08, z0 + 0.3)); ZM.candles.push([x, h + 0.13, z0 + 0.3]);
    { const P = zmP(B, x, h + 0.04, z1 - 0.5, PI / 2); P(ellG(0.1, 0.05, 0.035, 10, 8), M.zmBeam, 0, 0.12, 0); P(ellG(0.03, 0.04, 0.03, 8, 6), M.zmBeam, 0.1, 0.18, 0); for (const s of [-1, 1]) P(new THREE.TorusGeometry(0.06, 0.007, 4, 10, PI * 0.8), M.zmBeamD, 0.06, 0.24, s * 0.012, 0, PI / 2, 0.6);
      for (const [a, b] of [[-0.07, -0.02], [0.07, -0.02], [-0.07, 0.02], [0.07, 0.02]]) P(cylG(0.008, 0.007, 0.08, 5), M.zmBeam, a, 0.04, b); }
    colRect(x, (z0 + z1) / 2, 0.2, (z1 - z0) / 2, 0, 'books'); }
  // the cuckoo clock on the back wall: a carved house with a pitched roof, oak leaves, the dial, the little door, pine-cone weights on chains
  { const Wb = kitWall('z', R.z1, -1), cx = -1.1, cy = 2.05, p = kitOnWall(Wb, cx, cy, 0.09), P = zmP(B, p.x, p.y, p.z, PI), D = M.zmBeamD;
    P(boxG(0.36, 0.4, 0.16), D, 0, 0, 0); for (const s of [-1, 1]) P(boxG(0.3, 0.03, 0.22), D, s * 0.11, 0.25, 0, 0, 0, s * -0.6);
    P(new THREE.CircleGeometry(0.11, 28), M.zmDialM, 0, -0.04, 0.082); P(new THREE.TorusGeometry(0.115, 0.012, 6, 28), M.zmBeam, 0, -0.04, 0.082);
    P(boxG(0.1, 0.08, 0.01), M.zmBeam, 0, 0.13, 0.082); for (let k = 0; k < 9; k++) { const a = -0.3 + k * 0.33; P(ellG(0.05, 0.022, 0.015, 7, 5), D, Math.cos(a + PI / 2) * 0.24, 0.02 + Math.sin(a + PI / 2) * 0.24 - 0.26 + 0.24, 0.07, 0, 0, a); }
    P(boxG(0.4, 0.05, 0.18), D, 0, -0.22, 0); P(ellG(0.06, 0.03, 0.02, 8, 6), M.zmBeam, 0.12, 0.2, 0.09); P(ellG(0.03, 0.02, 0.012, 6, 4), M.zmBeam, 0.15, 0.22, 0.095);
    for (const s of [-1, 1]) { addRod(B, M.zmBrass, [p.x - s * 0.08, cy - 0.24, p.z], [p.x - s * 0.08, cy - 0.24 - (s < 0 ? 0.55 : 0.7), p.z], 0.002, 3); B.add(ellG(0.03, 0.08, 0.03, 10, 8), M.zmBrass, mtx(p.x - s * 0.08, cy - 0.24 - (s < 0 ? 0.62 : 0.77), p.z)); }
    ZM.clockAt = [p.x, cy, p.z];
    // the pendulum (its own group, swung in zmUpdate) and the cuckoo (pops out of the little door on the hour)
    { const g = new THREE.Group(), Bp = new Builder(); Bp.add(cylG(0.003, 0.003, 0.42, 4), M.zmBrass, mtx(0, -0.21, 0)); Bp.add(ellG(0.04, 0.05, 0.008, 12, 8), M.zmBeam, mtx(0, -0.44, 0)); Bp.build(g, 'zmPend'); g.position.set(p.x, cy - 0.22, p.z - 0.02); scene.add(g); ZM.pend = g; }
    { const g = new THREE.Group(), Bc = new Builder(); Bc.add(ellG(0.03, 0.022, 0.045, 10, 8), M.zmBeamD, mtx(0, 0, 0)); Bc.add(ellG(0.018, 0.018, 0.02, 8, 6), M.zmBeamD, mtx(0, 0.02, -0.035)); Bc.add(new THREE.ConeGeometry(0.006, 0.02, 6), M.zmGold, mtx(0, 0.02, -0.06, -PI / 2, 0, 0)); Bc.build(g, 'zmCuckoo');
      g.position.set(p.x, cy + 0.13, p.z - 0.04); scene.add(g); ZM.cuckoo = g; ZM.cuckooZ = g.position.z; }
    hitBox('The cuckoo clock', p.x, cy, p.z, 0.45, 0.6, 0.3, 'zmCuckoo'); }
  // skis and poles crossed on the back wall, above the dining table
  { const Wb = kitWall('z', R.z1, -1), cx = -2.2, cy = 3.0; for (const [s, rz] of [[-1, 0.42], [1, -0.42]]) { const p = kitOnWall(Wb, cx + s * 0.06, cy, 0.03 + (s + 1) * 0.012);
      const g = new THREE.BoxGeometry(0.075, 1.9, 0.02, 1, 16, 1), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i); if (y > 0.75) q.setZ(i, q.getZ(i) + Math.pow((y - 0.75) / 0.2, 2) * 0.05); } g.computeVertexNormals();
      B.add(zmUV(g), M.zmBeam, mtx(p.x, p.y, p.z, 0, PI, rz)); const b = kitOnWall(Wb, cx + s * 0.06 - Math.sin(rz) * 0.05, cy - 0.05, 0.06 + (s + 1) * 0.012); B.add(boxG(0.09, 0.08, 0.03), M.zmLeather, mtx(b.x, b.y, b.z, 0, PI, rz)); }
    for (const [s, rz] of [[-1, 0.15], [1, -0.15]]) { const p = kitOnWall(Wb, cx + s * 0.35, cy - 0.1, 0.03); B.add(cylG(0.009, 0.009, 1.3, 6), M.zmBeamD, mtx(p.x, p.y, p.z, 0, 0, rz)); B.add(new THREE.TorusGeometry(0.06, 0.006, 4, 12), M.zmLeather, mtx(p.x - Math.sin(rz) * -0.55, p.y - 0.55, p.z, 0, 0, 0)); } }
  // the poster, framed, and the cowbell on its strap beside the door
  { const Wb = kitWall('z', R.z1, -1); kitFrame(B, Wb, 0.55, 2.15, 0.48, 0.67, 0.035, M.zmPosterM, null, { frame: M.zmBeamD, back: M.zmBeamD }); }
  { const Wb = kitWall('z', R.z1, -1), p = kitOnWall(Wb, -1.95, 1.62, 0.1), P = zmP(B, p.x, p.y, p.z, PI);
    P(latheG([[0, 0], [0.09, 0], [0.1, 0.02], [0.085, 0.1], [0.06, 0.18], [0.035, 0.22], [0, 0.23]], 18), M.zmBrass, 0, -0.3, 0, PI, 0, 0); P(new THREE.TorusGeometry(0.15, 0.03, 4, 32), M.zmRed, 0, -0.02, -0.03, 0, 0, 0, 1, 1.75, 0.35);
    for (let k = 0; k < 9; k++) { const a = PI / 2 + 0.5 + k * 0.6; P(new THREE.CircleGeometry(0.011, 8), M.zmCeramW, Math.cos(a) * 0.15, -0.02 + Math.sin(a) * 0.26, 0.012); } P(cylG(0.012, 0.012, 0.06, 6), M.zmIron, 0, 0.27, -0.02, PI / 2, 0, 0); }
}
// ---------- the chandelier: a wrought-iron ring of candle lights on chains from the collar tie ----------
function zmChandelier(B) { const M = MATS, [x, z] = ZM.chand, yc = 3.18, yr = 2.55, r = 0.45;
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3; addRod(B, M.zmIron, [x, yc, z], [x + Math.cos(a) * r, yr + 0.02, z + Math.sin(a) * r], 0.004, 4); }
  B.add(new THREE.TorusGeometry(r, 0.014, 6, 48), M.zmIron, mtx(x, yr, z, PI / 2, 0, 0)); B.add(new THREE.TorusGeometry(r * 0.55, 0.01, 6, 36), M.zmIron, mtx(x, yr - 0.12, z, PI / 2, 0, 0));
  for (let k = 0; k < 6; k++) { const a = k * TAU / 6; addRod(B, M.zmIron, [x + Math.cos(a) * r * 0.55, yr - 0.12, z + Math.sin(a) * r * 0.55], [x + Math.cos(a) * r, yr, z + Math.sin(a) * r], 0.006, 4); }
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + 0.2, bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r; B.add(latheG([[0, 0], [0.035, 0], [0.04, 0.012], [0.018, 0.016], [0, 0.016]], 10), M.zmIron, mtx(bx, yr + 0.01, bz));
    B.add(cylG(0.014, 0.015, 0.11, 10), M.zmWax, mtx(bx, yr + 0.08, bz)); B.add(latheG([[0, 0], [0.012, 0.008], [0.013, 0.025], [0.007, 0.045], [0, 0.055]], 8), M.zmBulb, mtx(bx, yr + 0.135, bz)); halo(bx, yr + 0.17, bz, 0.2, [1, 0.8, 0.55], 0); }
  B.add(new THREE.SphereGeometry(0.04, 10, 8), M.zmIron, mtx(x, yr - 0.16, z)); PL.zmChand = [x, yr + 0.15, z]; hitBox('The chandelier', x, yr + 0.08, z, 1.0, 0.4, 1.0, 'string'); }
// ---------- rugs: a big cream wool rug under the sofa group, the cowhide in front of the hearth ----------
function zmRugs(B) { const M = MATS;
  { const g = new THREE.PlaneGeometry(3.4, 2.7); g.rotateX(-PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3.4 / 0.5, uv.getY(i) * 2.7 / 0.5); B.add(g, M.zmBoucle, mtx(-0.75, 0.005, 3.55)); }
  if (M.zmCow && M.zmCow.map) { const g = new THREE.PlaneGeometry(1.5, 1.6); g.rotateX(-PI / 2); B.add(g, M.zmCow, mtx(2.4, 0.008, 3.95, 0, 0.35, 0)); } }
// ---------- the balcony: two larch chairs under sheepskins and check blankets, a little table with glühwein, a candle lantern, a brass telescope on
// a tripod aimed at the Matterhorn, and a small spruce in a tub with lights ----------
function zmBalconyFurn(B) {
  const M = MATS, yD = -0.04;
  const chair = (x, z, ry) => { const P = zmP(B, x, yD, z, ry); P(zmRB(0.62, 0.06, 0.58, 0.02, 2), M.zmBeam, 0, 0.42, 0.04); for (const [a, b] of [[-0.27, 0.27], [0.27, 0.27], [-0.27, -0.22], [0.27, -0.22]]) P(boxG(0.05, 0.42, 0.05), M.zmBeam, a, 0.21, b);
    P(zmRB(0.62, 0.62, 0.05, 0.02, 2), M.zmBeam, 0, 0.78, -0.3, -0.22, 0, 0); for (const s of [-1, 1]) P(boxG(0.06, 0.05, 0.6), M.zmBeam, s * 0.3, 0.64, 0.02);
    const g = new THREE.PlaneGeometry(0.6, 1.1, 6, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i), t = (v + 0.55) / 1.1; const y = t < 0.45 ? 0.455 : 0.455 + (t - 0.45) * 0.68, zz = t < 0.45 ? 0.3 - t * 1.25 : -0.26 - (t - 0.45) * 0.15; p.setXYZ(i, u, y + 0.01 * Math.sin(u * 13), zz); }
    g.computeVertexNormals(); P(g, M.zmSheep, 0, 0, 0); P(zmRB(0.5, 0.08, 0.3, 0.035, 2), M.zmCheck, 0.05, 0.5, 0.18, 0, 0.2, 0); colCirc(x, z, 0.36, 'chair'); };
  chair(ZM.seatB[0], ZM.seatB[1] + 0.08, 0.06); chair(ZM.seatB2[0], ZM.seatB2[1] + 0.08, -0.08);
  // the table between them: glühwein in two glass mugs (steam), a plate of spiced biscuits, a candle lantern
  { const tx = -0.15, tz = -1.6, ty = 0.62; B.add(cylG(0.3, 0.3, 0.04, 28), M.zmBeam, mtx(tx, yD + ty, tz)); B.add(latheG([[0, 0], [0.18, 0], [0.16, 0.03], [0.04, 0.06], [0.035, ty - 0.03], [0, ty - 0.025]], 12), M.zmBeam, mtx(tx, yD, tz)); colCirc(tx, tz, 0.3, 'table');
    for (const [dx, dz] of [[-0.1, 0.05], [0.12, -0.02]]) { B.add(latheG([[0, 0], [0.04, 0], [0.045, 0.1], [0.042, 0.1], [0.036, 0.008], [0, 0.008]], 16), M.zmGlassC, mtx(tx + dx, yD + ty + 0.02, tz + dz)); B.add(cylG(0.038, 0.036, 0.075, 14), M.zmWine, mtx(tx + dx, yD + ty + 0.06, tz + dz));
      B.add(new THREE.TorusGeometry(0.025, 0.006, 6, 12, PI), M.zmGlassC, mtx(tx + dx + 0.045, yD + ty + 0.07, tz + dz, 0, 0, -PI / 2)); B.add(new THREE.TorusGeometry(0.012, 0.005, 5, 10), M.zmOrange, mtx(tx + dx, yD + ty + 0.1, tz + dz + 0.03, PI / 2.5, 0, 0)); }
    ZM.steamB = [[tx - 0.1, yD + ty + 0.11, tz + 0.05], [tx + 0.12, yD + ty + 0.11, tz - 0.02]];
    B.add(cylG(0.09, 0.08, 0.01, 20), M.zmCeramW, mtx(tx - 0.02, yD + ty + 0.025, tz - 0.16)); for (let k = 0; k < 5; k++) B.add(zmRB(0.04, 0.008, 0.05, 0.004, 1), M.zmBread, mtx(tx - 0.02 + Math.cos(k * 1.26) * 0.04, yD + ty + 0.034 + k * 0.002, tz - 0.16 + Math.sin(k * 1.26) * 0.04, 0, k, 0)); }
  // the lantern on the deck by the right-hand post
  photoFor(() => photoPut('woodlantern', 2.2, yD, -2.15, 0.2, 1.05), () => { const lx = 2.2, lz = -2.15, P = zmP(B, lx, yD, lz, 0.2); P(boxG(0.22, 0.03, 0.22), M.zmIron, 0, 0.015, 0); P(boxG(0.24, 0.03, 0.24), M.zmIron, 0, 0.42, 0); P(latheG([[0, 0], [0.09, 0], [0.02, 0.08], [0, 0.09]], 4), M.zmIron, 0, 0.43, 0, 0, PI / 4, 0);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) P(boxG(0.016, 0.4, 0.016), M.zmIron, a * 0.105, 0.22, b * 0.105); P(boxG(0.2, 0.38, 0.2), M.zmGlassC, 0, 0.22, 0); P(cylG(0.05, 0.05, 0.16, 14), M.zmWax, 0, 0.11, 0); P(new THREE.TorusGeometry(0.05, 0.008, 5, 12), M.zmIron, 0, 0.53, 0, 0, PI / 2, 0);
    ZM.candles.push([lx, yD + 0.215, lz]); PL.zmLant = [lx, yD + 0.25, lz]; halo(lx, yD + 0.26, lz, 0.4, [1, 0.72, 0.42], 1); colCirc(lx, lz, 0.16, 'lantern'); }, ['zmIron', 'zmGlassC']);
  // the telescope: brass tube on a wooden tripod, aimed at the summit
  { const tx = 3.55, tz = -1.75, hy = 1.12, dir = new THREE.Vector3(0.0, Math.tan(16.5 * DEG), -1).normalize(); for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.4; addRod(B, M.zmBeam, [tx, yD + hy, tz], [tx + Math.cos(a) * 0.38, yD, tz + Math.sin(a) * 0.38], 0.014, 6); }
    B.add(cylG(0.03, 0.03, 0.06, 10), M.zmBrass, mtx(tx, yD + hy + 0.02, tz)); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir), m = new THREE.Matrix4().compose(new THREE.Vector3(tx, yD + hy + 0.08, tz), q, new THREE.Vector3(1, 1, 1));
    const tube = latheG([[0, -0.36], [0.022, -0.36], [0.024, -0.3], [0.03, -0.25], [0.03, 0.1], [0.038, 0.12], [0.038, 0.4], [0.042, 0.42], [0.042, 0.45], [0, 0.45]], 18); B.add(tube, M.zmBrass, m); colCirc(tx, tz, 0.3, 'scope'); hitBox('The telescope', tx, yD + hy, tz, 0.5, 0.6, 0.9, 'zmScope'); }
  // a little spruce in a wooden tub with warm lights, in the left corner
  { const sx = -4.1, sz = -1.95; B.add(latheG([[0, 0], [0.24, 0], [0.27, 0.36], [0, 0.36]], 16), M.zmBeamD, mtx(sx, yD, sz)); B.add(cylG(0.235, 0.262, 0.03, 16), M.zmSnowD, mtx(sx, yD + 0.375, sz));
    if (M.zmBranch && M.zmBranch.map) for (let y = 0.45; y < 1.5; y += 0.1) { const R = 0.4 * (1.55 - y) + 0.04, n = Math.round(5 + R * 10); for (let i = 0; i < n; i++) { const a = i / n * TAU + y * 3, L = R * 1.2 + 0.05, s = L / Math.SQRT2, g = new THREE.PlaneGeometry(s, s); g.rotateZ(-PI / 4); g.translate(L / 2 - 0.02, 0, 0); g.rotateX(-PI / 2); g.rotateZ(-0.3); B.add(g, M.zmBranch, mtx(sx, yD + y, sz, 0, a, 0)); } }
    for (let i = 0; i < 18; i++) { const t = i / 18, y = 0.5 + t * 0.95, a = t * TAU * 4, r = (0.4 * (1.55 - y) + 0.04) * 0.95; B.add(new THREE.SphereGeometry(0.01, 6, 4), M.zmTreeBulb, mtx(sx + Math.cos(a) * r, yD + y, sz + Math.sin(a) * r)); halo(sx + Math.cos(a) * r, yD + y, sz + Math.sin(a) * r, 0.1, [1, 0.78, 0.5], 3); }
    colCirc(sx, sz, 0.32, 'tub'); }
  // snowy boots by the door and a broom against the wall: someone has been out
  for (const s of [-1, 1]) { const P = zmP(B, 0.35 + s * 0.1, yD, -0.35, 0.15); P(zmRB(0.1, 0.2, 0.26, 0.04, 2), M.zmLeather, 0, 0.1, 0); P(zmRB(0.105, 0.06, 0.27, 0.03, 2), M.zmBlack, 0, 0.03, 0); P(zmRB(0.09, 0.02, 0.12, 0.01, 1), M.zmSnow, 0, 0.21, -0.04); }
  { const P = zmP(B, 4.55, yD, -0.5, 0); addRod(B, M.zmBeam, [4.6, yD + 0.25, -0.45], [4.68, yD + 1.35, -0.3], 0.012, 5); P(boxG(0.22, 0.28, 0.06), M.zmStraw, 0.04, 0.14, 0.02, 0.1, 0, 0); }
}
function zmFurnish() {
  const B = SB; ZM.candles = [];
  zmFireplace(B); zmSofa(B); zmCoffeeTable(B); zmReadingCorner(B); zmDining(B); zmTree(B); zmBed(B); zmWalls(B); zmChandelier(B); zmRugs(B); zmBalconyFurn(B);
  // candle flames: one small mesh, shown after dark or at turn-down (zmEnvPost)
  { const Bf = new Builder(); for (const [x, y, z] of ZM.candles) { Bf.add(latheG([[0, 0], [0.007, 0.008], [0.009, 0.02], [0.005, 0.035], [0, 0.045]], 8), MATS.zmFlame, mtx(x, y - 0.01, z)); halo(x, y + 0.015, z, 0.12, [1, 0.7, 0.4], 1); }
    ZM.flameG = new THREE.Group(); Bf.build(ZM.flameG, 'zmFlames'); scene.add(ZM.flameG); }
  PL.zmCandle = [-0.55, 0.75, 3.2];
}
