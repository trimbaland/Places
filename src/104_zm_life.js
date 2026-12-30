// ===================== 104 ZERMATT: LIFE (a winter's day before Christmas: the low sun leaving the valley, the peaks catching the last light, the
// Matterhorn black against the sunset, the blue hour, the village lighting up, the moon on the snow; the fire, the cuckoo clock, the bells, the
// train, sleigh bells, choughs; viewpoints, defineLoc) =====================
// 21 December (doy 355), lat 46.0245, lon 7.7605, tz 1: the sun is up from about 08:15 to 16:40 but sits low (20 degrees at noon) and slips behind
// the ridges south-west of the valley by about 15:40; it sets almost exactly behind the Matterhorn. At dawn the summit takes the first sun
// long before the village does. The moon is two days from full.
const ZM_LOOK = [
  { el: 25, Kn: 0.3, Ti: 0, ex: 0.92, am: 1.0, Gc: 2.4, Bw: 0.09, Zr: 0.52, Up: 0, gain: [1.02, 1.0, 0.98], lift: [0.006, 0.006, 0.008], gam: [1, 1, 1], sat: 1.08, con: 1.05, k: 0.4, A: '#eee8de', B: '#c6d6ec', C: '#90b6e6', D: '#4c80d2' },
  { el: 10, Kn: 0.3, Ti: 0.04, ex: 0.96, am: 1.05, Gc: 3.4, Bw: 0.09, Zr: 0.52, Up: 0.12, gain: [1.05, 1.0, 0.95], lift: [0.008, 0.006, 0.008], gam: [1, 1, 1], sat: 1.12, con: 1.05, k: 0.55, A: '#f6dcbc', B: '#c4d2ea', C: '#9ab8e2', D: '#5a88d4' },
  { el: 3, Kn: 0.2, Ti: 0.12, ex: 1.08, am: 1.2, Gc: 5.0, Bw: 0.09, Zr: 0.55, Up: 0.4, gain: [1.08, 0.99, 0.9], lift: [0.014, 0.008, 0.014], gam: [1, 1, 1], sat: 1.18, con: 1.06, k: 0.82, A: '#f8ac68', B: '#d6bcca', C: '#bcc0dc', D: '#6a8ad0' },
  { el: 0, Kn: 0.18, Ti: 0.2, ex: 1.2, am: 1.38, Gc: 6.0, Bw: 0.08, Zr: 0.6, Up: 0.65, gain: [1.06, 0.98, 0.92], lift: [0.022, 0.008, 0.026], gam: [1, 1, 1], sat: 1.2, con: 1.06, k: 0.92, A: '#f28a48', B: '#d49ab4', C: '#c8acc4', D: '#7a8ccc' },
  { el: -3, Kn: 0.24, Ti: 0.14, ex: 1.18, am: 1.5, Gc: 3.0, Bw: 0.06, Zr: 0.42, Up: 0.22, gain: [1.02, 0.99, 1.0], lift: [0.010, 0.01, 0.034], gam: [1, 1, 1], sat: 1.02, con: 1.05, k: 0.9, A: '#d08466', B: '#7a7ab8', C: '#6a82c6', D: '#3a5cb2' },
  { el: -7, Kn: 0.35, Ti: 0, ex: 1.12, am: 1.55, Gc: 0.6, Bw: 0.05, Zr: 0.36, Up: 0.1, gain: [1.02, 0.99, 0.98], lift: [0.008, 0.011, 0.03], gam: [1, 1, 1], sat: 1.12, con: 1.05, k: 0.9, A: '#9a6272', B: '#2c4a90', C: '#24488c', D: '#163a86' },
  { el: -13, Kn: 0.35, Ti: 0, ex: 1.16, am: 1.7, Gc: 0, Bw: 0.03, Zr: 0.4, Up: 0, gain: [1.03, 1.0, 0.95], lift: [0.007, 0.009, 0.019], gam: [1, 1, 1], sat: 1.06, con: 1.08, k: 0.85, A: '#3c3644', B: '#141e3a', C: '#101e42', D: '#081028' }];
const zmLin = h => { const c = new THREE.Color(h); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; };
for (const L of ZM_LOOK) for (const k of ['A', 'B', 'C', 'D']) if (typeof L[k] === 'string') L[k] = zmLin(L[k]);
function zmLookAt(el) { const K = ZM_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const mix = (x, y) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f, o = {}; for (const k in a) o[k] = mix(a[k], b[k]); return o; }
function zmArtSkyJS(v, pc, L, sd) { if (L.k < 0.001) return pc; const vy = Math.max(v[1], 0), hl = Math.hypot(v[0], v[2]) || 1, sl = Math.hypot(sd.x, sd.z) || 1, tw = clamp(((v[0] * sd.x + v[2] * sd.z) / (hl * sl)) * 0.5 + 0.5, 0, 1);
  const hz = [0, 1, 2].map(c => L.B[c] + (L.A[c] - L.B[c]) * Math.pow(tw, 1.5)), w = clamp(vy / Math.max(L.Bw * 4, 0.05), 0, 1), out = [0, 1, 2].map(c => hz[c] + (L.C[c] - hz[c]) * w);
  return [0, 1, 2].map(c => pc[c] + (out[c] - pc[c]) * L.k); }
// the moon: low-precision ephemeris for 21 December 2026 (its phase follows, since the engine lights it by the sun's direction)
function zmMoonAzEl(hour) { const d = (Date.UTC(2026, 11, 20 + Math.floor((ENV.doy || 355) - 354), 0, 0) + (hour - 1) * 3600000 - Date.UTC(2000, 0, 1, 12)) / 86400000, r = DEG;
  const L = 218.316 + 13.176396 * d, Mm = 134.963 + 13.064993 * d, F = 93.272 + 13.22935 * d, lam = (L + 6.289 * Math.sin(Mm * r)) * r, bet = 5.128 * Math.sin(F * r) * r, eps = 23.439 * r;
  const ra = Math.atan2(Math.sin(lam) * Math.cos(eps) - Math.tan(bet) * Math.sin(eps), Math.cos(lam)), dec = Math.asin(Math.sin(bet) * Math.cos(eps) + Math.cos(bet) * Math.sin(eps) * Math.sin(lam));
  const gmst = (280.46061837 + 360.98564736629 * d) * r, H = gmst + LON * r - ra, la = LAT * r, alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H) * Math.cos(dec), Math.sin(dec) * Math.cos(la) - Math.cos(dec) * Math.sin(la) * Math.cos(H)); return [(az / r + 360) % 360, alt / r]; }
// ---------- the light through the day ----------
function zmEnvPost(el, sd, dt) {
  physSkyUpdate(); const s = [sd.x, sd.y, sd.z], turb = PSKY.turb, snow = ENV.snow || 0;
  { const base = PSKY.u && PSKY.u.uScale.value === 1 ? 1 : 8; SHU.uPhys.value = base * 1.15; }
  const T = physSunJS(s, turb), sunI = 3.0, up = sstep(-1.2, 0.6, el);
  SHU.uSunCol.value.setRGB(T[0] * sunI * up, T[1] * sunI * up, T[2] * sunI * up);
  const zen = physSkyJS([0, 1, 0], s, turb), ring = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * TAU, e = 0.42; return physSkyJS([Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], s, turb); });
  const avg = [0, 1, 2].map(c => (zen[c] * 2 + ring.reduce((t, r) => t + r[c], 0)) / 8), night = sstep(-4, -14, el);
  hemi.color.setRGB(avg[0] * 0.85 + 0.008 * night, avg[1] * 0.85 + 0.01 * night, avg[2] * 0.85 + 0.0155 * night);
  // the ground light: snow everywhere throws a lot of light back up
  hemi.groundColor.setRGB(avg[0] * 0.8 + T[0] * 0.14 * up + 0.01 * night, avg[1] * 0.8 + T[1] * 0.12 * up + 0.012 * night, avg[2] * 0.82 + T[2] * 0.1 * up + 0.016 * night);
  const LK = ZM.look = zmLookAt(el), U = SHU; { const tw = sstep(-1.5, -6, el) * (1 - 0.35 * sstep(-9, -15, el)), hl = (hemi.color.r + hemi.color.g + hemi.color.b) / 3; hemi.color.lerp(new THREE.Color(hl, hl, hl), 0.25 * tw); hemi.intensity = LK.am * (1 + 2.6 * tw) * (1 + 0.4 * snow); }
  U.uAmbCol.value.setRGB(hemi.color.r * 0.9 * hemi.intensity, hemi.color.g * 0.9 * hemi.intensity, hemi.color.b * 0.9 * hemi.intensity);
  U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat * (1 - 0.15 * snow); U.uGrCon.value = LK.con; if (U.uGradeN) U.uGradeN.value = 0;
  U.uArtK.value = LK.k; U.uArtA.value.setRGB(...LK.A); U.uArtB.value.setRGB(...LK.B); U.uArtC.value.setRGB(...LK.C); U.uArtD.value.setRGB(...LK.D); U.uArtLb.value = 0.1; U.uArtGc.value = LK.Gc; U.uArtBw.value = LK.Bw; U.uArtZr.value = LK.Zr; U.uArtUp.value = LK.Up; U.uArtTi.value = LK.Ti; U.uArtKn.value = LK.Kn; U.uSunR.value = 0.0085; U.uSunGl.value = 0.24 * sstep(14, 2, el);
  const hs = Math.hypot(sd.x, sd.z) || 1, hx = sd.x / hs, hz = sd.z / hs, ce = Math.cos(1.5 * DEG), se = Math.sin(1.5 * DEG);
  const hA = zmArtSkyJS([-hx * ce, se, -hz * ce], physSkyJS([-hx * ce, se, -hz * ce], s, turb), LK, sd), hT = zmArtSkyJS([hx * ce, se, hz * ce], physSkyJS([hx * ce, se, hz * ce], s, turb), LK, sd);
  // mountain air is clear: very little haze, more when it snows
  U.uHazeCol.value.setRGB(hA[0] + 0.006 * night, hA[1] + 0.006 * night, hA[2] + 0.008 * night); { const q = 0.5 * sstep(5, 0, el), mA = Math.max(...hA) * 1.35, mT = Math.max(...hT); if (mT > mA) for (let i = 0; i < 3; i++) hT[i] *= mA / mT;   // the mountains towards the sun never glow brighter than the sky behind them
    U.uHazeSun.value.setRGB(lerp(hT[0], hA[0], q), lerp(hT[1], hA[1], q), lerp(hT[2], hA[2], q)); } U.uHazeSunAmt.value = 1; U.uHazeDen.value = 0.000045 * (1 + snow * 30); U.uHazeY0.value = -200; U.uHazeK.value = 1 / 2400; U.uHazeInt.value = 1;
  // the direct light: the sun by day, the moon by night; the chalet gets it only when no ridge is in the way (zmLightVis), the land and the
  // village through the baked shadows (zmSunSwap reads ZM.visU.uZmSun)
  const [maz, mel] = zmMoonAzEl(ENV.hour), md = dirAzEl(maz, mel); U.uMoonDir.value.copy(md);
  let dir, colr = [0, 0, 0], inten = 0;
  if (el > -1.5) { const m = Math.max(T[0], T[1], T[2], 1e-4); colr = [T[0] / m, T[1] / m, T[2] / m]; inten = 2.6 * up * Math.min(1, m * 1.15) * (1 - 0.8 * ENV.dark); dir = sd; }
  else { const mk = sstep(-1, 6, mel) * night; colr = [0.6, 0.7, 1.0]; inten = 0.16 * mk * (1 - 0.85 * ENV.dark); dir = md; }
  ZM.lightDir = ZM.lightDir || new THREE.Vector3(); ZM.lightDir.copy(dir);
  ZM.visT = (ZM.visT || 0) - dt; if (ZM.visT <= 0 || ZM.visNeed) { ZM.vc = zmLightVis(dir); ZM.visT = 0.4; ZM.visNeed = false; }
  const vc = ZM.vc === undefined ? 1 : ZM.vc; sunLight.position.copy(dir).multiplyScalar(80); sunLight.color.setRGB(...colr); sunLight.intensity = inten * vc;
  if (ZM.visU) ZM.visU.uZmSun.value.setRGB(colr[0] * inten, colr[1] * inten, colr[2] * inten);
  ZM.sunK = vc * up; zmAlpsLight(dir);
  // inside the chalet the eye opens up by day
  const cp = camera.position, inK = cp.z > 0.12 && Math.abs(cp.x) < 4.6 && cp.z < 9 ? 1 : 0, snap = (typeof QA_STATE !== 'undefined' && QA_STATE.freeze) || !!SCENV.QA; ZM.inK = snap || ZM.inK === undefined ? inK : ZM.inK + (inK - ZM.inK) * Math.min(1, dt * 1.5);
  const td = ENV.tdn || 0;
  renderer.toneMappingExposure = (el > 0 ? lerp(0.58, 0.44, sstep(0, 14, el)) : lerp(0.58, lerp(1.55, 1.95, ZM.inK), sstep(0, -10, el))) * LK.ex * lerp(1, 1.45, ZM.inK * sstep(-6, 2, el)) * lerp(1, ENV.adapt, 0.3) * (1 - 0.1 * td * ZM.inK) * (LOC.exposure || 1); U.uArtEx.value = renderer.toneMappingExposure;
  // the chalet's lamps follow the engine's light groups (uLightOn: x chandelier, y lamps and candles, w the Christmas tree)
  const L = U.uLightOn.value, M = MATS, fl = 0.85 + 0.15 * Math.sin(ENV.time * 11.3) * Math.sin(ENV.time * 6.1 + 1.0), dark = sstep(2, -4, el);
  if (M.zmBulb) M.zmBulb.emissiveIntensity = 0.12 + 2.2 * L.x + 0.6 * L.y; if (M.zmShade) M.zmShade.emissiveIntensity = 0.04 + 0.9 * L.y;
  if (M.zmTreeBulb) M.zmTreeBulb.emissiveIntensity = 0.3 + 3.0 * L.w * (0.9 + 0.1 * Math.sin(ENV.time * 1.7));
  const cand = Math.max(dark, td, sstep(0.05, 0.3, L.y)); if (M.zmFlame) M.zmFlame.emissiveIntensity = 3.0 * fl * cand; if (M.zmWax) M.zmWax.emissiveIntensity = 0.05 + 0.3 * cand; if (ZM.flameG) ZM.flameG.visible = cand > 0.02;
  if (M.zmFondueF) M.zmFondueF.emissiveIntensity = 1.4 * (0.8 + 0.2 * fl);
  if (ZM.dayL) { const d = sstep(-6, 6, el); ZM.dayL.intensity = 0.85 * d; }
  if (ZM.tdG) ZM.tdG.visible = td > 0.5;
  // the valley: lit windows from the blue hour, street lamps, the train's windows, the floodlit church
  const vl = sstep(1, -6, el); if (ZM.visU) { ZM.visU.uVLit.value = vl; if (ZM.dome) ZM.dome.material.uniforms.uK.value = sstep(-6, -13, el) * (1 - 0.6 * (ENV.dark || 0)); ZM.visU.uFlood.value = 0.32 * sstep(-1.5, -6, el); }
  for (const n of ['zmVWinL', 'zmWinL']) if (M[n]) M[n].emissiveIntensity = 1.5 * vl; if (M.zmVLamp) M.zmVLamp.emissiveIntensity = 0.3 + 2.5 * vl; if (M.zmVTrainW) M.zmVTrainW.emissiveIntensity = 0.1 + 1.2 * vl; if (M.zmVDial) M.zmVDial.emissiveIntensity = 0.4 * vl;
  LOC.sunDim = () => ZM.sunK || 0;
}
// ---------- after the merge: the fire's light, daylight fills, steam and smoke, the snow, the first shadow bake, taps ----------
function zmAfterMerge() {
  SCENV.ok = true; SCENV.key = '';
  ZM.dayL = new THREE.PointLight(0xf2f2f6, 0, 12, 1.2); ZM.dayL.position.set(0, 2.5, 3.2); scene.add(ZM.dayL);
  ZM.steam = []; for (const p of (ZM.steamAt || []).concat(ZM.steamB || [])) ZM.steam.push(kitSteam(p, { w: 0.08, h: 0.22 }));
  zmSmoke([ZM.flue].concat((ZM.chimneys || []).slice(0, 14)).filter(Boolean));
  ZM.snow = kitSnow({ x0: -18, x1: 18, z0: -34, z1: -3.05, h: 22, G: ZM.GY - 2, n: 2600 });
  zmBakeVis(ZM.lightDir || new THREE.Vector3(0.3, 0.3, -0.9), true);
  if (ZM.church) hitBox('The church of St Mauritius', ZM.church.x, ZM.church.y + 25, ZM.church.z, 30, 60, 40, 'zmBells');
  ZM.ready = true; }
function zmUpdate(dt) {
  if (ZM.fire) ZM.fire.update(dt); for (const S of ZM.steam || []) S.update(); if (ZM.puffs) { const el = ENV.el || 0, d = lerp(0.32, 0.5, sstep(-9, 8, el)); ZM.puffs.setRGB(d * 0.98, d, d * 1.05); }
  if (ZM.snow) ZM.snow.update(dt, 0.3 + 0.2 * Math.sin(ENV.time * 0.2), ENV.snow || 0);
  zmTrainUpdate(dt); zmTorchUpdate(dt);
  // the mountains' shadows follow the light (every other second at most in the headset)
  ZM.bakeT = (ZM.bakeT || 0) - dt; if (ZM.lightDir && ZM.bakeT <= 0) { zmBakeVis(ZM.lightDir); ZM.bakeT = (typeof XR !== 'undefined' && XR.on) ? 2 : 0.5; }
  // the clock's pendulum, and the cuckoo coming out of its door on the hour
  if (ZM.pend) ZM.pend.rotation.z = 0.18 * Math.sin(ENV.time * PI * 1.3);
  if (ZM.cuckoo) { const c = ZM.cuck; let out = 0; if (c && c.t < c.n * 1.1 + 0.6) { c.t += dt; out = clamp(Math.min(c.t / 0.25, (c.n * 1.1 + 0.6 - c.t) / 0.25), 0, 1); } ZM.cuckoo.position.z = ZM.cuckooZ - 0.09 * out; }
  if (ZM.auto && !ENV.sunset && ENV.hour > 22.0) ENV.rate = 0;
}
// ---------- sound: the fire, the wind, the village below (the church, the train, sleigh bells, an electric taxi), choughs, the cuckoo clock ----------
const ZMS = {};
function zmSoundInit(c, loop) {
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 12000; const g = c.createGain(); g.gain.value = 1; lp.connect(g); g.connect(SND.amb); ZMS.bus = lp; ZMS.busG = g; ZMS.c = c;
  const out = (pos, ref) => { const p = sndPanner(pos[0], pos[1], pos[2], ref); p.connect(ZMS.bus); return p; }, outIn = (pos, ref) => { const p = sndPanner(pos[0], pos[1], pos[2], ref); p.connect(SND.amb); return p; }; ZMS.out = out; ZMS.outIn = outIn;
  // the fire (inside, not muffled): a low roar and the hiss of resin
  { const s = loop(SND.pink), lpf = c.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 420; const gg = c.createGain(); gg.gain.value = 0; s.connect(lpf); lpf.connect(gg); const p = outIn(ZM.fireAt || [4, 0.5, 3.9], 1.6); gg.connect(p); ZMS.fire = gg; ZMS.fireP = p;
    const s2 = loop(SND.noise), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3200; const g2 = c.createGain(); g2.gain.value = 0; s2.connect(hp); hp.connect(g2); g2.connect(p); ZMS.hiss = g2; }
  // the wind over the snow: a breathing band of noise, gusts, and the snow it lifts
  { const s = loop(SND.pink), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 340; bp.Q.value = 0.7; const gg = c.createGain(); gg.gain.value = 0; s.connect(bp); bp.connect(gg); gg.connect(out([0, 8, -30], 40)); ZMS.wind = gg; ZMS.windF = bp; }
  // the village's murmur far below
  { const s = loop(SND.pink), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.5; const gg = c.createGain(); gg.gain.value = 0; s.connect(bp); bp.connect(gg); gg.connect(out([-400, -120, -500], 300)); ZMS.hum = gg; }
  // the train: the motors' whine and the rack's clatter, following the train
  { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 120; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 1.5; const gg = c.createGain(); gg.gain.value = 0; const p = sndPanner(0, -100, -900, 140);
    o.connect(f); f.connect(gg); gg.connect(p); p.connect(ZMS.bus); o.start(); ZMS.train = { g: gg, p, o }; }
  if (ZM.clockAt) ZMS.tickP = outIn(ZM.clockAt, 0.8);
  ZMS.next = { pop: c.currentTime + 1, chough: c.currentTime + rnd(6, 20), raven: c.currentTime + rnd(60, 180), sleigh: c.currentTime + rnd(50, 140), heli: c.currentTime + rnd(240, 600), dog: c.currentTime + rnd(90, 240), slide: c.currentTime + rnd(120, 300), horn: c.currentTime + rnd(40, 90), tick: c.currentTime + 0.5, owl: c.currentTime + rnd(60, 200) };
  ZMS.lastHr = Math.floor(ENV.hour); ZMS.lastQ = Math.floor(ENV.hour * 4); }
// a crackle from the fire
function zmPop(t, k) { const c = ZMS.c, b = c.createBufferSource(); b.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = rnd(900, 3200); bp.Q.value = 1.4; const g = c.createGain(); env(g, t, 0.002, 0.07 * k, rnd(0.04, 0.12)); b.connect(bp); bp.connect(g); g.connect(ZMS.fireP); b.start(t, rnd(0, 2)); b.stop(t + 0.2); }
// alpine choughs wheeling round the chalet: thin rolling whistles
function zmChough(t, pos, k0) { const c = ZMS.c, p = ZMS.out(pos, 18), n = 1 + Math.floor(Math.random() * 3);
  for (let k = 0; k < n; k++) { const t0 = t + k * rnd(0.3, 0.7), o = c.createOscillator(); o.type = 'sawtooth'; const f0 = rnd(2600, 3300); o.frequency.setValueAtTime(f0 * 0.8, t0); o.frequency.exponentialRampToValueAtTime(f0, t0 + 0.08); o.frequency.exponentialRampToValueAtTime(f0 * 0.9, t0 + 0.32);
    const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = 38; vg.gain.value = f0 * 0.03; v.connect(vg); vg.connect(o.frequency); const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f0; bp.Q.value = 3; const g = c.createGain(); env(g, t0, 0.02, 0.016 * (k0 || 1), 0.34);
    o.connect(bp); bp.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 0.4); v.start(t0); v.stop(t0 + 0.4); } }
// a raven's croak from the larches
function zmRaven(t, pos) { const c = ZMS.c, p = ZMS.out(pos, 25); for (let k = 0; k < 2 + Math.floor(Math.random() * 2); k++) { const t0 = t + k * 0.55, o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(rnd(320, 380), t0); o.frequency.linearRampToValueAtTime(rnd(260, 300), t0 + 0.28);
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 2.5; const g = c.createGain(); env(g, t0, 0.02, 0.02, 0.3); o.connect(f); f.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 0.35); } }
// sleigh bells: a horse-drawn sleigh trotting along the lane below, its bells jingling past
function zmSleigh(t) { const c = ZMS.c, p = ZMS.out([-160, -60, -120], 40), D = 26;
  if (p.positionX) { p.positionX.setValueAtTime(-260, t); p.positionX.linearRampToValueAtTime(60, t + D); p.positionZ.setValueAtTime(-80, t); p.positionZ.linearRampToValueAtTime(-190, t + D); }
  const vol = (tt) => Math.sin(PI * clamp((tt - t) / D, 0, 1));
  for (let tt = t; tt < t + D; tt += 0.24) { const beat = Math.random() < 0.9; if (!beat) continue; for (let k = 0; k < 3; k++) { const t0 = tt + rnd(0, 0.06), o = c.createOscillator(); o.type = 'sine'; o.frequency.value = rnd(2400, 3600); const g = c.createGain(); env(g, t0, 0.002, 0.012 * vol(t0), rnd(0.12, 0.3)); o.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 0.35); }
    if (Math.floor((tt - t) / 0.24) % 2 === 0) { const b = c.createBufferSource(); b.buffer = SND.noise; const lpf = c.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 500; const g = c.createGain(); env(g, tt, 0.005, 0.02 * vol(tt), 0.08); b.connect(lpf); lpf.connect(g); g.connect(p); b.start(tt, rnd(0, 2)); b.stop(tt + 0.1); } } }
// a helicopter far up the valley (the mountain rescue on a training run)
function zmHeli(t) { const c = ZMS.c, D = 40, p = ZMS.out([-3000, 400, -5000], 600); if (p.positionX) { p.positionX.setValueAtTime(-3000, t); p.positionX.linearRampToValueAtTime(1500, t + D); p.positionZ.setValueAtTime(-5000, t); p.positionZ.linearRampToValueAtTime(-1500, t + D); }
  const b = c.createBufferSource(); b.buffer = SND.pink || SND.noise; b.loop = true; const lpf = c.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 260; const am = c.createGain(); am.gain.value = 0.5; const lfo = c.createOscillator(); lfo.frequency.value = 13; const lg = c.createGain(); lg.gain.value = 0.5; lfo.connect(lg); lg.connect(am.gain);
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + D * 0.45); g.gain.linearRampToValueAtTime(0, t + D); b.connect(lpf); lpf.connect(am); am.connect(g); g.connect(p); b.start(t); b.stop(t + D); lfo.start(t); lfo.stop(t + D); }
// the train's horn: two notes off the valley's walls
function zmHorn(t) { const c = ZMS.c; if (!ZM.trainPos) return; const p = ZMS.out(ZM.trainPos, 80); for (const [dt0, f] of [[0, 440], [0.55, 349]]) { const o = c.createOscillator(); o.type = 'square'; o.frequency.value = f; const lpf = c.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 1400; const g = c.createGain(); env(g, t + dt0, 0.04, 0.025, 0.5); o.connect(lpf); lpf.connect(g); g.connect(p); o.start(t + dt0); o.stop(t + dt0 + 0.6); } }
// snow sliding off a roof
function zmSlide(t) { const c = ZMS.c, p = ZMS.out([rnd(-60, 60), -10, rnd(-80, -20)], 20), b = c.createBufferSource(); b.buffer = SND.pink || SND.noise; const lpf = c.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.setValueAtTime(400, t); lpf.frequency.linearRampToValueAtTime(1600, t + 0.9);
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.7); g.gain.linearRampToValueAtTime(0, t + 1.5); b.connect(lpf); lpf.connect(g); g.connect(p); b.start(t, rnd(0, 3)); b.stop(t + 1.6);
  const b2 = c.createBufferSource(); b2.buffer = SND.noise; const l2 = c.createBiquadFilter(); l2.type = 'lowpass'; l2.frequency.value = 180; const g2 = c.createGain(); env(g2, t + 1.45, 0.01, 0.09, 0.4); b2.connect(l2); l2.connect(g2); g2.connect(p); b2.start(t + 1.45, rnd(0, 2)); b2.stop(t + 2); }
// the cuckoo: two falling notes, n times, the bellows' breath behind each
function zmCuckooCall(t, n) { const c = ZMS.c; if (!ZM.clockAt) return; const p = ZMS.outIn(ZM.clockAt, 1.2); ZM.cuck = { t: 0, n };
  for (let k = 0; k < n; k++) for (const [dt0, f] of [[0, 784], [0.36, 622]]) { const t0 = t + k * 1.1 + dt0, o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f; const g = c.createGain(); env(g, t0, 0.015, 0.05, 0.3); o.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 0.34);
    const b = c.createBufferSource(); b.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f * 1.5; bp.Q.value = 3; const g2 = c.createGain(); env(g2, t0, 0.02, 0.01, 0.25); b.connect(bp); bp.connect(g2); g2.connect(p); b.start(t0, rnd(0, 2)); b.stop(t0 + 0.3); } }
// a music box under the tree: Stille Nacht (Gruber, 1818)
function zmMusicBox(t) { const c = ZMS.c, p = ZMS.outIn([ZM.tree[0], 0.6, ZM.tree[1]], 1.5), bt = 0.42;
  const mel = [[67, 1.5], [69, 0.5], [67, 1], [64, 3], [67, 1.5], [69, 0.5], [67, 1], [64, 3], [74, 2], [74, 1], [71, 3], [72, 2], [72, 1], [67, 3], [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1], [67, 1.5], [69, 0.5], [67, 1], [64, 3],
    [69, 2], [69, 1], [72, 1.5], [71, 0.5], [69, 1], [67, 1.5], [69, 0.5], [67, 1], [64, 3], [74, 2], [74, 1], [77, 1.5], [74, 0.5], [71, 1], [72, 3], [76, 3], [72, 1], [67, 1], [64, 1], [67, 1.5], [65, 0.5], [62, 1], [60, 6]];
  let tt = t; for (const [m, d] of mel) { const f = 440 * Math.pow(2, (m + 12 - 69) / 12); for (const [h, v] of [[1, 0.03], [2.76, 0.008], [5.4, 0.004]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f * h; const g = c.createGain(); env(g, tt, 0.003, v, 1.4 / h); o.connect(g); g.connect(p); o.start(tt); o.stop(tt + 1.5); } tt += d * bt; } }
function zmBells(t, n) { const c = ZMS.c, b = ZM.church && ZM.church.bell ? ZM.church.bell : [-600, -60, -500]; kitBell(c, ZMS.out(b, 160), t, 147, n, 2.5, 0.06); }
function zmAngelus(t) { const c = ZMS.c, b = ZM.church && ZM.church.bell ? ZM.church.bell : [-600, -60, -500], p = ZMS.out(b, 160); for (let k = 0; k < 36; k++) kitBell(c, p, t + k * 0.85 + Math.random() * 0.06, [233, 196, 147][k % 3], 1, 1, 0.032); }
function zmSoundUpdate(t) { if (!ZMS.fire) return; const cp = camera.position, inside = cp.z > 0.12 && Math.abs(cp.x) < 4.6 ? 1 : 0, day = sstep(-6, 6, ENV.el), cl = ENV.weather === 'snow' ? 1 : 0;
  if (SND.murmurBus) SND.murmurBus.gain.setTargetAtTime(0, t, 0.4);
  ZMS.bus.frequency.setTargetAtTime(inside ? 1100 : 12000, t, 0.3); ZMS.busG.gain.setTargetAtTime(inside ? 0.5 : 1, t, 0.3);
  const fd = ZM.fireAt ? Math.hypot(cp.x - ZM.fireAt[0], cp.z - ZM.fireAt[2]) : 9, fk = (ZM.fire ? 0.7 + 0.3 * ZM.fire.flick + 0.5 * ZM.fire.flare : 1) * (inside ? 1 : 0.25);
  ZMS.fire.gain.setTargetAtTime(0.08 * fk, t, 0.2); ZMS.hiss.gain.setTargetAtTime(0.008 * fk, t, 0.2);
  const gust = 0.55 + 0.45 * Math.sin(t * 0.21) * Math.sin(t * 0.077 + 1.3); ZMS.wind.gain.setTargetAtTime((0.022 + 0.03 * cl) * gust, t, 0.8); ZMS.windF.frequency.setTargetAtTime(260 + 220 * gust, t, 1.0);
  ZMS.hum.gain.setTargetAtTime(0.012 * (0.4 + 0.6 * day) * (1 - 0.5 * sstep(21, 23, ENV.hour)), t, 1.5);
  if (ZM.trainPos && ZMS.train.p.positionX) { const [x, y, z] = ZM.trainPos, R = ZM.train; ZMS.train.p.positionX.setTargetAtTime(x, t, 0.3); ZMS.train.p.positionY.setTargetAtTime(y, t, 0.3); ZMS.train.p.positionZ.setTargetAtTime(z, t, 0.3);
    const moving = R.wait > 0 ? 0 : 1, d = Math.hypot(x - cp.x, z - cp.z); ZMS.train.g.gain.setTargetAtTime(moving * 0.03 * clamp(1 - (d - 300) / 2500, 0, 1), t, 0.6); ZMS.train.o.frequency.setTargetAtTime(110 + moving * 30, t, 0.8); } }
function zmSoundTick(t) { const N = ZMS.next; if (!N) return; const el = ENV.el, c = ZMS.c, cp = camera.position, day = el > -2;
  if (t > N.pop) { if (ZM.fire) zmPop(t + 0.02, 0.5 + Math.random() * (0.6 + ZM.fire.flare)); N.pop = t + rnd(0.15, 1.6); }
  if (t > N.chough) { if (day) zmChough(t + 0.05, [rnd(-40, 40), rnd(10, 40), rnd(-60, -10)]); N.chough = t + rnd(14, 45); }
  if (t > N.raven) { if (day) zmRaven(t + 0.1, [rnd(-80, 80), 15, rnd(-90, 20)]); N.raven = t + rnd(80, 220); }
  if (t > N.sleigh) { if (el > -10) zmSleigh(t + 0.1); N.sleigh = t + rnd(180, 420); }
  if (t > N.heli) { if (day && ENV.weather !== 'snow') zmHeli(t + 0.1); N.heli = t + rnd(500, 1100); }
  if (t > N.dog) { kitDog(c, ZMS.out([rnd(-300, 200), -100, rnd(-400, -100)], 60), t + 0.1, 0.01); N.dog = t + rnd(150, 400); }
  if (t > N.slide) { zmSlide(t + 0.1); N.slide = t + rnd(200, 500); }
  if (t > N.horn) { if (ZM.train && ZM.train.wait <= 0 && Math.random() < 0.5) zmHorn(t + 0.05); N.horn = t + rnd(60, 160); }
  if (t > N.owl) { if (el < -8) kitOwl(c, ZMS.out([rnd(-60, 60), 10, rnd(-80, 30)], 30), t + 0.1, 0.02); N.owl = t + rnd(90, 260); }
  if (t > N.tick) { if (ZMS.tickP && Math.hypot(cp.x - ZM.clockAt[0], cp.z - ZM.clockAt[2]) < 5) { kitTick(c, ZMS.tickP, t + 0.02, true); kitTick(c, ZMS.tickP, t + 0.52, false); } N.tick = t + 1.0; }
  const hr = Math.floor(ENV.hour); if (hr !== ZMS.lastHr) { if (ENV.rate > 0 && hr > ZMS.lastHr) { const n = ((hr + 11) % 12) + 1; zmBells(t + 0.3, n); zmCuckooCall(t + 1.2, n); } ZMS.lastHr = hr; }
  const ang = ENV.hour > 17.0 && ENV.hour < 17.05; if (ang && !ZMS.ang && ENV.rate > 0) zmAngelus(t + 0.2); ZMS.ang = ang; }
// ---------- taps ----------
function zmAction(act) {
  if (act === 'zmFire') { if (ZM.fire) ZM.fire.kick(0.9, 8); if (ZMS.c) for (let k = 0; k < 5; k++) zmPop(ZMS.c.currentTime + k * 0.07, 1.2); toast('Another log on the fire'); return true; }
  if (act === 'zmTree') { if (ZMS.c) zmMusicBox(ZMS.c.currentTime + 0.1); toast('A music box under the tree: Stille Nacht'); return true; }
  if (act === 'zmCuckoo') { if (ZMS.c) zmCuckooCall(ZMS.c.currentTime + 0.1, 3); else ZM.cuck = { t: 0, n: 3 }; toast('Kuckuck!'); return true; }
  if (act === 'zmScope') { toast('Through the telescope: the Hörnli ridge, the hut at 3260 m and the summit at 4478 m'); return true; }
  if (act === 'zmBells') { if (ZMS.c) zmAngelus(ZMS.c.currentTime + 0.1); toast('The bells of St Mauritius'); return true; }
  return false; }
function zmTorchStart() { if (ZM.torch) { ZM.torch.t = 0; toast('A torchlight descent from Riffelalp'); } }
// ---------- viewpoints ----------
function zmSpots() { const [bx, bz] = ZM.seatB, [sx, sz] = ZM.seatS, [ax, az] = ZM.seatA, [tx, tz] = ZM.seatT, [bdx, bdz] = ZM.bed; return [
  { id: 'zm-room', name: 'The chalet', cap: 'Stone pine and old larch under the roof, the fire lit, the tree in the corner and the whole gable glazed onto the Matterhorn.', p: [0.7, 6.4], look: [0, 3, -40] },
  { id: 'zm-balcony', name: 'The balcony', cap: 'A sheepskin, a blanket and a glass of glühwein on the balcony, the Matterhorn straight ahead.', p: [bx, bz], y: 1.17, look: [0, 62, -300], walk: [bx - 0.2, -0.75], seat: true },
  { id: 'zm-rail', name: 'At the balustrade', cap: 'Leaning on the snowy rail: the village and the church below, the railway climbing through the forest on the left.', p: [-0.4, -2.08], look: [110, -170, -700] },
  { id: 'zm-sofa', name: 'The sofa', cap: 'Sunk into loden by the fire, the Matterhorn framed in the glass.', p: [sx, sz], y: 1.24, look: [0, 7, -40], walk: [sx + 0.3, 3.7], seat: true },
  { id: 'zm-fire', name: 'The wing chair', cap: 'The leather chair between the fire and the glass: a dram, a book left open, your feet up.', p: [ax, az], y: 1.3, look: [-14, 4, -30], walk: [ax - 0.55, az + 0.6], seat: true },
  { id: 'zm-table', name: 'The fondue', cap: 'The table laid for two: the caquelon bubbling over its flame, bread, white wine and candles.', p: [tx, tz], y: 1.24, look: [-3.0, 0.8, 6.4], walk: [tx + 0.5, tz], seat: true },
  { id: 'zm-bed', name: 'In bed', cap: 'Under red check and a sheepskin, the mountain in the gable at the far end of the room.', p: [bdx - 0.35, ZM.R.z1 - 0.75], y: 1.4, look: [0, 4, -30], walk: [bdx - 1.45, 7.6], seat: true }]; }
function zmWalk(x, z) { const R = (x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1;
  return R(-4.2, 4.2, 0.16, 8.86) || R(0.05, 0.9, -0.3, 0.3) || R(ZM.BAL.x0 + 0.22, ZM.BAL.x1 - 0.22, ZM.BAL.z0 + 0.22, -0.16); }
function zmPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  const R = (x0, z0, x1, z1, c) => { const [a, b] = T(x0, z0); g.fillStyle = c; g.fillRect(a, b, (x1 - x0) * PLAN.ppm, (z1 - z0) * PLAN.ppm); };
  g.fillStyle = '#e8eef4'; g.fillRect(0, 0, W, H); R(ZM.R.x0, 0, ZM.R.x1, ZM.R.z1, '#d8b888'); R(ZM.BAL.x0, ZM.BAL.z0, ZM.BAL.x1, 0, '#a89880'); R(3.6, 3.0, 4.6, 4.8, '#8a8680'); R(-2.1, 4.0, 1.0, 5.0, '#4a5a2a'); R(1.7, 6.9, 3.5, 8.95, '#a02424'); PLAN.img = cv; return cv; }
defineLoc({
  id: 'zermatt', name: 'Chalet above Zermatt', short: 'A chalet at Christmas with the Matterhorn in the window', brand: 'Zermatt', title: 'Chalet · Zermatt',
  blurb: 'The top floor of an old larch chalet above Zermatt a few days before Christmas: stone pine, a log fire, the tree lit, a fondue on, and the whole gable glazed onto the Matterhorn. Glühwein on the balcony as the light leaves the valley, the peaks glowing, the village lighting up below, the moon on the snow.',
  lat: 46.0245, lon: 7.7605, tz: 1, bearing: ZM.BEAR, doy: 355, startHour: 14.5, weather: 'clear', exposure: 1.0, morningHour: 8.75,
  autoAO: { str: 0.3, r: 0.2 }, starK: 2.2,
  rooms: { boxes: [{ a: [ZM.R.x0, 0, 0], b: [ZM.R.x1, ZM.RG, ZM.R.z1], walls: 'xXZ', ref: [0, 1.1, 4.5] }],
    windows: [{ room: 0, o: [ZM.R.x0, 0.07, 0], u: [ZM.R.x1 - ZM.R.x0, 0, 0], v: [0, ZM.TR - 0.15, 0], k: 1, beam: true }, { room: 0, o: [-2.75, ZM.TR + 0.08, 0], u: [5.5, 0, 0], v: [0, ZM.RG - ZM.TR - 0.6, 0], k: 0.55 }],
    gamma: 0.45, lo: 0.62, hi: 1.5, ao: 0.28, aoR: 0.32, aoMin: 0.66, beamK: 0.55 },
  site: { x0: -6, z0: -4, x1: 6, z1: 11 }, nav: { x0: -4.8, z0: -2.6, res: 0.1, nx: 96, nz: 120, R: 0.24 }, plan: { x0: -5.5, z0: -3.2, x1: 5.5, z1: 9.6 },
  spotIds: ['zm-room', 'zm-balcony', 'zm-rail', 'zm-sofa', 'zm-fire', 'zm-table', 'zm-bed'], surfaceY: () => 0, walkable: (x, z) => zmWalk(x, z),
  turnDown: { el0: -4, el1: -7, msg: 'Turn-down: the chandelier low, candles lit, the bed turned down' },
  stages: [['Unpacking the stone pine and the loden', 8, async () => { await zmTexLoad(); await zmDemLoad(); }],
    ['Waxing the larch', 6, () => { genWaterNormal(); genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); zmCanvasTex(); zmMats(); physSkyInit(); }],
    ['Raising the chalet', 10, () => { zmShell(); zmFurnish(); ZM.fire = kitFire(ZM.fireAt, { light: { intensity: 1.5, range: 7.5, pos: [ZM.FIRE.x0 - 0.6, 0.85, (ZM.FIRE.z0 + ZM.FIRE.z1) / 2] }, sparkTop: 1.2 }); }],
    ['Measuring the Matterhorn', 12, () => { zmLandInit(); }],
    ['The valley, the village and the forest', 18, () => { zmOutside(); }]],
  afterMerge: () => zmAfterMerge(), update: dt => zmUpdate(dt), spots: () => zmSpots(), tourDwell: 16,
  seats: () => [{ id: 'main', label: 'The balcony', spot: 'zm-balcony' }, { id: 'sofa', label: 'The sofa', spot: 'zm-sofa' }, { id: 'chair', label: 'The wing chair', spot: 'zm-fire' }, { id: 'table', label: 'The fondue', spot: 'zm-table' }, { id: 'bed', label: 'In bed', spot: 'zm-bed' }],
  start: () => { camera.far = 30000; camera.updateProjectionMatrix();
    setMode('walk'); WALK.x = 0.7; WALK.z = 6.4; WALK.y = 1.6; WALK.yaw = 0; WALK.pitch = 0; WALK.seat = null; TOUR.i = 1; ZM.auto = true;
    if (!SCENV.QA) { sitAt(zmSpots()[1]); ENV.sunset = null; ENV.hour = 14.5; ENV.rate = 0.0055; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look and tap the floor to walk. Tap the fire for another log, the tree for its music box, the cuckoo clock, the chandelier, a lamp; tap the church for its bells.',
  groupNames: { string: 'Chandelier', lanterns: 'Lamps and candles', barlamps: 'Christmas tree' }, sunsetLede: 'Glühwein on the balcony as the sun slips behind the Matterhorn, the peaks glow and the village lights up below.', music: 'none', ambience: 'zermatt', quiet: true,
  soundInit: (c, loop) => zmSoundInit(c, loop), soundUpdate: t => zmSoundUpdate(t), soundTick: t => zmSoundTick(t), action: act => zmAction(act),
  plights: [['zmChand', 7.5, 0, 0.32, 0xffd2a0], ['zmLampR', 4.5, 1, 0.3, 0xffd0a0], ['zmLampB1', 3.4, 1, 0.24, 0xffd0a0], ['zmTree', 3.6, 3, 0.24, 0xffc888]],
  envPost: (el, sd, dt) => zmEnvPost(el, sd, dt), qaKeys: [['room', [0.7, 6.4]], ['balcony', [0.9, -1.0]], ['bed', [1.2, 7.4]], ['table', [-1.7, 6.1]]], qaWalk: [0.7, 6.4],
  rainCover: () => [ZM.R.x0, ZM.OUT.z0, ZM.R.x1, ZM.R.z1, ZM.RG], planImage: () => zmPlanImage(), recenterYaw: 0, barAlways: false, lightsEl: 5, sceneEnv: true, sceneEnvY: 1.6, sceneEnvX: 0, sceneEnvZ: 4.5, shadowR: 24,
  xrWeather: [['clear', 'Clear'], ['snow', 'Snowing']],
  timeChips: [['now', 'As it is'], ['dawn', 'Morning glow'], ['morning', 'Morning'], ['afternoon', 'Afternoon sun'], ['last', 'Last light'], ['sunset', 'Sunset'], ['blue', 'Blue hour'], ['night', 'Night']],
  timeMap: { dawn: 8.75, morning: 10.5, afternoon: 14.0, last: 15.8, sunset: 16.55, blue: 17.1, night: 20.5 },
  xrTimes: () => [['Morning glow', 8.75], ['Afternoon sun', 14.0], ['Last light', 15.8], ['Sunset', 16.55], ['Blue hour', 17.1], ['Night', 20.5]],
  duskRange: [15.3, 17.2], duskLabel: 'Watch the light go (10 min)',
  credit: 'Terrain: produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved.',
  xrOptionsLabel: 'Evening', xrOptions: () => [{ id: 'torch', label: 'Torchlight descent', on: !!(ZM.torch && ZM.torch.t >= 0) }, { id: 'bells', label: 'Ring the bells', on: false }],
  xrOption: id => { if (id === 'torch') zmTorchStart(); else if (id === 'bells') zmAction('zmBells'); if (typeof xrPanelDirty === 'function') xrPanelDirty(); }
});
