// ===================== 14 HEADSET VR (WebXR, e.g. the Quest browser) =====================
// Real head tracking at real scale. To move, point a hand or a controller and pinch (or pull the trigger):
// at the floor to step there, or at a glowing ring to jump to that viewpoint (a pinch at nothing does nothing, v126).
// Everything works with hands alone. Controllers also get a left-stick glide and right-stick turns in steps. The control panel (14_xr_panel) does the rest.
// The user is moved by offsetting the XR reference space, so `camera` keeps holding the head's world pose
// and everything else that reads camera.position (sound, steam, shadows) carries on unchanged.
//
// Height: Ollie watches sitting down. Matching his real floor to the virtual floor put his eyes wherever his own chair
// put them (a sofa: ~1.10 m), so tables sat at chest height. Now every seat places the eyes at that seat's eye height
// (seat cushion + ~0.78 m, set per seat in each place), and standing viewpoints lift a seated viewer to standing eye
// height. `XR.lift` is the vertical offset between his real floor and the virtual surface; it is worked out on each jump
// and kept for turns and glides. Settings: posture (auto/sitting/standing) and a ±cm nudge, both remembered.
const XR = { on: false, ok: false, blocked: false, session: null, base: null, space: null, yaw: 0, frame: null, pending: null, last: 0, fade: 1,
  aims: [], marks: [], rig: null, veil: null, si: 0, snapArmed: true, parked: false, patched: false, gv: null,
  lift: 0, cur: null, posture: 'auto', hAdj: 0, fov: 0.25, fovFloor: 0, ft: 0, fSlow: 0, fFast: 0, fDownT: -1e9, loading: null, t: 0 };
const XR_SCALE = 1.0;           // the headset's recommended resolution: below it everything, water most of all, goes soft
const XR_STAND = 1.61;          // standing eye height for a 1.73 m viewer
try { XR.posture = localStorage.getItem('xr-posture') || 'auto'; XR.hAdj = +(localStorage.getItem('xr-hadj') || 0) || 0; } catch (e) { }
function xrInit() {
  const headset = /OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent), done = () => xrCard();
  if (!navigator.xr || !navigator.xr.isSessionSupported) { XR.blocked = headset; return done(); }
  navigator.xr.isSessionSupported('immersive-vr').then(ok => { XR.ok = !!ok; XR.blocked = !ok && headset; done(); }).catch(() => { XR.blocked = headset; done(); });
}
// the VR card (v126: hands only): headset instructions when WebXR is there, an explanation when a headset browser has it blocked
// here, and phone-in-a-viewer instructions otherwise
const VR_ART = {
  touch: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect class="a" x="8" y="8" width="38" height="24" rx="8"/><path d="M30 24v19l-5-4c-3-2-6 1-4 4l9 12c1 2 3 3 5 3h8c5 0 8-3 8-8V40c0-4-5-5-6-1 0-5-6-5-6-1 0-4-5-4-5 0V24c0-4-4-4-4 0z"/></svg>',
  pinch: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle class="f" cx="24" cy="24" r="4"/><path class="a" d="M20 20 6 8" stroke-dasharray="3 5"/><path d="M25 29c-2 6-1 12 3 17M29 24c6-5 13-6 17-2l8 9M28 46c4 6 9 9 16 10M38 32c5-1 8 1 10 4M36 39c5 0 7 2 8 4"/></svg>',
  menu: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M22 58V42c-6-3-8-9-8-15v-7c0-4 5-4 5 0v7M19 22v-9c0-4 6-4 6 0v10M25 22V10c0-4 6-4 6 0v12M31 22v-9c0-4 6-4 6 0v18l5-6c3-3 7 0 5 4l-6 11c-1 2-2 3-4 4v14"/><circle class="a" cx="29.5" cy="50" r="7"/><path class="a" d="M26.5 48.5h6M26.5 51.5h6"/></svg>',
  look: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 32s10-16 26-16 26 16 26 16-10 16-26 16S6 32 6 32z"/><circle class="a" cx="32" cy="32" r="7"/></svg>',
  phone: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="8" y="18" width="48" height="28" rx="6"/><path class="a" d="M32 18v28"/></svg>' };
function xrCard() {
  const t = $('vrTitle'), l = $('vrSteps'), d = $('vrLead'), go = $('vrGo'); if (!t || !l) return;
  const step = ([a, h, p]) => `<li>${VR_ART[a]}<div><b>${h}</b>${p}</div></li>`;
  if (XR.ok) { document.body.classList.add('xrok'); $('vrBtnT').textContent = 'Enter VR'; t.textContent = 'All you need is your hands'; d.textContent = 'Sit down, put any controllers aside and go in. The first time, a short hand lesson starts by itself.';
    l.innerHTML = [['touch', 'Touch the menu', 'Press its buttons with a fingertip, like a tablet floating in front of you.'], ['pinch', 'Point and pinch', 'Aim at the floor or a glowing ring, then tap thumb and finger together to go there.'], ['menu', 'Bring the menu back', 'Press the round Menu button in front of you, or the one on the back of your left wrist.']].map(step).join(''); }
  else if (XR.blocked) { t.textContent = 'VR is switched off on this page'; d.textContent = 'Your headset can do it, but the page this is showing in only allows a flat window. Open Places on its own, full size, and try again.'; l.innerHTML = '';
    document.body.classList.add('xrBlocked'); }
  else { t.textContent = 'VR with your phone'; d.textContent = 'For a viewer you slide your phone into.'; go.textContent = 'Start'; $('vrSunset').textContent = 'Start at sunset';
    l.innerHTML = [['phone', 'Put the phone in', 'Press Start, then slide it in with the screen facing the lenses.'], ['look', 'Look to move', 'Look around freely. Look at one spot on the ground for two seconds to walk there.'], ['touch', 'To leave', 'Tap the × in the corner, or use your phone’s back gesture.']].map(step).join(''); }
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
  if (XR.rig) { XR.rig.visible = true; if (!XR.rig.parent) scene.add(XR.rig); return; }
  const rig = new THREE.Group(); rig.name = 'xrRig'; scene.add(rig); XR.rig = rig;
  const lineM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false });
  const ringG = new THREE.RingGeometry(0.16, 0.22, 40); ringG.rotateX(-PI / 2);
  for (let i = 0; i < 2; i++) {
    const ctrl = renderer.xr.getController(i), hand = renderer.xr.getHand(i); rig.add(ctrl); rig.add(hand);
    const lg = new THREE.CylinderGeometry(0.003, 0.003, 1, 6); lg.rotateX(PI / 2); lg.translate(0, 0, -0.5);
    const line = new THREE.Mesh(lg, lineM.clone()); line.renderOrder = 1002; ctrl.add(line);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.006, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, depthWrite: false, toneMapped: false }));
    dot.renderOrder = 1003; dot.visible = false; rig.add(dot);
    const ring = new THREE.Mesh(ringG, new THREE.MeshBasicMaterial({ color: 0xffb866, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false })); ring.visible = false; ring.renderOrder = 997; rig.add(ring);
    const a = { ctrl, hand, line, ring, dot, tgt: null, handed: i ? 'right' : 'left', isHand: false };
    XR.aims.push(a);
    ctrl.addEventListener('connected', e => { if (e.data) { a.handed = e.data.handedness || a.handed; a.isHand = !!e.data.hand; } });
    // tapping thumb and finger together drags the aim off a little: a pinch counts for what the hand pointed at when it began
    ctrl.addEventListener('selectstart', () => { a.down = a.tgt; handsSelStart(a); }); ctrl.addEventListener('selectend', () => handsSelEnd(a));
    ctrl.addEventListener('select', () => xrSelect(a));
  }
  xhBuild(rig);
  xrBuildMarks();
  // the black veil that hides each jump (and the place while it loads)
  XR.veil = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 1, side: THREE.BackSide, depthTest: false, depthWrite: false }));
  XR.veil.renderOrder = 1000; rig.add(XR.veil);
  if (typeof xrUiInit === 'function') xrUiInit(); xlRig();
  // compile the rig's own shaders now, inside the tap, rather than on the first frames in VR (and the hand-joint balls'
  // the first time a hand shows up mid-session)
  XR.jointM = XR.jointM || new THREE.MeshBasicMaterial({ color: 0xf0e2d4, transparent: true, opacity: 0.65, toneMapped: false }); XR.jointG = XR.jointG || new THREE.SphereGeometry(1, 8, 6);
  const probe = new THREE.Mesh(XR.jointG, XR.jointM); rig.add(probe);
  try { const objs = []; rig.traverse(o => { if (o.material) objs.push(o); }); compileOnly(objs, camera); } catch (e) { } finally { rig.remove(probe); }
}
function xrMarkMode(v) { if (v) { XR.markMode = v; try { localStorage.setItem('xr-marks', v); } catch (e) { } } if (!XR.markMode) { try { XR.markMode = localStorage.getItem('xr-marks') || 'faint'; } catch (e) { XR.markMode = 'faint'; } } return XR.markMode; }
// a ring and a soft column at every viewpoint (rebuilt when the place changes)
function xrBuildMarks() {
  for (const m of XR.marks) { XR.rig.remove(m.g); m.ring.geometry.dispose(); m.ring.material.dispose(); m.col.material.dispose(); }
  XR.marks.length = 0;
  const colG = XR.colG || (XR.colG = new THREE.CylinderGeometry(0.3, 0.3, 1.8, 24, 1, true).translate(0, 0.9, 0));
  const colM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 0.35 } },
    vertexShader: 'varying float vY; void main(){ vY = position.y / 1.8; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uA; varying float vY; void main(){ gl_FragColor = vec4(0.75, 0.92, 1.0, uA * (1.0 - vY) * (1.0 - vY)); }' });
  for (const s of SPOTS) { const g = new THREE.Group(), y = surfaceY(s.p[0], s.p[1]); g.position.set(s.p[0], y + 0.02, s.p[1]);
    const r = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.32, 48).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xcfefff, transparent: true, opacity: 0.7, depthWrite: false, toneMapped: false }));
    const c = new THREE.Mesh(colG, colM.clone()); g.add(r); g.add(c); XR.rig.add(g); XR.marks.push({ spot: s, g, ring: r, col: c, x: s.p[0], y, z: s.p[1], hi: 0 }); }
  colM.dispose();
}
async function xrStart() {
  sndUnlock();                                    // must happen inside the tap, before the first await
  $('vrIntro').style.display = 'none';
  let s; try { s = await navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local-floor', 'hand-tracking'] }); }
  catch (e) { if (window.top !== window.self) { XR.ok = false; XR.blocked = true; xrCard(); } toast('VR could not start here (' + ((e && e.name) || 'error') + ').'); $('vrIntro').style.display = 'flex'; return; }
  // already sitting somewhere in the flat view (a seat spot, or one of the place's other seats): keep that seat's eye height
  const seatSpot = WALK.seat ? (SPOTS.find(q => q.seat && Math.hypot(q.p[0] - WALK.x, q.p[1] - WALK.z) < 0.6) || xrSeatSpots().find(q => Math.hypot(q.p[0] - WALK.x, q.p[1] - WALK.z) < 0.3) || { id: 'here', p: [WALK.x, WALK.z], y: WALK.y, seat: true }) : null;
  if (MODE.cur !== 'walk') setMode('walk');
  if (SND && !SND.on && sndWanted()) try { soundToggle(); } catch (e) { }
  xrPatchFrame(); xrBuildRig();
  renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); renderer.xr.setFramebufferScaleFactor(XR_SCALE);
  try { await renderer.xr.setSession(s); } catch (e) { console.warn(e); toast('VR could not start: ' + (e && e.message || e)); try { s.end(); } catch (er) { } return; }
  xrPicApply();
  XR.fov = Math.min(0.25, XR.fovMax); XR.fovFloor = 0; xrSetFov(XR.fov); xrFrameRate(s);
  XR.session = s; XR.base = renderer.xr.getReferenceSpace(); XR.space = null; XR.on = true; XR.fade = 1; XR.last = 0; XR.t = 0;
  const [yaw] = yawPitchOf(camera.quaternion), sp = seatSpot || SPOTS.find(q => Math.hypot(q.p[0] - camera.position.x, q.p[1] - camera.position.z) < 0.5) || null;
  // arrive facing the way the seat or viewpoint faces (the flat view may have been dragged anywhere)
  XR.pending = { x: sp ? sp.p[0] : camera.position.x, z: sp ? sp.p[1] : camera.position.z, yaw: sp && sp.look ? yawPitchOf(poseOf(sp).q)[0] : yaw, spot: sp };
  XR.si = Math.max(0, sp ? SPOTS.indexOf(sp) : 0);
  XR.resI = 1; XR.scale = XR_SCALE; XR.resFail = false; XR.cpuS = 0; XR.settle = { n: 0, t: 0 }; XR.fadeTo = 0; xrResArrive();
  xlSession(s); XUI.lesson = 0; XUI.far = false; try { localStorage.setItem('vr-card', '1'); } catch (e) { }
  if (!xuiLessonSeen() && !(typeof QA_STATE !== 'undefined' && /[?&]qa/.test(location.search))) xuiLessonStart();
  s.addEventListener('end', xrEnd); document.body.classList.add('xrOn');
  renderer.setAnimationLoop(xrLoop);
}
function xrEnd() { shadowLite(0);
  renderer.shadowMap.autoUpdate = true;
  xlOff(); XR.on = false; XR.space = null; XR.session = null; XR.loading = null; XR.settle = null; XR.fadeTo = 0; XR.resI = 1; XR.scale = XR_SCALE; renderer.setAnimationLoop(null); document.body.classList.remove('xrOn'); if (XR.rig) XR.rig.visible = false;
  // after a place was changed inside the headset the page's own menus still describe the old place: reload into the new one
  if (typeof SW !== 'undefined' && SW.switched) { try { history.replaceState(null, '', '#' + LOC.id); } catch (e) { } location.reload(); return; }
  const [y, p] = yawPitchOf(camera.quaternion); WALK.yaw = y; WALK.pitch = clamp(p, -1.2, 1.2); WALK.x = camera.position.x; WALK.z = camera.position.z; WALK.seat = null; WALK.path = null;
  onResize(); LAST = 0; if (XR.parked) { XR.parked = false; requestAnimationFrame(frame); }
}
// The Quest 3 and 3S browsers now run WebXR at 90 Hz unless the page asks otherwise: 11.1 ms a frame. Places asks for
// 72 Hz (13.9 ms), the headset's classic rate and plenty for sitting and looking: a quarter more time for every frame,
// and fewer missed frames, which are what show as black at the edges of the view when you turn your head (v42).
const XR_HZ = 72;
function xrFrameRate(s) {
  try { const R = s.supportedFrameRates ? [...s.supportedFrameRates] : []; if (!s.updateTargetFrameRate || !R.length) return;
    const want = R.filter(r => r >= XR_HZ - 1).sort((a, b) => a - b)[0]; if (want && Math.abs((s.frameRate || 0) - want) > 0.5) s.updateTargetFrameRate(want).catch(() => { }); } catch (e) { }
}
// frame timing for the panel's Settings tab: frames per second and the share that came late (a late frame is one the
// headset had to fill with the previous picture)
function xrStats(dt) {
  const S = XR.st || (XR.st = { n: 0, late: 0, acc: 0, fps: 0, latePct: 0, worst: 0, w: 0 }), tgt = 1 / ((XR.session && XR.session.frameRate) || XR_HZ);
  S.n++; S.acc += dt; if (dt > tgt * 1.5) S.late++; S.w = Math.max(S.w, dt);
  if (S.acc >= 1) { S.fps = S.n / S.acc; S.latePct = 100 * S.late / S.n; S.worst = S.w; S.n = 0; S.late = 0; S.acc = 0; S.w = 0; S.ready = true; }
}
// v81b: the headset's cheap shadow filter (03): k 1 = 4-read PCF, 2 = none (cost map), 0 = the normal filter
function shadowLite(k) { const sh = sunLight && sunLight.shadow; if (!sh) return; const r = sh.radius % 100; sh.radius = r + 100 * (k | 0); }
function xrSetFov(v) { try { const L = XR.session ? XR.session.renderState.baseLayer : renderer.xr.getSession && renderer.xr.getSession() && renderer.xr.getSession().renderState.baseLayer; if (L && 'fixedFoveation' in L) L.fixedFoveation = v; } catch (e) { } }
// Dynamic foveation: render the edges of the lenses at lower resolution only when the frame rate needs it. Fixed level 1
// (the old setting) made the periphery visibly blocky, worst on glittering water.
function xrFoveate(dt) {
  if (dt <= 0 || dt > 0.2 || XR.loading || XC) return; const tgt = 1 / ((XR.session && XR.session.frameRate) || 72);
  XR.ft = XR.ft ? XR.ft * 0.94 + dt * 0.06 : tgt;
  if (XR.ft > tgt * 1.16) { XR.fSlow += dt; XR.fFast = 0; } else if (XR.ft < tgt * 1.04) { XR.fFast += dt; XR.fSlow = 0; } else { XR.fSlow = Math.max(0, XR.fSlow - dt); XR.fFast = 0; }
  // capped at 0.5 (v56; it was 0.75): the higher levels render the lens edges so coarsely that skies and water show square
  // blocks, and the sky (where it shows most) is now much cheaper to draw. XR.fovMax is the panel's Edge detail setting.
  const fm = XR.fovMax === undefined ? 0.5 : XR.fovMax;
  if (XR.fSlow > 0.7 && XR.fov < fm) { if (XR.t - XR.fDownT < 12) XR.fovFloor = Math.min(fm, XR.fov + 0.25); XR.fov = Math.min(fm, XR.fov + 0.25); XR.fSlow = 0; xrSetFov(XR.fov); }
  else if (XR.fFast > 6 && XR.fov > XR.fovFloor && !(XR.resI > 1)) { XR.fov = Math.max(XR.fovFloor, XR.fov - 0.25); XR.fFast = 0; XR.fDownT = XR.t; xrSetFov(XR.fov); }
}
// v79: the main thread's share of each frame (XR.cpu, smoothed XR.cpuS) tells a slow GPU from slow JavaScript: the
// resolution only drops when the GPU is the limit (xrResTick), and the lab log keeps both
function xrLoop(t, frame) { const c0 = performance.now(); try { xrLoopBody(t, frame); } finally { const c = (performance.now() - c0) / 1000; XR.cpu = c; XR.cpuS = XR.cpuS ? XR.cpuS * 0.94 + c * 0.06 : c; } }
// ---------- dynamic resolution (v79) ----------
// The headset's own resolution (scale 1) is kept whenever the frame rate allows. When frames stay slow with the lens edges
// already at their coarsest (foveation) and the main thread is not the limit, the eyes' buffers step down; after 8 s of
// headroom they step back up (a step up that is slow again within 15 s becomes this place's floor). The level is remembered
// per place, so a heavy place starts where it settled last time. three r128 reads the session's baseLayer every frame, so a
// new XRWebGLLayer takes over on the next frame.
const XR_RES = [1.2, 1.0, 0.86, 0.74, 0.64];
// v81, Picture (panel Settings): 'sharp' (default) never drops below the headset's own resolution (1.0) and keeps the lens
// edges mild (foveation at most 0.25); with headroom it tries 1.2 (supersampled) and backs off if that runs late. 'smooth'
// is v79's behaviour: down to 0.64 and foveation 0.5 to chase the frame rate. v79-v80 ran every heavy place at 0.64 with
// foveation 0.5 and still missed 72 Hz (Maldives 38, Capri 35, Santorini 32 fps): Ollie's "pixelated binoculars".
const XR_PIC = { sharp: { lo: 0, hi: 1, fov: 0.25 }, smooth: { lo: 1, hi: 4, fov: 0.5 } };
function xrPic() { try { return localStorage.getItem('xr-pic') === 'smooth' ? 'smooth' : 'sharp'; } catch (e) { return 'sharp'; } }
function xrPicApply(set) {
  if (set) try { localStorage.setItem('xr-pic', set); } catch (e) { }
  const P = XR_PIC[xrPic()]; XR.fovMax = P.fov; XR.resLo = P.lo; XR.resHi = P.hi;
  if (XR.fov > XR.fovMax) { XR.fov = XR.fovMax; XR.fovFloor = Math.min(XR.fovFloor || 0, XR.fovMax); xrSetFov(XR.fov); }
  if (set && XR.session) { XR.resFloor = 0; const i = clamp(XR.resI === undefined ? 1 : XR.resI, P.lo, P.hi); xrResSet(set === 'sharp' ? 1 : i); }
}
function xrResMem(id, i) { try { const key = 'xr-res2-' + xrPic(), m = JSON.parse(localStorage.getItem(key) || '{}'); if (i === undefined) return m[id] === undefined ? 1 : m[id] | 0; m[id] = i; localStorage.setItem(key, JSON.stringify(m)); } catch (e) { return 1; } }
function xrResSet(i, keep) {
  const s = XR.session; i = clamp(i | 0, 0, XR_RES.length - 1); if (!s || typeof XRWebGLLayer === 'undefined') return false;
  if (i === XR.resI && XR.scale) return true;
  try { const gl = renderer.getContext(), a = gl.getContextAttributes();
    const L = new XRWebGLLayer(s, gl, { antialias: a.antialias, alpha: a.alpha, depth: a.depth, stencil: a.stencil, framebufferScaleFactor: XR_RES[i] });
    if ('fixedFoveation' in L) L.fixedFoveation = XR.fov || 0;
    s.updateRenderState({ baseLayer: L }); XR.resI = i; XR.scale = XR_RES[i]; XR.resT = XR.t;
    if (!keep && LOC && LOC.id) xrResMem(LOC.id, i); return true;
  } catch (e) { console.warn('resolution', e); XR.resFail = true; return false; }
}
function xrResTick(dt) {
  if (!XR.session || XR.loading || XR.settle || XR.resFail || XC || dt <= 0 || dt > 0.2 || (window.__rdPerf && window.__rdPerf.run)) return;   // not during the Performance test
  const tgt = 1 / ((XR.session && XR.session.frameRate) || XR_HZ), fm = XR.fovMax === undefined ? 0.5 : XR.fovMax, ft = XR.ft || tgt, ri = XR.resI === undefined ? 1 : XR.resI, lo = XR.resLo || 0, hi = XR.resHi === undefined ? 1 : XR.resHi;
  XR.rSlow = ft > tgt * 1.16 ? (XR.rSlow || 0) + dt : 0; XR.rFast = ft < tgt * 1.03 ? (XR.rFast || 0) + dt : 0;
  const since = XR.t - (XR.resT === undefined ? -99 : XR.resT), gpuBound = (XR.cpuS || 0) < ft * 0.7;
  if (XR.rSlow > 1.5 && since > 4 && (XR.fov || 0) >= fm && gpuBound && ri < hi) {
    if (XR.t - (XR.resUpT === undefined ? -99 : XR.resUpT) < 15) XR.resFloor = ri + 1;
    xrResSet(ri + 1); XR.rSlow = 0; }
  else if (XR.rFast > 8 && since > 8 && ri > Math.max(lo, XR.resFloor | 0)) { xrResSet(ri - 1); XR.rFast = 0; XR.resUpT = XR.t; }
}
// a place's remembered level, on arrival (session start or a change of place inside the headset)
function xrResArrive() { XR.resFloor = XR.resLo || 0; XR.rSlow = 0; XR.rFast = 0; XR.resUpT = undefined; const i = clamp(LOC && LOC.id ? xrResMem(LOC.id) : 1, XR.resLo || 0, XR.resHi === undefined ? 1 : XR.resHi); if (i !== XR.resI) xrResSet(i, true); }
function xrLoopBody(t, frame) {
  const raw = XR.last ? (t - XR.last) / 1000 : 0.016, dt = clamp(raw, 0, 0.05); XR.last = t; XR.frame = frame; XR.t += dt;
  if (raw > 0 && raw < 2) { xrStats(raw); if (XC) xrCostTick(raw); }
  // after arriving (session start or a place change) the veil stays shut until the frames run steadily (or 3 s), so the
  // first heavy frames (shadow and sky maps, textures reaching the GPU) never show as judder; then it opens over half a second
  if (XR.settle && !XR.loading) { const S = XR.settle, tg = 1 / ((XR.session && XR.session.frameRate) || XR_HZ); S.t += raw; S.n = raw < tg * 1.5 ? S.n + 1 : 0;
    if (S.n >= 20 || S.t > 3) { XR.settle = null; XR.fadeIn = 1.8; } }
  if (XR.loading) { renderer.xr.getCamera(camera); if (typeof xrLoadingFrame === 'function') xrLoadingFrame(dt); return; }
  if (XR.pending && frame) { const p = XR.gv.call(frame, XR.base); if (p) { const P = XR.pending; XR.pending = null; xrJumpTo(P.x, P.z, P.yaw, P.spot, p); } }
  renderer.xr.getCamera(camera);                      // camera ← the head's pose in the world
  xrFoveate(dt); xrResTick(dt);
  // the sun's shadow map is redrawn every other frame (36 times a second): the sun barely moves, and the full-scene
  // shadow pass is one of the costliest parts of a frame
  XR.fc = (XR.fc || 0) + 1; renderer.shadowMap.autoUpdate = false; if (XR.fc % 2 === 0 || XR.fc < 4) renderer.shadowMap.needsUpdate = true;
  shadowLite(XC && XC.shOff ? 2 : 1);
  try { step(dt); } catch (e) { if (!xrLoop.warned) { xrLoop.warned = true; console.warn('xr frame skipped:', e); } }
  // the headset's depth buffer precision, read once from its own framebuffer (16-bit makes faces a few mm apart fight at a few
  // metres; 24-bit is fine down to a fraction of a mm). Shown on the panel's Settings tab next to Smoothness (v58)
  if (XR.fc === 24 && XR.depthBits === undefined) { try { renderer.setRenderTarget(null); const gl = renderer.getContext(); XR.depthBits = gl.getParameter(gl.DEPTH_BITS) | 0; } catch (e) { XR.depthBits = 0; } }
}
// put the head at (x, z) on the walking surface; yawW turns the user to face that way (undefined keeps the current turn)
function xrOffset(hb, yb, x, z, yawW, psiNow, floorY) {
  const psi = yawW === undefined ? psiNow : yawW - yb, c = Math.cos(psi), s = Math.sin(psi);
  const rx = c * hb.x + s * hb.z, rz = -s * hb.x + c * hb.z, W = { x: x - rx, y: floorY, z: z - rz };
  // world = Rψ·base + W  ⇔  the new origin sits at −R(−ψ)·W in base space, turned by −ψ
  const ci = Math.cos(-psi), si = Math.sin(-psi);
  return { psi, W, pos: { x: -(ci * W.x + si * W.z), y: -W.y, z: -(-si * W.x + ci * W.z), w: 1 }, rot: { x: 0, y: Math.sin(-psi / 2), z: 0, w: Math.cos(-psi / 2) } };
}
function xrPlace(x, z, yawW, pose) {
  const p = pose.transform.position, o = pose.transform.orientation, f = new THREE.Vector3(0, 0, -1).applyQuaternion(new THREE.Quaternion(o.x, o.y, o.z, o.w));
  const r = xrOffset(p, Math.atan2(-f.x, -f.z), x, z, yawW, XR.yaw, surfaceY(x, z) + XR.lift); XR.yaw = r.psi; XR.W = r.W;
  XR.space = XR.base.getOffsetReferenceSpace(new XRRigidTransform(r.pos, r.rot));
}
function xrSeatedNow(headY) { return XR.posture === 'sit' || (XR.posture === 'auto' && headY < 1.32); }
// work out the height offset for arriving at (x, z): a seat puts the eyes at its own eye height, anywhere else at standing height
function xrLiftFor(x, z, spot, headY) {
  if (spot && spot.seat && spot.y !== undefined) return spot.y + XR.hAdj / 100 - headY - surfaceY(x, z);
  if (xrSeatedNow(headY)) return XR_STAND + XR.hAdj / 100 - headY;
  return XR.hAdj / 100;
}
function xrBasePose() { return XR.frame && XR.gv ? XR.gv.call(XR.frame, XR.base) : null; }
function xrJumpTo(x, z, yawW, spot, pose) {
  const p = pose || xrBasePose(); if (!p) return; xlOff();   // a locked room (14_xr_lock) lets go when you choose to be somewhere else
  XR.cur = spot || null; XR.lift = xrLiftFor(x, z, spot, p.transform.position.y); xrPlace(x, z, yawW, p); XR.fade = Math.max(XR.fade, 0.85);
  if (typeof xrUiPlace === 'function') xrUiPlace(true);
}
function xrJump(x, z, yawW) { xrJumpTo(x, z, yawW, null); }
function xrGoSpot(s, pose) { if (!s) return; const ps = poseOf(s), [yw] = yawPitchOf(ps.q), i = SPOTS.indexOf(s); if (i >= 0) XR.si = i; xrJumpTo(s.p[0], s.p[1], yw, s, pose); }
// the place's seats that aren't viewpoints of their own (the corner table, a bench, the other armchair), as spot-like objects
function xrSeatSpots() { const out = []; try { for (const st of (LOC.seats ? LOC.seats() : [])) { if (st.spot) continue; const q = st.pose(); out.push({ id: 'seat:' + st.id, name: st.label, p: q.p, y: q.y, look: q.look, walk: q.walk, seat: true }); } } catch (e) { } return out; }
// re-measure the head and put the eyes back where this viewpoint wants them (after sitting down or standing up)
function xrRecentre() { const p = xrBasePose(); if (!p) return; if (XL.on) { xlStart(); return; } const [yaw] = yawPitchOf(camera.quaternion);
  if (XR.cur && XR.cur.look) xrGoSpot(XR.cur, p); else xrJumpTo(XR.cur ? XR.cur.p[0] : camera.position.x, XR.cur ? XR.cur.p[1] : camera.position.z, yaw, XR.cur, p); }
function xrNudge(cm) { XR.hAdj = clamp(XR.hAdj + cm, -30, 30); XR.lift += cm / 100; const p = xrBasePose(); if (p && !XL.on) xrPlace(camera.position.x, camera.position.z, undefined, p); try { localStorage.setItem('xr-hadj', String(XR.hAdj)); } catch (e) { } }
function xrSetPosture(v) { XR.posture = v; try { localStorage.setItem('xr-posture', v); } catch (e) { } xrRecentre(); }
function xrSelect(a) {
  sndUnlock();                                    // a pinch is a user activation: wake the audio if the browser held it back
  if (XR.loading) return; const t = a.down || a.tgt; a.down = null;
  if (handsTook(a)) return;      // this pinch picked something up
  if (!t) { xlPinch(); return; }
  if (t.ui) { if (typeof xrUiSelect === 'function') xrUiSelect(t.ui); return; }
  if (xlPinch()) return; if (XL.on && !t.act) return;
  if (t.spot) xrGoSpot(t.spot);
  else if (t.act) doAction(t.act);
  else if (t.ground) xrJump(t.ground.x, t.ground.z);
}
const _xo = new THREE.Vector3(), _xd = new THREE.Vector3();
function xrAim(a) {
  const c = a.ctrl; a.ring.visible = false; a.dot.visible = false;
  if (!c.visible) { a.line.visible = false; a.tgt = null; return; }
  c.updateMatrixWorld(); _xo.setFromMatrixPosition(c.matrixWorld); _xd.set(0, 0, -1).transformDirection(c.matrixWorld);
  let tgt = null, len = 4, best = 1e9;
  // the control panel first: it sits in front of everything else
  const ui = typeof xrUiRay === 'function' ? xrUiRay(_xo, _xd, a) : null;
  if (ui) { a.tgt = { ui }; a.line.visible = true; a.line.scale.set(1, 1, ui.d); a.line.material.opacity = 0.75; a.dot.visible = true; a.dot.position.copy(_xo).addScaledVector(_xd, ui.d); return; }
  // a hand that is poking the panel, or held close to it, doesn't also aim at the world
  if (a.near || a.busy) { a.line.visible = false; a.tgt = null; return; }
  if (!XL.on) for (const m of XR.marks) {                       // the viewpoint columns, judged by how close the ray passes
    const hx = _xd.x, hz = _xd.z, hh = hx * hx + hz * hz; if (hh < 1e-4) continue;
    const t = ((m.x - _xo.x) * hx + (m.z - _xo.z) * hz) / hh; if (t < 0.4 || t > 40) continue;
    const y = _xo.y + _xd.y * t, dx = _xo.x + hx * t - m.x, dz = _xo.z + hz * t - m.z, d = Math.hypot(dx, dz);
    if (y > m.y - 0.3 && y < m.y + 2.1 && d < 0.42 + t * 0.015 && d / t < best) { best = d / t; tgt = { spot: m.spot, m }; len = t; } }
  { const T = tgt && HD.on ? pickRay(_xo, _xd) : null; if (T && T.hit && /^h:/.test(T.hit.act)) { tgt = { act: T.hit.act }; len = 2; } }      // a glass in front of a viewpoint's column wins
  if (!tgt) { const pk = pickRay(_xo, _xd);
    if (pk.hit) { tgt = { act: pk.hit.act }; len = 2; }
    else if (XL.on) { } else if (pk.ground && pk.ground.t < 30 && navOK(pk.ground.x, pk.ground.z)) { tgt = { ground: pk.ground }; len = pk.ground.t; a.ring.visible = true; a.ring.position.set(pk.ground.x, surfaceY(pk.ground.x, pk.ground.z) + 0.03, pk.ground.z); } }
  a.tgt = tgt; a.line.visible = true; a.line.scale.set(1, 1, len); a.line.material.opacity = tgt ? 0.6 : 0.22;
}
function xrUpdate(dt) {
  const s = XR.session; if (!s) return; xlTick(dt);
  for (const src of s.inputSources) { const gp = src.gamepad; if (!gp || gp.axes.length < 4) continue; const ax = gp.axes[2], ay = gp.axes[3];
    if (src.handedness === 'left') { if (Math.abs(ax) > 0.15 || Math.abs(ay) > 0.15) xrGlide(ax, ay, dt); }
    else { if (Math.abs(ax) > 0.7 && XR.snapArmed) { xrTurn(-Math.sign(ax) * PI / 6); XR.snapArmed = false; } if (Math.abs(ax) < 0.3) XR.snapArmed = true; } }
  // tracked hands: a small pale ball on every joint so you can see them (drawn after the panel, so fingers show over it)
  const jm = XR.jointM, jg = XR.jointG;
  for (const a of XR.aims) { const J = a.hand.joints, skin = xhPose(a); if (!skin && XH.mesh[a.handed]) XH.mesh[a.handed].visible = false; if (!J) continue; for (const k in J) { const j = J[k]; if (!j.userData.ball) { const b = new THREE.Mesh(jg, jm); b.renderOrder = 1001; j.add(b); j.userData.ball = b; } j.userData.ball.visible = !skin; j.userData.ball.scale.setScalar(j.jointRadius || 0.008); } }
  if (typeof xrUiUpdate === 'function') xrUiUpdate(dt);
  for (const m of XR.marks) m.hi = 0;
  for (const a of XR.aims) { xrAim(a); if (a.tgt && a.tgt.m) a.tgt.m.hi = 1; }
  // (v67, Ollie: the marker by the Orient Express seat blocked the view) markers: 'on', 'faint' (rings only; a marker within 2.2 m of a
  // seated eye keeps out of the way) or 'aim' (only the one the ray points at); remembered as xr-marks, set on the panel's Settings tab
  const mm = xrMarkMode(), seated = !!WALK.seat;
  for (const m of XR.marks) { const dd = Math.hypot(m.x - camera.position.x, m.z - camera.position.z), near = dd < 0.7, k = m.hi ? 1 : 0, close = seated && dd < 2.2;
    m.g.visible = !near && !XL.on && (mm === 'on' || k || (mm === 'faint' && !close)); m.col.visible = mm === 'on' && !close || k > 0;
    m.ring.material.opacity = (mm === 'on' ? 0.55 : 0.32) + (mm === 'on' ? 0.4 : 0.6) * k; m.ring.scale.setScalar(1 + 0.25 * k); m.col.material.uniforms.uA.value = 0.4 + 0.35 * k; }
  if (XR.fadeTo) XR.fade = Math.min(1, XR.fade + dt * 4); else if (XR.settle) XR.fade = 1; else { XR.fade = Math.max(0, XR.fade - dt * (XR.fadeIn || 3.5)); if (XR.fade <= 0) XR.fadeIn = 0; }
  XR.veil.visible = XR.fade > 0.01; XR.veil.material.opacity = XR.fade; XR.veil.position.copy(camera.position);
}
function xrGlide(ax, ay, dt) { if (XL.on) return;
  const p = xrBasePose(); if (!p) return; const [yaw] = yawPitchOf(camera.quaternion), fx = -Math.sin(yaw), fz = -Math.cos(yaw), sp = 1.5 * dt;
  const nx = camera.position.x + (fx * -ay + -fz * ax) * sp, nz = camera.position.z + (fz * -ay + fx * ax) * sp;
  if (navOK(nx, nz)) { XR.cur = null; xrPlace(nx, nz, undefined, p); }
}
// where the head itself is in the world: camera.position sits about 3 cm behind it, and turning about that crept backwards with every turn (v126)
function xrHeadXZ(p) { const q = p.transform.position, W = XR.W; if (!W) return camera.position; const c = Math.cos(XR.yaw), s = Math.sin(XR.yaw); return { x: W.x + c * q.x + s * q.z, z: W.z - s * q.x + c * q.z }; }
function xrTurn(d) { if (XL.on) return; const p = xrBasePose(); if (!p) return; const [yaw] = yawPitchOf(camera.quaternion), h = xrHeadXZ(p); xrPlace(h.x, h.z, yaw + d, p); if (typeof xrUiPlace === 'function') xrUiPlace(true); }
