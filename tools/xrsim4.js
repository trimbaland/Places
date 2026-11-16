(async () => {
  const out = {};
  // pretend to be a headset browser with WebXR available
  Object.defineProperty(navigator, 'xr', { configurable: true, value: { isSessionSupported: () => Promise.resolve(true) } });
  xrInit(); await new Promise(r => setTimeout(r, 50));
  out.ok = XR.ok; out.title = document.getElementById('vrTitle').textContent; out.firstStep = document.getElementById('vrSteps').children[0].textContent;
  out.panelOpacity = getComputedStyle(document.getElementById('panel')).opacity; out.bodyClass = document.body.className;
  // run whole frames as the headset loop would (minus the real session)
  window.XRRigidTransform = class { constructor(p, o) { this.position = p; this.orientation = o; } };
  XR.base = { getOffsetReferenceSpace: t => ({ t }) }; XR.gv = () => ({ transform: { position: { x: 0.1, y: 1.5, z: 0.2 }, orientation: { x: 0, y: 0, z: 0, w: 1 } } }); XR.frame = {}; XR.session = { inputSources: [{ handedness: 'left', gamepad: { axes: [0, 0, 0, -1] } }, { handedness: 'right', gamepad: { axes: [0, 0, 0.9, 0] } }] };
  xrBuildRig(); XR.on = true; XR.pending = null; xrPlace(-0.95, -4.0, 0, XR.gv());
  camera.position.set(-0.95, 1.5, -4.0); camera.quaternion.identity();
  let errs = 0; const s0 = JSON.stringify(XR.space.t.position);
  for (let i = 0; i < 5; i++) { try { step(0.016); } catch (e) { errs++; out.err = String(e.stack).slice(0, 300); } }
  out.errs = errs; out.moved = JSON.stringify(XR.space.t.position) !== s0; out.yaw = +XR.yaw.toFixed(3); out.parked = XR.parked;
  XR.on = false; XR.session = null; XR.rig.visible = false;
  return out;
})()
