// ===================== 14 HEADSET VR (WebXR, e.g. the Quest browser) =====================
// Real head tracking at real scale. To move, point a hand or a controller and pinch (or pull the trigger):
// at the floor to step there, at a glowing ring to jump to that viewpoint, at the sky to go to the next viewpoint.
// Controllers also get a left-stick glide and right-stick turns in steps.
// The user is moved by offsetting the XR reference space, so `camera` keeps holding the head's world pose
// and everything else that reads camera.position (sound, steam, shadows) carries on unchanged.
const XR = { on: false, ok: false, blocked: false, session: null, base: null, space: null, yaw: 0, frame: null, pending: null, last: 0, fade: 1,
  aims: [], marks: [], rig: null, veil: null, si: 0, snapArmed: true, parked: false, patched: false, gv: null };
const XR_SCALE = 0.85;          // render a little under native resolution: the scenes are heavy and the Quest 3S is a phone chip
function xrInit() {
  const headset = /OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent), done = () => xrCard();
  if (!navigator.xr || !navigator.xr.isSessionSupported) { XR.blocked = headset; return done(); }
  navigator.xr.isSessionSupported('immersive-vr').then(ok => { XR.ok = !!ok; XR.blocked = !ok && headset; done(); }).catch(() => { XR.blocked = headset; done(); });
}
// the VR card: headset instructions when WebXR is there; an explanation when a headset browser has it blocked here
function xrCard() {
  const t = $('vrTitle'), l = $('vrSteps'); if (!t || !l) return;
  if (XR.ok) { t.textContent = 'Headset VR'; document.body.classList.add('xrok');
    l.innerHTML = '<li>Tap Start VR. You arrive where you are standing now, at real size.</li><li>Look and walk around naturally.</li><li>To move, point a hand at the floor and pinch your thumb and finger together. With controllers, point and pull the trigger.</li><li>Point at a glowing ring and pinch to jump to that viewpoint. Point at the sky and pinch to go to the next one.</li><li>Controllers: left stick to glide, right stick to turn in steps.</li><li>To leave, press the Meta button, or look at your palm and pinch.</li>'; }
  else if (XR.blocked) { t.textContent = 'Headset VR';
    l.innerHTML = '<li>This headset can do VR, but the page it is showing in has VR switched off, so it can only show a flat window here.</li><li>Open the page on its own, full size, rather than inside another page, and try again.</li>';
    document.body.classList.add('xrBlocked'); }
}
function xrPatchFrame() {
  // three r128 can't swap its reference space, so hand it ours: every pose asked for in the base space is answered in the offset one
  if (XR.patched || typeof XRFrame === 'undefined') return; XR.patched = true;
  const P = XRFrame.prototype, sw = s => (XR.space && s === XR.base) ? XR.space : s, gv = P.getViewerPose, gp = P.getPose, gj = P.getJointPose; XR.gv = gv;
  P.getViewerPose = function (s) { return gv.call(this, sw(s)); };
  if (gp) P.getPose = function (a, s) { return gp.call(this, a, sw(s)); };
  if (gj) P.getJointPose = function (j, s) { return gj.call(this, j, sw(s)); };
}
function xrBuildRig() {
  if (XR.rig) { XR.rig.visible = true; return; }
  const rig = new THREE.Group(); rig.name = 'xrRig'; scene.add(rig); XR.rig = rig;
  const lineM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false });
  const ringG = new THREE.RingGeometry(0.16, 0.22, 40); ringG.rotateX(-PI / 2);
  for (let i = 0; i < 2; i++) {
    const ctrl = renderer.xr.getController(i), hand = renderer.xr.getHand(i); rig.add(ctrl); rig.add(hand);
    const lg = new THREE.CylinderGeometry(0.003, 0.003, 1, 6); lg.rotateX(PI / 2); lg.translate(0, 0, -0.5);
    const line = new THREE.Mesh(lg, lineM.clone()); line.renderOrder = 998; ctrl.add(line);
    const ring = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: 0x9bd23c, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false })); ring.visible = false; ring.renderOrder = 997; rig.add(ring);
    const a = { ctrl, hand, line, ring, tgt: null }; XR.aims.push(a);
    ctrl.addEventListener('select', () => xrSelect(a));
  }
  // a ring and a soft column at every viewpoint
  const colG = new THREE.CylinderGeometry(0.3, 0.3, 1.8, 24, 1, true); colG.translate(0, 0.9, 0);
  const colM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 0.35 } },
    vertexShader: 'varying float vY; void main(){ vY = position.y / 1.8; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uA; varying float vY; void main(){ gl_FragColor = vec4(0.75, 0.92, 1.0, uA * (1.0 - vY) * (1.0 - vY)); }' });
  for (const s of SPOTS) { const g = new THREE.Group(), y = surfaceY(s.p[0], s.p[1]); g.position.set(s.p[0], y + 0.02, s.p[1]);
    const r = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.32, 48).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xcfefff, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }));
    const c = new THREE.Mesh(colG, colM.clone()); g.add(r); g.add(c); rig.add(g); XR.marks.push({ spot: s, g, ring: r, col: c, x: s.p[0], y, z: s.p[1], hi: 0 }); }
  // the black veil that hides each jump
  XR.veil = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 1, side: THREE.BackSide, depthTest: false, depthWrite: false }));
  XR.veil.renderOrder = 1000; rig.add(XR.veil);
}
async function xrStart() {
  $('vrIntro').style.display = 'none';
  let s; try { s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] }); }
  catch (e) { if (window.top !== window.self) { XR.ok = false; XR.blocked = true; xrCard(); } toast('VR could not start here (' + ((e && e.name) || 'error') + ').'); $('vrIntro').style.display = 'flex'; return; }
  if (MODE.cur !== 'walk') setMode('walk');
  if (SND && !SND.on) try { soundToggle(); } catch (e) { }
  xrPatchFrame(); xrBuildRig();
  renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); renderer.xr.setFramebufferScaleFactor(XR_SCALE);
  try { await renderer.xr.setSession(s); } catch (e) { console.warn(e); toast('VR could not start: ' + (e && e.message || e)); try { s.end(); } catch (er) { } return; }
  try { const L = s.renderState.baseLayer; if (L && 'fixedFoveation' in L) L.fixedFoveation = 1; } catch (e) { }
  XR.session = s; XR.base = renderer.xr.getReferenceSpace(); XR.space = null; XR.on = true; XR.fade = 1; XR.last = 0;
  const [yaw] = yawPitchOf(camera.quaternion); XR.pending = { x: camera.position.x, z: camera.position.z, yaw };
  XR.si = Math.max(0, SPOTS.findIndex(q => Math.hypot(q.p[0] - camera.position.x, q.p[1] - camera.position.z) < 0.8));
  s.addEventListener('end', xrEnd); document.body.classList.add('xrOn');
  renderer.setAnimationLoop(xrLoop);
}
function xrEnd() {
  XR.on = false; XR.space = null; XR.session = null; renderer.setAnimationLoop(null); document.body.classList.remove('xrOn'); if (XR.rig) XR.rig.visible = false;
  const [y, p] = yawPitchOf(camera.quaternion); WALK.yaw = y; WALK.pitch = clamp(p, -1.2, 1.2); WALK.x = camera.position.x; WALK.z = camera.position.z; WALK.seat = null; WALK.path = null;
  onResize(); LAST = 0; if (XR.parked) { XR.parked = false; requestAnimationFrame(frame); }
}
function xrLoop(t, frame) {
  const dt = Math.min(0.05, XR.last ? (t - XR.last) / 1000 : 0.016); XR.last = t; XR.frame = frame;
  if (XR.pending && frame) { const p = XR.gv.call(frame, XR.base); if (p) { xrPlace(XR.pending.x, XR.pending.z, XR.pending.yaw, p); XR.pending = null; } }
  renderer.xr.getCamera(camera);                      // camera ← the head's pose in the world
  try { step(dt); } catch (e) { if (!xrLoop.warned) { xrLoop.warned = true; console.warn('xr frame skipped:', e); } }
}
// put the head at (x, z) on the walking surface; yawW turns the user to face that way (undefined keeps the current turn)
function xrOffset(hb, yb, x, z, yawW, psiNow, floorY) {
  const psi = yawW === undefined ? psiNow : yawW - yb, c = Math.cos(psi), s = Math.sin(psi);
  const rx = c * hb.x + s * hb.z, rz = -s * hb.x + c * hb.z, W = { x: x - rx, y: floorY, z: z - rz };
  // world = Rψ·base + W  ⇔  the new origin sits at −R(−ψ)·W in base space, turned by −ψ
  const ci = Math.cos(-psi), si = Math.sin(-psi);
  return { psi, pos: { x: -(ci * W.x + si * W.z), y: -W.y, z: -(-si * W.x + ci * W.z), w: 1 }, rot: { x: 0, y: Math.sin(-psi / 2), z: 0, w: Math.cos(-psi / 2) } };
}
function xrPlace(x, z, yawW, pose) {
  const p = pose.transform.position, o = pose.transform.orientation, f = new THREE.Vector3(0, 0, -1).applyQuaternion(new THREE.Quaternion(o.x, o.y, o.z, o.w));
  const r = xrOffset(p, Math.atan2(-f.x, -f.z), x, z, yawW, XR.yaw, surfaceY(x, z)); XR.yaw = r.psi;
  XR.space = XR.base.getOffsetReferenceSpace(new XRRigidTransform(r.pos, r.rot));
}
function xrBasePose() { return XR.frame && XR.gv ? XR.gv.call(XR.frame, XR.base) : null; }
function xrJump(x, z, yawW) { const p = xrBasePose(); if (!p) return; xrPlace(x, z, yawW, p); XR.fade = Math.max(XR.fade, 0.85); }
function xrGoSpot(s) { if (!s) return; const [yw] = yawPitchOf(poseOf(s).q); XR.si = SPOTS.indexOf(s); xrJump(s.p[0], s.p[1], yw); }
function xrSelect(a) {
  const t = a.tgt; if (!t) return;
  if (t.spot) xrGoSpot(t.spot);
  else if (t.act) doAction(t.act);
  else if (t.ground) xrJump(t.ground.x, t.ground.z);
  else if (t.next && SPOTS.length) xrGoSpot(SPOTS[(XR.si + 1) % SPOTS.length]);
}
const _xo = new THREE.Vector3(), _xd = new THREE.Vector3();
function xrAim(a) {
  const c = a.ctrl; a.ring.visible = false;
  if (!c.visible) { a.line.visible = false; a.tgt = null; return; }
  c.updateMatrixWorld(); _xo.setFromMatrixPosition(c.matrixWorld); _xd.set(0, 0, -1).transformDirection(c.matrixWorld);
  let tgt = null, len = 4, best = 1e9;
  for (const m of XR.marks) {                                   // the viewpoint columns, judged by how close the ray passes
    const hx = _xd.x, hz = _xd.z, hh = hx * hx + hz * hz; if (hh < 1e-4) continue;
    const t = ((m.x - _xo.x) * hx + (m.z - _xo.z) * hz) / hh; if (t < 0.4 || t > 40) continue;
    const y = _xo.y + _xd.y * t, dx = _xo.x + hx * t - m.x, dz = _xo.z + hz * t - m.z, d = Math.hypot(dx, dz);
    if (y > m.y - 0.3 && y < m.y + 2.1 && d < 0.42 + t * 0.015 && d / t < best) { best = d / t; tgt = { spot: m.spot, m }; len = t; } }
  if (!tgt) { const pk = pickRay(_xo, _xd);
    if (pk.hit) { tgt = { act: pk.hit.act }; len = 2; }
    else if (pk.ground && pk.ground.t < 30 && navOK(pk.ground.x, pk.ground.z)) { tgt = { ground: pk.ground }; len = pk.ground.t; a.ring.visible = true; a.ring.position.set(pk.ground.x, surfaceY(pk.ground.x, pk.ground.z) + 0.03, pk.ground.z); }
    else if (_xd.y > 0.05) tgt = { next: true }; }
  a.tgt = tgt; a.line.visible = true; a.line.scale.set(1, 1, len); a.line.material.opacity = tgt ? 0.6 : 0.22;
}
function xrUpdate(dt) {
  const s = XR.session; if (!s) return;
  for (const src of s.inputSources) { const gp = src.gamepad; if (!gp || gp.axes.length < 4) continue; const ax = gp.axes[2], ay = gp.axes[3];
    if (src.handedness === 'left') { if (Math.abs(ax) > 0.15 || Math.abs(ay) > 0.15) xrGlide(ax, ay, dt); }
    else { if (Math.abs(ax) > 0.7 && XR.snapArmed) { xrTurn(-Math.sign(ax) * PI / 6); XR.snapArmed = false; } if (Math.abs(ax) < 0.3) XR.snapArmed = true; } }
  // tracked hands: a small pale ball on every joint so you can see them
  const jm = XR.jointM || (XR.jointM = new THREE.MeshBasicMaterial({ color: 0xf0e2d4, transparent: true, opacity: 0.65, toneMapped: false })), jg = XR.jointG || (XR.jointG = new THREE.SphereGeometry(1, 8, 6));
  for (const a of XR.aims) { const J = a.hand.joints; if (!J) continue; for (const k in J) { const j = J[k]; if (!j.userData.ball) { const b = new THREE.Mesh(jg, jm); b.renderOrder = 996; j.add(b); j.userData.ball = b; } j.userData.ball.scale.setScalar(j.jointRadius || 0.008); } }
  for (const m of XR.marks) m.hi = 0;
  for (const a of XR.aims) { xrAim(a); if (a.tgt && a.tgt.m) a.tgt.m.hi = 1; }
  for (const m of XR.marks) { const near = Math.hypot(m.x - camera.position.x, m.z - camera.position.z) < 0.7, k = m.hi ? 1 : 0;
    m.g.visible = !near; m.ring.material.opacity = 0.55 + 0.4 * k; m.ring.scale.setScalar(1 + 0.25 * k); m.col.material.uniforms.uA.value = 0.4 + 0.35 * k; }
  XR.fade = Math.max(0, XR.fade - dt * 3.5); XR.veil.visible = XR.fade > 0.01; XR.veil.material.opacity = XR.fade; XR.veil.position.copy(camera.position);
}
function xrGlide(ax, ay, dt) {
  const p = xrBasePose(); if (!p) return; const [yaw] = yawPitchOf(camera.quaternion), fx = -Math.sin(yaw), fz = -Math.cos(yaw), sp = 1.5 * dt;
  const nx = camera.position.x + (fx * -ay + -fz * ax) * sp, nz = camera.position.z + (fz * -ay + fx * ax) * sp;
  if (navOK(nx, nz)) xrPlace(nx, nz, undefined, p);
}
function xrTurn(d) { const p = xrBasePose(); if (!p) return; const [yaw] = yawPitchOf(camera.quaternion); xrPlace(camera.position.x, camera.position.z, yaw + d, p); }
