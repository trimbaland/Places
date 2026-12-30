// ===================== 14 PHONE VR (side-by-side, DESTEK V5 + controller) =====================
const VR = { active: false, base: 0, headYaw: 0, sensorQ: new THREE.Quaternion(), hasSensor: false, lastEv: 0, startT: 0, noSensor: false, dwell: 0, dwellPt: null, aim: null, ctrlT: -1e9, armed: true, prevA: false, prevB: false };
const PAD = { lx: 0, ly: 0 };
const _zee = new THREE.Vector3(0, 0, 1), _qS = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)), _qO = new THREE.Quaternion(), _eO = new THREE.Euler();
function vrOnOrient(e) {
  if (e.alpha === null && e.beta === null) return;
  const a = (e.alpha || 0) * DEG, b = (e.beta || 0) * DEG, g = (e.gamma || 0) * DEG, o = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * DEG;
  _eO.set(b, a, -g, 'YXZ'); VR.sensorQ.setFromEuler(_eO); VR.sensorQ.multiply(_qS); VR.sensorQ.multiply(_qO.setFromAxisAngle(_zee, -o));
  if (!VR.hasSensor) { const f = new THREE.Vector3(0, 0, -1).applyQuaternion(VR.sensorQ); VR.base = WALK.yaw - Math.atan2(-f.x, -f.z); VR.hasSensor = true; $('vrMsg').style.display = 'none'; }
  VR.lastEv = performance.now();
}
// the first time, the card explains how it works; after that a headset goes straight in (More > How VR works brings the card back)
function vrCardShow() { $('vrIntro').style.display = 'flex'; }
function vrOpen() { let seen = false; try { seen = localStorage.getItem('vr-card') === '1'; } catch (e) { } if (XR.ok && seen) xrStart(); else vrCardShow(); }
async function vrStart() {
  $('vrIntro').style.display = 'none';
  try { if (window.DeviceOrientationEvent && DeviceOrientationEvent.requestPermission) await DeviceOrientationEvent.requestPermission(); } catch (e) { }
  try { await (document.documentElement.requestFullscreen ? document.documentElement.requestFullscreen({ navigationUI: 'hide' }) : Promise.reject()); } catch (e) { }
  try { await screen.orientation.lock('landscape'); } catch (e) { }
  addEventListener('deviceorientation', vrOnOrient);
  if (MODE.cur !== 'walk') setMode('walk');
  VR.active = true; VR.hasSensor = false; VR.noSensor = false; VR.startT = performance.now(); VR.base = 0; VR.pitch = 0; VR.dwell = 0;
  document.body.classList.add('vr');
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25)); onResize();
  if (!VR.stereo) { VR.stereo = new THREE.StereoCamera(); VR.stereo.eyeSep = 0.063; const mk = () => { const r = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: true }); r.texture.encoding = THREE.sRGBEncoding; return r; }; VR.rtL = mk(); VR.rtR = mk();
    VR.uni = { uVig: { value: 0 }, tL: { value: VR.rtL.texture }, tR: { value: VR.rtR.texture }, uK1: { value: 0.22 }, uK2: { value: 0.18 }, uAsp: { value: 1 }, uDot: { value: new THREE.Color(1, 1, 1) }, uProg: { value: 0 }, uDiv: { value: 0.002 } };
    VR.quad = fsQuad(`uniform sampler2D tL,tR; uniform float uK1,uK2,uAsp,uProg,uDiv,uVig; uniform vec3 uDot; varying vec2 vUv;
void main(){ bool L=vUv.x<0.5; vec2 e=vec2(L?vUv.x*2.0:(vUv.x-0.5)*2.0,vUv.y); vec2 c=e*2.0-1.0; vec2 cc=c*vec2(uAsp,1.0); float r2=dot(cc,cc)/(1.0+uAsp*uAsp)*2.0;
 vec2 s=c*(1.0+uK1*r2+uK2*r2*r2)*0.8; vec3 col=vec3(0.0);
 if(abs(s.x)<1.0&&abs(s.y)<1.0){ vec2 uv=s*0.5+0.5; col=L?texture2D(tL,uv).rgb:texture2D(tR,uv).rgb; }
 col*=mix(1.0,smoothstep(1.05,0.5,length(c)),uVig);
 float d=length(cc); if(d<0.012) col=uDot; else if(d<0.017) col=mix(col,vec3(0.0),0.6);
 if(uProg>0.0&&abs(d-0.045)<0.006){ float a=atan(cc.x,cc.y+(cc.y>=0.0?1e-4:-1e-4))/6.28318+0.5; if(a<uProg) col=vec3(0.65,0.81,0.22); else col=mix(col,vec3(1.0),0.25); }
 if(abs(vUv.x-0.5)<uDiv) col=vec3(0.15);
 gl_FragColor=vec4(col,1.0); }`, VR.uni);
    VR.qs = new THREE.Scene(); VR.qs.add(VR.quad); VR.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  try { history.pushState({ vr: 1 }, ''); } catch (e) { }
  addEventListener('popstate', vrOnPop); document.addEventListener('fullscreenchange', vrOnFs);
  $('vrMsg').textContent = 'Waiting for motion sensors…'; $('vrMsg').style.display = 'block';
}
function vrOnPop() { if (VR.active) vrExit(true); }
function vrOnFs() { if (VR.active && !document.fullscreenElement && performance.now() - VR.startT > 1500) vrExit(); }
function vrExit(fromPop) {
  if (!VR.active) return; VR.active = false; document.body.classList.remove('vr');
  removeEventListener('deviceorientation', vrOnOrient); removeEventListener('popstate', vrOnPop); document.removeEventListener('fullscreenchange', vrOnFs);
  try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) { }
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { }
  if (!fromPop) try { history.back(); } catch (e) { }
  $('vrMsg').style.display = 'none'; renderer.setPixelRatio(RES.cap * RES.scale); onResize();
  const [y, p] = yawPitchOf(camera.quaternion); WALK.yaw = y; WALK.pitch = clamp(p, -1.2, 1.2);
}
function pollPad() {
  PAD.lx = PAD.ly = 0; let A = false, B = false, rx = 0;
  const gps = navigator.getGamepads ? navigator.getGamepads() : []; let gp = null; for (const g of gps) if (g && g.connected) { gp = g; break; }
  if (gp) {
    const ax = gp.axes, dz = v => Math.abs(v) < 0.2 ? 0 : v;
    PAD.lx = dz(ax[0] || 0); PAD.ly = dz(ax[1] || 0); rx = dz(ax[2] || 0);
    const bt = i => gp.buttons[i] && gp.buttons[i].pressed;
    if (bt(12)) PAD.ly = -1; if (bt(13)) PAD.ly = 1; if (bt(14)) PAD.lx = -1; if (bt(15)) PAD.lx = 1;
    if (ax.length > 9 && ax[9] > -1.1 && ax[9] < 1.1 && Math.abs(ax[9]) > 0.01) { const h = Math.round((ax[9] + 1) * 3.5); const map = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]]; if (map[h]) { PAD.lx = map[h][0]; PAD.ly = map[h][1]; } }
    A = bt(0); B = bt(1); const X = bt(2) || bt(3); if (X && !VR.prevX && VR.active) { if (VR.hasSensor) { const f = new THREE.Vector3(0, 0, -1).applyQuaternion(VR.sensorQ); VR.base = (LOC.recenterYaw || 0) - Math.atan2(-f.x, -f.z); } else VR.base = LOC.recenterYaw || 0; } VR.prevX = X;
    if (PAD.lx || PAD.ly || A || B || rx) VR.ctrlT = performance.now();
  }
  if (VR.active) {
    if (A && !VR.prevA) vrButtonA(); if (B && !VR.prevB) VR.base += PI;
    if (Math.abs(rx) > 0.7 && VR.armed) { VR.base -= Math.sign(rx) * PI / 6; VR.armed = false; } if (Math.abs(rx) < 0.3) VR.armed = true;
    if (VR.noSensor && PAD.lx && !(PAD.ly)) { VR.base -= PAD.lx * 0.03; PAD.lx = 0; }
  }
  VR.prevA = A; VR.prevB = B;
}
function vrButtonA() { VR.ctrlT = performance.now(); const a = VR.aim; if (!a) return; if (a.hit) doAction(a.hit.act); else if (a.ground) walkTo(a.ground.x, a.ground.z); }
const _qB = new THREE.Quaternion();
function vrUpdate(dt) {
  if (!VR.hasSensor && !VR.noSensor && performance.now() - VR.startT > 1800) { VR.noSensor = true; $('vrMsg').textContent = (window.top !== window.self ? 'This viewer blocks motion sensors and full screen. For head tracking, open the file directly in Chrome.' : 'No motion sensor data. Use the stick or arrow keys to turn.'); $('vrMsg').style.display = 'block'; }
  if (VR.noSensor) { const K = WALK.keys; if (K.ArrowLeft) VR.base += dt * 1.2; if (K.ArrowRight) VR.base -= dt * 1.2; }
  _qB.setFromAxisAngle(new THREE.Vector3(0, 1, 0), VR.base);
  if (VR.hasSensor) camera.quaternion.copy(_qB).multiply(VR.sensorQ); else { _ev.set(0, VR.base, 0); camera.quaternion.setFromEuler(_ev); }
  const f = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion); VR.headYaw = Math.atan2(-f.x, -f.z);
  camera.updateMatrixWorld();
  VR.aim = pickAt(0, 0);
  const over = !!(VR.aim && VR.aim.hit); VR.uni.uDot.value.set(over ? 0x9bd23c : 0xffffff);
  const idle = performance.now() - VR.ctrlT > 8000, g = VR.aim && VR.aim.ground;
  if (idle && !over && g && g.t < 25 && !WALK.path && navOK(g.x, g.z) && f.y < -0.2) {
    if (VR.dwellPt && Math.hypot(VR.dwellPt[0] - g.x, VR.dwellPt[1] - g.z) < 0.7) VR.dwell += dt; else { VR.dwellPt = [g.x, g.z]; VR.dwell = 0; }
    if (VR.dwell > 2) { walkTo(g.x, g.z); VR.dwell = 0; VR.dwellPt = null; }
  } else { VR.dwell = 0; VR.dwellPt = null; }
  VR.uni.uProg.value = VR.dwell > 0.15 ? VR.dwell / 2 : 0;
  VR.vig = lerp(VR.vig || 0, clamp(Math.hypot(WALK.vx, WALK.vz) / 1.2, 0, 1) * 0.75, Math.min(1, dt * 4)); VR.uni.uVig.value = VR.vig;
}
function vrRender() {
  const v = new THREE.Vector2(); renderer.getDrawingBufferSize(v); const ew = Math.max(2, v.x >> 1), eh = v.y;
  if (VR.rtL.width !== ew || VR.rtL.height !== eh) { VR.rtL.setSize(ew, eh); VR.rtR.setSize(ew, eh); }
  const fov0 = camera.fov, asp0 = camera.aspect; camera.fov = 80; camera.aspect = ew / eh; camera.focus = 30; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  VR.uni.uAsp.value = ew / eh; HALO_SCALE.value = eh / (2 * Math.tan(40 * DEG));
  VR.stereo.update(camera);
  renderer.setRenderTarget(VR.rtL); renderer.render(scene, VR.stereo.cameraL);
  renderer.setRenderTarget(VR.rtR); renderer.render(scene, VR.stereo.cameraR);
  renderer.setRenderTarget(null); renderer.render(VR.qs, VR.qc);
  camera.fov = fov0; camera.aspect = asp0; camera.updateProjectionMatrix();
}

