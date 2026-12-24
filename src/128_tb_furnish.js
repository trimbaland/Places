// ===================== 128 TROMBETA BATH: FURNISHING (lockers, bar, hall, showers, steam room, sauna, cinema) =====================
function tbSign(W, a, y, k) { const p = kitOnWall(W, a, y, 0.012); SB.add(new THREE.PlaneGeometry(0.52, 0.13), MATS['tbSign_' + k], mtx(p.x, p.y, p.z, 0, p.ry, 0)); }
function tbFurnish() {
  const wz = (c, n) => kitWall('z', c, n), wx = (c, n) => kitWall('x', c, n);
  // ---------- lockers: perforated steel doors, three tiers, along both long walls ----------
  for (const [zf, n] of [[0.5, 1], [4.4, -1]]) { const zb = n > 0 ? 0 : 4.9, z0 = Math.min(zf, zb), z1 = Math.max(zf, zb);
    const OX = [0.5 + 7 * 5.5 / 13, 0.5 + 8 * 5.5 / 13], OY = [0.1 + 1.85 / 3, 0.1 + 2 * 1.85 / 3], zi0 = z0 + (n > 0 ? 0.002 : 0), zi1 = z1 - (n > 0 ? 0 : 0.002);
    if (n > 0) { tbBox(0.5, OX[0] + 0.012, 0.1, 1.95, zi0, zi1, 'tbSteel'); tbBox(OX[1] - 0.012, 6.0, 0.1, 1.95, zi0, zi1, 'tbSteel'); tbBox(OX[0] + 0.012, OX[1] - 0.012, 0.1, OY[0] + 0.012, zi0, zi1, 'tbSteel'); tbBox(OX[0] + 0.012, OX[1] - 0.012, OY[1] - 0.012, 1.95, zi0, zi1, 'tbSteel'); tbBox(OX[0] + 0.012, OX[1] - 0.012, OY[0] + 0.012, OY[1] - 0.012, zi0, zi0 + 0.04, 'tbDark'); tbOpenLocker(OX, OY, zf); }
    else tbBox(0.5, 6.0, 0.1, 1.95, zi0, zi1, 'tbSteel');
    tbBox(0.55, 5.95, 0.03, 0.05, zf - n * 0.055 - 0.006, zf - n * 0.055 + 0.006, 'tbLedLk'); tbBox(0.55, 5.95, 0, 0.1, z0 + 0.06, z1 - 0.06, 'tbBlack'); tbBox(0.48, 6.02, 1.95, 1.99, z0, z1, 'tbBrush');
    for (let c = 0; c < 13; c++) for (let r = 0; r < 3; r++) { const x = 0.5 + (c + 0.5) * (5.5 / 13), y = 0.1 + (r + 0.5) * (1.85 / 3), M = mtx(x, y, zf + n * 0.004, 0, n > 0 ? 0 : PI, 0), L = (g, m, lx, ly, lz) => SB.add(g, m, M.clone().multiply(mtx(lx, ly, lz)), { uvOff: [0, 0] });
      if (n > 0 && c === 7 && r === 1) continue;   // the open one
      L(planeM(0.39, 0.585), MATS.tbPerf, 0, 0, 0); { const num = (n > 0 ? 0 : 39) + (2 - r) * 13 + (n > 0 ? c : 12 - c), tg = new THREE.PlaneGeometry(0.075, 0.034), uv = tg.attributes.uv, u0 = (num % 13) / 13, v0 = 1 - (Math.floor(num / 13) + 1) / 6; for (let q = 0; q < 4; q++) uv.setXY(q, u0 + uv.getX(q) / 13, v0 + uv.getY(q) / 6); L(boxG(0.079, 0.038, 0.006), MATS.tbBrass, 0, 0.23, 0.003); L(tg, MATS.tbNums, 0, 0.23, 0.0068); } L(boxG(0.022, 0.09, 0.02), MATS.tbDark, 0.15, 0, 0.012); }
    colRect(3.25, (z0 + z1) / 2, 2.75, (z1 - z0) / 2, 0, 'lockers'); }
  // the oak bench down the middle, towels and flip-flops
  { const x0 = 1.7, x1 = 4.7, zc = 2.45; for (const dz of [-0.13, 0, 0.13]) tbBox(x0, x1, 0.41, 0.45, zc + dz - 0.055, zc + dz + 0.055, 'tbOak');
    for (const x of [x0 + 0.2, x1 - 0.2]) { tbBox(x - 0.025, x + 0.025, 0, 0.41, zc - 0.17, zc - 0.12, 'tbSteel'); tbBox(x - 0.025, x + 0.025, 0, 0.41, zc + 0.12, zc + 0.17, 'tbSteel'); tbBox(x - 0.025, x + 0.025, 0.36, 0.41, zc - 0.17, zc + 0.17, 'tbSteel'); }
    colRect(2.225, zc, 0.525, 0.22, 0, 'bench'); colRect(4.0, zc, 0.7, 0.22, 0, 'bench');   // a gap at the seat (x 2.75..3.3) so the viewpoint isn't inside a collider aoBlob((x0 + x1) / 2, zc, 1.6, 0.35, 0.4);
    tbTowels(3.85, 0.45, zc, 2, 0.1); tbFlips(2.4, 0, zc + 0.55, 0.4); }
  { const W = wx(6.3, -1); kitWallBox(SB, W, 1.18, 1.62, 0.52, 0.72, 0.012, MATS.tbDark); kitWallRect(SB, W, 0.94, 1.42, 1.28, 1.96, MATS.tbRules, 0.014); { const g = SB, m = MATS.tbRules; } }
  photoPut('extinguisher', 6.12, 0.0, 3.32, -PI / 2, 0.95); colCirc(6.12, 3.32, 0.14, 'ext');
  // the pendant over the bench
  { const x = 3.15, z = 2.45, y = 2.62; addRod(SB, MATS.tbDark, [x, 3.2, z], [x, y, z], 0.006, 4);
    SB.add(latheG([[0.012, 0.02], [0.05, 0], [0.09, -0.06], [0.2, -0.19], [0.215, -0.215]], 32), MATS.tbSteel, mtx(x, y, z));
    SB.add(new THREE.SphereGeometry(0.055, 14, 10), MATS.tbBulb, mtx(x, y - 0.13, z)); PL.tbLock = [x, y - 0.25, z];
    halo(x, y - 0.14, z, 0.9, [1, 0.7, 0.4], 1); pool(x, z, 2.4, 0.75, 1); hitBox('The pendant lamp', x, y - 0.1, z, 0.45, 0.3, 0.45, 'lanterns'); }
  tbSign(wx(6.5, 1), 2.4, 2.45, 'lock'); tbSign(wx(6.5, 1), 6.1, 2.42, 'cine');
  tbFlush('tbLf');
  // ---------- the bar on the hall's north wall: neon panel, bottles, oak top, three stools ----------
  { const x0 = 6.9, x1 = 9.5, W = wz(0, 1);
    // a lit back panel in a steel frame, three glass shelves, the bottles dark against the light
    { const g = new THREE.PlaneGeometry(2.4, 1.3); SB.add(g, MATS.tbBackL, mtx(8.2, 1.8, 0.014)); } for (const [a, y, w, h] of [[8.2, 1.13, 2.52, 0.05], [8.2, 2.47, 2.52, 0.05], [6.98, 1.8, 0.05, 1.29], [9.42, 1.8, 0.05, 1.29]]) kitWallBox(SB, W, a, y, w, h, 0.05, MATS.tbBrush);
    SB.add(new THREE.PlaneGeometry(1.7, 0.32), MATS.tbSign, mtx(8.2, 2.75, 0.06)); kitWallBox(SB, W, 8.2, 2.75, 1.8, 0.4, 0.012, MATS.tbBlack);
    tbBox(x0, x1, 0, 0.95, 0.02, 0.5, 'tbSteel'); tbBox(x0 - 0.02, x1 + 0.02, 0.95, 0.98, 0.0, 0.52, 'tbBrush');
    for (const y of [1.42, 1.86]) { tbBox(7.01, 9.39, y, y + 0.012, 0.05, 0.25, 'tbGlass'); tbBox(7.01, 9.39, y + 0.001, y + 0.011, 0.248, 0.254, 'tbLedP'); for (const x of [7.03, 8.2, 9.37]) tbBox(x - 0.006, x + 0.006, y - 0.04, y, 0.05, 0.24, 'tbBrush'); }
    const bot = [['tbBottleG', 0.3], ['tbBottleA', 0.28], ['tbBottleC', 0.32], ['tbBottleB', 0.26], ['tbBottleR', 0.29], ['tbBottleA', 0.31], ['tbBottleC', 0.27]];
    for (let k = 0; k < 10; k++) { const x = 7.2 + k * 0.215 + (k % 3) * 0.012; if (!photoPut(['w_champagne', 'w_alsace', 'w_bordeaux'][k % 3], x, 0.98, 0.16 + (k % 2) * 0.05, (k % 5) * 0.2 - 0.4, 1)) SB.add(latheG([[0, 0], [0.036, 0], [0.038, 0.18], [0.016, 0.24], [0.013, 0.3], [0, 0.3]], 14), MATS.tbBottleG, mtx(x, 0.98, 0.18)); }
    // spirits: five shapes of bottle, half of them started, with paper labels and stoppers
    const PR = [[[0.036, 0], [0.038, 0.19], [0.014, 0.235], [0.013, 0.29]], [[0.045, 0], [0.046, 0.13], [0.03, 0.17], [0.014, 0.19], [0.014, 0.25]], [[0.03, 0], [0.033, 0.21], [0.013, 0.26], [0.0125, 0.32]], [[0.052, 0], [0.05, 0.1], [0.02, 0.15], [0.015, 0.21]]];
    for (let k = 0; k < 30; k++) { const row = k < 15 ? 1.432 : 1.872, i = k % 15, x = 7.12 + i * 0.158 + ((k * 7) % 5) * 0.006, P = PR[(k * 5 + (k >> 2)) % 4], top = P[3][1], m = bot[(k * 3 + (k >> 3)) % 7][0], z = 0.14 + ((k * 3) % 4) * 0.012; SB.add(latheG([[0, 0]].concat(P, [[0, top]]), 14), MATS[m], mtx(x, row, z)); tbCyl(x, z, row + top - 0.005, row + top + 0.022, 0.0165, k % 3 ? 'tbBlack' : 'tbBrass', 10); if (k % 4 !== 1) tbCyl(x, z, row + 0.045, row + 0.11, P[1][0] + 0.0008, k % 2 ? 'tbLabel' : 'tbLabelD', 14, undefined, true); }
    tbBox(x0, x1, 0, 1.04, 0.95, 1.55, 'tbRivet'); tbBox(x0 - 0.05, x1 + 0.05, 1.04, 1.1, 0.9, 1.65, 'tbOak'); tbBox(x0, x1, 1.0, 1.035, 1.55, 1.565, 'tbLedP'); tbBarTop();
    addRod(SB, MATS.tbBrush, [x0, 0.22, 1.66], [x1, 0.22, 1.66], 0.022, 10); for (const x of [x0 + 0.1, x1 - 0.1]) addRod(SB, MATS.tbBrush, [x, 0.22, 1.555], [x, 0.22, 1.66], 0.015, 6);
    halo(8.2, 0.9, 1.65, 1.3, [1, 0.3, 0.65], 3);
    colRect((x0 + x1) / 2, 1.25, (x1 - x0) / 2 + 0.05, 0.4, 0, 'bar'); colRect((x0 + x1) / 2, 0.25, (x1 - x0) / 2, 0.25, 0, 'backbar');
    for (const x of [7.3, 8.2, 9.1]) { if (photoPut('steelstool', x, 0, 1.95, x * 2.1, 0.9)) { colCirc(x, 1.95, 0.2, 'stool'); aoBlob(x, 1.95, 0.2, 0.2, 0.35); continue; } tbCyl(x, 1.95, 0, 0.02, 0.2, 'tbBrush', 24); tbCyl(x, 1.95, 0.02, 0.72, 0.03, 'tbChrome', 10); tbCyl(x, 1.95, 0.72, 0.79, 0.19, 'tbLeath', 24, 0.18);
      SB.add(new THREE.TorusGeometry(0.15, 0.012, 6, 24), MATS.tbChrome, mtx(x, 0.3, 1.95, PI / 2, 0, 0)); colCirc(x, 1.95, 0.2, 'stool'); } }
  // ---------- the hall: a leather bench, the towel shelf, a water cooler, the signs ----------
  tbBooth();
  { const x0 = 10.3, x1 = 11.9, zc = 7.2; tbBox(x0, x1, 0, 0.3, 6.96, 7.48, 'tbSteel'); tbRB((x0 + x1) / 2, 0.37, zc, x1 - x0, 0.16, 0.54, 0.05, 'tbLeath'); tbRB((x0 + x1) / 2, 0.8, 7.41, x1 - x0, 0.6, 0.15, 0.06, 'tbLeath'); for (let k = 1; k < 4; k++) tbBox(x0 + (x1 - x0) * k / 4 - 0.003, x0 + (x1 - x0) * k / 4 + 0.003, 0.52, 1.08, 7.328, 7.336, 'tbBlack');
    colRect((x0 + x1) / 2, zc, (x1 - x0) / 2, 0.3, 0, 'bench2'); aoBlob((x0 + x1) / 2, zc, 0.9, 0.4, 0.4); tbTowels(11.55, 0.45, 7.16, 1, 1.4); }
  photoPut('wetsign', 8.55, 0, 6.75, 0.5, 1); colCirc(8.55, 6.75, 0.16, 'sign');
  { const x0 = 8.7, x1 = 9.75, z0 = 7.05; for (const y of [0.15, 0.6, 1.05, 1.5]) tbBox(x0, x1, y, y + 0.025, z0, 7.48, 'tbBrush');
    for (const x of [x0, x1 - 0.03]) for (const z of [z0, 7.45]) tbBox(x, x + 0.03, 0, 1.55, z, z + 0.03, 'tbSteel');
    for (const [y, n] of [[0.175, 3], [0.625, 4], [1.075, 2]]) { tbTowels(8.98, y, 7.27, n, 0); tbTowels(9.46, y, 7.27, Math.max(1, n - 1), 0.04); }
    colRect((x0 + x1) / 2, 7.27, (x1 - x0) / 2, 0.24, 0, 'shelf'); }
  { const x = 16.68, z = 7.17; tbBox(x - 0.16, x + 0.16, 0, 1.05, z - 0.16, z + 0.16, 'tbBrush'); tbCyl(x, z, 1.05, 1.38, 0.13, 'tbBottleC', 18); tbBox(x - 0.04, x + 0.04, 0.85, 0.92, z - 0.2, z - 0.16, 'tbLedB'); colRect(x, z, 0.2, 0.2, 0, 'cooler'); }
  tbSign(wz(7.5, -1), 7.75, 2.42, 'show'); tbSign(wz(7.5, -1), 12.6, 2.35, 'steam'); tbSign(wz(7.5, -1), 15.4, 2.3, 'sauna'); tbSign(wx(17, -1), 6.1, 2.42, 'cab');
  tbFlush('tbHf');
  // ---------- showers: four open stalls with rain heads; two are running ----------
  { const zb = 10.4, h = 2.6; for (const x of [7.75, 9.0, 10.25]) { tbBox(x - 0.07, x + 0.07, 0, h - 0.02, 9.1, zb, 'tbMosL'); colRect(x, 9.75, 0.1, 0.65, 0, 'part'); }
    TB.showers = [];
    for (let k = 0; k < 4; k++) { const xc = 6.5 + (k + 0.5) * 1.25;
      addRod(SB, MATS.tbChrome, [xc, 2.3, zb - 0.01], [xc, 2.3, 9.98], 0.014, 8); tbCyl(xc, 9.93, 2.25, 2.28, 0.13, 'tbChrome', 24); tbCyl(xc, 9.93, 2.245, 2.25, 0.12, 'tbBlack', 24);
      SB.add(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 20), MATS.tbChrome, mtx(xc, 1.15, zb - 0.01, PI / 2, 0, 0)); tbBox(xc - 0.01, xc + 0.01, 1.1, 1.2, zb - 0.07, zb - 0.02, 'tbChrome');
      SB.add(new THREE.TorusGeometry(0.124, 0.005, 6, 32), MATS.tbDownC, mtx(xc, 2.247, 9.93, PI / 2, 0, 0)); tbBox(xc - 0.07, xc + 0.07, 0.0, 0.004, 9.45, 9.59, 'tbChrome'); for (let q = -2; q < 3; q++) tbBox(xc - 0.06, xc + 0.06, 0.004, 0.005, 9.52 + q * 0.024 - 0.004, 9.52 + q * 0.024 + 0.004, 'tbBlack'); TB.showers.push([xc, 9.93]);
      tbBox(xc + 0.34, xc + 0.52, 1.18, 1.195, zb - 0.11, zb, 'tbChrome'); tbCyl(xc + 0.39, zb - 0.055, 1.195, 1.36, 0.024, k % 2 ? 'tbBottleC' : 'tbLabelD', 12); tbCyl(xc + 0.46, zb - 0.055, 1.195, 1.33, 0.026, k % 2 ? 'tbBottleB' : 'tbBottleG', 12); hitBox('The tap', xc, 1.2, zb - 0.1, 0.5, 0.6, 0.25, 'tbSh' + k); }
    tbBox(6.8, 11.2, h - 0.03, h - 0.005, 8.95, 9.03, 'tbDownC'); for (const x of [7.6, 9.0, 10.4]) halo(x, h - 0.1, 9.0, 0.9, [0.85, 0.92, 1], 0); PL.tbShower = [8.6, 2.35, 8.9]; pool(9.0, 9.3, 2.6, 0.45, 0);
    for (const x of [9.4, 10.0, 10.6]) { tbBox(x - 0.015, x + 0.015, 1.62, 1.66, 7.7, 7.78, 'tbChrome'); } tbRB(10.0, 1.32, 7.76, 0.38, 0.62, 0.05, 0.02, 'tbTowel'); }
  tbFlush('tbSf');
  // ---------- steam room: two-tier mosaic benches on two walls, a round light, the glass door open into the hall ----------
  { const T = 'tbMosD'; tbBox(11.7, 14.1, 0, 0.45, 9.75, 10.4, T); tbBox(11.7, 14.1, 0.45, 0.9, 10.05, 10.4, T); tbBox(13.45, 14.1, 0, 0.45, 7.9, 9.75, T); tbBox(13.8, 14.1, 0.45, 0.9, 7.9, 10.05, T);
    colRect(13.77, 8.82, 0.33, 0.93, 0, 'sbench');
    tbCyl(12.6, 8.9, 2.48, 2.5, 0.14, 'tbDownC', 24); halo(12.6, 2.42, 8.9, 0.55, [0.85, 0.92, 1], 0); tbBox(12.85, 12.99, 0.0, 0.004, 8.85, 8.99, 'tbChrome');
    tbFlips(12.2, 0, 9.4, -0.6); tbGlassDoor(13.0, 7.5, 'tbSteel');
    // the aroma bowl on the corner bench; tap it for another scent (and another colour)
    SB.add(latheG([[0.001, 0.012], [0.09, 0.02], [0.14, 0.07], [0.15, 0.1], [0.142, 0.1], [0.13, 0.075], [0.08, 0.032], [0.001, 0.026]], 32), MATS.tbBrass, mtx(13.93, 0.9, 10.22)); SB.add(new THREE.CircleGeometry(0.135, 28), MATS.tbDownC, mtx(13.93, 0.985, 10.22, -PI / 2, 0, 0)); hitBox('The aroma bowl', 13.93, 1.0, 10.22, 0.4, 0.4, 0.4, 'tbAroma'); }
  tbFlush('tbTf');
  // ---------- sauna: slatted pine benches in two tiers on two walls, the stove and its stones, lamp, thermometer, bucket ----------
  { const slats = (x0, x1, z0, z1, y, along) => { if (along === 'x') for (let z = z0 + 0.01; z < z1 - 0.05; z += 0.115) tbBox(x0, x1, y - 0.035, y, z, z + 0.095, 'tbPineL');
      else for (let x = x0 + 0.01; x < x1 - 0.05; x += 0.115) tbBox(x, x + 0.095, y - 0.035, y, z0, z1, 'tbPineL'); };
    slats(14.32, 16.4, 9.8, 10.38, 0.95, 'x'); slats(14.32, 16.4, 9.2, 9.8, 0.5, 'x'); slats(16.4, 16.98, 7.9, 10.38, 0.95, 'z'); slats(15.8, 16.4, 7.9, 9.2, 0.5, 'z');
    tbBox(14.32, 16.4, 0, 0.9, 9.79, 9.81, 'tbPine'); tbBox(14.32, 15.8, 0, 0.46, 9.19, 9.21, 'tbPine'); tbBox(16.39, 16.41, 0, 0.9, 7.9, 9.8, 'tbPine'); tbBox(15.79, 15.81, 0, 0.46, 7.9, 9.2, 'tbPine');
    colRect(16.39, 8.55, 0.6, 0.66, 0, 'nbench');
    // the stove: black steel, glowing slots, a heap of stones, a pine guard, the flue
    const sx = 14.7, sz = 8.62; tbBox(sx - 0.27, sx + 0.27, 0, 0.72, sz - 0.27, sz + 0.27, 'tbDark'); for (let k = 0; k < 5; k++) tbBox(sx + 0.271, sx + 0.274, 0.12 + k * 0.05, 0.135 + k * 0.05, sz - 0.18, sz + 0.18, 'tbStove');
    const sg = new THREE.DodecahedronGeometry(1, 0); let s = 11; const rr = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 26; k++) { const r = 0.045 + rr() * 0.035; SB.add(sg, MATS.tbStoneS, mtx(sx + (rr() - 0.5) * 0.44, 0.74 + rr() * 0.1 + (k > 18 ? 0.05 : 0), sz + (rr() - 0.5) * 0.44, rr() * 3, rr() * 3, rr() * 3, r, r * 0.8, r)); }
    for (let k = 0; k < 7; k++) SB.add(sg, MATS.tbEmber, mtx(sx + (rr() - 0.5) * 0.4, 0.725 + rr() * 0.02, sz + (rr() - 0.5) * 0.4, rr() * 3, rr() * 3, 0, 0.05, 0.035, 0.05));   // the elements glowing up between the stones
    addRod(SB, MATS.tbDark, [sx, 0.72, sz], [sx, 2.4, sz], 0.075, 14);
    // a sand timer in its pine frame on the wall
    { const W = kitWall('x', 17, -1); kitWallBox(SB, W, 8.78, 1.85, 0.11, 0.3, 0.03, MATS.tbPineL); for (const s of [-1, 1]) SB.add(latheG(s > 0 ? [[0.004, 0], [0.024, 0.03], [0.026, 0.1], [0.0005, 0.105]] : [[0.0005, -0.105], [0.026, -0.1], [0.024, -0.03], [0.004, 0]], 14), MATS.tbGlass, mtx(16.935, 1.85, 8.78)); SB.add(latheG([[0.0005, 0], [0.023, 0], [0.02, 0.025], [0.0005, 0.045]], 14), MATS.tbLedR, mtx(16.935, 1.748, 8.78)); }
    for (const y of [0.35, 0.75]) { tbBox(sx + 0.34, sx + 0.37, y, y + 0.07, sz - 0.36, sz + 0.36, 'tbPineL'); tbBox(sx - 0.34, sx + 0.37, y, y + 0.07, sz - 0.39, sz - 0.36, 'tbPineL'); tbBox(sx - 0.34, sx + 0.37, y, y + 0.07, sz + 0.36, sz + 0.39, 'tbPineL'); }
    colRect(sx, sz, 0.4, 0.42, 0, 'stove'); hitBox('The stove', sx, 0.8, sz, 0.6, 0.3, 0.6, 'tbLoyly'); halo(sx + 0.3, 0.3, sz, 0.7, [1, 0.45, 0.15], 1);
    // the lamp: a slatted pine shade on the back wall
    { const lx = 14.85, ly = 1.85, lz = 10.36; tbBox(lx - 0.12, lx + 0.12, ly - 0.14, ly + 0.14, lz - 0.05, lz - 0.01, 'tbSaunaL'); for (let k = 0; k < 6; k++) tbBox(lx - 0.15 + k * 0.06, lx - 0.13 + k * 0.06, ly - 0.17, ly + 0.17, lz - 0.1, lz - 0.05, 'tbPineD');
      halo(lx, ly, lz - 0.12, 1.0, [1, 0.65, 0.3], 1); PL.tbSauna = [15.6, 2.0, 9.3]; pool(15.4, 9.3, 1.8, 0.5, 1); }
    SB.add(new THREE.CircleGeometry(0.11, 32), MATS.tbDial, mtx(16.985, 1.85, 8.4, 0, -PI / 2, 0)); SB.add(new THREE.TorusGeometry(0.113, 0.01, 6, 32), MATS.tbBrass, mtx(16.99, 1.85, 8.4, 0, -PI / 2, 0));
    if (!photoPut('bucket', 15.25, 0.5, 9.5, 0.6, 0.5)) SB.add(latheG([[0, 0], [0.11, 0], [0.13, 0.2], [0.125, 0.2], [0.105, 0.012], [0, 0.012]], 18), MATS.tbPineD, mtx(15.25, 0.5, 9.5)); if (!photoHas('bucket')) for (const y of [0.55, 0.66]) SB.add(new THREE.TorusGeometry(0.12 + (y - 0.5) * 0.08, 0.006, 4, 24), MATS.tbBrass, mtx(15.25, y, 9.5, PI / 2, 0, 0));
    addRod(SB, MATS.tbPineD, [15.25, 0.55, 9.5], [15.62, 0.72, 9.42], 0.012, 6); tbRB(16.1, 0.97, 10.1, 0.55, 0.04, 0.4, 0.015, 'tbTowel', 0.2);
    tbGlassDoor(15.8, 7.5, 'tbPineD'); }
  tbFlush('tbNf');
  // ---------- cinema: the screen, two risers, ten black leather recliners ----------
  { tbFilmBuild(); tbBox(0.85, 5.25, 0.75, 2.85, 11.291, 11.3, 'tbBlack'); tbCurtains();
    
    for (const [z0, z1, y] of [[7.3, 8.45, 0.22], [6.15, 7.3, 0.44]]) { tbBox(0, 5.15, 0, y, z0, z1, 'tbCarp'); tbBox(0.05, 5.12, y - 0.03, y - 0.018, z1, z1 + 0.006, 'tbLedB'); tbBox(5.15, 5.17, 0, y, z0, z1, 'tbBlack'); }
    const row = (z, y, n) => { for (let k = 0; k < n; k++) tbRecliner(3.05 + (k - (n - 1) / 2) * 0.78, y, z); };
    row(9.0, 0, 4); row(7.85, 0.22, 3); row(6.7, 0.44, 3); colRect(3.05, 9.0, 1.62, 0.42, 0, 'seats');
    tbRB(3.83, 0.62, 7.82, 0.5, 0.05, 0.42, 0.02, 'tbTowel', 0.15); tbPopcorn(2.22, 0.655, 7.83); PL.tbCine = [3.05, 2.5, 9.0]; pool(3.05, 9.8, 2.6, 0.35, 0); tbFlush('tbMf'); }
}
// a black leather recliner facing +z (the screen); y = the floor it stands on
function tbRecliner(x, y, z) { tbBox(x - 0.3, x + 0.3, y, y + 0.28, z - 0.33, z + 0.32, 'tbBlack');
  tbRB(x, y + 0.37, z + 0.02, 0.54, 0.17, 0.6, 0.06, 'tbLeath'); tbRB(x, y + 0.72, z - 0.3, 0.58, 0.72, 0.2, 0.08, 'tbLeath', 0, -0.16);
  for (const s of [-1, 1]) tbRB(x + s * 0.33, y + 0.5, z - 0.02, 0.12, 0.3, 0.66, 0.04, 'tbLeath'); tbRB(x, y + 0.24, z + 0.38, 0.5, 0.2, 0.1, 0.04, 'tbLeath'); aoBlob(x, z, 0.4, 0.42, 0.45); }
// a glass door with a steel (or pine) frame, hinged at (hx, hz) on the hall side, opened outwards into the hall
function tbGlassDoor(hx, hz, fm) { const M = mtx(hx, 0, hz - 0.03, 0, -1.6, 0), L = (g, m, lx, ly, lz) => SB.add(g, MATS[m] || m, M.clone().multiply(mtx(lx, ly, lz)), { uvOff: [0, 0] });
  L(boxG(0.7, 1.92, 0.01), 'tbGlass', -0.4, 1.02, 0); for (const [lx, ly, w, h] of [[-0.4, 0.03, 0.8, 0.06], [-0.4, 2.0, 0.8, 0.06], [-0.025, 1.02, 0.05, 2.0], [-0.775, 1.02, 0.05, 2.0]]) L(boxG(w, h, 0.04), fm, lx, ly, 0);
  for (const s of [-1, 1]) L(cylG(0.014, 0.014, 0.6, 8), 'tbChrome', -0.68, 1.05, s * 0.05); colSeg(hx, hz - 0.03, hx + 0.8 * Math.cos(1.6), hz - 0.03 - 0.8 * Math.sin(1.6), 'door'); }

// somebody's locker, left open: the door swung out, a jacket on the hook, jeans, and a phone that keeps lighting up
function tbOpenLocker(OX, OY, zf) { const w = OX[1] - OX[0], xm = (OX[0] + OX[1]) / 2, y0 = OY[0] + 0.012, M = mtx(OX[0] + 0.008, (OY[0] + OY[1]) / 2, zf + 0.004, 0, -1.95, 0), L = (g, m, lx, ly, lz) => SB.add(g, MATS[m], M.clone().multiply(mtx(lx, ly, lz)), { uvOff: [0, 0] });
  L(planeM(0.39, 0.585), 'tbPerf', 0.2, 0, 0.006); L(boxG(0.39, 0.585, 0.01), 'tbSteel', 0.2, 0, 0); L(boxG(0.079, 0.038, 0.006), 'tbBrass', 0.2, 0.23, 0.009); L(new THREE.PlaneGeometry(0.2, 0.26), 'tbMirrorS', 0.2, 0.08, -0.0058);
  addRod(SB, MATS.tbChrome, [OX[0] + 0.012, OY[1] - 0.07, 0.24], [OX[1] - 0.012, OY[1] - 0.07, 0.24], 0.008, 8);
  tbRB(xm + 0.06, y0 + 0.31, 0.26, 0.15, 0.4, 0.3, 0.06, 'tbJacket', 0.1); tbRB(xm + 0.065, y0 + 0.46, 0.27, 0.13, 0.1, 0.2, 0.045, 'tbJacket', -0.05); for (const s of [-1, 1]) tbRB(xm + 0.05, y0 + 0.25, 0.27 + s * 0.13, 0.1, 0.36, 0.09, 0.04, 'tbJacket', 0.1 * s); tbBox(xm - 0.018, xm - 0.015, y0 + 0.14, y0 + 0.48, 0.262, 0.268, 'tbChrome');
  tbRB(xm - 0.08, y0 + 0.035, 0.32, 0.2, 0.07, 0.26, 0.028, 'tbDenim', 0.08); tbRB(xm - 0.08, y0 + 0.093, 0.315, 0.18, 0.045, 0.24, 0.02, 'tbTowel', -0.04); { const T = mtx(xm - 0.085, y0 + 0.121, 0.36, -PI / 2 + 0.35, 0.25, 0); SB.add(boxG(0.072, 0.15, 0.007), MATS.tbBlack, T); SB.add(new THREE.PlaneGeometry(0.066, 0.14), MATS.tbPhoneM, T.clone().multiply(mtx(0, 0, 0.0042)), { uvOff: [0, 0] }); }
  hitBox('A phone', xm - 0.08, y0 + 0.15, 0.4, 0.24, 0.2, 0.24, 'tbPhone'); }
// on the bar: a drip mat, two beer taps, a bowl of limes, a shaker, stacked glasses, two half-finished drinks
function tbBarTop() { const y = 1.1; tbBox(7.55, 8.05, y, y + 0.012, 1.02, 1.2, 'tbBlack'); tbBox(7.6, 8.0, y, y + 0.05, 1.05, 1.13, 'tbBrush'); for (const x of [7.7, 7.9]) { tbCyl(x, 1.09, y + 0.05, y + 0.34, 0.022, 'tbChrome', 16); addRod(SB, MATS.tbChrome, [x, y + 0.3, 1.09], [x, y + 0.27, 1.18], 0.011, 8); tbCyl(x, 1.18, y + 0.22, y + 0.275, 0.01, 'tbChrome', 8); tbBox(x - 0.012, x + 0.012, y + 0.34, y + 0.47, 1.075, 1.095, x < 7.8 ? 'tbRed' : 'tbOak'); }
  tbCyl(8.9, 1.22, y, y + 0.17, 0.034, 'tbChrome', 24, 0.043); tbCyl(8.9, 1.22, y + 0.17, y + 0.21, 0.02, 'tbChrome', 20, 0.034); SB.add(new THREE.SphereGeometry(0.019, 14, 10), MATS.tbChrome, mtx(8.9, y + 0.215, 1.22)); hitBox('The shaker', 8.9, y + 0.12, 1.22, 0.2, 0.32, 0.2, 'tbShake');
  SB.add(latheG([[0.001, 0.006], [0.05, 0.008], [0.09, 0.05], [0.094, 0.05], [0.055, 0], [0.001, 0]], 26), MATS.tbDark, mtx(8.45, y, 1.12)); for (const [dx, dz, h] of [[-0.035, 0.01, 0.034], [0.03, 0.025, 0.034], [0.005, -0.038, 0.034], [0, 0.005, 0.072]]) SB.add(ellG(0.03, 0.027, 0.027, 14, 10), MATS.tbLime, mtx(8.45 + dx, y + h, 1.12 + dz, 0, dx * 20, 0));
  for (const [x, z, f] of [[8.62, 1.42, 0.75], [7.42, 1.45, 0.35]]) { tbCyl(x, z, y + 0.006, y + 0.006 + 0.1 * f, 0.033, 'tbDrink', 16); tbCyl(x, z, y, y + 0.006, 0.036, 'tbGlass', 18); tbCyl(x, z, y, y + 0.12, 0.038, 'tbGlass', 18, 0.036, true); addRod(SB, MATS.tbLedP, [x - 0.02, y + 0.02, z], [x + 0.045, y + 0.19, z + 0.02], 0.0025, 5); tbRB(x, y + 0.005 + 0.09 * f, z, 0.026, 0.022, 0.026, 0.004, 'tbBottleC', 0.4); }
  for (let k = 0; k < 6; k++) tbCyl(9.18 + (k % 3) * 0.082, 1.06 + Math.floor(k / 3) * 0.084, y, y + 0.125, 0.036, 'tbGlass', 16, 0.031, true); tbBox(7.1, 7.24, y, y + 0.05, 1.05, 1.19, 'tbTowel'); }
// the cinema: red velvet either side of the screen and a pelmet over it
function tbCurtains() { const fold = (x0, x1) => { const n = 26, g = new THREE.PlaneGeometry(1, 2.7, n, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5; p.setX(i, lerp(x0, x1, u)); p.setZ(i, 0.05 * Math.sin(u * 5.2 * TAU) + 0.012 * Math.sin(u * 17)); } g.computeVertexNormals(); return g; };
  for (const [a, b] of [[0.06, 0.92], [5.18, 6.02]]) SB.add(fold(-b, -a), MATS.tbVelv, mtx(0, 1.36, 11.16, 0, PI, 0)); SB.add((() => { const g = new THREE.PlaneGeometry(6.1, 0.34, 90, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, 0.035 * Math.sin(x * 14)); if (p.getY(i) < 0) p.setY(i, -0.12 - 0.05 * Math.abs(Math.sin(x * 2.05))); } g.computeVertexNormals(); return g; })(), MATS.tbVelv, mtx(3.1, 2.83, 11.09, 0, PI, 0)); tbBox(0.05, 6.1, 0, 0.3, 11.0, 11.27, 'tbBlack'); tbBox(0.05, 6.1, 0.285, 0.3, 10.985, 11.0, 'tbBrass'); }
function tbPopcorn(x, y, z) { const g = new THREE.CylinderGeometry(0.075, 0.055, 0.15, 4, 1, true); g.rotateY(PI / 4); SB.add(g, MATS.tbPop, mtx(x, y + 0.075, z, 0, 0.3, 0)); const R = mulberry32(5); for (let k = 0; k < 34; k++) { const r = 0.05 * Math.sqrt(R()), a = R() * TAU; SB.add(new THREE.IcosahedronGeometry(0.012 + 0.006 * R(), 0), MATS.tbTowel, mtx(x + Math.cos(a) * r, y + 0.15 + 0.022 * R() + 0.02 * (1 - r / 0.05), z + Math.sin(a) * r, R() * 3, R() * 3, 0)); } }
