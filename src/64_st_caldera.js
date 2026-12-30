// ===================== 64 SANTORINI: THE CALDERA (the cliff the suite clings to, its neighbours and a chapel, the villages on the rim, the Kameni islands, Therasia, Oia, the sea, boats and clouds) =====================
// Geography: offsets in km north / east of Imerovigli turned into scene metres (-Z looks along bearing 282, +X along 12).
// From the table: Nea and Palea Kameni to the left (4-6 km), Therasia across the middle (6-7.5 km), Oia on the headland to the right (5.4 km);
// the late-June sun sets between Therasia's north tip and Oia. Firostefani and Fira run along the rim behind your left shoulder.
function stGeo(n, e) { return [(e * 0.2079 + n * 0.9781) * 1000, (e * 0.9781 - n * 0.2079) * 1000]; }
const ST_THERA_KM = [[-8.3, -6.7], [-7.7, -5.6], [-7.5, -4.0], [-7.25, -2.4], [-6.6, -1.0], [-5.8, -0.2], [-5.3, 0.45], [-4.4, 0.65], [-3.6, 0.66], [-2.6, 0.56], [-1.6, 0.5], [-0.9, 0.16], [-0.35, -0.26], [0.0, -0.4],
  [0.5, -0.66], [0.9, -1.1], [1.5, -1.8], [2.0, -2.5], [2.5, -3.2], [2.9, -3.9], [3.3, -4.5], [3.5, -4.85], [3.9, -5.0], [4.4, -4.5], [5.5, -2.0], [6.0, 6.0], [-13, 6.0], [-13, -6.0], [-9.2, -7.4]];
const ST_THERASIA_KM = [[-2.8, -6.6], [-2.1, -6.15], [-1.3, -5.95], [-0.4, -5.78], [0.6, -5.86], [1.6, -6.2], [2.5, -6.15], [3.25, -6.4], [3.05, -7.2], [2.3, -8.5], [0.9, -9.2], [-0.7, -9.2], [-2.0, -8.4], [-2.85, -7.3]];
const ST_RIM = [[-9, 190], [-7.5, 215], [-5.3, 250], [-3.5, 275], [-1.6, 300], [-0.8, 330], [0, 345], [0.8, 330], [1.8, 270], [2.8, 175], [3.5, 115], [4.5, 90], [7, 80]];
// the cliff's profile (height above the sea against distance inland), for a 345 m rim: a scree apron, the steep lava cliffs, the gentler top where the houses are
const ST_PROF = [[0, 0], [40, 24], [80, 74], [120, 140], [160, 200], [200, 240], [250, 272], [300, 300], [350, 324], [420, 344], [520, 352], [700, 354]];
function stHash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function stN2(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); const a = stHash(ix, iy), b = stHash(ix + 1, iy), c = stHash(ix, iy + 1), d = stHash(ix + 1, iy + 1); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; }
function stFbm(x, y, o) { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < (o || 4); i++) { s += a * stN2(x * f, y * f); n += a; a *= 0.5; f *= 2.03; } return s / n; }
function stProf(d) { const P = ST_PROF; if (d <= 0) return d * 0.6; if (d >= 700) return 352 - (d - 700) * 0.05; let i = 0; while (P[i + 1][0] < d) i++;
  const [d0, y0] = P[i], [d1, y1] = P[i + 1], h = d1 - d0, t = (d - d0) / h, t2 = t * t, t3 = t2 * t;
  const m0 = i > 0 ? (y1 - P[i - 1][1]) / (d1 - P[i - 1][0]) : (y1 - y0) / h, m1 = i + 2 < P.length ? (P[i + 2][1] - y0) / (P[i + 2][0] - d0) : (y1 - y0) / h;
  return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * m1; }
function stRim(n) { const R = ST_RIM; if (n <= R[0][0]) return R[0][1]; for (let i = 0; i < R.length - 1; i++) if (n <= R[i + 1][0]) return lerp(R[i][1], R[i + 1][1], (n - R[i][0]) / (R[i + 1][0] - R[i][0])); return R[R.length - 1][1]; }
function stPolySD(P, x, z) { let inside = false, dm = 1e9;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const xi = P[i][0], zi = P[i][1], xj = P[j][0], zj = P[j][1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
    const ex = xj - xi, ez = zj - zi, t = clamp(((x - xi) * ex + (z - zi) * ez) / (ex * ex + ez * ez), 0, 1), dx = x - xi - ex * t, dz = z - zi - ez * t, d = dx * dx + dz * dz; if (d < dm) dm = d; }
  dm = Math.sqrt(dm); return inside ? dm : -dm; }
function stLandInit() { if (ST.thera) return; ST.thera = ST_THERA_KM.map(([n, e]) => stGeo(n, e)); ST.therasia = ST_THERASIA_KM.map(([n, e]) => stGeo(n, e));
  ST.kam = [{ g: [-3.2, -2.4], R: 900, H: 127, s: 3 }, { g: [-3.6, -4.3], R: 560, H: 98, s: 7 }, { g: [-5.25, -6.55], R: 140, H: 70, s: 11 }].map(K => { const [x, z] = stGeo(K.g[0], K.g[1]); return Object.assign(K, { x, z }); });
  ST.dShift = 0; ST.dShift = 300 - stPolySD(ST.thera, 0, 0); }
// height of the ground (y, the terrace floor is 0 and the sea ST.SEA) at x, z
function stH(x, z) {
  const S = ST.SEA, r0 = Math.hypot(x, z); let y = S - 80;
  { const dT = stPolySD(ST.thera, x, z);
    if (dT > -400) { const n = (0.9781 * x - 0.2079 * z) / 1000, Hr = stRim(n), k = 345 / Hr, wq = sstepJS(60, 260, r0);
      const d = dT + ST.dShift * sstepJS(3200, 1200, r0) + ((stFbm(x * 0.0032 + 5, z * 0.0032, 4) - 0.5) * 120 + (stFbm(x * 0.013, z * 0.013 + 2, 3) - 0.5) * 36) * wq;
      let h; if (d <= 0) h = S - 4 + d * 0.5;
      else { h = S + stProf(d * k) / k; const m = sstepJS(10, 40, d) * sstepJS(Hr + 5, Hr - 40, h - S), q = 0.12 + 0.88 * sstepJS(40, 160, r0);
        h += ((stFbm(x * 0.011, z * 0.011, 4) - 0.5) * 22 + (stFbm(x * 0.05 + 3, z * 0.05, 3) - 0.5) * 6) * m * q;
        h += Math.sin((h - S) * 0.42 + stN2(x * 0.015, z * 0.015) * 6) * 1.6 * m * q; }
      y = Math.max(y, h); } }
  if (r0 > 3000) { const dA = stPolySD(ST.therasia, x, z); if (dA > -400) { const k = 345 / 265; let h = dA <= 0 ? S - 4 + dA * 0.5 : S + stProf(dA * k * 1.25) / k;
      if (dA > 0) { const m = sstepJS(10, 50, dA); h += ((stFbm(x * 0.006 + 9, z * 0.006, 4) - 0.5) * 40 + Math.sin((h - S) * 0.3 + stN2(x * 0.01, z * 0.01) * 5) * 4) * m; } y = Math.max(y, h); }
    for (const K of ST.kam) { const r = Math.hypot(x - K.x, z - K.z) / K.R; if (r > 2.2) continue; const rr = r * (0.82 + 0.4 * stFbm(x * 0.0035 + K.s, z * 0.0035, 4)), t = 1 - rr * rr;
      const h = t > 0 ? S - 3 + (K.H + 3) * Math.pow(t, 0.75) * (0.65 + 0.55 * stFbm(x * 0.009, z * 0.009 + K.s, 4)) + (stFbm(x * 0.04, z * 0.04, 3) - 0.5) * 12 * Math.min(1, t * 3) : S - 4 + (1 - rr) * K.R * 0.5; y = Math.max(y, h); } }
  // the suite stands on its own plinth: keep the ground under the terrace and behind the façade, falling away round it
  const ox = Math.max(0, -4.7 - x, x - 4.75), oz = Math.max(0, -5.7 - z, z - 7.0), o = Math.hypot(ox, oz); y = Math.min(y, -1.7 + o * 1.4 + (z > 7 ? 9 : 0) * sstepJS(7, 7.5, z) * sstepJS(4.8, 4.3, Math.abs(x)));
  return y; }
// ---------- rock: Ollie's caldera strata on the cliffs, his volcanic rock up close, his lava on the Kamenis, dry rim tops ----------
const ST_TRI = `
vec3 stTri(sampler2D t, vec3 p, vec3 n, float s){ vec3 b = pow(abs(n), vec3(4.0)); b /= (b.x + b.y + b.z); vec3 c = texture2D(t, p.zy * s).rgb * b.x + texture2D(t, p.xz * s).rgb * b.y + texture2D(t, p.xy * s).rgb * b.z; return pow(max(c, vec3(0.0)), vec3(2.2)); }
// the caldera's layers run level for kilometres: the strata tile is stretched 3:1 along them on the walls, which also lays
// its own diagonal smears down into the layering (unstretched they repeated across every cliff as parallel diagonal
// scratches); ground that faces up gets a plain top-down projection (it used to be (x+z, 3y), long streaks on slopes)
vec3 stTriV(sampler2D t, vec3 p, vec3 n, float s){ vec3 b = pow(abs(n), vec3(4.0)); b.y *= 0.5; b /= (b.x + b.y + b.z); vec3 c = texture2D(t, vec2(p.z * 0.33, p.y) * s).rgb * b.x + texture2D(t, p.xz * s).rgb * b.y + texture2D(t, vec2(p.x * 0.33, p.y) * s).rgb * b.z; return pow(max(c, vec3(0.0)), vec3(2.2)); }
`;
// triplanar noise: three planar noises blended by the facing (tb), so the pattern keeps its shape on walls and slopes.
// stTN: simplex (-1..1, for relief); stTV: value noise (0..1, for colour)
const ST_TNOISE = `
float stTN(vec3 p, vec3 b, float f){ return sn2(p.zy * f) * b.x + sn2(p.xz * f + 17.3) * b.y + sn2(p.xy * f + 41.7) * b.z; }
float stTV(vec3 p, vec3 b, float f){ return vn(p.zy * f) * b.x + vn(p.xz * f + 17.3) * b.y + vn(p.xy * f + 41.7) * b.z; }
`;
function stRockMat() {
  const t = k => TEX[k] ? TEX[k].map : null, K = ST.kam || [];
  const U = { tStr: { value: t('stStrataT') }, tVr: { value: t('stVRockT') }, tLava: { value: t('stLavaT') }, uHas: { value: TEX.stStrataT ? 1 : 0 }, uSea: { value: ST.SEA },
    uK0: { value: new THREE.Vector4(K[0] ? K[0].x : 0, K[0] ? K[0].z : 0, K[0] ? K[0].R * 1.3 : 1, 0) }, uK1: { value: new THREE.Vector4(K[1] ? K[1].x : 0, K[1] ? K[1].z : 0, K[1] ? K[1].R * 1.3 : 1, 0) } };
  ST.rockU = U;
  return stdMat('stRock', { color: 0xffffff, roughness: 0.93, tile: 1, vertexColors: true, envMapIntensity: 0.25 }, { key: 'strock', noWet: true, extraUniforms: U,
    fragPars: GLSL_NOISE + ST_SNOISE + 'uniform sampler2D tStr, tVr, tLava; uniform float uHas, uSea; uniform vec4 uK0, uK1;\n' + ST_TRI + ST_TNOISE,
    mapFrag: `#include <map_fragment>
if (uLite > 0.5) { // v84: the headset's rock (7 texture reads, not 18; a third of the noise): one strata scale, one scoria scale, soil from the scoria, lava read top-down
  vec3 wn = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz); vec3 p = vWPos; float hy = p.y - uSea; float dist = length(vViewPosition);
  vec3 tb = pow(abs(wn), vec3(4.0)); tb /= (tb.x + tb.y + tb.z); float n1 = stTV(p, tb, 0.006);
  vec3 str = stTriV(tStr, p + vec3(0.0, 9.0 * n1, 0.0), wn, 1.0 / 120.0) * (0.9 + 0.2 * n1); float band = vn(vec2((p.x + p.z) * 0.004, p.y * 0.06));
  str = mix(str, vec3(0.13, 0.11, 0.1), smoothstep(0.55, 0.75, band) * 0.45); str = mix(vec3(dot(str, vec3(0.3, 0.59, 0.11))), str, 0.78) * 0.86;
  vec3 nr = stTri(tVr, p, wn, 1.0 / 4.0); nr = mix(vec3(dot(nr, vec3(0.3, 0.59, 0.11))), nr, 0.7) * mix(0.62, 1.12, n1);
  float nearK = 1.0 - smoothstep(18.0, 70.0, dist); vec3 rock = mix(str * vec3(1.08, 0.98, 0.92), nr * vec3(1.0, 0.94, 0.9), nearK);
  float flt = smoothstep(0.9, 0.97, wn.y + (n1 - 0.5) * 0.08); vec3 soil = mix(vec3(0.42, 0.33, 0.24), vec3(0.6, 0.53, 0.42), n1);
  soil = mix(soil, nr * vec3(1.25, 1.18, 1.08), 0.5 * nearK); rock = mix(rock, soil, flt * smoothstep(8.0, 30.0, hy));
  float kk = max(1.0 - smoothstep(0.7, 1.0, length(p.xz - uK0.xy) / uK0.z), 1.0 - smoothstep(0.7, 1.0, length(p.xz - uK1.xy) / uK1.z));
  vec3 lv = pow(texture2D(tLava, p.xz / 28.0).rgb, vec3(2.2)) * 0.9; rock = mix(rock, lv, kk);
  float wet = 1.0 - smoothstep(0.4, 2.2, hy); rock = mix(rock, rock * 0.35, wet * 0.85); diffuseColor.rgb = rock; }
else { vec3 wn = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz); vec3 p = vWPos; float hy = p.y - uSea; float dist = length(vViewPosition);
  vec3 tb = pow(abs(wn), vec3(4.0)); tb /= (tb.x + tb.y + tb.z);
  float fdv = clamp(dist / 900.0, 0.0, 1.0); float n1 = stTV(p, tb, 0.006), n2 = stTV(p + 4.0, tb, 0.031);
  // the layered lava and tuff of the caldera wall, with the bands running level
  vec3 str = mix(vec3(0.34, 0.2, 0.14), vec3(0.42, 0.36, 0.3), n1); float band = vn(vec2((p.x + p.z) * 0.004, p.y * 0.06));
  str = mix(str, vec3(0.13, 0.11, 0.1), smoothstep(0.55, 0.75, band) * 0.6); str = mix(str, vec3(0.62, 0.55, 0.45), smoothstep(0.6, 0.8, vn(vec2((p.x - p.z) * 0.003, p.y * 0.045 + 7.0))) * 0.5);
  if (uHas > 0.5) { vec3 tc = stTriV(tStr, p + vec3(0.0, 9.0 * n1, 0.0), wn, 1.0 / 85.0); vec3 tc2 = stTriV(tStr, p * vec3(1.0, 1.0, 1.0) + 31.0, wn, 1.0 / 260.0); str = mix(tc, tc2, 0.35 + 0.3 * fdv) * (0.92 + 0.2 * n2); } str = mix(vec3(dot(str, vec3(0.3, 0.59, 0.11))), str, 0.78) * 0.86;
  // up close: the red and black scoria with pumice
  vec3 nr = uHas > 0.5 ? stTri(tVr, p, wn, 1.0 / 2.6) * 0.55 + stTri(tVr, p + 17.0, wn, 1.0 / 9.5) * 0.45 : vec3(0.3, 0.16, 0.1); { float mac = stTV(p + 3.0, tb, 0.07) * 0.6 + stTV(p, tb, 0.23) * 0.4; nr = mix(vec3(dot(nr, vec3(0.3, 0.59, 0.11))), nr, 0.7) * mix(vec3(0.55, 0.54, 0.55), vec3(1.2, 1.1, 1.0), smoothstep(0.25, 0.8, mac)); } float nearK = 1.0 - smoothstep(18.0, 70.0, dist);
  vec3 rock = mix(str * vec3(1.08, 0.98, 0.92), nr * vec3(1.0, 0.94, 0.9), nearK);
  // rim tops and ledges: dry earth, pumice and low scrub
  float flt = smoothstep(0.9, 0.97, wn.y + (n2 - 0.5) * 0.08); vec3 soil = mix(vec3(0.42, 0.33, 0.24), vec3(0.6, 0.53, 0.42), n2) * (0.85 + 0.3 * vn(p.xz * 0.2));
  if (uHas > 0.5) soil = mix(soil, stTri(tVr, p * 0.3, wn, 1.0 / 6.0) * vec3(1.25, 1.18, 1.08), 0.5 * (1.0 - fdv));
  soil = mix(soil, soil * vec3(0.62, 0.72, 0.48), smoothstep(0.62, 0.8, vn(p.xz * 0.05 + 2.0)) * 0.6);
  rock = mix(rock, soil, flt * smoothstep(8.0, 30.0, hy));
  // the Kameni islands: black and rust lava
  float kk = max(1.0 - smoothstep(0.7, 1.0, length(p.xz - uK0.xy) / uK0.z), 1.0 - smoothstep(0.7, 1.0, length(p.xz - uK1.xy) / uK1.z));
  vec3 lv = uHas > 0.5 ? stTri(tLava, p, wn, 1.0 / 28.0) * 0.9 : vec3(0.06, 0.05, 0.045); lv = mix(lv, lv * vec3(1.5, 0.95, 0.7), smoothstep(0.6, 0.85, vn(p.xz * 0.004 + 5.0)) * 0.6);
  rock = mix(rock, lv, kk);
  // dark wet rock and a pale salt line at the water
  float wet = 1.0 - smoothstep(0.4, 2.2, hy); rock = mix(rock, rock * 0.35, wet * 0.85);
  diffuseColor.rgb = rock; }`,
    // relief: triplanar simplex noise, so it is round on any face (the old 2D noise of (x + y, z + y) was sheared on the
    // cliffs into parallel diagonal flutes), and each octave fades out once a pixel covers a third of its wavelength
    afterNormal: `{ vec3 vp = -vViewPosition; float d = length(vp); float fd = clamp(d / 140.0, 0.0, 1.0); vec3 wn2 = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz);
  vec3 tb2 = pow(abs(wn2), vec3(4.0)); tb2 /= (tb2.x + tb2.y + tb2.z); float px = length(fwidth(vWPos));
  float h = stTN(vWPos, tb2, 0.11) * 2.0 * (0.4 + 0.6 * fd) * (1.0 - smoothstep(1.4, 4.5, px)); if (px < 0.55 && fd < 1.0) h += stTN(vWPos + 7.0, tb2, 0.9) * 0.25 * (1.0 - fd) * (1.0 - smoothstep(0.17, 0.55, px)) ;
  if (uLite < 0.5 && px < 0.17 && fd < 1.0) h += stTN(vWPos + 13.0, tb2, 2.9) * 0.12 * (1.0 - fd) * (1.0 - smoothstep(0.05, 0.17, px));
  vec3 dpx = dFdx(vp), dpy = dFdy(vp); float hx = dFdx(h), hyy = dFdy(h); vec3 bn1 = cross(dpy, normal), bn2 = cross(normal, dpx); float bdet = dot(dpx, bn1); vec3 bgr = sign(bdet) * (hx * bn1 + hyy * bn2); normal = normalize(abs(bdet) * normal - bgr * 1.3 / (1.0 + d * 0.03) * (1.0 - smoothstep(300.0, 900.0, d))); }` }); }
// ---------- the ground: one polar grid round the suite, fine underfoot and coarser far away, so every distance gets about the same detail on screen ----------
function buildStTerrain() {
  stLandInit(); const NA = 300, rs = [1.2]; while (rs[rs.length - 1] < 15000) { const r = rs[rs.length - 1]; rs.push(r + Math.max(0.45, r * 0.038)); }   // v84: rings 3.8 % apart (was 3.2; headset budget)
  const NR = rs.length, N = NR * NA, pos = new Float32Array(N * 3), hh = new Float32Array(N), idx = [], S = ST.SEA;
  for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = i / NA * TAU, x = Math.sin(a) * rs[j], z = -Math.cos(a) * rs[j], k = j * NA + i, h = stH(x, z); hh[k] = h; pos[k * 3] = x; pos[k * 3 + 1] = h - (x * x + z * z) / 12.72e6; pos[k * 3 + 2] = z; }
  for (let j = 0; j < NR - 1; j++) for (let i = 0; i < NA; i++) { const i2 = (i + 1) % NA, a = j * NA + i, b = j * NA + i2, c = (j + 1) * NA + i, d = (j + 1) * NA + i2; if (Math.max(hh[a], hh[b], hh[c], hh[d]) < S - 30) continue; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  { const nn = g.attributes.normal; let up = 0; for (let k = 0; k < N; k += 97) up += nn.getY(k); if (up < 0) { const ia = g.index.array; for (let k = 0; k < ia.length; k += 3) { const t = ia[k + 1]; ia[k + 1] = ia[k + 2]; ia[k + 2] = t; } g.index.needsUpdate = true; g.computeVertexNormals(); } }
  // ambient occlusion from the local curvature (hollows darker), as vertex colour
  { const cl = new Float32Array(N * 3); for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const k = j * NA + i, jm = Math.max(0, j - 1), jp = Math.min(NR - 1, j + 1), im = (i + NA - 1) % NA, ip = (i + 1) % NA;
      const lap = (hh[jm * NA + i] + hh[jp * NA + i] + hh[j * NA + im] + hh[j * NA + ip]) / 4 - hh[k], sc = Math.max(1, rs[j] * 0.03), ao = clamp(1 - lap / (sc * 2.2), 0.6, 1.12); cl[k * 3] = ao; cl[k * 3 + 1] = ao; cl[k * 3 + 2] = ao * 0.99; }
    g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); }
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(N * 2), 2));
  const m = new THREE.Mesh(g, stRockMat()); m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; m.userData.cutPad = 1; scene.add(m); ST.land = m;
  // the skyline's height in every direction, so the sun can drop behind land (the open sea's horizon dips 0.56° from up here)
  const T = new Float32Array(360), ey = 1.25; for (let a = 0; a < 360; a++) { const dx = Math.sin(a * DEG), dz = -Math.cos(a * DEG); let best = -0.56; for (let d = 20; d < 12000; d *= 1.04) { const h = stH(dx * d, dz * d) - d * d / 12.72e6; best = Math.max(best, Math.atan2(h - ey, d) / DEG); } T[a] = best; } ST.hz = T; }
function stSkyline(sd) { if (!ST.hz) return -0.56; let a = Math.atan2(sd.x, -sd.z) / DEG; a = (a + 360) % 360; const i = Math.floor(a), f = a - i; return ST.hz[i % 360] * (1 - f) + ST.hz[(i + 1) % 360] * f; }
// ---------- the neighbours: a handful of cave houses on the terraces either side, stepping down the cliff, and a blue-domed chapel ----------
function stHouse(x, z, o) {
  const ry = o.ry === undefined ? PI : o.ry, w = o.w, d = o.d, h = o.h || 2.9, td = o.td || 2.2, y = Math.round((stH(x, z) + (o.dy || 0)) * 10) / 10, W = MATS.stWashV, tint = new THREE.Color(...(o.tint || [1, 1, 1]));
  const P = kitP(SB, x, 0, z, ry), M0 = mtx(x, 0, z, 0, ry, 0), wp = (lx, lz) => { const v = new THREE.Vector3(lx, 0, lz).applyMatrix4(M0); return [v.x, v.z]; }, op = { color: tint };
  P(boxF(w, h + 10, d), W, 0, y + (h - 10) / 2, 0, 0, 0, 0, 1, 1, 1, op);
  if (o.roof === 'barrel') { const a = w / 2 - 0.05, rise = Math.min(1.1, w * 0.18); P(stBarrelG(a, 0, rise, -d / 2, d / 2, 16, 2, false), W, 0, y + h, 0, 0, 0, 0, 1, 1, 1, op);
    const vp = stShapeG(stVaultPts(a, 0.02, rise, 0, 16)); P(vp, W, 0, y + h, d / 2, 0, 0, 0, 1, 1, 1, op); P(vp, W, 0, y + h, -d / 2, 0, PI, 0, 1, 1, 1, op); }
  else P(roundBoxG(w + 0.12, 0.3, d + 0.12, 0.12, 2), W, 0, y + h, 0, 0, 0, 0, 1, 1, 1, op);
  // the front: an arched blue door, a window or two with blue shutters (lit after dark)
  const dx = o.door === undefined ? -w * 0.18 : o.door; P(new THREE.PlaneGeometry(2.0, 2.0), MATS.stDoor, dx, y + 0.98, d / 2 + 0.012);
  for (const wx of (o.win || [w * 0.24])) { P(new THREE.PlaneGeometry(0.5, 0.62), MATS.window, wx, y + 1.45, d / 2 + 0.01); for (const s of [-1, 1]) P(boxF(0.26, 0.66, 0.04), MATS.stBlue, wx + s * 0.4, y + 1.45, d / 2 + 0.03, 0, s * 0.5, 0); P(boxF(0.66, 0.06, 0.12), W, wx, y + 1.11, d / 2 + 0.05, 0, 0, 0, 1, 1, 1, op); }
  // its terrace, built out over the slope, with a rounded parapet; some have a little pool, loungers or a table
  if (td > 0) { P(boxF(w + 0.3, 9, td), W, 0, y - 4.5, d / 2 + td / 2, 0, 0, 0, 1, 1, 1, op);
    const f = d / 2 + td - 0.14, sw = w / 2 + 0.01, path = [wp(-sw, d / 2 + 0.2), wp(-sw, f), wp(sw, f), wp(sw, d / 2 + 0.2)].map(p => [p[0], p[1], y + 0.92]);
    if (o.open) path.splice(0, 1); stRoundWall(SB, W, path, 0.26, y - 0.6);
    // v61: the water sits 3.5 cm below a coping frame round it. It used to lie exactly on the top of a solid coping slab
    // (both at y + 0.01) and flickered whenever you looked down at a neighbour's terrace.
    if (o.pool) { const pw = Math.min(w - 1.2, 3.2), pd = Math.min(td - 0.7, 1.9), cz = d / 2 + td - 0.35 - pd / 2, c = 0.12, px = o.pool;
      P(stNPoolG(pw, pd), MATS.stNPool, px, y + 0.03, cz, -PI / 2, 0, 0);
      for (const s of [-1, 1]) { P(boxF(pw + 2 * c, 0.07, c), MATS.stCope, px, y + 0.03, cz + s * (pd + c) / 2); P(boxF(c, 0.07, pd - 0.002), MATS.stCope, px + s * (pw + c) / 2, y + 0.03, cz); } }
    if (o.lng) for (const lx of o.lng) { P(roundBoxG(0.62, 0.12, 1.8, 0.05, 1), MATS.stLinen, lx, y + 0.34, d / 2 + td * 0.5); P(boxF(0.6, 0.28, 1.7), MATS.stTeak, lx, y + 0.14, d / 2 + td * 0.5); }
    if (o.tbl !== undefined) { P(cylG(0.32, 0.32, 0.03, 18), MATS.stMarble, o.tbl, y + 0.74, d / 2 + td - 0.6); P(cylG(0.03, 0.03, 0.72, 8), MATS.stWhitePaint, o.tbl, y + 0.37, d / 2 + td - 0.6); } }
  if (o.boug && ST.nbCards) { const [bx, bz] = wp(o.boug, d / 2 + 0.06); for (let i = 0; i < 4; i++) stCard(ST.nbCards, bx + rnd(-0.6, 0.6), y + h + 0.1, bz, rnd(0.8, 1.2), rnd(1.0, 1.5), rnd(-0.2, 0), ry + rnd(-0.3, 0.3), 0, true, [rnd(0.88, 1), 1, 1]); }
  ST.winSpots.push([...wp(0, d / 2 + 0.2), y + 1.4]); ST.hr.push([x, z, Math.hypot(w, d + td) / 2 + 0.6]); return y; }
function stChapel(x, z, ry) {
  const y = Math.round(stH(x, z) * 10) / 10, P = kitP(SB, x, 0, z, ry), W = MATS.stWashV, w = 4.2, d = 6.4, h = 3.4, op = { color: new THREE.Color(1, 1, 1) };
  P(boxF(w, h + 9, d), W, 0, y + (h - 9) / 2, 0, 0, 0, 0, 1, 1, 1, op); P(stBarrelG(w / 2 - 0.05, 0, 0.9, -d / 2, d / 2 - 2.2, 16, 2, false), W, 0, y + h, 0, 0, 0, 0, 1, 1, 1, op);
  // the dome on its drum over the front bay, a small cross on top
  P(cylG(1.55, 1.55, 0.9, 28), W, 0, y + h + 0.45, d / 2 - 1.3, 0, 0, 0, 1, 1, 1, op); P(new THREE.TorusGeometry(1.56, 0.07, 6, 28), W, 0, y + h + 0.92, d / 2 - 1.3, PI / 2, 0, 0, 1, 1, 1, op);
  P(new THREE.SphereGeometry(1.5, 28, 12, 0, TAU, 0, PI / 2), MATS.stDome, 0, y + h + 0.9, d / 2 - 1.3); P(cylG(0.12, 0.16, 0.25, 10), W, 0, y + h + 2.5, d / 2 - 1.3, 0, 0, 0, 1, 1, 1, op);
  P(boxF(0.07, 0.62, 0.07), MATS.stIron, 0, y + h + 2.9, d / 2 - 1.3); P(boxF(0.36, 0.07, 0.07), MATS.stIron, 0, y + h + 3.0, d / 2 - 1.3);
  // the bell gable on the front with an arched opening and its bell
  { const gw = 2.1, gh = 1.9, Fr = mtx(x, 0, z, 0, ry, 0).multiply(mtx(0.9, y + h - 0.2, d / 2 - 0.05)); const ol = [[-gw / 2, 0], [gw / 2, 0], [gw / 2, gh - 0.5]]; for (let i = 0; i <= 10; i++) { const a = i / 10 * PI; ol.push([Math.cos(a) * gw / 2, gh - 0.5 + Math.sin(a) * 0.5]); } ol.push([-gw / 2, gh - 0.5]);
    const hole = stArch(0, 0.55, 0.62, 1.05, 1.36, 10); SB.add(stShapeG(ol, [hole]), W, Fr, op); SB.add(stShapeG(ol, [hole]), W, Fr.clone().multiply(mtx(0, 0, -0.3, 0, PI, 0)), op); SB.add(stRevealG(hole.concat([hole[0]]), 0.3), W, Fr, op);
    SB.add(latheG([[0, 0], [0.18, 0], [0.16, 0.06], [0.11, 0.22], [0.06, 0.3], [0, 0.31]], 14), MATS.stBrass, Fr.clone().multiply(mtx(0, 0.7, -0.15))); }
  P(new THREE.PlaneGeometry(2.0, 2.0), MATS.stDoor, -0.2, y + 0.98, d / 2 + 0.012); P(boxF(w + 1.6, 9, 2.2), W, 0, y - 4.5, d / 2 + 1.1, 0, 0, 0, 1, 1, 1, op);
  ST.chapelAt = [x, y + h + 1.2, z]; ST.hr.push([x, z, 5.5]); }
// v67 (Ollie: looking down over the edge, the pool is a horrible block of colour): the neighbours' pools were one flat cyan plane. Now
// each is a real basin drawn inside its surface (interior mapping): the view ray is refracted into a box 1.25 m deep, and where it meets
// the floor or a wall the lining shows, with grout lines and the caustic net, tinted by the path through the water. The pool's size rides
// in its UVs (stNPoolG: whole part = size in decimetres x 4, fraction = position), so one material serves every pool
function stNPoolG(w, d) { const g = new THREE.PlaneGeometry(w, d), uv = g.attributes.uv, kw = Math.round(w * 10) * 4, kd = Math.round(d * 10) * 4;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, kw + 0.02 + uv.getX(i) * 1.96, kd + 0.02 + uv.getY(i) * 1.96); return g; }
function stNPoolMat() {
  const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat); t.needsUpdate = true;
  stdMat('stNPool', { map: t, roughness: 0.05, metalness: 0, envMapIntensity: 0.9, tile: 1, cast: false }, { key: 'stnp3', noWet: true, extraUniforms: ST.poolU, fragPars: GLSL_NOISE + 'uniform float uSoft; uniform float uPoolN;\n' + ST_POOL_GLSL,
    afterMap: `{ vec2 cell = floor(vUv / 4.0), eW = cell * 0.4, lp = ((vUv - cell * 4.0) - 1.0) * eW * 0.5;
  vec3 dpx = dFdx(vWPos), dpy = dFdy(vWPos); vec2 dlx = dFdx(lp), dly = dFdy(lp); float det = dlx.x * dly.y - dlx.y * dly.x; det = abs(det) < 1e-12 ? 1e-12 : det;
  vec3 Tg = normalize((dpx * dly.y - dpy * dlx.y) / det + vec3(1e-6)), Bg = normalize((dpy * dlx.x - dpx * dly.x) / det + vec3(1e-6));
  vec3 R = refract(normalize(vWPos - cameraPosition), vec3(0.0, 1.0, 0.0), 0.75); vec3 r = vec3(dot(R, Tg), dot(R, Bg), min(R.y, -0.04));
  vec2 hb = eW * 0.5; float tf = 1.25 / -r.z; vec2 tw = max(hb - lp * sign(r.xy), vec2(0.0)) / max(abs(r.xy), vec2(1e-4)); float tm = min(tw.x, tw.y), tt = min(tf, tm);
  vec3 hp = vec3(lp + r.xy * tt, -r.z * tt); vec2 gq = tf < tm ? hp.xy : (tw.x < tw.y ? vec2(hp.y, hp.z) : vec2(hp.x, hp.z));
  vec2 gl = abs(fract(gq / 0.2 + 0.5) - 0.5) * 0.2; float gw = fwidth(gq.x) + fwidth(gq.y) + 0.001, grout = (1.0 - smoothstep(0.003, 0.003 + gw, min(gl.x, gl.y))) * (1.0 - smoothstep(0.02, 0.06, gw));
  float sunUp = smoothstep(-0.02, 0.1, uSunDir.y), ca = stCaus(gq + cell * 3.7, uTime, length(fwidth(gq)) * uSoft) * (tf < tm ? 1.0 : smoothstep(0.2, 1.0, hp.z));
  vec3 Di = refract(-uSunDir, vec3(0.0, 1.0, 0.0), 0.75); vec2 dl = vec2(dot(Di, Tg), dot(Di, Bg)); vec2 sp = hp.xy - dl * hp.z / max(-Di.y, 0.05), so = abs(sp) - hb;
  float lit = (1.0 - smoothstep(-0.03, 0.03, max(so.x, so.y))) * sunUp;   /* the sunny side's wall shades the basin */
  vec3 lin = vec3(0.84, 0.93, 0.95) * (1.0 - 0.22 * grout) * (0.5 + 0.5 * lit + 0.45 * ca * lit) * (tf < tm ? 1.0 : 0.82) * (tf < tm ? 1.0 : 0.75 + 0.25 * smoothstep(0.02, 0.1, hp.z));
  vec3 ab = exp(-vec3(0.55, 0.08, 0.045) * (tt + hp.z)); diffuseColor.rgb = lin * ab + vec3(0.02, 0.2, 0.28) * (1.0 - ab.g); }`,
    afterNormal: `{ vec2 rq = vWPos.xz * 3.1 + vec2(uTime * 0.21, uTime * 0.13); float fw = length(fwidth(vWPos.xz)) * uSoft, fk = 1.0 - smoothstep(0.02, 0.12, fw);
  vec2 rg = vec2(vn(rq) - vn(rq + vec2(0.37, 0.0)), vn(rq) - vn(rq + vec2(0.0, 0.37))) * 0.6 * fk; normal = normalize(normal + (viewMatrix * vec4(rg.x, 0.0, rg.y, 0.0)).xyz); }`,
    afterEmissive: `totalEmissiveRadiance += diffuseColor.rgb * vec3(0.25, 0.95, 1.0) * uPoolN * 0.55;` });
}
function buildStNeighbours() {
  ST.winSpots = []; ST.hr = []; ST.nbCards = stCards(); MATS.stNPool || stNPoolMat();
  stdMat('stDome', { color: 0x2058b0, roughness: 0.32, tile: 1, envMapIntensity: 0.7 }, { key: 'stplain', noWet: true });
  // left: next door behind the privacy wall, then terraces stepping down towards the chapel
  stHouse(-9.6, 0.6, { w: 5.2, d: 4.6, roof: 'barrel', td: 2.6, lng: [-1.2, -0.3], boug: 1.6, dy: 1.6 });
  stHouse(-16.2, -1.8, { w: 6.0, d: 5.0, roof: 'flat', td: 3.4, pool: 0.6, tint: [1, 0.98, 0.95] });
  stHouse(-11.2, -10.6, { w: 6.4, d: 4.8, roof: 'barrel', td: 3.0, pool: -0.8, win: [1.6, 2.6] });
  stHouse(-20.5, -10.2, { w: 5.0, d: 4.4, roof: 'flat', td: 2.4, tbl: 1.2, boug: -1.4, tint: [1, 0.96, 0.9] });
  stHouse(-27.5, -2.5, { w: 7.0, d: 5.2, roof: 'barrel', td: 2.8, lng: [-2.0, -1.1, 1.6] });
  stHouse(-35.5, -11.5, { w: 6.0, d: 5.0, roof: 'flat', td: 3.2, pool: 0.4 });
  stHouse(-14.5, -21.5, { w: 5.6, d: 4.6, roof: 'barrel', td: 2.2, tbl: -1.4, tint: [1, 0.97, 0.93] });
  stHouse(-44, -3.5, { w: 6.6, d: 5.4, roof: 'flat', td: 2.6, boug: 1.8 }); stHouse(-50, -15.5, { w: 5.4, d: 4.4, roof: 'barrel', td: 2.6, pool: 0 }); stHouse(-38, -26, { w: 6.0, d: 4.8, roof: 'flat', td: 2.4 });
  stChapel(-24.5, -27.5, PI + 0.35);
  // right: next door beyond the pool wall, and down the slope
  stHouse(9.8, -0.2, { w: 5.6, d: 4.8, roof: 'flat', td: 2.8, pool: 0.4, dy: 0.4 });
  stHouse(15.8, -8.4, { w: 6.2, d: 5.0, roof: 'barrel', td: 3.0, lng: [-1.6, -0.7], boug: 2.0 });
  stHouse(8.8, -14.8, { w: 5.6, d: 4.6, roof: 'flat', td: 2.6, tbl: 1.4, tint: [1, 0.97, 0.92] });
  stHouse(23.5, -2.2, { w: 6.8, d: 5.0, roof: 'barrel', td: 2.4, pool: -0.6 });
  stHouse(27, -15.5, { w: 6.0, d: 5.0, roof: 'flat', td: 3.0, boug: -1.6 }); stHouse(34.5, -5.5, { w: 5.4, d: 4.6, roof: 'barrel', td: 2.6, lng: [1.2] });
  stHouse(19, -24, { w: 6.4, d: 4.8, roof: 'barrel', td: 2.8, pool: 0.5 }); stHouse(43, -18, { w: 6.0, d: 5.2, roof: 'flat', td: 2.4 }); stHouse(50, -5, { w: 6.6, d: 5.0, roof: 'barrel', td: 2.6 });
  // up the hill behind the suite
  stHouse(-6.6, 10.2, { w: 6.0, d: 5.0, roof: 'barrel', td: 1.6, open: true }); stHouse(7.4, 9.6, { w: 6.4, d: 5.0, roof: 'flat', td: 1.8, boug: -1.4 }); stHouse(0.4, 17.5, { w: 7.2, d: 5.4, roof: 'barrel', td: 2.0 });
  stHouse(-15, 12.5, { w: 6.0, d: 5.0, roof: 'flat', td: 2.0 }); stHouse(15.5, 15.5, { w: 6.2, d: 5.2, roof: 'barrel', td: 2.0 });
  ST.nbBoug = stCardsMesh(ST.nbCards, MATS.stBougL, false); }
// ---------- the slope round the suite: loose volcanic rocks and low scrub, so the ground breaks up close to ---------
function buildStScree() {
  const free = (x, z, r) => !(Math.abs(x) < 5.6 && z > -7.0) && !ST.hr.some(h => Math.hypot(x - h[0], z - h[1]) < h[2] + r), G = new THREE.SphereGeometry(1, 10, 7), C = stCards();
  for (let k = 0, n = 0; k < 5000 && n < 340; k++) { const r = 5 + 70 * Math.pow(Math.random(), 1.5), a = rnd(-2.6, 2.6), x = Math.sin(a) * r * 1.2, z = -Math.cos(a) * r * 0.9; const s = rnd(0.2, 0.8) * (1 + r / 45) * (Math.random() < 0.12 ? 2.2 : 1);
    if (!free(x, z, s) || z > 12) continue; const y = stH(x, z), g = lumpy(G.clone(), 0.32, 1.4, k); g.computeVertexNormals(); SB.add(g, MATS.stRock, mtx(x, y - s * 0.3, z, rnd(TAU), rnd(TAU), rnd(TAU), s, s * rnd(0.45, 0.75), s * rnd(0.7, 1.0))); n++; }
  if (MATS.stRoseL) { for (let k = 0, n = 0; k < 5000 && n < 220; k++) { const r = 5.5 + 60 * Math.pow(Math.random(), 1.4), a = rnd(-2.7, 2.7), x = Math.sin(a) * r * 1.2, z = -Math.cos(a) * r * 0.9, s = rnd(0.45, 1.0) * (1 + r / 60);
      if (!free(x, z, s * 0.5) || z > 12) continue; const y = stH(x, z) - 0.05, tn = [rnd(0.42, 0.6), rnd(0.5, 0.62), rnd(0.32, 0.42)]; for (let q = 0; q < 2; q++) stCard(C, x, y, z, s * 1.3, s, 0, q * PI / 2 + rnd(TAU), 0, false, tn, null, 0.4, 0); n++; }
    ST.scrub = stCardsMesh(C, MATS.stRoseL, false); } }
// ---------- the villages along the rims: small white houses facing down the slope, a few blue domes, their windows lit after dark ----------
function buildStVillages() {
  const M = stdMat('stVil', { color: 0xf3efe6, roughness: 0.88, tile: 1, cast: false, receive: false, envMapIntensity: 0.2 }, { key: 'stvil', noWet: true }), C = stdMat('stVilC', { color: 0xefdcc4, roughness: 0.88, tile: 1, cast: false, receive: false, envMapIntensity: 0.2 }, { key: 'stvil', noWet: true });
  const S = ST.SEA, lights = [], placed = [], sl = (x, z) => { const e = 1.5; return [(stH(x + e, z) - stH(x - e, z)) / (2 * e), (stH(x, z + e) - stH(x, z - e)) / (2 * e)]; };
  const zone = (cx, cz, rx, rz, n, lo, hi, sMin, sMax, o) => { let k = 0; for (let t = 0; t < n * 25 && k < n; t++) { const x = cx + (Math.random() * 2 - 1) * rx, z = cz + (Math.random() * 2 - 1) * rz; if (o && o.skip && o.skip(x, z)) continue;
      const y = stH(x, z), hy = y - S; if (hy < lo || hy > hi) continue; const [gx, gz] = sl(x, z), g = Math.hypot(gx, gz); if (g > (o && o.gmax || 1.25)) continue; const s = rnd(sMin, sMax), sp = s * 0.9;
      if (placed.some(p => Math.abs(p[0] - x) < sp + p[2] && Math.abs(p[1] - z) < sp + p[2])) continue; placed.push([x, z, s * 0.5]);
      const ry = Math.atan2(-gx, -gz) + rnd(-0.25, 0.25), w = s * rnd(0.8, 1.3), d = s * rnd(0.7, 1.0), h = rnd(2.8, 4.2) + (Math.random() < 0.2 ? 2.6 : 0), drop = g * d + 3, mat = Math.random() < 0.12 ? C : M;
      SB.add(boxF(w, h + drop, d), mat, mtx(x, y + (h - drop) / 2, z, 0, ry, 0));
      if (Math.random() < 0.3) { const g2 = new THREE.CylinderGeometry(w / 2, w / 2, d, 10, 1, false, -PI / 2, PI); g2.rotateX(-PI / 2); g2.scale(1, 0.4, 1); SB.add(g2, mat, mtx(x, y + h, z, 0, ry, 0)); } // v61: the vault pointed down into the box (hidden, its end caps coplanar with the walls)
      // v61: a pool on its own little terrace in front (downhill) of the house: a rim of four wash boxes standing on the slope, the
      // water 4 cm under the rim's top. It used to be a bare plane laid at the house's ground height on the uphill side, half
      // buried and a few centimetres off the terrain wherever it showed, so it flickered.
      if (o && o.pool && Math.random() < o.pool) { const pw = w * 0.6, pd = 1.2, c = 0.22, cz = d / 2 + c + pd / 2 - 0.003, top = y + 0.3, dn = g * (d / 2 + pd + 2 * c) + 1.2, bh = top - (y - dn), by = (top + y - dn) / 2, MM = mtx(x, 0, z, 0, ry, 0), P = (gg, m, lx, ly, lz) => SB.add(gg, m, MM.clone().multiply(mtx(lx, ly, lz)));
        P(stNPoolG(pw, pd).rotateX(-PI / 2), MATS.stNPool, 0, top - 0.04, cz);
        for (const sd of [-1, 1]) { P(boxF(pw + 2 * c, bh, c), mat, 0, by, cz + sd * (pd + c) / 2); P(boxF(c, bh, pd - 0.002), mat, sd * (pw + c) / 2, by, cz); } }
      if (o && o.dome && Math.random() < o.dome) { SB.add(new THREE.SphereGeometry(w * 0.32, 14, 7, 0, TAU, 0, PI / 2), MATS.stDome, mtx(x, y + h + 0.6, z)); SB.add(cylG(w * 0.33, w * 0.33, 0.6, 14), mat, mtx(x, y + h + 0.3, z)); }
      lights.push(x + Math.sin(ry) * (d / 2 + 0.3), y + 1.6, z + Math.cos(ry) * (d / 2 + 0.3)); k++; } };
  const near = (x, z) => Math.abs(x) < 62 && z > -36 && z < 30;
  // Imerovigli and Firostefani along the rim either side, Fira beyond; Oia on the headland; Manolas on Therasia's rim; villages on the far south rim
  zone(-260, 10, 230, 70, 170, 255, 352, 5, 9, { skip: near, pool: 0.25, dome: 0.03 });
  zone(150, -60, 130, 90, 90, 255, 352, 5, 9, { skip: near, pool: 0.25, dome: 0.03 });
  { const [x, z] = stGeo(-1.05, 0.25); zone(x, z, 330, 260, 150, 220, 330, 6, 10, { pool: 0.15, dome: 0.05 }); }
  { const [x, z] = stGeo(-1.85, 0.5); zone(x, z, 380, 300, 170, 200, 310, 7, 12, { dome: 0.04 }); }
  { const [x, z] = stGeo(3.35, -4.35); zone(x, z, 420, 380, 170, 60, 160, 7, 12, { dome: 0.06, gmax: 1.0 }); }
  { const [x, z] = stGeo(-0.6, -6.05); zone(x, z, 700, 500, 70, 200, 300, 8, 13, { gmax: 0.9 }); }
  { const [x, z] = stGeo(-6.6, -1.6); zone(x, z, 900, 700, 60, 150, 260, 10, 16, { gmax: 0.8 }); }
  for (const w of ST.winSpots) lights.push(w[0], w[2], w[1]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lights, 3));
  ST.farLights = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xff8c34, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false })); scene.add(ST.farLights); }
// ---------- the sea: deep caldera blue, sun glitter, swell, foam at the cliff foot and the boats' wakes (Capri's sea, adapted) ----------
// distance from the water to the nearest shore (negative on land), from the outlines rather than the heights (quicker)
function stCoastD(x, z) { let d = Math.min(-stPolySD(ST.thera, x, z), -stPolySD(ST.therasia, x, z)); for (const K of ST.kam) d = Math.min(d, Math.hypot(x - K.x, z - K.z) - K.R * 0.97); return d; }
function buildStCoastTex() {
  const NX = 384, NZ = 288, R = ST.coastRect = [-6000, -7500, 9000, 9000 * NZ / NX], a = new Uint8Array(NX * NZ * 4), S = ST.SEA;
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = R[0] + (i + 0.5) / NX * R[2], z = R[1] + (j + 0.5) / NZ * R[3], h = stH(x, z), d = h >= S ? -1 : Math.max(0, (S - 4 - h) / 0.5), k = (j * NX + i) * 4;
    a[k] = Math.round(clamp(d / 220, 0, 1) * 255); a[k + 1] = Math.round(clamp(Math.sqrt(Math.max(d, 0) / 220), 0, 1) * 255); a[k + 2] = d < 0 ? 255 : 0; a[k + 3] = 255; }
  const t = new THREE.DataTexture(a, NX, NZ, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; ST.coastTex = t; }
function buildStSea() {
  buildStCoastTex(); const NA = 240, rs = [0]; let r = 30, s = 3.0; while (r < 46000) { rs.push(r); s *= 1.045; r += s; } rs.push(46000);
  const pos = [], idx = []; for (let j = 0; j < rs.length; j++) for (let i = 0; i <= NA; i++) { const a = i / NA * TAU; pos.push(Math.sin(a) * rs[j], 0, -Math.cos(a) * rs[j]); }
  for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const BP = [], BQ = []; for (let i = 0; i < 10; i++) { BP.push(new THREE.Vector4(0, 0, 0, 0)); BQ.push(new THREE.Vector4(0, 0, 0, 0)); }
  ST.landR = seaReflInit(ST.SEA, 512);   // v59: the caldera, Therasia, the villages and the boats reflected in the sea
  ST.seaU = Object.assign({}, SHU, { tN: { value: TEX.waterN }, tCoast: { value: ST.coastTex }, uCoastR: { value: new THREE.Vector4(...ST.coastRect) }, uSeaY: { value: ST.SEA }, uBP: { value: BP }, uBQ: { value: BQ } }, seaReflU(ST.landR));
  const mat = new THREE.ShaderMaterial({ uniforms: ST.seaU,
    vertexShader: 'uniform float uSeaY; varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); float d2 = dot(wp.xz, wp.xz); wp.y = uSeaY - d2 / 12.72e6; vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: 'uniform float uTime; uniform vec3 uHazeCol, uHazeSun, uAmbCol; uniform float uHazeDen, uHazeSunAmt; uniform sampler2D tN, tCoast; uniform vec4 uCoastR; uniform float uSeaY; uniform vec4 uBP[10]; uniform vec4 uBQ[10]; uniform float uLite;\nvarying vec3 vW;\n' + GLSL_NOISE + GLSL_SKY + GLSL_SKYR + GLSL_SPECAA + GLSL_DITHER + GLSL_SEAREFL + ST_SEA_FRAG,
    depthWrite: true, extensions: { derivatives: true, shaderTextureLOD: true } });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 0.55; m.userData.cutSea = ST.seaU.uSeaY.value; scene.add(m); ST.sea = m; }
const ST_SEA_FRAG = `
vec2 stSwell(vec2 p, float t, float L, vec2 d, float s, float fw){ float k = 6.2832 / L, w = sqrt(9.81 * k), ph = k * dot(d, p) - w * t; return -d * (s * cos(ph) * (1.0 - smoothstep(L / 12.0, L / 4.0, fw))); }
float stWake(vec2 p, out float trail){ float w = 0.0; trail = 0.0;
  for (int i = 0; i < 10; i++) { vec4 b = uBP[i]; vec4 q = uBQ[i]; if (q.x < 0.5) continue; vec2 f = vec2(sin(b.z), -cos(b.z)); vec2 rt = vec2(-f.y, f.x); vec2 d = p - b.xy; float bk = -dot(d, f) - q.y * 0.45; float lat = dot(d, rt);
    if (bk < -q.y || bk > q.z) continue; float k = clamp(b.w / 9.0, 0.3, 1.2); float arm = abs(abs(lat) - max(bk, 0.0) * 0.30 - q.w * 0.5); float wid = 0.6 + bk * 0.04;
    float fade = exp(-bk / (q.z * 0.33)) * smoothstep(-q.y, 0.0, bk);
    w += exp(-arm * arm / (wid * wid)) * fade * 0.85 * k; float tw = 0.9 + bk * 0.05; trail += exp(-lat * lat / (tw * tw)) * exp(-bk / (q.z * 0.22)) * smoothstep(-2.0, 1.0, bk) * k;
    float bow = -dot(d, f) + q.y * 0.5; if (bow > -1.5 && bow < 4.0) w += exp(-pow(abs(lat) - q.w * 0.55 - max(bow, 0.0) * 0.35, 2.0) * 4.0) * smoothstep(4.0, 0.0, bow) * 0.6 * k; }
  return w; }
void main(){
  vec2 p = vW.xz; float t = uTime; vec3 V = vW - cameraPosition; float dist = length(V); V /= dist;
  vec2 cu = (p - uCoastR.xy) / uCoastR.zw; vec4 co = texture2D(tCoast, clamp(cu, vec2(0.001), vec2(0.999))); float inR = step(0.0, cu.x) * step(cu.x, 1.0) * step(0.0, cu.y) * step(cu.y, 1.0); float dRock = mix(220.0, co.g * co.g * 220.0, inR);
  float fw = length(fwidth(p)) * uSoft;   // v60: in the headset every detail fades as if its pixels were 1.9x bigger (SHU.uSoft)
  float nb = (uSoft - 1.0) * 1.1;          // and the ripple normals are read a mip softer
  float det = 1.0 / (1.0 + dist * 0.0025) * (1.0 - smoothstep(0.5, 2.2, fw)), det2 = 1.0 / (1.0 + dist * 0.008) * (1.0 - smoothstep(0.1, 0.6, fw));
  vec3 n1 = texture2D(tN, p / 23.0 + vec2(t * 0.022, -t * 0.03), nb).xzy * 2.0 - 1.0; vec3 n2 = texture2D(tN, p / 7.3 - vec2(t * 0.04, t * 0.052), nb).xzy * 2.0 - 1.0; vec3 n3 = vec3(0.0); if (uLite < 0.5) n3 = texture2D(tN, p / 2.1 + vec2(t * 0.07, -t * 0.09), nb).xzy * 2.0 - 1.0;   // v84: the finest ripples only off the headset (uSoft fades them there anyway)
  vec3 n4 = texture2D(tN, p / 71.0 - vec2(t * 0.006, t * 0.011), nb).xzy * 2.0 - 1.0; vec3 n5 = texture2D(tN, p / 260.0 + vec2(t * 0.003, -t * 0.002), nb).xzy * 2.0 - 1.0;
  float trail; float wk = stWake(p, trail);
  vec3 N = normalize(vec3(0.0, 1.0, 0.0) + vec3(n5.x, 0.0, n5.z) * 0.12 + vec3(n4.x, 0.0, n4.z) * 0.18 + vec3(n1.x + n2.x * det, 0.0, n1.z + n2.z * det) * 0.26 * (0.35 + 0.65 * det) + vec3(n3.x, 0.0, n3.z) * 0.18 * det2);
  N = normalize(N + vec3(sin(p.x * 0.9 + t * 3.0), 0.0, cos(p.y * 0.8 - t * 2.6)) * (wk * 0.25 + trail * 0.35) * det);
  { vec2 sw = stSwell(p, t, 43.0, vec2(0.6, 0.8), 0.04, fw) + stSwell(p, t, 24.0, vec2(0.2, 0.98), 0.035, fw) + stSwell(p, t, 12.5, vec2(0.75, 0.66), 0.03, fw) + stSwell(p, t, 6.8, vec2(-0.4, 0.92), 0.028, fw); N = normalize(N + vec3(sw.x, 0.0, sw.y)); }
  float sv = specVar(N) * uSoft;
  vec3 R = reflect(V, N); R.y = abs(R.y) + 0.002; R = normalize(R);
  float cosI = max(dot(-V, N), 0.0); float F = (0.02 + 0.98 * pow(1.0 - cosI, 5.0)) * 0.85;
  vec3 refl = seaLand(skyR(R), vW, V, R);
  vec3 H = normalize(uSunDir - V); float nh = max(dot(N, H), 0.0); float rgh = mix(0.03, 0.11, 1.0 - det); float a2 = rgh * rgh + sv; float dd = nh * nh * (a2 - 1.0) + 1.0; float ggx = a2 / (3.14159 * dd * dd);
  float sunUp = smoothstep(-0.02, 0.03, uSunDir.y); refl += uSunCol * ggx * 0.012 * sunUp * (1.0 - uCloud * 0.6);
  if (uNightF > 0.0) { vec3 Hm = normalize(uMoonDir - V); float nm = max(dot(N, Hm), 0.0); float rm = mix(0.045, 0.13, 1.0 - det); float am = rm * rm + sv; float dm = nm * nm * (am - 1.0) + 1.0;
    refl += vec3(0.78, 0.84, 1.0) * am / (3.14159 * dm * dm) * 0.0035 * uNightF * smoothstep(0.0, 0.12, uMoonDir.y); }
  if (sunUp * det > 0.001) { float sg = max(dot(R, uSunDir), 0.0); float spk = powAA(sg, 2200.0, sv * 4.0) * smoothstep(0.58, 0.68, vn(p * 2.1 + t * 1.7)) * 60.0 * (1.0 - smoothstep(0.08, 0.3, fw)); refl += uSunCol * spk * sunUp * det; }
  // deep caldera water, a touch lighter close under the cliffs
  float shallow = exp(-max(dRock + (vn(p * 0.012) - 0.5) * 30.0 - 2.0, 0.0) / 14.0);
  vec3 deep = vec3(0.003, 0.034, 0.13), turq = vec3(0.01, 0.12, 0.17); vec3 body = mix(deep, turq, shallow * 0.7);
  vec3 lightC = uSunCol * max(uSunDir.y, 0.0) * 0.5 + uAmbCol * 0.85; vec3 c = refl * F + body * lightC * (1.0 - F);
  float foam = 0.0, surge = 0.0;
  if (dRock < 4.5 || wk + trail > 0.001) { float fn = vn(p * 0.8 + vec2(t * 0.4, 0.0)) * 0.55 + mix(vn(p * 2.3 - t * 0.5), 0.5, smoothstep(0.12, 0.4, fw)) * 0.45; surge = 0.5 + 0.5 * sin(t * 0.8 + p.x * 0.05 + p.y * 0.04);
  foam = (1.0 - smoothstep(0.3, 1.4 + surge * 1.4, dRock)) * smoothstep(0.45, 0.85, fn) * (0.5 + 0.4 * surge) * inR;
  foam = max(foam, clamp(wk * 0.9, 0.0, 1.0) * smoothstep(0.3, 0.7, vn(p * 1.7 + t * 0.6))); foam = max(foam, clamp(trail * 1.1, 0.0, 1.0) * smoothstep(0.25, 0.75, vn(p * 2.2 - t * 0.8))); }
  vec3 foamC = vec3(0.92, 0.95, 0.96) * (uSunCol * max(uSunDir.y, 0.0) * 0.55 + uAmbCol * 0.9); c = mix(c, foamC, clamp(foam, 0.0, 1.0) * (0.9 * det2 + 0.35 * (1.0 - det2)));
  float hf = 1.0 - exp(-dist * uHazeDen); float sa = pow(max(dot(normalize(V.xz + vec2(1e-5)), normalize(uSunDir.xz + vec2(1e-5))), 0.0), 5.0) * uHazeSunAmt;
  c = mix(c, mix(uHazeCol, uHazeSun, sa), hf * 0.45);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  gl_FragColor.rgb = ditherOut(gl_FragColor.rgb);
}`;
// ---------- boats: sloops and a catamaran sailing slowly across the caldera, a motor yacht, each leaving a wake ----------
function stHullGeo(L, B, D) { const N = 16, M = 8, pos = [], idx = [];
  for (let i = 0; i <= N; i++) { const u = i / N, beam = B * 0.5 * Math.pow(Math.sin(Math.min(1, (1 - u) * 1.6 + 0.12) * PI * 0.5), 0.7) * (u > 0.92 ? 0.6 : 1), keel = -D * (0.55 + 0.45 * Math.sin(u * PI)) + (u > 0.85 ? (u - 0.85) * D * 2.5 : 0), sheer = D * 0.45 + (u > 0.7 ? (u - 0.7) * D * 0.8 : 0);
    for (let j = 0; j <= M; j++) { const v = j / M * 2 - 1, a = v * PI * 0.5, x = Math.sin(a) * beam, y = keel + (sheer - keel) * (1 - Math.cos(a)); pos.push(x, Math.min(y, sheer), (u - 0.5) * L); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function stSailGeo(pts, bulge) { const pos = [], idx = []; const [A, B, C] = pts, N = 6;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) { const u = i / N, v = j / N, w = 1 - u - v, p = [0, 1, 2].map(k => A[k] * w + B[k] * u + C[k] * v); p[0] += bulge * Math.sin(PI * Math.min(1, u + v)) * Math.sin(PI * Math.min(1, w + v)) * 4 * u * w; pos.push(...p); }
  const row = i => { let s = 0; for (let k = 0; k < i; k++) s += N + 1 - k; return s; };
  for (let i = 0; i < N; i++) for (let j = 0; j < N - i; j++) { const a = row(i) + j, b = row(i + 1) + j; idx.push(a, b, a + 1); if (j < N - i - 1) idx.push(a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function stBoatMats() { if (MATS.stHull) return; stdMat('stHull', { color: 0xf4f2ec, roughness: 0.35, tile: 1, cast: false }, { key: 'stplain', noWet: true }); stdMat('stSail', { color: 0xf7f5ef, roughness: 0.75, side: THREE.DoubleSide, tile: 1, cast: false }, { key: 'stsail', noWet: true, trans: 0.7 });
  stdMat('stChrome', { color: 0xd8dade, roughness: 0.15, metalness: 1, tile: 1, cast: false }, { key: 'stplain', noWet: true }); stdMat('stBoatDk', { color: 0x1c2228, roughness: 0.15, tile: 1, cast: false }, { key: 'stplain', noWet: true }); stdMat('stDeck', { color: 0xa87848, roughness: 0.6, tile: 1, cast: false }, { key: 'stplain', noWet: true }); }
function stSailBoat(L, cat) { stBoatMats(); const g = new THREE.Group(), k = L / 11, add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
  if (cat) { for (const s of [-1, 1]) add(stHullGeo(L, 1.5 * k, 1.3 * k), MATS.stHull, s * 2.3 * k, 0, 0); add(new THREE.BoxGeometry(5.6 * k, 0.35 * k, 0.6 * L), MATS.stHull, 0, 0.75 * k, 0); add(new THREE.BoxGeometry(3.6 * k, 0.8 * k, 2.6 * k), MATS.stHull, 0, 1.25 * k, 0.4 * k); add(new THREE.BoxGeometry(3.62 * k, 0.3 * k, 2.2 * k), MATS.stBoatDk, 0, 1.35 * k, 0.4 * k); }
  else { add(stHullGeo(L, 3.4 * k, 1.5 * k), MATS.stHull, 0, 0, 0); add(new THREE.BoxGeometry(2.6 * k, 0.12, 7.5 * k), MATS.stDeck, 0, 0.62 * k, -0.4 * k); add(new THREE.BoxGeometry(1.7 * k, 0.5 * k, 2.6 * k), MATS.stHull, 0, 0.95 * k, 0.6 * k); }
  const mz = 1.2 * k, mh = 15 * k, my = cat ? 1.0 * k : 0.6 * k; add(new THREE.CylinderGeometry(0.07 * k, 0.09 * k, mh, 6), MATS.stChrome, 0, my + mh / 2, mz);
  const piv = new THREE.Group(); piv.position.set(0, 0, mz); g.add(piv);
  piv.add(new THREE.Mesh(stSailGeo([[0, my + 1.4 * k, 0], [0, my + mh * 0.97, 0], [0, my + 1.4 * k, -4.5 * k]], 0.45 * k), MATS.stSail));
  const jib = new THREE.Group(); jib.position.set(0, 0, 5.3 * k); g.add(jib);
  jib.add(new THREE.Mesh(stSailGeo([[0, my + 0.5 * k, 0], [0, my + mh * 0.85, mz + 0.1 - 5.3 * k], [0, my + 0.8 * k, -4.9 * k]], 0.35 * k), MATS.stSail));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16 * k, 6, 4), MATS.boatLamp); lamp.position.set(0, my + mh + 0.15, mz); g.add(lamp);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); scene.add(g); return { g, piv, jib }; }
function stMotorYacht() { stBoatMats(); const g = new THREE.Group(), add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); g.add(o); };
  add(stHullGeo(22, 5.4, 2.4), MATS.stHull, 0, 0, 0); add(new THREE.BoxGeometry(4.2, 1.5, 9.5), MATS.stHull, 0, 1.9, 1.0); add(new THREE.BoxGeometry(4.22, 0.55, 8), MATS.stBoatDk, 0, 2.1, 1.0); add(new THREE.BoxGeometry(3.2, 1.1, 5), MATS.stHull, 0, 3.2, 1.6); add(new THREE.BoxGeometry(3.22, 0.42, 4), MATS.stBoatDk, 0, 3.3, 1.6);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 6, 4), MATS.boatLamp); lamp.position.set(0, 5.6, 2.2); g.add(lamp);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); scene.add(g); return g; }
const ST_WIND = [-0.85, 0.5];   // the afternoon meltemi, here a gentle breeze from the north-north-east
function stSailTrim(b, hd) { const fx = Math.sin(hd), fz = -Math.cos(hd), side = Math.sign(fx * ST_WIND[1] - fz * ST_WIND[0]) || 1; b.heel = 0.12 * side; b.piv.rotation.y = 0.4 * side; b.jib.rotation.y = 0.12 * side; }
function buildStBoats() {
  ST.boats = [];
  const R = [{ type: 'sail', a: [-2600, -2900], b: [900, -3900], v: 2.6, L: 12 }, { type: 'sail', a: [300, -1300], b: [-1900, -2300], v: 2.1, L: 10 }, { type: 'cat', a: [-2400, -700], b: [1300, -4300], v: 3.4, L: 14 },
    { type: 'sail', a: [1500, -2700], b: [-500, -4700], v: 2.8, L: 11 }, { type: 'motor', a: [-3300, -500], b: [1700, -3200], v: 6.5, L: 22, wait: [60, 160] }, { type: 'sail', a: [-1800, -5000], b: [1300, -5300], v: 3.0, L: 12 },
    { type: 'sail', a: [700, -900], b: [-700, -1500], v: 1.8, L: 9 }];
  for (const r of R) { let o; if (r.type === 'motor') o = { m: stMotorYacht() }; else { const s = stSailBoat(r.L, r.type === 'cat'); o = { m: s.g, piv: s.piv, jib: s.jib }; }
    ST.boats.push(Object.assign(o, { s: rnd(0.1, 0.8) * Math.hypot(r.b[0] - r.a[0], r.b[1] - r.a[1]), len: r.L, wait: r.wait || [10, 40] }, r)); } }
function stBoatsUpdate(dt) {
  if (!ST.seaU) return; const BP = ST.seaU.uBP.value, BQ = ST.seaU.uBQ.value, t = ENV.time, S = ST.SEA;
  ST.boats.forEach((b, i) => { const L = Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]); b.s += b.v * dt;
    if (b.s > L + 300) { b.s = -rnd(b.wait[0], b.wait[1]) * b.v; const tmp = b.a; b.a = b.b; b.b = tmp; }
    const k = clamp(b.s / L, 0, 1), x = b.a[0] + (b.b[0] - b.a[0]) * k, z = b.a[1] + (b.b[1] - b.a[1]) * k, hd = Math.atan2(b.b[0] - b.a[0], -(b.b[1] - b.a[1])), on = b.s > 0 && b.s < L;
    if (b.piv) stSailTrim(b, hd); b.m.visible = on; const y = S - (x * x + z * z) / 12.72e6;
    b.m.position.set(x, y + 0.15 + Math.sin(t * 1.3 + i) * 0.05, z); b.m.rotation.set(Math.sin(t * 0.9 + i) * 0.015 - (b.type === 'motor' ? 0.03 : 0), -hd + PI, Math.sin(t * 1.1 + i * 2) * 0.02 + (b.heel || 0));
    if (i >= BP.length) return; const wl = b.type === 'motor' ? 300 : 130;
    BP[i].set(x, z, hd, on ? b.v : 0); BQ[i].set(on || b.s > L ? 1 : 0, b.len, wl, b.type === 'motor' ? 3.4 : b.type === 'cat' ? 4.0 : 2.4);
    if (b.s > L) { BP[i].set(b.b[0], b.b[1], hd, b.v); BQ[i].z = Math.max(1, wl - (b.s - L) * 0.9); } }); }
// ---------- clouds: a few fair-weather clouds low over the horizon (Ollie's cumulus, four ways), lit by the sun and hazed by distance ----------
function genStClouds() {
  const W = 512, H = 256, cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; const g = cv.getContext('2d'), im = PH_IMG.cloud;
  if (!im) return null;
  [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([fl, sq], v) => { const ox = (v % 2) * W, oy = Math.floor(v / 2) * H, dh = sq ? H * 0.6 : H * 0.85; g.save(); g.translate(ox + W / 2, oy + H); if (fl) g.scale(-1, 1); g.drawImage(im, 0, im.height * 0.16, im.width, im.height * 0.7, -W / 2, -dh, W, dh); g.restore(); });
  const src = g.getImageData(0, 0, W * 2, H * 2).data, TW = W * 2, TH = H * 2, N = TW * TH, out = new Uint8Array(N * 4), lit = new Float32Array(N), wt = new Float32Array(N), al = new Float32Array(N);
  for (let k = 0; k < N; k++) { const L = (src[k * 4] * 0.3 + src[k * 4 + 1] * 0.59 + src[k * 4 + 2] * 0.11) / 255; al[k] = sstepJS(0.0, 0.78, src[k * 4 + 3] / 255 * L); const w = sstepJS(0.55, 0.88, al[k]); wt[k] = w; lit[k] = clamp((L - 0.42) / 0.55, 0, 1) * w; }
  let A = lit, B = wt; for (let pass = 0; pass < 6; pass++) { A = phBox(A, TW, TH, 2); B = phBox(B, TW, TH, 2); }
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const k = y * TW + x, o = ((TH - 1 - y) * TW + x) * 4, w = wt[k], fill = B[k] > 0.02 ? A[k] / B[k] : 0.6, l = w > 0 ? lit[k] + fill * (1 - w) : fill;
    out[o] = Math.round(clamp(l, 0, 1) * 255); out[o + 1] = Math.round(al[k] * 255); out[o + 2] = 0; out[o + 3] = Math.round(al[k] * 230); }
  const t = new THREE.DataTexture(out, TW, TH, THREE.RGBAFormat); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
function buildStClouds() {
  const tex = genStClouds(); if (!tex) return; const pos = [], uv = [], ctr = [], hz = [], idx = [], list = [];
  // a gap over the sunset so the sun goes down into clear sky; more towards the hills behind
  for (let i = 0; i < 11; i++) { let a = (i / 11) * TAU + rnd(-0.2, 0.2); if (Math.abs(((a - 18.5 * DEG) + PI) % TAU - PI) < 0.35) a += 0.7; const d = rnd(9000, 26000), w = rnd(2600, 5400) * (d / 15000) ** 0.3, y = ST.SEA + rnd(700, 1600); list.push({ x: Math.sin(a) * d, y, z: -Math.cos(a) * d, w, h: w * 0.45, d, v: i % 4 }); }
  list.sort((p, q) => q.d - p.d);
  for (const c of list) { const n = pos.length / 3, u0 = (c.v % 2) * 0.5, v0 = Math.floor(c.v / 2) * 0.5, hzA = 1 - Math.exp(-c.d * 0.00006);
    for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(cx * c.w * 0.5, cy * c.h * 0.5, 0); uv.push(u0 + (cx + 1) * 0.25, 1 - (v0 + (1 - cy) * 0.25)); ctr.push(c.x, c.y, c.z); hz.push(hzA); }
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aC', new THREE.Float32BufferAttribute(ctr, 3)); g.setAttribute('aHz', new THREE.Float32BufferAttribute(hz, 1)); g.setIndex(idx);
  ST.cloudU = { uGrOn: SHU.uGrOn, uGrLift: SHU.uGrLift, uGrGain: SHU.uGrGain, uGrGam: SHU.uGrGam, uGrSat: SHU.uGrSat, uGrCon: SHU.uGrCon, uGrTame: SHU.uGrTame, uGrSoft: SHU.uGrSoft, uGradeN: SHU.uGradeN, tC: { value: tex }, uCSun: { value: new THREE.Color(1, 1, 1) }, uCAmb: { value: new THREE.Color(0.5, 0.55, 0.65) }, uCHaze: { value: new THREE.Color(0.7, 0.75, 0.8) }, uCA: { value: 1 } };
  const m = new THREE.ShaderMaterial({ uniforms: ST.cloudU, transparent: true, depthWrite: false, depthTest: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec3 aC; attribute float aHz; varying vec2 vUv; varying float vHz;\n' + GLSL_UPRIGHT + 'void main(){ vUv = uv; vHz = aHz; gl_Position = projectionMatrix * viewMatrix * vec4(uprightBB(aC, position.xy), 1.0); }',
    fragmentShader: 'uniform sampler2D tC; uniform vec3 uCSun, uCAmb, uCHaze; uniform float uCA; varying vec2 vUv; varying float vHz; void main(){ vec4 t = texture2D(tC, vUv); if (t.a < 0.01) discard; vec3 c = mix(uCAmb * 1.05, uCSun * 0.8 + uCAmb * 0.45, t.r); c = mix(c, uCHaze, vHz); gl_FragColor = vec4(c, t.a * uCA);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n gl_FragColor.rgb *= gl_FragColor.a; }' });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -5; scene.add(mesh); ST.clouds = mesh; }
function stCloudsEnv(el) { if (!ST.cloudU) return; const U = ST.cloudU, cs = SHU.uCloudSun.value, a = SHU.uAmbCol.value, h = SHU.uHazeCol.value, L = ST.look || { cs: [1, 1, 1], ca: [1, 1, 1] };
  U.uCSun.value.setRGB(cs.r * 1.05 * L.cs[0], cs.g * 1.05 * L.cs[1], cs.b * 1.05 * L.cs[2]); U.uCAmb.value.setRGB((a.r * 1.25 + 0.01) * L.ca[0], (a.g * 1.25 + 0.012) * L.ca[1], (a.b * 1.25 + 0.02) * L.ca[2]); U.uCHaze.value.copy(h); U.uCA.value = 0.35 + 0.65 * sstep(-14, -2, el); }
