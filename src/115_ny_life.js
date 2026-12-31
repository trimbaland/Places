// ===================== 115 THE MIDTOWN PENTHOUSE: LIFE (an April evening over Midtown: golden hour on the Empire State Building, its crown lit at
// dusk, the city's windows and streets coming on; the fires; sound: the city's roar from below, wind at the top of a tower, horns, sirens, a
// helicopter, the ferries, St Patrick's bells; the piano; viewpoints; defineLoc) =====================
// 23 April (doy 113), lat 40.759, lon -73.981, tz -4: the sun sets about 19:45 over New Jersey, ten degrees left of straight out from the west terrace.
// A six-day moon hangs in the south-west after dark. New York's sky never gets truly dark: few stars, a warm glow along the horizon.
const NY_LOOK = [
  { el: 30, Kn: 0.3, Ti: 0, ex: 1.0, am: 1.0, Gc: 2.5, Bw: 0.09, Zr: 0.5, Up: 0, gain: [1.03, 1.0, 0.97], lift: [0.006, 0.006, 0.006], gam: [1, 1, 1], sat: 1.1, con: 1.05, k: 0.45, A: '#e8e4da', B: '#c0d4ea', C: '#98bce6', D: '#6898dc' },
  { el: 10, Kn: 0.3, Ti: 0.03, ex: 1.08, am: 1.05, Gc: 3.5, Bw: 0.09, Zr: 0.5, Up: 0.1, gain: [1.05, 1.0, 0.94], lift: [0.007, 0.006, 0.006], gam: [1, 1, 1], sat: 1.12, con: 1.05, k: 0.65, A: '#f6d2a0', B: '#d8d6d8', C: '#aac4e4', D: '#7ea8dc' },
  { el: 3, Kn: 0.22, Ti: 0.12, ex: 1.3, am: 1.25, Gc: 4.5, Bw: 0.1, Zr: 0.5, Up: 0.35, gain: [1.07, 1.0, 0.93], lift: [0.008, 0.007, 0.008], gam: [1, 1, 1], sat: 1.14, con: 1.05, k: 0.86, A: '#ffa95c', B: '#eabfa6', C: '#c2c4d6', D: '#789fd8' },
  { el: 0, Kn: 0.22, Ti: 0.18, ex: 1.75, am: 1.4, Gc: 5.0, Bw: 0.13, Zr: 0.55, Up: 0.5, gain: [1.05, 0.99, 0.95], lift: [0.009, 0.007, 0.012], gam: [1, 1, 1], sat: 1.12, con: 1.05, k: 0.92, A: '#ff8f48', B: '#f0b49c', C: '#c8a8c0', D: '#6a8ccc' },
  { el: -3, Kn: 0.26, Ti: 0.12, ex: 1.5, am: 1.5, Gc: 3.0, Bw: 0.11, Zr: 0.45, Up: 0.2, gain: [1.02, 0.99, 0.99], lift: [0.008, 0.008, 0.02], gam: [1, 1, 1], sat: 1.12, con: 1.05, k: 0.92, A: '#f29060', B: '#b08aa4', C: '#6c80bc', D: '#2a50a8' },
  { el: -7, Kn: 0.35, Ti: 0, ex: 1.12, am: 1.5, Gc: 0.6, Bw: 0.08, Zr: 0.38, Up: 0.1, gain: [1.0, 0.99, 1.0], lift: [0.008, 0.009, 0.022], gam: [1, 1, 1], sat: 1.1, con: 1.06, k: 0.92, A: '#a06a68', B: '#3c4c88', C: '#24408a', D: '#122f78' },
  { el: -13, Kn: 0.35, Ti: 0, ex: 1.1, am: 1.6, Gc: 0, Bw: 0.075, Zr: 0.4, Up: 0, gain: [1.0, 0.99, 1.0], lift: [0.008, 0.008, 0.014], gam: [1, 1, 1], sat: 1.06, con: 1.08, k: 0.93, A: '#40343a', B: '#262c3e', C: '#141c30', D: '#070c1c' }];   // a city's night: a faint glow of its lights low all round, a dark navy overhead
const nyLin = h => { const c = new THREE.Color(h); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; };
for (const L of NY_LOOK) for (const k of ['A', 'B', 'C', 'D']) if (typeof L[k] === 'string') L[k] = nyLin(L[k]);
function nyLookAt(el) { const K = NY_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const mix = (x, y) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f, o = {}; for (const k in a) o[k] = mix(a[k], b[k]); return o; }
// the engine's artSky (03), step for step: v118, so the far city and the rivers fade into exactly the colour the sky has at the horizon
function nyArtSkyJS(v, pc0, L, sd, ex0) { const pc = pc0.map(c => c * 1.15), vy = Math.max(v[1], 0), hl = Math.hypot(v[0], v[2]) || 1, sl = Math.hypot(sd.x, sd.z) || 1, tw = clamp(((v[0] * sd.x + v[2] * sd.z) / (hl * sl)) * 0.5 + 0.5, 0, 1), lum = c => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
  const h4 = Math.pow(tw, 4), m6 = Math.pow(tw, 6) * 0.3, s1 = sstep(0, L.Bw, vy), s2 = sstep(0.06, L.Zr, vy), tg = [0, 1, 2].map(c => { const hz = L.B[c] + (L.A[c] - L.B[c]) * h4, md = L.C[c] + (L.A[c] - L.C[c]) * m6, t = hz + (md - hz) * s1; return t + (L.D[c] - t) * s2; });
  let k = lum(pc) / Math.max(lum(tg), 1e-4) * (1 + 0.1 * Math.exp(-vy * 9) * tw * tw * tw) * (1 - L.Up * sstep(0.03, 0.3, vy) * tw * tw); const ang = Math.acos(clamp(v[0] * sd.x + v[1] * sd.y + v[2] * sd.z, -1, 1)); k *= 1 - L.Ti * (1 - Math.exp(-ang * ang / 0.022)) * Math.exp(-vy * 3) * tw * tw;
  const o = [0, 1, 2].map(c => pc[c] + (tg[c] * k - pc[c]) * L.k), le = lum(o) * ex0, ex = Math.max(le - L.Kn, 0); return o.map(c => c * (L.Kn + ex / (1 + ex * L.Gc)) / Math.max(le, L.Kn)); }
// the Empire State Building's lights: [lower setbacks, upper setbacks, mast] for each scheme (tap the building, or the panel's Evening row)
const NY_ESB = [['Classic white', [1.0, 0.96, 0.88], [1.0, 0.96, 0.88], [1.0, 0.98, 0.94]], ['Gold', [1.0, 0.74, 0.32], [1.0, 0.8, 0.4], [1.0, 0.86, 0.55]],
  ['Red, white and blue', [0.18, 0.3, 1.0], [1.0, 1.0, 1.0], [1.0, 0.12, 0.1]], ['Spring pink', [1.0, 0.42, 0.68], [1.0, 0.62, 0.8], [1.0, 0.86, 0.92]], ['Blue and white', [0.2, 0.42, 1.0], [0.85, 0.9, 1.0], [0.3, 0.55, 1.0]], ['Emerald', [0.1, 0.9, 0.4], [0.55, 1.0, 0.6], [0.8, 1.0, 0.85]]];
// ---------- light through the evening ----------
function nyEnvPost(el, sd, dt) {
  physSkyUpdate(); const s = [sd.x, sd.y, sd.z], turb = PSKY.turb;
  { const base = PSKY.u && PSKY.u.uScale.value === 1 ? 1 : 8; SHU.uPhys.value = base * 1.15; }
  const T = physSunJS(s, turb), sunI = 3.0, up = sstep(-1.2, 0.6, el);
  SHU.uSunCol.value.setRGB(T[0] * sunI * up, T[1] * sunI * up, T[2] * sunI * up);
  if (el > -2.5) { const m = Math.max(T[0], T[1], T[2], 1e-4); sunLight.color.setRGB(T[0] / m, T[1] / m, T[2] / m); sunLight.intensity = 2.6 * up * Math.min(1, m * 1.15) * (1 - 0.78 * ENV.dark); }
  const zen = physSkyJS([0, 1, 0], s, turb), ring = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * TAU, e = 0.42; return physSkyJS([Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], s, turb); });
  const avg = [0, 1, 2].map(c => (zen[c] * 2 + ring.reduce((t, r) => t + r[c], 0)) / 8), night = sstep(-4, -14, el);
  // Manhattan never goes dark: the city's glow lifts the night's ambient, warm from below
  hemi.color.setRGB(avg[0] * 0.85 + 0.0145 * night, avg[1] * 0.85 + 0.0132 * night, avg[2] * 0.85 + 0.016 * night);
  hemi.groundColor.setRGB(avg[0] * 0.6 + T[0] * 0.22 * up + 0.03 * night, avg[1] * 0.5 + T[1] * 0.16 * up + 0.022 * night, avg[2] * 0.42 + T[2] * 0.12 * up + 0.016 * night);
  const LK = NY.look = nyLookAt(el), U = SHU; { const tw = sstep(-1.5, -6, el) * (1 - 0.35 * sstep(-9, -15, el)), hl = (hemi.color.r + hemi.color.g + hemi.color.b) / 3; hemi.color.lerp(new THREE.Color(hl, hl, hl), 0.3 * tw); hemi.intensity = LK.am * (1 + 2.4 * tw); }
  U.uAmbCol.value.setRGB(hemi.color.r * 0.9 * hemi.intensity, hemi.color.g * 0.9 * hemi.intensity, hemi.color.b * 0.9 * hemi.intensity);
  U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con; if (U.uGradeN) U.uGradeN.value = 0;
  U.uArtK.value = LK.k; U.uArtA.value.setRGB(...LK.A); U.uArtB.value.setRGB(...LK.B); U.uArtC.value.setRGB(...LK.C); U.uArtD.value.setRGB(...LK.D); U.uArtLb.value = 0.1; U.uArtGc.value = LK.Gc; U.uArtBw.value = LK.Bw; U.uArtZr.value = LK.Zr; U.uArtUp.value = LK.Up; U.uArtTi.value = LK.Ti; U.uArtKn.value = LK.Kn; U.uSunR.value = 0.0085; U.uSunGl.value = 0.22 * sstep(14, 2, el);
  U.uCloud.value = Math.max(U.uCloud.value, 0.18 + 0.12 * night);
  const hs = Math.hypot(sd.x, sd.z) || 1, hx = sd.x / hs, hz = sd.z / hs, ce = Math.cos(1.5 * DEG), se = Math.sin(1.5 * DEG);
  // the haze takes the sky's own colour just above the horizon (so the far city dissolves into the sky with no line); after dark it thickens and
  // settles lower, the city's lit air: the towers near you stay crisp, the middle distance softens, the far skyline melts into the glow
  const he = night > 0.5 ? 0.5 * DEG : 1.5 * DEG, ch = Math.cos(he), sh = Math.sin(he), wnH = sstep(-2, -10, el);
  const hA = nyArtSkyJS([-hx * ch, sh, -hz * ch], physSkyJS([-hx * ch, sh, -hz * ch], s, turb), LK, sd, U.uArtEx.value), hT = nyArtSkyJS([hx * ch, sh, hz * ch], physSkyJS([hx * ch, sh, hz * ch], s, turb), LK, sd, U.uArtEx.value);
  for (let c = 0; c < 3; c++) { hA[c] += [0.021, 0.021, 0.031][c] * night; hT[c] += [0.034, 0.026, 0.029][c] * night; }   // the glow of its own lights
  U.uHazeCol.value.setRGB(hA[0], hA[1], hA[2]); U.uHazeSun.value.setRGB(hT[0], hT[1], hT[2]); U.uHazeSunAmt.value = 1;
  NY.uHz.value = lerp(0.00012, 0.0006, sstep(0, -8, el)); U.uHazeDen.value = 0.00004; U.uHazeY0.value = NY.GY; U.uHazeK.value = 1 / lerp(700, 420, wnH); U.uHazeInt.value = 1;
  // few stars over a city, no Milky Way; the cloud's bases lit by the streets
  U.uMwK.value = 0; U.uCloudGlow.value.set(0.034, 0.026, 0.02).multiplyScalar(night);
  if (NY.dome) { const D = NY.dome.material.uniforms; D.uK.value = night; D.uMid.value.setRGB(...LK.C); D.uZen.value.setRGB(...LK.D); }
  // the sky the glass towers and the rivers reflect (mid-sky, in the same units as the haze)
  { const v = [-hx * 0.6, 0.8, -hz * 0.6], z = nyArtSkyJS(v, physSkyJS(v, s, turb), LK, sd, U.uArtEx.value); NY.cityU.uSkyZ.value.setRGB(z[0] + 0.004 * night, z[1] + 0.004 * night, z[2] + 0.008 * night); }
  // inside, the eye opens up by day, less so when the low sun pours straight in through the west glass
  NY.lowSun = sstep(16, 5, el) * sstep(-1, 2, el);
  const cp = camera.position, inK = cp.x < 0 && cp.z > 0 && cp.y < 3.4 && !(cp.x > -NY.RC && cp.z < NY.RC && Math.hypot(cp.x + NY.RC, cp.z - NY.RC) > NY.RC) ? 1 : 0, snap = (typeof QA_STATE !== 'undefined' && QA_STATE.freeze) || !!SCENV.QA;
  NY.inK = snap || NY.inK === undefined ? inK : NY.inK + (inK - NY.inK) * Math.min(1, dt * 1.5);
  renderer.toneMappingExposure = (el > 0 ? lerp(0.6, 0.47, sstep(0, 14, el)) : lerp(0.6, 1.9, sstep(0, -10, el))) * LK.ex * lerp(1, 1.35, NY.inK * sstep(-6, 2, el) * (1 - 0.72 * NY.lowSun)) * lerp(1, ENV.adapt, 0.3) * (LOC.exposure || 1); U.uArtEx.value = renderer.toneMappingExposure;
  // a six-day moon in the south-west after dark, setting towards midnight
  { const h = ENV.hour < 12 ? ENV.hour + 24 : ENV.hour, md = dirAzEl(212 + (h - 21) * 11, clamp(34 - (h - 21) * 8, 3, 40)); U.uMoonDir.value.copy(md); if (el < -2.5) { sunLight.position.copy(md).multiplyScalar(80); sunLight.color.setRGB(0.62, 0.7, 1.0); sunLight.intensity = 0.1 * night; } }
  // the suite's lights follow the engine's groups (x ceiling rings and coves, y lamps and candles, z the terrace (dusk), w bedside)
  const L = U.uLightOn.value, M = MATS, fl = 0.85 + 0.15 * Math.sin(ENV.time * 11.3) * Math.sin(ENV.time * 6.1 + 1.0), td = ENV.tdn || 0, dark = clamp(1 - sstep(-3, 7, el), 0, 1);
  if (M.nyLED) M.nyLED.emissiveIntensity = 0.06 + 0.55 * L.x; if (M.nyLEDb) M.nyLEDb.emissiveIntensity = 0.1 + 0.22 * L.y; if (M.nyBulb) M.nyBulb.emissiveIntensity = 0.15 + 2.2 * Math.max(L.x, L.y * 0.8, L.w * 0.8); if (M.nyShade) M.nyShade.emissiveIntensity = 0.04 + 0.24 * Math.max(L.y, L.w);
  const cand = Math.max(sstep(0.05, 0.3, L.y), td, dark * 0.6); if (M.nyFlame) M.nyFlame.emissiveIntensity = 3.0 * fl * cand; if (M.nyWax) M.nyWax.emissiveIntensity = 0.06 + 0.3 * cand; if (M.nyLantG) M.nyLantG.emissiveIntensity = 0.4 * Math.max(cand, L.z) * fl;
  if (M.nyGlassF) M.nyGlassF.emissiveIntensity = 0.05 + 0.8 * L.x; if (M.nyBarGlow) M.nyBarGlow.emissiveIntensity = 0.04 + 0.15 * Math.max(L.x, L.y); if (M.nyEmber) M.nyEmber.emissiveIntensity = lerp(0.9, 0.5, dark) * fl; if (M.nyBead) M.nyBead.emissiveIntensity = 0.03 + 0.05 * fl; if (M.nyDownL) M.nyDownL.emissiveIntensity = 2.2 * L.z;
  if (M.nyTv) M.nyTv.emissiveIntensity = NY.tvOn ? 0.9 : 0.16;   // never a black box: the welcome screen glows faintly on standby
  if (M.nyVoile) M.nyVoile.emissiveIntensity = 0.16 * sstep(-4, 6, el);
  if (NY.dayL) { const k = sstep(-5, 8, el) * (1 - 0.45 * NY.lowSun); NY.dayL.intensity = 0.85 * k; }
  if (NY.tdG) NY.tdG.visible = td > 0.5;
  // the city: windows from dusk, the street lights, the Empire State Building's crown, the Chrysler's arches, Times Square, headlights, beacons
  const C = NY.cityU, wn = sstep(2, -6, el); C.uNight.value = wn; C.uLitK.value = lerp(0.5, 0.62, sstep(-2, -9, el)); C.uStreetK.value = sstep(0, -6, el); C.uTrafK.value = sstep(1, -5, el); C.uClk.value = ENV.hour < 12 ? ENV.hour + 24 : ENV.hour;
  const ek = sstep(-0.5, -5, el) * (NY.esbOff ? 0 : 1), sc = NY_ESB[NY.esbI || 0]; NY.esbU.k.value = ek * 0.17; NY.esbU.c1.value.setRGB(...sc[1]); NY.esbU.c2.value.setRGB(...sc[2]);
  M.nyMast.uniforms.uEm.value.setRGB(...sc[3]).multiplyScalar(ek * 0.3); M.nyMastW.uniforms.uEm.value.setRGB(0.94, 0.96, 1).multiplyScalar(sstep(-1, -6, el) * 1.1);
  if (M.nyChrys) M.nyChrys.emissiveIntensity = 1.3 * sstep(-0.5, -5, el); if (M.nyTorch) M.nyTorch.emissiveIntensity = 0.4 + 2.2 * sstep(0, -5, el); if (M.nySteps) M.nySteps.emissiveIntensity = 0.2 + 1.2 * dark;
  if (M.nyAds) M.nyAds.emissiveIntensity = 0.75 + 1.1 * dark; if (NY.tsqGlow) NY.tsqGlow.opacity = 0.35 * dark;
  if (NY.traffic) NY.traffic.pm.uniforms.uK.value = sstep(1.5, -4, el); if (NY.planes) NY.planes.m.uniforms.uK.value = sstep(0, -6, el); if (NY.bcn) NY.bcn.m.uniforms.uK.value = 0.45 + 0.75 * dark;
  nycTick(el, sd, dt, snap);
}
// ---------- after loading: the day fills, the fires, the hit boxes ----------
// v118: one mesh for a whole fire (27 flames were 27 draw calls); each flame turns to the eye about its own foot, in the vertex shader
function nyGasFlames(list, light) { const F = { U: { value: 1 } }, P = [], A = [], Q = [], I = [], bb = new THREE.Box3();
  list.forEach(([x, y, z, w, h, sd], i) => { for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push((u - 0.5) * w, v * h, 0); A.push(x, y, z, sd); Q.push(u, v); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); bb.expandByPoint(new THREE.Vector3(x, y, z)); });
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(A, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Q, 2)); g.setIndex(I); g.boundingSphere = bb.expandByScalar(0.6).getBoundingSphere(new THREE.Sphere());
    const m = new THREE.ShaderMaterial({ uniforms: { uT: SHU.uTime, uI: F.U }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fragmentShader: KIT_FLAME_FS.replace('uniform float uSeed;', 'varying float uSeed;'),
      vertexShader: 'attribute vec4 aF; varying vec2 vUv; varying float uSeed; void main(){ vUv = uv; uSeed = aF.w; vec2 d = normalize(cameraPosition.xz - aF.xz + vec2(1e-4)); vec3 p = aF.xyz + vec3(d.y, 0.0, -d.x) * position.x + vec3(0.0, position.y, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }' });
    const ms = new THREE.Mesh(g, m); ms.name = 'nyFlames'; ms.renderOrder = 6; scene.add(ms); }
  F.L = light ? new THREE.PointLight(0xff9a50, 0, light.range, 2) : { intensity: 0, position: new THREE.Vector3() }; if (light) { F.L.position.set(...light.pos); scene.add(F.L); } F.base = light ? light.intensity : 0; F.flare = 0;
  F.update = dt => { const t = ENV.time; F.flare = Math.max(0, F.flare - dt * 0.8); const fk = 0.88 + 0.06 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1) + 0.05 * Math.sin(t * 17 + Math.sin(t * 5.3)) + 0.2 * F.flare;
    F.U.value = 0.8 + 0.2 * fk + 0.3 * F.flare; F.L.intensity = F.base * fk * (0.35 + 0.65 * clamp(1 - sstep(-3, 8, ENV.el), 0, 1)); };
  return F; }
// v118: what stands nearest is drawn first (furniture, then floors, walls and ceilings, then the city), so nothing pays for pixels the room then covers.
// Same picture; about 15 % off every indoor view (the meshes are merged per material, so three can't sort them by distance itself)
function nyOrder() { const S = new THREE.Sphere(), big = /^ny(Herr|Silk|Ceil|Paint|Rug|RugO|Shag|Fur|Emp|Port|PortS|Mos|Lime|LimeF|Soffit|Slab|Wal)$/;
  scene.traverse(o => { if (!o.isMesh || !o.material || Array.isArray(o.material) || o.material.transparent || o.material.depthWrite === false || o.renderOrder || o === skyMesh) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); S.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
    o.renderOrder = !o.material.isMeshStandardMaterial || S.radius > 60 || S.center.length() > 60 ? 3 : big.test(o.material.name) ? 2 : 1; }); }
function nyAfterMerge() {
  SCENV.ok = true; SCENV.key = '';
  // v84: one daylight fill for the living room and bedroom (was three, with the bathroom's): the headset budget allows 6 lights
  NY.dayL = new THREE.PointLight(0xf2f2f4, 0, 12, 1.4); NY.dayL.position.set(-3.2, 2.4, 4.6); scene.add(NY.dayL);
  // the long gas fire in the wall, behind its glass; the fire bowl's flames over its beads
  { const [x, y, z] = NY.fireAt, [z0, z1] = NY.fireZ, L = []; for (let zz = z0 + 0.12; zz < z1 - 0.08; zz += 0.17) L.push([x, y, zz + (Math.random() - 0.5) * 0.04, 0.2, 0.22 + Math.random() * 0.14, Math.random()]);
    NY.fire = nyGasFlames(L, null); }
  { const [x, y, z] = NY.bowlAt, L = []; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, r = 0.08 + (k % 3) * 0.1; L.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r, 0.22, 0.3 + Math.random() * 0.2, Math.random()]); }
    NY.bowl = nyGasFlames(L, null); }   // v84: the bowl's glow comes from its flames, not a light of its own
  hitBox('The fireplace', NY.fireAt[0] + 0.1, NY.fireAt[1] + 0.2, (NY.fireZ[0] + NY.fireZ[1]) / 2, 0.4, 0.6, NY.fireZ[1] - NY.fireZ[0], 'nyFire'); hitBox('The fire bowl', NY.bowlAt[0], NY.bowlAt[1], NY.bowlAt[2], 1.2, 0.6, 1.2, 'nyFire');
  if (NY.esbAt) hitBox('The Empire State Building', NY.esbAt[0], NY.GY + 220, NY.esbAt[2], 140, 440, 80, 'nyEsb');
  // the terrace's lanterns glow with the dusk group; their halos
  for (const p of NY.lant || []) halo(p[0], p[1], p[2], 0.4, [1, 0.7, 0.4], 2);
  // the vanity's mirrors reflect a capture taken from their own face (refreshed only while you're in the bathroom)
  NY.mir = kitMirror(scene.getObjectByName('static:nyMirrorB'), [-15.9, 1.85, 4.3], { far: 12, every: 10, res: 320 }); if (NY.mir) NY.mir.update(true);
  nyNewYear();
  NY.ready = true; }
// New Year's Eve (18_newyear.js): shells over the rooftops behind the Empire State Building, which flashes with them; the ball comes down its pole in Times Square
function nyNewYear() {
  const E = nyLL(40.74844, -73.98566), rf = [[-470, -170], [-330, -130], [-90, -150], [60, -160], [200, -130], [350, -170]], EY = NY.GY + 320;
  nyeBuild({ c: [E[0] + 70, -1240], ax: [1, 0], W: 340, h: [60, 420], R: 148, eye: [NY.seatT[0], 1.14, NY.seatT[1]], g: rf.map(([x, y]) => [x, y, -1210]), txt: { o: [E[0] + 6, 385, E[1]], r: 125, ry: 92 },
    fans: [{ p: [rf[0][0], rf[0][1], -1200], a: [-0.3, 1, 0], w: 0.9, R: 270 }, { p: [E[0] - 26, EY - 62, E[1]], a: [-0.9, 0.6, 0], w: 0.8, R: 170 }, { p: [E[0], EY + 60, E[1]], a: [0, 1, 0], w: 2, R: 130 }, { p: [E[0] + 26, EY - 62, E[1]], a: [0.9, 0.6, 0], w: 0.8, R: 170 }, { p: [rf[3][0], rf[3][1], -1200], a: [0, 1, 0], w: 0.9, R: 270 }, { p: [rf[5][0], rf[5][1], -1200], a: [0.3, 1, 0], w: 0.9, R: 270 }],
    lk: 0.6, ownGlow: true, spot: 'ny-terrace', view: p => p.z < -0.3 || p.x > 0.3 || !!WALK.seat && p.x > -10, crowd: [250, -60, -280], out: (p, r) => NYS.out(p, r), vol: 1, amb: [0.045, 0.04, 0.042],
    // the ball: a glittering point that slides down for twenty seconds and lands on midnight
    extra: Ev => { const [x, y, z] = NY.ball || [321, -162, -360]; for (let t = -20; t < 3; t += 0.45) { const p = [x, y + 23 * clamp(-t / 20, 0, 1), z]; Ev.push({ t, k: 3, o: p, g: p, R: t < 0 ? 3 : 9, A: t < 0 ? [0.8, 0.9, 1] : [1, 0.8, 0.5], B: [1, 1, 1], life: 0.75, gr: 1, tr: 0.05, rise: 0.01, w: 0, ax: [0, 1, 0], fl: t < 0 ? 0.55 : 1.1, snd: 0, ball: true }); } },
    frame: (t, F) => { const C = NY.cityU.uSkyZ.value; C.r += F[0] * 0.03; C.g += F[1] * 0.03; C.b += F[2] * 0.03;
      const P = [[1, 0.1, 0.08], [0.15, 0.3, 1], [1, 0.62, 0.2], [0.6, 0.2, 1], [0.1, 0.9, 0.5], [1, 0.9, 0.8]], b = t < 0 ? 5 : Math.floor(t / 0.8) % 6, k = t < 0 ? 0.5 + 0.5 * (1 - ((t + 20) % 1)) : 0.75 + 0.5 * (1 - ((t / 0.8) % 1)); NY.esbU.c1.value.setRGB(...P[b]); NY.esbU.c2.value.setRGB(...P[(b + (t > 113 ? 2 : 0)) % 6]); NY.esbU.k.value *= 1.15 * k; },
    bells: t => { const [x, z] = nyG(150, 1255); kitBell(NYS.c, NYS.out([x, NY.GY + 80, z], 90), t, 233, 12, 2.4, 0.9); }, horns: t => { for (const d of [0, 1.7, 3.8, 7]) nyFerryHorn(t + d); for (let k = 0; k < 22; k++) nyHonk(t + Math.random() * 14); },
    songT: 8, song: t => { const [x, z] = nyG(615, 860); nyeAuld(NYS.out([x * 0.3, -20, z * 0.3], 60), t, 0.11); } }); }
// v118: the suite is merged one mesh per material, so each mesh's triangles are put in order of room (foyer, living, bedroom, west and south
// terrace, bathroom, and the foyer once more after it) and only the stretch that can be seen from where you are is drawn. Same calls, no pops:
// the tests are the real sightlines through the doors. If something is missing from a new viewpoint, look here first.
const NY_ZN = 7;
function nyZoneOf(x, z) { return x < -10.12 && z > 0 ? 5 : z < 0.02 || x > 9 ? 4 : x > 0.02 ? 3 : z < 7.1 ? 1 : x < -7.4 ? 0 : 2; }
function nyZoneSort(o) { const g = o.geometry, P = g.attributes.position, src = g.index ? g.index.array : null, nt = Math.floor((src ? src.length : P.count) / 3), B = [[], [], [], [], [], []], V = new THREE.Vector3(); o.updateMatrixWorld(true);
  const id = k => src ? src[k] : k; for (let t = 0; t < nt; t++) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, y = 0; for (let c = 0; c < 3; c++) { V.fromBufferAttribute(P, id(t * 3 + c)).applyMatrix4(o.matrixWorld); x0 = Math.min(x0, V.x); x1 = Math.max(x1, V.x); z0 = Math.min(z0, V.z); z1 = Math.max(z1, V.z); }
    const q = nyZoneOf((x0 + x1) / 2, (z0 + z1) / 2); B[[[x0, z0], [x1, z0], [x0, z1], [x1, z1]].every(p => nyZoneOf(p[0], p[1]) === q) ? q : 4].push(t); }   // a wall or a floor that runs through several rooms goes with the south terrace, which every view includes
  const all = B.concat([B[0]]), S = [0], big = new Uint32Array(all.reduce((s, L) => s + L.length, 0) * 3); let n = 0; for (const L of all) { for (const t of L) { big[n++] = id(t * 3); big[n++] = id(t * 3 + 1); big[n++] = id(t * 3 + 2); } S.push(n); }
  g.setIndex(new THREE.BufferAttribute(P.count < 65536 ? new Uint16Array(big) : big, 1)); g.userData.nyZ = S; }
function nyZones(force) { const c = camera.position, x = c.x, z = c.z; let a = 0, b = 6, far = true;   // zones a..b-1
  if (x < -10.1 && z > 0) { if (z < 7.55) { a = 4; b = 7; } }                                      // the bathroom: itself, the terrace, the foyer through its door
  else if (z > 0 && x < 0 && z < 7.1) { const t = 0.6 / (7.7 - z); if (-10.1 + (x + 10.1) * t > -7.35) b = 5; far = z < 1.2 || x > -1.2; }   // the living room: the bathroom only where its door can be seen
  else if (z >= 7.1 && x > -7.4 && x < 0) { a = 1; b = 5; far = x > -1.2; }                        // the bedroom
  else if (x > 0 && z > 0) b = 5;
  const key = a * 10 + b; NY.znT = (NY.znT || 0) + 1; if (NY.traffic) NY.traffic.im.visible = far; if (NY.wtM) for (const o of NY.wtM) o.visible = far; for (const o of NY.city) o.geometry.instanceCount = o.geometry.userData.nIn[far ? 1 : 0];   // indoors the terrace hides the streets and the low roofs
  if (!force && key === NY.znK && NY.znT % 90) return; NY.znK = key;
  if (!NY.znM || NY.znT % 900 === 1) { NY.znM = []; for (const C of MODELS.clusters || []) if (C.name === 'nybar') C.ctr.set(0, -1e4, 0);   /* the bar's bottles: the lighter model is plenty behind a counter */ scene.traverse(o => { if (o.isMesh && /^static:/.test(o.name) && !Array.isArray(o.material)) NY.znM.push(o); }); }
  for (const o of NY.znM) { const g = o.geometry; if (!g.userData.nyZ) nyZoneSort(o); const S = g.userData.nyZ; g.setDrawRange(S[a], S[b] - S[a]); } }
function nyUpdate(dt) {
  if (NY.landed && !/[?&]bake=0/.test(location.search)) nyZones();   // the bake's exporter needs the meshes as they were built
  if (NY.fire) NY.fire.update(dt); if (NY.bowl) NY.bowl.update(dt); nyTrafficUpdate(dt); nyBoatsUpdate(dt); nyBeaconsUpdate(); nyPlanesUpdate();
  // an ambulance or a fire engine now and then, its siren on the same path when the sound is on
  { const tt = SHU.uTime.value; if (NY.nextE === undefined) NY.nextE = tt + 25 + Math.random() * 40; if (tt > NY.nextE) { NY.emerg = nyEmergency(tt); NY.nextE = tt + 90 + Math.random() * 170; if (NYS.c) nySiren(NYS.c.currentTime + 0.05, NY.emerg); } }
  { const cp = camera.position; if (NY.mir && cp.x < -10.2 && cp.x > -16 && cp.z > 0 && cp.z < 9) NY.mir.update(); }
  if (NY.adTex) NY.adTex.offset.y = (Math.floor((ENV.time || 0) / 7) % 2) * 0.5;
  if (NY.auto && !ENV.sunset && ENV.hour > 23.6) ENV.rate = 0;
}
// ---------- sound: the city from 280 m up ----------
const NYS = {};
function nySoundInit(c, loop) {
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 12000; const g = c.createGain(); g.gain.value = 1; lp.connect(g); g.connect(SND.amb); NYS.bus = lp; NYS.busG = g; NYS.c = c;
  const out = (pos, ref) => { const p = sndPanner(pos[0], pos[1], pos[2], ref); p.connect(NYS.bus); return p; }; NYS.out = out;
  // the roar of the city far below: low traffic rumble and a hiss of tyres, from straight down and all round
  { const s = loop(SND.pink), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260; const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(gg); gg.connect(out([20, -260, -40], 120)); NYS.roar = gg; }
  { const s = loop(SND.noise), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 0.4; const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(gg); gg.connect(out([30, -270, 20], 120)); NYS.hiss = gg; }
  // the wind at the top of a tower: gusty, whistling past the glass and the rail
  { const s = loop(SND.noise), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 0.7; const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(gg); gg.connect(out([3, 1.5, -4], 5)); NYS.wind = gg; NYS.wf = f; }
  { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = 820; const gg = c.createGain(); gg.gain.value = 0; o.connect(gg); gg.connect(out([5.4, 1.1, -5.4], 3)); o.start(); NYS.whistle = gg; NYS.wo = o; }
  // the gas fires' soft roar, close by only
  for (const [k, at] of [['fireS', NY.fireAt], ['bowlS', NY.bowlAt]]) { if (!at) continue; const s = loop(SND.pink), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 340; const gg = c.createGain(); gg.gain.value = 0.045; s.connect(f); f.connect(gg); gg.connect(out([at[0], at[1] + 0.3, at[2]], 0.9)); NYS[k] = gg; }
  // the helicopter: a rotor's thud following it
  { const s = loop(SND.pink), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; const am = c.createGain(); am.gain.value = 0.5; const lfo = c.createOscillator(); lfo.frequency.value = 19; const lg = c.createGain(); lg.gain.value = 0.5; lfo.connect(lg); lg.connect(am.gain); lfo.start();
    const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(am); am.connect(gg); NYS.heliP = sndPanner(0, 0, -1000, 60); gg.connect(NYS.heliP); NYS.heliP.connect(NYS.bus); NYS.heli = gg; }
  // indoors: the air conditioning's soft breath
  { const s = loop(SND.pink), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180; const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(gg); gg.connect(SND.amb); NYS.hvac = gg; }
  NYS.next = { honk: c.currentTime + rnd(2, 6), siren: c.currentTime + rnd(20, 60), horn: c.currentTime + rnd(60, 160), jet: c.currentTime + rnd(50, 140), coo: c.currentTime + rnd(15, 40), crowd: c.currentTime + 1, gust: c.currentTime + 3 }; NYS.lastHr = Math.floor(ENV.hour);
}
// a car horn (or a cab's impatient pair) somewhere below on the avenues
function nyHonk(t) { const c = NYS.c, [x, z] = nyG([0, 311, 622, -158][Math.floor(Math.random() * 4)], 600 + Math.random() * 1300), p = NYS.out([x, NY.GY + 2, z], 40), n = Math.random() < 0.4 ? 2 + Math.floor(Math.random() * 3) : 1, f0 = 380 + Math.random() * 120;
  for (let k = 0; k < n; k++) { const t0 = t + k * (0.18 + Math.random() * 0.15), d = n > 1 ? 0.12 + Math.random() * 0.1 : 0.3 + Math.random() * 0.7; for (const f of [f0, f0 * 1.26]) { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = f; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; const g = c.createGain();
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.02, t0 + 0.015); g.gain.setValueAtTime(0.02, t0 + d); g.gain.linearRampToValueAtTime(0, t0 + d + 0.04); o.connect(lp); lp.connect(g); g.connect(p); o.start(t0); o.stop(t0 + d + 0.06); } } }
// New York's sirens: the police wail and yelp, or a fire engine's whoop and air horn, moving along an avenue
function nySiren(t, E) { const c = NYS.c, ave = E.ave, dir = E.dir, D = E.D, p = sndPanner(0, NY.GY + 2, 0, 60); p.connect(NYS.bus);
  if (p.positionX) for (let k = 0; k <= 8; k++) { const [x, z] = nyG(ave, 1050 + dir * (-900 + 1800 * k / 8)); p.positionX.setValueAtTime(x, t + D * k / 8); p.positionZ.setValueAtTime(z, t + D * k / 8); p.positionY.setValueAtTime(NY.GY + 2, t + D * k / 8); }
  const o = c.createOscillator(); o.type = 'sawtooth'; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200; const g = c.createGain(), fire = E.fire;
  if (fire) { for (let k = 0; k * 2.2 < D; k++) { o.frequency.setValueAtTime(320, t + k * 2.2); o.frequency.exponentialRampToValueAtTime(1150, t + k * 2.2 + 1.3); o.frequency.exponentialRampToValueAtTime(330, t + k * 2.2 + 2.1); } }
  else { let tt = t; while (tt < t + D) { const yelp = Math.random() < 0.4, P = yelp ? 0.32 : 2.6, n = yelp ? 10 : 2; for (let k = 0; k < n && tt < t + D; k++) { o.frequency.setValueAtTime(680, tt); o.frequency.linearRampToValueAtTime(1450, tt + P * 0.5); o.frequency.linearRampToValueAtTime(680, tt + P); tt += P; } } }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.016, t + 2); g.gain.setValueAtTime(0.016, t + D - 3); g.gain.linearRampToValueAtTime(0, t + D); o.connect(lp); lp.connect(g); g.connect(p); o.start(t); o.stop(t + D + 0.1);
  if (fire) { const o2 = c.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = 110; const g2 = c.createGain(); g2.gain.setValueAtTime(0, t + 4); g2.gain.linearRampToValueAtTime(0.025, t + 4.05); g2.gain.setValueAtTime(0.025, t + 5.2); g2.gain.linearRampToValueAtTime(0, t + 5.4); o2.connect(g2); g2.connect(p); o2.start(t + 4); o2.stop(t + 5.5); } }
// a ferry's horn on the Hudson
function nyFerryHorn(t) { const c = NYS.c, b = (NY.boats || [])[Math.floor(Math.random() * 2)]; if (!b) return; const p = NYS.out([b.g.position.x, NY.WY + 5, b.g.position.z], 200); for (const f0 of [130.8, 164.8]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f0; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; const g = c.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 0.2); g.gain.setValueAtTime(0.03, t + 2.0); g.gain.linearRampToValueAtTime(0, t + 2.6); o.connect(lp); lp.connect(g); g.connect(p); o.start(t); o.stop(t + 2.7); } }
// the crowd of Times Square, faint, from the west terrace
function nyCrowd(t) { if (NYS.crowdG) return; const c = NYS.c, s = c.createBufferSource(); s.buffer = SND.noise; s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6; const g = c.createGain(); g.gain.value = 0;
  const [x, z] = nyG(615, 900); s.connect(f); f.connect(g); g.connect(NYS.out([x, NY.GY + 3, z], 80)); s.start(t); NYS.crowdG = g; }
// the piano: an original phrase in E flat (a ii-V-I with a little melody), sine partials that ring and fade, played when you tap the piano
function nyPianoPlay() { if (!SND.ctx) return; if (scoreAt('avec-soin', { at: [...(NY.pianoAt || [-7.7, 0.9, 4.6]), 3, 10000], k: 1.1, tap: true })) return; const c = SND.ctx, at = NY.pianoAt || [-7.7, 0.9, 4.6], p = sndPanner(at[0], at[1], at[2], 1.5); p.connect(SND.amb); const t0 = c.currentTime + 0.05;
  const note = (m, t, d, v) => { const f = 440 * Math.pow(2, (m - 69) / 12); for (const [h, a] of [[1, 1], [2, 0.42], [3, 0.2], [4, 0.1], [5.02, 0.05]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * h * (1 + (Math.random() - 0.5) * 0.0015); const g = c.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * a * 0.05, t + 0.006); g.gain.exponentialRampToValueAtTime(v * a * 0.016, t + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 1.2 / h); o.connect(g); g.connect(p); o.start(t); o.stop(t + d + 1.3); } };
  const chords = [[[53, 60, 63, 67], 0], [[58, 62, 65, 68], 2.0], [[51, 58, 62, 67, 70], 4.0], [[53, 60, 63, 67], 6.0], [[58, 62, 65, 68], 7.0], [[51, 55, 58, 62, 65], 8.0]];
  for (const [ns, tt] of chords) ns.forEach((n, i) => note(n, t0 + tt + i * 0.03, 1.8, 0.75));
  const mel = [[79, 0.5], [80, 0.85], [79, 1.15], [77, 1.5], [75, 2.5], [77, 2.85], [79, 3.15], [74, 3.5], [75, 4.5], [70, 5.0], [72, 5.5], [75, 6.25], [79, 7.0], [82, 7.5], [80, 7.9], [79, 8.6]];
  for (const [n, tt] of mel) note(n, t0 + tt, 0.6, 1.0); toast('The piano'); }
function nySoundUpdate(t) { if (!NYS.roar) return; const cp = camera.position, inside = NY.inK > 0.5, bath = cp.x < -10.1 && cp.z > 0, el = ENV.el, day = sstep(-8, 6, el);
  if (SND.murmurBus) SND.murmurBus.gain.setTargetAtTime(0, t, 0.4);
  NYS.bus.frequency.setTargetAtTime(inside ? (bath ? 420 : 900) : 12000, t, 0.3); NYS.busG.gain.setTargetAtTime(inside ? (bath ? 0.3 : 0.55) : 1, t, 0.3);
  NYS.roar.gain.setTargetAtTime(0.14 * (0.75 + 0.25 * day), t, 1); NYS.hiss.gain.setTargetAtTime(0.022 * (0.6 + 0.4 * day), t, 1);
  const gust = 0.6 + 0.4 * Math.sin(t * 0.17) * Math.sin(t * 0.071 + 1.3) + (NYS.gustK || 0); NYS.wind.gain.setTargetAtTime((inside ? 0.004 : 0.03) * gust, t, 0.8); NYS.wf.frequency.setTargetAtTime(420 + 260 * gust, t, 0.8);
  NYS.whistle.gain.setTargetAtTime(inside ? 0 : 0.0016 * Math.max(0, gust - 0.7), t, 0.6); NYS.wo.frequency.setTargetAtTime(760 + 160 * gust, t, 0.5); NYS.gustK = Math.max(0, (NYS.gustK || 0) - 0.01);
  NYS.hvac.gain.setTargetAtTime(inside ? 0.02 : 0, t, 0.5);
  if (NYS.heliP && NY.heli && NY.heli.pos) { const [x, y, z] = NY.heli.pos, d = Math.hypot(x - cp.x, z - cp.z); if (NYS.heliP.positionX) { NYS.heliP.positionX.setTargetAtTime(x, t, 0.2); NYS.heliP.positionY.setTargetAtTime(y, t, 0.2); NYS.heliP.positionZ.setTargetAtTime(z, t, 0.2); }
    NYS.heli.gain.setTargetAtTime(0.09 * clamp(1 - (d - 400) / 1600, 0, 1), t, 0.5); }
  if (NYS.crowdG) { const w = clamp((cp.x - 0.5) / 4, 0, 1) * (1 - (inside ? 1 : 0)); NYS.crowdG.gain.setTargetAtTime(0.02 * w * (0.5 + 0.5 * (1 - day)), t, 0.8); } }
function nySoundTick(t) { const N = NYS.next; if (!N) return; const el = ENV.el;
  if (t > N.honk) { nyHonk(t + 0.05); N.honk = t + rnd(1.5, 9); }
  if (t > N.horn) { nyFerryHorn(t + 0.1); N.horn = t + rnd(140, 320); }
  if (t > N.jet) { kitJet(NYS.c, NYS.out([-400, 1500, 600], 400), t + 0.1, 0.7); N.jet = t + rnd(120, 260); }
  if (t > N.coo) { if (el > 1) kitCoo(NYS.c, NYS.out([1 + Math.random() * 4, NY.TY + 1.1, -5.3], 4), t + 0.1, 0.9); N.coo = t + rnd(30, 90); }
  if (t > N.gust) { NYS.gustK = 0.3 + Math.random() * 0.5; N.gust = t + rnd(6, 18); }
  if (t > N.crowd) { nyCrowd(t + 0.1); N.crowd = 1e12; }
  // St Patrick's Cathedral strikes the hour, two blocks east
  const hr = Math.floor(ENV.hour); if (hr !== NYS.lastHr) { if (ENV.rate > 0 && hr > NYS.lastHr) { const [x, z] = nyG(150, 1255); kitBell(NYS.c, NYS.out([x, NY.GY + 80, z], 90), t + 0.3, 233, ((hr + 11) % 12) + 1, 2.6, 0.9); } NYS.lastHr = hr; } }
// ---------- taps ----------
function nyAction(act) {
  if (act === 'nyEsb') { NY.esbI = ((NY.esbI || 0) + 1) % NY_ESB.length; toast('The Empire State Building: ' + NY_ESB[NY.esbI][0] + (ENV.el > -0.5 ? ' (from dusk)' : '')); if (typeof xrPanelDirty === 'function') xrPanelDirty(); return true; }
  if (act === 'nyFire') { if (NY.fire) NY.fire.flare = 1; if (NY.bowl) NY.bowl.flare = 1; return true; }
  if (act === 'nyPiano') { nyPianoPlay(); return true; }
  if (act === 'nyTv') { NY.tvOn = !NY.tvOn; toast(NY.tvOn ? 'The TV on' : 'The TV on standby'); return true; }
  return false; }
// ---------- viewpoints ----------
function nySpots() { const [tx, tz] = NY.seatT, [cx, cz] = NY.ctr, [fx, fz] = NY.fireB, [bx, bz] = NY.bed, [wx, wz] = NY.seatW, E = nyLL(40.74844, -73.98566), esb = [E[0], NY.GY + 300, E[1]], [tbx, tbz] = NY.tub;
  return [
  { id: 'ny-living', name: 'The living room', cap: 'Smoked walnut and greige silk, the curved sofa round its Portoro table, and the Empire State Building through the glass.', p: [-4.6, 6.1], look: [-3.0, 1.0, -2.0] },
  { id: 'ny-terrace', name: 'The terrace sofa', cap: 'The curved sofa at the corner of the terrace, champagne on ice, the Empire State Building ahead and One World Trade beyond.', p: [tx, tz], y: 1.14, look: esb, walk: [tx, -0.9], seat: true },
  { id: 'ny-rail', name: 'At the rail', cap: 'Over the glass: Sixth Avenue 280 m straight down, yellow cabs on it, Bryant Park, and downtown to the harbour.', p: [3.3, -4.95], look: [40, -230, -700] },
  { id: 'ny-fire', name: 'The fire bowl', cap: 'A low chair by the fire bowl, the city beyond it as the sky goes blue.', p: [fx - 0.95, fz + 1.15], y: 1.02, look: [esb[0] * 0.4, -60, -900], walk: [fx - 1.2, fz + 1.9], seat: true },
  { id: 'ny-sunset', name: 'The sunset daybed', cap: 'On the daybed on the west terrace, looking out over Times Square and the Hudson to New Jersey as the sun goes down.', p: [wx - 0.45, wz], y: 1.02, look: [1000, -120, -170], walk: [wx - 1.25, wz + 1.55], seat: true },
  { id: 'ny-sofa', name: 'The sofa', cap: 'Sunk into the ivory chenille with the plum chairs either side: the Empire State Building straight through the glass.', p: [cx, cz + 1.5], y: 1.29, look: esb, walk: [cx, cz + 2.75], seat: true },
  { id: 'ny-piano', name: 'At the piano', cap: 'The baby grand, its lid up: tap it to play. The city fills the glass beyond.', p: [NY.piano[0] - 0.18, NY.piano[1] + 0.7], y: 1.31, look: [-120, -40, -900], walk: [NY.piano[0] + 0.6, NY.piano[1] + 1.4], seat: true },
  { id: 'ny-bed', name: 'Sitting up in bed', cap: 'Propped on the pillows against the quilted wall: the Empire State Building through the opening, the Hudson out of the window to your right.', p: [bx, bz + 0.45], y: 1.5, look: [esb[0] * 0.6, 10, -1000], walk: [bx + 1.15, bz - 1.55], seat: true },
  { id: 'ny-bath', name: 'The bath', cap: 'In the tub at the window, black and gold marble round you, the brass ring above, the Empire State Building outside.', p: [tbx + 0.35, tbz], y: 0.86, look: esb, walk: [tbx + 0.6, tbz + 1.3], seat: true }]; }
function nyWalk(x, z) { const R = (x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1, T = NY.TER, RC = NY.RC;
  const corner = x > -RC && z < RC && Math.hypot(x + RC, z - RC) > RC - 0.15;
  return (R(-9.88, -0.12, 0.12, 6.95) && !corner) || R(NY.bedOp[0] + 0.12, NY.bedOp[1] - 0.12, 6.8, 7.4) || R(-7.18, -0.12, 7.32, 12.48) || R(-9.88, -7.62, 6.8, 12.48)
    || R(-10.35, -9.9, NY.bathDoor[0] + 0.12, NY.bathDoor[1] - 0.12) || (R(-15.88, -10.32, 0.12, 8.88) && !R(-13.8, -11.5, 7.2, 9.1) && !R(-15.9, -13.8, 6.7, 9.0)) || R(-14.72, -13.92, 6.6, 8.6)
    || R(T.x0 + 0.08, T.x1 - 0.2, T.z0 + 0.25, -0.12) || R(0.12, T.x1 - 0.2, -0.3, T.z1 - 0.75)
    || R(NY.doorS[0] + 0.1, NY.doorS[1] - 0.1, -0.4, 0.4) || R(-0.4, 0.4, NY.doorW[0] + 0.1, NY.doorW[1] - 0.1) || R(-0.4, 0.4, NY.doorB[0] + 0.1, NY.doorB[1] - 0.1); }
function nySurfY(x, z) { const RC = NY.RC; if (x < 0 && z > 0 && !(x > -RC && z < RC && Math.hypot(x + RC, z - RC) > RC)) return 0; return x < -10.2 && z < 0 ? -0.6 : NY.TY; }
function nyPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  const Rr = (x0, z0, x1, z1, c) => { const [a, b] = T(x0, z0); g.fillStyle = c; g.fillRect(a, b, (x1 - x0) * PLAN.ppm, (z1 - z0) * PLAN.ppm); };
  g.fillStyle = '#e8eef2'; g.fillRect(0, 0, W, H); Rr(-9.6, -5.5, 5.5, 0, '#c8c2b8'); Rr(0, 0, 5.5, 12.6, '#c8c2b8'); Rr(-10, 0, 0, 7, '#6a4a34'); Rr(-7.3, 7.2, 0, 12.6, '#6a4a34'); Rr(-10, 7.2, -7.5, 12.6, '#5a3e2c'); Rr(-16, 0, -10.2, 9, '#222');
  Rr(-4.2, 10.34, -2.2, 12.54, '#ffffff'); Rr(1.0, -2.2, 4.0, -1.2, '#e8e0d0'); PLAN.img = cv; return cv; }
defineLoc({
  id: 'newyork', name: 'The Midtown Penthouse', short: 'A penthouse above Sixth Avenue, an April evening, the Empire State Building', brand: 'New York', title: 'The Midtown Penthouse · New York',
  blurb: 'A penthouse suite 280 m above Sixth Avenue: smoked walnut, plum velvet and black-and-gold marble behind floor-to-ceiling glass, a baby grand, and a wraparound terrace with a fire bowl, a long fireplace and cherry trees in blossom. Watch golden hour on the Empire State Building, the sun setting over the Hudson, the crown lighting up at dusk and the whole grid of Manhattan coming on below.',
  lat: 40.759, lon: -73.981, tz: -4, bearing: NY.BEAR, doy: 113, startHour: 18.8, weather: 'clear', exposure: 1.0, morningHour: 8.0,
  autoAO: { str: 0.3, r: 0.2 }, starK: 0.22,
  rooms: { boxes: [{ a: [-16, 0, 0], b: [-10.2, 3.2, 9.0], walls: 'xXyYZ', ref: [-13, 1.1, 4.5] }, { a: [-10, 0, 0], b: [0, 3.5, 7.1], walls: 'xyYZ', ref: [-5, 1.1, 3.5] }, { a: [-7.3, 0, 7.1], b: [0, 3.5, 12.6], walls: 'xyYzZ', ref: [-3.6, 1.1, 9.9] }, { a: [-10, 0, 7.1], b: [-7.3, 3.5, 12.6], walls: 'xXyYZ', ref: [-8.7, 1.1, 10] }],
    windows: [{ room: 1, o: [-10, 0, 0], u: [10 - NY.RC, 0, 0], v: [0, 3.5, 0], k: 1, beam: true }, { room: 1, o: [0, 0, NY.RC], u: [0, 0, 7.0 - NY.RC], v: [0, 3.5, 0], k: 1, beam: true },
      { room: 1, o: [-NY.RC, 0, 0], u: [NY.RC, 0, NY.RC], v: [0, 3.5, 0], k: 0.9 }, { room: 2, o: [0, 0, 7.2], u: [0, 0, 5.4], v: [0, 3.5, 0], k: 1, beam: true }, { room: 0, o: [-16, 0, 0], u: [5.8, 0, 0], v: [0, 3.2, 0], k: 1, beam: true }],
    gamma: 0.42, lo: 0.7, hi: 1.4, ao: 0.26, aoR: 0.3, aoMin: 0.7, beamK: 0.45 },
  site: { x0: -17, z0: -6, x1: 6, z1: 13 }, nav: { x0: -16.2, z0: -5.8, res: 0.1, nx: 222, nz: 190, R: 0.24 }, plan: { x0: -16.5, z0: -6.0, x1: 6.0, z1: 13.0 },
  spotIds: ['ny-living', 'ny-terrace', 'ny-rail', 'ny-fire', 'ny-sunset', 'ny-sofa', 'ny-piano', 'ny-bed', 'ny-bath'], surfaceY: (x, z) => nySurfY(x, z), walkable: (x, z) => nyWalk(x, z),
  turnDown: { el0: -3, el1: -6, msg: 'Turn-down: the rings dimmed, the lamps low, the bed turned down' },
  stages: [['Unpacking the walnut and the velvet', 8, () => nyTexLoad()],
    ['Polishing the Portoro', 6, () => { genWaterNormal(); genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); nyCityInit(); nyCanvasTex(); nyMats(); physSkyInit(); }],
    ['Dressing the penthouse', 10, () => { nyShell(); nyGlazing(); nyCurtains(); nyTerraceShell(); nyFurnish(); }],
    ['Manhattan, 72 floors down', 18, () => { nyOutside(); }]],
  afterMerge: () => nyAfterMerge(), update: dt => nyUpdate(dt), spots: () => nySpots(), tourDwell: 16,
  seats: () => [{ id: 'main', label: 'The terrace sofa', spot: 'ny-terrace' }, { id: 'fire', label: 'The fire bowl', spot: 'ny-fire' }, { id: 'sunset', label: 'The sunset daybed', spot: 'ny-sunset' }, { id: 'sofa', label: 'The sofa', spot: 'ny-sofa' }, { id: 'piano', label: 'The piano', spot: 'ny-piano' }, { id: 'bed', label: 'In bed', spot: 'ny-bed' }, { id: 'bath', label: 'The bath', spot: 'ny-bath' }],
  start: () => { NY.landed = true; nyOrder(); camera.far = 40000; camera.updateProjectionMatrix(); setMode('walk'); WALK.x = -4.6; WALK.z = 6.1; WALK.y = 1.6; WALK.yaw = 0; WALK.pitch = 0; WALK.seat = null; TOUR.i = 1; NY.auto = true;
    if (!SCENV.QA) { sitAt(nySpots()[1]); ENV.sunset = null; ENV.hour = SUNSET_H - 1.0; ENV.rate = 0.0055; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look and tap the floor to walk. Tap the rings, a lamp or the bedside lamps; the fire; the piano to play it; the TV; or the Empire State Building to change its colours.',
  groupNames: { string: 'Ceiling rings', lanterns: 'Lamps and candles', barlamps: 'Bedside lamps' }, sunsetLede: 'Sit on the terrace sofa with champagne as the sun goes down over New Jersey, the Empire State Building turns gold, then lights up, and Manhattan comes on below.', music: 'none', ambience: 'city', quiet: true,
  soundInit: (c, loop) => nySoundInit(c, loop), soundUpdate: t => nySoundUpdate(t), soundTick: t => nySoundTick(t), action: act => nyAction(act),
  plights: [['nyRingL', 7.6, 0, 0.42, 0xffdcb4, ['nyRingL', 'nyDine']], ['nyBathL', 5.6, 1, 1.35, 0xffe4c8, ['nyBathL', 'nyVanL', 'nyNicheL']], ['nyLampL', 5.0, 1, 0.8, 0xffd6ac, ['nyLampL', 'nyLampF', 'nyBarL', 'nyPicL', 'nyFoyL', 'nyPianoL']], ['nyBedL', 5.0, 3, 0.65, 0xffd6ac, ['nyBedL', 'nyBedF']], ['nyTerL', 5.5, 2, 1.9, 0xff9a52, ['nyTerL', 'nyTerF', 'nyTerN0', 'nyTerN1', 'nyTerN2']]],   // v84: 4 lights for 9 lamps (headset budget: 6 in all)
  envPost: (el, sd, dt) => nyEnvPost(el, sd, dt), qaKeys: [['living', [-4.6, 6.1]], ['terrace', [2.5, -0.9]], ['bedroom', [-2.0, 9.0]], ['bath', [-12.5, 3.5]], ['west', [2.0, 6.0]]], qaWalk: [-4.6, 6.1],
  rainCover: () => [-16, 0, 0, 12.6, 3.4], planImage: () => nyPlanImage(), recenterYaw: 0, barAlways: false, lightsEl: 4, sceneEnv: true, sceneEnvY: 1.5, sceneEnvX: -4.2, sceneEnvZ: 3.2, shadowR: 20,
  timeChips: [['now', 'As it is'], ['afternoon', 'Afternoon'], ['golden', 'Golden hour'], ['sunset', 'Sunset'], ['blue', 'Blue hour'], ['night', 'Night']],
  get timeMap() { return { afternoon: 16.5, golden: SUNSET_H - 0.75, sunset: SUNSET_H, blue: SUNSET_H + 0.42, night: 22.3 }; },
  xrTimes: () => [['Afternoon', 16.5], ['Golden hour', SUNSET_H - 0.75], ['Sunset', SUNSET_H], ['Blue hour', SUNSET_H + 0.42], ['Night', 22.3]],
  get duskRange() { return [SUNSET_H - 0.4, SUNSET_H + 0.6]; }, duskLabel: 'Replay the sunset',
  xrOptionsLabel: 'Evening', xrOptions: () => [{ id: 'esb', label: 'Empire State: ' + NY_ESB[NY.esbI || 0][0], on: false }, { id: 'piano', label: 'Play the piano', on: false }], xrOption: id => { if (id === 'esb') nyAction('nyEsb'); else if (id === 'piano') nyAction('nyPiano'); if (typeof xrPanelDirty === 'function') xrPanelDirty(); }
});
