// ---------- reflections of the land in an open sea (v59) ----------
// The open seas (Capri, Santorini) reflected only the analytic sky, so islands, sea stacks and cliffs stood on bright water
// with nothing under them. A flat mirror shows the scene as seen from the eye mirrored below the water, so this takes a cube
// from that mirrored eye, of the scenery only (land, islands, villages,
// boats), with everything below the waterline clipped away and a clear alpha of 0: the sea shader keeps its own sharp sky and
// lays the land over it, looking up the cube along the ray from the mirrored eye through the water point, bent by the ripples.
// That's exact for a calm sea and right in parallax for near and far land alike (a cube from one fixed point over the water
// smeared the near sea stacks into slabs across the bay). Mipmapped, so rippled reflections blur instead of sparkling.
//   R = seaReflInit(seaY, size); seaReflAdd(R, obj, ...)   // scene children that appear in the reflection
//   seaReflAll(R) at start, seaReflStep(R) each frame; in the sea shader: uniforms from seaReflU(R) and GLSL_SEAREFL.
// Headset cost (v59): the cube only refreshes when something it shows has changed (the viewer moved opt.step, the sun ~0.4 degrees,
// cloud or lights), then one face a frame (one every other frame in the headset), at least 15 s apart in the headset (each face also switches the included materials' shader variant and back, a JS cost per material, so the list is kept to the far scenery). In between
// it costs nothing but the sea's one cube lookup. seaReflAll at load also draws every included object that is hidden then, so
// none of their capture shaders compiles later. Water reflections can be switched off (panel Settings, phone More sheet):
// seaReflOn(), remembered as places-refl and kept on window (an engine global would be reset by the in-headset place swap).
// v110 (Ollie: the Beverly Hills pool's reflections jump). The picture was looked up along (water point - capture point), so it was
// painted onto the water and stayed put while the head moved, then snapped to the new place, one cube face at a time. Now:
//   1. the lookup follows the live eye (each eye in the headset): the calm mirrored ray, carried to a box round the scenery (opt.box
//      [[x0,y0,z0],[x1,y1,z1]]; none = far away) and seen from the capture point, so the reflection slides with you between captures;
//   2. a new capture is drawn into a second cube, and the water only fades over to it (opt.fade s) once all six faces are in.
// v136 (Ollie: the Beverly Hills water fades in and out). While the hour runs, the light on the walls and the palms' shadows move all the time, but the water stood still for five seconds and then faded
// to the next picture in about one: it pulsed. When only the light has moved, the fade now takes as long as the wait for the next picture (even, no pulse); a viewer who has moved still gets the short one.
// opt: { box, fade (0.9), step (metres moved before a new capture, 2), gap (least seconds between captures in the headset, 15) }.
function seaReflInit(seaY, size, opt) {
  const hf = renderer.capabilities.isWebGL2 || renderer.extensions.has('OES_texture_half_float'), cb = renderer.extensions.has('EXT_color_buffer_half_float') || renderer.extensions.has('EXT_color_buffer_float');
  opt = opt || {}; const box = opt.box || [[-1e5, -1e5, -1e5], [1e5, 1e5, 1e5]];
  const mk = () => new THREE.WebGLCubeRenderTarget(size || 256, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: true });
  const rt = mk(), rt2 = mk(); void hf; void cb;   // R&D: 8-bit for now (the half-float cube came out empty under SwiftShader with clipping on)
  const cam = new THREE.CubeCamera(1, 150000, rt); scene.add(cam);
  return { rt, rt2, cam, seaY, step: opt.step || 2, gap: opt.gap || 15, fade: opt.fade || 0.9, at: new THREE.Vector3(1e9, 0, 0), at2: new THREE.Vector3(), fadeT: 0, n: 0, job: -1, key: '', t: -1e9, inc: new Set(), clip: [new THREE.Plane(new THREE.Vector3(0, 1, 0), -seaY)], u: { tLand: { value: rt.texture }, uLandK: { value: 1 }, uLandO: { value: new THREE.Vector3() },
    tLand2: { value: rt2.texture }, uLandX: { value: 0 }, uLandO2: { value: new THREE.Vector3() }, uLandLo: { value: new THREE.Vector3(...box[0]) }, uLandHi: { value: new THREE.Vector3(...box[1]) } } };
}
function seaReflU(R) { return R.u; }
function seaReflAdd(R, ...objs) { for (const o of objs) if (o) R.inc.add(o); }
const _srE = new THREE.Vector3();
// draws face i into rt; the capture point is fixed at face 0 and kept in R.at2 (the viewer) and R.cam (mirrored)
function seaReflFace(R, i, rt) {
  if (i === 0) { camera.getWorldPosition(_srE); R.at2.copy(_srE); R.cam.position.set(_srE.x, 2 * R.seaY - _srE.y, _srE.z); R.cam.updateMatrixWorld(true); }
  const prev = renderer.getRenderTarget(), sa = renderer.shadowMap.autoUpdate, nu = renderer.shadowMap.needsUpdate, tm = renderer.toneMapping, cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), cp = renderer.clippingPlanes, hid = [];
  // everything but the listed scenery is hidden (lights stay: a change in the number of visible lights would recompile every lit shader)
  for (const o of scene.children) if (o.visible && !o.isLight && !R.inc.has(o) && o !== R.cam && o !== sunLight.target) { o.visible = false; hid.push(o); }
  try { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0x000000, 0); renderer.clippingPlanes = R.clip;
    renderer.setRenderTarget(rt, i); renderer.clear(true, true, true); renderer.render(scene, R.cam.children[i]); }
  finally { renderer.setRenderTarget(prev); renderer.clippingPlanes = cp; renderer.setClearColor(cc, ca); renderer.shadowMap.autoUpdate = sa; renderer.shadowMap.needsUpdate = nu; renderer.toneMapping = tm; hid.forEach(o => o.visible = true); }
}
function seaReflAll(R) {
  if (!R) return; const shown = [];
  for (const o of R.inc) o.traverse(c => { if (!c.visible && !c.isLight) { c.visible = true; shown.push(c); } });
  try { for (let i = 0; i < 6; i++) seaReflFace(R, i, R.rt); } finally { shown.forEach(c => c.visible = false); }
  if (shown.length) for (let i = 0; i < 6; i++) seaReflFace(R, i, R.rt);   // and again as it really looks
  R.elA = ENV.el || 0; R.u.uLandO.value.copy(R.cam.position); R.at.copy(R.at2); R.u.uLandX.value = 0; R.job = -1; R.fadeT = 0; R.fadeX = 0; R.fadeN = 0; R.elJ = R.elA;
  R.key = seaReflKey(); R.t = performance.now(); R.u.uLandK.value = seaReflOn() ? 1 : 0;
}
function seaReflOn(v) {
  if (window.__seaRefl === undefined) { let on = true; try { on = localStorage.getItem('places-refl') !== 'off'; } catch (e) { } window.__seaRefl = on; }
  if (v !== undefined) { window.__seaRefl = !!v; try { localStorage.setItem('places-refl', v ? 'on' : 'off'); } catch (e) { } }
  return window.__seaRefl;
}
function seaReflKey() { return [Math.round((ENV.el || 0) / 0.4), Math.round((ENV.cloud || 0) * 20), Math.round((ENV.dark || 0) * 20), Math.round((ENV.rain || 0) * 10), Math.round((ENV.villageF || 0) * 10)].join(','); }
function seaReflStep(R) {
  if (!R) return; const on = seaReflOn(); R.u.uLandK.value = on ? 1 : 0; if (!on) { R.job = -1; return; }
  const now = performance.now(), U = R.u;
  // v120: the hour was moved by hand: a picture taken in daylight glows white on a night sea. No land until the new one is in, then at once
  const stale = Math.abs((ENV.el || 0) - (R.elA === undefined ? ENV.el || 0 : R.elA)) > 6; if (stale) { U.uLandK.value = 0; if (R.fadeT) R.fadeT = 1; }
  if (R.job >= 0) { if (XR.on && (R.n++ & 1)) return; seaReflFace(R, R.job, R.rt2); if (R.job < 5) { R.job++; return; } R.job = -1; if (Math.abs((R.elJ || 0) - (ENV.el || 0)) < 6) R.elA = R.elJ; U.uLandO2.value.copy(R.cam.position); R.at.copy(R.at2); R.fadeT = stale ? 1 : now; return; }
  const slow = XR.on ? R.gap : Math.min(R.gap, 5);
  if (R.fadeT) { camera.getWorldPosition(_srE); const far = U.uLandO.value.distanceTo(U.uLandO2.value) > R.step * 0.5 || _srE.distanceTo(R.at) > R.step, dx = Math.min(0.1, (now - (R.fadeN || now)) / 1000) / (far ? R.fade : Math.max(slow, R.fade)); R.fadeN = now;
    R.fadeX = R.fadeT === 1 ? 1 : (R.fadeX || 0) + dx; if (R.fadeX < 1) { U.uLandX.value = Math.max(1e-3, R.fadeX); return; } R.fadeX = 0; R.fadeN = 0;
    const t = R.rt; R.rt = R.rt2; R.rt2 = t; U.tLand.value = R.rt.texture; U.tLand2.value = R.rt2.texture; U.uLandO.value.copy(U.uLandO2.value); U.uLandX.value = 0; R.fadeT = 0; }
  const k = seaReflKey(), drift = Math.abs((ENV.el || 0) - (R.elJ === undefined ? ENV.el || 0 : R.elJ)) > 0.1; camera.getWorldPosition(_srE);
  if ((k !== R.key || drift || _srE.distanceTo(R.at) > R.step) && now - R.t > (stale ? 700 : _srE.distanceTo(R.at) > R.step && !XR.on ? 700 : slow * 1000)) { R.key = k; R.t = now; R.job = 0; R.n = 0; R.elJ = ENV.el || 0; }
}
// GLSL: P the water point, V the view direction, R the rippled reflection. The land over the sky, uLandK fades it (0 = sky only);
// the cube's alpha is the land's coverage (its colour is premultiplied by it in the blurred mips).
const GLSL_SEAREFL = `
uniform samplerCube tLand, tLand2; uniform float uLandK, uLandX; uniform vec3 uLandO, uLandO2, uLandLo, uLandHi; uniform float uSoft;
vec4 seaTap(samplerCube c, vec3 d0, vec3 dR) { vec3 d = normalize(d0 + dR);
  // v60: two taps a little above and below, a soft vertical smear like real reflections on water: a cube texel covers several
  // headset pixels, and a single bilinear tap showed its blocks along the land's edge (wider in the headset, SHU.uSoft)
  vec3 gx = dFdx(d0) * 1.6 * uSoft, gy = dFdy(d0) * 1.6 * uSoft, dv = vec3(0.0, 0.0015 + 0.0035 * uSoft, 0.0);
  return (textureCubeGradEXT(c, normalize(d + dv), gx, gy) + textureCubeGradEXT(c, normalize(d - dv), gx, gy)) * 0.5; }
// The mip comes from the calm ray's footprint (a touch wider), not the rippled one: rippled directions jump from pixel to pixel,
// so implicit derivatives picked the 1-texel mip and the land faded to its average over the whole face (nothing showed).
vec3 seaLand(vec3 sky, vec3 P, vec3 V, vec3 R) { vec3 Rf = reflect(V, vec3(0.0, 1.0, 0.0)), sg = step(0.0, Rf) * 2.0 - 1.0, tb = (mix(uLandLo, uLandHi, step(0.0, Rf)) - P) / (sg * max(abs(Rf), 1e-4));
  vec3 H = P + Rf * max(min(tb.x, min(tb.y, tb.z)), 0.1), dR = R - Rf; vec4 l = seaTap(tLand, normalize(H - uLandO), dR);
  if (uLandX > 0.0) l = mix(l, seaTap(tLand2, normalize(H - uLandO2), dR), uLandX);
  return mix(sky, l.rgb / max(l.a, 1e-3), clamp(l.a, 0.0, 1.0) * uLandK); }
`;
