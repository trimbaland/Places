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
// are put into clusters of neighbours (2 to 48 at a time: a stand of tree cards is sorted card by card); after a move of 0.8 m (up to 8 m for hills and a sea) the clusters are laid out again near to far in the index buffer (a copy, no geometry
// work), one mesh a frame. Same triangles, same picture: the depth test then skips what is hidden. window.__noSort = 1 before boot turns it off.
const LSORT = { id: '', L: [], q: [], n: 0 }, _lsP = new THREE.Vector3(), _lsM = new THREE.Matrix4();
function leanSortList() {
  LSORT.id = LOC.id; LSORT.L = []; LSORT.q = []; for (let i = ILOD.length - 1; i >= 0; i--) if (ILOD[i].id !== LOC.id) ILOD.splice(i, 1); const use = new Map(), C = []; scene.updateMatrixWorld();
  scene.traverse(o => { if (o.userData.dfirst) o.userData.dfirst.geometry = o.geometry; if (/^depth:/.test(o.name)) return; const g = o.geometry; if (!o.isMesh || !g) return; use.set(g, (use.get(g) || 0) + 1); if (o.userData.bkGeo) use.set(o.userData.bkGeo, 9);
    if (o.isInstancedMesh || o.isSkinnedMesh || g.isInstancedBufferGeometry || o === skyMesh || Array.isArray(o.material) || !o.material || !g.attributes.position) return; const m = o.material, P = g.attributes.position, I = g.index;
    if ((o.userData.cutPad === undefined && o.userData.cutSea === undefined && (m.transparent || m.depthWrite === false || m.depthTest === false)) || g.groups.length || g.morphAttributes.position || g.userData.nyZ || (g.drawRange.count !== Infinity && g.drawRange.count !== 0) || g.drawRange.start) return;
    if (P.usage !== THREE.StaticDrawUsage || (I && I.usage !== THREE.StaticDrawUsage)) return; if ((I ? I.count : P.count) / 3 >= (window.__noCut ? 300 : 24)) C.push(o); });
  for (const o of C) if (use.get(o.geometry) === 1) { const e = { o, g: o.geometry, C: null, at: null }; if (!e.g.boundingSphere) e.g.computeBoundingSphere(); e.far = Math.pow(Math.max(1, Math.min(10, e.g.boundingSphere.radius / 50)), 2); LSORT.L.push(e); const pad = o.userData.cutSea !== undefined ? 2 : o.userData.cutPad; if (pad !== undefined || (o.frustumCulled && !o.material.isShaderMaterial)) leanCull(e, pad); }
}
function leanClusters(e) {
  const g = e.g, P = g.attributes.position, I = g.index, n = Math.floor((I ? I.count : P.count) / 3), src = I ? I.array : null; if (n >= 4194304) return false; const T = new Float32Array(n * 3), K = new Uint32Array(n);
  for (let t = 0; t < n; t++) { const a = src ? src[t * 3] : t * 3, c = src ? src[t * 3 + 1] : t * 3 + 1, d = src ? src[t * 3 + 2] : t * 3 + 2; K[t] = t; T[t * 3] = (P.getX(a) + P.getX(c) + P.getX(d)) / 3; T[t * 3 + 1] = (P.getY(a) + P.getY(c) + P.getY(d)) / 3; T[t * 3 + 2] = (P.getZ(a) + P.getZ(c) + P.getZ(d)) / 3; }
  const A = new (P.count > 65535 ? Uint32Array : Uint16Array)(n * 3), ks = Math.max(2, Math.min(48, Math.round(n / 1600) * 2)), m = Math.ceil(n / ks), Q = new Float32Array(m * 3), st = [0, n];
  // halve the triangles along their longest side until a cluster is left (a k-d tree's leaves: tight boxes, where a Morton curve's jumps made a few that reached across the room)
  while (st.length) { const hi = st.pop(), lo = st.pop(); if (hi - lo <= ks) continue; let x0 = 1e30, y0 = 1e30, z0 = 1e30, x1 = -1e30, y1 = -1e30, z1 = -1e30;
    for (let i = lo; i < hi; i++) { const t = K[i] * 3, x = T[t], y = T[t + 1], z = T[t + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    const c = x1 - x0 >= y1 - y0 && x1 - x0 >= z1 - z0 ? 0 : z1 - z0 >= y1 - y0 ? 2 : 1, mid = lo + Math.max(1, Math.round((hi - lo) / ks / 2)) * ks; let l = lo, r = hi - 1;
    while (l < r) { const pv = T[K[(l + r) >> 1] * 3 + c]; let i = l, j = r; while (i <= j) { while (T[K[i] * 3 + c] < pv) i++; while (T[K[j] * 3 + c] > pv) j--; if (i <= j) { const q = K[i]; K[i] = K[j]; K[j] = q; i++; j--; } } if (mid <= j) r = j; else if (mid >= i) l = i; else break; }
    st.push(lo, mid, mid, hi); }
  for (let i = 0; i < n; i++) { const t = K[i], j = Math.floor(i / ks); for (let c = 0; c < 3; c++) { A[i * 3 + c] = src ? src[t * 3 + c] : t * 3 + c; Q[j * 3 + c] += T[t * 3 + c]; } }
  for (let j = 0; j < m; j++) { const k = Math.min(ks, n - j * ks); Q[j * 3] /= k; Q[j * 3 + 1] /= k; Q[j * 3 + 2] /= k; }
  if (e.cut) { leanBoxes(e, A, ks, m, n); if (n >= 2000 && LLOD_IN.test(LOC.id) && !window.__noLod) leanLods(e, A, ks, m, n); }
  g.userData.ic0 = g.userData.ic0 || n * 3; const ni = new THREE.BufferAttribute(new A.constructor(e.cut ? n * 6 : A), 1); e.n = e.tot = n * 3; if (e.cut) g.setDrawRange(0, e.n); ni.setUsage(THREE.DynamicDrawUsage); g.setIndex(ni); e.src = A; e.C = Q; e.m = m; e.k = ks * 3; e.D = new Float64Array(m); return true;
}
function leanSortOne(e, p) {
  e.at = p.clone(); if (!e.C && !leanClusters(e)) return; _lsP.copy(p).applyMatrix4(_lsM.copy(e.o.matrixWorld).invert()); const Q = e.C, D = e.D, m = e.m, x = _lsP.x, y = _lsP.y, z = _lsP.z;
  if (!e.cut) { for (let j = 0; j < m; j++) { const a = Q[j * 3] - x, b = Q[j * 3 + 1] - y, c = Q[j * 3 + 2] - z; D[j] = Math.min(Math.round((a * a + b * b + c * c) * 64), 4e9) * 1048576 + j; } }   // distance and cluster number in one number: a plain numeric sort
  else { const S = e.s, B = e.B, H = e.H; H.fill(-1e30); e.pos.fill(0);   // by direction from the eye first, near to far within each: two directions never hide one another
    for (let j = 0; j < m; j++) { const a = Q[j * 3] - x, b = Q[j * 3 + 1] - y, c = Q[j * 3 + 2] - z, q = S < 2 ? 0 : Math.floor((Math.atan2(a, c) / TAU + 1) * S) % S; D[j] = (q * 1073741824 + Math.min(Math.round(Math.sqrt(a * a + b * b + c * c) * 256), 1073741823)) * 65536 + j;
      const r = j * 6, sp = Math.hypot(Math.max(0, Math.abs(B[r] - x) - B[r + 3]), Math.max(0, Math.abs(B[r + 1] - z) - B[r + 4])), h = (q * 3 + (sp < 4 / e.sc ? 0 : sp < 40 / e.sc ? 1 : 2)) * LCUT_H; for (let k = 0; k < 16; k++) { const v = B[r] * LCUT_D[k * 2] + B[r + 1] * LCUT_D[k * 2 + 1] + B[r + 3] * Math.abs(LCUT_D[k * 2]) + B[r + 4] * Math.abs(LCUT_D[k * 2 + 1]); if (v > H[h + k]) H[h + k] = v; }
      H[h + 16] = Math.max(H[h + 16], B[r + 2] + B[r + 5]); H[h + 17] = Math.max(H[h + 17], B[r + 5] - B[r + 2]);
      let l = 0; if (e.lod) { const dy = Math.max(0, Math.abs(B[r + 2] - y) - B[r + 5]), far = Math.sqrt(sp * sp + dy * dy) * e.sc * LLOD_K; while (l < e.lod.length && e.lod[l].h <= far) l++; e.lv[j] = l; } e.pos[q + 1] += l ? e.lod[l - 1].off[j + 1] - e.lod[l - 1].off[j] : j === m - 1 ? e.n - j * e.k : e.k; }
    for (let q = 0; q < S; q++) e.pos[q + 1] += e.pos[q]; }
  D.sort(); const out = e.g.index.array, A = e.src, mod = e.cut ? 65536 : 1048576; let w = 0; for (let i = 0; i < m; i++) { const j = D[i] % mod, l = e.lod ? e.lv[j] : 0, L = l && e.lod[l - 1], k = l ? L.A.subarray(L.off[j], L.off[j + 1]) : A.subarray(j * e.k, j * e.k + e.k); out.set(k, w); w += k.length; }
  if (e.cut) { out.copyWithin(w, 0, w); e.tot = w; e.g.setDrawRange(0, w); } e.g.index.needsUpdate = true; LSORT.n++;
}
// ---------- what is behind you is not sent ----------
// three leaves out a mesh only when its whole bounding sphere is out of view, and a merged room or a town round the viewer never is: half its triangles went to each eye for nothing.
// The clusters above are kept in 16 directions round the eye, each with three outlines (near, middle, far: how far it reaches in 16 compass directions, and up and down; one for all would stand as a tall block round the eye); before a mesh is drawn the directions
// out of view are dropped from its draw range (the index buffer holds the list twice, so a run may pass the seam). Exact for the camera that draws, so eyes, mirrors and captures each get
// their own; shadows see the whole mesh, for the range is put back after every draw. Meshes that move their own vertices: 0.35 m to spare (1.2 m for what sways), or userData.cutPad = metres;
// a sea whose shader sets its own level and the earth's curve: userData.cutSea = the level.
const LCUT_H = 18, LCUT_D = new Float64Array(32), _lcM = new THREE.Matrix4(); for (let k = 0; k < 16; k++) { LCUT_D[k * 2] = Math.cos(k * Math.PI / 8); LCUT_D[k * 2 + 1] = Math.sin(k * Math.PI / 8); }
function leanCull(e, pad) {
  if (window.__noCut) return; const o = e.o, g = e.g, G = g.attributes, n = (g.index ? g.index.count : G.position.count) / 3; e.cut = true; e.s = n < 1000 ? 1 : 16; e.pad = pad !== undefined ? pad : G.aWind || G.aSw || G.aPh || G.aPhase ? 1.2 : 0.35; e.H = new Float64Array(e.s * 3 * LCUT_H); { const w = o.matrixWorld.elements; e.sc = Math.hypot(w[0], w[1], w[2]) || 1; } e.pos = new Float64Array(e.s + 1); e.v = G.position.version;
  const b = o.onBeforeRender, a = o.onAfterRender; let sv = false, s0 = 0, c0 = 0;
  o.onBeforeRender = function (r, sc, cam, ...z) { b.call(this, r, sc, cam, ...z); const R = g.drawRange; sv = false; if (!e.C || o.geometry !== g || R.count !== e.tot || R.start || G.position.version !== e.v || window.__noCutNow) return; leanRun(e, cam); sv = true; s0 = R.start; c0 = R.count; R.start = LCUT.s; R.count = LCUT.c; };
  o.onAfterRender = function (...z) { if (sv) { g.drawRange.start = s0; g.drawRange.count = c0; sv = false; } a.apply(this, z); };
}
// ---------- lighter copies of small distant things ----------
// A lime on the bar is 160 triangles whether it is at your elbow or in a shop window thirty metres down the street, where it is five pixels wide. For each big mesh the engine makes up to five
// lighter lists of the same vertices: those closer together than h are drawn as one (only where normal, picture, colour and baked light agree, and never a corner of a triangle longer
// than 8 h, so walls and edges stay put), and what collapses is left out. A cluster takes the list whose h is under about 1.4 of the headset's pixels at its distance. window.__noLod = 1 turns it off.
// It costs a second or so of loading, so only the places over the triangle cap without it have it.
const LLOD_IN = /^(paris|paraty|library)$/, LLOD_K = 0.0012, LLOD_H = [0.01, 0.02, 0.04, 0.08, 0.2, 0.5, 1.2];
function leanLods(e, A, ks, m, n) {
  const g = e.g, G = g.attributes, P = G.position, nv = P.count, N = G.normal, mt = e.o.material, U = mt.map || mt.normalMap || mt.roughnessMap || !mt.isMeshStandardMaterial ? G.uv : null, C = mt.vertexColors ? G.color : null, B2 = G.uv2b, sc = e.sc; if (!N || G.aWind || G.aSw || G.aPh || G.aPhase) return; const R = g.boundingSphere ? g.boundingSphere.radius * sc : 50, S = 1 << Math.ceil(Math.log2(nv * 1.5)), H0 = new Int32Array(S), nx = new Int32Array(nv), rep = new Uint32Array(nv), lock = new Uint8Array(nv); let last = n * 3; e.lod = [];
  const px = new Float32Array(nv), py = new Float32Array(nv), pz = new Float32Array(nv), L = new Float32Array(n); for (let i = 0; i < nv; i++) { px[i] = P.getX(i); py[i] = P.getY(i); pz[i] = P.getZ(i); }
  for (let t = 0; t < n; t++) { const a = A[t * 3], b = A[t * 3 + 1], c = A[t * 3 + 2], d = (i, j) => (px[i] - px[j]) ** 2 + (py[i] - py[j]) ** 2 + (pz[i] - pz[j]) ** 2; L[t] = Math.max(d(a, b), d(b, c), d(c, a)); }
  for (const hw of LLOD_H) { if (hw / LLOD_K > R * 2 + 20 || e.lod.length > 4) break; const h = hw / sc, h8 = 64 * h * h; H0.fill(-1); lock.fill(0); let small = 0;
    for (let t = 0; t < n; t++) if (L[t] > h8) { lock[A[t * 3]] = lock[A[t * 3 + 1]] = lock[A[t * 3 + 2]] = 1; } else small++; if (small < n * 0.1) continue;
    for (let i = 0; i < nv; i++) { rep[i] = i; if (lock[i]) continue; const k = (Math.imul(Math.round(px[i] / h), 73856093) ^ Math.imul(Math.round(py[i] / h), 19349663) ^ Math.imul(Math.round(pz[i] / h), 83492791)) & (S - 1); let j = H0[k], f = 0;
      for (let c = 0; j >= 0 && c < 24; j = nx[j], c++) { if (Math.abs(px[i] - px[j]) > h || Math.abs(py[i] - py[j]) > h || Math.abs(pz[i] - pz[j]) > h || N.getX(i) * N.getX(j) + N.getY(i) * N.getY(j) + N.getZ(i) * N.getZ(j) < 0.35) continue;
        if (U && (Math.abs(U.getX(i) - U.getX(j)) > 0.3 || Math.abs(U.getY(i) - U.getY(j)) > 0.3)) continue; if (C && Math.abs(C.getX(i) - C.getX(j)) + Math.abs(C.getY(i) - C.getY(j)) + Math.abs(C.getZ(i) - C.getZ(j)) > 0.2) continue; if (B2 && (Math.abs(B2.getX(i) - B2.getX(j)) > 0.004 || Math.abs(B2.getY(i) - B2.getY(j)) > 0.004)) continue; rep[i] = j; f = 1; break; }
      if (!f) { nx[i] = H0[k]; H0[k] = i; } }
    const O = new A.constructor(n * 3), off = new Uint32Array(m + 1); let w = 0; for (let j = 0; j < m; j++) { off[j] = w; for (let t = j * ks, z = Math.min(n, t + ks); t < z; t++) { const a = rep[A[t * 3]], b = rep[A[t * 3 + 1]], c = rep[A[t * 3 + 2]]; if (a === b || b === c || c === a) continue; O[w++] = a; O[w++] = b; O[w++] = c; } } off[m] = w;
    if (w > last * 0.85) continue; last = w; e.lod.push({ h: hw, A: O.slice(0, w), off }); }
  if (!e.lod.length) e.lod = null; else e.lv = new Uint8Array(m);
}
const LCUT = { s: 0, c: 0, vis: new Uint8Array(16), out: new Uint8Array(48) };
function leanBoxes(e, A, ks, m, n) { const P = e.g.attributes.position, sea = e.o.userData.cutSea, B = e.B = new Float32Array(m * 6);   // each cluster's box: middle x, z, y and half sizes x, z, y
  for (let j = 0; j < m; j++) { let x0 = 1e30, y0 = 1e30, z0 = 1e30, x1 = -1e30, y1 = -1e30, z1 = -1e30; for (let i = j * ks * 3, t = Math.min(n, (j + 1) * ks) * 3; i < t; i++) { const x = P.getX(A[i]), y = sea === undefined ? P.getY(A[i]) : sea - (P.getX(A[i]) ** 2 + P.getZ(A[i]) ** 2) / 12.72e6, z = P.getZ(A[i]); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
    B.set([(x0 + x1) / 2, (z0 + z1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, (y1 - y0) / 2], j * 6); } }
function leanRun(e, cam) {
  const w = _lcM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(e.o.matrixWorld).elements, S = e.s, H = e.H, V = LCUT.vis, O = LCUT.out, N = S * 3, pad = e.pad / e.sc; for (let q = 0; q < N; q++) O[q] = H[q * LCUT_H] > -1e29 ? 1 : 0;
  for (let p = 0; p < 5; p++) { const r = p >> 1, g = p & 1 ? -1 : 1, nx = w[3] + g * w[r], ny = w[7] + g * w[4 + r], nz = w[11] + g * w[8 + r], d = w[15] + g * w[12 + r];   // left, right, bottom, top, near
    const l = Math.sqrt(nx * nx + nz * nz), t = (Math.atan2(nz, nx) / TAU + 1) * 16 % 16, k = Math.floor(t) % 16, f = (t - Math.floor(t)) * Math.PI / 8, k2 = (k + 1) % 16, u = l * Math.sin(Math.PI / 8 - f) / Math.sin(Math.PI / 8), v = l * Math.sin(f) / Math.sin(Math.PI / 8), lim = -d - pad * Math.sqrt(l * l + ny * ny);
    for (let q = 0; q < N; q++) if (O[q]) { const h = q * LCUT_H; if (u * H[h + k] + v * H[h + k2] + (ny > 0 ? ny * H[h + 16] : -ny * H[h + 17]) < lim) O[q] = 0; } }
  for (let q = 0; q < S; q++) V[q] = O[q * 3] | O[q * 3 + 1] | O[q * 3 + 2];
  if (S < 2) { LCUT.s = 0; LCUT.c = V[0] ? e.tot : 0; return; }
  let any = 0; for (let q = 0; q < S; q++) any += V[q]; if (!any) { LCUT.s = LCUT.c = 0; return; } if (any === S) { LCUT.s = 0; LCUT.c = e.tot; return; }
  let best = 0, end = 0, run = 0; for (let q = 0; q < S * 2; q++) { if (V[q % S]) run = 0; else if (++run > best && run <= S) { best = run; end = q; } }   // the longest gap; what is left is one run from the end of it
  const a = (end + 1) % S, c = S - best, b = a + c; LCUT.s = e.pos[a]; LCUT.c = (b > S ? e.tot + e.pos[b - S] : e.pos[b]) - e.pos[a];
}
function leanSortTick(all) {
  if (!LEAN.on || window.__noSort || window.__skyLastN === undefined || !LOC || SW.busy) return; if (LSORT.id !== LOC.id) { LSORT.t0 = performance.now(); leanSortList(); all = true; }
  const p = camera.position; if (ILOD.length) instLodTick(p); const qa = all || QA_STATE.freeze || /[?&]qa/.test(location.search); let one = null, best = 0.64;
  for (const e of LSORT.L) { if (e.g !== e.o.geometry || (e.at && e.n < 900)) continue; const d = e.at ? e.at.distanceToSquared(p) / e.far : 1e9; if (qa ? d > 0.0025 : d > best) { if (qa) leanSortOne(e, p); else { best = d; one = e; } } }
  if (one) leanSortOne(one, p); if (LSORT.t0) { LSORT.ms = Math.round(performance.now() - LSORT.t0); LSORT.t0 = 0; }
}
// Small instanced things strewn wide (blossoms, shells): beyond d metres a simpler shape stands in, or nothing at all (low = null, for what would be a pixel or two). Dealt out again after 2 m of walking.
const ILOD = [];
function instLod(im, low, d) {
  if (!LEAN.on || window.__noLod || !im) return; const N = im.count, C = im.instanceColor, e = { id: LOC && LOC.id, im, lo: null, d2: d * d, N, M: im.instanceMatrix.array.slice(), C: C ? C.array.slice() : null, at: null };
  if (low) { const q = e.lo = new THREE.InstancedMesh(low, im.material, N); if (C) q.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); q.name = im.name; q.castShadow = false; q.receiveShadow = im.receiveShadow; q.frustumCulled = false; q.renderOrder = im.renderOrder; q.userData = Object.assign({}, im.userData); im.parent.add(q); }
  im.frustumCulled = false; ILOD.push(e);
}
function instLodTick(p) {
  for (const e of ILOD) { if (e.id !== LOC.id || (e.at && e.at.distanceToSquared(p) < 4)) continue; e.at = p.clone(); let a = 0, b = 0; const put = (m, k, i) => { m.instanceMatrix.array.set(e.M.subarray(i * 16, i * 16 + 16), k * 16); if (e.C) m.instanceColor.array.set(e.C.subarray(i * 3, i * 3 + 3), k * 3); };
    for (let i = 0; i < e.N; i++) { const x = e.M[i * 16 + 12] - p.x, y = e.M[i * 16 + 13] - p.y, z = e.M[i * 16 + 14] - p.z; if (x * x + y * y + z * z < e.d2) put(e.im, a++, i); else if (e.lo) put(e.lo, b++, i); }
    for (const [m, n] of [[e.im, a], [e.lo, b]]) if (m) { m.count = n; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } }
}
// ---------- a helper for a place's afterMerge ----------
// Depth first for a few meshes that hide themselves (rows of books seen along the shelf): the same triangles once more without colour, a hair further back, before everything else,
// so of each pixel only the front surface is lit. One plain draw per mesh; only the headset's build does it. Not for anything that sways or has holes.
function depthFirst(names) {
  if (!LEAN.on) return; const M = LEAN.dm || (LEAN.dm = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 })); M.name = 'leanDepth';
  for (const n of names) { const o = scene.getObjectByName(n); if (!o || o.userData.dfirst) continue; const d = new THREE.Mesh(o.geometry, M); d.name = 'depth:' + n; d.renderOrder = 0.01; d.castShadow = d.receiveShadow = false; d.userData.noEnv = true; d.matrixAutoUpdate = false; d.onBeforeRender = (...z) => o.onBeforeRender(...z); d.onAfterRender = (...z) => o.onAfterRender(...z); o.userData.dfirst = d; o.add(d); }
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
