// 264 • First Light. The observer never moves with the balloons.
function gvSpots() {
  return [
    { id: 'gv-door', name: 'The threshold', cap: 'Step out of the rock and onto the roof. The village is just waking up.', p: [0.18,-0.75], look: [-2.7,1.3,-17] },
    { id: 'gv-tea', name: 'Breakfast on the roof', cap: 'A glass of çay, still steaming. Watch for the first flash of the burner low over the valley.', p: [-1.62,-2.61], y: 1.14, look: [-0.3,-.74,-36], seat: true, walk: [0.43,-2.68], cut: true },
    { id: 'gv-edge', name: 'Above the rooftops', cap: 'Look down past the coping to the lanes between the rock houses.', p: [0.57,-4.88], look: [-3.6,-7.2,-19.8], cut: true },
    { id: 'gv-pool', name: 'The warm pool', cap: 'The water catches the colours of the sky. A little steam escapes into the cool air.', p: [3.28,-2.32], y: 1.035, look: [-0.5,-2.65,-19], seat: true, walk: [2.77,-1.03], cut: true },
    { id: 'gv-court', name: 'The cave house', cap: 'A sheltered courtyard, with a pair of ancient stone arches opening into the suite.', p: [0.68,-3.62], look: [-0.85,1.7,1.6], cut: true },
    { id: 'gv-window', name: 'The window seat', cap: 'The arch frames the flight and muffles the sounds of the valley.', p: [2.96,1.01], y: 1.377, look: [-1.52,2.04,-17], seat: true, walk: [2.96,1.92], cut: true },
    { id: 'gv-suite', name: 'The cave suite', cap: 'The hearth is lit. A copper bath stands in the far corner, beside the rolled towels.', p: [-0.72,.91], look: [0.15,1.32,5.48], cut: true },
    { id: 'gv-bed', name: 'Under the vault', cap: 'The light from the valley makes its way along the stone. At night the fire takes over.', p: [-0.44,4.96], y: 1.466, look: [-3.397,1.12,-.29], seat: true, walk: [-1.76,4.2], cut: true }
  ];
}
function gvWalkable(x,z) {
  return Math.abs(x)<4.96 && z>-5.14 && z<-.06 ||
    Math.abs(x)<1.07 && z>-.18 && z<.66 ||
    Math.abs(x)<4.54 && z>.5 && z<6.12;
}
function gvPlan() {
  const w=(PLAN.x1-PLAN.x0)*PLAN.ppm, h=(PLAN.z1-PLAN.z0)*PLAN.ppm;
  const [cv,g]=kitCv(w,h);
  function block(x,z,dx,dz,c) { g.fillStyle=c; g.fillRect((x-PLAN.x0)*PLAN.ppm,(z-PLAN.z0)*PLAN.ppm,dx*PLAN.ppm,dz*PLAN.ppm); }
  g.fillStyle='#59423b'; g.fillRect(0,0,w,h);
  block(-5,-5.2,10,5.2,'#d7ad83'); block(-1.1,-.05,2.2,.65,'#efca91');
  block(-4.55,.5,9.1,5.65,'#c38d63'); block(1.82,-4.85,2.92,3.3,'#508f94');
  block(-4.9,-3.34,.9,2.88,'#9b4536'); block(-3.7,-2.28,3.55,.46,'#9b4536');
  block(-2.39,-3.96,1.55,.8,'#743729'); block(-1.2,3.55,2.4,2.43,'#f1dfbf');
  block(-4.56,2,1.03,1.88,'#763421'); block(2.04,.51,1.89,.8,'#943d39'); block(2.95,3.94,1.26,1.93,'#895130');
  PLAN.img=cv; return cv;
}
// Use the existing time interpolator and the headset panel's local range. Phone controls
// are initialised once on this page. On leaving a swapped XR place the app reloads the UI.
function gvPhone() {
  const b=$('sun10');
  if(!b || b.dataset.gv || XR.on) return;
  b.dataset.gv='1';
  $('sunLede').innerHTML='First light over Göreme. The sun rises at <b id="sunsetAt">05:58</b>. Choose a seat and watch the balloons climb.';
  $('sitNow').nextElementSibling.textContent='Watch the sunrise';
  $('vrSunset').textContent='Start VR at sunrise';
  $('sunStop').setAttribute('aria-label','Stop the sunrise');
  // Only tilt on an explicit still preset on a flat screen. During a timed
  // sunrise and in either headset mode the viewer always controls their gaze.
  $('sitNow').onclick=()=>{
    sitDown();
    if(TIME_CHOICE!=='flight'||XR.on||VR.active)return;
    if(ENV.weather!=='clear'&&ENV.weather!=='partly')toast('Choose clear weather for the balloon flight.');
    else if(SEAT_CHOICE==='tea'||SEAT_CHOICE==='pool'){
      WALK.pitch=1.30;
      WALK.yaw=SEAT_CHOICE==='pool'?.82:0;
    }else toast('For a clear view overhead, sit at breakfast or in the pool.');
  };
  function play(n) {
    closeSheets(); const s=LOC.seats().find(t=>t.id===SEAT_CHOICE)||LOC.seats()[0];
    goSpot(s.spot,true); runSunset(n); setWeather('clear'); gvChip();
    toast('First light · '+n+' minutes. Look towards the valley.');
  }
  $('sun10').onclick=()=>play(10); $('sun20').onclick=()=>play(20);
  $('vrSunset').onclick=()=>{ play(20); XR.ok?xrStart():vrStart(); };
}
function gvChip() {
  if(!ENV.sunMode || XR.on || !$('sunTxt')) return;
  const t=$('sunTxt'), h=ENV.hour;
  const msg=h<5.94?'Before sunrise':h<6.09?'Sunrise over Göreme':h<6.34?'The morning flight':'Morning in the valley';
  if(t.textContent!==msg) t.textContent=msg;
}
function gvStart() {
  camera.far=6500; camera.updateProjectionMatrix(); setMode('walk');
  const s=SPOTS[0]; WALK.x=s.p[0]; WALK.z=s.p[1]; WALK.y=1.6;
  [WALK.yaw,WALK.pitch]=yawPitchOf(poseOf(s).q); WALK.seat=null; TOUR.i=0;
  gvPhone();
  if(!SCENV.QA) { sitAt(SPOTS[1]); ENV.hour=LOC.startHour; ENV.rate=0; ENV.sunset=null; uiTime(); }
}
defineLoc({
  id: 'cappadocia', name: 'First Light, Göreme', short: 'Turkish tea and the sunrise balloon flight above Cappadocia', brand: 'First Light', title: 'First Light · Göreme',
  blurb: 'A private cave suite on the hillside above Göreme in April. Breakfast is laid on the roof. The first burners flicker among the spires, the village turns gold and a balloon slides over the terrace. At night the pool steams in the lantern light.',
  lat: 38.643, lon: 34.827, tz: 3, bearing: 68, doy: 114, startHour: 6.075, morningHour: 6.4, weather: 'clear', exposure: 1.0, starK: 2.45,
  site: { x0: -5.6, z0: -5.9, x1: 5.6, z1: 6.9 }, nav: { x0: -5.6, z0: -5.9, res: .125, nx: 90, nz: 104, R: .20 }, plan: { x0: -6, z0: -6, x1: 6, z1: 7 },
  rooms: { boxes: [{ a: [-4.6,0,.47], b: [4.6,4.15,6.18], walls: 'xXyzZ', ref: [0,1.4,2.8] }],
    windows: [{ room: 0, o: [-1.13,0,.48], u: [2.26,0,0], v: [0,2.68,0], k: 1, beam: true },
      { room: 0, o: [1.97,.59,.48], u: [1.98,0,0], v: [0,1.82,0], k: .92, beam: true },
      { room: 0, o: [-3.95,.59,.48], u: [1.98,0,0], v: [0,1.82,0], k: .92 }],
    gamma: .52, lo: .55, hi: 1.55, ao: .46, aoR: .39, aoMin: .42, beamK: .58 }, autoAO: { str: .36, r: .19 },
  spotIds: ['gv-door', 'gv-tea', 'gv-edge', 'gv-pool', 'gv-court', 'gv-window', 'gv-suite', 'gv-bed'],
  surfaceY: () => 0, walkable: gvWalkable, spots: gvSpots, start: gvStart, tourDwell: 16,
  seats: () => [{ id: 'tea', label: 'Breakfast', spot: 'gv-tea' }, { id: 'window', label: 'Window seat', spot: 'gv-window' }, { id: 'pool', label: 'Warm pool', spot: 'gv-pool' }, { id: 'bed', label: 'Bed', spot: 'gv-bed' }],
  turnDown: { el0: -7, el1: -16, msg: 'The terrace lamps dim, the quilt folds back and the fire settles.' },
  stages: [['Unrolling the kilims', 5, () => gvTextures()],
    ['Mixing the stone colours', 7, () => { genWaterNormal(); genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); genRattan(); makeMaterials(); gvMats(); physSkyInit(); }],
    ['Carving the suite', 10, () => { gvShell(); gvSuite(); }],
    ['Setting the breakfast tray', 8, () => { gvTerrace(); gvBreakfast(); gvPool(); gvSaucers(); }],
    ['Building the valley', 10, () => { gvValley(); gvOliveFill(); }],
    ['Inflating the balloons', 7, () => gvFleet()]],
  afterMerge: () => { gvVsInit(); gvDrawOrder(); GV.ready=true; SCENV.ok=true; SCENV.key=''; }, update: dt => gvUpdate(dt), envPost: (el,sd,dt) => gvLight(el,sd,dt),
  plights: [['gvTea', 3.5, 1, .95, 0xffab5b], ['gvBath', 4.1, 1, .87, 0xffad6a], ['gvCentre', 6.7, 0, 1.45, 0xffbc76], ['gvSide', 4.5, 3, .48, 0xffb36b]],
  walkHint: 'Tap the floor to walk. Sit for the sunrise or tap the lanterns and the fire.',
  groupNames: { string: 'Pendant', lanterns: 'Terrace lanterns', barlamps: 'Bedside lamps' },
  sunsetLede: 'Tea on the terrace for the morning flight.', music: 'none', ambience: 'garden', quiet: true,
  soundInit: (c,loop) => gvAudio(c,loop), soundUpdate: t => gvListen(t), soundTick: t => gvSounds(t), action: act => gvAction(act),
  qaKeys: [['terrace',[.16,-.86]],['suite',[.27,2.41]]], qaWalk: [.25,-.75],
  rainCover: () => [-5,0,5,6.5,3.2], planImage: gvPlan, recenterYaw: 0, barAlways: false, lightsEl: 6, sceneEnv: true, sceneEnvY: 1.45, sceneEnvX: .25, sceneEnvZ: 2.45, shadowR: 12,
  xrWeather: [['clear','Clear'],['partly','High cloud'],['rain','Rain']],
  timeChips: [['now','As it is'],['blue','Before dawn'],['first','First light'],['flight','Overhead'],['morning','Morning'],['day','Afternoon'],['dusk','Dusk'],['night','Lanterns']],
  timeMap: { blue: 5.61, first: 6.075, flight: 6.235, morning: 6.51, day: 14.6, dusk: 19.68, night: 22 },
  xrTimes: () => [['Blue hour',5.61],['First light',6.075],['Overhead',6.235],['Morning',6.51],['Day',14.6],['Dusk',19.68],['Night',22]],
  duskRange: [5.59,6.62], duskLabel: 'Watch sunrise (10 min)'
});

// Basin skylight and atmospheric extinction adapted from the Rome sky, with pink over the rock, indigo above.
const GV_LOOK = [
  { el: 32, Kn: 0.3, Ti: 0, ex: 0.88, am: 1.0, Gc: 2.4, Bw: 0.09, Zr: 0.5, Up: 0, gain: [1.03, 1.0, 0.96], lift: [0.006, 0.006, 0.005], gam: [1, 1, 1], sat: 1.05, con: 1.05, k: 0.45, A: '#e4e8e6', B: '#cfdbe6', C: '#a4c8ee', D: '#6098de' },
  { el: 15, Kn: 0.3, Ti: 0.03, ex: 0.94, am: 1.05, Gc: 3.2, Bw: 0.10, Zr: 0.5, Up: 0.1, gain: [1.05, 1.0, 0.94], lift: [0.008, 0.007, 0.006], gam: [1, 1, 1], sat: 1.06, con: 1.05, k: 0.6, A: '#f6dcae', B: '#dcd6d2', C: '#b8cce4', D: '#6ea2dc' },
  { el: 7, Kn: 0.32, Ti: 0.04, ex: 1.02, am: 1.15, Gc: 4.2, Bw: 0.12, Zr: 0.54, Up: 0.05, gain: [1.07, 1.0, 0.92], lift: [0.011, 0.008, 0.008], gam: [1, 1, 1], sat: 1.06, con: 1.05, k: 0.88, A: '#f8c482', B: '#f0cdb2', C: '#aecbec', D: '#5f9ce4' },
  { el: 3.2, Kn: 0.33, Ti: 0.06, ex: 1.08, am: 1.3, Gc: 4.0, Bw: 0.13, Zr: 0.58, Up: 0.05, gain: [1.05, 1.0, 0.94], lift: [0.013, 0.009, 0.013], gam: [1, 1, 1], sat: 1.06, con: 1.05, k: 0.9, A: '#ffab62', B: '#f6ac9c', C: '#e5acbb', D: '#7390c7' },
  { el: 0, Kn: 0.38, Ti: 0.07, ex: 1.24, am: 1.5, Gc: 3.2, Bw: 0.14, Zr: 0.58, Up: 0.08, gain: [1.04, 0.99, 0.96], lift: [0.010, 0.009, 0.015], gam: [1, 1, 1], sat: 1.04, con: 1.05, k: 0.95, A: '#ffb36b', B: '#dd8b96', C: '#cf98aa', D: '#697fbd' },
  { el: -4, Kn: 0.34, Ti: 0.05, ex: 1.2, am: 1.7, Gc: 2.0, Bw: 0.09, Zr: 0.47, Up: 0.05, gain: [1.02, 0.99, 1.0], lift: [0.011, 0.010, 0.019], gam: [1, 1, 1], sat: 1.04, con: 1.05, k: 0.95, A: '#f08c50', B: '#a48c8c', C: '#7c93b2', D: '#3f6eac' },
  { el: -8, Kn: 0.32, Ti: 0.02, ex: 1.16, am: 1.8, Gc: 1.2, Bw: 0.06, Zr: 0.40, Up: 0.1, gain: [1.03, 0.98, 1.01], lift: [0.006, 0.010, 0.017], gam: [1, 1, 1], sat: 1.04, con: 1.06, k: 0.94, A: '#c87a48', B: '#46597c', C: '#2d5a8a', D: '#16467c' },
  { el: -13, Kn: 0.35, Ti: 0, ex: 1.12, am: 1.85, Gc: 0.3, Bw: 0.045, Zr: 0.36, Up: 0, gain: [1.02, 0.98, 1.0], lift: [0.005, 0.009, 0.015], gam: [1, 1, 1], sat: 1.06, con: 1.06, k: 0.92, A: '#8a5c38', B: '#22335a', C: '#153a64', D: '#0a284c' },
  { el: -24, Kn: 0.35, Ti: 0, ex: 1.08, am: 1.8, Gc: 0, Bw: 0.03, Zr: 0.4, Up: 0, gain: [1.02, 0.98, 1.0], lift: [0.006, 0.007, 0.015], gam: [1, 1, 1], sat: 1.04, con: 1.06, k: 0.86, A: '#262030', B: '#161d38', C: '#101e40', D: '#08142e' }];
const gvLin3 = h => { const c = new THREE.Color(h); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; };
for (const L of GV_LOOK) for (const k of ['A', 'B', 'C', 'D']) if (typeof L[k] === 'string') L[k] = gvLin3(L[k]);
function gvLookAt(el) { const K = GV_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t), mix = (x, y) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f, o = {}; for (const k in a) o[k] = mix(a[k], b[k]); return o; }
function gvLight(el, sd, dt) {
  if(XR.on && ENV.sunset && ENV.sunset!==GV.lastRun){
    GV.lastRun=ENV.sunset; setWeather('clear');
  }
  physSkyUpdate(); const s = [sd.x, sd.y, sd.z], turb = PSKY.turb, U = SHU, M = MATS, dark = ENV.dark; { const base = PSKY.u && PSKY.u.uScale.value === 1 ? 1 : 8; U.uPhys.value = base * 1.12 * (1 + 13 * sstep(-7, -17, el)); } U.uCloud.value = Math.max(ENV.cloud, 0.13); if (U.uCirrus) U.uCirrus.value = 1.3; if (U.uMwK) U.uMwK.value = 0.46;
  const T = physSunJS(s, turb), up = sstep(-0.9, 0.9, el), sunI = 3.0 * (1 - 0.85 * dark); { const g = (T[0] + T[1] + T[2]) / 3, q = 0.5 * sstep(20, 5, el); for (let c = 0; c < 3; c++) T[c] = lerp(T[c], g * [1.6, 0.93, 0.48][c], q); } U.uSunCol.value.setRGB(T[0] * sunI * up, T[1] * sunI * up, T[2] * sunI * up);
  if (el > -2.5) { const m = Math.max(T[0], T[1], T[2], 1e-4); sunLight.color.setRGB(T[0] / m, T[1] / m, T[2] / m); sunLight.intensity = lerp(2.3, 1.75, sstep(45, 10, el)) * up * Math.min(1, m * 1.25) * (1 - 0.85 * dark); }
  const zen = physSkyJS([0, 1, 0], s, turb), ring = [0, 1, 2, 3, 4, 5].map(k => { const a = k / 6 * TAU, e = 0.42; return physSkyJS([Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)], s, turb); }), avg = [0, 1, 2].map(c => (zen[c] * 2 + ring.reduce((t, r) => t + r[c], 0)) / 8), night = sstep(-4, -14, el);
  hemi.color.setRGB(avg[0] * 1.6 + 0.024 * night, avg[1] * 1.6 + 0.026 * night, avg[2] * 1.5 + 0.038 * night); hemi.groundColor.setRGB(avg[0] * 0.95 + T[0] * 0.16 * up + 0.014 * night, avg[1] * 0.90 + T[1] * 0.12 * up + 0.011 * night, avg[2] * 0.80 + T[2] * 0.08 * up + 0.010 * night);
  const LK = GV.look = gvLookAt(el), tw = sstep(1, -4, el) * (1 - 0.3 * sstep(-8, -14, el)); { const hl = (hemi.color.r + hemi.color.g + hemi.color.b) / 3; hemi.color.lerp(new THREE.Color(hl * 1.12, hl * 0.97, hl * 0.95), 0.62 * tw + 0.38 * (1 - night) * (1 - tw)); hemi.intensity = LK.am * (1 + 1.9 * tw); }
  const amb = [hemi.color.r * hemi.intensity, hemi.color.g * hemi.intensity, hemi.color.b * hemi.intensity]; U.uAmbCol.value.setRGB(amb[0] * 0.9, amb[1] * 0.9, amb[2] * 0.9);
  U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con; if (U.uGradeN) U.uGradeN.value = 0;
  U.uArtK.value = LK.k * (1 - 0.6 * dark); U.uArtA.value.setRGB(...LK.A); U.uArtB.value.setRGB(...LK.B); U.uArtC.value.setRGB(...LK.C); U.uArtD.value.setRGB(...LK.D); U.uArtLb.value = 0.1; U.uArtGc.value = LK.Gc; U.uArtBw.value = LK.Bw; U.uArtZr.value = LK.Zr; U.uArtUp.value = LK.Up; U.uArtTi.value = LK.Ti; U.uArtKn.value = LK.Kn; U.uSunR.value = 0.0126; U.uSunGl.value = 0.13 * sstep(14, 2, el);
  U.uHazeCol.value.setRGB(amb[0] * 0.5, amb[1] * 0.5, amb[2] * 0.5); U.uHazeSun.value.copy(U.uHazeCol.value); U.uHazeSunAmt.value = 0; U.uHazeDen.value = 0.00001; U.uHazeInt.value = 1;
  renderer.toneMappingExposure = (el > 0 ? lerp(0.86, 0.6, sstep(0, 26, el)) : lerp(0.86, 1.3, sstep(0, -11, el))) * LK.ex * lerp(1, ENV.adapt, 0.3) * (1 + 0.2 * dark) * (LOC.exposure || 1); U.uArtEx.value = renderer.toneMappingExposure;
  const td=ENV.tdn||0, lamps=sstep(8,-1.5,el)*(1-.54*td);
  // Interior task lights recede as the cave catches natural daylight; preserve
  // the existing evening and turn-down levels once the sun is well below the horizon.
  const interior=sstep(4,-4.5,el)*(1-.54*td);
  const F=GV.fire, sw=ENV.sw, hot=.19+.81*sstep(19,1,el);
  if(F) {
    F.base=1.38*hot*(1-.47*td); F.update(dt||.016);
    F.U.value*=(.62+.38*sstep(19,1,el))*(1-.3*td); M.gvCoals.emissiveIntensity=hot*F.flick;
  }
  for(const p of PLIGHTS) {
    const on=p.grp===0?sw.string:p.grp===3?sw.barlamps:sw.lanterns;
    const k=p.grp===0?.16+.84*interior:p.grp===3?.035+.615*interior:lamps;
    p.L.intensity=on?k*p.mult*(p.grp===1?.96+.04*Math.sin(ENV.time*7):1):0;
  }
  M.gvGlow0.emissiveIntensity=sw.string?(.12+2.04*interior):0;
  M.gvGlow1.emissiveIntensity=sw.lanterns?lamps*1.16:0;
  M.gvGlow3.emissiveIntensity=sw.barlamps?.04+interior*.68:0;
  if(GV.fold) { GV.fold.position.z=4.727-.42*td; GV.fold.scale.z=.78+.62*td; }
  if(GV.water) GV.water.material.uniforms.uLamp.value=sw.lanterns?lamps:0;
  GV.fade=sstep(7,-3.6,el);
  if(GV.valleyU){
    const u=GV.valleyU;
    u.uDusk.value=GV.fade;
    u.uNight.value=ENV.hour>12?sstep(.5,-6.5,el):sstep(-1.3,-10,el);   // in the evening this valley lies away from the glow
    u.uWarm.value=sstep(-6,1,el)*sstep(20,3,el);
    u.uMist.value=.83+ENV.dark*1.32;
  }
  if(GV.flight)gvFly();
  if(GV.ready){gvVsStep();gvVillageCull();}
}
function gvUpdate(dt){
  if(!GV.ready)return;
  for(const v of GV.steam)v.update();
  gvVillageCull();
  gvChip();
}
function gvAction(a) {
  if(a==='gvStoke') { GV.fire.kick(1.15,19); toast('The logs crackle.'); return true; }
  return false;
}
// A band of filtered air, a close-up pool, the draught through the chimney and a
// travelling burner. The distance cue follows the actual basket, including its height.
function gvAudio(c,loop){
  const outside=c.createBiquadFilter(),gain=c.createGain();
  outside.type='lowpass'; outside.frequency.value=15000;
  outside.connect(gain);gain.connect(SND.amb);
  function bed(buffer,f0,q,where,ref,indoors){
    const f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.frequency.value=f0;f.Q.value=q;
    loop(buffer).connect(f);f.connect(g);g.gain.value=0;
    let pan=null, dest=indoors?SND.amb:outside;
    if(where){pan=sndPanner(...where,ref);g.connect(pan);pan.connect(dest);}else g.connect(dest);
    return {gain:g.gain,hz:f.frequency,pan};
  }
  const b=SND.pink||SND.noise;
  const chirps=sndPanner(-4.4,1.4,-5.7,3);chirps.connect(outside);
  GV.audio={c,outside,gain:gain.gain,air:bed(b,470,.6),breeze:bed(SND.noise,1380,.84,[-4.7,2,-1],1.7),
    surf:bed(SND.noise,2360,1.51,[2.52,.46,-3.93],1.58),
    logs:bed(b,340,.73,[-3.63,.45,2.93],1.62,true),chirps,
    jet:bed(b,339,.76,[0,16,-53],25),hiss:bed(SND.noise,1800,.9,[0,16,-53],25),
    next:0,dog:0,pop:0};
}
function gvListen(t) {
  const s=GV.audio;if(!s)return;
  const inside=sstep(.05,2.87,camera.position.z),T=ENV.time;
  const L=(a,b,f)=>a.setTargetAtTime(b,t,f||.26);
  L(s.gain,1-.67*inside);L(s.outside.frequency,15200-14000*inside);
  L(s.air.gain,.051+.011*Math.sin(T*.14)+.013*ENV.dark);
  L(s.air.hz,385+82*Math.sin(T*.27));L(s.breeze.gain,.022+.012*Math.sin(T*.4));
  L(s.surf.gain,.043+.013*Math.sin(T*.76));L(s.surf.hz,2140+441*Math.sin(T*1.2));
  L(s.logs.gain,.082*GV.fire.flick*(.09+.91*inside));
  const b=GV.burn;
  if(b)for(const l of [s.jet,s.hiss]) {
    const p=l.pan;
    if(p.positionX){L(p.positionX,b.x,.06);L(p.positionY,b.y,.06);L(p.positionZ,b.z,.06);}
    else p.setPosition(b.x,b.y,b.z);
  }
  L(s.jet.gain,b?.38*b.on:0,.085);L(s.hiss.gain,b?.095*b.on:0,.052);
}
function gvSounds(t){
  const s=GV.audio;if(!s)return;
  if(t>s.next){
    const am=ENV.hour>5.52 && ENV.hour<8.05;
    s.next=t+(am?4:14)+Math.random()*(am?8:28);
    if(ENV.hour<5.4||ENV.hour>20.2) kitOwl(s.c,s.chirps,t,.026);
    else if(Math.random()<.31)kitCoo(s.c,s.chirps,t,.034);
    else {
      const n=2+Math.floor(Math.random()*4);
      for(let j=0;j<n;j++){
        const o=s.c.createOscillator(),g=s.c.createGain(),u=t+.16*j,b=2750+Math.random()*1100;
        o.frequency.setValueAtTime(b*.81,u);o.frequency.exponentialRampToValueAtTime(b,u+.036);
        o.frequency.exponentialRampToValueAtTime(b*.65,u+.12);
        g.gain.setValueAtTime(0,u); g.gain.linearRampToValueAtTime(.016,u+.022);
        g.gain.exponentialRampToValueAtTime(.0001,u+.111);
        o.connect(g);g.connect(s.chirps);o.start(u);o.stop(u+.126);
      }
    }
  }
  if(t>s.dog){ if(s.dog)kitDog(s.c,s.chirps,t,.019);s.dog=t+59+Math.random()*82; }
  if(t>s.pop){ s.pop=t+.9+Math.random()*4.3; if(camera.position.z>.28)kitTick(s.c,s.logs.pan,t,true,.013*GV.fire.flick); }
}
