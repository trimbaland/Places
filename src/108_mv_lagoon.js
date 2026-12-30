// ===================== 108 MALDIVES: THE LAGOON (the islands, reef and seabed as one height function, the water and the pool's water, the sand under
// the water, the islands' palms and bush, the boardwalk and the neighbouring villas, the resort's island, reef fish, a ray and two blacktips,
// the boats' and the seaplane's shapes, fruit bats, a heron, the far storm) =====================
// The lagoon: our island's beach is ~210 m behind the villa, its reef ring ~510 m in front, then the ocean drops to 60 m. Four more islands stand
// on the horizon (a motu left, a resort island far left with its lights at night, a motu right, a bare sandbank). Each island is a radius round its
// centre (mvRi) and its reef another (mvRr); the depth is the shallowest any island gives (mvDepth), and the GLSL twin (mvIslGLSL) tells the water
// where the shore and the reef crest are, for the surf. The sand under the water is a real mesh (it takes the villa's shadow and the caustics) and
// every material under the water line darkens and turns turquoise along its path through the water (mvUW, 106); the water itself only adds its
// reflection and its foam over that (premultiplied alpha).
const MV_ISL = [
  { c: [20, 330], ri: [128, 18, 0.7, 10, 2.1, 6, 0.3], rr: [790, 50, 1.2, 25, 0.4], big: true, veg: 1, h: 12, palms: 170 },
  { c: [-2600, -2100], ri: [62, 9, 1.1, 5, 0.2, 3, 2.0], rr: [240, 20, 0.5, 10, 1.9], veg: 1, h: 10, palms: 46 },
  { c: [-5300, 700], ri: [170, 22, 2.0, 12, 0.9, 6, 1.4], rr: [520, 40, 2.4, 18, 0.2], veg: 1, h: 13, palms: 70, resort: true },
  { c: [3800, -3300], ri: [48, 7, 0.4, 4, 1.3, 2, 0.8], rr: [190, 15, 1.7, 8, 0.6], veg: 1, h: 9, palms: 34 },
  { c: [1500, -2000], ri: [26, 6, 0.0, 3, 1.0, 1.5, 2.2], rr: [130, 10, 0.9, 6, 2.6], veg: 0, h: 0, palms: 0 }];
function mvRi(I, th) { const a = I.ri; return a[0] + a[1] * Math.sin(2 * th + a[2]) + a[3] * Math.sin(5 * th + a[4]) + a[5] * Math.sin(9 * th + a[6]); }
function mvRr(I, th) { const a = I.rr; return a[0] + a[1] * Math.sin(3 * th + a[2]) + a[3] * Math.sin(7 * th + a[4]); }
function mvVN(x, z) { const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }, i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j, ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  return (h(i, j) * (1 - ux) + h(i + 1, j) * ux) * (1 - uz) + (h(i, j + 1) * (1 - ux) + h(i + 1, j + 1) * ux) * uz; }
// depth below the lagoon's surface by one island (negative: dry land, up to 1.4 m above the water); s = metres out from its shore, sR = to its reef crest
function mvDepthI(I, x, z) { const dx = x - I.c[0], dz = z - I.c[1], r = Math.hypot(dx, dz), th = Math.atan2(dz, dx), ri = mvRi(I, th), s = r - ri, sR = mvRr(I, th) - ri;
  if (s < 0) return { d: -Math.min(1.4, 1.4 * (1 - Math.exp(s / 14))), s, sR };
  let d = 1.5 * (1 - Math.exp(-s / 30)); if (I.big) d += 3.0 * sstep(240, 420, s) * (1 - sstep(sR - 170, sR - 40, s));
  d += (0.35 - d) * sstep(sR - 60, sR - 5, s); d += Math.max(s - sR - 4, 0) * 1.1; return { d: Math.min(d, 60), s, sR }; }
function mvBedAt(x, z) { let best = { d: 60, s: 1e9, sR: 0 }, k = 0; for (let i = 0; i < MV_ISL.length; i++) { const q = mvDepthI(MV_ISL[i], x, z); if (q.d < best.d) { best = q; k = i; } } best.i = k; return best; }
function mvBedY(x, z) { const q = mvBedAt(x, z); let d = q.d; if (d > 0.8 && d < 50) d += (mvVN(x / 38, z / 38) - 0.5) * 0.5 + (mvVN(x / 9 + 5, z / 9) - 0.5) * 0.12; return MV.WL - d; }
// the GLSL twin: x = metres from the nearest shore (negative on land), y = metres outside the nearest reef crest (negative inside a lagoon)
function mvIslGLSL() { const f = v => (+v).toFixed(3); let s = 'vec2 mvIslD(vec2 p) { float sm = 1e5, rm = 1e5; vec2 d; float r, th;\n';
  for (const I of MV_ISL) { const a = I.ri, b = I.rr; s += `  d = p - vec2(${f(I.c[0])}, ${f(I.c[1])}); r = length(d); th = atan(d.y, d.x);
  sm = min(sm, r - (${f(a[0])} + ${f(a[1])} * sin(2.0 * th + ${f(a[2])}) + ${f(a[3])} * sin(5.0 * th + ${f(a[4])}) + ${f(a[5])} * sin(9.0 * th + ${f(a[6])})));
  rm = min(rm, r - (${f(b[0])} + ${f(b[1])} * sin(3.0 * th + ${f(b[2])}) + ${f(b[3])} * sin(7.0 * th + ${f(b[4])})));\n`; }
  return s + '  return vec2(sm, rm); }\n'; }
// ---------- the water: the lagoon (to the horizon) and the pool share one shader (POOL leaves out the reef, the shore and the wakes) ----------
const MV_WATER_FRAG = `
uniform vec4 uBP[4]; uniform vec4 uBQ[4]; uniform float uWL; uniform float uBio; uniform float uLite; uniform vec4 uMvUL[4]; uniform float uMvULk;
#ifndef POOL
float mvWake(vec2 p, out float trail) { float w = 0.0; trail = 0.0;
  for (int i = 0; i < 4; i++) { vec4 b = uBP[i]; vec4 q = uBQ[i]; if (q.x < 0.5) continue; vec2 f = vec2(sin(b.z), -cos(b.z)); vec2 rt = vec2(-f.y, f.x); vec2 d = p - b.xy; float bk = -dot(d, f) - q.y; float lat = dot(d, rt);
    if (bk < -q.y * 2.2 || bk > q.z) continue; float k = clamp(b.w / 5.0, 0.0, 1.2); float arm = abs(abs(lat) - max(bk, 0.0) * 0.34 - q.w); float wid = 0.35 + bk * 0.035;
    float fade = exp(-bk / (q.z * 0.35)) * smoothstep(-q.y, 0.0, bk);
    w += exp(-arm * arm / (wid * wid)) * fade * 0.8 * k; float tw = q.w * 0.9 + bk * 0.04; trail += exp(-lat * lat / (tw * tw)) * exp(-bk / (q.z * 0.25)) * smoothstep(-2.0, 1.0, bk) * k; }
  return w; }
#endif
void main(){
  vec2 p = vW.xz; float t = uTime; vec3 V = vW - cameraPosition; float dist = length(V); V /= dist;
  float fw = length(fwidth(p)) * uSoft, nb = (uSoft - 1.0) * 1.1;
  float det = 1.0 / (1.0 + dist * 0.004) * (1.0 - smoothstep(0.35, 1.6, fw)), det2 = 1.0 / (1.0 + dist * 0.012) * (1.0 - smoothstep(0.06, 0.4, fw));
#ifdef POOL
  float ocean = 0.0, sc = 0.3, ds = 100.0, dr = -100.0;
#else
  vec2 isl = mvIslD(p); float ds = isl.x, dr = isl.y, ocean = smoothstep(0.0, 70.0, dr), sc = 1.0;
#endif
  vec3 n1 = texture2D(tN, p / (11.0 * sc) + vec2(t * 0.03, -t * 0.021), nb).xzy * 2.0 - 1.0; vec3 n2 = texture2D(tN, p / (3.7 * sc) - vec2(t * 0.05, t * 0.06), nb).xzy * 2.0 - 1.0;
  vec3 n3 = vec3(0.0); if (uLite < 0.5) n3 = texture2D(tN, p / (1.15 * sc) + vec2(t * 0.09, -t * 0.11), nb).xzy * 2.0 - 1.0;   // v84: no finest ripples in the headset
  vec3 n4 = texture2D(tN, p / (31.0 * sc) - vec2(t * 0.009, t * 0.013), nb).xzy * 2.0 - 1.0;
  float amp = mix(0.085, 0.2, ocean), trail = 0.0, wk = 0.0;
#ifndef POOL
  wk = mvWake(p, trail);
#endif
  vec3 N = normalize(vec3(0.0, 1.0, 0.0) + vec3(n4.x, 0.0, n4.z) * (0.04 + 0.1 * ocean) + vec3(n1.x + n2.x * det, 0.0, n1.z + n2.z * det) * amp * (0.3 + 0.7 * det) + vec3(n3.x, 0.0, n3.z) * 0.08 * det2);
  N = normalize(N + vec3(sin(p.x * 2.1 + t * 4.0), 0.0, cos(p.y * 1.9 - t * 3.6)) * (wk * 0.3 + trail * 0.25) * det);
  float sv = specVar(N) * uSoft;
  vec3 R = reflect(V, N); R.y = abs(R.y) + 0.002; R = normalize(R);
  float cosI = max(dot(-V, N), 0.0); float F = 0.02 + 0.98 * pow(1.0 - cosI, 5.0);
#ifdef POOL
  vec3 refl = skyR(R);
#else
  vec3 refl = seaLand(skyR(R), vW, V, R);
#endif
  vec3 H = normalize(uSunDir - V); float nh = max(dot(N, H), 0.0); float rgh = mix(0.04, 0.12, 1.0 - det); float a2 = rgh * rgh + sv; float dd = nh * nh * (a2 - 1.0) + 1.0; float ggx = a2 / (3.14159 * dd * dd);
  float sunUp = smoothstep(-0.02, 0.03, uSunDir.y); refl += uSunCol * ggx * 0.012 * sunUp * (1.0 - uCloud * 0.6);
  { vec3 Hm = normalize(uMoonDir - V); float nm = max(dot(N, Hm), 0.0); float rm = mix(0.05, 0.14, 1.0 - det); float am = rm * rm + sv; float dm = nm * nm * (am - 1.0) + 1.0;
    refl += vec3(0.78, 0.84, 1.0) * am / (3.14159 * dm * dm) * 0.004 * uNightF * smoothstep(0.0, 0.12, uMoonDir.y); }
  float sg = max(dot(R, uSunDir), 0.0); float spk = powAA(sg, 1800.0, sv * 4.0) * smoothstep(0.66, 0.74, vn(p * 2.6 + t * 1.9)) * 30.0 * (1.0 - smoothstep(0.04, 0.18, fw)); refl += uSunCol * spk * sunUp * det;
  float foam = 0.0, bio = 0.0;
#ifndef POOL
  // the reef: the ocean's swell stands up over the crest and breaks, white water spilling across the reef flat into the lagoon
  float sh = 0.0, surf = 0.0;
  if (dr > -30.0 && dr < 16.0) { float crest = exp(-pow(fract(dr / 16.0 + t * 0.085) * 16.0, 2.0) / 7.0) + exp(-pow((1.0 - fract(dr / 16.0 + t * 0.085)) * 16.0, 2.0) / 3.0);
    float zone = smoothstep(16.0, 2.0, dr) * smoothstep(-30.0, -2.0, dr); float along = vn(p * 0.05 + vec2(t * 0.015, 0.0)) * 0.6 + vn(p * 0.19) * 0.4;
    surf = zone * (0.22 + 0.78 * crest * smoothstep(-6.0, 4.0, dr)) * smoothstep(0.22, 0.6, along + 0.25 * crest); foam += surf * (0.65 + 0.35 * vn(p * 1.3 + t * 0.3)); }
    // small waves lapping at the beaches
  if (ds > -0.2 && ds < 2.4) { sh = (1.0 - smoothstep(0.0, 2.4, ds)) * step(-0.2, ds) * (0.55 + 0.45 * sin(t * 1.3 + ds * 2.0 + vn(p * 0.4) * 6.0)) * smoothstep(0.3, 0.7, vn(p * 0.8 + t * 0.1)); foam += sh * 0.7; }
    // after dark the plankton glows blue where the water breaks
  if (uBio > 0.0) bio = uBio * (surf * 1.2 + sh * 1.6) * smoothstep(0.62, 0.92, vn(p * 5.0 + vec2(t * 1.7, -t * 1.1)));
#endif
  foam = clamp(foam, 0.0, 1.0);
  vec3 lightC = uSunCol * max(uSunDir.y, 0.0) * 0.5 + uAmbCol * 0.9; vec3 foamC = vec3(0.92, 0.95, 0.95) * lightC;
  float aT = F + foam * (1.0 - F); vec3 cc = (refl * F * (1.0 - foam) + foamC * foam) / max(aT, 1e-4);
#ifndef POOL
  // the lamps under the deck glow turquoise in the water after dark; the plankton's blue
  { float g = 0.0; if (uMvULk > 0.0) for (int i = 0; i < 4; i++) { vec2 d = p - uMvUL[i].xz; g += uMvUL[i].w / (1.0 + dot(d, d) * 0.5); } g *= uMvULk;
    vec3 gC = vec3(0.1, 0.62, 0.66) * g * 0.6 + vec3(0.12, 0.5, 1.0) * bio * 2.2; float gA = clamp(g * 0.16 + bio * 0.7, 0.0, 0.8);
    if (gA > 0.001) { vec3 Lc = gC / gA; float a2t = gA + aT * (1.0 - gA); cc = (Lc * gA + cc * aT * (1.0 - gA)) / a2t; aT = a2t; } }
#endif
  float hf = 1.0 - exp(-dist * uHazeDen); float sa = pow(max(dot(normalize(V.xz + vec2(1e-5)), normalize(uSunDir.xz + vec2(1e-5))), 0.0), 5.0) * uHazeSunAmt;
  cc = mix(cc, mix(uHazeCol, uHazeSun, sa), hf * 0.5); aT = mix(aT, 1.0, hf * 0.5);
  gl_FragColor = vec4(cc, 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  gl_FragColor.rgb = ditherOut(gl_FragColor.rgb) * aT; gl_FragColor.a = aT;
}`;
function mvWaterMat(pool) {
  const BP = [], BQ = []; for (let i = 0; i < 4; i++) { BP.push(new THREE.Vector4()); BQ.push(new THREE.Vector4()); }
  const U = Object.assign({}, SHU, { tN: { value: TEX.waterN }, uSeaY: { value: pool ? MV.P.y : MV.WL }, uWL: { value: pool ? MV.P.y : MV.WL }, uBP: { value: BP }, uBQ: { value: BQ }, uBio: { value: 0 } }, seaReflU(MV.landR));
  const vs = pool ? 'varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }'
    : 'uniform float uSeaY; varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); wp.y = uSeaY; vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }';
  const fs = (pool ? '#define POOL\n' : '') + 'uniform float uTime; uniform vec3 uHazeCol, uHazeSun, uAmbCol; uniform float uHazeDen, uHazeSunAmt; uniform sampler2D tN;\nvarying vec3 vW;\n' + GLSL_NOISE + GLSL_SKY + GLSL_SKYR + GLSL_SPECAA + GLSL_DITHER + GLSL_SEAREFL + (pool ? '' : mvIslGLSL()) + MV_WATER_FRAG;
  return { mat: new THREE.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    extensions: { derivatives: true, shaderTextureLOD: true } }), U }; }
function mvWater() {
  MV.landR = seaReflInit(MV.WL, 512);
  { const NA = 64, rs = [0]; let r = 4, s = 4; while (r < 20000) { rs.push(r); s *= 1.25; r += s; } rs.push(20000);
    const pos = [], idx = []; for (let j = 0; j < rs.length; j++) for (let i = 0; i <= NA; i++) { const a = i / NA * TAU; pos.push(Math.sin(a) * rs[j], 0, -Math.cos(a) * rs[j]); }
    for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const W = mvWaterMat(false); MV.seaU = W.U; const m = new THREE.Mesh(g, W.mat); m.frustumCulled = false; m.renderOrder = 1; m.name = 'mvWater'; m.userData.cutSea = MV.WL; scene.add(m); MV.sea = m; }
  // the pool (over its lip, so the water runs to the edge) and the trough below the infinity edge
  { const P = MV.P, W = mvWaterMat(true); MV.poolU = W.U; const g = new THREE.PlaneGeometry(P.x1 - P.x0, P.z1 - (P.z0 - 0.07)); g.rotateX(-PI / 2);
    const m = new THREE.Mesh(g, W.mat); m.position.set((P.x0 + P.x1) / 2, P.y, (P.z1 + P.z0 - 0.07) / 2); m.renderOrder = 1; m.name = 'mvPool'; scene.add(m);
    const g2 = new THREE.PlaneGeometry(P.x1 - P.x0, Math.abs(P.z0 - 0.07 - (MV.D.z0 + 0.04))); g2.rotateX(-PI / 2); const m2 = new THREE.Mesh(g2, W.mat); m2.position.set((P.x0 + P.x1) / 2, P.y - 0.33, (P.z0 - 0.07 + MV.D.z0 + 0.04) / 2); m2.renderOrder = 1; scene.add(m2);
    // the sheet of water running down the weir's face
    const U = { uTime: SHU.uTime, uSunCol: SHU.uSunCol, uSunDir: SHU.uSunDir, uAmbCol: SHU.uAmbCol }; for (const k of ['uGrOn', 'uGrLift', 'uGrGain', 'uGrGam', 'uGrSat', 'uGrCon', 'uGrTame', 'uGrSoft', 'uGradeN']) if (SHU[k]) U[k] = SHU[k];
    const sm = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform float uTime; uniform vec3 uSunCol, uSunDir, uAmbCol; varying vec2 vUv;\n' + GLSL_NOISE + 'void main(){ float s = vn(vec2(vUv.x * 160.0, vUv.y * 5.0 + uTime * 2.6)) * 0.7 + vn(vec2(vUv.x * 420.0, vUv.y * 9.0 + uTime * 3.4)) * 0.3; vec3 L = uSunCol * max(uSunDir.y, 0.0) * 0.4 + uAmbCol; gl_FragColor = vec4(vec3(0.7, 0.86, 0.86) * L * (0.8 + 0.6 * s), 0.18 + 0.32 * smoothstep(0.45, 0.8, s));\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' });
    const g3 = new THREE.PlaneGeometry(P.x1 - P.x0, 0.32); const m3 = new THREE.Mesh(g3, sm); m3.position.set((P.x0 + P.x1) / 2, P.y - 0.2, P.z0 - 0.072); m3.rotation.y = PI; m3.renderOrder = 3; scene.add(m3); } }
// ---------- the sand under the water and the islands' ground: one polar mesh round the villa ----------
function mvSeabed() {
  const M = MATS, NA = 240, rs = [0]; let r = 0.4, s = 0.5; while (r < 9500) { rs.push(r); s *= 1.046; r += s; }   // v84: about half the triangles (headset budget) rs.push(9500);
  const pos = [], zon = [], uv = [], idx = [];
  for (let j = 0; j < rs.length; j++) for (let i = 0; i <= NA; i++) { const a = i / NA * TAU, x = Math.sin(a) * rs[j], z = -Math.cos(a) * rs[j], q = mvBedAt(x, z), y = mvBedY(x, z);
    pos.push(x, y, z); uv.push(x / 1.5, z / 1.5);
    const reef = sstep(q.sR - 95, q.sR - 15, q.s) * (1 - sstep(q.sR + 8, q.sR + 40, q.s)), grass = sstep(0.8, 1.4, q.d) * (1 - sstep(3.8, 5, q.d)) * sstep(30, 60, q.s) * sstep(0.55, 0.75, mvVN(x / 36, z / 36));
    const coral = sstep(1.8, 2.6, q.d) * sstep(0.62, 0.8, mvVN(x / 21 + 7, z / 21 - 3)) * (1 - sstep(30, 45, q.d)); zon.push(reef, grass, coral); }
  for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aZ', new THREE.Float32BufferAttribute(zon, 3)); g.setIndex(idx); g.computeVertexNormals();
  const WL = MV.WL.toFixed(2), wt = new THREE.DataTexture(new Uint8Array([200, 196, 186, 255]), 1, 1), gT = TEX.mvGrassT ? TEX.mvGrassT.map : wt, rT = TEX.mvRubT ? TEX.mvRubT.map : wt; wt.needsUpdate = true;
  // the sand (Ollie's rippled coral sand), seagrass and coral rubble from his sheet in their zones (aZ: x reef, y seagrass, z coral heads)
  const m = kitTM('mvBedM', 'mvSandT', { tile: 1.5, color: 0xfffaf0, envMapIntensity: 0.2 }, { noWet: true, key: 'mvbed', extraUniforms: { tMvGrass: { value: gT }, tMvRub: { value: rT } }, vertPars: 'attribute vec3 aZ; varying vec3 vZ;\n', vertMain: 'vZ = aZ;', fragPars: 'varying vec3 vZ;\nuniform sampler2D tMvGrass, tMvRub;\n' + MV_NOISE,
    afterMap: `{ vec3 wp = vWPos; float wy = wp.y - (${WL}); float fp = length(fwidth(wp.xz));
  diffuseColor.rgb *= vec3(1.0, 0.985, 0.94);
  float wet = (1.0 - smoothstep(0.05, 0.4, wy)) * smoothstep(-0.3, 0.0, wy); diffuseColor.rgb *= 1.0 - 0.3 * wet;
  float inland = smoothstep(0.9, 1.3, wy); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.13, 0.09) * (0.8 + 0.4 * mvN(wp.xz * 0.7)), inland * 0.9);
  float uw = 1.0 - smoothstep(-0.3, 0.0, wy), n1 = mvN(wp.xz * 0.35), n2 = mvN(wp.xz * 1.7 + 3.0), n3 = 0.5; vec3 gTx = vec3(0.5), rTx = vec3(0.45, 0.4, 0.34);
  if (uLite < 0.5) { n3 = mvN(wp.xz * 6.0) * (1.0 - smoothstep(0.08, 0.3, fp)) + 0.5 * smoothstep(0.08, 0.3, fp);   // v84: the headset's seabed: no grass or rubble photo reads, no fine noise
    gTx = pow(texture2D(tMvGrass, wp.xz / 1.9).rgb, vec3(2.2)); rTx = pow(texture2D(tMvRub, wp.xz / 1.25 + 0.37).rgb, vec3(2.2)); }
  float grass = vZ.y * smoothstep(0.35, 0.6, n1 * 0.7 + n2 * 0.3); vec3 grassC = gTx * vec3(0.42, 0.56, 0.36) * (0.8 + 0.4 * n3);
  float coral = max(vZ.z, vZ.x * 0.85) * smoothstep(0.38, 0.62, n2 * 0.6 + n3 * 0.4); coral = max(coral, smoothstep(0.8, 0.88, mvN(wp.xz * 0.8 + 11.0)) * 0.85 * (1.0 - smoothstep(0.6, 1.2, -wy - 1.0) * 0.0));
  vec3 coralC = mix(rTx * vec3(0.92, 0.9, 0.86), mix(vec3(0.34, 0.25, 0.19), vec3(0.4, 0.3, 0.34), n3) * (0.7 + 0.5 * n1), smoothstep(0.42, 0.68, n1 * 0.6 + n2 * 0.4));
  diffuseColor.rgb = mix(diffuseColor.rgb, grassC, grass * uw); diffuseColor.rgb = mix(diffuseColor.rgb, coralC, coral * uw);
  diffuseColor.rgb *= 0.92 + 0.14 * n1; }` }, 0xece4d4);
  mvUW(m, MV.WL, false, true); m.userData.cast = false;
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.castShadow = false; mesh.frustumCulled = false; mesh.name = 'mvBed'; mesh.userData.cutPad = 1; scene.add(mesh); MV.bedMesh = mesh; }
// ---------- vegetation: a dome of bush and forest over each island, coconut palms round it, forest cut-outs breaking its edge ----------
function mvPalmGeo(lod) { const H = 14, segs = lod ? 5 : 8, sides = lod ? 5 : 7, lean = 1.7, rng = mvRng(lod ? 77 : 33), C = t => [lean * Math.pow(t, 1.8), H * t, 0];
  const tp = [], tu = [], ti = []; for (let j = 0; j <= segs; j++) { const t = j / segs, c = C(t), r = 0.17 + 0.07 * Math.exp(-t * 14) - 0.035 * t; for (let i = 0; i <= sides; i++) { const a = i / sides * TAU; tp.push(c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r); tu.push(i / sides, t * H / 1.1); } }
  for (let j = 0; j < segs; j++) for (let i = 0; i < sides; i++) { const W = sides + 1, a = j * W + i, b = (j + 1) * W + i, c = (j + 1) * W + i + 1, d = j * W + i + 1; ti.push(a, b, c, a, c, d); }
  const trunk = new THREE.BufferGeometry(); trunk.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); trunk.setAttribute('uv', new THREE.Float32BufferAttribute(tu, 2)); trunk.setIndex(ti); trunk.computeVertexNormals();
  const top = C(1), fp = [], fu = [], fi = [], nf = lod ? 8 : 12, ns = lod ? 4 : 6, up = new THREE.Vector3(0, 1, 0);
  for (let k = 0; k < nf; k++) { const az = k / nf * TAU + (rng() - 0.5) * 0.4, dead = k % 6 === 5, e = dead ? -0.9 : 0.35 + rng() * 0.55, L = (dead ? 3.0 : 4.3) * (0.85 + rng() * 0.25), dr = dead ? 0.15 : 0.5 + rng() * 0.35;
    const dir = new THREE.Vector3(Math.cos(az) * Math.cos(e), Math.sin(e), Math.sin(az) * Math.cos(e)), side = new THREE.Vector3().crossVectors(dir, up).normalize(), base = fp.length / 3;
    for (let i = 0; i <= ns; i++) { const t = i / ns, w = TEX.mvFrondPh ? L * 0.268 : 0.95 * Math.pow(Math.sin(PI * Math.min(1, 0.06 + t * 1.02)), 0.7) * (1 - 0.3 * t), P = new THREE.Vector3(top[0], top[1], top[2]).addScaledVector(dir, L * t); P.y -= dr * L * t * t;
      for (const sv of [-1, 0, 1]) { const q = P.clone().addScaledVector(side, sv * w); q.y -= Math.abs(sv) * w * 0.32; fp.push(q.x, q.y, q.z); fu.push(t, sv * 0.5 + 0.5); } }
    for (let i = 0; i < ns; i++) { const a = base + i * 3, b = base + (i + 1) * 3; fi.push(a, b, b + 1, a, b + 1, a + 1, a + 1, b + 1, b + 2, a + 1, b + 2, a + 2); } }
  const fronds = new THREE.BufferGeometry(); fronds.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fronds.setAttribute('uv', new THREE.Float32BufferAttribute(fu, 2)); fronds.setIndex(fi); fronds.computeVertexNormals();
  let nuts = null; if (!lod) { const L = []; for (let k = 0; k < 4; k++) { const a = k * 1.7, g = new THREE.SphereGeometry(0.14, 6, 4); g.translate(top[0] + Math.cos(a) * 0.22, top[1] - 0.3, top[2] + Math.sin(a) * 0.22); L.push(g); } nuts = mergeGeos(L); }
  return { trunk, fronds, nuts }; }
function mvVeg() { const M = MATS, G = MV.outG;
  stdMat('mvFrondM', { map: TEX.mvFrond, color: col(0xf4f8e8), roughness: 0.72, alphaTest: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.3 }, { noWet: true, key: 'mvfrond', a2c: true });
  kitTM('mvTrunkM', 'mvPalmT', { tile: 1, color: 0xd8ccbc, envMapIntensity: 0.2 }, { noWet: true, key: 'mvtrunk' }, 0x7a6a5a);
  const canM = kitTM('mvCanM', 'mvCanopyT', { tile: 1, color: 0xd8e4c8, envMapIntensity: 0.15 }, { noWet: true, key: 'mvcan', afterMap: `diffuseColor.rgb *= mix(0.42, 1.0, smoothstep(${(MV.WL + 1.3).toFixed(2)}, ${(MV.WL + 7.0).toFixed(2)}, vWPos.y));` }, 0x3a5a2a);
  // camera-facing cut-outs (Ollie's sheet, v73): the atoll treeline (scaevola, pandanus, palms) round each island's edge, pandanus and
  // frangipani in front of it at the beach; each turns about its own upright axis towards the eye
  const cardVM = `#ifdef USE_INSTANCING
{ vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec2 d = cameraPosition.xz - ip.xz; d /= max(length(d), 1e-3);
  float sx = sign(dot(cross(instanceMatrix[0].xyz, instanceMatrix[1].xyz), instanceMatrix[2].xyz));   // a mirrored card (scale x < 0) flips only its world x: undo that in z so it still faces the eye
  transformed = vec3(transformed.x * d.y + transformed.z * d.x, transformed.y, -transformed.x * d.x * sx + transformed.z * d.y);
  vNormal = normalize((viewMatrix * vec4(d.x * 0.45, 0.8, d.y * 0.45, 0.0)).xyz); }
#endif`;
  const cardMat = (name, im, c) => im ? stdMat(name, { map: kitImgTex(im), color: col(c), roughness: 0.9, alphaTest: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.1 }, { noWet: true, key: 'mvcard', a2c: true, vertMain: cardVM }) : null;
  const treeM = cardMat('mvTreeC', MVI.tree, 0xe4ecd8), panM = cardMat('mvPanC', MVI.pandan, 0xe4ecd8), fraM = cardMat('mvFraC', MVI.frangi, 0xf0f0e6), cardM = treeM;
  const PG = [mvPalmGeo(0), mvPalmGeo(1)], inst = [[], []], cards = [], pans = [], fras = [], rng = mvRng(17), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (let ii = 0; ii < MV_ISL.length; ii++) { const I = MV_ISL[ii]; if (!I.veg) continue; const far = ii > 0;
    // the dome: a polar grid over the island, a wall of bush at its edge just inland from the beach
    const NA = far ? 48 : 120, fr = [0, 0.3, 0.55, 0.72, 0.84, 0.92, 0.965, 1.0], prof = [1, 0.98, 0.94, 0.88, 0.8, 0.68, 0.42, 0.06], pos = [], uv = [], idx = [];
    for (let j = 0; j <= fr.length; j++) for (let i = 0; i <= NA; i++) { const th = i / NA * TAU, ri = mvRi(I, th), last = j === fr.length, rr = last ? ri - 4 : (ri - 7.5) * fr[j], x = I.c[0] + Math.cos(th) * rr, z = I.c[1] + Math.sin(th) * rr;
      const n = mvVN(x / 18, z / 18) * 0.6 + mvVN(x / 6, z / 6) * 0.4, y = last ? MV.WL + 1.1 : MV.WL + 1.3 + I.h * prof[j] * (0.78 + 0.42 * n); pos.push(x, y, z); uv.push(x / 16, z / 16 + y / 16); }
    for (let j = 0; j < fr.length; j++) for (let i = 0; i < NA; i++) { const W = NA + 1, a = j * W + i, b = (j + 1) * W + i; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const dm = new THREE.Mesh(g, canM); dm.castShadow = false; dm.receiveShadow = false; G.add(dm);
    // palms: a ring just inland from the beach leaning out over the sand, a few standing up out of the bush
    for (let k = 0; k < I.palms; k++) { const th = k / I.palms * TAU + (rng() - 0.5) * 0.06, ri = mvRi(I, th), inner = k % 5 === 0, rr = inner ? (ri - 7) * (0.2 + rng() * 0.7) : ri - 4 - rng() * 9, x = I.c[0] + Math.cos(th) * rr, z = I.c[1] + Math.sin(th) * rr;
      const out = th + (rng() - 0.5) * 1.1, ux = Math.cos(out), uz = Math.sin(out), s = (0.7 + rng() * 0.55) * (inner ? 1.15 : 1), y = inner ? MV.WL + 1.3 + I.h * 0.5 : mvBedY(x, z) - 0.1;
      e.set(0, Math.atan2(-uz, ux) + (inner ? rng() * TAU : 0), 0); q.setFromEuler(e); const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s * (inner ? 1.1 : 1), s)); inst[far ? 1 : 0].push(m); }
    // forest cut-outs round the dome's edge
    if (cardM) { const nc = far ? 14 : 52; for (let k = 0; k < nc; k++) { const th = (k + rng() * 0.5) / nc * TAU, ri = mvRi(I, th), rr = ri - 8 - rng() * 7, x = I.c[0] + Math.cos(th) * rr, z = I.c[1] + Math.sin(th) * rr, s = (far ? 1.3 : 1) * (0.85 + rng() * 0.35);
      cards.push(new THREE.Matrix4().compose(new THREE.Vector3(x, MV.WL + 1.15, z), new THREE.Quaternion(), new THREE.Vector3(s * (rng() < 0.5 ? -1 : 1), s, s))); } }
    // pandanus at the top of the beach, a frangipani here and there among them (only on the nearer islands: far off they are specks)
    if (panM && ii < 3) { const np = ii === 0 ? 30 : 12; for (let k = 0; k < np; k++) { const th = (k + rng()) / np * TAU, ri = mvRi(I, th), rr = ri - 4.2 - rng() * 2.5, x = I.c[0] + Math.cos(th) * rr, z = I.c[1] + Math.sin(th) * rr, s = 0.75 + rng() * 0.5, fr = fraM && rng() < 0.28;
      (fr ? fras : pans).push(new THREE.Matrix4().compose(new THREE.Vector3(x, mvBedY(x, z) - 0.15, z), new THREE.Quaternion(), new THREE.Vector3(s * (rng() < 0.5 ? -1 : 1), s, s))); } } }
  const mkI = (geo, mat, list) => { if (!geo || !list.length) return; const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((m, i) => im.setMatrixAt(i, m)); im.instanceMatrix.needsUpdate = true; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = false; G.add(im); return im; };
  for (const l of [0, 1]) { mkI(PG[l].trunk, M.mvTrunkM, inst[l]); mkI(PG[l].fronds, M.mvFrondM, inst[l]); if (PG[l].nuts) mkI(PG[l].nuts, M.mvCocoG, inst[l]); }
  // the treeline photo is 1.744 wide to its height: 31 m by 17.8 (its palms stand about 17 m); pandanus 6 m, frangipani 5 m
  if (cardM) { const cg = new THREE.PlaneGeometry(31, 17.8); cg.translate(0, 8.9, 0); mkI(cg, cardM, cards); }
  if (panM) { const pg = new THREE.PlaneGeometry(6.1, 6.1); pg.translate(0, 3.05, 0); mkI(pg, panM, pans); }
  if (fraM) { const fg = new THREE.PlaneGeometry(5.0, 5.0); fg.translate(0, 2.5, 0); mkI(fg, fraM, fras); } }
// ---------- the boardwalk: an arc out to the villas, the trunk back to the island, piles, rails and lanterns ----------
const MV_ARC = { c: [0, 262], r: 242, a0: -0.64, a1: 0.64, rv: 262 };
function mvWalkSeg(B, ax, az, bx, bz, w, o) { const M = MATS, L = Math.hypot(bx - ax, bz - az), ry = Math.atan2(bx - ax, bz - az), cx = (ax + bx) / 2, cz = (az + bz) / 2, bedY = mvBedY(cx, cz);
  const g = boxG(w, 0.06, L + 0.02); B.add(g, M.mvDeckL, mtx(cx, -0.03 + (o.dy || 0), cz, 0, ry, 0)); const nx = Math.cos(ry), nz = -Math.sin(ry);
  for (const s of [-1, 1]) { const px = ax + nx * s * (w / 2 - 0.12), pz = az + nz * s * (w / 2 - 0.12); B.add(cylG(0.11, 0.12, -0.12 - bedY + 0.3, 7), M.mvPile, mtx(px, (-0.12 + bedY - 0.3) / 2, pz));
    if (o.rail) { B.add(boxG(0.07, 0.95, 0.07), M.mvTeak, mtx(px, 0.475, pz, 0, ry, 0)); const qx = bx + nx * s * (w / 2 - 0.12), qz = bz + nz * s * (w / 2 - 0.12); addBeam(B, M.mvTeak, [px, 0.93, pz], [qx, 0.93, qz], 0.07, 0.05); addBeam(B, M.mvTeak, [px, 0.5, pz], [qx, 0.5, qz], 0.03, 0.03); } }
  B.add(boxG(w, 0.16, 0.14), M.mvBearer, mtx(ax, -0.14, az, 0, ry, 0)); }
function mvBoardwalk() { const B = MV.outB, A = MV_ARC, step = 3.0, n = Math.ceil((A.a1 - A.a0) * A.r / step);
  const P = a => [A.c[0] + A.r * Math.sin(a), A.c[1] - A.r * Math.cos(a)];
  for (let k = 0; k < n; k++) { const a = A.a0 + (A.a1 - A.a0) * k / n, b = A.a0 + (A.a1 - A.a0) * (k + 1) / n, p = P(a), q = P(b); mvWalkSeg(B, p[0], p[1], q[0], q[1], 2.6, { rail: true, dy: (k % 2) * -0.003 });
    if (k % 4 === 0) { const nx = Math.sin(a), nz = -Math.cos(a), lx = p[0] - nx * 1.35, lz = p[1] - nz * 1.35; B.add(cylG(0.05, 0.06, 1.1, 8), MATS.mvTeak, mtx(lx, 0.55, lz)); B.add(boxG(0.18, 0.24, 0.18), MATS.mvLantG, mtx(lx, 1.22, lz)); B.add(boxG(0.06, 0.12, 0.06), MATS.mvLED, mtx(lx, 1.2, lz)); halo(lx, 1.22, lz, 0.9, [1, 0.76, 0.45], 2); } }
  // the trunk: straight back from the junction behind the villa to the island's beach
  let z1 = 20; while (z1 < 400 && mvBedAt(0, z1 + 3).d > -0.4) z1 += 3; MV.trunkEnd = z1;
  for (let z = 21.4; z < z1; z += step) { mvWalkSeg(B, 0, z, 0, Math.min(z + step, z1 + 4), 3.2, { rail: true, dy: (Math.round((z - 21.4) / step) % 2) * -0.003 }); if (Math.round((z - 20.6) / step) % 4 === 2) { B.add(cylG(0.05, 0.06, 1.1, 8), MATS.mvTeak, mtx(1.75, 0.55, z)); B.add(boxG(0.18, 0.24, 0.18), MATS.mvLantG, mtx(1.75, 1.22, z)); B.add(boxG(0.06, 0.12, 0.06), MATS.mvLED, mtx(1.75, 1.2, z)); halo(1.75, 1.22, z, 0.9, [1, 0.76, 0.45], 2); } } }
// ---------- the neighbouring villas: the same design, simpler, along the arc ----------
function mvVillaLite(B, Mx, lit, seed) { const M = MATS, rng = mvRng(seed), T = (x, y, z, ry) => Mx.clone().multiply(mtx(x, y, z, 0, ry || 0, 0)), bx = (m, x0, x1, y0, y1, z0, z1) => B.add(boxG(x1 - x0, y1 - y0, z1 - z0), m, T((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
  const bedY = MV.WL - 1.5; for (const x of [-4.4, 0, 4.4]) for (const z of [0.3, 4.2, 8.1, 12]) B.add(cylG(0.13, 0.14, -0.3 - bedY + 0.3, 7), M.mvPile, T(x, (-0.3 + bedY - 0.3) / 2, z)); for (const x of [-9, -4.5, 0, 4.5, 9]) for (const z of [-6.8, -3.4]) B.add(cylG(0.12, 0.13, -0.1 - bedY + 0.3, 7), M.mvPile, T(x, (-0.1 + bedY - 0.3) / 2, z));
  bx(M.mvBearer, -4.75, 4.75, -0.34, -0.02, -0.05, 12.3); bx(M.mvDeckL, -9.6, 9.6, -0.08, 0, -7, 0); bx(M.mvDeckL, -6.8, -4.6, -0.08, 0, 0, 12.2); bx(M.mvDeckL, 4.6, 6.8, -0.08, 0, 0, 12.2); bx(M.mvDeckL, -6.5, -4.9, -0.08, 0, 12.2, 18.8);
  for (const s of [-1, 1]) { bx(M.mvClad, s * 4.6 - 0.08, s * 4.6 + 0.08, 0, 3.8, 4.3, 12.2); bx(M.mvPost, s * 4.6 - 0.11, s * 4.6 + 0.11, 0, 3.8, -0.11, 0.11); const gm = lit ? M.mvWinL : M.mvWinD; B.add(new THREE.PlaneGeometry(4.1, 2.7), gm, T(s * 4.6 + s * 0.01, 1.4, 2.25, s * PI / 2)); }
  bx(M.mvClad, -4.6, 4.6, 0, 3.7, 12.12, 12.28); bx(M.mvPost, -4.75, 4.75, 2.75, 2.97, -0.12, 0.12); B.add(new THREE.PlaneGeometry(9.0, 2.7), lit ? M.mvWinL : M.mvWinD, T(0, 1.38, 0.18)); bx(M.mvPlas, -4.5, 4.5, 0, 3.6, 8.3, 8.45);
  const R = mvHipGeo(-5.9, 5.9, -1.7, 13.4, 2.95, 0.85, 0.32, { ns: 11, nt: 5, seed }); for (const [g, m] of [[R.out, M.mvThatch], [R.inn, M.mvLining], [R.edge, M.mvThatch]]) B.add(g, m, Mx.clone());
  addRod(B, M.mvThatchR, new THREE.Vector3(0, 7.98, 4.1).applyMatrix4(Mx).toArray(), new THREE.Vector3(0, 7.98, 7.6).applyMatrix4(Mx).toArray(), 0.16, 6);
  // the pool, its coping; the sala; two loungers
  const P = MV.P; B.add((() => { const g = new THREE.PlaneGeometry(P.x1 - P.x0, P.z1 - P.z0); g.rotateX(-PI / 2); return g; })(), M.mvPoolN, T((P.x0 + P.x1) / 2, P.y, (P.z0 + P.z1) / 2)); bx(M.mvCope, P.x0 - 0.3, P.x1 + 0.3, -0.07, -0.002, P.z1, P.z1 + 0.3);
  bx(M.mvCope, P.x0 - 0.3, P.x0, -0.07, -0.002, P.z0, P.z1); bx(M.mvCope, P.x1, P.x1 + 0.3, -0.07, -0.002, P.z0, P.z1); bx(M.mvStone, P.x0 - 0.3, P.x1 + 0.3, P.y - 0.62, P.y - 0.06, -7.0, P.z0);
  const S = MV.SALA; for (const x of [S.x0 + 0.15, S.x1 - 0.15]) for (const z of [S.z0 + 0.15, S.z1 - 0.15]) B.add(cylG(0.08, 0.08, 2.3, 6), M.mvTeak, T(x, 1.15, z));
  const RS = mvHipGeo(S.x0 - 0.45, S.x1 + 0.45, S.z0 - 0.45, S.z1 + 0.45, 2.34, 0.9, 0.2, { ns: 6, nt: 4, seed: seed + 1 }); for (const [g, m] of [[RS.out, M.mvThatch], [RS.inn, M.mvLining], [RS.edge, M.mvThatch]]) B.add(g, m, Mx.clone());
  bx(M.mvTeak, S.x0 + 0.32, S.x1 - 0.32, 0, 0.3, S.z0 + 0.42, S.z1 - 0.3); bx(M.mvLinen, S.x0 + 0.35, S.x1 - 0.35, 0.3, 0.46, S.z0 + 0.45, S.z1 - 0.33);
  for (const x of MV.loungers) { bx(M.mvTeak, x - 0.34, x + 0.34, 0.1, 0.32, -6.25, -4.25); bx(M.mvCanvas, x - 0.32, x + 0.32, 0.32, 0.4, -6.2, -4.9); B.add(boxG(0.64, 0.08, 0.7), M.mvStripe, T(x, 0.6, -4.55, 0).multiply(mtx(0, 0, 0, 0.75, 0, 0))); }
  if (rng() < 0.6) { const T2 = T(-7.55, 0, -1.85); B.add(cylG(0.46, 0.46, 0.75, 16), M.mvLinen, T2.clone().multiply(mtx(0, 0.375, 0))); } }
function mvNeighbours() { const B = MV.outB, A = MV_ARC, da = 0.153, lit = [1, 1, 0, 1, 1, 0, 1, 1];
  stdMat('mvWinL', { color: col(0x2a3034), roughness: 0.06, metalness: 0.2, emissive: col(0xffb47a), emissiveIntensity: 0, envMapIntensity: 1.2 }, { noWet: true, key: 'mvp' });
  stdMat('mvWinD', { color: col(0x1e2428), roughness: 0.06, metalness: 0.2, envMapIntensity: 1.2 }, { noWet: true, key: 'mvp' });
  stdMat('mvPoolN', { color: col(0x3aa6a8), roughness: 0.04, metalness: 0.0, envMapIntensity: 1.3, emissive: col(0x2ad8d8), emissiveIntensity: 0 }, { noWet: true, key: 'mvp' });
  MV.nbr = []; let k = 0;
  for (const j of [-4, -3, -2, -1, 1, 2, 3, 4]) { const a = j * da, x = A.rv * Math.sin(a), z = A.rv * (1 - Math.cos(a)), Mx = mtx(x, 0, z, 0, -a, 0); mvVillaLite(B, Mx, !!lit[k], 100 + k); MV.nbr.push([x, z, -a]);
    if (lit[k]) { const p = new THREE.Vector3(-7.3, 1.75, -4.8).applyMatrix4(Mx); halo(p.x, p.y, p.z, 0.7, [1, 0.72, 0.42], 2); const p2 = new THREE.Vector3(0, 2.2, 1.5).applyMatrix4(Mx); halo(p2.x, p2.y, p2.z, 2.2, [1, 0.74, 0.46], 2); }
    k++; } }
// ---------- the resort's island: the restaurant pavilion on the beach, villas under the palms, the arrival jetty and the seaplane's pontoon ----------
function mvIsland() { const B = MV.outB, M = MATS, I = MV_ISL[0], at = (th, s) => { const ri = mvRi(I, th); return [I.c[0] + Math.cos(th) * (ri + s), I.c[1] + Math.sin(th) * (ri + s)]; };
  // the restaurant: a big thatched hip on posts, half over the water on its deck
  { const th = -2.55, [x, z] = at(th, -4), ry = Math.atan2(Math.cos(th), Math.sin(th)), Mx = mtx(x, MV.WL + 1.5, z, 0, ry, 0), T = (a, b, c) => Mx.clone().multiply(mtx(a, b, c));
    B.add(boxG(26, 0.3, 22), M.mvDeckL, T(0, -0.15, 3)); for (let ix = -12; ix <= 12; ix += 4) for (let iz = -7; iz <= 13; iz += 5) B.add(cylG(0.16, 0.16, 4, 6), M.mvPile, T(ix, -2.2, iz));
    for (let ix = -11; ix <= 11; ix += 5.5) for (const iz of [-6, 6]) B.add(cylG(0.18, 0.2, 4.6, 8), M.mvTeak, T(ix, 2.3, iz));
    const R = mvHipGeo(-14, 14, -9, 9, 4.6, 0.75, 0.35, { ns: 10, nt: 5, seed: 51 }); for (const [g, m] of [[R.out, M.mvThatch], [R.inn, M.mvLining], [R.edge, M.mvThatch]]) B.add(g, m, Mx.clone());
    B.add(boxG(20, 0.05, 10), M.mvLED, T(0, 0.05, 0)); for (let ix = -10; ix <= 10; ix += 2.5) for (const iz of [-4, 0, 4]) { const p = new THREE.Vector3(ix, 3.6, iz).applyMatrix4(Mx); halo(p.x, p.y, p.z, 1.1, [1, 0.72, 0.4], 2); }
    MV.restaurant = [x, MV.WL + 3, z]; }
  // villas tucked under the palms round the beach
  for (const [th, ry] of [[-1.25, 0], [-0.95, 0.2], [-2.0, 0.4], [-2.95, 0.1], [-0.55, -0.2], [-3.4, 0.3]]) { const [x, z] = at(th, -14), r2 = Math.atan2(Math.cos(th), Math.sin(th)) + ry, Mx = mtx(x, MV.WL + 1.2, z, 0, r2, 0), T = (a, b, c) => Mx.clone().multiply(mtx(a, b, c));
    B.add(boxG(8, 3, 9), M.mvClad, T(0, 1.5, 0)); B.add(new THREE.PlaneGeometry(5, 2.2), M.mvWinL, T(0, 1.2, -4.52)); const R = mvHipGeo(-5.2, 5.2, -5.7, 5.7, 3.0, 0.9, 0.28, { ns: 8, nt: 4, seed: 60 + Math.round(th * 10) }); for (const [g, m] of [[R.out, M.mvThatch], [R.edge, M.mvThatch]]) B.add(g, m, Mx.clone());
    const p = new THREE.Vector3(0, 2.0, -5.4).applyMatrix4(Mx); halo(p.x, p.y, p.z, 1.6, [1, 0.72, 0.42], 2); }
  // the arrival jetty out to the seaplane's pontoon (west of the island), lanterns along it
  { const [x0, z0] = at(-2.98, -2), dx = -0.94, dz = -0.34, L = 175; MV.pontoon = [x0 + dx * (L + 6), z0 + dz * (L + 6), Math.atan2(dx, dz)];
    for (let d = 0; d < L; d += 3) { const ax = x0 + dx * d, az = z0 + dz * d; mvWalkSeg(B, ax, az, ax + dx * 3, az + dz * 3, 2.4, { rail: false, dy: (d / 3 % 2) * -0.003 }); if (d % 15 === 0) halo(ax, 1.0, az, 0.9, [1, 0.76, 0.45], 2); }
    const [px, pz, pr] = MV.pontoon; B.add(boxG(6, 0.4, 14), M.mvDeckL, mtx(px, MV.WL + 0.3, pz, 0, pr, 0)); for (const s of [-1, 1]) halo(px + s * 2.5, MV.WL + 1.2, pz, 1.0, [1, 0.76, 0.45], 2); }
  // the resort island far to the left: its villas on the water and the lights along its beach
  { const R = MV_ISL[2], hg = new THREE.BoxGeometry(9, 4, 10); hg.translate(0, 2.6, 0); const roofG = new THREE.ConeGeometry(8.5, 4.5, 4); roofG.rotateY(PI / 4); roofG.translate(0, 6.8, 0); const L1 = [], L2 = [], L3 = [];
    for (let k = 0; k < 22; k++) { const th = 0.15 + k * 0.045, rr = mvRi(R, th) + 120 + Math.sin(k * 0.7) * 30, x = R.c[0] + Math.cos(th) * rr, z = R.c[1] + Math.sin(th) * rr; const m = new THREE.Matrix4().compose(new THREE.Vector3(x, MV.WL, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -th, 0)), new THREE.Vector3(1, 1, 1));
      L1.push(m); halo(x, MV.WL + 3, z, 7, [1, 0.74, 0.44], 2); }
    for (let k = 0; k < 30; k++) { const th = -0.9 + k * 0.08, rr = mvRi(R, th) - 6, x = R.c[0] + Math.cos(th) * rr, z = R.c[1] + Math.sin(th) * rr; halo(x, MV.WL + 2.5, z, 5, [1, 0.8, 0.5], 2); }
    const hm = new THREE.InstancedMesh(hg, M.mvWinL, L1.length), rm = new THREE.InstancedMesh(roofG, M.mvThatch, L1.length); L1.forEach((m, i) => { hm.setMatrixAt(i, m); rm.setMatrixAt(i, m); }); for (const im of [hm, rm]) { im.frustumCulled = false; im.castShadow = false; MV.outG.add(im); } void L2; void L3; } }
// ---------- life under the water: a school of fusiliers, parrotfish, a stingray on the sand, two blacktip reef sharks ----------
// fish geometry: a spindle along z (head at -z), squeezed sideways, vertex colours back to belly; uv.x = how far towards the tail (0..1), uv.y = the
// fish's length (the shader wags the tail by them; uv.y < 0 marks the ray, whose wings ripple instead)
function mvFishGeo(len, back, belly, tail, o) { o = o || {}; const prof = [[0, 0], [0.5, 0.06], [0.85, 0.22], [1, 0.42], [0.86, 0.66], [0.5, 0.86], [0.22, 0.96], [0.12, 1]], R = len * (o.r || 0.11);
  const g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0] * R, p[1] * len)), 10); g.rotateX(PI / 2); g.translate(0, 0, -len / 2); g.scale(o.w || 0.5, 1, 1);
  const p = g.attributes.position, n = p.count, c = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const t = clamp(p.getY(i) / R * 0.5 + 0.5, 0, 1), cc = [0, 1, 2].map(k => belly[k] + (back[k] - belly[k]) * sstep(0.35, 0.75, t)); c.set(cc, i * 3); uv[i * 2] = clamp((p.getZ(i) + len / 2) / len, 0, 1); uv[i * 2 + 1] = len; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const fin = (pts, colr) => { const fg = new THREE.BufferGeometry(), P = [], C = [], U = []; for (const q of pts) { P.push(q[0], q[1], q[2]); C.push(...colr(q)); U.push(clamp((q[2] + len / 2) / len, 0, 1), len); }
    fg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); fg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); fg.computeVertexNormals(); return fg; };
  const z1 = len / 2 - len * 0.04, tl = len * (o.tl || 0.22), th = len * (o.th || 0.13), parts = [g];
  parts.push(fin([[0, 0, z1], [0, th, z1 + tl], [0, th * 0.15, z1 + tl * 0.62], [0, 0, z1], [0, th * 0.15 - th * 0.3, z1 + tl * 0.62], [0, -th * (o.lo || 1), z1 + tl]], q => tail));
  if (o.dorsal) parts.push(fin([[0, R * 0.9, -len * 0.08], [0, R * 0.9 + len * o.dorsal, len * 0.02], [0, R * 0.85, len * 0.14]], q => q[1] > R * 0.9 + len * o.dorsal * 0.6 ? (o.tip || back) : back));
  if (o.pect) for (const s of [-1, 1]) parts.push(fin([[s * R * 0.4, -R * 0.4, -len * 0.18], [s * (R * 0.4 + len * o.pect), -R * 0.75, -len * 0.02], [s * R * 0.4, -R * 0.45, -len * 0.04]], q => Math.abs(q[0]) > R * 0.4 + len * o.pect * 0.7 ? (o.tip || back) : back));
  return mergeGeos(parts.map(q => { if (!q.index) { const a = []; for (let i = 0; i < q.attributes.position.count; i++) a.push(i); q.setIndex(a); } return q; })); }
function mvRayGeo() { const g = new THREE.CircleGeometry(0.5, 24); g.rotateX(-PI / 2); g.scale(1.15, 1, 0.9); const p = g.attributes.position, n = p.count, c = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x / 0.575, z / 0.45); p.setY(i, 0.07 * (1 - r * r)); const k = 0.85 + 0.3 * mvVN(x * 9 + 3, z * 9); c.set([0.24 * k, 0.21 * k, 0.17 * k], i * 3); uv[i * 2] = Math.abs(x) / 0.575; uv[i * 2 + 1] = -1; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const t = new THREE.ConeGeometry(0.018, 1.0, 5); t.rotateX(-PI / 2); t.translate(0, 0.02, 0.95);
  const tp = t.attributes.position, tc = new Float32Array(tp.count * 3).fill(0.12), tu = new Float32Array(tp.count * 2); for (let i = 0; i < tp.count; i++) { tu[i * 2] = 0; tu[i * 2 + 1] = -1; } t.setAttribute('color', new THREE.BufferAttribute(tc, 3)); t.setAttribute('uv', new THREE.BufferAttribute(tu, 2));
  return mergeGeos([g, t]); }
function mvSeaLife() {
  const m = stdMat('mvFishM', { color: col(0xffffff), vertexColors: true, roughness: 0.32, metalness: 0.15, side: THREE.DoubleSide, envMapIntensity: 0.6 }, { noWet: true, key: 'mvfish', vertPars: 'uniform float uTime;\n',
    vertMain: `{ float ph = 0.0;
#ifdef USE_INSTANCING
  ph = instanceMatrix[3].x * 3.1 + instanceMatrix[3].z * 1.7;
#else
  ph = modelMatrix[3].x * 0.9 + modelMatrix[3].z * 1.3;
#endif
  if (uv.y > 0.0) transformed.x += sin(uv.x * 4.5 - uTime * (5.0 / sqrt(uv.y)) + ph) * 0.085 * uv.y * uv.x * uv.x;
  else transformed.y += sin(transformed.z * 5.0 - uTime * 2.6 + ph) * 0.07 * uv.x; }` });
  mvUW(m, MV.WL, false, true);
  const sch = mvFishGeo(0.22, [0.12, 0.32, 0.72], [0.86, 0.88, 0.9], [0.95, 0.78, 0.12], { r: 0.12 }); MV.school = new THREE.InstancedMesh(sch, m, 42); MV.school.frustumCulled = false; MV.school.castShadow = true; scene.add(MV.school);
  MV.schoolO = []; const rng = mvRng(5); for (let i = 0; i < 42; i++) MV.schoolO.push([(rng() - 0.5) * 2.4, (rng() - 0.5) * 0.7, (rng() - 0.5) * 1.6, rng() * TAU]);
  const par = mvFishGeo(0.5, [0.15, 0.55, 0.5], [0.55, 0.75, 0.6], [0.85, 0.35, 0.55], { r: 0.15, dorsal: 0.08, w: 0.45 }); MV.parrot = []; for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(par, m); f.castShadow = true; scene.add(f); MV.parrot.push(f); }
  const shk = mvFishGeo(1.25, [0.42, 0.44, 0.44], [0.9, 0.9, 0.88], [0.25, 0.27, 0.28], { r: 0.085, w: 0.75, dorsal: 0.13, pect: 0.2, tip: [0.04, 0.04, 0.05], tl: 0.26, th: 0.2, lo: 0.6 }); MV.sharks = [];
  for (let k = 0; k < 2; k++) { const f = new THREE.Mesh(shk, m); f.castShadow = true; scene.add(f); MV.sharks.push(f); }
  MV.ray = new THREE.Mesh(mvRayGeo(), m); MV.ray.castShadow = true; scene.add(MV.ray); }
// ---------- boats: a dhoni (also the model on the table, with a sail), a speedboat, the seaplane ----------
function mvBoatMats() { if (MATS.mvBoatW) return; const S = (n, c, r, x) => stdMat(n, Object.assign({ color: col(c), roughness: r, metalness: 0 }, x || {}), { noWet: true, key: 'mvp' });
  S('mvBoatW', 0xf4f2ee, 0.3, { envMapIntensity: 0.8 }); S('mvBoatB', 0x1f5f8a, 0.4); S('mvBoatR', 0xb02a22, 0.45); S('mvBoatG', 0x182024, 0.08, { envMapIntensity: 1.2 }); S('mvPlaneA', 0x18a0b8, 0.3); S('mvCanvas', 0xf0eadc, 0.9, { side: THREE.DoubleSide });
  stdMat('mvProp', { color: col(0x202224), roughness: 0.5, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }, { noWet: true, key: 'mvp' }); S('mvBat', 0x2a2220, 0.85, { side: THREE.DoubleSide }); S('mvHeronG', 0x8a8e94, 0.85); S('mvHeronW', 0xe8e6e0, 0.85); S('mvHeronY', 0xd8a830, 0.5); }
// a hull from stations: half-width w(z), sheer height sh(z), draught dr; the bow at local -z
function mvHullG(L, Wd, sh, dr, o) { o = o || {}; const nz = 16, P = [], I = [], sec = [[0, -1], [0.45, -0.85], [0.82, -0.45], [1, 0.05], [1, 1]];
  for (let j = 0; j <= nz; j++) { const u = j / nz, z = -L / 2 + u * L, bw = Math.pow(Math.sin(PI * Math.min(1, u * (o.tr ? 0.62 : 1) + (o.tr ? 0.38 : 0))), 0.55), hw = Math.max(Wd / 2 * bw, 0.03), shz = sh(u);
    for (const [sx, sy] of sec.slice().reverse().map(q => [-q[0], q[1]]).concat(sec.slice(1))) P.push(sx * hw, sy < 0 ? sy * dr * (0.3 + 0.7 * bw) : sy * shz, z); }
  const W = sec.length * 2 - 1; for (let j = 0; j < nz; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i, b = (j + 1) * W + i; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
function mvDhoniB(B, o) { mvBoatMats(); const M = MATS, s = o.s || 1, T = mtx(o.x || 0, o.y || 0, o.z || 0, 0, o.ry || 0, 0, s, s, s), A = (g, m, x, y, z, rx, ry, rz) => B.add(g, m, T.clone().multiply(mtx(x, y, z, rx || 0, ry || 0, rz || 0)));
  const hull = mvHullG(12, 3.0, u => 1.0 + 0.9 * Math.pow(1 - u, 4) + 0.5 * u * u * u, 0.7, { tr: true }); A(hull, o.model ? M.mvTeak : M.mvBoatW, 0, 0, 0); A(boxG(2.6, 0.04, 9.5), M.mvTeak, 0, 0.75, 0.5);
  for (const sd of [-1, 1]) { const pts = []; for (let j = 0; j <= 12; j++) { const u = j / 12, bw = Math.pow(Math.sin(PI * Math.min(1, u * 0.62 + 0.38)), 0.55), hw = Math.max(1.5 * bw, 0.03); pts.push(new THREE.Vector3(sd * (hw + 0.02), 1.0 + 0.9 * Math.pow(1 - u, 4) + 0.5 * u * u * u - 0.12, -6 + u * 12)); }
    A(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.07, 5, false), o.model ? M.mvBoatW : M.mvBoatB, 0, 0, 0); }
  const pts = [[0, 1.6, -5.7], [0, 2.4, -6.2], [0, 3.2, -6.55], [0, 3.6, -6.3], [0, 3.55, -5.95]].map(p => new THREE.Vector3(...p)); A(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.09, 6, false), M.mvTeak, 0, 0, 0);
  if (!o.model) { A(boxG(2.9, 0.08, 4.8), M.mvCanvas, 0, 2.45, 2.2); for (const x of [-1.3, 1.3]) for (const z of [0.0, 2.2, 4.4]) A(cylG(0.04, 0.04, 1.7, 6), M.mvTeak, x, 1.6, z); A(boxG(1.0, 0.8, 1.0), M.mvBoatW, 0, 1.15, 4.6); }
  else { A(cylG(0.06, 0.08, 7, 6), M.mvTeak, 0, 4.2, -1.2); const sl = new THREE.PlaneGeometry(4.4, 4.6, 4, 4), sp = sl.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, 0.35 * (1 - Math.pow(sp.getX(i) / 2.2, 2))); sl.computeVertexNormals(); A(sl, M.mvLinen, 0, 4.6, -1.0, 0, 0.3, 0); A(boxG(4.6, 0.08, 0.08), M.mvTeak, 0, 6.9, -1.0, 0, 0.3, 0); } }
function mvSpeedB(B) { mvBoatMats(); const M = MATS, hull = mvHullG(9, 2.7, u => 0.95 + 0.25 * (1 - u), 0.5, { tr: true }); B.add(hull, M.mvBoatW, null); B.add(boxG(2.4, 0.04, 6.5), M.mvTeak, mtx(0, 0.7, 0.8));
  B.add(boxG(1.8, 0.45, 0.06), M.mvBoatG, mtx(0, 1.2, -0.6, -0.45, 0, 0)); B.add(boxG(1.2, 1.0, 0.9), M.mvBoatW, mtx(0, 1.1, 0.3)); B.add(boxG(2.2, 0.05, 2.0), M.mvCanvas, mtx(0, 2.3, 0.6)); for (const x of [-0.9, 0.9]) for (const z of [-0.2, 1.4]) B.add(cylG(0.025, 0.025, 1.6, 6), M.mvSteel, mtx(x, 1.5, z));
  for (const x of [-0.45, 0.45]) B.add(boxG(0.35, 0.9, 0.4), M.mvBlack, mtx(x, 0.6, 4.6)); }
// the seaplane (a Twin Otter on floats): its origin at the floats' keels, nose to -z; the two propeller discs are kept (MV.props) to spin
function mvPlaneB(B, props) { mvBoatMats(); const M = MATS;
  for (const s of [-1, 1]) { const f = latheG([[0, 0], [0.18, 0.15], [0.36, 0.8], [0.42, 2.0], [0.4, 6.0], [0.3, 8.6], [0.08, 9.6], [0, 9.65]], 12); f.rotateX(PI / 2); f.translate(0, 0, -4.2); f.scale(1, 0.85, 1); B.add(f, M.mvBoatW, mtx(s * 1.65, 0.42, 0));
    for (const z of [-1.8, 1.4]) addRod(B, M.mvSteel, [s * 1.65, 0.75, z], [s * 0.55, 2.0, z], 0.04, 6); addRod(B, M.mvSteel, [s * 1.65, 0.75, -0.2], [s * 3.2, 3.45, -1.6], 0.035, 6); }
  const fu = latheG([[0, 0], [0.5, 0.3], [0.78, 1.2], [0.85, 3], [0.82, 9], [0.55, 12.5], [0.25, 15.2], [0, 15.8]], 14); fu.rotateX(PI / 2); fu.translate(0, 0, -7.0); fu.scale(1, 1.08, 1); B.add(fu, M.mvBoatW, mtx(0, 2.65, 0));
  B.add(boxG(1.72, 0.22, 11), M.mvPlaneA, mtx(0, 2.3, 0.2)); B.add(boxG(1.5, 0.42, 1.2), M.mvBoatG, mtx(0, 3.15, -5.6, 0.25, 0, 0)); for (let k = 0; k < 6; k++) B.add(boxG(1.74, 0.32, 0.4), M.mvBoatG, mtx(0, 2.95, -3.6 + k * 0.85));
  B.add(boxG(19.8, 0.24, 1.95), M.mvBoatW, mtx(0, 3.55, -1.6)); B.add(boxG(19.6, 0.06, 0.4), M.mvPlaneA, mtx(0, 3.5, -0.75));
  for (const s of [-1, 1]) { const n = latheG([[0, 0], [0.32, 0.2], [0.4, 0.8], [0.36, 2.8], [0.1, 3.4], [0, 3.45]], 10); n.rotateX(PI / 2); n.translate(0, 0, -3.6); B.add(n, M.mvBoatW, mtx(s * 2.6, 3.35, 0)); props.push([s * 2.6, 3.35, -3.75]); }
  { const fin = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(2.6, 0), new THREE.Vector2(2.4, 2.7), new THREE.Vector2(1.4, 2.8)]); const fg = new THREE.ExtrudeGeometry(fin, { depth: 0.12, bevelEnabled: false }); fg.rotateY(-PI / 2); fg.translate(0.06, 0, 6.3); B.add(fg, M.mvPlaneA, mtx(0, 3.15, 0)); }
  B.add(boxG(6.3, 0.14, 1.5), M.mvBoatW, mtx(0, 3.6, 8.0)); }
// ---------- fruit bats, the heron on the net's post, the storm far out to sea ----------
function mvCreatures() { mvBoatMats(); const M = MATS; MV.bats = [];
  for (let k = 0; k < 7; k++) { const g = new THREE.Group(), body = new THREE.Mesh(ellG(0.07, 0.06, 0.2, 8, 6), M.mvBat); g.add(body); const head = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), M.mvBat); head.position.set(0, 0.02, -0.2); g.add(head); g.userData.w = [];
    for (const s of [-1, 1]) { const sh = new THREE.Shape([new THREE.Vector2(0, -0.12), new THREE.Vector2(s * 0.3, -0.2), new THREE.Vector2(s * 0.6, -0.05), new THREE.Vector2(s * 0.5, 0.06), new THREE.Vector2(s * 0.34, 0.02), new THREE.Vector2(s * 0.18, 0.1), new THREE.Vector2(0, 0.12)]);
      const wg = new THREE.ShapeGeometry(sh); wg.rotateX(PI / 2); const w = new THREE.Mesh(wg, M.mvBat); g.add(w); g.userData.w.push([w, s]); }
    g.scale.setScalar(1.6); g.visible = false; scene.add(g); MV.bats.push({ g, ph: k * 1.37, off: [(k % 3 - 1) * 9 + Math.sin(k) * 4, (k % 2) * 6, (k % 4) * 7] }); }
  // a grey heron standing on the far post of the net
  { const g = new THREE.Group(), B = new Builder(), top = 0.46; B.add(ellG(0.13, 0.15, 0.32, 10, 8), M.mvHeronG, mtx(0, top + 0.74, 0.04, -0.4, 0, 0)); for (const s of [-1, 1]) { addRod(B, M.mvHeronY, [s * 0.05, top, 0.02], [s * 0.04, top + 0.62, 0.05], 0.01, 5); }
    B.add(ellG(0.1, 0.08, 0.24, 8, 6), M.mvHeronG, mtx(0, top + 0.66, 0.2, -0.6, 0, 0)); B.build(g, 'mvHeron'); const hg = new THREE.Group(), HB = new Builder();
    const neck = [[0, 0, 0], [0, 0.16, -0.04], [0, 0.26, 0.02], [0, 0.32, -0.06]].map(p => new THREE.Vector3(...p)); HB.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(neck), 8, 0.035, 6, false), M.mvHeronW, null);
    HB.add(ellG(0.045, 0.045, 0.07, 8, 6), M.mvHeronW, mtx(0, 0.34, -0.08)); HB.add(new THREE.ConeGeometry(0.018, 0.17, 6), M.mvHeronY, mtx(0, 0.335, -0.2, -PI / 2, 0, 0)); HB.add(ellG(0.02, 0.012, 0.09, 6, 4), M.mvBlack, mtx(0, 0.37, -0.04, 0.3, 0, 0)); HB.build(hg, 'mvHeronH');
    hg.position.set(0, top + 0.84, -0.18); g.add(hg); g.position.set(MV.NET.x1 + 0.12, 0, MV.NET.z0); g.rotation.y = 0.6; scene.add(g); MV.heron = g; MV.heronH = hg; hitBox('A grey heron', g.position.x, 0.95, g.position.z, 0.5, 1.0, 0.6, 'mvHeron'); }
  // heat lightning in a far thunderhead on the horizon
  { const [c, g] = kitCv(128, 128), gr = g.createRadialGradient(64, 64, 2, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(220,210,255,0.45)'); gr.addColorStop(1, 'rgba(200,190,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const sm = new THREE.SpriteMaterial({ map: canvasTex(c), color: 0xd8d0ff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const sp = new THREE.Sprite(sm); sp.position.set(11000, 1400, -7200); sp.scale.set(5200, 2600, 1); sp.renderOrder = -2; scene.add(sp); MV.storm = sp; } }
function mvOutside() { MV.outG = new THREE.Group(); MV.outB = new Builder(); scene.add(MV.outG); mvBoatMats();
  mvWater(); mvSeabed(); mvVeg(); mvBoardwalk(); mvNeighbours(); mvIsland(); MV.outB.build(MV.outG, 'mvOut'); mvSeaLife(); mvCreatures(); }
