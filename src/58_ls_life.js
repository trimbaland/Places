// ===================== 58 LISBON FLAT: THE STREET AND BUILDINGS OPPOSITE, LIGHT THROUGH THE DAY, VIEWPOINTS AND THE PLACE DEFINITION =====================
// Av. Duque de Loulé runs 20 m below and across from the windows. The pink block opposite is 8 storeys, the yellow one beside it 5 (assumed from the photos).
const LS = { sw: null, litMat: null, lits: [], dayL: null, built: false };
function lsFacadeTex(kind) {
  const [cv, g] = kitCv(512, 512), W = 512, Hh = 512;
  if (kind === 'pink') { g.fillStyle = '#d9ab9b'; g.fillRect(0, 0, W, Hh);
    for (let s = 0; s < 2; s++) { const y0 = s * Hh / 2; g.fillStyle = 'rgba(255,250,244,0.55)'; g.fillRect(0, y0 + Hh / 2 - 12, W, 12);
      for (let b = 0; b < 2; b++) { const x0 = b * W / 2 + W / 4 - 48, wy = y0 + 40, ww = 96, wh = 170; g.fillStyle = '#f3f1eb'; g.fillRect(x0 - 9, wy - 9, ww + 18, wh + 18); const gr = g.createLinearGradient(x0, wy, x0 + ww, wy + wh); gr.addColorStop(0, '#6a7a86'); gr.addColorStop(1, '#2d373e'); g.fillStyle = gr; g.fillRect(x0, wy, ww, wh);
        g.fillStyle = '#f3f1eb'; g.fillRect(x0 + ww / 2 - 4, wy, 8, wh); g.fillRect(x0, wy + wh * 0.3, ww, 6); g.strokeStyle = '#1c1c1c'; g.lineWidth = 3; g.strokeRect(x0 - 14, wy + wh - 58, ww + 28, 58);
        for (let k = 0; k < 12; k++) { const xx = x0 - 14 + k * (ww + 28) / 11; g.beginPath(); g.moveTo(xx, wy + wh - 58); g.lineTo(xx, wy + wh); g.stroke(); } g.fillStyle = '#cfc9bf'; g.fillRect(x0 - 22, wy + wh, ww + 44, 9); } } }
  else if (kind === 'yellow') { g.fillStyle = '#efd99d'; g.fillRect(0, 0, W, Hh);
    for (let s = 0; s < 2; s++) { const y0 = s * Hh / 2; for (let k = 0; k < 32; k++) { g.fillStyle = k % 2 ? '#3e7f8f' : '#e9eadf'; g.fillRect(k * 16, y0 + 232, 16, 10); } g.fillStyle = '#c9b37a'; g.fillRect(0, y0 + 228, W, 3);
      for (let b = 0; b < 2; b++) { const x0 = b * W / 2 + W / 4 - 48, wy = y0 + 40, ww = 96, wh = 170;
        g.fillStyle = '#f6f3ea'; g.beginPath(); g.moveTo(x0 - 9, wy + wh + 9); g.lineTo(x0 - 9, wy + 40); g.arc(x0 + ww / 2, wy + 40, ww / 2 + 9, PI, 0); g.lineTo(x0 + ww + 9, wy + wh + 9); g.closePath(); g.fill();
        const gr = g.createLinearGradient(x0, wy, x0 + ww, wy + wh); gr.addColorStop(0, '#6a7a86'); gr.addColorStop(1, '#2d373e'); g.fillStyle = gr; g.beginPath(); g.moveTo(x0, wy + wh); g.lineTo(x0, wy + 40); g.arc(x0 + ww / 2, wy + 40, ww / 2, PI, 0); g.lineTo(x0 + ww, wy + wh); g.closePath(); g.fill();
        g.fillStyle = '#f6f3ea'; g.fillRect(x0 + ww / 2 - 4, wy, 8, wh); g.strokeStyle = '#1c1c1c'; g.lineWidth = 3; g.strokeRect(x0 - 14, wy + wh - 58, ww + 28, 58); for (let k = 0; k < 12; k++) { const xx = x0 - 14 + k * (ww + 28) / 11; g.beginPath(); g.moveTo(xx, wy + wh - 58); g.lineTo(xx, wy + wh); g.stroke(); } } } }
  else if (kind === 'ours') { g.fillStyle = '#ece8df'; g.fillRect(0, 0, W, Hh);
    for (let s = 0; s < 2; s++) { const y0 = s * Hh / 2; g.fillStyle = '#ddd7cb'; g.fillRect(0, y0 + 236, W, 14);
      for (let b = 0; b < 2; b++) { const x0 = b * W / 2 + W / 4 - 48, wy = y0 + 30, ww = 96, wh = 190; g.fillStyle = '#f7f5f0'; g.fillRect(x0 - 12, wy - 12, ww + 24, wh + 14); const gr = g.createLinearGradient(x0, wy, x0 + ww, wy + wh); gr.addColorStop(0, '#7d8b95'); gr.addColorStop(1, '#3a454c'); g.fillStyle = gr; g.fillRect(x0, wy, ww, wh); g.fillStyle = '#f7f5f0'; g.fillRect(x0 + ww / 2 - 4, wy, 8, wh); g.fillRect(x0, wy + 46, ww, 6); }
      g.strokeStyle = '#5f6d77'; g.lineWidth = 3; g.strokeRect(-2, y0 + 178, W + 4, 46); for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(k * 13 + 6, y0 + 201, 6, 0, TAU); g.stroke(); } g.fillStyle = '#8a6a4a'; g.fillRect(0, y0 + 174, W, 5); } }
  else { const r = (() => { let s = 31; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; })(); g.fillStyle = '#000'; g.fillRect(0, 0, 1, 1); const big = kitCv(1024, 1024), G = big[1]; G.fillStyle = '#000'; G.fillRect(0, 0, 1024, 1024);
    for (let s = 0; s < 4; s++) for (let b = 0; b < 4; b++) { if (r() > 0.45) continue; const x0 = b * 256 + 80, wy = s * 256 + 40, warm = r() < 0.8; const gr = G.createLinearGradient(x0, wy, x0, wy + 170); gr.addColorStop(0, warm ? '#ffd79a' : '#cfe0ff'); gr.addColorStop(1, warm ? '#e39a4e' : '#8fa6d6');
      G.globalAlpha = 0.55 + r() * 0.45; G.fillStyle = gr; G.fillRect(x0, wy, 96, 170); G.globalAlpha = 1; G.fillStyle = '#000'; G.fillRect(x0 + 44, wy, 8, 170); G.fillRect(x0, wy + 51, 96, 6); for (let k = 0; k < 12; k++) G.fillRect(x0 - 14 + k * 124 / 11 - 1, wy + 112, 3, 58); G.fillRect(x0 - 14, wy + 112, 124, 3); }
    const t = canvasTex(big[0]); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
  const t = canvasTex(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// a vertical facade plane facing +z (towards the flat) or -z (away), with the texture tiled in metres
function lsFacePlane(x0, x1, y0, y1, zc, tex, tw, th, facing, mat, add) {
  const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return null; const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / tw, uv.getY(i) * h / th + ((-LSW.FE) % 1 === 0 ? 0 : 0));
  const m = new THREE.Mesh(g, mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, zc); if (facing < 0) m.rotation.y = PI; m.receiveShadow = true; (add || scene).add(m); return m;
}
function lsOutside() {
  const FE = LSW.FE, D = LSW.STREET_W, FOUT = LSW.FOUT, H = LSW.H, M = MATS;
  const flo = 4.0 + 3 * 3.4, oppH = 4.0 + (LSW.STOREYS - 1) * 3.4 + 1.2, oppN2 = Math.max(2, LSW.STOREYS - 3), oppH2 = 4.0 + (oppN2 - 1) * 3.4 + 1.2; // heights above the street
  const street = stdMat('lsStreet', { color: 0x6d6a65, roughness: 0.95, tile: 1, cast: false }, { noWet: true }); const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), street); ground.rotation.x = -PI / 2; ground.position.set(6.5, -FE, -10); ground.receiveShadow = true; scene.add(ground);
  const side = stdMat('lsOppSide', { color: 0x8a6a5e, roughness: 0.92, tile: 1 }, { noWet: true }), top = stdMat('lsOppTop', { color: 0x6a4436, roughness: 0.9, tile: 1 }, { noWet: true });
  const pinkT = lsFacadeTex('pink'), yelT = lsFacadeTex('yellow'), ourT = lsFacadeTex('ours'), litT = lsFacadeTex('lit');
  const pinkM = stdMat('lsPink', { map: pinkT, color: 0x8a8a8a, roughness: 0.95, tile: 1, cast: false }, { noWet: true }), yelM = stdMat('lsYel', { map: yelT, color: 0x8a8a8a, roughness: 0.95, tile: 1, cast: false }, { noWet: true }), ourM = stdMat('lsOurs', { map: ourT, color: 0x9a9a9a, roughness: 0.95, tile: 1, cast: false }, { noWet: true });
  const zF = -(FOUT + D), depth = 14, px0 = -22, split = 8.0, x1 = 60;
  const block = (xa, xb, hh, fm) => { const body = new THREE.Mesh(new THREE.BoxGeometry(xb - xa, hh, depth), [side, side, top, side, side, side]); body.position.set((xa + xb) / 2, hh / 2 - FE, zF - depth / 2); body.castShadow = true; body.receiveShadow = true; scene.add(body);
    const f = lsFacePlane(xa, xb, -FE, hh - FE, zF + 0.02, fm.map, 6, 6.8, 1, fm); return f; };
  block(px0, split, oppH, pinkM); block(split, x1, oppH2, yelM);
  // lit windows after dark (additive, tiled twice as dense as the facade)
  LS.litMat = new THREE.MeshBasicMaterial({ map: litT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
  for (const [xa, xb, hh] of [[px0, split, oppH], [split, x1, oppH2]]) { const w = xb - xa, g = new THREE.PlaneGeometry(w, hh), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 12, uv.getY(i) * hh / 13.6); const m = new THREE.Mesh(g, LS.litMat); m.position.set((xa + xb) / 2, hh / 2 - FE, zF + 0.03); scene.add(m); LS.lits.push(m); }
  // the rest of our own building's façade, seen from the balcony
  const topY = H + 0.25 + 2 * 3.4 + 1.2, G = new THREE.Group(); scene.add(G);
  for (const [xa, xb, ya, yb] of [[-40, -0.25, -FE, topY], [13.15, 50, -FE, topY], [-0.25, 13.15, -FE, -0.16], [-0.25, 13.15, H + 0.25, topY]]) lsFacePlane(xa, xb, ya, yb, -FOUT, ourT, 6, 6.8, -1, ourM, G);
  // a distant band of roofs and trees beyond the last block, so the street ends are not empty
}
// the lights the plan names: pools on the floor and the interior fill from the windows
function lsLightInit() {
  pool(1.4, -3.3, 1.8, 0.6, 1); pool(6.22, -4.36, 1.6, 0.55, 1); pool(4.0, -0.9, 2.2, 0.5, 0); pool(8.15, -1.05, 1.4, 0.5, 0); pool(7.9, -3.05, 1.4, 0.5, 0); pool(1.5, -0.3, 1.4, 0.4, 0); pool(12.45, -1.3, 1.2, 0.5, 3); pool(12.45, -3.7, 1.2, 0.5, 3);
  LS.dayL = new THREE.PointLight(0xdde8ff, 0, 10, 2); LS.dayL.position.set(3.3, 2.5, -2.6); scene.add(LS.dayL);
  LS.dayB = new THREE.PointLight(0xdde8ff, 0, 6, 2); LS.dayB.position.set(11.2, 2.4, -2.6); scene.add(LS.dayB);
  hitBox('Lamp', 1.4, 1.5, -3.3, 0.6, 0.4, 0.6, 'lanterns'); hitBox('Lamp', 6.22, 1.44, -4.36, 0.5, 0.5, 0.5, 'lanterns'); hitBox('Lamp', 12.45, 1.3, -1.3, 0.3, 0.3, 0.3, 'barlamps'); hitBox('Lamp', 12.45, 1.3, -3.7, 0.3, 0.3, 0.3, 'barlamps');
  hitBox('Light', 4.0, 3.1, -0.9, 0.4, 0.2, 0.4, 'string'); hitBox('Light', 8.15, 3.1, -1.05, 0.4, 0.2, 0.4, 'string');
}
// ---------- light through the day (a bright Lisbon winter day, cool and even from the north-west) ----------
const LS_LOOK = [
  { el: 14, ex: 1.0, gain: [1.01, 1.0, 0.985], lift: [0.004, 0.004, 0.006], gam: [1, 1, 1], sat: 1.04, con: 1.03 },
  { el: 3, ex: 1.0, gain: [1.03, 1.0, 0.96], lift: [0.008, 0.006, 0.006], gam: [1, 1, 1], sat: 1.07, con: 1.04 },
  { el: -5, ex: 1.0, gain: [1.03, 1.0, 0.97], lift: [0.008, 0.007, 0.012], gam: [1, 1, 1], sat: 1.07, con: 1.05 },
  { el: -12, ex: 1.0, gain: [1.04, 1.0, 0.96], lift: [0.005, 0.005, 0.012], gam: [1, 1, 1], sat: 1.08, con: 1.06 }];
function lsLookAt(el) { const K = LS_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, j) => v + (b[k][j] - v) * f) : a[k] + (b[k] - a[k]) * f; return o; }
function lsEnvPost(el, sd, dt) {
  const D = sstep(-4, 9, el), U = SHU, S = ENV.sw, gloom = clamp(ENV.cloud * 0.7 + (ENV.rain || 0) * 0.5, 0, 1);
  const dark = clamp(1 - D + 0.4 * gloom * D, 0, 1), ceil = (S.string ? 1 : 0) * dark, lamps = (S.lanterns ? 1 : 0) * dark, bed = (S.barlamps ? 1 : 0) * dark;
  U.uLightOn.value.set(ceil * 0.7, lamps * 0.6, 0, bed * 0.6); U.uPT0.value.setRGB(1.0, 0.9, 0.78); U.uPT1.value.setRGB(1.0, 0.88, 0.72); U.uPT2.value.setRGB(1, 1, 1); U.uPT3.value.setRGB(1.0, 0.82, 0.66);
  HALO_GRP.value.set(ceil * 0.5, lamps * 0.9, 0, bed * 0.9);
  for (const P of PLIGHTS) { const on = P.grp === 0 ? ceil : P.grp === 1 ? lamps : bed; P.L.intensity = on * P.mult; P.L.visible = on > 0.01; }
  if (MATS.lsShade) MATS.lsShade.emissiveIntensity = 0.05 + lamps * 0.7; if (MATS.lsDome) MATS.lsDome.emissiveIntensity = 0.05 + lamps * 0.8; if (MATS.lsBulb) MATS.lsBulb.emissiveIntensity = 0.2 + 2.2 * Math.max(ceil, bed); if (MATS.lsLed) MATS.lsLed.emissiveIntensity = 0.1 + 1.4 * ceil;
  if (LS.dayL) { LS.dayL.intensity = 0.34 * D * (1 - 0.3 * gloom); LS.dayB.intensity = 0.2 * D * (1 - 0.3 * gloom); }
  if (LS.litMat) LS.litMat.opacity = clamp(1 - D, 0, 1) * 0.95;
  const LK = lsLookAt(el); U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con; if (U.uGradeN) U.uGradeN.value = 0;
  renderer.toneMappingExposure = lerp(0.9, 1.0, D) * LK.ex * (LOC.exposure || 1);
}
// ---------- viewpoints ----------
function lsSeatPose(c, look, walk) { return { p: c, y: 1.15, look, walk }; }
function lsSpots() { return [
  Object.assign({ id: 'ls-work', name: 'Your desk', cap: 'The round table by the window: laptop, 15.6" portable monitor, keyboard and mouse. The window is on your right and no direct sun reaches the screens in working hours.', seat: true }, lsSeatPose([2.32, -3.3], [1.5, 0.9, -3.3], [2.9, -3.3])),
  { id: 'ls-balcony', name: 'The balcony', cap: 'Out onto the long balcony: Avenida Duque de Loulé twenty metres below, the pink block opposite.', p: [3.3, -5.45], look: [-6, 0.8, -30] },
  { id: 'ls-kitchen', name: 'The kitchen', cap: 'Nespresso, kettle and toaster on the counter, an induction hob and an oven under it.', p: [1.65, -2.0], look: [1.5, 1.15, -0.3] },
  Object.assign({ id: 'ls-sofa', name: 'The sofa', cap: 'The grey linen sofa with its mustard cushions, the marble coffee table and the sisal rug.', seat: true }, lsSeatPose([6.2, -2.8], [3.2, 0.95, -3.9], [5.3, -1.6])),
  { id: 'ls-bed', name: 'The bedroom', cap: 'A double bed with an olive waffle throw, marble bedside tables, a rattan shade of light and a window onto the avenue.', p: [10.1, -1.0], look: [11.9, 0.7, -2.6] },
  { id: 'ls-bath', name: 'The bathroom', cap: 'Green zellige tiles, a limestone vanity, a walk-in shower and a small window over the avenue.', p: [7.5, -2.05], look: [6.96, 1.3, -2.8] }]; }
function lsPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, y) => [(x - PLAN.x0) * PLAN.ppm, (-y - PLAN.z0) * PLAN.ppm];
  g.fillStyle = '#e8eef2'; g.fillRect(0, 0, W, H); for (const [x0, x1, y0, y1, c] of [[0, 6.8, 0, 4.7, '#d4a060'], [6.95, 9.35, 1.75, 4.7, '#7a7e80'], [6.95, 9.35, 0.5, 1.6, '#d4a060'], [9.5, 12.9, 0.5, 4.7, '#d4a060'], [-0.25, 13.15, 5.15, 5.85, '#cfcbc2']]) { const [a, b] = T(x0, y1), [c2, d] = T(x1, y0); g.fillStyle = c; g.fillRect(a, b, c2 - a, d - b); } return cv; }
function lsWalkable(x, z) { const y = -z, R = (x0, x1, y0, y1) => x > x0 && x < x1 && y > y0 && y < y1;
  if (R(0.12, 6.68, 0.12, 4.58) || R(6.6, 7.05, 0.65, 1.45) || R(6.95, 9.25, 0.6, 1.5) || R(7.15, 7.75, 1.45, 1.85) || R(7.0, 9.3, 1.8, 4.6) || R(9.25, 9.6, 0.65, 1.45) || R(9.5, 12.8, 0.6, 4.6) || R(-0.1, 13.0, 5.2, 5.7)) return true;
  for (const w of LSW.WINS) if (R(w.x0 + 0.12, w.x1 - 0.12, 4.5, 5.3)) return true; return false; }
function lsUI() {
  const sh = document.getElementById('sheetTime'); if (sh && !document.getElementById('lsPeopleRow')) { const h = document.createElement('h3'); h.textContent = 'People for scale'; const d = document.createElement('div'); d.className = 'chips'; d.id = 'lsPeopleRow';
    d.innerHTML = '<button data-lspeople="none">Off</button><button data-lspeople="you">You, 173 cm</button><button data-lspeople="both">You + 6 ft</button>'; sh.appendChild(h); sh.appendChild(d); d.querySelectorAll('[data-lspeople]').forEach(b => { b.onclick = () => lsSetPeople(b.dataset.lspeople); }); }
  document.querySelectorAll('[data-lspeople]').forEach(b => b.classList.toggle('on', b.dataset.lspeople === (LSW.peopleMode || 'both')));
  document.querySelectorAll('[data-w="snow"],[data-w="shower"]').forEach(b => { b.style.display = 'none'; });
}
function lsAfterMerge() { lsLightInit(); lsPeople(); lsUI(); }
function lsAction(act) { return false; }
defineLoc({
  id: 'lisbon', name: 'Liberdade Flat, Lisbon', short: 'A fourth-floor flat on Avenida Duque de Loulé, late February', brand: 'Lisbon Flat', title: 'Lisbon Flat · Avenida Duque de Loulé',
  blurb: 'An 80 m² fourth-floor apartment on Avenida Duque de Loulé, with a round work table by the window, a long balcony over the avenue and the real late-February light.',
  lat: 38.72, lon: -9.145, tz: 0, bearing: 319, doy: 54, startHour: 9.5, weather: 'clear', exposure: 1.0, morningHour: 8.0,
  site: { x0: -1, z0: -7, x1: 14, z1: 1.5 }, nav: { x0: -0.5, z0: -6.2, res: 0.1, nx: 140, nz: 68 }, plan: { x0: -1, z0: -6.5, x1: 14, z1: 1 },
  spotIds: ['ls-work', 'ls-balcony', 'ls-kitchen', 'ls-sofa', 'ls-bed', 'ls-bath'], surfaceY: () => 0, walkable: (x, z) => lsWalkable(x, z),
  stages: [['Unpacking the photo textures', 6, () => lsTexLoad()],
    ['Mixing the paint', 6, () => { genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); lsCanvasTex(); lsMats(); }],
    ['Building the flat', 14, () => { lsShell(); lsWindows(); lsKitchen(); lsDining(); lsLiving(); lsBath(); lsBed(); }],
    ['The street outside', 6, () => { lsOutside(); }]],
  afterMerge: () => { SCENV.ok = true; SCENV.key = ''; lsAfterMerge(); }, update: dt => { }, spots: () => lsSpots(),
  seats: () => [{ id: 'main', label: 'Your desk', spot: 'ls-work' }, { id: 'sofa', label: 'The sofa', spot: 'ls-sofa' }],
  start: () => { camera.far = 3000; camera.updateProjectionMatrix(); setMode('walk'); WALK.x = 2.7; WALK.z = -3.3; WALK.y = 1.6; WALK.yaw = PI / 2; WALK.pitch = 0; WALK.seat = null; TOUR.i = 0; lsUI();
    if (!SCENV.QA) { sitAt(SPOTS[0]); ENV.sunset = null; ENV.hour = 9.5; ENV.rate = 0; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look and tap the floor to walk. Tap a lamp or ceiling light to switch it. Windows open onto the long balcony.',
  groupNames: { string: 'Ceiling lights', lanterns: 'Lamps', barlamps: 'Bedside lamps' }, sunsetLede: 'Sit at the table by the window and watch a late-February afternoon turn to evening over the avenue.', music: 'none', ambience: 'city', quiet: false,
  action: act => lsAction(act),
  plights: [['lsLiv', 5.5, 0, 0.55, 0xffc68c], ['lsHall', 5.0, 0, 0.5, 0xffc68c], ['lsBath', 4.5, 0, 0.5, 0xffc68c], ['lsKit', 2.6, 0, 0.3, 0xffd4a0], ['lsPend', 4.2, 1, 0.5, 0xffc080], ['lsFloor', 4.2, 1, 0.45, 0xffc080], ['lsBed1', 3.0, 3, 0.4, 0xffc888], ['lsBed2', 3.0, 3, 0.4, 0xffc888]],
  envPost: (el, sd, dt) => lsEnvPost(el, sd, dt), qaKeys: [['desk', [2.32, -3.3]], ['kitchen', [1.65, -1.25]], ['bedroom', [10.1, -1.0]], ['balcony', [3.3, -5.45]]], qaWalk: [2.7, -3.3],
  rainCover: () => [-0.25, -5.2, 13.15, 0.25, 3.1], planImage: () => lsPlanImage(), recenterYaw: PI / 2, barAlways: false, lightsEl: 4, sceneEnv: true, sceneEnvY: 1.5, shadowR: 9
});
