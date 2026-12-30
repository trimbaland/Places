// ===================== 73 LYNGEN: THE FJORD, THE ALPS, THE SHORE AND ITS BIRCHES (terrain, the water and its reflection capture, trees, far lights) =====================
// The land is one height function, lyH(x, z), in two frames: near the deck a hand-drawn shoreline (LY_SHORE, land on its right as you walk it
// from behind your left towards ahead on your right), further out the fjord's own frame: a runs north along the fjord (bearing 0), c runs east.
// Our east shore rises gently into birch woods and rounded hills; 5 km across the water the Lyngen Alps climb straight out of the fjord to jagged,
// glaciated crests of 1.3–1.9 km; to the north the fjord widens to the sea past Uløya and the peninsula's tip.
const LY_SHORE = [[-130, 128], [-46, 40], [-14.5, 10], [-8.8, 1], [-7.2, -6], [-3.2, -11.2], [4, -13.6], [12, -15.2], [22, -22], [40, -40], [80, -110], [160, -280], [240, -470]];
const LY_VALLEYS = [[3600, 950, 650], [9800, 1100, 720], [-4200, 900, 600], [16500, 1300, 560]];
const LY_ISLES = [[24500, -1200, 5200, 1050], [31500, -14500, 6200, 1150], [43000, -9000, 9000, 880], [47000, -3500, 2600, 620], [21000, 5800, 3000, 640]];
function lyHash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function lyN2(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = lyHash(ix, iy), b = lyHash(ix + 1, iy), c = lyHash(ix, iy + 1), d = lyHash(ix + 1, iy + 1); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; }
function lyFbm(x, y, o) { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < (o || 4); i++) { s += a * lyN2(x * f + i * 17.3, y * f - i * 9.1); n += a; a *= 0.5; f *= 2.03; } return s / n; }
// ridged noise: sharp crests where the noise crosses its middle (mountain ridges and arêtes)
function lyRidge(x, y, o) { let s = 0, a = 0.5, f = 1, n = 0, w = 1; for (let i = 0; i < (o || 4); i++) { let r = 1 - Math.abs(2 * lyN2(x * f + i * 31.7, y * f + i * 5.3) - 1); r = r * r * w; w = clamp(r * 1.6, 0, 1); s += a * r; n += a; a *= 0.5; f *= 2.1; } return s / n; }
function lyFjordAC(x, z) { return [0.342 * x - 0.94 * z, 0.94 * x + 0.342 * z]; }
function lyCE(a) { return 110 * Math.tanh(a / 600) - 8 + 160 * Math.sin(a / 2300) * sstep(500, 1500, Math.abs(a)) + 90 * Math.sin(a / 870 + 2) * sstep(800, 2000, Math.abs(a)); }
function lyCW(a) { return lyCE(a) - (5100 + 500 * Math.sin(a / 4300 + 0.7) + 0.3 * Math.max(0, a - 7000)); }
function lyShoreLocal(x, z) { const P = LY_SHORE; let best = 1e9, sg = 1;
  for (let i = 0; i < P.length - 1; i++) { const ax = P[i][0], az = P[i][1], dx = P[i + 1][0] - ax, dz = P[i + 1][1] - az, L2 = dx * dx + dz * dz, t = clamp(((x - ax) * dx + (z - az) * dz) / L2, 0, 1), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(x - px, z - pz);
    if (d < best) { best = d; sg = ((x - ax) * -dz + (z - az) * dx) >= 0 ? 1 : -1; } }
  return best * sg; }
// signed distance to our (east) shore, + on land
function lySE(x, z, a, c) { const r = Math.hypot(x, z), far = c - lyCE(a); if (r > 520) return far; const loc = lyShoreLocal(x, z); return r < 250 ? loc : lerp(loc, far, sstep(250, 520, r)); }
function lyH(x, z) {
  const [a, c] = lyFjordAC(x, z), sE = lySE(x, z, a, c), sW = lyCW(a) - c, W = LY.WL; let h;
  const r = Math.hypot(x, z);
  if (sE > 0) {
    h = W - 0.4 + 2.25 * (1 - Math.exp(-sE / 4)) + 0.045 * Math.max(0, sE - 12) - 0.03 * Math.max(0, sE - 900);
    if (sE > 450) h += 700 * sstep(450, 3600, sE) * (0.7 + 0.3 * lyFbm(a / 2500, 3.3, 3)); if (sE > 1500) h += 280 * lyRidge(x / 1800, z / 1800, 4) * sstep(1500, 4200, sE);
    if (sE > 1.5 && sE < 18) h += 0.55 * (lyRidge(x / 3.1, z / 3.1, 2) - 0.45) * sstep(1.5, 5, sE) * (1 - sstep(10, 18, sE));
    if (sE > 5 && r < 700) h += 0.8 * lyFbm(x / 7, z / 7, 3) * sstep(5, 16, sE); if (sE > 18 && r < 4000) h += 5 * lyFbm(x / 45, z / 45, 3) * sstep(18, 80, sE); if (sE > 150) h += 34 * lyFbm(x / 300, z / 300, 3) * sstep(150, 700, sE);
  } else if (sW > 0) {
    const crest = 1250 + 380 * lyRidge(a / 2600 + 4.1, 1.3, 3) + 240 * lyRidge(a / 1100, 7.1, 3);
    h = W - 0.4 + 22.4 * sstep(0, 160, sW) + crest * Math.pow(sstep(120, 2600, sW), 0.85); if (sW > 500) h += 340 * lyRidge(x / 1400, z / 1400, 5) * sstep(500, 2200, sW); if (sW > 300 && r < 26000) h += 130 * lyRidge(x / 520, z / 520, 4) * sstep(300, 1500, sW);
    for (const [av, w, d] of LY_VALLEYS) h -= d * Math.exp(-(((a - av) / w) ** 2)) * sstep(200, 1200, sW) * (1 - sstep(4000, 7500, sW));
    h -= (h - W) * 0.6 * sstep(5500, 10000, sW); h = W - 0.4 + (h - W + 0.4) * (1 - sstep(26000, 31000, a));
  } else h = W - 0.4 - Math.min(-sE, -sW, 800) * 0.25;
  for (const [ia, ic, R, H] of LY_ISLES) { const d = Math.hypot(a - ia, c - ic) / R; if (d < 1.15) h = Math.max(h, W - 30 + (H + 30) * Math.pow(Math.max(0, 1 - d * d), 1.4) * (0.72 + 0.28 * lyRidge(a / 1300, c / 1300, 3))); }
  // under the deck and the cabin the rock stays below the boards, rising again outside them
  const ox = Math.max(-4.75 - x, x - 4.95, 0), oz = Math.max(-2.8 - z, z - 9.7, 0), od = Math.hypot(ox, oz); h = Math.min(h, -0.34 + od * 0.55);
  return h;
}
// ---------- the terrain material: snow on everything gentle enough to hold it, dark gabbro on the crags, birch woods low down, wrack and wet rock at the tideline ----------
const LY_SNOISE = `
vec3 lyP(vec3 x){ return mod(((x * 34.0) + 1.0) * x, 289.0); }
float lsn(vec2 v){ const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy)); vec2 x0 = v - i + dot(i, C.xx); vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.0);
  vec3 p = lyP(lyP(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0); m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0; vec3 h = abs(x) - 0.5; vec3 ox = floor(x + 0.5); vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g; g.x = a0.x * x0.x + h.x * x0.y; g.yz = a0.yz * x12.xz + h.yz * x12.yw; return 130.0 * dot(m, g); }
vec3 lyTri(sampler2D t, vec3 p, vec3 b, float s){ return pow(max(texture2D(t, p.zy * s).rgb * b.x + texture2D(t, p.xz * s).rgb * b.y + texture2D(t, p.xy * s).rgb * b.z, vec3(0.0)), vec3(2.2)); }
float lyTN(vec3 p, vec3 b, float f){ return lsn(p.zy * f) * b.x + lsn(p.xz * f + 17.3) * b.y + lsn(p.xy * f + 41.7) * b.z; }
float lyTV(vec3 p, vec3 b, float f){ return vn(p.zy * f) * b.x + vn(p.xz * f + 17.3) * b.y + vn(p.xy * f + 41.7) * b.z; }
`;
function lyLandMat() {
  const t = k => TEX[k] ? TEX[k].map : null;
  const U = { tSnow: { value: t('lySnowT') }, tGab: { value: t('lyGabbroT') }, tWr: { value: t('lyWrackT') }, tGr: { value: t('lyGraniteT') }, uHas: { value: TEX.lyGabbroT ? 1 : 0 }, uWL: { value: LY.WL } };
  LY.landU = U;
  return stdMat('lyLand', { color: 0xffffff, roughness: 0.82, tile: 1, vertexColors: true, envMapIntensity: 0.12 }, { key: 'lyland', noWet: true, extraUniforms: U,
    fragPars: GLSL_NOISE + 'uniform sampler2D tSnow, tGab, tWr, tGr; uniform float uHas, uWL;\n' + LY_SNOISE,
    mapFrag: `#include <map_fragment>
{ vec3 wn = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz); vec3 p = vWPos; float hy = p.y - uWL; float dist = length(vViewPosition);
  vec3 tb = pow(abs(wn), vec3(4.0)); tb /= (tb.x + tb.y + tb.z); float n1 = lyTV(p, tb, 0.004), n2 = lyTV(p + 7.0, tb, 0.05), n3 = n2; if (uLite < 0.5) n3 = lyTV(p + 3.0, tb, 0.6);
  float near = 1.0 - smoothstep(30.0, 140.0, dist);
  // rock: dark gabbro on the mountains (two scales), grey lichen-spotted granite on our own shore
  vec3 gab = vec3(0.08, 0.085, 0.09); if (uHas > 0.5) { if (uLite > 0.5) gab = lyTri(tGab, p, tb, 1.0 / 110.0); else gab = mix(lyTri(tGab, p, tb, 1.0 / 70.0), lyTri(tGab, p + 31.0, tb, 1.0 / 260.0), 0.5); }   // v84: one gabbro scale in the headset
  vec3 gr = uHas > 0.5 ? lyTri(tGr, p, tb, 1.0 / 2.6) * 0.8 : vec3(0.2, 0.2, 0.19); vec3 rock = mix(gab, gr, near) * (0.85 + 0.3 * n2);
  // snow: holds wherever the slope lets it, a ragged edge against the rock, wind-scoured on the steepest ground
  float hold = smoothstep(0.52, 0.74, wn.y + (n2 - 0.5) * 0.22 + (n1 - 0.5) * 0.12);
  vec3 sn = vec3(0.86, 0.9, 0.97) * (0.93 + 0.1 * n2); if (uHas > 0.5) sn *= mix(vec3(1.0), lyTri(tSnow, p, tb, 1.0 / 1.7) * 1.18, near * 0.8);
  sn *= 1.0 - 0.1 * (1.0 - smoothstep(0.6, 0.85, wn.y));
  // birch woods on the lower slopes: grey-brown trunks and twigs speckling the snow, thinning out towards the treeline
  float wood = smoothstep(3.0, 30.0, hy) * (1.0 - smoothstep(330.0, 470.0, hy + (n1 - 0.5) * 120.0)) * smoothstep(0.72, 0.86, wn.y) * smoothstep(220.0, 420.0, dist);
  float dens = wood * smoothstep(0.3, 0.6, n1 * 0.6 + n2 * 0.4); sn = mix(sn, vec3(0.2, 0.18, 0.17), dens * 0.5);
  vec3 col = mix(rock, sn, hold);
  // the tideline: wrack and ice on the rocks, then a band of wet bare rock the tide keeps clear of snow
  vec3 wr = vec3(0.1, 0.09, 0.05); if (uHas > 0.5) { if (uLite > 0.5) wr = pow(texture2D(tWr, p.xz / 1.6).rgb, vec3(2.2)); else wr = lyTri(tWr, p, tb, 1.0 / 1.6); } float tl = 1.0 - smoothstep(0.35, 0.75, hy + (n3 - 0.5) * 0.3);
  float bare = 1.0 - smoothstep(0.9, 1.5, hy + (n3 - 0.5) * 0.5 + (n2 - 0.5) * 0.4); col = mix(col, gr * 0.55, bare * (1.0 - tl)); col = mix(col, wr * 0.9, tl);
  diffuseColor.rgb = col; }`,
    afterNormal: `{ vec3 vp = -vViewPosition; float d = length(vp); float fd = clamp(d / 160.0, 0.0, 1.0); vec3 wn2 = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz);
  vec3 tb2 = pow(abs(wn2), vec3(4.0)); tb2 /= (tb2.x + tb2.y + tb2.z); float px = length(fwidth(vWPos)); float rocky = 1.0 - smoothstep(0.6, 0.8, wn2.y);
  float h = lyTN(vWPos, tb2, 0.012) * 6.0 * (1.0 - smoothstep(4.0, 14.0, px)) * (0.3 + 0.7 * rocky) + lyTN(vWPos + 7.0, tb2, 0.13) * 0.7 * (1.0 - smoothstep(0.6, 2.2, px)) * (0.25 + 0.75 * rocky) ; if (uLite < 0.5 && px < 0.2 && fd < 1.0) h += lyTN(vWPos + 13.0, tb2, 1.6) * 0.06 * (1.0 - fd) * (1.0 - smoothstep(0.05, 0.2, px));
  vec3 dpx = dFdx(vp), dpy = dFdy(vp); float hx = dFdx(h), hyy = dFdy(h); vec3 bn1 = cross(dpy, normal), bn2 = cross(normal, dpx); float bdet = dot(dpx, bn1); vec3 bgr = sign(bdet) * (hx * bn1 + hyy * bn2); normal = normalize(abs(bdet) * normal - bgr * 1.2 / (1.0 + d * 0.004) * (1.0 - smoothstep(4000.0, 12000.0, d))); }` }); }
// ---------- the ground: one polar grid round the deck, fine underfoot and coarser far away ----------
function buildLyTerrain() {
  const NA = 360, rs = [1.0]; while (rs[rs.length - 1] < 62000) { const r = rs[rs.length - 1]; rs.push(r + Math.max(0.35, r * 0.03)); }
  const NR = rs.length, N = NR * NA, pos = new Float32Array(N * 3), hh = new Float32Array(N), idx = [], W = LY.WL;
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = i / NA * TAU, x = Math.sin(a) * rs[j], z = -Math.cos(a) * rs[j], k = j * NA + i, h = lyH(x, z); hh[k] = h; pos[k * 3] = x; pos[k * 3 + 1] = h - (x * x + z * z) / 12.74e6; pos[k * 3 + 2] = z; }
  for (let j = 0; j < NR - 1; j++) for (let i = 0; i < NA; i++) { const i2 = (i + 1) % NA, a = j * NA + i, b = j * NA + i2, c = (j + 1) * NA + i, d = (j + 1) * NA + i2; if (Math.max(hh[a], hh[b], hh[c], hh[d]) < W - 6) continue; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  { const nn = g.attributes.normal; let up = 0; for (let k = 0; k < N; k += 97) up += nn.getY(k); if (up < 0) { const ia = g.index.array; for (let k = 0; k < ia.length; k += 3) { const t = ia[k + 1]; ia[k + 1] = ia[k + 2]; ia[k + 2] = t; } g.index.needsUpdate = true; g.computeVertexNormals(); } }
  { const cl = new Float32Array(N * 3); for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const k = j * NA + i, jm = Math.max(0, j - 1), jp = Math.min(NR - 1, j + 1), im = (i + NA - 1) % NA, ip = (i + 1) % NA;
      const lap = (hh[jm * NA + i] + hh[jp * NA + i] + hh[j * NA + im] + hh[j * NA + ip]) / 4 - hh[k], sc = Math.max(0.6, rs[j] * 0.03), ao = clamp(1 - lap / (sc * 2.4), 0.62, 1.1); cl[k * 3] = ao; cl[k * 3 + 1] = ao; cl[k * 3 + 2] = ao; }
    g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); }
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(N * 2), 2));
  const m = new THREE.Mesh(g, lyLandMat()); m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; m.userData.cutPad = 1; scene.add(m); LY.land = m;
}
// ---------- the fjord: still, dark water mirroring the mountains, the sky and the aurora from a capture taken just above it ----------
// The capture (LY.refl) is a cube taken from a point over the water in front of the deck, of the far scene only (land, trees, far lights, the
// sky and the aurora), with tone mapping off into a half-float target. It renders one face per frame, so the aurora's reflection keeps moving.
function lyReflInit() {
  const hf = renderer.capabilities.isWebGL2 || renderer.extensions.has('OES_texture_half_float'), cb = renderer.extensions.has('EXT_color_buffer_half_float') || renderer.extensions.has('EXT_color_buffer_float');
  const rt = new THREE.WebGLCubeRenderTarget(256, { format: THREE.RGBAFormat, type: hf && cb ? THREE.HalfFloatType : THREE.UnsignedByteType, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: true });
  const cam = new THREE.CubeCamera(0.5, 140000, rt); cam.position.set(-2.0, LY.WL + 0.9, -17); scene.add(cam); LY.refl = { rt, cam, face: 0, inc: new Set() };
}
function lyReflFace(i) { const R = LY.refl; if (!R) return; const prev = renderer.getRenderTarget(), sa = renderer.shadowMap.autoUpdate, nu = renderer.shadowMap.needsUpdate, tm = renderer.toneMapping, hid = [];
  // hide everything near (lights stay: a change in the number of visible lights would recompile every lit shader)
  for (const o of scene.children) if (o.visible && !o.isLight && !R.inc.has(o) && o !== R.cam && o !== sunLight.target) { o.visible = false; hid.push(o); }
  try { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; renderer.toneMapping = THREE.NoToneMapping; R.cam.updateMatrixWorld(true); renderer.setRenderTarget(R.rt, i); renderer.render(scene, R.cam.children[i]); }
  finally { renderer.setRenderTarget(prev); renderer.shadowMap.autoUpdate = sa; renderer.shadowMap.needsUpdate = nu; renderer.toneMapping = tm; hid.forEach(o => o.visible = true); } }
function lyReflAll() { for (let i = 0; i < 6; i++) lyReflFace(i); }
function lyReflStep() { const R = LY.refl; if (!R) return; lyReflFace(R.face); R.face = (R.face + 1) % 6; }
const LY_SEA_FRAG = `uniform float uSoft;

uniform float uTime; uniform vec3 uHazeCol, uAmbCol; uniform float uHazeDen; uniform sampler2D tN, tCoast; uniform samplerCube tRefl; uniform float uHasR; uniform vec4 uCoastR; uniform float uGust; uniform vec3 uWarm; uniform vec3 uWarmP;
varying vec3 vW;
void main(){
  vec2 p = vW.xz; float t = uTime; vec3 V = vW - cameraPosition; float dist = length(V); V /= dist;
  vec2 cu = (p - uCoastR.xy) / uCoastR.zw; float inR = step(0.0, cu.x) * step(cu.x, 1.0) * step(0.0, cu.y) * step(cu.y, 1.0); vec4 co = texture2D(tCoast, clamp(cu, vec2(0.001), vec2(0.999))); float dSh = mix(60.0, co.r * 60.0, inR);
  float fw = length(fwidth(p)) * uSoft; float det = 1.0 / (1.0 + dist * 0.004) * (1.0 - smoothstep(0.4, 2.0, fw)), det2 = 1.0 / (1.0 + dist * 0.01) * (1.0 - smoothstep(0.08, 0.5, fw));
  // a calm fjord: long low swell, fine ripples, and darker cat's-paws where the breeze touches the water
  float paw = smoothstep(0.45, 0.8, vn(p * 0.0045 + vec2(t * 0.012, -t * 0.008)) * 0.7 + vn(p * 0.017 - t * 0.02) * 0.3) * (0.5 + 0.8 * uGust);
  vec3 n1 = texture2D(tN, p / 19.0 + vec2(t * 0.012, -t * 0.017)).xzy * 2.0 - 1.0; vec3 n2 = texture2D(tN, p / 5.7 - vec2(t * 0.025, t * 0.03)).xzy * 2.0 - 1.0; vec3 n3 = texture2D(tN, p / 1.9 + vec2(t * 0.05, -t * 0.06)).xzy * 2.0 - 1.0; vec3 n4 = texture2D(tN, p / 83.0 - vec2(t * 0.004, t * 0.006)).xzy * 2.0 - 1.0;
  float amp = 0.45 + 1.1 * paw; vec3 N = normalize(vec3(0.0, 1.0, 0.0) + vec3(n4.x, 0.0, n4.z) * 0.05 + vec3(n1.x + n2.x * det, 0.0, n1.z + n2.z * det) * 0.06 * amp * (0.4 + 0.6 * det) + vec3(n3.x, 0.0, n3.z) * 0.05 * amp * det2);
  vec3 R = reflect(V, N); R.y = abs(R.y) + 0.002; R = normalize(R);
  float cosI = max(dot(-V, N), 0.0); float F = (0.02 + 0.98 * pow(1.0 - cosI, 5.0)) * 0.92;
  vec3 refl = uHasR > 0.5 ? textureCube(tRefl, R).rgb : uAmbCol * 0.6;
  // the cabin's warm windows and the lanterns as a broken glimmer on the water in front of the deck
  vec3 Lw = uWarmP - vW; float dw = length(Lw); Lw /= dw; float gw = pow(max(dot(R, Lw), 0.0), 60.0) * 3.0 * smoothstep(0.5, 0.75, vn(p * 3.1 + t * 0.4) * 0.6 + vn(p * 7.3 - t * 0.6) * 0.4);
  refl += uWarm * gw / (1.0 + dw * dw * 0.004);
  vec3 body = vec3(0.004, 0.012, 0.014) * (uAmbCol * 6.0 + vec3(0.002)); body = mix(body * 2.2 * vec3(0.8, 1.1, 1.0), body, smoothstep(0.0, 6.0, dSh));
  vec3 c = refl * F + body * (1.0 - F);
  // a rim of slush and thin ice where the water meets the rocks
  float ice = (1.0 - smoothstep(0.15, 0.9 + vn(p * 0.6) * 0.8, dSh)) * inR * smoothstep(0.3, 0.6, vn(p * 2.2) * 0.6 + vn(p * 6.0) * 0.4);
  c = mix(c, vec3(0.75, 0.8, 0.86) * (uAmbCol * 1.6 + vec3(0.003)), ice * 0.85);
  float hf = 1.0 - exp(-dist * uHazeDen); c = mix(c, uHazeCol, hf * 0.6);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  gl_FragColor.rgb = ditherOut(gl_FragColor.rgb);
}`;
function buildLyCoastTex() { const NX = 256, NZ = 256, R = LY.coastRect = [-160, -260, 320, 320], a = new Uint8Array(NX * NZ * 4);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = R[0] + (i + 0.5) / NX * R[2], z = R[1] + (j + 0.5) / NZ * R[3], [aa, c] = lyFjordAC(x, z), d = Math.max(0, -lySE(x, z, aa, c)), k = (j * NX + i) * 4;
    a[k] = Math.round(clamp(d / 60, 0, 1) * 255); a[k + 1] = 0; a[k + 2] = 0; a[k + 3] = 255; }
  const t = new THREE.DataTexture(a, NX, NZ, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; LY.coastTex = t; }
function buildLySea() {
  buildLyCoastTex(); lyReflInit(); const NA = 240, rs = [0]; let r = 4, s = 0.8; while (r < 70000) { rs.push(r); s *= 1.05; r += s; } rs.push(70000);
  const pos = [], idx = []; for (let j = 0; j < rs.length; j++) for (let i = 0; i <= NA; i++) { const a = i / NA * TAU; pos.push(Math.sin(a) * rs[j] - 2, 0, -Math.cos(a) * rs[j] - 17); }
  for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  LY.seaU = Object.assign({}, SHU, { tN: { value: TEX.waterN }, tCoast: { value: LY.coastTex }, uCoastR: { value: new THREE.Vector4(...LY.coastRect) }, tRefl: { value: LY.refl.rt.texture }, uHasR: { value: 1 }, uGust: LY.u.uGust, uSeaY: { value: LY.WL },
    uWarm: { value: new THREE.Color(0, 0, 0) }, uWarmP: { value: new THREE.Vector3(0, 2, 2.6) } });
  const mat = new THREE.ShaderMaterial({ uniforms: LY.seaU,
    vertexShader: 'uniform float uSeaY; varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); float d2 = dot(wp.xz, wp.xz); wp.y = uSeaY - d2 / 12.74e6; vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: GLSL_NOISE + GLSL_DITHER + LY_SEA_FRAG, extensions: { derivatives: true } });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 0.55; m.userData.cutSea = LY.WL; scene.add(m); LY.sea = m;
  LY.tubU.tRefl.value = LY.refl.rt.texture; LY.tubU.uHasR.value = 1;
}
// ---------- birches and a few spruces: upright cut-out cards that turn about their own trunk to face you ----------
function lyCardMesh(list, img, key) {
  const N = list.length; if (!N || !img) return null;
  const tex = alphaMipTex(img, 0.4), g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.02, roughness: 0.95, metalness: 0, envMapIntensity: 0.1 }); m.alphaToCoverage = true; m.name = 'lyCard_' + key; m.extensions = { derivatives: true };
  patchStd(m, { key, noWet: true, vertPars: 'attribute float aAsp;\n',
    vertMain: '{ vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 tc = cameraPosition - ip; float a = atan(tc.x, tc.z); float x = transformed.x * aAsp; transformed = vec3(x * cos(a), transformed.y, -x * sin(a)); }',
    mapFrag: 'vec4 texelColor = mapTexelToLinear(texture2D(map, vUv)); texelColor.a = clamp((texelColor.a - 0.4) / max(fwidth(texelColor.a), 1e-4) + 0.5, 0.0, 1.0); diffuseColor *= texelColor;',
    afterProject: 'vNormal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);' });
  const im = new THREE.InstancedMesh(g, m, N), aa = new Float32Array(N), d = new THREE.Object3D(), ta = img.width / img.height;
  list.forEach((c, i) => { d.position.set(c[0], c[1], c[2]); d.rotation.set(0, 0, 0); d.scale.setScalar(c[3]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); aa[i] = ta * (c[4] || 1);
    im.setColorAt(i, new THREE.Color().setScalar(rnd(0.84, 1.04)).multiply(new THREE.Color(1, rnd(0.97, 1.02), rnd(0.95, 1.02)))); });
  g.setAttribute('aAsp', new THREE.InstancedBufferAttribute(aa, 1)); im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; scene.add(im); STATS.draws++; STATS.tris += N * 2; return im;
}
function buildLyTrees() {
  const L = { b1: [], b2: [], sp: [] }, H = new Map(), MIN = 2.6, key = (i, j) => i * 100003 + j;
  const free = (x, z) => { const i = Math.floor(x / MIN), j = Math.floor(z / MIN); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = H.get(key(i + a, j + b)); if (l) for (const q of l) if (Math.hypot(q[0] - x, q[1] - z) < MIN) return false; } return true; };
  const take = (x, z) => { const k = key(Math.floor(x / MIN), Math.floor(z / MIN)); if (!H.has(k)) H.set(k, []); H.get(k).push([x, z]); };
  const clearOf = (x, z) => !(x > -5.6 && x < 5.8 && z > -3.6 && z < 10.4) && !(x > -4.4 && x < -1.8 && z > -6.5 && z < -2.4);
  const open = (x, z) => z < 2 && Math.hypot(x, z) < 34 && Math.abs(Math.atan2(x - 0.2, -(z + 0.3))) < 1.05;
  const put = (x, z, kind, hgt, hand) => { if (!free(x, z) || !clearOf(x, z) || (!hand && open(x, z))) return false; const [a, c] = lyFjordAC(x, z), sE = lySE(x, z, a, c); if (sE < 2.5) return false; take(x, z); L[kind].push([x, lyH(x, z) - 0.15, z, hgt]); return true; };
  // a few close to the deck, placed by hand: they frame the view and catch the stove's light
  for (const [x, z, k, h] of [[-4.6, -0.6, 'b1', 9.5], [-6.2, 3.4, 'b2', 10.5], [8.8, 0.6, 'b1', 8.6], [7.6, 3.4, 'b2', 11], [-6.4, 9.6, 'b1', 9], [5.4, 11.8, 'b2', 10], [11.5, -4.5, 'sp', 5.2], [-8.2, 6.8, 'sp', 4.6]]) put(x, z, k, h, true);
  // the birch wood: thicker behind the cabin and along the shore ahead on the right, thinning towards the water
  for (let n = 0; n < 5200; n++) { const ang = rnd(0, TAU), r = 6 + Math.pow(rnd(), 1.7) * 520, x = Math.sin(ang) * r, z = -Math.cos(ang) * r, [a, c] = lyFjordAC(x, z), sE = lySE(x, z, a, c);
    if (sE < 4) continue; const dens = sstep(4, 22, sE) * (0.35 + 0.65 * lyFbm(x / 40, z / 40, 3)) * (r < 25 ? 0.5 : 1); if (rnd() > dens * 0.9) continue;
    const k = rnd(); put(x, z, k < 0.08 ? 'sp' : k < 0.55 ? 'b1' : 'b2', k < 0.08 ? rnd(3.5, 7.5) : rnd(7, 13)); }
  LY.trees = [lyCardMesh(L.b1, PH_IMG.birch1, 'lyb1'), lyCardMesh(L.b2, PH_IMG.birch2, 'lyb2'), lyCardMesh(L.sp, PH_IMG.spruce, 'lysp')].filter(Boolean);
  LY.treeN = L.b1.length + L.b2.length + L.sp.length;
}
// ---------- boulders on the knoll and along the shore: lumpy granite with caps of snow ----------
function buildLyRocks() {
  const B = new Builder(), Mat = stdMat('lyBoulder', { color: 0xffffff, roughness: 0.85, tile: 1, map: TEX.lyGraniteT ? TEX.lyGraniteT.map : null, normalMap: TEX.lyGraniteT ? TEX.lyGraniteT.normal : null, envMapIntensity: 0.1 }, { key: 'lyrock', noWet: true, fragPars: GLSL_NOISE,
    mapFrag: '#include <map_fragment>\n{ vec3 wn = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz); float cap = smoothstep(0.42, 0.7, wn.y + (vn(vWPos.xz * 3.0) - 0.5) * 0.3); diffuseColor.rgb = mix(diffuseColor.rgb * 0.8, vec3(0.88, 0.92, 0.98), cap); }' });
  const rock = (x, z, r, sy, seed) => { const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i), n = 1 + 0.22 * Math.sin(vx * 2.3 + seed) * Math.cos(vz * 2.9 + seed * 1.3) + 0.1 * Math.sin((vx + vy) * 5.1 + seed * 2.1);
      p.setXYZ(i, vx * r * n, vy * r * sy * n, vz * r * n * 0.9); } g.computeVertexNormals(); const uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / 1.6, p.getY(i) / 1.6);
    B.add(g, Mat, mtx(x, lyH(x, z) - r * sy * 0.35, z, 0, seed, 0)); };
  const near = [[-5.4, -4.2, 0.9, 0.55], [-6.5, -2.4, 0.55, 0.6], [-1.2, -6.4, 0.7, 0.5], [2.6, -6.8, 1.1, 0.5], [5.5, -6.0, 0.6, 0.6], [-4.0, -8.6, 0.8, 0.45], [7.5, -9.6, 1.3, 0.45], [9.8, -4.4, 0.7, 0.6], [-8.5, -1.0, 1.0, 0.5], [0.8, -9.8, 0.5, 0.55], [-3.6, -10.2, 0.6, 0.5], [11.6, -12.0, 0.9, 0.5]];
  near.forEach(([x, z, r, sy], i) => rock(x, z, r, sy, i * 1.9));
  for (let n = 0; n < 160; n++) { const ang = rnd(0, TAU), rr = rnd(12, 140), x = Math.sin(ang) * rr, z = -Math.cos(ang) * rr, [a, c] = lyFjordAC(x, z), sE = lySE(x, z, a, c); if (sE < -0.5 || sE > 30 || (x > -5.6 && x < 5.8 && z > -3.6 && z < 10.4)) continue; rock(x, z, rnd(0.3, 1.2), rnd(0.4, 0.65), n * 0.77); }
  const G = new THREE.Group(); B.build(G, 'lyRocks'); scene.add(G); LY.rocks = G;
}
// ---------- the far shores: a strip of snowy birch wood along the waterline, red houses along our shore, lights across the fjord ----------
function buildLyFar() {
  // the wood along the far shores' waterline: a ribbon of Ollie's far-shore photo, ragged along its top
  { const T = TEX.lyShoreFT; if (T) { const m = new THREE.MeshStandardMaterial({ map: T.map, roughness: 0.95, metalness: 0, alphaTest: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.05 }); m.name = 'lyShoreF'; m.userData.tile = 1; m.userData.cast = false; m.extensions = { derivatives: true };
      patchStd(m, { key: 'lyshf', noWet: true, fragPars: GLSL_NOISE, mapFrag: 'vec4 texelColor = mapTexelToLinear(texture2D(map, vUv)); float top = 0.72 + 0.2 * vn(vec2(vUv.x * 9.0, 1.0)) + 0.08 * vn(vec2(vUv.x * 37.0, 3.0)); texelColor.a = step(vUv.y, top); diffuseColor *= texelColor;' });
      const strips = [], add = (pts, h) => { const pos = [], uv = [], idx = []; let L = 0; pts.forEach((p, i) => { if (i) L += Math.hypot(p[0] - pts[i - 1][0], p[2] - pts[i - 1][2]); pos.push(p[0], p[1] - 2, p[2], p[0], p[1] + h, p[2]); uv.push(L / (h * 3.7), 0, L / (h * 3.7), 1); if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k, k + 1, k - 1); } });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); strips.push(g); };
      const pt = (a, c) => { const x = 0.342 * a + 0.94 * c, z = -0.94 * a + 0.342 * c; return [x, lyH(x, z), z]; };
      { const P = []; for (let a = -9000; a <= 25500; a += 120) P.push(pt(a, lyCW(a) - 70)); add(P, 22); }
      { const P = []; for (let a = 700; a <= 16000; a += 90) P.push(pt(a, lyCE(a) + 45)); add(P, 16); }
      const mesh = new THREE.Mesh(mergeGeos(strips), m); mesh.frustumCulled = false; scene.add(mesh); LY.shoreF = mesh; } }
  // red houses along our shore ahead on the right, their windows lit at night
  { const im = PH_IMG.house; if (im) { const t = alphaMipTex(im, 0.45); LY.houseU = { uLit: { value: 0 } };
      const m = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.02, roughness: 0.9, metalness: 0, envMapIntensity: 0.1 }); m.alphaToCoverage = true; m.name = 'lyHouse'; m.extensions = { derivatives: true };
      patchStd(m, { key: 'lyhouse', noWet: true, extraUniforms: LY.houseU, fragPars: 'uniform float uLit;\n', vertPars: 'attribute float aAsp;\n',
        vertMain: '{ vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 tc = cameraPosition - ip; float a = atan(tc.x, tc.z); float x = transformed.x * aAsp; transformed = vec3(x * cos(a), transformed.y, -x * sin(a)); }',
        mapFrag: 'vec4 texelColor = mapTexelToLinear(texture2D(map, vUv)); texelColor.a = clamp((texelColor.a - 0.45) / max(fwidth(texelColor.a), 1e-4) + 0.5, 0.0, 1.0); diffuseColor *= texelColor;',
        afterEmissive: '{ vec3 tc = diffuseColor.rgb / max(diffuse, vec3(0.01)); float win = smoothstep(0.35, 0.6, tc.r) * smoothstep(0.2, 0.42, tc.g) * (1.0 - smoothstep(0.25, 0.5, tc.b)) * step(tc.b * 1.6, tc.g); totalEmissiveRadiance += vec3(1.0, 0.68, 0.3) * win * uLit * 2.2; }' });
      const spots = [[260, 34], [420, 52], [470, 38], [690, 60], [980, 44], [1350, 70], [1700, 40], [2300, 85]], N = spots.length, im2 = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), m, N), aa = new Float32Array(N), d = new THREE.Object3D();
      spots.forEach(([a, off], i) => { const c = lyCE(a) + off, x = 0.342 * a + 0.94 * c, z = -0.94 * a + 0.342 * c; d.position.set(x, lyH(x, z) - 0.3, z); d.scale.setScalar(7.5 + (i % 3)); d.updateMatrix(); im2.setMatrixAt(i, d.matrix); aa[i] = im.width / im.height; im2.setColorAt(i, new THREE.Color(1, 1, 1)); });
      im2.geometry.setAttribute('aAsp', new THREE.InstancedBufferAttribute(aa, 1)); im2.frustumCulled = false; scene.add(im2); LY.houses = im2; } }
  // lights: farms and villages along the far shore's road, a few on ours further north, one or two out on the islands
  { const P = [], S = [], pt = (a, c, y) => { const x = 0.342 * a + 0.94 * c, z = -0.94 * a + 0.342 * c; P.push(x, lyH(x, z) + (y || 4), z); S.push(Math.pow(rnd(), 2) * 0.9 + 0.25); };
    const vil = [[-5200, 6, 260], [-1800, 3, 180], [1200, 4, 220], [6200, 8, 400], [11800, 4, 200], [15200, 3, 160], [21000, 3, 220]];
    for (const [a0, n, sp] of vil) for (let i = 0; i < n; i++) { const a = a0 + rnd(-sp, sp); pt(a, lyCW(a) - rnd(40, 220)); }
    for (let i = 0; i < 12; i++) { const a = rnd(-8000, 24000); pt(a, lyCW(a) - rnd(30, 400), rnd(4, 60)); }
    for (const [a0, n] of [[3400, 4], [5600, 3], [8800, 5], [12500, 3]]) for (let i = 0; i < n; i++) { const a = a0 + rnd(-200, 200); pt(a, lyCE(a) + rnd(40, 160)); }
    pt(24500 - 3800, -1200 + 1500, 8); pt(24500 - 4200, -1200 - 900, 8); pt(31500 + 4200, -14500 + 5200, 8);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 1));
    LY.farU = { uOn: { value: 0 }, uPx: { value: 1 } };
    const m = new THREE.ShaderMaterial({ uniforms: LY.farU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float aS; uniform float uOn; uniform float uPx; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; float d = -mv.z; gl_PointSize = clamp(uPx * (1.6 + aS) * (1.0 + 600.0 / d), 1.5, 7.0); vA = uOn * aS * 0.35 * (0.5 + 0.5 * exp(-d / 9000.0)); }',
      fragmentShader: 'varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; if (r > 1.0) discard; float a = exp(-r * r * 9.0) * 1.4 + exp(-r * r * 2.5) * 0.15; gl_FragColor = vec4(vec3(1.0, 0.72, 0.4) * a * vA, 1.0); }' });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 3; scene.add(pts); LY.farLights = pts; }
}
// what the water's capture sees: the far scene only (the sky and aurora are added from 74)
function lyReflInclude() { const R = LY.refl; if (!R) return; for (const o of [LY.land, LY.rocks, LY.shoreF, LY.houses, LY.farLights, skyMesh, ...(LY.trees || [])]) if (o) R.inc.add(o); }
