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
// Headset cost (v59): the cube only refreshes when something it shows has changed (the viewer moved 2 m, the sun ~0.4 degrees,
// cloud or lights), then one face a frame (one every other frame in the headset), at least 15 s apart in the headset (each face also switches the included materials' shader variant and back, a JS cost per material, so the list is kept to the far scenery). In between
// it costs nothing but the sea's one cube lookup. seaReflAll at load also draws every included object that is hidden then, so
// none of their capture shaders compiles later. Water reflections can be switched off (panel Settings, phone More sheet):
// seaReflOn(), remembered as places-refl and kept on window (an engine global would be reset by the in-headset place swap).
function seaReflInit(seaY, size) {
  const hf = renderer.capabilities.isWebGL2 || renderer.extensions.has('OES_texture_half_float'), cb = renderer.extensions.has('EXT_color_buffer_half_float') || renderer.extensions.has('EXT_color_buffer_float');
  const rt = new THREE.WebGLCubeRenderTarget(size || 256, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: true });
  void hf; void cb;   // R&D: 8-bit for now (the half-float cube came out empty under SwiftShader with clipping on)
  const cam = new THREE.CubeCamera(1, 150000, rt); scene.add(cam);
  return { rt, cam, seaY, face: 0, n: 0, job: -1, key: '', t: -1e9, inc: new Set(), clip: [new THREE.Plane(new THREE.Vector3(0, 1, 0), -seaY)], u: { tLand: { value: rt.texture }, uLandK: { value: 1 }, uLandO: { value: new THREE.Vector3() } } };
}
function seaReflU(R) { return R.u; }
function seaReflAdd(R, ...objs) { for (const o of objs) if (o) R.inc.add(o); }
const _srE = new THREE.Vector3();
function seaReflFace(R, i) {
  if (i === 0) { camera.getWorldPosition(_srE); R.cam.position.set(_srE.x, 2 * R.seaY - _srE.y, _srE.z); R.cam.updateMatrixWorld(true); R.u.uLandO.value.copy(R.cam.position); }
  const prev = renderer.getRenderTarget(), sa = renderer.shadowMap.autoUpdate, nu = renderer.shadowMap.needsUpdate, tm = renderer.toneMapping, cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), cp = renderer.clippingPlanes, hid = [];
  // everything but the listed scenery is hidden (lights stay: a change in the number of visible lights would recompile every lit shader)
  for (const o of scene.children) if (o.visible && !o.isLight && !R.inc.has(o) && o !== R.cam && o !== sunLight.target) { o.visible = false; hid.push(o); }
  try { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(0x000000, 0); renderer.clippingPlanes = R.clip;
    renderer.setRenderTarget(R.rt, i); renderer.clear(true, true, true); renderer.render(scene, R.cam.children[i]); }
  finally { renderer.setRenderTarget(prev); renderer.clippingPlanes = cp; renderer.setClearColor(cc, ca); renderer.shadowMap.autoUpdate = sa; renderer.shadowMap.needsUpdate = nu; renderer.toneMapping = tm; hid.forEach(o => o.visible = true); }
}
function seaReflAll(R) {
  if (!R) return; const shown = [];
  for (const o of R.inc) o.traverse(c => { if (!c.visible && !c.isLight) { c.visible = true; shown.push(c); } });
  try { for (let i = 0; i < 6; i++) seaReflFace(R, i); } finally { shown.forEach(c => c.visible = false); }
  if (shown.length) for (let i = 0; i < 6; i++) seaReflFace(R, i);   // and again as it really looks
  R.key = seaReflKey(); R.t = performance.now(); R.u.uLandK.value = seaReflOn() ? 1 : 0;
}
function seaReflOn(v) {
  if (window.__seaRefl === undefined) { let on = true; try { on = localStorage.getItem('places-refl') !== 'off'; } catch (e) { } window.__seaRefl = on; }
  if (v !== undefined) { window.__seaRefl = !!v; try { localStorage.setItem('places-refl', v ? 'on' : 'off'); } catch (e) { } }
  return window.__seaRefl;
}
function seaReflKey() { camera.getWorldPosition(_srE); return [Math.round(_srE.x / 2), Math.round(_srE.y / 2), Math.round(_srE.z / 2), Math.round((ENV.el || 0) / 0.4), Math.round((ENV.cloud || 0) * 20), Math.round((ENV.dark || 0) * 20), Math.round((ENV.rain || 0) * 10), Math.round((ENV.villageF || 0) * 10)].join(','); }
function seaReflStep(R) {
  if (!R) return; const on = seaReflOn(); R.u.uLandK.value = on ? 1 : 0; if (!on) { R.job = -1; return; }
  if (R.job >= 0) { if (XR.on && (R.n++ & 1)) return; seaReflFace(R, R.job); R.job = R.job < 5 ? R.job + 1 : -1; return; }
  const k = seaReflKey(), now = performance.now();
  if (k !== R.key && now - R.t > (XR.on ? 15000 : 700)) { R.key = k; R.t = now; R.job = 0; R.n = 0; }
}
// GLSL: P the water point, V the view direction, R the rippled reflection. The land over the sky, uLandK fades it (0 = sky only);
// the cube's alpha is the land's coverage (its colour is premultiplied by it in the blurred mips).
const GLSL_SEAREFL = `
uniform samplerCube tLand; uniform float uLandK; uniform vec3 uLandO; uniform float uSoft;
// The mip comes from the calm ray's footprint (a touch wider), not the rippled one: rippled directions jump from pixel to pixel,
// so implicit derivatives picked the 1-texel mip and the land faded to its average over the whole face (nothing showed).
vec3 seaLand(vec3 sky, vec3 P, vec3 V, vec3 R) { vec3 Rf = reflect(V, vec3(0.0, 1.0, 0.0)), d0 = normalize(P - uLandO), d = normalize(d0 + (R - Rf));
  // v60: two taps a little above and below, a soft vertical smear like real reflections on water: a cube texel covers several
  // headset pixels, and a single bilinear tap showed its blocks along the land's edge (wider in the headset, SHU.uSoft)
  vec3 gx = dFdx(d0) * 1.6 * uSoft, gy = dFdy(d0) * 1.6 * uSoft, dv = vec3(0.0, 0.0015 + 0.0035 * uSoft, 0.0);
  vec4 l = (textureCubeGradEXT(tLand, normalize(d + dv), gx, gy) + textureCubeGradEXT(tLand, normalize(d - dv), gx, gy)) * 0.5; return mix(sky, l.rgb / max(l.a, 1e-3), clamp(l.a, 0.0, 1.0) * uLandK); }
`;
