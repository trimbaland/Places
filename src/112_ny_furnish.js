// ===================== 112 THE MIDTOWN PENTHOUSE: FURNISHING (the living room: the curved sofa round a Portoro table, plum barrel chairs,
// the dining table by the west glass, the baby grand, the bar; the bedroom: the bed against the channel-quilted wall, the window chair, the
// dresser and TV; the foyer's console; the bathroom: the tub at the window, the double vanity, the shower, the WC; the terrace: the curved
// sofa facing the Empire State Building, the fire bowl, the dining table by the fireplace wall, the sunset daybed, cherry trees in bronze
// planters, box and hydrangeas, lanterns; the turn-down) =====================
function nyP(B, x, y, z, ry) { return kitP(B, x, y, z, ry); }
function nyTubeG(pts, r, seg, rad) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))); return new THREE.TubeGeometry(c, seg || 24, r, rad || 8, false); }
// a curved sofa swept round (cx, cz) between angles a0..a1 (from +Z towards +X), facing the centre: one continuous body (a lathe of its
// cross-section, the seat's centre line at radius R), three seat cushions and four back cushions with soft breaks, capped ends, a recessed plinth.
// o: { uph, base, y }
function nyLatheCap(P, phi, flip) { const sh = new THREE.Shape(P.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ShapeGeometry(sh, 4), r = new THREE.Vector3(Math.sin(phi), 0, Math.cos(phi)), t = new THREE.Vector3(Math.cos(phi), 0, -Math.sin(phi));
  g.applyMatrix4(new THREE.Matrix4().makeBasis(r, new THREE.Vector3(0, 1, 0), t.clone().negate())); return flip ? nyFlip(g) : g; }
function nyCurveSofa(B, cx, cz, R, a0, a1, o) {
  const M = MATS, U = o.uph, D = 0.92, ri = R - D / 2, ro = R + D / 2, y0 = o.y || 0, seg = Math.max(12, Math.round((a1 - a0) * R * 6));
  const add = (prof, p0, p1, m) => { const g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), Math.max(4, Math.round(seg * (p1 - p0) / (a1 - a0))), p0, p1 - p0); g.computeVertexNormals(); nyUV(g); B.add(g, m, mtx(cx, y0, cz), { uvOff: [0, 0] });
    const pc = prof.slice(0, -1); B.add(nyLatheCap(pc, p0, false), m, mtx(cx, y0, cz)); B.add(nyLatheCap(pc, p1, true), m, mtx(cx, y0, cz)); };
  // the body: a deck under the seat and a back frame, rounded along the top of the back
  add([[ri + 0.02, 0.1], [ro, 0.1], [ro, 0.74], [ro - 0.02, 0.8], [ro - 0.07, 0.83], [ro - 0.16, 0.83], [ro - 0.2, 0.8], [ro - 0.22, 0.74], [ro - 0.24, 0.4], [ri + 0.03, 0.4], [ri, 0.37], [ri, 0.13], [ri + 0.02, 0.1]], a0, a1, U);
  { const g = new THREE.LatheGeometry([[ri + 0.12, 0], [ro - 0.12, 0], [ro - 0.12, 0.1], [ri + 0.12, 0.1], [ri + 0.12, 0]].map(p => new THREE.Vector2(p[0], p[1])), seg, a0 + 0.02, a1 - a0 - 0.04); B.add(g, o.base || M.nyBronze, mtx(cx, y0, cz)); }
  // seat cushions: three, with small breaks between them; back cushions: four, leaning back a little
  const sc = [[ri + 0.01, 0.4], [ro - 0.24, 0.4], [ro - 0.24, 0.53], [ro - 0.28, 0.56], [ri + 0.05, 0.57], [ri + 0.01, 0.55], [ri, 0.47], [ri + 0.01, 0.4]];
  const bc = [[ro - 0.44, 0.56], [ro - 0.24, 0.56], [ro - 0.2, 0.62], [ro - 0.18, 0.86], [ro - 0.22, 0.9], [ro - 0.3, 0.9], [ro - 0.36, 0.86], [ro - 0.46, 0.62], [ro - 0.44, 0.56]];
  const cut = (n, gap) => { const L = []; for (let k = 0; k < n; k++) L.push([a0 + 0.06 + (a1 - a0 - 0.12) * k / n + gap / 2, a0 + 0.06 + (a1 - a0 - 0.12) * (k + 1) / n - gap / 2]); return L; };
  for (const [p0, p1] of cut(3, 0.012)) add(sc, p0, p1, U); for (const [p0, p1] of cut(4, 0.01)) add(bc, p0, p1, U);
}
// a barrel chair: a curved back round a round seat, on a bronze plinth (or slim legs); local +z = its front. o: { uph, back, legs, y }
function nyTubChair(B, x, z, ry, o) { o = o || {}; const M = MATS, U = o.uph || M.nyPlum, y0 = o.y || 0, P = nyP(B, x, y0, z, ry), r = 0.4, bh = o.back || 0.78, th0 = 1.05, th1 = TAU - 1.05;
  const shell = (rr, h, flip) => { const g = new THREE.CylinderGeometry(rr, rr * 0.97, h, 28, 2, true, th0, th1 - th0); return flip ? nyFlip(g) : g; };
  P(shell(r, bh - 0.32), U, 0, 0.32 + (bh - 0.32) / 2, 0); P(shell(r - 0.07, bh - 0.32, true), U, 0, 0.32 + (bh - 0.32) / 2, 0);
  { const pts = []; for (let i = 0; i <= 20; i++) { const a = th0 + (th1 - th0) * i / 20; pts.push([Math.sin(a) * (r - 0.035), bh, Math.cos(a) * (r - 0.035)]); } P(nyTubeG(pts, 0.036, 24, 8), U, 0, 0, 0); }
  for (const a of [th0, th1]) P(cylG(0.036, 0.036, bh - 0.32, 8), U, Math.sin(a) * (r - 0.035), 0.32 + (bh - 0.32) / 2, Math.cos(a) * (r - 0.035));
  P(cylG(r, r * 0.95, 0.26, 32), U, 0, 0.19, 0); P(cylG(r - 0.07, r - 0.07, 0.13, 28), U, 0, 0.38, 0.02);
  if (o.legs) for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + PI / 4; P(cylG(0.014, 0.01, 0.07, 8), M.nyBrassP, Math.sin(a) * 0.3, 0.025, Math.cos(a) * 0.3); }
  else P(cylG(r * 0.7, r * 0.72, 0.06, 28), M.nyBronze, 0, 0.03, 0);
  colCirc(x, z, r + 0.04, 'chair'); aoBlob(x, z, 0.5, 0.5, 0.3); }
// a drum lamp on a floor stand, or a table lamp (kitLamp); returns the light's key
function nyFloorLamp(B, x, z, key, grp, y) { const M = MATS, y0 = y || 0; B.add(cylG(0.17, 0.18, 0.025, 28), M.nyBrzA, mtx(x, y0 + 0.0125, z)); B.add(cylG(0.011, 0.011, 1.42, 10), M.nyBrassP, mtx(x, y0 + 0.73, z));
  const g = cylG(0.23, 0.23, 0.34, 40, true); B.add(g, M.nyShade, mtx(x, y0 + 1.6, z)); for (const yy of [1.43, 1.77]) B.add(new THREE.TorusGeometry(0.231, 0.005, 4, 40), M.nyBrassP, mtx(x, y0 + yy, z, PI / 2, 0, 0));
  B.add(new THREE.SphereGeometry(0.03, 10, 8), M.nyBulb, mtx(x, y0 + 1.5, z)); PL[key] = [x, y0 + 1.55, z]; halo(x, y0 + 1.6, z, 0.7, [1, 0.72, 0.42], grp); pool(x, z, 1.6, 0.5, 1);
  hitBox('Lamp', x, y0 + 1.6, z, 0.5, 0.4, 0.5, grp === 3 ? 'barlamps' : grp === 0 ? 'string' : 'lanterns'); colCirc(x, z, 0.2, 'lamp'); }
function nyTableLamp(B, x, y, z, key, grp, sc) { kitLamp(B, x, y, z, key, grp, sc || 1.15, { base: MATS.nyBrzA, shade: MATS.nyShade, trim: MATS.nyBrassP, bulb: MATS.nyBulb }); }
// a round Nero Portoro table: top r, height h, on a bronze drum or a fluted pedestal
function nyRoundTable(B, x, z, r, h, o) { o = o || {}; const M = MATS, y = o.y || 0; B.add(cylG(r, r, 0.04, 48), o.top || M.nyPortS, mtx(x, y + h - 0.02, z)); B.add(new THREE.TorusGeometry(r, 0.008, 4, 48), M.nyBrassP, mtx(x, y + h - 0.03, z, PI / 2, 0, 0));
  if (o.drum) B.add(cylG(r * 0.72, r * 0.75, h - 0.04, 32, true), M.nyBrzA, mtx(x, y + (h - 0.04) / 2, z)); else { B.add(latheG([[0, 0], [r * 0.5, 0], [r * 0.5, 0.03], [0.07, 0.06], [0.05, h * 0.5], [0.08, h - 0.06], [r * 0.3, h - 0.04], [0, h - 0.04]], 24), M.nyBrzA, mtx(x, y, z)); }
  colCirc(x, z, r + 0.02, 'table'); aoBlob(x, z, r + 0.08, r + 0.08, 0.32); }
// a ring chandelier: a bronze halo with an LED band inside, hung on three cables from the ceiling at Y
function nyRing(B, x, y, z, R, Y, key) { const M = MATS; B.add(new THREE.TorusGeometry(R, 0.028, 10, 72), M.nyBrassP, mtx(x, y, z, PI / 2, 0, 0)); B.add(new THREE.TorusGeometry(R - 0.03, 0.012, 6, 72), M.nyLED, mtx(x, y - 0.012, z, PI / 2, 0, 0));
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3; addRod(B, M.nyBrassP, [x + Math.cos(a) * R, y + 0.02, z + Math.sin(a) * R], [x + Math.cos(a) * R * 0.2, Y, z + Math.sin(a) * R * 0.2], 0.0025, 4); }
  B.add(cylG(0.08, 0.08, 0.03, 20), M.nyBrassP, mtx(x, Y - 0.015, z)); if (key) PL[key] = [x, y - 0.1, z]; halo(x, y, z, R * 1.6, [1, 0.8, 0.55], 0); }
// glasses and bottles
function nyCoupe(B, x, y, z, full) { const M = MATS; B.add(latheG([[0, 0], [0.035, 0], [0.036, 0.004], [0.004, 0.01], [0.004, 0.1], [0.045, 0.115], [0.055, 0.135], [0.0, 0.118]], 16), M.nyGlassC, mtx(x, y, z)); if (full) B.add(cylG(0.046, 0.03, 0.012, 16), M.nyCham, mtx(x, y + 0.124, z)); }
function nyTumbler(B, x, y, z, full) { const M = MATS; B.add(cylG(0.038, 0.034, 0.09, 16, true), M.nyGlassC, mtx(x, y + 0.045, z)); B.add(cylG(0.034, 0.034, 0.01, 16), M.nyGlassC, mtx(x, y + 0.005, z)); if (full) { B.add(cylG(0.034, 0.032, 0.035, 16), M.nyWhisky, mtx(x, y + 0.03, z)); B.add(boxG(0.03, 0.03, 0.03), M.nyIce, mtx(x, y + 0.05, z, 0.3, 0.4, 0)); } }
function nyBottle(B, x, y, z, kind, s) { if (kind === 'wine' && photoPut(x < -9 ? 'w_bordeaux' : 'w_champagne', x, y, z, PI / 2 + Math.sin(z * 9) * 0.3, s || 1, null, { cluster: x < -9 ? 'nybar' : 'nybowl' })) return; const M = MATS; s = s || 1; const prof = kind === 'wine' ? [[0, 0], [0.037, 0], [0.037, 0.2], [0.03, 0.24], [0.013, 0.27], [0.013, 0.31], [0, 0.31]] : kind === 'gin' ? [[0, 0], [0.042, 0], [0.042, 0.17], [0.03, 0.2], [0.016, 0.22], [0.016, 0.25], [0, 0.25]] : [[0, 0], [0.045, 0], [0.045, 0.13], [0.035, 0.16], [0.012, 0.19], [0.012, 0.23], [0, 0.23]];
  B.add(latheG(prof.map(p => [p[0] * s, p[1] * s]), 14), kind === 'wine' ? M.nyBottleG : kind === 'gin' ? M.nyBottleC : M.nyBottleA, mtx(x, y, z)); }
function nyDecanter(B, x, y, z) { const M = MATS; B.add(boxG(0.1, 0.18, 0.1), M.nyBottleC, mtx(x, y + 0.09, z)); B.add(boxG(0.09, 0.12, 0.09), M.nyWhisky, mtx(x, y + 0.065, z)); B.add(latheG([[0, 0], [0.02, 0], [0.02, 0.03], [0.035, 0.05], [0, 0.07]], 10), M.nyBottleC, mtx(x, y + 0.18, z)); }
function nyCandle(B, x, y, z, h, r) { const M = MATS; h = h || 0.12; r = r || 0.03; B.add(cylG(r, r, h, 14), M.nyWax, mtx(x, y + h / 2, z)); B.add(latheG([[0, 0], [0.006, 0.006], [0.007, 0.016], [0.003, 0.03], [0, 0.038]], 8), M.nyFlame, mtx(x, y + h + 0.004, z)); (NY.fl = NY.fl || []).push([x, y + h + 0.02, z]); }
function nyHurricane(B, x, y, z, s) { const M = MATS; s = s || 1; B.add(cylG(0.075 * s, 0.08 * s, 0.025 * s, 16), M.nyBrzA, mtx(x, y + 0.0125 * s, z)); nyCandle(B, x, y + 0.025 * s, z, 0.13 * s, 0.032 * s);
  B.add(latheG([[0.065, 0], [0.075, 0.04], [0.09, 0.14], [0.078, 0.25], [0.062, 0.31], [0.066, 0.32]].map(p => [p[0] * s, p[1] * s]), 20), M.nyLantG, mtx(x, y + 0.025 * s, z)); }
// a stack of coffee-table books (the cover atlas: 0 skyline, 1 couture, 2 Art Deco)
function nyBooks(B, x, y, z, ry, n) { const M = MATS, P = nyP(B, x, y, z, ry); let yy = 0; for (let k = 0; k < (n || 2); k++) { const w = 0.3 - k * 0.04, d = 0.24 - k * 0.03, t = 0.035, c = k % 3;
    P(boxG(w, t, d), M.nyIvory, 0, yy + t / 2, 0, 0, k * 0.12, 0); P(planeUV(w - 0.004, d - 0.004, [c / 3, 0, (c + 1) / 3, 1]).rotateX(-PI / 2), M.nyBooks, 0, yy + t + 0.001, 0, 0, k * 0.12, 0); yy += t + 0.002; } return y + yy; }
// a lantern: a bronze cage with glass and a church candle; returns the flame's position for its halo
function nyLantern(B, x, y, z, s) { const M = MATS; s = s || 1; const w = 0.22 * s, h = 0.5 * s;
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) nyBox(x + a * w / 2 - 0.008, x + a * w / 2 + 0.008, y, y + h, z + b * w / 2 - 0.008, z + b * w / 2 + 0.008, M.nyBrzA, B);
  nyBox(x - w / 2 - 0.01, x + w / 2 + 0.01, y, y + 0.025, z - w / 2 - 0.01, z + w / 2 + 0.01, M.nyBrzA, B); nyBox(x - w / 2 - 0.015, x + w / 2 + 0.015, y + h, y + h + 0.03, z - w / 2 - 0.015, z + w / 2 + 0.015, M.nyBrzA, B);
  B.add(latheG([[0.0, 0], [w * 0.4, 0], [0.02, h * 0.28], [0, h * 0.3]], 4), M.nyBrzA, mtx(x, y + h + 0.03, z, 0, PI / 4, 0)); B.add(new THREE.TorusGeometry(0.03 * s, 0.006, 4, 12), M.nyBrzA, mtx(x, y + h + 0.03 + h * 0.33, z));
  for (const [a, ry] of [[0, 0], [1, PI / 2]]) for (const sg of [-1, 1]) { const g = new THREE.PlaneGeometry(w - 0.016, h - 0.03); B.add(g, M.nyLantG, mtx(x + (a ? sg * w / 2 : 0), y + h / 2, z + (a ? 0 : sg * w / 2), 0, ry, 0)); }
  nyCandle(B, x, y + 0.025, z, 0.2 * s, 0.045 * s); return [x, y + 0.27 * s, z]; }
// ---------- the living room ----------
function nyLiving() {
  const B = SB, M = MATS, [sx, sz] = NY.sofa, [cx, cz] = NY.ctr;
  // the silver rug under the seating, square to the room
  nyBox(cx - 2.3, cx + 2.3, 0.002, 0.014, cz - 1.75, cz + 1.95, M.nyRug); aoBlob(cx, cz + 0.1, 2.4, 2.0, 0.15);
  // the curved sofa in ivory boucle, its back to the room, facing the glass and the Empire State Building
  nyCurveSofa(B, cx, cz, 1.62, -0.98, 0.98, { uph: M.nyBouc });
  { const R = 1.62 + 0.45, n = 9; for (let k = 0; k < n; k++) { const t = -0.98 + (k + 0.5) / n * 1.96; colCirc(cx + R * Math.sin(t), cz + R * Math.cos(t), 0.34, 'sofa'); } aoBlob(cx, cz + 1.4, 1.8, 0.9, 0.35); }
  // cushions in plum velvet and a mink fur throw over one end
  for (const [t, m, s] of [[-0.7, M.nyPlum, 0.5], [-0.42, M.nyTaupe, 0.45], [0.38, M.nyPlum, 0.5], [0.66, M.nyTaupe, 0.44], [0.04, M.nyPlum, 0.42]]) { const R = 1.62 + 0.25, x = cx + R * Math.sin(t), z = cz + R * Math.cos(t);
    nyP(B, x, 0.66, z, t + PI)(kitPillowG(s, s * 0.95, 0.15), m, 0, 0, 0, -0.28, 0, (Math.random() - 0.5) * 0.3); }
  { const t = 0.82, R = 1.62, x = cx + R * Math.sin(t), z = cz + R * Math.cos(t), P = nyP(B, x, 0.46, z, t + PI); P(nyRB(0.55, 0.06, 0.8, 0.03), M.nyFur, 0, 0, 0.05, 0, 0, 0.06); P(nyRB(0.55, 0.3, 0.05, 0.025), M.nyFur, 0, -0.14, 0.47, 0.12, 0, 0); }
  // the coffee table: a big round of Nero Portoro on a bronze drum, a smaller one nested beside it; books, a hurricane, burgundy hydrangeas
  nyRoundTable(B, cx, cz, 0.58, 0.4, { drum: true }); nyRoundTable(B, cx + 0.62, cz - 0.42, 0.32, 0.32, { drum: true });
  const bt = nyBooks(B, cx - 0.22, 0.4, cz + 0.12, 0.35, 2); nyHurricane(B, cx + 0.62, 0.32, cz - 0.42, 0.9);
  { kitFlMats(); B.add(latheG([[0, 0], [0.06, 0], [0.11, 0.03], [0.13, 0.07], [0.12, 0.1], [0, 0.1]], 24), M.nyBrzA, mtx(cx + 0.16, 0.4, cz - 0.12)); kitBouquet(B, cx + 0.16, 0.48, cz - 0.12, { R: 0.13, h: 0.06, n: 5, mix: [['hyd', 'burg', 1]], s: 0.07, lv: 6, th: 1.0 }); }
  B.add(boxG(0.09, 0.012, 0.06), M.nyBrassP, mtx(cx - 0.24, bt + 0.006, cz + 0.12, 0, 0.6, 0));   // a magnifying glass on the books, a quirk
  // two plum barrel chairs turned in towards the table and the glass
  nyTubChair(B, cx - 1.95, cz - 0.6, 1.82, { uph: M.nyPlum }); nyTubChair(B, cx + 1.95, cz - 0.6, -1.82, { uph: M.nyPlum });
  // side tables with drum lamps at the sofa's ends
  for (const s of [-1, 1]) { const x = cx + s * 2.05, z = cz + 1.25; nyRoundTable(B, x, z, 0.24, 0.55, {}); nyTableLamp(B, x, 0.55, z, 'nyLampL', 1, 1.2); }
  // the dining table by the west glass: a round of Portoro for four, ivory boucle chairs, ivory hydrangeas, candles, the ring above
  { const [dx, dz] = NY.dine; nyRoundTable(B, dx, dz, 0.68, 0.75, {}); for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + PI / 4; nyTubChair(B, dx + Math.sin(a) * 1.02, dz + Math.cos(a) * 1.02, a + PI, { uph: M.nyBouc, back: 0.74, legs: true }); }
    kitFlMats(); const top = kitVase(B, dx, 0.75, dz, 0.9, 'crystal'); kitBouquet(B, dx, top, dz, { R: 0.15, h: 0.1, n: 7, mix: [['hyd', 'white', 3], ['rose', 'ivory', 2]], s: 0.06, lv: 10 });
    for (const s of [-1, 1]) nyHurricane(B, dx + s * 0.34, 0.75, dz + 0.12 * s, 0.8); nyRing(B, dx, 2.45, dz, 0.42, NY.H - 0.22); PL.nyDine = [dx, 2.3, dz]; }
  // the ring chandelier over the coffee table
  nyRing(B, cx, 2.55, cz, 0.62, NY.H, 'nyRingL');
  // floor lamp in the corner by the glass, behind the right-hand chair
  nyFloorLamp(B, -0.95, 0.95, 'nyLampF', 1);
  // the bar: a walnut cabinet with a Portoro top along the east wall, lit shelves above with bottles and glasses, a tray with a decanter
  { const x0 = -10.0, x1 = -9.42, z0 = 0.7, z1 = 3.7, h = 0.95; nyBoxM(x0, x1 - 0.02, 0.1, h - 0.04, z0, z1, M.nyWal); nyBox(x0, x1 - 0.06, 0, 0.1, z0 + 0.04, z1 - 0.04, M.nyBlack);
    for (let z = z0 + 0.75; z < z1 - 0.1; z += 0.75) nyBox(x1 - 0.022, x1 - 0.012, 0.12, h - 0.06, z - 0.005, z + 0.005, M.nyBrzA); nyBoxM(x0, x1, h - 0.04, h, z0 - 0.02, z1 + 0.02, M.nyPortS);
    for (let z = z0 + 0.375; z < z1; z += 0.75) nyBox(x1 - 0.02, x1 - 0.005, 0.68, 0.7, z - 0.12, z + 0.12, M.nyBrassP);
    // the lit shelving: a bronze frame, glass shelves, a glowing back
    const sx0 = -10.0, sx1 = -9.7, sz0 = 0.9, sz1 = 3.5; nyBox(sx0 + 0.03, sx0 + 0.075, 1.25, 2.75, sz0, sz1, M.nyBarGlow); for (const z of [sz0, sz1]) nyBox(sx0, sx1, 1.22, 2.78, z - 0.015, z + 0.015, M.nyBrzA);
    for (const y of [1.22, 1.72, 2.22, 2.75]) nyBox(sx0, sx1, y - 0.012, y + 0.012, sz0, sz1, y === 1.22 || y === 2.75 ? M.nyBrzA : M.nyGlassF);
    const R = nyRng(17); for (const y of [1.234, 1.734, 2.234]) for (let z = sz0 + 0.12; z < sz1 - 0.1; z += 0.11 + R() * 0.08) { const r = R(); if (r < 0.45) nyBottle(B, -9.85, y, z, ['wine', 'gin', 'whisky'][Math.floor(R() * 3)], 0.95 + R() * 0.2); else if (r < 0.8) nyTumbler(B, -9.85, y, z, false); else nyCoupe(B, -9.85, y, z, false); }
    nyBox(-9.85, -9.55, h, h + 0.012, 1.8, 2.3, M.nyBrassP); nyDecanter(B, -9.72, h + 0.012, 1.95); for (const z of [2.12, 2.22]) nyTumbler(B, -9.66, h + 0.012, z, true);
    B.add(latheG([[0, 0], [0.09, 0], [0.1, 0.18], [0.105, 0.2], [0, 0.2]], 20), M.nyBrassP, mtx(-9.7, h, 3.1)); B.add(cylG(0.095, 0.09, 0.02, 20), M.nyIce, mtx(-9.7, h + 0.175, 3.1)); nyBottle(B, -9.7, h + 0.05, 3.1, 'wine', 1.1);
    kitFlMats(); const top = kitVase(B, -9.72, h, 0.98, 0.9, 'silver'); kitBouquet(B, -9.72, top, 0.98, { R: 0.13, h: 0.08, n: 5, mix: [['hyd', 'burg', 2], ['rose', 'red', 1]], s: 0.06, lv: 7 });
    colRect((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2 + 0.03, (z1 - z0) / 2 + 0.02); aoBlob(-9.7, 2.2, 0.4, 1.6, 0.3);
    // two stools at the bar
    for (const z of [1.55, 2.75]) { const x = -9.0; B.add(cylG(0.2, 0.2, 0.07, 24), M.nyPlum, mtx(x, 0.72, z)); B.add(cylG(0.18, 0.2, 0.02, 24), M.nyBrzA, mtx(x, 0.675, z)); B.add(cylG(0.02, 0.025, 0.66, 10), M.nyBrassP, mtx(x, 0.34, z)); B.add(cylG(0.2, 0.22, 0.02, 24), M.nyBrzA, mtx(x, 0.01, z)); B.add(new THREE.TorusGeometry(0.16, 0.008, 4, 24), M.nyBrassP, mtx(x, 0.28, z, PI / 2, 0, 0)); colCirc(x, z, 0.22, 'stool'); } }
  nyPiano(B);
  // the art on the partition between the foyer and the bedroom: the abstract canvas in a slim bronze frame, lit by a picture light
  { const W = kitWall('z', 7.0, -1), a = -6.25, y = 1.65, w = 1.4, h = 1.75; SB.add(planeUV(w, h, [0, 0, 1, 1]), M.nyArt, kitWM(W, a, y, 0.045)); SB.add(boxG(w + 0.06, h + 0.06, 0.035), M.nyBrzA, kitWM(W, a, y, 0.02));
    SB.add(boxG(0.5, 0.03, 0.05), M.nyBrassP, kitWM(W, a, y + h / 2 + 0.12, 0.1)); SB.add(boxG(0.02, 0.02, 0.1), M.nyBrassP, kitWM(W, a, y + h / 2 + 0.1, 0.05)); }
}
// the baby grand: black lacquer, the lid propped open, the music desk up, a bench; tap it and it plays
function nyPiano(B) { const M = MATS, [px, pz] = NY.piano, ry = -0.25, P = nyP(B, px, 0, pz, ry);
  const outline = [[-0.72, 0], [0.72, 0], [0.72, -0.42], [0.62, -0.62], [0.42, -0.86], [0.2, -1.08], [0.06, -1.32], [-0.08, -1.52], [-0.3, -1.66], [-0.72, -1.68]];
  const shp = (pts, d) => { const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))), g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 6 }); g.rotateX(-PI / 2); return g; };
  P(shp(outline, 0.28), M.nyLacq, 0, 0.62, 0); P(shp(outline.map(p => [p[0] * 0.97, p[1] * 0.97 - 0.02]), 0.02), M.nyWal, 0, 0.885, 0);
  // the strings' frame, gold, glimpsed under the lid
  P(shp(outline.map(p => [p[0] * 0.9, p[1] * 0.9 - 0.06]), 0.01), M.nyStrings, 0, 0.893, 0);
  // the lid: hinged on the straight (bass) side, propped at 38 degrees
  { const lid = shp(outline, 0.018); lid.translate(0.72, 0, 0); lid.rotateZ(0.36); lid.translate(-0.72, 0, 0); P(lid, M.nyLacq, 0, 0.9, 0); P(cylG(0.008, 0.008, 0.42, 6), M.nyLacq, 0.5, 1.07, -0.75, 0, 0, -0.62); }
  // the keyboard and its cheeks, the fall board, the music desk
  P(boxG(1.5, 0.08, 0.28), M.nyLacq, 0, 0.66, 0.14); P(boxG(1.24, 0.022, 0.15), M.nyKey, 0, 0.71, 0.17);
  for (let k = 0; k < 36; k++) { const o = k % 5, oct = Math.floor(k / 5), xk = -0.6 + oct * 0.1645 + [0.016, 0.04, 0.086, 0.11, 0.134][o]; if (xk > 0.6) break; P(boxG(0.011, 0.014, 0.09), M.nyKeyB, xk, 0.726, 0.14); }
  for (const s of [-1, 1]) P(boxG(0.06, 0.12, 0.3), M.nyLacq, s * 0.65, 0.73, 0.14); P(boxG(1.24, 0.1, 0.03), M.nyLacq, 0, 0.78, 0.03, -0.3, 0, 0); P(boxG(0.8, 0.28, 0.015), M.nyLacq, 0, 1.03, -0.1, -0.22, 0, 0);
  P(planeUV(0.21, 0.28, [0, 0, 1, 1]), M.nyScore, -0.115, 1.04, -0.086, -0.22, 0.04, 0); P(planeUV(0.21, 0.28, [0, 0, 1, 1]), M.nyScore, 0.105, 1.04, -0.086, -0.22, -0.04, 0); P(boxG(0.43, 0.285, 0.003), M.nyIvory, -0.005, 1.04, -0.09, -0.22, 0, 0);   // an open book of music
  // legs, the pedal lyre, the casters
  for (const [lx, lz] of [[-0.58, -0.08], [0.6, -0.08], [-0.52, -1.42]]) { P(cylG(0.05, 0.035, 0.6, 12), M.nyLacq, lx, 0.32, lz); P(new THREE.SphereGeometry(0.03, 10, 8), M.nyBrassP, lx, 0.02, lz); }
  P(boxG(0.18, 0.5, 0.04), M.nyLacq, 0, 0.37, 0.0); for (const s of [-1, 0, 1]) P(boxG(0.03, 0.01, 0.1), M.nyBrassP, s * 0.05, 0.08, 0.05);
  // the bench
  P(roundBoxG(0.78, 0.06, 0.36, 0.02, 2), M.nyLeath, 0, 0.5, 0.72); P(boxG(0.78, 0.05, 0.36), M.nyLacq, 0, 0.45, 0.72); for (const [lx, lz] of [[-0.35, 0.58], [0.35, 0.58], [-0.35, 0.86], [0.35, 0.86]]) P(cylG(0.02, 0.016, 0.43, 8), M.nyLacq, lx, 0.215, lz);
  const cs = Math.cos(ry), sn = Math.sin(ry), W = (lx, lz) => [px + lx * cs + lz * sn, pz - lx * sn + lz * cs];
  { const c = W(0, -0.75); colRect(c[0], c[1], 0.78, 0.9, -ry); aoBlob(c[0], c[1], 0.9, 1.0, 0.35, -ry); }
  { const c = W(0, -0.6); hitBox('The piano', c[0], 0.9, c[1], 1.4, 0.6, 1.4, 'nyPiano'); NY.pianoAt = [c[0], 0.9, c[1]]; } }
// ---------- the bedroom ----------
function nyBedroom() {
  const B = SB, M = MATS, [bx, bz] = NY.bed, hx = 1.0, z1 = NY.B.z1 - 0.06, z0 = z1 - 2.2, top = 0.64;
  nyBox(bx - 1.75, bx + 1.75, 0.002, 0.014, z0 - 0.75, z1 - 0.3, M.nyRug);
  // the bed: a recessed plinth, a frame in taupe velvet, white linen, a plum runner across the foot, a mink throw
  nyBox(bx - hx + 0.12, bx + hx - 0.12, 0, 0.1, z0 + 0.12, z1 - 0.1, M.nyBlack); B.add(nyRB(2 * hx + 0.1, 0.32, 2.24, 0.06, 3), M.nyTaupe, mtx(bx, 0.26, (z0 + z1) / 2));
  B.add(roundBoxG(2 * hx - 0.04, 0.24, 2.12, 0.06, 2), M.nyBed, mtx(bx, 0.5, (z0 + z1) / 2 - 0.02)); B.add(roundBoxG(2 * hx + 0.02, 0.07, 1.6, 0.035, 2), M.nyBed, mtx(bx, top - 0.005, z0 + 0.82));
  B.add(roundBoxG(2 * hx + 0.06, 0.03, 0.55, 0.012, 1), M.nyPlum, mtx(bx, top + 0.035, z0 + 0.45)); for (const s of [-1, 1]) B.add(roundBoxG(0.03, 0.26, 0.55, 0.012, 1), M.nyPlum, mtx(bx + s * (hx + 0.04), top - 0.08, z0 + 0.45));
  B.add(nyRB(0.7, 0.05, 0.6, 0.025), M.nyFur, mtx(bx + 0.62, top + 0.06, z0 + 0.62, 0, 0.35, 0.05));
  // pillows: three Euro shams in taupe upright against the headboard, white pillows leaning in front, plum cushions and a bolster
  for (let k = -1; k <= 1; k++) B.add(kitPillowG(0.64, 0.64, 0.18), M.nyTaupe, mtx(bx + k * 0.64, top + 0.36, z1 - 0.13, 0.16, 0, 0));
  for (const s of [-1, 1]) B.add(kitPillowG(0.74, 0.5, 0.17), M.nyBed, mtx(bx + s * 0.44, top + 0.22, z1 - 0.42, 1.0, 0, 0));
  for (const s of [-1, 1]) nyP(B, bx + s * 0.26, top + 0.18, z1 - 0.62, -s * 0.12)(kitPillowG(0.44, 0.42, 0.14), M.nyPlum, 0, 0, 0, 0.95, 0, 0); B.add(cylG(0.09, 0.09, 0.9, 20), M.nyPlum, mtx(bx, top + 0.1, z1 - 0.74, 0, 0, PI / 2));
  colRect(bx, z1 - 0.2, hx + 0.05, 0.22); colRect(bx, z0 + 0.45, hx + 0.05, 0.5); for (const s of [-1, 1]) colRect(bx + s * (hx - 0.06), (z0 + 0.95 + z1 - 0.42) / 2, 0.1, (z1 - 0.42 - z0 - 0.95) / 2); aoBlob(bx, (z0 + z1) / 2, 1.25, 1.3, 0.4);
  // nightstands in walnut with Portoro tops, drum lamps (one light for the pair), a book and a glass of water
  for (const s of [-1, 1]) { const x = bx + s * 1.62, z = z1 - 0.26; nyBoxM(x - 0.3, x + 0.3, 0.12, 0.56, z - 0.24, z + 0.22, M.nyWalH); nyBox(x - 0.27, x + 0.27, 0, 0.12, z - 0.2, z + 0.2, M.nyBlack); nyBoxM(x - 0.31, x + 0.31, 0.56, 0.6, z - 0.25, z + 0.23, M.nyPortS);
    nyBox(x - 0.26, x + 0.26, 0.338, 0.342, z - 0.245, z - 0.241, M.nyBrzA); nyBox(x - 0.06, x + 0.06, 0.44, 0.452, z - 0.252, z - 0.244, M.nyBrassP); nyTableLamp(B, x - s * 0.08, 0.6, z + 0.04, 'nyBedL', 3, 1.15); colRect(x, z, 0.32, 0.25); }
  nyBooks(B, bx - 1.62 + 0.12, 0.6, z1 - 0.38, 0.2, 1); nyTumbler(B, bx + 1.62 + 0.16, 0.6, z1 - 0.4, false);
  // a bench at the foot of the bed in taupe velvet on bronze legs
  { const z = z0 - 0.42; B.add(nyRB(1.5, 0.14, 0.44, 0.05), M.nyTaupe, mtx(bx, 0.42, z)); B.add(boxG(1.42, 0.04, 0.38), M.nyBronze, mtx(bx, 0.33, z)); for (const s of [-1, 1]) for (const t of [-1, 1]) B.add(cylG(0.014, 0.012, 0.32, 8), M.nyBrassP, mtx(bx + s * 0.66, 0.16, z + t * 0.15)); colRect(bx, z, 0.76, 0.23); }
  // the window chair: a plum barrel chair turned to the Hudson, a fur throw, a little table and a floor lamp
  nyTubChair(B, -1.15, 8.05, PI / 2 - 0.5, { uph: M.nyTaupe }); B.add(nyRB(0.5, 0.05, 0.7, 0.025), M.nyFur, mtx(-1.12, 0.47, 8.12, 0.0, PI / 2 - 0.5, 0.18));
  nyRoundTable(B, -1.7, 7.55, 0.22, 0.5, { drum: true }); nyCandle(B, -1.7, 0.5, 7.55, 0.09, 0.035); nyFloorLamp(B, -2.05, 8.25, 'nyBedF', 3);
  // the dresser and the TV on the east wall
  { const x0 = -7.3, x1 = -6.78, z0 = 9.3, z1 = 11.3; nyBoxM(x0, x1, 0.12, 0.78, z0, z1, M.nyWalH); nyBox(x0, x1 - 0.06, 0, 0.12, z0 + 0.05, z1 - 0.05, M.nyBlack); nyBoxM(x0, x1 + 0.01, 0.78, 0.81, z0 - 0.01, z1 + 0.01, M.nyPortS);
    for (const z of [z0 + 0.5, z0 + 1.0, z0 + 1.5]) nyBox(x1 - 0.003, x1 + 0.003, 0.14, 0.76, z - 0.004, z + 0.004, M.nyBrzA); for (const z of [z0 + 0.25, z0 + 0.75, z0 + 1.25, z0 + 1.75]) nyBox(x1, x1 + 0.016, 0.62, 0.64, z - 0.08, z + 0.08, M.nyBrassP);
    nyBox(-7.29, -7.25, 1.2, 1.97, 9.62, 10.98, M.nyTvS); SB.add(new THREE.PlaneGeometry(1.32, 0.74), M.nyTv, mtx(-7.248, 1.585, 10.3, 0, PI / 2, 0)); colRect((x0 + x1) / 2, (z0 + z1) / 2, 0.27, 1.02);
    kitOrchid(B, -7.02, 0.81, 9.6, 0.9, 0.3); nyBooks(B, -7.02, 0.81, 10.95, 0.1, 3); hitBox('TV', -7.24, 1.58, 10.3, 0.1, 0.8, 1.4, 'nyTv'); }
}
// ---------- the foyer ----------
function nyFoyer() {
  const B = SB, M = MATS, x = -9.75, z0 = 9.9, z1 = 11.5;
  nyBoxM(-10.0, x + 0.18, 0.78, 0.82, z0, z1, M.nyPortS); nyBox(-10.0, x + 0.14, 0.22, 0.24, z0 + 0.05, z1 - 0.05, M.nyBrzA);
  for (const z of [z0 + 0.06, z1 - 0.06]) nyBox(x + 0.12, x + 0.16, 0, 0.78, z - 0.02, z + 0.02, M.nyBrzA); colRect(-9.8, (z0 + z1) / 2, 0.23, 0.82);
  kitFlMats(); const top = kitVase(B, -9.78, 0.82, (z0 + z1) / 2, 1.3, 'urn'); kitBouquet(B, -9.78, top, (z0 + z1) / 2, { R: 0.24, h: 0.12, n: 10, mix: [['hyd', 'burg', 2], ['hyd', 'white', 2], ['rose', 'blush', 1]], s: 0.07, lv: 12 });
  // a round bronze mirror over the console
  { const W = kitWall('x', -10.0, 1); SB.add(new THREE.CircleGeometry(0.52, 48), M.nyMirror, kitWM(W, (z0 + z1) / 2, 1.75, 0.028)); SB.add(new THREE.TorusGeometry(0.54, 0.028, 8, 64), M.nyBrzA, kitWM(W, (z0 + z1) / 2, 1.75, 0.03)); }
  // a glass globe pendant
  B.add(new THREE.SphereGeometry(0.22, 24, 16), M.nyGlassF, mtx(-8.75, 2.6, 10.4)); addRod(B, M.nyBrassP, [-8.75, 2.82, 10.4], [-8.75, NY.H, 10.4], 0.004, 6); B.add(new THREE.SphereGeometry(0.03, 10, 8), M.nyBulb, mtx(-8.75, 2.6, 10.4));
  halo(-8.75, 2.6, 10.4, 0.6, [1, 0.78, 0.5], 0);
  // the hotel's welcome on the console: a card and the key
  SB.add(planeUV(0.16, 0.08, [0, 0, 1, 1]).rotateX(-PI / 2), M.nyCardW, mtx(-9.72, 0.825, z0 + 0.25, 0, 0.3, 0)); nyBox(-9.7, -9.62, 0.82, 0.826, z1 - 0.32, z1 - 0.2, M.nyBrassP);
}
// ---------- the bathroom ----------
function nyBath() {
  const B = SB, M = MATS, Ba = NY.BA, [tx, tz] = NY.tub;
  // the tub at the window: an oval of white stone, a floor-standing brass filler and hand shower at its east end, a tray across it
  { const L = 1.8, W = 0.86, H = 0.6, sh = new THREE.Shape(); sh.absellipse(0, 0, L / 2, W / 2, 0, TAU, false, 0); const hole = new THREE.Path(); hole.absellipse(0, 0, L / 2 - 0.07, W / 2 - 0.07, 0, TAU, true, 0); sh.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 40 }); g.rotateX(-PI / 2); B.add(g, M.nyPorc, mtx(tx, 0, tz));
    const inner = new THREE.Shape(); inner.absellipse(0, 0, L / 2 - 0.07, W / 2 - 0.07, 0, TAU, false, 0); const gi = new THREE.ShapeGeometry(inner, 40); gi.rotateX(-PI / 2); B.add(gi, M.nyPorc, mtx(tx, 0.12, tz));
    { const wg = new THREE.Shape(); wg.absellipse(0, 0, L / 2 - 0.072, W / 2 - 0.072, 0, TAU, false, 0); const g2 = new THREE.ShapeGeometry(wg, 40); g2.rotateX(-PI / 2); B.add(g2, M.nyBathW, mtx(tx, 0.46, tz));   // v116: the bath is drawn, with rose petals on it
      const Rp = nyRng(52); for (let k = 0; k < 26; k++) { const a = Rp() * TAU, r = Math.sqrt(Rp()) * 0.92, px = tx + Math.cos(a) * r * (L / 2 - 0.12), pz = tz + Math.sin(a) * r * (W / 2 - 0.12), pg = new THREE.SphereGeometry(0.026 + Rp() * 0.012, 7, 3, 0, TAU, 0, 1.1); pg.scale(1, 0.35, 0.72); kitFlMats(); B.add(kitColG(pg, mtx(px, 0.457, pz, (Rp() - 0.5) * 0.3, Rp() * TAU, 0), [0.42, 0.05, 0.11], [0.72, 0.2, 0.28], 0.15), M.kitFlowerV, null); } }
    NY.tubWater = [tx, 0.46, tz, L / 2 - 0.08, W / 2 - 0.08]; { const a0 = tx - L / 2 - 0.05, a1 = tx + 0.1, b0 = tx + 0.62, b1 = tx + L / 2 + 0.05; colRect((a0 + a1) / 2, tz, (a1 - a0) / 2, W / 2 + 0.05); colRect((b0 + b1) / 2, tz, (b1 - b0) / 2, W / 2 + 0.05); }
    const fx = tx - L / 2 - 0.22; B.add(cylG(0.02, 0.02, 1.0, 12), M.nyBrassP, mtx(fx, 0.5, tz)); B.add(nyTubeG([[fx, 0.98, tz], [fx + 0.05, 1.08, tz], [fx + 0.2, 1.06, tz], [fx + 0.26, 0.95, tz]], 0.016, 16, 8), M.nyBrassP, mtx(0, 0, 0));
    B.add(cylG(0.06, 0.07, 0.02, 20), M.nyBrassP, mtx(fx, 0.01, tz)); for (const s of [-1, 1]) B.add(cylG(0.018, 0.018, 0.05, 10), M.nyBrassP, mtx(fx, 0.75, tz + s * 0.04, PI / 2, 0, 0));
    nyBox(tx - 0.52, tx - 0.24, H + 0.03, H + 0.05, tz - W / 2 - 0.02, tz + W / 2 + 0.02, M.nyWalH); nyCandle(B, tx - 0.44, H + 0.05, tz + 0.2, 0.08, 0.03); nyCoupe(B, tx - 0.32, H + 0.05, tz - 0.1, true); }
  // a brass drum table by the tub with a candle and red orchids; the ring chandelier over it
  nyRoundTable(B, tx + 1.35, tz + 0.35, 0.22, 0.5, { drum: true }); nyCandle(B, tx + 1.3, 0.5, tz + 0.3, 0.1, 0.035); kitFlMats();
  { const top = kitVase(B, tx + 1.4, 0.5, tz + 0.42, 0.8, 'bud'); kitBouquet(B, tx + 1.4, top, tz + 0.42, { R: 0.08, h: 0.05, n: 4, mix: [['rose', 'red', 1]], s: 0.04, lv: 4 }); }
  nyRing(B, tx, 2.55, tz + 0.1, 0.55, Ba.H, 'nyBathL');
  // the double vanity on the west wall: walnut, an open shelf of rolled towels, a Portoro top, two basins, wall-mounted brass spouts; mirrors in brass with lit edges; fluted sconces
  { const x0 = Ba.x0, x1 = x0 + 0.58, z0 = 2.7, z1 = 5.9, h = 0.86; nyBoxM(x0, x1, 0.42, h - 0.04, z0, z1, M.nyWalH); nyBoxM(x0, x1 - 0.04, 0.12, 0.16, z0 + 0.04, z1 - 0.04, M.nyWalH); nyBox(x0, x1 - 0.08, 0, 0.12, z0 + 0.06, z1 - 0.06, M.nyBlack);
    nyBoxM(x0, x1 + 0.02, h - 0.04, h, z0 - 0.02, z1 + 0.02, M.nyPortS); nyBox(x1 - 0.004, x1 + 0.004, 0.42, h - 0.05, (z0 + z1) / 2 - 0.004, (z0 + z1) / 2 + 0.004, M.nyBrzA);
    for (let z = z0 + 0.4; z < z1 - 0.2; z += 0.8) nyBox(x1, x1 + 0.018, 0.7, 0.718, z - 0.1, z + 0.1, M.nyBrassP);
    for (const zc of [z0 + 0.45, (z0 + z1) / 2, z1 - 0.45]) for (let k = 0; k < 3; k++) B.add(nyRB(0.36, 0.065, 0.3, 0.02), M.nyTowel, mtx(x0 + 0.3, 0.195 + k * 0.068, zc, 0, (Math.random() - 0.5) * 0.08, 0));
    for (const zc of [z0 + 0.85, z1 - 0.85]) { B.add(latheG([[0, 0], [0.1, 0], [0.17, 0.04], [0.2, 0.1], [0.205, 0.13], [0.195, 0.13], [0.165, 0.06], [0.09, 0.025], [0, 0.02]], 28).scale(1, 1, 0.8), M.nyPorc, mtx(x0 + 0.3, h, zc)); B.add(cylG(0.012, 0.012, 0.16, 10), M.nyBrassP, mtx(x0 + 0.06, h + 0.18, zc, 0, 0, PI / 2)); B.add(cylG(0.03, 0.03, 0.04, 12), M.nyBrassP, mtx(x0 + 0.02, h + 0.18, zc, 0, 0, PI / 2));
      for (const s of [-1, 1]) B.add(cylG(0.016, 0.016, 0.04, 10), M.nyBrassP, mtx(x0 + 0.02, h + 0.1, zc + s * 0.14, 0, 0, PI / 2));
      // the mirror: a rounded rectangle in a brass frame, a warm glow round its edge
      const W = kitWall('x', x0, 1), mw = 0.82, mh = 1.05, my = 1.85; SB.add(planeUV(mw, mh, [0, 0, 1, 1]), M.nyMirrorB, kitWM(W, zc, my, 0.025)); SB.add(boxG(mw + 0.05, mh + 0.05, 0.02), M.nyBrassP, kitWM(W, zc, my, 0.012));
      SB.add(boxG(mw + 0.09, mh + 0.09, 0.01), M.nyLED, kitWM(W, zc, my, 0.004)); }
    for (const zc of [z0 + 0.15, (z0 + z1) / 2, z1 - 0.15]) { const W = kitWall('x', x0, 1), p = kitOnWall(W, zc, 1.9, 0.08); B.add(cylG(0.045, 0.045, 0.34, 24, true), M.nyGlassF, mtx(p.x, p.y, p.z)); B.add(cylG(0.05, 0.05, 0.02, 20), M.nyBrassP, mtx(p.x, p.y + 0.18, p.z)); B.add(cylG(0.05, 0.05, 0.02, 20), M.nyBrassP, mtx(p.x, p.y - 0.18, p.z)); B.add(boxG(0.06, 0.03, 0.03), M.nyBrassP, mtx(p.x - 0.04, p.y, p.z)); halo(p.x, p.y, p.z, 0.35, [1, 0.8, 0.55], 0); }
    // soap, a carafe, a little white orchid between the basins
    nyBox(x0 + 0.42, x0 + 0.5, h, h + 0.02, z0 + 1.15, z0 + 1.23, M.nyIvory); kitOrchid(B, x0 + 0.22, h, (z0 + z1) / 2, 0.7, 0.2); nyTumbler(B, x0 + 0.44, h, z1 - 1.2, false);
    colRect((x0 + x1) / 2, (z0 + z1) / 2, 0.3, (z1 - z0) / 2 + 0.02); aoBlob(x0 + 0.3, (z0 + z1) / 2, 0.4, 1.7, 0.3); PL.nyVanL = [x0 + 0.6, 2.0, (z0 + z1) / 2];
    // the shag rug in front of it
    nyBox(x1 + 0.25, x1 + 1.15, 0.002, 0.03, z0 + 0.6, z1 - 0.6, M.nyShag); }
  // the shower in the north-west corner: glass with a slim brass frame, a rain head, a hand shower, a lit niche, a trailing plant
  { const x0 = Ba.x0, x1 = -13.85, z0 = 6.75, z1 = Ba.z1, Hs = Ba.H - 0.02; nyFlat([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0.004, M.nyMos);
    SB.add(new THREE.PlaneGeometry(x1 - x0 - 0.9, Hs - 0.1), M.nyGlass, mtx(x0 + (x1 - x0 - 0.9) / 2, Hs / 2, z0)); SB.add(new THREE.PlaneGeometry(z1 - z0, Hs - 0.1), M.nyGlass, mtx(x1, Hs / 2, (z0 + z1) / 2, 0, PI / 2, 0));
    nyBox(x0, x1, Hs - 0.04, Hs, z0 - 0.015, z0 + 0.015, M.nyBrassP); nyBox(x1 - 0.015, x1 + 0.015, Hs - 0.04, Hs, z0, z1, M.nyBrassP); nyBox(x1 - 0.02, x1 + 0.02, 0, Hs, z0 - 0.02, z0 + 0.02, M.nyBrassP); nyBox(x1 - 0.9 - 0.015, x1 - 0.9 + 0.015, 0, Hs, z0 - 0.015, z0 + 0.015, M.nyBrassP);
    B.add(cylG(0.15, 0.15, 0.015, 32), M.nyBrassP, mtx(-14.9, 2.6, 7.9)); addRod(B, M.nyBrassP, [-14.9, 2.6, 7.9], [-14.9, Ba.H, 7.9], 0.012, 8); B.add(cylG(0.012, 0.012, 0.7, 8), M.nyBrassP, mtx(x0 + 0.04, 1.15, 8.4)); B.add(cylG(0.03, 0.025, 0.2, 10), M.nyBrassP, mtx(x0 + 0.07, 1.6, 8.4, 0, 0, 0.4));
    { const W = kitWall('x', x0, 1); SB.add(boxG(0.7, 0.36, 0.1), M.nyLED, kitWM(W, 7.75, 1.35, -0.04)); nyBottle(B, x0 + 0.06, 1.2, 7.55, 'gin', 0.8); nyBottle(B, x0 + 0.06, 1.2, 7.7, 'whisky', 0.8); }
    // a trailing pothos in a brass pot on the niche's corner shelf
    { kitFlMats(); const G = [], px = x0 + 0.16, py = 2.15, pz = Ba.z1 - 0.16; B.add(cylG(0.09, 0.07, 0.13, 16), M.nyBrassP, mtx(px, py + 0.065, pz)); nyBox(x0, x0 + 0.3, py - 0.02, py, pz - 0.15, pz + 0.15, M.nyPortS);
      for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, L = 0.3 + (k % 4) * 0.25; let p = [px + Math.cos(a) * 0.06, py + 0.12, pz + Math.sin(a) * 0.06];
        for (let j = 0; j < 7; j++) { const q = [p[0] + Math.cos(a) * 0.05 * (j < 2 ? 1 : 0.3), p[1] - (j < 1 ? -0.02 : L / 6), p[2] + Math.sin(a) * 0.05 * (j < 2 ? 1 : 0.3)];
          G.push(kitColG(kitLeafG(3), kitHeadM(q, [Math.cos(a + j), 0.2, Math.sin(a + j)], 0.07, j * 1.3).multiply(new THREE.Matrix4().makeScale(1.6, 1, 1)), [0.12, 0.3, 0.08], [0.3, 0.5, 0.16], 0.2)); p = q; } }
      for (const g of G) B.add(g, MATS.kitLeafV, null); }
    colRect((x0 + x1) / 2, z0 - 0.01, (x1 - x0 - 0.9) / 2, 0.03); colRect(x1, (z0 + z1) / 2, 0.03, (z1 - z0) / 2); }
  // the WC in its compartment, and a brass towel ladder by the door
  { const W = NY.WC, x = (W.x0 + W.x1) / 2, z = W.z1 - 0.32, P = nyP(B, x, 0, z, PI); P(nyRB(0.38, 0.4, 0.56, 0.12), M.nyPorc, 0, 0.2, 0.05); P(nyRB(0.4, 0.04, 0.58, 0.14), M.nyPorc, 0, 0.42, 0.06); P(nyRB(0.4, 0.42, 0.16, 0.05), M.nyPorc, 0, 0.62, -0.2);
    P(boxG(0.1, 0.06, 0.01), M.nyBrassP, 0, 1.05, -0.28); B.add(cylG(0.012, 0.012, 0.14, 10), M.nyBrassP, mtx(W.x1 - 0.12, 0.72, z - 0.1, PI / 2, 0, 0)); B.add(cylG(0.055, 0.055, 0.1, 14), M.nyTowel, mtx(W.x1 - 0.12, 0.72, z - 0.1, PI / 2, 0, 0)); colRect(x, z, 0.22, 0.32); }
  { const x = -10.55, z = 6.6; for (const s of [-1, 1]) addRod(B, M.nyBrassP, [x, 0.0, z + s * 0.24], [x + 0.18, 1.7, z + s * 0.24], 0.012, 8); for (let k = 0; k < 5; k++) { const f = 0.2 + k * 0.33; addRod(B, M.nyBrassP, [x + 0.18 * f / 1.7, f, z - 0.24], [x + 0.18 * f / 1.7, f, z + 0.24], 0.01, 6); }
    B.add(boxG(0.03, 0.62, 0.42), M.nyTowel, mtx(x + 0.075, 1.05, z, 0, 0, -0.1)); colRect(x + 0.09, z, 0.12, 0.27); }
}
// ---------- the terrace ----------
// a cherry tree in 3-D: a trunk and branches as tubes, clusters of white blossom (five-petalled florets) at the twigs' ends, a few fresh leaves,
// and sprays of the blossom cut-out deep in the crown for density; in a hammered bronze planter
function nyBlossomTree(B, x, y, z, h, seed, col, lite) {   // lite: the two along the west run, fewer modelled florets among the photographed sprays
  kitFlMats(); const M = MATS, R = nyRng(seed), L = [], G = [], bark = [[0.1, 0.08, 0.075], [0.2, 0.16, 0.15]];
  const rod = (a, b, r0, r1) => { const q = beamM(a[0], a[1], a[2], b[0], b[1], b[2]), g = cylG(r1, r0, q.L, r0 < 0.012 ? 3 : 5, true); g.rotateZ(-PI / 2); G.push(kitColG(g, q.m || q, bark[0], bark[1], 0.06)); };
  // the planter
  B.add(latheG([[0, 0], [0.42, 0], [0.46, 0.04], [0.55, 0.72], [0.58, 0.76], [0.56, 0.78], [0.5, 0.74], [0, 0.74]], 32), M.nyBrzO, mtx(x, y, z)); B.add(cylG(0.5, 0.5, 0.02, 28), M.nySoil, mtx(x, y + 0.7, z));
  const y0 = y + 0.71, trunkTop = [x + (R() - 0.5) * 0.1, y0 + h * 0.34, z + (R() - 0.5) * 0.1]; rod([x, y0, z], trunkTop, 0.07, 0.05);
  const tips = [], twigs = [];
  const grow = (p, d, len, r, lvl) => { const q = [p[0] + d[0] * len, p[1] + d[1] * len, p[2] + d[2] * len]; rod(p, q, r, r * 0.7); if (lvl >= 2) twigs.push([p, q]); if (lvl >= 4) { tips.push(q); return; }
    const n = lvl === 0 ? 3 : 2 + (R() < 0.45 ? 1 : 0); for (let k = 0; k < n; k++) { const az = R() * TAU, sp = 0.5 + R() * 0.4, nd = [d[0] * 0.62 + Math.cos(az) * sp, d[1] * 0.6 + 0.22, d[2] * 0.62 + Math.sin(az) * sp], l = Math.hypot(...nd); grow(q, nd.map(v => v / l), len * (0.66 + R() * 0.14), r * 0.6, lvl + 1); } };
  for (let k = 0; k < 4; k++) { const az = k / 4 * TAU + R() * 0.8, d = [Math.cos(az) * 0.6, 0.8, Math.sin(az) * 0.6]; grow(trunkTop, d, h * 0.24, 0.04, 0); }
  // blossom: clusters of five-petalled florets along the last twigs and at their tips, a few fresh leaves among them
  const fl = (p, s) => { const dir = [p[0] - x + (R() - 0.5) * 0.6, 0.7 + R(), p[2] - z + (R() - 0.5) * 0.6]; kitFloret(L, kitHeadM(p, dir, s, R() * TAU), R() < 0.3 ? (col || 'blush') : 'white', 5); };
  for (const t of tips) { for (let i = 0; i < (lite ? 1 : 2); i++) fl([t[0] + (R() - 0.5) * 0.22, t[1] + (R() - 0.35) * 0.16, t[2] + (R() - 0.5) * 0.22], 0.03 + R() * 0.012);
    for (let i = 0; i < 1; i++) G.push(kitColG(kitLeafG(3), kitHeadM([t[0] + (R() - 0.5) * 0.16, t[1] - 0.03, t[2] + (R() - 0.5) * 0.16], [R() - 0.5, 0.6, R() - 0.5], 0.055, R() * TAU).multiply(new THREE.Matrix4().makeScale(1.4, 1, 1)), [0.3, 0.5, 0.12], [0.5, 0.72, 0.24], 0.2)); }
  for (const [a, b] of twigs) for (let i = 0; i < (lite ? 0 : 1); i++) { const f = 0.35 + R() * 0.6; fl([lerp(a[0], b[0], f) + (R() - 0.5) * 0.06, lerp(a[1], b[1], f) + 0.02, lerp(a[2], b[2], f) + (R() - 0.5) * 0.06], 0.028 + R() * 0.01); }
  for (const g of L) B.add(g, M.kitFlowerV, null); for (const g of G) B.add(g, M.kitLeafV, null);
  // sprays of the blossom photo among them, for density, each at its own angle
  if (M.nyBlossomC) for (const t of tips) for (let q = 0; q < 2; q++) { const s = 0.32 + R() * 0.16; B.add(new THREE.PlaneGeometry(s, s * 0.97), M.nyBlossomC, mtx(t[0] + (R() - 0.5) * 0.1, t[1] - 0.04, t[2] + (R() - 0.5) * 0.1, (R() - 0.5) * 1.2, R() * PI, (R() - 0.5) * 1.2)); }
  colCirc(x, z, 0.6, 'planter'); aoBlob(x, z, 0.75, 0.75, 0.35); }
// a clipped box ball: a dark core so it reads solid, then fewer leaves (the hedge and the ledge have twenty of them)
function nyBoxBall(B, x, y, z, h, r) { kitShrub(B, x, y, z, { kind: 'box', h, r, n: 34 }); }   // the leaf-textured ball does the work; the skin only breaks its edge
function nyPot(B, x, y, z, r, h) { const M = MATS; B.add(latheG([[0, 0], [r * 0.8, 0], [r * 0.86, 0.03], [r, h * 0.92], [r * 1.04, h], [r * 0.96, h], [0, h * 0.96]], 28), M.nyBrzO, mtx(x, y, z)); B.add(cylG(r * 0.95, r * 0.95, 0.02, 24), M.nySoil, mtx(x, y + h * 0.93, z)); colCirc(x, z, r + 0.04, 'pot'); return y + h * 0.94; }
function nyTerrace() {
  const B = SB, M = MATS, ty = NY.TY, T = NY.TER;
  // the corner lounge: an outdoor rug, the curved sofa in ivory chenille facing the Empire State Building, a hammered bronze drum table, two taupe swivel chairs
  { const [cx, cz] = [2.5, -3.35]; nyBox(cx - 2.1, cx + 2.1, ty + 0.002, ty + 0.014, cz - 1.7, cz + 1.95, M.nyRugO);
    nyCurveSofa(B, cx, cz, 1.62, -1.05, 1.05, { uph: M.nyChenO, y: ty }); { const R = 2.05; for (let k = 0; k < 9; k++) { const t = -1.05 + (k + 0.5) / 9 * 2.1; colCirc(cx + R * Math.sin(t), cz + R * Math.cos(t), 0.36, 'sofa'); } }
    for (const [t, m] of [[-0.78, M.nyTaupeO], [-0.45, M.nyChenO], [0.5, M.nyTaupeO], [0.8, M.nyChenO]]) { const R = 1.88, x = cx + R * Math.sin(t), z = cz + R * Math.cos(t); nyP(B, x, ty + 0.66, z, t + PI)(kitPillowG(0.48, 0.46, 0.15), m, 0, 0, 0, -0.28, 0, 0); }
    B.add(latheG([[0, 0], [0.42, 0], [0.44, 0.02], [0.44, 0.36], [0.46, 0.38], [0, 0.38]], 40), M.nyBrzO, mtx(cx, ty, cz)); colCirc(cx, cz, 0.47, 'table'); aoBlob(cx, cz, 0.55, 0.55, 0.3);
    // champagne on ice and two coupes; a lantern on the floor at the sofa's end
    B.add(latheG([[0, 0], [0.09, 0], [0.11, 0.2], [0.12, 0.22], [0, 0.22]], 20), M.nyBrassP, mtx(cx + 0.12, ty + 0.38, cz - 0.05)); B.add(cylG(0.105, 0.1, 0.02, 20), M.nyIce, mtx(cx + 0.12, ty + 0.58, cz - 0.05));
    nyBottle(B, cx + 0.12, ty + 0.44, cz - 0.05, 'wine', 1.05); nyCoupe(B, cx - 0.18, ty + 0.38, cz + 0.12, true); nyCoupe(B, cx - 0.05, ty + 0.38, cz + 0.24, true);
    for (const s of [-1, 1]) nyTubChair(B, cx + s * 1.75, cz - 1.05, s > 0 ? -1.03 : 1.03, { uph: M.nyTaupeO, y: ty });
    NY.lant = [nyLantern(B, cx - 2.15, ty, cz + 1.0, 1.1), nyLantern(B, cx + 2.2, ty, cz + 0.6, 0.9)]; }
  // the fire bowl: hammered bronze on a stone plinth, flames over glass beads; two low taupe chairs facing it, the view beyond
  { const [fx, fz] = NY.fireB; B.add(latheG([[0, 0], [0.46, 0], [0.46, 0.32], [0.5, 0.34], [0, 0.34]], 40), M.nyStone, mtx(fx, ty, fz));
    B.add(latheG([[0, 0.34], [0.3, 0.34], [0.52, 0.42], [0.58, 0.5], [0.6, 0.52], [0.56, 0.52], [0.5, 0.46], [0, 0.44]], 40), M.nyBrzO, mtx(fx, ty, fz)); B.add(cylG(0.46, 0.46, 0.02, 32), M.nyEmber, mtx(fx, ty + 0.44, fz));
    { const Rb = nyRng(71), bead = (x, y, z, r) => B.add(new THREE.OctahedronGeometry(r * 1.1, 0), M.nyBead, mtx(x, y, z, Rb() * 3, Rb() * 3, 0));   // fire glass: a bed of dark beads with the glow between them
      for (let k = 0; k < 210; k++) { const a = k * 2.39996, r = 0.455 * Math.sqrt((k + 0.5) / 210); bead(fx + Math.cos(a) * r + (Rb() - 0.5) * 0.012, ty + 0.462 + Rb() * 0.016 + 0.02 * (1 - r / 0.46), fz + Math.sin(a) * r + (Rb() - 0.5) * 0.012, 0.017 + Rb() * 0.009); }
      const [fa, , ] = [NY.fireAt]; if (fa) for (let k = 0; k < 230; k++) bead(fa[0] + (Rb() - 0.5) * 0.2, fa[1] - 0.002 + Rb() * 0.012, lerp(NY.fireZ[0] + 0.03, NY.fireZ[1] - 0.03, Rb()), 0.014 + Rb() * 0.009); }
    NY.bowlAt = [fx, ty + 0.46, fz]; colCirc(fx, fz, 0.62, 'fire'); aoBlob(fx, fz, 0.7, 0.7, 0.3);
    for (const s of [-1, 1]) nyTubChair(B, fx + s * 0.95, fz + 1.15, PI + s * 0.62, { uph: M.nyTaupeO, y: ty, back: 0.7 }); }
  // the dining table under the canopy by the fireplace wall: travertine-topped on bronze, six chairs in chenille, hurricanes
  { const x = -6.4, z = -2.9, w = 2.4, d = 1.0, h = 0.75; nyBoxM(x - w / 2, x + w / 2, ty + h - 0.05, ty + h, z - d / 2, z + d / 2, M.nyLime); for (const s of [-1, 1]) nyBox(x + s * (w / 2 - 0.25) - 0.04, x + s * (w / 2 - 0.25) + 0.04, ty, ty + h - 0.05, z - d / 2 + 0.12, z + d / 2 - 0.12, M.nyBrzA);
    colRect(x, z, w / 2 + 0.03, d / 2 + 0.03); aoBlob(x, z, w / 2 + 0.2, d / 2 + 0.2, 0.3);
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const cxx = x + k * 0.78, czz = z + s * (d / 2 + 0.42); nyTubChair(B, cxx, czz, s > 0 ? PI : 0, { uph: M.nyChenO, y: ty, back: 0.72, legs: true }); }
    for (const k of [-0.7, 0, 0.7]) nyHurricane(B, x + k, ty + h, z, k ? 0.85 : 1.1); kitFlMats(); { const top = kitVase(B, x + 0.35, ty + h, z + 0.05, 0.8, 'silver'); kitBouquet(B, x + 0.35, top, z + 0.05, { R: 0.12, h: 0.06, n: 5, mix: [['hyd', 'white', 1]], s: 0.06, lv: 7 }); } }
  // the sunset daybed on the west run: a deep cushion for two on a bronze frame, facing the Hudson; a side table and lanterns
  { const [dx, dz] = NY.seatW, x0 = dx - 0.9, x1 = dx + 0.9, z0 = dz - 1.0, z1 = dz + 1.0; nyBox(x0, x1, ty, ty + 0.06, z0, z1, M.nyBronze); nyBox(x0 + 0.04, x1 - 0.04, ty + 0.06, ty + 0.3, z0 + 0.04, z1 - 0.04, M.nyBrzA);
    B.add(nyRB(1.76, 0.16, 1.96, 0.07), M.nyChenO, mtx(dx, ty + 0.38, dz)); B.add(nyRB(0.24, 0.5, 1.96, 0.08), M.nyChenO, mtx(x0 + 0.14, ty + 0.66, dz, 0, 0, -0.18));
    for (const z of [dz - 0.5, dz + 0.5]) B.add(kitPillowG(0.58, 0.52, 0.16), M.nyTaupeO, mtx(x0 + 0.36, ty + 0.68, z, 0, PI / 2, 0.5)); B.add(kitPillowG(0.4, 0.38, 0.13), M.nyChenO, mtx(x0 + 0.5, ty + 0.62, dz, 0, PI / 2, 0.45));
    B.add(nyRB(0.9, 0.04, 0.6, 0.02), M.nyFur, mtx(dx + 0.4, ty + 0.48, dz - 0.4, 0, 0.3, 0)); colRect(dx - 0.77, dz, 0.15, 1.02); colRect(dx + 0.55, dz, 0.35, 1.02);   // the gap between them is the seat
    nyRoundTable(B, dx, z1 + 0.4, 0.26, 0.48, { drum: true, y: ty }); nyCoupe(B, dx - 0.05, ty + 0.48, z1 + 0.38, true); nyCandle(B, dx + 0.1, ty + 0.48, z1 + 0.45, 0.1, 0.035);
    NY.lant.push(nyLantern(B, x1 + 0.15, ty, z0 - 0.35, 1.0)); }
  // cherry trees in hammered bronze planters at the corners and along the west rail; box balls flanking the doors; white hydrangeas by the seats
  const trees = [[-8.85, -4.8, 2.6, 3], [4.75, -4.75, 2.8, 7], [4.75, 4.9, 2.7, 13], [4.75, 11.55, 2.6, 19]];
  for (const [x, z, h, s] of trees) nyBlossomTree(B, x, ty, z, h, s, null, z > 0);
  for (const [x, z] of [[NY.doorS[0] - 0.45, -0.55], [NY.doorS[1] + 0.45, -0.55], [0.55, NY.doorW[0] - 0.45], [0.55, NY.doorW[1] + 0.45], [0.55, NY.doorB[0] - 0.45], [0.55, NY.doorB[1] + 0.45]]) { const top = nyPot(B, x, ty, z, 0.24, 0.5); kitShrub(B, x, top, z, { kind: 'box', h: 0.5, r: 0.26, n: 84 }); }
  for (const [x, z] of [[-0.85, -5.0], [-3.9, -5.0], [4.9, -2.4], [4.9, 9.2]]) { const top = nyPot(B, x, ty, z, 0.3, 0.55); kitBouquet(B, x, top - 0.12, z, { R: 0.32, h: 0.08, n: 8, mix: [['hyd', 'white', 3], ['hyd', 'ivory', 1]], s: 0.085, lv: 14, th: 1.5 }); }
  // the planter wall at the west run's end: box hedging
  for (let x = 0.45; x < T.x1 - 0.3; x += 0.55) nyBoxBall(B, x, ty + 0.58, T.z1 - 0.32, 0.42, 0.25);
  // the ledge outside the bathroom: clipped box and feathery grasses
  { const L2 = NY.ledge; for (let x = L2.x0; x < L2.x1; x += 0.6) nyBoxBall(B, x, L2.y, -1.0 - (Math.round(x * 3) % 2) * 0.6, 0.45, 0.24); }
  // the fireplace's flames, the bowl's flames: built in afterMerge (they are shader meshes)
}
// ---------- the turn-down (shown when the engine's turn-down passes halfway): the duvet folded back, chocolates and the card, slippers ----------
function nyTurnDown() { const M = MATS, T = new Builder(), [bx] = NY.bed, z1 = NY.B.z1 - 0.06, top = 0.64;
  kitFold(T, M.nyBed, [bx + 0.15, z1 - 0.55], [bx + 0.98, z1 - 1.3], [bx + 0.25, z1 - 1.3], top + 0.06, 0.03);
  for (const s of [-1, 1]) nyBox(bx + s * 0.44 - 0.03, bx + s * 0.44 + 0.03, top + 0.255, top + 0.275, z1 - 0.62, z1 - 0.56, M.nyChoc, T); T.add(planeUV(0.22, 0.11, [0, 0, 1, 1]), M.nyCardT, mtx(bx, top + 0.27, z1 - 0.62, -1.12, PI, 0));
  for (const s of [-1, 1]) T.add(roundBoxG(0.11, 0.04, 0.28, 0.035, 2), M.nyTowel, mtx(bx + 1.05 + s * 0.08, 0.025, z1 - 2.0, 0, 0.15, 0)); nyBox(bx + 0.8, bx + 1.3, 0.0, 0.012, z1 - 2.25, z1 - 1.75, M.nyShag, T);
  nyBottle(T, bx - 1.75, 0.6, z1 - 0.12, 'gin', 0.8); nyTumbler(T, bx - 1.6, 0.6, z1 - 0.12, false);
  NY.tdG = new THREE.Group(); T.build(NY.tdG, 'nyTD'); scene.add(NY.tdG); }
// opposite the vanity: a lit niche in a bronze frame, two Portoro shelves with an urn of white orchids, a bronze bowl and a candle (what the mirrors show)
function nyBathNiche() { const M = MATS, B = SB, x = NY.BA.x1, z0 = 3.45, z1 = 5.15, y0 = 0.62, y1 = 2.42, d = 0.2;
  nyBox(x - 0.012, x - 0.004, y0 + 0.02, y1 - 0.02, z0 + 0.02, z1 - 0.02, M.nyLEDb);
  for (const [a0, a1, b0, b1] of [[y0 - 0.05, y0, z0 - 0.05, z1 + 0.05], [y1, y1 + 0.05, z0 - 0.05, z1 + 0.05], [y0, y1, z0 - 0.05, z0], [y0, y1, z1, z1 + 0.05]]) nyBox(x - d - 0.02, x, a0, a1, b0, b1, M.nyBrzA);
  for (const y of [1.18, 1.78]) nyBox(x - d, x - 0.012, y - 0.03, y, z0, z1, M.nyPortS);
  kitOrchid(B, x - 0.1, y0, (z0 + z1) / 2, 0.6, -PI / 2);
  B.add(latheG([[0, 0], [0.05, 0], [0.11, 0.04], [0.14, 0.09], [0.135, 0.095], [0.1, 0.05], [0, 0.03]], 24), M.nyBrassP, mtx(x - 0.1, 1.18, z0 + 0.45));
  nyCandle(B, x - 0.1, 1.78, z1 - 0.4, 0.1, 0.035); kitVase(B, x - 0.1, 1.78, z0 + 0.5, 0.9, 'silver');
  PL.nyBarL = [-9.45, 1.95, 2.2]; PL.nyPicL = [-6.25, 2.62, 6.5]; PL.nyFoyL = [-8.75, 2.45, 10.4]; PL.nyPianoL = [NY.piano[0] + 0.1, 2.3, NY.piano[1] - 0.3];   // v116: the corners that went black after dark have a lamp in the baked light
  PL.nyNicheL = [x - 0.6, 1.6, (z0 + z1) / 2]; }
function nyFurnish() { NY.fl = []; nyLiving(); nyBedroom(); nyFoyer(); nyBath(); nyBathNiche(); nyTerrace(); nyTurnDown();
  { const [bx, by, bz] = NY.bowlAt || [0, 0, 0], ty = NY.TY; PL.nyTerL = [bx, by + 0.45, bz]; PL.nyTerF = [NY.fireAt[0] + 0.55, NY.fireAt[1] + 0.35, NY.fireAt[2]]; NY.lant.forEach((p, i) => { PL['nyTerN' + i] = [p[0], p[1] + 0.3, p[2]]; }); }
  for (const f of NY.fl) halo(f[0], f[1], f[2], 0.14, [1, 0.72, 0.4], 1); }
