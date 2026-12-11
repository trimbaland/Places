// ===================== 109 MALDIVES: LIFE (a late-February evening in the lagoon: the light, a crescent moon setting after the sun, the seaplane landing
// at golden hour, a dhoni and a speedboat, reef fish, a ray and two blacktips under the deck, fruit bats at dusk, the lamps under the water,
// plankton glowing in the surf, heat lightning far out; the reef, the water at the piles, terns, a koel, geckos, drums on the island;
// viewpoints, defineLoc) =====================
// 19 February (doy 50), lat 5.2, lon 73.1, tz 5: the sun sets about 18:20 a little right of straight ahead, into the ocean beyond the reef.
const MV_LOOK = [
  { el: 30, Kn: 0.3, Ti: 0, ex: 0.97, am: 1.0, Gc: 2.5, Bw: 0.09, Zr: 0.5, Up: 0, gain: [1.03, 1.0, 0.97], lift: [0.006, 0.006, 0.006], gam: [1, 1, 1], sat: 1.1, con: 1.04, k: 0.42, A: '#e8f0f4', B: '#c8e2f4', C: '#a4d0f6', D: '#6eaef2', cs: [1, 1, 1] },
  { el: 10, Kn: 0.3, Ti: 0.04, ex: 0.98, am: 1.05, Gc: 3.5, Bw: 0.09, Zr: 0.5, Up: 0.12, gain: [1.05, 1.0, 0.94], lift: [0.008, 0.006, 0.006], gam: [1, 1, 1], sat: 1.14, con: 1.05, k: 0.6, A: '#f4dcb2', B: '#cadcec', C: '#aacaea', D: '#7eaee2', cs: [1.05, 1.0, 0.96] },
  { el: 3, Kn: 0.2, Ti: 0.14, ex: 1.2, am: 1.2, Gc: 5.0, Bw: 0.09, Zr: 0.55, Up: 0.45, gain: [1.08, 0.99, 0.9], lift: [0.014, 0.007, 0.012], gam: [1, 1, 1], sat: 1.22, con: 1.06, k: 0.84, A: '#ffaa5a', B: '#deb6c4', C: '#c6c2dc', D: '#86a8da', cs: [1.12, 0.92, 0.82] },
  { el: 0, Kn: 0.18, Ti: 0.22, ex: 1.38, am: 1.4, Gc: 6.5, Bw: 0.08, Zr: 0.6, Up: 0.7, gain: [1.07, 0.98, 0.92], lift: [0.024, 0.007, 0.03], gam: [1, 1, 1], sat: 1.24, con: 1.06, k: 0.92, A: '#ff8c3c', B: '#e8a0be', C: '#f0aab0', D: '#b4a8dc', cs: [1.18, 0.86, 0.8] },
  { el: -3, Kn: 0.24, Ti: 0.15, ex: 1.3, am: 1.5, Gc: 3.0, Bw: 0.06, Zr: 0.42, Up: 0.25, gain: [1.03, 0.98, 1.0], lift: [0.012, 0.009, 0.044], gam: [1, 1, 1], sat: 1.18, con: 1.05, k: 0.9, A: '#f08a5e', B: '#6c6eba', C: '#5476c8', D: '#2656ba', cs: [1.1, 0.8, 0.95] },
  { el: -7, Kn: 0.35, Ti: 0, ex: 1.12, am: 1.5, Gc: 0.6, Bw: 0.05, Zr: 0.36, Up: 0.1, gain: [1.0, 0.99, 1.0], lift: [0.008, 0.01, 0.046], gam: [1, 1, 1], sat: 1.12, con: 1.05, k: 0.9, A: '#a66a72', B: '#2a4c98', C: '#24509a', D: '#163e94', cs: [1, 0.9, 1] },
  { el: -13, Kn: 0.35, Ti: 0, ex: 1.15, am: 1.7, Gc: 0, Bw: 0.03, Zr: 0.4, Up: 0, gain: [1.0, 0.99, 1.0], lift: [0.01, 0.01, 0.03], gam: [1, 1, 1], sat: 1.08, con: 1.08, k: 0.95, A: '#3a4a78', B: '#1c3678', C: '#183476', D: '#0f2a6a', cs: [1, 1, 1] }];
const mvLin = h => { const c = new THREE.Color(h); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; };
for (const L of MV_LOOK) for (const k of ['A', 'B', 'C', 'D']) if (typeof L[k] === 'string') L[k] = mvLin(L[k]);
function mvLookAt(el) { const K = MV_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const mix = (x, y) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f, o = {}; for (const k in a) o[k] = mix(a[k], b[k]); return o; }
function mvArtSkyJS(v, pc, L, sd) { if (L.k < 0.001) return pc; const vy = Math.max(v[1], 0), hl = Math.hypot(v[0], v[2]) || 1, sl = Math.hypot(sd.x, sd.z) || 1, tw = clamp(((v[0] * sd.x + v[2] * sd.z) / (hl * sl)) * 0.5 + 0.5, 0, 1);
  const hz = [0, 1, 2].map(c => L.B[c] + (L.A[c] - L.B[c]) * Math.pow(tw, 1.5)), w = clamp(vy / Math.max(L.Bw * 4, 0.05), 0, 1), out = [0, 1, 2].map(c => hz[c] + (L.C[c] - hz[c]) * w);
  return [0, 1, 2].map(c => pc[c] + (out[c] - pc[c]) * L.k); }
// ---------- the light through the evening ----------
const _mvGold = new THREE.Color(1.0, 0.7, 0.42);
function mvEnvPost(el, sd, dt) {
  physSkyUpdate(); const s = [sd.x, sd.y, sd.z], turb = PSKY.turb;
  { const base = PSKY.u && PSKY.u.uScale.value === 1 ? 1 : 8; SHU.uPhys.value = base * 1.15; }
  const T = physSunJS(s, turb), sunI = 3.0, up = sstep(-1.2, 0.6, el);
  SHU.uSunCol.value.setRGB(T[0] * sunI * up, T[1] * sunI * up, T[2] * sunI * up);
  if (el > -2.5) { const m = Math.max(T[0], T[1], T[2], 1e-4); sunLight.color.setRGB(T[0] / m, T[1] / m, T[2] / m); sunLight.intensity = 2.7 * up * Math.min(1, m * 1.15) * (1 - 0.78 * ENV.dark); }
  const zen = physSkyJS([0, 1, 0], s, turb), ring = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * TAU, e = 0.42; return physSkyJS([Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], s, turb); });
  const avg = [0, 1, 2].map(c => (zen[c] * 2 + ring.reduce((t, r) => t + r[c], 0)) / 8), night = sstep(-4, -14, el);
  hemi.color.setRGB(avg[0] * 0.85 + 0.01 * night, avg[1] * 0.85 + 0.01 * night, avg[2] * 0.85 + 0.016 * night);
  // the ground light: the white sand and the turquoise water throw a cool bounce up under the roof and the deck
  hemi.groundColor.setRGB(avg[0] * 0.5 + T[0] * 0.14 * up + 0.01 * night, avg[1] * 0.62 + T[1] * 0.16 * up + 0.01 * night, avg[2] * 0.62 + T[2] * 0.14 * up + 0.01 * night);
  const LK = MV.look = mvLookAt(el), U = SHU; { const tw = sstep(-1.5, -6, el) * (1 - 0.35 * sstep(-9, -15, el)), hl = (hemi.color.r + hemi.color.g + hemi.color.b) / 3; hemi.color.lerp(new THREE.Color(hl, hl, hl), 0.3 * tw); hemi.intensity = LK.am * (1 + 2.4 * tw); }
  U.uAmbCol.value.setRGB(hemi.color.r * 0.9 * hemi.intensity, hemi.color.g * 0.9 * hemi.intensity, hemi.color.b * 0.9 * hemi.intensity);
  U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con; if (U.uGradeN) U.uGradeN.value = 0;
  U.uArtK.value = LK.k; U.uArtA.value.setRGB(...LK.A); U.uArtB.value.setRGB(...LK.B); U.uArtC.value.setRGB(...LK.C); U.uArtD.value.setRGB(...LK.D); U.uArtLb.value = 0.1; U.uArtGc.value = LK.Gc; U.uArtBw.value = LK.Bw; U.uArtZr.value = LK.Zr; U.uArtUp.value = LK.Up; U.uArtTi.value = LK.Ti; U.uArtKn.value = LK.Kn; U.uSunR.value = 0.0085; U.uSunGl.value = 0.24 * sstep(14, 2, el);
  // tropical cumulus along the horizon, lit pink and gold at sunset
  U.uCloud.value = Math.max(U.uCloud.value, 0.27); U.uCloudSun.value.setRGB(U.uCloudSun.value.r * LK.cs[0], U.uCloudSun.value.g * LK.cs[1], U.uCloudSun.value.b * LK.cs[2]);
  const hs = Math.hypot(sd.x, sd.z) || 1, hx = sd.x / hs, hz = sd.z / hs, ce = Math.cos(1.5 * DEG), se = Math.sin(1.5 * DEG);
  const hA = mvArtSkyJS([-hx * ce, se, -hz * ce], physSkyJS([-hx * ce, se, -hz * ce], s, turb), LK, sd), hT = mvArtSkyJS([hx * ce, se, hz * ce], physSkyJS([hx * ce, se, hz * ce], s, turb), LK, sd);
  U.uHazeCol.value.setRGB(hA[0] + 0.006 * night, hA[1] + 0.005 * night, hA[2] + 0.007 * night); U.uHazeSun.value.setRGB(hT[0], hT[1], hT[2]); U.uHazeSunAmt.value = 1; U.uHazeDen.value = 0.00028 * (1 + ENV.dark * 1.5); U.uHazeY0.value = -40; U.uHazeK.value = 1 / 900; U.uHazeInt.value = 1;
  // inside the pavilion the eye opens up by day
  const cp = camera.position, inK = cp.z > 0.3 && cp.z < 12.2 && Math.abs(cp.x) < 4.6 ? 1 : 0, snap = (typeof QA_STATE !== 'undefined' && QA_STATE.freeze) || !!SCENV.QA; MV.inK = snap || MV.inK === undefined ? inK : MV.inK + (inK - MV.inK) * Math.min(1, dt * 1.5);
  renderer.toneMappingExposure = (el > 0 ? lerp(0.6, 0.46, sstep(0, 14, el)) : lerp(0.6, 2.0, sstep(0, -10, el))) * LK.ex * lerp(1, 1.0, MV.inK * sstep(-6, 2, el)) * lerp(1, ENV.adapt, 0.3) * (LOC.exposure || 1); U.uArtEx.value = renderer.toneMappingExposure;
  // a two-day-old moon: a thin crescent following the sun down (it sets about 80 minutes after it), lit by the earthshine; then only the stars
  { const sAz = MV.BEAR + Math.atan2(sd.x, -sd.z) / DEG, mEl = el + 21, md = dirAzEl(sAz - 5, mEl); U.uMoonDir.value.copy(md);
    if (el < -2.5) { sunLight.position.copy(md).multiplyScalar(80); sunLight.color.setRGB(0.62, 0.7, 1.0); sunLight.intensity = 0.05 * night * sstep(-3, 4, mEl) + 0.02 * night; } }
  if (el > -2.5) { const g = 0.45 * sstep(9, 0.5, el), c = sunLight.color, m = Math.max(c.r, c.g, c.b); if (g > 0 && m > 0) c.lerp(_mvGold.clone().multiplyScalar(m), g); }
  // the night sky: the physical sky goes black once the sun is 18 degrees down; Ollie's night photo has a deep navy sky, so a faint navy dome adds it
  if (MV.dome) { const k = sstep(-5, -13, el) * (1 - 0.5 * (ENV.cloudK || 0)); MV.dome.material.uniforms.uK.value = k; MV.dome.visible = true; }
  // the villa's lamps follow the engine's light groups (uLightOn: x ceiling lights, y lamps and candles, w deck lanterns)
  const L = U.uLightOn.value, M = MATS, fl = 0.85 + 0.15 * Math.sin(ENV.time * 11.3) * Math.sin(ENV.time * 6.1 + 1.0), td = ENV.tdn || 0;
  if (M.mvBulb) M.mvBulb.emissiveIntensity = 0.15 + 2.4 * Math.max(L.x, L.y * 0.8); if (M.mvShadeW) M.mvShadeW.emissiveIntensity = 0.04 + 1.0 * L.x; if (M.mvShade) M.mvShade.emissiveIntensity = 0.04 + 0.9 * L.y;
  const cand = Math.max(sstep(0.05, 0.3, L.y), sstep(0.05, 0.3, L.w), td); if (M.mvFlame) M.mvFlame.emissiveIntensity = 3.2 * fl * cand; if (M.mvWax) M.mvWax.emissiveIntensity = 0.06 + 0.3 * cand; if (M.mvLantG) M.mvLantG.emissiveIntensity = 0.35 * cand * fl;
  if (M.mvLED) M.mvLED.emissiveIntensity = 0.1 + 2.2 * Math.max(L.w, ENV.villageF || 0);
  U.uMvEave.value = 0.16 * Math.max(L.w, L.y * 0.6) * sstep(-1.5, -7, el);   // the thatch lit from the deck after dark
  if (MV.dayL) { MV.dayL.intensity = 0.7 * sstep(-5, 8, el); MV.dayB.intensity = 0.45 * sstep(-5, 8, el); }
  // the neighbours' windows, the pools' lights, the lamps under the water, the plankton
  const dusk = sstep(1, -6, el); if (M.mvWinL) M.mvWinL.emissiveIntensity = 0.5 * dusk; if (M.mvPoolN) M.mvPoolN.emissiveIntensity = 0.5 * sstep(-1, -5, el);
  U.uMvPoolL.value = 0.9 * sstep(-1.5, -5.5, el); U.uMvNight.value = sstep(-3, -11, el); U.uMvULk.value = 1.0 * sstep(-1, -5, el); if (MV.seaU) MV.seaU.uBio.value = 0.95 * sstep(-6, -12, el);
  // the water's own colour: what it scatters back of the sun and the sky (lagoon and pool)
  { const sy = Math.max(sd.y, 0), si = sunLight.intensity * (el > -2.5 ? sy : 0), Lr = sunLight.color.r * si * 0.55 + hemi.color.r * hemi.intensity * 1.1, Lg = sunLight.color.g * si * 0.55 + hemi.color.g * hemi.intensity * 1.1, Lb = sunLight.color.b * si * 0.55 + hemi.color.b * hemi.intensity * 1.1;
    const lowK = 1 + 1.6 * sstep(14, 0, el) * sstep(-4, 0, el); U.uMvScat.value.set(0.006 * Lr * lowK, 0.08 * Lg * lowK, 0.075 * Lb * lowK); U.uMvScatP.value.set(0.04 * Lr, 0.26 * Lg, 0.27 * Lb); /* the pool's own light: its shaded half read as a dark hole */ }
  if (MV.tdG) MV.tdG.visible = td > 0.5; if (MV.dayG) MV.dayG.visible = td < 0.5;
}
// ---------- boats on the lagoon and the seaplane: each path(t) -> [x, z, heading, speed, hide] (heading 0 = towards -Z) ----------
function mvLane(x0, x1, z, v, wait, t0) { const L = Math.abs(x1 - x0), T = L / v + wait, dir = Math.sign(x1 - x0);
  return t => { const tt = ((t + (t0 || 0)) % T + T) % T, d = Math.min(tt * v, L), x = x0 + dir * d, mv = tt * v < L ? v : 0; return [x, z + Math.sin(x * 0.006) * 14, dir > 0 ? PI / 2 : -PI / 2, mv, tt * v >= L]; }; }
function mvPoly(pts, v, wait, t0) { const seg = []; let T = 0; for (let i = 0; i < pts.length - 1; i++) { const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); seg.push([pts[i], pts[i + 1], L / v]); T += L / v; } const TT = T + wait;
  return t => { let tt = ((t + (t0 || 0)) % TT + TT) % TT; if (tt >= T) return [pts[pts.length - 1][0], pts[pts.length - 1][1], 0, 0, true];
    for (const [a, b, d] of seg) { if (tt < d) { const k = tt / d; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[0] - a[0], -(b[1] - a[1])), v, false]; } tt -= d; } return [0, 0, 0, 0, true]; }; }
// the seaplane's round: in from the left on a long glide, down on the lagoon in front of the villas, a run out, taxi to the island's pontoon,
// a while alongside, taxi out, a take-off run to the right and a climb away, then gone (~10 minutes)
function mvPlanePath() { const [px, pz, pr] = MV.pontoon, dk = [px - Math.sin(pr) * 9, 0, pz - Math.cos(pr) * 9], ap = [dk[0] - Math.sin(pr) * 70, 0, dk[2] - Math.cos(pr) * 70];
  const S = [[64, [-3200, 150, -230], [-520, 0, -230], 'air', 42, 38], [32, [-520, 0, -230], [184, 0, -230], 'run', 38, 6], [50, [184, 0, -230], [-40, 0, -110], 'taxi', 6, 5],
    [80, [-40, 0, -110], ap, 'taxi', 5, 4], [26, ap, dk, 'taxi', 4, 0.5], [124, dk, dk, 'dock', 0, 0], [30, dk, ap, 'taxi', 0.5, 4], [110, ap, [-900, 0, -330], 'taxi', 4, 6], [28, [-900, 0, -330], [-396, 0, -330], 'run', 0, 36],
    [80, [-396, 0, -330], [2600, 260, -330], 'air', 36, 40], [56, null, null, 'hide', 0, 0]];
  const T = S.reduce((s, q) => s + q[0], 0); MV.planeT = T;
  return t => { let tt = ((t % T) + T) % T;
    for (let i = 0; i < S.length; i++) { const [D, a, b, mode, v0, v1] = S[i]; if (tt >= D) { tt -= D; continue; }
      if (mode === 'hide') return { x: 0, y: 0, z: 0, h: 0, p: 0, v: 0, prop: 0, hide: true, water: false };
      const L = Math.hypot(b[0] - a[0], b[2] - a[2]), avg = Math.max((v0 + v1) / 2, 1e-3), u = mode === 'dock' ? 0 : clamp((v0 * tt + (v1 - v0) * tt * tt / (2 * D)) / (avg * D), 0, 1), v = mode === 'dock' ? 0 : (v0 + (v1 - v0) * tt / D) * L / (avg * D);
      const h = mode === 'dock' ? Math.atan2(Math.sin(pr + PI), -Math.cos(pr + PI)) : Math.atan2(b[0] - a[0], -(b[2] - a[2])), y = a[1] + (b[1] - a[1]) * (mode === 'air' && i === 0 ? 1 - Math.pow(1 - u, 1.15) : u);
      const p = mode === 'air' ? (i === 0 ? 0.03 + 0.05 * sstep(0.85, 1, u) : 0.1 * sstep(0, 0.2, u)) : mode === 'run' ? (i === 1 ? 0.04 * (1 - u) : 0.1 * sstep(0.7, 1, u)) : 0;
      return { x: a[0] + (b[0] - a[0]) * u, y, z: a[2] + (b[2] - a[2]) * u, h, p, v, prop: mode === 'dock' ? 0 : mode === 'taxi' ? 0.45 : 1, hide: false, water: mode !== 'air' || y < 0.3 }; }
    return { hide: true }; }; }
function mvBoats() { mvBoatMats(); MV.boats = [];
  const mk = (build, kind, len, hw, path) => { const g = new THREE.Group(), B = new Builder(); build(B); B.build(g, 'mvBoat' + kind); g.traverse(o => { if (o.isMesh) o.userData.noEnv = true; }); scene.add(g); const b = { g, kind, len, hw, path, ph: Math.random() * 10 }; MV.boats.push(b); return b; };
  mk(B => mvDhoniB(B, {}), 'dhoni', 12, 1.5, mvLane(1100, -1100, -330, 2.6, 120, 300));
  mk(B => mvSpeedB(B), 'speed', 9, 1.3, mvPoly([[MV.pontoon[0], MV.pontoon[1] - 12], [-420, -60], [-1100, -520], [-2300, -900], [-4600, 400]], 13, 160, 60));
  { const props = [], b = mk(B => mvPlaneB(B, props), 'plane', 10, 2.2, null); b.path3 = mvPlanePath(); b.props = props.map(p => { const m = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24), MATS.mvProp); m.position.set(...p); b.g.add(m); return m; }); MV.plane = b; MV.planeT0 = -600; } }
function mvBoatsUpdate(dt) { if (!MV.boats) return; const t = ENV.time || 0, U = MV.seaU, BP = U.uBP.value, BQ = U.uBQ.value;
  MV.boats.forEach((b, i) => { const g = b.g;
    if (b.path3) { const q = b.path3(t - (MV.planeT0 || 0)); g.visible = !q.hide; if (q.hide) { BQ[i].x = 0; b.v = 0; return; } const bob = q.water ? Math.sin(t * 1.4 + b.ph) * 0.03 : 0;
      b.hd = b.hd === undefined ? q.h : b.hd + Math.atan2(Math.sin(q.h - b.hd), Math.cos(q.h - b.hd)) * Math.min(1, dt * 0.6); g.position.set(q.x, MV.WL + q.y + bob, q.z); g.rotation.set(q.p, -b.hd, q.water ? Math.sin(t * 1.1 + b.ph) * 0.012 : Math.sin(t * 0.4) * 0.04, 'YXZ');
      for (const pm of b.props) pm.rotation.z += dt * 70 * q.prop; for (const pm of b.props) pm.visible = q.prop > 0.01; b.v = q.v; b.prop = q.prop; b.x = q.x; b.z = q.z; b.y = q.y;
      if (q.water) { BP[i].set(q.x, q.z, b.hd, q.v); BQ[i].set(1, 4.8, 10 + q.v * 6, 2.2); } else BQ[i].x = 0; return; }
    const [x, z, h, v, hide] = b.path(t), bob = Math.sin(t * 1.3 + b.ph) * 0.04 + Math.sin(t * 2.1 + b.ph * 2) * 0.015; g.visible = !hide; b.v = hide ? 0 : v; b.x = x; b.z = z;
    b.hd = b.hd === undefined ? h : b.hd + Math.atan2(Math.sin(h - b.hd), Math.cos(h - b.hd)) * Math.min(1, dt * 0.8); g.position.set(x, MV.WL + bob, z); g.rotation.set(Math.sin(t * 0.9 + b.ph) * 0.015 - (b.kind === 'speed' ? 0.05 * Math.min(1, v / 8) : 0), -b.hd, Math.sin(t * 1.1 + b.ph) * 0.02, 'YXZ');
    BP[i].set(x, z, b.hd, hide ? 0 : v); BQ[i].set(hide ? 0 : 1, b.len / 2, 8 + v * 9, b.hw); });
  for (let i = MV.boats.length; i < 4; i++) BQ[i].x = 0; }
// ---------- under the water: the school wheels round the front of the deck, parrotfish browse the coral by the piles, the ray glides over
// the sand, two blacktips patrol the shallows ----------
const _mvM = new THREE.Matrix4(), _mvQ = new THREE.Quaternion(), _mvE = new THREE.Euler(), _mvS = new THREE.Vector3(1, 1, 1), _mvP = new THREE.Vector3();
function mvFishUpdate(dt) { const t = ENV.time || 0, WL = MV.WL;
  if (MV.school) { const w = 0.05, cx = 2 + 7 * Math.cos(w * t), cz = -4.5 + 4.2 * Math.sin(w * t), hd = Math.atan2(-7 * Math.sin(w * t), -(4.2 * Math.cos(w * t))), ch = Math.cos(hd), sh = Math.sin(hd);
    MV.schoolO.forEach((o, i) => { const wob = Math.sin(t * 1.3 + o[3]) * 0.25, lx = o[0] + wob * 0.4, lz = o[2] + Math.cos(t * 0.9 + o[3]) * 0.3; _mvP.set(cx + lx * ch + lz * sh, WL - 0.85 + o[1] + Math.sin(t * 0.7 + o[3]) * 0.08, cz - lx * sh + lz * ch);
      _mvE.set(0, -hd + Math.sin(t * 1.7 + o[3]) * 0.18, 0, 'YXZ'); _mvQ.setFromEuler(_mvE); _mvM.compose(_mvP, _mvQ, _mvS); MV.school.setMatrixAt(i, _mvM); }); MV.school.instanceMatrix.needsUpdate = true; }
  const steer = (m, x, z, y, hd, roll) => { m.position.set(x, y, z); m.rotation.set(0, -hd, roll || 0, 'YXZ'); };
  (MV.parrot || []).forEach((f, k) => { const hx = [-2.25, 2.25, 4.5, -4.5][k], hz = [-2.3, -4.6, 3.0, 5.4][k], r = 1.6 + k * 0.5, w = 0.11 + k * 0.02, a = t * w + k * 2, x = hx + Math.cos(a) * r, z = hz + Math.sin(a * 1.3) * r * 0.7;
    const dx = -Math.sin(a) * r * w, dz = Math.cos(a * 1.3) * r * 0.7 * w * 1.3; steer(f, x, z, mvBedY(x, z) + 0.35 + 0.1 * Math.sin(t * 0.5 + k), Math.atan2(dx, -dz)); });
  (MV.sharks || []).forEach((f, k) => { const w = k ? -0.042 : 0.055, rx = k ? 17 : 12, rz = k ? 7 : 5.5, cx = k ? -6 : 6, cz = k ? -20 : -13, a = t * w + k * 3, x = cx + rx * Math.cos(a), z = cz + rz * Math.sin(a);
    steer(f, x, z, WL - 0.55 - 0.1 * k, Math.atan2(-rx * Math.sin(a) * w, -(rz * Math.cos(a) * w)), Math.sin(t * 0.8 + k) * 0.08); });
  if (MV.ray) { const w = 0.028, a = t * w, x = -1 + 9 * Math.sin(a), z = -12 + 4 * Math.sin(2 * a), dx = 9 * Math.cos(a), dz = 8 * Math.cos(2 * a); steer(MV.ray, x, z, mvBedY(x, z) + 0.14, Math.atan2(dx, -dz), Math.sin(t * 0.6) * 0.05); } }
// ---------- fruit bats crossing at dusk, the heron, heat lightning ----------
function mvCreaturesUpdate(dt) { const t = ENV.time || 0, el = ENV.el;
  const vis = el < -0.5 && el > -9.5; for (const b of MV.bats || []) { b.g.visible = vis; if (!vis) continue; const T = 130, u = ((t + b.ph * 9) % T) / T, x = 80 - u * 1100 + b.off[0], z = 220 - u * 640 + b.off[2], y = 26 + b.off[1] + Math.sin(u * 9 + b.ph) * 3;
    b.g.position.set(x, y, z); b.g.rotation.set(0, Math.atan2(-1100, 640) + PI, 0); for (const [w, s] of b.g.userData.w) w.rotation.z = s * Math.sin(t * 7.5 + b.ph) * 0.65; }
  if (MV.heronH) { const k = Math.floor(t / 7.3); MV.heronH.rotation.y = 0.6 * Math.sin(k * 2.7) + 0.08 * Math.sin(t * 0.9); MV.heronH.rotation.x = 0.15 * Math.max(0, Math.sin(k * 1.9)); }
  if (MV.storm) { const S = MV.st || (MV.st = { next: t + rnd(20, 40), f: [] }), dark = sstep(-5, -9, el); if (t > S.next && dark > 0.01) { const n = rndi(2, 5); let tt = t; for (let k = 0; k < n; k++) { tt += rnd(0.05, 0.25); S.f.push([tt, rnd(0.4, 1)]); } S.next = t + rnd(18, 70); S.thunder = t + rnd(9, 15); }
    let v = 0; S.f = S.f.filter(q => t < q[0] + 0.25); for (const q of S.f) if (t >= q[0]) v = Math.max(v, q[1] * Math.exp(-(t - q[0]) * 14)); MV.storm.material.opacity = v * 0.55 * dark; } }
// ---------- after the merge: daylight fills, the mirror, the lamps under the water, the reflections, the boats ----------
function mvNightDome() { const g = new THREE.SphereGeometry(15000, 48, 24), m = new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide, toneMapped: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uK; varying vec3 vD; void main(){ float vy = vD.y; float up = smoothstep(-0.005, 0.02, vy); vec3 c = mix(vec3(0.06, 0.17, 0.38), vec3(0.03, 0.1, 0.27), pow(clamp(vy, 0.0, 1.0), 0.6)); gl_FragColor = vec4(c * uK * up * 0.85, 1.0); }' });
  const d = new THREE.Mesh(g, m); d.frustumCulled = false; d.renderOrder = -10; d.name = 'mvDome'; d.userData.noEnv = true; scene.add(d); MV.dome = d; }
function mvAfterMerge() {
  MV.dayL = new THREE.PointLight(0xf2f6f6, 0, 9, 1.4); MV.dayL.position.set(0, 2.4, 2.0); scene.add(MV.dayL); MV.dayB = new THREE.PointLight(0xf2f6f6, 0, 8, 1.4); MV.dayB.position.set(0, 2.5, 6.4); scene.add(MV.dayB);
  mvBoats(); mvNightDome();
  MV.mir = kitMirror(scene.getObjectByName('static:mvMirror'), [-3.9, 1.65, 9.75], { far: 10, every: 12, res: 256 }); if (MV.mir) MV.mir.update(true);
  const UL = SHU.uMvUL.value; UL[0].set(1.5, MV.WL - 0.6, -7.6, 1.0); UL[1].set(-3.4, MV.WL - 0.4, -10.4, 0.9); UL[2].set(11.1, MV.WL - 0.5, -4.4, 0.8); UL[3].set(0, MV.WL - 0.3, 1.7, 0.75);
  if (MV.restaurant) hitBox('The restaurant', MV.restaurant[0], MV.restaurant[1], MV.restaurant[2], 30, 10, 24, 'mvDrums');
  if (MV.landR) { seaReflAdd(MV.landR, MV.outG, ...['mvDeck', 'mvFloor', 'mvTerr', 'mvThatch', 'mvThatchR', 'mvLining', 'mvClad', 'mvPost', 'mvBearer', 'mvTeak', 'mvCope', 'mvStone', 'mvFrame', 'mvLinen', 'mvPile'].map(n => scene.getObjectByName('static:' + n)).filter(Boolean)); seaReflAll(MV.landR); }
  MV.fansOn = true; MV.ready = true; }
function mvUpdate(dt) {
  mvBoatsUpdate(dt); mvFishUpdate(dt); mvCreaturesUpdate(dt); if (MV.landR) seaReflStep(MV.landR);
  if (MV.dome) camera.getWorldPosition(MV.dome.position);
  if (MV.fanG && MV.fansOn) for (const [i, g] of MV.fanG.entries()) g.rotation.y -= dt * (2.6 + i * 0.3);
  { const cp = camera.position; if (MV.mir && cp.z > 8.4 && cp.z < 12.2 && Math.abs(cp.x) < 4.6) MV.mir.update(); }
  if (MV.auto && !ENV.sunset && ENV.hour > 22.6) ENV.rate = 0;
}
// ---------- sound: the water at the piles, the reef's far roar, the breeze in the thatch and the palms, the pool's overflow, the fans;
// the seaplane, the dhoni's diesel, the speedboat; terns, a koel at dusk, crows on the island, geckos, fruit bats, drums on the beach, thunder ----------
const MVS = {};
function mvSoundInit(c, loop) {
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 12000; const g = c.createGain(); g.gain.value = 1; lp.connect(g); g.connect(SND.amb); MVS.bus = lp; MVS.busG = g; MVS.c = c;
  const out = (pos, ref) => { const p = sndPanner(pos[0], pos[1], pos[2], ref); p.connect(MVS.bus); return p; }; MVS.out = out;
  const src = (buf, type, f, Q, pos, ref) => { const s = loop(buf), fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; if (Q) fl.Q.value = Q; const gg = c.createGain(); gg.gain.value = 0; s.connect(fl); fl.connect(gg); gg.connect(pos ? out(pos, ref) : MVS.bus); return { g: gg, f: fl }; };
  MVS.lap = src(SND.noise, 'bandpass', 520, 0.9, [0.5, MV.WL + 0.3, -3.5], 3); MVS.lap2 = src(SND.noise, 'bandpass', 380, 0.8, [-3.4, MV.WL + 0.2, -9.8], 2.5);
  MVS.reef = src(SND.pink, 'lowpass', 340, 0, [0, 0, -520], 90); MVS.wind = src(SND.pink, 'bandpass', 1100, 0.5, null); MVS.palm = src(SND.noise, 'bandpass', 2600, 0.6, [0, 8, 200], 60);
  MVS.over = src(SND.noise, 'bandpass', 2300, 0.7, [3.0, -0.3, -6.7], 1.2); MVS.fan = src(SND.pink, 'bandpass', 420, 0.7, [MV.fans[0][0], 3.3, MV.fans[0][1]], 1.5);
  // engines: the seaplane's two turboprops, the dhoni's diesel, the speedboat's outboards (each follows its boat)
  const eng = (f0, type, lpF, ref, am) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f0; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lpF; const n = loop(SND.noise), nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = lpF * 1.4; nf.Q.value = 0.8; const ng = c.createGain(); ng.gain.value = 0.3;
    const gg = c.createGain(); gg.gain.value = 0; const p = sndPanner(0, MV.WL + 1, -300, ref); o.connect(f); f.connect(gg); n.connect(nf); nf.connect(ng); ng.connect(gg); gg.connect(p); p.connect(MVS.bus); o.start();
    if (am) { const a = c.createOscillator(), ag = c.createGain(); a.frequency.value = am; ag.gain.value = 0.5; a.connect(ag); ag.connect(gg.gain); a.start(); } return { g: gg, p, o, ng, f }; };
  MVS.plane = eng(92, 'sawtooth', 420, 60); { const w = c.createOscillator(); w.type = 'sine'; w.frequency.value = 2400; const wg = c.createGain(); wg.gain.value = 0.08; w.connect(wg); wg.connect(MVS.plane.g); w.start(); MVS.planeW = w; }
  MVS.dhoni = eng(48, 'square', 130, 30, 7.5); MVS.speed = eng(118, 'sawtooth', 900, 25);
  MVS.next = { tern: c.currentTime + rnd(6, 20), koel: c.currentTime + rnd(20, 60), crow: c.currentTime + rnd(30, 90), gecko: c.currentTime + rnd(15, 40), splash: c.currentTime + rnd(20, 50), bat: c.currentTime + 5, drums: c.currentTime + rnd(120, 260), clink: c.currentTime + rnd(60, 160), slap: c.currentTime + 1 };
  MVS.drumEnd = 0; }
function mvSoundUpdate(t) { if (!MVS.lap) return; const cp = camera.position, inside = cp.z > 0.3 && cp.z < 12.2 && Math.abs(cp.x) < 4.6 ? 1 : 0, day = sstep(-6, 6, ENV.el);
  if (SND.murmurBus) SND.murmurBus.gain.setTargetAtTime(0, t, 0.4);
  MVS.bus.frequency.setTargetAtTime(inside ? (cp.z > 8.4 ? 1500 : 3600) : 12000, t, 0.3); MVS.busG.gain.setTargetAtTime(inside ? (cp.z > 8.4 ? 0.55 : 0.8) : 1, t, 0.3);
  let wake = 0; for (const b of MV.boats || []) { if (!b.g.visible) continue; const d = Math.hypot((b.x || 0) - cp.x, (b.z || 0) - cp.z); wake += clamp(1 - d / 250, 0, 1) * (b.v || 0) * (b.kind === 'speed' ? 0.05 : 0.03); }
  MVS.wake = wake; const br = 0.55 + 0.45 * Math.sin(t * 0.7) * Math.sin(t * 0.23);
  MVS.lap.g.gain.setTargetAtTime(0.04 * br + 0.04 * Math.min(1, wake), t, 0.3); MVS.lap.f.frequency.setTargetAtTime(460 + 200 * Math.sin(t * 0.37), t, 0.5); MVS.lap2.g.gain.setTargetAtTime(0.03 * (0.5 + 0.5 * Math.sin(t * 0.53 + 1)), t, 0.3);
  MVS.reef.g.gain.setTargetAtTime(0.09 * (0.7 + 0.3 * Math.sin(t * 0.52) * Math.sin(t * 0.21 + 0.4)), t, 0.8);
  const gust = 0.6 + 0.4 * Math.sin(t * 0.17) * Math.sin(t * 0.071 + 1.3); MVS.wind.g.gain.setTargetAtTime(0.018 * gust, t, 1); MVS.palm.g.gain.setTargetAtTime(0.03 * gust, t, 1);
  MVS.over.g.gain.setTargetAtTime(0.025, t, 0.5); MVS.fan.g.gain.setTargetAtTime(MV.fansOn && inside ? 0.022 : 0, t, 0.5);
  const follow = (e, b, k, f0, fv) => { if (!b || !e.p.positionX) return; const x = b.x || 0, z = b.z || 0, y = MV.WL + 1 + (b.y || 0); e.p.positionX.setTargetAtTime(x, t, 0.2); e.p.positionY.setTargetAtTime(y, t, 0.2); e.p.positionZ.setTargetAtTime(z, t, 0.2);
    const d = Math.hypot(x - cp.x, z - cp.z, y - cp.y), on = b.g.visible ? 1 : 0, thr = b.kind === 'plane' ? (b.prop || 0) : 0.35 + 0.65 * Math.min(1, (b.v || 0) / 6); e.g.gain.setTargetAtTime(on * k * thr * clamp(1 - (d - 40) / 2600, 0, 1), t, 0.4); e.o.frequency.setTargetAtTime(f0 + fv * thr, t, 0.6); };
  const bk = k => (MV.boats || []).find(q => q.kind === k); follow(MVS.plane, bk('plane'), 0.09, 70, 40); follow(MVS.dhoni, bk('dhoni'), 0.05, 44, 6); follow(MVS.speed, bk('speed'), 0.045, 90, 60);
  if (MVS.planeW && bk('plane')) MVS.planeW.frequency.setTargetAtTime(1900 + 900 * (bk('plane').prop || 0), t, 0.8); }
// a koel's rising call, "ko-el", repeated and climbing
function mvKoel(t, pos) { const c = MVS.c, p = MVS.out(pos, 20); for (let k = 0; k < 5; k++) { const t0 = t + k * 0.85, f = 560 + k * 45; for (const [d, f0, f1] of [[0, f, f * 1.12], [0.24, f * 1.08, f * 1.4]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t0 + d); o.frequency.linearRampToValueAtTime(f1, t0 + d + 0.2);
    const g = c.createGain(); g.gain.setValueAtTime(0, t0 + d); g.gain.linearRampToValueAtTime(0.02, t0 + d + 0.04); g.gain.linearRampToValueAtTime(0, t0 + d + 0.22); o.connect(g); g.connect(p); o.start(t0 + d); o.stop(t0 + d + 0.25); } } }
// a house crow's caw
function mvCrow(t, pos) { const c = MVS.c, p = MVS.out(pos, 25); for (let k = 0; k < rndi(2, 4); k++) { const t0 = t + k * 0.42, o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(rnd(520, 620), t0); o.frequency.linearRampToValueAtTime(rnd(420, 480), t0 + 0.28);
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 2.5; const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.018, t0 + 0.03); g.gain.linearRampToValueAtTime(0, t0 + 0.3); o.connect(f); f.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 0.32); } }
// a house gecko's chirrup in the thatch: a quick run of dry clicks
function mvGecko(t, pos) { const c = MVS.c, p = MVS.out(pos, 2.5), n = rndi(5, 9); for (let k = 0; k < n; k++) { const t0 = t + k * rnd(0.07, 0.09), b = c.createBufferSource(); b.buffer = SND.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = rnd(2800, 3400); f.Q.value = 6;
  const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.03, t0 + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.035); b.connect(f); f.connect(g); g.connect(p); b.start(t0, rnd(0, 2)); b.stop(t0 + 0.05); } }
// a fish jumping near the deck, a wavelet slapping a pile
function mvSplash(t, pos, v) { const c = MVS.c, p = MVS.out(pos, 4), b = c.createBufferSource(); b.buffer = SND.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = rnd(900, 1600); f.Q.value = 0.8; const g = c.createGain(); env(g, t, 0.01, 0.05 * v, 0.3); b.connect(f); f.connect(g); g.connect(p); b.start(t, rnd(0, 2)); b.stop(t + 0.4); }
function mvSlap(t, k) { const c = MVS.c, p = MVS.out([rnd(-6, 9), MV.WL + 0.2, rnd(-7.5, -2)], 3), b = c.createBufferSource(); b.buffer = SND.noise; const lpf = c.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = rnd(500, 900); const g = c.createGain(); env(g, t, 0.01, 0.045 * k, rnd(0.25, 0.5)); b.connect(lpf); lpf.connect(g); g.connect(p); b.start(t, rnd(0, 3)); b.stop(t + 0.6); }
// fruit bats squabbling as they pass
function mvBatSq(t, pos) { const c = MVS.c, p = MVS.out(pos, 15); for (let k = 0; k < rndi(3, 6); k++) { const t0 = t + rnd(0, 0.9), o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(rnd(2600, 3800), t0); o.frequency.exponentialRampToValueAtTime(rnd(1400, 2000), t0 + 0.09);
  const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.012, t0 + 0.01); g.gain.linearRampToValueAtTime(0, t0 + 0.1); o.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 0.12); } }
// ice settling in a glass at the sala
function mvClink(t) { const c = MVS.c, p = MVS.out([-6.9, 0.55, -5.4], 1.5); for (let k = 0; k < 2; k++) { const t0 = t + k * rnd(0.08, 0.2), o = c.createOscillator(); o.type = 'sine'; o.frequency.value = rnd(2400, 3800); const g = c.createGain(); env(g, t0, 0.002, 0.012, 0.25); o.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 0.3); } }
// bodu beru: the big drums on the beach after dark, starting slow and gathering pace, a lead drum calling over them
function mvDrums(t, dur) { const c = MVS.c, pos = MV.restaurant || [-60, 0, 230], p = MVS.out(pos, 35); let tt = t, bpm = 84, k = 0; MVS.drumEnd = t + dur;
  const hit = (t0, f, v, d) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.6, t0); o.frequency.exponentialRampToValueAtTime(f, t0 + 0.05); const g = c.createGain(); env(g, t0, 0.004, v, d); o.connect(g); g.connect(p); o.start(t0); o.stop(t0 + d + 0.05);
    const b = c.createBufferSource(); b.buffer = SND.noise; const bf = c.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = f * 6; bf.Q.value = 1.2; const bg = c.createGain(); env(bg, t0, 0.002, v * 0.5, 0.06); b.connect(bf); bf.connect(bg); bg.connect(p); b.start(t0, rnd(0, 2)); b.stop(t0 + 0.1); };
  while (tt < t + dur) { const beat = 60 / bpm; hit(tt, 78, 0.06, 0.35); if (k % 2 === 1) hit(tt + beat * 0.5, 96, 0.035, 0.2); if (k % 4 === 3) { hit(tt + beat * 0.25, 140, 0.03, 0.12); hit(tt + beat * 0.75, 150, 0.03, 0.12); }
    if (k % 8 >= 6) hit(tt + beat * 0.5, 180, 0.025, 0.1); tt += beat; k++; bpm = Math.min(176, bpm * 1.012); } }
// thunder from the far storm: a long low rumble
function mvThunder(t) { const c = MVS.c, p = MVS.out([2000, 400, -1300], 400), b = c.createBufferSource(); b.buffer = SND.pink; b.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 110; const g = c.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.6); g.gain.linearRampToValueAtTime(0.05, t + 2.2); g.gain.linearRampToValueAtTime(0.07, t + 3.0); g.gain.exponentialRampToValueAtTime(0.0001, t + 7.5); b.connect(f); f.connect(g); g.connect(p); b.start(t, rnd(0, 3)); b.stop(t + 7.6); }
function mvSoundTick(t) { const N = MVS.next; if (!N) return; const el = ENV.el, c = MVS.c, cp = camera.position, tm = ENV.time || 0;
  if (t > N.tern) { if (el > -2) kitGull(c, MVS.out([rnd(-80, 80), rnd(10, 30), rnd(-150, -20)], 25), t + 0.05, 0.022); N.tern = t + rnd(12, 40); }
  if (t > N.koel) { if ((el < 8 && el > -6) || ENV.hour < 8) mvKoel(t + 0.1, [rnd(-60, 60), 12, rnd(180, 260)]); N.koel = t + rnd(50, 140); }
  if (t > N.crow) { if (el > 0) mvCrow(t + 0.1, [rnd(-80, 60), 14, rnd(190, 280)]); N.crow = t + rnd(60, 160); }
  if (t > N.gecko) { if (el < 2) mvGecko(t + 0.1, [rnd(-4, 4), 3.4, rnd(1, 11)]); N.gecko = t + rnd(25, 70); }
  if (t > N.splash) { mvSplash(t + 0.1, [rnd(-8, 12), MV.WL, rnd(-16, -6)], rnd(0.5, 1)); N.splash = t + rnd(25, 80); }
  if (t > N.slap) { if ((MVS.wake || 0) > 0.05 || Math.random() < 0.3) mvSlap(t + 0.02, 0.4 + Math.min(1, MVS.wake || 0)); N.slap = t + rnd(0.6, 2.6) / (1 + 2 * Math.min(1, MVS.wake || 0)); }
  if (t > N.bat) { const b = (MV.bats || []).find(q => q.g.visible); if (b && Math.hypot(b.g.position.x - cp.x, b.g.position.z - cp.z) < 160) mvBatSq(t + 0.1, [b.g.position.x, b.g.position.y, b.g.position.z]); N.bat = t + rnd(4, 11); }
  if (t > N.clink) { if (Math.hypot(cp.x + 7.3, cp.z + 4.8) < 6) mvClink(t + 0.1); N.clink = t + rnd(70, 180); }
  if (t > N.drums) { if (el < -5 && ENV.hour < 22.5) mvDrums(t + 0.2, rnd(35, 55)); N.drums = t + rnd(260, 520); }
  if (MV.st && MV.st.thunder && tm > MV.st.thunder) { mvThunder(t + 0.05); MV.st.thunder = 0; } }
// ---------- taps ----------
function mvAction(act) {
  if (act === 'mvWelcome') { toast('A heart of frangipani and a card: welcome to the island, Mr Trimble'); return true; }
  if (act === 'mvFan') { MV.fansOn = !MV.fansOn; toast(MV.fansOn ? 'Ceiling fans on' : 'Ceiling fans off'); if (typeof xrPanelDirty === 'function') xrPanelDirty(); return true; }
  if (act === 'mvGlass') { toast('The glass floor: the lagoon two metres under your feet, fusiliers and a ray going by'); return true; }
  if (act === 'mvHeron') { toast('A grey heron, fishing from the post'); if (MVS.c) mvCrow(MVS.c.currentTime + 0.1, [MV.NET.x1, 1.2, MV.NET.z0]); return true; }
  if (act === 'mvDrums') { if (MVS.c && MVS.c.currentTime > (MVS.drumEnd || 0)) mvDrums(MVS.c.currentTime + 0.2, 45); toast('Bodu beru: the drums on the beach'); return true; }
  return false; }
// ---------- viewpoints ----------
function mvSpots() { const [dx, dz] = MV.dine, L = MV.loungers; return [
  { id: 'mv-living', name: 'The villa', cap: 'Pale oak and white linen under a vaulted roof of thatch, the whole front open to the deck and the lagoon.', p: [1.3, 7.7], look: [0.2, 1.3, -6] },
  { id: 'mv-sala', name: 'The sala', cap: 'The daybed under its own thatch at the corner of the deck: two coconuts, the reef on the horizon, the sun going down into the ocean.', p: [-7.3, -4.45], y: 1.22, look: [12, 1.6, -100], walk: [-7.3, -3.05], seat: true },
  { id: 'mv-lounger', name: 'The loungers', cap: 'Beside the infinity pool, a book face-down, the water running over the edge into the lagoon.', p: [L[0], -4.62], y: 1.02, look: [4, 0.6, -60], walk: [(L[0] + L[1]) / 2, -3.8], seat: true },
  { id: 'mv-dinner', name: 'Dinner for two', cap: 'A white cloth, candles in hurricanes, Champagne on ice, both chairs turned to the sunset.', p: [dx + 0.36, dz + 0.44], y: 1.25, look: [1, 0.8, -60], walk: [dx, dz + 1.1], seat: true },
  { id: 'mv-pool', name: 'The infinity edge', cap: 'Where the pool runs into the lagoon and the lagoon into the ocean.', p: [-1.1, -6.3], look: [8, -0.8, -40] },
  { id: 'mv-net', name: 'The net', cap: 'Lying on a rope net over the water, the fish going by underneath.', p: [11.1, -4.4], y: 0.12, look: [8, -1.4, -30], walk: [9.3, -4.4], seat: true },
  { id: 'mv-steps', name: 'The steps', cap: 'Down at the water: the ladder into the lagoon, warm and clear over white sand.', p: [-3.4, -9.3], y: 0.38, look: [-2, -2.2, -24], walk: [-3.4, -6.6], seat: true },
  { id: 'mv-glass', name: 'The glass floor', cap: 'Standing over the lagoon: the sand two metres down, the piles, the reef fish.', p: [0, 3.05], look: [0, -1.7, 1.5] },
  { id: 'mv-sofa', name: 'The sofa', cap: 'Deep linen cushions, the fans turning, the sea framed by the open front.', p: [MV.sofa[0], MV.sofa[1] - 0.1], y: 1.22, look: [1.5, 1.0, -40], walk: [0.6, 4.6], seat: true },
  { id: 'mv-bed', name: 'The bed', cap: 'The four-poster under voile, looking straight out over the deck to the horizon.', p: [MV.bed[0], MV.bed[1] + 0.3], y: 1.4, look: [-2, 0.8, -40], walk: [-0.4, 6.4], seat: true },
  { id: 'mv-bath', name: 'The bath', cap: 'A stone tub at the window over the lagoon, a candle and a frangipani on the bridge.', p: [MV.tub[0] - 0.6, MV.tub[1]], y: 0.95, look: [9, 1.0, MV.tub[1]], walk: [2.0, 11.2], seat: true }]; }
function mvWalk(x, z) { const R = (x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1, P = MV.P;
  if (R(-4.45, 4.45, 0.12, 8.28) || R(-4.45, 4.45, 8.52, 12.05) || R(0.45, 2.15, 8.2, 8.6) || R(-2.95, 2.95, -0.2, 0.3)) return true;
  if (R(-4.75, -4.45, 4.65, 5.55) || R(4.45, 4.75, 8.65, 9.25)) return true;
  if (R(MV.D.x0 + 0.15, MV.D.x1 - 0.15, MV.D.z0 + 0.15, -0.08) && !R(P.x0 - 0.42, P.x1 + 0.42, MV.D.z0 - 1, P.z1 + 0.4)) return true;
  if (R(MV.SL.x0 + 0.15, -4.75, -0.2, 12.05) || R(4.75, MV.SR.x1 - 0.15, -0.2, 12.05)) return true;
  return false; }
function mvPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  const R = (x0, z0, x1, z1, c) => { const [a, b] = T(x0, z0); g.fillStyle = c; g.fillRect(a, b, (x1 - x0) * PLAN.ppm, (z1 - z0) * PLAN.ppm); };
  g.fillStyle = '#5ec8c8'; g.fillRect(0, 0, W, H); R(MV.D.x0, MV.D.z0, MV.D.x1, 0, '#c8b49a'); R(MV.SL.x0, 0, MV.SL.x1, 12.2, '#c8b49a'); R(MV.SR.x0, 0, MV.SR.x1, 12.2, '#c8b49a'); R(-4.6, 0, 4.6, 12.2, '#efe6d6');
  R(MV.P.x0, MV.P.z0, MV.P.x1, MV.P.z1, '#3ab4c8'); R(MV.SALA.x0, MV.SALA.z0, MV.SALA.x1, MV.SALA.z1, '#a89070'); R(MV.NET.x0, MV.NET.z0, MV.NET.x1, MV.NET.z1, '#b8a070'); PLAN.img = cv; return cv; }
defineLoc({
  id: 'maldives', name: 'The Lagoon Villa', short: 'An overwater villa in the Maldives at sunset', brand: 'Maldives', title: 'The Lagoon Villa · Maldives',
  blurb: 'An overwater villa at the end of a boardwalk in a Baa Atoll lagoon: a thatched pavilion open to the sunset, a glass floor over the water, an infinity pool running into the turquoise, a sala for sundowners and a rope net slung over the sea. The seaplane lands at golden hour, reef fish and a ray glide under the deck, the lamps under the water come on, and later the plankton glows in the surf under the Milky Way.',
  lat: 5.2, lon: 73.1, tz: 5, bearing: MV.BEAR, doy: 50, startHour: 17.3, weather: 'clear', exposure: 1.0, morningHour: 7.2,
  autoAO: { str: 0.3, r: 0.2 }, starK: 2.4,
  rooms: { boxes: [{ a: [-4.6, 0, 0], b: [4.6, 6.5, 8.4], walls: 'xXyZ', ref: [0, 1.1, 4.2] }, { a: [-4.6, 0, 8.4], b: [4.6, 6.5, 12.2], walls: 'xXyzZ', ref: [0, 1.1, 10.3] }],
    windows: [{ room: 0, o: [-4.6, 0, 0], u: [9.2, 0, 0], v: [0, MV.BEAM, 0], k: 1, beam: true }, { room: 0, o: [-4.6, 2.97, 0], u: [9.2, 0, 0], v: [0, 1.0, 0], k: 0.35 },
      { room: 0, o: [-4.6, 0.04, 4.18], u: [0, 0, -3.96], v: [0, 2.7, 0], k: 0.8 }, { room: 0, o: [4.6, 0.04, 0.22], u: [0, 0, 3.96], v: [0, 2.7, 0], k: 0.8 },
      { room: 1, o: [4.6, 0.5, 9.5], u: [0, 0, 1.6], v: [0, 2.1, 0], k: 0.9, beam: true }],
    gamma: 0.45, lo: 0.66, hi: 1.25, ao: 0.26, aoR: 0.3, aoMin: 0.7, beamK: 0.2 },
  site: { x0: -11, z0: -11, x1: 14, z1: 15 }, nav: { x0: -10.0, z0: -10.4, res: 0.1, nx: 236, nz: 240, R: 0.24 }, plan: { x0: -10.5, z0: -11, x1: 13.5, z1: 13 },
  spotIds: ['mv-living', 'mv-sala', 'mv-lounger', 'mv-dinner', 'mv-pool', 'mv-net', 'mv-steps', 'mv-glass', 'mv-sofa', 'mv-bed', 'mv-bath'], surfaceY: (x, z) => x > MV.NET.x0 && x < MV.NET.x1 && z > MV.NET.z0 && z < MV.NET.z1 ? MV.NET.y - 0.25 : 0, walkable: (x, z) => mvWalk(x, z),
  turnDown: { el0: -3, el1: -6, msg: 'Turn-down: the lamps low, the bed turned down, petals in the bath' },
  stages: [['Unpacking the linen and the teak', 8, () => mvTexLoad()],
    ['Weaving the thatch', 6, () => { genWaterNormal(); genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); mvCanvasTex(); mvMats(); physSkyInit(); }],
    ['Raising the villa on its piles', 10, () => { mvShell(); mvDeck(); mvFurnish(); }],
    ['The lagoon, the reef and the islands', 16, () => { mvOutside(); }]],
  afterMerge: () => mvAfterMerge(), update: dt => mvUpdate(dt), spots: () => mvSpots(), tourDwell: 16,
  seats: () => [{ id: 'main', label: 'The sala', spot: 'mv-sala' }, { id: 'lounger', label: 'The loungers', spot: 'mv-lounger' }, { id: 'dinner', label: 'Dinner for two', spot: 'mv-dinner' }, { id: 'net', label: 'The net', spot: 'mv-net' }, { id: 'sofa', label: 'The sofa', spot: 'mv-sofa' }, { id: 'bed', label: 'In bed', spot: 'mv-bed' }, { id: 'bath', label: 'The bath', spot: 'mv-bath' }],
  start: () => { camera.far = 22000; camera.updateProjectionMatrix(); if (MV.landR) seaReflAll(MV.landR);
    setMode('walk'); WALK.x = 1.3; WALK.z = 7.7; WALK.y = 1.6; WALK.yaw = 0; WALK.pitch = 0; WALK.seat = null; TOUR.i = 1; MV.auto = true; MV.planeT0 = (ENV.time || 0) - (MV.planeT || 660) + 25;
    if (!SCENV.QA) { sitAt(mvSpots()[1]); ENV.sunset = null; ENV.hour = SUNSET_H - 1.0; ENV.rate = 0.0055; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look and tap the deck to walk. Tap the pendant, a lamp, the lanterns or the fans; tap the glass floor, the heron on the post, or the island for its drums.',
  groupNames: { string: 'Ceiling lights', lanterns: 'Lamps and candles', barlamps: 'Deck lanterns' }, sunsetLede: 'Sit in the sala with a coconut as the seaplane comes in, the sun goes down into the ocean and the lagoon turns from turquoise to gold.', music: 'none', ambience: 'maldives', quiet: true,
  soundInit: (c, loop) => mvSoundInit(c, loop), soundUpdate: t => mvSoundUpdate(t), soundTick: t => mvSoundTick(t), action: act => mvAction(act),
  plights: [['mvPend', 7.0, 0, 0.32, 0xffd6b0], ['mvBathL', 4.5, 0, 0.26, 0xffd6b0], ['mvLampB', 3.6, 1, 0.26, 0xffd0a0], ['mvFloorL', 4.0, 1, 0.28, 0xffd0a0], ['mvDeckL', 4.0, 3, 0.2, 0xffb070], ['mvSalaL', 3.6, 3, 0.22, 0xffb070]],
  envPost: (el, sd, dt) => mvEnvPost(el, sd, dt), qaKeys: [['room', [1.3, 7.7]], ['deck', [-2.0, -3.0]], ['bed', [-0.4, 6.4]], ['bath', [2.0, 11.2]]], qaWalk: [1.3, 7.7],
  rainCover: () => [-4.6, 0, 4.6, 12.2, 5], planImage: () => mvPlanImage(), recenterYaw: 0, barAlways: false, lightsEl: 4, sceneEnv: false, shadowR: 18,
  timeChips: [['now', 'As it is'], ['morning', 'Morning'], ['afternoon', 'Afternoon'], ['golden', 'Golden hour'], ['sunset', 'Sunset'], ['blue', 'Blue hour'], ['night', 'Night']],
  get timeMap() { return { morning: 7.6, afternoon: 15.5, golden: SUNSET_H - 0.75, sunset: SUNSET_H, blue: SUNSET_H + 0.4, night: 21.6 }; },
  xrTimes: () => [['Morning', 7.6], ['Afternoon', 15.5], ['Golden hour', SUNSET_H - 0.75], ['Sunset', SUNSET_H], ['Blue hour', SUNSET_H + 0.4], ['Night', 21.6]],
  get duskRange() { return [SUNSET_H - 0.4, SUNSET_H + 0.6]; }, duskLabel: 'Replay the sunset',
  xrOptionsLabel: 'Evening', xrOptions: () => [{ id: 'drums', label: 'Drums on the beach', on: false }, { id: 'fans', label: 'Fans', on: !!MV.fansOn }], xrOption: id => { if (id === 'drums') mvAction('mvDrums'); else if (id === 'fans') mvAction('mvFan'); if (typeof xrPanelDirty === 'function') xrPanelDirty(); }
});
