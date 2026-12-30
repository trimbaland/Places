// ===================== 15 MAIN: staged loading, loop, QA =====================
function boatsHammocks(dt) {
  const t = ENV.time;
  for (const b of BOATS) { if (!b.float) continue; if (b.moving) { const x = ((b.off + t * 1.6) % 340) - 170; b.g.position.x = x; b.g.position.z = -128 + 6 * Math.sin(x * 0.02); } b.g.position.y = 0.05 * Math.sin(t * b.fr + b.ph) + 0.025 * Math.sin(t * b.fr * 1.7 + b.ph * 2); b.g.rotation.z = 0.04 * Math.sin(t * b.fr * 0.8 + b.ph); b.g.rotation.x = 0.022 * Math.sin(t * b.fr * 1.1 + b.ph * 1.7); }
  for (const h of HAMMOCKS) { h.amp = Math.max(0.02, h.amp * Math.exp(-dt * 0.12)); h.g.rotation.x = h.amp * Math.sin(t * h.w + h.ph) + 0.008 * Math.sin(t * 0.7 + h.ph); }
}
const _fw = new THREE.Vector3(), _sc = new THREE.Vector3(), _sx = new THREE.Vector3(), _sy = new THREE.Vector3(), _sz = new THREE.Vector3();
function shadowFollow() {
  // The sun's shadow window is centred on the viewer and never follows the head's direction: it used to sit 0.45 R ahead of
  // the look direction, so every head turn swung its edge across the scene and shadows near it came and went (v59, Ollie:
  // "the shadows follow me"). It is 1.25 x the place's radius to keep the reach ahead, and the shadows fade out over its
  // outer tenth (shadowmap_pars_fragment, 03) so the edge never shows as a line.
  const orb = MODE.cur === 'orbit', R = orb ? clamp(ORB.dist * 0.55, 26, 80) : (LOC.shadowR || 24) * 1.25, sc = sunLight.shadow.camera;
  if (sc.right !== R) { sc.left = -R; sc.right = R; sc.top = R; sc.bottom = -R; sc.near = 1; sc.far = 300; sc.updateProjectionMatrix(); }
  const base = orb ? ORB.target : camera.position, tx = 2 * R / sunLight.shadow.mapSize.x;
  if (orb) { camera.getWorldDirection(_fw); _fw.y = 0; if (_fw.lengthSq() < 1e-4) _fw.set(0, 0, -1); _fw.normalize(); } else _fw.set(0, 0, 0);
  const ld = NYE.aim ? NYE.aim : ENV.el > -2.5 ? SHU.uSunDir.value : SHU.uMoonDir.value; _sc.set(base.x + _fw.x * R * 0.45, 2, base.z + _fw.z * R * 0.45);
  _sz.copy(ld).normalize(); _sx.set(0, 1, 0).cross(_sz);
  if (_sx.lengthSq() > 1e-6) { _sx.normalize(); _sy.copy(_sz).cross(_sx); const a = _sc.dot(_sx), b = _sc.dot(_sy); _sc.addScaledVector(_sx, Math.round(a / tx) * tx - a).addScaledVector(_sy, Math.round(b / tx) * tx - b); }
  sunLight.target.position.copy(_sc); sunLight.position.set(_sc.x + ld.x * 140, _sc.y + ld.y * 140, _sc.z + ld.z * 140); sunLight.target.updateMatrixWorld();
}
let LAST = 0;
function frame(now) {
  if (XR.on) { XR.parked = true; return; }   // the headset drives frames while it presents
  if (!QA_STATE.paused) requestAnimationFrame(frame);
  const dt = Math.min(0.05, LAST ? (now - LAST) / 1000 : 0.016); LAST = now;
  try { step(dt); } catch (e) { if (!frame.warned) { frame.warned = true; console.warn('frame skipped:', e); } }
}
function step(dt) {
  pollPad(); envUpdate(QA_STATE.freeze ? 0.016 : dt); boatsHammocks(dt); lifeUpdate(); if (LOC.update) LOC.update(dt); unfoldTick(dt); nyeTick(dt);
  if (VR.active) vrUpdate(dt);
  if (XR.on) xrUpdate(dt); else modeUpdate(dt); handsTick(dt); sndUpdate(dt); shadowFollow();
  skyMesh.position.copy(camera.position);
  if (QA_STATE.noRender) return;
  SHU.uSoft.value = XR.on ? 1.9 : (window.__soft || 1);
  SHU.uLite.value = XR.on || window.__lite ? 1 : 0;   // v84: the headset's cheaper shading paths (budget rules)   // v60: water detail fades sooner in the headset (its pixels are ~3x finer than a test render's and move with the head)
  if (BAKE.live) bakeTick();
  leanSortTick();   // 18_lean.js
  if (MODELS.clusters.length) modelsTick();
  if (VR.active) vrRender(); else { HALO_SCALE.value = XR.on ? 1900 * (XR.scale || XR_SCALE) / (2 * Math.tan(48 * DEG)) : renderer.domElement.height / (2 * Math.tan(camera.fov * DEG / 2)); renderFrame(); }
  if (!QA && !XR.on) resTick(dt); minimapTick(dt);
  if (MODE.cur === 'plan' && PLAN.dirty) { PLAN.dirty = false; planDraw(); }
}
const QA_STATE = { freeze: false, paused: false };
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = () => res(); s.onerror = () => rej(new Error('could not load ' + src)); document.head.appendChild(s); }); }
async function boot() {
  const bar = document.getElementById('lBar'), txt = document.getElementById('lText');
  if (typeof rdPerfInstall === 'function') rdPerfInstall(); // RD R1 opt-in, before engine snapshot
  if (typeof labInstall === 'function') labInstall(); // v75 lab log (18_lab_log.js): test reports and headset smoothness to the artifact's db
  swSnapshot();                                   // the engine as it is before any place runs (15_xr_switch)
  let pid = pickLocation(); if (!pid) pid = await showPicker();
  loadScreen(LOCS[pid]);
  if (LOCS[pid] && LOCS[pid].stub && typeof PLACE_FILES !== 'undefined' && PLACE_FILES[pid]) {
    txt.textContent = 'On the way…'; bar.style.width = '2%';
    try { await loadScript(PLACE_FILES[pid]); } catch (e) { }
    if (LOCS[pid].stub) { txt.textContent = 'This place could not be loaded. Check the connection and reload.'; window.__qaError = 'place file failed: ' + pid; return; } }
  await bakeLoad(pid);     // the baked light (18_bake.js)
  await modelsLoad(pid); await artLoad(pid);   // replacement furniture (18_models.js)
  LOC = LOCS[pid]; SW.from = pid; try { localStorage.setItem('vr-place', pid); } catch (e) { } applyLoc();
  const stages = [['Setting up the renderer', 2, () => { initRenderer(); swSnapRenderer(); }], ...LOC.stages,
    ['Merging geometry', 4, () => { SPOTS = LOC.spots(); SUNSET_H = sunsetHour(ENV.doy); SB.build(scene, 'static'); modelsBuild(); if (LOC.afterMerge) LOC.afterMerge(); unfoldInit(); artPlace(); bakeAttach(); buildHalos(); handsBuild(); }],
    ['Baking shade and light', 5, () => buildSiteMaps()],
    ['Mapping the paths', 6, () => { buildNav(); LOC.planImage(); }],
    ['Compiling shaders', 6, () => { instColorFix(); leanSites(); initUI(); initInput(); initPlanInput(); initCaps(); const p = poseOf(SPOTS[0]); camera.position.copy(p.pos); camera.quaternion.copy(p.q); envUpdate(0.016); updateEnvMap(true); renderer.compile(scene, camera); if (!window.__noWarm) warmUp(); }]];
  const total = stages.reduce((a, s) => a + s[1], 0); let done = 0;
  try {
    let si = 0;
    for (const [label, w, fn] of stages) {
      txt.textContent = loadSay(label) + '…'; await yieldFrame();
      bakeSeed(++si);   // the same flowers and sprigs every time, so the baked light fits them (18_bake.js)
      const t0 = performance.now(); const r = fn(); if (r && r.then) await r; STAGE_TIMES.push([label, Math.round(performance.now() - t0)]);
      done += w; bar.style.width = (done / total * 100).toFixed(1) + '%';
    }
  } catch (e) { txt.textContent = 'Something went wrong while building: ' + e.message; console.error(e); window.__qaError = String(e && e.stack || e); return; } finally { bakeSeed(false); }
  const id = location.hash.slice(1);
  if (!(id && goSpot(id, true))) LOC.start();
  requestAnimationFrame(frame);
  await yieldFrame(); await yieldFrame();
  document.getElementById('loading').classList.add('gone'); setTimeout(() => document.getElementById('loading').remove(), 900);
  if (QA) setupQA();
  setTimeout(() => thumbsLoad(), QA ? 0 : 2500);   // the picker's pictures, once the place is up (v56)
}
// ---------- QA harness (only with ?qa) ----------
function setupQA() {
  window.__qa = {
    ready: true, stats: () => ({ stages: STAGE_TIMES, tris: Math.round(STATS.tris), draws: STATS.draws, calls: renderer.info.render.calls, frameTris: renderer.info.render.triangles, forest: FOREST, floor: FLOOR_Y, steps: STEPS, bsteps: BSTEPS, strollLen: STROLL.len, strollErr: STROLL.err || null, halos: HALOS.length, wlights: WLIGHTS.length, top: (() => { const a = []; scene.traverse(o => { if (o.isMesh || o.isPoints) { const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); a.push([o.name || (o.material && o.material.name) || o.type, Math.round(n)]); } }); return a.sort((x, y) => y[1] - x[1]).slice(0, 10); })() }),
    view: (o) => {
      QA_STATE.freeze = true; ENV.rate = 0; ENV.sunset = null; ENV.hour = o.hour || 16; ENV.weather = o.weather || 'clear'; ENV.shower = null;
      ENV.cloud = o.weather === 'partly' ? 0.45 : o.weather === 'rain' || o.weather === 'snow' ? 0.97 : 0.12; ENV.dark = o.weather === 'rain' ? 0.88 : o.weather === 'snow' ? 0.6 : 0; ENV.snow = o.weather === 'snow' ? 1 : 0; ENV.rain = o.weather === 'rain' ? 1 : 0; ENV.wet = o.weather === 'rain' ? 1 : 0;
      ENV.sunMode = o.sunMode ? 'real' : null; if (o.sunMode && (!o.weather || o.weather === 'clear')) ENV.cloud = 0.3; if (o.rel !== undefined) ENV.hour = SUNSET_H + o.rel / 60;
      if (o.at) { MODE.cur = 'qa'; camera.position.set(o.at[0], surfaceY(o.at[0], o.at[1]) + 1.6, o.at[1]); camera.lookAt(new THREE.Vector3(...o.look)); }
      if (o.seat) { MODE.cur = 'qa'; const st = LOC.seats().find(q => q.id === o.seat); const s = st.spot ? SPOTS.find(q => q.id === st.spot) : st.pose(); camera.position.set(s.p[0], s.y, s.p[1]); camera.lookAt(new THREE.Vector3(...s.look)); }
      if (o.spot) { TOUR.i = SPOTS.findIndex(s => s.id === o.spot); MODE.cur = 'tour'; TOUR.anim = null; TOUR.playing = false; TOUR.oy = TOUR.op = 0; }
      if (o.orbit) { MODE.cur = 'orbit'; ORB.target.set(...o.orbit.t); ORB.dist = o.orbit.d; ORB.yaw = o.orbit.yaw; ORB.pitch = o.orbit.pitch; }
      if (o.pos) { MODE.cur = 'qa'; camera.position.set(...o.pos); camera.lookAt(new THREE.Vector3(...o.look)); }
      if (o.plan) { MODE.cur = 'plan'; document.getElementById('plan').style.display = 'block'; planOpen(); } else document.getElementById('plan').style.display = 'none';
      ENV.adaptSnap = 3; envUpdate(0.016); updateEnvMap(true);
      return true;
    },
    checks: qaChecks,
    sim: (sec, dt) => { dt = dt || 0.05; QA_STATE.noRender = true; for (let i = 0, n = Math.round(sec / dt); i < n; i++) step(dt); QA_STATE.noRender = false; return { x: camera.position.x, y: camera.position.y, z: camera.position.z, walk: [WALK.x, WALK.z], path: !!WALK.path, hour: ENV.hour }; },
    motion: qaMotion,
    place: () => LOC.id, qaWalk: () => LOC.qaWalk,
    swap: (id) => { const t0 = performance.now(); return placeSwap(id).then(ok => ({ ok, place: LOC.id, ms: Math.round(performance.now() - t0), times: SW.times, err: window.__qaError || null, calls: renderer.info.render.calls, geos: renderer.info.memory.geometries, texs: renderer.info.memory.textures, progs: renderer.info.programs ? renderer.info.programs.length : -1 })); },
    walkAt: (x, z, yaw) => { setMode('walk'); WALK.x = x; WALK.z = z; WALK.y = surfaceY(x, z) + 1.6; WALK.yaw = yaw || 0; WALK.pitch = -0.1; WALK.path = null; WALK.vx = WALK.vz = 0; QA_STATE.noRender = true; step(0.016); QA_STATE.noRender = false; return true; },
    project: (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; },
    audio: qaAudio,
    render: (n) => { for (let i = 0; i < (n || 2); i++) step(0.033); return renderer.domElement.toDataURL('image/jpeg', 0.9); },
    info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles })
  };
  QA_STATE.paused = true;
}
function qaChecks() {
  const R = { floating: [], overlap: [], coplanar: [], blocked: [], routeClip: [], tourClip: [], unreachable: [] };
  for (const r of REG) {
    if (r.base === 'none') continue; const g = terrainH(r.x, r.z); let ok = true, exp = null;
    if (r.base === 'embed') { ok = r.y <= g + 0.01 && r.y >= g - 0.8; exp = g; }
    else if (r.base === 'ground') { ok = Math.abs(r.y - g) < 0.04; exp = g; }
    else if (typeof r.base === 'number') { ok = Math.abs(r.y - r.base) < 0.02; exp = r.base; if (Math.abs(r.base - FLOOR_Y) < 1e-6 && Math.abs(surfaceY(r.x, r.z) - FLOOR_Y) > 0.01) ok = false; }
    if (!ok) R.floating.push(`${r.name} at (${r.x.toFixed(2)}, ${r.z.toFixed(2)}): y ${r.y.toFixed(3)} vs ${exp.toFixed(3)}`);
  }
  const solid = new Set(['table', 'chair', 'stool', 'crates', 'menu', 'palm', 'banana', 'pot', 'bench', 'hpost', 'boat', 'house', 'counter', 'shelf', 'hammock', 'driftwood', 'post', 'tree']);
  const C = COLL.circ.filter(c => solid.has(c.tag) && Math.abs(c.x) < 80 && c.z < 70), Rc = COLL.rect.filter(c => solid.has(c.tag));
  const rectD = (r, x, z) => { const dx = x - r.x, dz = z - r.z, cs = Math.cos(r.rot), sn = Math.sin(r.rot), lx = dx * cs - dz * sn, lz = dx * sn + dz * cs; return Math.hypot(Math.max(Math.abs(lx) - r.hw, 0), Math.max(Math.abs(lz) - r.hd, 0)); };
  for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) { const a = C[i], b = C[j]; if (Math.hypot(a.x - b.x, a.z - b.z) < a.r + b.r - 0.03) R.overlap.push(`${a.tag}@(${a.x.toFixed(1)},${a.z.toFixed(1)}) x ${b.tag}@(${b.x.toFixed(1)},${b.z.toFixed(1)})`); }
  for (const r of Rc) for (const c of C) if (rectD(r, c.x, c.z) < c.r - 0.03 && !(r.tag === 'hammock' && c.tag === 'hpost')) R.overlap.push(`${r.tag}@(${r.x.toFixed(1)},${r.z.toFixed(1)}) x ${c.tag}@(${c.x.toFixed(1)},${c.z.toFixed(1)})`);
  for (let i = 0; i < Rc.length; i++) for (let j = i + 1; j < Rc.length; j++) { const a = Rc[i], b = Rc[j]; let hit = false; for (const [s, t] of [[a, b], [b, a]]) { const cs = Math.cos(s.rot), sn = Math.sin(s.rot); for (const [px, pz] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const lx = px * s.hw, lz = pz * s.hd, wx = s.x + lx * cs + lz * sn, wz = s.z - lx * sn + lz * cs; if (rectD(t, wx, wz) < -0.0 + 0.0 && rectD(t, wx, wz) === 0) hit = true; } } if (hit) R.overlap.push(`${a.tag}@(${a.x.toFixed(1)},${a.z.toFixed(1)}) x ${b.tag}@(${b.x.toFixed(1)},${b.z.toFixed(1)})`); }
  const B = BOXREG, ax = [['x0', 'x1', 'y0', 'y1', 'z0', 'z1'], ['y0', 'y1', 'x0', 'x1', 'z0', 'z1'], ['z0', 'z1', 'x0', 'x1', 'y0', 'y1']];
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j];
    for (const [p0, p1, u0, u1, v0, v1] of ax) for (const side of [p0, p1]) { if (Math.abs(a[side] - b[side]) > 0.0015) continue; const ou = Math.min(a[u1], b[u1]) - Math.max(a[u0], b[u0]), ov = Math.min(a[v1], b[v1]) - Math.max(a[v0], b[v0]); if (ou > 0.004 && ov > 0.004) R.coplanar.push(`${a.mat}/${b.mat} face ${side}=${a[side].toFixed(3)} overlap ${ou.toFixed(2)}x${ov.toFixed(2)} near (${((a.x0 + a.x1) / 2).toFixed(1)},${((a.y0 + a.y1) / 2).toFixed(2)},${((a.z0 + a.z1) / 2).toFixed(1)})`); } }
  const keys = LOC.qaKeys;
  for (let i = 0; i < keys.length - 1; i++) if (!astar(...keys[i][1], ...keys[i + 1][1])) R.blocked.push(keys[i][0] + ' → ' + keys[i + 1][0]);
  if (LOC.id === 'paraty') for (let z = STEPS.zEnd + 0.05; z < BAR.z0; z += 0.1) if (!navOK(0, z)) { R.blocked.push('front step tread not walkable at z=' + z.toFixed(2)); break; }
  if (STROLL.err) R.routeClip.push(STROLL.err);
  if (STROLL.path) for (let d = 0; d < STROLL.len; d += 0.2) { const [x, z] = pathAt(STROLL.path, d); if (!navOK(x, z)) { R.routeClip.push(`stroll at ${d.toFixed(1)} m (${x.toFixed(2)}, ${z.toFixed(2)})`); d += 2; } }
  for (const s of SPOTS) { const p = poseOf(s).pos; if (!s.seat) for (const c of COLL.circ) if (Math.hypot(p.x - c.x, p.z - c.z) < c.r + 0.05 && p.y < 4 + surfaceY(c.x, c.z)) R.tourClip.push(s.id + ' inside ' + c.tag); for (const r of COLL.rect) if (rectD(r, p.x, p.z) < 0.05 && r.tag !== 'hammock') R.tourClip.push(s.id + ' inside ' + r.tag); if (p.y < surfaceY(p.x, p.z) + 0.3) R.tourClip.push(s.id + ' below surface');
    if (s.id !== SPOTS[0].id) { const w = s.walk || s.p; const a = astar(SPOTS[0].p[0], SPOTS[0].p[1], w[0], w[1]); if (!a) R.unreachable.push(s.id); }
    const w = s.walk || s.p; if (!nearestWalk(w[0], w[1], 0.6)) R.unreachable.push(s.id + ' (no walkable cell near its spot)'); }
  return R;
}

const QA_LOW = { counter: 1.12, chair: 0.95, table: 0.8, stool: 0.8, crates: 0.95, bench: 0.95, pot: 0.7, menu: 1.15, driftwood: 0.4, deck: 0.05, steps: 0.05, shrub: 1.6, foliage: 1.6 };
function qaInside(x, y, z) {
  const hs = y - surfaceY(x, z); if (hs > 2.6) return null; const low = t => QA_LOW[t] !== undefined && hs > QA_LOW[t] + 0.15;
  for (const c of COLL.circ) if (!low(c.tag) && Math.hypot(x - c.x, z - c.z) < c.r + 0.1) return c.tag;
  for (const r of COLL.rect) { if (r.tag === 'hammock' || low(r.tag)) continue; const dx = x - r.x, dz = z - r.z, cs = Math.cos(r.rot), sn = Math.sin(r.rot), lx = dx * cs - dz * sn, lz = dx * sn + dz * cs; if (Math.hypot(Math.max(Math.abs(lx) - r.hw, 0), Math.max(Math.abs(lz) - r.hd, 0)) < 0.1) return r.tag; }
  for (const s of COLL.seg) if (!low(s.tag) && segDist(x, z, s) < 0.1) return s.tag;
  return null;
}
function qaMotion() {
  const R = { tour: [], tourTimes: [], sunset: {} };
  QA_STATE.freeze = true; QA_STATE.noRender = true; ENV.hour = 16; ENV.rate = 0; ENV.sunset = null; ENV.sunMode = null; TOUR.playing = false; MODE.cur = 'tour';
  const p0 = poseOf(SPOTS[0]); camera.position.copy(p0.pos); camera.quaternion.copy(p0.q); TOUR.i = 0; TOUR.anim = null;
  for (let i = 1; i <= SPOTS.length; i++) { tourGo(i % SPOTS.length); let t = 0, bad = null; while (TOUR.anim && t < 25) { step(0.05); t += 0.05; const p = camera.position, hit = qaInside(p.x, p.y, p.z); if (!bad && hit && TOUR.anim) bad = SPOTS[(i - 1) % SPOTS.length].id + ' to ' + SPOTS[i % SPOTS.length].id + ': passes ' + hit + ' at (' + p.x.toFixed(2) + ', ' + p.z.toFixed(2) + ')'; if (!bad && p.y < surfaceY(p.x, p.z) + 0.3) bad = 'below surface going to ' + SPOTS[i % SPOTS.length].id; } if (bad) R.tour.push(bad); R.tourTimes.push(+t.toFixed(1)); }
  ENV.sunset = null; ENV.sunMode = null; QA_STATE.freeze = false;
  startSunsetMode('20'); for (let i = 0; i < 30; i++) step(0.1); uiSunChip();
  Object.assign(R.sunset, { start: fmtTime(ENV.hour), sunsetAt: fmtTime(SUNSET_H), seated: !!WALK.seat, eyeAboveFloor: +(camera.position.y - FLOOR_Y).toFixed(2), chip: document.getElementById('sunTxt').textContent });
  WALK.stick = { dx: 0, dy: -1 }; for (let i = 0; i < 20; i++) step(0.1); WALK.stick = null;
  Object.assign(R.sunset, { stoodUp: !WALK.seat, afterStand: [+WALK.x.toFixed(2), +WALK.z.toFixed(2), navOK(WALK.x, WALK.z)] });
  stopSunsetMode();
  for (const mins of [20, 10]) { startSunsetMode(String(mins)); let t = 0, tSun = null, chips = new Set(); while (ENV.sunset && t < mins * 60 + 5) { step(0.5); t += 0.5; if (tSun === null && ENV.hour >= SUNSET_H) tSun = t; if (Math.round(t * 2) % 60 === 0) { uiSunChip(); chips.add(document.getElementById('sunTxt').textContent.replace(/\d+/, 'N')); } }
    R.sunset['run' + mins] = { realMinutes: +(t / 60).toFixed(1), sunSetsAfterMin: tSun && +(tSun / 60).toFixed(1), from: fmtTime(SUNSET_H - 0.55), endsAt: fmtTime(ENV.hour), endSunEl: +ENV.el.toFixed(1), banners: [...chips] }; stopSunsetMode(); }
  QA_STATE.noRender = false; QA_STATE.freeze = true; return R;
}
function qaAudio(o) {
  return new Promise(async res => {
    __qa.view(o); QA_STATE.freeze = false; ENV.rate = 0;
    if (!SND.ctx) sndInit(); const c = SND.ctx; try { await c.resume(); } catch (e) { }
    SND.on = true; SND.master.gain.value = 0.9; ENV.sw.radio = !!o.radio; if (o.radio) musicStart(); else musicStop();
    const sp = c.createScriptProcessor(4096, 2, 1), buf = []; sp.onaudioprocess = e => { const a = e.inputBuffer.getChannelData(0), b = e.inputBuffer.getChannelData(1), m = new Float32Array(a.length); for (let i = 0; i < a.length; i++) m[i] = (a[i] + b[i]) * 0.5; buf.push(m); };
    SND.comp.connect(sp); sp.connect(c.destination); const t0 = c.currentTime;
    const iv = setInterval(() => { QA_STATE.noRender = true; step(0.1); QA_STATE.noRender = false; }, 100);
    setTimeout(() => {
      clearInterval(iv); try { SND.comp.disconnect(sp); sp.disconnect(); } catch (e) { }
      let n = 0; for (const b of buf) n += b.length; const all = new Float32Array(n); let k = 0; for (const b of buf) { all.set(b, k); k += b.length; }
      let peak = 0, s2 = 0, nan = 0, clip = 0; for (let i = 0; i < n; i++) { const v = all[i]; if (!isFinite(v)) { nan++; continue; } const a = Math.abs(v); peak = Math.max(peak, a); s2 += v * v; if (a > 0.98) clip++; }
      const sr = c.sampleRate, f = Math.max(1, Math.round(sr / 16000)), m = Math.floor(n / f), i16 = new Int16Array(m); for (let i = 0; i < m; i++) { let s = 0; for (let j = 0; j < f; j++) s += all[i * f + j] || 0; i16[i] = clamp(s / f, -1, 1) * 32767; }
      const u8 = new Uint8Array(i16.buffer); let bin = ''; for (let i = 0; i < u8.length; i += 8192) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 8192));
      SND.on = false; SND.master.gain.value = 0; musicStop();
      res({ sr: sr / f, ctxRate: sr, state: c.state, elapsed: +(c.currentTime - t0).toFixed(2), peak: +peak.toFixed(3), rms: +Math.sqrt(s2 / Math.max(1, n)).toFixed(4), nan, clip, b64: btoa(bin) });
    }, o.sec * 1000);
  });
}

