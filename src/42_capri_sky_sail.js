// ===================== 42 CAPRI: DEPTH (fair-weather clouds near the horizon, a village on the far headland, sailing boats) =====================
// ---------- clouds: a few cumulus at 7-24 km, each lit from above and hazed by its distance ----------
function genCpClouds() {
  if (PH_IMG.cloud) { // Ollie's cumulus, four ways: as is, mirrored, and two flatter
    const W = 512, H = 256, im = PH_IMG.cloud, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const g = cv.getContext('2d');
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([fl, sq], v) => { const ox = (v % 2) * W, oy = Math.floor(v / 2) * H, dh = sq ? H * 0.72 : H; g.save(); g.translate(ox + W / 2, oy + H); if (fl) g.scale(-1, 1); g.drawImage(im, 0, im.height * 0.16, im.width, im.height * 0.7, -W / 2, -dh, W, dh); g.restore(); });
    // light from brightness; thin wispy edges stay bright (they're lit through), and the transparent surround keeps that same
    // brightness so texture filtering can't pull a dark rim in from it. Built as raw data: a canvas would throw away colour where alpha is 0.
    const src = g.getImageData(0, 0, W * 2, H * 2).data, TW = W * 2, TH = H * 2, N = TW * TH, out = new Uint8Array(N * 4), lit = new Float32Array(N), wt = new Float32Array(N), al = new Float32Array(N);
    for (let k = 0; k < N; k++) { const L = (src[k * 4] * 0.3 + src[k * 4 + 1] * 0.59 + src[k * 4 + 2] * 0.11) / 255; al[k] = sstepJS(0.0, 0.78, src[k * 4 + 3] / 255 * L); const w = sstepJS(0.55, 0.88, al[k]); wt[k] = w; lit[k] = clamp((L - 0.42) / 0.55, 0, 1) * w; }
    // carry the light of the solid core outwards (normalised blur), so a thin edge takes the shade of the cloud next to it
    let A = lit, B = wt; for (let pass = 0; pass < 6; pass++) { A = phBox(A, TW, TH, 2); B = phBox(B, TW, TH, 2); }
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const k = y * TW + x, o = ((TH - 1 - y) * TW + x) * 4, w = wt[k], fill = B[k] > 0.02 ? A[k] / B[k] : 0.6, l = w > 0 ? lit[k] + fill * (1 - w) : fill;
      out[o] = Math.round(clamp(l, 0, 1) * 255); out[o + 1] = Math.round(al[k] * 255); out[o + 2] = 0; out[o + 3] = Math.round(al[k] * 240); }
    const t = new THREE.DataTexture(out, TW, TH, THREE.RGBAFormat); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
  const W = 512, H = 256, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const G = cv.getContext('2d'), out = G.createImageData(W * 2, H * 2);
  for (let v = 0; v < 4; v++) {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.globalCompositeOperation = 'lighter';
    const base = H * (0.7 + Math.random() * 0.06), spread = 0.6 + Math.random() * 0.32, tall = H * (0.2 + Math.random() * 0.16), n = 60 + Math.floor(Math.random() * 30);
    for (let i = 0; i < n; i++) { const u = (Math.random() * 2 - 1) * spread, x = W / 2 + u * W * 0.42, top = base - tall * Math.max(0.15, 1 - u * u / (spread * spread)) * (0.7 + Math.random() * 0.45), y = top + Math.random() * (base - top) * 0.75, r = (10 + Math.random() * 30) * (0.6 + 0.6 * (1 - Math.abs(u) / spread));
      g.save(); g.translate(x, y); g.scale(1.7, 1); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, 'rgba(255,255,255,0.3)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); }
    const d = g.getImageData(0, 0, W, H).data, D = new Float32Array(W * H), sd = v * 17.3 + 3;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, n1 = cpFbm(x * 0.018 + sd, y * 0.026, 4), n2 = cpFbm(x * 0.06 - sd, y * 0.07 + sd, 3); D[i] = Math.max(0, d[i * 4] / 255 * (0.55 + 0.9 * n1) - 0.12 * n2 - 0.04); }
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : D[y * W + x], ox = (v % 2) * W, oy = Math.floor(v / 2) * H;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let dn = at(x, y); if (y > base) dn *= Math.max(0, 1 - (y - base) / 7);                // flat base
      const above = (at(x, y - 10) + at(x - 6, y - 12) + at(x + 6, y - 12) + at(x, y - 22)) / 4, lit = clamp(0.5 + (dn - above) * 1.8, 0, 1) * (0.5 + 0.5 * sstepJS(base, base - tall, y));
      const k = ((oy + y) * W * 2 + ox + x) * 4; out.data[k] = Math.round(lit * 255); out.data[k + 1] = Math.round(dn * 255); out.data[k + 2] = 0; out.data[k + 3] = Math.round(Math.pow(sstepJS(0.03, 0.7, dn), 1.5) * 200); } }
  G.putImageData(out, 0, 0); const t = new THREE.CanvasTexture(cv); t.premultiplyAlpha = false; t.needsUpdate = true; return t; }
function buildCpClouds() {
  const tex = genCpClouds(), pos = [], uv = [], ctr = [], hz = [], idx = []; const list = [];
  for (let i = 0; i < 13; i++) { const a = (i / 13) * TAU + rnd(-0.18, 0.18), d = rnd(7000, 24000), w = rnd(2600, 6200) * (d / 15000) ** 0.3, y = CP.SEA + rnd(900, 2000); list.push({ x: Math.sin(a) * d, y, z: -Math.cos(a) * d, w, h: w * 0.5, d, v: i % 4 }); }
  list.sort((p, q) => q.d - p.d);                                   // far first, so nearer clouds blend over them
  for (const c of list) { const n = pos.length / 3, u0 = (c.v % 2) * 0.5, v0 = Math.floor(c.v / 2) * 0.5, hzA = 1 - Math.exp(-c.d * 0.000055);
    for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(cx * c.w * 0.5, cy * c.h * 0.5, 0); uv.push(u0 + (cx + 1) * 0.25, 1 - (v0 + (1 - cy) * 0.25)); ctr.push(c.x, c.y, c.z); hz.push(hzA); }
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aC', new THREE.Float32BufferAttribute(ctr, 3)); g.setAttribute('aHz', new THREE.Float32BufferAttribute(hz, 1)); g.setIndex(idx);
  CP.cloudU = { uGrOn: SHU.uGrOn, uGrLift: SHU.uGrLift, uGrGain: SHU.uGrGain, uGrGam: SHU.uGrGam, uGrSat: SHU.uGrSat, uGrCon: SHU.uGrCon, uGrTame: SHU.uGrTame, uGrSoft: SHU.uGrSoft, uGradeN: SHU.uGradeN, tC: { value: tex }, uCSun: { value: new THREE.Color(1, 1, 1) }, uCAmb: { value: new THREE.Color(0.5, 0.55, 0.65) }, uCHaze: { value: new THREE.Color(0.7, 0.75, 0.8) }, uCA: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: CP.cloudU, transparent: true, depthWrite: false, depthTest: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec3 aC; attribute float aHz; varying vec2 vUv; varying float vHz;\n' + GLSL_UPRIGHT + 'void main(){ vUv = uv; vHz = aHz; gl_Position = projectionMatrix * viewMatrix * vec4(uprightBB(aC, position.xy), 1.0); }',
    fragmentShader: 'uniform sampler2D tC; uniform vec3 uCSun, uCAmb, uCHaze; uniform float uCA; varying vec2 vUv; varying float vHz; void main(){ vec4 t = texture2D(tC, vUv); if (t.a < 0.01) discard; vec3 c = mix(uCAmb * 1.05, uCSun * 0.8 + uCAmb * 0.45, t.r); c = mix(c, uCHaze, vHz); gl_FragColor = vec4(c, t.a * uCA);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n gl_FragColor.rgb *= gl_FragColor.a; }' });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -5; scene.add(mesh); CP.clouds = mesh; }
function cpCloudsEnv(el) { if (!CP.cloudU) return; const U = CP.cloudU, cs = SHU.uCloudSun.value, a = SHU.uAmbCol.value, h = SHU.uHazeCol.value;
  const L = CP.look || { cs: [1, 1, 1], ca: [1, 1, 1] }; U.uCSun.value.setRGB(cs.r * 1.05 * L.cs[0], cs.g * 1.05 * L.cs[1], cs.b * 1.05 * L.cs[2]); U.uCAmb.value.setRGB((a.r * 1.25 + 0.01) * L.ca[0], (a.g * 1.25 + 0.012) * L.ca[1], (a.b * 1.25 + 0.02) * L.ca[2]); U.uCHaze.value.copy(h); U.uCA.value = 0.35 + 0.65 * sstep(-14, -2, el); }
// ---------- the village on the far headland: white cubic houses on the gentler slopes (their lights come on at dusk) ----------
function buildCpVillage() {
  const M = stdMat('cpVillage', { color: 0xefe9dc, roughness: 0.9, tile: 1, cast: false, receive: false }, { key: 'cpvil', noWet: true }), R = stdMat('cpVillageR', { color: 0xb86a48, roughness: 0.9, tile: 1, cast: false, receive: false }, { key: 'cpvil', noWet: true });
  const centres = [[2350, -260, 420], [2750, 260, 380], [2050, -760, 260], [3150, -520, 320]], spots = [];
  for (let k = 0; k < 9000 && spots.length < 300; k++) { const c = centres[k % centres.length], a = rnd(TAU), r = Math.sqrt(Math.random()) * c[2], x = c[0] + Math.sin(a) * r, z = c[1] + Math.cos(a) * r, h = cpWestH(x, z);
    if (h < 40 || h > 420) continue; const sl = Math.hypot(cpWestH(x + 12, z) - h, cpWestH(x, z + 12) - h) / 12; if (sl > 0.45) continue;
    const w = rnd(8, 15), d = rnd(7, 13), hh = rnd(5, 9), y = CP.SEA + h - (x * x + z * z) / 12.72e6 + hh / 2 - 1.5;
    SB.add(boxF(w, hh, d), Math.random() < 0.12 ? R : M, mtx(x, y, z, 0, rnd(TAU), 0)); spots.push([x, y + hh * 0.2, z]); }
  CP.villageSpots = spots; }
// ---------- sailing boats: sloops reaching across the bay, heeled to leeward, with a gentle wake ----------
const CP_WIND = [-0.8, 0.6];   // the afternoon breeze blows towards -x / +z
function cpSailGeo(pts, bulge) { const pos = [], idx = []; const [A, B, C] = pts, N = 6;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) { const u = i / N, v = j / N, w = 1 - u - v, p = [0, 1, 2].map(k => A[k] * w + B[k] * u + C[k] * v); p[0] += bulge * Math.sin(PI * Math.min(1, u + v)) * Math.sin(PI * Math.min(1, w + v)) * 4 * u * w; pos.push(...p); }
  const row = i => { let s = 0; for (let k = 0; k < i; k++) s += N + 1 - k; return s; };
  for (let i = 0; i < N; i++) for (let j = 0; j < N - i; j++) { const a = row(i) + j, b = row(i + 1) + j; idx.push(a, b, a + 1); if (j < N - i - 1) idx.push(a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function cpSailBoat(L) { const g = new THREE.Group(), white = MATS.cpHullW || stdMat('cpHullW', { color: 0xf4f2ec, roughness: 0.35, tile: 1, cast: false }, { noWet: true }), sailM = MATS.cpSail || stdMat('cpSail', { color: 0xf7f5ef, roughness: 0.75, side: THREE.DoubleSide, tile: 1, cast: false }, { key: 'cpsail', noWet: true, trans: 0.7 }), metal = MATS.cpChrome;
  const k = L / 11, add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  add(cpHullGeo(L, 3.4 * k, 1.5 * k), white, 0, 0, 0); add(new THREE.BoxGeometry(2.6 * k, 0.12, 7.5 * k), MATS.cpWood, 0, 0.62 * k, -0.4 * k); add(new THREE.BoxGeometry(1.7 * k, 0.5 * k, 2.6 * k), white, 0, 0.95 * k, 0.6 * k);
  const mz = 1.2 * k, mh = 15 * k; add(new THREE.CylinderGeometry(0.07 * k, 0.09 * k, mh, 6), metal, 0, 0.6 * k + mh / 2, mz);
  const piv = new THREE.Group(); piv.position.set(0, 0, mz); g.add(piv);
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * k, 0.06 * k, 4.6 * k, 5), metal); b.rotation.x = PI / 2; b.position.set(0, 1.9 * k, -2.3 * k); piv.add(b); }
  piv.add(new THREE.Mesh(cpSailGeo([[0, 2.0 * k, 0], [0, 0.6 * k + mh * 0.97, 0], [0, 2.0 * k, -4.5 * k]], 0.45 * k), sailM));
  const jib = new THREE.Group(); jib.position.set(0, 0, 5.3 * k); g.add(jib);       // pivots on its tack at the bow
  jib.add(new THREE.Mesh(cpSailGeo([[0, 1.1 * k, 0], [0, 0.6 * k + mh * 0.85, mz + 0.1 - 5.3 * k], [0, 1.4 * k, -4.9 * k]], 0.35 * k), sailM));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14 * k, 6, 4), MATS.boatLamp); lamp.position.set(0, 0.6 * k + mh + 0.15, mz); g.add(lamp);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); scene.add(g); return { g, piv, jib }; }
function buildCpSails() {
  const R = [{ a: [-2400, -1900], b: [2200, -2500], v: 3.0, L: 12 }, { a: [-760, -760], b: [620, -960], v: 2.1, L: 11 }, { a: [400, -3600], b: [-1800, -3300], v: 3.4, L: 14 }, { a: [700, -470], b: [1350, -1350], v: 2.4, L: 10 }];
  for (const r of R) { const s = cpSailBoat(r.L); CP.boats.push(Object.assign({ m: s.g, piv: s.piv, jib: s.jib, type: 'sail', s: rnd(0, 0.85) * Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]), len: r.L, wait: [5, 30], active: true, dir: 1 }, r)); } }
// heel, boom and jib follow the side the wind is on (called from the boat update)
function cpSailTrim(b, hd) { const fx = Math.sin(hd), fz = -Math.cos(hd), side = Math.sign(fx * CP_WIND[1] - fz * CP_WIND[0]) || 1; b.heel = 0.16 * side; b.piv.rotation.y = 0.42 * side; b.jib.rotation.y = 0.12 * side; }
