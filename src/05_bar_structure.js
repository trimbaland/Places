// ===================== 05 BAR STRUCTURE =====================
const ROOF = { k: 0.35, rz: 1.0, ze0: -4.7, ze1: 6.7, xe: 5.05 };
function eaveBeamTop() { return FLOOR_Y + 2.55; }
function rafterBottom(z) { return eaveBeamTop() + ROOF.k * (5 - Math.abs(z - ROOF.rz)); }
function rafterTop(z) { return rafterBottom(z) + 0.14 * Math.sqrt(1 + ROOF.k * ROOF.k); }
function buildBarStructure() {
  const F = FLOOR_Y, B = SB, Wd = MATS.wood, Dk = MATS.deck, EB = eaveBeamTop();
  const k = ROOF.k, nrm = 1 / Math.sqrt(1 + k * k);
  // ---- deck boards, joists, bearers, stilts, fascia ----
  addBox(B, Dk, 9.0, 0.05, 10.0, 0, F - 0.025, 1.0, 0, { uvOff: [0.3, 0.1] });
  for (let x = -4.2; x <= 4.21; x += 0.6) addBox(B, Wd, 0.05, 0.15, 9.9, x, F - 0.125, 1.0);
  for (const z of [-3.85, -1.0, 2.0, 5.85]) {
    addBox(B, MATS.woodDark, 9.0, 0.2, 0.1, 0, F - 0.3, z);
    for (const x of [-3.0, 0.0, 3.0]) { const g = terrainH(x, z) - 0.15; addBox(B, MATS.woodDark, 0.12, F - 0.4 - g, 0.12, x, (F - 0.4 + g) / 2, z); aoBlob(x, z, 0.2, 0.2, 0.45); }
  }
  addBox(B, Wd, 9.05, 0.22, 0.025, 0, F - 0.115, BAR.z0 - 0.0125);
  addBox(B, Wd, 9.05, 0.22, 0.025, 0, F - 0.115, BAR.z1 + 0.0125);
  addBox(B, Wd, 0.025, 0.22, 10.0, BAR.x0 - 0.0125, F - 0.115, 1.0);
  addBox(B, Wd, 0.025, 0.22, 10.0, BAR.x1 + 0.0125, F - 0.115, 1.0);
  // ---- posts ----
  const tieBot = EB - 0.40, tieTop = EB - 0.22;
  const posts = [];
  for (const x of [-4.5, -1.5, 1.5, 4.5]) for (const z of [-4.0, 1.0, 6.0]) posts.push([x, z]);
  for (const [x, z] of posts) {
    const g = terrainH(x, z) - 0.25, top = tieBot;
    addBox(B, Wd, 0.15, top - g, 0.15, x, (top + g) / 2, z, 0);
    aoBlob(x, z, 0.22, 0.22, 0.5); reg('post', x, g, z, 0.1, 'none');
    colCirc(x, z, 0.11, 'post');
  }
  // tie beams (along z) on the posts; eave beams (along x) on the tie beams
  for (const x of [-4.5, -1.5, 1.5, 4.5]) addBox(B, Wd, 0.13, 0.18, 10.3, x, (tieBot + tieTop) / 2, 1.0);
  for (const z of [-4.0, 6.0]) addBox(B, Wd, 10.2, 0.22, 0.15, 0, EB - 0.11, z);
  // king posts on tie beams up to the ridge beam, with braces
  const ridgeTop = rafterBottom(ROOF.rz);
  for (const x of [-4.5, -1.5, 1.5, 4.5]) {
    addBox(B, Wd, 0.13, ridgeTop - 0.25 - tieTop, 0.13, x, (ridgeTop - 0.25 + tieTop) / 2, ROOF.rz);
    for (const s of [-1, 1]) addBeam(B, Wd, [x, tieTop, ROOF.rz + s * 1.3], [x, ridgeTop - 0.35, ROOF.rz + s * 0.07], 0.08, 0.1);
  }
  addBox(B, Wd, 10.2, 0.25, 0.15, 0, ridgeTop - 0.125, ROOF.rz);
  // ---- rafters, boards, tiles ----
  const sides = [{ ze: ROOF.ze0, s: -1 }, { ze: ROOF.ze1, s: 1 }];
  for (const S of sides) {
    const nz = -S.s * k * nrm, ny = nrm; // plane normal
    for (let x = -4.95; x <= 4.96; x += 0.55) {
      const a = [x, rafterBottom(ROOF.rz) + ny * 0.07, ROOF.rz + nz * 0.07], b = [x, rafterBottom(S.ze) + ny * 0.07, S.ze + nz * 0.07];
      addBeam(B, Wd, a, b, 0.07, 0.14, { up: [0, ny, nz] });
    }
    const off1 = 0.14 + 0.0125, off2 = 0.14 + 0.025 + 0.03;
    const p = (z, o) => [0, rafterBottom(z) + ny * o, z + nz * o];
    const r1 = beamM(...p(ROOF.rz + S.s * 0.02, off1), ...p(S.ze - S.s * 0.0, off1), 0, ny, nz);
    B.add(boxG(r1.L, 0.025, 2 * ROOF.xe + 0.1), MATS.wood, r1.m);
    const r2 = beamM(...p(ROOF.rz + S.s * 0.03, off2), ...p(S.ze + S.s * 0.06, off2), 0, ny, nz);
    B.add(boxG(r2.L, 0.06, 2 * ROOF.xe + 0.2), MATS.tiles, r2.m, { uvOff: [0.05, 0.2] });
    // eave tile ends (barrel profiles) and fascia board
    const ze = S.ze + S.s * 0.06, ye = rafterBottom(S.ze) + ny * (0.14 + 0.025 + 0.06) - S.s * 0.0;
    for (let x = -ROOF.xe - 0.05; x <= ROOF.xe + 0.06; x += 0.16) {
      const cap = Math.round((x + 10) / 0.16) % 2 === 0;
      const g = new THREE.CylinderGeometry(0.072, 0.072, 0.18, 8, 1, true, 0, PI);
      const m = mtx(x, ye + (cap ? -0.005 : -0.04), ze + S.s * 0.02, PI / 2 + Math.atan(k) * (S.s > 0 ? 1 : -1), 0, 0);
      const m2 = new THREE.Matrix4().makeRotationY(PI / 2); m.multiply(m2);
      B.add(g, MATS.tiles, m, { uvOff: [rnd(4), rnd(4)] });
    }
    addBox(B, Wd, 2 * ROOF.xe + 0.12, 0.17, 0.025, 0, rafterBottom(S.ze) + 0.02, S.ze + S.s * 0.01);
    // barge boards on the gable edges
    for (const gx of [-ROOF.xe - 0.02, ROOF.xe + 0.02]) addBeam(B, Wd, [gx, rafterBottom(ROOF.rz) + 0.12, ROOF.rz], [gx, rafterBottom(S.ze) + 0.12, S.ze], 0.03, 0.22);
  }
  // ridge cap
  for (let x = -ROOF.xe - 0.1; x < ROOF.xe + 0.1; x += 0.4) {
    const g = new THREE.CylinderGeometry(0.12, 0.12, 0.42, 10, 1, true, 0, PI);
    B.add(g, MATS.tiles, mtx(x + 0.2, rafterTop(ROOF.rz) + 0.1, ROOF.rz, 0, 0, PI / 2), { uvOff: [rnd(4), rnd(4)] });
  }
  cover(-ROOF.xe, ROOF.ze0, ROOF.xe, ROOF.ze1, (x, z) => rafterTop(z), 2.2);
  // ---- front railing either side of the steps ----
  for (const [xa, xb] of [[-4.5, -1.5], [1.5, 4.5]]) {
    const z = BAR.z0 + 0.03, x0 = xa + 0.075, x1 = xb - 0.075;
    addBox(B, Wd, x1 - x0, 0.045, 0.09, (x0 + x1) / 2, F + 0.95, z);
    addBox(B, Wd, x1 - x0, 0.06, 0.05, (x0 + x1) / 2, F + 0.15, z);
    for (let x = x0 + 0.12; x < x1 - 0.06; x += 0.15) addBox(B, Wd, 0.035, 0.95 - 0.0225 - 0.18, 0.035, x, F + 0.18 + (0.95 - 0.0225 - 0.18) / 2, z);
  }
  // ---- front steps: treads, risers, stringers ----
  const zs0 = BAR.z0, sl = STEPS.rise / STEPS.tread;
  for (let i = 1; i < STEPS.n; i++) {
    const top = F - i * STEPS.rise, dep = STEPS.tread - 0.01, zc = zs0 - (i - 1) * STEPS.tread - 0.03 - dep / 2;
    addBox(B, MATS.deck, STEPS.x1 - STEPS.x0, 0.04, dep, 0, top - 0.02, zc, 0, { uvOff: [i * 0.37, 0.05] });
    if (i < STEPS.n - 1) addBox(B, Wd, STEPS.x1 - STEPS.x0 - 0.1, STEPS.rise - 0.04, 0.02, 0, top - 0.04 - (STEPS.rise - 0.04) / 2, zs0 - i * STEPS.tread - 0.0);
  }
  { const gEnd = terrainH(0, STEPS.zEnd - 0.05), lastTop = F - (STEPS.n - 1) * STEPS.rise;
    addBox(B, Wd, STEPS.x1 - STEPS.x0 - 0.1, lastTop - 0.04 - (gEnd - 0.06), 0.02, 0, (lastTop - 0.04 + gEnd - 0.06) / 2, STEPS.zEnd + 0.0);
    const yTop = z => F - STEPS.rise - 0.04 + (z - (zs0 - 0.5 * STEPS.tread)) * sl;
    const za = zs0 - 0.02, zb = STEPS.zEnd - 0.12;
    for (const sx of [STEPS.x0 + 0.06, 0, STEPS.x1 - 0.06]) {
      addBeam(B, Wd, [sx, yTop(za) - 0.1, za], [sx, yTop(zb) - 0.1, zb], 0.05, 0.2);
      aoBlob(sx, STEPS.zEnd - 0.1, 0.18, 0.18, 0.4);
    }
    aoBlob(0, STEPS.zEnd - 0.05, 1.6, 0.22, 0.35);
    reg('steps-bottom', 0, gEnd, STEPS.zEnd - 0.05, 0.2, 'none');
  }
  // ---- back steps (to the village path) ----
  for (let i = 1; i < BSTEPS.n; i++) {
    const top = F - i * BSTEPS.rise, dep = BSTEPS.tread - 0.01, zc = BAR.z1 + (i - 1) * BSTEPS.tread + 0.03 + dep / 2;
    addBox(B, MATS.deck, BSTEPS.x1 - BSTEPS.x0, 0.04, dep, (BSTEPS.x0 + BSTEPS.x1) / 2, top - 0.02, zc, 0, { uvOff: [0.2, 0.3] });
  }
  { const gEnd = terrainH(3.7, BSTEPS.zEnd + 0.05), lt = F - (BSTEPS.n - 1) * BSTEPS.rise - 0.04;
    addBox(B, Wd, BSTEPS.x1 - BSTEPS.x0 - 0.1, lt - (gEnd - 0.06), 0.02, (BSTEPS.x0 + BSTEPS.x1) / 2, (lt + gEnd - 0.06) / 2, BSTEPS.zEnd);
    aoBlob(3.7, BSTEPS.zEnd + 0.05, 0.8, 0.2, 0.35);
  }
  // ---- back wall (lap boards) behind the counter ----
  const wx0 = -4.4, wx1 = 2.8, wz = 5.9;
  addBox(B, MATS.deck, wx1 - wx0, tieBot - F - 0.004, 0.06, (wx0 + wx1) / 2, (tieBot - 0.004 + F) / 2, wz, 0, { uvOff: [0.1, 0.0] });
  for (const x of [-3.0, 0.0]) addBox(B, Wd, 0.09, tieBot - F, 0.09, x, (tieBot + F) / 2, wz + 0.075);
  // ---- counter ----
  const cx0 = -3.0, cx1 = 2.0, cz = 2.3, ch = 1.02;
  addBox(B, MATS.paintTurq, cx1 - cx0, ch, 0.03, (cx0 + cx1) / 2, F + ch / 2, cz + 0.015, 0, { uvOff: [0.0, 0.51] });
  for (const x of [cx0 + 0.015, cx1 - 0.015]) addBox(B, MATS.paintTurq, 0.03, ch - 0.004, 0.57, x, F + ch / 2, cz + 0.03 + 0.285, 0, { uvOff: [0.3, 0.51] });
  addBox(B, MATS.woodWarm, cx1 - cx0 + 0.2, 0.055, 0.74, (cx0 + cx1) / 2, F + ch + 0.0275, cz + 0.31);
  addBox(B, MATS.woodDark, cx1 - cx0 + 0.02, 0.086, 0.03, (cx0 + cx1) / 2, F + 0.047, cz - 0.01);
  addBox(B, MATS.wood, cx1 - cx0 - 0.08, 0.03, 0.5, (cx0 + cx1) / 2, F + 0.42, cz + 0.32);
  addBox(B, MATS.wood, cx1 - cx0 - 0.08, 0.03, 0.12, (cx0 + cx1) / 2, F + 0.86, cz + 0.12);
  aoBlob((cx0 + cx1) / 2, cz + 0.3, 2.7, 0.45, 0.45);
  colRect((cx0 + cx1) / 2, cz + 0.33, (cx1 - cx0) / 2 + 0.1, 0.4, 0, 'counter');
  // ---- back shelves with brackets ----
  for (const [sx0, sx1] of [[-3.4, 0.2], [0.6, 2.4]]) {
    for (const y of [1.2, 1.56, 1.92]) {
      addBox(B, MATS.woodWarm, sx1 - sx0, 0.03, 0.26, (sx0 + sx1) / 2, F + y, wz - 0.03 - 0.13);
      for (const bx of [sx0 + 0.15, sx1 - 0.15]) addBeam(B, MATS.woodDark, [bx, F + y - 0.2, wz - 0.035], [bx, F + y - 0.03, wz - 0.22], 0.03, 0.04);
    }
    colRect((sx0 + sx1) / 2, wz - 0.18, (sx1 - sx0) / 2, 0.17, 0, 'shelf');
  }
  aoBlob(-0.8, 5.75, 3.6, 0.3, 0.4);
  // ---- colliders for the deck perimeter (single-level nav grid) ----
  colSeg(BAR.x0, BAR.z0, STEPS.x0, BAR.z0, 'deck'); colSeg(STEPS.x1, BAR.z0, BAR.x1, BAR.z0, 'deck');
  colSeg(BAR.x0, BAR.z0, BAR.x0, BAR.z1, 'deck'); colSeg(BAR.x1, BAR.z0, BAR.x1, BAR.z1, 'deck');
  colSeg(BAR.x0, BAR.z1, BSTEPS.x0, BAR.z1, 'deck'); colSeg(BSTEPS.x1, BAR.z1, BAR.x1, BAR.z1, 'deck');
  colSeg(STEPS.x0, BAR.z0, STEPS.x0, STEPS.zEnd, 'steps'); colSeg(STEPS.x1, BAR.z0, STEPS.x1, STEPS.zEnd, 'steps');
  colSeg(BSTEPS.x0, BAR.z1, BSTEPS.x0, BSTEPS.zEnd, 'steps'); colSeg(BSTEPS.x1, BAR.z1, BSTEPS.x1, BSTEPS.zEnd, 'steps');
  colSeg(wx0, wz, wx1, wz, 'wall');
  // contact shading along the deck skirt
  aoBlob(0, BAR.z0 - 0.15, 4.8, 0.35, 0.35); aoBlob(-4.7, 1, 0.35, 5.2, 0.3); aoBlob(4.7, 1, 0.35, 5.2, 0.3);
}

