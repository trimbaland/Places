// ===================== 95 VENICE: LIFE (an autumn evening on the Grand Canal: the light, the Salute floodlit at nightfall, gondolas, the traghetto,
// the vaporetto calling at the Salute, water taxis and a topo; the bells, the water slapping at the palazzo, gondoliers' calls; viewpoints, defineLoc) =====================
// 25 September (doy 268), lat 45.432, lon 12.334, tz 2: the sun sets about 19:05 behind the palazzi up the canal (bearing ~267, a little right of
// +X), lighting the Salute's west faces gold across the water; the bells ring the Ave Maria after sunset; the floodlights come on in the blue hour.
const VN_LOOK = [
  { el: 30, Kn: 0.3, Ti: 0, ex: 0.95, am: 1.0, Gc: 2.5, Bw: 0.09, Zr: 0.5, Up: 0, gain: [1.04, 1.0, 0.95], lift: [0.008, 0.006, 0.002], gam: [1, 1, 1], sat: 1.1, con: 1.04, k: 0.45, A: '#e8e2d4', B: '#c8d6e6', C: '#a4c2e6', D: '#70a0dc' },
  { el: 10, Kn: 0.3, Ti: 0.04, ex: 1.0, am: 1.05, Gc: 3.5, Bw: 0.09, Zr: 0.5, Up: 0.12, gain: [1.06, 1.0, 0.93], lift: [0.01, 0.006, 0.005], gam: [1, 1, 1], sat: 1.14, con: 1.05, k: 0.6, A: '#f2d6b0', B: '#ccd6e4', C: '#b2c6e2', D: '#90b0da' },
  { el: 3, Kn: 0.2, Ti: 0.14, ex: 1.12, am: 1.2, Gc: 5.0, Bw: 0.09, Zr: 0.55, Up: 0.45, gain: [1.09, 0.99, 0.88], lift: [0.016, 0.007, 0.012], gam: [1, 1, 1], sat: 1.2, con: 1.06, k: 0.84, A: '#f8a458', B: '#d0b4c4', C: '#c8bcd2', D: '#8ea6d2' },
  { el: 0, Kn: 0.18, Ti: 0.22, ex: 1.25, am: 1.4, Gc: 6.5, Bw: 0.08, Zr: 0.6, Up: 0.7, gain: [1.07, 0.98, 0.9], lift: [0.026, 0.007, 0.028], gam: [1, 1, 1], sat: 1.2, con: 1.06, k: 0.92, A: '#f48440', B: '#cc8eac', C: '#eaa090', D: '#a8a0c8' },
  { el: -3, Kn: 0.24, Ti: 0.15, ex: 1.2, am: 1.5, Gc: 3.0, Bw: 0.06, Zr: 0.42, Up: 0.25, gain: [1.03, 0.98, 0.99], lift: [0.012, 0.008, 0.042], gam: [1, 1, 1], sat: 1.16, con: 1.05, k: 0.9, A: '#e8885c', B: '#6a70b0', C: '#5878c0', D: '#2a58b0' },
  { el: -7, Kn: 0.35, Ti: 0, ex: 1.12, am: 1.5, Gc: 0.6, Bw: 0.05, Zr: 0.36, Up: 0.1, gain: [1.0, 0.99, 1.0], lift: [0.008, 0.01, 0.045], gam: [1, 1, 1], sat: 1.12, con: 1.05, k: 0.9, A: '#a86a68', B: '#26468e', C: '#20488e', D: '#123a8a' },
  { el: -13, Kn: 0.35, Ti: 0, ex: 1.15, am: 1.7, Gc: 0, Bw: 0.03, Zr: 0.4, Up: 0, gain: [1.0, 0.99, 1.0], lift: [0.01, 0.01, 0.03], gam: [1, 1, 1], sat: 1.08, con: 1.08, k: 0.85, A: '#544440', B: '#1a2642', C: '#14264e', D: '#0a1430' }];
const vnLin = h => { const c = new THREE.Color(h); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; };
for (const L of VN_LOOK) for (const k of ['A', 'B', 'C', 'D']) if (typeof L[k] === 'string') L[k] = vnLin(L[k]);
function vnLookAt(el) { const K = VN_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const mix = (x, y) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f, o = {}; for (const k in a) o[k] = mix(a[k], b[k]); return o; }
function vnArtSkyJS(v, pc, L, sd) { if (L.k < 0.001) return pc; const vy = Math.max(v[1], 0), hl = Math.hypot(v[0], v[2]) || 1, sl = Math.hypot(sd.x, sd.z) || 1, tw = clamp(((v[0] * sd.x + v[2] * sd.z) / (hl * sl)) * 0.5 + 0.5, 0, 1);
  const hz = [0, 1, 2].map(c => L.B[c] + (L.A[c] - L.B[c]) * Math.pow(tw, 1.5)), w = clamp(vy / Math.max(L.Bw * 4, 0.05), 0, 1), out = [0, 1, 2].map(c => hz[c] + (L.C[c] - hz[c]) * w);
  return [0, 1, 2].map(c => pc[c] + (out[c] - pc[c]) * L.k); }
// ---------- the light through the evening ----------
function vnEnvPost(el, sd, dt) {
  physSkyUpdate(); const s = [sd.x, sd.y, sd.z], turb = PSKY.turb;
  { const base = PSKY.u && PSKY.u.uScale.value === 1 ? 1 : 8; SHU.uPhys.value = base * 1.15; }
  const T = physSunJS(s, turb), sunI = 3.0, up = sstep(-1.2, 0.6, el);
  SHU.uSunCol.value.setRGB(T[0] * sunI * up, T[1] * sunI * up, T[2] * sunI * up);
  if (el > -2.5) { const m = Math.max(T[0], T[1], T[2], 1e-4); sunLight.color.setRGB(T[0] / m, T[1] / m, T[2] / m); sunLight.intensity = 2.6 * up * Math.min(1, m * 1.15) * (1 - 0.78 * ENV.dark); }
  const zen = physSkyJS([0, 1, 0], s, turb), ring = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * TAU, e = 0.42; return physSkyJS([Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], s, turb); });
  const avg = [0, 1, 2].map(c => (zen[c] * 2 + ring.reduce((t, r) => t + r[c], 0)) / 8), night = sstep(-4, -14, el);
  hemi.color.setRGB(avg[0] * 0.85 + 0.01 * night, avg[1] * 0.85 + 0.01 * night, avg[2] * 0.85 + 0.016 * night);
  hemi.groundColor.setRGB(avg[0] * 0.55 + T[0] * 0.2 * up + 0.012 * night, avg[1] * 0.55 + T[1] * 0.16 * up + 0.01 * night, avg[2] * 0.5 + T[2] * 0.12 * up + 0.008 * night);
  const LK = VN.look = vnLookAt(el), U = SHU; { const tw = sstep(-1.5, -6, el) * (1 - 0.35 * sstep(-9, -15, el)), hl = (hemi.color.r + hemi.color.g + hemi.color.b) / 3; hemi.color.lerp(new THREE.Color(hl, hl, hl), 0.3 * tw); hemi.intensity = LK.am * (1 + 2.4 * tw); }
  U.uAmbCol.value.setRGB(hemi.color.r * 0.9 * hemi.intensity, hemi.color.g * 0.9 * hemi.intensity, hemi.color.b * 0.9 * hemi.intensity);
  U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con; if (U.uGradeN) U.uGradeN.value = 0;
  U.uArtK.value = LK.k; U.uArtA.value.setRGB(...LK.A); U.uArtB.value.setRGB(...LK.B); U.uArtC.value.setRGB(...LK.C); U.uArtD.value.setRGB(...LK.D); U.uArtLb.value = 0.1; U.uArtGc.value = LK.Gc; U.uArtBw.value = LK.Bw; U.uArtZr.value = LK.Zr; U.uArtUp.value = LK.Up; U.uArtTi.value = LK.Ti; U.uArtKn.value = LK.Kn; U.uSunR.value = 0.0085; U.uSunGl.value = 0.24 * sstep(14, 2, el);
  const hs = Math.hypot(sd.x, sd.z) || 1, hx = sd.x / hs, hz = sd.z / hs, ce = Math.cos(1.5 * DEG), se = Math.sin(1.5 * DEG);
  const hA = vnArtSkyJS([-hx * ce, se, -hz * ce], physSkyJS([-hx * ce, se, -hz * ce], s, turb), LK, sd), hT = vnArtSkyJS([hx * ce, se, hz * ce], physSkyJS([hx * ce, se, hz * ce], s, turb), LK, sd);
  U.uHazeCol.value.setRGB(hA[0] + 0.006 * night, hA[1] + 0.005 * night, hA[2] + 0.006 * night); U.uHazeSun.value.setRGB(hT[0], hT[1], hT[2]); U.uHazeSunAmt.value = 1; U.uHazeDen.value = 0.0005 * (1 + ENV.dark * 1.5); U.uHazeY0.value = -40; U.uHazeK.value = 1 / 900; U.uHazeInt.value = 1;
  // inside the salon the eye opens up by day
  const cp = camera.position, inK = cp.z > 0.05 ? 1 : 0, snap = (typeof QA_STATE !== 'undefined' && QA_STATE.freeze) || !!SCENV.QA; VN.inK = snap || VN.inK === undefined ? inK : VN.inK + (inK - VN.inK) * Math.min(1, dt * 1.5);
  renderer.toneMappingExposure = (el > 0 ? lerp(0.6, 0.47, sstep(0, 14, el)) : lerp(0.6, 2.0, sstep(0, -10, el))) * LK.ex * lerp(1, 1.32, VN.inK * sstep(-6, 2, el)) * lerp(1, ENV.adapt, 0.3) * (LOC.exposure || 1); U.uArtEx.value = renderer.toneMappingExposure;
  { const h = ENV.hour < 12 ? ENV.hour + 24 : ENV.hour, md = dirAzEl(118 + (h - 21) * 13, clamp(8 + (h - 21) * 6.5, 4, 38)); U.uMoonDir.value.copy(md); if (el < -2.5) { sunLight.position.copy(md).multiplyScalar(80); sunLight.color.setRGB(0.62, 0.7, 1.0); sunLight.intensity = 0.12 * night; } }
  // the salon's glass and lamps follow the engine's light groups (uLightOn: x chandelier, y lamps and candle, w sconces)
  const L = U.uLightOn.value, M = MATS, fl = 0.85 + 0.15 * Math.sin(ENV.time * 11.3) * Math.sin(ENV.time * 6.1 + 1.0);
  if (M.vnBulb) M.vnBulb.emissiveIntensity = 0.15 + 2.4 * Math.max(L.x, L.w * 0.9); if (M.vnShade) M.vnShade.emissiveIntensity = 0.04 + 0.9 * L.y;
  for (const n of ['vnMur', 'vnMurP', 'vnMurT', 'vnMurA']) if (M[n]) M[n].emissiveIntensity = 0.02 + 0.32 * L.x;
  if (M.vnFlame) M.vnFlame.emissiveIntensity = 3.2 * fl * sstep(0.05, 0.3, L.y); if (M.vnWax) M.vnWax.emissiveIntensity = 0.06 + 0.3 * L.y;
  if (VN.dayL) { VN.dayL.intensity = 0.75 * sstep(-5, 8, el); VN.dayB.intensity = 0.5 * sstep(-5, 8, el); }
  // the city: windows from dusk, quay lamps, boats' cabins, the vaporetto stop's sign, the floodlights on the Salute, the Dogana, San Giorgio and the Campanile
  if (M.vnWinL) M.vnWinL.emissiveIntensity = 1.5 * sstep(1, -6, el); if (M.vnLampG) M.vnLampG.emissiveIntensity = 0.2 + 2.6 * (ENV.villageF || 0);
  if (M.vnCabin) M.vnCabin.emissiveIntensity = 0.32 * sstep(0, -4, el); for (const n of ['vnStop', 'vnLine']) if (M[n]) M[n].emissiveIntensity = 0.55 * sstep(0, -4, el);
  U.uVnFlood.value = 1.15 * sstep(-0.5, -5, el) * (VN.floodOff ? 0 : 1);
}
// the floodlights, in the stone materials: warm light from the quays below, strongest low on the faces turned to the canal
const VN_FLOOD = `{ vec3 wp = vWPos; vec3 nW = normalize((vec4(normal, 0.0) * viewMatrix).xyz); float fl = 0.0; float hy = wp.y - (${VN.WL.toFixed(2)});
  { float r = length(wp.xz - vec2(${(-36).toFixed(1)}, -107.0)); float m = 1.0 - smoothstep(40.0, 60.0, r); fl += m * (0.35 + 0.65 * (1.0 - smoothstep(4.0, 60.0, hy))) * clamp(dot(nW, normalize(vec3(0.35, 0.3, 1.0))) * 0.6 + 0.5, 0.2, 1.0); }
  { float r = length(wp.xz - vec2(-212.0, -146.0)); fl += (1.0 - smoothstep(6.0, 9.0, r)) * clamp(dot(nW, normalize(vec3(0.6, 0.2, 1.0))) * 0.6 + 0.5, 0.2, 1.0) * 0.9; }
  { float r = length(wp.xz - vec2(-470.0, -18.0)); fl += (1.0 - smoothstep(7.0, 10.0, r)) * clamp(dot(nW, normalize(vec3(0.5, 0.0, -1.0))) * 0.5 + 0.6, 0.2, 1.0) * 0.8 * smoothstep(40.0, 55.0, hy); }
  { float r = length(wp.xz - vec2(-740.0, -380.0)); fl += (1.0 - smoothstep(30.0, 60.0, r)) * clamp(dot(nW, normalize(vec3(0.89, 0.1, 0.46))) * 0.7 + 0.4, 0.1, 1.0) * 1.6; }
  totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.78, 0.52) * fl * uVnFlood * 0.24; }
`;
// ---------- the boats on the canal ----------
// each: { g, kind, len, hw, col [r, g, b], h, path(t) -> [x, z, heading, speed] }, heading 0 = towards -Z (the group's bow is its -Z)
function vnLane(x0, x1, z, v, wait, t0) { const L = Math.abs(x1 - x0), T = L / v + wait, dir = Math.sign(x1 - x0);
  return t => { const tt = ((t + (t0 || 0)) % T + T) % T, d = Math.min(tt * v, L), x = x0 + dir * d, mv = tt * v < L ? v : 0; return [x, z + Math.sin(x * 0.013) * 1.2, dir > 0 ? PI / 2 : -PI / 2, mv, tt * v >= L]; }; }
function vnShuttle(a, b, v, wait, t0) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), Tm = L / v, T = 2 * (Tm + wait), hd = Math.atan2(b[0] - a[0], -(b[1] - a[1]));
  return t => { const tt = ((t + (t0 || 0)) % T + T) % T; let k, mv = 0, h; if (tt < wait) { k = 0; h = hd; } else if (tt < wait + Tm) { const q = (tt - wait) / Tm, e = q * q * (3 - 2 * q); k = e; mv = v; h = hd; } else if (tt < 2 * wait + Tm) { k = 1; h = hd + PI; } else { const q = (tt - 2 * wait - Tm) / Tm, e = q * q * (3 - 2 * q); k = 1 - e; mv = v; h = hd + PI; }
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, h, mv, false]; }; }
// the vaporetto: down the canal, slowing to the Salute stop, a minute alongside, out into the Bacino, then (unseen) round again
function vnVapPath() { const stop = [-66, -66.8], A = [560, -42], Bp = [-66, -60], C = [-260, -135], D = [-760, -200], v = 4.6, segs = [[A, Bp, v], [Bp, stop, 1.2], ['wait', 45], [stop, C, 4.0], [C, D, 5.2], ['wait', 70]];
  const T = segs.reduce((s, q) => s + (q[0] === 'wait' ? q[1] : Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) / q[2]), 0);
  return t => { let tt = ((t % T) + T) % T, last = stop, hd = -PI / 2;
    for (let i = 0; i < segs.length; i++) { const q = segs[i]; if (q[0] === 'wait') { if (tt < q[1]) return i === 5 ? [D[0], D[1], hd, 0, true] : [stop[0], stop[1], -PI / 2 - 0.05, 0, false]; tt -= q[1]; continue; }
      const L = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), d = L / q[2]; hd = Math.atan2(q[1][0] - q[0][0], -(q[1][1] - q[0][1]));
      if (tt < d) { const k = tt / d, e = i === 1 ? 1 - (1 - k) * (1 - k) : i === 3 ? k * k : k; return [q[0][0] + (q[1][0] - q[0][0]) * e, q[0][1] + (q[1][1] - q[0][1]) * e, hd, q[2] * (i === 1 ? (1 - k) + 0.2 : i === 3 ? k + 0.2 : 1), false]; }
      tt -= d; last = q[1]; } return [last[0], last[1], hd, 0, true]; }; }
function vnBoats() {
  VN.boats = []; const mk = (build, kind, len, hw, colr, h, path) => { const g = new THREE.Group(), B = new Builder(); build(B); B.build(g, 'vnBoat' + kind); g.traverse(o => { if (o.isMesh) o.userData.noEnv = true; }); scene.add(g); const b = { g, kind, len, hw, col: colr, h, path, ph: Math.random() * 10 }; VN.boats.push(b); return b; };
  const gond = (path, lamp) => { const b = mk(B => vnGondolaB(B, { lamp }), 'gondola', 10.8, 0.7, [0.02, 0.02, 0.025], 0.55, path); const p = vnGondolier(); p.position.set(0.25, 0.42, 3.75); b.g.add(p); b.rower = p; return b; };
  gond(vnLane(330, -380, -21, 1.25, 30, 0), true); gond(vnLane(-300, 360, -49, 1.05, 40, 120), true); gond(vnLane(220, -160, -13.5, 1.0, 20, 260), false);
  // the traghetto: a gondola that ferries people standing across the canal, from Santa Maria del Giglio to the Salute side and back
  { const b = gond(vnShuttle([21, -6.5], [14, -66], 0.95, 28, 0), false); b.kind = 'traghetto'; const p2 = vnGondolier(); p2.position.set(-0.2, 0.42, -3.6); p2.rotation.y = PI; b.g.add(p2); b.rower2 = p2;
    for (let k = 0; k < 4; k++) { const f = new THREE.Group(), Bf = new Builder(), M = MATS, c = [M.vnCloth, M.vnRibbon, M.vnCover, M.vnHat][k];
      Bf.add(cylG(0.15, 0.17, 0.7, 8), c, mtx(0, 1.15, 0)); Bf.add(cylG(0.09, 0.1, 0.8, 6), M.vnCloth, mtx(0, 0.4, 0)); Bf.add(new THREE.SphereGeometry(0.1, 8, 6), M.vnSkin, mtx(0, 1.62, 0)); Bf.build(f, 'vnPax');
      f.position.set((k % 2 - 0.5) * 0.45, 0.25, -1.3 + k * 0.75); f.rotation.y = (k % 2 ? 0.4 : -0.3) + PI / 2; b.g.add(f); } }
  mk(B => vnVaporettoB(B), 'vaporetto', 23.5, 2.2, [0.85, 0.85, 0.82], 3.3, vnVapPath());
  mk(B => vnTaxiB(B), 'taxi', 10, 1.2, [0.35, 0.14, 0.06], 1.9, (() => { const a = vnLane(-620, 520, -33, 7.2, 50, 30), b = vnLane(520, -620, -57, 6.4, 60, 0), T1 = 1140 / 7.2 + 50, T2 = 1140 / 6.4 + 60; return t => { const tt = t % (T1 + T2); return tt < T1 ? a(tt - 30) : b(tt - T1); }; })());
  mk(B => vnTopoB(B), 'topo', 12, 1.4, [0.3, 0.42, 0.34], 1.2, vnLane(-420, 480, -29, 2.4, 90, 200));
}
function vnBoatsUpdate(dt) { if (!VN.boats) return; const t = ENV.time || 0, U = VN.seaU, BP = U.uBP.value, BQ = U.uBQ.value, BC = U.uBC.value;
  VN.boats.forEach((b, i) => { const [x, z, h, v, hide] = b.path(t), g = b.g, bob = Math.sin(t * 1.3 + b.ph) * 0.035 + Math.sin(t * 2.1 + b.ph * 2) * 0.015;
    g.visible = !hide; g.position.set(x, VN.WL + bob, z); g.rotation.set(Math.sin(t * 0.9 + b.ph) * 0.012, -h, Math.sin(t * 1.1 + b.ph) * (b.kind === 'gondola' || b.kind === 'traghetto' ? 0.03 : 0.012));
    if (b.rower) { const st = Math.sin((t + b.ph) * (v > 0.1 ? 1.4 : 0.4) * TAU * 0.5), oar = b.rower.userData.oar; oar.rotation.x = 0.22 * st; oar.rotation.y = 0.12 * st; b.rower.rotation.x = 0.06 * st;
      if (b.rower2) { const o2 = b.rower2.userData.oar; o2.rotation.x = 0.22 * Math.sin((t + b.ph + 0.4) * 0.7 * TAU); } }
    if (i < 10) { BP[i].set(x, z, h, hide ? 0 : v); BQ[i].set(hide ? 0 : 1, b.len / 2, 8 + v * 9, b.hw); BC[i].set(b.col[0], b.col[1], b.col[2], b.h); } });
  for (let i = VN.boats.length; i < 10; i++) BQ[i].x = 0; }
// ---------- after the merge: daylight fills, the mirror, the reflections, taps, the boats ----------
function vnAfterMerge() {
  SCENV.ok = true; SCENV.key = '';
  VN.dayL = new THREE.PointLight(0xf2f2f4, 0, 9, 1.4); VN.dayL.position.set(0, 2.6, 1.6); scene.add(VN.dayL); VN.dayB = new THREE.PointLight(0xf2f2f4, 0, 8, 1.4); VN.dayB.position.set(0, 2.8, 5.6); scene.add(VN.dayB);
  vnBoats();   // before the mirror's first capture, so the boats seen in it compile now, not mid-session
  VN.mir = kitMirror(scene.getObjectByName('static:vnMirror'), [VN.R.x0 + 0.06, 2.12, 3.9], { far: 14, every: 10, res: 320 }); if (VN.mir) VN.mir.update(true);
  hitBox('Santa Maria della Salute', VNG.SAL.x, 30, VNG.SAL.z, 50, 70, 50, 'vnBells'); hitBox('The gondola', 0.6, VN.WL + 0.6, -4.1, 11, 1.5, 1.6, 'vnGondola'); if (VN.clockAt) hitBox('The clock', VN.clockAt[0], VN.clockAt[1], VN.clockAt[2], 0.25, 0.35, 0.25, 'vnClock');
  if (VN.landR) { seaReflAdd(VN.landR, VN.outG, ...['vnStuc', 'vnStone', 'vnAsh', 'vnWood', 'vnRui'].map(n => scene.getObjectByName('static:' + n)).filter(Boolean)); seaReflAll(VN.landR); }
  vnNewYear();
  VN.ready = true; }
// New Year's Eve (18_newyear.js): barges in the Giudecca canal, behind the Salute; the domes stand black against it, the Grand Canal takes the colours
function vnNewYear() {
  const y = VN.WL + 1, B = [-345, -275, -205, -135, -65, 5];
  nyeBuild({ c: [-150, -430], ax: [1, 0], W: 185, h: [135, 330], R: 72, eye: [VN.seatB[0], 1.28, VN.seatB[1]], g: B.map(x => [x, y, -410]), txt: { o: [-143, 338, -430], r: 52, ry: 42 },
    fans: B.map((x, i) => ({ p: [x, y, -405], a: [(i - 2.5) * 0.13, 1, 0.05], w: 0.8, R: 225 })), water: VN.WL, rf: 72, rl: 30, rk: 6, lk: 1.1, spot: 'vn-balcony', view: p => p.z < -0.5 || !!WALK.seat, crowd: [-60, 0, -95], out: (p, r) => VNS.out(p, r), vol: 1,
    bells: t => { vnBells(t, 12, true); vnAve(t + 6); const c = VNS.c; kitBell(c, VNS.out([200, 20, -90], 90), t + 3, 220, 16, 1.9, 0.03); kitBell(c, VNS.out([-740, 40, -380], 200), t + 5, 131, 12, 2.7, 0.045); }, bells2: t => { vnAve(t); vnBells(t + 1, 8, true); },
    horns: t => { for (const [d, f, x] of [[0, 110, -300], [2.2, 146.8, -520], [5, 98, -420], [8.5, 130.8, 120]]) nyeHorn(VNS.out([x, VN.WL + 4, -200], 120), t + d, f, 0.05); } }); }
function vnUpdate(dt) {
  vnBoatsUpdate(dt); if (VN.landR) seaReflStep(VN.landR);
  { const cp = camera.position; if (VN.mir && cp.z > 0.1) VN.mir.update(); }
  if (VN.auto && !ENV.sunset && ENV.hour > 22.6) ENV.rate = 0;
}
// ---------- sound: water slapping at the palazzo's foot, the city's soft hum (no cars in Venice), boats' engines, gondoliers, the bells ----------
const VNS = {};
function vnSoundInit(c, loop) {
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 12000; const g = c.createGain(); g.gain.value = 1; lp.connect(g); g.connect(SND.amb); VNS.bus = lp; VNS.busG = g; VNS.c = c;
  const out = (pos, ref) => { const p = sndPanner(pos[0], pos[1], pos[2], ref); p.connect(VNS.bus); return p; }; VNS.out = out;
  // water: a slap and suck against the stone under the balcony (an amplitude that breathes with the wakes), and a wider wash across the canal
  { const s = loop(SND.noise), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 520; bp.Q.value = 0.9; const gg = c.createGain(); gg.gain.value = 0; s.connect(bp); bp.connect(gg); gg.connect(out([0.5, VN.WL + 0.3, -2.0], 3)); VNS.lap = gg; VNS.lapF = bp; }
  { const s = loop(SND.pink), lpf = c.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 700; const gg = c.createGain(); gg.gain.value = 0; s.connect(lpf); lpf.connect(gg); gg.connect(out([0, VN.WL, -40], 25)); VNS.wash = gg; }
  // the city's murmur: voices on the Salute's steps and the quays
  { const s = loop(SND.pink), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 600; bp.Q.value = 0.6; const gg = c.createGain(); gg.gain.value = 0; s.connect(bp); bp.connect(gg); gg.connect(out([-40, VN.WL + 2, -85], 30)); VNS.hum = gg; }
  // engines: the vaporetto's diesel, a water taxi's whine (they follow their boats)
  const eng = (f0, type, lpF, ref) => { const o = c.createOscillator(); o.type = type; o.frequency.value = f0; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lpF; const n = loop(SND.noise), nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = lpF * 1.4; nf.Q.value = 0.8; const ng = c.createGain(); ng.gain.value = 0.3;
    const gg = c.createGain(); gg.gain.value = 0; const p = sndPanner(0, VN.WL + 1, -40, ref); o.connect(f); f.connect(gg); n.connect(nf); nf.connect(ng); ng.connect(gg); gg.connect(p); p.connect(VNS.bus); o.start(); return { g: gg, p, o, ng }; };
  VNS.vap = eng(46, 'sawtooth', 160, 18); VNS.taxi = eng(92, 'sawtooth', 700, 12); VNS.topo = eng(38, 'square', 120, 10);
  if (VN.clockAt) VNS.tickP = out(VN.clockAt, 0.8);
  VNS.next = { gull: c.currentTime + rnd(4, 15), oe: c.currentTime + rnd(20, 50), coo: c.currentTime + rnd(10, 30), siren: c.currentTime + rnd(200, 500), dog: c.currentTime + rnd(60, 160), song: c.currentTime + rnd(90, 200), tick: c.currentTime + 0.5, splash: c.currentTime + 1, slap: c.currentTime + 0.5 };
  VNS.lastHr = Math.floor(ENV.hour); VNS.ave = false; }
// a gondolier's call round a corner: "Oé!" (a sung vowel gliding from o to e)
function vnOe(t, pos) { const c = VNS.c, p = VNS.out(pos, 14), o = c.createOscillator(); o.type = 'sawtooth'; const f0 = rnd(150, 190); o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f0 * 1.25, t + 0.35); o.frequency.linearRampToValueAtTime(f0 * 1.18, t + 1.1);
  const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 5.5; vg.gain.value = f0 * 0.02; vib.connect(vg); vg.connect(o.frequency);
  const f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(), g1 = c.createGain(), g2 = c.createGain(); f1.type = f2.type = 'bandpass'; f1.Q.value = 6; f2.Q.value = 8;
  f1.frequency.setValueAtTime(480, t); f1.frequency.linearRampToValueAtTime(420, t + 0.4); f2.frequency.setValueAtTime(850, t); f2.frequency.linearRampToValueAtTime(1900, t + 0.45); g1.gain.value = 1; g2.gain.value = 0.55;
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.08); g.gain.setValueAtTime(0.05, t + 0.8); g.gain.linearRampToValueAtTime(0, t + 1.25);
  o.connect(f1); o.connect(f2); f1.connect(g1); f2.connect(g2); g1.connect(g); g2.connect(g); g.connect(p); o.start(t); o.stop(t + 1.3); vib.start(t); vib.stop(t + 1.3); }
// an oar's dip: a soft splash and a creak in the forcola
function vnSplash(t, pos, v) { const c = VNS.c, p = VNS.out(pos, 4), b = c.createBufferSource(); b.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = rnd(700, 1400); bp.Q.value = 0.7; const g = c.createGain(); env(g, t, 0.02, 0.05 * v, 0.35); b.connect(bp); bp.connect(g); g.connect(p); b.start(t, rnd(0, 2)); b.stop(t + 0.45);
  const o = c.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(rnd(260, 340), t + 0.2); o.frequency.linearRampToValueAtTime(rnd(200, 240), t + 0.42); const g2 = c.createGain(); env(g2, t + 0.2, 0.01, 0.008 * v, 0.22); o.connect(g2); g2.connect(p); o.start(t + 0.2); o.stop(t + 0.5); }
// a wake's slap against the palazzo's foot
function vnSlap(t, k) { const c = VNS.c, p = VNS.out([rnd(-4, 4), VN.WL + 0.2, -0.8], 3), b = c.createBufferSource(); b.buffer = SND.noise; const lpf = c.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = rnd(500, 900); const g = c.createGain(); env(g, t, 0.01, 0.06 * k, rnd(0.25, 0.5)); b.connect(lpf); lpf.connect(g); g.connect(p); b.start(t, rnd(0, 3)); b.stop(t + 0.6); }
// an accordion from a passing gondola at dusk: a little waltz in three
function vnAccordion(t, pos) { if (scoreHas()) return; const c = VNS.c, p = VNS.out(pos, 10), mel = [[67, 1], [72, 1], [76, 1], [74, 2], [72, 1], [71, 1], [72, 1], [74, 1], [67, 3], [69, 1], [71, 1], [72, 1], [76, 2], [74, 1], [72, 3]], bass = [48, 55, 55, 43, 50, 50, 48, 55, 55, 43, 50, 50, 48, 52, 55];
  const bt = 0.36, mk = (m, t0, d, v, lpF) => { const f = 440 * Math.pow(2, (m - 69) / 12), g = c.createGain(), lpf = c.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = lpF; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.04); g.gain.setValueAtTime(v, t0 + d - 0.06); g.gain.linearRampToValueAtTime(0, t0 + d);
    for (const det of [-6, 0, 7]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * Math.pow(2, det / 1200); o.connect(lpf); o.start(t0); o.stop(t0 + d + 0.02); } const trem = c.createOscillator(), tg = c.createGain(); trem.frequency.value = 6; tg.gain.value = v * 0.25; trem.connect(tg); tg.connect(g.gain); trem.start(t0); trem.stop(t0 + d);
    lpf.connect(g); g.connect(p); };
  let tt = t; for (const [m, d] of mel) { mk(m, tt, d * bt * 0.95, 0.012, 1800); tt += d * bt; } bass.forEach((m, i) => mk(i % 3 === 0 ? m : m + 12, t + i * bt * (mel.reduce((s, q) => s + q[1], 0) / bass.length), bt * 0.8, i % 3 === 0 ? 0.01 : 0.006, 700)); }
function vnBells(t, n, deep) { const c = VNS.c; if (deep) kitBell(c, VNS.out([VNG.CSM.x, 60, VNG.CSM.z], 120), t, 98, n, 2.6, 0.05); else kitBell(c, VNS.out([VNG.SAL.x, 40, VNG.SAL.z - 30], 60), t, 196, n, 2.0, 0.035); }
// the Ave Maria after sunset: the Salute's three bells swinging in turn for a while
function vnAve(t) { const c = VNS.c, p = VNS.out([VNG.SAL.x + 8, 38, VNG.SAL.z - 32], 60); for (let k = 0; k < 42; k++) { const f = [246.9, 196, 164.8][k % 3]; kitBell(c, p, t + k * 0.78 + Math.random() * 0.05, f, 1, 1, 0.022); } }
function vnSoundUpdate(t) { if (!VNS.lap) return; const cp = camera.position, inside = cp.z > 0.05 ? 1 : 0, day = sstep(-6, 6, ENV.el);
  if (SND.murmurBus) SND.murmurBus.gain.setTargetAtTime(0, t, 0.4);
  VNS.bus.frequency.setTargetAtTime(inside ? 1600 : 12000, t, 0.3); VNS.busG.gain.setTargetAtTime(inside ? 0.62 : 1, t, 0.3);
  let wake = 0; for (const b of VN.boats || []) { const d = Math.hypot(b.g.position.x - cp.x, b.g.position.z - cp.z), v = b.path(ENV.time || 0)[3]; wake += clamp(1 - d / 60, 0, 1) * v * (b.kind === 'vaporetto' ? 0.3 : b.kind === 'taxi' ? 0.25 : 0.05); }
  VNS.wake = wake; VNS.lap.gain.setTargetAtTime(0.045 * (0.55 + 0.45 * Math.sin(t * 0.7) * Math.sin(t * 0.23)) + 0.05 * Math.min(1, wake), t, 0.3); VNS.lapF.frequency.setTargetAtTime(460 + 200 * Math.sin(t * 0.37), t, 0.5);
  VNS.wash.gain.setTargetAtTime(0.03 + 0.02 * Math.min(1, wake), t, 1); VNS.hum.gain.setTargetAtTime(0.03 * (0.4 + 0.6 * day) * (1 - 0.4 * sstep(22, 23.5, ENV.hour)), t, 1.5);
  const follow = (e, kind, k) => { const b = (VN.boats || []).find(q => q.kind === kind); if (!b || !e.p.positionX) return; const [x, z, , v, hide] = b.path(ENV.time || 0); e.p.positionX.setTargetAtTime(x, t, 0.2); e.p.positionZ.setTargetAtTime(z, t, 0.2);
    const d = Math.hypot(x - cp.x, z - cp.z); e.g.gain.setTargetAtTime(hide ? 0 : k * clamp(1 - (d - 30) / 400, 0, 1) * (0.35 + 0.65 * Math.min(1, v / 4)), t, 0.4); e.ng.gain.setTargetAtTime(v < 1.5 && !hide ? 0.9 : 0.3, t, 0.5); e.o.frequency.setTargetAtTime(kind === 'taxi' ? 80 + v * 4 : kind === 'vaporetto' ? 40 + v * 2.2 : 36, t, 0.5); };
  follow(VNS.vap, 'vaporetto', 0.07); follow(VNS.taxi, 'taxi', 0.05); follow(VNS.topo, 'topo', 0.035); }
function vnSoundTick(t) { const N = VNS.next; if (!N) return; const el = ENV.el, c = VNS.c, cp = camera.position;
  if (t > N.gull) { if (el > -3) kitGull(c, VNS.out([rnd(-60, 60), rnd(12, 40), rnd(-120, -10)], 25), t + 0.05, 0.035); N.gull = t + rnd(10, 35); }
  if (t > N.coo) { if (el > 1) kitCoo(c, VNS.out([rnd(-2, 2), 1.1, -1.95], 3), t + 0.05, 0.02); N.coo = t + rnd(30, 80); }
  if (t > N.oe) { const gs = (VN.boats || []).filter(b => (b.kind === 'gondola' || b.kind === 'traghetto') && b.g.visible).sort((a, b) => Math.hypot(a.g.position.x - cp.x, a.g.position.z - cp.z) - Math.hypot(b.g.position.x - cp.x, b.g.position.z - cp.z));
    if (gs[0] && el > -12) vnOe(t + 0.1, [gs[0].g.position.x, VN.WL + 1.8, gs[0].g.position.z]); N.oe = t + rnd(45, 120); }
  if (t > N.splash) { for (const b of VN.boats || []) if (b.rower && b.g.visible) { const d = Math.hypot(b.g.position.x - cp.x, b.g.position.z - cp.z); if (d < 45) vnSplash(t + rnd(0, 0.3), [b.g.position.x, VN.WL, b.g.position.z], clamp(1 - d / 45, 0, 1)); } N.splash = t + 1.4; }
  if (t > N.slap) { if ((VNS.wake || 0) > 0.05 || Math.random() < 0.25) vnSlap(t + 0.02, 0.4 + Math.min(1, VNS.wake || 0)); N.slap = t + rnd(0.6, 2.4) / (1 + 2 * Math.min(1, VNS.wake || 0)); }
  if (t > N.siren) { kitSiren(c, VNS.out([rnd(-600, -200), VN.WL + 2, rnd(-250, -60)], 120), t + 0.1, 0.012); N.siren = t + rnd(300, 700); }
  if (t > N.dog) { kitDog(c, VNS.out([rnd(-80, 120), VN.WL + 3, rnd(-160, -90)], 30), t + 0.1, 0.012); N.dog = t + rnd(120, 300); }
  if (t > N.song) { const gs = (VN.boats || []).filter(b => b.kind === 'gondola' && b.g.visible); if (gs.length && el < 3 && el > -12) { const b = gs[Math.floor(Math.random() * gs.length)]; vnAccordion(t + 0.2, [b.g.position.x, VN.WL + 1.2, b.g.position.z]); } N.song = t + rnd(150, 320); }
  if (t > N.tick) { if (VNS.tickP && Math.hypot(cp.x - VN.clockAt[0], cp.z - VN.clockAt[2]) < 4.5) { kitTick(c, VNS.tickP, t + 0.02, true); kitTick(c, VNS.tickP, t + 0.52, false); } N.tick = t + 1.0; }
  const hr = Math.floor(ENV.hour); if (hr !== VNS.lastHr) { if (ENV.rate > 0 && hr > VNS.lastHr) { vnBells(t + 0.3, ((hr + 11) % 12) + 1, true); vnBells(t + 4.1, ((hr + 11) % 12) + 1, false); } VNS.lastHr = hr; }
  const ave = ENV.hour > SUNSET_H + 0.15 && ENV.hour < SUNSET_H + 0.2; if (ave && !VNS.ave && ENV.rate > 0) vnAve(t + 0.2); VNS.ave = ave; }
// ---------- taps ----------
function vnAction(act) {
  if (act === 'vnBells') { if (VNS.c) vnAve(VNS.c.currentTime + 0.1); toast('The Salute’s bells'); return true; }
  if (act === 'vnGondola') { toast('Your gondola waits at the palazzo’s poles, under its blue cover'); if (VNS.c) vnOe(VNS.c.currentTime + 0.2, [6, VN.WL + 1.6, -12]); return true; }
  if (act === 'vnClock') { toast('A Venetian bracket clock, ticking'); return true; }
  return false; }
// ---------- viewpoints ----------
function vnSpots() { const [bx, bz] = VN.seatB, [tx, tz] = VN.seatT; return [
  { id: 'vn-salon', name: 'The salon', cap: 'Terrazzo and crimson damask under a Murano chandelier, and the quadrifora open onto the Grand Canal.', p: [1.3, 6.7], look: [-0.6, 1.8, -6] },
  { id: 'vn-balcony', name: 'The balcony', cap: 'Your chair on the Istrian-stone balcony, a spritz poured, Santa Maria della Salute straight across the water.', p: [bx, bz], y: 1.28, look: [VNG.SAL.x, 22, VNG.SAL.z], walk: [bx + 0.15, -0.9], seat: true },
  { id: 'vn-rail', name: 'At the balustrade', cap: 'Leaning on the stone: gondolas below, the canal running up to the Accademia bridge and the sunset.', p: [1.5, -1.62], look: [120, -6, -60] },
  { id: 'vn-sofa', name: 'The sofa', cap: 'Sunk into crimson velvet, the chandelier overhead and the Salute framed in the Gothic window.', p: [VN.seatS[0], VN.seatS[1]], y: 1.24, look: [VNG.SAL.x * 0.6, 14, VNG.SAL.z], walk: [VN.seatS[0] + 0.6, 4.0], seat: true },
  { id: 'vn-breakfast', name: 'The breakfast table', cap: 'Coffee for two by the open side window, looking out over the canal.', p: [VN.chairT[0], VN.chairT[1]], y: 1.28, look: [24, 1.5, -58], walk: [VN.chairT[0] - 0.35, VN.chairT[1] + 0.55], seat: true },
  { id: 'vn-desk', name: 'The writing desk', cap: 'The palazzo’s notepaper and a guide to Venice, the canal through the roundel glass.', p: [VN.SWX[0], 1.73], y: 1.28, look: [-12, 2, -40], walk: [VN.SWX[0] + 0.5, 2.3], seat: true }]; }
function vnWalk(x, z) { const R = (x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1, Bl = VN.BAL;
  return R(VN.R.x0 + 0.14, VN.R.x1 - 0.14, 0.14, VN.R.z1 - 0.14) || R(-1.8, 1.8, -0.62, 0.2) || R(Bl.x0 + 0.24, Bl.x1 - 0.24, Bl.z0 + 0.24, -0.55); }
function vnPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  const R = (x0, z0, x1, z1, c) => { const [a, b] = T(x0, z0); g.fillStyle = c; g.fillRect(a, b, (x1 - x0) * PLAN.ppm, (z1 - z0) * PLAN.ppm); };
  g.fillStyle = '#5a7a70'; g.fillRect(0, 0, W, H); R(VN.R.x0, VN.R.z0, VN.R.x1, VN.R.z1, '#e8dcc8'); R(VN.BAL.x0, VN.BAL.z0, VN.BAL.x1, -0.6, '#f2eee6'); R(-1.2, 4.6, 1.2, 5.5, '#8a2020'); PLAN.img = cv; return cv; }
defineLoc({
  id: 'venice', name: 'The Grand Canal', short: 'A palazzo in Venice, an autumn evening, the Salute across the water', brand: 'Venice', title: 'The Grand Canal · Venice',
  blurb: 'The piano nobile of a Gothic palazzo on the Grand Canal: terrazzo, crimson damask and a Murano chandelier, and a balcony of Istrian stone straight across the water from Santa Maria della Salute. Spritz at golden hour, gondolas and the vaporetto below, the bells at sunset, the Salute floodlit at night.',
  lat: 45.4316, lon: 12.3335, tz: 2, bearing: VN.BEAR, doy: 268, startHour: 18.0, weather: 'clear', exposure: 1.0, morningHour: 9.5,
  autoAO: { str: 0.3, r: 0.2 },
  rooms: { boxes: [{ a: [VN.R.x0, 0, 0], b: [VN.R.x1, VN.H, VN.R.z1], walls: 'xXyYzZ', ref: [0, 1.1, 3.8] }],
    windows: [{ room: 0, o: [VN.Q.x0, 0, 0], u: [VN.Q.x1 - VN.Q.x0, 0, 0], v: [0, VN.Q.yt, 0], k: 1, beam: true },
      { room: 0, o: [VN.SWX[0] - VN.SW.w / 2, VN.SW.y0, 0], u: [VN.SW.w, 0, 0], v: [0, VN.SW.yt - VN.SW.y0, 0], k: 0.8, beam: true }, { room: 0, o: [VN.SWX[1] - VN.SW.w / 2, VN.SW.y0, 0], u: [VN.SW.w, 0, 0], v: [0, VN.SW.yt - VN.SW.y0, 0], k: 0.8, beam: true }],
    gamma: 0.45, lo: 0.66, hi: 1.45, ao: 0.26, aoR: 0.3, aoMin: 0.7, beamK: 0.5 },
  site: { x0: -6, z0: -3, x1: 6, z1: 8.5 }, nav: { x0: -4.9, z0: -2.3, res: 0.1, nx: 98, nz: 102, R: 0.24 }, plan: { x0: -5.2, z0: -2.6, x1: 5.2, z1: 7.9 },
  spotIds: ['vn-salon', 'vn-balcony', 'vn-rail', 'vn-sofa', 'vn-breakfast', 'vn-desk'], surfaceY: () => 0, walkable: (x, z) => vnWalk(x, z),
  turnDown: { el0: -4, el1: -7, msg: 'Turn-down: the chandelier low, the lamps warm, the candle lit' },
  stages: [['Unpacking the damask and the Murano glass', 8, () => vnTexLoad()],
    ['Laying the terrazzo', 6, () => { genWaterNormal(); genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); if (!SHU.uVnFlood) SHU.uVnFlood = { value: 0 }; vnCanvasTex(); vnMats(); vnRoomTex(); physSkyInit(); }],
    ['Raising the palazzo', 10, () => { vnShell(); vnQuadrifora(); vnSideWindows(); vnBalcony(); vnFurnish(); }],
    ['The Grand Canal and the Salute', 16, () => { vnOutside(); }]],
  afterMerge: () => vnAfterMerge(), update: dt => vnUpdate(dt), spots: () => vnSpots(), tourDwell: 16,
  seats: () => [{ id: 'main', label: 'The balcony', spot: 'vn-balcony' }, { id: 'sofa', label: 'The sofa', spot: 'vn-sofa' }, { id: 'table', label: 'The breakfast table', spot: 'vn-breakfast' }, { id: 'desk', label: 'The desk', spot: 'vn-desk' }],
  start: () => { camera.far = 9000; camera.updateProjectionMatrix(); if (VN.landR) seaReflAll(VN.landR);   // again now the environment map is in: its capture variants compile here, not in the headset
    setMode('walk'); WALK.x = 1.3; WALK.z = 6.7; WALK.y = 1.6; WALK.yaw = 0; WALK.pitch = 0; WALK.seat = null; TOUR.i = 1; VN.auto = true;
    if (!SCENV.QA) { sitAt(vnSpots()[1]); ENV.sunset = null; ENV.hour = SUNSET_H - 1.0; ENV.rate = 0.0055; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look and tap the floor to walk. Tap the chandelier, the sconces, a lamp or the candle; tap the Salute to ring its bells.',
  groupNames: { string: 'Chandelier', lanterns: 'Lamps and candle', barlamps: 'Sconces' }, sunsetLede: 'Sit on the balcony with a spritz and watch the sun go down up the Grand Canal as the Salute turns gold across the water.', music: 'none', ambience: 'venice', quiet: true,
  soundInit: (c, loop) => vnSoundInit(c, loop), soundUpdate: t => vnSoundUpdate(t), soundTick: t => vnSoundTick(t), action: act => vnAction(act),
  plights: [['vnChand', 8.0, 0, 0.32, 0xffd6b0], ['vnScon', 4.8, 3, 0.32, 0xffd2a0], ['vnLampC', 4.2, 1, 0.3, 0xffd6ac], ['vnLampD', 3.6, 1, 0.26, 0xffd6ac]],   // v84: the balcony candle's own light dropped (headset budget: 6 lights); its flame still glows
  envPost: (el, sd, dt) => vnEnvPost(el, sd, dt), qaKeys: [['salon', [1.3, 6.7]], ['balcony', [0.3, -1.2]], ['desk', [-3.35, 2.2]], ['table', [2.2, 2.8]]], qaWalk: [1.3, 6.7],
  rainCover: () => [VN.R.x0, 0, VN.R.x1, VN.R.z1, VN.H], planImage: () => vnPlanImage(), recenterYaw: 0, barAlways: false, lightsEl: 4, sceneEnv: true, sceneEnvY: 1.6, sceneEnvX: 0, sceneEnvZ: 3.6, shadowR: 22,
  timeChips: [['now', 'As it is'], ['afternoon', 'Afternoon'], ['golden', 'Golden hour'], ['sunset', 'Sunset'], ['blue', 'Blue hour'], ['night', 'Night']], get timeMap() { return { afternoon: 16.0, golden: SUNSET_H - 0.8, sunset: SUNSET_H, blue: SUNSET_H + 0.45, night: 22.3 }; },
  xrTimes: () => [['Afternoon', 16.0], ['Golden hour', SUNSET_H - 0.8], ['Sunset', SUNSET_H], ['Blue hour', SUNSET_H + 0.45], ['Night', 22.3]],
  get duskRange() { return [SUNSET_H - 0.4, SUNSET_H + 0.6]; }, duskLabel: 'Replay the sunset',
  xrOptionsLabel: 'Evening', xrOptions: () => [{ id: 'bells', label: 'Ring the bells', on: false }, { id: 'flood', label: 'Floodlights', on: !VN.floodOff }], xrOption: id => { if (id === 'bells') vnAction('vnBells'); else if (id === 'flood') { VN.floodOff = !VN.floodOff; toast(VN.floodOff ? 'Floodlights off' : 'Floodlights on'); } if (typeof xrPanelDirty === 'function') xrPanelDirty(); }
});
