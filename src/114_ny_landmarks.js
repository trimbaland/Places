// ===================== 114 THE MIDTOWN PENTHOUSE: LANDMARKS AND LIFE BELOW (the Empire State Building and its coloured crown, One World Trade
// Center, the Chrysler Building's arches, One Vanderbilt, the Bank of America tower, Times Square's towers and screens, the New York Times,
// 30 Rockefeller Plaza, MetLife, Hudson Yards, the towers of 57th Street, downtown, Jersey City and Brooklyn, the Statue of Liberty;
// the traffic on the avenues, yellow cabs, headlights and tail-lights; ferries and the Circle Line on the Hudson; a helicopter; beacons) =====================
// Heights are the real ones (roof, then spire or mast); positions from latitude and longitude through nyLL (111).
const NY_LM = [   // [lat, lon, footprint w (along the streets), d, height, kind]
  [40.74844, -73.98566, 129, 60, 443, 'esb'], [40.71274, -74.01338, 61, 61, 541, 'wtc'], [40.75162, -73.97545, 61, 61, 319, 'chrysler'], [40.75302, -73.97852, 70, 50, 427, 'vanderbilt'],
  [40.75556, -73.98444, 64, 64, 366, 'bofa'], [40.75597, -73.98642, 60, 50, 351, 'mast:247:fGlassD'], [40.75611, -73.99031, 52, 42, 319, 'mast:228:fGrid'], [40.75876, -73.97923, 110, 70, 259, '30rock'],
  [40.75333, -73.97611, 96, 44, 246, 'metlife'], [40.75395, -74.00098, 58, 46, 387, 'hy30'], [40.75574, -74.00206, 40, 40, 308, 'box:fGlassB'], [40.75288, -74.00099, 55, 45, 268, 'slant:fGlassB'],
  [40.75364, -74.00269, 30, 30, 280, 'box:fGlassD'], [40.7534, -74.0001, 70, 55, 300, 'box:fGlassB'], [40.75236, -73.99826, 55, 55, 303, 'box:fGlassD'],
  [40.76630, -73.98116, 55, 30, 472, 'box:fGlassB'], [40.76451, -73.97747, 56, 18, 435, 'feather'], [40.76163, -73.97186, 28, 28, 426, 'grid432'], [40.76524, -73.97933, 40, 30, 306, 'step:fGlassB'],
  [40.76708, -73.98100, 40, 30, 290, 'box:fLime'], [40.76137, -73.97788, 40, 40, 320, 'taper:fGlassD'],
  [40.71056, -74.01111, 50, 50, 329, 'box:fGlassB'], [40.71011, -74.01214, 50, 40, 298, 'box:fGlassB'], [40.71311, -74.01206, 60, 40, 228, 'box:fGlassB'], [40.71781, -74.00547, 30, 30, 250, 'jenga'],
  [40.71081, -74.00549, 35, 35, 265, 'box:fGlassB'], [40.71236, -74.00811, 60, 40, 241, 'woolworth'], [40.70639, -74.00742, 45, 40, 290, 'deco'], [40.7071, -74.0093, 45, 40, 283, 'copper'],
  [40.71630, -74.03767, 45, 35, 270, 'box:fLime'], [40.71445, -74.03234, 50, 40, 238, 'box:fGlassB'], [40.69062, -73.98361, 44, 44, 325, 'hex'], [40.68925, -74.04450, 20, 20, 93, 'liberty']];
// ---------- the landmark materials (merged, not instanced) and helpers ----------
function nyLMats() { const U = NY.cityU; NY.esbU = { c1: { value: new THREE.Color(1, 1, 1) }, c2: { value: new THREE.Color(1, 1, 1) }, k: { value: 0 } };
  const L = {}; for (const k in NY_FAC) L[k] = nyFacMat('nyL_' + k, k, { lit: NY_FAC[k].lit * 0.72 });
  L.esbT = nyFacMat('nyEsbT', 'fEsb', { lit: 0.25, flood: NY.esbU.c1, floodK: NY.esbU.k }); L.esbT2 = nyFacMat('nyEsbT2', 'fEsb', { lit: 0.15, flood: NY.esbU.c2, floodK: NY.esbU.k });
  L.lime432 = nyFacMat('nyL_432', 'fGrid', { ts: 1.8, lit: 0.4 }); L.terra = nyFacMat('nyL_terra', 'fDeco', { color: 0xe8c8a8 });
  stdMat('nyMast', { color: 0xc8c8c4, roughness: 0.35, metalness: 0.6, tile: 1, envMapIntensity: 0, cast: false, receive: false, emissive: col(0xffffff), emissiveIntensity: 0 }, { noWet: true, key: 'nyplainL' });
  stdMat('nyMastW', { color: 0xd8dade, roughness: 0.3, metalness: 0.5, tile: 1, envMapIntensity: 0, cast: false, receive: false, emissive: col(0xf0f4ff), emissiveIntensity: 0 }, { noWet: true, key: 'nyplainL' });
  stdMat('nySteel', { color: 0xb8bcc0, roughness: 0.3, metalness: 0.7, tile: 1, envMapIntensity: 0, cast: false, receive: false }, { noWet: true, key: 'nyplainL' });
  kitTM('nyCopper', 'nyCopT', { tile: 6, envMapIntensity: 0, cast: false, receive: false, roughness: 0.7 }, { noWet: true, key: 'nyplainL' }, 0x5a9a84);
  stdMat('nyGranite', { color: 0x8a847a, roughness: 0.85, tile: 1, envMapIntensity: 0, cast: false, receive: false }, { noWet: true, key: 'nyplainL' });
  stdMat('nyLibertyG', { color: 0x6aa898, roughness: 0.7, tile: 1, envMapIntensity: 0, cast: false, receive: false }, { noWet: true, key: 'nyplainL' });
  stdMat('nyTorch', { color: 0xffd890, roughness: 0.5, tile: 1, emissive: col(0xffc060), emissiveIntensity: 0.4, cast: false, receive: false }, { noWet: true, key: 'nyplainL' });
  // the Chrysler's crown: stainless steel sunbursts with triangular windows (lit white at night)
  { const [c, g] = kitCv(512, 512); g.fillStyle = '#9a9c9e'; g.fillRect(0, 0, 512, 512); const [e, ge] = kitCv(512, 512); ge.fillStyle = '#000'; ge.fillRect(0, 0, 512, 512);
    for (let r = 0; r < 4; r++) { const R0 = 250 - r * 56; g.strokeStyle = '#e8eaec'; g.lineWidth = 10; g.beginPath(); g.ellipse(256, 512, R0, R0 * 1.6, 0, PI, TAU); g.stroke();
      for (let k = 0; k < 9 - r; k++) { const a = PI + (k + 0.5) / (9 - r) * PI, cx = 256 + Math.cos(a) * (R0 - 26), cy = 512 + Math.sin(a) * (R0 - 26) * 1.6; for (const ctx of [g, ge]) { ctx.fillStyle = ctx === g ? '#2a2c30' : '#ffffff'; ctx.beginPath(); ctx.moveTo(cx, cy - 22); ctx.lineTo(cx - 11, cy + 14); ctx.lineTo(cx + 11, cy + 14); ctx.closePath(); ctx.fill(); } } }
    const t = canvasTex(c), te = canvasTex(e); stdMat('nyChrys', { map: t, emissiveMap: te, emissive: col(0xfff4e0), emissiveIntensity: 0, roughness: 0.25, metalness: 0.75, tile: 1, envMapIntensity: 0, side: THREE.DoubleSide, cast: false, receive: false }, { noWet: true, key: 'nychrys' }); }
  return L; }
// a box (w along x, d along z) from y0 to y1 above the street, centred at (x, z), turned by ry
function nyLBox(B, m, x, z, w, d, y0, y1, ry) { const g = boxG(w, y1 - y0, d); if (ry) g.rotateY(ry); g.translate(x, NY.GY + (y0 + y1) / 2, z); B.add(g, m, null); }
// a square frustum (tapering tier) from w0 x d0 to w1 x d1
function nyLFrust(B, m, x, z, w0, d0, w1, d1, y0, y1, ry) { let g = new THREE.CylinderGeometry(Math.SQRT1_2, Math.SQRT1_2, 1, 4, 1); g.rotateY(PI / 4); g = g.toNonIndexed(); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const top = p.getY(i) > 0, sx = top ? w1 : w0, sz = top ? d1 : d0; p.setXYZ(i, p.getX(i) * sx, p.getY(i) * (y1 - y0), p.getZ(i) * sz); } g.computeVertexNormals(); if (ry) g.rotateY(ry); g.translate(x, NY.GY + (y0 + y1) / 2, z); B.add(g, m, null); }
function nyLCyl(B, m, x, z, r0, r1, y0, y1, seg, ry, sx, sz) { let g = new THREE.CylinderGeometry(r1, r0, y1 - y0, seg || 12, 1); if ((seg || 12) <= 8) { g = g.toNonIndexed(); g.computeVertexNormals(); } if (ry) g.rotateY(ry); if (sx || sz) g.scale(sx || 1, 1, sz || 1); g.translate(x, NY.GY + (y0 + y1) / 2, z); B.add(g, m, null); }
// ---------- the landmarks ----------
function nyLandmarks() {
  const L = nyLMats(), M = MATS, B = new Builder(), Y = NY.GY, beac = NY.beacons;
  for (const [lat, lon, w, d, h, kind] of NY_LM) { const [x, z] = nyLL(lat, lon), [k0, k1, k2] = kind.split(':');
    // keep the generic city out of the landmark's lot
    { const g0 = [x + NY.X0, z + NY.Y0]; NY_LANDMARK_LOTS.push([g0[0] - w / 2 - 6, g0[1] - d / 2 - 6, g0[0] + w / 2 + 6, g0[1] + d / 2 + 6]); }
    if (k0 === 'esb') nyESB(B, L, x, z);
    else if (k0 === 'wtc') nyOneWTC(B, L, x, z);
    else if (k0 === 'chrysler') { nyLBox(B, L.fDeco, x, z, 61, 61, 0, 60); nyLBox(B, L.fDeco, x, z, 52, 52, 60, 90); nyLBox(B, L.fDeco, x, z, 40, 40, 90, 232);
      for (let t = 0; t < 7; t++) { const s = 18.5 - t * 2.3, y0 = 232 + t * 6.6, ah = s * 0.95; nyLBox(B, M.nySteel, x, z, s * 2 - 1, s * 2 - 1, y0, y0 + 6.6 + ah * 0.6);
        for (let q = 0; q < 4; q++) { const sh = new THREE.Shape(); sh.moveTo(-s, 0); sh.lineTo(s, 0); sh.lineTo(s, 4); sh.absellipse(0, 4, s, ah, 0, PI, false, 0); sh.lineTo(-s, 0); const g = new THREE.ShapeGeometry(sh, 16), uv = g.attributes.uv, p = g.attributes.position;
          for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + s) / (2 * s), p.getY(i) / (4 + ah)); g.translate(0, 0, s + 0.1); g.rotateY(q * PI / 2); g.translate(x, Y + y0, z); B.add(g, M.nyChrys, null); } }
      nyLCyl(B, M.nySteel, x, z, 4.0, 0.2, 278, 319, 8); beac.push([x, Y + 320, z]); }
    else if (k0 === 'vanderbilt') { nyLFrust(B, L.fGlassB, x, z, 72, 52, 64, 46, 0, 150); nyLFrust(B, L.fGlassB, x, z, 62, 44, 52, 36, 150, 300); nyLFrust(B, L.fGlassB, x + 4, z, 48, 32, 36, 24, 300, 395); nyLFrust(B, L.fGlassB, x + 4, z, 34, 22, 3, 3, 395, 427); beac.push([x + 4, Y + 428, z]); }
    else if (k0 === 'bofa') { nyLCyl(B, L.fGlassB, x, z, 33, 31, 0, 270, 8, PI / 8); nyLCyl(B, L.fGlassB, x, z, 31, 16, 270, 292, 8, PI / 8); nyLCyl(B, M.nySteel, x + 6, z, 1.6, 0.4, 292, 366, 8); beac.push([x + 6, Y + 366, z]); }
    else if (k0 === 'mast') { const r = +k1; nyLBox(B, L[k2], x, z, w, d, 0, r); nyLBox(B, L.fGrid, x, z, w * 0.5, d * 0.5, r, r + 6); nyLCyl(B, M.nySteel, x, z, 2.2, 0.5, r + 6, h, 8); beac.push([x, Y + h, z]); }
    else if (k0 === '30rock') { nyLBox(B, L.fEsb, x, z, 110, 70, 0, 50); nyLBox(B, L.fEsb, x, z, 86, 30, 50, 200); nyLBox(B, L.fEsb, x + 8, z, 62, 30, 200, 245); nyLBox(B, L.fEsb, x + 12, z, 44, 26, 245, 259); NY.rock = [x + 12, Y + 259, z]; beac.push([x + 12, Y + 261, z]); }
    else if (k0 === 'metlife') { nyLBox(B, L.fGrid, x, z, 120, 70, 0, 30); nyLCyl(B, L.fGrid, x, z, 1, 1, 30, 246, 8, PI / 8, 48, 22); beac.push([x, Y + 247, z]); }
    else if (k0 === 'hy30') { nyLFrust(B, L.fGlassB, x, z, 58, 46, 50, 38, 0, 370); nyLFrust(B, L.fGlassB, x, z, 50, 38, 40, 30, 370, 387);
      { const sh = new THREE.Shape([new THREE.Vector2(0, -12), new THREE.Vector2(26, 0), new THREE.Vector2(0, 12)]), g = new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false }); g.rotateX(-PI / 2); g.rotateY(PI * 0.85); g.translate(x - 20, Y + 335, z - 10); B.add(g, M.nySteel, null); } beac.push([x, Y + 388, z]); }
    else if (k0 === 'box') { nyLBox(B, L[k1], x, z, w, d, 0, h - 6); nyLBox(B, L[k1], x, z, w * 0.7, d * 0.7, h - 6, h); beac.push([x, Y + h + 1, z]); }
    else if (k0 === 'slant') { nyLBox(B, L[k1], x, z, w, d, 0, h - 30); nyLFrust(B, L[k1], x, z, w, d, w, d * 0.2, h - 30, h); beac.push([x, Y + h, z]); }
    else if (k0 === 'step') { for (let t = 0; t < 5; t++) nyLBox(B, L[k1], x - t * 3, z, w - t * 6, d, 0, h - (4 - t) * 14); beac.push([x - 12, Y + h, z]); }
    else if (k0 === 'taper') { nyLFrust(B, L[k1], x, z, w, d, 10, 10, 0, h); beac.push([x, Y + h, z]); }
    else if (k0 === 'feather') { nyLBox(B, L.terra, x, z, w, d, 0, h - 90); for (let t = 0; t < 6; t++) nyLBox(B, L.terra, x - t * 4, z, w - t * 8, d, h - 90 + t * 15, h - 75 + t * 15); beac.push([x - 20, Y + h, z]); }
    else if (k0 === 'grid432') { nyLBox(B, L.lime432, x, z, w, d, 0, h); beac.push([x, Y + h + 1, z]); }
    else if (k0 === 'jenga') { const R = nyRng(56); for (let y = 0; y < h; y += 12) nyLBox(B, L.fGlassB, x + (R() - 0.5) * 6, z + (R() - 0.5) * 6, w + (R() - 0.5) * 8, d + (R() - 0.5) * 8, y, Math.min(h, y + 12)); beac.push([x, Y + h, z]); }
    else if (k0 === 'woolworth') { nyLBox(B, L.fLime, x, z, w, d, 0, 100); nyLBox(B, L.fLime, x, z, 28, 28, 100, 192); nyLBox(B, L.fLime, x, z, 22, 22, 192, 208); nyLFrust(B, M.nyCopper, x, z, 20, 20, 2, 2, 208, 241); beac.push([x, Y + 242, z]); }
    else if (k0 === 'deco') { nyLBox(B, L.fDeco, x, z, w, d, 0, 150); nyLBox(B, L.fDeco, x, z, 34, 30, 150, 230); nyLBox(B, L.fDeco, x, z, 24, 22, 230, 262); nyLCyl(B, M.nySteel, x, z, 5, 0.4, 262, 290, 8); beac.push([x, Y + 290, z]); }
    else if (k0 === 'copper') { nyLBox(B, L.fDeco, x, z, w, d, 0, 130); nyLBox(B, L.fDeco, x, z, 34, 30, 130, 238); nyLFrust(B, M.nyCopper, x, z, 34, 30, 3, 3, 238, 283); beac.push([x, Y + 283, z]); }
    else if (k0 === 'hex') { nyLCyl(B, L.fGlassD, x, z, 23, 21, 0, 300, 6); nyLCyl(B, L.fGlassD, x, z, 21, 12, 300, 325, 6); beac.push([x, Y + 326, z]); }
    else if (k0 === 'liberty') { const gy = 0; nyLBox(B, M.nyGranite, x, z, 46, 46, gy, gy + 8); nyLFrust(B, M.nyGranite, x, z, 24, 24, 18, 18, gy + 8, gy + 47); nyLCyl(B, M.nyLibertyG, x, z, 5.5, 3.2, gy + 47, gy + 80, 10);
      nyLCyl(B, M.nyLibertyG, x, z, 2.6, 1.8, gy + 80, gy + 86, 10); nyLCyl(B, M.nyLibertyG, x + 3.2, z, 0.9, 0.7, gy + 78, gy + 92, 6); nyLCyl(B, M.nyTorch, x + 3.2, z, 1.3, 0.6, gy + 92, gy + 95, 8); NY.torch = [x + 3.2, Y + gy + 95, z]; } }
  NY.lmMeshes = B.build(scene, 'nyLM'); NY.lmMeshes.forEach(o => { o.userData.noEnv = true; o.castShadow = false; o.receiveShadow = false; });
}
// the Empire State Building: the five-storey base filling its lot, setbacks, a shaft with recessed corners, the floodlit upper setbacks, the mooring mast
// with its four wings, the 102nd floor and the antenna
function nyESB(B, L, x, z) { const M = MATS, Y = NY.GY;
  nyLBox(B, L.fEsb, x, z, 129, 60, 0, 25); nyLBox(B, L.fEsb, x, z, 100, 52, 25, 85); nyLBox(B, L.fEsb, x, z, 90, 48, 85, 125);
  nyLBox(B, L.fEsb, x, z, 62, 32, 125, 268); nyLBox(B, L.fEsb, x, z, 46, 44, 125, 268);
  nyLBox(B, L.esbT, x, z, 46, 28, 268, 292); nyLBox(B, L.esbT, x, z, 34, 36, 268, 292); nyLBox(B, L.esbT, x, z, 34, 24, 292, 306); nyLBox(B, L.esbT, x, z, 26, 28, 292, 306);
  nyLBox(B, L.esbT2, x, z, 26, 22, 306, 318); nyLBox(B, L.esbT2, x, z, 28, 24, 318, 320.5);
  // the mast: an octagon tapering up, four wings with stepped tops, the 102nd floor, the antenna
  nyLCyl(B, M.nyMast, x, z, 9, 7, 320.5, 352, 8, PI / 8); for (let q = 0; q < 4; q++) { const a = q * PI / 2, ox = Math.sin(a) * 9, oz = Math.cos(a) * 9; nyLBox(B, M.nyMast, x + ox, z + oz, q % 2 ? 4 : 6, q % 2 ? 6 : 4, 320.5, 340); nyLBox(B, M.nyMast, x + ox * 0.8, z + oz * 0.8, q % 2 ? 3 : 5, q % 2 ? 5 : 3, 340, 348); }
  nyLCyl(B, M.nyMast, x, z, 6.5, 4.6, 352, 368, 8, PI / 8); nyLCyl(B, M.nyMast, x, z, 3.6, 3.2, 368, 381, 8); nyLCyl(B, M.nySteel, x, z, 1.4, 0.35, 381, 443, 6); for (const y of [395, 410, 425]) nyLCyl(B, M.nySteel, x, z, 2.2 - (y - 395) / 30, 2.2 - (y - 395) / 30, y, y + 1.2, 8);
  NY.beacons.push([x, Y + 444, z], [x, Y + 425, z]); NY.esbAt = [x, Y + 340, z]; }
// One World Trade Center: the podium, the eight triangular facets twisting from a square to a square turned 45 degrees, the parapet, the spire
function nyOneWTC(B, L, x, z) { const M = MATS, Y = NY.GY, ry = 29 * DEG, r0 = 61 / Math.SQRT2, r1 = 45 / Math.SQRT2, y0 = Y + 56, y1 = Y + 417;
  nyLBox(B, L.fGlassB, x, z, 61, 61, 0, 56, ry);
  const P = (r, a, y) => [x + Math.sin(a + ry) * r, y, z + Math.cos(a + ry) * r], pos = [];
  const tri = (a, b, c) => { const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]], cx = (a[0] + b[0] + c[0]) / 3 - x, cz = (a[2] + b[2] + c[2]) / 3 - z;
    if (n[0] * cx + n[2] * cz < 0) pos.push(...a, ...c, ...b); else pos.push(...a, ...b, ...c); };
  for (let k = 0; k < 4; k++) { const bk = P(r0, PI / 4 + k * PI / 2, y0), bn = P(r0, PI / 4 + (k + 1) * PI / 2, y0), tk = P(r1, (k + 1) * PI / 2, y1), tn = P(r1, (k + 2) * PI / 2, y1); tri(bk, bn, tk); tri(bn, tn, tk); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); B.add(g, NY.wtcMat || L.fGlassB, null);
  nyLBox(B, L.fGrid, x, z, 45, 45, 417, 420, ry + PI / 4); nyLCyl(B, M.nyMastW, x, z, 2.4, 0.4, 420, 541, 8); for (const y of [432, 470, 505]) nyLCyl(B, M.nySteel, x, z, 3.2, 3.2, y, y + 1.5, 10);
  NY.wtcAt = [x, Y + 541, z]; NY.beacons.push([x, Y + 542, z]); }
// ---------- Times Square: the screens on the towers round the bow-tie, One Times Square's stack of screens facing up Broadway towards us ----------
function nyTimesSq() {
  const M = MATS, B = new Builder(), Y = NY.GY, R = nyRng(72);
  // the screens: eight generic adverts in an atlas (no brands), two rows that change over every few seconds
  { const [c, g] = kitCv(1024, 512); const P = [['#e8143c', '#ffd23a', 'BROADWAY'], ['#1a3cff', '#7af0ff', 'TONIGHT'], ['#111', '#ff4fd8', 'NEW YORK'], ['#ffb000', '#d81b1b', '24 HOURS'], ['#00a86b', '#f4f4f4', 'THE CITY'], ['#6a1bff', '#ffde59', 'LIVE'], ['#ff6a00', '#1a1a1a', 'MUSICAL'], ['#00b3ff', '#ffffff', 'OPEN LATE'],
      ['#d0002a', '#ffffff', 'NOW PLAYING'], ['#0b0b28', '#40ffe8', 'MIDTOWN'], ['#ffe600', '#e8143c', 'SALE'], ['#2a0b4a', '#ff6ad5', 'ENCORE'], ['#ffffff', '#1a3cff', 'METRO'], ['#00141f', '#ffb000', 'JAZZ'], ['#3cff6a', '#0b2a10', 'FRESH'], ['#ff2a6d', '#05d9e8', 'CINEMA']];
    P.forEach(([bg, fg, t], i) => { const x0 = (i % 8) * 128, y0 = Math.floor(i / 8) * 256, gr = g.createLinearGradient(x0, y0, x0 + 128, y0 + 256); gr.addColorStop(0, bg); gr.addColorStop(1, fg); g.fillStyle = gr; g.fillRect(x0, y0, 128, 256);
      g.fillStyle = fg; for (let k = 0; k < 4; k++) { g.globalAlpha = 0.35; g.beginPath(); g.arc(x0 + R() * 128, y0 + R() * 256, 20 + R() * 50, 0, TAU); g.fill(); } g.globalAlpha = 1; g.fillStyle = bg === '#ffffff' ? '#111' : '#fff'; g.font = 'bold 22px Arial, sans-serif'; g.textAlign = 'center'; g.save(); g.translate(x0 + 64, y0 + 128); g.rotate(-PI / 2); g.fillText(t, 0, 8); g.restore(); });
    const t = canvasTex(c); t.repeat.set(1, 0.5); NY.adTex = t; stdMat('nyAds', { color: 0x111111, map: t, emissiveMap: t, emissive: col(0xffffff), emissiveIntensity: 1.0, roughness: 0.4, tile: 1, envMapIntensity: 0, cast: false, receive: false }, { noWet: true, key: 'nyads' }); }
  const mB = nyFacMat('nyTsqF', 'fGrid', { lit: 0.6 });
  // the towers framing the square (grid gx along the streets, gy up the avenues): east side, west side, One Times Square at the south end
  const sq = [[545, 590, 735, 1010, 48, 1], [655, 705, 760, 1030, 44, -1], [590, 640, 1010, 1060, 30, 0]];
  for (const [gx0, gx1, gy0, gy1, h, face] of sq) { NY_LANDMARK_LOTS.push([gx0 - 4, gy0 - 4, gx1 + 4, gy1 + 4]); const [x0, z0] = nyG(gx0, gy0), [x1, z1] = nyG(gx1, gy1);
    for (let gy = gy0; gy < gy1 - 10; gy += 30 + R() * 20) { const gyb = Math.min(gy1, gy + 28 + R() * 18), [, za] = nyG(0, gy), [, zb] = nyG(0, gyb), hh = h + R() * 70; nyLBox(B, mB, (x0 + x1) / 2, (za + zb) / 2, x1 - x0, zb - za - 0.6, 0, hh);
      if (face) { const xf = face > 0 ? x1 + 0.4 : x0 - 0.4, n = 2 + Math.floor(R() * 2); for (let k = 0; k < n; k++) { const yb = 6 + k * 14, hb = 11 + R() * 4, wb = zb - za - 3, col = Math.floor(R() * 8);
          const pg = planeUV(wb, hb, [col / 8, 0, (col + 1) / 8, 1]); pg.rotateY(face > 0 ? PI / 2 : -PI / 2); pg.translate(xf, Y + yb + hb / 2, (za + zb) / 2); B.add(pg, M.nyAds, null); } } } }
  // One Times Square: a slender tower clad in screens on its north face, looking up the bow-tie
  { const [x, z] = nyG(612, 700); NY_LANDMARK_LOTS.push([592, 680, 632, 720]); nyLBox(B, mB, x, z, 30, 22, 0, 110); for (let k = 0; k < 6; k++) { const col = (k * 3) % 8, hb = 14, pg = planeUV(28, hb, [col / 8, 0, (col + 1) / 8, 1]); pg.translate(x, Y + 12 + k * 15 + hb / 2, z + 11.3); B.add(pg, M.nyAds, null); }
    nyLBox(B, MATS.nySteel, x, z, 6, 6, 110, 118); NY.ball = [x, Y + 118, z]; }
  // the red steps of the TKTS booth in Duffy Square, glowing at night
  { const [x, z] = nyG(616, 1040), g = boxG(14, 5, 18); g.rotateX(-0.25); g.translate(x, Y + 2.5, z); B.add(g, stdMat('nySteps', { color: 0x8a1010, roughness: 0.4, emissive: col(0xff2020), emissiveIntensity: 0.6, tile: 1, cast: false, receive: false }, { noWet: true, key: 'nyplainL' }), null); }
  B.build(scene, 'nyTsq').forEach(o => { o.userData.noEnv = true; o.castShadow = false; o.receiveShadow = false; });
  // the square's glow on the street (an additive patch)
  { const g = new THREE.PlaneGeometry(130, 330); g.rotateX(-PI / 2); const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const [x, z] = nyG(615, 885), q = new THREE.Mesh(g, m); q.position.set(x, Y + 0.4, z); q.renderOrder = 3; scene.add(q); NY.tsqGlow = m; m.color.setRGB(0.5, 0.35, 0.45); }
}
// ---------- traffic: cars on the avenues and streets round us (yellow cabs among them), their head- and tail-lights as glowing points ----------
const NY_TRAFFIC = [   // [axis 'a' (avenue: moves in gy) or 's' (street: moves in gx), grid line, direction (+1 north / west, -1 south / east, 0 both), lanes, cars, range from, to]
  ['a', 311, 1, 5, 46, -600, 2400], ['a', 0, -1, 5, 30, -600, 2400], ['a', 622, -1, 5, 30, -600, 2400], ['a', 896, 1, 4, 22, -600, 2400], ['a', -158, 1, 4, 20, -600, 2400], ['a', -318, 0, 4, 24, -600, 2400], ['a', -478, -1, 4, 18, -600, 2400],
  ['a', 1170, -1, 4, 14, -600, 2400], ['s', 1045.2, 1, 2, 12, -700, 1300], ['s', 964.8, -1, 2, 10, -700, 1300], ['s', 1125.6, -1, 2, 10, -700, 1300], ['s', 643.2, 0, 4, 18, -900, 1700], ['s', 1849.2, 0, 4, 14, -900, 1700],
  ['s', 884.4, 1, 2, 7, -700, 1300], ['s', 1206, 1, 2, 7, -700, 1300], ['s', 1286.4, -1, 2, 7, -700, 1300], ['s', 0, 0, 4, 14, -900, 1700], ['s', 723.6, 1, 2, 6, -700, 1300], ['s', 562.8, 1, 2, 6, -700, 1300]];
function nyTraffic() {
  const R = nyRng(9), list = [], Y = NY.GY + 0.02;
  for (const [ax, line, dir, lanes, n, a0, a1] of NY_TRAFFIC) for (let i = 0; i < n; i++) { const ln = Math.floor(R() * lanes), dd = dir || (ln < lanes / 2 ? 1 : -1), off = (ln - (lanes - 1) / 2) * 3.2;
    const cab = R() < (ax === 'a' ? 0.42 : 0.3), col = cab ? 0xe8b400 : [0x141618, 0x2b2e33, 0x6e7378, 0xa9adb1, 0xe8e8e6, 0x1f2d4a, 0x5a1a1e, 0x141618, 0x0e0e10][Math.floor(R() * 9)];
    list.push({ ax, line: line + off, dir: dd, u: lerp(a0, a1, R()), a0, a1, v: 6 + R() * 5, c: col, ph: R() * TAU, big: R() < 0.06 }); }
  const N = list.length, body = new THREE.BoxGeometry(1.9, 1.15, 4.6); body.translate(0, 0.75, 0); const cabin = new THREE.BoxGeometry(1.7, 0.55, 2.4); cabin.translate(0, 1.55, -0.2); const geo = mergeGeos([body, cabin]);
  const m = stdMat('nyCar', { color: 0xffffff, roughness: 0.35, metalness: 0.4, tile: 1, envMapIntensity: 0, cast: false, receive: false }, { noWet: true, key: 'nyplainO' }), im = new THREE.InstancedMesh(geo, m, N), c = new THREE.Color();
  list.forEach((k, i) => im.setColorAt(i, c.setHex(k.c))); im.instanceColor.needsUpdate = true; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false; im.userData.noEnv = true; scene.add(im);
  // the lights: two points per car (white ahead, red behind), sized by distance, bright only after dusk
  const pg = new THREE.BufferGeometry(), pp = new Float32Array(N * 2 * 3), pc = new Float32Array(N * 2 * 3); for (let i = 0; i < N; i++) { pc.set([1.0, 0.92, 0.78], i * 6); pc.set([1.0, 0.08, 0.04], i * 6 + 3); }
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
  const pm = new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uScale: HALO_SCALE }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: 'uniform float uScale; varying vec3 vC; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float s = 1.6 * uScale / max(-mv.z, 1.0); gl_PointSize = clamp(s, 1.5, 9.0); vC = color * min(1.0, s * s / 2.25); }',   // a car's light smaller than its point keeps its own brightness, not the point's
    fragmentShader: 'uniform float uK; varying vec3 vC; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(vC * uK * (1.0 - r), 1.0); }' });
  const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts);
  NY.traffic = { list, im, pts, pm, d: new THREE.Object3D() }; nyTrafficUpdate(0, true); }
function nyTrafficUpdate(dt, all) { const T = NY.traffic; if (!T) return; const d = T.d, p = T.pts.geometry.attributes.position, Y = NY.GY + 0.02, t = ENV.time || 0;
  for (let i = 0; i < T.list.length; i++) { const k = T.list[i];
    // platoons: each avenue's traffic surges and stops with its lights
    const go = 0.25 + 0.75 * sstep(-0.3, 0.4, Math.sin(t * 0.21 + k.line * 0.013 + (k.ax === 's' ? 1.6 : 0))); k.u += k.dir * k.v * go * dt; if (k.u > k.a1) k.u = k.a0; if (k.u < k.a0) k.u = k.a1;
    const gx = k.ax === 'a' ? k.line : k.u, gy = k.ax === 'a' ? k.u : k.line, [x, z] = nyG(gx, gy), ry = k.ax === 'a' ? (k.dir > 0 ? PI : 0) : (k.dir > 0 ? -PI / 2 : PI / 2);
    d.position.set(x, Y, z); d.rotation.set(0, ry, 0); d.scale.set(1, k.big ? 1.9 : 1, k.big ? 2.4 : 1); d.updateMatrix(); T.im.setMatrixAt(i, d.matrix);
    const fx = Math.sin(ry), fz = Math.cos(ry), L = k.big ? 5.4 : 2.3; p.setXYZ(i * 2, x - fx * L, Y + 0.7, z - fz * L); p.setXYZ(i * 2 + 1, x + fx * L, Y + 0.85, z + fz * L); }
  T.im.instanceMatrix.needsUpdate = true; p.needsUpdate = true; }
// ---------- the Hudson: two ferries crossing to Weehawken, the Circle Line heading downriver, a tug and its barge; a helicopter up the river ----------
function nyBoats() {
  const M = MATS, Y = NY.WY; NY.boats = [];
  const hull = stdMat('nyHull', { color: 0xf2f0ea, roughness: 0.5, tile: 1, envMapIntensity: 0, cast: false, receive: false }, { noWet: true, key: 'nyplainO' }), win = stdMat('nyBoatW', { color: 0x1a2028, roughness: 0.2, emissive: col(0xffd8a0), emissiveIntensity: 0, tile: 1, cast: false, receive: false }, { noWet: true, key: 'nyplainO' });
  const red = stdMat('nyHullR', { color: 0x8a2a1a, roughness: 0.6, tile: 1, cast: false, receive: false }, { noWet: true, key: 'nyplainO' }), wake = new THREE.MeshBasicMaterial({ color: 0xe8eef0, transparent: true, opacity: 0.5, depthWrite: false });
  const mk = (L, W, H, hm) => { const g = new THREE.Group(), B = new Builder(); nyBox(-W / 2, W / 2, 0, H, -L / 2, L / 2, hm, B); nyBox(-W / 2 + 0.6, W / 2 - 0.6, H, H + 2.4, -L / 2 + L * 0.2, L / 2 - L * 0.15, hull, B); nyBox(-W / 2 + 0.55, W / 2 - 0.55, H + 0.6, H + 1.8, -L / 2 + L * 0.22, L / 2 - L * 0.17, win, B); B.build(g, 'nyBoat');
    const wg = new THREE.PlaneGeometry(W * 1.6, L * 2.5); wg.rotateX(-PI / 2); wg.translate(0, 0.05, L * 1.6); const wm = new THREE.Mesh(wg, wake); g.add(wm); g.traverse(o => { o.userData.noEnv = true; o.castShadow = false; o.receiveShadow = false; }); scene.add(g); return g; };
  // ferries between Midtown's pier at 39th Street and Weehawken; the Circle Line downriver; a tug pushing a barge upriver
  const [px, pz] = nyG(2060, 400), [wx, wz] = nyG(3640, 260); NY.boats.push({ g: mk(28, 9, 1.6, hull), path: [[px - 60, pz], [wx + 60, wz]], T: 420, t0: 0, ferry: true }, { g: mk(28, 9, 1.6, hull), path: [[wx + 60, wz + 120], [px - 60, pz + 120]], T: 420, t0: 210, ferry: true });
  const [ax, az] = nyG(2650, 3200), [bx, bz] = nyG(2300, -4600); NY.boats.push({ g: mk(50, 10, 2.2, hull), path: [[ax, az], [bx, bz]], T: 1500, t0: 300 }, { g: mk(60, 14, 1.0, red), path: [[bx + 200, bz], [ax + 200, az]], T: 2400, t0: 900 });
  for (const b of NY.boats) b.g.position.y = Y;
  // the helicopter: a body, tail and rotor disc, its strobe and nav lights; it flies up the Hudson and back
  { const g = new THREE.Group(), B = new Builder(), dk = stdMat('nyHeli', { color: 0x1c2026, roughness: 0.4, metalness: 0.3, tile: 1, cast: false, receive: false }, { noWet: true, key: 'nyplainO' });
    B.add(ellG(1.3, 1.2, 3.0, 12, 8), dk, mtx(0, 0, 0)); B.add(boxG(0.3, 0.3, 4.5), dk, mtx(0, 0.3, 4.2)); B.add(boxG(0.1, 1.2, 0.8), dk, mtx(0, 0.8, 6.3)); B.build(g, 'nyHeli');
    const disc = new THREE.Mesh(new THREE.CircleGeometry(5.2, 24).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0x202428, transparent: true, opacity: 0.18, depthWrite: false })); disc.position.y = 1.3; g.add(disc);
    g.traverse(o => { o.userData.noEnv = true; o.castShadow = false; }); scene.add(g); NY.heli = { g, t: 0, T: 260 }; }
}
function nyBoatsUpdate(dt) { const t = ENV.time || 0, dark = sstep(1, -5, ENV.el);
  for (const b of NY.boats || []) { const T = b.T, u = ((t + b.t0) % (2 * T)) / T, f = u < 1 ? u : 2 - u, s = f * f * (3 - 2 * f), [a, c] = b.path; const x = lerp(a[0], c[0], b.ferry ? s : f), z = lerp(a[1], c[1], b.ferry ? s : f);
    const dx = c[0] - a[0], dz = c[1] - a[1]; b.g.position.x = x; b.g.position.z = z; b.g.rotation.y = Math.atan2(dx, dz) + (u < 1 ? PI : 0); b.g.position.y = NY.WY + 0.1 * Math.sin(t * 1.3 + b.t0); }
  if (MATS.nyBoatW) MATS.nyBoatW.emissiveIntensity = 1.4 * dark;
  if (NY.heli) { const H = NY.heli, u = (t % H.T) / H.T, a = u * TAU, [cx, cz] = nyG(1950, 600), r = 1600; const x = cx + Math.sin(a) * 260, z = cz + Math.cos(a) * r, y = NY.GY + 330 + 30 * Math.sin(a * 2);
    const vx = Math.cos(a) * 260, vz = -Math.sin(a) * r; H.g.position.set(x, y, z); H.g.rotation.y = Math.atan2(vx, vz) + PI; H.pos = [x, y, z]; } }
// ---------- red beacons on the tall roofs and masts, blinking together like the real ones (slowly, about every 1.5 s); white strobes on the helicopter ----------
function nyBeacons() { const P = NY.beacons || [], n = P.length + 3, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), cl = new Float32Array(n * 3);
  P.forEach((p, i) => { pos.set(p, i * 3); cl.set([1.0, 0.06, 0.03], i * 3); }); for (let k = 0; k < 3; k++) cl.set(k === 0 ? [1, 1, 1] : k === 1 ? [1, 0.05, 0.03] : [0.05, 1, 0.2], (P.length + k) * 3);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('aIdx', new THREE.BufferAttribute(new Float32Array(n).map((v, i) => i), 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uK: { value: 1 }, uT: SHU.uTime, uScale: HALO_SCALE, uN: { value: P.length } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: 'uniform float uScale, uT, uN; attribute float aIdx; varying vec3 vC; varying float vB; void main(){ vC = color; float i = aIdx; vB = i < uN ? 0.15 + 0.85 * smoothstep(0.55, 0.75, fract(uT * 0.66)) * (1.0 - smoothstep(0.85, 1.0, fract(uT * 0.66))) : (i < uN + 0.5 ? step(0.92, fract(uT * 1.1)) : 0.9);\n vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(4.0 * uScale / max(-mv.z, 1.0), 1.8, 7.0); }',
    fragmentShader: 'uniform float uK; varying vec3 vC; varying float vB; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(vC * vB * uK * (1.0 - r) * 1.6, 1.0); }' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts); NY.bcn = { pts, m, n: P.length }; }
function nyBeaconsUpdate() { const B = NY.bcn; if (!B || !NY.heli || !NY.heli.pos) return; const p = B.pts.geometry.attributes.position, [x, y, z] = NY.heli.pos; p.setXYZ(B.n, x, y - 1, z); p.setXYZ(B.n + 1, x - 1.4, y, z); p.setXYZ(B.n + 2, x + 1.4, y, z); p.needsUpdate = true; }
// everything below the terrace, in order (the landmarks first, so the generic city keeps clear of their lots)
function nyOutside() { NY.beacons = []; nyGroundMats(); nyWaterMat(); nyLand(); nyLandmarks(); nyTimesSq(); nyCity(); nyTower(); nyBryant(); nyTraffic(); nyBoats(); nyBeacons(); }
