// ===================== 13 MODES: tour, stroll, walk, orbit, plan =====================
const MODE = { cur: null };
let SPOTS = [];
function spotDefs() {
  const F = FLOOR_Y, V = VILLAGE.y;
  return [
    { id: 'veranda', name: 'The veranda', cap: 'Rattan chairs, bright cushions, paper flags under the roof and a hammock at each end.', p: [3.6, 1.05], look: [-3.4, F + 0.9, -4.0] },
    { id: 'bar', name: 'The bar counter and menu', cap: 'The counter is painted turquoise, worn back to the wood at the edges. Today’s menu is on the chalkboard.', p: [1.6, -1.2], look: [-2.4, F + 1.0, 2.4] },
    { id: 'caipirinha', name: 'The caipirinha table', cap: 'A caipirinha with lime and crushed ice, pastéis, pão de queijo, salted peanuts and a hibiscus in a bud vase.', p: [-2.06, -3.04], y: F + 1.2, look: [-2.5, F + 0.78, -2.42], walk: [-1.7, -3.3] },
    { id: 'hammocks', name: 'The hammocks', cap: 'Striped hammocks hang between the posts. In Walk, tap one to set it swinging.', p: [-1.4, -3.2], look: [-4.3, F + 0.75, -1.4] },
    { id: 'steps', name: 'The steps to the beach', cap: 'Wide wooden steps lead straight down to the sand.', p: [0.4, -9.5], look: [0, F + 0.2, -4.2] },
    { id: 'waters-edge', name: 'The water’s edge', cap: 'From the water’s edge, looking back at the bar.', p: [2.0, -21.4], look: [0, F + 2.0, 0] },
    { id: 'boats', name: 'The fishing boats', cap: 'Painted canoas and saveiros ride at anchor. A net dries on its poles.', p: [-8, -21.8], look: [-10, 0.4, -65] },
    { id: 'beach', name: 'Along the beach', cap: 'Bar da Praia sits at the top of the beach, among the palms.', p: [-26, -21.0], look: [0, F + 1.8, -1] },
    { id: 'path', name: 'The path to the village', cap: 'A sandy path leads inland, lined with hibiscus and palms.', p: [3.8, 8.8], look: [1.0, V + 1.4, 40] },
    { id: 'courtyard', name: 'The village courtyard', cap: 'Whitewashed walls, painted shutters and an old shade tree.', p: [0.6, 44.6], look: [0, V + 2.6, 60] },
    { id: 'sunset', name: 'Your seat for the sunset', cap: 'Back on the veranda, in the best seat, as the sun goes down over the bay.', p: [-2.6, -1.7], y: F + 1.29, look: [-2.0, F + 1.3, -40], walk: [-2.6, -1.2], seat: true }];
}
const _cam = new THREE.PerspectiveCamera();
function poseOf(s) { const y = s.y !== undefined ? s.y : surfaceY(s.p[0], s.p[1]) + 1.6; const pos = new THREE.Vector3(s.p[0], y, s.p[1]); _cam.position.copy(pos); _cam.lookAt(new THREE.Vector3(...s.look)); return { pos, q: _cam.quaternion.clone() }; }
function yawPitchOf(q) { const e = new THREE.Euler().setFromQuaternion(q, 'YXZ'); return [e.y, e.x]; }
const WALK = { x: 0, z: 0, y: 3, yaw: 0, pitch: 0, vx: 0, vz: 0, path: null, pi: 0, keys: {}, stick: null, look: null, marker: null };
const TOUR = { i: 0, playing: false, anim: null, dwell: 0, oy: 0, op: 0 };
const ORB = { target: new THREE.Vector3(0, 2, 6), dist: 70, yaw: 0.6, pitch: 0.55 };
const STROLL = { path: null, len: 0, d: 0, pauses: [], playing: false, pause: null, yaw: 0, pitch: -0.04, rate: 0 };
function setMode(m) {
  if (VR.active && m !== 'walk') vrExit();
  const prev = MODE.cur; MODE.cur = m;
  document.querySelectorAll('#modes button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  document.getElementById('plan').style.display = m === 'plan' ? 'block' : 'none';
  document.getElementById('minimap').style.display = m === 'walk' ? 'block' : 'none';
  if (m === 'walk' || m === 'tour' || m === 'stroll') { const [y, p] = yawPitchOf(camera.quaternion); WALK.yaw = y; WALK.pitch = clamp(p, -1.2, 1.2); }
  if (m === 'walk') { WALK.seat = null; const n = nearestWalk(camera.position.x, camera.position.z, 6) || [SPOTS[0].p[0], SPOTS[0].p[1]]; if (prev === 'orbit' || prev === 'plan' || !navOK(camera.position.x, camera.position.z)) { WALK.x = n[0]; WALK.z = n[1]; } else { WALK.x = camera.position.x; WALK.z = camera.position.z; } WALK.y = surfaceY(WALK.x, WALK.z) + 1.6; WALK.path = null; WALK.vx = WALK.vz = 0; }
  if (m === 'orbit') { const fw = new THREE.Vector3(); camera.getWorldDirection(fw); ORB.target.set(clamp(camera.position.x + fw.x * 12, -60, 60), 2, clamp(camera.position.z + fw.z * 12, -40, 60)); ORB.dist = 60; ORB.pitch = 0.6; ORB.yaw = Math.atan2(-fw.x, -fw.z) + PI; }
  if (m === 'tour') { TOUR.anim = null; tourGo(TOUR.i); }
  if (m === 'stroll') strollStart(); else if (prev === 'stroll') { STROLL.playing = false; if (ENV.rate && !ENV.sunset) ENV.rate = 0; }
  if (m === 'plan') planOpen();
  uiPanel();
}
function modeUpdate(dt) {
  if (MODE.cur === 'tour') tourUpdate(dt); else if (MODE.cur === 'stroll') strollUpdate(dt); else if (MODE.cur === 'walk') walkUpdate(dt); else if (MODE.cur === 'orbit') orbitUpdate(dt);
  if (WALK.marker) { WALK.marker.material.opacity *= WALK.path ? 1 : Math.exp(-dt * 3); WALK.marker.visible = WALK.marker.material.opacity > 0.02; }
}
// ---------- tour ----------
function tourGo(i) {
  const prev = SPOTS[TOUR.i]; TOUR.i = (i + SPOTS.length) % SPOTS.length; TOUR.dwell = 0; const s = SPOTS[TOUR.i], to = poseOf(s);
  const from = { pos: camera.position.clone(), q: camera.quaternion.clone() };
  // a spot marked cut (an upper floor, a roof) is reached by a cut, not a glide through the building (and left the same way)
  if (s.cut || (prev && prev.cut)) { TOUR.anim = { from: { pos: to.pos.clone(), q: to.q.clone() }, to, path: null, len: 0, t: 0, dur: 0.05 }; uiPanel(); return; }
  const level = Math.abs(from.pos.y - (surfaceY(from.pos.x, from.pos.z) + 1.6)) < 0.8; let onFoot = level && navOK(from.pos.x, from.pos.z), sx = from.pos.x, sz = from.pos.z;
  // leaving a seat: walk from the spot's standing point rather than gliding through the furniture
  if (!onFoot && level && prev && prev.walk && navOK(prev.walk[0], prev.walk[1])) { onFoot = true; sx = prev.walk[0]; sz = prev.walk[1]; }
  let path = null; if (onFoot) path = astar(sx, sz, (s.walk || s.p)[0], (s.walk || s.p)[1]); if (path && (sx !== from.pos.x || sz !== from.pos.z)) path.unshift([from.pos.x, from.pos.z]);
  const len = path ? pathLen(path) : from.pos.distanceTo(to.pos);
  TOUR.anim = { from, to, path, len, t: 0, dur: clamp(len / 3.2, 2.5, 14) };
  if ((s.id === 'sunset' || s.sunset) && ENV.hour < SUNSET_H - 0.4 && !ENV.sunset) runSunset(10);
  uiPanel();
}
function easeIO(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _ev = new THREE.Euler(0, 0, 0, 'YXZ');
function tourUpdate(dt) {
  const A = TOUR.anim;
  if (!A) { if (TOUR.playing) { TOUR.dwell += dt; if (TOUR.dwell > (LOC.tourDwell || 9)) tourGo(TOUR.i + 1); } TOUR.oy *= Math.exp(-dt * 0.8); TOUR.op *= Math.exp(-dt * 0.8); const to = poseOf(SPOTS[TOUR.i]); camera.position.copy(to.pos); camera.quaternion.copy(to.q); if (TOUR.oy || TOUR.op) { _ev.set(TOUR.op, TOUR.oy, 0); camera.quaternion.multiply(_q1.setFromEuler(_ev)); } return; }
  A.t += dt; const s = easeIO(clamp(A.t / A.dur, 0, 1));
  if (A.path) {
    const [x, z, hd] = pathAt(A.path, s * A.len); const w = sstep(0.8, 1, s);
    const y = lerp(A.from.pos.y, surfaceY(x, z) + 1.6, sstep(0, 0.25, s)); camera.position.set(lerp(x, A.to.pos.x, w), lerp(y, A.to.pos.y, w), lerp(z, A.to.pos.z, w));
    _ev.set(-0.04, hd, 0); _q2.setFromEuler(_ev); _q1.copy(A.from.q).slerp(_q2, sstep(0, 0.2, s)); _q1.slerp(A.to.q, sstep(0.6, 1, s)); camera.quaternion.copy(_q1);
  } else {
    camera.position.lerpVectors(A.from.pos, A.to.pos, s); camera.position.y += Math.sin(s * PI) * Math.min(12, A.len * 0.15);
    camera.quaternion.copy(A.from.q).slerp(A.to.q, s);
  }
  if (A.t >= A.dur) { TOUR.anim = null; TOUR.oy = TOUR.op = 0; }
}
// ---------- stroll ----------
function strollBuild() {
  const F = FLOOR_Y, V = VILLAGE.y;
  const W = [[-66, shoreZ(-66) + 4.5], [-30, shoreZ(-30) + 3.2], [-6, shoreZ(-6) + 3.2], [0, -6.2], [0, -2.4, 'veranda', [-2.6, F + 0.8, -2.5]], [0.9, 0.9, 'bar', [-0.6, F + 1.4, 4.5]], [3.7, 1.3], [3.7, 4.6], [3.7, 7.7], [pathX(25), 25], [0.6, 45.5], [-1.4, 50.5, 'courtyard', [3, V + 3.5, 52]], [0.8, 44], [pathX(20), 20], [3.8, 7.9], [2.5, -9.0], [1.0, -14.0, 'end', [0, 1.0, -60]]];
  let path = [[W[0][0], W[0][1]]]; const pauses = [];
  for (let i = 1; i < W.length; i++) {
    const seg = astar(path[path.length - 1][0], path[path.length - 1][1], W[i][0], W[i][1]);
    if (!seg) { STROLL.err = 'No route to waypoint ' + i; continue; }
    path = path.concat(seg.slice(1));
    if (W[i][2]) pauses.push({ d: pathLen(path), look: W[i][3], dur: W[i][2] === 'end' ? 1e9 : 5, id: W[i][2] });
  }
  STROLL.path = path; STROLL.len = pathLen(path); STROLL.pauses = pauses;
}
function strollStart() {
  STROLL.d = 0; STROLL.playing = true; STROLL.pause = null; STROLL.pi = 0; STROLL.v = 0;
  const p = STROLL.path[0], q = pathAt(STROLL.path, 1.5); STROLL.yaw = q[2]; STROLL.pitch = -0.04; STROLL.y = surfaceY(p[0], p[1]) + 1.6;
  const dur = STROLL.len / 1.15 + 14; ENV.sunset = null; ENV.hour = 17.15; ENV.rate = (18.8 - 17.15) / dur; uiTime();
}
function angLerp(a, b, k) { let d = b - a; while (d > PI) d -= TAU; while (d < -PI) d += TAU; return a + d * k; }
function strollUpdate(dt) {
  const S = STROLL; if (!S.path) return;
  if (S.playing && !S.pause) {
    const nextP = S.pauses[S.pi], toStop = nextP ? nextP.d - S.d : S.len - S.d;
    const target = Math.min(1.15, Math.max(0.12, toStop * 0.9)); S.v = lerp(S.v, target, Math.min(1, dt * 1.5)); S.d = Math.min(S.len, S.d + S.v * dt);
    if (nextP && S.d >= nextP.d - 0.02) { S.pause = { p: nextP, t: 0 }; S.pi++; }
  }
  const [x, z] = pathAt(S.path, S.d); S.y = lerp(S.y, surfaceY(x, z) + 1.6, 1 - Math.exp(-dt * 8)); camera.position.set(x, S.y, z);
  if (S.pause) {
    const P = S.pause; P.t += dt; const L = P.p.look, ty = Math.atan2(-(L[0] - x), -(L[2] - z)) + (P.p.id === 'courtyard' ? Math.sin(P.t * 0.6) * 0.7 : Math.sin(P.t * 0.5) * 0.25), tp = Math.atan2(L[1] - S.y, Math.hypot(L[0] - x, L[2] - z));
    S.yaw = angLerp(S.yaw, ty, 1 - Math.exp(-dt * 2)); S.pitch = lerp(S.pitch, tp, 1 - Math.exp(-dt * 2));
    if (P.t > P.p.dur) S.pause = null;
    if (P.p.id === 'end' && S.playing) { S.playing = false; ENV.rate = 0; uiPanel(); }
  } else {
    const a = pathAt(S.path, Math.min(S.len, S.d + 2.5)); const ty = Math.atan2(-(a[0] - x), -(a[1] - z));
    if (Math.hypot(a[0] - x, a[1] - z) > 0.3) S.yaw = angLerp(S.yaw, ty, 1 - Math.exp(-dt * 1.6)); S.pitch = lerp(S.pitch, -0.04, 1 - Math.exp(-dt * 1.5));
  }
  _ev.set(S.pitch + TOUR.op, S.yaw + TOUR.oy, 0); camera.quaternion.setFromEuler(_ev); TOUR.oy *= Math.exp(-dt); TOUR.op *= Math.exp(-dt);
}
// ---------- walk ----------
function walkUpdate(dt) {
  let ix = 0, iz = 0, turn = 0; const K = WALK.keys;
  if (K.KeyW || K.ArrowUp) iz += 1; if (K.KeyS || K.ArrowDown) iz -= 1; if (K.KeyA) ix -= 1; if (K.KeyD) ix += 1; if (K.ArrowLeft) turn += 1; if (K.ArrowRight) turn -= 1;
  if (WALK.stick) { ix += WALK.stick.dx; iz -= WALK.stick.dy; }
  if (PAD.lx || PAD.ly) { ix += PAD.lx; iz -= PAD.ly; }
  if (!VR.active) WALK.yaw += turn * dt * 1.6;
  const yaw = VR.active ? VR.headYaw : WALK.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
  let dx = 0, dz = 0; const vmax = 1.45;
  if (WALK.seat && (ix || iz || WALK.path)) { WALK.x = WALK.seat.stand[0]; WALK.z = WALK.seat.stand[1]; WALK.seat = null; }
  if (ix || iz) { WALK.path = null; const l = Math.max(1, Math.hypot(ix, iz)); dx = (fx * iz + rx * ix) / l * vmax; dz = (fz * iz + rz * ix) / l * vmax; }
  else if (WALK.path) {
    const tgt = WALK.path[WALK.pi]; let ex = tgt[0] - WALK.x, ez = tgt[1] - WALK.z, d = Math.hypot(ex, ez);
    if (d < 0.2) { WALK.pi++; if (WALK.pi >= WALK.path.length) { WALK.path = null; } }
    else { let rem = d; for (let i = WALK.pi + 1; i < WALK.path.length; i++) rem += Math.hypot(WALK.path[i][0] - WALK.path[i - 1][0], WALK.path[i][1] - WALK.path[i - 1][1]); const sp = Math.min(vmax, rem * 1.3 + 0.15); dx = ex / d * sp; dz = ez / d * sp; }
  }
  const k = Math.min(1, dt * 4); WALK.vx += (dx - WALK.vx) * k; WALK.vz += (dz - WALK.vz) * k;
  const [nx, nz] = tryMove(WALK.x, WALK.z, WALK.vx * dt, WALK.vz * dt); WALK.x = nx; WALK.z = nz;
  WALK.y = lerp(WALK.y, surfaceY(WALK.x, WALK.z) + (WALK.seat ? WALK.seat.eye : 1.6), 1 - Math.exp(-dt * (WALK.seat ? 3 : 9)));
  camera.position.set(WALK.x, WALK.y, WALK.z);
  if (!VR.active) { _ev.set(WALK.pitch, WALK.yaw, 0); camera.quaternion.setFromEuler(_ev); }
}
function walkTo(x, z) {
  const p = astar(WALK.x, WALK.z, x, z); if (!p) { toast('No way through to there'); return false; }
  WALK.path = p; WALK.pi = 1;
  if (!WALK.marker) { WALK.marker = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.24, 28), new THREE.MeshBasicMaterial({ color: 0xa6ce39, transparent: true, depthWrite: false })); WALK.marker.rotation.x = -PI / 2; scene.add(WALK.marker); }
  const e = p[p.length - 1]; WALK.marker.position.set(e[0], surfaceY(e[0], e[1]) + 0.03, e[1]); WALK.marker.material.opacity = 0.9; WALK.marker.visible = true;
  return true;
}
// ---------- orbit ----------
function orbitUpdate() { const c = Math.cos(ORB.pitch); camera.position.set(ORB.target.x + Math.sin(ORB.yaw) * c * ORB.dist, ORB.target.y + Math.sin(ORB.pitch) * ORB.dist, ORB.target.z + Math.cos(ORB.yaw) * c * ORB.dist); camera.lookAt(ORB.target); }
// ---------- picking ----------
const RAY = new THREE.Raycaster();
function pickAt(nx, ny, cam) { RAY.setFromCamera({ x: nx, y: ny }, cam || camera); return pickRay(RAY.ray.origin.clone(), RAY.ray.direction.clone()); }
function pickRay(o, d) {   // what a ray points at: an interactive thing ({hit}) or a spot on the ground ({ground})
  RAY.set(o, d);
  const hs = RAY.intersectObjects(HITS, false); let hit = hs[0]; if (hit && !/^h:/.test(hit.object.userData.act)) hit = hs.find(h => h.distance < hit.distance + 0.4 && /^h:/.test(h.object.userData.act)) || hit;      // a thing you can pick up wins over the big box round its table
  let ground = null, last = 0;
  for (let t = 0.3; t < 120; t += 0.06 + t * 0.02) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y < surfaceY(x, z)) { let a = last, b = t; for (let k = 0; k < 10; k++) { const m = (a + b) / 2; if (o.y + d.y * m < surfaceY(o.x + d.x * m, o.z + d.z * m)) b = m; else a = m; } ground = { x: o.x + d.x * b, z: o.z + d.z * b, t: b }; break; } last = t; }
  if (hit && (!ground || hit.distance < ground.t + 0.3)) return { hit: hit.object.userData };
  return { ground };
}
function doAction(act) {
  if (act && act.slice(0, 2) === 'h:') { handsAct(act.slice(2)); return; }      // things to hold (18_hands)
  if (LOC.action && LOC.action(act)) return;
  const S = ENV.sw, dark = ENV.lampF > 0.05;
  if (act === 'radio') { S.radio = !S.radio; if (SND.on) { S.radio ? musicStart() : musicStop(); } toast(S.radio ? (SND.on ? 'Radio on' : 'Radio on. Turn sound on to hear it.') : 'Radio off'); }
  else if (act === 'string' || act === 'lanterns' || act === 'barlamps') { S[act] = !S[act]; const n = LOC.groupNames[act]; toast(n + (S[act] ? ' on' : ' off') + (S[act] && !dark ? '. They glow from dusk.' : '')); }
  else if (act.startsWith('hammock:')) { const h = HAMMOCKS[+act.split(':')[1]]; h.amp = 0.36; toast('Hammock swinging'); }
}
function handleTap(cx, cy) {
  const r = renderer.domElement.getBoundingClientRect(), nx = (cx - r.left) / r.width * 2 - 1, ny = -((cy - r.top) / r.height * 2 - 1);
  const p = pickAt(nx, ny);
  if (handsTapAway(p)) return;
  if (p.hit) { doAction(p.hit.act); return; }
  if (p.ground && MODE.cur === 'walk') walkTo(p.ground.x, p.ground.z);
}
// ---------- pointer input ----------
const PTR = new Map();
function initInput() {
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId); wakeLock(); const W = innerWidth, H = innerHeight;
    if (VR.active) { vrButtonA(); return; }
    if (handsDown(e)) return;
    const info = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), moved: 0 };
    if (MODE.cur === 'walk' && !WALK.stick && e.clientX < W * 0.45 && e.clientY > H * 0.45 && e.clientY < H - bottomUI()) {
      WALK.stick = { id: e.pointerId, cx: e.clientX, cy: e.clientY, dx: 0, dy: 0 }; info.stick = true; const st = document.getElementById('stick'); st.style.left = (e.clientX - 60) + 'px'; st.style.top = (e.clientY - 60) + 'px'; st.style.display = 'block'; document.getElementById('knob').style.transform = 'translate(0px,0px)';
    }
    PTR.set(e.pointerId, info);
  });
  cv.addEventListener('pointermove', e => {
    if (handsMove(e)) return;
    const info = PTR.get(e.pointerId); if (!info) return; const dx = e.clientX - info.x, dy = e.clientY - info.y; info.x = e.clientX; info.y = e.clientY; info.moved += Math.abs(dx) + Math.abs(dy);
    if (info.stick) { let sx = e.clientX - WALK.stick.cx, sy = e.clientY - WALK.stick.cy; const l = Math.hypot(sx, sy); if (l > 50) { sx *= 50 / l; sy *= 50 / l; } WALK.stick.dx = sx / 50; WALK.stick.dy = sy / 50; document.getElementById('knob').style.transform = `translate(${sx}px,${sy}px)`; return; }
    if (MODE.cur === 'orbit') {
      if (PTR.size === 1) { ORB.yaw -= dx * 0.006; ORB.pitch = clamp(ORB.pitch + dy * 0.005, 0.06, 1.45); }
      else if (PTR.size === 2) { const pts = [...PTR.values()], d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y); if (info.pd) ORB.dist = clamp(ORB.dist * info.pd / d, 6, 420); pts.forEach(p => p.pd = d); const c = Math.cos(ORB.yaw), s = Math.sin(ORB.yaw), k = ORB.dist * 0.0012; ORB.target.x = clamp(ORB.target.x - (dx * c - dy * s) * k * 0.5, -150, 150); ORB.target.z = clamp(ORB.target.z - (-dx * s - dy * c) * k * 0.5, -150, 150); }
      return;
    }
    if (MODE.cur === 'walk') { WALK.yaw += dx * 0.005; WALK.pitch = clamp(WALK.pitch + dy * 0.004, -1.3, 1.3); }
    else if (MODE.cur === 'tour' || MODE.cur === 'stroll') { TOUR.oy = clamp(TOUR.oy + dx * 0.004, -1.5, 1.5); TOUR.op = clamp(TOUR.op + dy * 0.003, -0.8, 0.8); }
  });
  const up = e => {
    if (handsUp(e)) return;
    const info = PTR.get(e.pointerId); PTR.delete(e.pointerId); if (!info) return;
    if (info.stick) { WALK.stick = null; document.getElementById('stick').style.display = 'none'; if (info.moved < 10 && performance.now() - info.t0 < 350) handleTap(e.clientX, e.clientY); return; }
    if (info.moved < 10 && performance.now() - info.t0 < 400 && (MODE.cur === 'walk' || MODE.cur === 'orbit' || MODE.cur === 'tour')) handleTap(e.clientX, e.clientY);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { handsUp(e, true); PTR.delete(e.pointerId); if (WALK.stick && WALK.stick.id === e.pointerId) { WALK.stick = null; document.getElementById('stick').style.display = 'none'; } });
  cv.addEventListener('wheel', e => { if (MODE.cur === 'orbit') { ORB.dist = clamp(ORB.dist * Math.exp(e.deltaY * 0.001), 6, 420); e.preventDefault(); } }, { passive: false });
  addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') return;
    WALK.keys[e.code] = true;
    if (VR.active && (e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter' || e.key === 'MediaPlayPause')) { vrButtonA(); e.preventDefault(); }
    if (MODE.cur === 'walk' && !VR.active && /^(Key[WASD]|Arrow)/.test(e.code)) WALK.path = null;
  });
  addEventListener('keyup', e => { WALK.keys[e.code] = false; });
  addEventListener('blur', () => { WALK.keys = {}; });
}
function bottomUI() { const m = document.getElementById('modes').getBoundingClientRect(), p = document.getElementById('panel').getBoundingClientRect(); return innerHeight - Math.min(m.top, p.height ? p.top : m.top) + 8; }
// ---------- plan & minimap ----------
const PLAN = { x0: -90, z0: -75, x1: 90, z1: 70, ppm: 8, img: null, cx: 0, cz: 0, scale: 4, pts: [], ptr: new Map() };
function buildPlanImage() {
  const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const id = g.createImageData(W, H), d = id.data, s = 2;
  for (let py = 0; py < H; py += s) for (let px = 0; px < W; px += s) {
    const x = PLAN.x0 + px / PLAN.ppm, z = PLAN.z0 + py / PLAN.ppm, h = terrainH(x, z); let c;
    if (h < 0) { const k = clamp(-h / 6, 0, 1); c = [lerp(120, 30, k), lerp(205, 110, k), lerp(200, 160, k)]; }
    else { const sc = coastS(x, z), wb = (1 - sstep(58, 96, Math.abs(x))); const sand = wb * (1 - sstep(24, 34, sc)); c = [lerp(120, 236, sand), lerp(150, 216, sand), lerp(90, 170, sand)]; if (z > 6 && z < 46 && Math.abs(x - pathX(z)) < 1.2) c = [222, 200, 160]; if (Math.hypot(x, z - 53) < 15) c = [214, 196, 160]; const sh = clamp(1 - (h - 1) * 0.015, 0.75, 1); c = c.map(v => v * sh); }
    for (let yy = 0; yy < s; yy++) for (let xx = 0; xx < s; xx++) { const k = ((py + yy) * W + px + xx) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; }
  }
  g.putImageData(id, 0, 0);
  const T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm], P = PLAN.ppm;
  g.fillStyle = 'rgba(40,110,40,0.55)'; for (const b of INST.fol.concat(INST.hib)) { const [px, py] = T(b[0], b[2]); g.beginPath(); g.arc(px, py, b[3] * 0.5 * P, 0, TAU); g.fill(); }
  g.fillStyle = '#b89a70'; g.strokeStyle = '#5a4630'; g.lineWidth = 2; { const [a, b] = T(BAR.x0, BAR.z0); g.fillRect(a, b, 9 * P, 10 * P); g.strokeRect(a, b, 9 * P, 10 * P); const [c, e] = T(STEPS.x0, STEPS.zEnd); g.fillRect(c, e, 3 * P, (BAR.z0 - STEPS.zEnd) * P); }
  g.setLineDash([6, 5]); g.strokeStyle = '#a0472a'; { const [a, b] = T(-ROOF.xe, ROOF.ze0); g.strokeRect(a, b, ROOF.xe * 2 * P, (ROOF.ze1 - ROOF.ze0) * P); } g.setLineDash([]);
  g.fillStyle = '#2E9E98'; { const [a, b] = T(-3.0, 2.3); g.fillRect(a, b, 5 * P, 0.6 * P); }
  for (const h of HOUSES) { g.save(); const [px, py] = T(h.x, h.z); g.translate(px, py); g.rotate(-h.ry); g.fillStyle = '#b5552e'; g.fillRect(-(h.w / 2 + 0.45) * P, -(h.d / 2 + 0.45) * P, (h.w + 0.9) * P, (h.d + 0.9) * P); g.fillStyle = '#e9e3d6'; g.fillRect(-h.w / 2 * P, -h.d / 2 * P - 3, h.w * P, 4); g.restore(); }
  for (const p of PALMS) { const [px, py] = T(p.top[0], p.top[2]); g.fillStyle = 'rgba(60,120,40,0.6)'; g.beginPath(); g.arc(px, py, 3 * P, 0, TAU); g.fill(); g.fillStyle = '#5a4630'; const [bx, by] = T(p.x, p.z); g.beginPath(); g.arc(bx, by, 3, 0, TAU); g.fill(); }
  for (const b of BOATS) { const p = b.g.position; const [px, py] = T(p.x, p.z); g.save(); g.translate(px, py); g.rotate(-b.g.rotation.y); g.fillStyle = BOATS_DEF[BOATS.indexOf(b) % 6].hull; g.beginPath(); g.ellipse(0, 0, b.b.Bm / 2 * P, b.b.L / 2 * P, 0, 0, TAU); g.fill(); g.restore(); }
  g.fillStyle = '#12343B'; g.font = '600 22px system-ui,sans-serif'; g.textAlign = 'center';
  const lbl = (t, x, z) => { const [px, py] = T(x, z); g.fillText(t, px, py); }; lbl('Bar da Praia', 0, -6.5); lbl('Village', 0, 41); lbl('Bay', 0, -60);
  PLAN.img = cv;
}
function planOpen() { const cv = document.getElementById('plan'); cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; PLAN.cx = camera.position.x; PLAN.cz = clamp(camera.position.z, -60, 60); PLAN.scale = Math.min(innerWidth / 90, 8); planDraw(); }
function planDraw() {
  const cv = document.getElementById('plan'), g = cv.getContext('2d'), dpr = devicePixelRatio, W = cv.width, H = cv.height, s = PLAN.scale * dpr;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0B3C49'; g.fillRect(0, 0, W, H);
  const sx = x => W / 2 + (x - PLAN.cx) * s, sy = z => H / 2 + (z - PLAN.cz) * s;
  g.imageSmoothingEnabled = true; g.drawImage(PLAN.img, sx(PLAN.x0), sy(PLAN.z0), (PLAN.x1 - PLAN.x0) * s, (PLAN.z1 - PLAN.z0) * s);
  const cp = camera.position; g.fillStyle = '#ffb866'; g.strokeStyle = '#0c1418'; g.lineWidth = 2 * dpr; g.beginPath(); g.arc(sx(cp.x), sy(cp.z), 6 * dpr, 0, TAU); g.fill(); g.stroke();
  if (PLAN.pts.length) { g.strokeStyle = '#F2A541'; g.fillStyle = '#F2A541'; g.lineWidth = 3 * dpr; g.beginPath(); PLAN.pts.forEach((p, i) => { i ? g.lineTo(sx(p[0]), sy(p[1])) : g.moveTo(sx(p[0]), sy(p[1])); }); g.stroke(); PLAN.pts.forEach(p => { g.beginPath(); g.arc(sx(p[0]), sy(p[1]), 5 * dpr, 0, TAU); g.fill(); });
    if (PLAN.pts.length === 2) { const [a, b] = PLAN.pts, d = Math.hypot(b[0] - a[0], b[1] - a[1]); const t = d.toFixed(d < 10 ? 2 : 1) + ' m'; g.font = `700 ${15 * dpr}px system-ui,sans-serif`; const mx = (sx(a[0]) + sx(b[0])) / 2, my = (sy(a[1]) + sy(b[1])) / 2 - 12 * dpr; const tw = g.measureText(t).width; g.fillStyle = 'rgba(11,60,73,0.9)'; g.fillRect(mx - tw / 2 - 8 * dpr, my - 16 * dpr, tw + 16 * dpr, 24 * dpr); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(t, mx, my + 2 * dpr); } }
  let bar = 10; while (bar * s > W * 0.35) bar /= 2; while (bar * s < W * 0.12) bar *= 2; const bx = 16 * dpr, by = H - bottomUI() * dpr - 16 * dpr;
  g.fillStyle = '#fff'; g.fillRect(bx, by, bar * s, 4 * dpr); g.font = `600 ${12 * dpr}px system-ui,sans-serif`; g.textAlign = 'left'; g.fillText(bar + ' m', bx, by - 6 * dpr);
  const nr = -SEA_BEARING * DEG, nx = Math.sin(nr), nz = -Math.cos(nr), ax = W - 36 * dpr, ay = (70 + 30) * dpr; g.strokeStyle = '#fff'; g.lineWidth = 2 * dpr; g.beginPath(); g.moveTo(ax - nx * 16 * dpr, ay - nz * 16 * dpr); g.lineTo(ax + nx * 16 * dpr, ay + nz * 16 * dpr); g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('N', ax + nx * 26 * dpr, ay + nz * 26 * dpr + 4 * dpr);
}
function initPlanInput() {
  const cv = document.getElementById('plan');
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); PLAN.ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), m: 0 }); });
  cv.addEventListener('pointermove', e => { const p = PLAN.ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.m += Math.abs(dx) + Math.abs(dy);
    if (PLAN.ptr.size === 1) { PLAN.cx -= dx / PLAN.scale; PLAN.cz -= dy / PLAN.scale; } else { const a = [...PLAN.ptr.values()], d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); if (p.pd) PLAN.scale = clamp(PLAN.scale * d / p.pd, 1, 40); a.forEach(q => q.pd = d); } planDraw(); });
  cv.addEventListener('pointerup', e => { const p = PLAN.ptr.get(e.pointerId); PLAN.ptr.delete(e.pointerId); if (p && p.m < 10 && performance.now() - p.t0 < 400) { const x = PLAN.cx + (e.clientX - innerWidth / 2) / PLAN.scale, z = PLAN.cz + (e.clientY - innerHeight / 2) / PLAN.scale; if (PLAN.pts.length >= 2) PLAN.pts = []; PLAN.pts.push([x, z]); planDraw(); uiPanel(); } });
  cv.addEventListener('wheel', e => { PLAN.scale = clamp(PLAN.scale * Math.exp(-e.deltaY * 0.001), 1, 40); planDraw(); e.preventDefault(); }, { passive: false });
}
let MM_T = 0;
function minimapTick(dt) {
  const mm = document.getElementById('minimap'), show = MODE.cur === 'walk' && !VR.active && !WALK.seat; if (mm.style.display !== (show ? 'block' : 'none')) mm.style.display = show ? 'block' : 'none'; if (!show) return; MM_T -= dt; if (MM_T > 0) return; MM_T = 0.15;
  const cv = document.getElementById('minimap'), dpr = devicePixelRatio, S = 120 * dpr; if (cv.width !== S) { cv.width = S; cv.height = S; }
  const g = cv.getContext('2d'), s = 3 * dpr, cp = camera.position;
  g.fillStyle = '#0c1418'; g.fillRect(0, 0, S, S);
  g.drawImage(PLAN.img, S / 2 + (PLAN.x0 - cp.x) * s, S / 2 + (PLAN.z0 - cp.z) * s, (PLAN.x1 - PLAN.x0) * s, (PLAN.z1 - PLAN.z0) * s);
  const [yaw] = yawPitchOf(camera.quaternion); g.save(); g.translate(S / 2, S / 2); g.rotate(-yaw); g.fillStyle = '#ffb866'; g.strokeStyle = '#0c1418'; g.lineWidth = 1.5 * dpr; g.beginPath(); g.moveTo(0, -9 * dpr); g.lineTo(6 * dpr, 6 * dpr); g.lineTo(0, 3 * dpr); g.lineTo(-6 * dpr, 6 * dpr); g.closePath(); g.fill(); g.stroke(); g.restore();
  if (WALK.path) { g.strokeStyle = '#F2A541'; g.lineWidth = 2 * dpr; g.beginPath(); g.moveTo(S / 2, S / 2); for (let i = WALK.pi; i < WALK.path.length; i++) g.lineTo(S / 2 + (WALK.path[i][0] - cp.x) * s, S / 2 + (WALK.path[i][1] - cp.z) * s); g.stroke(); }
}
// ---------- spots, links, photo, full screen, wake lock ----------
function goSpot(id, viaWalk) {
  const i = SPOTS.findIndex(s => s.id === id); if (i < 0) return false; const s = SPOTS[i];
  if (viaWalk) { const w = s.walk || s.p; const n = nearestWalk(w[0], w[1], 3) || w; setMode('walk'); WALK.x = n[0]; WALK.z = n[1]; WALK.y = surfaceY(n[0], n[1]) + 1.6; WALK.path = null; WALK.seat = null;
    if (s.seat) { sitAt(s); } const ps = poseOf(s); [WALK.yaw, WALK.pitch] = yawPitchOf(ps.q); WALK.pitch = clamp(WALK.pitch, -0.9, 0.9); }
  else { TOUR.i = i; setMode('tour'); }
  try { history.replaceState(null, '', '#' + id); } catch (e) { }
  return true;
}
function spotLink(id) { return location.href.split('#')[0] + '#' + id; }
async function copyLink(id) { const u = spotLink(id); try { await navigator.clipboard.writeText(u); toast('Link copied'); } catch (e) { prompt('Copy this link', u); } }
let DL = null;
function initCaps() { try { if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { DL = d; }).catch(() => { }); } catch (e) { } }
async function takePhoto() {
  if (VR.active) return; renderFrame(); const url = renderer.domElement.toDataURL('image/png');
  const name = 'bar-da-praia-' + fmtTime(ENV.hour).replace(':', '') + '.png';
  if (DL) { try { const b = atob(url.split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); await DL.save({ filename: name, data: new Blob([u], { type: 'image/png' }) }); toast('Photo saved'); return; } catch (e) { if (e && e.code === 'declined') return; } }
  document.getElementById('photoImg').src = url; document.getElementById('photoOv').style.display = 'flex';
}
function toggleFullscreen() { const d = document; try { if (d.fullscreenElement) d.exitFullscreen(); else (d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen).call(d.documentElement).catch(() => toast('Full screen isn’t available here')); } catch (e) { toast('Full screen isn’t available here'); } }
let WAKE = { on: true, lock: null };
async function wakeLock() { if (!WAKE.on || WAKE.lock || !navigator.wakeLock || document.visibilityState !== 'visible') return; try { WAKE.lock = await navigator.wakeLock.request('screen'); WAKE.lock.addEventListener('release', () => { WAKE.lock = null; }); } catch (e) { WAKE.lock = null; } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') wakeLock(); });
// ---------- UI glue ----------
const $ = id => document.getElementById(id);
let TOAST_T = 0;
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(TOAST_T); TOAST_T = setTimeout(() => t.classList.remove('show'), 2400); }
let UI_TT = 0;
function uiTime(throttle) { const now = performance.now(); if (throttle && now - UI_TT < 250) return; UI_TT = now; $('clockTxt').textContent = fmtTime(ENV.hour); const sl = $('tSlider'); if (sl && document.activeElement !== sl) sl.value = ENV.hour; uiSunChip(); }
function uiSunChip() { const c = $('sunChip'); if (!ENV.sunMode) { c.style.display = 'none'; return; } c.style.display = 'flex'; const sp = ENV.sunset ? (ENV.sunset.h1 - ENV.sunset.h0) / ENV.sunset.dur * 3600 : 1; const m = (SUNSET_H - ENV.hour) * 60 / sp; let t; if (m > 90) t = 'Sunset at ' + fmtTime(SUNSET_H); else if (m > 1.5) t = 'Sunset in ' + Math.round(m) + ' min'; else if (m > -1.5) t = 'The sun is setting'; else if (ENV.el > -6) t = 'Afterglow'; else if (ENV.el > -12) t = 'Dusk, first stars'; else t = 'Night over the bay'; $('sunTxt').textContent = t; }
function runSunset(min) { const dr = LOC.duskRange; ENV.sunset = { t: 0, dur: min * 60, h0: dr ? dr[0] : SUNSET_H - 0.55, h1: dr ? dr[1] : SUNSET_H + 0.6 }; ENV.rate = 0; ENV.hour = ENV.sunset.h0; ENV.sunMode = String(min); }
function startSunsetMode(kind) { closeSheets(); const st = LOC.seats().find(q => q.id === SEAT_CHOICE) || LOC.seats()[0]; if (st.spot) goSpot(st.spot, true); else sitAt(st.pose()); const min = kind === '10' ? 10 : 20; runSunset(min); if (ENV.weather === 'shower') setWeather('partly'); uiTime(); toast('The sun sets in about ' + Math.round(min * 0.55 / 1.15) + ' minutes. Settle in.'); }
function stopSunsetMode() { ENV.sunMode = null; ENV.rate = 0; ENV.sunset = null; uiTime(); }
function uiWeather() { document.querySelectorAll('[data-w]').forEach(b => b.classList.toggle('on', b.dataset.w === ENV.weather)); $('wxTxt').textContent = { clear: 'Clear', partly: 'Partly cloudy', rain: 'Rain', shower: 'Shower', snow: 'Snowstorm' }[ENV.weather]; }
function uiDuck() { const k = sndDuck(); document.querySelectorAll('[data-duck]').forEach(x => x.classList.toggle('on', x.dataset.duck === k)); }
function uiSound() { $('soundBtn').setAttribute('aria-pressed', SND.on ? 'true' : 'false'); $('soundBtn').innerHTML = SND.on ? ICON.sndOn : ICON.sndOff; }
const ICON = {
  sndOn: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
  sndOff: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5m0-5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
};
function uiPanel() {
  const m = MODE.cur, P = $('panel'); let h = '';
  if (m === 'tour') { const s = SPOTS[TOUR.i]; h = `<div class="row"><div class="cap"><b>${s.name}</b><span>${s.cap}</span></div></div><div class="row ctl"><button class="btn" id="tPrev" aria-label="Previous stop">‹</button><span class="dots">${TOUR.i + 1} of ${SPOTS.length}</span><button class="btn" id="tPlay">${TOUR.playing ? 'Pause' : 'Play tour'}</button><button class="btn" id="tNext" aria-label="Next stop">›</button></div>`; }
  else if (m === 'stroll') h = `<div class="row"><div class="cap"><b>Stroll</b><span>${STROLL.playing ? 'A slow walk from the far end of the beach to the village and back, timed to end at sunset.' : 'The stroll has ended on the sand at sunset.'}</span></div></div><div class="row ctl"><button class="btn" id="sPause">${STROLL.playing ? (STROLL.hold ? 'Resume' : 'Pause') : 'Start again'}</button></div>`;
  else if (m === 'walk') h = HINT.on ? `<div class="row"><div class="cap"><span>${WALK.seat ? 'You’re seated. Drag to look round. Tap the floor to stand up and walk.' : LOC.walkHint}</span></div><button class="x" id="hintX" aria-label="Hide this tip">×</button></div>` : '';
  else if (m === 'orbit') h = `<div class="row"><div class="cap"><span>Drag to spin. Pinch to zoom. Two fingers to move.</span></div></div>`;
  else if (m === 'plan') h = `<div class="row"><div class="cap"><span>${PLAN.pts.length === 2 ? 'Tap again to start a new measurement.' : PLAN.pts.length === 1 ? 'Tap a second point.' : 'Tap two points to measure the distance between them.'}</span></div><button class="btn" id="pClear">Clear</button></div>`;
  P.innerHTML = h;
  const on = (id, f) => { const e = $(id); if (e) e.onclick = f; };
  on('tPrev', () => { TOUR.playing = false; tourGo(TOUR.i - 1); }); on('tNext', () => { TOUR.playing = false; tourGo(TOUR.i + 1); }); on('tPlay', () => { TOUR.playing = !TOUR.playing; TOUR.dwell = 0; uiPanel(); });
  on('sPause', () => { if (!STROLL.playing) { strollStart(); } else { STROLL.hold = !STROLL.hold; STROLL.playing = !STROLL.hold; if (STROLL.hold) { STROLL.savedRate = ENV.rate; ENV.rate = 0; } else { ENV.rate = STROLL.savedRate || 0; STROLL.playing = true; } } uiPanel(); });
  on('hintX', () => hintShow(false)); on('pClear', () => { PLAN.pts = []; planDraw(); uiPanel(); });
}
// the tip about how to move: there when you arrive, gone after a while or with its ×; pressing Walk again brings it back (v126)
const HINT = { on: true, t: 0 };
function hintShow(on, ms) { HINT.on = on; clearTimeout(HINT.t); if (on) HINT.t = setTimeout(() => hintShow(false), ms || 12000); if (MODE.cur === 'walk') uiPanel(); }
function openSheet(id) { closeSheets(); $(id).classList.add('open'); $('scrim').classList.add('open'); }
function closeSheets() { document.querySelectorAll('.sheet').forEach(s => s.classList.remove('open')); $('scrim').classList.remove('open'); }
function initUI() {
  SEAT_CHOICE = LOC.seats()[0].id; TIME_CHOICE = 'now';
  $('timeChips').innerHTML = (LOC.timeChips || [['now', 'As it is'], ['morning', 'Morning'], ['afternoon', 'Afternoon'], ['golden', 'Golden hour'], ['dusk', 'Dusk'], ['night', 'Night']]).map(([k, n], i) => `<button data-tp="${k}"${i ? '' : ' class="on"'}>${n}</button>`).join('');
  $('timeChips').querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { TIME_CHOICE = b.dataset.tp; $('timeChips').querySelectorAll('[data-tp]').forEach(x => x.classList.toggle('on', x === b)); });
  $('sitNow').onclick = sitDown;
  $('seatChips').innerHTML = LOC.seats().map((q, i) => `<button data-seat="${q.id}"${i ? '' : ' class="on"'}>${q.label}</button>`).join('');
  $('sunLede').innerHTML = 'The sun sets at <b id="sunsetAt"></b>. ' + LOC.sunsetLede;
  $('placesBtn').onclick = openPlaces; $('vrBtn').onclick = vrOpen; $('vrHow').onclick = () => { closeSheets(); vrCardShow(); }; hintShow(true, 16000);
  document.querySelectorAll('#modes button[data-mode]').forEach(b => b.onclick = () => { const again = MODE.cur === b.dataset.mode; setMode(b.dataset.mode); if (again) hintShow(!HINT.on); });
  $('sunBtn').onclick = () => openSheet('sheetSunset'); $('sun20').onclick = () => startSunsetMode('20'); $('sun10').onclick = () => startSunsetMode('10'); $('sunStop').onclick = stopSunsetMode; document.querySelectorAll('[data-seat]').forEach(b => b.onclick = () => { SEAT_CHOICE = b.dataset.seat; document.querySelectorAll('[data-seat]').forEach(x => x.classList.toggle('on', x === b)); }); $('sunsetAt').textContent = fmtTime(SUNSET_H);
  $('vrSunset').onclick = () => { startSunsetMode('20'); XR.ok ? xrStart() : vrStart(); };
  $('clockBtn').onclick = () => openSheet('sheetTime'); $('menuBtn').onclick = () => openSheet('sheetMenu'); $('scrim').onclick = closeSheets;
  document.querySelectorAll('.sheet .close').forEach(b => b.onclick = closeSheets);
  $('soundBtn').onclick = soundToggle; uiSound();
  $('duckChips').innerHTML = DUCK_LV.map(([k, n]) => `<button data-duck="${k}">${n}</button>`).join('');
  document.querySelectorAll('[data-duck]').forEach(b => b.onclick = () => { sndDuck(b.dataset.duck); if (!SND.on) toast('Sound is off: turn it on to hear the place'); }); uiDuck();
  document.querySelectorAll('[data-surround]').forEach(b => b.onclick = () => srSet(b.dataset.surround)); srUI();
  document.querySelectorAll('[data-book]').forEach(a => { a.href = BOOK_URL; });
  $('tSlider').oninput = e => { ENV.hour = +e.target.value; ENV.rate = 0; ENV.sunset = null; ENV.sunMode = null; uiTime(); };
  document.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { UNF.wxOff = true; setWeather(b.dataset.w); });
  document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { QUALITY.level = b.dataset.q; RES.scale = 1; applyQuality(); document.querySelectorAll('[data-q]').forEach(x => x.classList.toggle('on', x.dataset.q === QUALITY.level)); });
  document.querySelectorAll('[data-q]').forEach(x => x.classList.toggle('on', x.dataset.q === QUALITY.level));
  { const rc = document.getElementById('reflChk'); if (rc) { rc.checked = seaReflOn(); rc.onchange = () => seaReflOn(rc.checked); } }
  { const pc = document.getElementById('pomChk'); if (pc) { pc.checked = pomOn(); pc.onchange = () => pomOn(pc.checked); } }
  { const fc = document.getElementById('fpsChk'), hud = document.getElementById('fpsHud'); if (fc && hud) { const set = on => { fc.checked = on; hud.style.display = on ? 'block' : 'none'; if (on) hud.textContent = 'measuring…'; try { localStorage.setItem('fpsHud', on ? '1' : '0'); } catch (e) {} }; let on0 = false; try { on0 = localStorage.getItem('fpsHud') === '1'; } catch (e) {} set(on0); fc.onchange = () => set(fc.checked); } }
  document.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { if (b.dataset.th === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = b.dataset.th; document.querySelectorAll('[data-th]').forEach(x => x.classList.toggle('on', x === b)); });
  $('fsBtn').onclick = toggleFullscreen; $('photoBtn').onclick = () => { closeSheets(); setTimeout(takePhoto, 60); };
  $('photoClose').onclick = () => { $('photoOv').style.display = 'none'; };
  $('wakeChk').onchange = e => { WAKE.on = e.target.checked; if (!WAKE.on && WAKE.lock) { WAKE.lock.release(); WAKE.lock = null; } else wakeLock(); };
  const L = $('spotList'); L.innerHTML = SPOTS.map(s => `<li><button class="spot" data-go="${s.id}">${s.name}</button><button class="link" data-link="${s.id}" aria-label="Copy link to ${s.name}">Copy link</button></li>`).join('');
  L.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { closeSheets(); goSpot(b.dataset.go, true); });
  L.querySelectorAll('[data-link]').forEach(b => b.onclick = () => copyLink(b.dataset.link));
  $('vrGo').onclick = () => XR.ok ? xrStart() : vrStart(); xrInit(); $('vrCancel').onclick = () => { $('vrIntro').style.display = 'none'; }; $('vrExit').onclick = vrExit;
  addEventListener('hashchange', () => { const id = location.hash.slice(1); if (id) goSpot(id, true); });
  uiWeather(); uiTime();
}

let SEAT_CHOICE = 'veranda';
function BEACH_SEAT() { const x = 6.5, z = -17.62, g = terrainH(x, z); return { p: [x, z], y: g + 1.1, look: [5.0, 1.3, -60], walk: [6.5, -16.85] }; }
function sitAt(s) { if (MODE.cur !== 'walk') setMode('walk'); WALK.x = s.p[0]; WALK.z = s.p[1]; WALK.seat = { eye: s.y - surfaceY(s.p[0], s.p[1]), stand: s.walk }; WALK.y = s.y; WALK.path = null; WALK.vx = WALK.vz = 0; const ps = poseOf(s); [WALK.yaw, WALK.pitch] = yawPitchOf(ps.q); camera.position.set(WALK.x, WALK.y, WALK.z); uiPanel(); }
function startOnVeranda() { setMode('walk'); WALK.x = 0.3; WALK.z = -1.0; WALK.y = surfaceY(0.3, -1.0) + 1.6; WALK.yaw = Math.atan2(-0.3, 13); WALK.pitch = -0.08; WALK.seat = null; WALK.path = null; TOUR.i = 0; }

function switchPlace(id) { if (!LOCS[id] || (LOC && id === LOC.id)) { closeSheets(); return; } if (XR.on && typeof placeSwap === 'function') { placeSwap(id); return; } try { localStorage.setItem('vr-place', id); } catch (e) { } try { history.replaceState(null, '', '#' + id); } catch (e) { location.hash = '#' + id; } location.reload(); }
function pickLocation() {
  const h = location.hash.slice(1);
  if (h) for (const id in LOCS) { const L = LOCS[id]; if (h === id || h.startsWith(id + '-') || (L.spotIds && L.spotIds.includes(h))) return id; }
  return null;   // v126: a fresh visit opens the front page, with the last place at the top (showPicker)
}
// draft places (PLACE_DRAFTS, set in build.py) stay out of the lists unless "Show draft places" is on
function isDraft(id) { return typeof PLACE_DRAFTS !== 'undefined' && PLACE_DRAFTS.includes(id); }
function showDrafts(v) { try { if (v !== undefined) localStorage.setItem('places-drafts', v ? '1' : '0'); return localStorage.getItem('places-drafts') === '1'; } catch (e) { return !!v; } }
function placesShown(cur) { const d = showDrafts(); return Object.values(LOCS).filter(l => d || !isDraft(l.id) || l.id === cur); }
// ---------- the place picker (v56) ----------
// Places come in collections (GROUP in build.py), each with a picture (thumbs/<id>.webp, embedded by build.py). The phone shows
// them as a grid of picture tiles in the Places sheet (the Places button in the bottom bar, or More → Choose a place) and in the
// first-run picker; the headset panel's Places tab shows the same collections as pages of twelve tiles (14_xr_panel).
const PLACE_GROUPS = [['sea', 'Sea & sun'], ['winter', 'Winter'], ['city', 'City life'], ['grand', 'Grand rooms']];
const PICK = { f: 'all' };
try { PICK.f = localStorage.getItem('places-filter') || 'all'; } catch (e) { }
function placeGroup(l) { return l.group || 'grand'; }
function placeGroupName(g) { const x = PLACE_GROUPS.find(q => q[0] === g); return x ? x[1] : g; }
// the places shown, in collection order (then manifest order), optionally one collection only
function placesIn(f, cur) {
  const gi = g => { const i = PLACE_GROUPS.findIndex(x => x[0] === g); return i < 0 ? 99 : i; };
  return placesShown(cur).map((l, i) => [l, i]).filter(([l]) => f === 'all' || placeGroup(l) === f).sort((a, b) => gi(placeGroup(a[0])) - gi(placeGroup(b[0])) || a[1] - b[1]).map(x => x[0]);
}
function placeFilters(cur) { const L = placesShown(cur); return [['all', 'All', L.length]].concat(PLACE_GROUPS.map(([k, n]) => [k, n, L.filter(l => placeGroup(l) === k).length]).filter(x => x[2] > 0)); }
// pictures: thumbs.<hash>.js (THUMB_FILE, made by build.py) calls placeThumbs({id: dataURL}). Kept on window, not in an engine
// global, so a place change inside the headset (which restores the engine's globals) doesn't drop them.
function placeThumbs(m) { window.__placeThumbs = m; if (typeof XUI !== 'undefined') XUI.dirty = true;
  document.querySelectorAll('.ptile[data-place]').forEach(t => { const u = m[t.dataset.place], ph = t.querySelector('.ph'); if (u && ph && !ph.style.backgroundImage) { ph.style.backgroundImage = `url(${u})`; const i = ph.querySelector('i'); if (i) i.remove(); } }); }
function thumbOf(l) { const m = window.__placeThumbs; return (m && l && m[l.id]) || ''; }
function thumbsLoad() { if (window.__placeThumbs) return Promise.resolve(); if (!window.__thumbP) window.__thumbP = (typeof THUMB_FILE === 'string' && THUMB_FILE && typeof loadScript === 'function' ? loadScript(THUMB_FILE) : Promise.resolve()).catch(() => { window.__thumbP = null; }); return window.__thumbP; }
function pickFilterSet(f) { PICK.f = f; try { localStorage.setItem('places-filter', f); } catch (e) { } }
const escH = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function placeGridHTML(cur) {
  const F = placeFilters(cur); if (!F.some(x => x[0] === PICK.f)) PICK.f = 'all';
  let h = '<div class="pfilt" role="tablist" aria-label="Collections">' + F.map(([k, n, c]) => `<button role="tab" data-pf="${k}" class="${PICK.f === k ? 'on' : ''}" aria-selected="${PICK.f === k}">${escH(n)}</button>`).join('') + '</div><div class="pgrid">';
  let last = null;
  for (const l of placesIn(PICK.f, cur)) {
    const g = placeGroup(l), here = l.id === cur;
    if (PICK.f === 'all' && g !== last) { h += `<div class="pgh">${escH(placeGroupName(g))}</div>`; last = g; }
    const th = thumbOf(l);
    h += `<button class="ptile${here ? ' here' : ''}" data-place="${l.id}" data-g="${g}"${here ? ' aria-current="true"' : ''}><span class="ph"${th ? ` style="background-image:url(${th})"` : ''}>${th ? '' : `<i>${escH(l.brand || l.name)}</i>`}${here ? '<em>You’re here</em>' : isDraft(l.id) ? '<em class="dr">Draft</em>' : ''}</span><b>${escH(l.name)}</b><span class="sub">${escH(l.short)}</span></button>`;
  }
  return h + `</div><button class="plink" data-drafts="1">${showDrafts() ? 'Hide draft places' : 'Show draft places'}</button>`;
}
function wirePlaceGrid(root, cur, onPick) {
  const draw = () => { root.innerHTML = placeGridHTML(cur);
    root.querySelectorAll('[data-pf]').forEach(b => b.onclick = () => { pickFilterSet(b.dataset.pf); draw(); });
    root.querySelectorAll('[data-place]').forEach(b => b.onclick = () => onPick(b.dataset.place));
    root.querySelector('[data-drafts]').onclick = () => { showDrafts(!showDrafts()); draw(); }; };
  draw();
}
function openPlaces() {
  thumbsLoad(); wirePlaceGrid($('placeGrid'), LOC.id, id => { if (id === LOC.id) { closeSheets(); return; } toast('Going to ' + ((LOCS[id] && LOCS[id].name) || id) + '…'); switchPlace(id); });
  openSheet('sheetPlaces'); const sh = $('sheetPlaces'); sh.scrollTop = 0;
}
// ---------- posters (v126): a tall picture of each place, one file each (POSTER_FILES, build.py), for the front page, the loading screen and the headset ----------
function placePoster(id, u) { (window.__posters = window.__posters || {})[id] = u; if (typeof XUI !== 'undefined') XUI.dirty = true; }
function posterLoad(id) { const m = window.__posterP = window.__posterP || {}; if (!m[id]) m[id] = (typeof POSTER_FILES !== 'undefined' && POSTER_FILES[id] ? loadScript(POSTER_FILES[id]) : Promise.resolve()).catch(() => { m[id] = null; }); return m[id] || Promise.resolve(); }
function posterOf(id) { return (window.__posters && window.__posters[id]) || ''; }
// fill an element with a place's picture: the small one straight away if it is here, the poster as soon as it arrives
function posterInto(el, id) { if (!el) return; const put = u => { if (u && el.dataset.pic === id) el.style.backgroundImage = `url(${u})`; }; el.dataset.pic = id; el.style.backgroundImage = ''; put(posterOf(id) || thumbOf({ id })); thumbsLoad().then(() => { if (!posterOf(id)) put(thumbOf({ id })); }); posterLoad(id).then(() => put(posterOf(id))); }
// ---------- the front page (v126): every fresh visit starts here, with the last place one tap away ----------
function lastPlace() { try { const s = localStorage.getItem('vr-place'); return s && LOCS[s] ? s : null; } catch (e) { return null; } }
function showPicker() {
  thumbsLoad(); return new Promise(res => { const P = $('places'), last = lastPlace(), L = placesIn('all', null), l = last ? LOCS[last] : L[Math.floor(Date.now() / 864e5) % L.length], go = id => { P.style.display = 'none'; res(id); };
    P.innerHTML = `<section class="hero"><div class="pic" id="heroPic"></div><div class="app">Places</div><div class="heroIn"><h1>${escH(l.name)}</h1><p>${escH(l.short)}</p><button class="go" id="heroGo">${last ? 'Carry on here' : 'Go there'}</button></div></section><div class="pickWrap"><h2>${last ? 'Or go somewhere else' : 'Or choose for yourself'}</h2><p class="hands" id="pickHands" hidden>Pick a place, then press Enter VR. Your hands are all you need.</p><div id="pickGrid"></div></div>`; P.style.display = 'block';
    posterInto($('heroPic'), l.id); $('heroGo').onclick = () => go(l.id);
    try { if (navigator.xr) navigator.xr.isSessionSupported('immersive-vr').then(ok => { const h = $('pickHands'); if (h && ok) h.hidden = false; }).catch(() => { }); } catch (e) { }
    wirePlaceGrid(document.getElementById('pickGrid'), null, go); });
}
// what the loading screens say: the place's own steps are written for people already, the engine's are not
const LOAD_SAY = { 'Setting up the renderer': 'Opening the door', 'Merging geometry': 'Putting everything in its place', 'Baking shade and light': 'Letting the light in', 'Mapping the paths': 'Finding where you can walk', 'Compiling shaders': 'Nearly there' };
function loadSay(t) { return LOAD_SAY[t] || t; }
function loadScreen(l) { if (!l) return; $('loadBoard').textContent = l.name; $('loadWhere').textContent = l.short; posterInto($('loadPic'), l.id); }
function applyLoc() {
  LAT = LOC.lat; LON = LOC.lon; TZ = LOC.tz; SEA_BEARING = LOC.bearing; ENV.doy = LOC.doy; ENV.hour = LOC.startHour; ENV.weather = LOC.weather;
  Object.assign(SITE, LOC.site); Object.assign(NAV, LOC.nav); Object.assign(PLAN, LOC.plan);
  document.title = LOC.title; $('brandTxt').textContent = LOC.brand; document.body.dataset.place = LOC.id;
}

let TIME_CHOICE = 'now';
function sitDown() {
  const st = LOC.seats().find(q => q.id === SEAT_CHOICE) || LOC.seats()[0]; closeSheets();
  if (st.spot) goSpot(st.spot, true); else sitAt(st.pose());
  ENV.sunset = null; ENV.rate = UNF.C ? UNF.C.rate : 0; ENV.sunMode = null;   // a place that unfolds goes on from there (18_unfold.js)
  const tp = Object.assign({ morning: LOC.morningHour || 7.5, afternoon: LOC.startHour, golden: SUNSET_H - 0.7, dusk: SUNSET_H + 0.35, night: 22.0 }, LOC.timeMap || {})[TIME_CHOICE]; if (tp !== undefined) ENV.hour = tp;
  uiTime(); uiPanel(); if (TIME_CHOICE === 'nye' && nyeStart({ stay: true })) return; toast('Take your time. Walk to stand up.');
}

