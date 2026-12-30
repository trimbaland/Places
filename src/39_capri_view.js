// ===================== 39 CAPRI: THE VIEW (sea, Faraglioni, coastline, pines, distant coast, boats) =====================
const CP_LAND = [[700, 700], [700, 160], [260, 110], [120, 60], [66, 0], [62, -45], [36, -92], [-4, -128], [-44, -158], [-76, -196], [-100, -240], [-118, -300], [-128, -345], [-150, -362], [-200, -334], [-290, -322], [-400, -300], [-560, -282], [-760, -300], [-1100, -282], [-1100, 700]];
// the three stacks: Stella (joined to the coast), di Mezzo (with its sea-level arch) and di Fuori
const CP_STACKS = [{ id: 'stella', x: -122, z: -402, rx: 46, rz: 60, h: 109, rot: 0.5, seed: 11, peak: 0.25 }, { id: 'mezzo', x: 2, z: -522, rx: 38, rz: 50, h: 82, rot: -0.3, seed: 23, arch: true, peak: 0.1 }, { id: 'fuori', x: 112, z: -612, rx: 40, rz: 46, h: 104, rot: 0.2, seed: 37, peak: 0.35 }];
function cpHash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function cpN2(x, y) { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); const a = cpHash(ix, iy), b = cpHash(ix + 1, iy), c = cpHash(ix, iy + 1), d = cpHash(ix + 1, iy + 1); return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy; }
function cpFbm(x, y, o) { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < (o || 4); i++) { s += a * cpN2(x * f, y * f); n += a; a *= 0.5; f *= 2.03; } return s / n; }
function cpLandSD(x, z) { const P = CP_LAND; let inside = false, dm = 1e9;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
    const ex = xj - xi, ez = zj - zi, t = clamp(((x - xi) * ex + (z - zi) * ez) / (ex * ex + ez * ez), 0, 1), dx = x - xi - ex * t, dz = z - zi - ez * t; dm = Math.min(dm, Math.hypot(dx, dz)); }
  return inside ? dm : -dm; }
const CP_WL = []; // waterline outline of each stack part, recorded as the stacks are built: { x, z, c, s, r: radii by local angle }
function cpStackSD(x, z) { if (CP_WL.length) { let d = 1e9; for (const W of CP_WL) { const dx = x - W.x, dz = z - W.z, lx = dx * W.c - dz * W.s, lz = dx * W.s + dz * W.c, rr = Math.hypot(lx, lz); if (rr - W.rmax > d) continue; let th = Math.atan2(lz, lx); if (th < 0) th += TAU; const f = th / TAU * W.r.length, i0 = Math.floor(f) % W.r.length, i1 = (i0 + 1) % W.r.length, r = W.r[i0] + (W.r[i1] - W.r[i0]) * (f - Math.floor(f)); d = Math.min(d, rr - r); } return d; }
  let d = 1e9; for (const S of CP_STACKS) { const c = Math.cos(S.rot), s = Math.sin(S.rot), lx = (x - S.x) * c - (z - S.z) * s, lz = (x - S.x) * s + (z - S.z) * c; d = Math.min(d, (Math.hypot(lx / S.rx, lz / S.rz) - 1) * Math.min(S.rx, S.rz)); } return d; }
function cpH(x, z) {
  const d = cpLandSD(x, z); let y;
  if (d <= 0) y = CP.SEA - 4 - Math.min(-d * 0.45, 70);
  else { const n = cpFbm(x * 0.008, z * 0.008, 3), n2 = cpFbm(x * 0.03 + 7, z * 0.03, 3), top = 88 + 34 * n, w = 22 + 26 * n2;
    y = CP.SEA + top * (1 - Math.exp(-Math.pow(d / w, 1.7))) + Math.max(0, d - 110) * 0.24 + (cpFbm(x * 0.045, z * 0.045, 4) - 0.5) * 12 * Math.min(1, d / 14);
    const ledge = Math.sin((y - CP.SEA) * 0.55 + cpN2(x * 0.02, z * 0.02) * 6); y += ledge * 1.4 * Math.min(1, d / 10); }
  // the terrace sits on a flat platform; in front and to the right it falls away steeply
  const inX = x > -13 && x < 8.1, inZ = z > -6.9 && z < 12.5;
  if (inX && inZ) return -0.3;
  if (x < -11 && z > -6.9 && z < 12.5) y = Math.max(Math.min(y, 6), -0.3);
  const tz = Math.max(0, -6.9 - z), tx = Math.max(0, x - 8.1);
  if ((x > -13 || z < -6.9) && z < 13) { const t = Math.hypot(tz, x > 8.1 ? tx : 0) + (x < -13 ? Math.max(0, -13 - x) * 0.2 : 0); if (t > 0) { const cap = (t < 7 ? -0.4 - t * 2.8 : -20 - 62 * (1 - Math.exp(-(t - 7) / 42)) - (t - 7) * 0.22) + (cpN2(x * 0.2, z * 0.2) - 0.5) * Math.min(t, 6) * 0.6 + (cpFbm(x * 0.07, z * 0.07, 3) - 0.5) * 9 * Math.min(1, t / 12); y = Math.min(y, cap); } }
  return y;
}
// distance to rock (land or stacks) over the sea, for the water colour, baked once
function buildCpCoastTex() {
  const N = 512, R = CP.coastRect = [-1000, -1100, 1600, 1400], a = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = R[0] + (i + 0.5) / N * R[2], z = R[1] + (j + 0.5) / N * R[3]; const ls = cpLandSD(x, z), h = ls > -40 ? cpH(x, z) : -1e9, dl = h > CP.SEA ? -1 : Math.max(0, (CP.SEA - h - 4) / 0.45), d = Math.min(dl, cpStackSD(x, z)); const k = (j * N + i) * 4;
    a[k] = Math.round(clamp(d / 220, 0, 1) * 255); a[k + 1] = Math.round(clamp(Math.sqrt(Math.max(d, 0) / 220), 0, 1) * 255); a[k + 2] = d < 0 ? 255 : 0; a[k + 3] = 255; }
  const t = new THREE.DataTexture(a, N, N, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; CP.coastTex = t; }
// ---------- rock material (terrain cliffs and the stacks) ----------
const CP_ROCK_FRAG = `
vec3 cpTri(sampler2D t, vec3 p, vec3 n, float s){ vec3 b = pow(abs(n), vec3(4.0)); b /= (b.x + b.y + b.z); vec3 c = texture2D(t, p.zy * s).rgb * b.x + texture2D(t, p.xz * s).rgb * b.y + texture2D(t, p.xy * s).rgb * b.z; return pow(max(c, vec3(0.0)), vec3(2.2)); } // the photo tiles are stored in sRGB
`;
// v61: triplanar noise for the land (simplex for relief, value noise for colour), as Santorini's cliffs got in v43. The land's
// old noises were 2D noises of sheared domains (xz + y): on the steep ground right of the terrace they drew rows of parallel
// ridges along the slope, which Ollie saw as the ground's "stitching". The stacks keep their own (jointed) look.
const CP_TNOISE = `
vec3 cpSnP(vec3 x){ return mod(((x * 34.0) + 1.0) * x, 289.0); }
float cpSn(vec2 v){ const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy)); vec2 x0 = v - i + dot(i, C.xx); vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.0);
  vec3 p = cpSnP(cpSnP(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0); m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0; vec3 h = abs(x) - 0.5; vec3 ox = floor(x + 0.5); vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g; g.x = a0.x * x0.x + h.x * x0.y; g.yz = a0.yz * x12.xz + h.yz * x12.yw; return 130.0 * dot(m, g); }
float cpTN(vec3 p, vec3 b, float f){ return cpSn(p.zy * f) * b.x + cpSn(p.xz * f + 17.3) * b.y + cpSn(p.xy * f + 41.7) * b.z; }
float cpTV(vec3 p, vec3 b, float f){ return vn(p.zy * f) * b.x + vn(p.xz * f + 17.3) * b.y + vn(p.xy * f + 41.7) * b.z; }
`;
function makeCpRockMat(name, veg, vc) {
  const U = { tRock: { value: TEX.phCliff ? TEX.phCliff.map : null }, uHasT: { value: TEX.phCliff ? 1 : 0 }, uSea: { value: CP.SEA }, uVeg: { value: +veg || 0 }, tCliff2: { value: TEX.cpPhCliff2 ? TEX.cpPhCliff2.map : null }, uHasC2: { value: TEX.cpPhCliff2 ? 1 : 0 }, tHill: { value: TEX.cpPhHill ? TEX.cpPhHill.map : null }, uHasH: { value: TEX.cpPhHill ? 1 : 0 }, tVeg: { value: TEX.cpPhVeg ? TEX.cpPhVeg.map : null }, uHasV: { value: TEX.cpPhVeg ? 1 : 0 } };
  (CP.rockU = CP.rockU || {})[name] = U;
  const tri = name !== 'cpStack', TB = tri ? ' vec3 tb = pow(abs(wn), vec3(4.0)); tb /= (tb.x + tb.y + tb.z); float pxw = length(fwidth(p));' : '';
  const N1 = tri ? 'cpTV(p, tb, 0.045)' : 'vn(p.xz * 0.045 + p.y * 0.03)', N2 = tri ? 'cpTV(p + 5.0, tb, 0.21)' : 'vn(p.xy * 0.21 + p.z * 0.13)';
  const VK = tri ? 'cpTV(p + 2.0, tb, 0.11)' : 'vn(p.xz * 0.11)', VK2 = tri ? 'cpTV(p, tb, 0.009)' : 'vn(p.xz * 0.009)';
  const VC1 = tri ? 'mix(cpTV(p + 3.0, tb, 0.6), 0.5, max(fdv, smoothstep(0.18, 0.55, pxw)))' : 'mix(vn(p.xz * 0.6), 0.5, fdv)', VC2 = tri ? 'mix(cpTV(p + 9.0, tb, 2.3), 0.5, max(fdv, smoothstep(0.05, 0.15, pxw)))' : 'mix(vn(p.xz * 2.3), 0.5, fdv)';
  const BUMP = tri ? `vec3 wn2 = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz); vec3 tb2 = pow(abs(wn2), vec3(4.0)); tb2 /= (tb2.x + tb2.y + tb2.z); float px = length(fwidth(vWPos));
  float h = cpTN(vWPos, tb2, 0.12) * 2.4 * (0.4 + 0.6 * fd) * (1.0 - smoothstep(1.4, 4.5, px)); if (px < 0.55 && fd < 1.0) h += cpTN(vWPos + 7.0, tb2, 0.9) * 0.3 * (1.0 - fd) * (1.0 - smoothstep(0.17, 0.55, px)) ; if (uLite < 0.5 && px < 0.17 && fd < 1.0) h += cpTN(vWPos + 13.0, tb2, 2.7) * 0.15 * (1.0 - fd) * (1.0 - smoothstep(0.05, 0.17, px));`
    : 'float h = vn(vWPos.xz * 0.12 + vWPos.y * 0.09) * 5.0 * (0.4 + 0.6 * fd) + vn(vWPos.xz * 0.9 + vWPos.y * 0.7) * 0.6 * (1.0 - fd) ; if (uLite < 0.5) h += vn(vWPos.zy * 2.7 + vWPos.x * 1.9) * 0.3 * (1.0 - fd);';
  return stdMat(name, { color: 0xffffff, roughness: 0.9, tile: 1, vertexColors: !!vc }, { key: 'cprk' + name, extraUniforms: U, fragPars: GLSL_NOISE + 'uniform sampler2D tRock, tVeg, tCliff2, tHill; uniform float uHasT, uSea, uVeg, uHasV, uHasC2, uHasH;\n' + CP_ROCK_FRAG + (tri ? CP_TNOISE : ''),
    mapFrag: `#include <map_fragment>
if (uLite > 0.5) { // v84: the headset's rock: one photo read each for rock and scrub (6 texture reads, not 12), a third of the noise
  vec3 wn = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz); vec3 p = vWPos; float hy = p.y - uSea;
  float fdv = clamp(length(vViewPosition) / 380.0, 0.0, 1.0);${TB} float n1 = ${N1};
  vec3 lime = mix(vec3(0.36, 0.31, 0.235), vec3(0.47, 0.42, 0.33), n1); lime = mix(lime, vec3(0.42, 0.24, 0.12), smoothstep(0.62, 0.85, vn(p.xy * 0.06 + 3.0)) * 0.45);
  if (uHasT > 0.5) { vec3 tc = cpTri(tRock, p, wn, 0.045); float tl = dot(tc, vec3(0.3, 0.59, 0.11)); lime *= mix(vec3(1.0), tc / max(tl, 0.02), 0.55) * (0.6 + 1.1 * tl); }
  float wet = 1.0 - smoothstep(0.6, 1.8, hy + 0.4 * sin(p.x * 0.3 + uTime * 0.6)); float salt = smoothstep(1.2, 2.2, hy) * (1.0 - smoothstep(2.6, 5.0, hy));
  lime = mix(lime, lime * vec3(1.06, 1.04, 0.98) + 0.05, salt * 0.6); lime = mix(lime, vec3(0.05, 0.045, 0.035), wet * 0.85);
  float vlo = mix(0.5, 0.26, clamp((uVeg - 0.45) / 0.55, 0.0, 1.0)); float vegK = smoothstep(vlo, vlo + 0.28, wn.y + (n1 - 0.5) * 0.5) * smoothstep(0.35, 0.6, ${VK2} * 0.7 + 0.25 + 0.3 * uVeg - 0.08) * smoothstep(3.0, 9.0, hy);
  vec3 veg = vec3(0.06, 0.07, 0.027); if (uHasV > 0.5) { vec3 vt = cpTri(tVeg, p, wn, 0.032); veg = mix(veg, vt * vec3(1.0, 1.02, 0.95), 0.85); }
  veg *= mix(vec3(0.52, 0.6, 0.5), vec3(1.25, 1.18, 1.0), smoothstep(0.3, 0.75, vn(p.xz * 0.0019 + 7.0)));
  lime *= 1.0 - 0.16 * uVeg; diffuseColor.rgb = mix(lime, veg, vegK * (0.55 + 0.45 * min(uVeg, 1.0))); }
else { vec3 wn = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz); vec3 p = vWPos; float hy = p.y - uSea;
  float fdv = clamp(length(vViewPosition) / 380.0, 0.0, 1.0);${TB} float n1 = ${N1}, n2 = mix(${N2}, 0.5, fdv), n3 = mix(vn(vec2(p.x + p.z, p.y * 0.12) * 0.35), 0.5, fdv);
  vec3 lime = mix(vec3(0.36, 0.31, 0.235), vec3(0.47, 0.42, 0.33), n1); lime = mix(lime, vec3(0.26, 0.25, 0.235), smoothstep(0.55, 0.8, n2) * 0.55);
  lime = mix(lime, vec3(0.42, 0.24, 0.12), smoothstep(0.62, 0.85, vn(p.xy * 0.06 + 3.0)) * 0.45);
  { float sk = vn(vec2((p.x + p.z) * 0.19, p.y * 0.011)), sg = vn(vec2((p.x - p.z) * 0.27 + 5.0, p.y * 0.016)); float vert = 1.0 - abs(wn.y);
    lime = mix(lime, lime * vec3(1.2, 0.97, 0.74), smoothstep(0.52, 0.8, sk) * 0.65 * vert); lime = mix(lime, lime * vec3(0.6, 0.6, 0.62), smoothstep(0.58, 0.84, sg) * 0.55 * vert); } lime *= 1.0 - 0.32 * smoothstep(0.55, 0.85, n3) * (1.0 - wn.y);
  if (uHasT > 0.5) { vec3 tc = cpTri(tRock, p, wn, 0.045); float tl = dot(tc, vec3(0.3, 0.59, 0.11)); lime *= mix(vec3(1.0), tc / max(tl, 0.02), 0.55) * (0.6 + 1.1 * tl); }
  float fdm = smoothstep(90.0, 420.0, length(vViewPosition)); if (uHasC2 > 0.5) { vec3 tm = cpTri(tCliff2, p, wn, 1.0 / 150.0); lime = mix(lime, tm * vec3(1.55, 1.45, 1.22), 0.72 * fdm); }
  float wet = 1.0 - smoothstep(0.6, 1.8, hy + 0.4 * sin(p.x * 0.3 + uTime * 0.6)); float salt = smoothstep(1.2, 2.2, hy) * (1.0 - smoothstep(2.6, 5.0, hy));
  lime = mix(lime, lime * vec3(1.06, 1.04, 0.98) + 0.05, salt * 0.6); lime = mix(lime, vec3(0.05, 0.045, 0.035), wet * 0.85);
  float vlo = mix(0.5, 0.26, clamp((uVeg - 0.45) / 0.55, 0.0, 1.0)); float vegK = smoothstep(vlo, vlo + 0.28, wn.y + (n1 - 0.5) * 0.5) * smoothstep(0.35, 0.6, mix(${VK}, ${VK2} * 0.7 + 0.25, fdv) + 0.3 * uVeg - 0.08) * smoothstep(3.0, 9.0, hy);
  vec3 veg = mix(vec3(0.035, 0.05, 0.018), vec3(0.08, 0.09, 0.035), ${VC1}) * (0.7 + 0.5 * ${VC2});
  if (uHasV > 0.5) { vec3 vt = cpTri(tVeg, p, wn, 0.032); veg = mix(veg, vt * vec3(1.0, 1.02, 0.95), 0.85); }
  { float mac = vn(p.xz * 0.0019 + 7.0) * 0.6 + vn(p.xz * 0.0061) * 0.4; veg *= mix(vec3(0.52, 0.6, 0.5), vec3(1.25, 1.18, 1.0), smoothstep(0.3, 0.75, mac)); }
  if (uHasH > 0.5) { vec3 th = cpTri(tHill, p, wn, 1.0 / 360.0); veg = mix(veg, th * vec3(1.05, 1.08, 1.0), smoothstep(180.0, 850.0, length(vViewPosition))); }
  lime *= 1.0 - 0.16 * uVeg; diffuseColor.rgb = mix(lime, veg, vegK * (0.55 + 0.45 * min(uVeg, 1.0))); }`,
    afterNormal: `{ vec3 vp = -vViewPosition; float fd = clamp(length(vp) / 120.0, 0.0, 1.0); ${BUMP}
  vec3 dpx = dFdx(vp), dpy = dFdy(vp); float hx = dFdx(h), hyy = dFdy(h); vec3 bn1 = cross(dpy, normal), bn2 = cross(normal, dpx); float bdet = dot(dpx, bn1); vec3 bgr = sign(bdet) * (hx * bn1 + hyy * bn2); normal = normalize(abs(bdet) * normal - bgr * 1.6 / (1.0 + length(vp) * 0.04) * (1.0 - smoothstep(250.0, 700.0, length(vp)))); }` }); }
// ---------- terrain ----------
function buildCpTerrain() {
  const xs = gridAxis(-1100, 700, -40, 60, 1.5, 1.055), zs = gridAxis(-1100, 700, -70, 30, 1.5, 1.055), NX = xs.length, NZ = zs.length, pos = new Float32Array(NX * NZ * 3), idx = [];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = (j * NX + i) * 3; pos[k] = xs[i]; pos[k + 1] = cpH(xs[i], zs[j]); pos[k + 2] = zs[j]; }
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; if (pos[a * 3 + 1] < CP.SEA - 30 && pos[(a + NX + 1) * 3 + 1] < CP.SEA - 30) continue; idx.push(a, a + NX, a + 1, a + 1, a + NX, a + NX + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, makeCpRockMat('cpLand', true)); m.receiveShadow = true; m.castShadow = false; scene.add(m); CP.land = m; CP.landXs = xs; CP.landZs = zs; }
// ---------- the Faraglioni ----------
function cpStackGeo(S, cx, cz, rx, rz, y0, y1, seed, prof, o) { // a sea stack: jointed limestone with flat faces, stepped ledges and a scrubby crown
  o = o || {}; const NA = 96, NH = 60, pos = [], idx = [], H = y1 - y0, c0 = Math.cos(S.rot), s0 = Math.sin(S.rot);
  let rs = Math.floor(seed * 9973 + 17); const R = () => (rs = (rs * 16807) % 2147483647) / 2147483647; for (let k = 0; k < 4; k++) R();
  const K = o.k || 8 + Math.floor(R() * 4), ang = [], base = []; for (let k = 0; k < K; k++) { ang.push((k + 0.5 + (R() - 0.5) * 0.62) / K * TAU); base.push(0.86 + R() * 0.3); }
  const NT = o.tiers || 5, tY = [0], tW = [0], tR = []; for (let t = 1; t < NT; t++) { tY.push(t / NT + (R() - 0.5) * 0.55 / NT); tW.push(0.012 + R() * 0.05); } tY.push(2);
  for (let t = 0; t < NT; t++) tR.push(base.map(b => b * (t === 0 ? 1 : 0.84 + R() * 0.22)));
  const joints = []; for (let k = 0; k < 5; k++) joints.push({ a: R() * TAU, w: 0.025 + R() * 0.035, d: 0.035 + R() * 0.05, lo: R() * 0.35, hi: 0.5 + R() * 0.32 });
  const lean = o.lean === undefined ? 0.1 : o.lean, lx0 = (R() - 0.5) * lean, lz0 = (R() - 0.5) * lean, topJit = R() * 10;
  const ell = th => 1 / Math.hypot(Math.cos(th) / rx, Math.sin(th) / rz);
  const poly = (rad, th) => { let k = K - 1; for (let i = 0; i < K; i++) if (ang[i] <= th) k = i; const k2 = (k + 1) % K, a1 = ang[k], a2 = ang[k2], r1 = rad[k] * ell(a1), r2 = rad[k2] * ell(a2);
    const p1x = Math.cos(a1) * r1, p1y = Math.sin(a1) * r1, ex = Math.cos(a2) * r2 - p1x, ey = Math.sin(a2) * r2 - p1y, dx = Math.cos(th), dy = Math.sin(th), den = dx * ey - dy * ex; return Math.abs(den) < 1e-9 ? r1 : (p1x * ey - p1y * ex) / den; };
  const prf = t => prof === 'peak' ? (t < 0.3 ? 1 - 0.05 * t : 1 - Math.pow((t - 0.3) / 0.7, 1.25) * 0.86) : prof === 'flat' ? (t < 0.86 ? 1 - 0.07 * t : Math.sqrt(Math.max(0, 1 - ((t - 0.86) / 0.14) ** 2)) * 0.94) : (t < 0.7 ? 1 - 0.08 * t : Math.sqrt(Math.max(0, 1 - ((t - 0.7) / 0.3) ** 2 * 0.95)) * 0.94);
  const jw = Math.round((CP.SEA - y0) / H * NH), wl = [];
  for (let j = 0; j <= NH; j++) { const t = j / NH, y = y0 + H * t, pt = Math.max(prf(t), 0.04); let ti = 0; for (let q = 1; q < NT; q++) if (t >= tY[q]) ti = q;
    const bl = ti > 0 ? sstepJS(tY[ti], tY[ti] + tW[ti], t) : 1, tf = (t - tY[ti]) / Math.max(0.05, Math.min(1, tY[ti + 1]) - tY[ti]);
    for (let i = 0; i <= NA; i++) { const th = (i % NA) / NA * TAU, ct = Math.cos(th), st = Math.sin(th);
      let r = ti > 0 ? poly(tR[ti - 1], th) * (1 - bl) + poly(tR[ti], th) * bl : poly(tR[0], th); const top = sstepJS(0.62, 0.92, t); r = r * (0.84 - 0.6 * top) + ell(th) * (0.16 + 0.6 * top); r *= 1 - 0.035 * tf;
      const qx = ct * (rx + rz) * 0.5, qz = st * (rx + rz) * 0.5;
      r *= 1 + ((cpFbm(qx * 0.05 + seed, y * 0.045, 4) + cpFbm(qz * 0.05 - seed, y * 0.045 + 7, 4) - 1) * 0.09 + (cpFbm(qx * 0.21, y * 0.17 + seed, 3) + cpFbm(qz * 0.21 + 3, y * 0.17, 3) - 1) * 0.035) * (1 - 0.65 * top);
      for (const J of joints) { let da = Math.abs(th - J.a); da = Math.min(da, TAU - da); if (da < J.w && t > J.lo && t < J.hi) r *= 1 - J.d * (1 - (da / J.w) ** 2) * sstepJS(J.lo, J.lo + 0.06, t) * sstepJS(J.hi, J.hi - 0.06, t); }
      const lp = y * 0.13 + cpN2(qx * 0.04, qz * 0.04 + seed) * 1.4, ld = lp - Math.floor(lp); r *= 1 - 0.02 * Math.pow(0.5 + 0.5 * Math.cos(ld * TAU), 6) * (o.ledge === undefined ? 1 : o.ledge);
      const hs = y - CP.SEA; if (hs > -2 && hs < 3) r *= 1 - 0.07 * (1 - Math.abs(hs - 0.5) / 2.5); if (t < 0.07 && y0 < CP.SEA) r *= 1 + (0.07 - t) * 3.4;
      r *= pt; const yy = y + (t > 0.86 ? (cpN2(qx * 0.08 + topJit, qz * 0.08) - 0.5) * H * 0.07 * (t - 0.86) / 0.14 : 0);
      if (j === jw && i < NA) wl.push(r); const lx = ct * r + lx0 * H * t * t, lz = st * r + lz0 * H * t * t; pos.push(cx + lx * c0 + lz * s0, yy, cz - lx * s0 + lz * c0); } }
  if (jw > 0 && jw < NH) { const tw = jw / NH, ox = lx0 * H * tw * tw, oz = lz0 * H * tw * tw; CP_WL.push({ x: cx + ox * c0 + oz * s0, z: cz - ox * s0 + oz * c0, c: c0, s: s0, r: wl, rmax: Math.max(...wl) }); }
  for (let j = 0; j < NH; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const top = pos.length / 3; let sx = 0, sy = 0, sz = 0; for (let i = 0; i < NA; i++) { const k = (NH * (NA + 1) + i) * 3; sx += pos[k]; sy += pos[k + 1]; sz += pos[k + 2]; } pos.push(sx / NA, sy / NA + H * 0.01, sz / NA);
  for (let i = 0; i < NA; i++) { const a = NH * (NA + 1) + i; idx.push(a, top, a + 1); }
  if (y0 > CP.SEA) { const bot = pos.length / 3; let bx = 0, bz = 0; for (let i = 0; i < NA; i++) { bx += pos[i * 3]; bz += pos[i * 3 + 2]; } pos.push(bx / NA, y0 + Math.min(7, H * 0.1), bz / NA); for (let i = 0; i < NA; i++) idx.push(i + 1, bot, i); } // underside of a mass that sits on legs: a shallow vault
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function buildCpStacks() {
  const M = makeCpRockMat('cpStack', 0.45), parts = []; CP_WL.length = 0;
  for (const S of CP_STACKS) { const y0 = CP.SEA - 14, y1 = CP.SEA + S.h;
    if (S.id === 'stella') { parts.push(cpStackGeo(S, S.x, S.z, S.rx, S.rz, y0, y1, S.seed, 'round')); parts.push(cpStackGeo(S, S.x - 34, S.z + 46, S.rx * 0.62, S.rz * 0.55, y0, CP.SEA + S.h * 0.62, S.seed + 4, 'round', { lean: 0.2 })); }
    else if (!S.arch) parts.push(cpStackGeo(S, S.x, S.z, S.rx, S.rz, y0, y1, S.seed, 'peak', { lean: 0.18 }));
    else { const ax = Math.cos(S.rot), az = -Math.sin(S.rot), off = 21.5; // two legs either side of the tunnel, kept inside the outline of the mass bridging above it
      for (const k of [-1, 1]) parts.push(cpStackGeo(S, S.x + ax * off * k, S.z + az * off * k, S.rx * 0.4, S.rz * 0.88, y0, CP.SEA + 30, S.seed + k * 5, 'flat', { ledge: 0.5, lean: 0.03 }));
      parts.push(cpStackGeo(S, S.x, S.z, S.rx * 1.02, S.rz, CP.SEA + 16, y1, S.seed, 'flat')); } }
  const m = new THREE.Mesh(mergeGeos(parts), M); m.castShadow = false; m.receiveShadow = false; scene.add(m); CP.stacks = m; }
// ---------- vegetation on the slopes: stone pines, scrub, prickly pear and agave near the parapet ----------
function buildCpSlopes() {
  const C = cpCards(), P = cpCards(); let n = 0;
  for (let k = 0; k < 9000 && n < 300; k++) { const x = rnd(-700, 260), z = rnd(-430, 320); if (x > -14 && x < 9 && z > -7 && z < 13) continue; const d = cpLandSD(x, z); if (d < 18) continue; const y = cpH(x, z), yx = cpH(x + 2, z), yz = cpH(x, z + 2), sl = Math.hypot(yx - y, yz - y) / 2;
    if (sl > 0.9 || y < CP.SEA + 18) continue; if (cpFbm(x * 0.01, z * 0.01, 3) < 0.42) continue; const dist = Math.hypot(x, z), s = rnd(0.8, 1.3) * (dist < 120 ? 1 : 1.15), T = !!CP.treeM, kind = rnd(), oak = T && kind > 0.62, cyp = T && kind > 0.94, w = (cyp ? 2.6 : oak ? 8.5 : T ? 10.5 : 9) * s, h = (cyp ? 13 : oak ? 8 : T ? 10.5 : 11) * s, cell = cyp ? 4 : oak ? (rnd() < 0.5 ? 1 : 7) : T ? (rnd() < 0.5 ? 0 : 6) : (rnd() < 0.5 ? 7 : 8), a = Math.atan2(x, z);
    for (const q of [0, PI / 2]) cpCard(P, x, y + h * 0.5 - 0.5, z, w, h, cell, 0, a + q, 0, false, [rnd(0.85, 1.05), 1, rnd(0.85, 1)]); n++; }
  for (let k = 0; k < 4000; k++) { const x = rnd(-120, 90), z = rnd(-120, 60); if (x > -13.5 && x < 8.6 && z > -7.2 && z < 13) continue; const d = cpLandSD(x, z); if (d < 4) continue; const y = cpH(x, z); if (y > -0.2 || y < CP.SEA + 3) continue;
    const yx = cpH(x + 1, z), yz = cpH(x, z + 1), sl = Math.hypot(yx - y, yz - y); if (sl > 2.2) continue; if (cpFbm(x * 0.06 + 3, z * 0.06, 3) < 0.4) continue; const s = rnd(1.2, 2.6) * (1 + Math.hypot(x, z) / 80);
    if (CP.treeM) { const r = rnd(), cl = r < 0.55 ? (rnd() < 0.5 ? 2 : 8) : r < 0.8 ? 3 : r < 0.9 ? 1 : 0, sz = cl < 2 ? s * 2.2 : s; cpCard(C, x, y + sz * 0.5 - 0.15, z, sz * 1.1, sz, cl, 0, Math.atan2(x, z) + rnd(-0.4, 0.4), 0, false, [rnd(0.85, 1.05), rnd(0.9, 1.05), rnd(0.85, 1)]); }
    else cpCard(C, x, y + s * 0.35, z, s * 1.4, s, 6, 0, Math.atan2(x, z) + rnd(-0.4, 0.4), 0, false, [rnd(0.8, 1.1), rnd(0.85, 1.05), rnd(0.8, 1)]); }
  if (CP.treeM) { // cypresses standing behind the villa, and agave with prickly pear just over the parapet
    for (const [x, z, s] of [[10.9, -3.9, 1.0], [11.9, -0.9, 1.15], [-13.6, -9.8, 1.05], [-15.6, -8.2, 0.9]]) { const y = cpH(x, z); for (const q of [0, PI / 2]) cpCard(P, x, y + 6.5 * s - 0.3, z, 2.6 * s, 13 * s, 4, 0, q + 0.4, 0, false); }
    for (const [x, z] of [[3.2, -8.2], [-2.6, -8.6], [9.2, -2.4], [9.8, 3.4], [6.0, -9.5], [-5.5, -9.0], [10.5, -0.5]]) { const y = cpH(x, z), s = rnd(1.4, 2.0); for (const q of [0, PI / 2]) cpCard(C, x, y + s * 0.4 - 0.1, z, s * 1.25, s, 5, 0, q + rnd(TAU), 0, false); } }
  CP.pines = cpCardsMesh(P, CP.treeM || CP.leafM, false); CP.scrub = cpCardsMesh(C, CP.treeM || CP.leafM, false);
  // prickly pear and agave just over the parapet
  const pad = new THREE.SphereGeometry(0.16, 10, 8); pad.scale(1, 1.3, 0.28); const padM = stdMat('cpPad', { color: 0x5f7f3a, roughness: 0.65, tile: 1 });
  if (!CP.treeM) for (const [x0, z0] of [[3.2, -8.2], [-2.6, -8.6], [9.2, -2.4], [9.8, 3.4]]) { const y0 = cpH(x0, z0); const add = (x, y, z, a, b, dep) => { SB.add(pad, padM, mtx(x, y, z, a, b, 0)); if (dep > 2) return; for (let i = 0; i < 2; i++) { const ra = a + rnd(-0.7, 0.7), rb = b + rnd(-0.8, 0.8); add(x + Math.sin(rb) * 0.16, y + 0.32, z + Math.cos(rb) * 0.16, ra, rb, dep + 1); } };
    add(x0, y0 + 0.2, z0, 0, rnd(TAU), 0); add(x0 + 0.4, y0 + 0.2, z0 + 0.2, 0.3, rnd(TAU), 1); }
  const ag = new THREE.ConeGeometry(0.07, 1.0, 4); ag.translate(0, 0.5, 0); const agM = stdMat('cpAgave', { color: 0x7d9a8a, roughness: 0.55, tile: 1 });
  if (!CP.treeM) for (const [x0, z0] of [[6.0, -9.5], [-5.5, -9.0], [10.5, -0.5]]) { const y0 = cpH(x0, z0); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, t = 0.5 + 0.5 * (i % 3) / 2; SB.add(ag, agM, mtx(x0, y0, z0, 0.9 * t, a, 0, 1, 0.9 + 0.4 * (1 - t), 1)); } }
}
// a few whitewashed houses on the hillside to the left
function buildCpHouses() {
  const M = stdMat('cpHouse', { color: 0xf2ece0, roughness: 0.9, tile: 1 }), W = MATS.window, pts = [];
  for (let k = 0; k < 400 && pts.length < 26; k++) { const x = rnd(-700, -150), z = rnd(-260, 200); if (cpLandSD(x, z) < 45) continue; const y = cpH(x, z), sl = Math.abs(cpH(x + 6, z) - y) + Math.abs(cpH(x, z + 6) - y); if (sl > 9) continue; if (pts.some(p => Math.hypot(p[0] - x, p[2] - z) < 28)) continue; pts.push([x, y, z]); }
  for (const [x, y, z] of pts) { const w = rnd(7, 14), d = rnd(6, 11), h = rnd(5, 8), r = rnd(TAU); SB.add(boxF(w, h + 4, d), M, mtx(x, y + h / 2 - 2, z, 0, r, 0)); if (rnd() < 0.4) SB.add(boxF(w * 0.5, h * 0.5, d * 0.6), M, mtx(x + Math.cos(r) * w * 0.2, y + h + h * 0.25 - 2, z - Math.sin(r) * w * 0.2, 0, r, 0));
    for (let i = 0; i < 3; i++) SB.add(new THREE.PlaneGeometry(0.9, 1.2), W, mtx(x + Math.sin(r) * (d / 2 + 0.05) + Math.cos(r) * (i - 1) * w * 0.28, y + h * 0.55 - 1, z + Math.cos(r) * (d / 2 + 0.05) - Math.sin(r) * (i - 1) * w * 0.28, 0, r, 0)); }
}
// ---------- the distant coast (Punta Campanella and the mountains beyond), with lights at night ----------
function buildCpDistant() {
  const parts = [], M = stdMat('cpFar', { color: 0x5a6a5a, roughness: 1, tile: 1, cast: false, receive: false }, { key: 'cpfar', noWet: true });
  const ridge = (a0, a1, dist, h0, seed) => { const N = 120, pos = [], idx = []; for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N, d = dist * (1 + 0.15 * Math.sin(i * 0.17 + seed)), x = Math.sin(a) * d, z = -Math.cos(a) * d, drop = d * d / (2 * 6.36e6);
      const hh = h0 * (0.35 + 0.65 * cpFbm(i * 0.05 + seed, seed, 4)) * Math.min(1, Math.min(i, N - i) / 14 + 0.25); pos.push(x, CP.SEA - drop - 40, z, x, CP.SEA - drop + hh, z); }
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); parts.push(g); };
  ridge(-1.95, -1.25, 7500, 320, 1); ridge(-2.25, -1.05, 26000, 1250, 5); ridge(-0.9, -0.5, 42000, 900, 9);
  const m = new THREE.Mesh(mergeGeos(parts), M); m.frustumCulled = false; scene.add(m); CP.far = m;
  const lp = []; for (let i = 0; i < 160; i++) { const a = rnd(-2.2, -1.1), d = rnd(6500, 27000), drop = d * d / 12.72e6; lp.push(Math.sin(a) * d, CP.SEA - drop + rnd(2, 60) * (d > 9000 ? 3 : 1), -Math.cos(a) * d); }
  for (const v of (CP.villageSpots || [])) if (Math.random() < 0.55) lp.push(v[0], v[1], v[2]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  CP.farLights = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffc27a, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false })); scene.add(CP.farLights); }
// ---------- the western headland across the bay (Monte Solaro's flank): the sun goes down behind it ----------
const CP_WEST = [[63, 2450, 150, 380], [74, 2750, 185, 600], [90, 3300, 580, 900], [102, 3900, 470, 1100], [95, 5200, 420, 1400]]; // bearing° from -Z towards +X, distance, height, width (m)
function cpWestH(x, z) { let h = -80; for (const [b, d, H, w] of CP_WEST) { const r = b * DEG, q = Math.hypot(x - Math.sin(r) * d, z + Math.cos(r) * d) / w; h = Math.max(h, H * Math.exp(-Math.pow(q, 1.5)) - 40); }
  if (h > -40) { const m = Math.min(1, (h + 40) / 140); let rg = 0, am = 1, f = 0.0019; for (let o = 0; o < 3; o++) { const n = cpN2(x * f + 31 + o * 7, z * f - 17); rg += am * (1 - Math.abs(2 * n - 1)) ** 1.6; am *= 0.45; f *= 2.0; }
    h += (cpFbm(x * 0.0035 + 11, z * 0.0035, 5) - 0.5) * 90 * m + (rg - 0.62) * 85 * m * Math.min(1, h / 160 + 0.4) + (cpFbm(x * 0.018 + 3, z * 0.018, 3) - 0.5) * 16; }
  return h > 0 ? h + 48 * sstepJS(0, 12, h) : h - 10; } // metres above the sea; the shoreline is a cliff, as all round Capri
function buildCpWest() {
  const xs = [], zs = []; for (let x = 1300; x <= 6200; x += 36) xs.push(x); for (let z = -2400; z <= 3200; z += 36) zs.push(z);
  const NX = xs.length, NZ = zs.length, pos = new Float32Array(NX * NZ * 3), hh = new Float32Array(NX * NZ), idx = [];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, x = xs[i], z = zs[j], h = cpWestH(x, z); hh[k] = h; pos[k * 3] = x; pos[k * 3 + 1] = CP.SEA + h - (x * x + z * z) / 12.72e6; pos[k * 3 + 2] = z; }
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i; if (Math.max(hh[a], hh[a + 1], hh[a + NX], hh[a + NX + 1]) < -15) continue; idx.push(a, a + NX, a + 1, a + 1, a + NX, a + NX + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(NX * NZ * 2), 2));
  { const cl = new Float32Array(NX * NZ * 3); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, H = q => hh[Math.min(NZ - 1, Math.max(0, q[1])) * NX + Math.min(NX - 1, Math.max(0, q[0]))], lap = (H([i - 2, j]) + H([i + 2, j]) + H([i, j - 2]) + H([i, j + 2])) / 4 - hh[k], ao = clamp(1 - lap / 22, 0.55, 1.15); cl[k * 3] = ao; cl[k * 3 + 1] = ao; cl[k * 3 + 2] = ao * 0.98; } g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); }
  const m = new THREE.Mesh(g, makeCpRockMat('cpWest', 1.9, true)); scene.add(m); CP.west = m; buildCpVillage();
  // the angle of the skyline in every direction, so the sunlight can go when the sun drops behind the land
  const T = new Float32Array(360), ey = 1.2; for (let a = 0; a < 360; a++) { const dx = Math.sin(a * DEG), dz = -Math.cos(a * DEG); let best = -2; for (let d = 30; d < 9000; d *= 1.035) { const x = dx * d, z = dz * d, h = Math.max(cpH(x, z), CP.SEA + cpWestH(x, z)) - d * d / 12.72e6; best = Math.max(best, Math.atan2(h - ey, d) / DEG); } T[a] = best; } CP.hz = T; }
function cpSkyline(sd) { if (!CP.hz) return -1; let a = Math.atan2(sd.x, -sd.z) / DEG; a = (a + 360) % 360; const i = Math.floor(a), f = a - i; return CP.hz[i % 360] * (1 - f) + CP.hz[(i + 1) % 360] * f; }
// ---------- the sea ----------
function buildCpSea() {
  const NA = 144, rs = [0]; let r = 12, s = 2.0; while (r < 46000) { rs.push(r); s *= 1.045; r += s; } rs.push(46000);
  const pos = [], idx = []; for (let j = 0; j < rs.length; j++) for (let i = 0; i <= NA; i++) { const a = i / NA * TAU; pos.push(Math.sin(a) * rs[j], 0, -Math.cos(a) * rs[j]); }
  for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const BP = [], BQ = []; for (let i = 0; i < 10; i++) { BP.push(new THREE.Vector4(0, 0, 0, 0)); BQ.push(new THREE.Vector4(0, 0, 0, 0)); }
  CP.landR = seaReflInit(CP.SEA, 512);   // v59: the stacks, cliffs, coasts and boats reflected in the sea
  CP.seaU = Object.assign({}, SHU, { tN: { value: TEX.waterN }, tCoast: { value: CP.coastTex }, uCoastR: { value: new THREE.Vector4(...CP.coastRect) }, uSeaY: { value: CP.SEA }, uBP: { value: BP }, uBQ: { value: BQ } }, seaReflU(CP.landR));
  const mat = new THREE.ShaderMaterial({ uniforms: CP.seaU,
    vertexShader: 'uniform float uSeaY; varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); float d2 = dot(wp.xz, wp.xz); wp.y = uSeaY - d2 / 12.72e6; vW = vec3(wp.x, uSeaY, wp.z); vW.y = wp.y; gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: 'uniform float uTime; uniform vec3 uHazeCol, uHazeSun, uAmbCol; uniform float uHazeDen, uHazeSunAmt; uniform sampler2D tN, tCoast; uniform vec4 uCoastR; uniform float uSeaY; uniform vec4 uBP[10]; uniform vec4 uBQ[10]; uniform float uLite;\nvarying vec3 vW;\n' + GLSL_NOISE + GLSL_SKY + GLSL_SKYR + GLSL_SPECAA + GLSL_SEAREFL + CP_SEA_FRAG,
    depthWrite: true, extensions: { derivatives: true, shaderTextureLOD: true } });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 3; m.userData.cutSea = CP.seaU.uSeaY.value; scene.add(m); CP.sea = m;   // after everything solid (it was drawn first, then covered by the terrace and the cliffs)
  for (const f of [CP.land, CP.west, CP.stacks, CP.far]) if (f) f.renderOrder = 2; }
const CP_SEA_FRAG = `
// travelling swell: deep-water waves move at c = sqrt(g L / 2 pi), so a 40 m swell rolls in at ~8 m/s and 7 m chop at ~3 m/s.
// Each one fades out once it is smaller than a few pixels (fw = metres per pixel), so the sea moves without crawling.
vec2 cpSwell(vec2 p, float t, float L, vec2 d, float s, float fw){ float k = 6.2832 / L, w = sqrt(9.81 * k), ph = k * dot(d, p) - w * t; return -d * (s * cos(ph) * (1.0 - smoothstep(L / 12.0, L / 4.0, fw))); }
float cpWake(vec2 p, out float trail){ float w = 0.0; trail = 0.0;
  for (int i = 0; i < 10; i++) { vec4 b = uBP[i]; vec4 q = uBQ[i]; if (q.x < 0.5) continue; vec2 f = vec2(sin(b.z), -cos(b.z)); vec2 rt = vec2(-f.y, f.x); vec2 d = p - b.xy; float bk = -dot(d, f) - q.y * 0.45; float lat = dot(d, rt);
    if (bk < -q.y || bk > q.z) continue; float k = clamp(b.w / 9.0, 0.3, 1.2); float arm = abs(abs(lat) - max(bk, 0.0) * 0.30 - q.w * 0.5); float wid = 0.5 + bk * 0.035;
    float fade = exp(-bk / (q.z * 0.33)) * smoothstep(-q.y, 0.0, bk);
    w += exp(-arm * arm / (wid * wid)) * fade * 0.85 * k; float tw = 0.8 + bk * 0.045; trail += exp(-lat * lat / (tw * tw)) * exp(-bk / (q.z * 0.22)) * smoothstep(-2.0, 1.0, bk) * k;
    float bow = -dot(d, f) + q.y * 0.5; if (bow > -1.5 && bow < 4.0) w += exp(-pow(abs(lat) - q.w * 0.55 - max(bow, 0.0) * 0.35, 2.0) * 4.0) * smoothstep(4.0, 0.0, bow) * 0.6 * k; }
  return w; }
void main(){
  vec2 p = vW.xz; float t = uTime; vec3 V = vW - cameraPosition; float dist = length(V); V /= dist;
  vec2 cu = (p - uCoastR.xy) / uCoastR.zw; vec4 co = (cu.x > 0.0 && cu.x < 1.0 && cu.y > 0.0 && cu.y < 1.0) ? texture2D(tCoast, cu) : vec4(1.0, 1.0, 0.0, 1.0); float dRock = co.g * co.g * 220.0;
  float fw = length(fwidth(p)) * uSoft;   // v60: in the headset every detail fades as if its pixels were 1.9x bigger (SHU.uSoft)
  float nb = (uSoft - 1.0) * 1.1;          // and the ripple normals are read a mip softer                                     // metres of sea under one pixel
  float det = 1.0 / (1.0 + dist * 0.0035) * (1.0 - smoothstep(0.35, 1.6, fw)), det2 = 1.0 / (1.0 + dist * 0.012) * (1.0 - smoothstep(0.08, 0.45, fw));
  vec3 n1 = texture2D(tN, p / 23.0 + vec2(t * 0.022, -t * 0.03), nb).xzy * 2.0 - 1.0; vec3 n2 = texture2D(tN, p / 7.3 - vec2(t * 0.04, t * 0.052), nb).xzy * 2.0 - 1.0; vec3 n3 = vec3(0.0); if (uLite < 0.5) n3 = texture2D(tN, p / 2.1 + vec2(t * 0.07, -t * 0.09), nb).xzy * 2.0 - 1.0;   // v84: the finest ripples only off the headset (uSoft fades them there anyway)
  vec3 n4 = texture2D(tN, p / 71.0 - vec2(t * 0.006, t * 0.011), nb).xzy * 2.0 - 1.0;
  float trail; float wk = cpWake(p, trail);
  vec3 N = normalize(vec3(0.0, 1.0, 0.0) + vec3(n4.x, 0.0, n4.z) * 0.22 + vec3(n1.x + n2.x * det, 0.0, n1.z + n2.z * det) * 0.32 * (0.35 + 0.65 * det) + vec3(n3.x, 0.0, n3.z) * 0.22 * det2);
  N = normalize(N + vec3(sin(p.x * 0.9 + t * 3.0), 0.0, cos(p.y * 0.8 - t * 2.6)) * (wk * 0.25 + trail * 0.35) * det);
  { vec2 sw = cpSwell(p, t, 43.0, vec2(0.34, 0.94), 0.055, fw) + cpSwell(p, t, 24.0, vec2(-0.3, 0.95), 0.045, fw) + cpSwell(p, t, 12.5, vec2(0.7, 0.71), 0.04, fw) + cpSwell(p, t, 6.8, vec2(-0.55, 0.83), 0.035, fw);
    N = normalize(N + vec3(sw.x, 0.0, sw.y)); }
  float sv = specVar(N) * uSoft;                                            // how much the normal swings inside this pixel
  vec3 R = reflect(V, N); R.y = abs(R.y) + 0.002; R = normalize(R);
  float cosI = max(dot(-V, N), 0.0); float F = (0.02 + 0.98 * pow(1.0 - cosI, 5.0)) * 0.82;
  vec3 refl = seaLand(skyR(R), vW, V, R);
  // sun glitter: a rough-ish lobe for the broad sheen and a tight one for the sparkles
  vec3 H = normalize(uSunDir - V); float nh = max(dot(N, H), 0.0); float rgh = mix(0.035, 0.12, 1.0 - det); float a2 = rgh * rgh + sv; float dd = nh * nh * (a2 - 1.0) + 1.0; float ggx = a2 / (3.14159 * dd * dd);
  float sunUp = smoothstep(-0.02, 0.03, uSunDir.y); refl += uSunCol * ggx * 0.012 * sunUp * (1.0 - uCloud * 0.6);
  if (uNightF > 0.0) { vec3 Hm = normalize(uMoonDir - V); float nm = max(dot(N, Hm), 0.0); float rm = mix(0.045, 0.13, 1.0 - det); float am = rm * rm + sv; float dm = nm * nm * (am - 1.0) + 1.0;
    refl += vec3(0.78, 0.84, 1.0) * am / (3.14159 * dm * dm) * 0.0035 * uNightF * smoothstep(0.0, 0.12, uMoonDir.y); }
  if (sunUp * det > 0.001) { float sg = max(dot(R, uSunDir), 0.0); float spk = powAA(sg, 2200.0, sv * 4.0) * smoothstep(0.58, 0.68, vn(p * 3.1 + t * 1.7)) * 60.0 * (1.0 - smoothstep(0.05, 0.16, fw)); refl += uSunCol * spk * sunUp * det; }
  // water colour: turquoise over the pale sea floor near the rocks, cobalt in the deep
  float shallow = exp(-max(dRock + (vn(p * 0.012) - 0.5) * 40.0 + (vn(p * 0.05) - 0.5) * 14.0 - 2.0, 0.0) / 30.0); float vshal = 1.0 - smoothstep(0.5, 8.0, dRock);
  vec3 deep = vec3(0.004, 0.042, 0.15), turq = vec3(0.02, 0.24, 0.27), clear = vec3(0.08, 0.36, 0.33);
  float bed = 0.5; if (uLite < 0.5) bed = vn(p * 0.09) * 0.6 + vn(p * 0.31) * 0.4; vec3 body = mix(deep, turq, shallow * shallow); body = mix(body, clear * (0.6 + 0.6 * bed), vshal * 0.7);
  body = mix(body, body * vec3(0.55, 0.62, 0.6), vshal * smoothstep(0.55, 0.8, bed) * 0.8);
  vec3 lightC = uSunCol * max(uSunDir.y, 0.0) * 0.5 + uAmbCol * 0.85; vec3 c = refl * F + body * lightC * (1.0 - F);
  // foam: wash against the rocks and the boats' wakes
  float foam = 0.0, surge = 0.0;
  if (dRock < 4.5 || wk + trail > 0.001) { float fn = vn(p * 0.8 + vec2(t * 0.4, 0.0)) * 0.55 + mix(vn(p * 2.3 - t * 0.5), 0.5, smoothstep(0.12, 0.4, fw)) * 0.45; surge = 0.5 + 0.5 * sin(t * 0.8 + p.x * 0.05 + p.y * 0.04);
  foam = (1.0 - smoothstep(0.3, 1.6 + surge * 1.4, dRock)) * smoothstep(0.45, 0.85, fn) * (0.6 + 0.4 * surge);
  foam = max(foam, clamp(wk * 0.9, 0.0, 1.0) * smoothstep(0.3, 0.7, vn(p * 1.7 + t * 0.6))); foam = max(foam, clamp(trail * 1.1, 0.0, 1.0) * smoothstep(0.25, 0.75, vn(p * 2.2 - t * 0.8))); }
  vec3 foamC = vec3(0.92, 0.95, 0.96) * (uSunCol * max(uSunDir.y, 0.0) * 0.55 + uAmbCol * 0.9); c = mix(c, foamC, clamp(foam, 0.0, 1.0) * 0.9 * det2 + clamp(foam, 0.0, 1.0) * 0.4 * (1.0 - det2) * 0.3);
  float hf = 1.0 - exp(-dist * uHazeDen); float sa = pow(max(dot(normalize(V.xz + vec2(1e-5)), normalize(uSunDir.xz + vec2(1e-5))), 0.0), 5.0) * uHazeSunAmt;
  c = mix(c, mix(uHazeCol, uHazeSun, sa), hf * 0.4);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;
// ---------- boats ----------
function cpHullGeo(L, B, D) { const N = 16, M = 8, pos = [], idx = [];
  for (let i = 0; i <= N; i++) { const u = i / N, beam = B * 0.5 * Math.pow(Math.sin(Math.min(1, (1 - u) * 1.6 + 0.12) * PI * 0.5), 0.7) * (u > 0.92 ? 0.6 : 1), keel = -D * (0.55 + 0.45 * Math.sin(u * PI) ) + (u > 0.85 ? (u - 0.85) * D * 2.5 : 0), sheer = D * 0.45 + (u > 0.7 ? (u - 0.7) * D * 0.8 : 0);
    for (let j = 0; j <= M; j++) { const v = j / M * 2 - 1, a = v * PI * 0.5, x = Math.sin(a) * beam, y = keel + (sheer - keel) * (1 - Math.cos(a)) * 1.0; pos.push(x, Math.min(y, sheer), (u - 0.5) * L); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function cpBoat(type) { const g = new THREE.Group(), white = stdMat('cpHullW', { color: 0xf4f2ec, roughness: 0.35, tile: 1, cast: false }, { noWet: true }), wood = MATS.cpWood, dark = stdMat('cpBoatDark', { color: 0x1c2228, roughness: 0.15, tile: 1, cast: false }, { noWet: true });
  const add = (geo, m, x, y, z, rx, ry) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx || 0, ry || 0, 0); g.add(o); };
  if (type === 'motor') { add(cpHullGeo(8, 2.6, 1.2), white, 0, 0, 0); add(new THREE.BoxGeometry(2.2, 0.08, 6.8), stdMat('cpTeak', { color: 0xa87848, roughness: 0.6, tile: 1, cast: false }), 0, 0.55, -0.4); add(new THREE.BoxGeometry(1.8, 0.5, 0.15), dark, 0, 0.85, 0.6, -0.5); add(new THREE.BoxGeometry(1.6, 0.35, 1.6), white, 0, 0.75, -0.5); }
  else if (type === 'gozzo') { const hc = stdMat('cpGozzo', { color: 0xf0ece2, roughness: 0.5, tile: 1, cast: false }); add(cpHullGeo(6.5, 2.1, 1.0), hc, 0, 0, 0); add(new THREE.BoxGeometry(1.9, 0.06, 5.6), wood, 0, 0.48, 0); add(new THREE.BoxGeometry(2.0, 0.08, 6.0), stdMat('cpGozzoB', { color: 0x2a5c9a, roughness: 0.4, tile: 1, cast: false }), 0, 0.42, 0);
    add(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), wood, 0, 1.2, 0.6); add(new THREE.PlaneGeometry(2.4, 1.3), MATS.cpStripe, 0, 1.95, 0.4, -PI / 2); }
  else { add(cpHullGeo(26, 6.2, 2.6), white, 0, 0, 0); add(new THREE.BoxGeometry(4.8, 1.6, 11), white, 0, 2.0, 1.0); add(new THREE.BoxGeometry(4.82, 0.6, 9), dark, 0, 2.2, 1.0); add(new THREE.BoxGeometry(3.6, 1.2, 5.5), white, 0, 3.4, 1.8); add(new THREE.BoxGeometry(3.62, 0.45, 4.5), dark, 0, 3.5, 1.8); add(new THREE.CylinderGeometry(0.06, 0.06, 4, 6), white, 0, 5.5, 2.5); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(type === 'yacht' ? 0.3 : 0.16, 6, 4), MATS.boatLamp); lamp.position.set(0, type === 'yacht' ? 7.5 : 1.6, type === 'yacht' ? 2.5 : 0.6); g.add(lamp);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }); scene.add(g); return g; }
function buildCpBoats() {
  CP.boats = [];
  const R = [ // straight runs across the bay; one passes through the arch of the Faraglione di Mezzo
    { type: 'motor', a: [520, -980], b: [-640, -260], v: 7.5, wait: [6, 25] }, { type: 'gozzo', a: [-400, -470], b: [260, -820], v: 3.2, wait: [10, 40] },
    { type: 'motor', a: [-60, -300], b: [70, -760], v: 6.0, wait: [30, 70], arch: true }, { type: 'gozzo', a: [380, -330], b: [-140, -260], v: 2.6, wait: [15, 50] }, { type: 'motor', a: [900, -620], b: [-260, -1300], v: 9.0, wait: [20, 60] }];
  const S = CP_STACKS[1]; { const ax = Math.cos(S.rot), az = -Math.sin(S.rot), tx = -az, tz = ax; R[2].a = [S.x - tx * 260, S.z - tz * 260]; R[2].b = [S.x + tx * 320, S.z + tz * 320]; }
  for (const r of R) CP.boats.push(Object.assign({ m: cpBoat(r.type), s: -rnd(0, 40), len: r.type === 'gozzo' ? 6.5 : 8, active: true, dir: 1 }, r));
  CP.yacht = cpBoat('yacht'); CP.yacht.position.set(260, CP.SEA + 0.2, -790); CP.yacht.rotation.y = 0.8;
}
function cpBoatsUpdate(dt) {
  const BP = CP.seaU.uBP.value, BQ = CP.seaU.uBQ.value, t = ENV.time;
  CP.boats.forEach((b, i) => { const L = Math.hypot(b.b[0] - b.a[0], b.b[1] - b.a[1]); b.s += b.v * dt;
    if (b.s > L + 400) { b.s = -rnd(b.wait[0], b.wait[1]) * b.v; const tmp = b.a; b.a = b.b; b.b = tmp; }
    const k = clamp(b.s / L, 0, 1), x = b.a[0] + (b.b[0] - b.a[0]) * k, z = b.a[1] + (b.b[1] - b.a[1]) * k, hd = Math.atan2(b.b[0] - b.a[0], -(b.b[1] - b.a[1])), on = b.s > 0 && b.s < L;
    if (b.type === 'sail') cpSailTrim(b, hd); if (i >= BP.length) return;
    b.m.visible = on; b.m.position.set(x, CP.SEA + 0.15 + Math.sin(t * 1.3 + i) * 0.05, z); b.m.rotation.set(Math.sin(t * 0.9 + i) * 0.02 - 0.03 * (b.type === 'motor' ? 1 : 0), -hd + PI, Math.sin(t * 1.1 + i * 2) * 0.025 + (b.heel || 0));
    BP[i].set(x, z, hd, on ? b.v : 0); BQ[i].set(on || b.s > L ? 1 : 0, b.len, b.type === 'motor' ? 260 : 110, b.type === 'motor' ? 2.6 : 2.1);
    if (b.s > L) { BP[i].set(b.b[0], b.b[1], hd, b.v); BQ[i].z = Math.max(1, (b.type === 'motor' ? 260 : 110) - (b.s - L) * 0.9); } });
  if (CP.yacht) CP.yacht.rotation.z = Math.sin(t * 0.5) * 0.01;
}
