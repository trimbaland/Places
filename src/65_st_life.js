// ===================== 65 SANTORINI: LIGHT, LIFE, SOUND AND THE PLACE DEFINITION =====================
// ---------- the look: a grade and sky colours keyed to the sun's height, matched to Ollie's day / sunset / twilight / night references ----------
// el: sun elevation. gain/lift/gam/sat/con grade the image; A/B/C/D steer the sky hue (horizon towards / away from the sun, mid sky, zenith),
// Lb brightens the horizon under the sun; cs/ca tint the clouds' lit and shaded sides; ex scales exposure; am the ambient
const ST_LOOK = [
  { el: 35, Kn: 0.3, Ti: 0, ex: 0.8, am: 1.0, Gc: 2.5, Bw: 0.09, Zr: 0.5, Up: 0, gain: [1.05, 1.0, 0.94], lift: [0.01, 0.006, 0], gam: [1, 1, 1], sat: 1.28, con: 1.05, k: 0.55, A: '#e2e4e6', B: '#c4d6ec', C: '#94bdee', D: '#5f98e2', Lb: 0, cs: [1.02, 1, 0.97], ca: [1, 1, 1.05] },
  { el: 15, Kn: 0.3, Ti: 0, ex: 0.84, am: 1.05, Gc: 3.5, Bw: 0.09, Zr: 0.5, Up: 0, gain: [1.08, 1.0, 0.88], lift: [0.014, 0.006, 0], gam: [1, 1, 1], sat: 1.3, con: 1.05, k: 0.55, A: '#eedcc4', B: '#c8d4e6', C: '#a0c0e8', D: '#6c9ee0', Lb: 0.05, cs: [1.04, 0.98, 0.92], ca: [1, 1, 1.04] },
  { el: 6, Kn: 0.2, Ti: 0.15, ex: 1.12, am: 1.2, Gc: 5.0, Bw: 0.09, Zr: 0.55, Up: 0.4, gain: [1.08, 0.99, 0.87], lift: [0.02, 0.004, 0.012], gam: [1, 1, 1], sat: 1.3, con: 1.06, k: 0.8, A: '#f6a24c', B: '#c898b2', C: '#e6a498', D: '#8aa4d6', Lb: 0.1, cs: [1.22, 1.0, 0.86], ca: [1.15, 0.98, 1.04] },
  { el: 1, Kn: 0.18, Ti: 0.2, ex: 1.45, am: 1.5, Gc: 8.0, Bw: 0.08, Zr: 0.6, Up: 0.75, gain: [1.06, 0.98, 0.9], lift: [0.03, 0, 0.035], gam: [1, 1, 1], sat: 1.24, con: 1.06, k: 0.92, A: '#f88a34', B: '#c0749c', C: '#ea8a80', D: '#9c90c8', Lb: 0.15, cs: [1.6, 1.05, 0.86], ca: [1.6, 1.1, 1.32] },
  { el: -2.5, Kn: 0.24, Ti: 0.15, ex: 1.25, am: 1.5, Gc: 3.0, Bw: 0.06, Zr: 0.42, Up: 0.25, gain: [1.03, 0.98, 0.99], lift: [0.012, 0.006, 0.045], gam: [1, 1, 1], sat: 1.22, con: 1.05, k: 0.9, A: '#f4965e', B: '#786cac', C: '#5f7cc4', D: '#3466b8', Lb: 0.5, cs: [1.7, 0.95, 0.88], ca: [1.3, 1.1, 1.55] },
  { el: -6, Kn: 0.35, Ti: 0, ex: 1.08, am: 1.5, Gc: 0.6, Bw: 0.05, Zr: 0.36, Up: 0.1, gain: [1.0, 0.99, 1.0], lift: [0.006, 0.01, 0.05], gam: [1, 1, 1], sat: 1.2, con: 1.05, k: 0.9, A: '#dc7c66', B: '#3a5ea8', C: '#2c5cb6', D: '#1a4aa4', Lb: 0.6, cs: [1.6, 0.9, 0.88], ca: [1.05, 1.0, 1.5] },
  { el: -12, Kn: 0.35, Ti: 0, ex: 1.15, am: 1.7, Gc: 0, Bw: 0.03, Zr: 0.4, Up: 0, gain: [1.0, 0.99, 1.0], lift: [0, 0.01, 0.04], gam: [1, 1, 1], sat: 1.15, con: 1.08, k: 0.85, A: '#a85a48', B: '#162c5c', C: '#102c6c', D: '#04183e', Lb: 1.2, cs: [1, 1, 1], ca: [0.85, 1.0, 1.35] }];
const stLin = h => { const c = new THREE.Color(h); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; };
for (const L of ST_LOOK) for (const k of ['A', 'B', 'C', 'D']) if (typeof L[k] === 'string') L[k] = stLin(L[k]);
function stLookAt(el) { const K = ST_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const mix = (x, y) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f, o = {}; for (const k in a) o[k] = mix(a[k], b[k]); return o; }
function stArtSkyJS(v, pc, L, sd) { if (L.k < 0.001) return pc; const vy = Math.max(v[1], 0), hl = Math.hypot(v[0], v[2]) || 1, sl = Math.hypot(sd.x, sd.z) || 1, tw = clamp(((v[0] * sd.x + v[2] * sd.z) / (hl * sl)) * 0.5 + 0.5, 0, 1);
  const p1 = Math.pow(tw, 4), p2 = Math.pow(tw, 6), s1 = sstep(0, L.Bw, vy), s2 = sstep(0.06, L.Zr, vy), lw = [0.2126, 0.7152, 0.0722];
  const tg = [0, 1, 2].map(c => { const hz = L.B[c] + (L.A[c] - L.B[c]) * p1, md0 = L.C[c] + (L.A[c] - L.C[c]) * 0.3 * p2, m1 = hz + (md0 - hz) * s1; return m1 + (L.D[c] - m1) * s2; });
  const lt = Math.max(tg[0] * lw[0] + tg[1] * lw[1] + tg[2] * lw[2], 1e-4), lp = pc[0] * lw[0] + pc[1] * lw[1] + pc[2] * lw[2], bo = (1 + L.Lb * Math.exp(-vy * 9) * Math.pow(tw, 3)) * (1 - L.Up * sstep(0.03, 0.3, vy) * tw * tw);
  const dp = clamp((v[0] * sd.x + v[1] * sd.y + v[2] * sd.z) / (Math.hypot(v[0], v[1], v[2]) || 1), -1, 1), an = Math.acos(dp), ti = 1 - L.Ti * (1 - Math.exp(-an * an / 0.022)) * Math.exp(-vy * 3) * tw * tw;
  const o = tg.map((c, j) => pc[j] + (c / lt * lp * bo * ti - pc[j]) * L.k), le = (o[0] * lw[0] + o[1] * lw[1] + o[2] * lw[2]) * SHU.uArtEx.value, ex = Math.max(le - L.Kn, 0), kn = (L.Kn + ex / (1 + ex * L.Gc)) / Math.max(le, L.Kn);
  return o.map(c => c * kn); }
// ---------- the light: sun, sky and haze from the physical atmosphere; lanterns, the pool's glow and the cave's lamps after sunset ----------
function stEnvPost(el, sd, dt) {
  if (ST.tdG) ST.tdG.visible = (ENV.tdn || 0) > 0.5;
  physSkyUpdate(); const s = [sd.x, sd.y, sd.z], turb = PSKY.turb;
  const T = physSunJS(s, turb), sunI = 3.1, sky = stSkyline(sd), up = sstep(-1.2, 0.6, el) * sstep(sky - 0.25, sky + 0.3, el);
  SHU.uSunCol.value.setRGB(T[0] * sunI * up, T[1] * sunI * up, T[2] * sunI * up);
  { const ec = Math.max(el + 4, -2), cs = physSunJS([sd.x, Math.sin(ec * DEG), sd.z], turb), ci = lerp(1.5, 2.7, sstep(4, 24, el)) * sstep(-6, 3, el); SHU.uCloudSun.value.setRGB(cs[0] * ci + 0.05, cs[1] * ci * 0.95 + 0.04, cs[2] * ci + 0.05); }
  if (el > -2.5) { const m = Math.max(T[0], T[1], T[2], 1e-4); sunLight.color.setRGB(T[0] / m, T[1] / m, T[2] / m); sunLight.intensity = 2.4 * up * Math.min(1, m * 1.15) * (1 - 0.78 * ENV.dark); }
  const zen = physSkyJS([0, 1, 0], s, turb), ring = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * TAU, e = 0.42; return physSkyJS([Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], s, turb); });
  const avg = [0, 1, 2].map(c => (zen[c] * 2 + ring.reduce((t, r) => t + r[c], 0)) / 8), night = sstep(-4, -14, el);
  hemi.color.setRGB(avg[0] * 0.85 + 0.004 * night, avg[1] * 0.85 + 0.006 * night, avg[2] * 0.85 + 0.013 * night);
  hemi.groundColor.setRGB(avg[0] * 0.6 + T[0] * 0.2 * up, avg[1] * 0.52 + T[1] * 0.17 * up, avg[2] * 0.45 + T[2] * 0.13 * up);
  const LK = ST.look = stLookAt(el), U = SHU; hemi.intensity = LK.am; U.uAmbCol.value.setRGB(hemi.color.r * 0.9 * hemi.intensity, hemi.color.g * 0.9 * hemi.intensity, hemi.color.b * 0.9 * hemi.intensity);
  U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con;
  U.uArtK.value = LK.k; U.uArtA.value.setRGB(...LK.A); U.uArtB.value.setRGB(...LK.B); U.uArtC.value.setRGB(...LK.C); U.uArtD.value.setRGB(...LK.D); U.uArtLb.value = LK.Lb; U.uArtGc.value = LK.Gc; U.uArtBw.value = LK.Bw; U.uArtZr.value = LK.Zr; U.uArtUp.value = LK.Up; U.uArtTi.value = LK.Ti; U.uArtKn.value = LK.Kn; U.uSunR.value = 0.0085; U.uSunGl.value = 0.22 * sstep(14, 2, el);
  // aerial haze takes the colour of the horizon sky in each direction
  const hs = Math.hypot(sd.x, sd.z) || 1, hx = sd.x / hs, hz = sd.z / hs, ce = Math.cos(1.5 * DEG), se = Math.sin(1.5 * DEG);
  const hA = stArtSkyJS([-hx * ce, se, -hz * ce], physSkyJS([-hx * ce, se, -hz * ce], s, turb), LK, sd), hT = stArtSkyJS([hx * ce, se, hz * ce], physSkyJS([hx * ce, se, hz * ce], s, turb), LK, sd);
  U.uHazeCol.value.setRGB(hA[0], hA[1], hA[2]); U.uHazeSun.value.setRGB(hT[0], hT[1], hT[2]); U.uHazeSunAmt.value = 1; U.uHazeDen.value = 0.00015 * (1 + ENV.dark * 3); U.uHazeY0.value = ST.SEA; U.uHazeK.value = 1 / 1400; U.uHazeInt.value = 1;
  stCloudsEnv(el); U.uCloud.value = Math.max(U.uCloud.value, 0.25); U.uCloudSun.value.setRGB(U.uCloudSun.value.r * LK.cs[0], U.uCloudSun.value.g * LK.cs[1], U.uCloudSun.value.b * LK.cs[2]);
  renderer.toneMappingExposure = (el > 0 ? lerp(0.6, 0.47, sstep(0, 14, el)) : lerp(0.6, 2.2, sstep(0, -10, el))) * LK.ex * lerp(1, ENV.adapt, 0.3) * (LOC.exposure || 1); U.uArtEx.value = renderer.toneMappingExposure;
  { const h = ENV.hour < 12 ? ENV.hour + 24 : ENV.hour, md = dirAzEl(ST.sunsetAz - 175 + (h - 21.5) * 7, clamp(10 + (h - 21.5) * 6, 4, 40)); U.uMoonDir.value.copy(md); if (el < -2.5) sunLight.position.copy(md).multiplyScalar(80); }
  // the suite's own lights
  const S = ENV.sw, strF = sstep(5, 1.5, el), poolF = sstep(-0.5, -6, el);
  if (ST.poolU) ST.poolU.uPoolN.value = poolF * 0.7; if (ST.glowU) ST.glowU.uGlowN.value = (S.string ? 1 : 0) * strF;
  if (ST.farLights) ST.farLights.material.opacity = ENV.villageF * 0.45;
}
// ---------- per-frame life ----------
function stUpdate(dt) {
  const t = ENV.time; ST.u.uGust.value = clamp(0.5 + 0.5 * Math.sin(t * 0.21) * Math.sin(t * 0.077 + 1.3) + 0.35 * Math.max(0, Math.sin(t * 0.53 + 2.0)) ** 6, 0, 1.2);
  stBoatsUpdate(dt); seaReflStep(ST.landR);
  if (ST.auto && !ENV.sunset && ENV.hour > 23.0) ENV.rate = 0;
}
// ---------- sound: cicadas, the breeze, the pool's overflow, gulls, a boat far below, now and then a chapel bell; muffled inside the cave ----------
const STS = {};
function stSoundInit(c, loop) {
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; const bg = c.createGain(); bg.gain.value = 1; lp.connect(bg); bg.connect(SND.amb); STS.bus = lp; STS.busG = bg;
  const out = (pos, ref) => { const p = sndPanner(pos[0], pos[1], pos[2], ref); p.connect(STS.bus); return p; };
  STS.cic = [[-26, 2, 9], [24, -3, 12], [-16, -9, -16], [32, 6, 26]].map((pos, i) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 4600 + i * 210; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 5200 + i * 170; bp.Q.value = 4;
    const am = c.createGain(); am.gain.value = 0; const lfo = c.createOscillator(); lfo.frequency.value = 36 + i * 4; const lg = c.createGain(); lg.gain.value = 0.5; lfo.connect(lg); lg.connect(am.gain); const g = c.createGain(); g.gain.value = 0; o.connect(bp); bp.connect(am); am.connect(g); g.connect(out(pos, 16)); o.start(); lfo.start(); return g; });
  { const s = loop(SND.pink), lp2 = c.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 320; const g = c.createGain(); g.gain.value = 0; s.connect(lp2); lp2.connect(g); g.connect(out([-60, ST.SEA, -420], 260)); STS.sea = { g, lp: lp2 }; }
  { const s = loop(SND.noise), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.6; const g = c.createGain(); g.gain.value = 0; s.connect(bp); bp.connect(g); g.connect(STS.bus); STS.breeze = { g, bp }; }
  { const s = loop(SND.noise), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2400; const lp3 = c.createBiquadFilter(); lp3.type = 'lowpass'; lp3.frequency.value = 7500; const g = c.createGain(); g.gain.value = 0; s.connect(hp); hp.connect(lp3); lp3.connect(g); g.connect(out([-3.4, 2.4, -0.4], 5)); STS.leaves = g; }
  // water slipping over the infinity edge into the gutter: a soft, bubbling trickle
  { const s = loop(SND.noise), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 1.4; const am = c.createGain(); am.gain.value = 0.6; const lfo = c.createOscillator(); lfo.type = 'triangle'; lfo.frequency.value = 7.3; const lg = c.createGain(); lg.gain.value = 0.35; lfo.connect(lg); lg.connect(am.gain);
    const g = c.createGain(); g.gain.value = 0; s.connect(bp); bp.connect(am); am.connect(g); g.connect(out([4.1, -0.3, -3.4], 2.2)); lfo.start(); STS.pool = g;
    const s2 = loop(SND.pink), lp4 = c.createBiquadFilter(); lp4.type = 'lowpass'; lp4.frequency.value = 900; const g2 = c.createGain(); g2.gain.value = 0; s2.connect(lp4); lp4.connect(g2); g2.connect(out([2.9, -0.6, -5.2], 2.2)); STS.pool2 = g2; }
  { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 72; const o2 = c.createOscillator(); o2.type = 'square'; o2.frequency.value = 36.5; const lp5 = c.createBiquadFilter(); lp5.type = 'lowpass'; lp5.frequency.value = 220; const g = c.createGain(); g.gain.value = 0; o.connect(lp5); o2.connect(lp5); lp5.connect(g); STS.boatP = out([0, ST.SEA, -900], 400); g.connect(STS.boatP); o.start(); o2.start(); STS.boat = { g, o }; }
  STS.next = { gull: 0, bell: 0 }; }
function stSoundUpdate(t) { if (!STS.cic) return; const el = ENV.el, day = sstep(-3, 8, el), gust = ST.u.uGust.value, cp = camera.position, inside = sstep(0.2, 1.2, cp.z) * (Math.abs(cp.x) < 2.6 ? 1 : 0);
  if (SND.murmurBus) SND.murmurBus.gain.setTargetAtTime(0, t, 0.4);
  STS.bus.frequency.setTargetAtTime(lerp(18000, 1500, inside), t, 0.25); STS.busG.gain.setTargetAtTime(lerp(1, 0.55, inside), t, 0.25);
  STS.cic.forEach((g, i) => g.gain.setTargetAtTime(0.014 * day * (0.55 + 0.45 * Math.sin(ENV.time * (0.05 + i * 0.013) + i * 2)), t, 0.8));
  { const sg = 0.5 + 0.5 * Math.sin(ENV.time * 0.11) * Math.sin(ENV.time * 0.047 + 1); STS.sea.g.gain.setTargetAtTime(0.12 * (0.5 + 0.5 * sg), t, 0.8); STS.sea.lp.frequency.setTargetAtTime(240 + 160 * sg, t, 0.8); }
  STS.breeze.g.gain.setTargetAtTime(0.02 + 0.045 * gust * gust, t, 0.5); STS.breeze.bp.frequency.setTargetAtTime(500 + 500 * gust, t, 0.5); STS.leaves.gain.setTargetAtTime(0.01 * gust * gust, t, 0.3);
  STS.pool.gain.setTargetAtTime(0.03, t, 1); STS.pool2.gain.setTargetAtTime(0.022, t, 1);
  let near = null, nd = 1e9; for (const b of ST.boats || []) if (b.m.visible && b.type === 'motor') { const d = b.m.position.length(); if (d < nd) { nd = d; near = b; } }
  if (near) { sndSetPos(STS.boatP, near.m.position.x, near.m.position.y, near.m.position.z); STS.boat.g.gain.setTargetAtTime(0.05, t, 2); STS.boat.o.frequency.setTargetAtTime(68 + near.v * 1.5, t, 1); } else STS.boat.g.gain.setTargetAtTime(0, t, 2); }
function stGull(t, x, y, z) { const c = SND.ctx, p = sndPanner(x, y, z, 14); p.connect(STS.bus); const n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) { const t0 = t + i * rnd(0.32, 0.45), o = c.createOscillator(); o.type = 'sawtooth'; const f0 = rnd(1500, 1900); o.frequency.setValueAtTime(f0 * 0.75, t0); o.frequency.linearRampToValueAtTime(f0, t0 + 0.06); o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t0 + 0.3);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 2.5; const g = c.createGain(); env(g, t0, 0.03, 0.04, 0.3); o.connect(bp); bp.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 0.4); } }
// a small chapel bell: a few strokes, each a bundle of a bell's slightly out-of-tune partials dying away
function stBell(t) { const c = SND.ctx, at = ST.chapelAt || [-24, -12, -27], p = sndPanner(at[0], at[1], at[2], 30); p.connect(STS.bus); const n = 3 + Math.floor(Math.random() * 3), f0 = rnd(560, 640);
  for (let i = 0; i < n; i++) { const t0 = t + i * rnd(1.5, 1.8); for (const [r, a, d] of [[0.5, 0.25, 4.5], [1, 0.5, 3.2], [1.19, 0.3, 2.4], [1.5, 0.22, 2.0], [2.0, 0.28, 1.6], [2.74, 0.12, 1.0], [3.4, 0.08, 0.7]]) {
      const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f0 * r * (1 + rnd(-0.003, 0.003)); const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.05 * a, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(g); g.connect(p); o.start(t0); o.stop(t0 + d + 0.05); } } }
function stSoundTick(t) { const N = STS.next; if (!N) return;
  if (t > N.gull && ENV.el > -4) { const a = rnd(-1.5, 1.5); stGull(t + 0.05, Math.sin(a) * rnd(30, 90), rnd(-60, 10), -Math.cos(a) * rnd(30, 110)); N.gull = t + rnd(18, 50); }
  if (t > N.bell) { if (N.bell) stBell(t + 0.05); N.bell = t + rnd(150, 330); }
  // (v67) rarer things: a scooter on the path above, a dog in Firostefani, a ferry's horn far below in the caldera, a neighbour's bouzouki after dark
  const c = SND.ctx, out = (x, y, z, r) => { const p = sndPanner(x, y, z, r); p.connect(STS.bus); return p; };
  if (t > (N.moto || 0)) { if (N.moto) { const p = out(-40, 12, 30, 20); kitMoped(c, p, t + 0.1, [[-60, 30], [-10, 26], [40, 30]], rnd(8, 12), 0.025); } N.moto = t + rnd(110, 300); }
  if (t > (N.dog || 0)) { if (N.dog) kitDog(c, out(rnd(-200, -80), 30, rnd(60, 160), 60), t + 0.1, 0.02); N.dog = t + rnd(160, 420); }
  if (t > (N.horn || 0)) { if (N.horn) stHorn(t + 0.1); N.horn = t + rnd(300, 700); }
  if (t > (N.pluck || 0)) { if (N.pluck && ENV.el < -3) kitPluck(c, out(-14, -3, -12, 12), t + 0.2, 0.02); N.pluck = t + rnd(90, 240); } }
// a ferry's horn far down in the caldera, echoing off the cliffs
function stHorn(t) { const c = SND.ctx, p = sndPanner(rnd(-1500, 500), -300, -2500, 600); p.connect(STS.bus);
  for (const [dt, v] of [[0, 1], [1.4, 0.25]]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 98; const o2 = c.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = 147; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    const g = c.createGain(); g.gain.setValueAtTime(0, t + dt); g.gain.linearRampToValueAtTime(0.05 * v, t + dt + 0.25); g.gain.setValueAtTime(0.05 * v, t + dt + 2.2); g.gain.linearRampToValueAtTime(0, t + dt + 3.0);
    o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(p); o.start(t + dt); o2.start(t + dt); o.stop(t + dt + 3.1); o2.stop(t + dt + 3.1); } }
// ---------- viewpoints ----------
function stSpots() { const [tx, tz] = ST.table; return [
  { id: 'st-table', name: 'The terrace table', cap: 'A cold freddo cappuccino, figs and yoghurt, and the whole caldera in front of you.', p: [tx, tz + 0.66], y: 1.29, look: [tx + 120, -60, tz - 600], walk: [tx + 0.6, tz + 1.2], seat: true },
  { id: 'st-pool', name: 'The infinity pool', cap: 'Turquoise water running out to the edge, and nothing beyond it but the Aegean.', p: [2.75, -1.3], y: 1.62, look: [28, -120, -420], walk: [2.75, -1.3] },
  { id: 'st-lounger', name: 'The sun lounger', cap: 'Stretch out by the pool under the parasol, with the open sky over the caldera.', p: [0.2, -1.88], y: 1.06, look: [122, -30, -276], walk: [1.15, -1.15], seat: true },
  { id: 'st-cave', name: 'The cave suite', cap: 'Cool, shaded and softly lit, with the terrace and the sea framed in the arched doorway.', p: [0.65, 2.45], y: 1.62, look: [-45, -14, -120], walk: [0.65, 2.45] }]; }
function stWalk(x, z) { if (x > -3.98 && x < 4.02 && z > -4.98 && z < -0.06) return true; if (x > -1.55 && x < 0.05 && z >= -0.1 && z < 0.5) return true; return x > -2.3 && x < 2.3 && z >= 0.45 && z < 4.28; }
function stPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm], R = (x0, z0, x1, z1, c) => { const [a, b] = T(x0, z0); g.fillStyle = c; g.fillRect(a, b, (x1 - x0) * PLAN.ppm, (z1 - z0) * PLAN.ppm); };
  g.fillStyle = '#1d4f86'; g.fillRect(0, 0, W, H); R(-4.3, -5.3, 4.4, 0.2, '#e9e4da'); R(ST.PX0, ST.PZ0, ST.PX1, ST.PZ1, '#3cc0cc'); R(-2.44, 0.35, 2.44, 4.35, '#f4ecdc'); R(-1.6, -0.05, 0.1, 0.4, '#f4ecdc'); PLAN.img = cv; return cv; }
// ---------- no on-screen controls here: a long press brings them back for a few seconds ----------
const ST_PTR = { x: 0, y: 0 };
function stCleanUI() { document.body.classList.add('clean'); if (ST.cleanInit) return; ST.cleanInit = true; setTimeout(() => { if (document.body.classList.contains('clean')) toast('Tap the small button at the top right, or press and hold the view, to show the controls'); }, 1800); let t0 = 0, x0 = 0, y0 = 0, tm = null; const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => { t0 = performance.now(); x0 = ST_PTR.x = e.clientX; y0 = ST_PTR.y = e.clientY; clearTimeout(tm); ST.lp = false; tm = setTimeout(() => { if (Math.hypot(ST_PTR.x - x0, ST_PTR.y - y0) < 16) { ST.lp = true; stToggleUI(); } }, 600); });
  cv.addEventListener('pointermove', e => { ST_PTR.x = e.clientX; ST_PTR.y = e.clientY; }); cv.addEventListener('pointerup', e => { clearTimeout(tm); if (!ST.lp && performance.now() - t0 > 700 && Math.hypot(e.clientX - x0, e.clientY - y0) < 12) stToggleUI(); ST.lp = true; }); cv.addEventListener('pointercancel', () => clearTimeout(tm));
  cv.addEventListener('contextmenu', e => { e.preventDefault(); if (!ST.lp && Math.hypot(ST_PTR.x - x0, ST_PTR.y - y0) < 16) { ST.lp = true; clearTimeout(tm); stToggleUI(); } });
  const ub = document.getElementById('uiBtn'); if (ub) ub.onclick = e => { e.stopPropagation(); stToggleUI(); };
  addEventListener('keydown', e => { if (e.key === 'u' || e.key === 'U') stToggleUI(); }); }
function stToggleUI() { const b = document.body; if (b.classList.contains('clean')) { b.classList.remove('clean'); clearTimeout(ST.uiT); ST.uiT = setTimeout(() => { if (!document.querySelector('.sheet.open')) b.classList.add('clean'); }, 9000); } else b.classList.add('clean'); }
defineLoc({
  id: 'santorini', name: 'Santorini, Greece', short: 'A cave suite above the caldera', brand: 'Santorini', title: 'Santorini · Imerovigli',
  blurb: 'A private cave suite in the cliffs of Imerovigli: a cold freddo on the terrace, an infinity pool over the caldera and the sun going down beside Therasia.',
  lat: 36.4325, lon: 25.4227, tz: 3, bearing: 282, doy: 178, startHour: 18.0, weather: 'clear', exposure: 1.0, morningHour: 10,
  // rooms (v50): the cave (no ceiling plane: it is a vault), lit through its arched door and the small window; the sunset comes straight in
  rooms: { boxes: [{ a: [-2.44, 0, 0.35], b: [2.44, 3.0, 4.35], walls: 'xXyzZ', ref: [0.2, 1.1, 2.4] }], windows: [{ room: 0, o: [-1.6, 0, 0.35], u: [1.7, 0, 0], v: [0, 2.45, 0], k: 1, beam: true }, { room: 0, o: [1.18, 0.82, 0.35], u: [0.74, 0, 0], v: [0, 1.0, 0], k: 0.9, beam: true }],
    gamma: 0.75, lo: 0.34, hi: 1.8, ao: 0.4, aoR: 0.32, aoMin: 0.45, beamK: 0.85 }, autoAO: { str: 0.34, r: 0.2 },
  site: { x0: -8, z0: -8, x1: 8, z1: 8 }, nav: { x0: -4.2, z0: -5.2, nx: 36, nz: 40 }, plan: { x0: -5, z0: -6, x1: 5, z1: 5.5 },
  spotIds: ['st-table', 'st-pool', 'st-lounger', 'st-cave'], turnDown: { msg: 'Turn-down: the cave lights low, the lamps warm, the bed turned down' }, surfaceY: () => 0, walkable: (x, z) => stWalk(x, z),
  stages: [['Unpacking the photo textures', 4, () => stTexLoad()],
    ['Mixing the lime wash', 8, () => { genWaterNormal(); genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); genRattan(); makeMaterials(); stMats(); stMatsTable(); physSkyInit(); }],
    ['Carving the cave', 10, () => { buildStCave(); buildStFacade(); buildStTerrace(); buildStPool(); buildStInterior(); buildStTerraceFurniture(); buildStBreakfast(); buildStPlants(); }],
    ['Raising the caldera', 14, () => { buildStTerrain(); buildStNeighbours(); buildStScree(); buildStVillages(); }],
    ['Filling the caldera', 6, () => { buildStSea(); buildStBoats(); buildStClouds(); }]],
  afterMerge: () => { }, update: dt => stUpdate(dt), spots: () => stSpots(),
  seats: () => [{ id: 'main', label: 'The terrace table', spot: 'st-table' }, { id: 'lounger', label: 'The sun lounger', spot: 'st-lounger' }],
  start: () => { camera.far = 60000; camera.updateProjectionMatrix();
    // only the far scenery goes into the sea's mirror: the suite and its neighbours stand 300 m up on the cliff, so their reflections
    // would fall at the foot of it, out of sight; leaving them out keeps the capture to a handful of materials (v59)
    if (ST.landR) { const bx = new THREE.Box3(), sp = new THREE.Sphere(); seaReflAdd(ST.landR, ...scene.children.filter(o => o !== ST.sea && o !== ST.clouds && o !== skyMesh && o !== ST.farLights && !o.isPoints && !o.isSprite && !o.isLight && !o.isCamera && !(o.material && o.material.transparent)
      && (bx.setFromObject(o), !bx.isEmpty() && (bx.getBoundingSphere(sp), sp.radius > 400 || Math.hypot(sp.center.x, sp.center.z) - sp.radius > 120)))); seaReflAll(ST.landR); }
    setMode('walk'); WALK.x = ST.table[0] + 0.6; WALK.z = ST.table[1] + 1.2; WALK.y = 1.6; WALK.yaw = 0; WALK.pitch = 0; WALK.seat = null; TOUR.i = 0; ST.auto = true; stCleanUI();
    if (!SCENV.QA) { sitAt(stSpots()[0]); ENV.sunset = null; ENV.hour = 18.0; ENV.rate = 0.0055; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: '', groupNames: { string: 'Cave lights', lanterns: 'Lanterns', barlamps: 'Bedside lamps' },
  sunsetLede: 'Sit at the terrace table with a cold freddo and watch the caldera turn gold, then pink, then deep blue.', music: 'none', ambience: 'santorini', quiet: true,
  soundInit: (c, loop) => stSoundInit(c, loop), soundUpdate: t => stSoundUpdate(t), soundTick: t => stSoundTick(t),
  plights: [['stCave', 6.5, 0, 0.5, 0xffb070], ['stBedL', 2.8, 3, 0.22, 0xffbe80], ['stBedR', 2.8, 3, 0.22, 0xffbe80], ['stTable', 2.6, 1, 0.32], ['stDoorL', 4.6, 1, 0.65], ['stPoolL', 3.6, 1, 0.45]],
  envPost: (el, sd, dt) => stEnvPost(el, sd, dt), qaKeys: [['terrace', [-1.4, -3.9]], ['table', [-2.15, -2.8]], ['pool', [2.75, -1.3]], ['cave', [0.5, 2.2]]], qaWalk: [-1.4, -3.9],
  rainCover: () => [-2.44, 0.35, 2.44, 4.35, 2.9], planImage: () => stPlanImage(), recenterYaw: 0, shadowR: 10, lightsEl: 2
});
