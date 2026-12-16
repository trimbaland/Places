// ===================== 103 ZERMATT: THE VALLEY (the land and the Matterhorn, the mountains' shadows, the snowy forest, the village below with its
// church and hotels, the Gornergrat railway climbing the left-hand slope, lamps and lit windows, torches on the piste at night) =====================
// ---------- the land: the Matter valley round Zermatt, its side valleys, the ridges and peaks round it, and the Matterhorn ----------
// Real positions and heights, simplified shapes, in metres east (E) and north (N) of the chalet. Between a valley floor and the ridge
// above it the ground rises along a profile set by how far the point is from each (s = dv / (dv + dr)), with soft blends between
// neighbouring valleys and ridges so there are no creases; the Matterhorn is its own shape (four ridges, four faces) laid over the top.
// Within ZM.R0 of the chalet the scene is true to scale; beyond, distances are drawn ZM.K as long, so the mountains stand larger than
// life (Ollie: exaggerate for the headset). Prototyped with an offline panorama renderer before it went in.
const ZM_LAT0 = 46.0245, ZM_LON0 = 7.7605;   // the chalet, at Ried above the village's east side
const zmEN = (lat, lon) => [(lon - ZM_LON0) * 77330, (lat - ZM_LAT0) * 111200];
function zmHash(ix, iy) { let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return h >>> 0; }
function zmGrad(ix, iy, x, y) { const h = zmHash(ix, iy) & 7, u = h < 4 ? x : y, v = h < 4 ? y : x; return ((h & 1) ? -u : u) + ((h & 2) ? -2 * v : 2 * v); }
function zmPN(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = zmGrad(ix, iy, fx, fy), b = zmGrad(ix + 1, iy, fx - 1, fy), c = zmGrad(ix, iy + 1, fx, fy - 1), d = zmGrad(ix + 1, iy + 1, fx - 1, fy - 1);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 0.35; }
function zmFbm(x, y, o) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * zmPN(x * f + i * 17.3, y * f - i * 9.1); a *= 0.5; f *= 2.03; } return s; }
function zmRidged(x, y, o) { let s = 0, a = 0.5, f = 1, w = 1; for (let i = 0; i < o; i++) { let r = 1 - Math.abs(zmPN(x * f + i * 31.7, y * f + i * 5.3)); r *= r * w; w = Math.min(1, r * 1.8); s += a * r; a *= 0.5; f *= 2.1; } return s; }
const zmSmax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
const zmLines = L => L.map(v => v.map(([la, lo, e]) => [...zmEN(la, lo), e]));
const ZM_VALLEYS = zmLines([
  [[46.0900, 7.7900, 1360], [46.0700, 7.7790, 1440], [46.0500, 7.7630, 1510], [46.0330, 7.7500, 1575], [46.0250, 7.7487, 1598], [46.0170, 7.7490, 1612], [46.0100, 7.7472, 1640], [46.0040, 7.7425, 1700], [45.9997, 7.7330, 1860]],
  [[46.0040, 7.7425, 1700], [46.0062, 7.7300, 1830], [46.0080, 7.7175, 1936], [46.0035, 7.7000, 2060], [45.9965, 7.6850, 2220], [45.9905, 7.6700, 2470], [45.9875, 7.6600, 2760]],
  [[45.9997, 7.7330, 1860], [45.9890, 7.7225, 2350], [45.9760, 7.7235, 2700], [45.9620, 7.7205, 2950], [45.9500, 7.7125, 3200]],
  [[46.0040, 7.7425, 1700], [45.9990, 7.7525, 1820], [45.9930, 7.7660, 2080], [45.9860, 7.7900, 2320], [45.9720, 7.8300, 2620], [45.9600, 7.8600, 2900]],
  [[46.0170, 7.7490, 1612], [46.0150, 7.7600, 1790], [46.0130, 7.7760, 2070], [46.0085, 7.8000, 2420], [46.0045, 7.8300, 2740]],
  [[46.0230, 7.7480, 1605], [46.0255, 7.7350, 1960], [46.0285, 7.7200, 2340], [46.0335, 7.7000, 2650], [46.0380, 7.6850, 2950]],
  [[46.0640, 7.7760, 1470], [46.0620, 7.8000, 2000], [46.0600, 7.8300, 2500]], [[46.0560, 7.7650, 1490], [46.0640, 7.7400, 2100], [46.0740, 7.7150, 2700]]]);
const ZM_RIDGES = zmLines([
  // west: Weisshorn, Schalihorn, Zinalrothorn, Trifthorn, Wellenkuppe, Ober Gabelhorn, Arbenhorn, Dent Blanche
  [[46.1012, 7.7163, 4506], [46.0850, 7.7050, 3975], [46.0647, 7.6903, 4221], [46.0480, 7.6880, 3728], [46.0338, 7.6750, 3903], [46.0386, 7.6681, 4063], [46.0300, 7.6450, 3600], [46.0340, 7.6122, 4357]],
  // the Unter Gabelhorn spur down to the valley junction above the village, between the Trift gorge and the Zmutt valley
  [[46.0386, 7.6681, 4063], [46.0418, 7.6942, 3391], [46.0320, 7.7050, 2950], [46.0200, 7.7180, 2600], [46.0150, 7.7320, 2150], [46.0110, 7.7400, 1850]],
  // the Mettelhorn spur: Zinalrothorn, Äschhorn, Mettelhorn, Platthorn, down to the north end of the village
  [[46.0647, 7.6903, 4221], [46.0590, 7.7050, 3669], [46.0471, 7.7210, 3406], [46.0430, 7.7300, 3345], [46.0380, 7.7420, 2500], [46.0340, 7.7470, 1900]],
  // south: Dent d'Hérens and the Tête de Valpelline; past the Matterhorn the Furggjoch, Theodulhorn, the pass, Klein Matterhorn, Breithorn, Pollux, Castor, Lyskamm, Monte Rosa
  [[45.9700, 7.6052, 4171], [45.9800, 7.6250, 3802], [45.9780, 7.6450, 3500]],
  [[45.9650, 7.6750, 3350], [45.9426, 7.6990, 3469], [45.9437, 7.7097, 3301], [45.9381, 7.7303, 3883], [45.9410, 7.7470, 4164], [45.9412, 7.7620, 4106], [45.9265, 7.7835, 4092], [45.9240, 7.7950, 4228], [45.9220, 7.8360, 4527], [45.9369, 7.8669, 4634]],
  // the Matterhorn's Hörnli foot: Hirli and the Schwarzsee spur down towards Furi
  [[45.9880, 7.6660, 3260], [45.9940, 7.6760, 2889], [45.9927, 7.7067, 2600], [45.9985, 7.7240, 2100]],
  // east: Monte Rosa, Stockhorn, Hohtälli, the Rothorns; the Gornergrat and Riffelberg spur down to Riffelalp
  [[45.9369, 7.8669, 4634], [45.9867, 7.8256, 3532], [46.0140, 7.7990, 3286], [46.0237, 7.8022, 3103], [46.0280, 7.8130, 3415], [46.0500, 7.8250, 3300], [46.0830, 7.8566, 4491]],
  [[46.0140, 7.7990, 3286], [46.0105, 7.7845, 3135], [45.9990, 7.7740, 2650], [45.9930, 7.7600, 2927], [46.0010, 7.7600, 2350], [46.0060, 7.7570, 1990]],
  // Sunnegga and Blauherd, behind the chalet; the long ridge north of the village on the east side
  [[46.0237, 7.8022, 3103], [46.0190, 7.7870, 2571], [46.0152, 7.7714, 2288], [46.0180, 7.7600, 1900]],
  [[46.0280, 7.8130, 3415], [46.0420, 7.7950, 2900], [46.0560, 7.7850, 2350]]]);
const ZM_MH = { S: zmEN(45.97636, 7.65861), ridges: [
  [52, [[0, 4478], [120, 4445], [330, 4250], [600, 4003], [900, 3600], [1150, 3260], [1600, 2960], [2300, 2590], [3200, 2380], [4300, 2200]]],
  [128, [[0, 4478], [200, 4385], [450, 4110], [900, 3700], [1400, 3450], [1800, 3275], [2600, 3200], [3600, 3060]]],
  [222, [[0, 4477], [300, 4380], [600, 4241], [1100, 3830], [1500, 3610], [2200, 3200], [3200, 2820]]],
  [292, [[0, 4477], [150, 4420], [420, 4150], [700, 3930], [1100, 3520], [1700, 3160], [2600, 2700], [3600, 2380]]]],
  faces: [   // between ridge i and ridge i+1 (the last wraps): east, south, west, north
  [[0, 4478], [200, 4320], [500, 3960], [900, 3480], [1350, 3000], [1750, 2840], [2500, 2690], [3500, 2480]],
  [[0, 4478], [300, 4240], [700, 3790], [1200, 3340], [1600, 3150], [2500, 2950], [3500, 2800]],
  [[0, 4477], [300, 4240], [700, 3790], [1200, 3340], [1700, 3040], [2600, 2800], [3500, 2600]],
  [[0, 4478], [150, 4320], [400, 3960], [800, 3420], [1150, 2990], [1500, 2860], [2200, 2660], [3200, 2420]]], rough: [1.0, 0.8, 0.8, 1.15] };
ZM_MH.S2 = [ZM_MH.S[0] - 100, ZM_MH.S[1] + 4];
ZM.BEAR = (Math.atan2(ZM_MH.S[0], ZM_MH.S[1]) / DEG + 360) % 360; ZM.R0 = 1600; ZM.K = 0.78; ZM.VX = 1.0;
function zmProf(P, r) { if (r <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (r <= P[i][0]) { const a = P[i - 1], b = P[i], t = (r - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; }
  const a = P[P.length - 2], b = P[P.length - 1]; return b[1] + (b[1] - a[1]) / (b[0] - a[0]) * (r - b[0]) * 0.6; }
function zmMatter(E, N) {
  const M = ZM_MH, ax = M.S[0], ay = M.S[1], vx = M.S2[0] - ax, vy = M.S2[1] - ay; let t = ((E - ax) * vx + (N - ay) * vy) / (vx * vx + vy * vy); t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dE = E - (ax + vx * t), dN = N - (ay + vy * t), r = Math.hypot(dE, dN); if (r > 4600) return -1e5;
  let th = Math.atan2(dE, dN) * 57.29578; if (th < 0) th += 360;
  const R = M.ridges; let i = 3; for (let k = 0; k < 4; k++) { const a0 = R[k][0], a1 = k < 3 ? R[k + 1][0] : R[0][0] + 360, tt = th < a0 ? th + 360 : th; if (tt >= a0 && tt < a1) { i = k; break; } }
  const a0 = R[i][0], a1 = i < 3 ? R[i + 1][0] : R[0][0] + 360, tt = th < a0 ? th + 360 : th, f = (tt - a0) / (a1 - a0);
  const hA = zmProf(R[i][1], r), hB = zmProf(R[(i + 1) % 4][1], r), fs = f * f * (3 - 2 * f), ridge = hA + (hB - hA) * fs, face = zmProf(M.faces[i], r), w = Math.pow(Math.sin(Math.PI * f), 0.55);
  let h = ridge + (face - ridge) * w;
  // gullies down the fall line and rock steps across it, strongest mid-face, nothing on the crests or the summit
  const across = th * 0.017453 * Math.max(r, 60), g = zmRidged(across / 75, r / 540, 3), st = zmPN(across / 260, r / 95);
  h -= (g * 70 + st * 14) * w * Math.min(1, r / 300) * M.rough[i];
  h -= zmFbm(E / 380, N / 380, 3) * 40 * Math.min(1, r / 600);
  return h - Math.max(0, r - 3700) * 1.8; }
// the soft nearest distance to a set of polylines, and the elevation there
function zmNear(L, E, N, kd) { let wsum = 0, esum = 0;
  for (const V of L) for (let k = 0; k < V.length - 1; k++) { const a = V[k], b = V[k + 1], vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy; let t = ((E - a[0]) * vx + (N - a[1]) * vy) / L2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = E - a[0] - vx * t, dy = N - a[1] - vy * t, d = Math.sqrt(dx * dx + dy * dy), q = 1 / (d + kd), w = q * q * q * q; wsum += w; esum += w * (a[2] + (b[2] - a[2]) * t); }
  return [Math.max(0, Math.pow(wsum, -0.25) - kd), esum / wsum]; }
function zmBaseEN(E, N) {
  const wE = E + zmFbm(E / 2600, N / 2600, 3) * 650, wN = N + zmFbm(E / 2600 + 7.3, N / 2600 - 3.1, 3) * 650;   // warped, so valley sides grow spurs and bays
  const [dv, fv] = zmNear(ZM_VALLEYS, wE, wN, 250), [dr, er] = zmNear(ZM_RIDGES, wE, wN, 450);
  const dvf = Math.max(0, dv - 140), drr = Math.sqrt(dr * dr + 90 * 90) - 60, s = dvf / (dvf + drr + 1);
  const p = s * s * (3 - 2 * s), prof = 0.55 * Math.pow(s, 1.7) + 0.45 * p * p;   // a glacial profile: flat floors, walls steepening to the crest
  let h = fv + Math.max(0, er - fv) * prof;
  const hi = Math.min(1, Math.max(0, (h - 2350) / 900)), sl = Math.min(1, s * 1.6);
  h += (zmRidged(E / 1100, N / 1100, 4) - 0.28) * 210 * hi + zmFbm(E / 300, N / 300, 3) * (10 + 45 * hi) - (1 - zmRidged(E / 420 + 3.3, N / 420, 2)) * 26 * sl * (1 - hi * 0.5);
  h += 40 * Math.exp(-((E - 30) * (E - 30) + (N + 10) * (N + 10)) / (420 * 420));   // the shoulder at Ried where the chalet stands
  return h; }
function zmHEN(E, N) { const b = zmBaseEN(E, N), dx = E - ZM_MH.S[0], dy = N - ZM_MH.S[1]; return dx * dx + dy * dy < 4700 * 4700 ? zmSmax(b, zmMatter(E, N), 80) : b; }
// ---------- real and scene coordinates; the ground in the scene ----------
function zmScene(E, N) { const r = Math.hypot(E, N), f = r <= ZM.R0 ? 1 : (ZM.R0 + (r - ZM.R0) * ZM.K) / r; return zmXZ(E * f, N * f); }
function zmReal(x, z) { const [E, N] = zmToEN(x, z), r = Math.hypot(E, N), f = r <= ZM.R0 ? 1 : (ZM.R0 + (r - ZM.R0) / ZM.K) / r; return [E * f, N * f]; }
const zmLL = (lat, lon) => zmScene(...zmEN(lat, lon));
const ZM_RC = 6371000 / 0.87;   // the earth's curve (with refraction)
// the plot round the chalet is levelled at ZM.GY; elsewhere the land as it is (scene y, curvature included)
function zmH(x, z) { const [E, N] = zmReal(x, z), rr = Math.hypot(x, z); let h = zmHEN(E, N); if (rr > 2500) h = 1600 + (h - 1600) * (1 + (ZM.VX - 1) * sstep(2500, 5000, rr)); h -= ZM.EL0;
  const dx = Math.max(0, Math.abs(x) - 5.8), dz = Math.max(0, -3.4 - z, z - 10.6), d = Math.hypot(dx, dz), w = 1 - sstep(5, 19, d); if (w > 0) h = h + (ZM.GY - 0.06 - h) * w;
  return h - (x * x + z * z) / (2 * ZM_RC); }
function zmLandInit() { ZM.EL0 = zmHEN(...zmToEN(0, 4)) - ZM.GY; }
// ---------- the height map (scene heights on a 400 x 400 grid over 21 km, half-float) and the mountains' shadows baked from it ----------
// The sun (or by night the moon) is far below the peaks for much of a December day here, so the valley sits in the mountains' shadow while
// the summits catch the light. Every time the light moves a little, a full-screen pass marches each texel of the map towards it through
// the heights and writes how much of the light reaches it (a soft edge about half a degree wide) into ZM.visRT; the terrain, the trees and
// the village read it (zmSunSwap). The chalet itself uses the same march in JS (zmLightVis) to dim the engine's sun.
function zmHeights() {
  const N = 400, S = 10500, A = new Float32Array(N * N), D = new Uint16Array(N * N * 4), tH = THREE.DataUtils.toHalfFloat;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -S + 2 * S * (i + 0.5) / N, z = -S + 2 * S * (j + 0.5) / N, h = zmH(x, z); A[j * N + i] = h; D[(j * N + i) * 4] = tH(h); }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true;
  ZM.hTex = t; ZM.hArr = A; ZM.hN = N; ZM.hS = S;
  ZM.visRT = new THREE.WebGLRenderTarget(512, 512, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, type: THREE.UnsignedByteType, depthBuffer: false, stencilBuffer: false });
  ZM.visU = { tVis: { value: ZM.visRT.texture }, uVisR: { value: new THREE.Vector4(-S, -S, 1 / (2 * S), 0) }, uZmSun: { value: new THREE.Color(0, 0, 0) }, uEL0: { value: ZM.EL0 }, uVLit: { value: 0 }, uFlood: { value: 0 } };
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
// ---------- the terrain material: snow wherever the slope holds it, Ollie's snowy rock face on the steep ground and the Matterhorn, the snowy
// forest seen from above below the treeline, glaciers smoother and bluer up high; the village's clearings and the pistes from a mask ----------
const ZM_SNOISE = `
vec3 zmP3(vec3 x){ return mod(((x * 34.0) + 1.0) * x, 289.0); }
float zsn(vec2 v){ const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy)); vec2 x0 = v - i + dot(i, C.xx); vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.0); vec3 p = zmP3(zmP3(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0); m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0; vec3 h = abs(x) - 0.5; vec3 ox = floor(x + 0.5); vec3 a0 = x - ox; m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g; g.x = a0.x * x0.x + h.x * x0.y; g.yz = a0.yz * x12.xz + h.yz * x12.yw; return 130.0 * dot(m, g); }
vec3 zmTri(sampler2D t, vec3 p, vec3 b, float s){ return pow(max(texture2D(t, p.zy * s).rgb * b.x + texture2D(t, p.xz * s).rgb * b.y + texture2D(t, p.xy * s).rgb * b.z, vec3(0.0)), vec3(2.2)); }
float zmTN(vec3 p, vec3 b, float f){ return zsn(p.zy * f) * b.x + zsn(p.xz * f + 17.3) * b.y + zsn(p.xy * f + 41.7) * b.z; }
float zmTV(vec3 p, vec3 b, float f){ return vn(p.zy * f) * b.x + vn(p.xz * f + 17.3) * b.y + vn(p.xy * f + 41.7) * b.z; }
`;
function zmMask() {   // R: forest allowed, G: open snowfield (village, pastures, pistes), over scene x, z +-3200
  const N = 256, S = 3200, d = new Uint8Array(N * N * 4), V = ZM.village;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = -S + 2 * S * (i + 0.5) / N, z = -S + 2 * S * (j + 0.5) / N, [E, N2] = zmReal(x, z); let open = 0;
    for (const [px, pz, r] of V.zones) { const q = Math.hypot(x - px, z - pz); open = Math.max(open, 1 - sstep(r * 0.75, r, q)); }
    for (const P of ZM.pistes) { let dm = 1e9; for (let k = 0; k < P.length - 1; k++) { const a = P[k], b = P[k + 1], vx = b[0] - a[0], vz = b[1] - a[1], L2 = vx * vx + vz * vz; let t = ((x - a[0]) * vx + (z - a[1]) * vz) / L2; t = clamp(t, 0, 1); dm = Math.min(dm, Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t)); } open = Math.max(open, 1 - sstep(14, 26, dm)); }
    const k = (j * N + i) * 4; d[k] = 255 * (1 - open); d[k + 1] = 255 * open; d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; ZM.maskTex = t; ZM.maskS = S; ZM.maskArr = d; ZM.maskN = N; }
function zmMaskAt(x, z) { const N = ZM.maskN, S = ZM.maskS, i = Math.floor((x + S) / (2 * S) * N), j = Math.floor((z + S) / (2 * S) * N); if (i < 0 || j < 0 || i >= N || j >= N) return 1; return ZM.maskArr[(j * N + i) * 4] / 255; }
function zmLandMat() {
  const t = k => TEX[k] ? TEX[k].map : null, U = { tSnow: { value: t('zmSnowT') }, tRock: { value: t('zmRockT') }, tFor: { value: t('zmForestT') }, tMask: { value: ZM.maskTex }, uMaskS: { value: ZM.maskS }, uHas: { value: TEX.zmRockT ? 1 : 0 } };
  for (const k in ZM.visU) U[k] = ZM.visU[k];
  const m = stdMat('zmLand', { color: 0xffffff, roughness: 0.86, tile: 1, vertexColors: true, envMapIntensity: 0.06 }, { key: 'zmland', noWet: true, extraUniforms: U,
    fragPars: GLSL_NOISE + 'uniform sampler2D tSnow, tRock, tFor, tMask; uniform float uMaskS, uHas, uEL0;\n' + ZM_SNOISE,
    mapFrag: `#include <map_fragment>
{ vec3 wn = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz); vec3 p = vWPos; float el = p.y + uEL0; float dist = length(vViewPosition);
  vec3 tb = pow(abs(wn), vec3(4.0)); tb /= (tb.x + tb.y + tb.z); float n1 = zmTV(p, tb, 0.0025), n2 = zmTV(p + 7.0, tb, 0.03), n3 = 0.5; if (uLite < 0.5) n3 = zmTV(p + 3.0, tb, 0.4);
  float near = 1.0 - smoothstep(60.0, 400.0, dist);
  // rock: the snowy rock face at two scales; it already carries snow on its ledges, so far away it reads as a snow-streaked face
  vec3 rock = vec3(0.2, 0.2, 0.21); if (uHas > 0.5) { if (uLite > 0.5) rock = zmTri(tRock, p, tb, 1.0 / 200.0); else rock = mix(zmTri(tRock, p, tb, 1.0 / 95.0), zmTri(tRock, p + 31.0, tb, 1.0 / 390.0), 0.6); }   // v84: one rock scale in the headset
  rock = mix(rock, vec3(dot(rock, vec3(0.33))), 0.3) * (0.72 + 0.5 * n1) * (0.85 + 0.3 * n2);
  // snow: holds wherever the slope lets it, a ragged edge against the rock; glaciers above 2900 m smoother and a touch bluer
  float gul = zmTV(p * vec3(1.0, 0.25, 1.0) + 11.0, tb, 0.012);   // snow lies in the gullies and on the ledges of the steep faces
  float hold = smoothstep(0.44, 0.68, wn.y + (n2 - 0.5) * 0.26 + (n1 - 0.5) * 0.16 + (gul - 0.5) * 0.3);
  vec3 sn = vec3(0.9, 0.925, 0.97) * (0.95 + 0.07 * n2); if (uHas > 0.5) { vec3 st = uLite > 0.5 ? zmTri(tSnow, p, tb, 1.0 / 5.0) : zmTri(tSnow, p, tb, 1.0 / 3.1) * 0.55 + zmTri(tSnow, p + 5.0, tb, 1.0 / 11.7) * 0.45; sn *= mix(vec3(1.0), st * 1.12, near * 0.5); }
  if (uLite < 0.5) sn *= 0.96 + 0.06 * zmTV(p + 2.0, tb, 0.09);   // drifts and wind-scoured hollows
  sn = mix(sn, sn * vec3(0.93, 0.97, 1.03), smoothstep(2850.0, 3100.0, el) * smoothstep(0.75, 0.9, wn.y));
  sn *= 1.0 - 0.12 * (1.0 - smoothstep(0.6, 0.85, wn.y));
  vec3 col = mix(rock, sn, hold);
  // the forest: snowy conifers seen from above below the treeline, on ground gentle enough to grow on; none in the village's clearings or on the pistes
  vec2 mq = (p.xz + uMaskS) / (2.0 * uMaskS); vec4 mk = texture2D(tMask, clamp(mq, 0.0, 1.0)); float inM = step(0.0, mq.x) * step(mq.x, 1.0) * step(0.0, mq.y) * step(mq.y, 1.0); float fAllow = mix(1.0, mk.r, inM);
  float tl = 2230.0 + (n1 - 0.5) * 300.0 + (n3 - 0.5) * 40.0;
  float fo = (1.0 - smoothstep(tl - 90.0, tl + 50.0, el)) * smoothstep(0.6, 0.78, wn.y + (n2 - 0.5) * 0.1) * smoothstep(1500.0, 1560.0, el) * fAllow;
  fo *= smoothstep(0.34, 0.52, n1 * 0.6 + n2 * 0.4 + 0.06);
  vec3 fc = uHas > 0.5 ? pow(texture2D(tFor, p.xz / 170.0).rgb, vec3(2.2)) : vec3(0.25, 0.28, 0.27);
  if (uLite < 0.5) fc = mix(fc, pow(texture2D(tFor, p.xz / 61.0 + 0.3).rgb, vec3(2.2)), near * 0.5);
  float fl = dot(fc, vec3(0.33)); fc = mix(vec3(0.05, 0.065, 0.055), vec3(0.78, 0.8, 0.84), smoothstep(0.08, 0.75, fl)) * (0.8 + 0.4 * n3);   // dark boughs and the snow on them
  col = mix(col, fc, fo);
  diffuseColor.rgb = col; }`,
    afterNormal: `{ vec3 vp = -vViewPosition; float d = length(vp); vec3 wn2 = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz);
  vec3 tb2 = pow(abs(wn2), vec3(4.0)); tb2 /= (tb2.x + tb2.y + tb2.z); float px = length(fwidth(vWPos)); float rocky = 1.0 - smoothstep(0.55, 0.75, wn2.y);
  float h = zmTN(vWPos, tb2, 0.008) * 9.0 * (1.0 - smoothstep(6.0, 22.0, px)) * (0.25 + 0.75 * rocky) + zmTN(vWPos + 7.0, tb2, 0.09) * 1.0 * (1.0 - smoothstep(0.9, 3.0, px)) * (0.2 + 0.8 * rocky) ; if (uLite < 0.5 && px < 0.25) h += zmTN(vWPos + 13.0, tb2, 1.2) * 0.06 * (1.0 - smoothstep(0.06, 0.25, px));
  vec3 dpx = dFdx(vp), dpy = dFdy(vp); float hx = dFdx(h), hyy = dFdy(h); vec3 bn1 = cross(dpy, normal), bn2 = cross(normal, dpx); float bdet = dot(dpx, bn1); vec3 bgr = sign(bdet) * (hx * bn1 + hyy * bn2); normal = normalize(abs(bdet) * normal - bgr * 1.1 / (1.0 + d * 0.003)); }` });
  return zmSunSwap(m); }
// ---------- the ground: one polar grid round the chalet (fine underfoot, coarser far away) and, where the Matterhorn stands, a finer sector that
// fits the grid's own cells exactly (no overlap, so nothing can fight at that distance) ----------
function zmTerrain() {
  const NA = 360, rs = [3.0]; while (rs[rs.length - 1] < 23000) { const r = rs[rs.length - 1]; rs.push(r + Math.max(0.45, r * 0.04)); }   // v84: about 20 % fewer triangles (NA stays 360: the Matterhorn sector assumes 1-degree cells)
  const NR = rs.length, SA = 12, j0 = rs.findIndex(r => r >= 5000), j1 = rs.findIndex(r => r >= 10400), inSec = (i, j) => (i >= NA - SA || i < SA) && j >= j0 && j < j1;
  const N = NR * NA, pos = new Float32Array(N * 3), hh = new Float32Array(N), idx = [];
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = i / NA * TAU, x = Math.sin(a) * rs[j], z = -Math.cos(a) * rs[j], k = j * NA + i, h = zmH(x, z); hh[k] = h; pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; }
  for (let j = 0; j < NR - 1; j++) for (let i = 0; i < NA; i++) { if (inSec(i, j)) continue; const i2 = (i + 1) % NA, a = j * NA + i, b = j * NA + i2, c = (j + 1) * NA + i, d = (j + 1) * NA + i2;
    if (rs[j] < 9 && Math.abs(pos[a * 3]) < 5 && pos[a * 3 + 2] > -2.5 && pos[a * 3 + 2] < 10) continue; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  { const nn = g.attributes.normal; let up = 0; for (let k = 0; k < N; k += 97) up += nn.getY(k); if (up < 0) { g.userData.flipped = true; const ia = g.index.array; for (let k = 0; k < ia.length; k += 3) { const t = ia[k + 1]; ia[k + 1] = ia[k + 2]; ia[k + 2] = t; } g.index.needsUpdate = true; g.computeVertexNormals(); } }
  const ao = (H, n, ring, ang, at, sc) => { const cl = new Float32Array(n * 3); for (let k = 0; k < n; k++) { const v = at(k); cl[k * 3] = cl[k * 3 + 1] = cl[k * 3 + 2] = v; } return cl; };
  { const cl = new Float32Array(N * 3); for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const k = j * NA + i, jm = Math.max(0, j - 1), jp = Math.min(NR - 1, j + 1), im = (i + NA - 1) % NA, ip = (i + 1) % NA;
      const lap = (hh[jm * NA + i] + hh[jp * NA + i] + hh[j * NA + im] + hh[j * NA + ip]) / 4 - hh[k], sc = Math.max(0.6, rs[j] * 0.03), v = clamp(1 - lap / (sc * 2.6), 0.66, 1.08); cl[k * 3] = cl[k * 3 + 1] = cl[k * 3 + 2] = v; }
    g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); }
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(N * 2), 2));
  const mat = zmLandMat(), m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; scene.add(m); ZM.land = [m];
  // the Matterhorn's sector: 0.2 degrees across, radially each grid cell cut into ~36 m steps; a skirt along its edges hides the T-junctions
  const A = [], RR = []; for (let i = -SA * 5; i <= SA * 5; i++) A.push(i / 5 * DEG); for (let j = j0; j < j1; j++) { const m2 = Math.max(1, Math.ceil((rs[j + 1] - rs[j]) / 36)); for (let q = 0; q < m2; q++) RR.push(rs[j] + (rs[j + 1] - rs[j]) * q / m2); } RR.push(rs[j1]);
  const na = A.length, nr = RR.length, P = new Float32Array(na * nr * 3), sid = [];
  for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const x = Math.sin(A[i]) * RR[j], z = -Math.cos(A[i]) * RR[j], k = j * na + i; P[k * 3] = x; P[k * 3 + 1] = zmH(x, z); P[k * 3 + 2] = z; }
  for (let j = 0; j < nr - 1; j++) for (let i = 0; i < na - 1; i++) { const a = j * na + i, b = a + 1, c = a + na, d = c + 1; sid.push(a, c, b, b, c, d); }
  const sk = [], skP = []; const edge = []; for (let i = 0; i < na; i++) edge.push(i); for (let j = 1; j < nr; j++) edge.push(j * na + na - 1); for (let i = na - 2; i >= 0; i--) edge.push((nr - 1) * na + i); for (let j = nr - 2; j >= 1; j--) edge.push(j * na);
  const base = na * nr, P2 = new Float32Array((base + edge.length) * 3); P2.set(P); edge.forEach((k, e) => { P2[(base + e) * 3] = P[k * 3]; P2[(base + e) * 3 + 1] = P[k * 3 + 1] - 30; P2[(base + e) * 3 + 2] = P[k * 3 + 2]; });
  for (let e = 0; e < edge.length; e++) { const e2 = (e + 1) % edge.length, a = edge[e], b = edge[e2], c = base + e, d = base + e2; sid.push(a, b, c, b, d, c, a, c, b, b, c, d); }
  if (g.userData.flipped) for (let k = 0; k < sid.length; k += 3) { const t = sid[k + 1]; sid[k + 1] = sid[k + 2]; sid[k + 2] = t; }
  const gs = new THREE.BufferGeometry(); gs.setAttribute('position', new THREE.BufferAttribute(P2, 3)); gs.setIndex(sid); gs.computeVertexNormals();
  { const cl = new Float32Array((base + edge.length) * 3).fill(1); for (let j = 1; j < nr - 1; j++) for (let i = 1; i < na - 1; i++) { const k = j * na + i, lap = (P[(k - 1) * 3 + 1] + P[(k + 1) * 3 + 1] + P[(k - na) * 3 + 1] + P[(k + na) * 3 + 1]) / 4 - P[k * 3 + 1], v = clamp(1 - lap / (RR[j] * 0.03 * 2.6), 0.66, 1.08); cl[k * 3] = cl[k * 3 + 1] = cl[k * 3 + 2] = v; }
    gs.setAttribute('color', new THREE.BufferAttribute(cl, 3)); }
  gs.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((base + edge.length) * 2), 2));
  const ms = new THREE.Mesh(gs, mat); ms.receiveShadow = false; ms.castShadow = false; ms.frustumCulled = false; scene.add(ms); ZM.land.push(ms);
  STATS.tris += idx.length / 3 + sid.length / 3; STATS.draws += 2;
}
// ---------- trees: snowy spruces and bare larches as camera-facing cards, thick on the slopes below the treeline, kept off the clearings ----------
function zmCardMesh(list, img, key) {
  const N = list.length; if (!N || !img) return null;
  const tex = alphaMipTex(img, 0.4), g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.02, roughness: 0.95, metalness: 0, envMapIntensity: 0.05 }); m.alphaToCoverage = true; m.name = 'zmCard_' + key; m.extensions = { derivatives: true };
  patchStd(m, { key, noWet: true, vertPars: 'attribute float aAsp;\n',
    vertMain: '{ vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 tc = cameraPosition - ip; float a = atan(tc.x, tc.z); float x = transformed.x * aAsp; transformed = vec3(x * cos(a), transformed.y, -x * sin(a)); }',
    mapFrag: 'vec4 texelColor = mapTexelToLinear(texture2D(map, vUv)); texelColor.a = clamp((texelColor.a - 0.4) / max(fwidth(texelColor.a), 1e-4) + 0.5, 0.0, 1.0); diffuseColor *= texelColor;',
    afterProject: 'vNormal = normalize((viewMatrix * vec4(normalize(vec3(0.0, 1.0, 0.0) + normalize(cameraPosition - vWPos) * 0.6), 0.0)).xyz);' });
  zmSunSwap(m);
  const im = new THREE.InstancedMesh(g, m, N), aa = new Float32Array(N), d = new THREE.Object3D(), ta = img.width / img.height;
  list.forEach((c, i) => { d.position.set(c[0], c[1], c[2]); d.rotation.set(0, 0, 0); d.scale.setScalar(c[3]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); aa[i] = ta * (c[4] || 1);
    im.setColorAt(i, new THREE.Color().setScalar(0.62 + Math.random() * 0.22)); });
  g.setAttribute('aAsp', new THREE.InstancedBufferAttribute(aa, 1)); im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; scene.add(im); STATS.draws++; STATS.tris += N * 2; return im; }
function zmTrees() {
  const L = { sp: [], sp2: [], la: [] }, H = new Map(), key = (i, j) => i * 100003 + j, rr = zmRng(91);
  const free = (x, z, mn) => { const c = 6, i = Math.floor(x / c), j = Math.floor(z / c); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = H.get(key(i + a, j + b)); if (l) for (const q of l) if (Math.hypot(q[0] - x, q[1] - z) < Math.max(mn, q[2])) return false; } return true; };
  const take = (x, z, mn) => { const k = key(Math.floor(x / 6), Math.floor(z / 6)); if (!H.has(k)) H.set(k, []); H.get(k).push([x, z, mn]); };
  const put = (x, z, kind, hgt) => { const mn = hgt * 0.22 + 1.2; if (!free(x, z, mn)) return false; const y = zmH(x, z); if (Math.abs(x) < 9 && z > -6 && z < 14) return false; take(x, z, mn); L[kind].push([x, y - 0.3, z, hgt]); return true; };
  for (let n = 0; n < 22000; n++) { const ang = rr() * TAU, r = 70 + Math.pow(rr(), 1.4) * 1500, x = Math.sin(ang) * r, z = -Math.cos(ang) * r; if (zmMaskAt(x, z) < 0.5) continue;
    const y = zmH(x, z), el = y + ZM.EL0, tl = 2230 + (zmPN(x / 400, z / 400)) * 150; if (el > tl || el < 1560) continue;
    const e = 3, sl = Math.hypot(zmH(x + e, z) - zmH(x - e, z), zmH(x, z + e) - zmH(x, z - e)) / (2 * e); if (sl > 0.85) continue;
    const dens = (0.5 + 0.5 * zmPN(x / 180 + 3, z / 180)) * (1 - sstep(tl - 220, tl, el) * 0.8); if (rr() > dens * 1.1) continue;
    const k = rr(), hgt = (el > tl - 200 ? 0.7 : 1) * (12 + rr() * 12); put(x, z, k < 0.5 ? 'sp' : k < 0.72 ? 'sp2' : 'la', k < 0.72 && k >= 0.5 ? hgt * 0.7 : hgt); }
  ZM.trees = [zmCardMesh(L.sp, ZMI.spruce, 'zmsp'), zmCardMesh(L.sp2, ZMI.spruce2, 'zmsp2'), zmCardMesh(L.la, ZMI.larch, 'zmla')].filter(Boolean); ZM.treeN = L.sp.length + L.sp2.length + L.la.length;
}
// ---------- the village: where it is (open snow, no forest), its chalets, hotels and church; the pistes ----------
function zmVillagePlan() {
  const ZM_CH0 = zmLL(46.0205, 7.7480);
  const zones = []; const add = (la, lo, r) => { const [x, z] = zmLL(la, lo); zones.push([x, z, r]); };
  // the village along the valley floor from the station to Winkelmatten, and up the slopes either side; Ried round the chalet; the hamlets
  for (let la = 46.0335; la >= 46.0095; la -= 0.0012) { const lo = 7.7487 + (la < 46.0150 ? (46.0150 - la) * 0.25 : 0); add(la, lo + 0.0006, 300); }
  zones.push([0, 4, 240]); for (let k = 1; k <= 6; k++) zones.push([ZM_CH0[0] * k / 6, ZM_CH0[1] * k / 6, 240]);
  add(46.0245, 7.7570, 260); add(46.0215, 7.7560, 230); add(46.0180, 7.7540, 230); add(46.0130, 7.7530, 250); add(46.0280, 7.7550, 220);
  add(46.0080, 7.7175, 120); add(45.9997, 7.7330, 140); add(46.0047, 7.7660, 130); add(46.0120, 7.7770, 120);   // Zmutt, Furi, Riffelalp, Findeln
  ZM.village = { zones };
  { const [x, z] = zmLL(46.0205, 7.7480); ZM.church = { x, z, y: zmH(x, z) - 0.5 }; }
  // pistes: from Riffelalp down through the forest to the village (the torchlight descent comes down this one), and from Furi
  ZM.pistes = [[[46.0050, 7.7655], [46.0080, 7.7620], [46.0100, 7.7580], [46.0118, 7.7555], [46.0135, 7.7535]].map(p => zmLL(...p)), [[45.9997, 7.7330], [46.0040, 7.7390], [46.0080, 7.7440], [46.0110, 7.7470]].map(p => zmLL(...p))];
}
// outdoor materials for everything in the valley (the mountains' shadows reach them through zmSunSwap)
function zmValleyMats() {
  const nw = { noWet: true, key: 'zmv' }, S = (n, c, r, x) => zmSunSwap(stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.88 : r, metalness: 0, tile: 1, envMapIntensity: 0.05 }, x || {}), nw));
  const TM = (n, t, tile, x, fb) => { const m = kitTM(n, t, Object.assign({ tile, envMapIntensity: 0.05 }, x || {}), { noWet: true, key: 'zmvt' }, fb); return m ? zmSunSwap(m) : null; };
  TM('zmVLogs', 'zmLogsT', 1.0, {}, 0x3a2a1e); TM('zmVSlabs', 'zmSlabsT', 1.8, {}, 0x6a6a68); TM('zmVSnow', 'zmSnowT', 1.6, { color: 0xf8faff }, 0xf2f4f8); S('zmVRender', 0xeae6dc, 0.92); S('zmVCream', 0xeee2c8, 0.9);
  S('zmVSlate', 0x3a3c42, 0.62); S('zmVWood', 0x4a3424, 0.85); S('zmVShut', 0x8a2a22, 0.75); S('zmVShutG', 0x2e5a3a, 0.75); S('zmVWinD', 0x0e1216, 0.15, { metalness: 0.3 }); S('zmVIron', 0x1c1b1a, 0.5, { metalness: 0.6 });
  S('zmVWinL', 0x2a2014, 0.3, { emissive: col(0xffb866), emissiveIntensity: 0 }); S('zmVLamp', 0xfff2d0, 0.4, { emissive: col(0xffc878), emissiveIntensity: 0, cast: false });
  S('zmVRed', 0xb01c22, 0.4); S('zmVWhite', 0xf2f0ea, 0.35); S('zmVTrainW', 0xffe2a8, 0.3, { emissive: col(0xffd59a), emissiveIntensity: 0 }); S('zmVRail', 0x2a2826, 0.5, { metalness: 0.4 }); S('zmVGneiss', 0x8a857e, 0.9);
  if (ZMI.chalet) { const t = kitImgTex(ZMI.chalet, false); ZM.chaletTex = t; zmSunSwap(stdMat('zmVChalet', { map: t, alphaTest: 0.35, roughness: 0.85, tile: 1, envMapIntensity: 0.05 }, { noWet: true, key: 'zmvch' })); }
  S('zmVClock', 0x111214, 0.5); S('zmVGold', 0xd8b050, 0.3, { metalness: 0.8 }); S('zmVWater', 0x2a3a3c, 0.08, { envMapIntensity: 0.4 });
  if (TEX.zmChDial) { const m = stdMat('zmVDial', { map: TEX.zmChDial, roughness: 0.4, tile: 1, envMapIntensity: 0.05, emissive: col(0xffffff), emissiveMap: TEX.zmChDial, emissiveIntensity: 0 }, nw); zmSunSwap(m); }
  // the floodlit church: the stone and render take a warm wash from below after dark (uFlood)
  const fl = `{ float hy = vWPos.y - (${(ZM.church ? ZM.church.y : 0).toFixed(2)}); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.82, 0.6) * uFlood * (0.55 + 0.45 * (1.0 - smoothstep(0.0, 60.0, hy))); }`;
  for (const [n, c] of [['zmVChurch', 0xf2efe8], ['zmVSpire', 0x4a4c52]]) { const m = stdMat(n, { color: col(c), roughness: 0.85, tile: 1, envMapIntensity: 0.05 }, { noWet: true, key: 'zmvf' + n, fragPars: 'uniform float uFlood;\n', afterEmissive: fl, extraUniforms: { uFlood: ZM.visU.uFlood } }); zmSunSwap(m); }
}
// a chalet in the village: a stone ground floor, log storeys, a gable roof of slabs under snow, a balcony with the cut-out boards on the gable,
// shuttered windows (some lit in the evening), a chimney. Built for real within ~400 m; further off they're instances (zmFarVillage)
function zmHouse(B, x, z, ry, w, d, fl, rr) {
  const M = MATS, P = kitP(B, x, zmH(x, z) - 0.3, z, ry), sh = 2.6, h = 2.8 + fl * sh, pitch = 0.5, rh = w / 2 * pitch, sn = 0.32;
  P(zmUV(boxG(w + 0.1, 2.8, d + 0.1)), M.zmVRender, 0, 1.4, 0); P(zmUV(boxG(w, h - 2.8, d)), M.zmVLogs, 0, 2.8 + (h - 2.8) / 2, 0);
  { const g = zmPolyZ([[-w / 2, 0], [w / 2, 0], [0, rh]], 0); P(g, M.zmVLogs, 0, h, d / 2); P(zmPolyZ([[-w / 2, 0], [w / 2, 0], [0, rh]], 0, true), M.zmVLogs, 0, h, -d / 2); }
  const ov = 0.9, L = Math.hypot(w / 2 + ov, (w / 2 + ov) * pitch), ang = Math.atan(pitch);
  for (const s of [-1, 1]) { P(zmUV(boxG(L, 0.22, d + 1.6)), M.zmVSlabs, s * (w / 4 + ov / 2), h + rh / 2 - ov * pitch / 2 + 0.08, 0, 0, 0, -s * ang);
    P(zmUV(boxG(L, sn, d + 1.5)), M.zmVSnow, s * (w / 4 + ov / 2) - s * Math.sin(ang) * 0.24, h + rh / 2 - ov * pitch / 2 + 0.08 + Math.cos(ang) * 0.26, 0, 0, 0, -s * ang); }
  { const g = new THREE.CylinderGeometry(0.22, 0.22, d + 1.5, 8, 1, true); g.rotateX(PI / 2); P(zmUV(g), M.zmVSnow, 0, h + rh + 0.3, 0); }
  // windows: three a floor on the gables, more along the sides
  const win = (lx, ly, lz, rY, lit) => { P(boxG(0.92, 1.05, 0.05), M.zmVRender, lx, ly, lz, 0, rY); const fz = 0.03, c = Math.sin(rY), cc = Math.cos(rY); P(boxG(0.74, 0.86, 0.02), lit ? M.zmVWinL : M.zmVWinD, lx + c * fz, ly, lz + cc * fz, 0, rY);
    for (const s of [-1, 1]) P(boxG(0.42, 1.0, 0.035), rr() < 0.5 ? M.zmVShut : M.zmVShutG, lx + cc * s * 0.68 + c * 0.04, ly, lz - c * s * 0.68 + cc * 0.04, 0, rY + s * 0.15); };
  const litP = 0.45;
  for (let f = 0; f <= fl; f++) { const y = f === 0 ? 1.5 : 2.8 + (f - 0.5) * sh; for (const s of [-1, 1]) for (let k = -1; k <= 1; k += 2) win(s * (w / 2 + 0.03), y, k * d * 0.25, s > 0 ? PI / 2 : -PI / 2, rr() < litP * 0.7); }
  // the gable walls: Ollie's chalet photo (its walls only, from under the eaves to the ground), mirrored on one side
  if (M.zmVChalet) for (const s of [-1, 1]) { const g = planeUV(w + 0.08, h + 0.1, s > 0 ? [0.075, 0.012, 0.935, 0.628] : [0.935, 0.012, 0.075, 0.628]); P(g, M.zmVChalet, 0, (h + 0.1) / 2 - 0.05, s * (d / 2 + 0.035), 0, s > 0 ? 0 : PI, 0); }
  P(zmUV(boxG(0.7, 1.4, 0.7)), M.zmVGneiss, w * 0.22, h + rh * 0.6 + 0.5, -d * 0.2); P(zmUV(boxG(0.9, 0.16, 0.9)), M.zmVSnow, w * 0.22, h + rh * 0.6 + 1.25, -d * 0.2);
  return [x, zmH(x, z) - 0.3 + h + rh * 0.6 + 1.4, z]; }
// a granary on mushroom stones: a log box on six stone stilts capped with flat slabs, a slab roof under snow
function zmStadel(B, x, z, ry) { const M = MATS, P = kitP(B, x, zmH(x, z) - 0.2, z, ry), w = 4.2, d = 4.6, sy = 1.1;
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0]]) { P(latheG([[0, 0], [0.22, 0], [0.2, 0.3], [0.15, sy - 0.18], [0, sy - 0.18]], 7), M.zmVGneiss, a * (w / 2 - 0.3), 0, b * (d / 2 - 0.3)); P(cylG(0.38, 0.4, 0.12, 9), M.zmVGneiss, a * (w / 2 - 0.3), sy - 0.12, b * (d / 2 - 0.3)); }
  P(zmUV(boxG(w, 2.6, d)), M.zmVLogs, 0, sy + 1.3, 0); P(zmPolyZ([[-w / 2, 0], [w / 2, 0], [0, 1.2]], 0), M.zmVLogs, 0, sy + 2.6, d / 2); P(zmPolyZ([[-w / 2, 0], [w / 2, 0], [0, 1.2]], 0, true), M.zmVLogs, 0, sy + 2.6, -d / 2);
  P(boxG(0.9, 1.5, 0.06), M.zmVWood, 0, sy + 1.0, d / 2 + 0.04);
  const ang = Math.atan2(1.2, w / 2), L = Math.hypot(w / 2 + 0.6, (w / 2 + 0.6) * Math.tan(ang)); for (const s of [-1, 1]) { P(zmUV(boxG(L, 0.18, d + 1.0)), M.zmVSlabs, s * (w / 4 + 0.3), sy + 2.6 + 0.6 - 0.3 * Math.tan(ang), 0, 0, 0, -s * ang); P(zmUV(boxG(L, 0.3, d + 0.9)), M.zmVSnow, s * (w / 4 + 0.3) - s * Math.sin(ang) * 0.22, sy + 2.6 + 0.6 - 0.3 * Math.tan(ang) + Math.cos(ang) * 0.24, 0, 0, 0, -s * ang); } }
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
// the far village: hundreds of chalets and a few big hotels as instances (a body and a roof each), windows drawn in the shader and lit at random
function zmFarVillage(houses) {
  const N = houses.length; if (!N) return; const M = MATS;
  const bodyG = new THREE.BoxGeometry(1, 1, 1); bodyG.translate(0, 0.5, 0);
  const U = { tLogs: { value: TEX.zmLogsT ? TEX.zmLogsT.map : null }, tCh: { value: ZM.chaletTex || null }, uHasCh: { value: ZM.chaletTex ? 1 : 0 } }; for (const k in ZM.visU) U[k] = ZM.visU[k];
  const bm = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88, envMapIntensity: 0.05 }); bm.name = 'zmVBody';
  patchStd(bm, { key: 'zmvbody', noWet: true, extraUniforms: U, vertPars: 'attribute vec2 aSK; varying vec3 vLoc; varying vec3 vSz; varying vec2 vSK;\n',
    vertMain: 'vLoc = position; vSz = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vSK = aSK;',
    fragPars: 'uniform sampler2D tLogs, tCh; uniform float uVLit, uHasCh; varying vec3 vLoc; varying vec3 vSz; varying vec2 vSK; float zvLit = 0.0;\nfloat zvH(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }\n',
    mapFrag: `#include <map_fragment>
{ float fx = step(abs(vLoc.z) * vSz.z, abs(vLoc.x) * vSz.x + 0.001); float u = mix(vLoc.x * vSz.x, vLoc.z * vSz.z, fx), v = vLoc.y * vSz.y; float hotel = vSK.y;
  float baseH = mix(2.9, 3.6, hotel); vec3 logs = pow(texture2D(tLogs, vec2(u, v) / 1.0).rgb, vec3(2.2)); vec3 rend = mix(vec3(0.78, 0.76, 0.72), vec3(0.8, 0.74, 0.62), hotel);
  vec3 c = mix(logs * 1.45, rend, max(hotel, 1.0 - step(baseH, v))); float top = step(0.98, vLoc.y); c = mix(c, vec3(0.9), top);
  // windows: a grid by floor; dark glass, or warm light behind it in the evening
  float fh = mix(2.6, 3.1, hotel), fw = mix(2.3, 2.0, hotel), fv = (v - mix(0.9, 1.2, hotel)) / fh, fu = u / fw; vec2 cell = vec2(floor(fu + 0.5), floor(fv));
  vec2 q = vec2(fract(fu + 0.5) - 0.5, fract(fv) - 0.45); vec2 sz = mix(vec2(0.2, 0.2), vec2(0.24, 0.27), hotel); vec2 fwq = fwidth(vec2(fu, fv)) + 1e-4;
  float inW = (1.0 - smoothstep(sz.x - fwq.x, sz.x + fwq.x, abs(q.x))) * (1.0 - smoothstep(sz.y - fwq.y, sz.y + fwq.y, abs(q.y))) * step(0.0, fv) * step(v, vSz.y - 0.6) * (1.0 - top);
  float edge = step(abs(u) + 0.7, mix(vSz.x, vSz.z, fx) * 0.5); inW *= edge;
  float lit = step(zvH(vec3(cell, vSK.x * 91.0 + fx * 7.0)), 0.42 - 0.1 * hotel); zvLit = inW * lit;
  c = mix(c, vec3(0.03, 0.035, 0.04), inW);
  // a chalet's gable walls carry the photo (mirrored on some), and no drawn windows; its lit windows are on the sides only
  float gab = (1.0 - fx) * (1.0 - hotel) * uHasCh * (1.0 - top); float uu = (u / vSz.x + 0.5); uu = mix(uu, 1.0 - uu, step(0.5, fract(vSK.x * 7.3)));
  vec4 ph = texture2D(tCh, vec2(0.075 + uu * 0.86, 0.012 + clamp(v / max(vSz.y, 1.0), 0.0, 1.0) * 0.616)); c = mix(c, pow(ph.rgb, vec3(2.2)) * mix(0.85, 1.15, fract(vSK.x * 13.1)), gab * step(0.3, ph.a)); zvLit *= 1.0 - gab;
  c *= 0.7 + 0.3 * smoothstep(0.0, 0.5, v); diffuseColor.rgb = c; }`,
    afterEmissive: 'totalEmissiveRadiance += vec3(1.0, 0.68, 0.36) * zvLit * uVLit * 1.4;' });
  zmSunSwap(bm);
  // the roof: a gable block with overhangs, snow on the slopes, dark wood under the eaves and on the gable triangles (vertex colours)
  const rg = new THREE.BufferGeometry(), P = [], C = [], I = [], add = (p, c) => { P.push(...p); C.push(...c); return P.length / 3 - 1; };
  { const ov = 0.17, W = 0.5 + ov, Hr = 1, D = 0.5 + ov, wd = [0.22, 0.17, 0.13], sw = [0.92, 0.94, 0.98];
    const q = (a, b, c, d, cl) => { const i0 = add(a, cl), i1 = add(b, cl), i2 = add(c, cl), i3 = add(d, cl); I.push(i0, i1, i2, i0, i2, i3); };
    q([-W, 0, D], [0, Hr, D], [0, Hr, -D], [-W, 0, -D], sw); q([0, Hr, D], [W, 0, D], [W, 0, -D], [0, Hr, -D], sw);
    q([-W, 0, -D], [0, 0, -D], [0, 0, D], [-W, 0, D], wd); q([0, 0, -D], [W, 0, -D], [W, 0, D], [0, 0, D], wd);
    for (const s of [-1, 1]) { const i0 = add([-W, 0, s * D], wd), i1 = add([W, 0, s * D], wd), i2 = add([0, Hr, s * D], wd); I.push(...(s > 0 ? [i0, i1, i2] : [i0, i2, i1])); } }
  rg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); rg.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); rg.setIndex(I); rg.computeVertexNormals();
  const rm = zmSunSwap(stdMat('zmVRoof', { color: 0xffffff, vertexColors: true, roughness: 0.8, tile: 1, envMapIntensity: 0.05 }, { noWet: true, key: 'zmvroof' }));
  const bi = new THREE.InstancedMesh(bodyG, bm, N), ri = new THREE.InstancedMesh(rg, rm, N), sk = new Float32Array(N * 2), d = new THREE.Object3D();
  houses.forEach((h, i) => { const [x, y, z, ry, w, dd, hh, kind] = h; d.position.set(x, y, z); d.rotation.set(0, ry, 0); d.scale.set(w, hh, dd); d.updateMatrix(); bi.setMatrixAt(i, d.matrix);
    const pitch = kind ? 0.32 : 0.48; d.position.set(x, y + hh, z); d.scale.set(w, w * pitch * (0.5 / 0.67), dd); d.updateMatrix(); ri.setMatrixAt(i, d.matrix); sk[i * 2] = Math.random(); sk[i * 2 + 1] = kind; });
  bodyG.setAttribute('aSK', new THREE.InstancedBufferAttribute(sk, 2));
  for (const m of [bi, ri]) { m.castShadow = false; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); STATS.draws++; } STATS.tris += N * 22; ZM.farV = [bi, ri];
}
function zmVillage() {
  const B = new Builder(), rr = zmRng(5), far = [], H = new Map(), key = (i, j) => i * 100003 + j;
  const free = (x, z, r) => { const c = 20, i = Math.floor(x / c), j = Math.floor(z / c); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = H.get(key(i + a, j + b)); if (l) for (const q of l) if (Math.hypot(q[0] - x, q[1] - z) < r + q[2]) return false; } return true; };
  const take = (x, z, r) => { const k = key(Math.floor(x / 20), Math.floor(z / 20)); if (!H.has(k)) H.set(k, []); H.get(k).push([x, z, r]); };
  const river = ZM_VALLEYS[0].map(([E, N]) => zmScene(E, N)), dRiver = (x, z) => { let dm = 1e9; for (let k = 0; k < river.length - 1; k++) { const a = river[k], b = river[k + 1], vx = b[0] - a[0], vz = b[1] - a[1]; let t = clamp(((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz), 0, 1); dm = Math.min(dm, Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t)); } return dm; };
  const track = ZM.track.map(p => [p[0], p[2]]), dTrack = (x, z) => { let dm = 1e9; for (let k = 0; k < track.length - 1; k++) { const a = track[k], b = track[k + 1], vx = b[0] - a[0], vz = b[1] - a[1]; let t = clamp(((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz), 0, 1); dm = Math.min(dm, Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t)); } return dm; };
  take(0, 4, 16); take(ZM.church.x, ZM.church.z, 28);
  // hotels: big Belle Époque blocks by the station and the church; Riffelalp's on its terrace up the left-hand slope
  for (const [la, lo, w, d, h, rot] of [[46.0232, 7.7487, 58, 17, 19, 0.05], [46.0198, 7.7484, 46, 15, 16, -0.05], [46.0216, 7.7470, 26, 13, 15, 0.1], [46.0250, 7.7478, 34, 14, 14, 0.0], [46.0047, 7.7660, 62, 16, 15, 0.4], [46.0172, 7.7478, 30, 13, 14, 0.0]]) {
    const [x, z] = zmLL(la, lo), y = zmH(x, z) - 1.0, ry = (ZM.BEAR - 180) * DEG + PI / 2 + rot; far.push([x, y, z, ry, w, d, h, 1]); take(x, z, Math.max(w, d) / 2 + 4); }
  // near chalets (real geometry) round Ried, and granaries
  const near = [[-48, -22, 0.3], [-30, -46, 0.5], [16, -40, 0.1], [40, -18, -0.2], [62, -48, 0.25], [-70, -60, 0.6], [30, -80, 0.15], [-14, -95, 0.4], [78, -100, -0.1], [-60, 18, 0.2], [52, 22, -0.4], [95, -20, 0.1]];
  ZM.chimneys = [];
  for (const [x, z, r] of near) { const w = 9 + rr() * 3, d = 10 + rr() * 3, fl = 2 + Math.floor(rr() * 2); if (!free(x, z, Math.max(w, d) / 2 + 3)) continue; take(x, z, Math.max(w, d) / 2 + 3);
    const [gx, gz] = [zmH(x + 3, z) - zmH(x - 3, z), zmH(x, z + 3) - zmH(x, z - 3)], ry = Math.atan2(-gx, -gz) + r * 0.3; ZM.chimneys.push(zmHouse(B, x, z, ry, w, d, fl, rr)); }
  for (const [x, z, r] of [[-26, -14, 0.4], [28, -60, -0.3], [-44, -78, 0.1]]) { if (!free(x, z, 4)) continue; take(x, z, 4); zmStadel(B, x, z, r); }
  // the rest of the village: chalets on a jittered grid inside the zones, off the river and the railway, gables to the valley
  for (const [zx, zz, zr] of ZM.village.zones) { const n = Math.round(zr * zr / 330); for (let k = 0; k < n; k++) { const a = rr() * TAU, r = Math.sqrt(rr()) * zr * 0.95, x = zx + Math.cos(a) * r, z = zz + Math.sin(a) * r;
    if (zmPN(x / 140 + 3.1, z / 140) < -0.12 && rr() < 0.75) continue;   // clusters, with meadows between
    const w = 8 + rr() * 5, d = 9 + rr() * 5, rad = Math.max(w, d) / 2 + 2.5; if (Math.hypot(x, z) < 130 || dRiver(x, z) < 14 + rad || dTrack(x, z) < 8 + rad || !free(x, z, rad)) continue;
    const e = 4, gx = zmH(x + e, z) - zmH(x - e, z), gz = zmH(x, z + e) - zmH(x, z - e), sl = Math.hypot(gx, gz) / (2 * e); if (sl > 0.55) continue; take(x, z, rad);
    const ry = Math.atan2(-gx, -gz) + (rr() - 0.5) * 0.5, y = Math.min(zmH(x - w / 2, z), zmH(x + w / 2, z), zmH(x, z - d / 2), zmH(x, z + d / 2)) - 0.4; far.push([x, y, z, ry, w, d, w * (0.62 + rr() * 0.22), 0]); } }
  B.build(scene, 'zmVillage'); zmFarVillage(far); ZM.houseN = far.length;
  // the river through the village: a dark winter stream between snowy banks
  { const pts = river.filter(p => Math.hypot(p[0], p[1]) < 3200), g = new THREE.BufferGeometry(), P = [], I = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L * 4, nz = dx / L * 4, y = zmH(pts[i][0], pts[i][1]) + 0.15;
      P.push(pts[i][0] - nx, y, pts[i][1] - nz, pts[i][0] + nx, y, pts[i][1] + nz); if (i) { const k = i * 2; I.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, MATS.zmVWater); m.renderOrder = 1; scene.add(m); }
  // street lamps: warm halos along the lanes after dark
  ZM.lamps = []; for (let k = 0; k < 220; k++) { const z = ZM.village.zones[Math.floor(rr() * ZM.village.zones.length)], a = rr() * TAU, r = Math.sqrt(rr()) * z[2], x = z[0] + Math.cos(a) * r, zz = z[1] + Math.sin(a) * r; if (Math.hypot(x, zz) < 40) continue; halo(x, zmH(x, zz) + 4.2, zz, 2.4, [1, 0.76, 0.46], 2); }
}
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
function zmOutside() { zmVillagePlan(); zmRailPlan(); zmMask(); zmValleyMats(); zmTerrain(); zmTrees(); zmChurch(SB); zmVillage(); zmRail(); zmTorches(); }
