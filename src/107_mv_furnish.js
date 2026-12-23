// ===================== 107 MALDIVES: FURNISHING THE VILLA (the four-poster under voile, the sofa group round a low teak table, the desk and the chart,
// the bar, ceiling fans and the woven pendant, the bathroom (vanity and mirror, a stone tub at the window, the WC), the deck: loungers, the table for
// two, the sala's daybed and cushions, hurricane lanterns, the snorkel kit, the turn-down) =====================
// Plan (x across, z from the open front at 0 to the bathroom at 8.4..12.2): the bed on the left with its head against the partition, facing the sea
// over the deck; the living room on the right: the sofa with its back to the room, two rattan chairs turned in at the ends of the low table, the
// glass floor between them and the bed; the desk on the right-hand wall under the chart, the bar against the partition.
function mvP(B, x, y, z, ry) { return kitP(B, x, y, z, ry); }
// a voile curtain gathered at a post: pleated, pinched at the tie (ty above its foot), flaring to the floor; it hangs in the plane facing ry
function mvDrapeG(w, h, ty) { const nx = 12, ny = 20, g = new THREE.PlaneGeometry(w, h, nx, ny), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const u = uv.getX(i), y = uv.getY(i) * h, wf = y > ty ? lerp(0.3, 1.0, Math.pow((y - ty) / (h - ty), 0.8)) : lerp(0.3, 0.75, Math.pow((ty - y) / ty, 1.2));
    p.setXYZ(i, (u - 0.5) * w * wf, y - h / 2, Math.sin(u * 5 * TAU) * 0.05 / Math.sqrt(wf) + Math.sin(u * 11 * TAU + 1.3) * 0.012 + 0.03 * Math.exp(-Math.pow((y - ty) / 0.2, 2))); }
  g.computeVertexNormals(); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 1.4, uv.getY(i) * h * 1.4); return g; }
// a hurricane lantern: teak foot, a glass chimney, a church candle; returns the flame's position (for its halo)
function mvHurricane(B, x, y, z, s) { const M = MATS; s = s || 1;
  B.add(cylG(0.09 * s, 0.1 * s, 0.04 * s, 16), M.mvTeak, mtx(x, y + 0.02 * s, z)); B.add(cylG(0.035 * s, 0.035 * s, 0.13 * s, 12), M.mvWax, mtx(x, y + 0.105 * s, z));
  B.add(latheG([[0.075, 0], [0.085, 0.04], [0.105, 0.14], [0.09, 0.26], [0.07, 0.34], [0.074, 0.36]].map(p => [p[0] * s, p[1] * s]), 20), M.mvLantG, mtx(x, y + 0.04 * s, z));
  B.add(latheG([[0, 0], [0.008, 0.008], [0.009, 0.02], [0.004, 0.035], [0, 0.045]].map(p => [p[0] * s, p[1] * s]), 8), M.mvFlame, mtx(x, y + 0.172 * s, z)); return [x, y + 0.2 * s, z]; }
// a frangipani bloom: five cream petals round a yellow throat, laid on a surface (n = its up)
function mvFrangi(L, x, y, z, s, n, spin, colr) { kitFloret(L, kitHeadM([x, y, z], n || [0, 1, 0], s, spin || Math.random() * TAU), colr || 'cream', 5); }
// ---------- the bed: a teak four-poster with voile at the posts, crisp white linen, shams upright, a runner across the foot ----------
function mvBed(B) { const M = MATS, [bx, bz] = MV.bed, hx = 1.1, z0 = bz - 1.1, z1 = bz + 1.12, top = 0.58;
  mvBox(B, M.mvTeak, bx - hx + 0.1, bx + hx - 0.1, 0, 0.12, z0 + 0.1, z1 - 0.06); mvBox(B, M.mvTeak, bx - hx, bx + hx, 0.12, 0.32, z0, z1);
  B.add(roundBoxG(2.0, 0.27, 2.12, 0.07, 2), M.mvBed, mtx(bx, 0.45, bz)); B.add(roundBoxG(2.08, 0.07, 1.62, 0.035, 2), M.mvBed, mtx(bx, top + 0.01, bz - 0.27));
  B.add(roundBoxG(2.1, 0.03, 0.5, 0.012, 1), M.mvWeave, mtx(bx, top + 0.055, z0 + 0.42)); for (const s of [-1, 1]) B.add(roundBoxG(0.03, 0.24, 0.5, 0.012, 1), M.mvWeave, mtx(bx + s * 1.05, top - 0.07, z0 + 0.42));
  // the headboard: woven cane in a teak frame, against the partition
  mvBox(B, M.mvTeak, bx - 1.6, bx + 1.6, 0.3, 1.5, z1 + 0.05, z1 + 0.1); mvBox(B, M.mvCane, bx - 1.5, bx + 1.5, 0.4, 1.4, z1 + 0.035, z1 + 0.05);
  // pillows: three Euro shams upright against the headboard, two to sleep on leaning in front, a cushion in the blue weave
  for (let k = -1; k <= 1; k++) B.add(kitPillowG(0.64, 0.62, 0.17), M.mvBed, mtx(bx + k * 0.65, top + 0.33, z1 - 0.12, 0.18, 0, 0));
  for (const s of [-1, 1]) B.add(kitPillowG(0.74, 0.48, 0.17), M.mvBed, mtx(bx + s * 0.46, top + 0.2, z1 - 0.4, 1.05, 0, 0));
  B.add(kitPillowG(0.5, 0.34, 0.13), M.mvWeave, mtx(bx, top + 0.18, z1 - 0.62, 0.95, 0, 0)); B.add(kitPillowG(0.36, 0.36, 0.13), M.mvStripe, mtx(bx + 0.62, top + 0.18, z1 - 0.66, 0.9, 0.3, 0));
  // the posts and the frame overhead, voile gathered at each post
  const px = [bx - 1.12, bx + 1.12], pz = [z0 - 0.02, z1 + 0.0], H = 2.45;
  for (const x of px) for (const z of pz) { B.add(cylG(0.035, 0.04, H, 10), M.mvTeak, mtx(x, H / 2, z)); B.add(latheG([[0, 0], [0.04, 0], [0.05, 0.03], [0.02, 0.07], [0, 0.09]], 10), M.mvTeak, mtx(x, H, z)); }
  for (const z of pz) addBeam(B, M.mvTeak, [px[0], H - 0.04, z], [px[1], H - 0.04, z], 0.05, 0.06); for (const x of px) addBeam(B, M.mvTeak, [x, H - 0.04, pz[0]], [x, H - 0.04, pz[1]], 0.05, 0.06);
  for (const x of px) for (const z of pz) { const dx = x < bx ? -1 : 1, dz = z < bz ? -1 : 1; B.add(mvDrapeG(0.62, H - 0.08, 1.05), M.mvVoile, mtx(x + dx * 0.05, (H - 0.08) / 2, z + dz * 0.05, 0, Math.atan2(dx, dz) + PI / 4 * (dx * dz), 0)); }
  // the bed's colliders leave the place you sit clear (the middle of the mattress)
  colRect(bx, z0 + 0.48, hx + 0.04, 0.5); colRect(bx, z1 - 0.14, hx + 0.04, 0.16); for (const s of [-1, 1]) colRect(bx + s * (hx - 0.05), (z0 + 0.98 + z1 - 0.3) / 2, 0.09, (z1 - 0.3 - z0 - 0.98) / 2); aoBlob(bx, bz, 1.3, 1.35, 0.4);
  // bedside tables and lamps (gourd bases in white ceramic, linen drums); one light for the pair
  for (const x of [bx - 1.55, bx + 1.55]) { mvBox(B, M.mvTeak, x - 0.25, x + 0.25, 0.08, 0.55, z1 - 0.48, z1 - 0.02); for (const lx of [x - 0.22, x + 0.22]) for (const lz of [z1 - 0.45, z1 - 0.05]) mvBox(B, M.mvTeak, lx - 0.02, lx + 0.02, 0, 0.08, lz - 0.02, lz + 0.02);
    mvBox(B, M.mvPost, x - 0.21, x + 0.21, 0.32, 0.33, z1 - 0.485, z1 - 0.475); mvBox(B, M.mvBrass, x - 0.04, x + 0.04, 0.42, 0.43, z1 - 0.49, z1 - 0.48);
    kitLamp(B, x, 0.55, z1 - 0.24, x < bx ? 'mvLampBa' : 'mvLampBb', 1, 1.25, { base: M.mvCeram, shade: M.mvShade, trim: M.mvTeak, bulb: M.mvBulb }); colRect(x, z1 - 0.25, 0.26, 0.24); }
  PL.mvLampB = [bx, 1.05, z1 - 0.35];
  kitOrchid(B, bx + 1.42, 0.55, z1 - 0.38, 0.75, 0.6);
  // a leather bench at the foot of the bed
  mvBox(B, M.mvTeak, bx - 0.75, bx + 0.75, 0.0, 0.32, z0 - 0.62, z0 - 0.2); B.add(roundBoxG(1.5, 0.12, 0.44, 0.04, 2), M.mvLeath, mtx(bx, 0.38, z0 - 0.41)); colRect(bx, z0 - 0.41, 0.76, 0.23);
  // the welcome: a heart of frangipani on the duvet and the card on the pillows (the turn-down puts them away)
  kitFlMats(); const L = [], DG = new Builder();
  for (let k = 0; k < 18; k++) { const t = k / 18 * TAU, hx2 = 16 * Math.pow(Math.sin(t), 3), hz = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); mvFrangi(L, bx + hx2 * 0.024, top + 0.05, bz - 0.25 - hz * 0.024, 0.095, null, null, k % 3 === 1 ? 'cream' : 'pink'); }
  for (let k = 0; k < 14; k++) { const g = kitPetalG(0.05, 2).clone(); const c = KIT_FCOL.pink; L.push(kitColG(g, kitHeadM([bx + rnd(-0.18, 0.18), top + 0.048, bz - 0.25 + rnd(-0.12, 0.16)], [0, 1, 0], 0.05, rnd(0, TAU)).multiply(new THREE.Matrix4().makeRotationX(1.5)), c[0], c[1])); }
  for (const g of L) DG.add(g, MATS.kitFlowerV, null); DG.add(planeUV(0.24, 0.12, [0, 0, 1, 1]), M.mvCardW, mtx(bx, top + 0.33, z1 - 0.52, -1.12, PI, 0));
  MV.dayG = new THREE.Group(); DG.build(MV.dayG, 'mvDay'); scene.add(MV.dayG);
  hitBox('The welcome', bx, top + 0.15, bz - 0.2, 0.8, 0.3, 0.8, 'mvWelcome'); }
// ---------- the living room: sofa, rattan chairs, the low table, rug, floor lamp ----------
function mvSofa(B) { const M = MATS, [sx, sz] = MV.sofa, P = mvP(B, sx, 0, sz, PI);
  P(boxG(2.5, 0.1, 0.92), M.mvTeak, 0, 0.05, 0); P(roundBoxG(2.42, 0.22, 0.9, 0.05, 2), M.mvLinenS, 0, 0.21, 0);
  for (let k = -1; k <= 1; k++) { P(roundBoxG(0.78, 0.17, 0.8, 0.06, 2), M.mvLinen, k * 0.79, 0.4, 0.05); P(roundBoxG(0.78, 0.52, 0.2, 0.08, 2), M.mvLinen, k * 0.79, 0.69, -0.32, -0.16); }
  for (const s of [-1, 1]) P(roundBoxG(0.16, 0.5, 0.92, 0.05, 2), M.mvLinenS, s * 1.22, 0.42, 0);
  P(roundBoxG(2.5, 0.62, 0.12, 0.04, 2), M.mvLinenS, 0, 0.47, -0.42);
  for (const [x, m, r] of [[-1.0, M.mvWeave, 0.25], [-0.6, M.mvStripe, -0.12], [0.98, M.mvWeave, -0.3]]) P(kitPillowG(0.48, 0.46, 0.15), m, x, 0.72, -0.16, -0.25, r, 0);
  P(boxG(0.7, 0.08, 0.45), M.mvLinenS, 0.35, 0.53, 0.18, 0, 0.3, 0); // a throw folded over the seat
  colRect(sx, sz + 0.38, 1.27, 0.12); for (const s of [-1, 1]) colRect(sx + s * 1.2, sz, 0.1, 0.48); aoBlob(sx, sz, 1.4, 0.6, 0.45);
  // the low table: teak, a woven shelf under it; on it a coffee-table book, a bowl of shells, a model dhoni, a hurricane lantern
  const tx = sx, tz = sz - 1.3; mvBox(B, M.mvTeak, tx - 0.65, tx + 0.65, 0.34, 0.38, tz - 0.36, tz + 0.36); for (const s of [-1, 1]) for (const t of [-1, 1]) mvBox(B, M.mvTeak, tx + s * 0.6 - 0.03, tx + s * 0.6 + 0.03, 0, 0.34, tz + t * 0.31 - 0.03, tz + t * 0.31 + 0.03);
  mvBox(B, M.mvRattan, tx - 0.58, tx + 0.58, 0.1, 0.12, tz - 0.29, tz + 0.29); colRect(tx, tz, 0.66, 0.37); aoBlob(tx, tz, 0.75, 0.45, 0.35);
  mvBox(B, M.mvBook2, tx - 0.42, tx - 0.06, 0.38, 0.41, tz - 0.12, tz + 0.12); mvBox(B, M.mvBook2, tx - 0.4, tx - 0.08, 0.41, 0.435, tz - 0.1, tz + 0.1);
  B.add(latheG([[0, 0], [0.06, 0], [0.13, 0.04], [0.16, 0.08], [0.155, 0.085], [0, 0.02]], 20), M.mvCeram, mtx(tx + 0.3, 0.38, tz + 0.1));
  photoPut('shell', 0, 0, 0, 0, 1, null, { m: mtx(tx + 0.3, 0.405, tz + 0.1, 0.1, 0.7, 0.12, 1.5, 1.5, 1.5) });
  if (!photoHas('shell')) for (let k = 0; k < 7; k++) { const a = k * 2.4, r = 0.03 + (k % 3) * 0.03; B.add(ellG(0.03, 0.018, 0.022, 8, 6), k % 2 ? M.mvShellW : M.mvShellP, mtx(tx + 0.3 + Math.cos(a) * r, 0.43, tz + 0.1 + Math.sin(a) * r, 0, a, 0.3)); }
  mvDhoniB(B, { x: tx + 0.1, y: 0.38 + 0.032, z: tz - 0.2, ry: 0.4, s: 0.045, model: true });
  MV.fl.push(mvHurricane(B, tx + 0.48, 0.38, tz - 0.2, 0.8));
  // two rattan tub chairs at the table's ends, turned a little towards the sea
  for (const s of [-1, 1]) { const cx = tx + s * 1.5, cz = tz, ry = s < 0 ? PI / 2 + 0.35 : -PI / 2 - 0.35, C = mvP(B, cx, 0, cz, ry);
    const back = new THREE.CylinderGeometry(0.42, 0.38, 0.46, 24, 1, true, PI * 0.6, PI * 1.8); C(back, M.mvRattan, 0, 0.6, 0); C(new THREE.TorusGeometry(0.41, 0.03, 6, 24, PI * 1.8), M.mvRattan, 0, 0.83, 0, PI / 2, 0, PI * 0.6 + PI / 2);
    C(cylG(0.38, 0.36, 0.2, 24), M.mvRattan, 0, 0.27, 0); C(cylG(0.36, 0.36, 0.11, 24), M.mvLinen, 0, 0.42, 0.02); C(kitPillowG(0.42, 0.34, 0.13), M.mvWeave, 0, 0.62, -0.24, -0.25);
    for (const a of [0.6, 2.2, 3.8, 5.4]) C(cylG(0.02, 0.025, 0.17, 6), M.mvTeak, Math.cos(a) * 0.3, 0.085, Math.sin(a) * 0.3); colCirc(cx, cz, 0.44, 'chair'); aoBlob(cx, cz, 0.45, 0.45, 0.4); }
  mvBox(B, M.mvSisal, sx - 1.95, sx + 1.95, 0.0, 0.012, tz - 1.25, sz + 0.7);
  // the floor lamp by the sofa's end: a teak tripod and a linen drum
  { const x = sx + 1.55, z = sz + 0.2; for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.3; addRod(B, M.mvTeak, [x + Math.cos(a) * 0.28, 0, z + Math.sin(a) * 0.28], [x, 1.32, z], 0.016, 6); }
    B.add(cylG(0.22, 0.24, 0.32, 32, true), M.mvShade, mtx(x, 1.46, z)); B.add(new THREE.SphereGeometry(0.03, 10, 8), M.mvBulb, mtx(x, 1.42, z)); PL.mvFloorL = [x, 1.44, z]; halo(x, 1.46, z, 0.6, [1, 0.74, 0.46], 1); pool(x, z, 1.6, 0.45, 1);
    hitBox('Floor lamp', x, 1.4, z, 0.5, 0.4, 0.5, 'lanterns'); colCirc(x, z, 0.3, 'lamp'); } }
// ---------- the desk under the chart, the bar against the partition ----------
function mvDeskBar(B) { const M = MATS, x1 = 4.52, z0 = 5.9, z1 = 7.2, top = 0.76;
  mvBox(B, M.mvTeak, x1 - 0.62, x1, top - 0.04, top, z0, z1); mvBox(B, M.mvTeak, x1 - 0.6, x1 - 0.02, top - 0.17, top - 0.04, z0 + 0.02, z1 - 0.02);
  for (const z of [z0 + 0.05, z1 - 0.05]) for (const x of [x1 - 0.57, x1 - 0.05]) mvBox(B, M.mvTeak, x - 0.025, x + 0.025, 0, top - 0.04, z - 0.025, z + 0.025);
  mvBox(B, M.mvLeath, x1 - 0.48, x1 - 0.12, top, top + 0.006, z0 + 0.4, z1 - 0.4); kitOrchid(B, x1 - 0.2, top, z1 - 0.18, 0.6, 2.2);
  mvBox(B, M.mvBookC, x1 - 0.4, x1 - 0.2, top, top + 0.025, z0 + 0.12, z0 + 0.32); addRod(B, M.mvGold, [x1 - 0.3, top + 0.01, z0 + 0.62], [x1 - 0.32, top + 0.01, z0 + 0.76], 0.005, 6);
  // binoculars for the reef and the boats
  for (const s of [-1, 1]) B.add(cylG(0.025, 0.028, 0.12, 12), M.mvBlack, mtx(x1 - 0.3 + s * 0.03, top + 0.03, z0 + 0.92, PI / 2, 0, 0));
  { const C = mvP(B, x1 - 0.95, 0, (z0 + z1) / 2, PI / 2); for (const lx of [-0.2, 0.2]) for (const lz of [-0.2, 0.2]) C(cylG(0.018, 0.02, 0.45, 8), M.mvTeak, lx, 0.225, lz);
    C(roundBoxG(0.46, 0.06, 0.46, 0.02, 2), M.mvLinen, 0, 0.48, 0); C(boxG(0.44, 0.42, 0.03), M.mvCane, 0, 0.78, -0.21, -0.1); for (const s of [-1, 1]) C(cylG(0.018, 0.018, 0.5, 8), M.mvTeak, s * 0.22, 0.76, -0.22, -0.1); colCirc(x1 - 0.95, (z0 + z1) / 2, 0.3, 'chair'); }
  colRect(x1 - 0.31, (z0 + z1) / 2, 0.32, 0.66);
  kitFrame(B, kitWall('x', 4.52, -1), (z0 + z1) / 2, 1.75, 1.0, 0.75, 0.05, M.mvPaperC, [0, 0, 1, 1], { frame: M.mvTeak, back: M.mvTeak });
  // the bar: a teak cabinet with cane doors; bottles, glasses, an ice bucket, a bowl of mangoes, the coffee machine
  { const x0 = 2.6, xb = 4.1, za = 7.84, zb = 8.3, h = 0.9; mvBox(B, M.mvTeak, x0, xb, 0.06, h, za, zb); mvBox(B, M.mvTeak, x0 - 0.02, xb + 0.02, h, h + 0.04, za - 0.02, zb);
    for (let k = 0; k < 3; k++) { const a = x0 + 0.04 + k * 0.49; mvBox(B, M.mvCane, a, a + 0.45, 0.12, h - 0.06, za - 0.006, za); mvBox(B, M.mvBrass, a + 0.4, a + 0.42, 0.5, 0.58, za - 0.025, za - 0.006); }
    const t = h + 0.04, bottle = (x, z, c, hh) => { B.add(latheG([[0, 0], [0.04, 0], [0.042, hh * 0.65], [0.016, hh * 0.82], [0.014, hh], [0, hh]], 12), c, mtx(x, t, z)); };
    if (photoHas('w_champagne')) { photoPut('w_champagne', x0 + 0.12, t, zb - 0.14, 2.9, 1); photoPut('w_alsace', x0 + 0.23, t, zb - 0.12, 3.5, 1); photoPut('w_bordeaux', x0 + 0.33, t, zb - 0.15, 3.0, 1); }
    else { bottle(x0 + 0.12, zb - 0.12, M.mvChamp, 0.3); bottle(x0 + 0.22, zb - 0.1, M.mvCrys, 0.28); bottle(x0 + 0.31, zb - 0.13, M.mvChamp, 0.26); }
    for (let k = 0; k < 4; k++) B.add(latheG([[0, 0], [0.03, 0], [0.032, 0.09], [0, 0.09]], 12), M.mvCrys, mtx(x0 + 0.5 + k * 0.08, t, zb - 0.14));
    B.add(latheG([[0, 0], [0.08, 0], [0.09, 0.18], [0.095, 0.2], [0, 0.2]], 18), M.mvSteel, mtx(x0 + 0.95, t, zb - 0.16)); B.add(latheG([[0, 0], [0.14, 0.01], [0.18, 0.07], [0, 0.03]], 18), M.mvTeak, mtx(x0 + 1.3, t, zb - 0.18));
    for (let k = 0; k < 4; k++) B.add(ellG(0.06, 0.045, 0.045, 10, 8), k % 2 ? M.mvFruitY : M.mvFruitO, mtx(x0 + 1.3 + Math.cos(k * 1.6) * 0.06, t + 0.07, zb - 0.18 + Math.sin(k * 1.6) * 0.06, 0, k, 0.3));
    mvBox(B, M.mvBlack, x0 + 0.62, x0 + 0.78, t, t + 0.26, zb - 0.3, zb - 0.06); colRect((x0 + xb) / 2, (za + zb) / 2, 0.76, 0.24); } }
// ---------- ceiling fans (palm-leaf blades, turning) and the big woven pendant ----------
function mvFans() { const M = MATS; MV.fanG = [];
  for (const [x, z] of MV.fans) { const y = 3.35, top = mvLiningY(x, z) - 0.05, B = new Builder(), g = new THREE.Group();
    SB.add(cylG(0.016, 0.016, top - y - 0.1, 8), M.mvIron, mtx(x, (top + y + 0.1) / 2, z)); SB.add(cylG(0.06, 0.04, 0.06, 16), M.mvIron, mtx(x, top - 0.03, z));
    B.add(cylG(0.09, 0.1, 0.13, 20), M.mvIron, mtx(0, 0, 0)); B.add(new THREE.SphereGeometry(0.05, 12, 8), M.mvIron, mtx(0, -0.08, 0));
    for (let k = 0; k < 5; k++) { const a = k * TAU / 5, bl = new THREE.CircleGeometry(0.5, 16); bl.scale(1, 0.24, 1); bl.translate(0.6, 0, 0); bl.rotateX(-PI / 2 + 0.12); bl.rotateY(a);
      B.add(bl, M.mvRattan, null); B.add(boxG(0.18, 0.012, 0.03), M.mvIron, mtx(Math.cos(a) * 0.15, -0.01, -Math.sin(a) * 0.15, 0, a, 0)); }
    B.build(g, 'mvFan'); g.position.set(x, y, z); scene.add(g); MV.fanG.push(g); hitBox('Ceiling fan', x, y, z, 1.6, 0.3, 1.6, 'mvFan'); }
  // the pendant: a woven dome over the middle of the room
  { const x = 0, z = 4.2, y = 3.05, top = mvLiningY(x, z) - 0.05; SB.add(cylG(0.006, 0.006, top - y - 0.4, 6), M.mvBlack, mtx(x, (top + y + 0.4) / 2, z));
    SB.add(latheG([[0.01, 0.42], [0.18, 0.4], [0.36, 0.3], [0.48, 0.14], [0.52, 0.0]], 32), M.mvShadeW, mtx(x, y, z)); SB.add(new THREE.SphereGeometry(0.06, 12, 8), M.mvBulb, mtx(x, y + 0.2, z));
    PL.mvPend = [x, y + 0.15, z]; halo(x, y + 0.15, z, 0.9, [1, 0.74, 0.46], 0); pool(x, z, 3.2, 0.6, 0); hitBox('The pendant', x, y + 0.2, z, 1.1, 0.5, 1.1, 'string'); }
  { const x = 1.8, z = 10.3, y = 2.6, top = mvLiningY(x, z) - 0.05; SB.add(cylG(0.006, 0.006, top - y - 0.3, 6), M.mvBlack, mtx(x, (top + y + 0.3) / 2, z));
    SB.add(latheG([[0.01, 0.32], [0.14, 0.3], [0.27, 0.22], [0.36, 0.1], [0.39, 0.0]], 28), M.mvShadeW, mtx(x, y, z)); SB.add(new THREE.SphereGeometry(0.05, 12, 8), M.mvBulb, mtx(x, y + 0.16, z));
    PL.mvBathL = [x, y + 0.1, z]; halo(x, y + 0.1, z, 0.7, [1, 0.74, 0.46], 0); hitBox('Bathroom light', x, y + 0.15, z, 0.8, 0.4, 0.8, 'string'); } }
// ---------- the bathroom: vanity, basins, mirror, the stone tub at the window, the WC, towels, robes ----------
function mvBath(B) { const M = MATS, xw = -4.52, z0 = 8.9, z1 = 10.6;
  mvBox(B, M.mvTeak, xw, xw + 0.55, 0.12, 0.82, z0, z1); mvBox(B, M.mvMarb, xw, xw + 0.58, 0.82, 0.86, z0 - 0.02, z1 + 0.02); mvBox(B, M.mvTeak, xw + 0.05, xw + 0.5, 0, 0.12, z0 + 0.05, z1 - 0.05);
  for (let k = 0; k < 4; k++) mvBox(B, M.mvTeak, xw + 0.55, xw + 0.555, 0.18, 0.76, z0 + 0.04 + k * 0.42, z0 + 0.42 + k * 0.42);
  for (const z of [9.32, 10.18]) { B.add(latheG([[0, 0], [0.08, 0], [0.18, 0.05], [0.21, 0.13], [0.2, 0.135], [0.17, 0.06], [0, 0.03]], 24), M.mvCeram, mtx(xw + 0.3, 0.86, z));
    addRod(B, M.mvChrome, [xw + 0.01, 1.18, z], [xw + 0.17, 1.18, z], 0.012, 10); B.add(cylG(0.012, 0.012, 0.04, 10), M.mvChrome, mtx(xw + 0.17, 1.16, z)); B.add(cylG(0.02, 0.02, 0.05, 10), M.mvChrome, mtx(xw + 0.04, 1.28, z, 0, 0, PI / 2)); }
  for (let k = 0; k < 3; k++) B.add(latheG([[0, 0], [0.025, 0], [0.025, 0.12], [0.01, 0.14], [0.008, 0.16], [0, 0.16]], 10), k === 1 ? M.mvCeram : M.mvTeak, mtx(xw + 0.12, 0.86, 9.68 + k * 0.08));
  kitOrchid(B, xw + 0.15, 0.86, 9.95, 0.45, 1.0); colRect(xw + 0.29, (z0 + z1) / 2, 0.31, 0.86);
  // the mirror in a teak frame (it reflects the room, refreshed while you are in here)
  mvBox(B, M.mvTeak, xw, xw + 0.04, 1.08, 2.2, z0 + 0.02, z1 - 0.02); { const g = new THREE.PlaneGeometry(z1 - z0 - 0.14, 1.0); B.add(g, M.mvMirror, mtx(xw + 0.045, 1.64, (z0 + z1) / 2, 0, PI / 2, 0)); }
  // the tub: an oval of white stone on the terrazzo, a floor filler at its foot, a teak bridge with a candle and a frangipani
  { const [tx, tz] = MV.tub, g = latheG([[0, 0], [0.42, 0], [0.47, 0.06], [0.5, 0.52], [0.49, 0.56], [0.46, 0.57], [0.43, 0.53], [0.4, 0.12], [0.3, 0.07], [0, 0.07]], 40); g.scale(1.78, 1, 0.88);
    B.add(g, M.mvCeram, mtx(tx, 0, tz)); const fx = tx + 1.02; B.add(cylG(0.022, 0.026, 0.92, 12), M.mvChrome, mtx(fx, 0.46, tz + 0.2)); addRod(B, M.mvChrome, [fx, 0.92, tz + 0.2], [fx - 0.24, 0.96, tz + 0.2], 0.016, 10);
    B.add(cylG(0.018, 0.018, 0.04, 10), M.mvChrome, mtx(fx - 0.26, 0.93, tz + 0.2)); for (const s of [-1, 1]) B.add(cylG(0.02, 0.02, 0.03, 10), M.mvChrome, mtx(fx, 0.86, tz + 0.2 + s * 0.05, 0, 0, PI / 2));
    mvBox(B, M.mvTeak, tx - 0.12, tx + 0.12, 0.565, 0.59, tz - 0.46, tz + 0.46); MV.fl.push(mvHurricane(B, tx, 0.59, tz - 0.22, 0.6)); kitFlMats(); const L = []; mvFrangi(L, tx, 0.6, tz + 0.15, 0.065); for (const q of L) B.add(q, M.kitFlowerV, null);
    colRect(tx + 0.45, tz, 0.47, 0.46); aoBlob(tx, tz, 1.0, 0.55, 0.4); MV.tubWater = [tx, 0.4, tz]; }
  mvBox(B, M.mvTowel, 2.3, 3.0, 0.0, 0.012, 10.9, 11.5);
  // the back wall in coral stone (hirigaa) between the WC and the towel ladder, 2 mm proud of the plaster
  B.add(boxF(7.25, 2.75, 0.02), M.mvCoralS, mtx(0.325, 1.375, 12.108));
  // the WC in its corner, the paper, a shelf with a candle
  { const x = -3.82, z = 12.12; B.add(roundBoxG(0.4, 0.38, 0.56, 0.14, 3), M.mvCeram, mtx(x, 0.42, z - 0.3)); B.add(roundBoxG(0.42, 0.03, 0.5, 0.06, 2), M.mvCeram, mtx(x, 0.625, z - 0.32)); mvBox(B, M.mvCeram, x - 0.18, x + 0.18, 0.2, 0.98, z - 0.1, z - 0.005);
    mvBox(B, M.mvChrome, x - 0.1, x + 0.1, 1.1, 1.24, z - 0.012, z - 0.004); B.add(cylG(0.055, 0.055, 0.11, 16), M.mvTowel, mtx(-3.22, 0.7, 11.6, 0, 0, PI / 2)); addRod(B, M.mvChrome, [-3.15, 0.7, 11.6], [-3.29, 0.7, 11.6], 0.006, 6);
    mvBox(B, M.mvTeak, -4.5, -4.1, 1.3, 1.33, 11.3, 11.9); MV.fl.push(mvHurricane(B, -4.3, 1.33, 11.6, 0.5)); colRect(x, z - 0.3, 0.22, 0.3); }
  // a towel ladder by the tub, folded towels on it; two robes on hooks by the shower door
  { const x = 4.2, z0 = 11.68, zl = h => z0 + h * 0.2235; for (const s of [-1, 1]) addRod(B, M.mvTeak, [x + s * 0.22, 0, z0], [x + s * 0.22, 1.7, zl(1.7)], 0.018, 8); for (let k = 0; k < 4; k++) { const h = 0.35 + k * 0.4; addRod(B, M.mvTeak, [x - 0.22, h, zl(h)], [x + 0.22, h, zl(h)], 0.012, 6); }
    for (let k = 1; k < 3; k++) { const h = 0.35 + k * 0.4; B.add(roundBoxG(0.4, 0.3, 0.05, 0.02, 2), M.mvTowel, mtx(x, h - 0.13, zl(h) - 0.04, 0.2, 0, 0)); } colRect(x, 11.9, 0.25, 0.2); }
  for (const x of [2.55, 3.05]) { const z = 8.47;   // robes on the partition by the doorway, against the wall (by the shower door they floated against the sky)
    B.add(cylG(0.012, 0.012, 0.06, 8), M.mvChrome, mtx(x, 1.75, z + 0.03, PI / 2, 0, 0)); B.add(mvDrapeG(0.4, 1.25, 0.65), M.mvTowel, mtx(x, 1.12, z + 0.1)); } }
// ---------- the deck: loungers, the table for two, the sala's daybed, lanterns, the snorkel kit ----------
function mvLounger(B, x, z, ry, back) { const M = MATS, P = mvP(B, x, 0, z, ry), bk = back === undefined ? 0.72 : back;
  for (const s of [-1, 1]) { P(boxG(0.05, 0.08, 2.0), M.mvTeak, s * 0.34, 0.27, 0); for (const lz of [-0.92, 0.92]) P(boxG(0.06, 0.25, 0.06), M.mvTeak, s * 0.34, 0.125, lz); }
  for (let k = 0; k < 9; k++) P(boxG(0.66, 0.02, 0.08), M.mvTeak, 0, 0.31, 0.05 + k * 0.11 - 0.0);
  P(roundBoxG(0.66, 0.08, 1.3, 0.035, 2), M.mvCanvas, 0, 0.36, 0.35);
  // the back, raised on its hinge (local -z is the head end)
  const hz = -0.3, L = 0.72, cb = Math.cos(bk), sb = Math.sin(bk), mid = [0, 0.33 + sb * L / 2, hz - cb * L / 2];
  P(boxG(0.66, 0.03, L), M.mvTeak, mid[0], mid[1], mid[2], bk, 0, 0); P(roundBoxG(0.64, 0.08, L - 0.02, 0.035, 2), M.mvCanvas, 0, mid[1] + cb * 0.055, mid[2] + sb * 0.055, bk, 0, 0);
  // a rolled towel, blue and white, at the head
  { const d = L - 0.13; P(cylG(0.065, 0.065, 0.52, 16), M.mvStripe, 0, 0.33 + sb * d + cb * 0.155, hz - cb * d + sb * 0.155, 0, 0, PI / 2); }
  P(cylG(0.075, 0.075, 0.6, 16), M.mvTowel, 0, 0.33 + sb * L + 0.04, hz - cb * L + 0.06, 0, 0, PI / 2);
  for (const s of [-1, 1]) P(boxG(0.03, 0.03, 0.4), M.mvTeak, s * 0.3, 0.42, hz - 0.12, 1.0, 0, 0);
  colRect(x, z - 0.6, 0.38, 0.42); aoBlob(x, z, 0.45, 1.1, 0.4, -ry); return { top: 0.4 }; }
// a market parasol behind the loungers (as in Ollie's photos): eight canvas panels sagging a little between teak ribs, a short valance, a teak pole on a weighted base
function mvParasol(B, x, z) { const M = MATS, H = 2.25, R = 1.55, rise = 0.48, NR = 8, nr = 5, na = 6, pos = [], uv = [], idx = [];
  if (!M.mvCanvasD) { const m = kitTM('mvCanvasD', 'mvCanvT', { tile: 0.5, color: 0xffffff, envMapIntensity: 0.35, side: THREE.DoubleSide }, { noWet: true, key: 'mvt' }, 0xe8dcc4); M.mvCanvasD = m; }
  const yAt = (r, f) => H + rise * (1 - r / R) - 0.06 * Math.sin(PI * f) * (r / R);
  for (let k = 0; k < NR; k++) { const base = pos.length / 3;
    for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const r = R * i / nr, f = j / na, a = (k + f) / NR * TAU, y = yAt(r, f); pos.push(x + Math.cos(a) * r, y, z + Math.sin(a) * r); uv.push(Math.cos(a) * r, Math.sin(a) * r); }
    for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = base + i * (na + 1) + j, b = a + na + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    // the valance: a 12 cm flap under the rim
    const vb = pos.length / 3; for (let j = 0; j <= na; j++) { const f = j / na, a = (k + f) / NR * TAU, y = yAt(R, f); for (const dy of [0, -0.12]) { pos.push(x + Math.cos(a) * R, y + dy - 0.004, z + Math.sin(a) * R); uv.push(f * TAU * R / NR, dy); } }
    for (let j = 0; j < na; j++) { const a = vb + j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.metric = true; B.add(g, M.mvCanvasD, null);
  for (let k = 0; k < NR; k++) { const a = k / NR * TAU, c = Math.cos(a), sn = Math.sin(a); addRod(B, M.mvTeak, [x, H + rise - 0.03, z], [x + c * (R - 0.02), H - 0.025, z + sn * (R - 0.02)], 0.009, 5);
    addRod(B, M.mvTeak, [x + c * 0.03, H - 0.55, z + sn * 0.03], [x + c * R * 0.5, yAt(R * 0.5, 0) - 0.03, z + sn * R * 0.5], 0.006, 4); }
  B.add(cylG(0.026, 0.028, H + rise + 0.08, 10), M.mvTeak, mtx(x, (H + rise + 0.08) / 2, z)); B.add(cylG(0.045, 0.045, 0.08, 10), M.mvBrass, mtx(x, H - 0.55, z)); B.add(cylG(0.05, 0.03, 0.06, 10), M.mvTeak, mtx(x, H + rise + 0.07, z));
  mvBox(B, M.mvStoneD, x - 0.24, x + 0.24, 0, 0.1, z - 0.24, z + 0.24); colCirc(x, z, 0.24, 'parasol'); aoBlob(x, z, 0.5, 0.5, 0.25); }
function mvDeckFurnish(B) { const M = MATS, P = MV.P;
  // two loungers to the right of the pool, heads to the house, a little table between with a coconut, sunglasses; the paperback face-down
  for (const x of MV.loungers) mvLounger(B, x, -5.25, PI, 0.75);
  mvParasol(B, MV.loungers[1] + 0.8, -4.4);
  { const x = (MV.loungers[0] + MV.loungers[1]) / 2, z = -4.55; B.add(cylG(0.2, 0.2, 0.03, 24), M.mvTeak, mtx(x, 0.43, z)); B.add(cylG(0.035, 0.05, 0.42, 10), M.mvTeak, mtx(x, 0.21, z)); B.add(cylG(0.16, 0.18, 0.02, 20), M.mvTeak, mtx(x, 0.01, z));
    photoPut('shell', x + 0.07, 0.445, z + 0.09, 2.2, 0.8); mvCoconut(B, x - 0.05, 0.445, z + 0.03); for (const s of [-1, 1]) B.add(ellG(0.027, 0.004, 0.022, 10, 6), M.mvBlack, mtx(x + 0.07 + s * 0.032, 0.452, z - 0.08, 0, 0.3, 0)); addRod(B, M.mvGold, [x + 0.04, 0.455, z - 0.09], [x + 0.1, 0.455, z - 0.07], 0.002, 4); colCirc(x, z, 0.22, 'table'); }
  { const x = MV.loungers[0] + 0.02, z = -5.4, y = 0.405; for (const s of [-1, 1]) B.add(boxG(0.13, 0.008, 0.19), M.mvBookC, mtx(x + s * 0.06, y + 0.025, z, 0, 0.2, s * 0.42)); }
  { const x = MV.loungers[1], z = -5.7; B.add(latheG([[0, 0.0], [0.08, 0.005], [0.1, 0.06], [0.11, 0.075], [0.21, 0.08], [0.22, 0.09], [0, 0.095]], 24), M.mvStrawH, mtx(x + 0.08, 0.4, z)); }
  // the table for two at the corner of the house, both chairs turned to the sunset: a white cloth, candles in hurricanes, champagne on ice
  { const [x, z] = MV.dine; B.add(cylG(0.46, 0.46, 0.03, 32), M.mvTeak, mtx(x, 0.745, z)); B.add(cylG(0.48, 0.5, 0.36, 32, true), M.mvLinen, mtx(x, 0.58, z)); B.add(cylG(0.485, 0.485, 0.006, 32), M.mvLinen, mtx(x, 0.763, z));
    B.add(cylG(0.05, 0.08, 0.4, 12), M.mvTeak, mtx(x, 0.2, z)); B.add(cylG(0.24, 0.26, 0.03, 24), M.mvTeak, mtx(x, 0.015, z)); colCirc(x, z, 0.5, 'table'); aoBlob(x, z, 0.55, 0.55, 0.4);
    for (const s of [-1, 1]) { const cx = x + s * 0.36, cz = z + 0.44, C = mvP(B, cx, 0, cz, PI - s * 0.25); for (const lx of [-0.2, 0.2]) for (const lz of [-0.2, 0.2]) C(cylG(0.018, 0.022, 0.45, 8), M.mvTeak, lx, 0.225, lz);
      C(roundBoxG(0.46, 0.06, 0.46, 0.02, 2), M.mvLinen, 0, 0.48, 0); C(boxG(0.44, 0.4, 0.025), M.mvCane, 0, 0.77, -0.22, -0.12); for (const t of [-1, 1]) C(cylG(0.018, 0.018, 0.48, 8), M.mvTeak, t * 0.22, 0.75, -0.23, -0.12); colCirc(cx, cz + 0.16, 0.18, 'chair');
      // plate, napkin, glasses
      const px = x + s * 0.2, pz = z + 0.2; B.add(cylG(0.13, 0.12, 0.015, 24), M.mvCeram, mtx(px, 0.775, pz)); B.add(roundBoxG(0.1, 0.03, 0.18, 0.012, 2), M.mvLinen, mtx(px, 0.795, pz, 0, 0.3, 0));
      B.add(latheG([[0, 0], [0.035, 0], [0.004, 0.012], [0.004, 0.1], [0.03, 0.13], [0.038, 0.19], [0.036, 0.2], [0, 0.15]], 14), M.mvCrys, mtx(px - s * 0.06, 0.766, pz - 0.18)); }
    MV.fl.push(mvHurricane(B, x - 0.15, 0.766, z - 0.18, 0.75)); MV.fl.push(mvHurricane(B, x + 0.17, 0.766, z - 0.2, 0.6)); PL.mvDeckL = [x, 0.95, z - 0.2];
    B.add(planeUV(0.12, 0.07, [0, 0, 1, 1]), M.mvCardM, mtx(x, 0.768, z - 0.02, -PI / 2, 0, 0)); kitFlMats(); const L = []; for (let k = 0; k < 7; k++) mvFrangi(L, x + rnd(-0.3, 0.3), 0.77, z + rnd(-0.32, 0.05), 0.045); for (const q of L) B.add(q, M.kitFlowerV, null);
    const bx = x - 0.78, bz = z - 0.02; for (let k = 0; k < 3; k++) { const a = k * TAU / 3; addRod(B, M.mvSteel, [bx + Math.cos(a) * 0.2, 0, bz + Math.sin(a) * 0.2], [bx + Math.cos(a) * 0.12, 0.62, bz + Math.sin(a) * 0.12], 0.008, 6); }
    B.add(latheG([[0, 0], [0.1, 0], [0.12, 0.22], [0.13, 0.24], [0, 0.24]], 20), M.mvSteel, mtx(bx, 0.62, bz)); B.add(latheG([[0, 0], [0.045, 0], [0.046, 0.2], [0.018, 0.27], [0.016, 0.32], [0, 0.32]], 12), M.mvChamp, mtx(bx, 0.7, bz, 0.25, 0, 0));
    B.add(cylG(0.018, 0.018, 0.04, 10), M.mvFoil, mtx(bx, 1.02, bz - 0.08, 0.25, 0, 0)); colCirc(bx, bz, 0.22, 'bucket'); }
  // the sala: cushions along the back and the sides, a tray with two coconuts and a plate of fruit, a lantern hung from the apex, voile at the posts
  { const S = MV.SALA, [bx0, bx1, bz0, bz1] = MV.salaB, cx = (bx0 + bx1) / 2, y = MV.salaTop;
    const ms = [M.mvLinen, M.mvWeave, M.mvLinen, M.mvStripe]; for (let k = 0; k < 4; k++) B.add(kitPillowG(0.56, 0.52, 0.18), ms[k], mtx(bx0 + 0.36 + k * 0.56, y + 0.25, bz1 - 0.16, -0.38, 0, 0));
    for (const s of [-1, 1]) B.add(cylG(0.11, 0.11, 0.85, 20), M.mvLinenS, mtx(s < 0 ? bx0 + 0.14 : bx1 - 0.14, y + 0.11, (bz0 + bz1) / 2 + 0.25, PI / 2, 0, 0));
    mvBox(B, M.mvTeak, cx + 0.15, cx + 0.75, y, y + 0.05, bz0 + 0.2, bz0 + 0.62); mvCoconut(B, cx + 0.3, y + 0.05, bz0 + 0.4); mvCoconut(B, cx + 0.48, y + 0.05, bz0 + 0.46);
    B.add(cylG(0.12, 0.1, 0.015, 24), M.mvCeram, mtx(cx + 0.64, y + 0.058, bz0 + 0.36)); if (M.mvFigs) B.add(planeUV(0.2, 0.2, [0, 0, 1, 1]), M.mvFigs, mtx(cx + 0.64, y + 0.068, bz0 + 0.36, -PI / 2, 0, 0));
    const ay = 2.3 + 0.04 + 1.95 * 0.9 - 0.2 - 0.3, ly = 1.75; SB.add(cylG(0.004, 0.004, ay - ly - 0.36, 4), M.mvBlack, mtx(cx, (ay + ly + 0.36) / 2, (S.z0 + S.z1) / 2));
    MV.fl.push(mvHurricane(SB, cx, ly, (S.z0 + S.z1) / 2, 0.85)); addRod(SB, M.mvIron, [cx - 0.08, ly + 0.36, (S.z0 + S.z1) / 2], [cx + 0.08, ly + 0.36, (S.z0 + S.z1) / 2], 0.004, 4); PL.mvSalaL = [cx, ly + 0.2, (S.z0 + S.z1) / 2];
    hitBox('The lantern', cx, ly + 0.2, (S.z0 + S.z1) / 2, 0.4, 0.5, 0.4, 'barlamps');
    for (const x of [S.x0 + 0.15, S.x1 - 0.15]) for (const z of [S.z0 + 0.15, S.z1 - 0.15]) { const dx = x < cx ? -1 : 1, dz = z < (S.z0 + S.z1) / 2 ? -1 : 1; B.add(mvDrapeG(0.55, 2.2, 0.95), M.mvVoile, mtx(x + dx * 0.04, 1.12, z + dz * 0.04, 0, Math.atan2(dx, dz) + PI / 4 * (dx * dz), 0)); } }
  // hurricane lanterns on the deck: by the steps, at the sala's front; LED step lights along the deck's front edge
  MV.fl.push(mvHurricane(B, MV.ST.x1 + 0.35, 0, MV.D.z0 + 0.35, 1.3)); MV.fl.push(mvHurricane(B, MV.SALA.x1 + 0.2, 0, MV.SALA.z0 + 0.1, 1.3));
  for (let x = MV.D.x0 + 0.5; x < MV.D.x1; x += 1.6) if (x < P.x0 - 0.4 || x > P.x1 + 0.4) { mvBox(B, M.mvLED, x - 0.04, x + 0.04, -0.07, -0.05, MV.D.z0 - 0.045, MV.D.z0 - 0.041); halo(x, -0.08, MV.D.z0 - 0.07, 0.42, [1, 0.74, 0.42], 3); }
  // little lights on the front piles just above the water, as in Ollie's night photo
  for (let x = -9.45; x <= 9.46; x += 2.1) halo(x, MV.WL + 0.32, -6.85 - 0.2, 0.3, [1, 0.72, 0.4], 3);
  // the snorkel kit and flip-flops at the top of the steps
  { const x = MV.ST.x0 - 0.45, z = MV.D.z0 + 0.5; for (const s of [-1, 1]) { B.add(ellG(0.1, 0.012, 0.28, 12, 6), M.mvFin, mtx(x + s * 0.12, 0.012, z + 0.1, 0, 0.3 * s, 0)); B.add(ellG(0.05, 0.035, 0.07, 10, 6), M.mvMask, mtx(x + s * 0.12, 0.04, z + 0.28, 0, 0.3 * s, 0)); }
    B.add(ellG(0.07, 0.03, 0.05, 12, 8), M.mvMask, mtx(x + 0.45, 0.03, z - 0.05)); for (const s of [-1, 1]) { B.add(ellG(0.045, 0.004, 0.012, 10, 4), M.mvCrys, mtx(x + 0.45 + s * 0.035, 0.05, z - 0.1)); }
    addRod(B, M.mvMask, [x + 0.62, 0.02, z - 0.1], [x + 0.6, 0.38, z - 0.1], 0.01, 6);
    for (const s of [-1, 1]) B.add(roundBoxG(0.1, 0.015, 0.26, 0.03, 2), M.mvTowelB, mtx(x + 0.8 + s * 0.06, 0.008, z + 0.15, 0, 0.2, 0)); }
}
// a drinking coconut: green husk, the top cut off, a straw and a hibiscus
function mvCoconut(B, x, y, z) { const M = MATS; B.add(ellG(0.075, 0.085, 0.075, 14, 10), M.mvCocoG, mtx(x, y + 0.07, z)); B.add(cylG(0.035, 0.035, 0.005, 12), M.mvCocoW, mtx(x, y + 0.15, z));
  addRod(B, M.mvStraw, [x, y + 0.12, z], [x + 0.03, y + 0.28, z + 0.02], 0.004, 6); B.add(new THREE.CircleGeometry(0.035, 6), M.mvHib, mtx(x - 0.04, y + 0.152, z + 0.02, -PI / 2 + 0.3, 0, 0)); }
// ---------- the turn-down: the duvet's corner folded back, chocolates and a frangipani on the pillow, the card, slippers, petals in the bath ----------
function mvTurnDown() { const M = MATS, T = new Builder(), [bx, bz] = MV.bed, top = 0.58, z1 = bz + 1.12;
  kitFold(T, M.mvBed, [bx + 0.15, bz + 0.55], [bx + 1.03, bz - 0.25], [bx + 0.2, bz - 0.2], top + 0.06, 0.03);
  for (const s of [-1, 1]) mvBox(T, M.mvChoc, bx + s * 0.45 - 0.03, bx + s * 0.45 + 0.03, top + 0.235, top + 0.255, z1 - 0.62, z1 - 0.56); T.add(planeUV(0.22, 0.11, [0, 0, 1, 1]), M.mvCardT, mtx(bx, top + 0.25, z1 - 0.62, -1.12, PI, 0));
  kitFlMats(); const L = []; mvFrangi(L, bx - 0.3, top + 0.26, z1 - 0.55, 0.06, [0, 0.6, -0.8]); mvFrangi(L, bx + 0.3, top + 0.26, z1 - 0.55, 0.06, [0, 0.6, -0.8]);
  const [tx, ty, tz] = MV.tubWater; for (let k = 0; k < 26; k++) { const a = rnd(0, TAU), r = Math.sqrt(Math.random()); mvFrangi(L, tx + Math.cos(a) * r * 0.66, ty + 0.002, tz + Math.sin(a) * r * 0.3, 0.05); }
  for (const q of L) T.add(q, M.kitFlowerV, null);
  { const g = new THREE.CircleGeometry(1, 40); g.rotateX(-PI / 2); g.scale(0.74, 1, 0.36); T.add(g, M.mvGlassF, mtx(tx, ty, tz)); }
  for (const s of [-1, 1]) T.add(roundBoxG(0.11, 0.04, 0.28, 0.035, 2), M.mvTowel, mtx(bx - 1.25 + s * 0.08, 0.025, z1 - 0.95, 0, 0.15, 0)); mvBox(T, M.mvTowel, bx - 1.5, bx - 1.0, 0.0, 0.01, z1 - 1.2, z1 - 0.7);
  { const x = bx - 1.55, z = z1 - 0.3; T.add(latheG([[0, 0], [0.05, 0], [0.055, 0.12], [0.03, 0.18], [0.028, 0.21], [0, 0.21]], 16), M.mvCrys, mtx(x - 0.1, 0.55, z)); T.add(latheG([[0, 0], [0.03, 0], [0.033, 0.09], [0, 0.09]], 12), M.mvCrys, mtx(x + 0.02, 0.55, z + 0.08)); }
  MV.tdG = new THREE.Group(); T.build(MV.tdG, 'mvTD'); scene.add(MV.tdG); }
function mvFurnish() { const B = SB; MV.fl = []; mvBed(B); mvSofa(B); mvDeskBar(B); mvFans(); mvBath(B); mvDeckFurnish(B); mvTurnDown();
  // the flames' halos (lit with the lamps' group: candles come on with the lamps, and always at turn-down)
  for (const f of MV.fl) halo(f[0], f[1], f[2], 0.16, [1, 0.72, 0.4], 1);
  hitBox('The glass floor', 0, 0.05, 1.7, 1.2, 0.1, 2.1, 'mvGlass'); }
