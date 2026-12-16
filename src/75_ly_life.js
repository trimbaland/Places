// ===================== 75 LYNGEN: LIGHT, LIFE, SOUND AND THE PLACE DEFINITION =====================
// Mid-December at 69.7°N: the sun stays 3° below the horizon at noon, so the "day" is a long midday twilight (warm behind the cabin to the south,
// a pink band over the Alps to the north), then the blue hour, then night and the aurora. Time starts at 13:00 and runs on to late night.
// ---------- the look: a grade and sky colours keyed to the sun's depth below the horizon ----------
const LY_LOOK = [
  { el: -2.5, Kn: 0.3, Ti: 0, ex: 2.6, am: 1.3, Gc: 1.0, Bw: 0.12, Zr: 0.5, Up: 0.1, gain: [1.0, 0.99, 1.02], lift: [0.012, 0.012, 0.026], gam: [1, 1, 1], sat: 1.14, con: 1.03, k: 0.85, A: '#f2a46e', B: '#7d86a8', C: '#d6a6b8', D: '#6d8cc4', Lb: 0.25 },
  { el: -5, Kn: 0.3, Ti: 0, ex: 1.75, am: 1.4, Gc: 1.0, Bw: 0.1, Zr: 0.48, Up: 0.1, gain: [0.99, 1.0, 1.03], lift: [0.008, 0.011, 0.03], gam: [1, 1, 1], sat: 1.15, con: 1.04, k: 0.86, A: '#d98a70', B: '#4f5c8c', C: '#9c86ac', D: '#3e5ea6', Lb: 0.35 },
  { el: -8, Kn: 0.32, Ti: 0, ex: 1.4, am: 1.5, Gc: 0.8, Bw: 0.05, Zr: 0.42, Up: 0.05, gain: [0.98, 1.0, 1.05], lift: [0.004, 0.01, 0.034], gam: [1, 1, 1], sat: 1.15, con: 1.06, k: 0.88, A: '#8c6680', B: '#2a4284', C: '#22408a', D: '#142c6a', Lb: 0.5 },
  { el: -11, Kn: 0.35, Ti: 0, ex: 1.2, am: 1.7, Gc: 0.4, Bw: 0.04, Zr: 0.4, Up: 0, gain: [0.98, 1.0, 1.04], lift: [0.003, 0.009, 0.03], gam: [1, 1, 1], sat: 1.12, con: 1.07, k: 0.88, A: '#463c60', B: '#13244c', C: '#11244e', D: '#0a1838', Lb: 0.6 },
  { el: -15, Kn: 0.35, Ti: 0, ex: 1.15, am: 1.8, Gc: 0, Bw: 0.03, Zr: 0.4, Up: 0, gain: [0.98, 1.0, 1.03], lift: [0.002, 0.007, 0.022], gam: [1, 1, 1], sat: 1.12, con: 1.08, k: 0.85, A: '#1c1e32', B: '#0a1226', C: '#091224', D: '#050b1a', Lb: 0.6 },
  { el: -22, Kn: 0.35, Ti: 0, ex: 1.1, am: 1.8, Gc: 0, Bw: 0.03, Zr: 0.4, Up: 0, gain: [0.98, 1.0, 1.03], lift: [0.002, 0.006, 0.018], gam: [1, 1, 1], sat: 1.12, con: 1.08, k: 0.85, A: '#0c0e18', B: '#060a14', C: '#050912', D: '#03060c', Lb: 0.5 }];
const lyLin = h => { const c = new THREE.Color(h); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; };
for (const L of LY_LOOK) for (const k of ['A', 'B', 'C', 'D']) if (typeof L[k] === 'string') L[k] = lyLin(L[k]);
function lyLookAt(el) { const K = LY_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const mix = (x, y) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f, o = {}; for (const k in a) o[k] = mix(a[k], b[k]); return o; }
function lyArtSkyJS(v, pc, L, sd) { if (L.k < 0.001) return pc; const vy = Math.max(v[1], 0), hl = Math.hypot(v[0], v[2]) || 1, sl = Math.hypot(sd.x, sd.z) || 1, tw = clamp(((v[0] * sd.x + v[2] * sd.z) / (hl * sl)) * 0.5 + 0.5, 0, 1);
  const p1 = Math.pow(tw, 4), p2 = Math.pow(tw, 6), s1 = sstep(0, L.Bw, vy), s2 = sstep(0.06, L.Zr, vy), lw = [0.2126, 0.7152, 0.0722];
  const tg = [0, 1, 2].map(c => { const hz = L.B[c] + (L.A[c] - L.B[c]) * p1, md0 = L.C[c] + (L.A[c] - L.C[c]) * 0.3 * p2, m1 = hz + (md0 - hz) * s1; return m1 + (L.D[c] - m1) * s2; });
  const lt = Math.max(tg[0] * lw[0] + tg[1] * lw[1] + tg[2] * lw[2], 1e-4), lp = pc[0] * lw[0] + pc[1] * lw[1] + pc[2] * lw[2], bo = (1 + L.Lb * Math.exp(-vy * 9) * Math.pow(tw, 3)) * (1 - L.Up * sstep(0.03, 0.3, vy) * tw * tw);
  const o = tg.map((c, j) => pc[j] + (c / lt * lp * bo - pc[j]) * L.k), le = (o[0] * lw[0] + o[1] * lw[1] + o[2] * lw[2]) * SHU.uArtEx.value, ex = Math.max(le - L.Kn, 0), kn = (L.Kn + ex / (1 + ex * L.Gc)) / Math.max(le, L.Kn);
  return o.map(c => c * kn); }
// ---------- the light: the twilight sky, starlight, the aurora's green over the snow, the stove, the lanterns and the cabin's windows ----------
const LY_AUR_COL = [0.16, 1.0, 0.42];
function lyEnvPost(el, sd, dt) {
  physSkyUpdate(); const s = [sd.x, sd.y, sd.z], turb = PSKY.turb, U = SHU, snow = ENV.snow || 0;
  U.uSunCol.value.setRGB(0, 0, 0);
  { const ec = Math.max(el + 4, -2), cs = physSunJS([sd.x, Math.sin(ec * DEG), sd.z], turb), ci = 1.6 * sstep(-8, 1, el); U.uCloudSun.value.setRGB(cs[0] * ci + 0.02, cs[1] * ci * 0.95 + 0.02, cs[2] * ci + 0.03); }
  const zen = physSkyJS([0, 1, 0], s, turb), ring = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * TAU, e = 0.42; return physSkyJS([Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], s, turb); });
  const avg = [0, 1, 2].map(c => (zen[c] * 2 + ring.reduce((t, r) => t + r[c], 0)) / 8), LK = LY.look = lyLookAt(el);
  // the aurora: how visible (it needs the sky dark) and how much it lights the snow
  const vis = sstep(-6.5, -12.5, el) * (1 - 0.85 * snow), aL = lyAurLight() * vis; LY.aurVis = vis;
  if (LY.aurU) LY.aurU.uI.value = vis * 0.3; if (LY.aurMesh) { const on = vis > 0.002 || LY.warm > 0; LY.aurMesh.visible = on; LY.glowMesh.visible = on; }
  const ak = aL * 0.004, sk = 0.011 * sstep(-8, -16, el);
  hemi.color.setRGB(avg[0] * 0.85 + sk * 0.7 + ak * LY_AUR_COL[0], avg[1] * 0.85 + sk * 0.85 + ak * LY_AUR_COL[1], avg[2] * 0.85 + sk * 1.5 + ak * LY_AUR_COL[2]);
  hemi.groundColor.setRGB(avg[0] * 0.75 + sk * 0.6 + ak * LY_AUR_COL[0] * 0.6, avg[1] * 0.75 + sk * 0.7 + ak * LY_AUR_COL[1] * 0.6, avg[2] * 0.75 + sk * 1.2 + ak * LY_AUR_COL[2] * 0.6);
  // twilight modelling (v50): the sky is far brighter towards the sun below the horizon, so the hemisphere light leans that way and takes
  // that side's colour, and the slopes facing it (the Alps' southern flanks, the cabin's south side) catch the glow while the rest go blue
  { const tw = sstep(-15, -3.5, el) * (1 - 0.8 * snow), hs = Math.hypot(sd.x, sd.z) || 1, ux = sd.x / hs, uz = sd.z / hs, t = 0.62 * tw;
    hemi.position.set(ux * Math.sin(t), Math.cos(t), uz * Math.sin(t));
    const sn = physSkyJS([ux * 0.96, 0.28, uz * 0.96], s, turb), an = physSkyJS([-ux * 0.96, 0.28, -uz * 0.96], s, turb), k1 = 0.8 * tw, k2 = 0.6 * tw;
    hemi.color.setRGB(lerp(hemi.color.r, (zen[0] + 2 * sn[0]) / 3 * 1.1, k1), lerp(hemi.color.g, (zen[1] + 2 * sn[1]) / 3 * 1.1, k1), lerp(hemi.color.b, (zen[2] + 2 * sn[2]) / 3 * 1.1, k1));
    hemi.groundColor.setRGB(lerp(hemi.groundColor.r, an[0] * 0.7, k2), lerp(hemi.groundColor.g, an[1] * 0.75, k2), lerp(hemi.groundColor.b, an[2] * 0.85, k2)); }
  hemi.intensity = LK.am; U.uAmbCol.value.setRGB(hemi.color.r * 0.9 * hemi.intensity, hemi.color.g * 0.9 * hemi.intensity, hemi.color.b * 0.9 * hemi.intensity);
  // no sun and no moon tonight: a faint light from the aurora's direction takes the directional light's place
  { const ad = new THREE.Vector3(0.25, 0.9, -0.36).normalize(); sunLight.position.copy(ad).multiplyScalar(80); sunLight.color.setRGB(LY_AUR_COL[0], LY_AUR_COL[1], LY_AUR_COL[2]); sunLight.intensity = aL * 0.012 + 0.02 * sstep(-2, -6, el) * (1 - vis); U.uMoonDir.value.set(0.3, -0.6, -0.74).normalize(); }
  U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con;
  U.uArtK.value = LK.k; U.uArtA.value.setRGB(...LK.A); U.uArtB.value.setRGB(...LK.B); U.uArtC.value.setRGB(...LK.C); U.uArtD.value.setRGB(...LK.D); U.uArtLb.value = LK.Lb; U.uArtGc.value = LK.Gc; U.uArtBw.value = LK.Bw; U.uArtZr.value = LK.Zr; U.uArtUp.value = LK.Up; U.uArtTi.value = LK.Ti; U.uArtKn.value = LK.Kn; U.uSunR.value = 0.0085; U.uSunGl.value = 0;
  // haze takes the horizon sky's colour; snowfall thickens it and closes in the sky
  const hs = Math.hypot(sd.x, sd.z) || 1, hx = sd.x / hs, hz = sd.z / hs, ce = Math.cos(1.5 * DEG), se = Math.sin(1.5 * DEG);
  const hA = lyArtSkyJS([-hx * ce, se, -hz * ce], physSkyJS([-hx * ce, se, -hz * ce], s, turb), LK, sd), hT = lyArtSkyJS([hx * ce, se, hz * ce], physSkyJS([hx * ce, se, hz * ce], s, turb), LK, sd);
  U.uHazeCol.value.setRGB(hA[0] + ak * 0.05, hA[1] + ak * 0.25, hA[2] + ak * 0.1); U.uHazeSun.value.setRGB(hT[0], hT[1], hT[2]); U.uHazeSunAmt.value = 1; U.uHazeDen.value = 0.00006 * (1 + snow * 18); U.uHazeY0.value = LY.WL; U.uHazeK.value = 1 / 1600; U.uHazeInt.value = 1;
  U.uCloud.value = Math.max(0.05, 0.92 * snow); U.uCloudDark.value = 0.6 * snow;
  renderer.toneMappingExposure = lerp(1.0, 2.2, sstep(-3, -12, el)) * LK.ex * lerp(1, ENV.adapt, 0.3) * (LOC.exposure || 1); U.uArtEx.value = renderer.toneMappingExposure;
  // the lights' colours for the shaders that light themselves
  const F = LY.fire, fI = F ? F.light.intensity : 0;
  if (LY.tubU) { LY.tubU.uFire.value.setRGB(1.0 * fI, 0.48 * fI, 0.18 * fI); if (F) LY.tubU.uFireP.value.copy(F.light.position); const ln = ENV.sw && ENV.sw.lanterns ? ENV.lampF : 0; LY.tubU.uLamp.value.setRGB(0.6 * ln, 0.36 * ln, 0.14 * ln); if (PL.lyLant) LY.tubU.uLampP.value.set(...PL.lyLant); }
  if (LY.steamU) { const a = U.uAmbCol.value; LY.steamU.uL.value.setRGB(a.r * 1.6 + 0.002 + ak * 1.2 * LY_AUR_COL[0], a.g * 1.6 + 0.002 + ak * 1.2 * LY_AUR_COL[1], a.b * 1.6 + 0.003 + ak * 1.2 * LY_AUR_COL[2]); LY.steamU.uF.value.setRGB(0.16 * fI, 0.07 * fI, 0.025 * fI); }
  if (LY.seaU) { const cw = ENV.sw && ENV.sw.string ? 1 : 0; LY.seaU.uWarm.value.setRGB(0.9 * cw, 0.55 * cw, 0.25 * cw); }
  if (LY.houseU) LY.houseU.uLit.value = 0.6 + 0.4 * sstep(-3, -10, el); if (LY.farU) LY.farU.uOn.value = 0.5 + 0.5 * sstep(-3, -10, el);
  if (LY.tdG) LY.tdG.visible = (ENV.tdn || 0) > 0.5;
  if (LY.emberU && F) LY.emberU.uEmb.value = 0.7 + 0.4 * F.flick + 0.6 * F.flare;
}
// ---------- per-frame life ----------
function lyUpdate(dt) {
  // v84: the headset draws 64 of the 120 steam puffs, each a little denser (they are overdraw right in front of the face)
  if (LY.steamM) { const lite = SHU.uLite.value > 0.5; LY.steamM.geometry.instanceCount = lite ? 64 : 120; LY.steamU.uA.value = lite ? 1.45 : 1; }
  const t = ENV.time; LY.u.uGust.value = clamp(0.35 + 0.35 * Math.sin(t * 0.17) * Math.sin(t * 0.061 + 1.3) + 0.3 * Math.max(0, Math.sin(t * 0.41 + 2.0)) ** 6, 0, 1.1);
  lyAurState(dt); if (LY.warm > 0) LY.warm--;
  for (const f of LY.fires) f.update(dt);
  for (const s of LY.steam) if (s.update) s.update();
  if (LY.tray) { LY.tray.position.y = 0.006 * Math.sin(t * 1.1) + 0.003 * Math.sin(t * 2.3 + 1); LY.tray.rotation.z = 0.012 * Math.sin(t * 0.9); LY.tray.rotation.x = 0.01 * Math.sin(t * 1.3 + 2); }
  lyFlueUpdate(dt); lyReflStep();
  if (LY.snow) LY.snow.update(dt, LY.u.uGust.value, ENV.snow || 0);
  if (LY.auto && !ENV.sunset && ENV.hour > 22.5) ENV.rate = 0;
}
// ---------- sound: the tub's water, the stove crackling, a breeze in the birches, the fjord at the rocks; ravens at twilight, a dog across the water ----------
const LYS = {};
function lySoundInit(c, loop) {
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; const bg = c.createGain(); bg.gain.value = 1; lp.connect(bg); bg.connect(SND.amb); LYS.bus = lp; LYS.busG = bg;
  const out = (pos, ref) => { const p = sndPanner(pos[0], pos[1], pos[2], ref); p.connect(LYS.bus); return p; }, [tx, tz] = LY.TUB, [sx, sz] = LY.STOVE;
  // the tub: hot water moving round you, a soft slop against the staves
  { const s = loop(SND.noise), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.9; const am = c.createGain(); am.gain.value = 0.6; const lfo = c.createOscillator(); lfo.frequency.value = 0.37; const lg = c.createGain(); lg.gain.value = 0.35; lfo.connect(lg); lg.connect(am.gain);
    const g = c.createGain(); g.gain.value = 0; s.connect(bp); bp.connect(am); am.connect(g); g.connect(out([tx, LY.WY, tz], 1.2)); lfo.start(); LYS.tub = g; }
  // the stove: a low roar and a dry crackle
  { const s = loop(SND.pink), lp2 = c.createBiquadFilter(); lp2.type = 'lowpass'; lp2.frequency.value = 260; const g = c.createGain(); g.gain.value = 0; s.connect(lp2); lp2.connect(g); g.connect(out([sx, 0.4, sz], 1.4)); LYS.roar = g;
    const s2 = loop(SND.noise), hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2200; const am = c.createGain(); am.gain.value = 0; const g2 = c.createGain(); g2.gain.value = 0; s2.connect(hp); hp.connect(am); am.connect(g2); g2.connect(out([sx, 0.4, sz], 1.4)); LYS.crk = { g: g2, am }; LYS.stoveP = out([sx, 0.4, sz], 1.4); }
  // the breeze, and thin twigs whistling in it
  { const s = loop(SND.noise), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.6; const g = c.createGain(); g.gain.value = 0; s.connect(bp); bp.connect(g); g.connect(LYS.bus); LYS.breeze = { g, bp };
    const s2 = loop(SND.noise), bp2 = c.createBiquadFilter(); bp2.type = 'bandpass'; bp2.frequency.value = 3400; bp2.Q.value = 2; const g2 = c.createGain(); g2.gain.value = 0; s2.connect(bp2); bp2.connect(g2); g2.connect(out([-5, 4, 1], 6)); LYS.twigs = g2; }
  // the fjord lapping at the rocks below the deck
  { const s = loop(SND.pink), lp3 = c.createBiquadFilter(); lp3.type = 'lowpass'; lp3.frequency.value = 420; const g = c.createGain(); g.gain.value = 0; s.connect(lp3); lp3.connect(g); g.connect(out([-1, LY.WL, -12], 5)); LYS.lap = { g, lp: lp3 }; }
  LYS.next = { raven: 0, dog: 0, pop: 0, bub: 0, car: 0 }; }
function lySoundUpdate(t) { if (!LYS.tub) return; const cp = camera.position, inside = sstep(LY.CZ0 + 0.1, LY.CZ0 + 1.0, cp.z) * (Math.abs(cp.x) < LY.CX ? 1 : 0), gust = LY.u.uGust.value, F = LY.fire;
  if (SND.murmurBus) SND.murmurBus.gain.setTargetAtTime(0, t, 0.4);
  LYS.bus.frequency.setTargetAtTime(lerp(18000, 900, inside), t, 0.25); LYS.busG.gain.setTargetAtTime(lerp(1, 0.5, inside), t, 0.25);
  LYS.tub.gain.setTargetAtTime(0.026, t, 1); LYS.roar.gain.setTargetAtTime(0.05 * (F ? 0.7 + 0.5 * F.flare : 1), t, 0.3);
  LYS.crk.g.gain.setTargetAtTime(0.012 * (F ? 0.6 + 0.8 * F.flare : 1), t, 0.2); LYS.crk.am.gain.setTargetAtTime(Math.random() < 0.3 ? 1 : 0.15, t, 0.02);
  LYS.breeze.g.gain.setTargetAtTime(0.012 + 0.04 * gust * gust, t, 0.6); LYS.breeze.bp.frequency.setTargetAtTime(380 + 420 * gust, t, 0.6); LYS.twigs.gain.setTargetAtTime(0.004 * gust * gust * gust, t, 0.5);
  { const sw = 0.5 + 0.5 * Math.sin(ENV.time * 0.23) * Math.sin(ENV.time * 0.083 + 1); LYS.lap.g.gain.setTargetAtTime(0.03 + 0.03 * sw, t, 0.7); LYS.lap.lp.frequency.setTargetAtTime(300 + 260 * sw, t, 0.7); } }
// a log settling with a pop
function lyPop(t) { const c = SND.ctx, b = c.createBufferSource(); b.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = rnd(1200, 3200); bp.Q.value = 1.2; const g = c.createGain(); env(g, t, 0.002, rnd(0.04, 0.09), rnd(0.05, 0.12)); b.connect(bp); bp.connect(g); g.connect(LYS.stoveP); b.start(t, rnd(0, 2)); b.stop(t + 0.2); }
// a bubble breaking at the surface by the stove's inlet
function lyBubble(t) { const c = SND.ctx, [sx, sz] = LY.STOVE, [tx, tz] = LY.TUB, p = sndPanner((sx + tx) / 2, LY.WY, (sz + tz) / 2, 0.8); p.connect(LYS.bus); const o = c.createOscillator(); o.type = 'sine'; const f = rnd(500, 1300); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 1.8, t + 0.05);
  const g = c.createGain(); env(g, t, 0.004, 0.015, 0.07); o.connect(g); g.connect(p); o.start(t); o.stop(t + 0.1); }
// a raven's croak somewhere along the shore
function lyRaven(t, x, y, z) { const c = SND.ctx, p = sndPanner(x, y, z, 18); p.connect(LYS.bus); const n = 1 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) { const t0 = t + i * rnd(0.45, 0.7), o = c.createOscillator(); o.type = 'sawtooth'; const f0 = rnd(300, 420); o.frequency.setValueAtTime(f0, t0); o.frequency.linearRampToValueAtTime(f0 * 0.82, t0 + 0.22);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 3; const am = c.createGain(); am.gain.value = 1; const lfo = c.createOscillator(); lfo.frequency.value = 38; const lg = c.createGain(); lg.gain.value = 0.6; lfo.connect(lg); lg.connect(am.gain);
    const g = c.createGain(); env(g, t0, 0.02, 0.06, 0.26); o.connect(bp); bp.connect(am); am.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 0.3); lfo.start(t0); lfo.stop(t0 + 0.3); } }
// a dog barking far across the water
function lyDog(t) { const c = SND.ctx, p = sndPanner(-1800, 0, -2400, 400); p.connect(LYS.bus); const n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) { const t0 = t + i * rnd(0.35, 0.6), o = c.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(rnd(420, 520), t0); o.frequency.exponentialRampToValueAtTime(rnd(260, 320), t0 + 0.12);
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; const g = c.createGain(); env(g, t0, 0.01, 0.025, 0.16); o.connect(lp); lp.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 0.2); } }
function lySoundTick(t) { const N = LYS.next; if (!N) return;
  if (t > N.pop) { if (N.pop) lyPop(t + 0.02); N.pop = t + rnd(0.6, 4.5); }
  if (t > N.bub) { if (N.bub) lyBubble(t + 0.02); N.bub = t + rnd(0.4, 2.6); }
  if (t > N.raven && ENV.el > -9) { if (N.raven) { const a = rnd(-2, 2); lyRaven(t + 0.05, Math.sin(a) * rnd(25, 80), rnd(3, 18), -Math.cos(a) * rnd(25, 80) + 20); } N.raven = t + rnd(25, 70); }
  if (t > N.dog) { if (N.dog) lyDog(t + 0.05); N.dog = t + rnd(90, 240); }
  // (v67) rarer things: the church across the fjord striking the hours, snow sliding off the roof, the cabin's timbers cracking in the cold,
  // a fishing boat chugging up the fjord, a Tengmalm's owl in the birches after dark
  const c = SND.ctx; { const h = Math.floor(ENV.hour); if (h !== N.hour) { if (N.hour !== undefined) { const p = sndPanner(-2600, 40, -3200, 600); p.connect(LYS.bus); kitBell(c, p, t + 0.4, 233, ((h + 11) % 12) + 1, 3.2, 0.05); } N.hour = h; } }
  if (t > (N.roof || 0)) { if (N.roof) lyRoofSlide(t + 0.05); N.roof = t + rnd(240, 600); }
  if (t > (N.crack || 0)) { if (N.crack) lyCrack(t + 0.05); N.crack = t + rnd(70, 260); }
  if (t > (N.boat || 0)) { if (N.boat) lyBoat(t + 0.1); N.boat = t + rnd(420, 900); }
  if (t > (N.owl || 0)) { if (N.owl && ENV.el < -11) { const p = sndPanner(rnd(-30, 30), 8, rnd(25, 60), 40); p.connect(LYS.bus); kitOwl(c, p, t + 0.1, 0.03); } N.owl = t + rnd(150, 420); } }
function lyRoofSlide(t) { const c = SND.ctx, p = sndPanner(rnd(-3, 3), 3.2, 6, 6); p.connect(LYS.bus); const b = c.createBufferSource(); b.buffer = SND.pink || SND.noise; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.linearRampToValueAtTime(260, t + 1.6);
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.5); g.gain.setValueAtTime(0.05, t + 1.0); g.gain.linearRampToValueAtTime(0.12, t + 1.25); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
  b.connect(lp); lp.connect(g); g.connect(p); b.start(t); b.stop(t + 2.3); }
function lyCrack(t) { const c = SND.ctx, p = sndPanner(rnd(-3.8, 3.8), rnd(1, 4), rnd(3.5, 8.8), 3); p.connect(LYS.bus); const b = c.createBufferSource(); b.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = rnd(900, 1800); bp.Q.value = 1.5;
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); b.connect(bp); bp.connect(g); g.connect(p); b.start(t); b.stop(t + 0.12); }
function lyBoat(t) { const c = SND.ctx, D = 110, p = sndPanner(-2400, 0, -1600, 500); p.connect(LYS.bus); if (p.positionX) { p.positionX.setValueAtTime(-2400, t); p.positionX.linearRampToValueAtTime(2600, t + D); p.positionZ.setValueAtTime(-1600, t); p.positionZ.linearRampToValueAtTime(-1900, t + D); }
  const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = rnd(36, 44); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 170; const am = c.createGain(); am.gain.value = 0.6; const lfo = c.createOscillator(); lfo.frequency.value = o.frequency.value / 6.5; const lg = c.createGain(); lg.gain.value = 0.4; lfo.connect(lg); lg.connect(am.gain);
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.16, t + D * 0.3); g.gain.setValueAtTime(0.16, t + D * 0.7); g.gain.linearRampToValueAtTime(0, t + D); o.connect(lp); lp.connect(am); am.connect(g); g.connect(p); o.start(t); o.stop(t + D + 0.1); lfo.start(t); lfo.stop(t + D + 0.1); }
// ---------- viewpoints, walking, the plan ----------
function lySpots() { const [tx, tz] = LY.TUB, b = LY.bench || [1.67, 2.62]; return [
  { id: 'ly-deck', name: 'The deck', cap: 'Snow on the boards, the tub steaming beside you and the whole fjord in front.', p: [-1.3, 0.9], y: 1.62, look: [-60, 30, -300], walk: [-1.3, 0.9] },
  { id: 'ly-tub', name: 'The hot tub', cap: 'Up to your shoulders in hot cedar water, a mug of cocoa by your hand, the sky wide open over the fjord.', p: [tx, tz + 0.42], y: 0.88, look: [tx - 70, 36, tz - 300], walk: [-1.05, 0.25], seat: true },
  { id: 'ly-bench', name: 'The bench by the glass', cap: 'Wrapped in a reindeer hide against the warm glass, the tub steaming in front of you.', p: [b[0], b[1] - 0.06], y: 1.2, look: [-40, 22, -300], walk: [b[0], 1.9], seat: true },
  { id: 'ly-bed', name: 'In bed under the glass', cap: 'Propped on the pillows with the throw over your feet, the sky filling the glass gable.', p: [LY.BED[0] - 0.3, LY.BED[1] + 0.2], y: 1.16, look: [-30, 40, -300], walk: [LY.BED[0] - 1.15, LY.BED[1] - 0.2], seat: true },
  { id: 'ly-cabin', name: 'Inside the cabin', cap: 'By the wood stove, looking out through the glass at the steaming tub and the sky.', p: [-1.4, 5.6], y: 1.62, look: [0.2, 1.6, -10], walk: [-1.4, 5.6] }]; }
function lyWalk(x, z) { if (x > LY.DX0 + 0.05 && x < LY.DX1 - 0.05 && z > LY.DZ0 + 0.05 && z < LY.DZ1 + 0.05) return true; if (x > -1.95 && x < 0.0 && z >= 2.9 && z < 3.35) return true; return x > -LY.CX + 0.22 && x < LY.CX - 0.22 && z > LY.CZ0 + 0.1 && z < LY.CZ1 - 0.22; }
function lyPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm], R = (x0, z0, x1, z1, c) => { const [a, b] = T(x0, z0); g.fillStyle = c; g.fillRect(a, b, (x1 - x0) * PLAN.ppm, (z1 - z0) * PLAN.ppm); };
  g.fillStyle = '#e8eef4'; g.fillRect(0, 0, W, H); R(LY.DX0, LY.DZ0, LY.DX1, LY.DZ1, '#9a8f84'); R(-LY.CX, LY.CZ0, LY.CX, LY.CZ1, '#c9a27a');
  { const [a, b] = T(LY.TUB[0], LY.TUB[1]); g.fillStyle = '#7a4a2a'; g.beginPath(); g.arc(a, b, LY.TRO * PLAN.ppm, 0, TAU); g.fill(); g.fillStyle = '#2a2a2a'; g.beginPath(); g.arc(a, b, LY.TRI * PLAN.ppm, 0, TAU); g.fill(); }
  PLAN.img = cv; return cv; }
// ---------- the aurora's own controls: chips in the Time sheet, a row on the headset panel ----------
const LY_AUR_MODES = [['auto', 'Auto'], ['quiet', 'Quiet'], ['dance', 'Dancing'], ['corona', 'Corona']];
function lyUI() {
  document.querySelectorAll('[data-w="snow"]').forEach(b => { b.style.display = 'inline-block'; b.textContent = 'Snow'; });
  document.querySelectorAll('[data-w="rain"],[data-w="shower"],[data-w="partly"]').forEach(b => { b.style.display = 'none'; });
  const sh = document.getElementById('sheetTime'); if (sh && !document.getElementById('lyAur')) { const h = document.createElement('h3'); h.textContent = 'Northern lights'; const d = document.createElement('div'); d.className = 'chips'; d.id = 'lyAur';
    d.innerHTML = LY_AUR_MODES.map(([k, l]) => `<button data-aur="${k}">${l}</button>`).join(''); sh.appendChild(h); sh.appendChild(d); d.querySelectorAll('[data-aur]').forEach(b => { b.onclick = () => lyAurMode(b.dataset.aur); }); }
  lyUIChips(); }
function lyUIChips() { document.querySelectorAll('[data-aur]').forEach(b => b.classList.toggle('on', LY.aur && b.dataset.aur === LY.aur.mode)); }
function lyAction(act) {
  if (act === 'lystove') { if (LY.fire) LY.fire.kick(0.9, 8); for (let i = 0; i < 6; i++) lyFlueUpdate(0.2); if (SND.on && LYS.stoveP) { const t = SND.ctx.currentTime; lyPop(t + 0.02); lyPop(t + 0.15); } toast('You feed the stove another birch log'); return true; }
  if (act === 'lytub') { if (SND.on && LYS.bus) { const t = SND.ctx.currentTime; for (let i = 0; i < 4; i++) lyBubble(t + i * 0.06); } toast('39°C, and minus nine in the air'); return true; }
  return false; }
// ---------- loading ----------
function lyAfterMerge() {
  lyReflInclude(); if (LY.aurMesh) { LY.refl.inc.add(LY.aurMesh); LY.refl.inc.add(LY.glowMesh); }
  try { const m = localStorage.getItem('ly-aurora'); if (m && LY_AUR_HOLD[m] || m === 'auto') LY.aur.mode = m; } catch (e) { }
  SHU.uMwK.value = 0.8;   // (v67: the Milky Way's pole is now set by the engine from the real sky)
  // the capture's shader variants (tone mapping off) compile now, the aurora's included even if the sky is still light
  LY.warm = 4; if (LY.aurMesh) { LY.aurMesh.visible = true; LY.glowMesh.visible = true; } lyAurState(0, true); lyReflAll(); }
defineLoc({
  id: 'lyngen', name: 'Lyngen Alps, Norway', short: 'A hot tub under the northern lights', brand: 'Lyngen', title: 'Lyngen · Northern lights',
  blurb: 'A wood-fired hot tub on a snowy deck above Lyngenfjord in the polar night: the midday twilight fades over the Lyngen Alps, and the aurora takes over the sky.',
  lat: 69.73, lon: 20.42, tz: 1, bearing: 340, doy: 348, startHour: 12.25, weather: 'clear', exposure: 1.0, morningHour: 11.5,
  // rooms (v50): the cabin behind its glass gable (twilight is the only daylight here, so it counts from far below the horizon)
  rooms: { boxes: [{ a: [-3.82, 0, 3.06], b: [3.82, 5.0, 8.82], walls: 'xXyZ', ref: [0, 1.1, 5.9] }], windows: [{ room: 0, o: [-3.9, 0.08, 3.06], u: [7.8, 0, 0], v: [0, 2.62, 0], k: 0.9 }, { room: 0, o: [-2.0, 2.75, 3.06], u: [4.0, 0, 0], v: [0, 1.5, 0], k: 0.55 }],
    gamma: 0.75, lo: 0.36, hi: 1.7, ao: 0.42, aoR: 0.34, aoMin: 0.45, dayEl: [-14, -4] }, autoAO: { str: 0.34, r: 0.22, max: 1.2 },
  site: { x0: -6, z0: -5, x1: 6, z1: 11 }, nav: { x0: -3.6, z0: -2.7, nx: 32, nz: 48 }, plan: { x0: -5, z0: -4, x1: 5.5, z1: 10 },
  spotIds: ['ly-deck', 'ly-tub', 'ly-bench', 'ly-bed', 'ly-cabin'], turnDown: { el0: -6, el1: -9, msg: 'Turn-down: the cabin lamp low, candles lit, the bed turned down' }, surfaceY: () => 0, walkable: (x, z) => lyWalk(x, z),
  xrOptionsLabel: 'Northern lights', xrOptions: () => LY_AUR_MODES.map(([id, label]) => ({ id, label, on: !!LY.aur && LY.aur.mode === id })), xrOption: id => lyAurMode(id),
  xrWeather: [['clear', 'Clear'], ['snow', 'Snowing']],
  xrTimes: () => [['Midday twilight', 12.0], ['Blue hour', 14.0], ['First aurora', 15.0], ['Aurora', 16.5], ['Late night', 21.5]],
  timeChips: [['now', 'As it is'], ['noon', 'Midday twilight'], ['blue', 'Blue hour'], ['aurora', 'Aurora'], ['night', 'Late night']], timeMap: { noon: 12.0, blue: 14.0, aurora: 16.5, night: 21.5 },
  duskRange: [12.6, 16.2], duskLabel: 'Watch the light go (10 min)',
  stages: [['Unpacking the photo textures', 6, () => lyTexLoad()],
    ['Oiling the cedar', 8, () => { genWaterNormal(); genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); genRattan(); makeMaterials(); lyMats(); physSkyInit(); }],
    ['Building the deck and the cabin', 10, () => { buildLyDeck(); buildLyTub(); buildLyStove(); buildLyCabin(); buildLyDeckProps(); }],
    ['Raising the Lyngen Alps', 14, () => { buildLyTerrain(); buildLyRocks(); }],
    ['Filling the fjord', 8, () => { buildLySea(); buildLyTrees(); buildLyFar(); LY.snow = kitSnow({ x0: -16, x1: 16, z0: -22, z1: 2.8, h: 12, G: LY.WL, n: 2400 }); }],
    ['Waiting for the aurora', 4, () => { buildLyAurora(); }]],
  afterMerge: () => lyAfterMerge(), update: dt => lyUpdate(dt), spots: () => lySpots(),
  seats: () => [{ id: 'main', label: 'The hot tub', spot: 'ly-tub' }, { id: 'bench', label: 'The bench by the glass', spot: 'ly-bench' }, { id: 'bed', label: 'In bed under the glass', spot: 'ly-bed' }],
  start: () => { camera.far = 150000; camera.updateProjectionMatrix(); setMode('walk'); WALK.x = -1.3; WALK.z = 0.9; WALK.y = 1.6; WALK.yaw = 0; WALK.pitch = 0; WALK.seat = null; TOUR.i = 0; LY.auto = true; lyUI();
    if (!SCENV.QA) { sitAt(lySpots()[1]); ENV.sunset = null; ENV.hour = 12.25; ENV.rate = 0.012; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look and tap the deck to walk. Tap the stove to feed it, a lantern to light it, the water to feel it.',
  groupNames: { string: 'Cabin lights', lanterns: 'Lanterns', barlamps: 'Candles' }, sunsetLede: 'Sink into the hot tub as the midday twilight fades over the Alps and the northern lights take over the sky.', music: 'none', ambience: 'lyngen', quiet: true,
  soundInit: (c, loop) => lySoundInit(c, loop), soundUpdate: t => lySoundUpdate(t), soundTick: t => lySoundTick(t), action: act => lyAction(act),
  plights: [['lyLamp', 6.5, 0, 0.32, 0xffc080], ['lyGlow', 6.5, 0, 0.26, 0xffb070], ['lyLant', 3.4, 1, 0.26, 0xffa050]],
  envPost: (el, sd, dt) => lyEnvPost(el, sd, dt), qaKeys: [['deck', [-1.3, 0.9]], ['bench', [1.7, 1.9]], ['cabin', [-1.4, 5.6]], ['steps', [-2.85, -2.2]]], qaWalk: [-1.3, 0.9],
  rainCover: () => [-LY.CX, LY.CZ0, LY.CX, LY.CZ1, LY.EAVE], planImage: () => lyPlanImage(), recenterYaw: 0, shadowR: 12, lightsEl: 0
});
