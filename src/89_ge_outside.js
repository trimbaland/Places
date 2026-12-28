// ===================== 89 LA SUITE GUSTAVE EIFFEL: OUTSIDE (the terrace, the hotel's façades, the garden, the Seine and its bridges, the city, the bands, the tower) =====================
// The river frame: the Seine runs at bearing 74/254 here, its centre line z = -251.05 - 0.1524 x. (u, s): u along the river (+u downstream,
// towards +x, Pont d'Iéna at u 146), s across it (+s towards the hotel; the banks at s = +-62; the hotel at s 248, the tower at s -357, u 54).
const GER = { tx: 0.9886, tz: -0.1503, nx: 0.1503, nz: 0.9886, cz: -251.05, BANK: 62 };
const geUS = (x, z) => [x * GER.tx + (z - GER.cz) * GER.tz, x * GER.nx + (z - GER.cz) * GER.nz];
const geP = (u, s) => [u * GER.tx + s * GER.nx, GER.cz + u * GER.tz + s * GER.nz];
// the ground: the avenue along the near bank, a garden slope up to the avenue under the hotel (s 196..222), the hotel's garden, the Trocadéro hill to the west
function geGround(u, s) {
  if (s >= 0) { let y = s < 88 ? GE.QY + 0.1 : s < 196 ? lerp(GE.QY + 0.1, -31, sstep(88, 196, s)) : s < 222 ? -31 : s < 248 ? -27.2 : lerp(-26, -21, sstep(248, 600, s));
    const [x, z] = geP(u, s), dh = Math.hypot(Math.max(0, x - 60, -80 - x), Math.max(0, -95 - z, z - 5)); y += 17 * Math.exp(-(Math.pow(x - 441, 2) + Math.pow(z + 114, 2)) / (2 * 190 * 190)) * sstep(95, 160, s) * sstep(5, 60, dh); return y; }
  return lerp(GE.QY + 0.1, -36.6, sstep(-100, -140, s)); }
const GE_VN = `float geHh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float geVN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(geHh(i), geHh(i + vec2(1.0, 0.0)), f.x), mix(geHh(i + vec2(0.0, 1.0)), geHh(i + vec2(1.0, 1.0)), f.x), f.y); }
`;
const GE_VN3 = `float geH3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float geVN3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(geH3(i), geH3(i + vec3(1, 0, 0)), f.x), mix(geH3(i + vec3(0, 1, 0)), geH3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(geH3(i + vec3(0, 0, 1)), geH3(i + vec3(1, 0, 1)), f.x), mix(geH3(i + vec3(0, 1, 1)), geH3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
`;
// ---------- outside materials and cut-outs ----------
// v76 anti-aliasing for the headset (Ollie saw shimmering lines from the terrace): box-filtered pulses, so detail finer than a pixel
// turns into its average instead of crawling. w is the filter width in the pattern's own units (fwidth x uSoft: 1.9 in the headset).
const GE_AA = `uniform float uSoft;
float gePI(float x, float P, float D) { return floor(x / P) * D + min(fract(x / P) * P, D); }
float gePT(float x, float P, float D, float w) { w = max(w, 1e-4); return (gePI(x + 0.5 * w, P, D) - gePI(x - 0.5 * w, P, D)) / w; }
float gePulse(float x, float a, float b, float w) { w = max(w, 1e-4); return (clamp(x + 0.5 * w, a, b) - clamp(x - 0.5 * w, a, b)) / w; }
float geAAS(float a, float x) { return clamp((x - a) / max(fwidth(x) * uSoft, 1e-4) + 0.5, 0.0, 1.0); }
`;
function geMatsO() {
  const nw = { noWet: true, key: 'geo' }, S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.85 : r, metalness: 0, tile: 1, envMapIntensity: 0.05 }, x || {}), nw);
  const TM = (n, t, tile, x, fb) => kitTM(n, t, Object.assign({ tile, envMapIntensity: 0.05 }, x || {}), { noWet: true, key: 'geot' }, fb);
  // the terrace (v65, from the hotel's photos): light grey stone tiles 0.6 m square, the joints drawn in, each slab a touch lighter or darker
  kitTM('geStoneF', 'geStoneT', { tile: 1.2, envMapIntensity: 0.12, roughness: 0.8 }, { noWet: true, key: 'gestonef', fragPars: 'float geSh(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }\n',
    afterMap: '{ vec2 q = vUv * 2.0; vec2 f = abs(fract(q) - 0.5); vec2 w = fwidth(q) * 0.8 + 0.002; float jn = max(smoothstep(0.494 - w.x, 0.494, f.x), smoothstep(0.494 - w.y, 0.494, f.y)); diffuseColor.rgb *= (0.93 + 0.12 * geSh(floor(q))) * (1.0 - 0.38 * jn); }' }, 0xb8b6b2);
  if (MATS.geStoneF) MATS.geStoneF.extensions = { derivatives: true };
  TM('gePeb', 'gePebT', 0.5, { envMapIntensity: 0.1 }, 0xe8e6e0); TM('geCheck', 'geCheckT', 0.35, { envMapIntensity: 0.1 }, 0xb8d0b8); S('geCloth', 0xe0d6c4, 0.92, { envMapIntensity: 0.4, side: THREE.DoubleSide }); S('geCutl', 0xc9ccce, 0.32, { metalness: 0.35, envMapIntensity: 0.6 }); S('geHedgeF', 0x2c4620, 0.95); S('geBasin', 0x35605a, 0.5, { envMapIntensity: 0.12 }); S('geBookR', 0x6a1c22, 0.6, { envMapIntensity: 0.4 }); S('geIronO', 0x141414, 0.45, { metalness: 0.4, envMapIntensity: 0.1 });
  TM('geTeak', 'geTeakT', 1.4, { envMapIntensity: 0.15 }, 0x9a6a3e); TM('geTeakF', 'geTeakT', 0.9, { envMapIntensity: 0.2, color: 0xe8d0b0 }, 0xa8784a);
  TM('geLimeF', 'geLimeT', 1.8, { color: 0xfff4e6 }, 0xd8ccb4);
  // v76: the limestone's pits as relief crawled in the headset on the balustrade's coping, a metre from the seats (normal map off: 4.5 % -> 3.4 % of
  // the terrace view crawling); at 0.4 the stone reads dressed and smooth, as the hotel's balustrade is
  if (MATS.geLimeF && MATS.geLimeF.normalScale) MATS.geLimeF.normalScale.setScalar(0.4); TM('geZinc', 'geZincT', 2.2, { color: 0xe4ecf2, roughness: 0.6, metalness: 0.25 }, 0x8a949c);
  TM('geQuai', 'geQuaiT', 6.5, { color: 0xa8a090 }, 0xa89c84); TM('geAsph', 'geAsphT', 5, { color: 0xc8c8c8 }, 0x4a4a4c);
  // v76: the avenue's asphalt with its markings drawn in (u, s = the strip's uv x 6; see geStreet): a dashed centre line (3 m of every 7),
  // the parking lanes' edge lines (0.8 of every 1.6), three zebra crossings; the dashes stop within 9 m of a crossing
  kitTM('geAsphM', 'geAsphT', { tile: 6, envMapIntensity: 0.05, color: 0xc8c8c8 }, { noWet: true, key: 'geasphm', fragPars: GE_AA, extraUniforms: { uSoft: SHU.uSoft },
    afterMap: `{ vec2 us = vUv * 6.0; float u = us.x, s = us.y; vec2 w = vec2(fwidth(u), fwidth(s)) * uSoft + 1e-4;
      float zeb = 0.0, nz = 0.0; for (int k = 0; k < 3; k++) { float zc = k == 0 ? -150.0 : (k == 1 ? 62.0 : 236.0); zeb = max(zeb, gePulse(u, zc - 2.0, zc + 2.0, w.x)); nz = max(nz, gePulse(u, zc - 11.0, zc + 9.0, w.x)); }
      float dashes = (gePT(u + 440.0, 7.0, 3.0, w.x) * gePulse(s, 210.94, 211.06, w.y) + gePT(u + 440.0, 1.6, 0.8, w.x) * (gePulse(s, 207.15, 207.25, w.y) + gePulse(s, 214.75, 214.85, w.y))) * (1.0 - nz);
      float stripes = zeb * gePT(s - 205.4, 1.0, 0.5, w.y) * gePulse(s, 205.4, 215.9, w.y);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.78, 0.74), clamp(dashes + stripes, 0.0, 1.0) * 0.92); }` }, 0x4a4a4c);
  if (MATS.geAsphM) MATS.geAsphM.extensions = { derivatives: true }; TM('geCob', 'geCobT', 2.4, { color: 0xe8e0d4 }, 0x9a9284);
  TM('geLawn', 'geLawnT', 3.5, { color: 0xc4d8a0 }, 0x5a7a3a); S('geGravel', 0xc8bca4, 0.95); TM('gePave', 'geAsphT', 3, { color: 0xeae6e0 }, 0x8e8a84); S('geKerb', 0xa4a098, 0.75); S('geMarkW', 0xe6e6e0, 0.7); S('geIronG', 0x23382c, 0.55, { metalness: 0.3 }); S('geBinG', 0x4a6a3a, 0.6, { side: THREE.DoubleSide });
  { const [c, g] = kitCv(512, 128); const cols = ['#e8d8a8', '#c83a2a', '#24345a', '#f2efe6', '#d8a030', '#2c4a3a', '#8a2a3a', '#e8e0d0']; for (let k = 0; k < 14; k++) { g.fillStyle = cols[k % cols.length]; g.fillRect(k * 37, 6 + (k % 3) * 6, 34, 110 - (k % 3) * 8); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(k * 37 + 4, 30 + (k % 3) * 6, 24, 4); g.fillRect(k * 37 + 4, 44 + (k % 3) * 6, 18, 3); }
    const t = canvasTex(c); t.wrapS = THREE.RepeatWrapping; stdMat('geMorris', { color: 0xffffff, map: t, roughness: 0.85, tile: 1, envMapIntensity: 0.05 }, { noWet: true, key: 'geo' }); } S('geHedge', 0x3e5a2e, 0.85); S('geIronS', 0x1e1d1c, 0.45, { metalness: 0.4 });
  S('geBronze', 0x5a4632, 0.4, { metalness: 0.7 }); S('geZincP', 0x1e1f20, 0.55, { metalness: 0.2, envMapIntensity: 0.15 }); S('geGlassR', 0xd8e6e2, 0.03, { transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 1.0 }); S('geSoil', 0x3a2c22, 0.95); S('geWinDark', 0x1c2228, 0.12, { envMapIntensity: 0.4 });
  S('geMacF', 0xf4ead6, 0.7); S('geCarB', 0x1a1c20, 0.3, { metalness: 0.4 }); S('geCarW', 0xd8d8d6, 0.35, { metalness: 0.3 }); S('geLampG', 0xfff2d8, 0.4, { emissive: col(0xffcf8a), emissiveIntensity: 0, cast: false });
  S('geTerrL', 0xfff2d8, 0.4, { emissive: col(0xffc070), emissiveIntensity: 0, cast: false, transparent: true, opacity: 0.85 });
  // the ground (v63): no tiled lawn. Paving and asphalt in the city, the beige "stabilisé" gravel of Paris gardens in the parks, with
  // lawn panels in the tower's gardens, the Champ de Mars and the Trocadéro; all procedural in world space, mottled at three scales
  const gpar = 'uniform float uTimeX;\n' + GE_VN + GE_AA;
  stdMat('geGroundU', { color: 0xffffff, roughness: 0.95, tile: 1, envMapIntensity: 0.03 }, { noWet: true, key: 'geground', fragPars: gpar + GE_PARTERRE, extraUniforms: { uTimeX: SHU.uTime, uSoft: SHU.uSoft },
    afterMap: `{ vec2 q = vWPos.xz; float s = 0.1503 * q.x + 0.9886 * (q.y + 251.05), u = 0.9886 * q.x - 0.1503 * (q.y + 251.05);
      float n1 = geVN(q * 0.05), n2 = geVN(q * 0.37 + 3.1), n3 = geVN(q * 2.3 + 7.7), fd = clamp(length(vWPos - cameraPosition) / 500.0, 0.0, 1.0);
      vec3 pave = mix(vec3(0.16, 0.155, 0.148), vec3(0.24, 0.225, 0.2), n1) * mix(0.85 + 0.3 * n3, 1.0, fd);
      vec3 grav = mix(vec3(0.46, 0.38, 0.25), vec3(0.56, 0.47, 0.32), n2) * mix(0.88 + 0.24 * n3, 1.0, fd);
      vec3 lawn = mix(vec3(0.11, 0.2, 0.045), vec3(0.19, 0.3, 0.07), n2 * 0.7 + n1 * 0.3) * mix(0.85 + 0.3 * n3, 1.0, fd);
      float cen = geAAS(95.0, s) * geAAS(-174.0, -s) * geAAS(-75.0, u) * geAAS(-145.0, -u);
      vec2 ch = q - vec2(441.0, -114.0); float fx = dot(ch, vec2(-0.663, -0.749)), troc = geAAS(45.0, fx) * geAAS(-165.0, -length(q - vec2(361.4, -203.9))) * geAAS(92.0, s);
      float twr = geAAS(-340.0, -length(q - vec2(0.0, -612.0))) * geAAS(95.0, -s), cdm = geAAS(-120.0, -abs(dot(q - vec2(0.0, -612.0), vec2(0.602, 0.799)))) * geAAS(-900.0, -abs(dot(q - vec2(0.0, -612.0), vec2(0.799, -0.602)))) * geAAS(300.0, -s);
      float park = max(max(cen, troc), max(twr, cdm));
      vec2 wus = vec2(fwidth(u), fwidth(s)) * uSoft;   // the lawn panels as box-filtered pulse trains: far off they become their average
      float panel = gePT(u - 3.64, 26.0, 18.72, wus.x) * gePT(s - 3.06, 18.0, 11.88, wus.y) * max(max(troc, twr), cdm); panel = max(panel, gePT(u - 38.4, 34.0, 27.2, wus.x) * gePT(s - 137.52, 22.0, 14.96, wus.y) * cen);
      diffuseColor.rgb = mix(pave, mix(grav, lawn, panel), park);
      float pz = geAAS(95.0, s) * geAAS(-174.0, -s) * geAAS(-76.0, u) * geAAS(-46.0, -u); if (pz > 0.0) { vec4 pt = geParterre(vec2(u, s), grav, lawn, n2, geVN(q * 1.1), wus); diffuseColor.rgb = mix(diffuseColor.rgb, pt.rgb, pz); } }` });
  stdMat('geLawnP', { color: 0xffffff, roughness: 0.95, tile: 1, envMapIntensity: 0.03 }, { noWet: true, key: 'gelawnp', fragPars: gpar, extraUniforms: { uTimeX: SHU.uTime },
    afterMap: `{ vec2 q = vWPos.xz; float n1 = geVN(q * 0.21), n2 = geVN(q * 1.7 + 2.0), n3 = geVN(q * 9.0); float fd = clamp(length(vWPos - cameraPosition) / 120.0, 0.0, 1.0);
      diffuseColor.rgb = mix(vec3(0.11, 0.2, 0.045), vec3(0.19, 0.3, 0.07), n1 * 0.6 + n2 * 0.4) * mix(0.82 + 0.36 * n3, 1.0, fd); }` });
  stdMat('geLeafy', { color: 0xffffff, roughness: 0.9, tile: 1, envMapIntensity: 0.03 }, { noWet: true, key: 'geleafy', fragPars: gpar + GE_VN3, extraUniforms: { uTimeX: SHU.uTime },
    afterMap: `{ vec3 q = vWPos; float n1 = geVN3(q * 0.9), n2 = geVN3(q * 4.0 + 1.3), fd = clamp(length(vWPos - cameraPosition) / 150.0, 0.0, 1.0);
      diffuseColor.rgb = mix(vec3(0.05, 0.11, 0.03), vec3(0.14, 0.24, 0.06), n1 * 0.55 + n2 * 0.45 * (1.0 - fd)) * (0.75 + 0.5 * n2 * (1.0 - fd) + 0.25 * fd); }` });
  // façade strips: one tile is three bays and one storey (7.2 x 3.4 m; geFacade writes the UVs). After dusk some windows light up
  // (warm, a few cooler), picked per bay and storey from the façade's own position, so neighbours differ.
  GE.winU = { value: 0 };
  const WIN = (r0) => { const rects = r0.map(v => v.toFixed(3)); return `{ vec2 q = vUv; vec2 c = floor(q * vec2(3.0, 1.0)); vec2 f = fract(q * vec2(3.0, 1.0)); vec2 wq = fwidth(q * vec2(3.0, 1.0)) * uSoft; float h = fract(sin(dot(c + floor(vWPos.xz / 23.0) * 7.13, vec2(12.9898, 78.233))) * 43758.5453);
    float m = gePulse(f.x, ${rects[0]}, ${rects[1]}, wq.x) * gePulse(f.y, ${rects[2]}, ${rects[3]}, wq.y); float on = step(0.58, h) * m * uWin;
    totalEmissiveRadiance += mix(vec3(1.0, 0.55, 0.24), vec3(0.75, 0.72, 0.66), step(0.92, h)) * on * 0.22 * (0.6 + 0.8 * fract(h * 7.0)); }`; };
  const FV = [['geHF', 'geHFT', 0xffffff], ['geHFw', 'geHFT', 0xfff0dc], ['geHFg', 'geHFT', 0xe4e2de], ['geHB', 'geHBT', 0xffffff], ['geHBw', 'geHBT', 0xfff0dc], ['geHBg', 'geHBT', 0xe4e2de], ['geHFa', 'geHFT', 0xffffff], ['geHBa', 'geHBT', 0xffffff]];
  for (const [n, t, r, fb, tint] of FV.map(v => [v[0], v[1], [0.3, 0.7, 0.27, 0.76], 0xd8c8a8, v[2]]).concat([['geDecoF', 'geDecoT', [0.15, 0.85, 0.2, 0.8], 0xd8ccb0, 0xffffff], ['geGrd', 'geGrT', [0.0, 0.0, 0.0, 0.0], 0xc8b898, 0xffffff]])) {
    const T = TEX[t]; const o = { tile: 1, envMapIntensity: 0.05, color: tint }; if (T) Object.assign(o, { map: T.map, normalMap: T.normal, roughnessMap: T.rough, roughness: 1 }); else o.color = fb;
    stdMat(n, o, { noWet: true, key: 'gefac' + n, fragPars: 'uniform float uWin;\n' + GE_AA, extraUniforms: { uWin: GE.winU, uSoft: SHU.uSoft }, afterEmissive: WIN(r) }); if (MATS[n]) MATS[n].extensions = { derivatives: true }; }
  // cut-outs (alpha-to-coverage, so the ironwork and leaves keep a clean edge in the headset)
  const CUT = (n, k, o, opt) => { const im = GEI[k]; if (!im) return null; const t = kitImgTex(im, !!(o && o.rep)); if (o && o.rep) t.wrapS = THREE.RepeatWrapping;
    const m = new THREE.MeshStandardMaterial(Object.assign({ map: t, alphaTest: 0.5, roughness: 0.75, metalness: 0, envMapIntensity: 0.1, side: THREE.DoubleSide }, o && o.m || {})); m.name = n; m.dithering = true; m.userData.tile = 1; m.userData.cast = !!(o && o.cast);
    patchStd(m, Object.assign({ noWet: true, key: 'gec' + n, a2c: true }, opt || {})); MATS[n] = m; return m; };
  CUT('geIronC', 'iron', { rep: true, m: { color: col(0x9a9a9a), roughness: 0.45, metalness: 0.35 }, cast: true }); CUT('geBalC', 'balus', { rep: true, cast: true }); CUT('geMansC', 'mansard', { rep: true });
  CUT('geRailC', 'railing', { rep: true, m: { color: col(0x8a8a8a), roughness: 0.45, metalness: 0.4 }, cast: true }); CUT('gePineC', 'pine', { cast: true }); CUT('gePlantMC', 'plantM', { cast: true });
  CUT('geBoxC', 'boxball', { cast: true }); CUT('gePlantC', 'planter', { cast: true }); CUT('geHyd', 'hydW', {}); CUT('geOliveC', 'olive', { cast: true });
  CUT('geBoatC', 'bateau', { m: { emissive: col(0xffd8a0), emissiveIntensity: 0 } });
  if (MATS.geBoatC) MATS.geBoatC.emissiveMap = MATS.geBoatC.map;
}
// ---------- façade helpers ----------
// a vertical quad from (x0, z0) to (x1, z1), y0..y1, facing the right of travel; u runs along it in tiles of tw metres (offset uo), v from 0 to vr
function geQuad(B, x0, z0, x1, z1, y0, y1, mat, tw, uo, vr, v0) { const L = Math.hypot(x1 - x0, z1 - z0), u1 = (uo || 0) + L / tw, va = v0 || 0, vb = va + (vr === undefined ? 1 : vr);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, z0, x1, y0, z1, x1, y1, z1, x0, y1, z0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([uo || 0, va, u1, va, u1, vb, uo || 0, vb], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); B.add(g, mat, null); return g; }
// a Paris block (v63): each side is a row of separate buildings 11-19 m wide, each with its own storeys (5-7), stone tint, balcony
// storeys, cornice, a mansard (Ollie's dormer cut-out over zinc) with a flat zinc top and a back slope to the courtyard, and a chimney
// stack on its party wall. Heights step from building to building, so the party walls show, and from above you see into the courtyards.
// Corners go pinwheel-fashion (each run owns its start corner). sides: 's' (-z), 'e' (-x), 'n' (+z), 'w' (+x)
function geBasisM(tx, tz, nx, nz, cx, cy, cz) { const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(tx, 0, tz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, 0, nz)); m.setPosition(cx, cy, cz); return m; }
function geRoofG(L, D, H, ov) {   // a mansard roof's prism in its own frame: x along the front (0..L), z inwards from the front (0..D), y up
  const f = 1.1, P = [[0, 0, -ov], [L, 0, -ov], [L, H, f], [0, H, f], [0, H, D - f], [L, H, D - f], [L, 0, D], [0, 0, D]];
  const tri = [[3, 2, 1, 0], [4, 5, 2, 3], [7, 6, 5, 4], [0, 7, 4, 3], [1, 2, 5, 6]], pos = [];
  for (const q of tri) { const [a, b, c, d] = q.map(i => P[i]); pos.push(...a, ...b, ...c, ...a, ...c, ...d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  const uv = []; for (let i = 0; i < pos.length / 3; i++) uv.push(pos[i * 3] / 2.2, (pos[i * 3 + 1] + pos[i * 3 + 2]) / 2.2); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; }
function geBlock(B, x0, x1, z0, z1, yg, nf, sides, seed, o) {
  o = o || {}; const R = geRng(seed), M = MATS, D = Math.max(6, Math.min(13, Math.min(x1 - x0, z1 - z0) / 2 - 0.6)), order = ['s', 'e', 'n', 'w'];
  const RUN = { s: [x1, z0, x0, z0], e: [x0, z0, x0, z1], n: [x0, z1, x1, z1], w: [x1, z1, x1, z0] }, tints = [['geHF', 'geHB'], ['geHFw', 'geHBw'], ['geHFg', 'geHBg']];
  let top = yg;
  for (let k = 0; k < 4; k++) { const sd = order[k]; if (!sides.includes(sd)) continue; const nxt = order[(k + 1) % 4], prv = order[(k + 3) % 4], [ax, az, bx, bz] = RUN[sd];
    const Lr = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / Lr, tz = (bz - az) / Lr, nx = -tz, nz = tx, L = Lr - (sides.includes(nxt) ? D : 0);
    const cuts = [0]; while (cuts[cuts.length - 1] < L) { const w = 11 + R() * 8; cuts.push(Math.min(L, cuts[cuts.length - 1] + w)); } if (cuts.length > 2 && L - cuts[cuts.length - 2] < 7) cuts.splice(cuts.length - 2, 1);
    for (let i = 0; i < cuts.length - 1; i++) { const a = cuts[i], b = cuts[i + 1], w = b - a, p0 = [ax + tx * a, az + tz * a], p1 = [ax + tx * b, az + tz * b], uo = R() * 3;
      const SH = 3.25 + R() * 0.3, GH = 4.3 + R() * 0.4, n = Math.max(3, Math.min(nf + (R() < 0.3 ? 1 : 0) - (R() < 0.2 ? 1 : 0), o.maxTop === undefined ? 99 : Math.floor((o.maxTop - yg - GH - 4.3) / SH))), ti = Math.floor(R() * 3), deco = o.deco || R() < 0.07, yc = yg + GH + n * SH;
      geQuad(B, p0[0], p0[1], p1[0], p1[1], yg, yg + GH, deco ? M.geDecoF : M.geGrd, 6.6, uo);
      for (let k2 = 0; k2 < n; k2++) { const y = yg + GH + k2 * SH, m = deco ? M.geDecoF : M[tints[ti][(k2 === 0 || k2 === 3) ? 1 : 0]]; geQuad(B, p0[0], p0[1], p1[0], p1[1], y, y + SH, m, 7.2 * SH / 3.4, uo + k2 * 0.37); }
      const cx = (p0[0] + p1[0]) / 2, cz = (p0[1] + p1[1]) / 2;
      if (i === 0 && sides.includes(prv)) { const ex = ax - nx * D, ez = az - nz * D;   // the corner's other face runs from D back along the previous side to the corner
        geQuad(B, ex, ez, ax, az, yg, yg + GH, deco ? M.geDecoF : M.geGrd, 6.6, uo + 0.5);
        for (let k2 = 0; k2 < n; k2++) { const y = yg + GH + k2 * SH, m = deco ? M.geDecoF : M[tints[ti][(k2 === 0 || k2 === 3) ? 1 : 0]]; geQuad(B, ex, ez, ax, az, y, y + SH, m, 7.2 * SH / 3.4, uo + 0.5 + k2 * 0.37); }
        B.add(boxG(D + 0.39, 0.42, 0.5), M.geLimeF, geBasisM(nx, nz, -tx, -tz, (ex + ax) / 2 + nx * 0.195 - tx * 0.14, yc + 0.214, (ez + az) / 2 + nz * 0.195 - tz * 0.14)); }
      B.add(boxG(w - 0.04, yc - yg, D - 0.12), M.geLimeF, geBasisM(tx, tz, nx, nz, cx - nx * (D / 2 + 0.04), (yg + yc) / 2, cz - nz * (D / 2 + 0.04)));
      B.add(boxG(w, 0.42, 0.5), M.geLimeF, geBasisM(tx, tz, nx, nz, cx + nx * 0.14, yc + 0.21, cz + nz * 0.14));
      if (o.mansard !== false) { const H = 3.2 + R() * 0.6, rm = geBasisM(tx, tz, -nx, -nz, p0[0], yc + 0.42, p0[1]); const rg = geRoofG(w, D, H, 0.0); rg.applyMatrix4(geBasisM(1, 0, 0, 1, 0, 0, 0)); B.add(rg, M.geZinc, rm);
        // the dormers: Ollie's mansard cut-out on the front slope, 3 cm proud of the zinc
        if (M.geMansC) { const g = new THREE.BufferGeometry(), sl = Math.hypot(1.1, H), oz = 0.03 * H / sl, oy = -0.03 * 1.1 / sl, ur = w / 7.2;
          g.setAttribute('position', new THREE.Float32BufferAttribute([0, oy, -oz, w, oy, -oz, w, H + oy, 1.1 - oz, 0, H + oy, 1.1 - oz], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([uo, 0.146, uo + ur, 0.146, uo + ur, 0.64, uo, 0.64], 2)); g.setIndex([0, 2, 1, 0, 3, 2]); g.computeVertexNormals(); B.add(g, M.geMansC, rm); }
        // a chimney stack on the party wall at the building's start, pots on it near the hotel
        const ch = 0.5 + R() * 0.8, cw = 0.6, pz = [p0[0] - nx * (D * 0.42), p0[1] - nz * (D * 0.42)]; B.add(boxG(cw, H + ch, D * 0.42), M.geLimeF, geBasisM(tx, tz, nx, nz, pz[0], yc + 0.42 + (H + ch) / 2 - 0.1, pz[1]));
        if (!o.far) { const np = 3 + Math.floor(R() * 4); for (let j = 0; j < np; j++) { const f = (j + 0.5) / np - 0.5; GE.pots.push([pz[0] - nx * f * D * 0.5, yc + 0.32 + H + ch, pz[1] - nz * f * D * 0.5]); } }
        top = Math.max(top, yc + 0.42 + H); } else top = Math.max(top, yc); } }
  if (GE.blk) GE.blk.push([x0, x1, z0, z1]); if (o.col !== false) colRect((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, 'block'); return top; }
// ---------- the terrace: teak deck, a stone kerb and Art Deco iron railing, the façades round it, planters, furniture, lanterns ----------
function geTerrace() {
  const B = SB, M = MATS, T = GE.TER, ty = GE.TY, H = GE.H;
  geFloor(T.x0, T.x1, T.z0, T.zS, M.geStoneF, ty); geFloor(T.xW, T.x1, T.zS, T.z1, M.geStoneF, ty);
  geBox(T.x0 - 0.19, T.x1 + 0.19, -0.64, ty - 0.002, T.z0 - 0.19, T.zS, M.geSlab); geBox(T.xW, T.x1 + 0.19, -0.64, ty - 0.002, T.zS, T.z1 + 0.19, M.geSlab);
  // the kerb: limestone, 0.32 above the deck, its outer face flush with the façade below; the south run owns the corner
  geBox(T.x0 - 0.2, T.x1 + 0.2, -0.65, 0.2, T.z0 - 0.2, T.z0 + 0.16, M.geLimeF); geBox(T.x1 - 0.16, T.x1 + 0.2, -0.65, 0.2, T.z0 + 0.16, T.z1 + 0.2, M.geLimeF);
  geBox(T.x0 - 0.22, T.x1 + 0.22, 0.2, 0.24, T.z0 - 0.22, T.z0 + 0.18, M.geLimeF); geBox(T.x1 - 0.18, T.x1 + 0.22, 0.2, 0.24, T.z0 + 0.18, T.z1 + 0.22, M.geLimeF);
  // the railing: iron panels on the kerb, posts between them, a flat top rail
  const rail = (ax, c, a0, a1) => { const L = a1 - a0, n = Math.max(1, Math.round(L / 1.15)), pw = L / n, y0 = 0.24, y1 = 1.0, ym = (y0 + y1) / 2;
    for (let k = 0; k < n; k++) { const a = a0 + pw * (k + 0.5), g = planeUV(pw - 0.03, y1 - y0 - 0.04, [0.002, 0.134, 0.994, 0.841]); if (M.geIronC) B.add(g, M.geIronC, ax === 'z' ? mtx(a, ym, c) : mtx(c, ym, a, 0, PI / 2, 0)); }
    for (let k = 0; k <= n; k++) { const a = a0 + pw * k; if (ax === 'z') geBox(a - 0.018, a + 0.018, y0, y1 + 0.02, c - 0.018, c + 0.018, M.geIronS); else geBox(c - 0.018, c + 0.018, y0, y1 + 0.02, a - 0.018, a + 0.018, M.geIronS); }
    if (ax === 'z') geBox(a0 - 0.02, a1 + 0.02, y1, y1 + 0.035, c - 0.03, c + 0.03, M.geIronS); else geBox(c - 0.03, c + 0.03, y1, y1 + 0.035, a0 - 0.02, a1 + 0.02, M.geIronS); };
  // glass where the seats are (the corner and the west run), so the seated views are open; iron in front of the salon
  const glass = (ax, c, a0, a1) => { const L = a1 - a0, n = Math.max(1, Math.round(L / 1.2)), pw = L / n, y0 = 0.24, y1 = 1.0;
    for (let k = 0; k < n; k++) { const a = a0 + pw * (k + 0.5); if (ax === 'z') geBox(a - pw / 2 + 0.01, a + pw / 2 - 0.01, y0 + 0.02, y1 - 0.01, c - 0.006, c + 0.006, M.geGlassR); else geBox(c - 0.006, c + 0.006, y0 + 0.02, y1 - 0.01, a - pw / 2 + 0.01, a + pw / 2 - 0.01, M.geGlassR); }
    for (let k = 0; k <= n; k++) { const a = a0 + pw * k; if (ax === 'z') geBox(a - 0.012, a + 0.012, y0, y1, c - 0.02, c + 0.02, M.geBronze); else geBox(c - 0.02, c + 0.02, y0, y1, a - 0.012, a + 0.012, M.geBronze); }
    if (ax === 'z') geBox(a0 - 0.02, a1 + 0.02, y1, y1 + 0.03, c - 0.035, c + 0.035, M.geBronze); else geBox(c - 0.035, c + 0.035, y1, y1 + 0.03, a0 - 0.02, a1 + 0.02, M.geBronze); };
  // the stone balustrade (as in the hotel's photo of the breakfast table) along the south run and round the corner: turned balusters between a rail and a
  // moulded coping, square dies every few metres; the west run has the black iron railing with a row of rings (his cut-out)
  { const prof = [[0, 0], [0.06, 0], [0.06, 0.03], [0.045, 0.05], [0.04, 0.09], [0.065, 0.2], [0.07, 0.25], [0.05, 0.33], [0.032, 0.39], [0.03, 0.42], [0.05, 0.44], [0.055, 0.47], [0.06, 0.47], [0.06, 0.5], [0, 0.5]], bg = latheG(prof, 10), yb = 0.29, yc = 0.79;
    const run = (ax, c, a0, a1, skip0) => { const L = a1 - a0, nd = Math.max(1, Math.round(L / 2.0)), seg = L / nd;
      for (let k = skip0 ? 1 : 0; k <= nd; k++) { const a = a0 + k * seg; if (ax === 'z') geBox(a - 0.14, a + 0.14, 0.24, yc, c - 0.14, c + 0.14, M.geLimeF); else geBox(c - 0.14, c + 0.14, 0.24, yc, a - 0.14, a + 0.14, M.geLimeF); }
      for (let k = 0; k < nd; k++) { const s0 = a0 + k * seg + 0.14, s1 = a0 + (k + 1) * seg - 0.14, nb = Math.max(1, Math.floor((s1 - s0) / 0.17)), st = (s1 - s0) / nb;
        if (ax === 'z') geBox(s0, s1, 0.24, yb, c - 0.1, c + 0.1, M.geLimeF); else geBox(c - 0.1, c + 0.1, 0.24, yb, s0, s1, M.geLimeF);
        for (let j = 0; j < nb; j++) { const a = s0 + st * (j + 0.5); B.add(bg, M.geLimeF, ax === 'z' ? mtx(a, yb, c) : mtx(c, yb, a)); } }
      if (ax === 'z') { geBox(a0 - 0.16, a1 + 0.16, yc, yc + 0.07, c - 0.16, c + 0.16, M.geLimeF); geBox(a0 - 0.18, a1 + 0.18, yc + 0.07, yc + 0.13, c - 0.18, c + 0.18, M.geLimeF); }
      else { geBox(c - 0.16, c + 0.16, yc, yc + 0.07, a0 + 0.16, a1 + 0.16, M.geLimeF); geBox(c - 0.18, c + 0.18, yc + 0.07, yc + 0.13, a0 + 0.18, a1 + 0.18, M.geLimeF); } };
    run('z', T.z0 + 0.0, T.x0 + 0.15, T.x1 - 0.16); run('x', T.x1 - 0.16, T.z0, T.z0 + 1.6, true); }
  { const ax0 = T.z0 + 1.76, ax1 = T.z1, c = T.x1 - 0.12, y0 = 0.24, y1 = 1.0, L = ax1 - ax0, n = Math.max(1, Math.round(L / 1.0)), pw = L / n;
    if (M.geRailC) B.add(planeUV(L, y1 - y0, [0, 0.063, n, 0.889]), M.geRailC, mtx(c, (y0 + y1) / 2, (ax0 + ax1) / 2, 0, PI / 2, 0));
    for (let k = 0; k <= n; k++) { const a = ax0 + pw * k; geBox(c - 0.016, c + 0.016, y0, y1 + 0.02, a - 0.016, a + 0.016, M.geIronS); } geBox(c - 0.028, c + 0.028, y1, y1 + 0.03, ax0, ax1, M.geIronS); geBox(c - 0.02, c + 0.02, y0, y0 + 0.025, ax0, ax1, M.geIronS); }
  // screen walls at the two ends of the terrace (the neighbours' side), limestone with a coping and a box hedge planter
  geBox(T.x0 - 0.22, T.x0, ty, 1.9, T.z0 + 0.18, -GE.WT, M.geLimeF); geBox(T.x0 - 0.26, T.x0 + 0.04, 1.9, 1.96, T.z0 + 0.14, -GE.WT, M.geLimeF);
  geBox(T.xW, T.x1 - 0.16, ty, 1.9, T.z1, T.z1 + 0.22, M.geLimeF); geBox(T.xW, T.x1 - 0.12, 1.9, 1.96, T.z1 - 0.04, T.z1 + 0.26, M.geLimeF);
  // our floor's outside: a plinth, stone surrounds to the French doors, the cornice and the 7th floor's balustrade above, its zinc mansard set back
  const fz = -GE.WT, fx = GE.L.x1 + GE.WT;
  geBox(GE.B.x0 - 0.2, fx, ty, 0.1, fz - 0.03, fz, M.geLimeF); geBox(fx, fx + 0.03, ty, 0.1, fz, 4.4, M.geLimeF);
  for (const d of GE.doorsS.concat([GE.winB])) { geBox(d[0] - 0.16, d[0], 0, GE.DH + 0.16, fz - 0.06, fz, M.geLimeF); geBox(d[1], d[1] + 0.16, 0, GE.DH + 0.16, fz - 0.06, fz, M.geLimeF); geBox(d[0] - 0.22, d[1] + 0.22, GE.DH, GE.DH + 0.24, fz - 0.08, fz, M.geLimeF); }
  { const d = GE.doorW; geBox(fx, fx + 0.06, 0, GE.DH + 0.16, d[0] - 0.16, d[0], M.geLimeF); geBox(fx, fx + 0.06, 0, GE.DH + 0.16, d[1], d[1] + 0.16, M.geLimeF); geBox(fx, fx + 0.08, GE.DH, GE.DH + 0.24, d[0] - 0.22, d[1] + 0.22, M.geLimeF); }
  geBox(-40, fx + 0.3, H + 0.02, H + 0.5, fz - 0.32, fz + 0.3, M.geLimeF); geBox(fx - 0.3, fx + 0.3, H + 0.02, H + 0.5, fz + 0.3, 40, M.geLimeF);
  geBox(-40, fx + 0.22, H + 0.5, H + 0.6, fz - 0.26, 2.2, M.geSlab);
  if (M.geBalC) { const by0 = H + 0.6, by1 = H + 1.45, ym = (by0 + by1) / 2; for (let k = 0; k * 1.3 < 46; k++) { const x = fx - 0.65 - k * 1.3; B.add(planeUV(1.3, by1 - by0, [0, 0.133, 1, 0.809]), M.geBalC, mtx(x, ym, fz - 0.15)); }
    for (let k = 0; k * 1.3 < 40; k++) { const z = fz + 0.5 + k * 1.3; B.add(planeUV(1.3, by1 - by0, [0, 0.133, 1, 0.809]), M.geBalC, mtx(fx + 0.15, ym, z, 0, PI / 2, 0)); } }
  geBox(-40, fx + 0.22, H + 1.45, H + 1.55, fz - 0.26, fz - 0.04, M.geLimeF); geBox(fx - 0.04, fx + 0.22, H + 1.45, H + 1.55, fz - 0.04, 40, M.geLimeF);
  // the 7th floor: a mansard in zinc with dormers, set back over our living room
  { const y0 = H + 0.6, z7 = 1.6, x7 = fx - 2.1; geQuad(B, x7, z7, -40, z7, y0, y0 + 3.6, M.geMansC || M.geZinc, 7.2, 0, 0.494, 0.146); geQuad(B, x7, 40, x7, z7, y0, y0 + 3.6, M.geMansC || M.geZinc, 7.2, 0.3, 0.494, 0.146);
    geBox(-40, x7 - 0.1, y0, y0 + 3.5, z7 + 0.1, 40, M.geZinc); geBox(-40, x7 + 0.5, y0 + 3.6, y0 + 3.8, z7 - 0.4, 40, M.geZinc); }
  // our floor continues east past the bedroom: plain stone with French windows (dark glass, stone surrounds)
  { geBox(-40, GE.B.x0 - 0.2, 0, H, fz, 0, M.geLimeF); for (let x = GE.B.x0 - 1.6; x > -40; x -= 2.9) { geBox(x - 0.62, x + 0.62, 0.02, GE.DH - 0.05, fz - 0.005, fz + 0.02, M.geWinDark); geBox(x - 0.75, x + 0.75, GE.DH - 0.05, GE.DH + 0.15, fz - 0.07, fz, M.geLimeF); for (const s of [-1, 1]) geBox(x + s * 0.69 - 0.07, x + s * 0.69 + 0.07, 0, GE.DH, fz - 0.05, fz, M.geLimeF); } }
  // the bedroom's balconette
  { const d = GE.winB, w = d[1] - d[0] + 0.1; if (M.geIronC) B.add(planeUV(w, 0.72, [0.002, 0.134, 0.994, 0.841]), M.geIronC, mtx((d[0] + d[1]) / 2, 0.42, fz - 0.16)); geBox(d[0] - 0.08, d[1] + 0.08, 0.78, 0.81, fz - 0.19, fz - 0.13, M.geIronS); geBox(d[0] - 0.1, d[1] + 0.1, -0.06, 0.04, fz - 0.24, fz, M.geLimeF); }
  // the hotel below the terrace: the palace's stone fronts down to the street (south and west)
  { const yb = GE.GY; geFacadeStack(B, T.x1 + 0.2, T.z0 - 0.2, -40, T.z0 - 0.2, yb, -0.65); geFacadeStack(B, T.x1 + 0.2, 40, T.x1 + 0.2, T.z0 - 0.2, yb, -0.65);
    geBox(-40, T.x1 + 0.17, yb, -0.66, T.z0 - 0.17, 40, M.geLimeF); geBox(-40.5, T.x1 + 0.45, -1.1, -0.65, T.z0 - 0.45, T.z0, M.geLimeF); geBox(T.x1 + 0.2, T.x1 + 0.45, -1.1, -0.65, T.z0, 40, M.geLimeF); }
  // planters: zinc boxes with box balls at the corners, hydrangeas along the south kerb, an olive tree in the inside corner
  const zincBox = (x, z, w, d, h) => { const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, yt = ty + h, r = 0.025; geBox(x0, x1, ty, yt - 0.05, z0, z1, M.geZincP); geBox(x0 + 0.003, x1 - 0.003, yt - 0.05, yt - 0.03, z0 + 0.003, z1 - 0.003, M.geSoil);
    geBox(x0 - 0.015, x1 + 0.015, yt - 0.05, yt, z0 - 0.015, z0 + r, M.geZincP); geBox(x0 - 0.015, x1 + 0.015, yt - 0.05, yt, z1 - r, z1 + 0.015, M.geZincP); geBox(x0 - 0.015, x0 + r, yt - 0.05, yt, z0 + r, z1 - r, M.geZincP); geBox(x1 - r, x1 + 0.015, yt - 0.05, yt, z0 + r, z1 - r, M.geZincP); colRect(x, z, w / 2 + 0.03, d / 2 + 0.03, 0, 'planter'); };
  const cards = (x, y, z, w, h, m, rect, n) => { if (!m) return; for (let k = 0; k < (n || 3); k++) { const g = planeUV(w, h, rect); g.translate(0, h / 2, 0); B.add(g, m, mtx(x, y, z, 0, k * PI / (n || 3) + 0.3, 0)); } };
  // black planters: box balls by the doors, hydrangeas and mixed planting (rosemary, salvia, lavender, pittosporum) along the balustrade, the olive in the corner,
  // a young pine at the east end; white pebbles along the west railing
  for (const [x, z] of [[-0.25, -0.95], [6.42, 0.15]]) { zincBox(x, z, 0.5, 0.5, 0.5); cards(x, ty + 0.44, z, 0.62, 0.62, M.geBoxC, [0.133, 0.42, 0.841, 0.99], 3); }
  for (const x of [1.15, 5.35]) { zincBox(x, -2.62, 1.1, 0.4, 0.46); cards(x, ty + 0.36, -2.62, 1.2, 0.62, M.gePlantC, [0, 0.4, 1, 0.78], 2); }
  for (const [x, z, w, d, ry] of [[4.25, -2.62, 0.9, 0.4, 0], [8.1, 0.75, 0.4, 0.95, PI / 2], [8.1, 1.95, 0.4, 0.95, PI / 2]]) { zincBox(x, z, w, d, 0.55); cards(x, ty + 0.5, z, Math.max(w, d) * 1.05, 0.62, M.gePlantMC, [0.01, 0.5, 0.946, 0.975], 2); }
  { const x = -0.05, z = -2.5; zincBox(x, z, 0.7, 0.7, 0.62); cards(x, ty + 0.58, z, 1.9, 2.4, M.gePineC, [0.02, 0.02, 0.984, 0.996], 3); }
  geFloor(T.x1 - 0.5, T.x1 - 0.12, T.z0 + 1.76, T.z1 - 0.05, M.gePeb, ty + 0.025); geBox(T.x1 - 0.52, T.x1 - 0.5, ty, ty + 0.04, T.z0 + 1.76, T.z1 - 0.05, M.geIronS);
  // the table for two at the corner: a round teak top on a bronze pedestal, champagne, macarons and a hurricane lantern
  { const [sx, sz] = GE.seatT, x = sx, z = sz - 0.83, R = 0.43, hw = 0.4, yt = ty + 0.745; geDrape(B, x, yt, z, hw, hw, 0.27, M.geCloth);
    for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) geLeg(B, M.geIronO, [x + lx * (hw - 0.05), ty, z + lz * (hw - 0.05)], [x + lx * (hw - 0.05), yt - 0.21, z + lz * (hw - 0.05)], 0.014, 0.014, 6);
    geTerrTable(B, x, yt, z); colCirc(x, z, R + 0.02, 'table');
    // the champagne bucket on its stand beside the table
    { const bx = 6.22, bz = -1.42; geLeg(B, M.geSilver, [bx, ty, bz], [bx, ty + 0.62, bz], 0.012, 0.012, 6); geCyl(bx, bz, ty, ty + 0.012, 0.16, 0.16, M.geSilver, 20);
      B.add(latheG([[0, 0], [0.09, 0], [0.11, 0.02], [0.12, 0.2], [0.13, 0.22], [0.125, 0.23], [0.11, 0.22], [0.1, 0.03], [0, 0.03]], 24), M.geSilver, mtx(bx, ty + 0.62, bz));
      if (!photoPut('w_champagne', 0, 0, 0, 0, 1, null, { m: mtx(bx, ty + 0.67, bz - 0.02, 0.25, 0.4, 0, 1.06, 1.06, 1.06) })) B.add(latheG([[0, 0], [0.04, 0], [0.042, 0.2], [0.03, 0.26], [0.014, 0.3], [0.014, 0.34], [0, 0.34]], 14), M.geBottle, mtx(bx, ty + 0.68, bz, 0.25, 0, 0)); if (!photoHas('w_champagne')) B.add(cylG(0.018, 0.018, 0.05, 10), M.geGold, mtx(bx, ty + 0.98, bz + 0.08, 0.25, 0, 0)); colCirc(bx, bz, 0.17, 'bucket'); } }
  // the second chair beside it, turned to the table and the tower
  geIronSeat(B, GE.seatT[0], GE.seatT[1], PI, 'din'); geIronSeat(B, 6.62, -2.02, PI - 0.55, 'din');
  // the lounge set on the west run, as in the hotel's photo: an iron sofa facing the tower, an armchair, a low table with a dark stone top
  { const sx = 7.0, sz = 3.92; geIronSeat(B, sx, sz, PI, 'sofa'); geIronSeat(B, 7.98, 3.0, -PI / 2 - 0.25, 'arm'); const x = 7.0, z = 3.0, w = 0.95, d = 0.5, h = 0.4;
    geBox(x - w / 2, x + w / 2, ty + h - 0.025, ty + h, z - d / 2, z + d / 2, M.geMarble); geBook(B, x - 0.24, ty + h, z + 0.02, 0.28, 0.21, 0.028, 0.25, M.geBookR); geBook(B, x - 0.235, ty + h + 0.028, z + 0.015, 0.22, 0.16, 0.02, 0.5, M.geCream); for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) geLeg(B, M.geIronO, [x + lx * (w / 2 - 0.03), ty, z + lz * (d / 2 - 0.03)], [x + lx * (w / 2 - 0.03), ty + h - 0.025, z + lz * (d / 2 - 0.03)], 0.012, 0.012, 6);
    geBox(x - w / 2, x + w / 2, ty + 0.1, ty + 0.12, z - d / 2 + 0.02, z + d / 2 - 0.02, M.geIronO); geGlass(B, x + 0.2, ty + h, z - 0.05, 0xf0b0a0); geGlass(B, x + 0.3, ty + h, z + 0.08, 0xf0b0a0); colRect(x, z, w / 2, d / 2, 0, 'table'); }
  // a dining table for four between the salon's doors
  { const x = 2.62, z = -1.95, hw = 0.42, yt = ty + 0.74; geDrape(B, x, yt, z, hw, hw, 0.3, M.geCloth); for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) geLeg(B, M.geIronO, [x + lx * (hw - 0.04), ty, z + lz * (hw - 0.04)], [x + lx * (hw - 0.04), yt - 0.025, z + lz * (hw - 0.04)], 0.014, 0.014, 6);
    for (const [cx, cz, ry] of [[x, z - 0.69, 0], [x, z + 0.69, PI], [x - 0.69, z, PI / 2], [x + 0.69, z, -PI / 2]]) geIronSeat(B, cx, cz, ry, 'din'); geFlowers(B, x, yt, z, 0.8); colRect(x, z, hw, hw, 0, 'table'); }
  // wall lanterns either side of the west door and by the corner; the terrace light
  for (const [x, y, z, ry] of [[fx + 0.08, 2.35, GE.doorW[0] - 0.35, PI / 2], [fx + 0.08, 2.35, GE.doorW[1] + 0.35, PI / 2], [GE.doorsS[1][1] + 0.3, 2.35, fz - 0.08, PI]]) geWallLantern(B, x, y, z, ry);
  PL.geTerr = [7.2, 2.2, -1.0];
}
// the hotel's lower fronts: ground floor and five storeys of the palace, up to the terrace's kerb
function geFacadeStack(B, x0, z0, x1, z1, yb, ytop) { const M = MATS, h = ytop - yb, GH = 5.2, n = 5, SH = (h - GH) / n;
  geQuad(B, x0, z0, x1, z1, yb, yb + GH, M.geGrd, 6.6, 0.2); for (let k = 0; k < n; k++) geQuad(B, x0, z0, x1, z1, yb + GH + k * SH, yb + GH + (k + 1) * SH, k === 0 || k === 3 ? M.geHB : M.geHF, 7.2 * SH / 3.4, k * 0.3); }
// what's on the table: two coupes of champagne, a plate of macarons, a hurricane lantern with a candle, folded napkins
function geTerrTable(B, x, y, z) { const M = MATS;
  geSetting(B, x + 0.02, y, z + 0.23, 0); geSetting(B, x - 0.235, y, z - 0.06, -PI / 2); geGlass(B, x + 0.2, y, z + 0.03, 0xf0d890); geGlass(B, x - 0.13, y, z - 0.27, 0xf0d890); geFlowers(B, x + 0.02, y, z - 0.1, 0.55, 'blush');
  B.add(cylG(0.13, 0.12, 0.012, 32), M.gePorc, mtx(x + 0.24, y + 0.006, z - 0.14)); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, r = k === 6 ? 0 : 0.07; geMacaron(B, x + 0.24 + Math.cos(a) * r, y + 0.012, z - 0.14 + Math.sin(a) * r, [M.geMacP, M.geMacG, M.geMacY][k % 3]); }
  B.add(latheG([[0, 0], [0.06, 0], [0.065, 0.01], [0.075, 0.08], [0.07, 0.18], [0.06, 0.24], [0.062, 0.26], [0, 0.26]], 20), M.geGlass, mtx(x + 0.05, y, z - 0.25)); B.add(cylG(0.03, 0.03, 0.09, 12), M.geWax, mtx(x + 0.05, y + 0.045, z - 0.25));
  B.add(new THREE.ConeGeometry(0.008, 0.026, 8), M.geFlame, mtx(x + 0.05, y + 0.105, z - 0.25)); halo(x + 0.05, y + 0.11, z - 0.25, 0.26, [1, 0.72, 0.4], 1); PL.geCandle = [x + 0.05, y + 0.2, z - 0.25]; }
// a macaron: a flat-bottomed shell with its ruffled foot, the filling, a domed top shell
const GE_MAC = [[0, 0], [0.017, 0], [0.019, 0.002], [0.0195, 0.005], [0.018, 0.0065], [0.0172, 0.0068], [0.0172, 0.0098], [0.018, 0.0102], [0.0195, 0.0118], [0.019, 0.0145], [0.015, 0.018], [0.008, 0.0198], [0, 0.0202]];
function geMacaron(B, x, y, z, m) { B.add(latheG(GE_MAC, 14), m, mtx(x, y, z)); B.add(cylG(0.0175, 0.0175, 0.003, 14), MATS.geMacF || m, mtx(x, y + 0.0083, z)); }
// a coupe of champagne (or a glass of rosé)
function geGlass(B, x, y, z, c) { const M = MATS; B.add(latheG([[0, 0], [0.035, 0], [0.036, 0.004], [0.006, 0.01], [0.005, 0.1], [0.012, 0.11], [0.05, 0.125], [0.055, 0.14], [0.05, 0.142], [0.01, 0.115], [0, 0.114]], 16), M.geGlass, mtx(x, y, z));
  const m = stdMat('geDrink' + c.toString(16), { color: c, roughness: 0.08, transparent: true, opacity: 0.6, depthWrite: false, cast: false, tile: 1 }, { noWet: true, key: 'gep' }); B.add(cylG(0.045, 0.012, 0.022, 16), m, mtx(x, y + 0.126, z)); }
// a teak armchair with canvas cushions; faces local +z. (x, z) is the seat's centre on the floor
function geIronSeat(B, x, z, ry, kind) { const M = MATS, ty = GE.TY, cs = Math.cos(ry), sn = Math.sin(ry), W = (lx, ly, lz) => [x + lx * cs + lz * sn, ty + ly, z - lx * sn + lz * cs], P = kitP(B, x, ty, z, ry), r = 0.011, I = M.geIronO;
  const din = kind === 'din', sofa = kind === 'sofa', hw = sofa ? 0.82 : din ? 0.24 : 0.36, hd = din ? 0.24 : 0.36, ys = din ? 0.44 : 0.36, yb = din ? 0.88 : 0.8, ya = din ? 0.66 : 0.6;
  const T = (pts, rr) => B.add(geTubeG(pts.map(p => W(...p)), rr || r, pts.length < 3 ? 1 : pts.length * 3, 6), I, null);
  for (const [lx, lz] of [[-hw, hd], [hw, hd]]) T([[lx, 0, lz], [lx, ya, lz]]); for (const lx of [-hw, hw]) T([[lx, 0, -hd], [lx, yb, -hd]]);
  T([[-hw, ys - 0.02, hd], [hw, ys - 0.02, hd]]); T([[-hw, ys - 0.02, -hd], [hw, ys - 0.02, -hd]]); for (const lx of [-hw, hw]) T([[lx, ys - 0.02, -hd], [lx, ys - 0.02, hd]]);
  T([[-hw, yb, -hd], [hw, yb, -hd]]); T([[-hw, ys + 0.06, -hd], [hw, ys + 0.06, -hd]]);
  const nX = sofa ? 2 : 1; for (let k = 0; k < nX; k++) { const a0 = -hw + (2 * hw / nX) * k, a1 = a0 + 2 * hw / nX; T([[a0, ys + 0.06, -hd], [a1, yb, -hd]]); T([[a1, ys + 0.06, -hd], [a0, yb, -hd]]); }
  if (!din || true) for (const lx of [-hw, hw]) T([[lx, ya, hd], [lx, ya + 0.02, hd - 0.12], [lx, ya + 0.02, -hd + 0.05], [lx, ya - 0.05, -hd]]);
  for (const lx of [-hw, hw]) { T([[lx, 0.12, hd], [lx, 0.12, -hd]], 0.008); B.add(new THREE.TorusGeometry(0.03, 0.006, 6, 14), I, (() => { const p = W(lx, ya - 0.02, hd); return mtx(p[0], p[1], p[2], 0, ry + PI / 2, 0); })()); }
  const cw = 2 * hw - 0.04, cd = 2 * hd - 0.03; P(geRB(cw, din ? 0.05 : 0.12, cd, din ? 0.02 : 0.04, 3), M.geCheck, 0, ys + (din ? 0.025 : 0.06), 0.01);
  if (!din) { const nb = sofa ? 2 : 1; for (let k = 0; k < nb; k++) P(geRB(cw / nb - 0.03, 0.42, 0.14, 0.06, 3), M.geCheck, -cw / 2 + (cw / nb) * (k + 0.5), ys + 0.32, -hd + 0.1, -0.18, 0, 0); }
  aoBlob(x, z, hw + 0.06, hd + 0.06, 0.4, ry);
  if (sofa) { const b = W(0, 0, -hd + 0.07); colRect(b[0], b[2], hw + 0.02, 0.08, ry, 'sofa'); for (const lx of [-hw, hw]) { const q = W(lx, 0, 0); colRect(q[0], q[2], 0.05, hd, ry, 'sofa'); } } else colCirc(x, z, Math.max(hw, hd) + (din ? 0.01 : 0.04), 'chair'); }
function geTeakChair(B, x, z, ry) { const M = MATS, P = kitP(B, x, GE.TY, z, ry);
  for (const [lx, lz] of [[-0.27, 0.25], [0.27, 0.25], [-0.27, -0.25], [0.27, -0.25]]) P(boxG(0.045, 0.6, 0.045), M.geTeak, lx, 0.3, lz);
  P(boxG(0.6, 0.05, 0.58), M.geTeak, 0, 0.36, 0); for (const s of [-1, 1]) { P(boxG(0.06, 0.03, 0.62), M.geTeak, s * 0.29, 0.64, 0.01); P(boxG(0.04, 0.26, 0.04), M.geTeak, s * 0.28, 0.5, 0.26); }
  for (let k = 0; k < 5; k++) P(boxG(0.52, 0.06, 0.022), M.geTeak, 0, 0.48 + k * 0.1, -0.29, -0.16, 0, 0);
  P(geRB(0.54, 0.08, 0.52, 0.03, 3), M.geCanvas, 0, 0.42, 0.02); P(geRB(0.5, 0.36, 0.08, 0.035, 3), M.geCanvas, 0, 0.67, -0.23, -0.18, 0, 0);
  aoBlob(x, z, 0.36, 0.34, 0.4, ry); colCirc(x, z, 0.33, 'chair'); }
// a teak lounger along +x (the head end at x), the back raised, a canvas mattress
function geLounger(B, x, z) { const M = MATS, ty = GE.TY, P = kitP(B, x, ty, z, PI / 2), L = 1.95, zh = 0.66, bl = 0.74, ang = 0.75, yb = 0.326, ca = Math.cos(ang), sa = Math.sin(ang);
  // the frame: side rails, end rails, legs (local z runs from the head end to the feet, towards the railing)
  for (const s of [-1, 1]) P(boxG(0.05, 0.08, L), M.geTeak, s * 0.31, 0.27, L / 2);
  for (const lz of [0.025, L - 0.025]) P(boxG(0.57, 0.08, 0.05), M.geTeak, 0, 0.27, lz);
  for (const lz of [0.1, L - 0.1]) for (const s of [-1, 1]) P(boxG(0.05, 0.229, 0.05), M.geTeak, s * 0.31, 0.1145, lz);
  for (let zz = zh + 0.05; zz < L - 0.05; zz += 0.075) P(boxG(0.6, 0.016, 0.055), M.geTeak, 0, yb - 0.008, zz);
  P(geRB(0.6, 0.07, L - zh - 0.03, 0.03, 3), M.geCanvas, 0, yb + 0.037, zh + 0.015 + (L - zh - 0.03) / 2);
  // the back: hinged at zh, rising towards the head
  const bk = (g, m, lx, h, d) => P(g, m, lx, yb + h * ca + d * sa, zh + h * sa - d * ca, ang, 0, 0);
  for (const s of [-1, 1]) bk(boxG(0.045, 0.045, bl), M.geTeak, s * 0.27, -0.032, bl / 2);
  for (let d = 0.05; d < bl - 0.02; d += 0.075) bk(boxG(0.6, 0.016, 0.055), M.geTeak, 0, -0.002, d);
  bk(geRB(0.6, 0.07, bl - 0.03, 0.03, 3), M.geCanvas, 0, 0.042, bl / 2 + 0.01); bk(geRB(0.44, 0.11, 0.27, 0.05, 3), M.geLinenW, 0, 0.13, bl - 0.17);
  // the struts from under the back to notches in the rails, and a folded towel at the foot
  const Wp = (lx, ly, lz) => [x + lz, ty + ly, z - lx];
  for (const s of [-1, 1]) { const dA = bl * 0.62, hA = -0.05; geLeg(B, M.geTeak, Wp(s * 0.27, yb + hA * ca + dA * sa, zh + hA * sa - dA * ca), Wp(s * 0.27, 0.31, zh - 0.34), 0.014, 0.014, 6); }
  P(geRB(0.48, 0.045, 0.3, 0.015, 2), M.geLinenW, 0, yb + 0.072 + 0.022, L - 0.27);
  colRect(x + L / 2 + 0.4, z, L / 2 - 0.4, 0.36, 0, 'lounger'); aoBlob(x + L / 2, z, L / 2 + 0.05, 0.4, 0.35); }
// a bronze wall lantern with a glass box and a candle bulb; faces ry
function geWallLantern(B, x, y, z, ry) { const M = MATS, P = kitP(B, x, y, z, ry);
  P(boxG(0.12, 0.2, 0.03), M.geBronze, 0, 0, 0); P(boxG(0.02, 0.02, 0.2), M.geBronze, 0, 0.05, 0.1); P(boxG(0.18, 0.26, 0.18), M.geTerrL, 0, -0.02, 0.2); P(boxG(0.21, 0.025, 0.21), M.geBronze, 0, 0.12, 0.2); P(boxG(0.19, 0.02, 0.19), M.geBronze, 0, -0.16, 0.2);
  for (const [lx, lz] of [[-0.09, 0.11], [0.09, 0.11], [-0.09, 0.29], [0.09, 0.29]]) P(boxG(0.012, 0.28, 0.012), M.geBronze, lx, -0.02, lz);
  const c = Math.cos(ry), s = Math.sin(ry); halo(x + s * 0.2, y - 0.02, z + c * 0.2, 0.42, [1, 0.72, 0.42], 2); }
// ---------- the hotel's garden: a French parterre below the terrace, from the façade to the retaining wall over the avenue (v66: it used to run
// 60 m to a far wall, and the Trocadéro hill's slope rose over it and hid the lawns) ----------
function geGarden(B) { const M = MATS, y = -27.15, zw = x => (GE_ST.k1 - 0.05 - x * GER.nx) / GER.nz + GER.cz, X0 = -45, X1 = 36, Z0 = -3.4;
  { const P = [[X0, Z0], [X1, Z0], [X1, zw(X1)], [X0, zw(X0)]], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flatMap(p => [p[0], y, p[1]]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(P.flatMap(p => [p[0] / 3, p[1] / 3]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) geFlip(g); B.add(g, M.geGravel, null); }
  // the two lawns either side of the central walk, each edged in clipped box with a scroll inside and box balls at the corners
  for (const [x0, x1, z0, z1] of [[-37, -7, -19.5, -7.5], [2, 30, -24, -7.5]]) { geFloor(x0, x1, z0, z1, M.geLawnP, y + 0.03, B);
    for (const [a0, a1, b0, b1] of [[x0, x1 - 0.5, z0, z0 + 0.5], [x1 - 0.5, x1, z0, z1 - 0.5], [x0 + 0.5, x1, z1 - 0.5, z1], [x0, x0 + 0.5, z0 + 0.5, z1]]) geBox(a0, a1, y, y + 0.55, b0, b1, M.geLeafy, B);
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, r = Math.min(x1 - x0, z1 - z0) * 0.32; geBox(cx + Math.cos(a) * r * 1.3 - 0.35, cx + Math.cos(a) * r * 1.3 + 0.35, y, y + 0.4, cz + Math.sin(a) * r - 0.35, cz + Math.sin(a) * r + 0.35, M.geLeafy, B); }
    for (const [px, pz] of [[x0 + 1, z0 + 1], [x1 - 1, z0 + 1], [x0 + 1, z1 - 1], [x1 - 1, z1 - 1]]) B.add(new THREE.SphereGeometry(0.75, 12, 8), M.geLeafy, mtx(px, y + 0.72, pz)); }
  // the basin in the middle walk, stone benches facing it
  B.add(cylG(2.4, 2.4, 0.5, 40), M.geLimeF, mtx(-2.5, y + 0.25, -15)); B.add(new THREE.CircleGeometry(2.25, 40).rotateX(-PI / 2), MATS.geWaterS || M.geWinDark, mtx(-2.5, y + 0.42, -15));
  for (const bz of [-9.5, -20.5]) { geBox(-4.2, -0.8, y + 0.4, y + 0.48, bz - 0.25, bz + 0.25, M.geLimeF, B); for (const bx of [-3.8, -1.2]) geBox(bx - 0.15, bx + 0.15, y, y + 0.4, bz - 0.2, bz + 0.2, M.geLimeF, B); }
  // the garden's side walls; the retaining wall, coping and railing over the avenue are built with the street
  for (const x of [X0, X1]) geBox(x - 0.25, x + 0.25, y - 0.1, y + 2.8, Math.min(zw(x), Z0) - 0.1, Z0, M.geLimeF, B);
}
// ---------- the avenue under the hotel (v66, Ollie: "if you look down over the railing there are no streets"): it runs with the river at the
// foot of the hotel garden's retaining wall. Granite kerbs, asphalt with a dashed centre line and zebra crossings, parking both sides,
// pavements with Paris lamp posts (their pools of light at night), plane trees along the far side, a Morris column, benches, bins;
// parked cars, and moving cars on both the avenue and the avenue de New York far below (four instanced meshes for all of them) ----------
const GE_ST = { s0: 196, a0: 205, a1: 217, k1: 222, Y: -31, U0: -440, U1: 440 };
function geStreet() {
  const B = new Builder(), M = MATS, T = GE_ST, Y = T.Y, U0 = T.U0, U1 = T.U1;
  const strip = (s0, s1, y, mat, tw, u0, u1) => { const n = 44, pos = [], uv = [], idx = []; u0 = u0 === undefined ? U0 : u0; u1 = u1 === undefined ? U1 : u1;
    for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n); for (const s of [s0, s1]) { const [x, z] = geP(u, s); pos.push(x, y, z); uv.push(u / tw, s / tw); } if (i < n) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) geFlip(g); B.add(g, mat, null); };
  const wall = (s, y0, y1, mat, face, tw) => { const n = 44; for (let i = 0; i < n; i++) { const ua = lerp(U0, U1, i / n), ub = lerp(U0, U1, (i + 1) / n), [ax, az] = geP(ua, s), [bx, bz] = geP(ub, s); if (face > 0) geQuad(B, ax, az, bx, bz, y0, y1, mat, tw || 2.5, ua / (tw || 2.5), (y1 - y0) / (tw || 2.5)); else geQuad(B, bx, bz, ax, az, y0, y1, mat, tw || 2.5, ub / (tw || 2.5), (y1 - y0) / (tw || 2.5)); } };
  // the pavements, the kerbs and the road
  strip(T.s0, T.a0 - 0.2, Y + 0.13, M.gePave, 3); strip(T.a0 - 0.2, T.a0, Y + 0.14, M.geKerb, 1.2); wall(T.a0, Y + 0.012, Y + 0.14, M.geKerb, 1, 1.2);
  strip(T.a1, T.a1 + 0.2, Y + 0.14, M.geKerb, 1.2); wall(T.a1, Y + 0.012, Y + 0.14, M.geKerb, -1, 1.2); strip(T.a1 + 0.2, T.k1, Y + 0.13, M.gePave, 3);
  strip(T.a0, T.a1, Y + 0.012, M.geAsphM || M.geAsph, 6);
  // the markings: a dashed centre line, the parking lanes' edge lines, zebra crossings
  const mark = (u0, u1, s0, s1) => { const [ax, az] = geP(u0, s0), [bx, bz] = geP(u1, s0), [cx, cz] = geP(u1, s1), [dx, dz] = geP(u0, s1), g = new THREE.BufferGeometry(), y = Y + 0.018;
    g.setAttribute('position', new THREE.Float32BufferAttribute([ax, y, az, bx, y, bz, cx, y, cz, dx, y, dz], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) geFlip(g); B.add(g, M.geMarkW, null); };
  // v76: the markings are drawn by geAsphM's shader (box-filtered); real strips only if it's missing
  if (!M.geAsphM) { const ZEB = [-150, 62, 236], nearZ = u => ZEB.some(z => Math.abs(u - z) < 9);
    for (let u = U0; u < U1; u += 7) if (!nearZ(u)) mark(u, u + 3, 210.94, 211.06);
    for (const s of [207.2, 214.8]) for (let u = U0; u < U1; u += 1.6) if (!nearZ(u)) mark(u, u + 0.8, s - 0.05, s + 0.05);
    for (const z of ZEB) for (let s = T.a0 + 0.4; s < T.a1 - 0.5; s += 1.0) mark(z - 2, z + 2, s, s + 0.5); }
  // the retaining wall under the hotel garden, its coping and railing; the low wall and railing at the top of the garden slope
  wall(T.k1 - 0.04, Y + 0.12, -26.55, M.geLimeF, -1, 2.5); strip(T.k1 - 0.04, T.k1 + 0.4, -26.55, M.geLimeF, 1.5);
  wall(T.s0 + 0.04, Y - 2.5, Y + 0.75, M.geLimeF, 1, 2.5); strip(T.s0 - 0.35, T.s0 + 0.04, Y + 0.75, M.geLimeF, 1.5);
  // the bars are single quads facing the hotel (the only side they are seen from), over the stretch you can see from the terrace
  for (const [s, y0, h] of [[T.k1 + 0.18, -26.55, 1.75], [T.s0 - 0.15, Y + 0.75, 0.95]]) { const bp = [], bi = []; for (let u = -240; u < 240; u += Math.abs(u + 15) < 55 ? 0.17 : 0.55) { const [x, z] = geP(u, s), ox = GER.tx * 0.011, oz = GER.tz * 0.011, b = bp.length / 3;
      bp.push(x - ox, y0, z - oz, x + ox, y0, z + oz, x + ox, y0 + h, z + oz, x - ox, y0 + h, z - oz); bi.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(bp.length / 3 * 2), 2)); g.setIndex(bi); g.computeVertexNormals(); if (g.attributes.normal.getZ(0) * GER.nz + g.attributes.normal.getX(0) * GER.nx < 0) geFlip(g); B.add(g, M.geIronS, null); }
    const n = 30; for (let i = 0; i < n; i++) { const ua = lerp(U0, U1, i / n), ub = lerp(U0, U1, (i + 1) / n), [ax, az] = geP(ua, s), [bx, bz] = geP(ub, s), L = Math.hypot(bx - ax, bz - az), m = new THREE.Matrix4().makeBasis(new THREE.Vector3(GER.tx, 0, GER.tz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(GER.nx, 0, GER.nz)); m.setPosition((ax + bx) / 2, y0 + h - 0.03, (az + bz) / 2); B.add(boxG(L, 0.05, 0.05), M.geIronS, m); } }
  // lamp posts both sides (their pools of light on the road at night), a Morris column, benches and bins on the far pavement
  const pools = [], lamp = (u, s, ry) => { const [x, z] = geP(u, s), P = kitP(B, x, Y + 0.13, z, ry);
    P(latheG([[0, 0], [0.2, 0], [0.19, 0.08], [0.12, 0.14], [0.13, 0.3], [0.08, 0.42], [0.075, 0.9], [0.055, 1.0], [0.05, 3.6], [0.06, 3.75]], 6), M.geIronS, 0, 0, 0);
    P(latheG([[0, 0], [0.09, 0], [0.2, 0.12], [0.24, 0.5], [0.0, 0.5]], 8), M.geLampG, 0, 3.78, 0); P(latheG([[0, 0], [0.28, 0], [0.2, 0.08], [0.06, 0.2], [0.03, 0.3], [0, 0.32]], 8), M.geIronS, 0, 4.28, 0);
    for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; P(boxG(0.015, 0.5, 0.015), M.geIronS, Math.cos(a) * 0.205, 4.03, Math.sin(a) * 0.205); }
    halo(x, Y + 4.05, z, 1.3, [1, 0.78, 0.5], 2); pools.push([x, z]); };
  for (let u = -300; u < 330; u += 26) { lamp(u, T.a0 - 0.75, 0); lamp(u + 13, T.a1 + 0.75, 0); }
  { const [x, z] = geP(18, 200.6); B.add(cylG(0.6, 0.6, 3.0, 24), M.geMorris, mtx(x, Y + 0.13 + 1.5, z)); B.add(latheG([[0, 0], [0.72, 0], [0.68, 0.12], [0.5, 0.35], [0.2, 0.55], [0.06, 0.7], [0, 0.75]], 20), M.geIronG, mtx(x, Y + 3.13, z)); B.add(cylG(0.68, 0.7, 0.3, 24), M.geIronG, mtx(x, Y + 0.28, z)); }
  for (const u of [-96, -40, 104, 168]) { const [x, z] = geP(u, 199.4), P = kitP(B, x, Y + 0.13, z, Math.atan2(GER.tx, GER.tz) + PI);
    P(boxG(1.8, 0.05, 0.42), M.geIronG, 0, 0.45, 0); P(boxG(1.8, 0.4, 0.05), M.geIronG, 0, 0.7, -0.2, -0.15, 0, 0); for (const lx of [-0.8, 0.8]) P(boxG(0.05, 0.45, 0.4), M.geIronG, lx, 0.22, 0); }
  for (const u of [-70, 40, 140, -180]) { const [x, z] = geP(u, 203.6); B.add(cylG(0.012, 0.012, 1.0, 6), M.geIronG, mtx(x, Y + 0.63, z)); B.add(cylG(0.2, 0.18, 0.5, 14, true), M.geBinG, mtx(x, Y + 0.85, z)); }
  geFuse(B); B.build(scene, 'geStreet').forEach(m => { m.userData.noEnv = true; m.receiveShadow = true; });
  // the lamps' pools: soft warm discs on the road and pavement, brighter at night
  { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,200,140,1)'); gr.addColorStop(0.35, 'rgba(255,180,110,0.45)'); gr.addColorStop(1, 'rgba(255,170,100,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const m = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, color: 0xffffff }); const PB = new Builder();
    for (const [x, z] of pools) PB.add(new THREE.PlaneGeometry(9, 9).rotateX(-PI / 2), m, mtx(x, Y + 0.16, z)); PB.build(scene, 'gePools').forEach(q => { q.userData.noEnv = true; q.renderOrder = 2; }); GE.poolM = m; }
  geCars(); }
// a generic car facing +x (about 4.3 m long, 1.48 high), split into paint, glass, dark parts and lights; instanced
function geCarGeos() {
  const ex = (pts, w, y0) => { const sh = new THREE.Shape(); pts.forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])); const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false, curveSegments: 2 }); g.translate(0, 0, -w / 2); return g; };
  const paint = mergeGeos([ex([[-2.15, 0.28], [-2.18, 0.72], [-1.95, 0.93], [1.15, 0.96], [2.02, 0.8], [2.14, 0.56], [2.12, 0.28]], 1.76), ex([[-1.42, 1.4], [-1.32, 1.47], [0.34, 1.48], [0.42, 1.42]], 1.64)]);
  const glass = ex([[-1.78, 0.93], [-1.4, 1.41], [0.38, 1.43], [1.08, 0.96]], 1.6);
  const parts = []; for (const sx of [-1.32, 1.32]) for (const sz of [-0.78, 0.78]) { const t = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 7); t.rotateX(PI / 2); t.translate(sx, 0.32, sz); parts.push(t); }
  for (const sx of [-2.18, 2.16]) { const b = new THREE.BoxGeometry(0.12, 0.18, 1.8); b.translate(sx, 0.38, 0); parts.push(b); } { const b = new THREE.BoxGeometry(3.2, 0.12, 1.78); b.translate(0, 0.3, 0); parts.push(b); }
  const dark = mergeGeos(parts), L = [], lc = [];
  for (const sz of [-0.62, 0.62]) { const h = new THREE.BoxGeometry(0.05, 0.1, 0.28); h.translate(2.13, 0.66, sz); L.push([h, [1, 0.96, 0.85]]); const t = new THREE.BoxGeometry(0.05, 0.1, 0.24); t.translate(-2.18, 0.8, sz); L.push([t, [1, 0.08, 0.04]]); }
  for (const [g, c] of L) { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); lc.push(g); }
  return { paint, glass, dark, lights: mergeGeos(lc) }; }
function geCars() {
  const T = GE_ST, R = geRng(66), G = geCarGeos(), list = [], PAL = [0x1a1c1e, 0x2b2e33, 0x6e7378, 0xa9adb1, 0xe8e8e6, 0x1f2d4a, 0x5a1a1e, 0x8a2a22, 0x2f3d33, 0xb8b0a0, 0x3a3e44, 0xd8d8d4];
  const add = (u, s, dir, y, mv) => { const r = R(), sx = r < 0.4 ? 0.93 : r < 0.75 ? 1.06 : r < 0.9 ? 1.04 : 1.1, sy = r < 0.75 ? 1 : r < 0.9 ? 1.14 : 1.32; list.push({ u, s, dir, y, sx, sy, sz: 0.97 + R() * 0.07, c: PAL[Math.floor(R() * PAL.length)], mv, v: 8 + R() * 5, wait: 0 }); };
  // parked both sides of the avenue, gaps here and there, none on the crossings
  for (const [s, dir] of [[206.1, 1], [215.9, -1]]) for (let u = -230; u < 280;) { const L = 4.2 + R() * 0.9; if (R() > 0.12 && ![-150, 62, 236].some(z => Math.abs(u - z) < 8)) add(u, s, dir, T.Y + 0.012, false); u += L + 0.8 + R() * 1.2 + (R() < 0.08 ? 6 : 0); }
  // moving: the avenue's two lanes and the avenue de New York's
  for (let k = 0; k < 7; k++) { add(lerp(T.U0, T.U1, R()), 209.1, 1, T.Y + 0.012, true); add(lerp(T.U0, T.U1, R()), 212.9, -1, T.Y + 0.012, true); }
  for (let k = 0; k < 9; k++) { add(lerp(-900, 900, R()), 72, 1, GE.QY + 0.05, true); add(lerp(-900, 900, R()), 78, -1, GE.QY + 0.05, true); }
  const N = list.length, mk = (g, m, col) => { const im = new THREE.InstancedMesh(g, m, N); im.name = g === G.paint ? 'geCarP' : g === G.glass ? 'geCarG' : g === G.dark ? 'geCarD' : 'geCarL'; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; im.userData.noEnv = true; scene.add(im); return im; };
  stdMat('geCarP', { color: 0xffffff, roughness: 0.3, metalness: 0.45, envMapIntensity: 0.7, tile: 1 }, { noWet: true, key: 'gecar1' }); stdMat('geCarG', { color: 0x10151a, roughness: 0.06, metalness: 0.2, envMapIntensity: 1.0, tile: 1 }, { noWet: true, key: 'gecar2' });
  stdMat('geCarD', { color: 0x161616, roughness: 0.8, tile: 1 }, { noWet: true, key: 'gecar3' }); const lm = new THREE.MeshBasicMaterial({ vertexColors: true, color: 0x888888 });
  const P = mk(G.paint, MATS.geCarP, 'cast'), Gl = mk(G.glass, MATS.geCarG), D = mk(G.dark, MATS.geCarD, 'cast'), Li = mk(G.lights, lm); const c = new THREE.Color();
  for (let i = 0; i < N; i++) { c.setHex(list[i].c); P.setColorAt(i, c); } P.instanceColor.needsUpdate = true;
  GE.cars = { list, meshes: [P, Gl, D, Li], lm, m: new THREE.Matrix4(), q: new THREE.Quaternion(), p: new THREE.Vector3(), sc: new THREE.Vector3(), e: new THREE.Euler() }; geCarsUpdate(0, true); }
function geCarsUpdate(dt, all) { const C = GE.cars; if (!C) return; const dense = 0.35 + 0.65 * sstep(-12, -2, ENV.el);
  for (let i = 0; i < C.list.length; i++) { const k = C.list[i]; if (!k.mv && !all) continue;
    let show = 1; if (k.mv) { const far = k.s < 100, U0 = far ? -900 : GE_ST.U0, U1 = far ? 900 : GE_ST.U1;
      if (k.wait > 0) { k.wait -= dt; show = 0; } else { k.u += k.dir * k.v * dt; if ((k.dir > 0 && k.u > U1) || (k.dir < 0 && k.u < U0)) { k.u = k.dir > 0 ? U0 : U1; k.wait = Math.random() * 14 / dense; k.v = 8 + Math.random() * 5; show = 0; } } }
    const [x, z] = geP(k.u, k.s); C.e.set(0, Math.atan2(-GER.tz, GER.tx) + (k.dir < 0 ? PI : 0), 0); C.q.setFromEuler(C.e); C.p.set(x, k.y, z); C.sc.set(k.sx * show, k.sy * show, k.sz * show); C.m.compose(C.p, C.q, C.sc);
    for (let j = 0; j < 3; j++) C.meshes[j].setMatrixAt(i, C.m); if (!k.mv) C.m.scale(C.sc.set(0, 0, 0).addScalar(1e-4)); C.meshes[3].setMatrixAt(i, C.m); }
  for (const im of C.meshes) im.instanceMatrix.needsUpdate = true; }
// ---------- the river: the Seine, its quai walls, the avenues along both banks, Pont d'Iéna and the Passerelle Debilly ----------
function geRiver() {
  const B = new Builder(), M = MATS, U0 = -2600, U1 = 2600, WY = GE.WY, QY = GE.QY;
  // water: a ribbon between the banks (its own material, see geWaterMat)
  { const n = 140, pos = [], idx = []; for (let i = 0; i <= n; i++) { const u = lerp(U0, U1, i / n); for (const s of [GER.BANK, -GER.BANK]) { const [x, z] = geP(u, s); pos.push(x, WY, z); } if (i < n) { const q = i * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, geWaterMat()); m.name = 'geSeine'; m.receiveShadow = false; m.frustumCulled = false; m.userData.noEnv = true; scene.add(m); GE.water = m; }
  // the quai walls (faces towards the water) and the tops: the avenue de New York and the quai Branly
  for (const sd of [1, -1]) { const s = sd * GER.BANK, n = 60; for (let i = 0; i < n; i++) { const u0 = lerp(U0, U1, i / n), u1 = lerp(U0, U1, (i + 1) / n), [ax, az] = geP(u0, s), [bx, bz] = geP(u1, s);
      if (sd > 0) geQuad(B, bx, bz, ax, az, WY - 1, QY, M.geQuai, 6.5, u0 / 6.5, 0.85); else geQuad(B, ax, az, bx, bz, WY - 1, QY, M.geQuai, 6.5, u0 / 6.5, 0.85); } }
  const strip = (s0, s1, y, mat, tw) => { const n = 60, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const u = lerp(U0, U1, i / n); for (const s of [s0, s1]) { const [x, z] = geP(u, s); pos.push(x, y, z); uv.push(u / tw, s / tw); } if (i < n) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) geFlip(g); B.add(g, mat, null); };
  strip(GER.BANK, 66, QY + 0.1, M.geCob, 2.4); strip(66, 84, QY + 0.05, M.geAsph, 5); strip(84, 90, QY + 0.1, M.geCob, 2.4);
  strip(-GER.BANK, -66, QY + 0.1, M.geCob, 2.4); strip(-66, -84, QY + 0.05, M.geAsph, 5); strip(-84, -92, QY + 0.1, M.geCob, 2.4);
  // the parapets along both quais: a low stone wall
  for (const sd of [1, -1]) { const n = 60; for (let i = 0; i < n; i++) { const u0 = lerp(U0, U1, i / n), u1 = lerp(U0, U1, (i + 1) / n), [ax, az] = geP(u0, sd * (GER.BANK + 0.3)), [bx, bz] = geP(u1, sd * (GER.BANK + 0.3));
      const L = Math.hypot(bx - ax, bz - az), m = new THREE.Matrix4().makeBasis(new THREE.Vector3(GER.tx, 0, GER.tz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(GER.nx, 0, GER.nz)); m.setPosition((ax + bx) / 2, QY + 0.45, (az + bz) / 2); B.add(boxG(L, 0.9, 0.55), M.geLimeF, m); } }
  // Pont d'Iéna: five stone arches on piers, a deck with a balustrade, lamp posts; it crosses at an angle, heading for the tower
  { const cu = 146, du = -0.475, ds = -0.880, L = 165, W = 35, ang = Math.atan2(du * GER.tx + ds * GER.nx, du * GER.tz + ds * GER.nz), [cx, cz] = geP(cu, 0);
    const bm = (a, y, lx, lz) => { const ca = Math.cos(ang), sa = Math.sin(ang); return [cx + lz * Math.sin(ang) + lx * Math.cos(ang), y, cz + lz * Math.cos(ang) - lx * Math.sin(ang)]; };
    const BB = new Builder(), P = kitP(BB, cx, 0, cz, ang); const deckY = QY + 0.6;
    P(boxG(W, 1.0, L), M.geLimeF, 0, deckY - 0.5, 0); P(boxG(W - 6, 0.06, L), M.geAsph, 0, deckY + 0.03, 0);
    for (const s of [-1, 1]) { P(boxG(0.6, 1.0, L), M.geLimeF, s * (W / 2 - 0.3), deckY + 0.5, 0); P(boxG(W / 2 - 3.5, 0.06, L), M.geCob, s * (W / 2 - 2.0), deckY + 0.05, 0); }
    // the arches: each a barrel vault's face between piers (span 28 m), on the upstream and downstream faces
    const span = 28, rise = 6.0; for (let k = -2; k <= 2; k++) { const zc = k * 30; for (const s of [-1, 1]) { const top = deckY - 1.0 - (WY - 1), sh = new THREE.Shape(); sh.moveTo(-15, 0); sh.lineTo(-span / 2, 0); for (let j = 1; j < 16; j++) { const t = j / 16; sh.lineTo(-span / 2 * Math.cos(t * PI), rise * Math.sin(t * PI)); }
        sh.lineTo(span / 2, 0); sh.lineTo(15, 0); sh.lineTo(15, top); sh.lineTo(-15, top); sh.lineTo(-15, 0);
        const g = new THREE.ShapeGeometry(sh); P(g, M.geLimeF, s * W / 2, WY - 1, zc, 0, s * PI / 2, 0); }
      // the vault's soffit
      const vg = new THREE.CylinderGeometry(1, 1, W, 20, 1, true, 0, PI); vg.rotateZ(PI / 2); P(geFlip(vg), M.geLimeF, 0, WY - 1, zc, 0, 0, 0, 1, rise, span / 2);
      if (k < 2) P(boxG(W + 1, deckY - WY, 2.4), M.geLimeF, 0, (deckY + WY) / 2 - 0.7, zc + 15); }
    for (let k = -3; k <= 3; k++) for (const s of [-1, 1]) { const lz = k * 23, p = bm(0, 0, s * (W / 2 - 0.6), lz); geLeg(BB, M.geIronS, [p[0], deckY + 1.0, p[2]], [p[0], deckY + 5.8, p[2]], 0.12, 0.07, 8); BB.add(new THREE.SphereGeometry(0.32, 8, 6), M.geLampG, mtx(p[0], deckY + 6.1, p[2])); halo(p[0], deckY + 6.1, p[2], 4.5, [1, 0.78, 0.5], 2); GE.wl.push([p[0], deckY + 6.1, p[2]]); }
    geOut(BB); }
  // the Passerelle Debilly: a slim iron footbridge, its deck arching over the river (far to the left)
  { const cu = -420, n = 24, pts = []; for (let i = 0; i <= n; i++) { const t = i / n, s = lerp(GER.BANK + 4, -GER.BANK - 4, t), [x, z] = geP(cu - (s) * 0.15, s); pts.push([x, QY + 1.0 + 4.0 * Math.sin(t * PI), z]); }
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1]; addBeam(B, M.geIronS, a, b, 8, 0.6); addBeam(B, M.geIronS, [a[0], a[1] + 1.3, a[2]], [b[0], b[1] + 1.3, b[2]], 8.2, 0.08); }
    for (let i = 0; i <= n; i += 2) { const a = pts[i]; for (const sd of [-1, 1]) { const [ox, oz] = [GER.tx * sd * 4, GER.tz * sd * 4]; geLeg(B, M.geIronS, [a[0] + ox, a[1], a[2] + oz], [a[0] + ox, a[1] + 1.3, a[2] + oz], 0.05, 0.05, 6); } } }
  // street lamps along both quais
  for (const sd of [1, -1]) for (let u = -1200; u <= 1200; u += 26) { if (sd > 0 && Math.abs(u - 146) < 30) continue; const [x, z] = geP(u, sd * 86); const y = QY; geLeg(B, M.geIronS, [x, y, z], [x, y + 5.2, z], 0.09, 0.05, 6); B.add(new THREE.SphereGeometry(0.28, 6, 4), M.geLampG, mtx(x, y + 5.4, z)); halo(x, y + 5.4, z, 3.6, [1, 0.74, 0.44], 2); if (Math.abs(u) < 700) GE.wl.push([x, y + 5.4, z]); }
  geOut(B);
}
// ---------- the ground: one mesh per bank in the river frame (rows across, columns along), so each bank ends exactly at its quai ----------
function geTerrain() {
  const mk = (sA, sB, sd) => { const us = [], ss = []; let u = 0, du = 9; us.push(-40); for (let a = -40; a < 3000;) { a += du; us.push(a); du *= 1.1; } for (let a = -40, d = 9; a > -3000;) { a -= d; us.unshift(a); d *= 1.1; }
    let s = sA, ds = 3; ss.push(s); while (Math.abs(s) < Math.abs(sB)) { s += sd * ds; ss.push(s); ds *= 1.06; }
    if (sd > 0) { for (const b of [196, 199, 205, 211, 217, 221.96, 222.02, 230, 240, 248]) ss.push(b); ss.sort((p, q) => p - q); for (let j = ss.length - 1; j > 0; j--) if (ss[j] - ss[j - 1] < 0.01) ss.splice(j, 1); }
    const pos = [], uv = [], idx = [], NU = us.length; for (let j = 0; j < ss.length; j++) for (let i = 0; i < NU; i++) { const [x, z] = geP(us[i], ss[j]); pos.push(x, geGround(us[i], ss[j]), z); uv.push(x / 4, z / 4); }
    for (let j = 0; j < ss.length - 1; j++) for (let i = 0; i < NU - 1; i++) { const a = j * NU + i, b = a + 1, c = a + NU, d = c + 1; if (sd > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const mat = MATS.geGroundU; for (const [a, b, sd] of [[90, 3200, 1], [-92, -3200, -1]]) { const m = new THREE.Mesh(mk(a, b, sd), mat); m.receiveShadow = true; m.name = 'geGround'; m.userData.noEnv = true; scene.add(m); STATS.draws++; }
}
// ---------- the city round the view: hand-placed blocks near, instanced blocks further out ----------
function geCity() {
  const B = new Builder(), R = geRng(8);
  // the right bank, left of the view (towards the Palais de Tokyo) and right of it (towards the Trocadéro), keeping the river in sight
  const near = [[262, 320, -40, 8, 'nsew'], [190, 240, -2, 40, 'nsew'], [-150, -70, -60, -12, 'nsw'], [-150, -82, -125, -72, 'nsw'], [-236, -160, -60, -12, 'ns'], [-236, -160, -128, -72, 'ns'], [-330, -246, -65, -10, 'ns'], [-330, -246, -140, -76, 'nsw'],
    [-420, -340, -150, -80, 'ns'], [-420, -340, -66, -8, 'ns'], [-520, -432, -160, -84, 'ns'], [-520, -432, -70, -6, 'ns'],
    ];
  for (let x = 40; x < 600; x += 66) for (let z = 50; z < 600; z += 58) { if (Math.hypot(x + 25 - 441, z + 20 + 114) < 200) continue; const w = 46 + R() * 8, d = 38 + R() * 8;
    near.push([x, x + w, z, z + d, 'nsew', Math.hypot(x, z) > 260]); }
  { const hit = (a) => near.some(b => a[0] < b[1] + 6 && a[1] > b[0] - 6 && a[2] < b[3] + 6 && a[3] > b[2] - 6);
    for (const [x0, z0, w, d] of [[18, 0, 44, 40], [74, -6, 50, 44], [136, -8, 46, 40], [74, -66, 50, 48], [136, -62, 46, 42], [198, -70, 44, 46], [74, -130, 50, 52], [136, -124, 50, 50], [46, -130, 22, 56], [46, -62, 22, 50]]) {
      const c = [[x0, z0], [x0 + w, z0], [x0, z0 + d], [x0 + w, z0 + d]]; if (c.some(([x, z]) => geUS(x, z)[1] < 106 || (x < 42 && z < -1) || Math.hypot(x - 416, z + 134) < 205)) continue;
      const a = [x0, x0 + w, z0, z0 + d, 'nsew', false]; if (!hit(a)) near.push(a); } }
  GE.blk = [];
  for (const [x0, x1, z0, z1, sd, far] of near) { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, [u, s] = geUS(cx, cz), dd = Math.hypot(cx, cz);
    geBlock(B, x0, x1, z0, z1, geGround(u, s) - 0.5, 5 + Math.round(R()), sd, (x0 * 7 + z0) | 0, { col: false, far: !!far, maxTop: dd < 260 ? -1.6 + Math.max(0, dd - 80) * 0.02 : undefined }); }
  // the left bank along the quai Branly, either side of the tower's gardens, and the Musée du quai Branly's long low galleries
  const far = []; for (const [u0, u1] of [[-1100, -430], [250, 1100]]) for (let u = u0; u < u1; u += 70 + R() * 30) for (let s = -140; s > -560; s -= 60 + R() * 20) far.push([u, s]);
  for (const [u, s] of far) { const [x, z] = geP(u, s), w = 44 + R() * 20, d = 38 + R() * 14; geBlock(B, x - w / 2, x + w / 2, z - d / 2, z + d / 2, geGround(u, s), 5 + Math.round(R() * 1.4), 'nsew', (u * 13 + s) | 0, { col: false, far: Math.hypot(x, z) > 420 }); }
  { for (let k = 0; k < 5; k++) { const [x, z] = geP(-170 - k * 52, -150 - (k % 2) * 30); geBox(x - 24, x + 24, -38, -24 - (k % 3) * 2, z - 14, z + 14, [MATS.geLimeF, MATS.geWinDark, MATS.geLimeF][k % 3], B); } }
  geFuse(B); B.build(scene, 'geCity').forEach(m => { m.userData.noEnv = true; });
  // chimney pots on every block: one instanced mesh
  { const g = new THREE.CylinderGeometry(0.12, 0.15, 0.6, 4, 1, true); g.translate(0, 0.3, 0); const m = stdMat('gePot', { color: 0xb05a32, roughness: 0.8, tile: 1, envMapIntensity: 0.05 }, { noWet: true, key: 'geo' });
    GE.pots = GE.pots.filter(p => Math.hypot(p[0] - 7, p[2] + 1) < 210); const im = new THREE.InstancedMesh(g, m, GE.pots.length), d = new THREE.Object3D(); GE.pots.forEach((p, i) => { d.position.set(p[0], p[1], p[2]); d.scale.set(1, 0.7 + ((i * 37) % 10) / 15, 1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    im.frustumCulled = false; im.castShadow = false; im.userData.noEnv = true; im.name = 'gePots'; scene.add(im); STATS.draws++; }
}
// instanced far blocks: façade boxes (UVs scaled from each instance's size, lit windows at night) with zinc tops, out to ~1.5 km
function geFarBlocks() {
  const list = [], R = geRng(31); for (let k = 0; k < 900; k++) { const a = (R() * 2 - 1) * PI, r = 600 + Math.pow(R(), 0.7) * 1100, x = Math.sin(a) * r, z = -Math.cos(a) * r, [u, s] = geUS(x, z);
    if (Math.abs(s) < 100) continue; if (z > 60 && Math.abs(x) < 400) continue; if (Math.hypot(x - 0, z + 612) < 320) continue; if (Math.hypot(x - 441, z + 114) < 260) continue;
    const along = Math.abs(u - 54); if (s < -360 && along < 150) continue; list.push([x, geGround(u, s), z, 26 + R() * 30, 14 + R() * 12, 20 + R() * 22, Math.round(R() * 4) * PI / 2 + (R() - 0.5) * 0.3, 0.5 + R() * 0.3]); }
  const T = TEX.geHFT, o = { tile: 1, roughness: 1, envMapIntensity: 0.03 }; if (T) Object.assign(o, { map: T.map }); else o.color = 0xd8c8a8;
  const m = stdMat('geFarB', o, T ? { noWet: true, key: 'gefarb', fragPars: 'uniform float uWin; varying float vSeed;\n', extraUniforms: { uWin: GE.winU }, vertPars: 'varying float vSeed;\n',
    vertMain: '{ vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vUv = uv * vec2(abs(objectNormal.x) > 0.5 ? sc.z : sc.x, sc.y) / vec2(7.2, 3.4); vSeed = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453); if (abs(objectNormal.y) > 0.5) vUv = vec2(0.5, 0.3); }',
    afterEmissive: '{ vec2 c = floor(vUv * vec2(3.0, 1.0)); vec2 f = fract(vUv * vec2(3.0, 1.0)); float h = fract(sin(dot(c + vSeed * 91.0, vec2(12.9898, 78.233))) * 43758.5453); float on = step(0.62, h) * step(0.3, f.x) * step(f.x, 0.7) * step(0.27, f.y) * step(f.y, 0.76) * uWin; totalEmissiveRadiance += vec3(1.0, 0.58, 0.28) * on * 0.35; }' } : { noWet: true, key: 'gefarb0' });
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); const im = new THREE.InstancedMesh(g, m, list.length), rt = new THREE.InstancedMesh((() => { const P = [], t = 0.22, h = 1, c = (x, y, z) => P.push(x, y, z);
    const lo = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]], hi = lo.map(([x, z]) => [x * (1 - 2 * t), z * (1 - 2 * t)]);
    for (let k = 0; k < 4; k++) { const a = lo[k], b = lo[(k + 1) % 4], A = hi[k], Bq = hi[(k + 1) % 4]; c(a[0], 0, a[1]); c(A[0], h, A[1]); c(b[0], 0, b[1]); c(b[0], 0, b[1]); c(A[0], h, A[1]); c(Bq[0], h, Bq[1]); }
    c(hi[0][0], h, hi[0][1]); c(hi[2][0], h, hi[2][1]); c(hi[1][0], h, hi[1][1]); c(hi[0][0], h, hi[0][1]); c(hi[3][0], h, hi[3][1]); c(hi[2][0], h, hi[2][1]);
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.computeVertexNormals(); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(P.length / 3 * 2).fill(0.5), 2)); return q; })(), kitTM('geZincI', 'geZincT', { tile: 1, color: 0xe4ecf2, roughness: 0.6, metalness: 0.25, envMapIntensity: 0.05 }, { noWet: true, key: 'geoi' }, 0x8a949c), list.length), d = new THREE.Object3D();
  list.forEach((b, i) => { d.position.set(b[0], b[1], b[2]); d.rotation.set(0, b[6], 0); d.scale.set(b[3], b[4], b[5]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); { const w = (i * 7919) % 3, k = b[7]; im.setColorAt(i, w === 0 ? new THREE.Color(k, k * 0.96, k * 0.9) : w === 1 ? new THREE.Color(k * 0.93, k * 0.93, k * 0.92) : new THREE.Color(k * 1.02, k * 0.95, k * 0.86)); } { const g = 0.36 + b[7] * 0.22; rt.setColorAt(i, new THREE.Color(g, g * 1.05, g * 1.12)); } d.position.y = b[1] + b[4]; d.scale.set(b[3] * 1.03, 3.6, b[5] * 1.03); d.updateMatrix(); rt.setMatrixAt(i, d.matrix); });
  im.name = 'geFarB'; rt.name = 'geFarR'; for (const x of [im, rt]) { x.frustumCulled = false; x.castShadow = false; x.receiveShadow = false; x.userData.noEnv = true; scene.add(x); STATS.draws++; }
}
// ---------- the Trocadéro: the Palais de Chaillot's two curved wings and its pavilions, the gardens' trees ----------
function geChaillot() {
  const B = new Builder(), M = MATS, c = [441, -114], ax = [-0.663, -0.749], pp = [0.749, -0.663], yg = geGround(...geUS(441, -114)) - 0.5;
  // the esplanade's two pavilions and the curved wings reaching towards the river
  for (const s of [-1, 1]) { const px = c[0] + pp[0] * s * 52, pz = c[1] + pp[1] * s * 52; geBox(px - 16, px + 16, yg, yg + 24, pz - 16, pz + 16, M.geLimeF, B);
    const n = 10, pts = []; for (let k = 0; k <= n; k++) { const t = k / n, a = s * (0.25 + t * 1.15), r = 150; const ox = c[0] + ax[0] * 120, oz = c[1] + ax[1] * 120;
      const dx = -ax[0] * Math.cos(a) + pp[0] * Math.sin(a), dz = -ax[1] * Math.cos(a) + pp[1] * Math.sin(a); pts.push([ox + dx * r, oz + dz * r, geGround(...geUS(ox + dx * r, oz + dz * r))]); }
    const ox = c[0] + ax[0] * 120, oz = c[1] + ax[1] * 120;
    for (let k = 0; k < n; k++) { let p = pts[k], q = pts[k + 1]; const y0 = Math.min(p[2], q[2]) - 1, yt = Math.max(p[2], q[2]) + 17, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2;
      let tx = q[0] - p[0], tz = q[1] - p[1]; const L = Math.hypot(tx, tz); if ((-tz) * (ox - mx) + tx * (oz - mz) < 0) { const t = p; p = q; q = t; tx = -tx; tz = -tz; } const nx = -tz / L, nz = tx / L;
      geQuad(B, p[0], p[1], q[0], q[1], y0, yt, M.geDecoF, 7.2, k * 1.7, (yt - y0) / 3.4); geQuad(B, q[0] - nx * 18, q[1] - nz * 18, p[0] - nx * 18, p[1] - nz * 18, y0, yt, M.geDecoF, 7.2, k * 1.3, (yt - y0) / 3.4);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([p[0], yt, p[1], q[0], yt, q[1], q[0] - nx * 18, yt, q[1] - nz * 18, p[0] - nx * 18, yt, p[1] - nz * 18], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 2, 1, 0, 3, 2]); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) geFlip(g); B.add(g, M.geZinc, null); } }
  geOut(B);
}
// ---------- landmarks on the skyline: the Invalides' gilded dome, the Tour Montparnasse, the Beaugrenelle towers, La Défense ----------
function geLandmarks() {
  const B = new Builder(), M = MATS, gold = stdMat('geDomeG', { color: 0xd8b060, roughness: 0.35, metalness: 0.8, tile: 1, envMapIntensity: 0.4, emissive: col(0xffc070), emissiveIntensity: 0 }, { noWet: true, key: 'geo' }); GE.domeM = gold;
  const tw = stdMat('geTowerG', { color: 0x3a4048, roughness: 0.25, metalness: 0.5, tile: 1, envMapIntensity: 0.3 }, { noWet: true, key: 'geo' });
  { const [x, z] = [-1270, -1122], y = -36; B.add(cylG(28, 30, 40, 24), M.geLimeF, mtx(x, y + 20, z)); B.add(cylG(18, 18, 26, 24), M.geLimeF, mtx(x, y + 53, z)); B.add(new THREE.SphereGeometry(19, 24, 12, 0, TAU, 0, PI / 2), gold, mtx(x, y + 66, z, 0, 0, 0, 1, 1.25, 1));
    B.add(cylG(3, 3.5, 10, 12), gold, mtx(x, y + 95, z)); B.add(new THREE.ConeGeometry(2.4, 12, 12), gold, mtx(x, y + 106, z)); geBox(x - 70, x + 70, y, y + 22, z - 40, z + 40, M.geLimeF, B); }
  { const [x, z] = [-1784, -2639]; geBox(x - 25, x + 25, -30, 180, z - 16, z + 16, tw, B); }
  for (const [ex, en, h] of [[-681, -1679, 98], [-760, -1600, 90], [-600, -1760, 100], [-820, -1700, 86], [-700, -1820, 95], [-560, -1600, 80]]) { const [x, z] = geXZ(ex, en); geBox(x - 12, x + 12, -36, -36 + h, z - 12, z + 12, tw, B); }
  { const R = geRng(5); for (let k = 0; k < 22; k++) { const d = 5200 + R() * 700, b = (303 + (R() - 0.5) * 9) * DEG, ex = Math.sin(b) * d, en = Math.cos(b) * d, [x, z] = geXZ(ex, en), h = 100 + R() * 140, w = 25 + R() * 30; geBox(x - w / 2, x + w / 2, -40, -40 + h, z - w / 3, z + w / 3, tw, B); } }
  geOut(B);
}
// ---------- tree cards (copied from the riad's grCardMesh): plane trees along the quais, in the gardens and round the tower ----------
function geCardMesh(list, img, key, thr) {
  const N = list.length; if (!N || !img) return null; const t = thr || 0.4;
  const tex = alphaMipTex(img, t), g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
  const m = new THREE.MeshStandardMaterial({ map: tex, color: 0xd6dcc8, alphaTest: 0.02, roughness: 0.95, metalness: 0, envMapIntensity: 0.05 }); m.alphaToCoverage = true; m.name = 'geCard_' + key; m.extensions = { derivatives: true };
  patchStd(m, { key: 'gecard' + key, noWet: true, vertPars: 'attribute float aAsp;\n',
    vertMain: '{ vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 tc = cameraPosition - ip; float a = atan(tc.x, tc.z); float x = transformed.x * aAsp; transformed = vec3(x * cos(a), transformed.y, -x * sin(a)); }',
    mapFrag: 'vec4 texelColor = mapTexelToLinear(texture2D(map, vUv)); texelColor.a = clamp((texelColor.a - ' + t.toFixed(2) + ') / max(fwidth(texelColor.a), 1e-4) + 0.5, 0.0, 1.0); diffuseColor *= texelColor;',
    afterProject: '{ vec3 ip2 = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 t2 = cameraPosition - ip2; t2.y = 0.0; vNormal = normalize((viewMatrix * vec4(normalize(vec3(0.0, 0.9, 0.0) + normalize(t2 + vec3(1e-4, 0.0, 0.0))), 0.0)).xyz); }' });
  const im = new THREE.InstancedMesh(g, m, N), aa = new Float32Array(N), d = new THREE.Object3D(), ta = img.width / img.height, R = geRng(N * 7 + key.length);
  list.sort((p, q) => Math.hypot(q[0] - 7, q[2] + 1) - Math.hypot(p[0] - 7, p[2] + 1));
  list.forEach((c, i) => { d.position.set(c[0], c[1], c[2]); d.rotation.set(0, 0, 0); d.scale.setScalar(c[3]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); aa[i] = ta * (c[4] || 1);
    im.setColorAt(i, new THREE.Color().setScalar(c[5] || (0.78 + 0.22 * R())).multiply(new THREE.Color(0.96 + 0.06 * R(), 0.97 + 0.05 * R(), 0.92 + 0.06 * R()))); });
  g.setAttribute('aAsp', new THREE.InstancedBufferAttribute(aa, 1)); im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; im.name = 'geCards_' + key; im.userData.noEnv = true; scene.add(im); STATS.draws++; STATS.tris += N * 2; return im;
}
function geTrees() {
  const L = [], R = geRng(19), taken = [], free = (x, z, r) => { for (const t of taken) if (Math.hypot(t[0] - x, t[1] - z) < r) return false; taken.push([x, z]); return true; };
  const tree = (u, s, h, jit) => { const [x, z] = geP(u + (R() - 0.5) * (jit || 0), s + (R() - 0.5) * (jit || 0)); if ((GE.blk || []).some(b => x > b[0] - 1.5 && x < b[1] + 1.5 && z > b[2] - 1.5 && z < b[3] + 1.5)) return; if (!free(x, z, 2.6)) return; L.push([x, geGround(...geUS(x, z)) - 0.3, z, h * (0.85 + R() * 0.3)]); };
  // the far bank: a double row of big planes all along the quai Branly, open where Pont d'Iéna lands
  for (let u = -1400; u <= 1400; u += 9) { if (Math.abs(u - 112) < 22) continue; tree(u, -96, 21, 2); tree(u + 4.5, -108, 22, 2); }
  // the near bank: the avenue's rows, kept out of the middle of the view so the river shows
  for (let u = -1400; u <= 1400; u += 10) { if (u > -70 && u < 120) continue; tree(u, 89, 15, 1.5); if (u < -90 || u > 330) tree(u + 5, 96, 16, 1.5); }
  // the tower's gardens and the Champ de Mars beyond, the Trocadéro gardens, the hotel garden's chestnuts, the garden slope's scattered trees
  for (let k = 0; k < 110; k++) { const a = R() * TAU, r = 90 + R() * 210, x = Math.sin(a) * r, z = -612 - Math.cos(a) * r; if (Math.abs(x) < 70 && Math.abs(z + 612) < 70) continue; const [u, s] = geUS(x, z); if (s > -95) continue; tree(u, s, 18 + R() * 6, 0); }
  // the Trocadéro gardens: only between Chaillot's wings and the river (in front of the palace, clear of the wings), plus the slope towards the hotel
  for (let k = 0; k < 320; k++) { const x = 40 + R() * 520, z = -330 + R() * 330, [u, s] = geUS(x, z); if (s < 92 || (x < 60 && z > -70)) continue; if (Math.abs(u - 146) < 26 && s < 120) continue;
    const fx = (x - 441) * -0.663 + (z + 114) * -0.749, dW = Math.abs(Math.hypot(x - 361.4, z + 203.9) - 150); if (x > 170 && (fx < 45 || dW < 28)) continue; tree(u, s, 12 + R() * 8, 0); }
  // the 16th's avenues behind the hotel: plane trees down the streets between the blocks (every other street each way)
  for (let x = 40; x < 560; x += 132) for (let z = 50; z < 560; z += 9.5) { if (Math.hypot(x - 441, z + 114) < 210) continue; for (const o of [-3.5, 3.5]) { const xx = x - 6.5 + o; if (Math.hypot(xx, z) > 470) continue; const [u, s] = geUS(xx, z); tree(u, s, 9.5 + R() * 2, 0.5); } }
  for (let z = 50; z < 560; z += 116) for (let x = 40; x < 560; x += 9.5) { if (Math.hypot(x - 441, z + 114) < 210 || (x < 70 && z < 80)) continue; for (const o of [-3.5, 3.5]) { const zz = z - 6.5 + o; if (Math.hypot(x, zz) > 470) continue; const [u, s] = geUS(x, zz); tree(u, s, 9.5 + R() * 2, 0.5); } }
  for (const [x, z] of [[-41.5, -8], [-41.5, -17], [33, -10], [33, -24]]) { const [u, s] = geUS(x, z); tree(u, s, 17, 0); }
  for (let u = GE_ST.U0 + 5; u < GE_ST.U1; u += 12.5) { if (Math.abs(u - 18) < 5) continue; tree(u, 200.8, 12.5, 0.6); }
  for (let k = 0; k < 40; k++) { const u = -260 + R() * 220, s = 100 + R() * 70; if (u > -80 && u < 140) continue; tree(u, s, 12 + R() * 5, 0); }
  if (artHas('trees')) { const K = ['plane', 'linden', 'plane', 'chestnut', 'hornbeam', 'plane']; GE.trees = artCards('trees', L.map((q, i) => { const n = K[Math.floor(mulberry32(i * 13 + 5)() * 6)]; return { n, x: q[0], y: q[1], z: q[2], h: q[3], flip: i % 2 === 1, c: 0.82 }; }), { color: 0xd2d6be, eye: [7, -1], jit: 0.2 }); }   // Ollie's six trees (18_shared_art.js); it was one plane tree
  else GE.trees = geCardMesh(L, GEI.plane, 'plane', 0.42);
}
// ---------- the bands: Ollie's rooftop panoramas on the horizon (copied from the riad's grBand) ----------
const GE_BAND_FS = `uniform sampler2D tMap; uniform float uSoft; uniform float uFeather; uniform vec3 uK; uniform vec3 uHazeCol, uHazeSun, uSunDir; uniform float uHz; uniform float uLights; uniform float uFlip; varying vec2 vUv; varying vec3 vW;
uniform float uV0;
void main() { vec2 uv = vec2(uFlip > 0.5 ? 1.0 - fract(vUv.x) : vUv.x, mix(uV0, 1.0, vUv.y)); vec4 t = texture2D(tMap, uv); t.a *= uFeather > 0.0 ? smoothstep(0.0, uFeather, vUv.x) * (1.0 - smoothstep(1.0 - uFeather, 1.0, vUv.x)) : 1.0; if (t.a < 0.01) discard; vec3 c = pow(t.rgb, vec3(2.2)) * uK;
  vec3 V = normalize(vW - cameraPosition); vec3 hz = mix(uHazeCol, uHazeSun, pow(max(dot(normalize(V.xz), normalize(uSunDir.xz + vec2(1e-4))), 0.0), 4.0)); c = mix(c, hz, uHz * (0.6 + 0.4 * vUv.y));
  vec2 cell = floor(uv * vec2(300.0, 40.0)); float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453); vec2 f = fract(uv * vec2(300.0, 40.0)) - 0.5;
  vec2 fq2 = fwidth(uv * vec2(300.0, 40.0)) * uSoft; float dotL = mix(1.0 - smoothstep(0.12, 0.38, length(f)), 0.22, smoothstep(0.3, 0.8, max(fq2.x, fq2.y)));
  c += vec3(1.0, 0.66, 0.36) * step(0.93, h) * dotL * uLights * (1.0 - smoothstep(0.35, 0.8, vUv.y)) * t.a;
  gl_FragColor = vec4(c, t.a);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;
function geBand(img, R, b0, b1, y0, y1, rep, key, hz, fe, flip, v0) {
  if (!img) return null; const n = 96, P = [], Tq = [], I = [], dir = b => { const r = (b - GE.BEAR) * DEG; return [Math.sin(r), -Math.cos(r)]; };
  for (let i = 0; i <= n; i++) { const t = i / n, [dx, dz] = dir(lerp(b0, b1, t)); P.push(dx * R, y0, dz * R, dx * R, y1, dz * R); Tq.push(t * rep, 0, t * rep, 1); if (i < n) { const q = i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Tq, 2)); g.setIndex(I);
  const tex = kitImgTex(img, true); tex.wrapT = THREE.ClampToEdgeWrapping;
  const U = Object.assign({}, SHU, { tMap: { value: tex }, uFeather: { value: fe || 0 }, uK: { value: new THREE.Vector3(1, 1, 1) }, uHz: { value: hz }, uLights: { value: 0 }, uFlip: { value: flip ? 1 : 0 }, uV0: { value: v0 || 0 } });
  const m = new THREE.ShaderMaterial({ uniforms: U, extensions: { derivatives: true }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: GE_BAND_FS });
  m.name = 'geBand_' + key; const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -1; mesh.name = 'geBand_' + key; mesh.userData.noEnv = true; scene.add(mesh); STATS.draws++; return { mesh, U };
}
function geBands() {
  // eye level is y 1.4; Paris's far rooftops sit about at the horizon, the hills of Meudon and Saint-Cloud rise about a degree above it
  // vH: where the photo's horizon sits (0..1 of the full photo), v0: the part of the photo below that is cut off (its big foreground buildings)
  const band = (img, R, b0, b1, vH, deg, rep, key, hz, fe, flip, v0) => { v0 = v0 || 0; const H = R * Math.tan(deg * DEG), f = (vH - v0) / (1 - v0), y0 = 1.4 - H * f - R * 0.0015, y1 = y0 + H; return geBand(img, R, b0, b1, y0, y1, rep, key, hz, fe, flip, v0); };
  GE.bands = [band(GEI.skyMid, 1750, 80, 178, 0.63, 3.6, 1.4, 'mid', 0.1, 0.06, false, 0.4), band(GEI.skyGold, 2100, 160, 222, 0.70, 3.3, 0.9, 'gold', 0.12, 0.08, false, 0.45),
    band(GEI.skyFar, 6000, 196, 312, 0.62, 3.1, 1.3, 'far', 0.26, 0.06, false, 0.5), band(GEI.skyMid, 1600, 214, 300, 0.63, 3.6, 0.9, 'mid2', 0.12, 0.06, true, 0.4)].filter(Boolean);
  GE.bands[2] && (GE.bands[2].mesh.renderOrder = -2);
}
// ---------- the Seine's water: dark green-grey, the evening sky in it, the sun's path, and at night the lit tower and the lamps shimmering ----------
function geWaterMat() {
  GE.waterU = { uLights: { value: 0 } }; GE.goldW = GE.goldW || { value: 0 };
  const m = new THREE.MeshStandardMaterial({ color: col(0x050706), roughness: 0.4, metalness: 0, envMapIntensity: 0.0 }); m.name = 'geWater'; m.dithering = true; m.userData.tile = 1; m.userData.cast = false; m.extensions = { derivatives: true };
  patchStd(m, { key: 'gewater', noWet: true, fragPars: GLSL_NYE + 'uniform samplerCube tGeSky; uniform vec3 uGeAmb; uniform float uSoft; uniform float uTimeX; uniform float uGoldW; uniform float uLightsW;\nfloat wN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = fract(sin(dot(i, vec2(12.9898, 78.233))) * 43758.5453), b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(12.9898, 78.233))) * 43758.5453), c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(12.9898, 78.233))) * 43758.5453), d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(12.9898, 78.233))) * 43758.5453); return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }\n',
    extraUniforms: { tGeSky: SHU.tSkyC, uGeAmb: SHU.uAmbCol, uSoft: SHU.uSoft, uTimeX: SHU.uTime, uGoldW: GE.goldW, uLightsW: GE.waterU.uLights, tNye: SHU.tNye, uNyeK: SHU.uNyeK, uNyeM: SHU.uNyeM },
    afterEmissive: `{ vec3 P = vWPos, V = normalize(P - cameraPosition); float tw = uTimeX; vec2 q = P.xz; float dist = length(P - cameraPosition), fw = clamp(dist * uSoft / 700.0, 0.0, 1.0);
      // the river's own frame: long swells along it, small wind ripples that fade with distance
      vec2 us = vec2(0.9886 * q.x - 0.1503 * (q.y + 251.05), 0.1503 * q.x + 0.9886 * (q.y + 251.05));
      vec2 g = vec2(wN(us * vec2(0.05, 0.11) + tw * vec2(0.05, 0.02)) - 0.5, wN(us * vec2(0.06, 0.13) + tw * vec2(-0.03, 0.05) + 7.0) - 0.5) * 0.05 + vec2(wN(us * vec2(0.35, 0.6) + vec2(tw * 0.5, 0.0)) - 0.5, wN(us * vec2(0.4, 0.7) - vec2(0.0, tw * 0.6) + 3.0) - 0.5) * 0.09 * (1.0 - 0.75 * fw);
      vec3 Nw = normalize(vec3(g.x, 1.0, g.y)), Rr = reflect(V, Nw); Rr.y = abs(Rr.y) + 0.01; Rr = normalize(Rr); float cs = max(dot(-V, Nw), 0.0), fr = 0.04 + 0.96 * pow(1.0 - cs, 5.0); fr = min(1.0, fr * 1.55);
      vec3 sky = textureCube(tGeSky, Rr).rgb, Lt = uGeAmb * 0.85 + uSunCol * 0.13;
      // the far bank upside down: the quai's stone, the row of planes above it, the tower over them
      { float den = 0.1503 * Rr.x + 0.9886 * Rr.z, tb = (-90.0 - us.y) / min(den, -1e-4), hb = tb * Rr.y, ub = us.x + tb * (0.9886 * Rr.x - 0.1503 * Rr.z), top = 24.0 + 5.0 * wN(vec2(ub * 0.13, 1.0)) + 2.0 * wN(vec2(ub * 0.5, 4.0)); float on = step(0.0, tb);
        if (Rr.z < -0.02) { vec3 H3 = P + Rr * ((-612.0 - P.z) / Rr.z); float hy = H3.y + 36.5, twd = max(2.5, 62.0 - 0.205 * hy); float tow = step(-2.0, hy) * step(hy, 300.0) * (1.0 - smoothstep(twd * 0.6, twd, abs(H3.x)));
          sky = mix(sky, vec3(0.13, 0.085, 0.055) * Lt, tow * 0.55); totalEmissiveRadiance += vec3(1.0, 0.56, 0.2) * tow * uGoldW * 0.9 * (0.6 + 0.4 * wN(vec2(H3.x * 0.3, hy * 0.08 - tw * 2.0))) * (1.0 - 0.6 * on * step(hb, top)); }
        sky = mix(sky, vec3(0.13, 0.17, 0.055) * Lt * (0.6 + 0.6 * wN(vec2(ub * 0.2, hb * 0.3))), on * (1.0 - smoothstep(top - 5.0, top + 4.0, hb))); sky = mix(sky, vec3(0.42, 0.35, 0.25) * Lt, on * (1.0 - smoothstep(5.0, 8.0, hb))); if (uNyeK > 0.0) totalEmissiveRadiance += nyeRefl(Rr, 0.09, 1.5) * (0.12 + fr) * (1.0 - 0.8 * on * step(hb, top)); }
      totalEmissiveRadiance += sky * fr + vec3(0.05, 0.075, 0.05) * Lt * (1.0 - fr) + uSunCol * pow(max(dot(Rr, normalize(uSunDir)), 0.0), 380.0) * 3.0 * smoothstep(-0.02, 0.05, uSunDir.y); }` });
  GE.waterM = m; return m;
}
// ---------- the tower itself, from the shared engine module ----------
function geTower() { const T = GE.TWR; GE.eif = eiffelTower({ x: T.x, y: T.y, z: T.z, ry: T.ry, haze: 0.42 }); }
function geOutside() { GE.pots = []; GE.wl = []; geTerrace(); geZone('geTer'); { const B = new Builder(); geGarden(B); geOut(B); } geStreet(); geRiver(); geTerrain(); geCity(); geFarBlocks(); geChaillot(); geLandmarks(); geTrees(); geBands(); geTower(); geParterre(); geOutFlush(); geTrimCity(); }
