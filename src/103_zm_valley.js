// ===================== 103 ZERMATT: THE VALLEY (the land and the Matterhorn, the mountains' shadows, the snowy forest, the village below with its
// church and hotels, the Gornergrat railway climbing the left-hand slope, lamps and lit windows, torches on the piste at night) =====================
// ---------- the land: the Matter valley round Zermatt as it is (Copernicus heights, 302: 30 m cells near the chalet, 75 m to 15 km), and the
// Matterhorn's upper half modelled by hand over it, because no open height data holds that summit (they round it off 150 m short) ----------
// Metres east (E) and north (N) of the chalet. Within ZM.R0 of the chalet the scene is true to scale; beyond, distances are drawn ZM.K as
// long, so the mountains stand larger than life (Ollie: exaggerate for the headset).
const ZM_LAT0 = 46.0245, ZM_LON0 = 7.7605;   // the chalet, at Ried above the village's east side
const zmEN = (lat, lon) => [(lon - ZM_LON0) * 77330, (lat - ZM_LAT0) * 111200];
function zmHash(ix, iy) { let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return h >>> 0; }
function zmGrad(ix, iy, x, y) { const h = zmHash(ix, iy) & 7, u = h < 4 ? x : y, v = h < 4 ? y : x; return ((h & 1) ? -u : u) + ((h & 2) ? -2 * v : 2 * v); }
function zmPN(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = zmGrad(ix, iy, fx, fy), b = zmGrad(ix + 1, iy, fx - 1, fy), c = zmGrad(ix, iy + 1, fx, fy - 1), d = zmGrad(ix + 1, iy + 1, fx - 1, fy - 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 0.35; }
function zmFbm(x, y, o) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * zmPN(x * f + i * 17.3, y * f - i * 9.1); a *= 0.5; f *= 2.03; } return s; }
function zmRidged(x, y, o) { let s = 0, a = 0.5, f = 1, w = 1; for (let i = 0; i < o; i++) { let r = 1 - Math.abs(zmPN(x * f + i * 31.7, y * f + i * 5.3)); r *= r * w; w = Math.min(1, r * 1.8); s += a * r; a *= 0.5; f *= 2.1; } return s; }
const ZM_RIVER = [[46.0900, 7.7900], [46.0700, 7.7790], [46.0500, 7.7630], [46.0330, 7.7500], [46.0250, 7.7487], [46.0170, 7.7490], [46.0100, 7.7472], [46.0040, 7.7425], [45.9997, 7.7330]].map(p => zmEN(...p));
// unpack a height grid: deflated residuals of a planar prediction (tools/tex/zm_dem.py)
async function zmDemOne(G) { const raw = Uint8Array.from(atob(G.d), c => c.charCodeAt(0)), b = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
  const n = G.n, A = new Float32Array(n * n); let p = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let z = b[p++]; if (z === 255) { z = b[p] | b[p + 1] << 8; p += 2; } const k = j * n + i, r = z & 1 ? -(z + 1) / 2 : z / 2; A[k] = r + (j && i ? A[k - n] + A[k - 1] - A[k - n - 1] : j ? A[k - n] : i ? A[k - 1] : 0); }
  for (let k = 0; k < A.length; k++) A[k] = A[k] * G.q + 1000; return { n, s: G.s, o: (n - 1) / 2 * G.s, A }; }
async function zmDemLoad() { ZM.dem = await zmDemOne(ZM_DEM.far); ZM.dem2 = await zmDemOne(ZM_DEM.near); }
function zmCub(a, b, c, d, t) { return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); }
function zmDemAt(G, E, N) { const u = clamp((E + G.o) / G.s, 1, G.n - 2.001), v = clamp((N + G.o) / G.s, 1, G.n - 2.001), i = Math.min(G.n - 3, Math.floor(u)), j = Math.min(G.n - 3, Math.floor(v)), fu = u - i, fv = v - j, A = G.A, n = G.n, R = q => { const k = (j + q) * n + i; return zmCub(A[k - 1], A[k], A[k + 1], A[k + 2], fu); };
  return zmCub(R(-1), R(0), R(1), R(2), fv); }
// the Matterhorn above about 3400 m: four ridges (Hörnli towards the village, Furggen, Lion, Zmutt) with the steps of their real profiles, the
// faces hollowed between them, ribs and gullies down the faces, rock bands across
const ZM_MH = { S: zmEN(45.97636, 7.65861), ridges: [
  [57, [[0, 4478], [40, 4458], [115, 4385], [200, 4262], [320, 4225], [560, 3985], [800, 3735], [1050, 3470], [1300, 3270], [1700, 3140]]],
  [134, [[0, 4478], [22, 4462], [105, 4322], [215, 4262], [310, 4080], [600, 3745], [900, 3430], [1300, 3240], [1700, 3220]]],
  [240, [[0, 4476], [250, 4375], [500, 4241], [620, 4150], [900, 3830], [1300, 3560], [1700, 3440]]],
  [314, [[0, 4478], [60, 4446], [120, 4392], [185, 4250], [265, 4075], [420, 3925], [700, 3775], [1000, 3575], [1300, 3480], [1700, 3200]]]],
  faces: [
  [[0, 4478], [80, 4372], [250, 4130], [450, 3850], [750, 3490], [1050, 3260], [1300, 3110], [1700, 2990]],
  [[0, 4478], [100, 4320], [300, 4060], [600, 3680], [1000, 3240], [1300, 3010], [1700, 2900]],
  [[0, 4477], [100, 4320], [300, 4010], [600, 3630], [900, 3290], [1300, 3000], [1700, 2950]],
  [[0, 4478], [60, 4380], [170, 4150], [340, 3850], [600, 3520], [900, 3290], [1300, 3110], [1700, 2950]]] };
ZM_MH.S2 = [ZM_MH.S[0] - 62, ZM_MH.S[1] + 26];   // the summit is a short ridge
ZM.BEAR = (Math.atan2(ZM_MH.S[0], ZM_MH.S[1]) / DEG + 360) % 360; ZM.R0 = 1600; ZM.K = 0.78;
function zmProf(P, r) { let i = 1; while (i < P.length - 1 && r > P[i][0]) i++; const a = P[i - 1], b = P[i]; return a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0]); }
function zmMatter(E, N) {
  const M = ZM_MH, ax = M.S[0], ay = M.S[1], vx = M.S2[0] - ax, vy = M.S2[1] - ay, t = clamp(((E - ax) * vx + (N - ay) * vy) / (vx * vx + vy * vy), 0, 1);
  const dE = E - (ax + vx * t), dN = N - (ay + vy * t), r = Math.hypot(dE, dN), kink = (3.2 * zmPN(r / 90, 3.7) + 2.4 * zmPN(r / 37, 9.1)) * (1 - sstep(300, 900, r));
  let th = Math.atan2(dE, dN) * 57.29578 + kink; if (th < 0) th += 360;
  const R = M.ridges; { const d0 = ((th - 57 + 540) % 360) - 180, bend = 26 * (sstep(0, 1300, r) - 0.62) + 5 * Math.sin(r / 210); th = (th - bend * Math.exp(-d0 * d0 / 1500) + 360) % 360; }   // the Hörnli ridge winds up to the summit
  let i = 3; for (let k = 0; k < 3; k++) if (th >= R[k][0] && th < R[k + 1][0]) i = k;
  const a0 = R[i][0], a1 = i < 3 ? R[i + 1][0] : R[0][0] + 360, f = ((th < a0 ? th + 360 : th) - a0) / (a1 - a0), rg = r + 14 * zmPN(r / 45, i * 7.7);
  const hA = zmProf(R[i][1], rg), hB = zmProf(R[(i + 1) % 4][1], rg), ridge = hA + (hB - hA) * f, face = zmProf(M.faces[i], r), w = Math.pow(Math.sin(Math.PI * f), 0.62);
  let h = ridge + (face - ridge) * w - 14 * t * (1 - Math.min(1, r / 90)); const k = Math.min(1, r / 260), across = f * (a1 - a0) * 0.0174533 * Math.max(r, 120);
  // big buttresses and couloirs running down the face, finer ribs between them, and here and there a rock band's step across
  const cr = zmPN(across / 330 + i * 5.1, r / 1900) + 0.35 * zmPN(across / 150 + i * 3.3, r / 1100 + zmPN(E / 260, N / 260) * 0.3);
  h += (cr * 95 - Math.abs(cr) * 40) * w * k + zmFbm(E / 150, N / 150, 3) * 30 * k;
  const q = h / 175 + zmPN(E / 420, N / 420) * 1.1, qf = q - Math.floor(q); h += (sstep(0.3, 0.7, qf) - qf) * 175 * 0.22 * k * w * (0.5 + zmPN(E / 300 + 9, N / 300));
  return h; }
function zmHEN(E, N) { const rr = Math.hypot(E, N); let h; if (rr < 2700) h = zmDemAt(ZM.dem2, E, N); else { h = zmDemAt(ZM.dem, E, N); if (rr < 3100) h = lerp(zmDemAt(ZM.dem2, E, N), h, sstep(2700, 3100, rr)); }
  // the 75 m cells are smooth: give the high rock its crags back
  const hi = sstep(2300, 3000, h) * sstep(2700, 3600, rr); if (hi > 0) h += hi * ((zmRidged(E / 520, N / 520, 4) - 0.33) * 90 + zmFbm(E / 140, N / 140, 2) * 26);
  const dm = Math.hypot(E - ZM_MH.S[0], N - ZM_MH.S[1]); if (dm < 1650) h = lerp(zmMatter(E, N), h, sstep(950, 1650, dm)); return h; }
// ---------- real and scene coordinates; the ground in the scene ----------
function zmScene(E, N) { const r = Math.hypot(E, N), f = r <= ZM.R0 ? 1 : (ZM.R0 + (r - ZM.R0) * ZM.K) / r; return zmXZ(E * f, N * f); }
function zmReal(x, z) { const [E, N] = zmToEN(x, z), r = Math.hypot(E, N), f = r <= ZM.R0 ? 1 : (ZM.R0 + (r - ZM.R0) / ZM.K) / r; return [E * f, N * f]; }
const zmLL = (lat, lon) => zmScene(...zmEN(lat, lon));
const ZM_RC = 6371000 / 0.87;   // the earth's curve (with refraction)
// the plot round the chalet is levelled at ZM.GY; elsewhere the land as it is (scene y, curvature included)
function zmH(x, z) { const [E, N] = zmReal(x, z), rr = Math.hypot(x, z); let h = zmHEN(E, N); h -= ZM.EL0;
  const dx = Math.max(0, Math.abs(x) - 5.8), dz = Math.max(0, -3.4 - z, z - 10.6), d = Math.hypot(dx, dz), w = 1 - sstep(5, 19, d); if (w > 0) h = h + (ZM.GY - 0.06 - h) * w;
  return h - (x * x + z * z) / (2 * ZM_RC); }
function zmLandInit() { ZM.EL0 = zmHEN(...zmToEN(0, 4)) - ZM.GY; }
// ---------- the height map (scene heights on a 400 x 400 grid over 21 km, half-float) and the mountains' shadows baked from it ----------
// The sun (or by night the moon) is far below the peaks for much of a December day here, so the valley sits in the mountains' shadow while
// the summits catch the light. Every time the light moves a little, a full-screen pass marches each texel of the map towards it through
// the heights and writes how much of the light reaches it (a soft edge about half a degree wide) into ZM.visRT; the terrain, the trees and
// the village read it (zmSunSwap). The chalet itself uses the same march in JS (zmLightVis) to dim the engine's sun.
function zmHeights() {
  const N = 640, S = 12300, A = new Float32Array(N * N), D = new Uint16Array(N * N * 4), tH = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -S + 2 * S * (i + 0.5) / N, z = -S + 2 * S * (j + 0.5) / N, h = zmH(x, z); A[j * N + i] = h; D[(j * N + i) * 4] = tH(h); D[(j * N + i) * 4 + 3] = tH(1); }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true;
  ZM.hTex = t; ZM.hD = D; ZM.hArr = A; ZM.hN = N; ZM.hS = S;
  ZM.visRT = new THREE.WebGLRenderTarget(768, 768, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: THREE.UnsignedByteType, depthBuffer: false, stencilBuffer: false });
  ZM.visU = { tVis: { value: ZM.visRT.texture }, uVisR: { value: new THREE.Vector4(-S, -S, 1 / (2 * S), 0) }, uZmSun: { value: new THREE.Color(0, 0, 0) }, uEL0: { value: ZM.EL0 }, uVLit: { value: 0 }, uFlood: { value: 0 }, uSunL: { value: new THREE.Vector3(0, 1, 0) }, uSky2: { value: new THREE.Color() }, uGrd2: { value: new THREE.Color() } };
  const m = new THREE.ShaderMaterial({ uniforms: { tH: { value: t }, uR: { value: new THREE.Vector4(-S, -S, 2 * S, 0) }, uL: { value: new THREE.Vector3(0, 1, 0) } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tH; uniform vec4 uR; uniform vec3 uL; varying vec2 vUv;
float hAt(vec2 p){ vec2 q = (p - uR.xy) / uR.z; vec2 inq = step(vec2(0.0), q) * step(q, vec2(1.0)); return mix(-3000.0, texture2D(tH, clamp(q, 0.0, 1.0)).r, inq.x * inq.y); }
void main(){ vec2 p = uR.xy + vUv * uR.z; float h0 = texture2D(tH, vUv).r + 4.0; vec2 d = normalize(uL.xz + vec2(1e-6)); float tl = uL.y / max(length(uL.xz), 1e-4); float m = -1.0, t = 0.0, st = 22.0;
  for (int i = 0; i < 44; i++) { t += st; st *= 1.105; vec2 q = p + d * t; float hs = hAt(q) - t * t / ${(2 * ZM_RC).toFixed(1)}; m = max(m, (hs - h0) / t - tl); }
  float v = 1.0 - smoothstep(-0.006, 0.011, m); gl_FragColor = vec4(v, v, v, 1.0); }` });
  ZM.bake = { scene: new THREE.Scene(), cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), mat: m, last: new THREE.Vector3(0, -1, 0), t: 0 };
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; ZM.bake.scene.add(q);
}
function zmBakeVis(dir, force) { const B = ZM.bake; if (!B) return; if (!force && dir.angleTo(B.last) < 0.0018) return; B.last.copy(dir); B.mat.uniforms.uL.value.copy(dir);
  const prev = renderer.getRenderTarget(), sa = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(ZM.visRT); renderer.render(B.scene, B.cam); renderer.setRenderTarget(prev); renderer.shadowMap.autoUpdate = sa; }
function zmHA(x, z) { const N = ZM.hN, S = ZM.hS, u = (x + S) / (2 * S) * N - 0.5, v = (z + S) / (2 * S) * N - 0.5; if (u < 0 || v < 0 || u >= N - 1 || v >= N - 1) return -3000;
  const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, A = ZM.hArr, k = j * N + i; return A[k] * (1 - fu) * (1 - fv) + A[k + 1] * fu * (1 - fv) + A[k + N] * (1 - fu) * fv + A[k + N + 1] * fu * fv; }
// how much of a light from direction dir reaches the chalet (the same march as the bake)
function zmLightVis(dir) { if (!ZM.hArr) return 1; const L = Math.hypot(dir.x, dir.z) || 1e-4, dx = dir.x / L, dz = dir.z / L, tl = dir.y / L, h0 = 2.0; let m = -1, t = 0, st = 22;
  for (let i = 0; i < 52; i++) { t += st; st *= 1.1; const hs = zmHA(dx * t, 4 + dz * t) - t * t / (2 * ZM_RC); m = Math.max(m, (hs - h0) / t - tl); } return 1 - sstep(-0.006, 0.011, m); }
// replace the engine sun's direct light on a material with the light as the mountains let it through (uZmSun x the baked visibility)
function zmSunSwap(mat) { const ob = mat.onBeforeCompile;
  mat.onBeforeCompile = sh => { ob(sh); for (const k in ZM.visU) sh.uniforms[k] = ZM.visU[k];
    sh.fragmentShader = 'uniform sampler2D tVis; uniform vec4 uVisR; uniform vec3 uZmSun;\n' + sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{ vec3 Ld = directionalLights[0].direction; float nlZ = saturate(dot(geometry.normal, Ld)); float shZ = 1.0;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  shZ = getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]);
#endif
  vec2 vq = (vWPos.xz - uVisR.xy) * uVisR.z; float inV = step(0.0, vq.x) * step(vq.x, 1.0) * step(0.0, vq.y) * step(vq.y, 1.0); float visZ = mix(1.0, texture2D(tVis, clamp(vq, 0.0, 1.0)).r, inV);
  reflectedLight.directDiffuse += diffuseColor.rgb * nlZ * shZ * (uZmSun * visZ - directionalLights[0].color); }
#endif`); };
  const ck = mat.customProgramCacheKey; mat.customProgramCacheKey = () => ck() + 'zs'; return mat; }
// outdoor materials for everything in the valley (the mountains' shadows reach them through zmSunSwap)
function zmValleyMats() {
  const nw = { noWet: true, key: 'zmv' }, S = (n, c, r, x) => zmSunSwap(stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.88 : r, metalness: 0, tile: 1, envMapIntensity: 0.05 }, x || {}), nw));
  const TM = (n, t, tile, x, fb) => { const m = kitTM(n, t, Object.assign({ tile, envMapIntensity: 0.05 }, x || {}), { noWet: true, key: 'zmvt' }, fb); return m ? zmSunSwap(m) : null; };
  TM('zmVSnow', 'zmSnowT', 1.6, { color: 0xf8faff }, 0xf2f4f8); S('zmVRender', 0xeae6dc, 0.92); S('zmVCream', 0xeee2c8, 0.9);
  S('zmVSlate', 0x3a3c42, 0.62); S('zmVWood', 0x4a3424, 0.85); S('zmVShut', 0x8a2a22, 0.75); S('zmVShutG', 0x2e5a3a, 0.75); S('zmVWinD', 0x0e1216, 0.15, { metalness: 0.3 }); S('zmVIron', 0x1c1b1a, 0.5, { metalness: 0.6 });
  S('zmVWinL', 0x2a2014, 0.3, { emissive: col(0xffb866), emissiveIntensity: 0 }); S('zmVLamp', 0xfff2d0, 0.4, { emissive: col(0xffc878), emissiveIntensity: 0, cast: false });
  S('zmVRed', 0xb01c22, 0.4); S('zmVWhite', 0xf2f0ea, 0.35); S('zmVTrainW', 0xffe2a8, 0.3, { emissive: col(0xffd59a), emissiveIntensity: 0 }); S('zmVRail', 0x2a2826, 0.5, { metalness: 0.4 }); S('zmVGneiss', 0x8a857e, 0.9);
  S('zmVClock', 0x111214, 0.5); S('zmVGold', 0xd8b050, 0.3, { metalness: 0.8 }); S('zmVWater', 0x2a3a3c, 0.08, { envMapIntensity: 0.4 });
  if (TEX.zmChDial) { const m = stdMat('zmVDial', { map: TEX.zmChDial, roughness: 0.4, tile: 1, envMapIntensity: 0.05, emissive: col(0xffffff), emissiveMap: TEX.zmChDial, emissiveIntensity: 0 }, nw); zmSunSwap(m); }
  // the floodlit church: the stone and render take a warm wash from below after dark (uFlood)
  const fl = `{ float hy = vWPos.y - (${(ZM.church ? ZM.church.y : 0).toFixed(2)}); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.82, 0.6) * uFlood * (0.55 + 0.45 * (1.0 - smoothstep(0.0, 60.0, hy))); }`;
  for (const [n, c] of [['zmVChurch', 0xf2efe8], ['zmVSpire', 0x4a4c52]]) { const m = stdMat(n, { color: col(c), roughness: 0.85, tile: 1, envMapIntensity: 0.05 }, { noWet: true, key: 'zmvf' + n, fragPars: 'uniform float uFlood;\n', afterEmissive: fl, extraUniforms: { uFlood: ZM.visU.uFlood } }); zmSunSwap(m); }
}
// the church of St Mauritius: a white nave under a slate roof, the tower with clock faces and a slate spire, floodlit at night
function zmChurch(B) { const M = MATS, x = ZM.church.x, z = ZM.church.z, y0 = ZM.church.y, ry = (ZM.BEAR - 180) * DEG + 0.3, P = kitP(B, x, y0, z, ry), w = 14, L = 32, eh = 12;
  P(zmUV(boxG(w, eh, L)), M.zmVChurch, 0, eh / 2, 0); P(zmPolyZ([[-w / 2, 0], [w / 2, 0], [0, 6.5]], 0), M.zmVChurch, 0, eh, L / 2); P(zmPolyZ([[-w / 2, 0], [w / 2, 0], [0, 6.5]], 0, true), M.zmVChurch, 0, eh, -L / 2);
  const ang = Math.atan2(6.5, w / 2), Lr = Math.hypot(w / 2 + 0.6, 6.5 + 0.5); for (const s of [-1, 1]) { P(zmUV(boxG(Lr, 0.3, L + 1)), M.zmVSlate, s * (w / 4 + 0.3), eh + 3.25, 0, 0, 0, -s * ang); P(zmUV(boxG(Lr * 0.98, 0.3, L + 0.9)), M.zmVSnow, s * (w / 4 + 0.3) - s * Math.sin(ang) * 0.28, eh + 3.25 + Math.cos(ang) * 0.3, 0, 0, 0, -s * ang); }
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) { P(boxG(0.08, 4.2, 1.6), M.zmVWinD, s * (w / 2 + 0.03), 5.5, -L / 2 + 5 + k * 5.5); }
  // the tower at the front (towards the square), 8 m square, clock faces at 26 m, the belfry's arches above, the spire to 58 m
  const tz = L / 2 + 4, th = 33; P(zmUV(boxG(8, th, 8)), M.zmVChurch, 0, th / 2, tz);
  for (const [a, rY] of [[0, 0], [1, PI / 2], [2, PI], [3, -PI / 2]]) { const c = Math.sin(rY), cc = Math.cos(rY); P(new THREE.CircleGeometry(1.4, 24), M.zmVDial || M.zmVClock, c * 4.02, 25.5, tz + cc * 4.02, 0, rY, 0); for (const s of [-1.6, 0, 1.6]) P(boxG(0.9, 2.8, 0.1), M.zmVWinD, c * 4.02 + cc * s, 29.8, tz + cc * 4.02 - c * s, 0, rY, 0); }
  P(latheG([[5.9, 0], [5.9, 0.6], [0, 25]], 4), M.zmVSpire, 0, th, tz, 0, PI / 4, 0); P(latheG([[5.95, 0], [5.95, 0.2], [0.0, 0.25]], 4), M.zmVSnow, 0, th + 0.55, tz, 0, PI / 4, 0);
  P(cylG(0.08, 0.08, 3.5, 6), M.zmVGold, 0, th + 26.5, tz); P(new THREE.SphereGeometry(0.4, 10, 8), M.zmVGold, 0, th + 25.5, tz);
  ZM.church.bell = [x + Math.sin(ry) * tz, y0 + 30, z + Math.cos(ry) * tz]; }
// ---------- the Gornergrat railway: from the station up the left-hand slope over the Findelbach on stone arches to Riffelalp; its train climbs and
// comes down again, windows lit after dark ----------
function zmRailPlan() {
  const ll = [[46.0244, 7.7495], [46.0222, 7.7502], [46.0198, 7.7512], [46.0175, 7.7532], [46.0158, 7.7555], [46.0144, 7.7578], [46.0128, 7.7598], [46.0110, 7.7615], [46.0092, 7.7632], [46.0075, 7.7652], [46.0060, 7.7676]];
  const P = ll.map(p => zmLL(...p)); let len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const L = len[len.length - 1], y0 = zmH(...P[0]) + 0.5, y1 = zmH(...P[P.length - 1]) + 0.5, pts = [];
  // a smooth grade, but never buried more than a few metres (then it runs in a cutting, its line hugging the ground) and on piers where it crosses the gorge
  const n = Math.ceil(L / 6); for (let k = 0; k <= n; k++) { const s = k / n * L; let i = 1; while (i < len.length - 1 && len[i] < s) i++; const t = (s - len[i - 1]) / (len[i] - len[i - 1]), x = P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, z = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t;
    const g = zmH(x, z), grade = y0 + (y1 - y0) * Math.pow(s / L, 1.15); pts.push([x, Math.max(g + 0.4, Math.min(grade, g + 3)), z, g]); }
  for (let pass = 0; pass < 6; pass++) for (let k = 1; k < pts.length - 1; k++) pts[k][1] = Math.max(pts[k][3] + 0.4, (pts[k - 1][1] + pts[k][1] * 2 + pts[k + 1][1]) / 4);
  ZM.track = pts; ZM.trackL = L; }
function zmRail() {
  const M = MATS, B = new Builder(), T = ZM.track;
  for (let k = 0; k < T.length - 1; k++) { const a = T[k], b = T[k + 1], dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz), mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2, my = (a[1] + b[1]) / 2, pitch = Math.atan2(b[1] - a[1], L);
    B.add(boxG(3.2, 0.5, L + 0.05), M.zmVGneiss, mtx(mx, my - 0.25, mz, 0, ry, 0).multiply(mtx(0, 0, 0, -pitch, 0, 0)));
    for (const s of [-0.55, 0.55]) B.add(boxG(0.08, 0.12, L + 0.05), M.zmVRail, mtx(mx, my + 0.06, mz, 0, ry, 0).multiply(mtx(s, 0, 0, -pitch, 0, 0)));
    // piers and arches where it stands high over the ground
    const gap = my - (a[3] + b[3]) / 2; if (gap > 4 && k % 2 === 0) { const h = gap; B.add(boxG(2.6, h, 2.0), M.zmVGneiss, mtx(mx, my - 0.5 - h / 2, mz, 0, ry, 0)); }
    // catenary poles every 30 m
    if (k % 5 === 0) { B.add(cylG(0.12, 0.14, 6.5, 6), M.zmVIron, mtx(mx + Math.cos(ry) * 2.2, my + 3.2, mz - Math.sin(ry) * 2.2)); B.add(boxG(2.4, 0.12, 0.12), M.zmVIron, mtx(mx + Math.cos(ry) * 1.1, my + 6.2, mz - Math.sin(ry) * 1.1, 0, ry + PI / 2, 0)); } }
  B.build(scene, 'zmRail');
  // the train: two cars, red with white bands, windows (lit after dark), headlights; its own group, moved along the track in zmTrainUpdate
  const g = new THREE.Group(), Bt = new Builder();
  for (const zc of [-9.2, 9.2]) { Bt.add(roundBoxG(2.6, 3.2, 17.6, 0.35, 2), M.zmVRed, mtx(0, 2.1, zc)); Bt.add(boxG(2.64, 0.9, 16.4), M.zmVTrainW, mtx(0, 2.5, zc)); Bt.add(boxG(2.66, 0.18, 17.0), M.zmVWhite, mtx(0, 1.85, zc)); Bt.add(boxG(2.2, 0.3, 17.0), M.zmVSnow, mtx(0, 3.8, zc)); }
  for (const s of [-1, 1]) Bt.add(new THREE.SphereGeometry(0.16, 8, 6), M.zmVLamp, mtx(s * 0.8, 1.2, -18.3));
  Bt.build(g, 'zmTrain'); g.traverse(o => { if (o.isMesh) o.userData.noEnv = true; }); scene.add(g); ZM.train = { g, s: 0, dir: 1, wait: 0 };
}
function zmTrainAt(s) { const T = ZM.track, L = ZM.trackL, f = clamp(s / L, 0, 1) * (T.length - 1), i = Math.min(T.length - 2, Math.floor(f)), t = f - i, a = T[i], b = T[i + 1];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, Math.atan2(b[0] - a[0], b[2] - a[2]), Math.atan2(b[1] - a[1], Math.hypot(b[0] - a[0], b[2] - a[2]))]; }
function zmTrainUpdate(dt) { const R = ZM.train; if (!R) return; const v = 4.5, L = ZM.trackL;
  if (R.wait > 0) R.wait -= dt; else { R.s += R.dir * v * dt; if (R.s >= L) { R.s = L; R.dir = -1; R.wait = 70; } else if (R.s <= 0) { R.s = 0; R.dir = 1; R.wait = 90; } }
  const [x, y, z, ry, p] = zmTrainAt(R.s), g = R.g; g.position.set(x, y + 0.1, z); g.rotation.set(0, ry + (R.dir > 0 ? PI : 0), 0, 'YXZ'); g.rotateX(R.dir > 0 ? p : -p); ZM.trainPos = [x, y, z]; }
// ---------- torches on the piste: a line of skiers carrying flares down from Riffelalp after dark (and snowcats grooming the slopes) ----------
function zmTorches() {
  const N = 48, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(N), 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uScale: HALO_SCALE, uT: SHU.uTime }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute float aA; uniform float uScale; uniform float uT; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(2.4 * uScale / max(-mv.z, 1.0), 1.5, 14.0) * step(0.001, aA); vA = aA * (0.8 + 0.2 * sin(uT * 13.0 + position.x)); }',
    fragmentShader: 'varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(vec3(1.0, 0.5, 0.16) * vA * (1.0 - r) * (1.0 - r) * 1.8, 1.0); }' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; scene.add(pts);
  const path = ZM.pistes[0], L = []; let s = 0; for (let k = 0; k < path.length; k++) { if (k) s += Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]); L.push(s); }
  ZM.torch = { pts, N, path, L, len: s, t: -1 };
}
function zmTorchUpdate(dt) { const T = ZM.torch; if (!T) return; const p = T.pts.geometry.attributes.position, a = T.pts.geometry.attributes.aA;
  if (T.t < 0) { for (let i = 0; i < T.N; i++) a.setX(i, 0); a.needsUpdate = true; return; } T.t += dt;
  const head = T.t * 2.2; for (let i = 0; i < T.N; i++) { const s = head - i * 9 - (i % 2) * 2; if (s < 0 || s > T.len) { a.setX(i, 0); continue; } let k = 1; while (k < T.L.length - 1 && T.L[k] < s) k++;
    const t = (s - T.L[k - 1]) / (T.L[k] - T.L[k - 1]), A = T.path[k - 1], Bq = T.path[k], wig = Math.sin(s * 0.08 + i) * 6, dx = Bq[0] - A[0], dz = Bq[1] - A[1], L = Math.hypot(dx, dz) || 1, x = A[0] + dx * t - dz / L * wig, z = A[1] + dz * t + dx / L * wig;
    p.setXYZ(i, x, zmHA(x, z) + 1.4, z); a.setX(i, 1); }
  if (head - T.N * 10 > T.len) T.t = -1; p.needsUpdate = true; a.needsUpdate = true; }
function zmOutside() { zmHeights(); zmVillagePlan(); zmRailPlan(); zmValleyMats(); zmStreets(); zmLots(); zmForestGrid(); zmBakeLand(); zmTerrain(); zmTrees(); zmHouses(); zmRiverMesh(); zmLamps(); zmChurch(SB); zmRail(); zmTorches(); }
