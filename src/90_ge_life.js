// ===================== 90 LA SUITE GUSTAVE EIFFEL: LIFE (a late-May evening, the tower's lights, the bateaux-mouches, sound, viewpoints, defineLoc) =====================
// 28 May (doy 148), lat 48.864, lon 2.293, tz 2: the sun sets about 21:43 behind La Défense (bearing ~303). The tower's amber lighting comes on
// at nightfall, its beacon sweeps from the top, and for five minutes on every hour after dark it sparkles (22:00, 23:00). Tap the tower to
// make it sparkle now (after dark).
const GE_LOOK = [
  { el: 30, Kn: 0.3, Ti: 0, ex: 0.95, am: 1.0, Gc: 2.5, Bw: 0.09, Zr: 0.5, Up: 0, gain: [1.04, 1.0, 0.95], lift: [0.008, 0.006, 0.002], gam: [1, 1, 1], sat: 1.1, con: 1.04, k: 0.45, A: '#e6e4dc', B: '#c4d6ea', C: '#9ec0e8', D: '#6c9ede' },
  { el: 10, Kn: 0.3, Ti: 0.03, ex: 1.0, am: 1.05, Gc: 3.5, Bw: 0.09, Zr: 0.5, Up: 0.1, gain: [1.04, 1.0, 0.95], lift: [0.008, 0.006, 0.006], gam: [1, 1, 1], sat: 1.14, con: 1.05, k: 0.6, A: '#f0d8b8', B: '#cad8e8', C: '#b0c8e6', D: '#90b2de' },
  { el: 3, Kn: 0.2, Ti: 0.12, ex: 1.15, am: 1.2, Gc: 5.0, Bw: 0.09, Zr: 0.55, Up: 0.4, gain: [1.07, 0.99, 0.9], lift: [0.014, 0.006, 0.014], gam: [1, 1, 1], sat: 1.18, con: 1.06, k: 0.82, A: '#f6a860', B: '#c8b4c8', C: '#c4bcd4', D: '#8ea6d4' },
  { el: 0, Kn: 0.18, Ti: 0.2, ex: 1.28, am: 1.4, Gc: 6.5, Bw: 0.08, Zr: 0.6, Up: 0.65, gain: [1.06, 0.98, 0.9], lift: [0.024, 0.006, 0.028], gam: [1, 1, 1], sat: 1.18, con: 1.06, k: 0.9, A: '#f48a48', B: '#c890b0', C: '#e8a090', D: '#a8a0c8' },
  { el: -3, Kn: 0.24, Ti: 0.15, ex: 1.22, am: 1.5, Gc: 3.0, Bw: 0.06, Zr: 0.42, Up: 0.25, gain: [1.03, 0.98, 0.99], lift: [0.012, 0.008, 0.042], gam: [1, 1, 1], sat: 1.16, con: 1.05, k: 0.9, A: '#e88a60', B: '#6a70b0', C: '#5878c0', D: '#2a58b0' },
  { el: -7, Kn: 0.35, Ti: 0, ex: 1.12, am: 1.5, Gc: 0.6, Bw: 0.05, Zr: 0.36, Up: 0.1, gain: [1.0, 0.99, 1.0], lift: [0.008, 0.01, 0.045], gam: [1, 1, 1], sat: 1.12, con: 1.05, k: 0.9, A: '#b06a68', B: '#28468e', C: '#22488e', D: '#143a8a' },
  { el: -13, Kn: 0.35, Ti: 0, ex: 1.15, am: 1.7, Gc: 0, Bw: 0.03, Zr: 0.4, Up: 0, gain: [1.0, 0.99, 1.0], lift: [0.01, 0.01, 0.03], gam: [1, 1, 1], sat: 1.08, con: 1.08, k: 0.85, A: '#5a4440', B: '#1c2642', C: '#16264e', D: '#0a1430' }];
const geLin = h => { const c = new THREE.Color(h); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; };
for (const L of GE_LOOK) for (const k of ['A', 'B', 'C', 'D']) if (typeof L[k] === 'string') L[k] = geLin(L[k]);
function geLookAt(el) { const K = GE_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const mix = (x, y) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f, o = {}; for (const k in a) o[k] = mix(a[k], b[k]); return o; }
// the art sky in JS (copied from the riad), for the haze colours at the horizon
function geArtSkyJS(v, pc, L, sd) { if (L.k < 0.001) return pc; const vy = Math.max(v[1], 0), hl = Math.hypot(v[0], v[2]) || 1, sl = Math.hypot(sd.x, sd.z) || 1, tw = clamp(((v[0] * sd.x + v[2] * sd.z) / (hl * sl)) * 0.5 + 0.5, 0, 1);
  const hz = [0, 1, 2].map(c => L.B[c] + (L.A[c] - L.B[c]) * Math.pow(tw, 1.5)), w = clamp(vy / Math.max(L.Bw * 4, 0.05), 0, 1), out = [0, 1, 2].map(c => hz[c] + (L.C[c] - hz[c]) * w);
  return [0, 1, 2].map(c => pc[c] + (out[c] * 1.0 - pc[c]) * L.k); }
// ---------- light through the evening ----------
function geEnvPost(el, sd, dt) {
  physSkyUpdate(); const s = [sd.x, sd.y, sd.z], turb = PSKY.turb;
  { const base = PSKY.u && PSKY.u.uScale.value === 1 ? 1 : 8; SHU.uPhys.value = base * 1.15; }
  const T = physSunJS(s, turb), sunI = 3.0, up = sstep(-1.2, 0.6, el);
  SHU.uSunCol.value.setRGB(T[0] * sunI * up, T[1] * sunI * up, T[2] * sunI * up);
  if (el > -2.5) { const m = Math.max(T[0], T[1], T[2], 1e-4); sunLight.color.setRGB(T[0] / m, T[1] / m, T[2] / m); sunLight.intensity = 2.6 * up * Math.min(1, m * 1.15) * (1 - 0.78 * ENV.dark); }
  const zen = physSkyJS([0, 1, 0], s, turb), ring = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * TAU, e = 0.42; return physSkyJS([Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], s, turb); });
  const avg = [0, 1, 2].map(c => (zen[c] * 2 + ring.reduce((t, r) => t + r[c], 0)) / 8), night = sstep(-4, -14, el);
  // Paris never goes quite dark: a warm city glow lifts the night ambient
  hemi.color.setRGB(avg[0] * 0.85 + 0.012 * night, avg[1] * 0.85 + 0.011 * night, avg[2] * 0.85 + 0.016 * night);
  hemi.groundColor.setRGB(avg[0] * 0.62 + T[0] * 0.22 * up + 0.014 * night, avg[1] * 0.5 + T[1] * 0.16 * up + 0.01 * night, avg[2] * 0.42 + T[2] * 0.12 * up + 0.007 * night);
  const LK = GE.look = geLookAt(el), U = SHU; { const tw = sstep(-1.5, -6, el) * (1 - 0.35 * sstep(-9, -15, el)), hl = (hemi.color.r + hemi.color.g + hemi.color.b) / 3; hemi.color.lerp(new THREE.Color(hl, hl, hl), 0.3 * tw); hemi.intensity = LK.am * (1 + 2.4 * tw); }
  U.uAmbCol.value.setRGB(hemi.color.r * 0.9 * hemi.intensity, hemi.color.g * 0.9 * hemi.intensity, hemi.color.b * 0.9 * hemi.intensity);
  U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con; if (U.uGradeN) U.uGradeN.value = 0;
  U.uArtK.value = LK.k; U.uArtA.value.setRGB(...LK.A); U.uArtB.value.setRGB(...LK.B); U.uArtC.value.setRGB(...LK.C); U.uArtD.value.setRGB(...LK.D); U.uArtLb.value = 0.1; U.uArtGc.value = LK.Gc; U.uArtBw.value = LK.Bw; U.uArtZr.value = LK.Zr; U.uArtUp.value = LK.Up; U.uArtTi.value = LK.Ti; U.uArtKn.value = LK.Kn; U.uSunR.value = 0.0085; U.uSunGl.value = 0.22 * sstep(14, 2, el);
  const hs = Math.hypot(sd.x, sd.z) || 1, hx = sd.x / hs, hz = sd.z / hs, ce = Math.cos(1.5 * DEG), se = Math.sin(1.5 * DEG);
  const hA = geArtSkyJS([-hx * ce, se, -hz * ce], physSkyJS([-hx * ce, se, -hz * ce], s, turb), LK, sd), hT = geArtSkyJS([hx * ce, se, hz * ce], physSkyJS([hx * ce, se, hz * ce], s, turb), LK, sd);
  U.uHazeCol.value.setRGB(hA[0] + 0.006 * night, hA[1] + 0.005 * night, hA[2] + 0.006 * night); U.uHazeSun.value.setRGB(hT[0], hT[1], hT[2]); U.uHazeSunAmt.value = 1; U.uHazeDen.value = 0.00026 * (1 + ENV.dark * 1.5); U.uHazeY0.value = -40; U.uHazeK.value = 1 / 900; U.uHazeInt.value = 1;
  // inside, the eye opens up a little by day (the rooms are darker than the terrace)
  const cp = camera.position, inK = cp.z > 0.05 && cp.x < GE.L.x1 && cp.x > GE.B.x0 && cp.y < 3.2 ? 1 : 0, snap = (typeof QA_STATE !== 'undefined' && QA_STATE.freeze) || !!SCENV.QA; GE.inK = snap || GE.inK === undefined ? inK : GE.inK + (inK - GE.inK) * Math.min(1, dt * 1.5);
  renderer.toneMappingExposure = (el > 0 ? lerp(0.6, 0.47, sstep(0, 14, el)) : lerp(0.6, 2.0, sstep(0, -10, el))) * LK.ex * lerp(1, 1.55, GE.inK * sstep(-6, 2, el)) * lerp(1, ENV.adapt, 0.3) * (LOC.exposure || 1); U.uArtEx.value = renderer.toneMappingExposure;
  { const h = ENV.hour < 12 ? ENV.hour + 24 : ENV.hour, md = dirAzEl(140 + (h - 22) * 12, clamp(14 + (h - 22) * 5, 6, 35)); U.uMoonDir.value.copy(md); if (el < -2.5) { sunLight.position.copy(md).multiplyScalar(80); sunLight.color.setRGB(0.62, 0.7, 1.0); sunLight.intensity = 0.12 * night; } }
  // the suite's lights
  const S = ENV.sw, dark = clamp(1 - sstep(-3, 7, el), 0, 1), fl = 0.9 + 0.1 * Math.sin(ENV.time * 11.3) * Math.sin(ENV.time * 6.1 + 1.0);
  const chand = (S.string ? 1 : 0) * dark, lamps = (S.lanterns !== false ? 1 : 0) * (0.35 + 0.65 * dark), bed = (S.barlamps !== false ? 1 : 0) * (0.35 + 0.65 * dark), terr = sstep(3, -2, el);
  U.uLightOn.value.set(chand * 0.7, lamps * 0.55, terr * 0.8, bed * 0.55); U.uPT0.value.setRGB(1.0, 0.88, 0.72); U.uPT1.value.setRGB(1.0, 0.84, 0.66); U.uPT2.value.setRGB(1.0, 0.76, 0.5); U.uPT3.value.setRGB(1.0, 0.84, 0.66);
  HALO_GRP.value.set(chand * 0.45, lamps * 0.8 * (0.8 + 0.2 * fl), terr * 0.9, bed * 0.85);
  for (const P of PLIGHTS) { const on = P.k === 'geBathL' ? (S.string ? 1 : 0) * 0.8 + 0.2 : P.k === 'geChand' ? chand : P.k === 'geTerr' ? terr * fl : P.grp === 1 ? lamps : bed; P.L.intensity = on * P.mult; }
  const M = MATS; if (M.geShade) M.geShade.emissiveIntensity = 0.04 + Math.max(lamps, bed) * 0.75; if (M.geBulb) M.geBulb.emissiveIntensity = 0.2 + 2.0 * Math.max(chand, lamps * 0.6);
  if (M.geCrysH) M.geCrysH.emissiveIntensity = 0.04 + 0.5 * chand; if (M.geFlame) M.geFlame.emissiveIntensity = 3.0 * fl; if (M.geWax) M.geWax.emissiveIntensity = 0.1 + 0.2 * dark;
  if (M.geTerrL) M.geTerrL.emissiveIntensity = 0.1 + 2.0 * terr * fl; if (M.geLampG) M.geLampG.emissiveIntensity = 2.2 * terr; if (M.geVoile) M.geVoile.emissiveIntensity = 0.18 * sstep(-4, 6, el);
  if (M.geTv) M.geTv.emissiveIntensity = GE.tvOn ? 0.9 : 0;
  if (GE.dayL) GE.dayL.intensity = 0.8 * sstep(-5, 8, el); if (GE.dayB) GE.dayB.intensity = 0.62 * sstep(-5, 8, el);
  // the city: lit windows from dusk, the bands darkening to blue then night with their own scatter of windows, the Invalides' dome floodlit
  const day = sstep(-1, 6, el), blue = sstep(1, -4, el) * (1 - sstep(-6, -12, el)), nk = sstep(-6, -13, el);
  GE.winU.value = sstep(-1, -7, el); if (GE.domeM) GE.domeM.emissiveIntensity = 0.45 * sstep(-1, -5, el); if (M.geBoatC) M.geBoatC.emissiveIntensity = 0.9 * sstep(0, -4, el);
  const warm = sstep(12, 1, el) * (1 - blue), kA = [(1 - blue) * (1 - nk) * lerp(1.0, 1.04, warm) + 0.2 * blue + 0.035 * nk, (1 - blue) * (1 - nk) * lerp(0.98, 0.86, warm) + 0.22 * blue + 0.04 * nk, (1 - blue) * (1 - nk) * lerp(0.98, 0.72, warm) + 0.34 * blue + 0.065 * nk];
  for (const b of GE.bands || []) { b.U.uK.value.set(...kA); b.U.uLights.value = 2.6 * sstep(-1.5, -7, el); }
  // the tower: amber from nightfall, the beacon, the sparkle on the hour (or when tapped)
  if (GE.eif) { const gold = sstep(-1.0, -3.2, el), hr = ENV.hour, fr = hr - Math.floor(hr), auto = el < -2.2 && hr > 20.5 && fr < 5 / 60 ? 1 : 0, want = Math.max(auto, GE.sparkT > 0 && el < -1 ? 1 : 0);
    GE.spark = snap ? want : (GE.spark || 0) + (want - (GE.spark || 0)) * Math.min(1, dt * 1.5); GE.eif.U.gold.value = gold * 1.0; GE.eif.U.spark.value = GE.spark; GE.eif.U.beam.value = sstep(-2, -5.5, el); GE.goldW.value = gold; }
}
// ---------- per frame: the tower's beacon and glow, the boats, the bathroom mirror, holding the night ----------
function geAfterMerge() {
  SCENV.ok = true; SCENV.key = '';
  GE.dayL = new THREE.PointLight(0xf2f2f4, 0, 9, 1.4); GE.dayL.position.set(2.8, 2.3, 1.6); scene.add(GE.dayL); GE.dayB = new THREE.PointLight(0xf2f2f4, 0, 7, 1.4); GE.dayB.position.set(-2.8, 2.3, 1.4); scene.add(GE.dayB);
  GE.mir = kitMirror(scene.getObjectByName('static:geMirrorB'), [-4.6, 1.6, 5.65], { far: 12, every: 10, res: 320 }); if (GE.mir) GE.mir.update(true);
  hitBox('The Eiffel Tower', GE.TWR.x, 120, GE.TWR.z, 140, 300, 140, 'geSparkle'); hitBox('TV', -5.38, 1.75, 5.65, 0.1, 0.5, 0.7, 'geTv'); if (GE.fire) hitBox('The fire', 0.2, 0.4, 2.35, 0.4, 0.8, 1.1, 'geFire');
  geBoats(); GE.ready = true; }
function geBoats() {
  GE.boats = []; const M = MATS; if (!M.geBoatC) return;
  const hullM = stdMat('geHull', { color: 0xeeeeea, roughness: 0.4, tile: 1, envMapIntensity: 0.1 }, { noWet: true, key: 'geo' }), topM = stdMat('geBoatTop', { color: 0x2a3438, roughness: 0.15, tile: 1, envMapIntensity: 0.2, emissive: col(0xffd8a0), emissiveIntensity: 0 }, { noWet: true, key: 'geo' }); GE.boatTop = topM;
  for (const [u0, s, dir, L] of [[-500, 22, 1, 46], [300, -24, -1, 42], [-1200, 26, 1, 40]]) {
    const g = new THREE.Group(), B = new Builder(), W = 6.2; geBox(-L / 2, L / 2, -0.8, 1.0, -W / 2, W / 2, hullM, B); geBox(-L / 2 + 3, L / 2 - 4, 1.0, 3.0, -W / 2 + 0.3, W / 2 - 0.3, topM, B);
    for (const sd of [-1, 1]) { const pg = planeUV(L, L * 247 / 768 * 0.5 / 0.506, [0.01, 0.494, 0.996, 1.0]); B.add(pg, M.geBoatC, mtx(0, 1.2, sd * (W / 2 + 0.02), 0, sd > 0 ? 0 : PI, 0)); }
    B.build(g, 'geBoat'); g.traverse(o => { if (o.isMesh) o.userData.noEnv = true; }); scene.add(g); GE.boats.push({ g, u: u0, s, dir, v: 3.6 + Math.random() * 0.8 }); }
}
function geUpdate(dt) {
  if (GE.eif) GE.eif.update(dt); if (GE.sparkT > 0) GE.sparkT -= dt; if (GE.fire) GE.fire.update(dt);
  for (const b of GE.boats || []) { b.u += b.dir * b.v * dt; if (b.u > 1600) b.u = -1600; if (b.u < -1600) b.u = 1600; const [x, z] = geP(b.u, b.s); b.g.position.set(x, GE.WY + 0.05, z); b.g.rotation.y = Math.atan2(GER.tz, GER.tx) * -1 + (b.dir > 0 ? 0 : PI); }
  if (GE.boatTop) GE.boatTop.emissiveIntensity = 0.9 * sstep(1, -4, ENV.el);
  { const cp = camera.position; if (GE.mir && cp.x < -3.5 && cp.x > -5.5 && cp.z > 4.5 && cp.z < 7.7) GE.mir.update(); }
  if (GE.auto && !ENV.sunset && ENV.hour > 23.25) ENV.rate = 0;
}
// ---------- sound: Paris on a May evening from the sixth floor; swifts, the river, the bell of Saint-Pierre-de-Chaillot, the crowd at the sparkle ----------
const GES = {};
function geSoundInit(c, loop) {
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 12000; const g = c.createGain(); g.gain.value = 1; lp.connect(g); g.connect(SND.amb); GES.bus = lp; GES.busG = g; GES.c = c;
  const out = (pos, ref) => { const p = sndPanner(pos[0], pos[1], pos[2], ref); p.connect(GES.bus); return p; }; GES.out = out;
  { const s = loop(SND.pink), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(gg); gg.connect(out([10, -30, -200], 40)); GES.hum = gg; }
  { const s = loop(SND.noise), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 0.5; const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(gg); gg.connect(out([7, 2, -2], 6)); GES.breeze = gg; GES.bf = f; }
  { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 52; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 140; const gg = c.createGain(); gg.gain.value = 0; o.connect(f); f.connect(gg); GES.engP = sndPanner(0, -43, -250, 30); gg.connect(GES.engP); GES.engP.connect(GES.bus); o.start(); GES.eng = gg; }
  // the fire: a low roar and pops, close to the chimneypiece only
  if (GE.fire) { const fp = GE.fire.at, s = loop(SND.pink), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 280; const gg = c.createGain(); gg.gain.value = 0.05; s.connect(f); f.connect(gg); GES.fireP = out([fp[0], fp[1] + 0.3, fp[2]], 1.0); gg.connect(GES.fireP); }
  GES.next = { swift: c.currentTime + rnd(3, 8), horn: c.currentTime + rnd(60, 150), pop: c.currentTime + 1 }; GES.lastHr = Math.floor(ENV.hour); GES.sparkOn = false;
}
function geSwift(t) { const c = GES.c, n = 2 + Math.floor(Math.random() * 4), a = Math.random() * TAU, r = 20 + Math.random() * 60, p = GES.out([7 + Math.cos(a) * r, 25 + Math.random() * 30, -10 + Math.sin(a) * r], 12);
  for (let k = 0; k < n; k++) { const t0 = t + k * (0.25 + Math.random() * 0.3), d = 0.18 + Math.random() * 0.3, o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(4200 + Math.random() * 1500, t0); o.frequency.linearRampToValueAtTime(5200 + Math.random() * 1800, t0 + d);
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 38 + Math.random() * 20; lg.gain.value = 900; lfo.connect(lg); lg.connect(o.frequency); const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.006, t0 + 0.03); g.gain.exponentialRampToValueAtTime(0.0003, t0 + d);
    o.connect(g); g.connect(p); o.start(t0); o.stop(t0 + d + 0.05); lfo.start(t0); lfo.stop(t0 + d + 0.05); } }
function geBell(t, n) { const c = GES.c, p = GES.out([-260, 10, 80], 60); for (let k = 0; k < n; k++) { const t0 = t + k * 2.3; for (const [m, a, d] of [[1, 0.03, 3.5], [2.0, 0.014, 2.4], [2.42, 0.012, 2.0], [3.0, 0.008, 1.6], [4.2, 0.005, 1.1]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = 196 * m; const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(a, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0002, t0 + d); o.connect(g); g.connect(p); o.start(t0); o.stop(t0 + d + 0.1); } } }
function geCrowd(t) { const c = GES.c, s = c.createBufferSource(); s.buffer = SND.noise; s.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 850; f.Q.value = 0.8; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 1.6); g.gain.exponentialRampToValueAtTime(0.002, t + 9); s.connect(f); f.connect(g); g.connect(GES.out([300, -20, -250], 60)); s.start(t); s.stop(t + 9.5); }
function geHorn(t) { const c = GES.c, b = (GE.boats || [])[0]; if (!b) return; const p = GES.out([b.g.position.x, -40, b.g.position.z], 40); for (const f0 of [146.8, 185]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f0; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.01, t + 0.15); g.gain.setValueAtTime(0.01, t + 1.4); g.gain.linearRampToValueAtTime(0, t + 1.8); o.connect(lp); lp.connect(g); g.connect(p); o.start(t); o.stop(t + 1.9); } }
function geSoundUpdate(t) { if (!GES.hum) return; const cp = camera.position, inside = cp.z > 0.05 && cp.x < GE.L.x1 && cp.x > GE.B.x0 ? 1 : 0, bath = cp.x < -3.5 && cp.z > 4.5 ? 1 : 0, day = sstep(-6, 6, ENV.el);
  if (SND.murmurBus) SND.murmurBus.gain.setTargetAtTime(0, t, 0.4);
  GES.bus.frequency.setTargetAtTime(inside ? (bath ? 500 : 1500) : 12000, t, 0.3); GES.busG.gain.setTargetAtTime(inside ? (bath ? 0.35 : 0.7) : 1, t, 0.3);
  GES.hum.gain.setTargetAtTime(0.06 * (0.6 + 0.4 * day), t, 1); GES.breeze.gain.setTargetAtTime(0.012 * (0.7 + 0.3 * Math.sin(t * 0.13)), t, 1.5); GES.bf.frequency.setTargetAtTime(600 + 250 * Math.sin(t * 0.21), t, 1);
  let near = null, dmin = 1e9; for (const b of GE.boats || []) { const d = Math.hypot(b.g.position.x - cp.x, b.g.position.z - cp.z); if (d < dmin) { dmin = d; near = b; } }
  if (near && GES.engP.positionX) { GES.engP.positionX.setTargetAtTime(near.g.position.x, t, 0.5); GES.engP.positionZ.setTargetAtTime(near.g.position.z, t, 0.5); } GES.eng.gain.setTargetAtTime(near ? 0.035 * clamp(1 - (dmin - 200) / 600, 0, 1) : 0, t, 1); }
// a log crackling in the fire
function geFirePop(t) { const c = SND.ctx, b = c.createBufferSource(); b.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = rnd(1400, 4200); bp.Q.value = 1.4; const g = c.createGain(); env(g, t, 0.001, rnd(0.02, 0.06), rnd(0.03, 0.1)); b.connect(bp); bp.connect(g); g.connect(GES.fireP); b.start(t, rnd(0, 2)); b.stop(t + 0.15); }
function geSoundTick(t) { const N = GES.next; if (!N) return; const el = ENV.el;
  if (t > N.swift) { if (el > -4 && el < 12) geSwift(t + 0.05); N.swift = t + rnd(2.5, 9) * (el > -2 ? 1 : 2.5); }
  if (t > N.horn) { geHorn(t + 0.05); N.horn = t + rnd(120, 300); }
  if (GES.fireP && t > N.pop) { geFirePop(t + 0.02); N.pop = t + rnd(0.12, 1.4); }
  const hr = Math.floor(ENV.hour); if (hr !== GES.lastHr) { if (ENV.rate > 0 && hr > GES.lastHr) geBell(t + 0.3, ((hr + 11) % 12) + 1); GES.lastHr = hr; }
  const on = GE.spark > 0.5; if (on && !GES.sparkOn) geCrowd(t + 0.4); GES.sparkOn = on; }
// ---------- taps ----------
function geAction(act) {
  if (act === 'geSparkle') { if (ENV.el < -1) { GE.sparkT = 300; toast('The tower sparkles for five minutes'); } else toast('The tower sparkles on the hour after dark: tap it then, or pick "The sparkle" in Time'); if (typeof xrPanelDirty === 'function') xrPanelDirty(); return true; }
  if (act === 'geFire') { if (GE.fire) GE.fire.kick(0.9, 6); if (SND.ctx && GES.fireP) for (let k = 0; k < 4; k++) geFirePop(SND.ctx.currentTime + 0.05 + k * rnd(0.05, 0.2)); return true; }
  if (act === 'geTv') { GE.tvOn = !GE.tvOn; toast(GE.tvOn ? 'The mirror TV on' : 'The mirror TV off'); return true; }
  return false; }
// ---------- viewpoints ----------
function geSpots() { const [tx, tz] = GE.seatT; return [
  { id: 'ge-living', name: 'The salon', cap: 'Ecru, gold and white: the chinoiserie panel over the sofa, the marble chimneypiece, and the tower through the open French doors.', p: [3.3, 2.4], look: [2.2, 6, -120] },
  { id: 'ge-terrace', name: 'The table on the terrace', cap: 'Your table for two at the corner of the terrace, champagne poured, the tower straight ahead across the Seine.', p: [tx, tz], y: 1.11, look: [0, 34, -612], walk: [tx - 0.05, tz + 0.6], seat: true },
  { id: 'ge-corner', name: 'The corner of the terrace', cap: 'At the railing: the Seine below, Pont d\'Iéna leading to the tower, the Trocadéro on the right.', p: [8.22, -2.5], look: [60, -30, -280] },
  { id: 'ge-lounger', name: 'The terrace sofa', cap: 'On the iron sofa at the end of the west terrace, mint check cushions, the tower straight ahead past the breakfast table.', p: [7.0, 3.86], y: 1.1, look: [0, 40, -612], walk: [6.55, 2.2], seat: true },
  { id: 'ge-sofa', name: 'The sofa', cap: 'Sunk into the champagne velvet, the tower framed in the open French door.', p: [GE.seatS[0], 5.28], y: 1.25, look: [3.95, 22, -612], walk: [GE.seatS[0], 4.62], seat: true },
  { id: 'ge-bed', name: 'Sitting up in bed', cap: 'Propped on the pillows under the damask headboard: the tower in the French window at the foot of the bed.', p: [GE.seatBed[0], 3.62], y: 1.4, look: [-2.8, 30, -612], walk: [-1.35, 3.3], seat: true },
  { id: 'ge-bath', name: 'The bathroom', cap: 'Calacatta marble, a deep soaking tub, the double vanity and the TV hidden in the mirror.', p: [-4.65, 4.95], look: [-4.4, 0.9, 7.4] }]; }
function geWalk(x, z) { const R = (x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1, T = GE.TER;
  return R(0.12, 5.48, 0.12, 5.68) || R(0.12, 1.88, 5.6, 7.45) || R(-0.35, 0.25, 4.82, 5.68) || R(-3.28, -0.32, 4.72, 5.88) || R(-5.28, -0.32, 0.12, 4.28) || R(GE.bedDoor[0] + 0.12, GE.bedDoor[1] - 0.12, 4.2, 4.8) || R(-0.35, 0.25, GE.enf[0] + 0.12, GE.enf[1] - 0.12) || R(-5.12, -4.53, 4.2, 4.8) || R(-5.28, -3.72, 4.72, 7.48)
    || R(T.x0 + 0.12, T.x1 - 0.3, T.z0 + 0.35, T.zS - 0.08) || R(T.xW + 0.08, T.x1 - 0.3, T.zS - 0.3, T.z1 - 0.12)
    || GE.doorsS.some(d => R(d[0] + 0.1, d[1] - 0.1, -0.6, 0.2)) || R(5.4, 6.2, GE.doorW[0] + 0.1, GE.doorW[1] - 0.1); }
function gePlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  const R = (x0, z0, x1, z1, c) => { const [a, b] = T(x0, z0); g.fillStyle = c; g.fillRect(a, b, (x1 - x0) * PLAN.ppm, (z1 - z0) * PLAN.ppm); };
  g.fillStyle = '#e8eef2'; g.fillRect(0, 0, W, H); R(-0.6, -3.1, 8.7, -0.5, '#b88a5a'); R(6.1, -0.5, 8.7, 4.4, '#b88a5a'); R(0, 0, 5.6, 5.8, '#d8b888'); R(-5.4, 0, -0.2, 4.4, '#e6dcc4'); R(-3.4, 4.6, -0.2, 6.0, '#d8b888'); R(-5.4, 4.6, -3.6, 7.6, '#f0ece6'); R(0, 5.8, 2.0, 7.6, '#f0ece6');
  R(-3.75, 2.25, -1.85, 4.38, '#ffffff'); R(3.0, 4.85, 5.0, 5.75, '#c8ae84'); PLAN.img = cv; return cv; }
function geUI() { }
defineLoc({
  id: 'eiffel', name: 'La Suite Gustave Eiffel', short: 'Shangri-La Paris, a May evening, the tower across the Seine', brand: 'Shangri-La Paris', title: 'La Suite Gustave Eiffel · Shangri-La Paris',
  blurb: 'The signature suite on the sixth floor of Prince Roland Bonaparte\'s palace: ecru, gold and white, marquetry with crystal handles, a marble bathroom, and a wraparound terrace where the Eiffel Tower stands across the Seine. Watch a late-May sunset, the tower turning amber, and the sparkle on the hour.',
  lat: 48.8637, lon: 2.2934, tz: 2, bearing: GE.BEAR, doy: 148, startHour: 20.7, weather: 'clear', exposure: 1.0, morningHour: 9.5,
  autoAO: { str: 0.32, r: 0.2 },
  rooms: { boxes: [{ a: [0, 0, 0], b: [5.6, 3.05, 5.8], walls: 'xXyYzZ', ref: [2.8, 1.1, 2.6] }, { a: [-5.4, 0, 0], b: [-0.2, 3.05, 4.4], walls: 'xXyYzZ', ref: [-2.8, 1.1, 2.0] }],
    windows: [{ room: 0, o: [0.55, 0, 0], u: [1.4, 0, 0], v: [0, 2.78, 0], k: 1, beam: true }, { room: 0, o: [3.3, 0, 0], u: [1.4, 0, 0], v: [0, 2.78, 0], k: 1, beam: true },
      { room: 0, o: [5.6, 0, 0.5], u: [0, 0, 1.4], v: [0, 2.78, 0], k: 1, beam: true }, { room: 1, o: [-3.5, 0, 0], u: [1.4, 0, 0], v: [0, 2.78, 0], k: 0.9, beam: true }],
    gamma: 0.45, lo: 0.66, hi: 1.45, ao: 0.28, aoR: 0.3, aoMin: 0.68, beamK: 0.55 },
  site: { x0: -6, z0: -4, x1: 9.5, z1: 8 }, nav: { x0: -5.6, z0: -3.2, res: 0.1, nx: 146, nz: 112, R: 0.24 }, plan: { x0: -6.2, z0: -4.0, x1: 9.6, z1: 8.2 },
  spotIds: ['ge-living', 'ge-terrace', 'ge-corner', 'ge-lounger', 'ge-sofa', 'ge-bed', 'ge-bath'], surfaceY: (x, z) => (z < -0.05 || x > GE.L.x1 + 0.05) ? GE.TY : 0, walkable: (x, z) => geWalk(x, z),
  stages: [['Unpacking the silk and the marquetry', 8, () => geTexLoad()],
    ['Laying the gold leaf', 6, () => { genWaterNormal(); genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); geCanvasTex(); geMats(); geMatsO(); physSkyInit(); }],
    ['Dressing the suite', 12, () => { geShell(); geWindows(); geFurnish(); }],
    ['The terrace, the Seine and the tower', 14, () => { geOutside(); }]],
  afterMerge: () => geAfterMerge(), update: dt => geUpdate(dt), spots: () => geSpots(), tourDwell: 16,
  seats: () => [{ id: 'main', label: 'The terrace table', spot: 'ge-terrace' }, { id: 'sofa', label: 'The sofa', spot: 'ge-sofa' }, { id: 'bed', label: 'The bed', spot: 'ge-bed' }, { id: 'lounger', label: 'The terrace sofa', spot: 'ge-lounger' }],
  start: () => { camera.far = 14000; camera.updateProjectionMatrix(); setMode('walk'); WALK.x = 3.3; WALK.z = 2.4; WALK.y = 1.6; WALK.yaw = 0; WALK.pitch = 0; WALK.seat = null; TOUR.i = 1; GE.auto = true; GE.sparkT = 0; geUI();
    if (!SCENV.QA) { sitAt(geSpots()[1]); ENV.sunset = null; ENV.hour = 20.7; ENV.rate = 0.0055; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look and tap the floor to walk. Tap the chandelier, a lamp or the bedside lamps, the mirror TV, or the tower itself after dark to make it sparkle.',
  groupNames: { string: 'Chandelier', lanterns: 'Lamps', barlamps: 'Bedside lamps' }, sunsetLede: 'Sit at the terrace table with a glass of champagne and watch the sun go down behind La Défense as the tower turns amber.', music: 'none', ambience: 'city', quiet: true,
  soundInit: (c, loop) => geSoundInit(c, loop), soundUpdate: t => geSoundUpdate(t), soundTick: t => geSoundTick(t), action: act => geAction(act),
  plights: [['geChand', 7.0, 0, 0.3, 0xffdcb4], ['geLampS', 4.0, 1, 0.24, 0xffd6ac], ['geBedL', 5.5, 3, 0.4, 0xffd6ac], ['geBathL', 3.6, 0, 0.4, 0xfff0e0], ['geTerr', 6.0, 2, 0.28, 0xffc890]],
  envPost: (el, sd, dt) => geEnvPost(el, sd, dt), qaKeys: [['living', [3.3, 2.4]], ['terrace', [7.3, -0.95]], ['bedroom', [-1.35, 3.3]], ['bath', [-4.65, 5.0]], ['lounger', [6.2, 1.55]]], qaWalk: [3.3, 2.4],
  rainCover: () => [-5.4, 0, 5.6, 7.6, 3.0], planImage: () => gePlanImage(), recenterYaw: 0, barAlways: false, lightsEl: 4, sceneEnv: true, sceneEnvY: 1.5, sceneEnvX: 2.8, sceneEnvZ: 2.8, shadowR: 18,
  timeChips: [['now', 'As it is'], ['afternoon', 'Afternoon'], ['golden', 'Golden hour'], ['sunset', 'Sunset'], ['sparkle', 'The sparkle'], ['night', 'Night']], get timeMap() { return { afternoon: 16.5, golden: SUNSET_H - 0.8, sunset: SUNSET_H, sparkle: 22.0, night: 23.0 }; },
  xrTimes: () => [['Afternoon', 16.5], ['Golden hour', SUNSET_H - 0.8], ['Sunset', SUNSET_H], ['Sparkle', 22.0], ['Night', 23.0]],
  get duskRange() { return [SUNSET_H - 0.4, SUNSET_H + 0.6]; }, duskLabel: 'Replay the sunset',
  xrOptionsLabel: 'The tower', xrOptions: () => [{ id: 'spark', label: 'Sparkle now', on: GE.sparkT > 0 }], xrOption: id => geAction('geSparkle')
});
