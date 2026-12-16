// ===================== 122 MADRID: the city in the frame =====================
// Terrace y = 0, -Z looks WSW. Street level is MD.ST. The open plaza is the view corridor:
// low roofs flank it, the Royal Palace fills the look, the Almudena stands to the right.
// Façade photos already contain the windows. At night a shared shader lights the dark panes.
// The far band is Ollie's haze photo (roofs only) plus a painted Guadarrama. No giant ridge box.
function mdSheet(B, x0, x1, y0, y1, z, mat) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, z, x1, y0, z, x1, y1, z, x0, y1, z], 3));
  const tile = (mat && mat.userData && mat.userData.tile) || 6;
  const u = Math.abs(x1 - x0) / tile, v = Math.abs(y1 - y0) / tile;
  g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, v], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  B.add(g, mat, null);
}
function mdBays(B, x0, x1, y0, y1, z, step) {
  const w = x1 - x0, rows = Math.max(1, Math.floor((y1 - y0) / 2.7));
  const cols = Math.max(2, Math.floor(w / (step || 2.5)));
  for (let r = 0; r < rows; r++) {
    const y = y0 + 0.7 + r * ((y1 - y0 - 1.2) / rows);
    for (let i = 0; i < cols; i++) {
      const x = x0 + 0.45 + i * ((w - 0.9) / cols);
      mdBox(x, x + 0.62, y, y + 1.2, z - 0.02, z + 0.07, MATS.mdGlow, B);
    }
  }
}
function mdRand(seed) {
  let a = seed % 2147483646; if (a < 1) a += 2147483646;
  return () => { a = a * 16807 % 2147483647; return (a - 1) / 2147483646; };
}
function mdLampPost(B, x, z, h) {
  const y = MD.ST;
  mdBox(x - 0.06, x + 0.06, y, y + h, z - 0.06, z + 0.06, MATS.mdMetal, B);
  mdBox(x - 0.28, x + 0.28, y + h - 0.08, y + h, z - 0.08, z + 0.16, MATS.mdMetal, B);
  B.add(new THREE.SphereGeometry(0.11, 8, 6), MATS.mdBulb, mtx(x, y + h + 0.02, z + 0.02));
  halo(x, y + h + 0.06, z, 0.7, [1, 0.8, 0.45], 2);
}
function mdBalcony(B, x0, x1, y, z) {
  mdBox(x0, x1, y, y + 0.08, z, z + 0.62, MATS.mdStone, B);
  mdBox(x0, x1, y + 0.72, y + 0.8, z + 0.48, z + 0.62, MATS.mdMetal, B);
  mdBox(x0 - 0.04, x0 + 0.04, y, y + 0.8, z + 0.48, z + 0.62, MATS.mdMetal, B);
  mdBox(x1 - 0.04, x1 + 0.04, y, y + 0.8, z + 0.48, z + 0.62, MATS.mdMetal, B);
}
function mdHouse(B, x, z, w, d, top, mat, seed) {
  const R = mdRand(seed), y0 = MD.ST;
  if (top < y0 + 4 || w < 4) return;
  mdBox(x, x + w, y0, top - 0.35, z, z + d, mat, B);
  mdSheet(B, x + 0.15, x + w - 0.15, y0 + 0.15, top - 0.9, z + d + 0.05, mat);
  if (w > 7 && top - y0 > 6) mdBays(B, x + 0.3, x + w - 0.3, y0 + 1.2, top - 1.6, z + d + 0.08, 2.6);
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
    mdHouse(B, x, z, w, depth * (0.82 + R() * 0.2), top, faces[Math.floor(R() * faces.length)], seed + i * 17);
    x += w + gap; i++;
  }
}
function mdParked(B, x, z, ry, colr) {
  const P = kitP(B, x, MD.ST + 0.06, z, ry);
  const m = stdMat('mdCar' + Math.round(x * 10) + '_' + Math.round(z * 10), { color: colr, roughness: 0.5, metalness: 0.3 }, { noWet: true, key: 'mdcar' });
  P(boxG(1.85, 0.42, 0.82), m, 0, 0.36, 0);
  P(boxG(0.9, 0.34, 0.74), MATS.mdDark,  -0.05, 0.7, 0);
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
  mdBox(T.x0 - 0.15, T.x1 + 0.15, y0, -0.05, T.z0 - 0.7, T.z0 - 0.2, MATS.mdClose, B);
  mdBox(T.x0 - 0.3, T.x1 + 0.3, -0.14, 0.0, T.z0 - 0.9, T.z0 - 0.12, MATS.mdStone, B);
  mdBox(T.x0 - 11, T.x0 - 0.35, -1.6, 0.25, T.z0 - 0.15, T.z0 + 3.2, MATS.mdRoof, B);
  mdBox(T.x1 + 0.35, T.x1 + 12, -2.4, -0.2, T.z0 - 0.1, T.z0 + 2.8, MATS.mdStucco, B);
  mdBox(T.x1 + 0.5, T.x1 + 10, -0.2, 1.15, T.z0 + 0.4, T.z0 + 3.4, MATS.mdRoof, B);
  mdBox(T.x0 - 8, T.x0 - 0.6, -0.2, 1.8, -12.4, -9.6, MATS.mdBrick, B);
  for (const [x, z] of [[-12.2, -10.6], [12.4, -10.8]])
    mdBox(x, x + 0.42, -0.2, 1.35, z, z + 0.42, MATS.mdBrick, B);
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
  const walkers = [[-16, -9.2], [-4, -9.35], [8, -9.15], [22, -9.4], [-28, -16.7], [-12, -16.85], [4, -16.7], [18, -16.9], [0.5, -20], [-6, -24], [7, -22], [12, -28]];
  walkers.forEach((p, i) => mdPerson(B, p[0], p[1], 1.25 + (i % 3) * 0.06));
}
function mdPlaza(B) {
  const y = MD.ST;
  mdBox(-14, 20, y + 0.06, y + 0.1, -37.6, -16.5, MATS.mdFloor, B);
  mdBox(-6, 6, y + 0.12, y + 0.18, -28, -20, MATS.mdCream, B);
  B.add(cylG(3.1, 3.25, 0.38, 28), MATS.mdStone, mtx(0, y + 0.28, -24));
  B.add(cylG(2.15, 2.15, 0.12, 24), MATS.mdWater, mtx(0, y + 0.52, -24));
  B.add(latheG([[0, 0], [0.22, 0], [0.28, 0.35], [0.1, 1.15], [0.22, 1.55], [0, 1.62]], 14), MATS.mdStone, mtx(0, y + 0.5, -24));
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, x = Math.cos(a) * 5.2, z = -24 + Math.sin(a) * 3.3;
    mdLampPost(B, x, z, 3.4);
  }
  for (const [x, z] of [[-10, -20], [-10, -30], [10, -20], [10, -30], [-5, -18], [5, -18]])
    kitShrub(B, x, y + 0.12, z, { kind: 'box', h: 0.55, r: 0.38, n: 70, seed: Math.round(x * 5 + z) });
  mdBox(-13.2, -12.4, y + 0.12, y + 1.15, -22.2, -21.2, MATS.mdWood, B);
  mdBox(12.4, 13.2, y + 0.12, y + 1.15, -27.4, -26.4, MATS.mdWood, B);
}
function mdPalace(B) {
  const y0 = MD.ST, z0 = -58, z1 = -38;
  mdBox(-34, 28, y0, 11.4, z0, z1, MATS.mdPalaceF, B);
  mdSheet(B, -33.6, 27.6, y0 + 0.4, 11.1, z1 + 0.06, MATS.mdPalaceF);
  mdBays(B, -32.5, -9.2, y0 + 1.4, 10.6, z1 + 0.1, 2.35);
  mdBays(B, 9.2, 26.8, y0 + 1.4, 10.6, z1 + 0.1, 2.35);
  mdBays(B, -8.2, 9.2, y0 + 1.6, 16.2, z1 + 0.1, 2.2);
  mdBox(-34.5, 28.5, 11.15, 12.05, z0 - 0.15, z1 + 0.25, MATS.mdStone, B);
  for (let i = 0; i < 18; i++) {
    const x = -33 + i * 3.35;
    mdBox(x, x + 0.28, 12.05, 13.15, z1 + 0.05, z1 + 0.42, MATS.mdStone, B);
  }
  mdBox(-34, 28, 13.05, 13.28, z1 - 0.05, z1 + 0.5, MATS.mdStone, B);
  mdBox(-9, 10, 11.4, 17.2, z0 + 2, z1 - 0.4, MATS.mdPalaceF, B);
  mdBox(-9.4, 10.4, 17.2, 17.85, z0 + 1.4, z1 + 0.1, MATS.mdStone, B);
  mdBox(-36, 30, 10.7, 11.15, z0 + 1, z1 - 0.3, MATS.mdZinc, B);
  mdBox(-8, 9, 17.2, 17.55, z0 + 3, z1 - 1.2, MATS.mdZinc, B);
  mdBalcony(B, -8, 8, y0 + 8.4, z1);
  for (const [x, z] of [[-34, -56], [28, -56], [-34, -40], [26, -40]]) {
    mdBox(x - 2.1, x + 2.1, y0, 16.4, z - 2.1, z + 2.1, MATS.mdPalaceF, B);
    mdBox(x - 2.45, x + 2.45, 16.2, 16.9, z - 2.45, z + 2.45, MATS.mdStone, B);
    mdBox(x - 1.35, x + 1.35, 16.9, 19.6, z - 1.35, z + 1.35, MATS.mdStone, B);
    B.add(cylG(0.15, 0.4, 2.2, 8), MATS.mdStone, mtx(x, 20.6, z));
    B.add(new THREE.SphereGeometry(0.22, 8, 6), MATS.mdGlow, mtx(x, 21.8, z));
    halo(x, 21.9, z, 1.1, [1, 0.84, 0.5], 2);
  }
}
function mdCathedral(B) {
  const y0 = MD.ST, x = 36, z = -32;
  mdBox(28.5, 44, y0, 8.4, z - 7, z + 7, MATS.mdLime, B);
  mdSheet(B, 29.2, 43.4, y0 + 0.3, 8.1, z + 7.08, MATS.mdLime);
  mdBays(B, 30, 42.6, y0 + 1.2, 7.6, z + 7.14, 2.4);
  mdBox(30.2, 42.2, 8.4, 12.2, z - 5, z + 5, MATS.mdStone, B);
  mdBalcony(B, 30.4, 42, y0 + 5.2, z + 7);
  B.add(cylG(6.4, 6.9, 6.2, 24), MATS.mdStone, mtx(x, 14.6, z));
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, rad = 7.05;
    mdBox(x + Math.cos(a) * rad - 0.18, x + Math.cos(a) * rad + 0.18, 13.2, 17.2, z + Math.sin(a) * rad - 0.1, z + Math.sin(a) * rad + 0.1, MATS.mdGlow, B);
  }
  B.add(new THREE.SphereGeometry(6.35, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2), MATS.mdStone, mtx(x, 17.7, z));
  B.add(cylG(0.4, 0.85, 2.8, 10), MATS.mdStone, mtx(x, 23.4, z));
  B.add(new THREE.SphereGeometry(0.42, 8, 6), MATS.mdGlow, mtx(x, 25.0, z));
  halo(x, 25.2, z, 2.8, [1, 0.88, 0.55], 2);
}
function mdFlanks(B) {
  const low = (x) => 0.4 + Math.abs(Math.sin(x * 0.17)) * 1.1;
  mdRow(B, -29.5, -72, -15, 11, 11, (x) => low(x));
  mdRow(B, -29.5, 48, 78, 10.5, 31, (x) => 1.2 + Math.abs(Math.sin(x * 0.2)) * 2.4);
  mdRow(B, -78, -60, -36, 12, 41, () => 7.5);
  const mats = [MATS.mdOchre, MATS.mdStucco, MATS.mdBrick, MATS.mdLime, MATS.mdDark, MATS.mdPalaceF];
  const far = [
    [-70, -92, 14, 12, 8], [-52, -96, 16, 11, 14], [-30, -100, 18, 13, 11],
    [48, -94, 15, 12, 16], [66, -98, 13, 11, 9], [-8, -108, 20, 14, 18],
    [18, -112, 16, 12, 22], [-88, -84, 12, 10, 7]
  ];
  far.forEach((b, i) => mdHouse(B, b[0], b[1], b[2], b[3], b[4], mats[i % mats.length], 80 + i));
  mdRow(B, -70, -20, 16, 9, 55, () => 4.5);
  mdHouse(B, -48, -64, 11, 9, 9, MATS.mdDark, 90);
  mdHouse(B, 58, -66, 12, 10, 13, MATS.mdBrick, 91);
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
function mdSkyline() {
  const W = 1400, H = 420, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.clearRect(0, 0, W, H);
  const ridge = (colr, base, amp, ph, alpha) => {
    g.globalAlpha = alpha; g.fillStyle = colr; g.beginPath(); g.moveTo(0, base);
    for (let x = 0; x <= W; x += 5) {
      const n = Math.sin(x * 0.007 + ph) + 0.42 * Math.sin(x * 0.017 + ph * 1.7) + 0.2 * Math.sin(x * 0.0031 + ph);
      g.lineTo(x, base - amp * (0.55 + n));
    }
    g.lineTo(W, base); g.closePath(); g.fill(); g.globalAlpha = 1;
  };
  ridge('#6a5e78', 150, 70, 0.3, 0.9);
  ridge('#433c52', 188, 48, 1.4, 0.95);
  const src = (typeof PH_IMG !== 'undefined') ? PH_IMG.haze : null;
  if (src && src.width) {
    const sh = src.height * 0.46;
    g.drawImage(src, 0, src.height - sh, src.width, sh, 0, 236, W, H - 236);
    const im = g.getImageData(0, 230, W, H - 230), d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], gc = d[i + 1], b = d[i + 2];
      const l = (r + gc + b) / 3, sat = Math.max(r, gc, b) - Math.min(r, gc, b);
      if (l > 176 && sat < 78) d[i + 3] = Math.max(0, Math.min(d[i + 3], 255 - (l - 160) * 5));
    }
    g.putImageData(im, 0, 230);
  }
  const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding; tex.needsUpdate = true;
  const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 1, metalness: 0, depthWrite: false });
  mat.name = 'mdRidge'; patchStd(mat, { noWet: true, key: 'mdband' });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(640, 70), mat);
  mesh.position.set(10, 28, -170); mesh.frustumCulled = false; mesh.renderOrder = -1; scene.add(mesh);
  MD.bandMat = mat;
}
function mdCityBuild() {
  const B = SB;
  mdOurFace(B);
  mdAvenue(B);
  mdCrossStreets(B);
  mdPlaza(B);
  mdFlanks(B);
  mdPalace(B);
  mdCathedral(B);
  mdSkyline();
}
function mdCityLife() {
  const y = MD.ST + 0.06;
  MD.cars = [];
  const cols = [0x1e1c1a, 0x8e3030, 0xd8d4cc, 0x243044, 0x3a332c, 0x14283c, 0x4a4038];
  for (let i = 0; i < 7; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(boxG(1.9, 0.46, 0.84), MATS.mdCar.clone());
    body.material.color = col(cols[i % cols.length]); body.position.y = 0.36; g.add(body);
    const cab = new THREE.Mesh(boxG(0.86, 0.34, 0.72), MATS.mdDark); cab.position.set(-0.06, 0.72, 0); g.add(cab);
    const hl = new THREE.Mesh(boxG(0.08, 0.1, 0.62), MATS.mdHead); hl.position.set(0.96, 0.32, 0); g.add(hl);
    const tl = new THREE.Mesh(boxG(0.06, 0.08, 0.5), MATS.mdGlow); tl.position.set(-0.96, 0.34, 0); g.add(tl);
    const lane = i % 2;
    g.position.set(-46 + i * 13, y, lane ? -11.7 : -14.5);
    g.rotation.y = lane ? Math.PI / 2 : -Math.PI / 2;
    scene.add(g);
    MD.cars.push({ g: g, dir: lane ? 1 : -1, v: 4.2 + (i % 3) * 0.7 });
  }
  MD.birds = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), MATS.mdBird);
    body.scale.set(2.1, 0.35, 0.7); g.add(body);
    const wing = new THREE.Mesh(boxG(0.55, 0.02, 0.12), MATS.mdBird);
    wing.position.y = 0.02; g.add(wing);
    scene.add(g);
    MD.birds.push({ g: g, a: i * 0.7, r: 8 + (i % 4) * 3.5, y: 9 + (i % 5) * 1.5, s: 0.22 + (i % 3) * 0.05, cx: (i % 2 ? 6 : -4) });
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
