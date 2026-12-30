// ===================== 18 LEAN: THE HEADSET'S OWN BUILD OF EVERY SHADER (v125) =====================
// The Quest is limited by the work per pixel, and most of that is the same in every place: three r128's standard material. Two parts of it can be had for a fraction of
// the price with the same picture, and this swaps them in the last step before a shader compiles (so every place, and every special material, gets it):
//  ENV   the room's or sky's reflection. r128 reads its blurred copy as a flat RGBE sheet and does the filtering by hand: 12 texture reads a pixel (4 for the shade, 8 for the
//        reflection), each unpacked with a pow. LEAN.env is the same light in a real half-float cube with its blur levels as mips, so the GPU filters it: 2 reads.
//  TONE  tone curve + place grade + sRGB (some fifteen pows a pixel, twice where there is haze). It only depends on the colour going in, so it is worked out once on a
//        32x32x32 table by the very same shader code and then looked up: 1 read (half-float: 8 bits showed as contour lines on plain walls). Redrawn when the exposure or the grade moves.
//  LITE  uLite becomes the constant 1, so the paths the headset never takes are gone from the shader rather than skipped (they still cost it registers).
// Only on a headset's browser (or ?lean=1, window.__lean = 1 before boot; ?lean=0 turns it off): the phone keeps its own shaders. Decided once per page, so entering
// the headset recompiles nothing. A material whose uniforms aren't the shared ones (SHU) is left as it was.
const LEAN = { on: false, env: null, envFrom: null, tone: null, key: '', n: { env: 0, tone: 0 } };
try { LEAN.on = /[?&]lean=1/.test(location.search) || window.__lean === 1 || (/OculusBrowser|Quest|Pico|Wolvic/i.test(navigator.userAgent) && !/[?&]lean=0/.test(location.search) && window.__lean !== 0); } catch (e) { }
SHU.tLeanE = { value: null }; SHU.tLeanT = { value: null };
const LEAN_GR = ['uGradeN', 'uGrOn', 'uGrLift', 'uGrGain', 'uGrGam', 'uGrSat', 'uGrCon', 'uGrTame', 'uGrSoft'];
// blur level l (0..5) of the cube stands for roughness 1 - sqrt(1 - l / 5): fine steps for polished things, 8 texels a face for the fully blurred one
const GLSL_LEAN_E = `
uniform highp samplerCube tLeanE;
vec4 leanEnv( vec3 d, float r ) { return vec4( textureLod( tLeanE, d, 5.0 * r * ( 2.0 - r ) ).rgb, 1.0 ); }
`;
const GLSL_LEAN_T = `
uniform highp sampler3D tLeanT;
vec3 leanTone( vec3 c ) { return textureLod( tLeanT, sqrt( c / ( c + 0.25 ) ) * 0.96875 + 0.015625, 0.0 ).rgb; }
`;
// the last step before the compiler. mark: which of the two this material's uniforms can feed (set in leanMark)
function leanSource(s) {
  const m = s.match(/\/\/LEAN([ET]*)\n/); if (!m || s.indexOf('gl_FragColor') < 0) return s; const E = m[1].indexOf('E') >= 0, T = m[1].indexOf('T') >= 0; let pars = '';
  s = s.replace(/uniform\s+(highp\s+|mediump\s+)?float\s+uLite\s*;/g, 'const float uLite = 1.0;');
  if (E && /#define ENVMAP_TYPE_CUBE_UV/.test(s)) { const n = s.length; s = s.replace(/textureCubeUV\( envMap,/g, 'leanEnv('); if (s.length !== n) { pars += GLSL_LEAN_E; LEAN.n.env++; } }
  if (T && /#define TONE_MAPPING/.test(s) && /linearToOutputTexel\( vec4 value \) \{ return LinearTosRGB\( value \); \}/.test(s)) {
    const a = /gl_FragColor\.rgb = toneMapping\( gl_FragColor\.rgb \);/, b = /gl_FragColor = linearToOutputTexel\( gl_FragColor \);/;
    if (a.test(s) && b.test(s)) { pars += GLSL_LEAN_T; LEAN.n.tone++; s = s.replace(a, 'gl_FragColor.rgb = leanTone( clamp( gl_FragColor.rgb, 0.0, 64.0 ) );').replace(b, '')
      .replace('hc=toneMapping(hc);', 'hc=leanTone(hc);').replace('#endif\n  hc=linearToOutputTexel(vec4(hc,1.0)).rgb;', '#else\n  hc=linearToOutputTexel(vec4(hc,1.0)).rgb;\n  #endif'); } }
  if (!pars) return s;
  // after the precision lines three puts first
  const i = s.indexOf('precision highp int;'); return i < 0 ? s : s.slice(0, i + 20) + '\nprecision highp sampler3D;' + pars + s.slice(i + 20);
}
// called with every material's shader just before three builds it: adds the two textures where the material's own uniforms are the shared ones
function leanMark(mat, sh) {
  if (!LEAN.on || !sh || !sh.uniforms || !sh.fragmentShader || sh.fragmentShader.indexOf('//LEAN') >= 0 || sh.fragmentShader.indexOf('//NOLEAN') >= 0) return; const u = sh.uniforms; let k = '';
  if (mat.isMeshStandardMaterial && u.uHazeCol === SHU.uHazeCol && !mat.envMap) { k += 'E'; u.tLeanE = SHU.tLeanE; }
  if (u.uGrOn && LEAN_GR.every(n => !SHU[n] || u[n] === SHU[n])) { k += 'T'; u.tLeanT = SHU.tLeanT; }
  const st = Object.prototype.hasOwnProperty.call(mat, 'leanSite') ? mat.leanSite : ''; let fs = sh.fragmentShader; if (st) fs = fs.replace(PATCH_SITE, () => st === 'o' ? PATCH_SITE_OUT : PATCH_SITE_IN(+st.slice(1) / 10));
  fs = fs.replace('if(dist*uHazeDen*uHazeMul>0.0006)', 'if(dist*uHazeDen*uHazeMul>0.004)');   // haze under 0.4 % is less than one step of the screen
  sh.fragmentShader = '//LEAN' + k + '\n' + fs;
}
// hooks: called from initRenderer (03)
function leanInstall() {
  if (!LEAN.on || !GL2) { LEAN.on = false; return; } const gl = renderer.getContext(), f = gl.shaderSource.bind(gl);
  gl.shaderSource = (o, s) => f(o, leanSource(s));
  // three r128 calls onBuild and then onBeforeCompile, back to back: the mark has to come after whatever a place's own chain of patches did, so that one call is wrapped and put back
  THREE.Material.prototype.onBuild = function () { const m = this, own = Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile'), o = m.onBeforeCompile;
    m.onBeforeCompile = function (sh, r) { if (own) m.onBeforeCompile = o; else delete m.onBeforeCompile; o.call(m, sh, r); leanMark(m, sh); }; };
  const r = renderer.render.bind(renderer); renderer.render = (sc, cam) => { if (!LEAN.busy && renderer.toneMapping !== THREE.NoToneMapping) leanToneStep(); r(sc, cam); };
}
// ---------- the tone table ----------
function leanRaw(t, target) { const P = renderer.properties.get(t); if (!P.__webglTexture) { P.__webglTexture = renderer.getContext().createTexture(); P.__webglInit = true; } renderer.state.activeTexture(33984); renderer.state.bindTexture(target, P.__webglTexture); }
function leanState(run) {   // a pass of our own in the middle of whatever three is doing
  const prev = renderer.getRenderTarget(), pf = renderer.getActiveCubeFace(), pm = renderer.getActiveMipmapLevel(), xe = renderer.xr.enabled, ac = renderer.autoClear, sa = renderer.shadowMap.autoUpdate, sn = renderer.shadowMap.needsUpdate; LEAN.busy = true;
  try { renderer.xr.enabled = false; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; run(renderer.getContext()); }
  finally { renderer.setRenderTarget(prev, pf, pm); renderer.xr.enabled = xe; renderer.autoClear = ac; renderer.shadowMap.autoUpdate = sa; renderer.shadowMap.needsUpdate = sn; LEAN.busy = false; }
}
function leanQuad(U, frag) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: '//NOLEAN\nvarying vec2 vQ;\n' + frag })); m.frustumCulled = false;
  const s = new THREE.Scene(); s.add(m); s.userData.m = m.material; return s; }
const LEAN_CAM = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
function leanToneStep() {
  const e = [renderer.toneMappingExposure, renderer.toneMapping]; for (const n of LEAN_GR) { const v = SHU[n] && SHU[n].value; if (v === undefined) continue; if (typeof v === 'number') e.push(v); else e.push(v.x, v.y, v.z); }
  let same = LEAN.key && LEAN.key.length === e.length; if (same) for (let i = 0; i < e.length; i++) if (Math.abs(LEAN.key[i] - e[i]) > 5e-4) { same = false; break; } if (same) return; LEAN.key = e;
  leanState(gl => {
    if (!LEAN.tone) { const t = LEAN.tone = new THREE.DataTexture3D(null, 32, 32, 32); t.version = 0; leanRaw(t, gl.TEXTURE_3D); gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA16F, 32, 32, 32);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_3D, k, v); SHU.tLeanT.value = t;
      LEAN.rt = new THREE.WebGLRenderTarget(1024, 32, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false }); LEAN.rt.texture.encoding = THREE.sRGBEncoding; const U = {}; for (const n of LEAN_GR) if (SHU[n]) U[n] = SHU[n];
      LEAN.qs = leanQuad(U, 'void main(){ vec2 p = floor(gl_FragCoord.xy); vec3 x = vec3(mod(p.x, 32.0), p.y, floor(p.x / 32.0)) / 31.0; x = min(x, vec3(0.9985)); x *= x; gl_FragColor = vec4(0.25 * x / (1.0 - x), 1.0);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'); }
    renderer.setRenderTarget(LEAN.rt); renderer.render(LEAN.qs, LEAN_CAM);
    leanRaw(LEAN.tone, gl.TEXTURE_3D); for (let z = 0; z < 32; z++) gl.copyTexSubImage3D(gl.TEXTURE_3D, 0, 0, 0, z, z * 32, 0, 32, 32); renderer.state.unbindTexture();
  });
}
// ---------- the reflection cube ----------
const LEAN_L = 6;   // 256, 128, 64, 32, 16, 8 a face
function leanEnvStep(rt) {
  if (!LEAN.on || !rt) return; const tm = renderer.toneMapping;
  leanState(gl => {
    renderer.toneMapping = THREE.NoToneMapping;
    if (!LEAN.env) { const c = LEAN.env = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }); renderer.setRenderTarget(c, 0); c.texture.generateMipmaps = false; SHU.tLeanE.value = c.texture;   // (setting it up with mips makes room for them)
      LEAN.eu = { envMap: { value: null }, uR: { value: 0 }, uX: { value: new THREE.Vector3() }, uY: { value: new THREE.Vector3() }, uZ: { value: new THREE.Vector3() } };
      LEAN.es = leanQuad(LEAN.eu, 'uniform sampler2D envMap; uniform float uR; uniform vec3 uX; uniform vec3 uY; uniform vec3 uZ;\n#define ENVMAP_TYPE_CUBE_UV\nvec4 envMapTexelToLinear(vec4 v){ return RGBEToLinear(v); }\n#include <cube_uv_reflection_fragment>\nvoid main(){ gl_FragColor = vec4(textureCubeUV(envMap, normalize(uZ + uX * vQ.x + uY * vQ.y), uR).rgb, 1.0); }'); }
    LEAN.eu.envMap.value = rt.texture;
    // GL's cube faces: +x -x +y -y +z -z, with s and t running as below
    const F = [[1, 0, 0, 0, 0, -1, 0, -1, 0], [-1, 0, 0, 0, 0, 1, 0, -1, 0], [0, 1, 0, 1, 0, 0, 0, 0, 1], [0, -1, 0, 1, 0, 0, 0, 0, -1], [0, 0, 1, 1, 0, 0, 0, -1, 0], [0, 0, -1, -1, 0, 0, 0, -1, 0]];
    for (let l = 0; l < LEAN_L; l++) { LEAN.env.viewport.set(0, 0, 256 >> l, 256 >> l); LEAN.eu.uR.value = 1 - Math.sqrt(1 - l / 5);
      for (let f = 0; f < 6; f++) { const q = F[f]; LEAN.eu.uZ.value.set(q[0], q[1], q[2]); LEAN.eu.uX.value.set(q[3], q[4], q[5]); LEAN.eu.uY.value.set(q[6], q[7], q[8]); renderer.setRenderTarget(LEAN.env, f, l); renderer.render(LEAN.es, LEAN_CAM); } }
    LEAN.env.viewport.set(0, 0, 256, 256);
  }); renderer.toneMapping = tm;
}
// ---------- near things first, inside each object too ----------
// A place's static things are merged into a few big meshes (all the library's books are one), and a mesh draws its triangles in the order they were built, so along a bookcase
// the far books were lit in full and then covered by the near ones (a third of that view). finishOrder (18) sorts whole meshes; this sorts inside them. Once per mesh its triangles
// are put into clusters of neighbours (Morton order, 2 to 48 at a time: a stand of tree cards is sorted card by card); after a move of 0.8 m the clusters are laid out again near to far in the index buffer (a copy, no geometry
// work), one mesh a frame. Same triangles, same picture: the depth test then skips what is hidden. window.__noSort = 1 before boot turns it off.
const LSORT = { id: '', L: [], q: [], n: 0 }, _lsP = new THREE.Vector3(), _lsM = new THREE.Matrix4();
function leanSortList() {
  LSORT.id = LOC.id; LSORT.L = []; LSORT.q = []; const use = new Map(), C = []; scene.updateMatrixWorld();
  scene.traverse(o => { if (o.userData.dfirst) o.userData.dfirst.geometry = o.geometry; if (/^depth:/.test(o.name)) return; const g = o.geometry; if (!o.isMesh || !g) return; use.set(g, (use.get(g) || 0) + 1); if (o.userData.bkGeo) use.set(o.userData.bkGeo, 9);
    if (o.isInstancedMesh || o.isSkinnedMesh || g.isInstancedBufferGeometry || o === skyMesh || Array.isArray(o.material) || !o.material || !g.attributes.position) return; const m = o.material, P = g.attributes.position, I = g.index;
    if (m.transparent || m.depthWrite === false || m.depthTest === false || g.groups.length || g.morphAttributes.position || g.userData.nyZ || (g.drawRange.count !== Infinity && g.drawRange.count !== 0) || g.drawRange.start) return;
    if (P.usage !== THREE.StaticDrawUsage || (I && I.usage !== THREE.StaticDrawUsage)) return; if ((I ? I.count : P.count) / 3 >= 300) C.push(o); });
  for (const o of C) if (use.get(o.geometry) === 1) LSORT.L.push({ o, g: o.geometry, C: null, at: null });
}
function leanClusters(e) {
  const g = e.g, P = g.attributes.position, I = g.index, n = Math.floor((I ? I.count : P.count) / 3), src = I ? I.array : null; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, S = 1023 / Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z, 1e-6);
  const sp = v => { v = (v | v << 16) & 0x30000ff; v = (v | v << 8) & 0x300f00f; v = (v | v << 4) & 0x30c30c3; return (v | v << 2) & 0x9249249; }, K = new Float64Array(n), T = new Float32Array(n * 3);
  for (let t = 0; t < n; t++) { const a = src ? src[t * 3] : t * 3, c = src ? src[t * 3 + 1] : t * 3 + 1, d = src ? src[t * 3 + 2] : t * 3 + 2; const x = T[t * 3] = (P.getX(a) + P.getX(c) + P.getX(d)) / 3, y = T[t * 3 + 1] = (P.getY(a) + P.getY(c) + P.getY(d)) / 3, z = T[t * 3 + 2] = (P.getZ(a) + P.getZ(c) + P.getZ(d)) / 3;
    K[t] = (sp((x - b.min.x) * S | 0) + sp((y - b.min.y) * S | 0) * 2 + sp((z - b.min.z) * S | 0) * 4) * 4194304 + t; }
  if (n >= 4194304) return false; K.sort(); const A = new (P.count > 65535 ? Uint32Array : Uint16Array)(n * 3), ks = Math.max(2, Math.min(48, Math.round(n / 1600) * 2)), m = Math.ceil(n / ks), Q = new Float32Array(m * 3);
  for (let i = 0; i < n; i++) { const t = K[i] % 4194304, j = Math.floor(i / ks); for (let c = 0; c < 3; c++) { A[i * 3 + c] = src ? src[t * 3 + c] : t * 3 + c; Q[j * 3 + c] += T[t * 3 + c]; } }
  for (let j = 0; j < m; j++) { const k = Math.min(ks, n - j * ks); Q[j * 3] /= k; Q[j * 3 + 1] /= k; Q[j * 3 + 2] /= k; }
  const ni = new THREE.BufferAttribute(new A.constructor(A), 1); ni.setUsage(THREE.DynamicDrawUsage); g.setIndex(ni); e.src = A; e.C = Q; e.m = m; e.k = ks * 3; e.D = new Float64Array(m); return true;
}
function leanSortOne(e, p) {
  e.at = p.clone(); if (!e.C && !leanClusters(e)) return; _lsP.copy(p).applyMatrix4(_lsM.copy(e.o.matrixWorld).invert()); const Q = e.C, D = e.D, m = e.m, x = _lsP.x, y = _lsP.y, z = _lsP.z;
  for (let j = 0; j < m; j++) { const a = Q[j * 3] - x, b = Q[j * 3 + 1] - y, c = Q[j * 3 + 2] - z; D[j] = Math.min(Math.round((a * a + b * b + c * c) * 64), 4e9) * 1048576 + j; }   // distance and cluster number in one number: a plain numeric sort
  D.sort(); const out = e.g.index.array, A = e.src; let w = 0; for (let i = 0; i < m; i++) { const s = (D[i] % 1048576) * e.k, k = A.subarray(s, s + e.k); out.set(k, w); w += k.length; } e.g.index.needsUpdate = true; LSORT.n++;
}
function leanSortTick(all) {
  if (!LEAN.on || window.__noSort || window.__skyLastN === undefined || !LOC || SW.busy) return; if (LSORT.id !== LOC.id) { leanSortList(); all = true; }
  const p = camera.position, qa = all || QA_STATE.freeze || /[?&]qa/.test(location.search); let one = null, best = 0.64;
  for (const e of LSORT.L) { if (e.g !== e.o.geometry) continue; const d = e.at ? e.at.distanceToSquared(p) : 1e9; if (qa ? d > 0.0025 : d > best) { if (qa) leanSortOne(e, p); else { best = d; one = e; } } }
  if (one) leanSortOne(one, p);
}
// ---------- two helpers for a place's afterMerge ----------
// A ring-shaped ground or sea round the viewer was one mesh that is never culled: a hundred thousand triangles sent to each eye, half of them behind you. Cut into sectors round its
// own centre, each with its own bounds, only the ones in view are drawn. The mesh stays as the parent (hide it and they all hide). up: metres of height the shader adds or takes away; r0: what lies
// nearer the centre than this stays one piece (or every sector's box would reach the middle, and none would ever be out of view).
function sectorCut(m, n, up, r0) {
  const g = m.geometry, P = g.attributes.position, I = g.index; if (!I || !P || m.userData.cut) return []; m.userData.cut = true; if (!g.boundingBox) g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), L = Array.from({ length: n + 1 }, () => []), out = [];
  for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), d = I.getX(i + 2), x = (P.getX(a) + P.getX(b) + P.getX(d)) / 3 - c.x, z = (P.getZ(a) + P.getZ(b) + P.getZ(d)) / 3 - c.z; L[r0 && x * x + z * z < r0 * r0 ? n : Math.floor((Math.atan2(x, z) / TAU + 1) * n) % n].push(a, b, d); }
  L.forEach((ix, k) => { if (!ix.length) return; const q = new THREE.BufferGeometry(); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); q.setIndex(new THREE.BufferAttribute(new (P.count > 65535 ? Uint32Array : Uint16Array)(ix), 1));
    const bb = new THREE.Box3(), v = new THREE.Vector3(); for (const i of ix) bb.expandByPoint(v.fromBufferAttribute(P, i)); bb.min.y -= up || 0; bb.max.y += up || 0; q.boundingBox = bb; q.boundingSphere = bb.getBoundingSphere(new THREE.Sphere());
    const s = new THREE.Mesh(q, m.material); s.name = m.name + '#' + k; s.receiveShadow = m.receiveShadow; s.castShadow = m.castShadow; s.renderOrder = m.renderOrder; s.userData = Object.assign({}, m.userData); m.add(s); out.push(s); });
  g.setDrawRange(0, 0); return out;
}
// Depth first for a few meshes that hide themselves (rows of books seen along the shelf): the same triangles once more without colour, a hair further back, before everything else,
// so of each pixel only the front surface is lit. One plain draw per mesh; only the headset's build does it. Not for anything that sways or has holes.
function depthFirst(names) {
  if (!LEAN.on) return; const M = LEAN.dm || (LEAN.dm = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 })); M.name = 'leanDepth';
  for (const n of names) { const o = scene.getObjectByName(n); if (!o || o.userData.dfirst) continue; const d = new THREE.Mesh(o.geometry, M); d.name = 'depth:' + n; d.renderOrder = 0.01; d.castShadow = d.receiveShadow = false; d.userData.noEnv = true; d.matrixAutoUpdate = false; o.userData.dfirst = d; o.add(d); }
}

// ---------- the ground map where it says nothing ----------
// Every lit pixel reads the place's ground map (contact shade, what stands under cover, wet ground) and works out what it means: about a seventh of an interior's cost. For most
// materials the answer is the same everywhere: far scenery lies outside the map, and a baked room is all under cover with its contact shade already in the bake. Before the shaders
// compile, each material's meshes are sampled, and where the answer is one value it is written into the shader (k: 'o' = nothing applies, 'i' + cover in tenths = indoors).
const PATCH_SITE_OUT = 'vec2 sUV=vec2(0.0); float inSite=0.0; vec4 siteS=vec4(1.0,0.0,0.0,1.0); float hab=9.0; float aoK=0.0; float covK=0.0;\n';
const PATCH_SITE_IN = c => 'vec2 sUV=vec2(0.0); float inSite=1.0; vec4 siteS=vec4(1.0,' + c.toFixed(2) + ',0.0,4.0); float hab=9.0; float aoK=0.0; float covK=' + c.toFixed(2) + ';\n';
function leanSites() {
  if (!LEAN.on || window.__noLeanSite) return 0; const R = SHU.uSiteRect.value, x0 = R.x, z0 = R.y, x1 = x0 + 1 / R.z, z1 = z0 + 1 / R.w, by = new Map(), v = new THREE.Vector3(), mm = new THREE.Matrix4(); let done = 0; scene.updateMatrixWorld();
  scene.traverse(o => { if (!o.isMesh || !o.material || !o.geometry || !o.geometry.attributes.position) return; for (const m of [].concat(o.material)) if (m && m.isMeshStandardMaterial) { const e = by.get(m.name + '|' + String(m.customProgramCacheKey())) || { ms: new Set(), os: [], n: m.name }; e.ms.add(m); e.os.push(o); by.set(m.name + '|' + String(m.customProgramCacheKey()), e); } });
  for (const e of by.values()) { let out = true, ins = true, lo = 9, hi = -9, sum = 0, n = 0;
    for (const o of e.os) { const g = o.geometry, P = g.attributes.position, still = /^(static|model):/.test(o.name), pad = still ? 0.05 : 6; if (!BAKE.live || o.material !== o.userData.bkMat || !still || POOLS.length) ins = false; if (!g.boundingSphere) g.computeBoundingSphere();
      if (o.isInstancedMesh || g.isInstancedBufferGeometry) { ins = false; if (!o.isInstancedMesh) { out = false; continue; } const r = g.boundingSphere.radius + g.boundingSphere.center.length();
        for (let i = 0; i < o.count && out; i++) { o.getMatrixAt(i, mm); mm.premultiply(o.matrixWorld); v.setFromMatrixPosition(mm); const q = r * mm.getMaxScaleOnAxis() + 0.5; if (v.x > x0 - q && v.x < x1 + q && v.z > z0 - q && v.z < z1 + q) out = false; } continue; }
      if (g.isInstancedBufferGeometry || o.isSkinnedMesh) { out = ins = false; continue; }
      { const b = g.boundingBox || (g.computeBoundingBox(), g.boundingBox), w = b.clone().applyMatrix4(o.matrixWorld); if (!(w.max.x < x0 - pad || w.min.x > x1 + pad || w.max.z < z0 - pad || w.min.z > z1 + pad)) out = false; if (!isFinite(w.min.x) || P.count < 3) out = ins = false; }
      if (!ins) { if (!out) break; continue; }
      const st = Math.max(1, Math.floor(P.count / 1500)); for (let i = 0; i < P.count; i += st) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); const c = siteCover(v.x, v.z), k = Math.floor((v.x - x0) * R.z * SITE.w) + Math.floor((v.z - z0) * R.w * SITE.h) * SITE.w; const a = c > 0 && v.y < (SITE.ru[k] || 0) + 0.2 ? c : 0; lo = Math.min(lo, a); hi = Math.max(hi, a); sum += a; n++; } }
    const k = out ? 'o' : ins && n && hi - lo < 0.02 ? (hi < 0.02 ? 'o' : 'i' + Math.round(sum / n * 10)) : ins && n && lo > 0.45 ? 'i' + Math.round(sum / n * 10) : '';   // cover runs from 0.5 at a roof's edge to 1 inside; on a baked surface it only scales a faint warm fill
    if (!k) continue; done++;
    for (const m of e.ms) { const ck = m.customProgramCacheKey; Object.defineProperty(m, 'customProgramCacheKey', { value: function () { return ck.call(this) + '|' + k; }, writable: true, configurable: true, enumerable: false }); Object.defineProperty(m, 'leanSite', { value: k, writable: true, configurable: true, enumerable: false }); m.needsUpdate = true; } }
  LEAN.sites = { done, of: by.size }; return done;
}
