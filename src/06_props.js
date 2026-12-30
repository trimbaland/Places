// ===================== 06 PROPS =====================
const CUSH = [0xe8407a, 0xf08a24, 0x22b5a8, 0xf2c230, 0x8cc63f, 0x9b4fc0, 0xe8553a];
const HAMMOCKS = [], BOATS = [], BOAT_LAMPS = [];
function latheG(pts, seg) { return new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg || 18); }
function ellG(rx, ry, rz, ws, hs) { const g = new THREE.SphereGeometry(1, ws || 12, hs || 9); g.scale(rx, ry, rz); return g; }
function lumpy(g, amt, f, seed) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + amt * (vnoise(x * f + seed * 3.1, y * f + z * f * 0.7, seed | 0) * 2 - 1); p.setXYZ(i, x * n, y * n, z * n); } g.computeVertexNormals(); return g; }
function vcolor(g, fn) { const p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const c = fn(p.getX(i), p.getY(i), p.getZ(i)); a[i * 3] = c[0]; a[i * 3 + 1] = c[1]; a[i * 3 + 2] = c[2]; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
function lin(hex) { const c = col(hex); return [c.r, c.g, c.b]; }
function LW(x, z, ry, lx, lz) { const c = Math.cos(ry), s = Math.sin(ry); return [x + lx * c + lz * s, z - lx * s + lz * c]; }
function faceRY(dx, dz) { return Math.atan2(-dx, -dz); }
// ---------- tables & chairs ----------
function propTable(x, z, ry) {
  const F = FLOOR_Y, B = SB, M = MATS.woodWarm, T = 0.75;
  for (const k of [-1, 0, 1]) { const [px, pz] = LW(x, z, ry, 0, k * 0.261); B.add(boxG(0.78, 0.04, 0.255), M, mtx(px, F + T - 0.02, pz, 0, ry, 0), { uvOff: [rnd(5), rnd(5)] }); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const [lx, lz] = LW(x, z, ry, sx * 0.33, sz * 0.33); B.add(boxG(0.05, T - 0.04, 0.05), M, mtx(lx, F + (T - 0.04) / 2, lz, 0, ry, 0)); aoBlob(lx, lz, 0.08, 0.08, 0.3); }
  for (const s of [-1, 1]) { const [ax, az] = LW(x, z, ry, 0, s * 0.33); B.add(boxG(0.61, 0.07, 0.02), M, mtx(ax, F + T - 0.075, az, 0, ry, 0)); const [bx, bz] = LW(x, z, ry, s * 0.33, 0); B.add(boxG(0.02, 0.07, 0.61), M, mtx(bx, F + T - 0.075, bz, 0, ry, 0)); }
  aoBlob(x, z, 0.45, 0.45, 0.3); colRect(x, z, 0.41, 0.41, ry, 'table'); reg('table', x, F, z, 0.41, F);
}
function propChair(x, z, ry, cush) {
  const F = FLOOR_Y, B = SB, R = MATS.rattan;
  const P = (lx, ly, lz) => { const [wx, wz] = LW(x, z, ry, lx, lz); return [wx, F + ly, wz]; };
  for (const [lx, lz] of [[-0.21, -0.19], [0.21, -0.19], [-0.21, 0.2], [0.21, 0.2]]) { addRod(B, R, P(lx, 0, lz), P(lx * 0.96, 0.41, lz * 0.96), 0.017, 6); const q = P(lx, 0, lz); aoBlob(q[0], q[2], 0.06, 0.06, 0.25); }
  addRod(B, R, P(-0.2, 0.12, -0.18), P(0.2, 0.12, -0.18), 0.01, 5); addRod(B, R, P(-0.2, 0.12, 0.19), P(0.2, 0.12, 0.19), 0.01, 5);
  B.add(boxG(0.48, 0.035, 0.46), R, mtx(...P(0, 0.42, 0), 0, ry, 0));
  const bg = new THREE.CylinderGeometry(0.3, 0.28, 0.44, 14, 1, true, -1.15, 2.3); const uv = bg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.69, uv.getY(i) * 0.44); bg.userData.metric = true;
  B.add(bg, R, mtx(...P(0, 0.66, 0.02), 0, ry, 0));
  for (let k = 0; k < 7; k++) { const a0 = -1.15 + k * 2.3 / 7, a1 = a0 + 2.3 / 7; addRod(B, R, P(Math.sin(a0) * 0.3, 0.885, Math.cos(a0) * 0.3 + 0.02), P(Math.sin(a1) * 0.3, 0.885, Math.cos(a1) * 0.3 + 0.02), 0.014, 5); }
  B.add(roundBoxG(0.42, 0.07, 0.4, 0.03), MATS.cloth, mtx(...P(0, 0.4725, -0.01), 0, ry, 0), { color: col(cush) });
  B.add(roundBoxG(0.36, 0.3, 0.07, 0.03), MATS.cloth, mtx(...P(0, 0.66, 0.2), -0.18, ry, 0), { color: col(cush) });
  aoBlob(x, z, 0.3, 0.3, 0.3); colCirc(x, z, 0.28, 'chair'); reg('chair', x, F, z, 0.28, F);
}
// ---------- lanterns ----------
function propLantern(x, y, z, big, base) {
  const s = big ? 1.45 : 1, B = SB, Mt = MATS.metal;
  B.add(boxG(0.12 * s, 0.02 * s, 0.12 * s), Mt, mtx(x, y + 0.01 * s, z));
  B.add(boxG(0.1 * s, 0.15 * s, 0.1 * s), MATS.glass, mtx(x, y + 0.095 * s, z));
  for (const dx of [-1, 1]) for (const dz of [-1, 1]) B.add(boxG(0.008 * s, 0.16 * s, 0.008 * s), Mt, mtx(x + dx * 0.052 * s, y + 0.1 * s, z + dz * 0.052 * s));
  B.add(new THREE.ConeGeometry(0.088 * s, 0.065 * s, 4), Mt, mtx(x, y + 0.2 * s, z, 0, PI / 4, 0));
  B.add(new THREE.TorusGeometry(0.022 * s, 0.004 * s, 6, 14), Mt, mtx(x, y + 0.25 * s, z));
  B.add(cylG(0.021 * s, 0.021 * s, 0.06 * s, 10), MATS.plainVC, mtx(x, y + 0.05 * s, z), { color: col(0xf2ead8) });
  const fy = y + 0.098 * s;
  B.add(ellG(0.0075 * s, 0.017 * s, 0.0075 * s, 8, 6), MATS.flame, mtx(x, fy, z));
  halo(x, fy, z, big ? 0.5 : 0.24, big ? [1, 0.62, 0.3] : [0.85, 0.5, 0.24], 1);
  pool(x, z, big ? 1.9 : 1.1, big ? 0.55 : 0.32, 1);
  WLIGHTS.push({ x, y: fy, z, i: big ? 0.7 : 0.45, grp: 1 });
  hitBox('Lanterns', x, y + 0.12 * s, z, 0.32 * s, 0.38 * s, 0.32 * s, 'lanterns');
  if (base !== undefined) reg('lantern', x, y, z, 0.07, base);
  return fy;
}
function propPostLantern(px, pz, dirx, dirz) {
  const F = FLOOR_Y, ax = px + dirx * 0.3, az = pz + dirz * 0.3, y = F + 1.68;
  addBeam(SB, MATS.metal, [px + dirx * 0.075, F + 2.02, pz + dirz * 0.075], [ax, F + 2.02, az], 0.015, 0.015);
  addRod(SB, MATS.metal, [ax, F + 2.02, az], [ax, y + 0.25 * 1.45 + 0.02, az], 0.003, 4);
  return propLantern(ax, y, az, true);
}
// ---------- the hero table: caipirinha & snacks ----------
function propCaipirinha(x, z) {
  const T = FLOOR_Y + 0.75, B = SB;
  const gx = x + 0.1, gz = z + 0.08;
  B.add(latheG([[0, 0], [0.038, 0], [0.041, 0.003], [0.044, 0.092], [0.0415, 0.092], [0.0385, 0.013], [0, 0.013]], 28), MATS.glass, mtx(gx, T + 0.001, gz));
  B.add(new THREE.CylinderGeometry(0.0375, 0.036, 0.058, 24), MATS.liquid, mtx(gx, T + 0.013 + 0.029, gz));
  for (let i = 0; i < 16; i++) { const a = rnd(TAU), r = rnd(0, 0.028), g = new THREE.DodecahedronGeometry(rnd(0.007, 0.012), 0); g.scale(1, rnd(0.6, 1), rnd(0.7, 1.2)); B.add(g, MATS.ice, mtx(gx + Math.cos(a) * r, T + rnd(0.05, 0.088), gz + Math.sin(a) * r, rnd(3), rnd(3), rnd(3))); }
  for (let i = 0; i < 3; i++) { const g = new THREE.CylinderGeometry(0.022, 0.022, 0.018, 10, 1, false, 0, 1.3); vcolor(g, (px, py, pz) => Math.hypot(px, pz) > 0.019 ? lin(0x4f8f22) : lin(0xd6e48a)); const a = i * 2.1; B.add(g, MATS.plainVC, mtx(gx + Math.cos(a) * 0.016, T + 0.03 + i * 0.012, gz + Math.sin(a) * 0.016, rnd(-0.6, 0.6), a, rnd(-0.5, 0.5))); }
  { const g = new THREE.CylinderGeometry(0.022, 0.022, 0.017, 12, 1, false, 0, 1.4); vcolor(g, (px, py, pz) => Math.hypot(px, pz) > 0.019 ? lin(0x4f8f22) : lin(0xd6e48a)); B.add(g, MATS.plainVC, mtx(gx + 0.04, T + 0.088, gz - 0.01, 0, -0.6, PI / 2)); }
  { const g = new THREE.CylinderGeometry(0.0035, 0.0035, 0.2, 8, 10); vcolor(g, (px, py) => (Math.floor((py + 0.1) / 0.02) % 2) ? lin(0xf4f0e8) : lin(0xd23a2a)); B.add(g, MATS.plainVC, mtx(gx - 0.012, T + 0.1, gz + 0.008, 0.26, 0.4, 0)); }
  { const g = new THREE.BoxGeometry(0.15, 0.003, 0.15, 6, 1, 6); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) + rnd(0, 0.0025)); g.computeVertexNormals(); B.add(g, MATS.plainVC, mtx(x + 0.21, T + 0.0025, z - 0.1, 0, 0.3, 0), { color: col(0xf6f3ec) }); }
  const dx = x - 0.13, dz = z - 0.06;
  B.add(latheG([[0, 0], [0.06, 0], [0.074, 0.011], [0.078, 0.016], [0.074, 0.016], [0.058, 0.007], [0, 0.007]], 28), MATS.plainVC, mtx(dx, T + 0.001, dz), { color: col(0xf2eee4) });
  for (let i = 0; i < 2; i++) { const g = lumpy(new THREE.CylinderGeometry(0.045, 0.045, 0.016, 14, 1, false, 0, PI), 0.08, 30, i + 3); g.scale(1, 1, 0.9); B.add(g, MATS.plainVC, mtx(dx - 0.015 + i * 0.03, T + 0.016, dz - 0.02 + i * 0.035, 0, 0.4 + i * 2.5, 0), { color: col(0xd49a45) }); }
  for (let i = 0; i < 3; i++) B.add(lumpy(ellG(0.018, 0.015, 0.018), 0.12, 60, i), MATS.plainVC, mtx(dx + 0.03 - i * 0.02, T + 0.021, dz + 0.035 - (i % 2) * 0.02), { color: col(0xe2b45c) });
  const nx = x + 0.0, nz = z - 0.2;
  B.add(latheG([[0, 0], [0.03, 0], [0.04, 0.03], [0.038, 0.03], [0.028, 0.004], [0, 0.004]], 20), MATS.plainVC, mtx(nx, T + 0.001, nz), { color: col(0x2f6fb3) });
  for (let i = 0; i < 26; i++) { const a = rnd(TAU), r = rnd(0, 0.026); B.add(ellG(0.0065, 0.0042, 0.0045, 6, 4), MATS.plainVC, mtx(nx + Math.cos(a) * r, T + 0.012 + rnd(0, 0.014), nz + Math.sin(a) * r, rnd(3), rnd(3), 0), { color: col(pick([0xb57a45, 0xa86c3a, 0xc08a52])) }); }
  photoPut('shell', x + 0.2, T + 0.001, z - 0.17, 2.4, 0.95);   // a spider conch from the beach (Poly Haven)
  reg('caipirinha', gx, T + 0.001, gz, 0.045, T); reg('snack-dish', dx, T + 0.001, dz, 0.078, T);
}
// ---------- stools, bottles, glasses, fruit, crates, radio ----------
function propStool(x, z) {
  const F = FLOOR_Y, B = SB, M = MATS.woodWarm;
  B.add(cylG(0.17, 0.16, 0.045, 18), M, mtx(x, F + 0.72, z));
  for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; addRod(B, M, [x + Math.cos(a) * 0.19, F, z + Math.sin(a) * 0.19], [x + Math.cos(a) * 0.11, F + 0.7, z + Math.sin(a) * 0.11], 0.017, 6); aoBlob(x + Math.cos(a) * 0.19, z + Math.sin(a) * 0.19, 0.05, 0.05, 0.25); }
  for (let k = 0; k < 4; k++) { const a0 = k * PI / 2 + PI / 4, a1 = a0 + PI / 2; addRod(B, M, [x + Math.cos(a0) * 0.165, F + 0.28, z + Math.sin(a0) * 0.165], [x + Math.cos(a1) * 0.165, F + 0.28, z + Math.sin(a1) * 0.165], 0.011, 5); }
  aoBlob(x, z, 0.22, 0.22, 0.25); colCirc(x, z, 0.2, 'stool'); reg('stool', x, F, z, 0.2, F);
}
const BOTTLE_PROF = [
  [[0, 0], [0.038, 0], [0.04, 0.005], [0.04, 0.19], [0.03, 0.23], [0.014, 0.25], [0.014, 0.3], [0, 0.3]],
  [[0, 0], [0.045, 0], [0.047, 0.005], [0.047, 0.15], [0.035, 0.18], [0.015, 0.2], [0.015, 0.25], [0, 0.25]],
  [[0, 0], [0.028, 0], [0.03, 0.01], [0.027, 0.07], [0.03, 0.12], [0.02, 0.17], [0.012, 0.2], [0.012, 0.22], [0, 0.22]]];
const BOTTLE_COL = [[0.82, 0.9, 0.86], [0.55, 0.3, 0.07], [0.16, 0.42, 0.18], [0.33, 0.17, 0.05], [0.8, 0.86, 0.82]];
function propBottle(x, y, z, type, tint, label) {
  const B = SB, prof = BOTTLE_PROF[type];
  B.add(latheG(prof, 14), MATS.bottleGlass, mtx(x, y, z), { color: new THREE.Color(tint[0], tint[1], tint[2]) });
  const top = prof[prof.length - 1][1], nr = prof[prof.length - 2][0];
  B.add(cylG(nr + 0.002, nr + 0.002, 0.018, 10), MATS.plainVC, mtx(x, y + top - 0.006, z), { color: col(pick([0xb0302a, 0xc9a24a, 0x222222, 0xe8e0d0])) });
  if (label >= 0) {
    const r = (type === 1 ? 0.047 : type === 0 ? 0.04 : 0.0285) + 0.0015, h = type === 2 ? 0.045 : 0.075, ly = type === 2 ? 0.045 : 0.06;
    const g = new THREE.CylinderGeometry(r, r, h, 12, 1, true, PI / 2, PI); const uv = g.attributes.uv;
    const u0 = (label % 3) * 170 / 512, v1 = 1 - Math.floor(label / 3) * 0.5;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * 170 / 512, v1 - 0.5 + uv.getY(i) * 0.5);
    B.add(g, MATS.labels, mtx(x, y + ly + h / 2, z));
  }
}
function propWineGlass(x, y, z) { SB.add(latheG([[0, 0], [0.034, 0], [0.035, 0.003], [0.005, 0.01], [0.004, 0.085], [0.028, 0.1], [0.04, 0.14], [0.041, 0.18], [0.0395, 0.18], [0.0385, 0.14], [0.027, 0.103], [0, 0.098]], 16), MATS.glass, mtx(x, y, z, PI, 0, 0)); }
function propTumbler(x, y, z) { SB.add(latheG([[0, 0], [0.034, 0], [0.036, 0.1], [0.033, 0.1], [0.031, 0.01], [0, 0.01]], 16), MATS.glass, mtx(x, y, z)); }
function fruitLime(x, y, z) { SB.add(lumpy(ellG(0.026, 0.023, 0.023, 10, 8), 0.05, 40, x * 7), MATS.plainVC, mtx(x, y, z, 0, rnd(3), rnd(0.5)), { color: col(pick([0x5e9e2c, 0x6aa832, 0x7ab33c])) }); }
function fruitPassion(x, y, z) { SB.add(lumpy(ellG(0.034, 0.032, 0.034, 10, 8), 0.07, 30, x * 9), MATS.plainVC, mtx(x, y, z), { color: col(pick([0x4f2440, 0x5b2a4a, 0xc9a43a])) }); }
function fruitMango(x, y, z) { const g = ellG(0.045, 0.056, 0.04, 12, 9); vcolor(g, (px, py) => mix3(lin(0x7aa83a), lin(0xd8452c), sstep(-0.03, 0.05, py))); SB.add(g, MATS.plainVC, mtx(x, y, z, rnd(-0.4, 0.4), rnd(3), PI / 2 + rnd(-0.3, 0.3))); }
function fruitCoconut(x, y, z, young, s) { s = s || 1; const g = young ? ellG(0.11 * s, 0.125 * s, 0.11 * s, 12, 9) : lumpy(ellG(0.075 * s, 0.085 * s, 0.075 * s, 10, 8), 0.1, 20, x * 5); SB.add(g, MATS.plainVC, mtx(x, y, z, rnd(-0.3, 0.3), rnd(3), rnd(-0.3, 0.3)), { color: col(young ? pick([0x7a9a3a, 0x8aa648, 0x6f8f30]) : pick([0x6b4a2a, 0x7a5532, 0x5c3f24])) }); }
function fruitPineapple(x, y, z) {
  const g = ellG(0.07, 0.11, 0.07, 14, 12); vcolor(g, (px, py, pz) => { const a = Math.atan2(pz, px); const d = Math.sin(a * 8 + py * 60) * Math.sin(a * 8 - py * 60); return mix3(lin(0xc89a32), lin(0x6b5a22), sstep(0.2, 0.9, Math.abs(d))); });
  SB.add(g, MATS.plainVC, mtx(x, y + 0.11, z));
  for (let k = 0; k < 11; k++) { const a = k * 2.4, e = rnd(0.2, 0.9); const lg = new THREE.ConeGeometry(0.012, rnd(0.1, 0.16), 3); lg.scale(1, 1, 0.3); SB.add(lg, MATS.plainVC, mtx(x + Math.cos(a) * 0.01, y + 0.24, z + Math.sin(a) * 0.01, Math.cos(a) * e * 0.6, 0, -Math.sin(a) * e * 0.6), { color: col(0x4d7a3a) }); }
}
function propCrate(x, y, z, ry) {
  const B = SB, M = MATS.woodDark, w = 0.5, d = 0.34, h = 0.28;
  for (const s of [-1, 1]) for (const yy of [0.06, 0.2]) { const [ax, az] = LW(x, z, ry, 0, s * (d / 2 - 0.01)); B.add(boxG(w, 0.09, 0.015), M, mtx(ax, y + yy, az, 0, ry, 0)); const [bx, bz] = LW(x, z, ry, s * (w / 2 - 0.0075), 0); B.add(boxG(0.015, 0.09, d - 0.03), M, mtx(bx, y + yy, bz, 0, ry, 0)); }
  B.add(boxG(w - 0.03, 0.012, d - 0.03), M, mtx(x, y + 0.012, z, 0, ry, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const [cx, cz] = LW(x, z, ry, sx * (w / 2 - 0.02), sz * (d / 2 - 0.02)); B.add(boxG(0.03, h, 0.03), M, mtx(cx, y + h / 2, cz, 0, ry, 0)); }
}
function propRadio(x, y, z) {
  const B = SB, F = FLOOR_Y;
  B.add(roundBoxG(0.34, 0.22, 0.15, 0.025), MATS.woodWarm, mtx(x, y + 0.11, z));
  const fg = new THREE.PlaneGeometry(0.3, 0.17); B.add(fg, MATS.radioFace, mtx(x, y + 0.11, z - 0.0785, 0, PI, 0));
  for (const kx of [0.08, 0.13]) B.add(cylG(0.014, 0.014, 0.018, 12), MATS.brass, mtx(x - kx + 0.21 - 0.1, y + 0.035, z - 0.08, PI / 2, 0, 0));
  B.add(boxG(0.085, 0.03, 0.004), MATS.dial, mtx(x - 0.075, y + 0.16, z - 0.0765));
  hitBox('Radio', x, y + 0.11, z, 0.45, 0.32, 0.3, 'radio');
  RADIO.pos = [x, y + 0.11, z]; reg('radio', x, y, z, 0.17, y);
}
const RADIO = { pos: [0, 0, 0] };
// ---------- menu board & sign ----------
function propMenuBoard(x, z, ry) {
  const F = FLOOR_Y, B = SB, tilt = -0.2, H = 0.92, W = 0.64;
  const g = new THREE.Group(); // assemble in local space then bake
  const parts = [];
  const lm = (lx, ly, lz, rx) => { const m = mtx(x, F, z, 0, ry, 0); m.multiply(mtx(0, 0, 0, tilt, 0, 0)); m.multiply(mtx(lx, ly, lz, rx || 0, 0, 0)); return m; };
  B.add(new THREE.PlaneGeometry(W - 0.06, H - 0.06), MATS.chalk, lm(0, H / 2 + 0.08, -0.026, 0).multiply(mtx(0, 0, 0, 0, PI, 0)));
  B.add(boxG(W - 0.04, H - 0.04, 0.02), MATS.woodDark, lm(0, H / 2 + 0.08, 0));
  for (const s of [-1, 1]) { B.add(boxG(0.045, H + 0.12, 0.045), MATS.woodWarm, lm(s * (W / 2 + 0.005), (H + 0.12) / 2 - 0.0, -0.01)); B.add(boxG(W + 0.05, 0.045, 0.045), MATS.woodWarm, lm(0, s > 0 ? H + 0.1 : 0.06, -0.01)); }
  const lb = mtx(x, F, z, 0, ry, 0); lb.multiply(mtx(0, 0, 0, 0.22, 0, 0));
  for (const s of [-1, 1]) { const m = lb.clone().multiply(mtx(s * (W / 2 - 0.03), 0.5, 0.06)); B.add(boxG(0.04, 1.0, 0.035), MATS.woodWarm, m); }
  colRect(x, z + 0.0, 0.38, 0.32, ry, 'menu'); aoBlob(x, z, 0.4, 0.3, 0.35, ry); reg('menu-board', x, F, z, 0.38, F);
}
function propSign() {
  const B = SB, W = 2.2, H = 0.46, z = -4.42, yb = rafterBottom(z) + 0.25, yc = yb + 0.12 + H / 2;
  B.add(new THREE.PlaneGeometry(W - 0.06, H - 0.06), MATS.sign, mtx(0, yc, z - 0.026, 0, PI, 0));
  B.add(boxG(W - 0.04, H - 0.04, 0.02), MATS.woodDark, mtx(0, yc, z));
  for (const s of [-1, 1]) { B.add(boxG(0.04, H, 0.045), MATS.paintTurq, mtx(s * W / 2, yc, z - 0.01), { uvOff: [0.1, 0.2] }); B.add(boxG(W + 0.04, 0.04, 0.045), MATS.paintTurq, mtx(0, yc + s * H / 2, z - 0.01), { uvOff: [0.3, 0.4] }); }
  for (const s of [-0.8, 0.8]) addBox(B, MATS.wood, 0.06, yc + H / 2 - (yb - 0.2), 0.06, s, (yc + H / 2 + yb - 0.2) / 2, z + 0.05);
}
// ---------- pendant lamps over the bar ----------
function propPendant(x, z) {
  const ytop = rafterBottom(ROOF.rz) - 0.25, y = FLOOR_Y + 2.3;
  addRod(SB, MATS.metal, [x, ytop, z], [x, y + 0.16, z], 0.004, 4);
  SB.add(latheG([[0.02, 0.16], [0.07, 0.14], [0.16, 0.03], [0.19, 0.0], [0.185, -0.005], [0.155, 0.025], [0.065, 0.13], [0.018, 0.15]], 20), MATS.lampShade, mtx(x, y, z));
  SB.add(ellG(0.04, 0.05, 0.04), MATS.bulbBar, mtx(x, y + 0.05, z));
  halo(x, y + 0.04, z, 0.8, [1, 0.7, 0.4], 3); pool(x, z + 0.4, 2.4, 0.6, 3);
  WLIGHTS.push({ x, y: y + 0.04, z, i: 0.6, grp: 3 });
  hitBox('Bar lamps', x, y + 0.06, z, 0.45, 0.3, 0.45, 'barlamps');
}
// ---------- hanging basket ----------
function propBasket(x, z, ytop, ybask) {
  const B = SB;
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3; addRod(B, MATS.metal, [x, ytop, z], [x + Math.cos(a) * 0.16, ybask + 0.13, z + Math.sin(a) * 0.16], 0.003, 4); }
  B.add(latheG([[0.0, 0.0], [0.08, 0.005], [0.15, 0.05], [0.17, 0.13], [0.16, 0.13], [0.14, 0.055], [0.0, 0.01]], 16), MATS.rattan, mtx(x, ybask, z));
  // v67: trailing stems in 3-D (Ollie: no flat plants up close; they were strips with a leaf photo): stems falling over the rim with leaves along
  // them and clusters of petunias, built with the kit's leaves and florets
  if (typeof kitFlMats === 'function') { kitFlMats(); const G = [], Lf = [];
    for (let k = 0; k < 22; k++) { const a = k * 2.4 + rnd(0.3), L = rnd(0.3, 0.8), pts = [];
      for (let i = 0; i <= 8; i++) { const t = i / 8, r = 0.13 + t * 0.1 + 0.03 * Math.sin(t * 5 + k), yy = ybask + 0.13 + 0.07 * Math.sin(t * PI) - t * t * L; pts.push([x + Math.cos(a) * r, yy, z + Math.sin(a) * r]); }
      for (let i = 0; i < 8; i++) kitStem(G, pts[i], pts[i + 1], 0.0025, 0);
      for (let i = 1; i <= 8; i++) { for (let j = 0; j < 3; j++) { const az = rnd(TAU); G.push(kitColG(kitLeafG(2), kitHeadM(pts[i], [Math.cos(az), 0.3 + rnd(0.5), Math.sin(az)], rnd(0.045, 0.075), rnd(TAU)).multiply(new THREE.Matrix4().makeScale(1.6, 1, 1)), [0.08, 0.24, 0.06], [0.2, 0.42, 0.12], 0.25)); }
        if (i % 3 === 2 || i === 8) { const cl = pick(['pink', 'magenta', 'white', 'lav']); kitFloret(Lf, kitHeadM(pts[i], [Math.cos(a) * 0.6, 0.2, Math.sin(a) * 0.6], 0.032, rnd(TAU)), cl, 5); } } }
    for (const g of G) B.add(g, MATS.kitLeafV, null); for (const g of Lf) B.add(g, MATS.kitFlowerV, null); }
  for (let k = 0; k < 9; k++) { const a = rnd(TAU), r = rnd(0.05, 0.17); B.add(ellG(0.022, 0.016, 0.022, 6, 4), MATS.plainVC, mtx(x + Math.cos(a) * r, ybask + 0.15 + rnd(0.04), z + Math.sin(a) * r), { color: col(pick([0xe0407a, 0xb04ad0, 0xf2f0f0, 0xe85030])) }); }
}
// ---------- hammocks (swing on tap) ----------
function propHammock(ax, ay, az, bx, by, bz, name) {
  const g = new THREE.Group(); const mx = (ax + bx) / 2, my = (ay + by) / 2, mz = (az + bz) / 2;
  const L = Math.hypot(bx - ax, bz - az); g.position.set(mx, my, mz); g.rotation.order = 'YXZ'; g.rotation.y = Math.atan2(-(bz - az), bx - ax);
  const LB = new Builder(), S = L - 1.0, sag = 1.15, nu = 26, nv = 10, pos = [], uvs = [], idx = [];
  for (let i = 0; i <= nu; i++) {
    const u = i / nu, xl = (u - 0.5) * S, sn = Math.sin(PI * u), yc = -0.32 - sag * Math.pow(sn, 0.85), w = 0.45 * Math.pow(sn, 0.55) + 0.025;
    for (let j = 0; j <= nv; j++) { const v = j / nv * 2 - 1; pos.push(xl, yc + 0.32 * w * v * v + 0.0, v * w); uvs.push(u * S, (v + 1) * 0.5); if (i < nu && j < nv) { const a = i * (nv + 1) + j; idx.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); } }
  }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); fg.setIndex(idx); fg.computeVertexNormals();
  LB.add(fg, MATS.stripes);
  for (const s of [-1, 1]) {
    const hx = s * L / 2, ex = s * S / 2;
    for (let j = 0; j <= 6; j++) { const v = j / 6 * 2 - 1; addRod(LB, MATS.rope, [hx - s * 0.05, 0, 0], [ex, -0.33, v * 0.03], 0.006, 4); }
    LB.add(new THREE.TorusGeometry(0.035, 0.007, 6, 12), MATS.metal, mtx(hx - s * 0.04, 0.0, 0, 0, PI / 2, 0));
  }
  LB.build(g, 'hammock'); scene.add(g);
  const hm = { g, amp: 0.025, ph: rnd(TAU), w: Math.sqrt(9.8 / 1.1), name };
  HAMMOCKS.push(hm);
  const hx = mx, hz = mz; const len = L, ry = g.rotation.y;
  hitBox(name, hx, my - 1.0, hz, Math.abs(Math.cos(ry)) * len * 0.7 + 0.6, 0.7, Math.abs(Math.sin(ry)) * len * 0.7 + 0.6, 'hammock:' + (HAMMOCKS.length - 1));
  return hm;
}
// ---------- boats ----------
function makeBoat(di, L, Bm, D, sav) {
  const def = BOATS_DEF[di], LB = new Builder(), N = 26, M = 9;
  const W = t => sav ? Bm / 2 * Math.pow(Math.sin(PI * lerp(0.03, 0.8, t)), 0.55) : Bm / 2 * Math.pow(Math.sin(PI * lerp(0.03, 0.97, t)), 0.62);
  const top = t => D * (0.38 * Math.pow(1 - t, 3) + (sav ? 0.06 : 0.18) * Math.pow(t, 3));
  const bot = t => -D * Math.pow(Math.sin(PI * lerp(0.03, 0.97, t)), 0.28);
  const pt = (t, s, sg, inset) => { const a = s * PI / 2, w = Math.max(0, W(t) - (inset || 0)), b = bot(t) + (inset || 0); return [sg * w * Math.sin(a), b + (top(t) - b) * (1 - Math.cos(a)), (t - 0.5) * L]; };
  const row = di;
  const surf = (inset, mat, colr, uvf) => {
    const pos = [], uvs = [], idx = []; let vc = 0;
    for (const sg of [1, -1]) {
      const base = vc;
      for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const t = i / N, s = inset ? 0.12 + 0.88 * j / M : j / M; const p = pt(t, s, sg, inset); pos.push(...p); const h = j / M; uvs.push(sg > 0 ? t : 1 - t, 1 - (row + 0.02 + h * 0.96) / 6); vc++; }
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = base + i * (M + 1) + j; idx.push(a, a + M + 1, a + 1, a + 1, a + M + 1, a + M + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    LB.add(g, mat, null, colr ? { color: colr } : undefined);
  };
  surf(0, MATS.boats); surf(0.035, MATS.boatIn, col(sav ? 0xdcd6c8 : 0x9fb8c0));
  { const pos = [], idx = []; let vc = 0; for (const sg of [1, -1]) { const b = vc; for (let i = 0; i <= N; i++) { const t = i / N; pos.push(...pt(t, 1, sg, 0)); pos.push(...pt(t, 1, sg, 0.035)); vc += 2; } for (let i = 0; i < N; i++) { const a = b + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); LB.add(g, MATS.boatIn, null, { color: col(def.top) }); }
  if (sav) { const pos = [], idx = []; const c = pt(1, 0, 1, 0); pos.push(0, (c[1] + top(1)) / 2, c[2]); for (let j = 0; j <= M; j++) pos.push(...pt(1, j / M, 1, 0)); for (let j = M; j >= 0; j--) pos.push(...pt(1, j / M, -1, 0)); for (let k = 1; k < pos.length / 3 - 1; k++) idx.push(0, k, k + 1); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); LB.add(g, MATS.boatIn, null, { color: col(def.hull) }); }
  for (const t of sav ? [0.22, 0.45] : [0.3, 0.55, 0.78]) { const w = W(t) * 1.9; LB.add(boxG(w, 0.03, 0.2), MATS.wood, mtx(0, top(t) - 0.14, (t - 0.5) * L)); }
  let lamp = null;
  if (sav) {
    const t0 = 0.6, t1 = 0.9, zc = ((t0 + t1) / 2 - 0.5) * L, cl = (t1 - t0) * L, cw = W(0.75) * 1.5, yb = top(0.75) - 0.1;
    LB.add(boxG(cw, 0.85, cl), MATS.boatIn, mtx(0, yb + 0.425, zc), { color: col(0xf2ece0) });
    LB.add(boxG(cw + 0.16, 0.05, cl + 0.2), MATS.boatIn, mtx(0, yb + 0.875, zc), { color: col(def.top) });
    for (const s of [-1, 1]) LB.add(boxG(0.012, 0.22, 0.3), MATS.window, mtx(s * (cw / 2 + 0.003), yb + 0.55, zc));
    const mz = (0.27 - 0.5) * L; addRod(LB, MATS.wood, [0, bot(0.27) + 0.05, mz], [0, top(0.27) + 4.0, mz], 0.05, 8);
    addRod(LB, MATS.wood, [0, top(0.27) + 1.2, mz], [0, top(0.27) + 1.5, mz + 2.6], 0.03, 6);
    LB.add(ellG(0.05, 0.07, 0.05), MATS.boatLamp, mtx(0, top(0.27) + 3.6, mz + 0.08));
    lamp = [0, top(0.27) + 3.6, mz + 0.08];
  } else {
    addRod(LB, MATS.wood, [0.02, top(0.86) - 0.2, (0.86 - 0.5) * L], [0.02, top(0.86) + 1.1, (0.86 - 0.5) * L], 0.02, 6);
    LB.add(ellG(0.04, 0.055, 0.04), MATS.boatLamp, mtx(0.02, top(0.86) + 1.15, (0.86 - 0.5) * L));
    lamp = [0.02, top(0.86) + 1.15, (0.86 - 0.5) * L];
    for (const s of [-1, 1]) { const a = [s * 0.25, top(0.5) - 0.05, -0.9], b = [-s * 0.2, top(0.5) - 0.12, 1.4]; addRod(LB, MATS.wood, a, b, 0.018, 6); LB.add(boxG(0.14, 0.012, 0.45), MATS.wood, mtx(b[0] * 1.02, b[1], b[2] + 0.2, 0, Math.atan2(b[0] - a[0], b[2] - a[2]), 0)); }
  }
  LB.add(new THREE.TorusGeometry(0.16, 0.035, 6, 14), MATS.rope, mtx(0, bot(0.42) + 0.12, (0.42 - 0.5) * L, PI / 2, 0, 0));
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const wl = bot(0.5) + (top(0.5) - bot(0.5)) * 0.3; inner.position.y = -wl;
  LB.build(inner, 'boat'); g.rotation.order = 'YXZ';
  return { g, inner, lamp, L, Bm, D, bot, top, W, wl, sav };
}
function placeBoats() {
  const anch = [[0, 7.6, 2.2, 0.95, true, -22, -63, 0.35], [1, 5.8, 1.25, 0.6, false, 10, -72, -0.25], [2, 8.2, 2.4, 1.0, true, 34, -60, 0.8], [4, 5.3, 1.15, 0.56, false, -42, -90, 1.4]];
  for (const a of anch) {
    const b = makeBoat(a[0], a[1], a[2], a[3], a[4]); b.g.position.set(a[5], 0, a[6]); b.g.rotation.y = a[7]; scene.add(b.g);
    const bow = new THREE.Vector3(0, b.top(0) - b.wl - 0.05, -b.L / 2); const bw = bow.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), a[7]).add(b.g.position);
    const ax = bw.x - Math.sin(a[7]) * 6, az = bw.z - Math.cos(a[7]) * 6, ay = terrainH(ax, az);
    addRod(SB, MATS.rope, [bw.x, bw.y, bw.z], [ax, ay, az], 0.012, 4);
    BOATS.push({ g: b.g, b, base: 0, ph: rnd(TAU), fr: rnd(0.55, 0.85), ry: a[7], float: true });
    if (b.lamp) BOAT_LAMPS.push({ boat: b, local: new THREE.Vector3(b.lamp[0], b.lamp[1] - b.wl, b.lamp[2]), w: new THREE.Vector3() });
  }
  { const b = makeBoat(1, 5.0, 1.15, 0.55, false); b.g.rotation.y = -PI / 2; b.g.position.set(-120, 0, -128); scene.add(b.g); BOATS.push({ g: b.g, b, base: 0, ph: 1.3, fr: 0.7, ry: -PI / 2, float: true, moving: true, off: 40 }); if (b.lamp) BOAT_LAMPS.push({ boat: b, local: new THREE.Vector3(b.lamp[0], b.lamp[1] - b.wl, b.lamp[2]), w: new THREE.Vector3() }); }
  const beach = [[3, 5.6, 1.25, 0.6, false, -10.8, -17.0, PI + 0.25, 0.13], [5, 5.0, 1.15, 0.55, false, -15.2, -18.0, PI - 0.18, -0.1]];
  for (const a of beach) {
    const b = makeBoat(a[0], a[1], a[2], a[3], a[4]); b.g.rotation.y = a[7]; b.g.rotation.z = a[8]; b.g.position.set(a[5], 0, a[6]); b.g.updateMatrixWorld(true);
    let mn = 1e9; const v = new THREE.Vector3();
    for (let i = 0; i <= 20; i++) for (const s of [0, 0.25, 0.5, 0.75]) for (const sg of [1, -1]) { const t = i / 20, aa = s * PI / 2; v.set(sg * b.W(t) * Math.sin(aa), b.bot(t) + (b.top(t) - b.bot(t)) * (1 - Math.cos(aa)) - b.wl, (t - 0.5) * b.L); v.applyMatrix4(b.g.matrixWorld); mn = Math.min(mn, v.y - terrainH(v.x, v.z)); }
    b.g.position.y = -mn - 0.04; scene.add(b.g); b.g.updateMatrixWorld(true);
    colRect(a[5], a[6], b.Bm / 2 + 0.1, b.L / 2, a[7], 'boat'); aoBlob(a[5], a[6], b.Bm / 2 + 0.3, b.L / 2 + 0.2, 0.5, a[7]);
    BOATS.push({ g: b.g, b, float: false }); reg('beached-boat', a[5], b.g.position.y, a[6], 0.5, 'none');
    if (b.lamp) BOAT_LAMPS.push({ boat: b, local: new THREE.Vector3(b.lamp[0], b.lamp[1] - b.wl, b.lamp[2]), w: new THREE.Vector3(), beached: true });
  }
}
// ---------- beach details ----------
function beachDetails() {
  const shellMat = stdMat('shell', { color: 0xffffff, roughness: 0.5, tile: 1 }), pebMat = stdMat('pebble', { color: 0xffffff, roughness: 0.8, tile: 1 });
  const geos = [lumpy(new THREE.ConeGeometry(0.018, 0.05, 8, 3), 0.06, 80, 1), (() => { const g = new THREE.CylinderGeometry(0.03, 0.03, 0.006, 14, 1, false, -1.1, 2.2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)); p.setY(i, p.getY(i) + 0.0025 * Math.cos(a * 18)); } g.computeVertexNormals(); return g; })(), ellG(0.018, 0.009, 0.012, 10, 6)];
  const cols = [0xf2e8d8, 0xe8c8b0, 0xd8a890, 0xf6f0e8, 0xc89878, 0xe0d0c0];
  const dummy = new THREE.Object3D();
  geos.forEach((g, gi) => {
    const n = 60, im = new THREE.InstancedMesh(g, shellMat, n); let k = 0;
    while (k < n) { const x = rnd(-66, 66), s = rnd(2.5, 16), z = shoreZ(x) + s; if (Math.abs(x) < 3 && z > -9) continue; if (x < -6 && x > -19 && z < -12 && z > -22) continue; dummy.position.set(x, terrainH(x, z) - 0.004, z); dummy.rotation.set(gi === 0 ? PI / 2 + rnd(-0.2, 0.2) : rnd(-0.15, 0.15), rnd(TAU), rnd(-0.15, 0.15)); dummy.scale.setScalar(rnd(0.7, 1.3)); dummy.updateMatrix(); im.setMatrixAt(k, dummy.matrix); im.setColorAt(k, col(pick(cols))); k++; }
    im.castShadow = false; im.receiveShadow = true; scene.add(im); STATS.draws++; instLod(im, null, 25);
  });
  const pg = lumpy(new THREE.IcosahedronGeometry(0.03, 1), 0.25, 30, 4); pg.scale(1, 0.55, 0.8);
  const pm = new THREE.InstancedMesh(pg, pebMat, 90);
  for (let k = 0; k < 90; k++) { const x = rnd(-66, 66), s = rnd(0.5, 9), z = shoreZ(x) + s; dummy.position.set(x, terrainH(x, z) - 0.006, z); dummy.rotation.set(0, rnd(TAU), 0); dummy.scale.setScalar(rnd(0.5, 1.6)); dummy.updateMatrix(); pm.setMatrixAt(k, dummy.matrix); pm.setColorAt(k, col(pick([0x8a8278, 0x6e665e, 0xa89a88, 0x5a524c]))); }
  pm.receiveShadow = true; scene.add(pm); STATS.draws++; instLod(pm, null, 25);
  for (const [x0, s0, len, ry] of [[-30, 15, 2.6, 0.4], [22, 13, 1.9, -0.9], [-52, 12, 3.2, 1.2]]) {
    const z0 = shoreZ(x0) + s0, pts = [];
    for (let i = 0; i <= 5; i++) { const t = i / 5, x = x0 + Math.cos(ry) * len * (t - 0.5) + Math.sin(t * 5) * 0.08, z = z0 - Math.sin(ry) * len * (t - 0.5); pts.push(new THREE.Vector3(x, terrainH(x, z) + 0.05 - t * 0.02, z)); }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.09, 8, false); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len, uv.getY(i) * 0.56); g.userData.metric = true;
    SB.add(g, MATS.wood, null); aoBlob(x0, z0, len / 2 + 0.1, 0.25, 0.4, -ry); colCirc(x0, z0, 0.4, 'driftwood');
    const b = pts[2]; addRod(SB, MATS.wood, [b.x, b.y + 0.03, b.z], [b.x + 0.3, b.y + 0.25, b.z + 0.25], 0.03, 6);
    reg('driftwood', x0, pts[2].y - 0.05, z0, 0.3, 'none');
  }
}
// ---------- all bar props ----------
function buildProps() {
  const F = FLOOR_Y;
  // veranda tables & chairs
  propTable(-2.6, -2.5, 0.0); propChair(-2.6, -1.78, 0, CUSH[0]); propChair(-3.32, -2.6, -PI / 2, CUSH[2]);
  propTable(2.6, -2.5, 0.08); propChair(2.6, -1.78, 0, CUSH[1]); propChair(3.32, -2.6, PI / 2, CUSH[4]);
  propTable(-2.5, -0.15, 0.05); propChair(-3.22, -0.15, -PI / 2, CUSH[3]); propChair(-1.78, -0.15, PI / 2, CUSH[5]);
  propTable(2.5, -0.15, -0.05); propChair(3.22, -0.15, PI / 2, CUSH[6]); propChair(1.78, -0.15, -PI / 2, CUSH[2]);
  propCaipirinha(-2.6, -2.5);
  const TT = F + 0.75;
  propLantern(-2.85, TT, -2.75, false, TT); propLantern(2.75, TT, -2.7, false, TT); propLantern(-2.6, TT, -0.3, false, TT); propLantern(2.6, TT, -0.3, false, TT);
  PL.hero = [-2.85, TT + 0.48, -2.75];
  propPostLantern(-1.5, -4.0, 0, -1); propPostLantern(1.5, -4.0, 0, -1); propPostLantern(-4.5, -4.0, -0.7, -0.7); propPostLantern(4.5, -4.0, 0.7, -0.7);
  PL.post = [-1.5, F + 1.78, -4.3];
  for (const x of [-2.6, -1.6, -0.6, 0.4, 1.4]) propStool(x, 1.85);
  propPendant(-1.1, 1.0); propPendant(1.1, 1.0);
  PL.bar = [1.1, F + 2.34, 1.0];
  // shelves: bottles & glassware
  const wz = 5.9 - 0.03 - 0.13;
  let li = 0;
  for (const [sy, x0, x1] of [[1.2, -3.3, 0.1], [1.56, -3.3, 0.1], [1.92, -3.3, 0.1]]) {
    for (let x = x0; x < x1; x += rnd(0.1, 0.13)) { const t = rnd() < 0.55 ? 0 : (rnd() < 0.5 ? 1 : 2); const tint = t === 2 ? pick([BOTTLE_COL[2], BOTTLE_COL[4]]) : pick(BOTTLE_COL); propBottle(x, F + sy + 0.015, wz + rnd(-0.04, 0.04), t, tint, t === 2 ? (rnd() < 0.5 ? 3 : 4) : (t === 1 ? 2 : (li++ % 2))); }
  }
  for (let x = 0.75; x < 1.25; x += 0.085) for (let k = 0; k < 2; k++) propTumbler(x, F + 1.56 + 0.015 + k * 0.1, wz - 0.02);
  for (let x = 1.45; x < 2.3; x += 0.11) propBottle(x, F + 1.56 + 0.015, wz, 2, BOTTLE_COL[4], 5);
  for (let x = 0.75; x < 2.3; x += 0.12) propBottle(x, F + 1.92 + 0.015, wz, rnd() < 0.5 ? 0 : 1, pick(BOTTLE_COL), rnd() < 0.5 ? 0 : 2);
  propRadio(1.65, F + 1.2 + 0.015, wz + 0.02);
  for (let x = 0.75; x < 1.35; x += 0.09) propTumbler(x, F + 1.2 + 0.015, wz);
  // glass rack hanging under the tie beam
  const tieBot = eaveBeamTop() - 0.40;
  for (const zz of [2.52, 2.7]) addBox(SB, MATS.woodDark, 1.9, 0.04, 0.03, -1.5, tieBot - 0.02, zz);
  for (let x = -2.35; x <= -0.65; x += 0.19) for (const zz of [2.52, 2.7]) propWineGlass(x, tieBot - 0.04, zz);
  // counter-top fruit & drinks
  const CT = F + 1.075;
  if (!photoPut('burlbowl', 0.9, CT + 0.001, 2.62, 0.4, 1)) SB.add(latheG([[0, 0], [0.1, 0], [0.15, 0.06], [0.148, 0.065], [0.095, 0.008], [0, 0.008]], 20), MATS.woodWarm, mtx(0.9, CT + 0.001, 2.62));
  for (let k = 0; k < 12; k++) { const a = rnd(TAU), r = rnd(0, 0.09); fruitLime(0.9 + Math.cos(a) * r, CT + 0.03 + (r < 0.05 ? 0.03 : 0.01), 2.62 + Math.sin(a) * r); }
  SB.add(latheG([[0, 0], [0.09, 0], [0.13, 0.055], [0.128, 0.06], [0.085, 0.008], [0, 0.008]], 20), MATS.plainVC, mtx(-0.4, CT + 0.001, 2.64), { color: col(0x2f9e98) });
  for (let k = 0; k < 7; k++) { const a = k * 0.9, r = k ? 0.06 : 0; fruitPassion(-0.4 + Math.cos(a) * r, CT + 0.04 + (k ? 0 : 0.03), 2.64 + Math.sin(a) * r); }
  for (const [x, z] of [[-2.4, 2.6], [-2.15, 2.68]]) fruitCoconut(x, CT + 0.12, z, true, 0.95);
  addRod(SB, MATS.plainVC, [-2.4, CT + 0.2, 2.6], [-2.43, CT + 0.32, 2.58], 0.004, 6);
  // fruit crates at the west end of the counter
  propCrate(-3.85, F, 2.7, 0.1); propCrate(-3.85, F + 0.29, 2.7, -0.05); propCrate(-3.8, F, 3.25, 0.05);
  for (let k = 0; k < 3; k++) fruitPineapple(-3.98 + k * 0.14, F + 0.3, 2.7);
  for (let k = 0; k < 7; k++) fruitMango(-4.0 + (k % 4) * 0.1, F + 0.32 + 0.29 + Math.floor(k / 4) * 0.05, 2.62 + (k % 2) * 0.12);
  for (let k = 0; k < 4; k++) fruitCoconut(-3.92 + (k % 2) * 0.22, F + 0.13 + Math.floor(k / 2) * 0.05, 3.18 + (k % 2) * 0.08, k % 2 === 0, 0.9);
  colRect(-3.85, 2.95, 0.33, 0.55, 0, 'crates'); aoBlob(-3.85, 2.95, 0.4, 0.6, 0.45); reg('crates', -3.85, F, 2.95, 0.3, F);
  propMenuBoard(-3.8, 1.25, faceRY(3.8, -4.2));
  propSign();
  // hanging baskets
  propBasket(-4.05, -4.48, rafterBottom(-4.48) - 0.02, F + 1.86); propBasket(4.05, -4.48, rafterBottom(-4.48) - 0.02, F + 1.86);
  propBasket(-4.85, 3.6, rafterBottom(3.6) - 0.02, F + 1.95); propBasket(4.85, 3.6, rafterBottom(3.6) - 0.02, F + 1.95);
  // hammocks: two on the veranda, one on the sand
  propHammock(-4.42, F + 1.82, -3.85, -4.42, F + 1.82, 0.85, 'Hammock');
  propHammock(4.42, F + 1.82, -3.85, 4.42, F + 1.82, 0.85, 'Hammock');
  colRect(-4.25, -1.5, 0.3, 2.0, 0, 'hammock'); colRect(4.25, -1.5, 0.3, 2.0, 0, 'hammock');
  const hp = [[-11.2, -6.6], [-15.3, -8.0]];
  for (const [x, z] of hp) { const g = terrainH(x, z); addBox(SB, MATS.wood, 0.15, 2.65, 0.15, x, g - 0.5 + 1.325, z); colCirc(x, z, 0.12, 'hpost'); aoBlob(x, z, 0.25, 0.25, 0.45); reg('hammock-post', x, g - 0.5, z, 0.1, 'embed'); }
  { const [a, b] = hp, ya = terrainH(a[0], a[1]) + 1.95, yb = terrainH(b[0], b[1]) + 1.95, dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
    propHammock(a[0] + dx / l * 0.1, ya, a[1] + dz / l * 0.1, b[0] - dx / l * 0.1, yb, b[1] - dz / l * 0.1, 'Hammock'); colRect((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, l / 2 - 0.3, 0.35, Math.atan2(-dz, dx), 'hammock'); }
}
const PL = {};

