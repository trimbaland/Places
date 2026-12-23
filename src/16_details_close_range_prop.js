// ===================== 16 DETAILS (close-range props) =====================
function genNet() {
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const g = cv.getContext('2d');
  g.clearRect(0, 0, 256, 256); g.strokeStyle = 'rgba(214,196,150,1)'; g.lineWidth = 7;
  for (let k = -256; k < 512; k += 64) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k + 256, 0); g.lineTo(k, 256); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Math.min(4, MAXANISO); TEX.net = t;
}
function triStrip(pos, colArr, wnd, ph, idx) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colArr, 3)); g.setAttribute('aWind', new THREE.Float32BufferAttribute(wnd, 2)); g.setAttribute('aPhase', new THREE.Float32BufferAttribute(ph, 1)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); if (idx) g.setIndex(idx); g.computeVertexNormals(); return g; }
// festive paper flags (bandeirinhas) strung under the roof
function flagStrings() {
  const F = FLOOR_Y, EB = eaveBeamTop(), top = rafterBottom(1.0) - 0.45, cols = [0xd8452c, 0xf2c94c, 0x2f8a4a, 0x2f6fb3, 0xe85a9a, 0xf08a24, 0xf4f0e6, 0x9b4fc0].map(col);
  const lines = [[[-4.45, EB - 0.26, -3.92], [4.45, EB - 0.26, -3.92], 0.2], [[-4.4, EB - 0.3, -3.85], [0, top, 0.95], 0.25], [[4.4, EB - 0.3, -3.85], [0, top, 0.95], 0.25], [[-4.4, EB - 0.3, 5.82], [0, top, 1.05], 0.22], [[4.4, EB - 0.3, 5.82], [0, top, 1.05], 0.22]];
  lines.forEach(([a, b, sag], li) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.round(L / 0.24), ph = li * 2.1 + 0.5;
    const P = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)];
    const hx = (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[2] - a[2]), hz = (b[2] - a[2]) / Math.hypot(b[0] - a[0], b[2] - a[2]);
    const pos = [], cl = [], wd = [], pp = [];
    for (let i = 1; i < n; i++) {
      const t = i / n, p = P(t), w = 0.3 * Math.sin(PI * t), c = cols[(i + li) % cols.length], tw = 0.075, drop = rnd(0.17, 0.21), sk = rnd(-0.02, 0.02);
      pos.push(p[0] - hx * tw, p[1], p[2] - hz * tw, p[0] + hx * tw, p[1], p[2] + hz * tw, p[0] + hx * sk, p[1] - drop, p[2] + hz * sk);
      for (let k = 0; k < 3; k++) cl.push(c.r, c.g, c.b); wd.push(0, w, 0, w, 0, w + 0.35); pp.push(ph, ph, ph + 0.4);
      const q = P((i + 1) / n); if (i < n - 1) { const g = cylG(0.0025, 0.0025, 1, 4, true); const m = beamM(p[0], p[1], p[2], q[0], q[1], q[2]); g.rotateZ(-PI / 2); g.scale(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), 1, 1); SB.add(g, MATS.wire, m.m, { wind: [0, w], phase: ph }); }
    }
    SB.add(triStrip(pos, cl, wd, pp), MATS.flagVC);
    { const p = P(1 / n), g = cylG(0.0025, 0.0025, 1, 4, true), m = beamM(a[0], a[1], a[2], p[0], p[1], p[2]); g.rotateZ(-PI / 2); g.scale(Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]), 1, 1); SB.add(g, MATS.wire, m.m); }
  });
}
function beerCrate(x, y, z, ry, c) {
  SB.add(boxG(0.36, 0.2, 0.28), MATS.plainVC, mtx(x, y + 0.1, z, 0, ry, 0), { color: col(c) });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const [bx, bz] = LW(x, z, ry, -0.135 + i * 0.09, -0.09 + j * 0.09); SB.add(cylG(0.012, 0.012, 0.12, 8), MATS.bottleGlass, mtx(bx, y + 0.26, bz), { color: new THREE.Color(0.3, 0.15, 0.04) }); SB.add(cylG(0.014, 0.014, 0.01, 8), MATS.plainVC, mtx(bx, y + 0.325, bz), { color: col(0xc9a24a) }); }
  aoBlob(x, z, 0.24, 0.2, 0.35, -ry);
}
function beerBottle(x, y, z, tilt, ry) {
  SB.add(latheG([[0, 0], [0.031, 0], [0.032, 0.005], [0.032, 0.145], [0.017, 0.19], [0.013, 0.225], [0, 0.225]], 14), MATS.bottleGlass, mtx(x, y, z, tilt || 0, ry || 0, 0), { color: new THREE.Color(0.32, 0.15, 0.04) });
  if (!tilt) { const g = new THREE.CylinderGeometry(0.0335, 0.0335, 0.06, 12, 1, true, PI / 2, PI); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 2 * 170 / 512 + uv.getX(i) * 170 / 512, uv.getY(i) * 0.5); SB.add(g, MATS.labels, mtx(x, y + 0.07, z, 0, ry || 0, 0)); SB.add(cylG(0.015, 0.015, 0.008, 8), MATS.plainVC, mtx(x, y + 0.229, z), { color: col(0xc9a24a) }); }
}
function beerGlass(x, y, z) { propTumbler(x, y, z); SB.add(new THREE.CylinderGeometry(0.031, 0.03, 0.07, 16), MATS.beerLiq, mtx(x, y + 0.01 + 0.035, z)); SB.add(new THREE.CylinderGeometry(0.0315, 0.031, 0.012, 16), MATS.plainVC, mtx(x, y + 0.086, z), { color: col(0xf6efe0) }); }
function budVase(x, y, z, fc) {
  SB.add(latheG([[0, 0], [0.03, 0], [0.032, 0.03], [0.012, 0.09], [0.014, 0.12], [0.012, 0.12], [0.01, 0.09], [0, 0.005]], 14), MATS.bottleGlass, mtx(x, y, z), { color: new THREE.Color(0.55, 0.78, 0.82) });
  { const q = beamM(x, y + 0.02, z, x + 0.02, y + 0.21, z + 0.01), g = cylG(0.0026, 0.003, q.L, 6, true); g.rotateZ(-PI / 2); SB.add(g, MATS.plainVC, q.m || q, { color: col(0x4a7a30) }); }
  const c1 = lin(fc), fg = hibiscusGeo({ out: c1, inn: c1.map(v => v * 0.45), st: lin(0xf0c040), tip: lin(0xf6d84a) }); SB.add(fg, MATS.flowers2, mtx(x + 0.02, y + 0.215, z + 0.01, -1.1, 0.4, 0, 1.2));
  for (const s of [-1, 1]) SB.add(ellG(0.03, 0.004, 0.015, 8, 4), MATS.plainVC, mtx(x + 0.012 + s * 0.02, y + 0.16, z, 0, s * 0.6, s * 0.4), { color: col(0x3d6e2a) });
}
function flipFlops(x, y, z, ry, sole, strap) {
  for (const s of [-1, 1]) { const [fx, fz] = LW(x, z, ry + s * 0.12, s * 0.065, s * 0.03); const r = ry + s * 0.12;
    SB.add(roundBoxG(0.095, 0.016, 0.26, 0.007), MATS.plainVC, mtx(fx, y + 0.008, fz, 0, r, 0), { color: col(sole) });
    const toe = LW(fx, fz, r, 0, -0.075), l = LW(fx, fz, r, -0.043, 0.02), rr = LW(fx, fz, r, 0.043, 0.02);
    addRod(SB, MATS.plainVC, [toe[0], y + 0.017, toe[1]], [l[0], y + 0.03, l[1]], 0.005, 5); addRod(SB, MATS.plainVC, [toe[0], y + 0.017, toe[1]], [rr[0], y + 0.03, rr[1]], 0.005, 5);
    SB.b.get(MATS.plainVC).list.slice(-2).forEach(g => { const c = col(strap), a = g.attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, c.r, c.g, c.b); }); }
}
function beachChair(x, z, ry) {
  const g0 = terrainH(x, z); const P = (lx, ly, lz) => { const [wx, wz] = LW(x, z, ry, lx, lz); return [wx, g0 + ly, wz]; };
  for (const s of [-1, 1]) { addRod(SB, MATS.woodWarm, P(s * 0.27, -0.05, -0.32), P(s * 0.27, 0.78, 0.28), 0.017, 6); addRod(SB, MATS.woodWarm, P(s * 0.27, -0.05, 0.3), P(s * 0.27, 0.32, -0.22), 0.017, 6); addRod(SB, MATS.woodWarm, P(s * 0.27, 0.3, -0.33), P(s * 0.27, 0.3, 0.05), 0.015, 6); }
  addRod(SB, MATS.woodWarm, P(-0.27, 0.78, 0.28), P(0.27, 0.78, 0.28), 0.015, 6); addRod(SB, MATS.woodWarm, P(-0.27, 0.3, -0.33), P(0.27, 0.3, -0.33), 0.015, 6);
  const pos = [], uv = [], idx = [], n = 10;
  for (let i = 0; i <= n; i++) { const t = i / n, ly = lerp(0.29, 0.76, t) - Math.sin(t * PI) * 0.14, lz = lerp(-0.31, 0.27, t); for (const s of [-1, 1]) { pos.push(...P(s * 0.25, ly, lz)); uv.push(s > 0 ? 0.5 : 0, t * 1.2); } if (i < n) { const b = i * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); SB.add(g, MATS.stripes);
  colRect(x, z, 0.32, 0.36, ry, 'beachchair'); aoBlob(x, z, 0.35, 0.4, 0.3, -ry); reg('beach-chair', x, g0 - 0.05, z, 0.3, 'embed');
}
function parasol(x, z) {
  const g0 = terrainH(x, z); addRod(SB, MATS.woodWarm, [x, g0 - 0.35, z], [x + 0.06, g0 + 2.35, z + 0.08], 0.022, 8);
  const g = new THREE.ConeGeometry(1.15, 0.42, 16, 2, true); vcolor(g, (px, py, pz) => (Math.floor((Math.atan2(pz, px) + PI) / TAU * 16) % 2) ? lin(0x2f9e98) : lin(0xf4f0e6));
  SB.add(g, MATS.boatIn, mtx(x + 0.06, g0 + 2.2, z + 0.08, 0.05, 0, -0.04)); SB.add(ellG(0.04, 0.03, 0.04), MATS.woodWarm, mtx(x + 0.06, g0 + 2.43, z + 0.08));
  colCirc(x, z, 0.06, 'parasol'); reg('parasol', x, g0 - 0.35, z, 0.05, 'embed');
}
function fishingNet(ax, az, bx, bz) {
  const H = 1.85, posts = [[ax, az], [bx, bz]];
  for (const [x, z] of posts) { const g = terrainH(x, z); addBox(SB, MATS.wood, 0.1, H + 0.5, 0.1, x, g - 0.5 + (H + 0.5) / 2, z); colCirc(x, z, 0.09, 'netpost'); aoBlob(x, z, 0.2, 0.2, 0.4); reg('net-post', x, g - 0.5, z, 0.08, 'embed'); }
  const ga = terrainH(ax, az) + H - 0.05, gb = terrainH(bx, bz) + H - 0.05, L = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / L, nz = (bx - ax) / L;
  const pos = [], uv = [], idx = [], nu = 16, nv = 8;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, top = lerp(ga, gb, u) - 0.16 * Math.sin(PI * u), drape = 0.12 * Math.sin(PI * u) * Math.sin(PI * v * 0.8);
    pos.push(lerp(ax, bx, u) + nx * drape, top - v * 1.25 * (0.85 + 0.15 * Math.sin(PI * u)), lerp(az, bz, u) + nz * drape); uv.push(u * L * 1.6, v * 2); if (i < nu && j < nv) { const a = i * (nv + 1) + j; idx.push(a, a + nv + 1, a + 1, a + 1, a + nv + 1, a + nv + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); SB.add(g, MATS.net);
  for (let i = 1; i < 14; i++) { const u = i / 14; SB.add(ellG(0.035, 0.025, 0.035, 8, 5), MATS.plainVC, mtx(lerp(ax, bx, u), lerp(ga, gb, u) - 0.16 * Math.sin(PI * u) - 0.02, lerp(az, bz, u)), { color: col(0xe8792e) }); }
  colRect((ax + bx) / 2, (az + bz) / 2, L / 2, 0.18, Math.atan2(-(bz - az), bx - ax), 'net');
}
function glassFloat(x, y, z, c) {
  const top = rafterBottom(z) - 0.02; addRod(SB, MATS.rope, [x, top, z], [x, y + 0.1, z], 0.004, 4);
  SB.add(new THREE.SphereGeometry(0.09, 16, 12), MATS.bottleGlass, mtx(x, y, z), { color: col(c) });
  for (const r of [0, PI / 2]) SB.add(new THREE.TorusGeometry(0.092, 0.004, 4, 20), MATS.rope, mtx(x, y, z, 0, r, 0));
}
function buildDetails() {
  const F = FLOOR_Y, T = F + 0.75, CT = F + 1.075;
  flagStrings();
  beerCrate(1.25, F, 3.75, 0.1, 0xf2c230); beerCrate(0.82, F, 4.95, -0.2, 0xd8452c); beerCrate(-0.25, F, 4.98, 0.15, 0xf2c230);
  SB.add(boxG(0.36, 0.02, 0.22), MATS.woodWarm, mtx(-1.55, CT + 0.01, 2.56, 0, 0.08, 0));
  for (let i = 0; i < 3; i++) { const lx = -1.66 + i * 0.07, lz = 2.53 + (i % 2) * 0.05; SB.add(new THREE.SphereGeometry(0.026, 12, 6, 0, TAU, 0, PI / 2), MATS.plainVC, mtx(lx, CT + 0.046, lz, PI, 0, 0), { color: col(0x5e9e2c) }); SB.add(new THREE.CircleGeometry(0.024, 14), MATS.plainVC, mtx(lx, CT + 0.0465, lz, -PI / 2, 0, 0), { color: col(0xd8e48c) }); }
  SB.add(boxG(0.13, 0.002, 0.026), MATS.metal, mtx(-1.44, CT + 0.022, 2.6, 0, 0.5, 0)); SB.add(boxG(0.09, 0.016, 0.02), MATS.woodDark, mtx(-1.33, CT + 0.028, 2.66, 0, 0.5, 0));
  SB.add(cylG(0.012, 0.016, 0.2, 8), MATS.woodWarm, mtx(-1.2, CT + 0.016, 2.5, 0, 0.3, PI / 2));
  SB.add(latheG([[0, 0], [0.045, 0], [0.047, 0.11], [0.044, 0.11], [0.042, 0.006], [0, 0.006]], 18), MATS.glass, mtx(-1.0, CT + 0.001, 2.62)); SB.add(cylG(0.04, 0.04, 0.06, 14), MATS.plainVC, mtx(-1.0, CT + 0.036, 2.62), { color: col(0xf6f2ea) });
  for (let k = 0; k < 3; k++) SB.add(latheG([[0, 0], [0.034, 0], [0.036, 0.1], [0.033, 0.1], [0.031, 0.01], [0, 0.01]], 16), MATS.glass, mtx(-1.9, CT + 0.101 + k * 0.012, 2.6, PI, 0, 0));
  SB.add(latheG([[0, 0], [0.09, 0], [0.11, 0.18], [0.115, 0.185], [0.108, 0.185], [0.087, 0.008], [0, 0.008]], 20), MATS.metal, mtx(1.6, CT + 0.001, 2.62));
  for (let i = 0; i < 14; i++) { const a = rnd(TAU), r = rnd(0, 0.09); SB.add(new THREE.DodecahedronGeometry(rnd(0.012, 0.02), 0), MATS.ice, mtx(1.6 + Math.cos(a) * r, CT + 0.17 + rnd(0.012), 2.62 + Math.sin(a) * r, rnd(3), rnd(3), 0)); }
  for (let i = 0; i < 3; i++) beerBottle(1.6 + Math.cos(i * 2.1) * 0.05, CT + 0.06, 2.62 + Math.sin(i * 2.1) * 0.05, 0.25, i * 2.1);
  beerBottle(2.42, T + 0.001, -2.62, 0, 0.3); beerBottle(2.5, T + 0.001, -2.32, 0, -0.6); beerGlass(2.72, T + 0.001, -2.35); beerGlass(2.35, T + 0.001, -2.5);
  budVase(-2.42, T + 0.001, -2.78, 0xd8203a); budVase(2.82, T + 0.001, -2.55, 0xf05a8a); budVase(2.32, T + 0.001, -0.02, 0xf08030);
  fruitCoconut(-2.35, T + 0.12, -0.05, true, 0.92); addRod(SB, MATS.plainVC, [-2.35, T + 0.2, -0.05], [-2.4, T + 0.33, -0.08], 0.004, 6);
  SB.add(latheG([[0, 0], [0.09, 0], [0.11, 0.014], [0.115, 0.018], [0.11, 0.018], [0.088, 0.007], [0, 0.007]], 24), MATS.plainVC, mtx(2.55, T + 0.001, -0.25), { color: col(0xf2eee4) });
  for (let i = 0; i < 3; i++) SB.add(lumpy(ellG(0.06, 0.018, 0.022, 10, 6), 0.1, 30, i + 9), MATS.plainVC, mtx(2.52 + (i - 1) * 0.03, T + 0.026, -0.25 + (i - 1) * 0.04, 0, 0.5 + i * 0.3, 0), { color: col(0xc9893a) });
  flipFlops(0.75, terrainH(0.75, -5.3), -5.3, 0.3, 0xf2c230, 0x2f8a4a); flipFlops(-3.75, F, 0.55, -0.4, 0x2f6fb3, 0xf4f0e6);
  addRod(SB, MATS.woodWarm, [2.72, F + 0.18, 5.62], [2.86, F + 1.32, 5.84], 0.013, 6); SB.add(boxG(0.26, 0.2, 0.06), MATS.plainVC, mtx(2.71, F + 0.11, 5.6, 0.12, 0, 0), { color: col(0xc8a85a) });
  for (const [x, y, z, c] of [[-4.95, F + 2.05, 2.15, 0x3d8fb0], [-4.95, F + 1.85, 2.7, 0x5aa86a], [-4.95, F + 2.12, 3.25, 0xc89a40], [4.95, F + 2.0, 2.5, 0x3d8fb0], [4.95, F + 1.9, 3.1, 0x5aa86a]]) glassFloat(x, y, z, c);
  buildPot(-2.35, -5.15, 1.15); buildPot(2.35, -5.15, 1.15);
  parasol(7.3, -16.9); beachChair(6.5, -17.7, 0.2); beachChair(8.1, -17.4, -0.15);
  fishingNet(-11.4, -12.0, -14.6, -12.9);
}

