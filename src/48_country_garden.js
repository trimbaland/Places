// ===================== 48 COUNTRY HOUSE: THE GARDEN UNDER SNOW =====================
// v36 (Ollie's garden sheet, 60): a limestone terrace (York flags under wind-scoured snow, footprints, a drift along the balustrade) over a
// 0.72 m drop to the lower lawn, steps on the axis; a parterre of soft, lumpy yew with snow cushions round a frozen basin with a statue;
// a gravel walk out to a domed temple on a rise; deer in the park, rooks over the oaks, a robin on the balustrade; the village on the far
// downs; and on clear evenings the snow warms and the trees throw long blue shadows towards the house.
// Materials: drTriMat (world-space triplanar photo + snow that settles on every upward face, soot streaks on the sides) for stone, lead and yew;
// drGroundMat for snow, terrace, gravel and ice (world xz mapping, long tree shadows). Shared uniforms in DR.gu, set in drEnvPost (49).
const DR_G = -0.35, DR_L = DR_G - 0.72, DRT4 = { ok: false, n: 0 }, DR_TMP = [-118, 0.75], DR_BAS = [-22, 0.75], DR_VPHI = -0.22;
// ---------- small JS noise for lumps and the lie of the land ----------
function drHash(i, j, k) { let h = (i * 374761393 + j * 668265263 + k * 1274126177) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function drN3(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), fx = x - i, fy = y - j, fz = z - k, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz), L = (a, b, t) => a + (b - a) * t;
  return L(L(L(drHash(i, j, k), drHash(i + 1, j, k), u), L(drHash(i, j + 1, k), drHash(i + 1, j + 1, k), u), v), L(L(drHash(i, j, k + 1), drHash(i + 1, j, k + 1), u), L(drHash(i, j + 1, k + 1), drHash(i + 1, j + 1, k + 1), u), v), w); }
// lawn height above DR_L: flat in the garden, gentle swells in the park, a rise towards the far downs and the temple's mound
function drH(x, z) {
  const gar = sstep(-60, -44, x) * sstep(36, 26, Math.abs(z - 0.75)), d = Math.hypot(x + 4.5, z - 0.75);
  const sw = 0.6 * (drN3(x / 30, 0.3, z / 30) - 0.5) + 0.22 * (drN3(x / 11, 1.7, z / 11) - 0.5), far = 11 * sstep(160, 620, d) * (0.45 + 0.55 * drN3(x / 140, 2.9, z / 140));
  const tr = Math.hypot(x - DR_TMP[0], z - DR_TMP[1]), mound = 2.6 * (tr < 7 ? 1 : Math.exp(-Math.pow((tr - 7) / 15, 2)));
  return (1 - gar) * (sw + far) + mound;
}
const drGY = (x, z) => DR_L + drH(x, z);
// ---------- geometry helpers ----------
function drWeld(g) { const p = g.attributes.position, src = g.index ? g.index.array : null, map = new Map(), remap = new Uint32Array(p.count), pos = []; let n = 0;
  for (let i = 0; i < p.count; i++) { const k = Math.round(p.getX(i) * 1e4) + ',' + Math.round(p.getY(i) * 1e4) + ',' + Math.round(p.getZ(i) * 1e4); let j = map.get(k); if (j === undefined) { j = n++; map.set(k, j); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } remap[i] = j; }
  const cnt = src ? src.length : p.count, ni = new Uint32Array(cnt); for (let i = 0; i < cnt; i++) ni[i] = remap[src ? src[i] : i];
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setIndex(new THREE.BufferAttribute(ni, 1)); return out; }
// a rounded box with lumps and a snow cushion on top, base at y = 0. o: r, lump, cush, step, seed
function drLumpBox(w, h, d, o) {
  o = o || {}; const r = Math.max(0.005, Math.min(o.r || 0.15, w / 2 - 0.004, h / 2 - 0.004, d / 2 - 0.004)), st = o.step || 0.1, sd = o.seed || 0, A = o.lump === undefined ? 0.04 : o.lump, C = o.cush || 0;
  const g = drWeld(new THREE.BoxGeometry(w, h, d, Math.max(2, Math.ceil(w / st)), Math.max(2, Math.ceil(h / st)), Math.max(2, Math.ceil(d / st)))), p = g.attributes.position, hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), ix = clamp(x, -hx, hx), iy = clamp(y, -hy, hy), iz = clamp(z, -hz, hz); let nx = x - ix, ny = y - iy, nz = z - iz; const L = Math.hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
    let dp = A * ((drN3(x * 2.3 + sd, y * 2.3, z * 2.3 + sd * 1.3) - 0.5) * 1.6 + (drN3(x * 7 + sd, y * 7, z * 7) - 0.5) * 0.5); if (ny > 0.15) dp += C * Math.pow(ny, 1.5) * (0.65 + 0.7 * drN3(x * 1.4 + sd, 3.1, z * 1.4)); if (y < -h / 2 + 0.01) dp = Math.min(dp, 0);
    p.setXYZ(i, ix + nx * (r + dp), iy + ny * (r + dp) + h / 2, iz + nz * (r + dp)); }
  g.computeVertexNormals(); return g;
}
// a lumpy ellipsoid (topiary, snow in an urn), centre at the origin; snow cushion on the upper half
function drLumpSph(r, sq, o) { o = o || {}; const g = drWeld(new THREE.SphereGeometry(1, o.ws || 22, o.hs || 15)), p = g.attributes.position, sd = o.seed || 0, A = o.lump === undefined ? 0.05 : o.lump, C = o.cush || 0;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let dp = A * ((drN3(x * 2.6 * r + sd, y * 2.6 * r, z * 2.6 * r) - 0.5) * 1.6 + (drN3(x * 8 * r + sd, y * 8 * r, z * 8 * r) - 0.5) * 0.5); if (y > 0.2) dp += C * Math.pow(y, 1.6) * (0.7 + 0.6 * drN3(x * 2 + sd, 4.2, z * 2));
    p.setXYZ(i, x * (r + dp), y * (r * sq + dp), z * (r + dp)); }
  g.computeVertexNormals(); return g; }
// a lumpy cone (the yew obelisks), base at y = 0
function drLumpCone(r, h, o) { o = o || {}; const g = drWeld(new THREE.ConeGeometry(r, h, 22, 14)), p = g.attributes.position, sd = o.seed || 0, A = o.lump === undefined ? 0.06 : o.lump;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i) + h / 2, z = p.getZ(i); const rad = Math.hypot(x, z);
    if (rad > 1e-4) { const t = y / h, dp = A * (1 - t * 0.6) * ((drN3(x * 2.4 + sd, y * 2.4, z * 2.4) - 0.5) * 1.7 + (drN3(x * 7 + sd, y * 7, z * 7) - 0.5) * 0.5), k = Math.max(0, rad + dp * Math.min(1, rad / 0.08)) / rad; x *= k; z *= k; }
    if (y > h - 0.25) y = h - 0.25 + (y - h + 0.25) * 0.75; p.setXYZ(i, x, y, z); }
  g.computeVertexNormals(); return g; }
// a soft drift along a polyline on flat ground at y0. side 0: a symmetric bank; +1/-1: banked against something on the left/right of travel
function drDriftG(pts, y0, h, w, side, seed) {
  const pos = [], uv = [], idx = [], NA = 9; let acc = 0; const sd = seed || 0, samp = [];
  for (let s = 0; s < pts.length - 1; s++) { const [ax, az] = pts[s], [bx, bz] = pts[s + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.ceil(L / 0.22)); for (let k = (s ? 1 : 0); k <= n; k++) { const t = k / n; samp.push([ax + (bx - ax) * t, az + (bz - az) * t, -(bz - az) / L, (bx - ax) / L, acc + L * t]); } acc += L; }
  samp.forEach(([x, z, nx, nz, a], i) => { const end = Math.min(1, a / 0.8, (acc - a) / 0.8), hh = h * (0.7 + 0.6 * drN3(a * 0.7 + sd, 0.5, sd)) * Math.sqrt(Math.max(0, end)), ww = w * (0.8 + 0.4 * drN3(a * 0.5 + sd, 2.5, sd));
    for (let j = 0; j < NA; j++) { const s = side ? j / (NA - 1) : j / (NA - 1) * 2 - 1, off = (side || 1) * s * ww, prof = Math.pow(Math.max(0, 1 - s * s), 1.6), yy = y0 - 0.01 + hh * prof * (0.9 + 0.2 * drN3(x * 3 + sd, j, z * 3)), xx = x + nx * off, zz = z + nz * off; pos.push(xx, yy, zz); uv.push(xx * 0.55, zz * 0.55); } });
  for (let i = 0; i < samp.length - 1; i++) for (let j = 0; j < NA - 1; j++) { const a = i * NA + j, b = a + NA; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const nr = g.attributes.normal; let up = 0; for (let i = 0; i < nr.count; i++) up += nr.getY(i); if (up < 0) { const ia = g.index.array; for (let i = 0; i < ia.length; i += 3) { const t = ia[i + 1]; ia[i + 1] = ia[i + 2]; ia[i + 2] = t; } g.computeVertexNormals(); }
  return g;
}
// a flat strip along a polyline (gravel walks) that follows the ground; u runs along in metres, v across 0..1
function drPathG(pts, w, yOff) {
  const pos = [], uv = [], idx = []; let acc = 0, n = 0;
  for (let s = 0; s < pts.length - 1; s++) { const [ax, az] = pts[s], [bx, bz] = pts[s + 1], L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(L / 1.5)), nx = -(bz - az) / L, nz = (bx - ax) / L;
    for (let k = (s ? 1 : 0); k <= m; k++) { const t = k / m, x = ax + (bx - ax) * t, z = az + (bz - az) * t; for (const v of [0, 1]) { const xx = x + nx * (v - 0.5) * w, zz = z + nz * (v - 0.5) * w; pos.push(xx, drGY(xx, zz) + (yOff || 0.02), zz); uv.push((acc + L * t) * 0.6, v); } n++; } acc += L; }
  for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (g.attributes.normal.getY(0) < 0) { const ia = g.index.array; for (let i = 0; i < ia.length; i += 3) { const t = ia[i + 1]; ia[i + 1] = ia[i + 2]; ia[i + 2] = t; } g.computeVertexNormals(); }
  return g;
}
// the lawn and park: a polar mesh round the house, fine near and coarse far
function drTerrainG() { const N = 86, S = 200, R0 = 4.5, R1 = 950, cx = -4.5, cz = 0.75, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) { const r = R0 * Math.pow(R1 / R0, i / N); for (let j = 0; j <= S; j++) { const a = j / S * TAU, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r; pos.push(x, drGY(x, z), z); uv.push(x * 0.55, z * 0.55); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1)); g.computeVertexNormals(); return g; }
// a flat quad with world-xz uvs (scale k)
function drFlatG(x0, z0, x1, z1, y, k) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y, z0, x1, y, z0, x0, y, z1, x1, y, z1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([x0 * k, z0 * k, x1 * k, z0 * k, x0 * k, z1 * k, x1 * k, z1 * k], 2));
  g.setIndex(x1 > x0 === z1 > z0 ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2]); g.computeVertexNormals(); return g; }
// a soft dark blob draped on the ground (contact shadows under trees, deer, the basin and the temple)
function drBlobG(x, z, rx, rz) { const n = 8, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const u = i / n, v = j / n, xx = x + (u - 0.5) * 2 * rx, zz = z + (v - 0.5) * 2 * rz; pos.push(xx, drGY(xx, zz) + 0.03, zz); uv.push(u, v); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function drDataTex(W, H, f) { const d = new Uint8Array(W * H * 4); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = clamp(f((i + 0.5) / W, (j + 0.5) / H), 0, 1), o = (j * W + i) * 4; d[o] = d[o + 1] = d[o + 2] = 255; d[o + 3] = Math.round(a * 255); }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
// ---------- materials ----------
const DR_GP = `
uniform sampler2D uSnowMap; uniform vec3 uGlow; uniform float uShAmt; uniform vec3 uShCol; uniform vec3 uShDir; uniform vec4 uTrees[14];
varying vec3 vWN;
float drSnowK = 0.0;
vec3 drSRGB(vec4 c) { return pow(c.rgb, vec3(2.2)); }
vec3 drSnowAt(vec2 p) { vec3 c = drSRGB(texture2D(uSnowMap, p * 0.55)); if (uLite < 0.5) c = c * 0.55 + drSRGB(texture2D(uSnowMap, p * 0.137 + 0.31)) * 0.45; return c; }   // v84: one read in the headset
float drFbm(vec2 p) { if (uLite > 0.5) return vn(p) * 0.7 + vn(p * 2.3 + 5.1) * 0.3; return fbm5(p); }
float drTreeSh(vec2 p) { float s = 0.0;
  if (uShAmt > 0.002) { for (int i = 0; i < 14; i++) { vec4 t = uTrees[i]; vec2 d = p - t.xy; float al = dot(d, uShDir.xy), ac = abs(d.x * uShDir.y - d.y * uShDir.x), L = t.z * uShDir.z, w = abs(t.w) * (0.22 + 0.78 * smoothstep(0.0, L * 0.3, al));
    float a = smoothstep(-0.6, 0.4, al) * (1.0 - smoothstep(L * 0.55, L, al)) * (1.0 - smoothstep(w * 0.3, w, ac)); a *= t.w < 0.0 ? 0.92 : (uLite > 0.5 ? 0.72 : 0.55 + 0.35 * vn(p * 0.9 + t.xy)); s = max(s, a); } }
  return s; }
`;
const DR_TRIV = { vertPars: 'varying vec3 vWN;\n', vertMain: 'vWN = normalize(mat3(modelMatrix) * objectNormal);' }, DR_GLOWE = '{ vec3 gn = normalize(vWN); vec2 gs = uSunDir.xz / max(length(uSunDir.xz), 1e-3); totalEmissiveRadiance += uGlow * diffuseColor.rgb * drSnowK * (0.45 + 0.55 * clamp(dot(gn.xz, gs) * 3.0, 0.0, 1.0)); }';
// o: tile (m per repeat), tint, grime (soot on the sides), snow (how readily snow settles), up0/up1 (which slopes hold it), rough
function drTriMat(name, key, T, o) {
  const t = TEX[T], f = v => v.toFixed(3), tint = o.tint || [1, 1, 1]; if (!t) return stdMat(name, { color: o.fb || 0xb4aea4, roughness: 0.9, envMapIntensity: 0.05, tile: 1 }, { noWet: true, key });
  const frag = `{ vec3 n = normalize(vWN); vec3 w = pow(abs(n), vec3(4.0)); w /= w.x + w.y + w.z + 1e-4; float S = ${f(1 / o.tile)};
    vec3 c = drSRGB(texture2D(map, vWPos.zy * S)) * w.x + drSRGB(texture2D(map, vWPos.xz * S + 0.37)) * w.y + drSRGB(texture2D(map, vWPos.xy * S + 0.71)) * w.z;
    c *= vec3(${tint.map(f).join(', ')});
    float g = vn(vec2((vWPos.x - vWPos.z) * 2.1, vWPos.y * 0.45)); c *= 1.0 - ${f(o.grime || 0)} * (1.0 - g) * (1.0 - abs(n.y));
    float up = smoothstep(${f(o.up0 || 0.5)}, ${f(o.up1 || 0.85)}, n.y), sn = vn(vWPos.xz * 5.0 + vWPos.y * 3.0) * 0.6 + vn(vWPos.xz * 17.0 + vWPos.y) * 0.4;
    drSnowK = up * smoothstep(0.38, 0.55, sn * 0.6 + up * ${f(o.snow === undefined ? 0.5 : o.snow)});
    c = mix(c, drSnowAt(vWPos.xz) * 1.04, drSnowK);
    diffuseColor.rgb *= c; }`;
  return stdMat(name, { map: t.map, color: 0xffffff, roughness: o.rough || 0.9, envMapIntensity: 0.05, tile: 1 }, Object.assign({ noWet: true, key, extraUniforms: DR.gu, fragPars: GLSL_NOISE + DR_GP, mapFrag: frag, afterEmissive: DR_GLOWE }, DR_TRIV));
}
function drGroundMat(name, key, T, kind) {
  const t = TEX[T]; if (!t) return stdMat(name, { color: 0xeef2f6, roughness: 0.85, envMapIntensity: 0.05, tile: 1, cast: false }, { noWet: true, key });
  const body = {
    snow: 'vec3 c = drSnowAt(p) * (0.94 + 0.1 * drFbm(p * 0.045)); drSnowK = 1.0;',
    // York flags with wind-scoured snow: deeper against the balustrade and the house, the stone showing through in the middle
    terrace: 'vec3 fl = drSRGB(texture2D(map, p * 0.42)); float db = p.x + 8.79, dh = -4.5 - p.x, edge = max(1.0 - smoothstep(0.0, 1.4, db), 1.0 - smoothstep(0.0, 0.8, dh)); float sc = 0.4 + 0.6 * edge + (drFbm(p * 0.55) - 0.5) * 1.1; drSnowK = smoothstep(0.42, 0.62, sc + (vn(p * 6.0) - 0.5) * 0.2); vec3 c = mix(fl, drSnowAt(p), drSnowK);',
    // a trodden gravel walk: gravel in the middle, snow creeping in from the edges and lying in drifts
    gravel: 'vec3 sn = drSnowAt(p), gv = mix(drSRGB(texture2D(map, p * 0.75)) * 1.12, sn, 0.22); float e = min(vUv.y, 1.0 - vUv.y), bank = 1.0 - smoothstep(0.05, 0.2, e + (vn(p * 2.3) - 0.5) * 0.08); float sc = 0.3 + (drFbm(p * 0.45) - 0.5) * 0.9; drSnowK = max(bank, smoothstep(0.42, 0.62, sc + (vn(p * 7.0) - 0.5) * 0.25)); vec3 c = mix(gv, sn, drSnowK);',
    // the frozen basin, with snow blown against the kerb
    ice: 'vec3 ic = drSRGB(texture2D(map, p * 0.42)); float rr = length(p - vec2(' + DR_BAS[0].toFixed(2) + ', ' + DR_BAS[1].toFixed(2) + ')); drSnowK = smoothstep(1.45, 1.92, rr + (vn(p * 3.0) - 0.5) * 0.35); vec3 c = mix(ic * 0.9, drSnowAt(p), drSnowK);'
  }[kind];
  const frag = `{ vec2 p = vWPos.xz; ${body}
    float sh = drTreeSh(p) * uShAmt; c *= mix(vec3(1.0), uShCol, sh); drSnowK *= 1.0 - sh;
    diffuseColor.rgb *= c; }`;
  const ice = kind === 'ice', gr = kind === 'gravel';
  const nf = kind === 'terrace' ? { normalFrag: 'vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0; mapN.xy *= 1.0 - drSnowK;' } : {};
  return stdMat(name, { map: t.map, normalMap: gr ? null : t.normal, roughnessMap: ice ? null : t.rough, roughness: ice ? 0.22 : 1, metalness: 0, color: 0xffffff, envMapIntensity: ice ? 0.35 : 0.05, tile: 1, cast: false }, Object.assign({ noWet: true, key, extraUniforms: DR.gu, fragPars: GLSL_NOISE + DR_GP, mapFrag: frag, afterEmissive: DR_GLOWE }, DR_TRIV, nf));
}
function drGardenMats() {
  DR.gu = { uSnowMap: { value: TEX.drSnowFT ? TEX.drSnowFT.map : TEX.drSnowT ? TEX.drSnowT.map : null }, uGlow: { value: new THREE.Color(0, 0, 0) }, uShAmt: { value: 0 }, uShCol: { value: new THREE.Color(0.4, 0.48, 0.78) },
    uShDir: { value: new THREE.Vector3(1, 0, 4) }, uTrees: { value: Array.from({ length: 14 }, () => new THREE.Vector4(0, 0, 0, 1)) } };
  stdMat('drSash', { color: 0xdcd6ca, roughness: 0.34, envMapIntensity: 0.55, tile: 1 }, { noWet: true, key: 'drsa' });
  drTriMat('drLimeS', 'drls', 'drLimeST', { tile: 1.1, grime: 0.38, snow: 0.55, up0: 0.45, up1: 0.8 });
  drTriMat('drLead', 'drld', 'drLimeST', { tile: 2.2, tint: [0.34, 0.36, 0.4], grime: 0.15, snow: 0.95, up0: 0.25, up1: 0.65, rough: 0.6 });
  drTriMat('drYew2', 'dry2', 'drYewT', { tile: 0.9, tint: [1.12, 1.18, 1.1], snow: 0.75, up0: 0.28, up1: 0.72, rough: 0.85, fb: 0x2a4020 });
  drTriMat('drYew3', 'dry3', 'drYewT', { tile: 0.9, tint: [1.12, 1.18, 1.1], snow: 0.5, up0: 0.08, up1: 0.42, rough: 0.85, fb: 0x2a4020 });
  drGroundMat('drSnowG', 'drsg', 'drSnowFT', 'snow'); drGroundMat('drTerr', 'drtr', 'drFlagsT', 'terrace'); drGroundMat('drGravel', 'drgv', 'drGravT', 'gravel'); drGroundMat('drIce', 'dric', 'drIceT', 'ice');
  const cut = (name, img, key, at) => stdMat(name, { map: img || null, alphaTest: at || 0.5, side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0.05, tile: 1, cast: false }, { noWet: true, key, a2c: !!img });
  cut('drDeer', DR.img.deer, 'drde'); cut('drStatue', DR.img.statue, 'drst');
  // a boot print and a soft round blob, both alpha only
  const sole = (u, v) => { const a = Math.hypot((u - 0.5) / 0.36, (v - 0.66) / 0.3), b = Math.hypot((u - 0.5) / 0.32, (v - 0.2) / 0.17); return clamp((1.12 - Math.min(a, b)) / 0.3, 0, 1); };
  TEX.drPrint = drDataTex(32, 64, (u, v) => sole(u, v) * (0.75 + 0.25 * v)); TEX.drBlob = drDataTex(64, 64, (u, v) => { const r = Math.hypot(u - 0.5, v - 0.5) * 2; return Math.pow(Math.max(0, 1 - r * r), 2); });
  stdMat('drPrint', { map: TEX.drPrint, transparent: true, depthWrite: false, color: 0x5e6c8c, roughness: 1, opacity: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, tile: 1, cast: false }, { noWet: true, key: 'drfp' });
  stdMat('drBlob', { map: TEX.drBlob, transparent: true, depthWrite: false, color: 0x1a2030, roughness: 1, opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, tile: 1, cast: false, receive: false }, { noWet: true, key: 'drbl' });
  // frost on the inside of the panes: lit by the day behind it, then by the room (colour set in drEnvPost)
  if (DR.img.frost) { const m = new THREE.MeshBasicMaterial({ map: DR.img.frost, transparent: true, depthWrite: false, opacity: 0.45, color: 0xdfe8f2 }); m.name = 'drFrost'; m.userData.cast = false; m.userData.receive = false; MATS.drFrost = m; }
}
// ---------- the garden ----------
function drGarden() {
  const B = SB, G = DR_G, Lw = DR_L, St = MATS.drLimeS, Sn = MATS.drSnowG, Yw = MATS.drYew2;
  B.add(drTerrainG(), Sn, null);
  // the terrace: York flags from the house to the balustrade, the retaining wall under it and steps down to the lawn on the axis
  B.add(drFlatG(-4.5, -15.6, -9.25, 17.6, G, 0.42), MATS.drTerr, null);
  const bx = -9.0, z0s = 0.03, z1s = 1.47, wallH = G - (Lw - 0.6);
  for (const [a, b] of [[-15.6, z0s], [z1s, 17.6]]) addBox(B, St, 0.5, wallH, b - a, bx, G - wallH / 2, (a + b) / 2);
  for (const z of [-15.6, 17.6]) addBox(B, St, 0.5, wallH + 0.95, 0.5, bx, G - wallH / 2 + 0.47, z);
  for (let k = 1; k <= 2; k++) { const top = G - k * 0.24, xa = -9.25 - (k - 1) * 0.42, xb = xa - 0.42, h = top - (Lw - 0.3); addBox(B, St, 0.42, h, z1s - z0s, (xa + xb) / 2, top - h / 2, 0.75);
    B.add(drLumpBox(0.36, 0.035, z1s - z0s - 0.1, { r: 0.015, lump: 0.008, cush: 0.012, step: 0.06, seed: k * 3 }), Sn, mtx((xa + xb) / 2 + 0.02, top - 0.012, 0.75)); }
  for (const zc of [-0.2, 1.7]) for (const [xa, xb, top] of [[-9.25, -9.67, G + 0.18], [-9.67, -10.2, G - 0.2]]) { addBox(B, St, xa - xb, top - (Lw - 0.3), 0.46, (xa + xb) / 2, (top + Lw - 0.3) / 2, zc);
    B.add(drLumpBox(xa - xb + 0.02, 0.06, 0.5, { r: 0.025, lump: 0.01, cush: 0.025, step: 0.06, seed: zc * 7 + xa }), Sn, mtx((xa + xb) / 2, top - 0.02, zc)); }
  // the balustrade in weathered limestone, snow lodged along the rail, on the piers and in the urns
  const segs = [[-15, -0.2], [1.7, 17]], bal = [[0, 0], [0.07, 0], [0.07, 0.04], [0.05, 0.06], [0.045, 0.1], [0.075, 0.22], [0.08, 0.3], [0.06, 0.4], [0.035, 0.48], [0.045, 0.52], [0.06, 0.56], [0.06, 0.61], [0, 0.61]];
  const urn = (x, y, z, s) => { B.add(latheG([[0, 0], [0.14, 0], [0.14, 0.06], [0.08, 0.1], [0.07, 0.18], [0.1, 0.22], [0.2, 0.32], [0.24, 0.42], [0.22, 0.5], [0.25, 0.52], [0.25, 0.56], [0.2, 0.56], [0.18, 0.5], [0, 0.48]].map(p => [p[0] * s, p[1] * s]), 18), St, mtx(x, y, z));
    B.add(drLumpSph(0.215 * s, 0.38, { lump: 0.012, cush: 0.05 * s, seed: z }), Sn, mtx(x, y + 0.53 * s, z)); };
  for (const [z0, z1] of segs) { const L = z1 - z0, zc = (z0 + z1) / 2; addBox(B, St, 0.42, 0.14, L, bx, G + 0.07, zc); addBox(B, St, 0.34, 0.1, L, bx, G + 0.8, zc);
    B.add(drLumpBox(0.37, 0.06, L, { r: 0.025, lump: 0.01, cush: 0.03, step: 0.07, seed: z0 }), Sn, mtx(bx, G + 0.845, zc));
    // a pier every 4 m and always one at the run's end (the loop used to stop short, so the pier under the right-hand urn by the steps was missing); balusters keep clear of every pier
    const pz = []; for (let z = z0; z < z1 - 1.2; z += 4) pz.push(z); pz.push(z1);
    for (let z = z0 + 0.25; z < z1 - 0.15; z += 0.26) { if (pz.some(q => Math.abs(z - q) < 0.33)) continue; B.add(latheG(bal, 10), St, mtx(bx, G + 0.14, z)); }
    for (const zz of pz) { addBox(B, St, 0.46, 0.95, 0.46, bx, G + 0.475, zz); addBox(B, St, 0.52, 0.05, 0.52, bx, G + 0.925, zz);
      B.add(drLumpBox(0.5, 0.07, 0.5, { r: 0.03, lump: 0.012, cush: 0.035, step: 0.05, seed: zz }), Sn, mtx(bx, G + 0.94, zz)); } }
  for (const z of [-0.2, 1.7]) urn(bx, G + 0.95, z, 1.25);
  // a drift banked along the inside of the balustrade, and the footprints of someone who came up the steps and walked off along the terrace
  for (const [a, b, sd] of [[-14.9, -0.5, 1], [2.0, 16.9, 2]]) B.add(drDriftG([[-8.8, a], [-8.8, b]], G, 0.22, 0.75, -1, sd), Sn, null);
  { const path = [[-9.45, 0.75], [-8.5, 0.35], [-7.7, -1.2], [-7.35, -3.6], [-7.55, -6.6], [-7.95, -9.6], [-7.6, -13.2]]; let carry = 0, foot = 0;
    for (let s = 0; s < path.length - 1; s++) { const [ax, az] = path[s], [bx2, bz] = path[s + 1], L = Math.hypot(bx2 - ax, bz - az), dx = (bx2 - ax) / L, dz = (bz - az) / L, yaw = Math.atan2(dx, dz);
      for (let d = carry; d < L; d += 0.37) { const side = foot++ % 2 ? 1 : -1, x = ax + dx * d + dz * side * 0.1, z = az + dz * d - dx * side * 0.1; if (x < -8.78 || x > -4.7) continue;
        const g = new THREE.PlaneGeometry(0.12, 0.29); g.rotateX(-PI / 2); B.add(g, MATS.drPrint, mtx(x, G + 0.004, z, 0, yaw + PI + rnd(-0.08, 0.08), 0)); }
      carry = (carry - L) % 0.37; if (carry < 0) carry += 0.37; } }
  // the parterre on the lower lawn: soft clipped yew under snow round a frozen basin with a statue
  const hedge = (x0, z0, x1, z1, h, t, sd) => { const w = Math.abs(x1 - x0) || t, d = Math.abs(z1 - z0) || t; B.add(drLumpBox(w, h, d, { r: Math.min(0.2, t * 0.4), lump: t > 0.5 ? 0.05 : 0.025, cush: t > 0.5 ? 0.09 : 0.05, step: t > 0.5 ? 0.12 : 0.08, seed: sd }), Yw, mtx((x0 + x1) / 2, Lw, (z0 + z1) / 2)); };
  let sd = 1; for (const x of [-13, -31]) { hedge(x, -12, x, -0.4, 1.15, 0.75, sd++); hedge(x, 1.9, x, 14, 1.15, 0.75, sd++); }
  for (const z of [-12, 14]) hedge(-13.375, z, -30.625, z, 1.15, 0.75, sd++);
  for (const [cx, cz] of [[-16.9, -6], [-27.1, -6], [-16.9, 7.5], [-27.1, 7.5]]) { const r = 2.3; hedge(cx - r, cz - r, cx + r, cz - r, 0.45, 0.32, sd++); hedge(cx - r, cz + r, cx + r, cz + r, 0.45, 0.32, sd++); hedge(cx - r, cz - r + 0.16, cx - r, cz + r - 0.16, 0.45, 0.32, sd++); hedge(cx + r, cz - r + 0.16, cx + r, cz + r - 0.16, 0.45, 0.32, sd++);
    // a three-tier cake-stand yew in each bed
    B.add(cylG(0.05, 0.06, 1.9, 8), MATS.drBark, mtx(cx, Lw + 0.95, cz)); [[0.62, 0.55], [0.46, 1.3], [0.3, 1.9]].forEach(([rr, yy], i) => B.add(drLumpSph(rr, 0.72, { lump: 0.045, cush: 0.06, seed: sd * 5 + i }), Yw, mtx(cx, Lw + yy, cz))); }
  for (const [x, z] of [[-13, -12], [-13, 14], [-31, -12], [-31, 14], [-13, -1.0], [-13, 2.5], [-31, -1.0], [-31, 2.5]]) B.add(drLumpCone(0.66, 2.6, { seed: x * 3 + z }), MATS.drYew3 || Yw, mtx(x, Lw, z));
  // gravel walks: the axis from the steps through the parterre, the cross walk, round the basin, then out across the park to the temple
  B.add(drPathG([[-10.15, 0.75], [-31.5, 0.75]], 2.0, 0.012), MATS.drGravel, null); B.add(drPathG([[-22, -12.2], [-22, 14.2]], 1.6, 0.013), MATS.drGravel, null);
  { const ring = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU; ring.push([DR_BAS[0] + Math.cos(a) * 2.95, DR_BAS[1] + Math.sin(a) * 2.95]); } B.add(drPathG(ring, 1.2, 0.014), MATS.drGravel, null); }
  { const pts = []; for (let x = -31.5; x >= DR_TMP[0] + 7.5; x -= 3) pts.push([x, 0.75 + Math.sin(x * 0.045) * 0.6]); B.add(drPathG(pts, 2.2, 0.03), MATS.drGravel, null); }
  // the basin: a moulded kerb, the ice, and a draped figure on a pedestal
  { const [bx2, bz] = DR_BAS; B.add(latheG([[1.95, -0.05], [1.95, 0.4], [2.0, 0.46], [2.26, 0.46], [2.31, 0.42], [2.33, 0.36], [2.29, 0.3], [2.31, 0.0], [2.31, -0.05]], 56), St, mtx(bx2, Lw, bz));
    { const g = new THREE.CircleGeometry(1.96, 48); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + bx2) * 0.42, (p.getZ(i) + bz) * 0.42); B.add(g, MATS.drIce, mtx(bx2, Lw + 0.3, bz)); }
    B.add(drDriftG((() => { const r = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU; r.push([bx2 + Math.cos(a) * 2.32, bz + Math.sin(a) * 2.32]); } return r; })(), Lw, 0.22, 0.55, -1, 9), Sn, null);
    addBox(B, St, 0.9, 0.16, 0.9, bx2, Lw + 0.38, bz); addBox(B, St, 0.66, 1.0, 0.66, bx2, Lw + 0.96, bz); addBox(B, St, 0.82, 0.1, 0.82, bx2, Lw + 1.51, bz);
    B.add(drLumpBox(0.8, 0.05, 0.8, { r: 0.02, lump: 0.01, cush: 0.02, step: 0.05, seed: 4 }), Sn, mtx(bx2, Lw + 1.55, bz));
    if (DR.img.statue) { const h = 2.25, g = new THREE.PlaneGeometry(h, h); g.translate(0, h / 2, 0); B.add(g, MATS.drStatue, mtx(bx2, Lw + 1.555, bz, 0, Math.atan2(-4.0 - bx2, 0.75 - bz), 0)); }
    B.add(drBlobG(bx2, bz, 3.2, 3.2), MATS.drBlob, null); }
  // a drift along the house side of the far hedge
  B.add(drDriftG([[-30.6, -11.6], [-30.6, -0.6]], Lw, 0.3, 0.9, -1, 11), Sn, null); B.add(drDriftG([[-30.6, 2.1], [-30.6, 13.6]], Lw, 0.3, 0.9, -1, 12), Sn, null);
  drTemple(B, DR_TMP[0], DR_TMP[1]);
  // trees: winter oaks and limes and a great cedar on the lawns, more beyond in the park; each throws a long shadow on clear evenings
  const card = (k, x, z, h, near) => { const t = DR.img[k]; if (!t) return; const asp = t.image.width / t.image.height, g = new THREE.PlaneGeometry(h * asp, h), y = drGY(x, z); g.translate(0, h / 2, 0); B.add(g, MATS[{ oak: 'drOak', lime: 'drLime', cedar: 'drCedar' }[k]], mtx(x, y - 0.02 * h, z, 0, Math.atan2(-4 - x, 0.75 - z), 0));
    if (near) { B.add(drBlobG(x, z, h * 0.22, h * 0.22), MATS.drBlob, null); B.add(drBlobG(x, z, 1.4, 1.4), MATS.drBlob, null); } };
  const NEAR = [['cedar', -40, -19, 16], ['oak', -47, 21, 17], ['oak', -74, -37, 19], ['lime', -61, 15, 18], ['lime', -86, 24, 17], ['oak', -104, 50, 19], ['lime', -124, -54, 18], ['oak', -146, -10, 20], ['cedar', -98, -72, 16], ['oak', -21, -31, 15], ['lime', -25, 34, 16], ['oak', -170, 32, 19], ['lime', -62, -62, 15], ['oak', -36, 46, 15]];
  NEAR.forEach(([k, x, z, h], i) => { card(k, x, z, h, true); DR.gu.uTrees.value[i].set(x, z, h * 0.95, (k === 'cedar' ? -1 : 1) * h * 0.3); });
  RNG = mulberry32(1925); for (let i = 0; i < 40; i++) { const a = rnd(-1.35, 1.35), d = rnd(190, 460), k = pick(['oak', 'lime', 'oak', 'cedar']), h = rnd(12, 21); if (Math.abs(a - DR_VPHI) > 0.15) card(k, -Math.cos(a) * d, Math.sin(a) * d, h, false); }
  // a few fallow deer in the park, beyond the parterre on the right
  if (DR.img.deer) for (const [x, z, fl, s] of [[-50, -21, 1, 1], [-54.5, -16.5, -1, 0.96], [-58, -27, 1, 1.04], [-67, -19.5, -1, 0.92]]) { const h = 1.7 * s, y = drGY(x, z), g = new THREE.PlaneGeometry(h, h * 0.94); g.translate(0, h * 0.47, 0);
    B.add(g, MATS.drDeer, mtx(x, y - 0.03, z, 0, Math.atan2(-4 - x, 0.75 - z), 0, fl, 1, 1)); B.add(drBlobG(x, z, 0.75, 0.75), MATS.drBlob, null); }
}
// a round temple on its mound at the end of the axis: three steps, ten columns round a cella, an entablature and a lead dome under snow
function drTemple(B, x, z) {
  const M = MATS.drLimeS, y0 = drGY(x, z) - 0.06; for (let i = 0; i < 3; i++) B.add(cylG(4.7 - i * 0.38, 4.7 - i * 0.38, 0.3, 48), M, mtx(x, y0 + 0.15 + i * 0.3, z));
  const yb = y0 + 0.9, R = 3.25, H = 4.4, col = latheG([[0, 0], [0.42, 0], [0.42, 0.1], [0.36, 0.16], [0.34, 0.22], [0.33, 0.3], [0.31, H * 0.5], [0.27, H - 0.35], [0.3, H - 0.28], [0.38, H - 0.16], [0.42, H - 0.1], [0.42, H], [0, H]], 14);
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + 0.31; B.add(col, M, mtx(x + Math.cos(a) * R, yb, z + Math.sin(a) * R)); }
  B.add(cylG(2.3, 2.3, H, 32), M, mtx(x, yb + H / 2, z)); B.add(latheG([[0, 0], [3.75, 0], [3.75, 0.55], [3.92, 0.62], [3.92, 0.78], [0, 0.78]], 48), M, mtx(x, yb + H, z));
  const yd = yb + H + 0.78; B.add(cylG(3.2, 3.2, 0.5, 40), M, mtx(x, yd + 0.25, z));
  const dome = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI / 2; dome.push([Math.max(0.42, 3.3 * Math.cos(a)), 2.9 * Math.sin(a)]); } dome.push([0, 2.9]); B.add(latheG(dome, 40), MATS.drLead, mtx(x, yd + 0.5, z));
  B.add(cylG(0.42, 0.46, 0.8, 16), M, mtx(x, yd + 3.75, z)); B.add(ellG(0.34, 0.34, 0.34, 14, 10), MATS.drLead, mtx(x, yd + 4.45, z)); B.add(new THREE.ConeGeometry(0.06, 0.6, 8), MATS.drLead, mtx(x, yd + 5.0, z));
  B.add(drBlobG(x, z, 6.5, 6.5), MATS.drBlob, null);
}
// the distant park and downs: Ollie's misty treeline on a far curtain, and the village with its spire on the downs to the left
function drParkBand() {
  if (DR.img.park) { const R = 720, Hh = 78, g = new THREE.CylinderGeometry(R, R, Hh, 64, 1, true, -PI / 2 - 1.35, 2.7), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 3);
    const m = new THREE.MeshBasicMaterial({ map: DR.img.park, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: 0xffffff }); const mesh = new THREE.Mesh(g, m); mesh.position.set(0, DR_G - 3 + Hh / 2, 0); mesh.renderOrder = 1; scene.add(mesh); DR.park = mesh; }
  if (DR.img.village) { const R = 600, im = DR.img.village.image, Hh = 64, len = Hh * im.width / im.height / R, phi = DR_VPHI, cx = -4.5 - Math.cos(phi) * R, cz = 0.75 + Math.sin(phi) * R;
    const g = new THREE.CylinderGeometry(R, R, Hh, 24, 1, true, phi - PI / 2 - len / 2, len), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));
    const m = new THREE.MeshBasicMaterial({ map: DR.img.village, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: 0xffffff }); const mesh = new THREE.Mesh(g, m); mesh.position.set(-4.5, drGY(cx, cz) - 4 + Hh / 2, 0.75); mesh.renderOrder = 2; scene.add(mesh); DR.vill = mesh; }
}
// falling snow outside the windows (it never falls in the room)
function drSnowInit() {
  DR.snows = [kitSnow({ x0: -14, x1: -5.3, z0: -9, z1: 12, G: DR_G, n: 2600 }), kitSnow({ x0: -34, x1: -14, z0: -18, z1: 20, G: DR_L, n: 1600 })];
  // the glow of the windows on the terrace after dark; it stops short of the drift along the balustrade, which used to cut it off in a hard line
  DR.spill = []; for (const zc of DR.wins) { const g2 = new THREE.PlaneGeometry(3.6, 2.6); g2.rotateX(-PI / 2); const m2 = new THREE.MeshBasicMaterial({ map: TEX.drSpill, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false }); const ms = new THREE.Mesh(g2, m2); ms.position.set(-6.4, DR_G + 0.025, zc); ms.renderOrder = 2; scene.add(ms); DR.spill.push(m2); }
}
// ---------- life: rooks over the oaks, a robin on the balustrade ----------
function drGardenLife() {
  RNG = mulberry32(4411);
  DR.rookD = []; for (let i = 0; i < 9; i++) { const grp = i < 5; DR.rookD.push({ c: grp ? [rnd(-62, -48), rnd(17, 24), rnd(18, 30)] : [rnd(-100, -84), rnd(22, 30), rnd(-34, -20)], r: rnd(9, 20), w: rnd(0.16, 0.26) * (rnd() < 0.5 ? 1 : -1), ph: rnd(TAU) }); }
  DR.rooks = new THREE.InstancedMesh(birdGeo('gull'), birdMat('drRook', 0x0d0d0f, 4.6, 0.24), DR.rookD.length); DR.rooks.frustumCulled = false; DR.rooks.castShadow = DR.rooks.receiveShadow = false; scene.add(DR.rooks);
  // the robin: ~14 cm, olive-brown with an orange-red breast and face; it hops along the rail, looks about and flicks its tail
  const M = (c, r) => { const m = new THREE.MeshStandardMaterial({ color: col(c), roughness: r || 0.8, envMapIntensity: 0.05 }); return m; }, brown = M(0x6a573c), breast = M(0xd65a26), pale = M(0xe0dacb), dark = M(0x15110e, 0.35);
  const g = new THREE.Group(), add = (geo, m, x, y, z, rx, par) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); if (rx) o.rotation.x = rx; (par || g).add(o); return o; };
  const body = new THREE.Group(); g.add(body);
  add(ellG(0.034, 0.036, 0.052, 14, 10), brown, 0, 0.052, -0.004, -0.28, body); add(ellG(0.031, 0.032, 0.033, 14, 10), breast, 0, 0.056, 0.02, 0, body); add(ellG(0.026, 0.02, 0.03, 12, 8), pale, 0, 0.032, 0.006, 0, body);
  const tail = new THREE.Group(); tail.position.set(0, 0.052, -0.045); body.add(tail); add(new THREE.BoxGeometry(0.024, 0.004, 0.05), brown, 0, 0, -0.022, 0, tail); tail.rotation.x = -0.45;
  const head = new THREE.Group(); head.position.set(0, 0.088, 0.026); body.add(head); add(ellG(0.024, 0.023, 0.025, 14, 10), brown, 0, 0, 0, 0, head); add(ellG(0.02, 0.017, 0.013, 12, 8), breast, 0, -0.005, 0.015, 0, head);
  add(new THREE.ConeGeometry(0.0042, 0.013, 6), dark, 0, -0.001, 0.03, PI / 2, head); for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.0036, 8, 6), dark, s * 0.0135, 0.004, 0.014, 0, head);
  for (const s of [-1, 1]) add(cylG(0.0018, 0.0018, 0.03, 5), dark, s * 0.01, 0.016, 0.004);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } }); scene.add(g);
  DR.rb = { g, body, head, tail, z: -1.7, dir: -1, t: 0, next: 1.2, hop: null, yaw: PI, yawT: PI, hy: 0, hyT: 0, flick: 0, y0: DR_G + 0.93 };
}
function drGardenUpdate(dt) {
  const t = ENV.time, day = sstep(-6, -1.5, ENV.el);
  if (DR.rooks) { DR.rookD.forEach((b, i) => { const a = b.ph + t * b.w, x = b.c[0] + Math.cos(a) * b.r, z = b.c[2] + Math.sin(a) * b.r, y = b.c[1] + Math.sin(a * 0.5 + i) * 3;
      _bo.position.set(x, y, z); _bt.set(x + Math.sin(a) * b.w * 10, y, z - Math.cos(a) * b.w * 10); _bo.lookAt(x - (_bt.x - x), y, z - (_bt.z - z)); _bo.rotateZ(-Math.sign(b.w) * 0.3); _bo.scale.setScalar(day > 0.01 ? 0.8 : 0.0001); _bo.updateMatrix(); DR.rooks.setMatrixAt(i, _bo.matrix); });
    DR.rooks.instanceMatrix.needsUpdate = true; }
  const R = DR.rb; if (!R) return; R.g.visible = ENV.el > -4.5; if (!R.g.visible) return;
  let hy = 0; R.t += dt;
  if (R.hop) { R.hop.t += dt / 0.2; const k = Math.min(1, R.hop.t); R.z = lerp(R.hop.z0, R.hop.z1, k); hy = 0.055 * 4 * k * (1 - k); if (k >= 1) { R.hop = null; R.t = 0; R.next = rnd(0.15, 0.9) * (rnd() < 0.3 ? 3 : 1); } }
  else if (R.t > R.next) { R.t = 0; R.next = rnd(0.5, 2.0); const r = rnd();
    if (r < 0.5) { let z1 = R.z + R.dir * rnd(0.08, 0.2); if (z1 < -2.7 || z1 > -0.75) { R.dir *= -1; z1 = R.z + R.dir * 0.12; } R.yawT = R.dir > 0 ? 0 : PI; R.hop = { t: 0, z0: R.z, z1 }; }
    else if (r < 0.78) R.hyT = rnd(-1.2, 1.2); else if (r < 0.92) { R.yawT = PI / 2; R.hyT = rnd(-0.4, 0.4); } else R.flick = 1; }
  R.yaw += (R.yawT - R.yaw) * Math.min(1, dt * 16); R.hy += (R.hyT - R.hy) * Math.min(1, dt * 18); R.flick = Math.max(0, R.flick - dt * 4);
  R.g.position.set(-9.0, R.y0 + hy, R.z); R.g.rotation.y = R.yaw; R.head.rotation.y = R.hy; R.tail.rotation.x = -0.45 - 0.6 * Math.sin(R.flick * PI); R.body.scale.y = 1 + 0.02 * Math.sin(t * 9);
}
