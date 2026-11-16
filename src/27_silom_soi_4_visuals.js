// ===================== 27 SILOM SOI 4: STREET REFLECTIONS, GRIME AND CLUTTER, LIGHT ON PEOPLE =====================
// ---------- true mirror reflections of the street (a mirrored camera with an oblique near plane) ----------
function bkReflRender() {
  if (!BKR.rt) { BKR.rt = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); BKR.rt.texture.encoding = THREE.sRGBEncoding; BKR.rt.texture.generateMipmaps = false; BKR.cam = new THREE.PerspectiveCamera(); BKR.tm = new THREE.Matrix4(); }
  const rs = QUALITY.level === 'high' ? 0.5 : 0.4, v = new THREE.Vector2(); renderer.getDrawingBufferSize(v); const W = Math.max(64, Math.round(v.x * rs)), H = Math.max(64, Math.round(v.y * rs));
  if (BKR.rt.width !== W || BKR.rt.height !== H) BKR.rt.setSize(W, H);
  camera.updateMatrixWorld(); const cp = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld); if (cp.y < 0.05) { BKR.ok = false; BKR.on.value = 0; return; }
  const rot = new THREE.Matrix4().extractRotation(camera.matrixWorld), look = new THREE.Vector3(0, 0, -1).applyMatrix4(rot).add(cp), vc = BKR.cam;
  vc.position.set(cp.x, -cp.y, cp.z); vc.up.set(0, 1, 0).applyMatrix4(rot); vc.up.y = -vc.up.y; vc.lookAt(look.x, -look.y, look.z);
  vc.near = camera.near; vc.far = camera.far; vc.updateMatrixWorld(); vc.projectionMatrix.copy(camera.projectionMatrix);
  BKR.tm.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1); BKR.tm.multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
  const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0.004, 0)).applyMatrix4(vc.matrixWorldInverse), cl = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), pm = vc.projectionMatrix, q = new THREE.Vector4();
  q.x = (Math.sign(cl.x) + pm.elements[8]) / pm.elements[0]; q.y = (Math.sign(cl.y) + pm.elements[9]) / pm.elements[5]; q.z = -1; q.w = (1 + pm.elements[10]) / pm.elements[14];
  cl.multiplyScalar(2 / cl.dot(q)); pm.elements[2] = cl.x; pm.elements[6] = cl.y; pm.elements[10] = cl.z + 1 - 0.003; pm.elements[14] = cl.w; vc.projectionMatrixInverse.copy(pm).invert();
  const hs = HALO_SCALE.value, au = renderer.shadowMap.autoUpdate, sv = BKC.shadows ? BKC.shadows.visible : false;
  HALO_SCALE.value = hs * rs; renderer.shadowMap.autoUpdate = false; if (BKC.shadows) BKC.shadows.visible = false; BKR.on.value = 0; BKR.tex.value = null;
  renderer.setRenderTarget(BKR.rt); renderer.render(scene, vc); renderer.setRenderTarget(null);
  HALO_SCALE.value = hs; renderer.shadowMap.autoUpdate = au; if (BKC.shadows) BKC.shadows.visible = sv; BKR.tex.value = BKR.rt.texture; BKR.mat.value.copy(BKR.tm); BKR.ok = true; BKR.on.value = 1; }
// ---------- light around each person: signs, bar interiors, string lights ----------
function bkLightList() { if (BK.LL) return BK.LL; const L = [], add = (x, y, z, hex, s) => { const c = new THREE.Color(hex); L.push([x, y, z, c.r * s, c.g * s, c.b * s]); };
  for (const [x, y, z, g, a] of (BK.signL || [])) add(x, y, z, g, 0.55 * Math.min(2.2, Math.sqrt(a) + 0.3));
  for (const [xc, zb, w, sd, g] of BK.imps) add(xc, 1.9, sd * 4.2, g, 0.9 + 0.12 * w);
  add(-3.75, 4.35, -3.25, 0xffd090, 1.2); add(-3.8, 2.6, -4.6, 0x7a8aff, 1.1); add(-4.2, 3.1, -5.0, 0xffc878, 0.9); add(0.3, 2.6, 4.6, 0xff3aa8, 1.6); add(0.3, 4.35, 3.3, 0xff4ab0, 1.0); add(5.0, 2.0, 4.0, 0xff2424, 1.4); add(5.2, 3.15, 3.35, 0xff2020, 0.8);
  for (let xs = -12; xs < 62; xs += 2.3) add(xs, 5.8, (hashI(Math.round(xs * 10), 3, 9) - 0.5) * 5, 0xffc070, 0.35);
  BK.LL = L; return L; }
function bkLightAt(x, y, z) { const o = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const [lx, ly, lz, r, g, b] of bkLightList()) { const dx = lx - x, dy = ly - y, dz = lz - z, d = Math.hypot(dx, dy, dz) + 1e-3; if (d > 14) continue; const I = 1 / (1 + (d / 2.2) * (d / 2.2)), nx = dx / d, ny = dy / d, nz = dz / d, ws = [Math.max(nx, 0), Math.max(-nx, 0), Math.max(nz, 0), Math.max(-nz, 0), Math.max(ny, 0) * 0.7];
    for (let k = 0; k < 5; k++) { o[k][0] += r * I * ws[k]; o[k][1] += g * I * ws[k]; o[k][2] += b * I * ws[k]; } }
  let m = 0; for (const v of o) for (const c of v) m = Math.max(m, c); const k = m > 1.6 ? 1.6 / m : 1; return o.map(v => v.map(c => c * k)); }
// ---------- grime and clutter: textures and materials ----------
function bkDressInit() { if (MATS.bkStreakM) return; const R = bkRng(2024);
  { const [cv, g] = bkCv(256, 512); const wash = g.createLinearGradient(0, 0, 0, 512); wash.addColorStop(0, 'rgba(16,13,11,0.32)'); wash.addColorStop(0.35, 'rgba(16,13,11,0.08)'); wash.addColorStop(1, 'rgba(16,13,11,0)'); g.fillStyle = wash; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 26; i++) { const x = R() * 256, w = 3 + R() * 18, L = 150 + R() * 360, a = 0.25 + R() * 0.5; for (let y = 0; y < L; y += 2) { const t = y / L, jx = Math.sin(y * 0.05 + i) * 1.5 + (R() - 0.5) * 1.2; g.fillStyle = `rgba(14,11,9,${(a * (1 - t) * (0.6 + 0.4 * R())).toFixed(3)})`; g.fillRect(x + jx - w * (1 - 0.5 * t) / 2, y, w * (1 - 0.5 * t), 2); } }
    TEX.bkStreak = canvasTex(cv); TEX.bkStreak.wrapS = THREE.RepeatWrapping; }
  { const [cv, g] = bkCv(128, 128); for (let x = 0; x < 128; x++) { const top = 128 * (0.18 + 0.25 * Math.abs(Math.sin(x * 0.11) * Math.sin(x * 0.047 + 1)) + 0.08 * R()); const gr = g.createLinearGradient(0, top, 0, 128); gr.addColorStop(0, 'rgba(26,30,20,0)'); gr.addColorStop(0.25, 'rgba(26,30,20,0.35)'); gr.addColorStop(1, 'rgba(20,22,16,0.62)'); g.fillStyle = gr; g.fillRect(x, top, 1, 128 - top); }
    TEX.bkDamp = canvasTex(cv); TEX.bkDamp.wrapS = THREE.RepeatWrapping; }
  { const [cv, g] = bkCv(512, 512), cols = [['#e84a8a', '#ffe14a'], ['#2a5ad8', '#ffffff'], ['#f2e6c8', '#c81a2a'], ['#1a1a1a', '#3ad8ff']], words = [['PARTY', 'คืนนี้'], ['LIVE DJ', 'FRIDAY'], ['SALE', 'ลดราคา'], ['SHOW', '23:00']];
    for (let k = 0; k < 4; k++) { const ox = (k % 2) * 256, oy = Math.floor(k / 2) * 256; g.save(); g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40; g.lineTo(ox + 14 + t * 228 + (R() - 0.5) * 6, oy + 10 + (R() - 0.5) * 10 + (i > 30 ? 30 * R() : 0)); } for (let i = 0; i <= 40; i++) { const t = i / 40; g.lineTo(ox + 244 + (R() - 0.5) * 8 - (i > 25 && i < 34 ? 60 * R() : 0), oy + 10 + t * 236); } for (let i = 0; i <= 40; i++) { const t = i / 40; g.lineTo(ox + 244 - t * 230 + (R() - 0.5) * 6, oy + 246 - (R() < 0.15 ? 40 * R() : 0)); } g.closePath(); g.clip();
      g.fillStyle = '#e8e2d2'; g.fillRect(ox, oy, 256, 256); g.globalAlpha = 0.85; g.fillStyle = cols[k][0]; g.fillRect(ox + 10, oy + 6, 236, 240); g.globalAlpha = 1; g.fillStyle = cols[k][1]; g.textAlign = 'center'; g.font = 'bold 54px ' + BK_SANS; g.fillText(words[k][0], ox + 128, oy + 110); g.font = 'bold 34px ' + BK_THAI; g.fillText(words[k][1], ox + 128, oy + 170);
      for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(240,236,224,${(0.15 + 0.5 * R()).toFixed(2)})`; g.fillRect(ox + R() * 256, oy + R() * 256, 2 + R() * 10, 1 + R() * 4); } g.restore(); }
    TEX.bkTorn = canvasTex(cv); }
  { const [cv, g] = bkCv(512, 256), cc = ['#e8e4dc', '#c82a3a', '#2a4a9a', '#e8b020', '#2a8a5a', '#ff6aa0', '#1c1c20', '#9ac8e8'];
    for (let k = 0; k < 8; k++) { const ox = (k % 4) * 128, oy = Math.floor(k / 4) * 128, c = cc[k]; g.fillStyle = c; const s = k % 4;
      if (s === 0) { g.beginPath(); g.moveTo(ox + 34, oy + 8); g.lineTo(ox + 94, oy + 8); g.lineTo(ox + 124, oy + 34); g.lineTo(ox + 104, oy + 50); g.lineTo(ox + 96, oy + 42); g.lineTo(ox + 96, oy + 122); g.lineTo(ox + 32, oy + 122); g.lineTo(ox + 32, oy + 42); g.lineTo(ox + 24, oy + 50); g.lineTo(ox + 4, oy + 34); g.closePath(); g.fill(); }
      else if (s === 1) { g.fillRect(ox + 18, oy + 6, 92, 118); g.fillStyle = 'rgba(255,255,255,0.45)'; for (let y = 20; y < 120; y += 22) g.fillRect(ox + 18, oy + y, 92, 6); }
      else if (s === 2) { g.beginPath(); g.moveTo(ox + 24, oy + 8); g.lineTo(ox + 104, oy + 8); g.lineTo(ox + 112, oy + 108); g.lineTo(ox + 70, oy + 108); g.lineTo(ox + 64, oy + 50); g.lineTo(ox + 58, oy + 108); g.lineTo(ox + 16, oy + 108); g.closePath(); g.fill(); }
      else { g.beginPath(); g.moveTo(ox + 44, oy + 6); g.lineTo(ox + 56, oy + 6); g.quadraticCurveTo(ox + 64, oy + 30, ox + 72, oy + 6); g.lineTo(ox + 84, oy + 6); g.lineTo(ox + 96, oy + 40); g.lineTo(ox + 96, oy + 122); g.lineTo(ox + 32, oy + 122); g.lineTo(ox + 32, oy + 40); g.closePath(); g.fill(); }
      g.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 6; i++) g.fillRect(ox + 30 + R() * 60, oy + 10, 2, 110); }
    TEX.bkCloth = canvasTex(cv); }
  { const [cv, g] = bkCv(256, 256); for (let i = 0; i < 9; i++) { const a = -PI / 2 + (i - 4) * 0.32 + (R() - 0.5) * 0.2, L = 90 + R() * 30, cx = 128 + Math.cos(a) * L * 0.55, cy = 250 + Math.sin(a) * L * 0.55; g.save(); g.translate(cx, cy); g.rotate(a + PI / 2);
      const gr = g.createLinearGradient(-20, 0, 20, 0); gr.addColorStop(0, '#1e5a26'); gr.addColorStop(0.5, '#3a8a3a'); gr.addColorStop(1, '#1a4a20'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 18 + R() * 8, L * 0.55, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(200,230,170,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -L * 0.5); g.lineTo(0, L * 0.5); g.stroke(); g.restore(); }
    TEX.bkLeaf = canvasTex(cv); }
  const dec = { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, roughness: 1, tile: 1, cast: false, receive: false };
  stdMat('bkStreakM', Object.assign({ map: TEX.bkStreak }, dec), { noWet: true }); stdMat('bkDampM', Object.assign({ map: TEX.bkDamp }, dec), { noWet: true });
  stdMat('bkTornM', { map: TEX.bkTorn, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, roughness: 0.9, tile: 1, cast: false }, { noWet: true });
  stdMat('bkClothM', { map: TEX.bkCloth, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95, tile: 1 }, { key: 'bkcl', vertPars: 'uniform float uTimeX;\n', vertMain: 'transformed += objectNormal * sin(uTimeX * 2.2 + position.x * 1.7 + position.z * 1.3) * 0.035 * (1.0 - uv.y);', extraUniforms: { uTimeX: SHU.uTime } });
  stdMat('bkLeafM', { map: TEX.bkLeaf, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75, tile: 1 }, { key: 'bklf', vertPars: 'uniform float uTimeX;\n', vertMain: 'transformed.x += sin(uTimeX * 1.3 + position.x * 2.0 + position.z) * 0.02 * uv.y;', extraUniforms: { uTimeX: SHU.uTime } });
  stdMat('bkPot', { color: 0x8a4a2a, roughness: 0.85, tile: 1 });
  BK.shopM = [['ร้านยา', 'PHARMACY ✚', ['#0a8a44', '#05542a']], ['ตัดเสื้อ', 'TAILOR', ['#1a2a6a', '#0a1236']], ['แลกเงิน', 'MONEY EXCHANGE', ['#d8a820', '#8a6a0a']], ['ก๋วยเตี๋ยว', 'NOODLES', ['#c81a1a', '#6a0a0a']], ['ซ่อมมือถือ', 'MOBILE REPAIR', ['#1a6ad8', '#0a3a8a']], ['ซักรีด', 'LAUNDRY', ['#1a9a9a', '#0a5a5a']]]
    .map(([th, en, bg], i) => { const t = bkBoxTex([{ t: th, font: 'bold 50px ' + BK_THAI, col: '#ffffff', y: 46 }, { t: en, font: 'bold 34px ' + BK_SANS, col: '#ffffff', y: 98 }], 512, 128, bg, 'rgba(255,255,255,0.6)'); return [stdMat('bkShop' + i, { color: 0x111111, map: t, emissive: col(0xffffff), emissiveMap: t, emissiveIntensity: 0.55, roughness: 0.5, tile: 1 }, { noWet: true }), bg[0]]; });
  { const [cv, g] = bkCv(256, 384); g.fillStyle = '#121212'; g.fillRect(0, 0, 256, 384); g.strokeStyle = '#8a6a3a'; g.lineWidth = 10; g.strokeRect(5, 5, 246, 374); g.textAlign = 'center'; g.fillStyle = '#ff6ac8'; g.font = 'bold 36px ' + BK_SANS; g.fillText('HAPPY', 128, 60); g.fillText('HOUR', 128, 100);
    g.font = 'bold 26px ' + BK_SANS; [['BEER', '#ffe14a'], ['COCKTAIL', '#7af0ff'], ['SHOTS', '#ffffff']].forEach(([t, c], i) => { g.fillStyle = c; g.fillText(t + '  ' + [99, 149, 79][i] + '฿', 128, 170 + i * 52); }); g.fillStyle = '#ffffff'; g.font = '24px ' + BK_THAI; g.fillText('ยินดีต้อนรับ', 128, 345);
    const t = canvasTex(cv); stdMat('bkPriceM', { map: t, emissive: col(0xffffff), emissiveMap: t, emissiveIntensity: 0.3, roughness: 0.6, tile: 1 }, { noWet: true }); } }
// ---------- grime and clutter: placed on every shophouse ----------
function bkDressBuild() { for (const [side, x0, x1, o] of BK.units || []) {
  const zf = side * 3.4, w = x1 - x0, xc = (x0 + x1) / 2, nf = o.floors || 3, H0 = 3.8, FH = 3.1, ry = side < 0 ? 0 : PI, h0 = Math.round(x0 * 7 + side * 13), nw = Math.max(1, Math.round((w - 0.6) / 1.7)), hs = (a, b) => hashI(h0 + a, b, 60 + a);
  const dec = (m, x, yTop, dw, dh, zo, u0, uw) => SB.add(planeUV(dw, dh, [u0 || 0, 0, (u0 || 0) + (uw || 1), 1]), m, mtx(x, yTop - dh / 2, zf - side * (zo === undefined ? 0.006 : zo), 0, ry, 0));
  // rain streaks: under air-conditioners, under sills, from the roofline, under high balconies
  for (let f = 0; f < nf; f++) for (let i = 0; i < nw; i++) { const wx = x0 + 0.3 + (i + 0.5) * (w - 0.6) / nw, wy = H0 + f * FH + 1.55, r2 = hashI(h0 + i, f, 32);
    if (r2 > 0.62) { const ax = wx + (r2 > 0.8 ? 0.95 : -0.95); dec(MATS.bkStreakM, ax, wy - 0.62, 0.55, 0.9 + hashI(h0 + i, f, 61) * 0.75, 0.006, hashI(h0 + i, f, 66), 0.25); }
    if (hashI(h0 + i, f, 62) < 0.55) dec(MATS.bkStreakM, wx, wy - 0.8, 1.1, 0.7 + hashI(h0 + i, f, 63) * 0.75, 0.007, hashI(h0 + i, f, 67), 0.45);
    if (f >= 1 && r2 < 0.62 && hashI(h0 + i, f, 64) < 0.14) { const py = wy - 0.62, z0 = zf - side * 0.02, z1 = zf - side * 0.95; addRod(SB, MATS.bkMetal, [wx, py, z0], [wx, py, z1], 0.012, 6);
      for (let k = 0; k < 3; k++) { const cell = Math.floor(hashI(h0 + i, f + k, 65) * 8), cz = zf - side * (0.3 + k * 0.25); SB.add(planeUV(0.36, 0.42, [(cell % 4) / 4, 1 - (Math.floor(cell / 4) + 1) / 2, (cell % 4 + 1) / 4, 1 - Math.floor(cell / 4) / 2]), MATS.bkClothM, mtx(wx, py - 0.22, cz, 0, PI / 2, 0)); } } }
  dec(MATS.bkStreakM, xc, H0 + nf * FH - 0.02, w - 0.1, 1.3, 0.008, hs(1, 2), w / 4);
  if (o.balcony === 2) { const by = H0 + FH + 0.15; dec(MATS.bkStreakM, xc, by - 0.08, w - 0.6, 0.8, 0.009, hs(2, 3), w / 5);
    if (hs(3, 4) < 0.7) { const ly = by + 1.55, lz = zf - side * 0.55; addRod(SB, MATS.bkCable, [x0 + 0.4, ly, lz], [x1 - 0.4, ly, lz], 0.006, 4); const n = 3 + Math.floor(hs(4, 5) * 4);
      for (let k = 0; k < n; k++) { const cell = Math.floor(hashI(h0, k, 68) * 8), cx = x0 + 0.7 + (k + 0.5) * (w - 1.4) / n; SB.add(planeUV(0.42, 0.5, [(cell % 4) / 4, 1 - (Math.floor(cell / 4) + 1) / 2, (cell % 4 + 1) / 4, 1 - Math.floor(cell / 4) / 2]), MATS.bkClothM, mtx(cx, ly - 0.26, lz, 0, ry, 0)); } } }
  // street level: damp at the base, torn posters, cables to meter boxes
  const piers = o.ground === 'wall' ? [] : [x0 + 0.175, x1 - 0.175];
  if (o.ground === 'wall') dec(MATS.bkDampM, xc, 0.75, w - 0.02, 0.75, 0.006, hs(5, 6), w / 2); else piers.forEach((px, k) => dec(MATS.bkDampM, px, 0.75, 0.34, 0.75, 0.006, hs(6 + k, 7), 0.2));
  piers.forEach((px, k) => { if (hs(8 + k, 9) < 0.55) { const cell = Math.floor(hs(9 + k, 10) * 4), u = (cell % 2) / 2, v = 1 - (Math.floor(cell / 2) + 1) / 2; SB.add(planeUV(0.3, 0.42, [u, v, u + 0.5, v + 0.5]), MATS.bkTornM, mtx(px + (hs(10 + k, 11) - 0.5) * 0.02, 1.45 + hs(11 + k, 12) * 0.25, zf - side * 0.009, 0, ry, 0)); }
    if (hs(12 + k, 13) < 0.45) { addRod(SB, MATS.bkCable, [px + 0.06, 4.08, zf - side * 0.05], [px + 0.06, 2.36, zf - side * 0.05], 0.014, 5); bkB(0.26, 0.36, 0.12, MATS.bkPlastic, px, 2.15, zf - side * 0.07, 0, { color: col(0x8a8c88) }); addRod(SB, MATS.bkCable, [px - 0.05, 1.96, zf - side * 0.05], [px - 0.05, 0.0, zf - side * 0.05], 0.012, 5); } });
  if (o.ground === 'shutter') { for (let k = 0; k < 3; k++) if (hs(14 + k, 15) < 0.55) { const cell = Math.floor(hs(15 + k, 16) * 4), u = (cell % 2) / 2, v = 1 - (Math.floor(cell / 2) + 1) / 2; SB.add(planeUV(0.42, 0.58, [u, v, u + 0.5, v + 0.5]), MATS.bkTornM, mtx(x0 + 0.7 + hs(16 + k, 17) * (w - 1.4), 1.3 + hs(17 + k, 18) * 0.6, zf + side * 0.044, 0, ry, 0)); }
    // a shop sign over the shutter
    const [sm, sc] = BK.shopM[Math.floor(hs(18, 19) * BK.shopM.length)]; bkB(w - 0.9, 0.46, 0.05, MATS.bkDark, xc, H0 - 0.25, zf - side * 0.03); SB.add(planeUV(w - 1.0, 0.4, [0, 0, 1, 1]), sm, mtx(xc, H0 - 0.25, zf - side * 0.058, 0, ry, 0));
    (BK.signL = BK.signL || []).push([xc, H0 - 0.25, zf - side * 0.3, parseInt(sc.slice(1), 16), (w - 1) * 0.4 * 0.5]); }
  // potted plants by the doors, and a price board outside the bars further down
  if ((o.ground === 'glow' || o.ground === 'shutter') && hs(20, 21) < 0.55) { const px = hs(21, 22) < 0.5 ? x0 + 0.5 : x1 - 0.5, pz = zf - side * 0.28; if (Math.abs(px - 1.6) > 0.9) { SB.add(cylG(0.17, 0.13, 0.34, 12), MATS.bkPot, mtx(px, 0.17, pz));
      for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + hs(22, 23); SB.add(planeUV(0.62, 0.72, [0, 0, 1, 1]), MATS.bkLeafM, mtx(px + Math.cos(a) * 0.04, 0.68, pz + Math.sin(a) * 0.04, 0, a, 0)); } } }
  if (o.ground === 'glow' && x0 > 8 && hs(23, 24) < 0.6) { const bx = xc + (hs(24, 25) < 0.5 ? -1 : 1) * Math.max(0.3, w / 2 - 0.8), bz = zf - side * 0.42; bkB(0.5, 0.78, 0.025, MATS.bkDark, bx, 0.42, bz, 0); SB.add(planeUV(0.46, 0.7, [0, 0, 1, 1]), MATS.bkPriceM, mtx(bx, 0.43, bz - side * 0.016, 0, ry, 0)); }
} }
