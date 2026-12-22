// ===================== 18 BAKE (R9 round 5, Dec 2026): offline-baked light on chosen surfaces, behind ?bake=1 =====================
// Approach B from the R9 review: the procedural geometry and its tiled material maps stay as they are; a place can ship
// irradiance maps baked offline (Blender Cycles, tools/bake/) for some of its static surfaces ("receivers"), and those
// surfaces then take their indirect light and their baked lamps' light from the maps instead of the engine's real-time
// approximations (hemisphere, room capture diffuse, rooms daylight falloff and corner AO, site AO and lamp pools, and the
// baked point lights). The sun stays dynamic (direct light and its shadows), so do specular reflections, the fire and any
// light that was not baked. Each baked lamp group is scaled every frame by its light's live intensity and colour, so the
// switches, the turn-down and the flicker carry on as before.
//  - Off unless the page is opened with ?bake=1 (or window.__bake = 1 before boot). Off = nothing here runs.
//  - The maps live in a separate bundle (build.py EXTRAS -> dist/places/<id>-bake.<hash>.js, PLACE_EXTRAS), fetched only
//    with the flag, so the place's own file and its download are unchanged.
//  - The bundle carries an FNV-1a hash of every receiver batch's positions, normals, uvs and index as exported. If any
//    batch differs in this build (a place edit moved a wall), nothing is changed: the place keeps its own lighting and the
//    reason is logged ([bake] fallback: ...). BAKE.status says what happened.
//  - Receivers are split out of their static batch into their own mesh (same material, cloned, plus a 'K' cache key),
//    re-indexed per (source vertex, uv2) so chart seams duplicate a vertex but every attribute is kept; the rest of the
//    batch keeps its triangles and its material.
//  - Encoding: RGBM on sqrt(E / scale), 8-bit PNG, one map per light group (see tools/bake/encode.py and the R9 report).
const BAKE = { want: false, mode: 'off', data: {}, live: false, status: 'off', meshes: [], U: null, D: null, lights: [], frame: 0, log: [] };
// R6.5: the layout of the baked light. 'off' (the default: the place's own lighting, nothing loaded), 'pages' (one receiver mesh per
// batch and page, 2D maps: the R6 runtime) or 'arrays' (one receiver mesh per batch, every page a layer of two texture arrays and
// a flat page id per vertex: ChatGPT's R6.4 design). From ?bake=1 / ?bake=arrays, window.__bake, or the switch ('places-bake').
try { const q = (location.search.match(/[?&]bake=([a-z0-9]+)/) || [])[1], w = window.__bake, ls = localStorage.getItem('places-bake');
  BAKE.mode = q === '1' || q === 'pages' || w === 1 || w === 'pages' ? 'pages' : q === 'arrays' || w === 'arrays' ? 'arrays' : q === '0' ? 'off' : (ls === 'pages' || ls === 'arrays') ? ls : 'off';
  BAKE.want = BAKE.mode !== 'off'; } catch (e) { }
function bakeData(d) { BAKE.data[d.place] = d; }
function bakeFnv(arr) { const b = new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength); let h = 0x811c9dc5; for (let i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(16).padStart(8, '0'); }
function bakeGeoHash(g) { const A = g.attributes; return { vc: A.position.count, ic: g.index ? g.index.count : 0, p: bakeFnv(A.position.array), n: bakeFnv(A.normal.array), u: A.uv ? bakeFnv(A.uv.array) : 'none', i: g.index ? bakeFnv(g.index.array) : 'none' }; }
function bakeFail(why) { BAKE.live = false; BAKE.status = 'fallback: ' + why; BAKE.log.push(BAKE.status); console.warn('[bake] fallback: ' + why + ' (the place keeps its own lighting)'); return false; }
// R6.5: a mode switch in the headset rebuilds the place in the same page: free the last attach's maps and forget its meshes
function bakeReset() {
  try { if (BAKE.arr && BAKE.arr.texS) { BAKE.arr.texS.dispose(); BAKE.arr.texL.dispose(); } if (BAKE.pages) for (const P of BAKE.pages.values()) new Set(P.t.map(u => u.value)).forEach(t => t && t.dispose()); } catch (e) { }
  BAKE.live = false; BAKE.meshes = []; BAKE.D = null; BAKE.frame = 0; BAKE.pages = null; BAKE.arr = null; BAKE.readyMs = 0; BAKE.mib = 0; BAKE.batches = 0; BAKE.recvTris = 0; BAKE.status = 'off';
}
// fetched before the place's stages run (boot, placeSwap)
async function bakeLoad(pid) {
  if (!BAKE.want || BAKE.data[pid] || typeof PLACE_EXTRAS === 'undefined' || !PLACE_EXTRAS[pid] || !PLACE_EXTRAS[pid].bake) return;
  try { await loadScript(PLACE_EXTRAS[pid].bake); } catch (e) { BAKE.log.push('bake data did not load for ' + pid); }
}
// after LOC.afterMerge (boot and placeSwap): check every receiver batch, then split and attach
function bakeAttach() {
  bakeReset(); BAKE.t0 = performance.now();
  if (!BAKE.want) { BAKE.status = 'off'; return false; }
  const D = LOC && BAKE.data[LOC.id]; if (!D) return bakeFail('no baked data for ' + (LOC && LOC.id));
  if (!renderer || !renderer.capabilities.isWebGL2) return bakeFail('needs WebGL2');
  if (D.schema === 3) return bakeAttach3(D);
  const plan = [];
  for (const R of D.receivers) {
    const o = scene.getObjectByName(R.batch); if (!o || !o.isMesh || !o.geometry) return bakeFail('batch ' + R.batch + ' is missing');
    const h = bakeGeoHash(o.geometry);
    for (const k of ['vc', 'ic', 'p', 'n', 'u', 'i']) if (h[k] !== R.h[k]) return bakeFail(R.batch + ' ' + ({ vc: 'vertex count', ic: 'index count', p: 'positions', n: 'normals', u: 'uvs', i: 'index' })[k] + ' differ (' + h[k] + ' here, ' + R.h[k] + ' baked)');
    if (!o.matrixWorld.equals(new THREE.Matrix4())) return bakeFail(R.batch + ' is not at the origin');
    if (R.uv2.length !== R.tris.length * 6) return bakeFail(R.batch + ' uv2 table is the wrong length');
    plan.push([o, R]); }
  const U = BAKE.U = bakeUniforms(D);
  for (const [o, R] of plan) BAKE.meshes.push(bakeSplit(o, R));
  BAKE.D = D; BAKE.lights = bakeLightMap(D); BAKE.live = true;
  const tri = D.receivers.reduce((a, R) => a + R.tris.length, 0);
  BAKE.status = 'on: ' + tri + ' receiver triangles in ' + plan.length + ' batches, ' + D.groups.length + ' maps ' + D.size + 'px (' + D.ver + ')';
  console.info('[bake] ' + BAKE.status); return true;
}
function bakeUniforms(D) {
  const U = { uBk: { value: 0 }, uBkProbe: { value: 0 }, uBkUV: { value: 0 }, uBkR: { value: D.enc.Rs }, uBkPL: { value: new Array(16).fill(0) },
    uBkG: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector3()) } };
  D.groups.forEach((G, i) => { const t = new THREE.Texture(); t.flipY = true; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.encoding = THREE.LinearEncoding; t.premultiplyAlpha = false; G.tex = t; U['tBk' + i] = { value: null };
    const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; U['tBk' + i].value = t; G.ready = true; if (D.groups.every(g => g.ready)) U.uBk.value = BAKE.live ? 1 : 0; }; im.src = G.map; });
  for (let i = D.groups.length; i < 5; i++) U['tBk' + i] = { value: null };
  return U;
}
// split the receivers out of their batch: the batch keeps every other triangle; the new mesh gets each receiver triangle with
// all of the batch's attributes, plus uv2b, re-indexed per (source vertex, uv2) so seams duplicate a vertex but nothing else moves
function bakeSplit(o, R, opt) {
  // opt (schema 3): P = the page, part = a name suffix, drop = the triangles to take out of the batch (given once, with the last part;
  // until then the batch keeps its index, so every part reads the same source triangles)
  opt = opt || {}; const g = o.geometry, A = g.attributes, src = (opt.src || (opt.src = g.index ? g.index.array : null)), nt = (src ? src.length : A.position.count) / 3, rs = opt.P ? opt.drop : new Set(R.tris);
  const keep = []; if (rs) for (let t = 0; t < nt; t++) if (!rs.has(t)) for (let k = 0; k < 3; k++) keep.push(src ? src[t * 3 + k] : t * 3 + k);
  const IA = A.position.count > 65535 ? Uint32Array : Uint16Array;
  const map = new Map(), vsrc = [], vuv = [], idx = [];
  R.tris.forEach((t, j) => { for (let k = 0; k < 3; k++) { const s = src ? src[t * 3 + k] : t * 3 + k, u = R.uv2[j * 6 + k * 2], v = R.uv2[j * 6 + k * 2 + 1], key = s + '|' + u + '|' + v;
    let n = map.get(key); if (n === undefined) { n = vsrc.length; map.set(key, n); vsrc.push(s); vuv.push(u, v); } idx.push(n); } });
  const ng = new THREE.BufferGeometry();
  for (const k in A) { const a = A[k], sz = a.itemSize, arr = new a.array.constructor(vsrc.length * sz);
    vsrc.forEach((s, n) => { for (let c = 0; c < sz; c++) arr[n * sz + c] = a.array[s * sz + c]; }); ng.setAttribute(k, new THREE.BufferAttribute(arr, sz, a.normalized)); }
  ng.setAttribute('uv2b', new THREE.BufferAttribute(new Float32Array(vuv), 2)); ng.setIndex(new THREE.BufferAttribute(new (vsrc.length > 65535 ? Uint32Array : Uint16Array)(idx), 1));
  if (opt.P) ng.setAttribute('aBkA', new THREE.BufferAttribute(new Float32Array(vsrc.length * 4).fill(opt.P.i || 0), 4));   // R6.5: the page, for the debug view
  ng.computeBoundingSphere(); ng.computeBoundingBox();
  if (rs) { g.setIndex(new THREE.BufferAttribute(new IA(keep), 1)); g.computeBoundingSphere(); }
  // three materials per receiver mesh: the production one (baked light compiled in), the source batch's own material (the engine's
  // lighting, drawn while the maps decode and for A/B: window.__bkOff) and the probe's switchable variant (made when calibrating)
  const m = bakeMat(o.material, true, R.k, opt.P), mesh = new THREE.Mesh(ng, m);
  mesh.userData.bkMats = { bake: m, src: o.material, P: opt.P };
  mesh.name = o.name + ':baked' + (opt.part ? ':' + opt.part : ''); mesh.castShadow = o.castShadow; mesh.receiveShadow = o.receiveShadow; mesh.renderOrder = o.renderOrder; mesh.layers.mask = o.layers.mask; mesh.frustumCulled = o.frustumCulled;
  mesh.userData = Object.assign({}, o.userData, { baked: true, bkMats: mesh.userData.bkMats }); mesh.matrixAutoUpdate = o.matrixAutoUpdate; mesh.position.copy(o.position); mesh.quaternion.copy(o.quaternion); mesh.scale.copy(o.scale); mesh.updateMatrix();
  (o.parent || scene).add(mesh); mesh.updateMatrixWorld(true);
  mesh.userData.bakeSrc = o; return mesh;
}
function bakeMat(m0, stat, K, P) {
  const m = m0.clone(), n = P ? 7 : 5;
  m.userData = Object.assign({}, m0.userData, { baked: true, bkK: { value: (K || []).concat(new Array(n).fill(1)).slice(0, n) } });   // this receiver class's own factor per group (calibration)
  m.name = m0.name; if (P) m.userData.bkP = P;
  const ob = m0.onBeforeCompile, ck = m0.customProgramCacheKey;
  m.onBeforeCompile = (sh, r) => { if (ob) ob.call(m0, sh, r); bakePatch(sh, stat, P); sh.uniforms.uBkK = m.userData.bkK;
    if (P && P !== 'A') { sh.uniforms.uBkG = P.G; sh.uniforms.tBk0 = P.t[0]; sh.uniforms.tBk1 = P.t[1]; sh.uniforms.tBk2 = P.t[2]; } };
  m.customProgramCacheKey = () => (ck ? ck.call(m0) : '') + (P === 'A' ? 'KA' : P ? 'K3' : 'K') + (stat ? 'S' : '');
  return m;
}
const GLSL_BAKE_PARS = `
uniform float uBk; uniform float uBkProbe; uniform float uBkUV; uniform float uBkR; uniform float uBkPL[16]; uniform vec3 uBkG[5]; uniform float uBkK[5];
uniform sampler2D tBk0; uniform sampler2D tBk1; uniform sampler2D tBk2; uniform sampler2D tBk3; uniform sampler2D tBk4;
varying vec2 vBkUv;
// RGBM on the square root: s = rgb * m * Rs, E = s^2 (the scale of each map is folded into uBkG)
vec3 bkDec(vec4 c) { vec3 s = c.rgb * c.a * uBkR; return s * s; }
// the sky map is RGBM: blending encoded texels first is wrong where M changes (ChatGPT's R6 test: 13-100 % p99 error).
// Decode four texels, then blend them (< 0.5 % in the same test). WebGL2 only, as is all baking.
vec3 bkSkyF(vec2 uv) { vec2 sz = vec2(textureSize(tBk0, 0)); vec2 p = uv * sz - 0.5, f = fract(p); ivec2 i = ivec2(floor(p)), mx = ivec2(sz) - 1;
  vec3 a = bkDec(texelFetch(tBk0, clamp(i, ivec2(0), mx), 0)), b = bkDec(texelFetch(tBk0, clamp(i + ivec2(1, 0), ivec2(0), mx), 0));
  vec3 c = bkDec(texelFetch(tBk0, clamp(i + ivec2(0, 1), ivec2(0), mx), 0)), d = bkDec(texelFetch(tBk0, clamp(i + ivec2(1, 1), ivec2(0), mx), 0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
vec3 bkIrr(vec2 uv) {
  vec3 e = uBkG[0] * uBkK[0] * bkSkyF(uv);
  if (uBkG[1].x + uBkG[1].y + uBkG[1].z > 0.0) e += uBkG[1] * uBkK[1] * bkDec(texture2D(tBk1, uv));   // uniform tests: a group that is off isn't read
  if (uBkG[2].x + uBkG[2].y + uBkG[2].z > 0.0) e += uBkG[2] * uBkK[2] * bkDec(texture2D(tBk2, uv));
  if (uBkG[3].x + uBkG[3].y + uBkG[3].z > 0.0) e += uBkG[3] * uBkK[3] * bkDec(texture2D(tBk3, uv));
  if (uBkG[4].x + uBkG[4].y + uBkG[4].z > 0.0) e += uBkG[4] * uBkK[4] * bkDec(texture2D(tBk4, uv));
  return e; }
`;
// schema 3 (R9 round 6, the whole suite): per page, tBk0 = sky RGBM on sqrt (as above), tBk1/tBk2 = up to three lamp groups each,
// one per RGB channel, sqrt-encoded mono (alpha unused: browsers lose RGB where alpha is 0). uBkG[0] = sky, [1..6] = the page's
// channels in order, each the group's live gain x its colour x the channel's scale. Three textures read per pixel at most.
const GLSL_BAKE_PARS3 = `
uniform float uBk; uniform float uBkProbe; uniform float uBkUV; uniform float uBkR; uniform float uBkPL[16]; uniform vec3 uBkG[7]; uniform float uBkK[7]; uniform float uBkDbg; uniform float uBkEnv;
uniform sampler2D tBk0; uniform sampler2D tBk1; uniform sampler2D tBk2;
varying vec2 vBkUv; flat varying vec4 vBkA;
uniform float uBkHemi; uniform vec3 uBkHs; uniform vec3 uBkHg; uniform vec3 uBkHs0; uniform vec3 uBkHg0; float bkW = 1.0;
// R6.5: a sky map captured from the engine's hemisphere light follows its sky AND ground colours by the surface's facing
// (a ceiling sees the ground colour), not one gain: now over capture, per pixel. Off (1) for an offline bake.
vec3 bkHemi() { if (uBkHemi < 0.5) return vec3(1.0); return mix(uBkHg, uBkHs, bkW) / max(mix(uBkHg0, uBkHs0, bkW), vec3(1e-4)); }
vec3 bkDec(vec4 c) { vec3 s = c.rgb * c.a * uBkR; return s * s; }
// the sky map is RGBM: blending encoded texels first is wrong where M changes (ChatGPT's R6 test: 13-100 % p99 error).
// Decode four texels, then blend them (< 0.5 % in the same test). WebGL2 only, as is all baking.
vec3 bkSkyF(vec2 uv) { vec2 sz = vec2(textureSize(tBk0, 0)); vec2 p = uv * sz - 0.5, f = fract(p); ivec2 i = ivec2(floor(p)), mx = ivec2(sz) - 1;
  vec3 a = bkDec(texelFetch(tBk0, clamp(i, ivec2(0), mx), 0)), b = bkDec(texelFetch(tBk0, clamp(i + ivec2(1, 0), ivec2(0), mx), 0));
  vec3 c = bkDec(texelFetch(tBk0, clamp(i + ivec2(0, 1), ivec2(0), mx), 0)), d = bkDec(texelFetch(tBk0, clamp(i + ivec2(1, 1), ivec2(0), mx), 0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
vec3 bkIrr(vec2 uv) {
  vec3 e = uBkG[0] * uBkK[0] * bkHemi() * bkSkyF(uv);
  vec3 a = texture2D(tBk1, uv).rgb; a *= a;
  e += uBkG[1] * uBkK[1] * a.r + uBkG[2] * uBkK[2] * a.g + uBkG[3] * uBkK[3] * a.b;
  if (dot(uBkG[4] + uBkG[5] + uBkG[6], vec3(1.0)) > 0.0) { vec3 b = texture2D(tBk2, uv).rgb; b *= b; e += uBkG[4] * uBkK[4] * b.r + uBkG[5] * uBkK[5] * b.g + uBkG[6] * uBkK[6] * b.b; }
  return e; }
`;
// R6.5 arrays (ChatGPT's R6.4 design): one program for every page. vBkA = (layer, channel groups x3), vBkB = (sky scale, channel
// scales x3), flat per triangle; uBkGA = every group's live gain (0 sky, 7 nothing). Sky: decode four texels, then blend.
const GLSL_BAKE_PARSA = `
uniform float uBk; uniform float uBkProbe; uniform float uBkUV; uniform float uBkR; uniform float uBkPL[16]; uniform vec3 uBkGA[8]; uniform float uBkK[7]; uniform float uBkDbg; uniform float uBkEnv;
uniform highp sampler2DArray tBkS; uniform highp sampler2DArray tBkL;
varying vec2 vBkUv; flat varying vec4 vBkA; flat varying vec4 vBkB;
uniform float uBkHemi; uniform vec3 uBkHs; uniform vec3 uBkHg; uniform vec3 uBkHs0; uniform vec3 uBkHg0; float bkW = 1.0;
// R6.5: a sky map captured from the engine's hemisphere light follows its sky AND ground colours by the surface's facing
// (a ceiling sees the ground colour), not one gain: now over capture, per pixel. Off (1) for an offline bake.
vec3 bkHemi() { if (uBkHemi < 0.5) return vec3(1.0); return mix(uBkHg, uBkHs, bkW) / max(mix(uBkHg0, uBkHs0, bkW), vec3(1e-4)); }
vec3 bkDec(vec4 c) { vec3 s = c.rgb * c.a * uBkR; return s * s; }
vec3 bkSkyF(vec2 uv, int L) { vec2 sz = vec2(textureSize(tBkS, 0).xy); vec2 p = uv * sz - 0.5, f = fract(p); ivec2 i = ivec2(floor(p)), mx = ivec2(sz) - 1;
  vec3 a = bkDec(texelFetch(tBkS, ivec3(clamp(i, ivec2(0), mx), L), 0)), b = bkDec(texelFetch(tBkS, ivec3(clamp(i + ivec2(1, 0), ivec2(0), mx), L), 0));
  vec3 c = bkDec(texelFetch(tBkS, ivec3(clamp(i + ivec2(0, 1), ivec2(0), mx), L), 0)), d = bkDec(texelFetch(tBkS, ivec3(clamp(i + ivec2(1, 1), ivec2(0), mx), L), 0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
vec3 bkIrr(vec2 uv) { int L = int(vBkA.x + 0.5);
  vec3 e = uBkGA[0] * vBkB.x * bkHemi() * bkSkyF(uv, L);
  vec3 a = texture(tBkL, vec3(uv, float(L))).rgb; a *= a;
  e += uBkGA[int(vBkA.y + 0.5)] * (vBkB.y * a.r) + uBkGA[int(vBkA.z + 0.5)] * (vBkB.z * a.g) + uBkGA[int(vBkA.w + 0.5)] * (vBkB.w * a.b);
  return e; }
`;
const GLSL_BAKE_HUE = `vec3 bkHue(float x) { vec3 h = clamp(abs(fract(fract(x * 0.618034) + vec3(0.0, 2.0, 1.0) / 3.0) * 6.0 - 3.0) - 1.0, 0.0, 1.0); return 0.15 + 0.85 * h; }
`;
function bakePatch(sh, stat, P) {
  const U = BAKE.U; for (const k in U) sh.uniforms[k] = U[k];
  let vs = sh.vertexShader;
  const va = P === 'A' ? 'attribute vec4 aBkA; attribute vec4 aBkB; flat varying vec4 vBkA; flat varying vec4 vBkB;\n' : P ? 'attribute vec4 aBkA; flat varying vec4 vBkA;\n' : '';
  vs = 'attribute vec2 uv2b; varying vec2 vBkUv; uniform float uBkUV;\n' + va + vs.replace('#include <project_vertex>', '#include <project_vertex>\nvBkUv = uv2b;' + (P ? ' vBkA = aBkA;' : '') + (P === 'A' ? ' vBkB = aBkB;' : '') + '\nif (uBkUV > 0.5) gl_Position = vec4(uv2b * 2.0 - 1.0, 0.0, 1.0);');
  sh.vertexShader = vs;
  let fs = (P === 'A' ? GLSL_BAKE_PARSA + GLSL_BAKE_HUE : P ? GLSL_BAKE_PARS3 + GLSL_BAKE_HUE : GLSL_BAKE_PARS) + sh.fragmentShader;
  const C = THREE.ShaderChunk;
  // the probe (calibration): every face counts as front-facing when drawn into its uv2 chart
  fs = fs.replace('#include <normal_fragment_begin>', C.normal_fragment_begin.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;', 'float faceDirection = ( uBkUV > 0.5 || gl_FrontFacing ) ? 1.0 : - 1.0;'));
  fs = fs.replace('#include <lights_physical_fragment>', 'if (uBkProbe > 0.5) diffuseColor.rgb = vec3(0.18);\n#include <lights_physical_fragment>');
  // baked point lights add nothing here (their diffuse light is in the maps; on these matt surfaces their highlight is negligible)
  // stat (the production variant): the replaced code is compiled out; otherwise (the calibration probe's variant) a uniform, uBk,
  // switches between the two paths in one program
  const on = stat ? 'true' : '(uBk > 0.5)';
  fs = fs.replace('#include <lights_fragment_begin>', C.lights_fragment_begin.replace('pointLight = pointLights[ i ];', 'pointLight = pointLights[ i ];\n\t\tif ( ' + on + ' && uBkPL[ i ] > 0.5 ) pointLight.color = vec3( 0.0 );'));
  // the engine's own indirect light (site AO and pools, the rooms' daylight falloff and corner AO) is skipped: it is in the maps
  if (typeof PATCH_LIGHT !== 'undefined' && fs.indexOf(PATCH_LIGHT) >= 0) fs = fs.replace(PATCH_LIGHT, stat ? '\n' : '\nif (uBk < 0.5) ' + PATCH_LIGHT);
  if (typeof GLSL_ROOMS !== 'undefined' && fs.indexOf(GLSL_ROOMS) >= 0) fs = fs.replace(GLSL_ROOMS, stat ? '\n' : '\nif (uBk < 0.5) {' + GLSL_ROOMS + '}\n');
  // and replaced: hemisphere, ambient and the room capture's diffuse light give way to the maps (through iblIrradiance, so the
  // specular/diffuse energy split of the standard material still applies)
  // R6.5 (schema 3): uBkEnv 1 = keep the engine's room-capture diffuse beside the maps (engine-captured test maps leave it out),
  // -1 = a probe without it (how those test maps are captured), 0 = the maps replace it (an offline bake carries its own bounce)
  const env = P ? 'bkW = 0.5 + 0.5 * inverseTransformDirection(normal, viewMatrix).y;\nif (uBkEnv < -0.5) iblIrradiance = vec3(0.0);\n' : '', keep = P ? '(uBkEnv > 0.5 ? iblIrradiance : vec3(0.0)) + ' : '';
  fs = fs.replace('#include <lights_fragment_end>', env + (stat ? '{' : 'if (uBk > 0.5) {') + ' irradiance = vec3(0.0); iblIrradiance = ' + keep + 'bkIrr(vBkUv) * 3.14159265; }\n#include <lights_fragment_end>');
  // the probe writes the linear radiance of an 18% grey card lit by everything but the sun (set to 0 by bakeProbe)
  // R6.5 debug views (schema 3): 1 = each page/layer in its own colour over the lit surface, 2 = the baked light alone on 18% grey
  const dbg = P ? 'if (uBkDbg > 0.5 && uBkDbg < 1.5) gl_FragColor.rgb = mix(gl_FragColor.rgb, bkHue(vBkA.x), 0.6);\n' +
    'if (uBkDbg > 1.5) { vec3 bq = bkIrr(vBkUv) * 0.18;\n#if defined( TONE_MAPPING )\nbq = toneMapping(bq);\n#endif\ngl_FragColor = linearToOutputTexel(vec4(bq, 1.0)); }\n' : '';
  fs = fs.replace(/#include <dithering_fragment>\s*}\s*$/, '#include <dithering_fragment>\n' + dbg + 'if (uBkProbe > 0.5) gl_FragColor = vec4(reflectedLight.indirectDiffuse + reflectedLight.directDiffuse, 1.0);\n}\n');
  sh.fragmentShader = fs;
}
// which of three's point lights are baked: three orders lights as scene.traverseVisible meets them, shadow casters first
// (WebGLLights.setup, r128). A baked light is matched by position (the export recorded them).
function bakeLightMap(D) {
  const L = []; scene.traverseVisible(o => { if (o.isLight && o.layers.test(camera.layers)) L.push(o); });
  const order = L.map((o, i) => [o, i]).sort((a, b) => ((b[0].castShadow ? 1 : 0) - (a[0].castShadow ? 1 : 0)) || a[1] - b[1]).map(a => a[0]).filter(o => o.isPointLight);
  const out = order.map(o => { const p = o.getWorldPosition(new THREE.Vector3()); return D.lights.find(b => p.distanceTo(new THREE.Vector3(...b.pos)) < 0.02) || null; });
  order.forEach((o, i) => { if (out[i]) out[i].L = o; });
  BAKE.U.uBkPL.value = order.map((o, i) => out[i] ? 1 : 0).concat(new Array(16).fill(0)).slice(0, 16);
  return out;
}
// every frame (renderFrame): the maps' gains from the live lights. Sky: the hemisphere light (what the engine's daylight
// follows) plus the daylight fill lights; lamps: each baked light's intensity / its mult (its switch, flicker and turn-down)
// x its colour, shared by energy where a group has several lights.
function bakeTick() {
  const D = BAKE.D, U = BAKE.U; if (!D) return;
  if ((BAKE.frame++ % 120) === 0) bakeLightMap(D);
  if (window.__bkHold) return;   // the calibration sets the gains itself
  if (D.schema === 3) { const on3 = !window.__bkOff; U.uBk.value = on3 ? 1 : 0; return bakeTick3(D, on3); }
  const on = D.groups.every(g => g.ready) && !window.__bkOff; U.uBk.value = on ? 1 : 0;
  for (const m of BAKE.meshes) { const w = on ? m.userData.bkMats.bake : m.userData.bkMats.src; if (m.material !== w) m.material = w; }
  D.groups.forEach((G, i) => { const v = U.uBkG.value[i]; v.set(0, 0, 0);
    if (G.id === 'sky' && G.hemi0) return v.set(G.k, G.k, G.k);   // R6.5: the hemisphere ratio is worked out per pixel (bkHemi)
  if (G.id === 'sky') { const h = hemi ? hemi.intensity : 0, a = [].concat(G.a), bb = [].concat(G.b), A = c => a[Math.min(c, a.length - 1)] * G.k, B = c => bb[Math.min(c, bb.length - 1)] * G.k;   // a, b per channel (calibration)
      v.set(hemi.color.r * h * A(0), hemi.color.g * h * A(1), hemi.color.b * h * A(2));
      for (const b of D.lights) if (b.group === 'sky' && b.L) { v.x += b.L.color.r * b.L.intensity * B(0); v.y += b.L.color.g * b.L.intensity * B(1); v.z += b.L.color.b * b.L.intensity * B(2); }
    } else for (const b of D.lights) if (b.group === G.id && b.L) { const f = b.L.intensity / (b.mult || 1) * b.w * G.k; v.x += b.L.color.r * f; v.y += b.L.color.g * f; v.z += b.L.color.b * f; }
    if (G.scale) v.multiplyScalar(G.scale); });
}
// ---------- calibration probe (tools/bake/calibrate.py) ----------
// Draws the receivers into their uv2 charts (one texel per baked texel) with an 18% grey card's albedo and returns the linear
// radiance each texel would send, without the sun: path 'engine' = the place's own lighting, 'bake' = the maps with the
// gains in uBkG as they stand. Float32 RGB, rows bottom-up, base64.
function bakeProbe(path, size, page) {   // page (schema 3): only that page's receivers, each page has its own uv2 space
  const U = BAKE.U; size = size || BAKE.D.size || (page && BAKE.pages.get(page).src.size) || 1024;
  const all = BAKE.meshes, only = page ? all.filter(m => m.userData.bkMats.P && m.userData.bkMats.P.id === page) : all, off = all.filter(m => !only.includes(m)); off.forEach(m => m.visible = false); BAKE.meshes = only;
  try { return bakeProbe1(path, size); } finally { BAKE.meshes = all; off.forEach(m => m.visible = true); } }
function bakeProbe1(path, size) {
  const U = BAKE.U;
  const rt = new THREE.WebGLRenderTarget(size, size, { type: THREE.FloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const hid = []; scene.traverse(o => { if (o !== scene && o.visible && (o.isMesh || o.isPoints || o.isLine || o.isSprite) && !BAKE.meshes.includes(o)) { o.visible = false; hid.push(o); } });
  BAKE.meshes.forEach(m => { const M = m.userData.bkMats; if (!M.dyn) M.dyn = bakeMat(M.src, false, M.bake.userData.bkK.value, M.P); M.keep = m.material; m.material = M.dyn; });
  const sv = BAKE.meshes.map(m => [m.frustumCulled, m.material.side, m.material.depthTest, m.material.depthWrite]);
  BAKE.meshes.forEach(m => { m.frustumCulled = false; m.material.side = THREE.DoubleSide; m.material.depthTest = false; m.material.depthWrite = false; m.material.needsUpdate = true; });
  const sun = sunLight.intensity, prev = renderer.getRenderTarget(), bk = U.uBk.value, cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha();
  sunLight.intensity = 0; U.uBkUV.value = 1; U.uBkProbe.value = 1; U.uBk.value = path === 'bake' ? 1 : 0;
  const out = new Float32Array(size * size * 4);
  try { renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, size, size, out); }
  finally { renderer.setRenderTarget(prev); renderer.setClearColor(cc, ca); sunLight.intensity = sun; U.uBkUV.value = 0; U.uBkProbe.value = 0; U.uBk.value = bk;
    hid.forEach(o => o.visible = true); BAKE.meshes.forEach((m, i) => { [m.frustumCulled, m.material.side, m.material.depthTest, m.material.depthWrite] = sv[i]; m.material.needsUpdate = true; m.material = m.userData.bkMats.keep; }); rt.dispose(); }
  const b = new Uint8Array(out.buffer); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s);
}

// ---------- schema 3 (R9 round 6): the whole suite, per-room pages ----------
// D = { schema: 3, place, ver, enc: { Rs }, maxMiB, groups: [{ id, k, a?, b? }],
//   pages: [{ id, room, size, sky: url, lamps: [url, url?], ch: [group id per channel, up to 6], sSky, sCh: [scale per channel] }],
//   receivers: [{ batch, h, page, k?, tris, uv2 }], lights: [...] }
// A batch may appear in several receivers (one per page); every receiver of a batch is split out in one pass. A model mesh
// ('model:<cluster>:0:<material>', 18_models.js) is a receiver like any static batch. Pages stay resident (all decoded and
// uploaded at load: no texture uploads in a headset session); D.maxMiB (default 64) is the GPU memory they may take.
function bakeTex(url, P, D) { const t = new THREE.Texture(); t.flipY = true; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.encoding = THREE.LinearEncoding; t.premultiplyAlpha = false; P.wait++;
  const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; if (--P.wait === 0) { P.ready = true; if (renderer && renderer.initTexture) P.t.forEach(u => u.value && renderer.initTexture(u.value)); } }; im.onerror = () => BAKE.log.push('page ' + P.id + ' map did not decode'); im.src = url; return t; }
// R6.5: a receiver's batch is found by its content, not only its name: name#n is the n-th batch of that name in the export,
// but which batches are visible at load (the turn-down group after dark) can change that count. So: every mesh of that name
// whose geometry hash and world matrix match the export's; the n-th of those if several match (identical copies).
function bakeFind(R, cache) {
  const name = R.batch.replace(/#\d+$/, ''); if (cache.has(R.batch)) return cache.get(R.batch);
  const c = []; scene.traverse(o => { if (o.isMesh && o.name === name && o.geometry && !o.userData.baked) c.push(o); });
  if (!c.length) return 'batch ' + R.batch + ' is missing';
  const why = [], hit = c.filter(o => { const h = bakeGeoHash(o.geometry); for (const k of ['vc', 'ic', 'p', 'n', 'u', 'i']) if (h[k] !== R.h[k]) { why.push(({ vc: 'vertex count', ic: 'index count', p: 'positions', n: 'normals', u: 'uvs', i: 'index' })[k] + ' differ (' + h[k] + ' here, ' + R.h[k] + ' baked)'); return false; }
    o.updateMatrixWorld(true); const e = o.matrixWorld.elements, w = R.wm || new THREE.Matrix4().elements; for (let j = 0; j < 16; j++) if (Math.abs(e[j] - w[j]) > 1e-4) { why.push('world matrix differs'); return false; } return true; });
  const occ = +(R.batch.match(/#(\d+)$/) || [0, 0])[1], same = hit.filter(o => bakeGeoHash(o.geometry).p === R.h.p);
  const o = hit.length ? hit[Math.min(occ, hit.length - 1)] : null; if (!o) return R.batch + ': ' + why[0];
  if (same.length > 1 && occ >= same.length) return R.batch + ': only ' + same.length + ' copies here';
  cache.set(R.batch, o); return o;
}
function bakeAttach3(D) {
  const pages = new Map(), by = new Map(), cache = new Map(), arrays = BAKE.mode === 'arrays';
  let mib = 0; for (const p of D.pages) mib += p.size * p.size * 4 * (arrays ? 2 : 1 + p.lamps.length) / 1048576;
  if (mib > (D.maxMiB || 64)) return bakeFail('pages need ' + mib.toFixed(1) + ' MiB, over ' + (D.maxMiB || 64));
  for (const p of D.pages) { if (p.ch.length > 3 * p.lamps.length || p.ch.length > (arrays ? 3 : 6)) return bakeFail('page ' + p.id + ' has more channels than maps'); for (const c of p.ch) if (!D.groups.find(g => g.id === c)) return bakeFail('page ' + p.id + ' channel ' + c + ' is not a group');
    if (arrays && p.size !== D.pages[0].size) return bakeFail('arrays need every page the same size'); }
  for (const R of D.receivers) {
    if (!D.pages.find(p => p.id === R.page)) return bakeFail('receiver ' + R.batch + ' names page ' + R.page + ', not in the data');
    if (!by.has(R.batch)) { const o = bakeFind(R, cache); if (typeof o === 'string') return bakeFail(o);
      if (!R.wm && !o.matrixWorld.equals(new THREE.Matrix4())) return bakeFail(R.batch + ' is not at the origin');
      by.set(R.batch, { o, list: [] }); }
    if (R.uv2.length !== R.tris.length * 6) return bakeFail(R.batch + ' uv2 table is the wrong length');
    by.get(R.batch).list.push(R); }
  for (const { o, list } of by.values()) { const seen = new Set(); for (const R of list) for (const t of R.tris) { if (seen.has(t)) return bakeFail(R.batch + ' triangle ' + t + ' is on two pages'); seen.add(t); } }
  BAKE.U = bakeUniforms3(D);
  D.pages.forEach((p, i) => { const P = { id: p.id, i, src: p, wait: 0, ready: false, G: { value: new Array(7).fill(0).map(() => new THREE.Vector3()) }, t: [{ value: null }, { value: null }, { value: null }] };
    if (!arrays) { P.t[0].value = bakeTex(p.sky, P, D); p.lamps.forEach((u, j) => P.t[1 + j].value = bakeTex(u, P, D)); if (!P.t[2].value) P.t[2].value = P.t[1].value; }
    pages.set(p.id, P); });
  BAKE.pages = pages;
  if (arrays) { BAKE.gi = bakeGroupIndex(D); bakeArrays(D);
    for (const { o, list } of by.values()) BAKE.meshes.push(bakeSplitA(o, list)); }
  else for (const { o, list } of by.values()) {
    const all = new Set(); list.forEach(R => R.tris.forEach(t => all.add(t)));
    list.forEach((R, j) => BAKE.meshes.push(bakeSplit(o, R, { P: pages.get(R.page), drop: j === list.length - 1 ? all : null, part: list.length > 1 ? R.page : '' }))); }
  BAKE.D = D; BAKE.lights = bakeLightMap(D); BAKE.live = true; BAKE.mib = mib; BAKE.batches = by.size;
  const tri = BAKE.recvTris = D.receivers.reduce((a, R) => a + R.tris.length, 0);
  BAKE.status = BAKE.mode + ': ' + tri + ' receiver triangles in ' + by.size + ' batches, ' + BAKE.meshes.length + ' meshes, ' + D.pages.length + (arrays ? ' layers' : ' pages') + ', ' + mib.toFixed(1) + ' MiB (' + D.ver + ')';
  console.info('[bake] ' + BAKE.status); return true;
}
function bakeUniforms3(D) { return { uBk: { value: 0 }, uBkProbe: { value: 0 }, uBkUV: { value: 0 }, uBkR: { value: D.enc.Rs }, uBkPL: { value: new Array(16).fill(0) }, uBkDbg: { value: 0 }, uBkEnv: { value: D.keepEnv ? 1 : 0 }, uBkHemi: { value: 0 }, uBkHs: { value: new THREE.Vector3() }, uBkHg: { value: new THREE.Vector3() }, uBkHs0: { value: new THREE.Vector3() }, uBkHg0: { value: new THREE.Vector3() },
  uBkGA: { value: new Array(8).fill(0).map(() => new THREE.Vector3()) }, tBkS: { value: null }, tBkL: { value: null } }; }
// arrays: the sky group is slot 0, the others 1.. in the data's order, 7 = nothing (gain 0)
function bakeGroupIndex(D) { const m = { sky: 0 }; let n = 1; for (const G of D.groups) if (G.id !== 'sky') m[G.id] = n++; return m; }
// the two texture arrays, made straight in WebGL2 (texStorage3D, one texSubImage3D a layer from the decoded page image, the
// same unpack state three uses for the page textures: flipped, not premultiplied, no colour conversion) and handed to three as
// already-uploaded DataTexture2DArrays. Layer i = page i. All layers are resident; uploaded once, when every image has decoded.
function bakeArrays(D) {
  const N = D.pages.length, S = D.pages[0].size, A = BAKE.arr = { n: N, size: S, ready: false, wait: 0, sky: [], lamp: [] };
  const done = () => { if (--A.wait > 0) return; const gl = renderer.getContext(), t0 = performance.now();
    const mk = (imgs) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, S, S, N);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      imgs.forEach((im, i) => { if (im) gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, S, S, 1, gl.RGBA, gl.UNSIGNED_BYTE, im); });
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
      const T = new THREE.DataTexture2DArray(null, S, S, N); const pr = renderer.properties.get(T); pr.__webglTexture = t; pr.__webglInit = true; return T; };
    A.texS = mk(A.sky); A.texL = mk(A.lamp); A.uploadMs = Math.round(performance.now() - t0);
    if (renderer.resetState) renderer.resetState(); else renderer.state.reset();
    BAKE.U.tBkS.value = A.texS; BAKE.U.tBkL.value = A.texL; A.sky = A.lamp = null; A.ready = true; BAKE.readyMs = Math.round(performance.now() - BAKE.t0); };
  const load = (url, arr, i) => { A.wait++; const im = new Image(); im.onload = () => { arr[i] = im; done(); }; im.onerror = () => { BAKE.log.push('layer ' + i + ' did not decode'); done(); }; im.src = url; };
  D.pages.forEach((p, i) => { load(p.sky, A.sky, i); if (p.lamps[0]) load(p.lamps[0], A.lamp, i); });
}
// arrays: every receiver triangle of a batch, on whatever page, goes into one mesh; each vertex carries its page's layer and
// channel groups (aBkA) and scales (aBkB), constant over a triangle (flat). A vertex on two pages is two vertices.
function bakeSplitA(o, list) {
  const g = o.geometry, A = g.attributes, src = g.index ? g.index.array : null, nt = (src ? src.length : A.position.count) / 3, gi = BAKE.gi;
  const drop = new Set(); list.forEach(R => R.tris.forEach(t => drop.add(t)));
  const keep = []; for (let t = 0; t < nt; t++) if (!drop.has(t)) for (let k = 0; k < 3; k++) keep.push(src ? src[t * 3 + k] : t * 3 + k);
  const map = new Map(), vsrc = [], vuv = [], va = [], vb = [], idx = [];
  for (const R of list) { const P = BAKE.pages.get(R.page), p = P.src, ch = [0, 1, 2].map(j => p.ch[j] !== undefined ? gi[p.ch[j]] : 7), sc = [p.sSky || 1].concat([0, 1, 2].map(j => (p.sCh && p.sCh[j]) || 0));
    R.tris.forEach((t, j) => { for (let k = 0; k < 3; k++) { const s = src ? src[t * 3 + k] : t * 3 + k, u = R.uv2[j * 6 + k * 2], v = R.uv2[j * 6 + k * 2 + 1], key = s + '|' + u + '|' + v + '|' + P.i;
      let n = map.get(key); if (n === undefined) { n = vsrc.length; map.set(key, n); vsrc.push(s); vuv.push(u, v); va.push(P.i, ch[0], ch[1], ch[2]); vb.push(...sc); } idx.push(n); } }); }
  const ng = new THREE.BufferGeometry();
  for (const k in A) { const a = A[k], sz = a.itemSize, arr = new a.array.constructor(vsrc.length * sz);
    vsrc.forEach((s, n) => { for (let c = 0; c < sz; c++) arr[n * sz + c] = a.array[s * sz + c]; }); ng.setAttribute(k, new THREE.BufferAttribute(arr, sz, a.normalized)); }
  ng.setAttribute('uv2b', new THREE.BufferAttribute(new Float32Array(vuv), 2)); ng.setAttribute('aBkA', new THREE.BufferAttribute(new Float32Array(va), 4)); ng.setAttribute('aBkB', new THREE.BufferAttribute(new Float32Array(vb), 4));
  ng.setIndex(new THREE.BufferAttribute(new (vsrc.length > 65535 ? Uint32Array : Uint16Array)(idx), 1)); ng.computeBoundingSphere(); ng.computeBoundingBox();
  g.setIndex(new THREE.BufferAttribute(new (A.position.count > 65535 ? Uint32Array : Uint16Array)(keep), 1)); g.computeBoundingSphere();
  const m = bakeMat(o.material, true, null, 'A'), mesh = new THREE.Mesh(ng, m);
  mesh.name = o.name + ':baked'; mesh.castShadow = o.castShadow; mesh.receiveShadow = o.receiveShadow; mesh.renderOrder = o.renderOrder; mesh.layers.mask = o.layers.mask; mesh.frustumCulled = o.frustumCulled;
  mesh.userData = Object.assign({}, o.userData, { baked: true, bkMats: { bake: m, src: o.material, P: null } }); mesh.matrixAutoUpdate = o.matrixAutoUpdate; mesh.position.copy(o.position); mesh.quaternion.copy(o.quaternion); mesh.scale.copy(o.scale); mesh.updateMatrix();
  (o.parent || scene).add(mesh); mesh.updateMatrixWorld(true); mesh.userData.bakeSrc = o; return mesh;
}
// a group's live gain (as bakeTick works it out for schema 1), into v
function bakeGain(D, G, v) { v.set(0, 0, 0);
  if (G.id === 'sky' && G.hemi0) return v.set(G.k, G.k, G.k);   // R6.5: the hemisphere ratio is worked out per pixel (bkHemi)
  if (G.id === 'sky') { const h = hemi ? hemi.intensity : 0, a = [].concat(G.a), bb = [].concat(G.b), A = c => a[Math.min(c, a.length - 1)] * G.k, B = c => bb[Math.min(c, bb.length - 1)] * G.k;
    v.set(hemi.color.r * h * A(0), hemi.color.g * h * A(1), hemi.color.b * h * A(2));
    for (const b of D.lights) if (b.group === 'sky' && b.L) { v.x += b.L.color.r * b.L.intensity * B(0); v.y += b.L.color.g * b.L.intensity * B(1); v.z += b.L.color.b * b.L.intensity * B(2); } }
  else for (const b of D.lights) if (b.group === G.id && b.L) { const f = b.L.intensity / (b.mult || 1) * b.w * G.k; v.x += b.L.color.r * f; v.y += b.L.color.g * f; v.z += b.L.color.b * f; }
  return v; }
function bakeTick3(D, on) {
  const g = {}; for (const G of D.groups) g[G.id] = bakeGain(D, G, new THREE.Vector3());
  BAKE.U.uBkDbg.value = window.__bkDbg || 0;
  const sk = D.groups.find(G => G.id === 'sky'), U = BAKE.U;
  if (sk && sk.hemi0 && hemi) { U.uBkHemi.value = 1; const i = hemi.intensity; U.uBkHs.value.set(hemi.color.r * i, hemi.color.g * i, hemi.color.b * i); U.uBkHg.value.set(hemi.groundColor.r * i, hemi.groundColor.g * i, hemi.groundColor.b * i);
    U.uBkHs0.value.fromArray(sk.hemi0.s); U.uBkHg0.value.fromArray(sk.hemi0.g); } else U.uBkHemi.value = 0;
  if (BAKE.arr) { const V = BAKE.U.uBkGA.value; V.forEach(v => v.set(0, 0, 0)); for (const id in BAKE.gi) if (g[id]) V[BAKE.gi[id]].copy(g[id]); }
  else for (const P of BAKE.pages.values()) { const p = P.src, V = P.G.value;
    V[0].copy(g.sky || V[0].set(0, 0, 0)).multiplyScalar(p.sSky || 1);
    for (let i = 1; i < 7; i++) { const c = p.ch[i - 1]; if (c && g[c]) V[i].copy(g[c]).multiplyScalar((p.sCh && p.sCh[i - 1]) || 1); else V[i].set(0, 0, 0); } }
  const rdy = BAKE.arr ? BAKE.arr.ready : true;
  if (rdy && !BAKE.readyMs) BAKE.readyMs = Math.round(performance.now() - BAKE.t0);
  for (const m of BAKE.meshes) { const P = m.userData.bkMats.P, w = on && rdy && (!P || P.ready) ? m.userData.bkMats.bake : m.userData.bkMats.src; if (m.material !== w) m.material = w;
    const s = m.userData.bakeSrc; if (s && m.visible !== s.visible) m.visible = s.visible; }   // follows the models' LOD switch
}
// what the headset readout and the lab log show
function bakeInfo() {
  const i = renderer && renderer.info ? renderer.info.render : null;
  return { mode: BAKE.mode, live: BAKE.live, status: BAKE.status, compare: !!window.__bkOff, debug: window.__bkDbg || 0, meshes: BAKE.meshes.length, batches: BAKE.batches || 0,
    layers: BAKE.D && BAKE.D.pages ? BAKE.D.pages.length : 0, mib: BAKE.mib ? +BAKE.mib.toFixed(1) : 0, recvTris: BAKE.recvTris || 0, readyMs: BAKE.readyMs || null,
    uploadMs: BAKE.arr ? BAKE.arr.uploadMs || null : null, ver: BAKE.D ? BAKE.D.ver : null, models: typeof MODELS !== 'undefined' ? !!MODELS.on : null, calls: i ? i.calls : null, tris: i ? i.triangles : null };
}

// ---------- R6.5 controls (any place whose build has a bake bundle) ----------
// mode (off / pages / arrays): remembered, then the place is rebuilt, a reload on the phone or a swap in the headset; compare
// (the place's own lighting on the same split meshes) and the debug views switch at once.
function bakeSwitch(mode) {
  try { localStorage.setItem('places-bake', mode); if (mode !== 'off') localStorage.setItem('places-models', 'new'); } catch (e) { }
  BAKE.mode = mode; BAKE.want = mode !== 'off'; window.__bake = mode === 'off' ? 0 : mode; if (BAKE.want && typeof MODELS !== 'undefined') { MODELS.want = true; window.__models = 1; }
  window.__bkOff = 0; window.__bkDbg = 0; bakeReset();
  if (typeof XR !== 'undefined' && XR.on && typeof placeSwap === 'function') placeSwap(LOC.id, true);
  else { try { const u = new URL(location.href); u.searchParams.delete('bake'); u.searchParams.delete('models'); history.replaceState(null, '', u.toString()); } catch (e) { } location.reload(); }
}
const BAKE_MODES = [['off', 'Engine'], ['pages', 'Baked pages'], ['arrays', 'Baked arrays']];
function bakeHas() { return typeof PLACE_EXTRAS !== 'undefined' && LOC && PLACE_EXTRAS[LOC.id] && PLACE_EXTRAS[LOC.id].bake; }
function bakeHud() {
  if (!bakeHas()) return ''; const I = bakeInfo();
  if (I.mode === 'off') return 'Light: engine (no bake loaded) · ' + (I.calls || 0) + ' draws · ' + Math.round((I.tris || 0) / 1000) + 'k tris a frame';
  if (!I.live) return 'Light: ' + I.mode + ' FELL BACK: ' + String(I.status).replace(/^fallback: /, '').slice(0, 70);
  return 'Light: ' + I.mode + (I.compare ? ' (showing engine)' : '') + ' · ' + I.meshes + ' meshes · ' + I.layers + ' ' + (I.mode === 'arrays' ? 'layers' : 'pages') + ' · ' + I.mib + ' MiB · ' + (I.calls || 0) + ' draws · ' + Math.round((I.tris || 0) / 1000) + 'k tris';
}
function bakeUI() {
  if (!bakeHas() || LOC._bkUI) return; LOC._bkUI = true;
  const sh = typeof document !== 'undefined' && document.getElementById('sheetTime');
  if (sh && !document.getElementById('bkChips')) {
    const h = document.createElement('h3'); h.textContent = 'Lighting (test)'; const d = document.createElement('div'); d.className = 'chips'; d.id = 'bkChips';
    d.innerHTML = BAKE_MODES.map(([k, l]) => '<button data-bm="' + k + '">' + l + '</button>').join('') + '<button data-bc="1">Compare: engine light</button><button data-bd="1">Show pages</button><button data-bd="2">Baked light only</button>';
    const st = document.createElement('div'); st.id = 'bkStat'; st.style.cssText = 'font-size:12px;opacity:.75;margin:4px 0 8px';
    sh.appendChild(h); sh.appendChild(d); sh.appendChild(st);
    const sync = () => { d.querySelectorAll('[data-bm]').forEach(b => b.classList.toggle('on', b.dataset.bm === BAKE.mode)); d.querySelector('[data-bc]').classList.toggle('on', !!window.__bkOff);
      d.querySelectorAll('[data-bd]').forEach(b => b.classList.toggle('on', +b.dataset.bd === (window.__bkDbg || 0))); st.textContent = bakeHud(); };
    d.querySelectorAll('[data-bm]').forEach(b => b.onclick = () => { if (b.dataset.bm !== BAKE.mode) bakeSwitch(b.dataset.bm); });
    d.querySelector('[data-bc]').onclick = () => { window.__bkOff = window.__bkOff ? 0 : 1; sync(); };
    d.querySelectorAll('[data-bd]').forEach(b => b.onclick = () => { window.__bkDbg = (window.__bkDbg || 0) === +b.dataset.bd ? 0 : +b.dataset.bd; sync(); });
    sync(); setInterval(() => { if (sh.offsetParent) st.textContent = bakeHud(); }, 1000); }
  const xo = LOC.xrOptions, xa = LOC.xrOption;
  LOC.xrOptions = () => (xo ? xo() : []).filter(o => o.id !== 'mdl' || BAKE.mode === 'off').concat([{ id: 'bkm', label: 'Light: ' + (BAKE_MODES.find(m => m[0] === BAKE.mode) || BAKE_MODES[0])[1].replace('Baked ', ''), on: BAKE.mode !== 'off' }])
    .concat(BAKE.live ? [{ id: 'bkc', label: 'A/B engine', on: !!window.__bkOff }, { id: 'bkd', label: ['Debug', 'Pages', 'Light only'][window.__bkDbg || 0], on: !!window.__bkDbg }] : []);
  LOC.xrOption = id => { if (id === 'bkm') { const i = BAKE_MODES.findIndex(m => m[0] === BAKE.mode); return bakeSwitch(BAKE_MODES[(i + 1) % 3][0]); }
    if (id === 'bkc') { window.__bkOff = window.__bkOff ? 0 : 1; return; } if (id === 'bkd') { window.__bkDbg = ((window.__bkDbg || 0) + 1) % 3; return; } return xa && xa(id); };
}
