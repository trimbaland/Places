// ===================== 85 THE GRAND RIAD: LIFE (dusk over the courtyard, the lanterns lighting one by one, the uplights, listening mode, sound, viewpoints, the tour, defineLoc) =====================
// 31 March in Marrakech (lat 31.63, UTC+1): sunset about 19:50. Time starts with the sun 4 degrees up: gold leaves the courtyard floor, then the
// top gallery, the square of sky overhead turns from apricot to deep blue, the lanterns light round the galleries about a second apart, then the
// fountain's and the pool's uplights come on and the first stars appear. It runs on into the night and holds at about 21:40.
// No call to prayer: the brief asks for Ollie's own recording or nothing (GR.adhan is the hook if he sends one).
const GR_LOOK = [
  { el: 30, Kn: 0.3, Ti: 0, ex: 0.95, am: 1.0, Gc: 2.5, Bw: 0.09, Zr: 0.5, Up: 0, gain: [1.05, 1.0, 0.94], lift: [0.01, 0.006, 0], gam: [1, 1, 1], sat: 1.16, con: 1.04, k: 0.5, A: '#e8e2d8', B: '#c8d8ec', C: '#9cc0ec', D: '#6a9ee0', cs: [1, 1, 1] },
  { el: 10, Kn: 0.3, Ti: 0.05, ex: 1.0, am: 1.05, Gc: 3.5, Bw: 0.09, Zr: 0.5, Up: 0.1, gain: [1.05, 1.0, 0.94], lift: [0.014, 0.006, 0], gam: [1, 1, 1], sat: 1.08, con: 1.05, k: 0.6, A: '#f2d4b0', B: '#d4d4e2', C: '#b8c8e4', D: '#9cb4dc', cs: [1, 1, 1] },
  { el: 3, Kn: 0.2, Ti: 0.15, ex: 1.18, am: 1.25, Gc: 5.0, Bw: 0.09, Zr: 0.55, Up: 0.45, gain: [1.04, 1.0, 0.97], lift: [0.02, 0.006, 0.012], gam: [1, 1, 1], sat: 1.04, con: 1.06, k: 0.85, A: '#f8a050', B: '#e0a8a4', C: '#f0b494', D: '#d9b3b4', cs: [1, 1, 1] },
  { el: 0, Kn: 0.18, Ti: 0.2, ex: 1.32, am: 1.45, Gc: 7.0, Bw: 0.08, Zr: 0.6, Up: 0.7, gain: [1.04, 0.98, 0.95], lift: [0.026, 0.004, 0.03], gam: [1, 1, 1], sat: 1.08, con: 1.06, k: 0.92, A: '#f69048', B: '#cc8ca8', C: '#eca088', D: '#c8a8bc', cs: [1, 1, 1] },
  { el: -3, Kn: 0.24, Ti: 0.15, ex: 1.25, am: 1.5, Gc: 3.0, Bw: 0.06, Zr: 0.42, Up: 0.25, gain: [1.03, 0.98, 0.99], lift: [0.012, 0.006, 0.045], gam: [1, 1, 1], sat: 1.18, con: 1.05, k: 0.9, A: '#f09460', B: '#7c70b0', C: '#5c7cc4', D: '#2e5cb0', cs: [1, 1, 1] },
  { el: -7, Kn: 0.35, Ti: 0, ex: 1.1, am: 1.5, Gc: 0.6, Bw: 0.05, Zr: 0.36, Up: 0.1, gain: [1.0, 0.99, 1.0], lift: [0.006, 0.01, 0.05], gam: [1, 1, 1], sat: 1.15, con: 1.05, k: 0.9, A: '#d47a68', B: '#34569e', C: '#26529e', D: '#173f94', cs: [1, 1, 1] },
  { el: -13, Kn: 0.35, Ti: 0, ex: 1.15, am: 1.7, Gc: 0, Bw: 0.03, Zr: 0.4, Up: 0, gain: [1.0, 0.99, 1.0], lift: [0, 0.01, 0.04], gam: [1, 1, 1], sat: 1.1, con: 1.08, k: 0.85, A: '#8a5248', B: '#142a58', C: '#0e2a68', D: '#04163a', cs: [1, 1, 1] }];
const grLin = h => { const c = new THREE.Color(h); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; };
for (const L of GR_LOOK) for (const k of ['A', 'B', 'C', 'D']) if (typeof L[k] === 'string') L[k] = grLin(L[k]);
function grLookAt(el) { const K = GR_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const mix = (x, y) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f, o = {}; for (const k in a) o[k] = mix(a[k], b[k]); return o; }
function grArtSkyJS(v, pc, L, sd) { if (L.k < 0.001) return pc; const vy = Math.max(v[1], 0), hl = Math.hypot(v[0], v[2]) || 1, sl = Math.hypot(sd.x, sd.z) || 1, tw = clamp(((v[0] * sd.x + v[2] * sd.z) / (hl * sl)) * 0.5 + 0.5, 0, 1);
  const p1 = Math.pow(tw, 4), p2 = Math.pow(tw, 6), s1 = sstep(0, L.Bw, vy), s2 = sstep(0.06, L.Zr, vy), lw = [0.2126, 0.7152, 0.0722];
  const tg = [0, 1, 2].map(c => { const hz = L.B[c] + (L.A[c] - L.B[c]) * p1, md0 = L.C[c] + (L.A[c] - L.C[c]) * 0.3 * p2, m1 = hz + (md0 - hz) * s1; return m1 + (L.D[c] - m1) * s2; });
  const lt = Math.max(tg[0] * lw[0] + tg[1] * lw[1] + tg[2] * lw[2], 1e-4), lp = pc[0] * lw[0] + pc[1] * lw[1] + pc[2] * lw[2], bo = (1 + 0.1 * Math.exp(-vy * 9) * Math.pow(tw, 3)) * (1 - L.Up * sstep(0.03, 0.3, vy) * tw * tw);
  const o = tg.map((c, j) => pc[j] + (c / lt * lp * bo - pc[j]) * L.k), le = (o[0] * lw[0] + o[1] * lw[1] + o[2] * lw[2]) * SHU.uArtEx.value, ex = Math.max(le - L.Kn, 0), kn = (L.Kn + ex / (1 + ex * L.Gc)) / Math.max(le, L.Kn);
  return o.map(c => c * kn); }
// ---------- the lanterns' dusk sequence: each lantern's target is on once the sun is 1.2 degrees down and its turn has come (about a second apart) ----------
const GR_LAN_EL = -1.2, GR_LAN_GAP = 0.95;
function grLanState(el, dt) {
  const L = GR.lan, U = GR.lanU; if (!U || !L.length) return 0; const S = GR.seq = GR.seq || { t0: null, v: new Array(L.length).fill(0), lit: new Array(L.length).fill(false) }, t = ENV.time;
  const snap = typeof QA_STATE !== 'undefined' && QA_STATE.freeze, want = GR.listen || el < GR_LAN_EL; if (!want && el > GR_LAN_EL + 1.0) S.t0 = null;
  if (want && S.t0 === null) S.t0 = GR.ready && !snap && (GR.listen || el > GR_LAN_EL - 1.5) ? t + 0.6 : t - 1e3;
  const on = ENV.sw.string !== false; let sum = 0, nC = 0;
  for (let i = 0; i < L.length; i++) { const due = S.t0 !== null && t > S.t0 + i * GR_LAN_GAP, tgt = on && due ? 1 : 0;
    if (tgt && !S.lit[i]) { S.lit[i] = true; S.ign = S.ign || {}; S.ign[i] = t; if (SND.on && GRS.c && t - S.t0 < 200) grLanClick(L[i]); } if (!tgt) S.lit[i] = false;
    S.v[i] = snap ? tgt : S.v[i] + (tgt - S.v[i]) * Math.min(1, dt * (tgt ? 2.2 : 3.5)); let v = S.v[i];
    if (!snap && S.ign && S.ign[i] && t - S.ign[i] < 0.7) v *= 0.6 + 0.4 * Math.abs(Math.sin((t - S.ign[i]) * 37 + i));
    U.uLan.value[i] = v; if (!L[i].roof) { sum += v; nC++; } }
  return nC ? sum / nC : 0; }
// ---------- the light: sun, sky and haze from the physical atmosphere with an art grade; the lanterns, candles, chandelier and uplights after sunset ----------
const _grGold = new THREE.Color(1.0, 0.74, 0.46);   // v94: a low sun pulled from red-orange towards gold, or the ochre walls all burn the same orange
function grEnvPost(el, sd, dt) {
  physSkyUpdate(); const s = [sd.x, sd.y, sd.z], turb = PSKY.turb;
  // the sky drawn brighter than the physical sky that lights the scene: from a shaded courtyard the square of evening sky looks luminous
  { const base = PSKY.u && PSKY.u.uScale.value === 1 ? 1 : 8, dk = sstep(-8, 2, el); SHU.uPhys.value = base * lerp(lerp(1.1, 2.0, sstep(-3, 1, el) * (1 - sstep(4, 12, el))), lerp(1.1, 2.3, dk), GR.inK || 0); }   // v93: from the roof the low-sun sky was drawn so dark that apricot read as brown
  const T = physSunJS(s, turb), sunI = 3.0, up = sstep(-1.2, 0.6, el);
  SHU.uSunCol.value.setRGB(T[0] * sunI * up, T[1] * sunI * up, T[2] * sunI * up);
  if (el > -2.5) { const m = Math.max(T[0], T[1], T[2], 1e-4); sunLight.color.setRGB(T[0] / m, T[1] / m, T[2] / m).lerp(_grGold, 0.45 * (1 - sstep(4, 14, el))); sunLight.intensity = 2.7 * up * Math.min(1, m * 1.15) * (1 - 0.78 * ENV.dark); }
  const zen = physSkyJS([0, 1, 0], s, turb), ring = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * TAU, e = 0.42; return physSkyJS([Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], s, turb); });
  const avg = [0, 1, 2].map(c => (zen[c] * 2 + ring.reduce((t, r) => t + r[c], 0)) / 8), night = sstep(-4, -14, el);
  hemi.color.setRGB(avg[0] * 0.85 + 0.004 * night, avg[1] * 0.85 + 0.006 * night, avg[2] * 0.85 + 0.013 * night);
  hemi.groundColor.setRGB(avg[0] * 0.62 + T[0] * 0.22 * up, avg[1] * 0.5 + T[1] * 0.16 * up, avg[2] * 0.42 + T[2] * 0.12 * up);
  const LK = GR.look = grLookAt(el), U = SHU; { const tw = sstep(-1.5, -6, el) * (1 - 0.35 * sstep(-9, -15, el)), hl = (hemi.color.r + hemi.color.g + hemi.color.b) / 3; hemi.color.lerp(new THREE.Color(hl, hl, hl), 0.3 * tw); hemi.intensity = LK.am * (1 + 2.4 * tw); } U.uAmbCol.value.setRGB(hemi.color.r * 0.9 * hemi.intensity, hemi.color.g * 0.9 * hemi.intensity, hemi.color.b * 0.9 * hemi.intensity);
  U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con; if (U.uGradeN) U.uGradeN.value = 0;
  U.uArtK.value = LK.k; U.uArtA.value.setRGB(...LK.A); U.uArtB.value.setRGB(...LK.B); U.uArtC.value.setRGB(...LK.C); U.uArtD.value.setRGB(...LK.D); U.uArtLb.value = 0.1; U.uArtGc.value = LK.Gc; U.uArtBw.value = LK.Bw; U.uArtZr.value = LK.Zr; U.uArtUp.value = LK.Up; U.uArtTi.value = LK.Ti; U.uArtKn.value = LK.Kn; U.uSunR.value = 0.0085; U.uSunGl.value = 0.22 * sstep(14, 2, el);
  const hs = Math.hypot(sd.x, sd.z) || 1, hx = sd.x / hs, hz = sd.z / hs, ce = Math.cos(1.5 * DEG), se = Math.sin(1.5 * DEG);
  const hA = grArtSkyJS([-hx * ce, se, -hz * ce], physSkyJS([-hx * ce, se, -hz * ce], s, turb), LK, sd), hT = grArtSkyJS([hx * ce, se, hz * ce], physSkyJS([hx * ce, se, hz * ce], s, turb), LK, sd);
  U.uHazeCol.value.setRGB(hA[0], hA[1], hA[2]); U.uHazeSun.value.setRGB(hT[0], hT[1], hT[2]); U.uHazeSunAmt.value = 1; U.uHazeDen.value = 0.00028 * (1 + ENV.dark * 2); U.uHazeY0.value = 0; U.uHazeK.value = 1 / 900; U.uHazeInt.value = 1;
  // inside the courtyard or the salon the eye opens up a little (the walls keep the sky's light out)
  const cp = camera.position, inK = cp.y < 7.5 && Math.abs(cp.x) < 5.6 && cp.z > -12.6 && cp.z < 6.4 ? 1 : 0, snap = typeof QA_STATE !== 'undefined' && QA_STATE.freeze; GR.inK = snap || GR.inK === undefined ? inK : GR.inK + (inK - GR.inK) * Math.min(1, dt * 1.5);
  renderer.toneMappingExposure = (el > 0 ? lerp(0.6, 0.47, sstep(0, 14, el)) : lerp(0.6, 2.1, sstep(0, -10, el))) * LK.ex * lerp(1, 1.3, GR.inK * sstep(-7, 1, el)) * (GR.listen ? 0.85 : 1) * lerp(1, ENV.adapt, 0.3) * (LOC.exposure || 1); U.uArtEx.value = renderer.toneMappingExposure;
  { const h = ENV.hour < 12 ? ENV.hour + 24 : ENV.hour, md = dirAzEl(120 + (h - 21.5) * 9, clamp(18 + (h - 21.5) * 7, 6, 45)); U.uMoonDir.value.copy(md); if (el < -2.5) { sunLight.position.copy(md).multiplyScalar(80); sunLight.color.setRGB(0.6, 0.7, 1.0); sunLight.intensity = 0.15 * night; } }
  // the place's own lights
  const S = ENV.sw, dark = clamp(1 - sstep(-3, 6, el), 0, 1), fl = 0.88 + 0.12 * Math.sin(ENV.time * 11.3) * Math.sin(ENV.time * 6.1 + 1.0);
  const lanF = grLanState(el, dt), cand = (S.lanterns !== false ? 1 : 0) * (0.35 + 0.65 * dark), chand = (S.barlamps !== false ? 1 : 0) * (0.25 + 0.75 * dark);
  if (GR.lanU) { GR.lanU.uK.value = 0.13; GR.lanU.uHalo.value = 0.32; GR.lanU.uCore.value = 1.5; }
  U.uLightOn.value.set(lanF * 0.22, cand * 0.28, 0, chand * 0.16); U.uPT0.value.setRGB(1.0, 0.68, 0.36); U.uPT1.value.setRGB(1.0, 0.72, 0.42); U.uPT2.value.setRGB(1, 1, 1); U.uPT3.value.setRGB(1.0, 0.82, 0.6);
  HALO_GRP.value.set(lanF * 0.9 * fl, cand * 0.9 * fl, 0.85 * sstep(-1, -7, el), chand * 0.22);
  for (const P of PLIGHTS) { const on = P.k === 'grCourtW' || P.k === 'grCourtE' ? lanF * (0.92 + 0.08 * fl) : P.k === 'grAlc' ? cand * fl : P.k === 'grSalon' ? chand : 0; P.L.intensity = on * P.mult; }
  const M = MATS; if (M.grFlame) M.grFlame.emissiveIntensity = (S.lanterns !== false ? 1 : 0) * 4.0 * fl; if (M.grWax) M.grWax.emissiveIntensity = cand * 0.3;
  if (M.grBulb) M.grBulb.emissiveIntensity = 0.25 + 1.3 * chand; if (M.grCrystal) M.grCrystal.emissiveIntensity = 0.18 * chand; if (M.grWinGlow) M.grWinGlow.emissiveIntensity = 0.7 * chand * dark; if (M.grVoile) M.grVoile.emissiveIntensity = 0.12 * chand * dark;
  if (M.grWinL) M.grWinL.emissiveIntensity = 1.4 * sstep(0, -6, el); if (M.grKout) M.grKout.emissiveIntensity = 0.55 * sstep(-2, -7, el);
  // the uplights in the fountain and the pool come on a little after the lanterns
  { const tu = el < -3.6 || GR.listen ? 1 : 0; GR.upV = snap ? tu : (GR.upV || 0) + (tu - (GR.upV || 0)) * Math.min(1, dt * 0.4); } if (GR.waterU) { GR.waterU.uUp.value = 0.16 * GR.upV; GR.waterU.uUpP.value = 0.26 * GR.upV; }
  // the far views: the photos carry their own light; by night they turn to dark blue, with a scatter of lit windows in the medina
  const day = sstep(-1, 6, el), blue = sstep(1, -4, el) * (1 - sstep(-6, -12, el)), nk = sstep(-6, -13, el);
  const kA = [lerp(1.0, 1.06, 1 - day) * (1 - blue) * (1 - nk) + 0.42 * blue + 0.05 * nk, (1 - blue) * (1 - nk) * 0.98 + 0.46 * blue + 0.06 * nk, (1 - blue) * (1 - nk) * 1.0 + 0.7 * blue + 0.11 * nk];
  if (GR.bandA) GR.bandA.U.uK.value.set(...kA);
  if (GR.bandM) { GR.bandM.U.uK.value.set(kA[0] * 0.95, kA[1] * 0.95, kA[2] * 0.95); GR.bandM.U.uLights.value = 3.0 * sstep(-2, -8, el); }
}
// ---------- per frame: swifts, petals, the odd aircraft, the voile stirring, holding the night ----------
function grUpdate(dt) {
  const t = ENV.time, el = ENV.el;
  if (GR.swifts) { const d = new THREE.Object3D(), vis = sstep(-3.5, 1.5, el) * (GR.listen ? 0 : 1), im = GR.swifts;
    GR.swiftP.forEach((p, i) => { const a = p.ph + t * p.w, x = p.cx + Math.cos(a) * p.r, z = p.cz + Math.sin(a) * p.r, y = p.h + Math.sin(t * 0.7 + i) * 3;
      d.position.set(x, vis > 0.01 ? y : -200, z); d.rotation.set(Math.sin(t * 3 + i) * 0.3, -a - (p.w > 0 ? 0 : PI), Math.sin(t * 2.2 + i * 2) * 0.4); const fl = 0.75 + 0.25 * Math.sin(t * 18 + i * 3); d.scale.set(p.s * fl, p.s, p.s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    im.instanceMatrix.needsUpdate = true; im.material.opacity = vis; }
  if (GR.petals) { const d = new THREE.Object3D(), y = GR.fount.wy + 0.004; GR.petalP.forEach((p, i) => { p.a += p.w * dt; p.rot += dt * 0.05; d.position.set(Math.cos(p.a) * p.r, y, Math.sin(p.a) * p.r); d.rotation.set(-PI / 2, 0, p.rot); d.updateMatrix(); GR.petals.setMatrixAt(i, d.matrix); });
    GR.petals.instanceMatrix.needsUpdate = true; }
  if (GR.plane) { const P = GR.plane, nk = sstep(-6, -12, el); GR.planeT = (GR.planeT || 0) + dt; const per = 150, ph = (GR.planeT % per) / per, a = ph * 1.6 - 0.8, alt = 0.75;
    P.position.set(Math.sin(a) * 6000 + 900, 6000 * Math.sin(alt), -Math.cos(a) * 6000 - 1200); P.material.opacity = nk * (ph < 0.6 ? 1 : 0) * (Math.sin(t * 6.3) > 0.6 ? 1 : 0.25); }
  if (GR.stirU) { const g = Math.max(0, Math.sin(t * 0.21) * Math.sin(t * 0.073 + 1.3)); GR.stirU.value = g * g * 1.2 + 0.08 * Math.sin(t * 0.9); }
  if (GR.auto && !ENV.sunset && !GR.listen && ENV.hour > SUNSET_H + 1.85) ENV.rate = 0;
}
// ---------- listening mode: fountain only, at a low level; the lights drop to lantern glow (late evening) and the clock slows right down ----------
function grListen(on) {
  on = on === undefined ? !GR.listen : !!on; if (on === GR.listen) return; GR.listen = on;
  if (on) { GR.listenPrev = { hour: ENV.hour, rate: ENV.rate }; ENV.sunset = null; ENV.hour = Math.max(ENV.hour, SUNSET_H + 1.4); ENV.rate = 0.0004; ENV.sw.string = true; }
  else if (GR.listenPrev) { ENV.hour = GR.listenPrev.hour; ENV.rate = GR.listenPrev.rate; }
  if (typeof uiTime === 'function') uiTime(); grUIChips(); toast(on ? 'Listening mode: the fountain and the lanterns' : 'Listening mode off');
}
function grUI() { const sh = document.getElementById('sheetTime'); if (sh && !document.getElementById('grListen')) { const h = document.createElement('h3'); h.textContent = 'Listening mode'; const d = document.createElement('div'); d.className = 'chips'; d.id = 'grListen';
    d.innerHTML = '<button data-grl="1">On</button><button data-grl="0">Off</button>'; sh.appendChild(h); sh.appendChild(d); d.querySelectorAll('[data-grl]').forEach(b => { b.onclick = () => grListen(b.dataset.grl === '1'); }); } grUIChips(); }
function grUIChips() { document.querySelectorAll('[data-grl]').forEach(b => b.classList.toggle('on', (b.dataset.grl === '1') === !!GR.listen)); }
function grAction(act) { if (act === 'grFount') { toast('Orange-blossom water? Just the fountain.'); return true; } return false; }
// ---------- sound: the fountain (close, positional), swifts high overhead, sparrows in the citrus trees, the medina far off, a click as each lantern lights, crickets at night ----------
const GRS = {};
function grSoundInit(c, loop) {
  GRS.c = c; const F = GR.fount || { wy: 0.3 };
  { const s = loop(SND.noise), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2100; f.Q.value = 0.55; const f2 = c.createBiquadFilter(); f2.type = 'highshelf'; f2.frequency.value = 5000; f2.gain.value = -6;
    const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(f2); f2.connect(gg); const p = sndPanner(0, 0.6, 0, 1.4); gg.connect(p); p.connect(SND.amb); GRS.fount = gg; }
  { const s = loop(SND.pink), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 650; f.Q.value = 0.8; const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(gg); const p = sndPanner(0, 0.4, 0, 1.2); gg.connect(p); p.connect(SND.amb); GRS.fount2 = gg; }
  { const s = loop(SND.pink), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380; const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(gg); gg.connect(SND.amb); GRS.hum = gg; }
  GRS.next = { swift: c.currentTime + 2, bird: c.currentTime + 1, cricket: c.currentTime + 3 };
}
function grLanClick(l) { const c = GRS.c, t = c.currentTime + 0.01, s = c.createBufferSource(); s.buffer = SND.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2800; f.Q.value = 2.5; const g = c.createGain(); env(g, t, 0.003, 0.05, 0.12);
  const p = sndPanner(l.x, l.y, l.z, 1.5); s.connect(f); f.connect(g); g.connect(p); p.connect(SND.amb); s.start(t, Math.random()); s.stop(t + 0.15);
  // the soft whump of the flame catching
  const s2 = c.createBufferSource(); s2.buffer = SND.pink; const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 420; const g2 = c.createGain(); env(g2, t + 0.05, 0.04, 0.05, 0.4); s2.connect(f2); f2.connect(g2); g2.connect(p); s2.start(t + 0.05, Math.random()); s2.stop(t + 0.5); }
// a swift's scream: a shrill buzzy trill sweeping down, from high up and moving
function grSwift(t, x, y, z) { const c = GRS.c, p = sndPanner(x, y, z, 14); p.connect(SND.amb); const d = 0.35 + Math.random() * 0.5, f0 = 5600 + Math.random() * 1600;
  const o = c.createOscillator(), m = c.createOscillator(), mg = c.createGain(), g = c.createGain(); o.type = 'sawtooth'; m.frequency.value = 55 + Math.random() * 40; mg.gain.value = 900;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.82, t + d); m.connect(mg); mg.connect(o.frequency);
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f0 * 0.95; bp.Q.value = 1.8; o.connect(bp); bp.connect(g); g.connect(p); env(g, t, 0.03, 0.035, d);
  o.start(t); m.start(t); o.stop(t + d + 0.05); m.stop(t + d + 0.05); }
function grCricket(t) { const c = GRS.c, p = sndPanner(-6 + Math.random() * 12, 0.5, -16 - Math.random() * 12, 6); p.connect(SND.amb); const f = 4300 + Math.random() * 300;
  for (let i = 0; i < 3; i++) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(p); env(g, t + i * 0.07, 0.005, 0.012, 0.05); o.start(t + i * 0.07); o.stop(t + i * 0.07 + 0.06); } }
function grSoundUpdate(t) { if (!GRS.fount) return; if (SND.murmurBus) SND.murmurBus.gain.setTargetAtTime(0, t, 0.4);
  const L = GR.listen, day = sstep(-4, 6, ENV.el), cp = camera.position, inSalon = cp.z < -5.8 && cp.y < 6, roof = cp.y > 7.5;
  const fk = L ? 0.45 : 1; GRS.fount.gain.setTargetAtTime(0.05 * fk * (inSalon ? 0.35 : 1) * (roof ? 0.4 : 1), t, 0.5); GRS.fount2.gain.setTargetAtTime(0.03 * fk * (inSalon ? 0.35 : 1) * (roof ? 0.4 : 1), t, 0.5);
  GRS.hum.gain.setTargetAtTime(L ? 0 : (0.006 + 0.012 * day) * (roof ? 2.2 : 1), t, 1.2); }
function grSoundTick(t) { const N = GRS.next; if (!N || GR.listen) return; const el = ENV.el;
  if (t > N.swift && el > -3 && GR.swiftP) { const p = GR.swiftP[Math.floor(Math.random() * GR.swiftP.length)], a = p.ph + ENV.time * p.w; const n = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) grSwift(t + 0.05 + i * (0.15 + Math.random() * 0.3), p.cx + Math.cos(a) * p.r, p.h, p.cz + Math.sin(a) * p.r); N.swift = t + 4 + Math.random() * 9; }
  if (t > N.bird && el > 0 && el < 40) { const tr = GR.trees && GR.trees[Math.floor(Math.random() * 2)]; if (tr && Math.random() < 0.7) birdCall(t + 0.05, tr.x, tr.top - 0.3, tr.z); N.bird = t + 3 + Math.random() * 7; }
  if (t > N.cricket && el < -4) { grCricket(t + 0.05); N.cricket = t + 0.7 + Math.random() * 1.6; }
  // (v67) rarer things beyond the walls: a moped down a derb, a dog, a neighbour's oud after dark, a far-off wedding's drums and ululation
  const c = GRS.c, out = (x, y, z, r) => { const p = sndPanner(x, y, z, r); p.connect(SND.amb); return p; };
  if (t > (N.moto || 0)) { if (N.moto) { const a = rnd(0, TAU), p = out(Math.cos(a) * 40, 2, Math.sin(a) * 40, 25); kitMoped(c, p, t + 0.1, [[Math.cos(a) * 60, Math.sin(a) * 60], [Math.cos(a + 0.8) * 35, Math.sin(a + 0.8) * 35], [Math.cos(a + 1.6) * 60, Math.sin(a + 1.6) * 60]], rnd(7, 11), 0.02); } N.moto = t + rnd(70, 200); }
  if (t > (N.dog || 0)) { if (N.dog) kitDog(c, out(rnd(-150, 150), 8, rnd(-150, 150), 60), t + 0.1, 0.015); N.dog = t + rnd(150, 400); }
  if (t > (N.oud || 0)) { if (N.oud && el < -4) kitPluck(c, out(rnd(-30, 30), 9, rnd(25, 45), 15), t + 0.2, 0.018); N.oud = t + rnd(100, 260); }
  if (t > (N.drum || 0)) { if (N.drum && el < -6) grDrums(t + 0.2); N.drum = t + rnd(400, 900); } }
// a wedding somewhere across the medina: frame drums in a 6/8 lilt for half a minute, a burst of ululation
function grDrums(t) { const c = GRS.c, a = rnd(0, TAU), p = sndPanner(Math.cos(a) * 400, 20, Math.sin(a) * 400, 200); p.connect(SND.amb); const D = 28;
  for (let i = 0, tt = t; tt < t + D; i++) { const acc = i % 6 === 0 ? 1 : i % 3 === 0 ? 0.7 : 0.4, o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(110, tt); o.frequency.exponentialRampToValueAtTime(60, tt + 0.12);
    const g = c.createGain(); env(g, tt, 0.004, 0.05 * acc, 0.16); o.connect(g); g.connect(p); o.start(tt); o.stop(tt + 0.2); tt += 0.19; }
  for (let k = 0; k < 3; k++) { const t0 = t + 6 + k * 0.3, o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 1150; const l = c.createOscillator(); l.frequency.value = 14; const lg = c.createGain(); lg.gain.value = 160; l.connect(lg); lg.connect(o.frequency);
    const g = c.createGain(); env(g, t0, 0.05, 0.008, 2.2); o.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 2.4); l.start(t0); l.stop(t0 + 2.4); } }
// ---------- viewpoints and the tour (about 20 s a stop; the gallery and the roof are reached by a cut) ----------
function grSpots() { const S = GR.seat, b = GR.bed, ey = GR.RY + 0.47 + 0.75; return [
  { id: 'gr-court', name: 'The courtyard', cap: 'Standing in the courtyard in front of the iwan: the fountain, the arcades and the cedar galleries all round, the open sky above.', p: [0, 2.55], look: [0, 1.5, -4] },
  { id: 'gr-seat', name: 'The iwan', cap: 'Deep in the banquette of the tall arched iwan, the tea tray in front of you, the fountain framed by the arch and the square of sky above. This is where you arrive.', p: [S.x, S.z], y: S.eye, look: [0, 2.1, -4.0], walk: [0, 3.25], seat: true },
  { id: 'gr-fountain', name: 'The fountain', cap: 'At the fountain\'s edge, looking up at the galleries, the iwan and the sky square.', p: [0.35, -1.62], look: [0, 5.6, 4.6] },
  { id: 'gr-gallery', name: 'The upper gallery', cap: 'On the south gallery, looking down into the courtyard through the cedar rail.', p: [4.02, -0.2], y: GR.UY + 1.62, look: [0.2, 0.4, 2.2], walk: [4.4, -0.15], seat: true, cut: true },
  { id: 'gr-salon', name: 'The salon', cap: 'Under the chandelier, facing the three arches, the voile and the lit pool in the garden.', p: [0, -8.0], look: [0, 1.55, -18], cut: true },
  { id: 'gr-roof', name: 'The roof terrace', cap: 'On the canopied daybed: the medina\'s roofs, the Koutoubia a little to the left and the snowy Atlas on the horizon.', p: [b.x - b.dx * 0.12, b.z - b.dz * 0.12], y: ey, look: [b.x + b.dx * 30, ey - 0.9, b.z + b.dz * 30], walk: [4.4, -2.5], seat: true, cut: true }]; }
function grWalk(x, z) { const R = (x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1; return R(-5.1, 5.1, -5.1, 5.1) || R(-1.1, 1.1, 3.5, 5.3) || R(-0.85, 0.85, -6.0, -4.9) || R(-3.4, 3.4, -12.2, -5.95); }
function grColliders() { const T = 0.17;
  for (let k = 0; k < 4; k++) for (const a of [-1.4, 1.4]) { const [x, z] = grW(k, a, GR.W); if (k === 0) colRect(x, (GR.W - 0.15 + GR.iwan.d1) / 2, T, (GR.iwan.d1 - GR.W + 0.15) / 2, 0, 'cheek'); else colRect(x, z, T, T, 0, 'pier'); }
  for (const x of [-GR.W, GR.W]) for (const z of [-GR.W, GR.W]) colRect(x, z, T, T, 0, 'pillar');
  colRect(0, (GR.seat.z + 0.08 + GR.iwan.d1) / 2, GR.iwan.a, (GR.iwan.d1 - GR.seat.z - 0.08) / 2, 0, 'banquette'); for (const s of [-1, 1]) colRect(s * 0.94, (GR.W + 0.15 + 0.5 + GR.iwan.d1 - 0.78) / 2, 0.31, (GR.iwan.d1 - 0.78 - GR.W - 0.15 - 0.5) / 2, 0, 'banquette');
  colCirc(0, GR.tray ? GR.tray[2] : 4.6, 0.38, 'tray'); for (const s of [-1, 1]) colCirc(s * 0.95, GR.W + 0.15 + 0.24, 0.2, 'lantern');
  for (const s of [-1, 1]) colRect(s * 0.92, -6.35, 0.08, 0.5, 0, 'door'); }
function grPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  const R = (x0, z0, x1, z1, c) => { const [a, b] = T(x0, z0); g.fillStyle = c; g.fillRect(a, b, (x1 - x0) * PLAN.ppm, (z1 - z0) * PLAN.ppm); };
  g.fillStyle = '#d8a088'; g.fillRect(0, 0, W, H); R(-5.3, -5.3, 5.3, 5.3, '#efe6da'); R(-3.6, -3.6, 3.6, 3.6, '#f6f0e6'); R(-1.25, 3.75, 1.25, 6.2, '#e6d0a8'); R(-3.6, -12.4, 3.6, -5.8, '#efe6da'); R(-1, -5.8, 1, -5.3, '#efe6da');
  g.fillStyle = '#5a9a8a'; const [fx, fz] = T(0, 0); g.beginPath(); g.arc(fx, fz, 1.2 * PLAN.ppm, 0, TAU); g.fill(); R(-1.5, -30.5, 1.5, -16.5, '#5a9aa0'); PLAN.img = cv; return cv; }
function grAfterMerge() { GR.ready = true; GR.warm = 4; SCENV.ok = true; SCENV.key = ''; }
defineLoc({
  id: 'riad', name: 'The Grand Riad, Marrakech', short: 'A palace riad at dusk, the lanterns coming on', brand: 'Grand Riad', title: 'The Grand Riad · Royal Mansour, Marrakech',
  blurb: 'A private palace inside a palace: a zellige courtyard open to the sky, two storeys of carved cedar galleries, a fountain, a deep banquette in a tall arched iwan, the chandelier in the salon through open cedar doors, and a roof terrace over the medina towards the Koutoubia and the snowy Atlas. The lanterns light one by one as the sky goes from apricot to deep blue.',
  lat: 31.626, lon: -8.0, tz: 1, bearing: GR.BEAR, doy: 90, startHour: 14.5, weather: 'clear', exposure: 1.0, morningHour: 9.5,
  autoAO: { str: 0.3, r: 0.2 },
  // daylight falls off from the openings: the sky well over the courtyard (at the eave), the iwan's arch, the salon's three arches and its door
  rooms: { boxes: [{ a: [-1.25, 0, 3.75], b: [1.25, 6.0, 6.2], walls: 'xXyYZ', ref: [0, 1.1, 4.0] }, { a: [-3.6, 0, -3.6], b: [3.6, 8.45, 3.6], walls: 'xXyzZ', ref: [0, 1.1, 0] },
      { a: [-3.6, 0, -12.4], b: [3.6, 5.4, -5.8], walls: 'xXyYzZ', ref: [0, 1.1, -9.1] }],
    windows: [{ room: 0, o: [-1.25, 0, 3.75], u: [2.5, 0, 0], v: [0, 5.4, 0], k: 1 }, { room: 1, o: [-2.9, 7.95, -2.9], u: [5.8, 0, 0], v: [0, 0, 5.8], k: 1 },
      { room: 2, o: [-3.0, 0, -12.4], u: [1.4, 0, 0], v: [0, 4.2, 0], k: 1 }, { room: 2, o: [-0.7, 0, -12.4], u: [1.4, 0, 0], v: [0, 4.2, 0], k: 1 }, { room: 2, o: [1.6, 0, -12.4], u: [1.4, 0, 0], v: [0, 4.2, 0], k: 1 },
      { room: 2, o: [-1.0, 0, -5.8], u: [2.0, 0, 0], v: [0, 3.6, 0], k: 0.6 }],
    gamma: 0.7, lo: 0.36, hi: 1.7, ao: 0.42, aoR: 0.34, aoMin: 0.45 },
  site: { x0: -6, z0: -13, x1: 6, z1: 7 }, nav: { x0: -5.3, z0: -12.5, res: 0.1, nx: 106, nz: 190 }, plan: { x0: -11, z0: -34.5, x1: 11, z1: 11 },
  spotIds: ['gr-court', 'gr-seat', 'gr-fountain', 'gr-gallery', 'gr-salon', 'gr-roof'], turnDown: { el0: -8, el1: -11, msg: 'Turn-down: the chandelier low, the lanterns soft and warm' }, surfaceY: () => 0, walkable: (x, z) => grWalk(x, z),
  stages: [['Unpacking the zellige', 8, () => grTexLoad()],
    ['Carving the plaster', 6, () => { genWaterNormal(); genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); grMats(); physSkyInit(); }],
    ['Raising the arcades', 12, () => { grCovers(); grArcades(); grGalleries(); grWalls(); grIwan(); grSalonWall(); grFountain(); grMass(); grRoof(); grColliders(); }],
    ['Hanging the lanterns', 10, () => { grIwanFurnish(); grCourtFurnish(); grSalon(); grRoofFurnish(); grLanterns(); }],
    ['The garden and the medina', 12, () => { grOutside(); }]],
  afterMerge: () => grAfterMerge(), update: dt => grUpdate(dt), spots: () => grSpots(), tourDwell: 20,
  seats: () => [{ id: 'main', label: 'The iwan', spot: 'gr-seat' }, { id: 'roof', label: 'The roof daybed', spot: 'gr-roof' }, { id: 'gallery', label: 'The upper gallery', spot: 'gr-gallery' }],
  start: () => { camera.far = 25000; camera.updateProjectionMatrix(); setMode('walk'); WALK.x = 0; WALK.z = 2.55; WALK.y = 1.6; WALK.yaw = 0; WALK.pitch = 0; WALK.seat = null; TOUR.i = 1; GR.auto = true; GR.seq = null; grUI();
    if (!SCENV.QA) { sitAt(grSpots()[1]); ENV.sunset = null; ENV.hour = SUNSET_H - 0.5; ENV.rate = 0.0055; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look and tap the floor to walk. Tap a lantern to switch the lanterns, the candles on the tray, or the salon\'s chandelier.',
  groupNames: { string: 'Lanterns', lanterns: 'Candles', barlamps: 'Chandelier' }, sunsetLede: 'Sit in the iwan with a glass of mint tea and watch the sky over the courtyard go from apricot to deep blue as the lanterns come on.', music: 'none', ambience: 'riad', quiet: true,
  soundInit: (c, loop) => grSoundInit(c, loop), soundUpdate: t => grSoundUpdate(t), soundTick: t => grSoundTick(t), action: act => grAction(act),
  plights: [['grCourtW', 7.5, 0, 0.16, 0xffb070], ['grCourtE', 7.5, 0, 0.16, 0xffb070], ['grAlc', 4.2, 1, 0.22, 0xffb468], ['grSalon', 5.5, 3, 0.26, 0xffc890]],
  envPost: (el, sd, dt) => grEnvPost(el, sd, dt), qaKeys: [['court', [0, 2.55]], ['fountain', [0.35, -1.62]], ['salon', [0, -8.0]], ['arcade', [4.4, -2.5]]], qaWalk: [0, 2.55],
  rainCover: () => [-5.3, -12.4, 5.3, 6.2, 4.4], planImage: () => grPlanImage(), recenterYaw: 0, barAlways: false, lightsEl: 3, sceneEnv: true, sceneEnvY: 1.7, sceneEnvX: 0, sceneEnvZ: 0, shadowR: 16,
  timeChips: [['now', 'As it is'], ['afternoon', 'Afternoon'], ['golden', 'Golden hour'], ['dusk', 'Dusk'], ['night', 'Night']], get timeMap() { return { afternoon: 14.5, golden: SUNSET_H - 0.9, dusk: SUNSET_H - 0.5, night: SUNSET_H + 1.7 }; },
  xrTimes: () => [['Afternoon', 14.5], ['Golden hour', SUNSET_H - 0.9], ['Dusk', SUNSET_H - 0.5], ['Night', SUNSET_H + 1.7]],
  get duskRange() { return [SUNSET_H - 0.5, SUNSET_H + 0.5]; }, duskLabel: 'Replay the dusk moment',
  xrOptionsLabel: 'Listening', xrOptions: () => [{ id: 'on', label: 'Listening mode on', on: !!GR.listen }, { id: 'off', label: 'Off', on: !GR.listen }], xrOption: id => grListen(id === 'on')
});
