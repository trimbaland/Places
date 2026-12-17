// ===================== 123 MADRID: light, sound, spots, defineLoc =====================
// 16 December, a rooftop just east of the Royal Palace. The view looks WSW; the sun sets into that view.
const MD_LOOK = [
  { el: 12, Kn: 0.25, Ti: 0.04, ex: 0.8, am: 1.0, Gc: 3.2, Bw: 0.08, Zr: 0.48, Up: 0.15, gain: [1.06, 1.0, 0.92], lift: [0.01, 0.006, 0.008], gam: [1, 1, 1], sat: 1.14, con: 1.05, k: 0.55, A: '#f4d0a0', B: '#c8d0e0', C: '#a8c0e0', D: '#78a0d4' },
  { el: 4, Kn: 0.2, Ti: 0.1, ex: 0.98, am: 1.1, Gc: 4.5, Bw: 0.07, Zr: 0.52, Up: 0.35, gain: [1.08, 0.99, 0.9], lift: [0.016, 0.008, 0.012], gam: [1, 1, 1], sat: 1.16, con: 1.06, k: 0.75, A: '#f0a060', B: '#b8a8c0', C: '#b0b8d0', D: '#80a0cc' },
  { el: 0, Kn: 0.18, Ti: 0.18, ex: 1.2, am: 1.3, Gc: 5.5, Bw: 0.06, Zr: 0.55, Up: 0.55, gain: [1.05, 0.98, 0.9], lift: [0.02, 0.008, 0.022], gam: [1, 1, 1], sat: 1.15, con: 1.05, k: 0.85, A: '#e88850', B: '#a890b0', C: '#c8a0a8', D: '#90a0c8' },
  { el: -4, Kn: 0.28, Ti: 0.08, ex: 1.15, am: 1.4, Gc: 2.5, Bw: 0.05, Zr: 0.4, Up: 0.2, gain: [1.02, 0.98, 1.0], lift: [0.012, 0.01, 0.036], gam: [1, 1, 1], sat: 1.12, con: 1.04, k: 0.88, A: '#c08070', B: '#5860a8', C: '#5070b8', D: '#2848a0' },
  { el: -10, Kn: 0.35, Ti: 0, ex: 1.08, am: 1.5, Gc: 0.4, Bw: 0.04, Zr: 0.35, Up: 0.05, gain: [1.0, 0.99, 1.0], lift: [0.01, 0.012, 0.03], gam: [1, 1, 1], sat: 1.05, con: 1.06, k: 0.9, A: '#5a4a50', B: '#2c3a70', C: '#1c3060', D: '#0c1828' }
];
function mdLin(h) { const c = new THREE.Color(h); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; }
for (const L of MD_LOOK) for (const k of ['A', 'B', 'C', 'D']) if (typeof L[k] === 'string') L[k] = mdLin(L[k]);
function mdLookAt(el) {
  const K = MD_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++;
  const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const mix = (x, y) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f, o = {};
  for (const k in a) o[k] = mix(a[k], b[k]); return o;
}

function mdEnvPost(el, sd, dt) {
  const LK = mdLookAt(el), U = SHU, night = sstep(-2, -10, el);
  U.uArtK.value = LK.k; U.uArtA.value.setRGB(...LK.A); U.uArtB.value.setRGB(...LK.B);
  U.uArtC.value.setRGB(...LK.C); U.uArtD.value.setRGB(...LK.D); U.uArtGc.value = LK.Gc;
  U.uArtBw.value = LK.Bw; U.uArtZr.value = LK.Zr; U.uArtUp.value = LK.Up; U.uArtTi.value = LK.Ti; U.uArtKn.value = LK.Kn;
  U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam);
  U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con;
  hemi.color.r += 0.02 * night; hemi.color.g += 0.012 * night; hemi.groundColor.r += 0.03 * night;
  renderer.toneMappingExposure *= LK.ex;
  if (night > 0) { sunLight.intensity *= 1 - 0.6 * night; hemi.intensity *= 1 + 0.6 * night; }
  U.uHazeDen.value = 0.00004 * (1 + night * 1.4);
  const M = MATS, td = ENV.tdn || 0;
  const lamps = sstep(3.5, -3, el) * (1 - 0.35 * td);
  const glow = sstep(-0.4, -8, el) * (1 - 0.22 * td);
  if (MD.uNight) MD.uNight.value = glow;
  if (MATS.mdPool) MATS.mdPool.opacity = glow * 0.8;
  const flood = sstep(5, -3, el) * (1 - 0.1 * td);
  if (MD.uFlood) MD.uFlood.value = flood;
  if (MD.uGold) MD.uGold.value = sstep(14, 4, el) * (1 - sstep(-1, -5, el)) * (1 - 0.3 * (ENV.cloud || 0));
  for (const k of ['mdPlaneA', 'mdPlaneB', 'mdCypressC', 'mdOliveC']) if (M[k]) M[k].emissiveIntensity = 0.32 * (1 - glow);
  if (M.mdWinL) M.mdWinL.emissiveIntensity = 0.04 + 1.5 * glow * (1 - 0.3 * td);
  if (M.mdLit) M.mdLit.emissiveIntensity = 0.0 + 0.13 * flood;
  if (M.mdDome) M.mdDome.emissiveIntensity = 0.0 + 0.45 * flood;
  if (M.mdHeat) M.mdHeat.emissiveIntensity = 0.05 + 1.6 * Math.max(sstep(5, -2, el), glow) * (1 - 0.5 * td);
  if (M.mdGlow) M.mdGlow.emissiveIntensity = 0.02 + 1.6 * glow;
  if (M.mdBulb) M.mdBulb.emissiveIntensity = 0.12 + 3.6 * lamps * (1 - 0.3 * td);
  if (M.mdHead) M.mdHead.emissiveIntensity = 0.04 + 2.4 * lamps;
  if (M.mdFlame) M.mdFlame.emissiveIntensity = (0.7 + 0.4 * Math.sin(ENV.time * 9.0)) * (0.35 + 0.85 * Math.max(glow, lamps * 0.5));
  if (M.mdCandle) M.mdCandle.emissiveIntensity = 0.06 + 0.7 * Math.max(glow, lamps * 0.4);
  if (MD.bandMat) {
    const k = 1 - 0.8 * glow;
    MD.bandMat.color.setRGB(k, k * 0.97, k * 0.92);
  }
  if (MD.bandCity) {
    const k = 1 - 0.7 * glow;
    MD.bandCity.color.setRGB(k, k * 0.97, k * 0.92);
    MD.bandCity.emissiveIntensity = 1.5 * glow;
  }
}

function mdAfterMerge() { SCENV.ok = true; mdCityLife(); MD.ready = true; }
function mdUpdate(dt) { mdCityUpdate(dt); }

function mdSpots() {
  const palace = [-14, 9, -112], dome = [88, 36, -108];
  const [sx, sz] = MD.sofa, [tx, tz] = MD.table, [cx, cz] = MD.corner, [dx, dz] = MD.daybed;
  return [
    { id: 'md-arrive', name: 'On the terrace', cap: 'A rooftop above Madrid at the end of the day, the palace and the Almudena ahead.', p: [0.35, 1.7], look: palace },
    { id: 'md-view', name: 'The view sofa', cap: 'Low on the cream sofa, a book and glasses within reach, the palace straight ahead.', p: [sx, sz + 0.05], y: 1.22, look: palace, walk: [sx, sz + 1.15], seat: true },
    { id: 'md-table', name: 'The dining table', cap: 'A chair at the table at the stone table, the city beyond the glasses.', p: [tx, tz + 1.05], y: 1.25, look: [-24, 9, -112], walk: [tx, tz + 1.85], seat: true },
    { id: 'md-corner', name: 'The corner', cap: 'An armchair in the corner, the dome of the Almudena to the right of the palace.', p: [cx, cz], y: 1.32, look: dome, walk: [cx + 0.2, cz + 1.15], seat: true },
    { id: 'md-lounge', name: 'The daybed', cap: 'On the daybed along the side parapet as the light goes.', p: [dx, dz], y: 1.14, look: palace, walk: [dx - 1.3, dz], seat: true },
    { id: 'md-rail', name: 'At the rail', cap: 'Over the glass: the street, the roofs, the lamps and the cars.', p: [0.4, -6.55], look: [1.2, -4, -22] },
    { id: 'md-back', name: 'By the stairs', cap: 'Looking back at the plaster stair housing, the pergola and the seating.', p: [-3.6, 2.35], look: [0.2, 1.4, 4.5] }
  ];
}

function mdWalk(x, z) {
  const T = MD.TER, H = MD.housing;
  if (x < T.x0 + 0.25 || x > T.x1 - 0.25 || z < T.z0 + 0.35 || z > T.z1 - 0.25) return false;
  if (x > H.x0 + 0.05 && x < H.x1 - 0.05 && z > H.z0 + 0.15 && z < H.z1) return false;
  return true;
}

function mdPlan() {
  const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const Tm = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  g.fillStyle = '#d8d0c4'; g.fillRect(0, 0, W, H);
  const [a, b] = Tm(MD.TER.x0, MD.TER.z0);
  g.fillStyle = '#c4b49a'; g.fillRect(a, b, (MD.TER.x1 - MD.TER.x0) * PLAN.ppm, (MD.TER.z1 - MD.TER.z0) * PLAN.ppm);
  const [hx, hz] = Tm(MD.housing.x0, MD.housing.z0);
  g.fillStyle = '#8a8074'; g.fillRect(hx, hz, (MD.housing.x1 - MD.housing.x0) * PLAN.ppm, (MD.housing.z1 - MD.housing.z0) * PLAN.ppm);
  PLAN.img = cv; return cv;
}

const MDS = {};
function mdSoundInit(c, loop) {
  MDS.c = c;
  const out = (pos, ref) => { const p = sndPanner(pos[0], pos[1], pos[2], ref); p.connect(SND.amb); return p; };
  MDS.out = out;
  { const s = loop(SND.pink), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 280; const g = c.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out([0, -18, -20], 40)); MDS.hum = g; }
  { const s = loop(SND.noise), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 0.6; const g = c.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(out([2, 1.4, -4], 6)); MDS.wind = g; }
  MDS.next = { bell: c.currentTime + 8, moped: c.currentTime + 12, siren: c.currentTime + 40, coo: c.currentTime + 6, guitar: c.currentTime + 20 };
  MDS.lastHr = -1;
}
function mdSoundUpdate(t) {
  if (!MDS.hum) return;
  const el = ENV.el, day = sstep(-6, 8, el), near = camera.position.z > 3 ? 0.45 : 1;
  MDS.hum.gain.setTargetAtTime(0.05 * (0.65 + 0.35 * day) * near, t, 1);
  MDS.wind.gain.setTargetAtTime(0.018 * near, t, 0.8);
}
function mdSoundTick(t) {
  const N = MDS.next; if (!N || !MDS.c) return;
  const el = ENV.el;
  if (t > N.coo) { if (el > -4) kitCoo(MDS.c, MDS.out([6, 6, -12], 8), t + 0.05, 0.55); N.coo = t + rnd(18, 50); }
  if (t > N.moped) { kitMoped(MDS.c, MDS.out([0, -8, -14], 24), t + 0.05, [[-18, -13], [18, -13]], 7, 0.4); N.moped = t + rnd(16, 40); }
  if (t > N.siren) { kitSiren(MDS.c, MDS.out([12, -10, -30], 60), t + 0.1, 0.22); N.siren = t + rnd(80, 180); }
  if (t > N.guitar && el < -1) { kitPluck(MDS.c, MDS.out([-8, 1.2, -6], 8), t + 0.05, 0.35); N.guitar = t + rnd(22, 48); }
  const hr = Math.floor(ENV.hour);
  if (hr !== MDS.lastHr) {
    if (ENV.rate > 0 && MDS.lastHr >= 0) kitBell(MDS.c, MDS.out([27, 18, -26], 50), t + 0.2, 196, ((hr + 11) % 12) + 1, 2.4, 0.75);
    MDS.lastHr = hr;
  }
}

function mdStart() {
  camera.far = 8000; camera.updateProjectionMatrix();
  setMode('walk');
  const s = mdSpots()[0];
  WALK.x = s.p[0]; WALK.z = s.p[1]; WALK.y = 1.6; WALK.yaw = 0; WALK.pitch = 0; WALK.seat = null; TOUR.i = 0;
  ENV.sunset = null; ENV.hour = SUNSET_H - 0.55; ENV.rate = 0.004;
  if (typeof uiTime === 'function') uiTime();
}

defineLoc({
  id: 'madrid', name: 'Madrid Rooftop', short: 'A terrace over the palace at golden hour', brand: 'Madrid', title: 'Madrid Rooftop',
  blurb: 'A terrace above central Madrid at the end of the day, looking toward the Royal Palace and the Almudena.',
  lat: 40.417, lon: -3.708, tz: 1, bearing: MD.BEAR, doy: 350, startHour: 17.4, weather: 'clear', exposure: 1.0, morningHour: 8.2,
  autoAO: { str: 0.28, r: 0.22 }, starK: 0.35,
  rooms: { boxes: [{ a: [-1.55, 0, 3.6], b: [1.75, 2.6, 5.35], walls: 'xXyYz', ref: [0.1, 1.2, 4.5] }],
    windows: [{ room: 0, o: [-0.5, 0.05, 3.6], u: [1.0, 0, 0], v: [0, 2.05, 0], k: 1 }],
    gamma: 0.5, lo: 0.5, hi: 1.15, ao: 0.28, aoR: 0.25, aoMin: 0.62 },
  site: { x0: -10, z0: -8, x1: 10, z1: 6 }, nav: { x0: -9.4, z0: -7.3, res: 0.12, nx: 158, nz: 112, R: 0.28 },
  plan: { x0: -10, z0: -8, x1: 10, z1: 6 },
  spotIds: ['md-arrive', 'md-view', 'md-table', 'md-corner', 'md-lounge', 'md-rail', 'md-back'],
  surfaceY: () => 0, walkable: (x, z) => mdWalk(x, z),
  turnDown: { el0: -3, el1: -7, msg: 'Turn-down: the lamps low, the candles left burning' },
  stages: [
    ['Laying the limestone', 8, () => mdTexLoad()],
    ['Warming the leather', 6, () => { genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); mdMats(); }],
    ['Setting the terrace', 14, () => { mdBuild(); }],
    ['The city below', 12, () => { mdCityBuild(); }]
  ],
  afterMerge: () => mdAfterMerge(), update: dt => mdUpdate(dt), spots: () => mdSpots(), tourDwell: 14,
  seats: () => [
    { id: 'main', label: 'The view sofa', spot: 'md-view' },
    { id: 'table', label: 'The dining table', spot: 'md-table' },
    { id: 'corner', label: 'The corner', spot: 'md-corner' },
    { id: 'lounge', label: 'The daybed', spot: 'md-lounge' }
  ],
  start: mdStart,
  walkHint: 'Drag to look and tap the floor to walk. The palace is ahead, the street is under the rail.',
  groupNames: { string: 'String lights', lanterns: 'Lamps', barlamps: 'Candles' },
  sunsetLede: 'Sit on the view sofa as the palace goes gold, then the street lamps and the dome come on.',
  music: 'none', ambience: 'city', quiet: true,
  soundInit: (c, loop) => mdSoundInit(c, loop), soundUpdate: t => mdSoundUpdate(t), soundTick: t => mdSoundTick(t),
  plights: [['mdLampV', 5.2, 2, 0.42, 0xffc080], ['mdLampC', 4.6, 2, 0.36, 0xffc890]],
  envPost: (el, sd, dt) => mdEnvPost(el, sd, dt),
  qaKeys: [['arrive', [0.35, 1.7]], ['view', [3.15, -2.0]], ['table', [-3.35, 0.7]], ['rail', [1.1, -6.35]], ['back', [-3.6, 2.35]]],
  qaWalk: [0.35, 1.7],
  rainCover: () => [-4.8, -2.5, -1.8, 0.4, 2.5],
  planImage: () => mdPlan(), recenterYaw: 0, barAlways: false, lightsEl: 4, sceneEnv: true, sceneEnvY: 1.4, sceneEnvX: 0.4, sceneEnvZ: 0.2, shadowR: 18,
  timeChips: [['now', 'As it is'], ['afternoon', 'Afternoon'], ['golden', 'Golden hour'], ['sunset', 'Sunset'], ['blue', 'Blue hour'], ['night', 'Night']],
  get timeMap() { return { afternoon: 15.5, golden: SUNSET_H - 0.7, sunset: SUNSET_H, blue: SUNSET_H + 0.4, night: 21.5 }; },
  xrTimes: () => [['Afternoon', 15.5], ['Golden hour', SUNSET_H - 0.7], ['Sunset', SUNSET_H], ['Blue hour', SUNSET_H + 0.4], ['Night', 21.5]],
  get duskRange() { return [SUNSET_H - 0.45, SUNSET_H + 0.55]; }, duskLabel: 'Replay the sunset'
});
