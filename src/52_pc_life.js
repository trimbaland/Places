// ===================== 52 PORTO CERVO: LIGHT, LIFE, SOUND AND THE PLACE DEFINITION =====================
// ---------- the look: grade and sky colours keyed to the sun's height, sampled from Ollie's four mood images ----------
// el: sun elevation. gain/lift/gam/sat/con grade the image; A/B/C/D steer the sky (horizon towards / away from the sun, mid sky, zenith),
// Lb brightens the horizon under the sun; cs/ca tint the clouds' lit and shaded sides; ex scales exposure
const PC_LOOK = [
  { el: 35, Kn: 0.35, Ti: 0, ex: 0.86, am: 1.0, Gc: 0, Bw: 0.1, Zr: 0.5, Up: 0, gain: [1.04, 1.0, 0.95], lift: [0.008, 0.006, 0.004], gam: [1, 1, 1], sat: 1.28, con: 1.05, k: 0.6, A: '#d8e2ec', B: '#b6cde8', C: '#7ea8e0', D: '#4f84d4', Lb: 0, cs: [1.02, 1, 0.98], ca: [1, 1, 1.05] },
  { el: 15, Kn: 0.35, Ti: 0, ex: 0.9, am: 1.05, Gc: 0.3, Bw: 0.1, Zr: 0.5, Up: 0, gain: [1.07, 1.0, 0.9], lift: [0.014, 0.006, 0], gam: [1, 1, 1], sat: 1.28, con: 1.05, k: 0.55, A: '#f0dcc4', B: '#c4d0e4', C: '#90b0e0', D: '#5a88d4', Lb: 0.05, cs: [1.04, 0.98, 0.92], ca: [1, 1, 1.04] },
  { el: 6, Kn: 0.22, Ti: 0.12, ex: 1.1, am: 1.2, Gc: 4.0, Bw: 0.09, Zr: 0.55, Up: 0.35, gain: [1.08, 0.99, 0.88], lift: [0.02, 0.006, 0.012], gam: [1, 1, 1], sat: 1.3, con: 1.06, k: 0.8, A: '#f8a850', B: '#e0b0a8', C: '#b0b0d8', D: '#7c94d0', Lb: 0.1, cs: [1.25, 1.0, 0.86], ca: [1.15, 0.98, 1.04] },
  { el: 1, Kn: 0.18, Ti: 0.2, ex: 1.42, am: 1.45, Gc: 7.0, Bw: 0.08, Zr: 0.58, Up: 0.7, gain: [1.07, 0.98, 0.9], lift: [0.03, 0.004, 0.03], gam: [1, 1, 1], sat: 1.24, con: 1.06, k: 0.92, A: '#f89040', B: '#e8a4a0', C: '#b4a0cc', D: '#7c88c8', Lb: 0.15, cs: [1.6, 1.08, 0.9], ca: [1.5, 1.1, 1.25] },
  { el: -2.5, Kn: 0.26, Ti: 0.15, ex: 1.4, am: 1.35, Gc: 3.0, Bw: 0.07, Zr: 0.45, Up: 0.25, gain: [1.05, 0.99, 0.96], lift: [0.015, 0.006, 0.03], gam: [1, 1, 1], sat: 1.2, con: 1.05, k: 0.9, A: '#f4946a', B: '#c08aa8', C: '#7a78b8', D: '#3a5cb0', Lb: 0.5, cs: [1.7, 1.0, 0.9], ca: [1.3, 1.1, 1.5] },
  { el: -6, Kn: 0.35, Ti: 0, ex: 1.3, am: 1.3, Gc: 0.6, Bw: 0.06, Zr: 0.38, Up: 0.1, gain: [1.04, 0.99, 0.97], lift: [0.01, 0.008, 0.035], gam: [1, 1, 1], sat: 1.25, con: 1.05, k: 0.9, A: '#e07a5a', B: '#9a74a8', C: '#4c62b8', D: '#2440a0', Lb: 0.6, cs: [1.5, 0.9, 0.9], ca: [1.05, 1.0, 1.5] },
  { el: -12, Kn: 0.35, Ti: 0, ex: 1.0, am: 1.2, Gc: 0, Bw: 0.03, Zr: 0.4, Up: 0, gain: [1.0, 0.99, 1.0], lift: [0, 0.01, 0.04], gam: [1, 1, 1], sat: 1.15, con: 1.08, k: 0.85, A: '#3a4670', B: '#1c2c56', C: '#10224c', D: '#06122e', Lb: 1.0, cs: [1, 1, 1], ca: [0.85, 1.0, 1.35] }];
const pcLin = h => { const c = new THREE.Color(h); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; };
for (const L of PC_LOOK) for (const k of ['A', 'B', 'C', 'D']) L[k] = pcLin(L[k]);
function pcLookAt(el) { const K = PC_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const mix = (x, y) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f, o = {}; for (const k in a) o[k] = mix(a[k], b[k]); return o; }
function pcArtSkyJS(v, pc, L, sd) { if (L.k < 0.001) return pc; const vy = Math.max(v[1], 0), hl = Math.hypot(v[0], v[2]) || 1, sl = Math.hypot(sd.x, sd.z) || 1, tw = clamp(((v[0] * sd.x + v[2] * sd.z) / (hl * sl)) * 0.5 + 0.5, 0, 1);
  const p1 = Math.pow(tw, 4), p2 = Math.pow(tw, 6), s1 = sstep(0, L.Bw, vy), s2 = sstep(0.06, L.Zr, vy), lw = [0.2126, 0.7152, 0.0722];
  const tg = [0, 1, 2].map(c => { const hz = L.B[c] + (L.A[c] - L.B[c]) * p1, md0 = L.C[c] + (L.A[c] - L.C[c]) * 0.3 * p2, m1 = hz + (md0 - hz) * s1; return m1 + (L.D[c] - m1) * s2; });
  const lt = Math.max(tg[0] * lw[0] + tg[1] * lw[1] + tg[2] * lw[2], 1e-4), lp = pc[0] * lw[0] + pc[1] * lw[1] + pc[2] * lw[2], bo = (1 + L.Lb * Math.exp(-vy * 9) * Math.pow(tw, 3)) * (1 - L.Up * sstep(0.03, 0.3, vy) * tw * tw);
  const dp = clamp((v[0] * sd.x + v[1] * sd.y + v[2] * sd.z) / (Math.hypot(v[0], v[1], v[2]) || 1), -1, 1), an = Math.acos(dp), ti = 1 - L.Ti * (1 - Math.exp(-an * an / 0.022)) * Math.exp(-vy * 3) * tw * tw;
  const o = tg.map((c, j) => pc[j] + (c / lt * lp * bo * ti - pc[j]) * L.k), le = (o[0] * lw[0] + o[1] * lw[1] + o[2] * lw[2]) * SHU.uArtEx.value, ex = Math.max(le - L.Kn, 0), kn = (L.Kn + ex / (1 + ex * L.Gc)) / Math.max(le, L.Kn);
  return o.map(c => c * kn); }
// ---------- the light: sun, sky and haze from the physical atmosphere; the yacht's lamps by the hour ----------
function pcEnvPost(el, sd, dt) {
  physSkyUpdate(); const s = [sd.x, sd.y, sd.z], turb = PSKY.turb;
  const T = physSunJS(s, turb), sunI = 3.1, up = sstep(-1.2, 0.6, el);
  SHU.uSunCol.value.setRGB(T[0] * sunI * up, T[1] * sunI * up, T[2] * sunI * up);
  { const ec = Math.max(el + 4, -2), cs = physSunJS([sd.x, Math.sin(ec * DEG), sd.z], turb), ci = lerp(1.5, 2.7, sstep(4, 24, el)) * sstep(-6, 3, el); SHU.uCloudSun.value.setRGB(cs[0] * ci + 0.05, cs[1] * ci * 0.95 + 0.04, cs[2] * ci + 0.05); }
  if (el > -2.5) { const m = Math.max(T[0], T[1], T[2], 1e-4); sunLight.color.setRGB(T[0] / m, T[1] / m, T[2] / m); sunLight.intensity = 2.4 * up * Math.min(1, m * 1.15) * (1 - 0.78 * ENV.dark); }
  const zen = physSkyJS([0, 1, 0], s, turb), ring = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * TAU, e = 0.42; return physSkyJS([Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], s, turb); });
  const avg = [0, 1, 2].map(c => (zen[c] * 2 + ring.reduce((t, r) => t + r[c], 0)) / 8), night = sstep(-4, -14, el);
  hemi.color.setRGB(avg[0] * 0.85 + 0.004 * night, avg[1] * 0.85 + 0.006 * night, avg[2] * 0.85 + 0.012 * night);
  hemi.groundColor.setRGB(avg[0] * 0.5 + T[0] * 0.06 * up, avg[1] * 0.5 + T[1] * 0.05 * up, avg[2] * 0.5 + T[2] * 0.04 * up);
  const LK = PC.look = pcLookAt(el), U = SHU; hemi.intensity = LK.am; U.uAmbCol.value.setRGB(hemi.color.r * 0.9 * hemi.intensity, hemi.color.g * 0.9 * hemi.intensity, hemi.color.b * 0.9 * hemi.intensity);
  U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con;
  U.uArtK.value = LK.k; U.uArtA.value.setRGB(...LK.A); U.uArtB.value.setRGB(...LK.B); U.uArtC.value.setRGB(...LK.C); U.uArtD.value.setRGB(...LK.D); U.uArtLb.value = LK.Lb; U.uArtGc.value = LK.Gc; U.uArtBw.value = LK.Bw; U.uArtZr.value = LK.Zr; U.uArtUp.value = LK.Up; U.uArtTi.value = LK.Ti; U.uArtKn.value = LK.Kn; U.uSunR.value = 0.0085; U.uSunGl.value = 0.35 * sstep(14, 2, el);
  const hs = Math.hypot(sd.x, sd.z) || 1, hx = sd.x / hs, hz = sd.z / hs, ce = Math.cos(1.5 * DEG), se = Math.sin(1.5 * DEG);
  const hA = pcArtSkyJS([-hx * ce, se, -hz * ce], physSkyJS([-hx * ce, se, -hz * ce], s, turb), LK, sd), hT = pcArtSkyJS([hx * ce, se, hz * ce], physSkyJS([hx * ce, se, hz * ce], s, turb), LK, sd);
  U.uHazeCol.value.setRGB(hA[0], hA[1], hA[2]); U.uHazeSun.value.setRGB(hT[0], hT[1], hT[2]); U.uHazeSunAmt.value = 1; U.uHazeDen.value = 0.00016 * (1 + ENV.dark * 3); U.uHazeY0.value = 0; U.uHazeK.value = 1 / 1400; U.uHazeInt.value = 1; pcCloudsEnv(el);
  U.uCloud.value = Math.max(U.uCloud.value, 0.3); U.uCloudSun.value.setRGB(U.uCloudSun.value.r * LK.cs[0], U.uCloudSun.value.g * LK.cs[1], U.uCloudSun.value.b * LK.cs[2]);
  renderer.toneMappingExposure = (el > 0 ? lerp(0.6, 0.47, sstep(0, 14, el)) : lerp(0.6, 2.2, sstep(0, -10, el))) * LK.ex * lerp(1, ENV.adapt, 0.3) * (LOC.exposure || 1); U.uArtEx.value = renderer.toneMappingExposure;
  { const h = ENV.hour < 12 ? ENV.hour + 24 : ENV.hour, md = dirAzEl(SEA_BEARING + 150 + (h - 21.5) * 6, clamp(10 + (h - 21.5) * 6, 5, 40)); U.uMoonDir.value.copy(md); if (el < -2.5) sunLight.position.copy(md).multiplyScalar(80); }
  // lamps: deck downlights and LED strips first, then the lantern, then the marina and the village
  const S = ENV.sw, strF = (S.string ? 1 : 0) * sstep(5, 1, el), lamF = (S.lanterns ? 1 : 0) * ENV.lampF, barF = (S.barlamps ? 1 : 0) * sstep(1, -2, el), vilF = ENV.villageF; PC.F = { strF, lamF, barF, vilF };
  PC.lit.down.emissiveIntensity = 1.6 * strF; PC.lit.led.emissiveIntensity = 2.2 * strF; PC.lit.step.emissiveIntensity = 2.5 * barF; PC.lit.dock.emissiveIntensity = 2.6 * vilF; if (PC.lit.vil) PC.lit.vil.emissiveIntensity = 3.0 * vilF;
  PC.lit.salon.emissiveIntensity = lerp(0.3, 0.85, sstep(12, -2, el)); { const k = lerp(0.12, 0.55, sstep(10, -3, el)); PC.lit.inOak.emissiveIntensity = k; PC.lit.inCarpet.emissiveIntensity = k * 0.8; PC.lit.inCeil.emissiveIntensity = k * 1.2; } if (PC.vilU) PC.vilU.uVilN.value = vilF * 1.1;
}
// ---------- the water's reflections: a capture of the marina from the mirror point under the surface astern, refreshed as the light changes ----------
function pcWaterEnv(force) { if (!PC.water || !MATS.pcWater) return; const now = performance.now(), sd = SHU.uSunDir.value, F = PC.F || { vilF: 0, strF: 0 };
  const key = [sd.x.toFixed(2), sd.y.toFixed(2), F.vilF.toFixed(1), F.strF.toFixed(1), (ENV.lampF || 0).toFixed(1)].join(',');
  if (!force && (key === PC.envKey || (!SCENV.QA && now - (PC.envT || 0) < 3000))) return; PC.envKey = key; PC.envT = now;
  const Y = 2.4, sa = renderer.shadowMap.autoUpdate, hid = []; let rt;
  scene.traverse(o => { if (o !== scene && o.visible && (o === skyMesh || o === PC.water || o.isPoints || o.isLine || o.isSprite || (o.material && (Array.isArray(o.material) ? o.material.some(m => m.transparent) : (o.material.transparent || o.material.blending !== THREE.NormalBlending))))) { o.visible = false; hid.push(o); } });
  const envSky = skyScene.children[0]; envSky.renderOrder = -10; scene.add(envSky);
  try { scene.position.set(0, Y, 0); scene.updateMatrixWorld(true); SHU.uYOff.value = -Y; renderer.shadowMap.autoUpdate = false; rt = pmrem.fromScene(scene, 0, 0.1, 9000); }
  finally { skyScene.add(envSky); hid.forEach(o => o.visible = true); renderer.shadowMap.autoUpdate = sa; renderer.shadowMap.needsUpdate = true; scene.position.set(0, 0, 0); scene.updateMatrixWorld(true); SHU.uYOff.value = 0; }
  const m = MATS.pcWater, first = !m.envMap; m.envMap = rt.texture; if (first) m.needsUpdate = true; if (PC.envRT) PC.envRT.dispose(); PC.envRT = rt; }
// ---------- the water glints: the nearest lamps, re-picked a few times a second ----------
function pcGlints(dt) {
  PC.gT = (PC.gT || 0) - dt; if (PC.gT > 0 && PC.gList) { pcGlintFill(); return; } PC.gT = 0.3; const cp = camera.position, F = PC.F || { vilF: 0, strF: 0 }, L = [];
  for (const [x, y, z, i] of PC.wl) L.push({ x, y, z, w: 260, c: [1.0, 0.68, 0.36], i: i * F.vilF });
  for (const [x, y, z] of PC.boatWin) L.push({ x, y, z, w: 200, c: [1.0, 0.75, 0.45], i: 0.7 * F.vilF });
  for (const b of PC.beacons || []) L.push({ x: b.x, y: b.y, z: b.z, w: 220, c: b.c, i: 2.2 * b.on, b });
  for (const x of [-2.2, -0.6, 1.0]) L.push({ x, y: PC.DECK - 0.06, z: PC_Y.z0 - 0.02, w: 700, c: [1.0, 0.72, 0.42], i: 0.22 * F.strF });
  for (const L1 of L) L1.d = Math.hypot(L1.x - cp.x, L1.z - cp.z); PC.gList = L.filter(l => l.i > 0.01).sort((a, b) => a.d - b.d).slice(0, 20); pcGlintFill(); }
function pcGlintFill() { const LP = PC.wLP, LC = PC.wLC; let n = 0; for (const l of PC.gList) { const i = l.b ? 2.2 * l.b.on : l.i; LP[n].set(l.x, l.y, l.z, l.w); LC[n].set(l.c[0] * i, l.c[1] * i, l.c[2] * i); n++; } PC.wU.uNL.value = n; }
// ---------- motion: the yacht breathes on its lines, the neighbours rock on their own, the lines tighten and ease ----------
function pcRopes() {
  const o = PC_Y, ends = [[[pcHB(o, 5.0) - 0.03, pcSH(o, 5.0) + 0.05, 5.0], PC.cleats[0]], [[pcHB(o, 12.5) - 0.03, pcSH(o, 12.5) + 0.05, 12.5], PC.cleats[1]], [[pcHB(o, 20) - 0.03, pcSH(o, 20) + 0.05, 20], PC.cleats[2]]];
  for (const [a, b] of ends) { const seg = 30, rad = 6, n = (seg + 1) * (rad + 1), g = new THREE.BufferGeometry(), idx = [];
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const p = i * (rad + 1) + j, q = p + rad + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(idx);
    const m = new THREE.Mesh(g, MATS.pcRope); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; scene.add(m);
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b); PC.ropes.push({ g, aL: A.clone(), b: B, L0: A.distanceTo(B) * 1.035, L: A.distanceTo(B) * 1.035, seg, rad, ten: 0, A: new THREE.Vector3(), ph: rnd(0, 9) }); }
  pcRopeUpdate(); }
function pcRopeUpdate() { const up = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), Tn = new THREE.Vector3(), N = new THREE.Vector3(), Bn = new THREE.Vector3(), r = 0.013;
  for (const R of PC.ropes) { R.L = R.L0 * (1 + 0.014 * Math.sin(ENV.time * 0.42 + R.ph) + 0.006 * Math.sin(ENV.time * 1.1 + R.ph * 2)); R.A.copy(R.aL); PC.yIn.localToWorld(R.A); const S = R.A.distanceTo(R.b), sag = S < R.L ? Math.sqrt(3 * S * (R.L - S) / 8) : 0; R.tenNow = S / R.L;
    const pos = R.g.attributes.position.array, nor = R.g.attributes.normal.array, uv = R.g.attributes.uv.array, len = R.L;
    for (let i = 0; i <= R.seg; i++) { const t = i / R.seg; P.lerpVectors(R.A, R.b, t); P.y -= 4 * sag * t * (1 - t); Tn.subVectors(R.b, R.A); Tn.y += -4 * sag * (1 - 2 * t); Tn.normalize(); N.crossVectors(Tn, up).normalize(); Bn.crossVectors(N, Tn);
      for (let j = 0; j <= R.rad; j++) { const a = j / R.rad * TAU, ca = Math.cos(a), sa = Math.sin(a), k = i * (R.rad + 1) + j, nx = N.x * ca + Bn.x * sa, ny = N.y * ca + Bn.y * sa, nz = N.z * ca + Bn.z * sa;
        pos[k * 3] = P.x + nx * r; pos[k * 3 + 1] = P.y + ny * r; pos[k * 3 + 2] = P.z + nz * r; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz; uv[k * 2] = t * len / 0.1; uv[k * 2 + 1] = 0.12 + j / R.rad * 0.76; } }
    R.g.attributes.position.needsUpdate = true; R.g.attributes.normal.needsUpdate = true; R.g.attributes.uv.needsUpdate = true; R.g.computeBoundingSphere(); } }
function pcMotion(t) {
  const g = PC.yG; g.position.set(0.006 * Math.sin(t * 0.19 + 1.1), 0.011 * Math.sin(t * 0.83) + 0.005 * Math.sin(t * 1.37 + 1), 15 + 0.012 * Math.sin(t * 0.29));
  g.rotation.set(0.0008 * Math.sin(t * 0.47 + 2), 0.0005 * Math.sin(t * 0.21), 0.0026 * Math.sin(t * 0.61 + 0.5) + 0.001 * Math.sin(t * 1.13)); g.updateMatrixWorld(true);
  for (const b of PC.boats) { const k = t * b.f + b.ph; b.g.position.y = 0.014 * Math.sin(k * 1.6) + 0.006 * Math.sin(k * 2.7); b.g.rotation.z = b.roll * Math.sin(k) + b.roll * 0.4 * Math.sin(k * 2.3 + 1); b.g.rotation.x = 0.0008 * Math.sin(k * 0.8 + 2); }
  pcRopeUpdate(); }
// ---------- a tender crossing the basin now and then ----------
function pcTender() { const B = new Builder(), H = { z0: -2.6, L: 5.2, hb: 1.0, hbT: 0.95, sh0: 0.75, sh1: 0.95, kd: 0.4, rake: 0.3, tr: 0.7 };
  B.add(pcHullGeo(H), MATS.pcGel); B.add(pcPolyG(pcDeckOutline(H, 0.06), 0.55, 0.42, 1.6), MATS.pcDeck); B.add(pcCushG(0.9, 0.5, 0.6, 0.08), MATS.pcGelS, mtx(0, 0.8, 0.3)); B.add(pcCushG(1.5, 0.18, 0.9, 0.06), MATS.pcNavyC, mtx(0, 0.7, -1.4));
  const g = new THREE.Group(); B.build(g, 'tender'); g.visible = false; scene.add(g); PC.tender = { g, t: -1, next: 70 }; }
function pcTenderUpdate(dt) { const T = PC.tender; if (!T) return; if (T.t < 0) { T.next -= dt; if (T.next < 0) { T.t = 0; T.dir = Math.random() < 0.5 ? 1 : -1; T.z = rnd(-130, -70); T.g.visible = true; } return; }
  T.t += dt; const x = T.dir * (-280 + T.t * 6.5); T.g.position.set(x, 0.02 * Math.sin(T.t * 3), T.z); T.g.rotation.set(-0.03, T.dir > 0 ? PI / 2 : -PI / 2, 0.02 * Math.sin(T.t * 1.7));
  if (T.t * 6.5 > 620) { T.t = -1; T.next = rnd(120, 240); T.g.visible = false; } }
// ---------- per-frame life ----------
function pcUpdate(dt) {
  const t = ENV.time; PC.u.uGust.value = clamp(0.45 + 0.45 * Math.sin(t * 0.21) * Math.sin(t * 0.077 + 1.3) + 0.35 * Math.max(0, Math.sin(t * 0.53 + 2.0)) ** 6, 0, 1.2);
  pcMotion(t); pcTenderUpdate(dt);
  for (const b of PC.beacons || []) { const ph = (t + (b.c[0] > 0.5 ? 0 : 2)) % 4; b.on = ENV.villageF * (ph < 1.0 ? 1 : 0); b.m.emissiveIntensity = 4 * b.on; }
  if (PC.wU) pcGlints(dt); if (ENV.time > 0.5 || SCENV.QA) pcWaterEnv(false);
  if (PC.auto && !ENV.sunset && ENV.hour > 22.0) ENV.rate = 0;
}
// ---------- sound: water lapping at the hull, lines creaking, halyards tapping, a distant engine, gulls far off ----------
const PCS = {};
function pcSoundInit(c, loop) {
  const out = (pos, ref) => { const p = sndPanner(pos[0], pos[1], pos[2], ref); p.connect(SND.amb); return p; };
  PCS.lap = [[3.2, 0.2, 5.5], [-3.1, 0.2, 6.5], [0, 0.2, 2.4], [3.4, 0.2, 11]].map((pos, i) => { const s = loop(SND.noise), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420 + i * 90; bp.Q.value = 1.1;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; const g = c.createGain(); g.gain.value = 0; s.connect(bp); bp.connect(lp); lp.connect(g); g.connect(out(pos, 3)); return { g, bp, ph: i * 1.7 }; });
  { const s = loop(SND.pink), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; const g = c.createGain(); g.gain.value = 0; s.connect(lp); lp.connect(g); g.connect(out([0, 2, -90], 80)); PCS.hush = g; }
  { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 52; const o2 = c.createOscillator(); o2.type = 'square'; o2.frequency.value = 26.3; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180; const g = c.createGain(); g.gain.value = 0;
    o.connect(lp); o2.connect(lp); lp.connect(g); PCS.engP = out([-260, 1, -60], 120); g.connect(PCS.engP); o.start(); o2.start(); PCS.eng = { g, o }; }
  // faint music drifting across the water after sunset: soft seventh chords from somewhere on the village quay
  { const g = c.createGain(); g.gain.value = 0; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; g.connect(lp); lp.connect(out([-60, 3, -175], 60)); PCS.mus = { g, next: 0, i: 0 }; }
  PCS.next = { gull: 8, hal: 3, creak: 5, fender: 6 }; }
function pcSoundUpdate(t) { if (!PCS.lap) return; const T = ENV.time, gust = PC.u.uGust.value;
  PCS.lap.forEach((L, i) => { const k = 0.5 + 0.5 * Math.sin(T * (0.9 + i * 0.13) + L.ph) * Math.sin(T * 0.37 + i), slap = Math.pow(Math.max(0, Math.sin(T * (1.7 + i * 0.21) + L.ph * 2)), 6); L.g.gain.setTargetAtTime(0.05 * (0.35 + 0.65 * k) + 0.07 * slap, t, 0.08); L.bp.frequency.setTargetAtTime(380 + 260 * k + i * 60, t, 0.2); });
  PCS.hush.gain.setTargetAtTime(0.05, t, 1); SND.murmurBus.gain.setTargetAtTime(0.06 + 0.08 * ENV.lampF, t, 1);
  const e = 0.5 + 0.5 * Math.sin(T * 0.031); PCS.eng.g.gain.setTargetAtTime(0.018 * e * e, t, 2);
  const Tn = PC.tender; if (Tn && Tn.t >= 0) { sndSetPos(PCS.engP, Tn.g.position.x, 1, Tn.g.position.z); PCS.eng.g.gain.setTargetAtTime(0.06, t, 1); PCS.eng.o.frequency.setTargetAtTime(78, t, 1); } else { sndSetPos(PCS.engP, -260, 1, -60); PCS.eng.o.frequency.setTargetAtTime(52, t, 2); }
  PCS.mus.g.gain.setTargetAtTime(0.012 * sstep(1, -4, ENV.el), t, 2); }
function pcHalyard(t, x, y, z, n) { const c = SND.ctx, p = sndPanner(x, y, z, 10); p.connect(SND.amb);
  for (let i = 0; i < n; i++) { const t0 = t + i * rnd(0.18, 0.5), f = rnd(1900, 2600); for (const [m, a] of [[1, 1], [2.76, 0.35], [5.4, 0.15]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * m; const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.022 * a, t0 + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35 / m); o.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 0.4); } } }
function pcCreak(t, x, y, z) { const c = SND.ctx, p = sndPanner(x, y, z, 4); p.connect(SND.amb); const o = c.createOscillator(); o.type = 'sawtooth'; const f0 = rnd(140, 220); o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * rnd(1.3, 1.8), t + 0.35);
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 6; const g = c.createGain(); env(g, t, 0.06, 0.018, 0.45); o.connect(bp); bp.connect(g); g.connect(p); o.start(t); o.stop(t + 0.5); }
function pcThump(t, x, y, z) { const c = SND.ctx, p = sndPanner(x, y, z, 3); p.connect(SND.amb); const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(60, t + 0.18); const g = c.createGain(); env(g, t, 0.01, 0.05, 0.25); o.connect(g); g.connect(p); o.start(t); o.stop(t + 0.3); }
function pcGull(t, x, y, z) { const c = SND.ctx, p = sndPanner(x, y, z, 20); p.connect(SND.amb); const n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) { const t0 = t + i * rnd(0.32, 0.45), o = c.createOscillator(); o.type = 'sawtooth'; const f0 = rnd(1500, 1900); o.frequency.setValueAtTime(f0 * 0.75, t0); o.frequency.linearRampToValueAtTime(f0, t0 + 0.06); o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t0 + 0.3);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 2.5; const g = c.createGain(); env(g, t0, 0.03, 0.03, 0.3); o.connect(bp); bp.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 0.4); } }
function pcChord(t) { const c = SND.ctx, M = PCS.mus, prog = [[57, 60, 64, 67], [55, 59, 62, 65], [53, 57, 60, 64], [52, 55, 59, 62]], ch = prog[M.i++ % prog.length];
  for (const m of ch) for (const d of [-3, 3]) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); o.detune.value = d; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 1.5); g.gain.setValueAtTime(0.18, t + 6.5); g.gain.linearRampToValueAtTime(0, t + 8.5); o.connect(g); g.connect(M.g); o.start(t); o.stop(t + 8.6); } }
function pcSoundTick(t) { const N = PCS.next; if (!N) return; const T = ENV.time, gust = PC.u.uGust.value;
  if (T > N.gull && ENV.el > -3) { const a = rnd(-1.6, 1.6); pcGull(t + 0.05, Math.sin(a) * rnd(40, 110), rnd(15, 40), -Math.cos(a) * rnd(40, 120)); N.gull = T + rnd(25, 70); }
  if (T > N.hal && PC.masts && PC.masts.length) { const m = PC.masts[rndi(0, PC.masts.length - 1)]; pcHalyard(t + 0.05, m[0], m[1] * 0.5, m[2], rndi(2, 5)); N.hal = T + rnd(3, 11) / (0.5 + gust); }
  if (PC.ropes.length) { for (const R of PC.ropes) { if (R.tenNow > R.ten + 0.0004 && R.tenNow > 0.975 && T > N.creak) { pcCreak(t + 0.02, R.A.x, R.A.y, R.A.z); N.creak = T + rnd(4, 9); } R.ten = R.tenNow; } }
  if (T > N.fender) { pcThump(t + 0.02, 3.5, 0.6, rnd(6, 13)); N.fender = T + rnd(9, 22); }
  if (T > PCS.mus.next) { if (ENV.el < 1) pcChord(t + 0.1); PCS.mus.next = T + 8; } }
// ---------- viewpoints ----------
function pcSpots() { const D = PC.DECK; return [
  { id: 'pc-seat', name: 'Your seat on the aft deck', cap: 'Champagne on ice, olives and the lantern on the teak table, the marina and Porto Cervo straight ahead.', p: [-1.0, 8.25], y: D + 1.17, look: [-0.4, 1.4, -150], walk: [-0.15, 7.6], seat: true },
  { id: 'pc-stern', name: 'The stern', cap: 'Down on the swim platform, just above the water: reflections, ropes and the hulls rocking gently.', p: [-0.7, 3.25], y: PC.PLAT + 1.62, look: [-0.4, -0.6, -7] },
  { id: 'pc-pontoon', name: 'The pontoon', cap: 'On the pontoon beside the yacht, looking back at her lines in the evening light.', p: [4.45, -0.6], y: PC.PONT + 1.62, look: [0.2, 2.4, 9.5] },
  { id: 'pc-side', name: 'By the salon doors', cap: 'At the side-deck entrance beside the open salon doors, looking back across the seating to the marina.', p: [2.5, 9.7], y: D + 1.62, look: [-2.5, 1.4, -40] }]; }
function pcPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  g.fillStyle = '#21566e'; g.fillRect(0, 0, W, H); g.fillStyle = '#efece4'; g.beginPath(); const o = PC_Y; for (let i = 0; i <= 20; i++) { const z = o.z0 + i / 20 * (PLAN.z1 - o.z0); g.lineTo(...T(pcHB(o, z), z)); } for (let i = 20; i >= 0; i--) { const z = o.z0 + i / 20 * (PLAN.z1 - o.z0); g.lineTo(...T(-pcHB(o, z), z)); } g.fill();
  g.fillStyle = '#b98a55'; { const [a, b] = T(-2.9, 4.45); g.fillRect(a, b, 5.8 * PLAN.ppm, 5.5 * PLAN.ppm); } { const [a, b] = T(-3, 2.62); g.fillRect(a, b, 6 * PLAN.ppm, 1.83 * PLAN.ppm); } { const [a, b] = T(3.48, -2.6); g.fillStyle = '#8a6a4a'; g.fillRect(a, b, 1.8 * PLAN.ppm, (PLAN.z1 + 2.6) * PLAN.ppm); }
  PLAN.img = cv; return cv; }
// walkable: the aft deck, the starboard side deck to the salon doors, the stairs, the swim platform, the step across and the pontoon
function pcWalk(x, z) { const D = PC_Y; if (x > 3.55 && x < 5.2 && z > -2.35 && z < 12) return true; if (x > 2.9 && x <= 3.55 && z > 2.85 && z < 4.25) return true;
  if (z > 2.75 && z < 3.61 && x > -2.85 && x < 2.92) return true; if (z >= 3.61 && z < 4.4 && x > -2.85 && x < 1.86) return true; if (z >= 3.4 && z < 4.75 && x > 1.98 && x < 2.94) return true;
  if (z >= 4.55 && z < 9.9 && x > -2.85 && x < 2.85) return true; if (z >= 9.9 && z < 13.5 && x > 2.32 && x < pcHB(D, z) - 0.14) return true; return false; }
function pcSurf(x, z) { const D = PC.DECK, P = PC.PLAT, Q = PC.PONT; if (x >= 3.55) return z > -2.6 && z < 31 ? Q : 0; if (x > 2.92 && z > 2.8 && z < 4.3) return lerp(P, Q, clamp((x - 2.92) / 0.63, 0, 1));
  if (x > 1.96 && x < 2.96 && z > 3.4 && z < 4.75) return lerp(P, D, clamp((z - 3.4) / 1.35, 0, 1));
  if (z >= 4.45 && z < 26 && Math.abs(x) < pcHB(PC_Y, z) - 0.05) return D; if (z > 2.6 && z < 4.45 && Math.abs(x) < 3.0) return P; return 0; }
// ---------- no on-screen controls: a long press brings them back for a few seconds ----------
const PC_PTR = { x: 0, y: 0 };
function pcCleanUI() { document.body.classList.add('clean'); if (PC.cleanInit) return; PC.cleanInit = true; setTimeout(() => { if (document.body.classList.contains('clean')) toast('Tap the small button at the top right, or press and hold the view, to show the controls'); }, 1800); let t0 = 0, x0 = 0, y0 = 0, tm = null; const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => { t0 = performance.now(); x0 = PC_PTR.x = e.clientX; y0 = PC_PTR.y = e.clientY; clearTimeout(tm); PC.lp = false; tm = setTimeout(() => { if (Math.hypot(PC_PTR.x - x0, PC_PTR.y - y0) < 16) { PC.lp = true; pcToggleUI(); } }, 600); });
  cv.addEventListener('pointermove', e => { PC_PTR.x = e.clientX; PC_PTR.y = e.clientY; }); cv.addEventListener('pointerup', e => { clearTimeout(tm); if (!PC.lp && performance.now() - t0 > 700 && Math.hypot(e.clientX - x0, e.clientY - y0) < 12) pcToggleUI(); PC.lp = true; }); cv.addEventListener('pointercancel', () => clearTimeout(tm));
  cv.addEventListener('contextmenu', e => { e.preventDefault(); if (!PC.lp && Math.hypot(PC_PTR.x - x0, PC_PTR.y - y0) < 16) { PC.lp = true; clearTimeout(tm); pcToggleUI(); } });
  const ub = document.getElementById('uiBtn'); if (ub) ub.onclick = e => { e.stopPropagation(); pcToggleUI(); };
  addEventListener('keydown', e => { if (e.key === 'u' || e.key === 'U') pcToggleUI(); }); }
function pcToggleUI() { const b = document.body; if (b.classList.contains('clean')) { b.classList.remove('clean'); clearTimeout(PC.uiT); PC.uiT = setTimeout(() => { if (!document.querySelector('.sheet.open')) b.classList.add('clean'); }, 9000); } else b.classList.add('clean'); }
function pcAction(act) { if (act !== 'pcPour') return false; if (SND.on && SND.ctx) { const t = SND.ctx.currentTime; for (let i = 0; i < 2; i++) { const t0 = t + 0.05 + i * 0.09, c = SND.ctx, p = sndPanner(PC.flute[0], PC.top + 0.2, PC.flute[1], 2); p.connect(SND.amb);
      for (const [m, a] of [[1, 1], [2.32, 0.4], [4.25, 0.2]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = 2650 * m; const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.05 * a, t0 + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.9 / m); o.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 1); } } }
  toast('Cin cin'); return true; }
defineLoc({
  id: 'portocervo', name: 'Porto Cervo, Sardinia', short: 'A private yacht in the marina', brand: 'Porto Cervo', title: 'Porto Cervo · Costa Smeralda',
  blurb: 'The aft deck of a private yacht in Porto Cervo marina: champagne on ice, polished teak, still water and the sky turning gold, pink and deep blue.',
  lat: 41.135, lon: 9.535, tz: 2, bearing: 210, doy: 228, startHour: 17.5, weather: 'clear', exposure: 1.0, morningHour: 9.5,
  site: { x0: -6, z0: -4, x1: 9, z1: 16 }, nav: { x0: -3.5, z0: -3, nx: 40, nz: 72 }, plan: { x0: -6, z0: -4, x1: 8, z1: 16 },
  spotIds: ['pc-seat', 'pc-stern', 'pc-pontoon', 'pc-side'], surfaceY: (x, z) => pcSurf(x, z), walkable: (x, z) => pcWalk(x, z),
  stages: [['Unpacking the photo textures', 4, () => pcTexLoad()],
    ['Polishing the teak', 6, () => { genWaterNormal(); genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); genRattan(); makeMaterials(); pcMats(); pcMats2(); physSkyInit(); }],
    ['Mooring the yacht', 10, () => { buildPcYacht(); buildPcTable(); buildPcPontoon(); }],
    ['Filling the marina', 8, () => { buildPcWater(); buildPcBoats(); buildPcBeacons(); pcRopes(); pcTender(); }],
    ['Building Porto Cervo', 12, () => { buildPcTerrain(); buildPcVillage(); buildPcTrees(); buildPcClouds(); }]],
  afterMerge: () => { SCENV.ok = true; SCENV.key = ''; }, update: dt => pcUpdate(dt), spots: () => pcSpots(), action: act => pcAction(act),
  seats: () => [{ id: 'main', label: 'Your seat on the aft deck', spot: 'pc-seat' }],
  start: () => { camera.far = 50000; camera.updateProjectionMatrix(); setMode('walk'); WALK.x = -0.15; WALK.z = 7.6; WALK.y = PC.DECK + 1.6; WALK.yaw = 0; WALK.pitch = 0; WALK.seat = null; TOUR.i = 0; PC.auto = true; pcCleanUI();
    if (!SCENV.QA) { sitAt(pcSpots()[0]); ENV.sunset = null; ENV.hour = 17.5; ENV.rate = 0.005; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: '', groupNames: { string: 'Deck lights', lanterns: 'Lantern', barlamps: 'Step lights' },
  sunsetLede: 'Sit on the aft deck with a cold glass and watch the marina turn gold, then pink, then deep blue.', music: 'none', ambience: 'portocervo', quiet: true,
  soundInit: (c, loop) => pcSoundInit(c, loop), soundUpdate: t => pcSoundUpdate(t), soundTick: t => pcSoundTick(t),
  murmurPos: () => [-24, 3, 12], clinkSpots: () => [[-24, 2, 12]],
  plights: [['pcCeilA', 5.5, 0, 0.45, 0xffd6a4], ['pcCeilB', 5.5, 0, 0.45, 0xffd6a4], ['pcLantern', 2.2, 1, 0.12], ['pcDock', 6, 2, 0.5, 0xffd7a0]],
  envPost: (el, sd, dt) => pcEnvPost(el, sd, dt), qaKeys: [['aft deck', [0.6, 7.6]], ['stern', [-0.6, 3.3]], ['pontoon', [4.4, 2]], ['side deck', [2.55, 11]]], qaWalk: [0.6, 7.6],
  rainCover: () => [-3, 6.5, 3, 10.2, 3.55], planImage: () => pcPlanImage(), recenterYaw: 0, shadowR: 12, lightsEl: 0
});
