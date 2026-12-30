// ===================== 80 THE LAKE LIBRARY: LIFE (light through an October afternoon, the lamps and candles, sound, the globe, viewpoints, defineLoc) =====================
// Time starts at 16:00 on 7 October (the sun 28 degrees up, almost straight in through the arches) and runs to dusk at about 19:00 and on
// into the evening, when the candles in the sconces and the two lamps take over. It holds after 21:30.
// (v52 lighting pass: day exposure is set separately by how much sun comes in, see lbEnvPost; a softer, warmer, high-key grade like Ollie's references)
const LB_LOOK = [
  { el: 30, ex: 1.0, gain: [1.06, 1.0, 0.9], lift: [0.008, 0.005, 0.001], gam: [0.97, 0.97, 0.99], sat: 1.1, con: 0.98, hz: 0.00022 },
  { el: 12, ex: 1.0, gain: [1.08, 1.0, 0.88], lift: [0.008, 0.005, 0.001], gam: [0.97, 0.97, 0.99], sat: 1.12, con: 0.98, hz: 0.00026 },
  { el: 3, ex: 0.85, gain: [1.1, 0.99, 0.86], lift: [0.01, 0.005, 0.002], gam: [0.97, 0.97, 0.99], sat: 1.12, con: 1.0, hz: 0.00032 },
  { el: -3, ex: 1.0, gain: [1.05, 0.99, 0.94], lift: [0.008, 0.006, 0.012], gam: [1, 1, 1], sat: 1.04, con: 1.04, hz: 0.0003 },
  { el: -10, ex: 1.2, gain: [1.0, 0.98, 0.98], lift: [0.004, 0.005, 0.014], gam: [1.02, 1.02, 1.0], sat: 0.96, con: 1.05, hz: 0.00025 }];   // v67: the night was garish (Ollie)
function lbLookAt(el) { const K = LB_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, j) => v + (b[k][j] - v) * f) : a[k] + (b[k] - a[k]) * f; return o; }
function lbEnvPost(el, sd, dt) {
  const D = sstep(-4, 8, el), U = SHU, S = ENV.sw, gloom = clamp(ENV.cloud * 0.7 + (ENV.rain || 0) * 0.5, 0, 1), dark = clamp(1 - D + 0.4 * gloom * D, 0, 1);
  const cand = (S.string ? 1 : 0) * (0.15 + 0.85 * dark), lamps = (S.lanterns ? 1 : 0) * (0.3 + 0.7 * dark), gal = (S.barlamps ? 1 : 0) * (0.3 + 0.7 * dark);
  U.uLightOn.value.set(cand * 0.8, lamps * 0.6, 0, gal * 0.6); U.uPT0.value.setRGB(1.0, 0.82, 0.6); U.uPT1.value.setRGB(1.0, 0.88, 0.72); U.uPT2.value.setRGB(1, 1, 1); U.uPT3.value.setRGB(1.0, 0.88, 0.72);
  const fl = 0.88 + 0.12 * Math.sin(ENV.time * 11.3) * Math.sin(ENV.time * 6.1 + 1.0);
  HALO_GRP.value.set(cand * 0.9 * fl, lamps * 0.9, 0, gal * 0.9);
  // how much direct sun comes in: the sun in front of the windows (they look along -Z) and high enough to clear the trees
  const sunIn = sstep(0.12, 0.55, -sd.z) * sstep(1, 9, el) * (1 - gloom), dayFill = D * (1 - 0.45 * sunIn) * (1 - 0.3 * gloom);
  // v67 turn-down (Ollie: the night was garish and over-bright): the chandelier down to a glow, the sconces and lamps low and amber, so the room
  // falls into warm pools of light with dark corners and the moonlit lake shows through the glass
  const td = ENV.tdn || 0, tdK = { lbChand: lerp(0.75, 0.16, td), lbAlc: lerp(0.8, 0.5, td), lbPierL: lerp(0.8, 0.42, td), lbPierR: lerp(0.8, 0.42, td), lbDesk: lerp(0.9, 0.7, td), lbGal: lerp(0.85, 0.5, td) };
  for (const P of PLIGHTS) { const on = P.grp === 9 ? dayFill : P.grp === 0 ? cand * fl : P.grp === 1 ? lamps : gal; P.L.intensity = on * P.mult * (P.grp === 9 ? 1 : lerp(1, tdK[P.k] || 1, dark)); if (P.grp !== 9) { if (!P.c0) P.c0 = P.L.color.clone(); P.L.color.copy(P.c0).lerp(_tdWarm, 0.15 * dark + 0.45 * td); } }
  HALO_GRP.value.multiplyScalar(lerp(1, 0.75, td)); if (LB.gz) LB.gz.emissiveIntensity = 0.9 * sstep(-2, -7, el);
  const M = MATS; if (M.lbShade) M.lbShade.emissiveIntensity = (0.05 + Math.max(lamps, gal) * 0.8) * lerp(1, 0.6, td); if (M.lbBulb) M.lbBulb.emissiveIntensity = (0.2 + 2.2 * Math.max(lamps, gal)) * lerp(1, 0.45, td);
  if (M.lbFlame) M.lbFlame.emissiveIntensity = (S.string ? 1 : 0) * 4.0 * fl; if (M.lbWax) M.lbWax.emissiveIntensity = cand * 0.25;
  const LK = lbLookAt(el); U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con; if (U.uGradeN) U.uGradeN.value = 0;
  U.uHazeDen.value = LK.hz * (1 + ENV.dark * 3);
  // v93: the eye closes down near the sunlit windows (the window chair, where you start at 16:00, was burnt out to yellow-white); by position only, never by where you look
  const nw = sunIn * (1 - sstep(1.5, 7.5, camera.position.z)), snap = typeof QA_STATE !== 'undefined' && QA_STATE.freeze; LB.nw = snap || LB.nw === undefined ? nw : LB.nw + (nw - LB.nw) * Math.min(1, dt * 1.5);
  renderer.toneMappingExposure = LK.ex * lerp(1, lerp(0.5, 0.29, sunIn), D) * lerp(1, 0.95, LB.nw) * lerp(1, ENV.adapt, 0.3) * (LOC.exposure || 1);
  if (LB.nw > 0) { U.uGrGain.value.z = lerp(U.uGrGain.value.z, 0.97, 0.7 * LB.nw); U.uGrSat.value = lerp(U.uGrSat.value, 1.0, 0.7 * LB.nw); }
}
// ---------- per frame: the globe, the breeze on the lake, its reflection, holding the evening ----------
function lbUpdate(dt) {
  const t = ENV.time; if (LBG.u) LBG.u.uGust.value = clamp(0.5 + 0.5 * Math.sin(t * 0.17) * Math.sin(t * 0.061 + 1.3) + 0.3 * Math.max(0, Math.sin(t * 0.43 + 2.0)) ** 6, 0, 1.2);
  lbSwansUpdate(dt);
  if (LB.globe) { LB.globeV *= Math.exp(-dt * 0.35); LB.globe.rotation.y += (0.02 + LB.globeV) * dt; }
  if (LBG.refl && (!XR.on || (LB.fc = (LB.fc || 0) + 1) % 2 === 0)) lbReflStep();
  if (LB.auto && !ENV.sunset && ENV.hour > 21.5) ENV.rate = 0;
}
function lbAction(act) { if (act === 'lbGlobe') { LB.globeV = 2.6 + Math.random() * 1.5; toast('The globe spins'); if (LBS.c && SND.on) lbGlobeSnd(); return true; } return false; }
// ---------- sound: the garden through the glass (birds, the fountain, the breeze), the bracket clock, an owl after dark ----------
const LBS = {};
function lbSoundInit(c, loop) {
  LBS.c = c; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; const g = c.createGain(); g.gain.value = 1; lp.connect(g); g.connect(SND.amb); LBS.out = lp;
  { const s = loop(SND.noise), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.6; const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(gg); const p = sndPanner(0, -1.0, -25, 6); gg.connect(p); p.connect(lp); LBS.fount = gg; }
  { const s = loop(SND.pink), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(gg); gg.connect(lp); LBS.air = gg; }
  LBS.next = { tick: c.currentTime + 0.5, owl: c.currentTime + rnd(40, 90), k: 0 };
}
function lbClick(t, hi) { const c = LBS.c, s = c.createBufferSource(); s.buffer = SND.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hi ? 3400 : 2600; f.Q.value = 4; const g = c.createGain(); env(g, t, 0.001, 0.05, 0.03);
  const P = LB.clockP || [-2.45, 0.96, 9.62], pn = sndPanner(P[0], P[1], P[2], 0.8); s.connect(f); f.connect(g); g.connect(pn); pn.connect(SND.amb); s.start(t, Math.random()); s.stop(t + 0.05); }
function lbOwl(t) { const c = LBS.c, pn = sndPanner(-30 + Math.random() * 60, 8, -40 - Math.random() * 30, 10); pn.connect(LBS.out);
  const hoot = (t0, d, f0, f1, v) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t0); o.frequency.linearRampToValueAtTime(f1, t0 + d); o.connect(g); g.connect(pn); env(g, t0, 0.05, v, d); o.start(t0); o.stop(t0 + d + 0.05); };
  hoot(t, 0.7, 520, 500, 0.08); hoot(t + 1.6, 0.18, 470, 480, 0.05); hoot(t + 1.95, 1.2, 490, 450, 0.07); }
function lbGlobeSnd() { const c = LBS.c, t = c.currentTime + 0.01, s = c.createBufferSource(); s.buffer = SND.noise; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 1.2; const g = c.createGain(); env(g, t, 0.05, 0.05, 1.2);
  const pn = sndPanner(-1.55, 0.84, 10.05, 1); s.connect(f); f.connect(g); g.connect(pn); pn.connect(SND.amb); s.start(t); s.stop(t + 1.3); }
function lbSoundUpdate(t) { if (!LBS.fount) return; const day = sstep(-6, 6, ENV.el); if (SND.murmurBus) SND.murmurBus.gain.setTargetAtTime(0, t, 0.4);
  const cp = camera.position, nearWin = 1 - sstep(1, 7, cp.z); LBS.fount.gain.setTargetAtTime(0.012 + 0.03 * nearWin, t, 0.6); LBS.air.gain.setTargetAtTime(0.012 + 0.012 * day, t, 1); }
function lbSoundTick(t) { const N = LBS.next; if (!N) return;
  while (N.tick < t + 0.3) { lbClick(N.tick, N.k % 2 === 0); N.k++; N.tick += 1.0; }
  if (ENV.el > -4 && Math.random() < 0.1 * 0.45 * sstep(-4, 4, ENV.el)) { const a = rnd(-1.2, 1.2), r = rnd(10, 40); birdCall(t + 0.05, Math.sin(a) * r, rnd(1, 9), -4 - Math.cos(a) * r); }
  if (ENV.el < -5 && t > N.owl) { lbOwl(t + 0.05); N.owl = t + rnd(50, 120); }
  // (v67) the village church across the lake striking the hours, cowbells on the far slopes by day, the lake steamer's horn now and then
  const c = LBS.c; { const h = Math.floor(ENV.hour); if (h !== N.hour) { if (N.hour !== undefined) { const p = sndPanner(900, 40, -1500, 400); p.connect(LBS.out); kitBell(c, p, t + 0.4, 262, ((h + 11) % 12) + 1, 2.8, 0.045); } N.hour = h; } }
  if (ENV.el > 0 && t > (N.cow || 0)) { if (N.cow) { const p = sndPanner(rnd(-900, 900), 120, rnd(-1600, -1300), 300); p.connect(LBS.out); for (let i = 0; i < 4; i++) kitBell(c, p, t + 0.1 + i * rnd(0.3, 0.9), rnd(700, 1100), 1, 1, 0.012); } N.cow = t + rnd(12, 40); }
  if (t > (N.horn || 0)) { if (N.horn) { const p = sndPanner(rnd(-1500, 1500), 0, -1000, 500); p.connect(LBS.out); const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 185; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; const g = c.createGain(); env(g, t + 0.1, 0.2, 0.03, 2.6); o.connect(lp); lp.connect(g); g.connect(p); o.start(t + 0.1); o.stop(t + 3.0); } N.horn = t + rnd(300, 700); } }
// ---------- viewpoints ----------
function lbSeatOf(S) { const l = Math.hypot(S.dx, S.dz), ux = S.dx / l, uz = S.dz / l; return { x: S.x - ux * 0.06, z: S.z - uz * 0.06, ux, uz }; }
function lbSpots() { const bl = lbSeatOf(LB.seatBlue), ro = lbSeatOf(LB.seatRose), db = { x: -5.59, z: 3.85, top: 0.53 }; return [
  { id: 'lb-hall', name: 'The library', cap: 'From the doors: the three arched windows over the garden and the lake, the galleries with their gilt railings, the stair on the right and the daybed in its alcove on the left.', p: [0, 10.9], look: [0, 2.6, 0] },
  { id: 'lb-window', name: 'The blue bergère', cap: 'Feet up on the footstool at the centre window: the terrace urns, the fountain, and the lake beyond.', p: [bl.x, bl.z], y: 1.19, look: [bl.x + bl.ux * 8, 1.05, bl.z + bl.uz * 8], walk: [1.4, 2.7], seat: true },
  { id: 'lb-daybed', name: 'The daybed', cap: 'In the alcove under the lake painting, between the candle sconces: the room, the stair and the windows on your left.', p: [db.x, db.z], y: db.top + 0.73, look: [2.0, 1.15, 3.2], walk: [-4.4, 4.1], seat: true },
  { id: 'lb-gallery', name: 'The gallery chair', cap: 'The dusty-rose bergère at the gallery\'s window end, under the oval portrait, with the lamp beside you and the library below the railing.', p: [ro.x, ro.z], y: LB.GY + 1.2, look: [-4.5, 3.6, 6.5], walk: [2.6, 2.2], seat: true },
  { id: 'lb-overlook', name: 'Along the gallery', cap: 'Standing on the right-hand gallery, looking along the runner to the rose armchair at its window end, the arched windows on your left and the library below.', p: [4.72, 8.6], y: LB.GY + 1.62, look: [3.2, 3.9, 0.4], walk: [2.4, 8.0], seat: true },
  { id: 'lb-study', name: 'The globe', cap: 'By the library table and the globe at the back of the room. Tap the globe to spin it.', p: [-0.7, 8.7], look: [-2.9, 0.9, 10.4] },
  { id: 'lb-view', name: 'At the window', cap: 'At the centre window: the terrace and its urns of hydrangeas, the parterre and fountain, cypresses, and the lake under the wooded hills.', p: [0.15, 0.75], look: [0, -0.6, -30] }]; }
function lbWalk(x, z) { const R = (x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1; return R(-5.0, 5.0, 0.3, 11.6); }
function lbPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  const R = (x0, z0, x1, z1, c) => { const [a, b] = T(x0, z0); g.fillStyle = c; g.fillRect(a, b, (x1 - x0) * PLAN.ppm, (z1 - z0) * PLAN.ppm); };
  g.fillStyle = '#e8eef2'; g.fillRect(0, 0, W, H); R(-9.4, -5.4, 9.4, -0.6, '#d8cdb8'); R(-5.5, 0, 5.5, 12, '#e8dcc4'); R(-5.5, 0, -5.14, 12, '#6a4a30'); R(5.14, 0, 5.5, 12, '#6a4a30'); R(-6.12, 2.7, -5.5, 5.5, '#5d6630');
  R(-2.3, 1.75, 2.3, 7.75, '#e6d8c0'); for (const w of LB.win) R(w.c - w.w / 2, -0.6, w.c + w.w / 2, 0, '#9fc3dc'); PLAN.img = cv; return cv; }
defineLoc({
  id: 'library', name: 'The Lake Library', short: 'A Louis XV library over a lake, early October', brand: 'Lake Library', title: 'The Lake Library · a château above the lake',
  blurb: 'A two-storey library in ivory and gilt: three tall arched windows onto a fountain garden and a wooded lake, gilt-iron galleries, a curved marble stair, a moss-green daybed in its alcove and the low October sun coming straight in.',
  lat: 45.87, lon: 6.13, tz: 2, bearing: LB.BEAR, doy: 280, startHour: 16.0, weather: 'clear', exposure: 1.0, morningHour: 10.0,
  // rooms (v50): the library and the daybed's alcove; three arched windows, each throwing a sunbeam
  rooms: { boxes: [{ a: [-6.12, 0, 2.7], b: [-5.5, 3.05, 5.5], walls: 'xyYzZ', ref: [-5.8, 1.0, 4.1] }, { a: [-5.5, 0, 0], b: [5.5, 7.8, 12], walls: 'xXyYzZ', ref: [0, 1.2, 5.0] }],
    windows: LB.win.map(w => ({ room: 1, o: [w.c - w.w / 2, 0, 0], u: [w.w, 0, 0], v: [0, LB.SP + w.w / 2, 0], k: 1, beam: true })), gamma: 0.35, lo: 0.78, hi: 1.35, ao: 0.22, aoR: 0.35, aoMin: 0.72, beamK: 0.32 },
  autoAO: { str: 0.28, r: 0.2 },
  site: { x0: -7, z0: -6, x1: 7, z1: 13 }, nav: { x0: -5.6, z0: 0.0, res: 0.1, nx: 112, nz: 120 }, plan: { x0: -10, z0: -6.5, x1: 10, z1: 12.8 },
  spotIds: ['lb-hall', 'lb-window', 'lb-daybed', 'lb-gallery', 'lb-overlook', 'lb-study', 'lb-view'], surfaceY: () => 0, walkable: (x, z) => lbWalk(x, z),
  stages: [['Unpacking the photo textures', 8, () => lbTexLoad()],
    ['Gilding the boiserie', 6, () => { genWaterNormal(); genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); lbMats(); lbMatsO(); }],
    ['Shelving the books', 14, () => { lbShell(); lbWindowWall(); lbGalleries(); lbLibrary(); lbStair(); lbFurnish(); lbBuildBooks(); }],
    ['The garden and the lake', 12, () => { lbOutside(); }]],
  afterMerge: () => { SCENV.ok = true; SCENV.key = ''; for (const s of sectorCut(LBG.terrain, 12, 2, 60)) LBG.refl && LBG.refl.inc.add(s); sectorCut(LBG.lake, 12, 40, 800); depthFirst(['lbBooks', 'static:lbPaint']); lbReflAll(); LB.ready = true; }, update: dt => lbUpdate(dt), spots: () => lbSpots(),
  seats: () => [{ id: 'main', label: 'The blue bergère', spot: 'lb-window' }, { id: 'daybed', label: 'The daybed', spot: 'lb-daybed' }, { id: 'gallery', label: 'The gallery chair', spot: 'lb-gallery' }],
  start: () => { camera.far = 25000; camera.updateProjectionMatrix(); setMode('walk'); WALK.x = 0; WALK.z = 10.9; WALK.y = 1.6; WALK.yaw = 0; WALK.pitch = 0.04; WALK.seat = null; TOUR.i = 0; LB.auto = true;
    if (!SCENV.QA) { ENV.sunset = null; ENV.hour = 16.0; ENV.rate = 0.0055; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look and tap the floor to walk. Tap the candles or a lamp to switch them, and the globe to spin it. ',
  groupNames: { string: 'Chandelier and candles', lanterns: 'Desk lamp', barlamps: 'Gallery lamp' }, sunsetLede: 'Sit in the blue bergère at the centre window and watch the October sun go down over the lake.', music: 'none', ambience: 'garden', quiet: true,
  turnDown: { msg: 'Turn-down: the chandelier low, the lamps amber, candles' },
  soundInit: (c, loop) => lbSoundInit(c, loop), soundUpdate: t => lbSoundUpdate(t), soundTick: t => lbSoundTick(t), action: act => lbAction(act),
  plights: [['lbDay1', 13, 9, 0.5, 0xfff1dc, ['lbDay1', 'lbDay2']], ['lbChand', 11, 0, 1.3, 0xffc078], ['lbAlc', 4.2, 0, 0.7, 0xffb868], ['lbPierL', 4.2, 0, 0.85, 0xffb868, ['lbPierL', 'lbPierR']],   // v84: 6 lights (headset budget)
  ['lbDesk', 4.0, 1, 0.65, 0xffc890], ['lbGal', 3.8, 3, 0.65, 0xffc890]],
  envPost: (el, sd, dt) => lbEnvPost(el, sd, dt), qaKeys: [['hall', [0, 10.9]], ['window', [1.4, 2.7]], ['daybed', [-4.4, 4.1]], ['study', [-0.7, 8.7]]], qaWalk: [0, 10.9],
  rainCover: () => [-5.5, 0, 5.5, 12, 7.7], planImage: () => lbPlanImage(), recenterYaw: 0, barAlways: false, lightsEl: 3, sceneEnv: true, sceneEnvY: 2.0, sceneEnvX: 0, sceneEnvZ: 6.0, shadowR: 14
});
