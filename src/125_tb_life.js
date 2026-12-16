// ===================== 125 TROMBETA BATH: light, sound, spots =====================
// The rooms are underground, so the day outside barely enters. The red stair, the violet
// jacuzzi and the blue neon stay on. Nothing in here is occupied.
function tbIn(x, z, x0, x1, z0, z1) { return x > x0 && x < x1 && z > z0 && z < z1; }
function tbWalk(x, z) {
  const S = TB.stair, t = TB.tub;
  if (x > S.x0 - 0.05 && x < S.x1 + 0.05 && z > S.z0 && z < S.z1) return false;
  if (Math.hypot(x - t[0], z - t[1]) < 1.22) return false;
  const rooms = [
    [-9.85, -3.45, 2.05, 7.7], [-2.95, 4.4, 2.05, 7.7], [4.9, 9.7, 2.05, 7.15],
    [-9.85, -3.45, -4.95, 1.6], [-2.95, 1.9, -4.95, 1.6], [2.3, 6.9, -4.95, 1.6],
    [7.4, 8.3, -4.95, 1.6],
    [8.7, 11.05, -4.85, -3.5], [8.7, 11.05, -3.15, -1.8], [8.7, 11.05, -1.45, -0.2], [8.7, 11.05, 0.25, 1.55],
    [-9.85, -3.45, -10.9, -5.45], [-2.95, 1.9, -10.9, -5.45], [2.3, 6.9, -10.9, -5.45]
  ];
  const doors = [
    [-3.5, -2.9, 3.55, 5.85], [4.35, 4.95, 3.2, 5.4],
    [-7.45, -5.55, 1.55, 2.1], [-0.45, 1.85, 1.55, 2.1], [5.2, 6.65, 1.55, 2.1], [7.5, 8.85, 1.55, 2.1],
    [-7.25, -5.35, -5.45, -4.95], [-1.25, 0.85, -5.45, -4.95], [3.35, 5.25, -5.45, -4.95],
    [6.95, 7.45, -3.25, -1.2],
    [8.25, 8.75, -4.5, -3.9], [8.25, 8.75, -2.8, -2.2], [8.25, 8.75, -1.1, -0.5], [8.25, 8.75, 0.6, 1.2]
  ];
  for (const r of rooms) if (tbIn(x, z, r[0], r[1], r[2], r[3])) return true;
  for (const r of doors) if (tbIn(x, z, r[0], r[1], r[2], r[3])) return true;
  return false;
}

function tbEnvPost(el) {
  const U = SHU, night = sstep(2, -6, el);
  U.uGrOn.value = 1; U.uGrLift.value.set(0.012, 0.008, 0.02); U.uGrGain.value.set(0.92, 0.9, 1.06);
  U.uGrGam.value.set(1, 1, 1); U.uGrSat.value = 1.18; U.uGrCon.value = 1.06;
  U.uHazeDen.value = 0.0018;
  renderer.toneMappingExposure *= 0.92 + 0.08 * night;
  hemi.intensity = 0.07; hemi.color.setRGB(0.22, 0.18, 0.32); hemi.groundColor.setRGB(0.04, 0.02, 0.05);
  const td = ENV.tdn || 0, k = 1 - 0.28 * td;
  for (const P of PLIGHTS) {
    const base = P.grp === 3 ? 0.85 : P.grp === 2 ? 1.15 : P.grp === 1 ? 0.45 : 0.7;
    P.L.intensity = base * P.mult * k;
  }
  HALO_GRP.value.set(0.85 * k, 0.55 * k, 1, 0.9 * k);
  const M = MATS;
  if (M.tbNeon) M.tbNeon.emissiveIntensity = 1.15 + 0.25 * night;
  if (M.tbWater) M.tbWater.emissiveIntensity = 0.35 + 0.2 * Math.sin(ENV.time * 1.7);
  if (M.tbTread) M.tbTread.emissiveIntensity = 0.18 + 0.08 * night;
  if (M.tbAmber) M.tbAmber.emissiveIntensity = 0.55 + 0.25 * Math.sin(ENV.time * 7.0);
}

function tbSpots() {
  const tub = [TB.tub[0], 0.45, TB.tub[1]];
  return [
    { id: 'tb-arrive', name: 'Bottom of the stair', cap: 'The red diamond-plate stair behind you, the round jacuzzi ahead, metal walls in violet.', p: [-0.15, 6.55], look: tub },
    { id: 'tb-steps', name: 'On the stair', cap: 'Halfway down the red stair: diamond plate underfoot, the jacuzzi below, a steel column to the right.', p: [-1.85, 6.85], y: 2.05, look: [1.75, 0.45, 3.25] },
    { id: 'tb-bar', name: 'The bar bench', cap: 'On the black leather bench, the neon scribble on the far wall and the duct overhead.', p: [-7.85, 4.55], y: 1.2, look: [-9.75, 1.5, 4.7], walk: [-6.4, 4.3], seat: true },
    { id: 'tb-sauna', name: 'The dry sauna', cap: 'On the lower cedar bench, duckboards underfoot, the stove in the corner.', p: [-6.5, -1.45], y: 1.22, look: [-3.9, 1.0, -3.7], walk: [-6.2, -3.7], seat: true },
    { id: 'tb-steam', name: 'The steam room', cap: 'Glass at the door, the room full of mist, a tiled bench along the back.', p: [-0.4, -3.1], look: [-0.4, 1.1, -4.8] },
    { id: 'tb-cinema', name: 'The cinema', cap: 'A small screening room. The screen is blank.', p: [-6.4, -7.55], y: 1.12, look: [-6.3, 1.4, -10.7], walk: [-4.6, -7.6], seat: true },
    { id: 'tb-low', name: 'The low room', cap: 'The dim room south of the steam, a violet strip and two empty benches.', p: [-0.2, -8.15], look: [0.2, 0.7, -10.6] },
    { id: 'tb-massage', name: 'The massage room', cap: 'A padded table and a chair. Empty.', p: [5.9, -6.7], look: [4.6, 0.8, -8.6] }
  ];
}

function tbPlan() {
  const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  const R = (x0, z0, x1, z1, c) => { const [a, b] = T(x0, z0); g.fillStyle = c; g.fillRect(a, b, (x1 - x0) * PLAN.ppm, (z1 - z0) * PLAN.ppm); };
  g.fillStyle = '#121014'; g.fillRect(0, 0, W, H);
  R(-10, 1.85, -3.2, 8, '#2a241c'); R(-3.2, 1.85, 4.7, 8, '#243038'); R(4.7, 1.85, 10, 8, '#2a241c');
  R(-10, -5.2, -3.2, 1.85, '#6a4328'); R(-3.2, -5.2, 2.1, 1.85, '#2a3840'); R(2.1, -5.2, 7.2, 1.85, '#2a3840');
  R(7.2, -5.2, 11.3, 1.85, '#241e22');
  R(-10, -11.1, -3.2, -5.2, '#1a1c28'); R(-3.2, -11.1, 2.1, -5.2, '#1a1020'); R(2.1, -11.1, 7.2, -5.2, '#241e22');
  PLAN.img = cv; return cv;
}

const TBS = {};
function tbSoundInit(c, loop) {
  TBS.c = c;
  const air = loop(SND.pink), af = c.createBiquadFilter(); af.type = 'lowpass'; af.frequency.value = 220;
  const ag = c.createGain(); ag.gain.value = 0.016; air.connect(af); af.connect(ag); ag.connect(SND.amb);
  const w = loop(SND.noise), wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 520; wf.Q.value = 0.6;
  const wg = c.createGain(); wg.gain.value = 0; w.connect(wf); wf.connect(wg);
  const pn = sndPanner(TB.tub[0], 0.4, TB.tub[1], 2.5); wg.connect(pn); pn.connect(SND.amb); TBS.water = wg;
}
function tbSoundUpdate(t) {
  if (!TBS.water) return;
  const d = Math.hypot(camera.position.x - TB.tub[0], camera.position.z - TB.tub[1]);
  TBS.water.gain.setTargetAtTime((0.008 + 0.02 * (1 - Math.min(1, d / 7))), t, 0.5);
}
function tbUpdate() {}

defineLoc({
  id: 'trombeta', name: 'Trombeta Bath', short: 'An underground bathhouse in Bairro Alto', brand: 'Trombeta',
  title: 'Trombeta Bath · Rua do Trombeta, Lisbon',
  blurb: 'The empty building: a red diamond-plate stair down to a round jacuzzi, a black-leather bar under a blue neon scribble, lockers, a cedar sauna, a steam room, showers, four cabins, a cinema and a dim room. Reconstructed from published photographs, not a measured plan.',
  lat: 38.713, lon: -9.144, tz: 0, bearing: 180, doy: 172, startHour: 22.0, weather: 'clear', exposure: 1.0,
  rooms: { boxes: [{ a: [-11.4, 0, -11.3], b: [11.5, 2.85, 8.2], walls: 'xXyYzZ', ref: [0, 1.3, 3] }], windows: [], gamma: 0.22, lo: 0.35, hi: 0.7, ao: 0.45, aoR: 0.3, aoMin: 0.4 },
  autoAO: { str: 0.35, r: 0.22 },
  site: { x0: -12, z0: -12, x1: 12, z1: 9 }, nav: { x0: -11.2, z0: -11.2, res: 0.15, nx: 160, nz: 140 }, plan: { x0: -12, z0: -12, x1: 12, z1: 9 },
  spotIds: ['tb-arrive', 'tb-steps', 'tb-bar', 'tb-sauna', 'tb-steam', 'tb-cinema', 'tb-low', 'tb-massage'],
  surfaceY: () => 0, walkable: (x, z) => tbWalk(x, z),
  stages: [['Mixing the paint', 6, () => { makeMaterials(); tbMats(); }],
    ['Building the rooms', 16, () => { tbShell(); }]],
  afterMerge: () => { SCENV.ok = true; }, update: () => tbUpdate(), spots: () => tbSpots(),
  seats: () => [{ id: 'bar', label: 'The bar bench', spot: 'tb-bar' }, { id: 'sauna', label: 'The sauna bench', spot: 'tb-sauna' }, { id: 'cinema', label: 'The cinema', spot: 'tb-cinema' }],
  start: () => { camera.far = 80; camera.updateProjectionMatrix(); setMode('walk'); WALK.x = -0.15; WALK.z = 6.55; WALK.y = 1.6; WALK.yaw = 0; WALK.pitch = 0; WALK.seat = null; TOUR.i = 0; },
  walkHint: 'Drag to look and tap the floor to walk. The building is empty. ',
  groupNames: { string: 'Lockers and sauna', lanterns: 'Cinema', barlamps: 'Stair', lanterns2: 'Bar and jacuzzi' },
  sunsetLede: 'The lights stay on. Sit on the bar bench and look at the neon.', music: 'none', ambience: 'night', quiet: true,
  turnDown: { msg: 'Turn-down: the neon and the jacuzzi a little lower' },
  timeChips: [['now', 'As it is'], ['afternoon', 'Afternoon'], ['night', 'Night']],
  xrTimes: () => [['Afternoon', 16.5], ['Night', 22.3]],
  soundInit: (c, loop) => tbSoundInit(c, loop), soundUpdate: t => tbSoundUpdate(t),
  plights: [['tbRed', 7, 3, 0.9, 0xff2430], ['tbPurp', 8, 2, 1.15, 0x7a4cff], ['tbBlue', 8, 2, 1.05, 0x3a6bff],
    ['tbWarm', 7, 0, 0.7, 0xffb070], ['tbHeat', 6, 0, 0.55, 0xffa050], ['tbLow', 7, 1, 0.4, 0x6a5cff, ['tbLow', 'tbDim']]],
  envPost: (el, sd, dt) => tbEnvPost(el, sd, dt),
  qaKeys: [['arrive', [-0.15, 6.55]], ['bar', [-6.4, 4.3]], ['sauna', [-6.2, -3.6]], ['steam', [-0.4, -3.1]]],
  qaWalk: [-0.15, 6.55],
  rainCover: () => [-11, -11, 12, 8, 3], planImage: () => tbPlan(), recenterYaw: 0, barAlways: false, lightsEl: 20, sceneEnv: true, sceneEnvY: 1.4, sceneEnvX: 0, sceneEnvZ: 2, shadowR: 12
});
