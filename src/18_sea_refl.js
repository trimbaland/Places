// ---------- reflections of the land in an open sea (R&D, v59) ----------
// The open seas (Capri, Santorini) reflected only the analytic sky, so islands, sea stacks and cliffs stood on bright water
// with nothing under them. A flat mirror shows the scene as seen from the eye mirrored below the water, so this takes a cube
// from that mirrored eye (it follows the viewer, one face every `every` frames), of the scenery only (land, islands, villages,
// boats), with everything below the waterline clipped away and a clear alpha of 0: the sea shader keeps its own sharp sky and
// lays the land over it, looking up the cube along the ray from the mirrored eye through the water point, bent by the ripples.
// That's exact for a calm sea and right in parallax for near and far land alike (a cube from one fixed point over the water
// smeared the near sea stacks into slabs across the bay). Mipmapped, so rippled reflections blur instead of sparkling.
//   R = seaReflInit(seaY, size); seaReflAdd(R, obj, ...)   // scene children that appear in the reflection
//   seaReflAll(R) at start, seaReflStep(R, every) each frame; in the sea shader: uniforms from seaReflU(R) and GLSL_SEAREFL.
function seaReflInit(seaY, size) {
  const hf = renderer.capabilities.isWebGL2 || renderer.extensions.has('OES_texture_half_float'), cb = renderer.extensions.has('EXT_color_buffer_half_float') || renderer.extensions.has('EXT_color_buffer_float');
  const rt = new THREE.WebGLCubeRenderTarget(size || 256, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: true });
  void hf; void cb;   // R&D: 8-bit for now (the half-float cube came out empty under SwiftShader with clipping on)
  const cam = new THREE.CubeCamera(1, 150000, rt); scene.add(cam);
  return { rt, cam, seaY, face: 0, n: 0, inc: new Set(), clip: [new THREE.Plane(new THREE.Vector3(0, 1, 0), -seaY)], u: { tLand: { value: rt.texture }, uLandK: { value: 1 }, uLandO: { value: new THREE.Vector3() } } };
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
function seaReflAll(R) { if (R) for (let i = 0; i < 6; i++) seaReflFace(R, i); }
function seaReflStep(R, every) { if (!R) return; if ((R.n++ % Math.max(1, every || 1)) !== 0) return; seaReflFace(R, R.face); R.face = (R.face + 1) % 6; }
// GLSL: P the water point, V the view direction, R the rippled reflection. The land over the sky, uLandK fades it (0 = sky only);
// the cube's alpha is the land's coverage (its colour is premultiplied by it in the blurred mips).
const GLSL_SEAREFL = `
uniform samplerCube tLand; uniform float uLandK; uniform vec3 uLandO;
// The mip comes from the calm ray's footprint (a touch wider), not the rippled one: rippled directions jump from pixel to pixel,
// so implicit derivatives picked the 1-texel mip and the land faded to its average over the whole face (nothing showed).
vec3 seaLand(vec3 sky, vec3 P, vec3 V, vec3 R) { vec3 Rf = reflect(V, vec3(0.0, 1.0, 0.0)), d0 = normalize(P - uLandO), d = normalize(d0 + (R - Rf));
  vec4 l = textureCubeGradEXT(tLand, d, dFdx(d0) * 1.6, dFdy(d0) * 1.6); return mix(sky, l.rgb / max(l.a, 1e-3), clamp(l.a, 0.0, 1.0) * uLandK); }
`;
