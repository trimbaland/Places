// ===================== 79 THE LAKE LIBRARY: OUTSIDE (the terrace and balustrade, urns of hydrangeas, the parterre and fountain, statues, cypresses, trees, the lake and its far shore) =====================
// The garden falls from the terrace (-0.15) to a lawn at -1.6 laid out as a box parterre round a tiered fountain, then on to the lake shore
// (about 64 m out, at the foot of a 7 m grassy bank, curving away on both sides). The lake (-9.0) is about 1.4 km across; its far shore is wooded hills, with a hazy range
// beyond (Ollie's far-shore tile on a distant band). Everything near the house is built; the woods are cut-out cards over a canopy-textured
// terrain. The lake mirrors the far scene from a cube captured just above the water (one face per frame, like Lyngen's fjord).
const LBG = { cards: [], wood: [] };
function lbHash(x, z) { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); }
function lbVN(x, z) { const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz);
  return lerp(lerp(lbHash(ix, iz), lbHash(ix + 1, iz), u), lerp(lbHash(ix, iz + 1), lbHash(ix + 1, iz + 1), u), v); }
function lbFbm(x, z, o) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < (o || 4); i++) { s += a * lbVN(x * f, z * f); f *= 2.03; a *= 0.5; } return s; }
const lbShoreN = x => -64 - 0.0028 * x * x + 3 * Math.sin(x * 0.07);
const lbShoreF = x => -1400 - 160 * Math.sin(x / 650 + 0.5) - 80 * Math.sin(x / 260 + 1.3);
// ground height everywhere: the terrace, the garden, the wooded banks, the shore, the lake bed, the far hills
function lbH(x, z) {
  const WL = LB.WL, zn = lbShoreN(x), zf = lbShoreF(x);
  if (z < zf) { const d = zf - z, mu = Math.hypot((x + 2600) / 2500, (d - 5300) / 1600) + 0.34 * (lbFbm(x / 1100, z / 1100, 3) - 0.5), core = 1 - sstep(0.42, 0.9, mu), skirt = 1 - sstep(0.65, 1.75, mu), gul = 1 - Math.abs(2 * lbFbm(x / 230, z / 230, 3) - 1),
      mm = core * 1050 * (0.82 + 0.36 * lbFbm(x / 600, z / 600, 3)) + skirt * 420 * (0.6 + 0.8 * lbFbm(x / 320, z / 320, 3)) - 260 * gul * core * (1 - core) * 4 * (0.5 + lbFbm(x / 500, z / 500, 2));   // v67: a limestone massif across the lake, after the Untersberg over Leopoldskron in The Sound of Music
    return WL + 0.6 + Math.min(d, 8) * 0.25 + 290 * (1 - Math.exp(-d / 650)) * (0.55 + 0.7 * lbFbm(x / 900, z / 900, 3)) + 55 * (lbFbm(x / 240, z / 240, 4) - 0.5) * sstep(0, 300, d) + mm; }
  if (z < zn) { const d = Math.min(zn - z, z - zf); return WL - 0.4 - Math.min(d, 40) * 0.12; }
  const d = z - zn, ax = Math.abs(x);
  // the garden: flat lawn inside the clipped hedges, the banks rise into woods beyond 17 m, everything slopes to the water near the shore
  let y = LB.GL;
  if (z > -5.4 && ax < 9.4) y = LB.TY - 0.04;
  const bank = Math.max(0, ax - 17); y += bank * 0.055 * (0.6 + 0.8 * lbFbm(x / 30, z / 30, 3)) + Math.min(bank * bank * 0.00025, 6);
  if (z > 14) y = Math.max(y, LB.TY);
  // the garden ends at the top of a grassy bank that falls about 7 m to the water over the last 12 m
  return lerp(WL + 0.3 + 0.6 * (lbFbm(x / 18, z / 18, 2) - 0.5), y, sstep(0.5, 12.5, d + 2.5 * (lbFbm(x / 40, z / 40, 2) - 0.5)));
}
// how wooded / how sandy a point of ground is (written into the terrain's vertices)
function lbMix(x, z) { const ax = Math.abs(x), zn = lbShoreN(x), zf = lbShoreF(x), n = lbFbm(x / 14, z / 14, 2);
  if (z < zf) { const d = zf - z; return [sstep(4, 22, d), 1 - sstep(1, 6, d)]; }
  if (z < zn) return [0, 1];
  const d = z - zn, garden = ax < 16 + n * 4 && z < -4 && z > zn + 6 ? 1 : 0; return [garden ? 0 : sstep(15, 23, ax + n * 6) * sstep(3, 9, d), 1 - sstep(1.5, 5, d)]; }
// ---------- materials outside ----------
function lbMatsO() {
  const np = { key: 'lbout' }, S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.85 : r, metalness: 0, tile: 1, envMapIntensity: 0.05 }, x || {}), np);
  const TM = (n, t, tile, x, fb) => kitTM(n, t, Object.assign({ tile, envMapIntensity: 0.05 }, x || {}), np, fb);
  TM('lbFlags', 'lbFlagT', 1.6, {}, 0xd8cdb8); TM('lbLime', 'lbLimeT', 0.9, {}, 0xe0d6c4); TM('lbGravel', 'lbSandT', 1.6, { color: 0xf2e8d6 }, 0xd8c8a8);
  TM('lbHedge', 'lbHedgeT', 0.9, {}, 0x3e5a2a); S('lbPool', 0x52666a, 0.04, { envMapIntensity: 1.0, metalness: 0.2 });
  // the terrain: lawn, woodland canopy and shore sand, chosen per vertex (aMix: wood, sand) and textured in world metres
  const L = TEX.lbLawnT, C = TEX.lbCanT, Sd = TEX.lbSandT, m = new THREE.MeshStandardMaterial({ color: col(0xffffff), roughness: 0.95, metalness: 0, envMapIntensity: 0.05, map: L ? L.map : null });
  m.name = 'lbTerrain'; m.dithering = true; m.userData.tile = 1; m.userData.cast = false;
  if (L && C && Sd) patchStd(m, { key: 'lbterr', noWet: true, extraUniforms: { tLawn: { value: L.map }, tCan: { value: C.map }, tSand: { value: Sd.map } },
    vertPars: 'attribute vec2 aMix; varying vec2 vMix;\n', vertMain: 'vMix = aMix;',
    fragPars: 'varying vec2 vMix; uniform sampler2D tLawn, tCan, tSand;\n',
    mapFrag: `{ vec2 p = vWPos.xz; float dist = length(vWPos - cameraPosition);
      vec3 lw = mapTexelToLinear(texture2D(tLawn, p / 3.2)).rgb * mix(1.0, 0.86, smoothstep(0.4, 0.6, fract(p.x / 2.4 + 0.25)) * (1.0 - smoothstep(0.6, 0.8, fract(p.x / 2.4 + 0.25))) * step(abs(p.x), 15.0) * step(-2.3, vWPos.y));
      vec3 cn;
      if (uLite > 0.5) cn = mapTexelToLinear(texture2D(tCan, p / 60.0)).rgb;   // v84: the headset reads one lawn and one canopy scale
      else { vec3 lw2 = mapTexelToLinear(texture2D(tLawn, p / 23.0)).rgb; lw = mix(lw, lw2, smoothstep(20.0, 90.0, dist));
        cn = mapTexelToLinear(texture2D(tCan, p / 22.0)).rgb; vec3 cf = mapTexelToLinear(texture2D(tCan, p / 160.0)).rgb, cff = mapTexelToLinear(texture2D(tCan, p / 700.0)).rgb;
        cn = mix(cn, cf, smoothstep(60.0, 300.0, dist)); cn = mix(cn, cff, smoothstep(900.0, 2600.0, dist)); }
      vec3 sd = mapTexelToLinear(texture2D(tSand, p / 3.0)).rgb * vec3(0.78, 0.74, 0.66);
      vec3 c = mix(lw, cn * 0.92, vMix.x); c = mix(c, sd, vMix.y);
      vec3 wn = normalize((vec4(vNormal, 0.0) * viewMatrix).xyz); float rk = max(1.0 - smoothstep(0.5, 0.78, abs(wn.y)), smoothstep(650.0, 1050.0, vWPos.y) * 0.85) * smoothstep(250.0, 700.0, dist);
      c = mix(c, mapTexelToLinear(texture2D(tSand, p / 140.0)).rgb * vec3(0.86, 0.86, 0.9), rk); diffuseColor.rgb *= c; }`,
  });
  MATS.lbTerrain = m;
  // a fixed cut-out card material (statues, boughs, borders, reeds)
  const CO = (n, k, cast, x) => { const t = LB.img[k]; if (!t) return null; const mm = new THREE.MeshStandardMaterial(Object.assign({ map: t, alphaTest: 0.5, roughness: 0.85, metalness: 0, envMapIntensity: 0.05, side: THREE.DoubleSide }, x || {}));
    mm.name = n; mm.dithering = true; mm.userData.tile = 1; mm.userData.cast = !!cast; patchStd(mm, { key: 'lbcard', noWet: true, a2c: true }); MATS[n] = mm; return mm; };
  CO('lbStatue', 'statue'); CO('lbBough', 'bough', true, { color: col(0xc8d0b8) }); CO('lbBorder', 'border'); CO('lbReeds', 'reeds'); CO('lbHydWo', 'hydW');
}
// ---------- the terrain: one polar grid round the garden, fine near the house and growing outwards to 12 km ----------
function lbTerrain() {
  const NA = 300, cx = 0, cz = -30, rs = [0]; let r = 1.5, st = 0.9; while (r < 12000) { rs.push(r); st *= 1.034; r += st; } rs.push(12000);
  const pos = [], mix = [], idx = [];
  for (let j = 0; j < rs.length; j++) for (let i = 0; i <= NA; i++) { const a = i / NA * TAU, x = cx + Math.sin(a) * rs[j], z = cz - Math.cos(a) * rs[j]; pos.push(x, lbH(x, z), z); mix.push(...lbMix(x, z)); }
  for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aMix', new THREE.Float32BufferAttribute(mix, 2)); g.setIndex(idx); g.computeVertexNormals();
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2));
  const m = new THREE.Mesh(g, MATS.lbTerrain); m.name = 'lbTerrain'; m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; scene.add(m); m.userData.cutPad = 2; LBG.terrain = m; STATS.draws++; STATS.tris += idx.length / 3;
}
// ---------- the terrace: York-stone flags, the retaining wall, the balustrade with piers and urns, the steps down to the lawn ----------
function lbBaluster() { return latheG([[0, 0], [0.085, 0], [0.085, 0.04], [0.06, 0.06], [0.05, 0.1], [0.075, 0.2], [0.085, 0.28], [0.07, 0.36], [0.04, 0.44], [0.032, 0.48], [0.05, 0.51], [0.05, 0.54], [0.075, 0.56], [0.075, 0.6], [0, 0.6]], 12); }
function lbUrn(B, x, y, z, s, mat) { B.add(latheG([[0, 0], [0.22, 0], [0.22, 0.06], [0.16, 0.08], [0.1, 0.12], [0.08, 0.2], [0.1, 0.24], [0.22, 0.3], [0.3, 0.42], [0.32, 0.54], [0.36, 0.58], [0.36, 0.62], [0.3, 0.62], [0, 0.6]].map(p => [p[0] * s, p[1] * s]), 20), mat || MATS.lbLime, mtx(x, y, z)); return y + 0.6 * s; }
function lbTerrace() {
  const B = new Builder(), M = MATS, TY = LB.TY, GL = LB.GL, x1 = 9.4, z0 = -5.4, z1 = -LB.WT;
  lbFloor(-x1, x1, z0, z1, M.lbFlags, TY, B);
  // the retaining wall down to the lawn and its coping
  lbBox(-x1, x1, GL - 0.2, TY - 0.02, z0 - 0.3, z0, M.lbLime, B); for (const s of [-1, 1]) lbBox(s < 0 ? -x1 - 0.3 : x1, s < 0 ? -x1 : x1 + 0.3, GL - 0.2, TY - 0.02, z0 - 0.3, z1, M.lbLime, B);
  // balustrades: plinth, balusters, rail; piers with urns every few metres
  const bal = (ax, c, a0, a1, piers) => { const L = a1 - a0, am = (a0 + a1) / 2, P = (a, y0, y1, w, d) => ax === 'z' ? lbBox(a - w / 2, a + w / 2, y0, y1, c - d / 2, c + d / 2, M.lbLime, B) : lbBox(c - d / 2, c + d / 2, y0, y1, a - w / 2, a + w / 2, M.lbLime, B);
    if (ax === 'z') { lbBox(a0, a1, TY, TY + 0.16, c - 0.17, c + 0.17, M.lbLime, B); lbBox(a0, a1, TY + 0.76, TY + 0.9, c - 0.19, c + 0.19, M.lbLime, B); } else { lbBox(c - 0.17, c + 0.17, TY, TY + 0.16, a0, a1, M.lbLime, B); lbBox(c - 0.19, c + 0.19, TY + 0.76, TY + 0.9, a0, a1, M.lbLime, B); }
    const g = lbBaluster(); g.userData.metric = false; const n = Math.floor(L / 0.27);
    for (let i = 0; i < n; i++) { const a = a0 + (i + 0.5) * L / n; if (piers.some(p => Math.abs(p - a) < 0.3)) continue; B.add(g, M.lbLime, ax === 'z' ? mtx(a, TY + 0.16, c) : mtx(c, TY + 0.16, a)); }
    for (const p of piers) { P(p, TY, TY + 0.95, 0.42, 0.42); P(p, TY + 0.95, TY + 1.02, 0.5, 0.5); } };
  bal('z', z0 + 0.2, -x1, -1.7, [-x1 + 0.21, -6.4, -3.6, -1.9]); bal('z', z0 + 0.2, 1.7, x1, [1.9, 3.6, 6.4, x1 - 0.21]);
  for (const s of [-1, 1]) bal('x', s * (x1 - 0.2), z0 + 0.4, z1 - 0.1, [z0 + 0.42, -2.4]);
  // urns on the main piers, with white hydrangeas
  for (const [x, z] of [[-1.9, z0 + 0.2], [1.9, z0 + 0.2], [-6.4, z0 + 0.2], [6.4, z0 + 0.2], [-x1 + 0.2, z0 + 0.2], [x1 - 0.2, z0 + 0.2]]) { const y = lbUrn(B, x, TY + 1.02, z, 0.85); if (M.lbHydWo) lbFlowers(B, x, y - 0.05, z, 0.62, [M.lbHydWo], x); }
  // big urns either side of the windows (image 4)
  for (const x of [-1.55, 1.55, -3.95, 3.95]) { const y = lbUrn(B, x, TY, -1.35, 1.45); if (M.lbHydWo) lbFlowers(B, x, y - 0.08, -1.35, 0.95, [M.lbHydWo], x * 0.7); }
  // steps down the middle to the lawn
  const n = 8, rise = (TY - GL) / n; for (let i = 0; i < n; i++) lbBox(-1.7, 1.7, GL - 0.1, TY - i * rise, z0 - 0.3 - i * 0.32 - 0.32, z0 - 0.3 - i * 0.32, M.lbLime, B);
  for (const s of [-1, 1]) lbBox(s * 1.7 - 0.2, s * 1.7 + 0.2, GL, TY + 0.2, z0 - 2.9, z0 - 0.3, M.lbLime, B);
  // the flowering border at the foot of the terrace wall
  if (M.lbBorder) for (const s of [-1, 1]) { const a0 = s < 0 ? -x1 : 2.2, a1 = s < 0 ? -2.2 : x1, L = a1 - a0, hB = 0.85, g = new THREE.PlaneGeometry(L, hB), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / (hB * 512 / 296)); B.add(g, M.lbBorder, mtx((a0 + a1) / 2, GL + hB / 2 - 0.05, z0 - 0.75)); }
  B.build(scene, 'lbTerrace');
}
// ---------- the parterre: box hedges round four lawns, topiary, gravel walks, the tiered fountain, statues ----------
const LB_FT = { x: 0, z: -25, R: 3.4 };
function lbParterre() {
  const B = new Builder(), M = MATS, GL = LB.GL, F = LB_FT;
  const hedge = (x0, x1, z0, z1, h) => { const w = x1 - x0, d = z1 - z0, g = lbRB(w, h, d, Math.min(0.12, w / 2.5, d / 2.5), 2); B.add(g, M.lbHedge, mtx((x0 + x1) / 2, GL + h / 2 - 0.02, (z0 + z1) / 2)); };
  const gravel = (x0, x1, z0, z1) => lbFloor(x0, x1, z0, z1, M.lbGravel, GL + 0.012, B);
  gravel(-1.7, 1.7, -51.5, -8.3); gravel(-15, 15, F.z - 1.4, F.z + 1.4); gravel(-15, -13.6, -45, -9); gravel(13.6, 15, -45, -9); gravel(-15, 15, -10.4, -9); gravel(-15, 15, -45, -43.6);
  { const g = new THREE.RingGeometry(F.R + 0.3, F.R + 2.2, 64); g.rotateX(-PI / 2); g.userData.metric = true; const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), -p.getZ(i)); B.add(g, M.lbGravel, mtx(F.x, GL + 0.014, F.z), { uvOff: [0, 0] }); }
  // four beds in each half of the axis, each a low box border with a lawn inside and a cone of box at each corner
  for (const [x0, x1] of [[-13.4, -2.1], [2.1, 13.4]]) for (const [z0, z1] of [[-23.4, -10.6], [-43.4, -26.6]]) {
    const t = 0.36, h = 0.48; hedge(x0, x1, z1 - t, z1, h); hedge(x0, x1, z0, z0 + t, h); hedge(x0, x0 + t, z0, z1, h); hedge(x1 - t, x1, z0, z1, h);
    // an inner scroll: a smaller square turned on the diagonal, made of four runs
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, rr = Math.min(x1 - x0, z1 - z0) * 0.28;
    for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4, a2 = a + PI / 2, p = [cx + Math.cos(a) * rr, cz + Math.sin(a) * rr], q = [cx + Math.cos(a2) * rr, cz + Math.sin(a2) * rr], L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      B.add(lbRB(L, 0.38, 0.3, 0.1, 2), M.lbHedge, mtx((p[0] + q[0]) / 2, GL + 0.17, (p[1] + q[1]) / 2, 0, -Math.atan2(q[1] - p[1], q[0] - p[0]), 0)); }
    B.add(lbUV(new THREE.SphereGeometry(0.55, 16, 12)), M.lbHedge, mtx(cx, GL + 0.45, cz));
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) B.add(lbUV(new THREE.ConeGeometry(0.42, 1.5, 16)), M.lbHedge, mtx(x + (x === x0 ? 0.18 : -0.18), GL + 0.75, z + (z === z0 ? 0.18 : -0.18))); }
  // the fountain: a moulded stone basin, still water, a tiered centrepiece with water falling from both bowls
  { const R = F.R; B.add(latheG([[R - 0.3, 0], [R + 0.25, 0], [R + 0.25, 0.32], [R + 0.18, 0.4], [R + 0.18, 0.48], [R - 0.08, 0.48], [R - 0.08, 0.36], [R - 0.3, 0.3]], 72), M.lbLime, mtx(F.x, GL - 0.02, F.z));
    const w = new THREE.CircleGeometry(R - 0.08, 64); w.rotateX(-PI / 2); B.add(w, M.lbPool, mtx(F.x, GL + 0.34, F.z));
    B.add(latheG([[0, 0], [0.5, 0], [0.45, 0.12], [0.22, 0.2], [0.18, 0.6], [0.26, 0.7], [0.14, 0.8], [0.12, 1.02], [0.95, 1.08], [1.05, 1.2], [1.0, 1.24], [0.2, 1.2], [0.1, 1.3], [0.1, 1.7], [0.5, 1.74], [0.56, 1.84], [0.5, 1.86], [0.1, 1.84], [0.07, 2.0], [0.12, 2.1], [0.05, 2.3], [0, 2.36]], 40), M.lbLime, mtx(F.x, GL + 0.3, F.z)); }
  // statues on plinths facing the house, at the ends of the cross walk and at the far end of the axis
  if (M.lbStatue) for (const [x, z, s] of [[-15.4, F.z, 2.6], [15.4, F.z, 2.6], [0, -50.6, 2.9]]) B.add(new THREE.PlaneGeometry(s * 320 / 316, s).translate(0, s / 2, 0), M.lbStatue, mtx(x, GL, z, 0, x < 0 ? 0.5 : x > 0 ? -0.5 : 0, 0));
  B.build(scene, 'lbParterre');
  // the falling water: thin glinting sheets from the bowls and a jet from the finial
  { const U = Object.assign({}, SHU, { uK: { value: 1 } }), mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform float uTime; uniform vec3 uSunCol; uniform vec3 uAmbCol; varying vec2 vUv; varying vec3 vW; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n' +
        'void main(){ float x = floor(vUv.x * 90.0); float s = h(vec2(x, 1.0)); float y = fract(vUv.y * 2.0 + uTime * (1.6 + s) + s * 7.0); float str = smoothstep(0.0, 0.2, y) * (1.0 - smoothstep(0.5, 1.0, y)) * (0.4 + 0.6 * s);\n' +
        '  float a = str * (1.0 - vUv.y * 0.6) * 0.22; vec3 c = (uAmbCol * 1.2 + uSunCol * 0.25) * a; gl_FragColor = vec4(c, 1.0);\n  #include <tonemapping_fragment>\n  #include <encodings_fragment>\n}' });
    const g = new THREE.Group(), y0 = GL + 0.3; for (const [r, yt, yb] of [[1.04, 1.2, 0.05], [0.54, 1.84, 1.22]]) { const c = new THREE.CylinderGeometry(r * 1.02, r * 1.12, yt - yb + 0.02, 48, 1, true); const m = new THREE.Mesh(c, mat); m.position.set(F.x, y0 + (yt + yb) / 2 - 0.3 + 0.3, F.z); g.add(m); }
    const j = new THREE.CylinderGeometry(0.015, 0.05, 0.75, 12, 1, true), jm = new THREE.Mesh(j, mat); jm.position.set(F.x, y0 + 2.36 + 0.36, F.z); g.add(jm); g.children.forEach(m => m.renderOrder = 3); scene.add(g); LBG.water = g; }
}
// ---------- trees: cut-out cards that turn about their trunks to face you (cypresses, the big oaks, the woods, willows) ----------
function lbCardMesh(list, img, key, thr) {
  const N = list.length; if (!N || !img) return null; const t = thr || 0.4;
  const tex = alphaMipTex(img, t), g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.02, roughness: 0.95, metalness: 0, envMapIntensity: 0.05 }); m.alphaToCoverage = true; m.name = 'lbCard_' + key; m.extensions = { derivatives: true };
  patchStd(m, { key: 'lbc' + key, noWet: true, vertPars: 'attribute float aAsp;\n',
    vertMain: '{ vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 tc = cameraPosition - ip; float a = atan(tc.x, tc.z); float x = transformed.x * aAsp; transformed = vec3(x * cos(a), transformed.y, -x * sin(a)); }',
    mapFrag: 'vec4 texelColor = mapTexelToLinear(texture2D(map, vUv)); texelColor.a = clamp((texelColor.a - ' + t.toFixed(2) + ') / max(fwidth(texelColor.a), 1e-4) + 0.5, 0.0, 1.0); diffuseColor *= texelColor;',
    // the card's normal leans from straight up towards you, so a tree with the sun behind it is lit from behind (dark), as a real one is
    afterProject: '{ vec3 ip2 = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 t2 = cameraPosition - ip2; t2.y = 0.0; vNormal = normalize((viewMatrix * vec4(normalize(vec3(0.0, 0.9, 0.0) + normalize(t2 + vec3(1e-4, 0.0, 0.0))), 0.0)).xyz); }' });
  const im = new THREE.InstancedMesh(g, m, N), aa = new Float32Array(N), d = new THREE.Object3D(), ta = img.width / img.height;
  list.sort((p, q) => Math.hypot(q[0], q[2] + 10) - Math.hypot(p[0], p[2] + 10));
  list.forEach((c, i) => { d.position.set(c[0], c[1], c[2]); d.rotation.set(0, 0, 0); d.scale.setScalar(c[3]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); aa[i] = ta * (c[4] || 1);
    im.setColorAt(i, new THREE.Color().setScalar(c[5] || rnd(0.82, 1.04)).multiply(new THREE.Color(rnd(0.97, 1.03), rnd(0.97, 1.02), rnd(0.94, 1.0)))); });
  g.setAttribute('aAsp', new THREE.InstancedBufferAttribute(aa, 1)); im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; im.name = 'lbCards_' + key; scene.add(im); STATS.draws++; STATS.tris += N * 2; return im;
}
function lbTrees() {
  const GL = LB.GL, taken = new Set(), free = (x, z, s) => { const k = Math.round(x / s) + ',' + Math.round(z / s); if (taken.has(k)) return false; taken.add(k); return true; };
  // cypresses along the axis and in the corners of the parterre
  const cyp = []; for (const z of [-9.2, -13.6, -36.0, -40.8, -46.0]) for (const s of [-1, 1]) cyp.push([s * 3.0, GL, z, rnd(7.5, 9.5), 1, rnd(0.55, 0.66)]);
  for (const [x, z] of [[-16.2, -10.4], [16.2, -10.4], [-16.2, -43.6], [16.2, -43.6], [-11, -50], [11, -50]]) cyp.push([x, lbH(x, z), z, rnd(9, 11), 1, rnd(0.55, 0.66)]);
  for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, x = s * rnd(24, 120), z = rnd(-20, -95); if (z < lbShoreN(x) + 6) continue; if (free(x, z, 3)) cyp.push([x, lbH(x, z) - 0.2, z, rnd(10, 16), 1, rnd(0.55, 0.66)]); }
  LBG.cyp = lbCardMesh(cyp, PH_IMG.lb_cypress, 'cyp', 0.35);
  // the big trees: two near the house framing the windows, more round the lawn, then the woods on the banks and along the shore
  const big = [[-12.5, GL, -7.5, 17, 1, 0.8], [13.5, GL, -9.0, 18, 1, 0.76], [-19, lbH(-19, -30), -30, 15, 1, 0.74], [20, lbH(20, -36), -36, 16, 1, 0.74], [-21, lbH(-21, -46), -46, 14, 1, 0.72], [22, lbH(22, -15), -15, 16, 1, 0.76]];
  for (let i = 0; i < 520; i++) { const s = rnd() < 0.5 ? -1 : 1, far = rnd() < 0.45; let x, z;
    if (!far) { x = s * rnd(19, 110); z = rnd(-2, -110); } else { x = s * rnd(90, 760); const zn = lbShoreN(x); z = zn + rnd(6, 120); }
    if (z < lbShoreN(x) + 5 || z > 8) continue; if (Math.abs(x) < 18 && z > -60) continue; if (!free(x, z, far ? 9 : 3.2)) continue;
    big.push([x, lbH(x, z) - 0.3, z, far ? rnd(14, 24) : rnd(11, 20), rnd(0.85, 1.2), rnd(0.66, 0.8)]); }
  if (artHas('trees')) { const K = ['oak', 'linden', 'chestnut', 'plane', 'oak', 'birch'], T = [[1.02, 0.95, 0.66], [1.16, 0.92, 0.5], [0.95, 1, 0.8], [1.24, 0.82, 0.42]]; LBG.big = artCards('trees', big.map((q, i) => { const r = mulberry32(i * 17 + 3), n = K[Math.floor(r() * 6)]; return { n: i < 6 ? ['oak', 'chestnut', 'linden', 'oak', 'plane', 'linden'][i] : n, x: q[0], y: q[1], z: q[2], h: q[3], w: q[4], flip: r() < 0.5, c: q[5] * 1.35, t: T[Math.floor(r() * 4)] }; }), { eye: [0, -10] }); }   // Ollie's trees, turning in October
  else LBG.big = lbCardMesh(big, PH_IMG.lb_bigTree, 'big', 0.4);
  const wil = [[-27, lbH(-27, lbShoreN(-27) + 3) - 0.2, lbShoreN(-27) + 3, 13], [33, lbH(33, lbShoreN(33) + 4) - 0.2, lbShoreN(33) + 4, 12], [-61, lbH(-61, lbShoreN(-61) + 4), lbShoreN(-61) + 4, 14]];
  LBG.wil = lbCardMesh(wil, PH_IMG.lb_willow, 'wil', 0.4);
  // reeds along the near shore (fixed cards facing the house), boughs of the near trees hanging into the top of the windows
  const B = new Builder(), M = MATS;
  if (M.lbReeds) for (let x = -70; x < 70; x += 2.2) { if (Math.abs(x) < 9 && lbHash(x, 3) < 0.6) continue; const z = lbShoreN(x) + 0.6 + lbHash(x, 7) * 1.2, h = 1.1 + lbHash(x, 9) * 0.6, w = 2.6, g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * w / (h * 512 / 306) + lbHash(x, 1)); B.add(g, M.lbReeds, mtx(x, LB.WL + 0.05, z, 0, Math.atan2(-x, 60) * 0.5, 0)); }
  if (M.lbBough) for (const [x, y, z, s, fl, r] of [[-3.3, 6.9, -2.3, 3.4, false, 0.15], [3.7, 7.1, -2.6, 3.6, true, -0.12], [-0.6, 8.4, -3.2, 3.0, true, 0.05]]) { const g = new THREE.PlaneGeometry(s, s); if (fl) { g.scale(-1, 1, 1); roFlipSafe(g); } B.add(g, M.lbBough, mtx(x, y, z, 0.15, r, 0)); }
  B.build(scene, 'lbShore');
}
// ---------- the lake and the far range ----------
function lbReflInit() {
  const hf = renderer.capabilities.isWebGL2 || renderer.extensions.has('OES_texture_half_float'), cb = renderer.extensions.has('EXT_color_buffer_half_float') || renderer.extensions.has('EXT_color_buffer_float');
  const rt = new THREE.WebGLCubeRenderTarget(256, { format: THREE.RGBAFormat, type: hf && cb ? THREE.HalfFloatType : THREE.UnsignedByteType, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: true });
  const cam = new THREE.CubeCamera(1, 60000, rt); cam.position.set(0, LB.WL + 1.2, -180); scene.add(cam); LBG.refl = { rt, cam, face: 0, inc: new Set() };
}
function lbReflFace(i) { const R = LBG.refl; if (!R) return; const prev = renderer.getRenderTarget(), sa = renderer.shadowMap.autoUpdate, nu = renderer.shadowMap.needsUpdate, tm = renderer.toneMapping, hid = [];
  for (const o of scene.children) if (o.visible && !o.isLight && !R.inc.has(o) && o !== R.cam && o !== sunLight.target) { o.visible = false; hid.push(o); }
  try { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; renderer.toneMapping = THREE.NoToneMapping; R.cam.updateMatrixWorld(true); renderer.setRenderTarget(R.rt, i); renderer.render(scene, R.cam.children[i]); }
  finally { renderer.setRenderTarget(prev); renderer.shadowMap.autoUpdate = sa; renderer.shadowMap.needsUpdate = nu; renderer.toneMapping = tm; hid.forEach(o => o.visible = true); } }
function lbReflAll() { for (let i = 0; i < 6; i++) lbReflFace(i); }
function lbReflStep() { const R = LBG.refl; if (!R) return; lbReflFace(R.face); R.face = (R.face + 1) % 6; }
function lbReflInclude() { const R = LBG.refl; if (!R) return; for (const o of [LBG.terrain, LBG.band, LBG.big, LBG.cyp, LBG.wil, typeof skyMesh !== 'undefined' ? skyMesh : null]) if (o) R.inc.add(o); }
const LB_LAKE_FRAG = `uniform float uSoft;

uniform float uTime; uniform vec3 uHazeCol, uHazeSun, uAmbCol, uSunCol, uSunDir; uniform float uHazeDen; uniform sampler2D tN; uniform samplerCube tRefl; uniform float uHasR; uniform float uGust;
varying vec3 vW;
void main(){
  vec2 p = vW.xz; float t = uTime; vec3 V = vW - cameraPosition; float dist = length(V); V /= dist;
  float fw = length(fwidth(p)) * uSoft; float det = 1.0 / (1.0 + dist * 0.003) * (1.0 - smoothstep(0.4, 2.0, fw)), det2 = 1.0 / (1.0 + dist * 0.01) * (1.0 - smoothstep(0.08, 0.5, fw));
  // a calm October lake: a long slow swell, fine ripples, and brighter cat's-paws where the breeze touches it
  float paw = smoothstep(0.42, 0.8, vn(p * 0.004 + vec2(t * 0.01, -t * 0.007)) * 0.7 + vn(p * 0.015 - t * 0.02) * 0.3) * (0.5 + 0.8 * uGust);
  vec3 n1 = texture2D(tN, p / 21.0 + vec2(t * 0.012, -t * 0.017)).xzy * 2.0 - 1.0; vec3 n2 = texture2D(tN, p / 6.3 - vec2(t * 0.025, t * 0.03)).xzy * 2.0 - 1.0; vec3 n3 = texture2D(tN, p / 2.1 + vec2(t * 0.05, -t * 0.06)).xzy * 2.0 - 1.0; vec3 n4 = texture2D(tN, p / 90.0 - vec2(t * 0.004, t * 0.006)).xzy * 2.0 - 1.0;
  float amp = 0.5 + 1.2 * paw; vec3 N = normalize(vec3(0.0, 1.0, 0.0) + vec3(n4.x, 0.0, n4.z) * 0.05 + vec3(n1.x + n2.x * det, 0.0, n1.z + n2.z * det) * 0.06 * amp * (0.4 + 0.6 * det) + vec3(n3.x, 0.0, n3.z) * 0.05 * amp * det2);
  vec3 R = reflect(V, N); R.y = abs(R.y) + 0.002; R = normalize(R);
  float cosI = max(dot(-V, N), 0.0); float F = (0.02 + 0.98 * pow(1.0 - cosI, 5.0)) * 0.94;
  vec3 refl = uHasR > 0.5 ? textureCube(tRefl, R).rgb : uAmbCol * 0.6;
  // the sun's glitter path
  float sp = pow(max(dot(R, uSunDir), 0.0), 900.0) * 60.0 + pow(max(dot(R, uSunDir), 0.0), 90.0) * 1.2; refl += uSunCol * sp * smoothstep(-0.02, 0.04, uSunDir.y);
  vec3 body = vec3(0.012, 0.03, 0.03) * (uAmbCol * 5.0 + vec3(0.003));
  vec3 c = refl * F + body * (1.0 - F);
  float hf = 1.0 - exp(-dist * uHazeDen); vec3 hz = mix(uHazeCol, uHazeSun, pow(max(dot(V, normalize(vec3(uSunDir.x, 0.0, uSunDir.z))), 0.0), 3.0)); c = mix(c, hz, hf * 0.7);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  gl_FragColor.rgb = ditherOut(gl_FragColor.rgb);
}`;
function lbLake() {
  lbReflInit(); const NA = 64, rs = [0]; let r = 6, s = 4; while (r < 9000) { rs.push(r); s *= 1.25; r += s; } rs.push(9000); const cx = 0, cz = -700;
  const pos = [], idx = []; for (let j = 0; j < rs.length; j++) for (let i = 0; i <= NA; i++) { const a = i / NA * TAU; pos.push(cx + Math.sin(a) * rs[j], 0, cz - Math.cos(a) * rs[j]); }
  for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  LBG.u = { uGust: { value: 0.5 } }; LBG.lakeU = Object.assign({}, SHU, { tN: { value: TEX.waterN }, tRefl: { value: LBG.refl.rt.texture }, uHasR: { value: 1 }, uGust: LBG.u.uGust, uSeaY: { value: LB.WL } });
  const mat = new THREE.ShaderMaterial({ uniforms: LBG.lakeU, vertexShader: 'uniform float uSeaY; varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); wp.y = uSeaY; vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: GLSL_NOISE + GLSL_DITHER + LB_LAKE_FRAG, extensions: { derivatives: true } });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 0.55; m.name = 'lbLake';   // after the room and the garden, so only the water that shows is worked out (v127)
  scene.add(m); m.userData.cutSea = LB.WL; LBG.lake = m; STATS.draws++;
  // the hazy range beyond the far shore: Ollie's far-shore tile on a distant band, coloured by the haze
  if (LB.img.farShore) { const R = 9500, a0 = -1.25, a1 = 1.25, n = 60, h0 = LB.WL + 120, h1 = LB.WL + 1250, bp = [], bu = [], bi = [];
    for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), x = Math.sin(a) * R, z = -30 - Math.cos(a) * R; bp.push(x, h0, z, x, h1, z); bu.push(i / n * 3, 0, i / n * 3, 1); if (i < n) { const q = i * 2; bi.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(bu, 2)); bg.setIndex(bi);
    const bm = new THREE.ShaderMaterial({ uniforms: Object.assign({}, SHU, { tMap: { value: LB.img.farShore } }), transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform sampler2D tMap; uniform vec3 uHazeCol, uHazeSun, uAmbCol, uSunCol, uSunDir; varying vec2 vUv; varying vec3 vW;\nvoid main(){ vec4 t = texture2D(tMap, vUv); vec3 c = pow(t.rgb, vec3(2.2)) * (uAmbCol * 1.4 + uSunCol * 0.25);\n' +
        '  vec3 V = normalize(vW - cameraPosition); vec3 hz = mix(uHazeCol, uHazeSun, pow(max(dot(V, normalize(vec3(uSunDir.x, 0.0, uSunDir.z))), 0.0), 3.0)); c = mix(c, hz, 0.72); gl_FragColor = vec4(c, t.a);\n  #include <tonemapping_fragment>\n  #include <encodings_fragment>\n}' });
    const band = new THREE.Mesh(bg, bm); band.frustumCulled = false; band.renderOrder = -2; band.name = 'lbBand'; scene.add(band); LBG.band = band; STATS.draws++; }
}
// ---------- v67, after The Sound of Music: the glass gazebo at the end of the garden above the lake, swans, a rowing boat at the shore ----------
function lbGazebo() {
  const B = new Builder(), x = 16.5, z = -48.2, y = lbH(x, z) + 0.02, R = 2.1, H = 3.2, N = 8;
  stdMat('lbGzW', { color: 0xf6f3ec, roughness: 0.55, tile: 1 }, { key: 'lbplain', noWet: true }); stdMat('lbGzR', { color: 0x5a6068, roughness: 0.6, tile: 1 }, { key: 'lbplain', noWet: true });
  stdMat('lbGzG', { color: 0x1a2228, roughness: 0.08, metalness: 0.2, emissive: col(0xffc884), emissiveIntensity: 0, envMapIntensity: 1.2, tile: 1 }, { key: 'lbplain', noWet: true }); LB.gz = MATS.lbGzG;
  const W = MATS.lbGzW, G = MATS.lbGzG, Rf = MATS.lbGzR;
  B.add(cylG(R + 0.35, R + 0.45, 0.32, N), W, mtx(x, y + 0.16, z)); B.add(cylG(R + 0.6, R + 0.7, 0.16, N), W, mtx(x, y + 0.02, z));
  for (let i = 0; i < N; i++) { const a0 = (i + 0.5) / N * TAU, a1 = (i + 1.5) / N * TAU, p0 = [x + Math.cos(a0) * R, z + Math.sin(a0) * R], p1 = [x + Math.cos(a1) * R, z + Math.sin(a1) * R], cx = (p0[0] + p1[0]) / 2, cz = (p0[1] + p1[1]) / 2, w = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ry = -Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
    B.add(boxG(0.12, H, 0.12), W, mtx(p0[0], y + 0.32 + H / 2, p0[1]));
    const door = i === 5; if (!door) { B.add(boxG(w - 0.1, 0.6, 0.08), W, mtx(cx, y + 0.62, cz, 0, ry, 0)); B.add(boxG(w - 0.14, H - 1.0, 0.02), G, mtx(cx, y + 0.92 + (H - 1.0) / 2, cz, 0, ry, 0)); }
    else B.add(boxG(w - 0.14, H - 0.4, 0.02), G, mtx(cx, y + 0.32 + (H - 0.4) / 2, cz, 0, ry, 0));
    for (const t of [0.33, 0.66]) { const q = [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t]; B.add(boxG(0.04, H - (door ? 0.4 : 1.0), 0.05), W, mtx(q[0], y + (door ? 0.32 : 0.92) + (H - (door ? 0.4 : 1.0)) / 2, q[1], 0, ry, 0)); }
    for (const hh of [1.55, 2.25]) B.add(boxG(w - 0.1, 0.04, 0.05), W, mtx(cx, y + 0.32 + hh, cz, 0, ry, 0));
    B.add(boxG(w + 0.05, 0.22, 0.14), W, mtx(cx, y + 0.32 + H + 0.11, cz, 0, ry, 0)); }
  B.add(cylG(0.25, R + 0.55, 1.5, N, true), Rf, mtx(x, y + 0.32 + H + 0.22 + 0.75, z)); B.add(cylG(R + 0.55, R + 0.55, 0.08, N), W, mtx(x, y + 0.32 + H + 0.26, z));
  B.add(cylG(0.06, 0.25, 0.5, N), W, mtx(x, y + 0.32 + H + 1.72, z)); B.add(new THREE.SphereGeometry(0.1, 12, 8), W, mtx(x, y + 0.32 + H + 2.05, z));
  for (let k = 0; k < 4; k++) B.add(boxG(1.0 + k * 0.03, 0.16, 0.42), W, mtx(x + Math.cos(5.5 / N * TAU) * (R + 0.95 + k * 0.3), y - 0.05 - k * 0.15, z + Math.sin(5.5 / N * TAU) * (R + 0.95 + k * 0.3), 0, -5.5 / N * TAU, 0));
  B.add(cylG(R - 0.1, R - 0.1, 0.02, N), MATS.lbParq || W, mtx(x, y + 0.336, z));
  B.build(scene, 'lbGazebo');
}
function lbSwans() {
  stdMat('lbSwan', { color: 0xf8f7f2, roughness: 0.7, tile: 1 }, { key: 'lbplain', noWet: true }); stdMat('lbBeak', { color: 0xe06a1a, roughness: 0.5, tile: 1 }, { key: 'lbplain', noWet: true });
  LBG.swans = []; for (let i = 0; i < 3; i++) { const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), MATS.lbSwan); b.scale.set(0.65, 0.45, 1.0); b.position.y = 0.12; g.add(b);
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.25, -0.3), new THREE.Vector3(0, 0.55, -0.42), new THREE.Vector3(0, 0.82, -0.38), new THREE.Vector3(0, 0.9, -0.5)]), n = new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.055, 6, false), MATS.lbSwan); g.add(n);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), MATS.lbSwan); h.position.set(0, 0.9, -0.52); g.add(h); const bk = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 8), MATS.lbBeak); bk.rotation.x = -PI / 2 - 0.3; bk.position.set(0, 0.88, -0.62); g.add(bk);
    g.position.y = LB.WL; scene.add(g); LBG.swans.push({ g, ph: i * 2.1, r: 18 + i * 6, cx: 22 - i * 9, cz: -82 - i * 7 }); } }
function lbSwansUpdate(dt) { if (!LBG.swans) return; const t = ENV.time; for (const s of LBG.swans) { const a = t * 0.012 * (1 + s.ph * 0.1) + s.ph; s.g.position.set(s.cx + Math.cos(a) * s.r, LB.WL + 0.01 * Math.sin(t * 1.3 + s.ph), s.cz + Math.sin(a) * s.r * 0.5); s.g.rotation.y = -a + PI; } }
function lbRowBoat() { const B = new Builder(), x = 9.0, z = -64.5, y = LB.WL + 0.02; stdMat('lbBoat', { color: 0x6a4a30, roughness: 0.6, tile: 1 }, { key: 'lbplain', noWet: true });
  const sh = new THREE.Shape(); sh.moveTo(0, -1.6); sh.quadraticCurveTo(0.65, -0.6, 0.6, 1.4); sh.lineTo(-0.6, 1.4); sh.quadraticCurveTo(-0.65, -0.6, 0, -1.6);
  const hull = new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: false }); hull.rotateX(-PI / 2); B.add(hull, MATS.lbBoat, mtx(x, y - 0.1, z, 0, 0.4, 0));
  for (const dz of [-0.2, 0.6]) B.add(boxG(1.15, 0.04, 0.25), MATS.lbGzW, mtx(x + Math.sin(0.4) * dz, y + 0.26, z + Math.cos(0.4) * dz, 0, 0.4, 0)); B.build(scene, 'lbBoat'); }
function lbOutside() { lbTerrain(); lbTerrace(); lbParterre(); lbTrees(); lbGazebo(); lbSwans(); lbRowBoat(); lbLake(); lbReflInclude(); }
