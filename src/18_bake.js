// ===================== 18 BAKED LIGHT v2 (schema 4, Dec 2026): every static surface near you, in every place =====================
// Replaces the R9 trial (schemas 1 and 3: Cycles lightmaps on chosen batches). The procedural geometry, its tiled material
// maps, the sun, its shadows and all reflections stay as they are. What changes is the light the engine used to guess:
//  R  how much of the sky's / the room's light reaches each point (RGB, with the colour that walls, floors and furniture
//     bounce), relative to the place's own level; and one for the night, when a room is lit evenly rather than from its windows. Stands in for the site map's AO and cover, and LOC.rooms' falloff and corner AO.
//  L  each point light (up to 5): its light with real shadows and one more bounce or two. Stands in for the light itself on matt
//     surfaces; glossy ones keep its highlight.
//  S  sunlight bounced off whatever it falls on, for three directions of the sun; blended by where the sun is now.
// Where it is kept: large flat faces (walls, floors, table tops) in one lightmap page per place; everything else (furniture,
// mouldings, vaults) on its vertices, with long triangles split first. Values are square-root encoded in 8 bits.
// The data is a separate bundle, dist/places/<id>-bake.<hash>.js (build.py EXTRAS), made by tools/bake2/ (see docs/BAKED_LIGHT.md).
//  - Each batch is checked on its own (vertex and index counts, and sampled positions to 3 mm: not a byte hash, since another CPU's
//    Math.sin may differ in the last bit). A batch that doesn't match keeps the engine's lighting; BAKE.log says which and why.
//  - Receivers get a material that inherits from their own (Object.create), so every live change to MATS.x still shows.
//  - Switch: headset panel / Time sheet "Light: baked", localStorage 'places-bake' = 'old', ?bake=0; window.__bkOff = 1 swaps in place.
const BAKE = { want: true, data: {}, live: false, status: 'off', meshes: [], frame: 0, log: [], U: null, D: null, rand: null };
try { BAKE.want = !(/[?&]bake=0(&|#|$)/.test(location.search) || window.__bake === 0 || localStorage.getItem('places-bake') === 'old'); } catch (e) { }
if (typeof window !== 'undefined' && window.__bake === 1) BAKE.want = true;
function bakeData(d) { BAKE.data[d.place] = d; }
async function bakeLoad(pid) {
  BAKE.D = null; BAKE.live = false;
  if (!BAKE.want || typeof PLACE_EXTRAS === 'undefined' || !PLACE_EXTRAS[pid] || !PLACE_EXTRAS[pid].bake) return;
  if (!BAKE.data[pid]) { try { await loadScript(PLACE_EXTRAS[pid].bake); } catch (e) { BAKE.log.push('baked light did not load for ' + pid); return; } }
  const D = BAKE.data[pid]; if (!D || D.schema !== 4 || D.bin) return;
  try { const b = atob(D.z), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    D.bin = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); D.z = null; } catch (e) { BAKE.log.push('baked light did not unpack: ' + e.message); BAKE.data[pid] = null; }
}
// places build some of their geometry with Math.random (flowers, sprigs): seeded while a place builds, so the same build gives the
// same geometry everywhere and the baked data fits it (from a new seed at each stage, 1, 2, 3...). bakeSeed(false) puts the browser's own back.
function bakeSeed(on) { if (on) { if (!BAKE.rand) BAKE.rand = Math.random; Math.random = mulberry32(987654321 + on * 7919); } else if (BAKE.rand) { Math.random = BAKE.rand; BAKE.rand = null; } }

// ---------- geometry: charts and split triangles ----------
// codes: per source triangle 0 = on its vertices, 1, 65534 or 65535 = on its vertices, split where an edge is long, any other n >= 2 = lightmap chart n - 2.
// charts: [ox, oy, oz, ux, uy, uz, vx, vy, vz] per chart (a plane's origin and axes; u, v in metres). Returns the new geometry with
// uv2b = metres on the chart (the packing turns them into page coordinates) or -1, and which source vertices each vertex came from.
const BK_EDGE = 0.6173;   // code 65535: twice that (slivers, and things a few metres off); 65534: a third (coarse hand-plastered walls close by)
function bakePrep(g, codes, charts) {
  const A = g.attributes, keys = Object.keys(A), nv0 = A.position.count, src = g.index ? g.index.array : null, nt = codes.length, P = A.position.array;
  const pa = [], pb = [], uv = [], idx = [], used = new Int32Array(nv0).fill(-1), cm = new Map(), em = new Map();   // pa/pb: the two source (or earlier) vertices a vertex averages
  const vert = s => { if (used[s] < 0) { used[s] = pa.length; pa.push(s); pb.push(-1); uv.push(-1, -1); } return used[s]; };
  const pos = []; const px = n => { const a = pa[n]; if (pb[n] < 0) return [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]]; return pos[n]; };
  const mid = (a, b) => { const k = a < b ? a * 4194304 + b : b * 4194304 + a; let n = em.get(k); if (n === undefined) { n = pa.length; em.set(k, n); const i = Math.min(a, b), j = Math.max(a, b), p = px(i), q = px(j); pa.push(i); pb.push(j); pos[n] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]; uv.push(-1, -1); } return n; };
  const len = (a, b) => { const p = px(a), q = px(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  let E = BK_EDGE; const split = (a, b, c, d) => { const x = len(a, b) > E, y = len(b, c) > E, z = len(c, a) > E;
    if (d > 7 || !(x || y || z)) { idx.push(a, b, c); return; }
    if (x && y && z) { const p = mid(a, b), q = mid(b, c), r = mid(c, a); split(a, p, r, d + 1); split(p, b, q, d + 1); split(r, q, c, d + 1); split(p, q, r, d + 1); }
    else if (x && y) { const p = mid(a, b), q = mid(b, c); split(p, b, q, d + 1); split(a, p, q, d + 1); split(a, q, c, d + 1); }
    else if (y && z) { const q = mid(b, c), r = mid(c, a); split(q, c, r, d + 1); split(b, q, r, d + 1); split(b, r, a, d + 1); }
    else if (z && x) { const r = mid(c, a), p = mid(a, b); split(r, a, p, d + 1); split(c, r, p, d + 1); split(c, p, b, d + 1); }
    else if (x) { const p = mid(a, b); split(a, p, c, d + 1); split(p, b, c, d + 1); }
    else if (y) { const q = mid(b, c); split(b, q, a, d + 1); split(q, c, a, d + 1); }
    else { const r = mid(c, a); split(c, r, b, d + 1); split(r, a, b, d + 1); } };
  for (let t = 0; t < nt; t++) { const s = [0, 1, 2].map(k => src ? src[t * 3 + k] : t * 3 + k), c = codes[t];
    if (c < 2 || c > 65533) { const v = s.map(vert); if (c) { E = c === 1 ? BK_EDGE : c === 65534 ? BK_EDGE / 3 : BK_EDGE * 2; split(v[0], v[1], v[2], 0); } else idx.push(v[0], v[1], v[2]); continue; }
    const C = (c - 2) * 9; for (const q of s) { const k = q * 65536 + c; let n = cm.get(k); if (n === undefined) { n = pa.length; cm.set(k, n); pa.push(q); pb.push(-1);
      const x = P[q * 3] - charts[C], y = P[q * 3 + 1] - charts[C + 1], z = P[q * 3 + 2] - charts[C + 2]; uv.push(x * charts[C + 3] + y * charts[C + 4] + z * charts[C + 5], x * charts[C + 6] + y * charts[C + 7] + z * charts[C + 8]); } idx.push(n); } }
  const nv = pa.length, out = new THREE.BufferGeometry();
  for (const k of keys) { const a = A[k], n = a.itemSize, s = a.array, d = new s.constructor(nv * n);
    for (let i = 0; i < nv; i++) { const p = pa[i], q = pb[i]; if (q < 0) for (let c = 0; c < n; c++) d[i * n + c] = s[p * n + c]; else for (let c = 0; c < n; c++) d[i * n + c] = (d[p * n + c] + d[q * n + c]) / 2; }
    if (k === 'normal') for (let i = 0; i < nv; i++) if (pb[i] >= 0) { const l = Math.hypot(d[i * 3], d[i * 3 + 1], d[i * 3 + 2]) || 1; d[i * 3] /= l; d[i * 3 + 1] /= l; d[i * 3 + 2] /= l; }
    out.setAttribute(k, new THREE.BufferAttribute(d, n, a.normalized)); }
  out.setAttribute('uv2b', new THREE.BufferAttribute(new Float32Array(uv), 2)); out.setIndex(new THREE.BufferAttribute(new (nv > 65535 ? Uint32Array : Uint16Array)(idx), 1));
  return out;
}
// can this mesh take baked light? (one of the engine's own materials, opaque or cut-out, not moving in the wind)
function bakeCan(o) { const m = o.material; return !!(o.isMesh && !o.isInstancedMesh && o.geometry && o.geometry.attributes.position && o.geometry.attributes.normal && m && !Array.isArray(m) && m.isMeshStandardMaterial && !m.transparent && m.customProgramCacheKey && /^bp/.test(String(m.customProgramCacheKey())) && !o.geometry.attributes.aWind && (/^static:/.test(o.name) || /^model:/.test(o.name) || o.userData.bakeMe)); }
// the check: counts, then up to 48 vertices to 3 mm
function bakeFits(o, R) { const g = o.geometry, p = g.attributes.position; if (p.count !== R.vc || (g.userData.ic0 || (g.index ? g.index.count : 0)) !== R.ic) return 'has ' + p.count + ' vertices, baked with ' + R.vc;
  for (let i = 0; i < R.at.length; i++) for (let c = 0; c < 3; c++) if (Math.abs(p.array[R.at[i] * 3 + c] * 1000 - R.p[i * 3 + c]) > 3) return 'moved'; return ''; }

// ---------- attaching ----------
function bakeAttach() {
  BAKE.live = false; BAKE.meshes = []; BAKE.D = null; BAKE.U = null; BAKE.frame = 0; bakeUI();
  if (!BAKE.want) { BAKE.status = 'off'; return false; }
  const D = LOC && BAKE.data[LOC.id]; if (!D || !D.bin) { BAKE.status = 'no baked light for ' + (LOC && LOC.id); return false; }
  if (!renderer || !renderer.capabilities.isWebGL2) { BAKE.status = 'needs WebGL2'; return false; }
  const U = BAKE.U = { tBk0: { value: null }, tBk1: { value: null }, tBk2: { value: null }, tBk3: { value: null }, uBkR: { value: D.Rs }, uBkDay: { value: 1 }, uBkPL: { value: new Array(16).fill(0) }, uBkOn: { value: new THREE.Vector2() },
    uBkL: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector3()) }, uBkS: { value: [0, 1, 2].map(() => new THREE.Vector3()) }, uBkP: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector4(0, 0, 0, 1)) } };
  BAKE.D = D; D.wait = 0; D.maps.forEach((url, i) => { if (url) U['tBk' + i].value = bakeTex(url, D); });
  let bad = 0, tri = 0;
  const homes = []; scene.traverse(o => { if (o.userData.bkCtr) homes.push(o); }); for (const o of homes) bakeHome(o);
  for (const R of D.receivers) { const o = scene.getObjectByName(R.name), why = !o ? 'is missing' : !bakeCan(o) ? 'has another material' : bakeFits(o, R);
    if (why) { bad++; BAKE.log.push(R.name + ' ' + why); continue; }
    const codes = new Uint16Array(R.nt); { const rl = new Uint32Array(D.bin, R.codes[0], R.codes[1] * 2); let t = 0; for (let i = 0; i < rl.length; i += 2) { codes.fill(rl[i], t, t + rl[i + 1]); t += rl[i + 1]; } }
    const ch = new Float32Array(D.bin, R.charts[0], R.charts[1] * 9), rc = new Float32Array(D.bin, R.rects[0], R.charts[1] * 4), g = bakePrep(o.geometry, codes, ch), n = g.attributes.position.count;
    if (n !== R.nv) { bad++; BAKE.log.push(R.name + ' split into ' + n + ' vertices, baked with ' + R.nv); continue; }
    if (R.charts[1]) { const uv = g.attributes.uv2b.array, id = new Uint16Array(D.bin, R.cid[0], n); for (let i = 0; i < n; i++) if (id[i]) { const q = (id[i] - 1) * 4; uv[i * 2] = rc[q] + uv[i * 2] * rc[q + 2]; uv[i * 2 + 1] = rc[q + 1] + uv[i * 2 + 1] * rc[q + 3]; } }
    for (let k = 0; k < 3; k++) if (R.v[k] >= 0) g.setAttribute('aBk' + k, new THREE.BufferAttribute(new Uint8Array(D.bin, R.v[k], n * 4), 4, true));
    const old = o.geometry; o.userData.bkGeo = old; o.geometry = g; g.computeBoundingSphere(); g.computeBoundingBox(); tri += g.index.count / 3;
    const src = o.material, m = bakeMat(src, !!R.charts[1]); o.material = m; o.userData.bkSrc = src; o.userData.bkMat = m; BAKE.meshes.push(o); }
  for (const o of homes) { bakeHome(o, true); if (o.userData.bkGeo && o.userData.bkGeo !== o.geometry) { const c = o.userData.bkCtr; o.userData.bkGeo.translate(-c.x, -c.y, -c.z); } }
  BAKE.live = BAKE.meshes.length > 0;
  BAKE.status = (BAKE.live ? 'on: ' : 'fallback: ') + BAKE.meshes.length + ' surfaces, ' + Math.round(tri) + ' triangles' + (bad ? ', ' + bad + ' keep the engine\'s light' : '') + ' (' + D.ver + ')';
  console.info('[bake] ' + BAKE.status); if (bad) console.info('[bake] ' + BAKE.log.slice(-bad).join('; '));
  return BAKE.live;
}
// a batch moved to its own centre (Trombeta sorts and culls room by room) goes back to world coordinates while its light is fitted
function bakeHome(o, back) { const c = o.userData.bkCtr; if (!c) return; const k = back ? -1 : 1, g = o.geometry; g.translate(k * c.x, k * c.y, k * c.z); if (back) o.position.copy(c); else o.position.set(0, 0, 0); o.updateMatrixWorld(true); g.computeBoundingSphere(); g.computeBoundingBox(); }
function bakeTex(url, D) { const t = new THREE.Texture(); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.encoding = THREE.LinearEncoding; t.format = THREE.RGBFormat; D.wait++;
  const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; if (renderer && renderer.initTexture) renderer.initTexture(t); D.wait--; }; im.onerror = () => BAKE.log.push('a light map did not decode'); im.src = url; return t; }
// a material that inherits everything from the place's own (colour, maps, live changes) and adds the baked light
function bakeMat(m0, tex) {
  const k = tex ? '_bkT' : '_bkV'; if (m0.userData[k]) return m0.userData[k];
  const m = Object.create(m0), id = new THREE.Material(); Object.defineProperty(m, 'id', { value: id.id, writable: true, configurable: true });
  const own = (n, v) => Object.defineProperty(m, n, { value: v, writable: true, configurable: true, enumerable: false });
  own('uuid', id.uuid); own('_listeners', undefined);
  const gloss = m0.userData.bkSheen || !m0.roughnessMap && m0.roughness < 0.5 || m0.metalness > 0.3 || (m0.roughnessMap && m0.roughnessMap.userData && m0.roughnessMap.userData.mean * m0.roughness < 0.45);   // a sheen worth keeping: the lamps' highlights stay dynamic
  own('onBeforeCompile', (sh, r) => { m0.onBeforeCompile(sh, r); bakePatch(sh, tex, gloss, softSheen(m0)); });
  own('customProgramCacheKey', () => m0.customProgramCacheKey() + (tex ? 'T' : 'V') + (gloss ? 'g' : '') + (softSheen(m0) ? 's' : '') + '4');
  m0.userData[k] = m; return m;
}
const GLSL_BK = `
uniform sampler2D tBk0; uniform sampler2D tBk1; uniform sampler2D tBk2; uniform sampler2D tBk3; uniform float uBkR; uniform float uBkDay; uniform float uBkPL[16]; uniform vec2 uBkOn; uniform vec3 uBkL[6]; uniform vec3 uBkS[3]; uniform vec4 uBkP[6];
varying vec3 vBkR; varying vec3 vBkL; varying vec3 vBkS; varying vec3 vBkUv;
`;
function bakePatch(sh, tex, gloss, soft) {
  const U = BAKE.U; for (const k in U) sh.uniforms[k] = U[k];
  sh.vertexShader = 'attribute vec4 aBk0; attribute vec4 aBk1; attribute vec4 aBk2; attribute vec2 uv2b; uniform float uBkR; uniform float uBkDay; uniform vec3 uBkL[6]; uniform vec3 uBkS[3]; varying vec3 vBkR; varying vec3 vBkL; varying vec3 vBkS; varying vec3 vBkUv;\n' +
    sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
{ vec4 b0 = aBk0 * aBk0, b1 = aBk1 * aBk1, b2 = aBk2 * aBk2; vBkR = mix(b2.ggg, b0.rgb, uBkDay) * uBkR; vBkS = uBkS[0] * b0.a + uBkS[1] * b2.b + uBkS[2] * b2.a;
  vBkL = uBkL[0] * b1.r + uBkL[1] * b1.g + uBkL[2] * b1.b + uBkL[3] * b1.a + uBkL[4] * b2.r; vBkUv = vec3(max(uv2b, vec2(0.0)), uv2b.x < -0.5 ? 0.0 : 1.0); }`);
  let fs = GLSL_BK + sh.fragmentShader; const C = THREE.ShaderChunk;
  // the lamps: on matt surfaces the light is skipped, on glossy ones it runs for its highlight and its diffuse part is dropped
  let lb = C.lights_fragment_begin, i = lb.indexOf('getPointDirectLightIrradiance'), j = lb.indexOf('if ( directLight.visible )', i);
  if (i > 0 && j > 0) { const e = lb.indexOf(';', j) + 1, call = lb.slice(j, e);
    lb = lb.slice(0, j) + (gloss ? '{ vec3 bkD = reflectedLight.directDiffuse; ' + call + ' if ( uBkPL[ i ] > 0.5 ) reflectedLight.directDiffuse = bkD; }' : 'if ( uBkPL[ i ] < 0.5 ) { ' + call + ' }') + lb.slice(e); }
  fs = fs.replace('#include <lights_fragment_begin>', lb);
  const LIGHT = `
{ vec3 wnS = inverseTransformDirection(geometry.normal, viewMatrix); vec3 bR = vBkR, bL = vBkL, bS = vBkS;` + (tex ? `
  { vec2 q = vBkUv.xy; float w = step(0.5, vBkUv.z); vec3 a = texture2D(tBk0, q).rgb, tL = vec3(0.0), tS = vec3(0.0); a *= a * uBkR;
    if (uBkOn.x > 0.0) { vec3 c = texture2D(tBk1, q).rgb; c *= c; tS = uBkS[0] * c.r + uBkS[1] * c.g + uBkS[2] * c.b; }
    if (uBkOn.y > 0.0) { vec3 c = texture2D(tBk2, q).rgb; c *= c; tL = uBkL[0] * c.r + uBkL[1] * c.g + uBkL[2] * c.b; }
    if (uBkOn.y > 3.0 || uBkDay < 1.0) { vec3 d = texture2D(tBk3, q).rgb; d *= d; tL += uBkL[3] * d.r + uBkL[4] * d.g; a = mix(d.bbb * uBkR, a, uBkDay); }
    bR = mix(bR, a, w); bL = mix(bL, tL, w); bS = mix(bS, tS, w); }` : '') + `
  // the weave and the grain under lamplight: the baked light knows the surface, not its normal map, so lean it by how much more the bump faces the lamps
#ifdef USE_NORMALMAP
  if (uBkOn.y > 0.0) { vec3 ng = inverseTransformDirection(normalize(vNormal), viewMatrix), La = vec3(0.0); ng *= dot(ng, wnS) < 0.0 ? -1.0 : 1.0;
    for (int i = 0; i < 6; i++) { vec3 d = uBkP[i].xyz - vWPos; float l = length(d) + 0.05; La += d / l * (uBkL[i].r + uBkL[i].g + uBkL[i].b) * max(1.0 - l / uBkP[i].w, 0.0); }
    float l = length(La); if (l > 1e-6) bL *= clamp(1.0 + 1.25 * dot(wnS - ng, La / l), 0.35, 1.9); }
#endif
  float so = clamp(dot(bR, vec3(0.34)), 0.12, 1.15);
  irradiance *= bR; iblIrradiance *= bR; radiance *= mix(1.0, so, 0.75);
  { float covL = wnS.y < -0.2 && vWPos.y < siteS.a * 8.0 + 0.3 ? inSite * siteS.g : covK;   // the place's own warm fill under its roofs, now shaped by what reaches each point
    irradiance += uBounce * covL * (0.55 + 0.45 * max(-wnS.y, 0.0)) * 3.14159265 * min(bR / mix(1.0, uCoverAmb, covL), vec3(2.0)); }
  // the sun's bounce adds to the shaded light without running away with a room that is already bright (at most about half as much again)
  { float b0 = (dot(irradiance, vec3(0.3333)) + dot(iblIrradiance, vec3(0.3333))) * 0.31831, s0 = dot(bS, vec3(0.3333)); bS /= 1.0 + s0 / (0.55 * b0 + 0.004);
    bS *= 1.0 - 0.7 * clamp(dot(reflectedLight.directDiffuse, vec3(0.3333)) / (dot(material.diffuseColor, vec3(0.3333)) + 0.02) * 1.1, 0.0, 1.0); }   // in the sun itself it would only burn out
  irradiance += (bL + bS) * 3.14159265;
` + (soft ? `  { float fz = 1.0 - clamp(dot(geometry.normal, geometry.viewDir), 0.0, 1.0); fz = 0.94 + 0.75 * fz * fz * fz; irradiance *= fz; iblIrradiance *= fz; }   // the fuzz of cloth
` : '') + `  if (dot(uLightOn, vec4(1.0)) > 0.0) { vec4 lp = texture2D(uLightMap, clamp(sUV, 0.0, 1.0)); vec4 pw = lp * uLightOn * inSite * (1.0 - smoothstep(0.8, 3.6, hab)); irradiance += uPoolCol * 1.1 * (pw.r * uPT0 + pw.g * uPT1 + pw.b * uPT2 + pw.a * uPT3); } }
`;
  if (fs.indexOf(PATCH_LIGHT) >= 0) fs = fs.replace(PATCH_LIGHT, () => LIGHT); else BAKE.log.push('no light hook in a material');
  if (fs.indexOf(GLSL_ROOMS) >= 0) fs = fs.replace(GLSL_ROOMS, () => '\n');
  sh.fragmentShader = fs;
}
// three's point lights in the order the shader sees them (scene.traverseVisible), matched to the baked lamps by their key
function bakeLights() { const D = BAKE.D, L = []; scene.traverseVisible(o => { if (o.isPointLight && o.layers.test(camera.layers)) L.push(o); });
  D.lamps.forEach(b => { const P = PLIGHTS.find(p => p.k === b.k); b.L = P ? P.L : null; });
  BAKE.U.uBkPL.value = L.map(o => D.lamps.some(b => b.L === o) ? 1 : 0).concat(new Array(16).fill(0)).slice(0, 16); }
const _bkV = new THREE.Vector3();
function bakeTick() {
  const D = BAKE.D, U = BAKE.U; if (!D) return; if ((BAKE.frame++ % 120) === 0) bakeLights();
  const on = !window.__bkOff && D.wait === 0; if (BAKE.on !== on) { BAKE.on = on; for (const o of BAKE.meshes) { const w = on ? o.userData.bkMat : o.userData.bkSrc; if (o.material === o.userData.bkMat || o.material === o.userData.bkSrc) o.material = w; } }
  let nl = 0, ns = 0; const kl = window.__bkL === undefined ? 1 : window.__bkL, ks = window.__bkS === undefined ? 1 : window.__bkS;
  for (let i = 0; i < 6; i++) { const b = D.lamps[i], v = U.uBkL.value[i], L = b && b.L; if (!L || L.intensity <= 0) { v.set(0, 0, 0); continue; }
    const f = L.intensity * b.s * kl; v.set(L.color.r * f * b.t[0], L.color.g * f * b.t[1], L.color.b * f * b.t[2]); nl++; L.getWorldPosition(_bkV); U.uBkP.value[i].set(_bkV.x, _bkV.y, _bkV.z, L.distance || 10); }
  // the sun's bounce: each baked direction counts by how near the sun is to it (all gone 34 degrees away), never more than one in all
  const sd = SHU.uSunDir.value, si = sunLight.visible && ENV.el > -1 ? sunLight.intensity : 0; let sum = 0; const w = D.suns.map(s => { const c = clamp(sd.x * s.d[0] + sd.y * s.d[1] + sd.z * s.d[2], -1, 1), a = Math.max(0, 1 - Math.acos(c) / (s.w || 0.6)); sum += a; return a; });
  for (let i = 0; i < 3; i++) { const s = D.suns[i], v = U.uBkS.value[i], a = s ? w[i] / Math.max(1, sum) : 0; if (!a || si <= 0) { v.set(0, 0, 0); continue; } const f = si * a * s.s * ks; v.set(sunLight.color.r * f * s.t[0], sunLight.color.g * f * s.t[1], sunLight.color.b * f * s.t[2]); ns++; }
  U.uBkOn.value.set(ns, nl > 0 && D.lamps.slice(3).some(b => b.L && b.L.intensity > 0) ? 4 : nl ? 1 : 0); U.uBkDay.value = ROOMS.on ? ROOMS.dayW : 1;   // y: 1 = lamps on, 4 = one of the last two among them
}
// the switch: remembered; both kinds of material are kept, so it changes at once (the second one compiles when it first shows)
function bakeSwitch(on) { try { localStorage.setItem('places-bake', on ? 'new' : 'old'); } catch (e) { } window.__bake = on ? 1 : 0;
  if (BAKE.live) { window.__bkOff = on ? 0 : 1; bakeUI(); return; } BAKE.want = on; if (XR.on && typeof placeSwap === 'function') placeSwap(LOC.id); else location.reload(); }
function bakeUI() {
  const has = typeof PLACE_EXTRAS !== 'undefined' && LOC && PLACE_EXTRAS[LOC.id] && PLACE_EXTRAS[LOC.id].bake, sh = document.getElementById('sheetTime'); let d = document.getElementById('bkChips');
  if (!has || !sh) { if (d) { d.previousSibling.remove(); d.remove(); } return; } const on = BAKE.want && !window.__bkOff;
  if (!d) { const h = document.createElement('h3'); h.textContent = 'Light'; d = document.createElement('div'); d.className = 'chips'; d.id = 'bkChips'; d.innerHTML = '<button data-b="1">New, baked</button><button data-b="0">As before</button>'; sh.appendChild(h); sh.appendChild(d); }
  d.querySelectorAll('[data-b]').forEach(b => { b.classList.toggle('on', (b.dataset.b === '1') === on); b.onclick = () => bakeSwitch(b.dataset.b === '1'); });
}
