// ===================== 89 LA SUITE GUSTAVE EIFFEL: OUTSIDE (the terrace, the hotel's façades, the garden, the Seine and its bridges, the city, the bands, the tower) =====================
// The river frame: the Seine runs at bearing 74/254 here, its centre line z = -251.05 - 0.1524 x. (u, s): u along the river (+u downstream,
// towards +x, Pont d'Iéna at u 146), s across it (+s towards the hotel; the banks at s = +-62; the hotel at s 248, the tower at s -357, u 54).
const GER = { tx: 0.9886, tz: -0.1503, nx: 0.1503, nz: 0.9886, cz: -251.05, BANK: 62 };
const geUS = (x, z) => [x * GER.tx + (z - GER.cz) * GER.tz, x * GER.nx + (z - GER.cz) * GER.nz];
const geP = (u, s) => [u * GER.tx + s * GER.nx, GER.cz + u * GER.tz + s * GER.nz];
// the ground: the avenue along the near bank, a garden slope up to the street, the hotel's garden, the Trocadéro hill to the west
function geGround(u, s) {
  if (s >= 0) { let y = s < 88 ? GE.QY + 0.1 : s < 175 ? lerp(GE.QY + 0.1, -31, sstep(88, 175, s)) : s < 188 ? -31 : s < 248 ? -27.2 : lerp(-26, -21, sstep(248, 600, s));
    const [x, z] = geP(u, s); y += 17 * Math.exp(-(Math.pow(x - 441, 2) + Math.pow(z + 114, 2)) / (2 * 190 * 190)) * sstep(95, 160, s); return y; }
  return lerp(GE.QY + 0.1, -36.6, sstep(-100, -140, s)); }
// ---------- outside materials and cut-outs ----------
function geMatsO() {
  const nw = { noWet: true, key: 'geo' }, S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.85 : r, metalness: 0, tile: 1, envMapIntensity: 0.05 }, x || {}), nw);
  const TM = (n, t, tile, x, fb) => kitTM(n, t, Object.assign({ tile, envMapIntensity: 0.05 }, x || {}), { noWet: true, key: 'geot' }, fb);
  TM('geTeak', 'geTeakT', 1.4, { envMapIntensity: 0.15 }, 0x9a6a3e); TM('geTeakF', 'geTeakT', 0.9, { envMapIntensity: 0.2, color: 0xe8d0b0 }, 0xa8784a);
  TM('geLimeF', 'geLimeT', 1.8, { color: 0xfff4e6 }, 0xd8ccb4); TM('geZinc', 'geZincT', 2.2, { color: 0xe4ecf2, roughness: 0.6, metalness: 0.25 }, 0x8a949c);
  TM('geQuai', 'geQuaiT', 6.5, { color: 0xa8a090 }, 0xa89c84); TM('geAsph', 'geAsphT', 5, { color: 0xc8c8c8 }, 0x4a4a4c); TM('geCob', 'geCobT', 2.4, { color: 0xe8e0d4 }, 0x9a9284);
  TM('geLawn', 'geLawnT', 3.5, { color: 0xc4d8a0 }, 0x5a7a3a); S('geGravel', 0xc8bca4, 0.95); S('geHedge', 0x3e5a2e, 0.85); S('geIronS', 0x1e1d1c, 0.45, { metalness: 0.4 });
  S('geBronze', 0x5a4632, 0.4, { metalness: 0.7 }); S('geZincP', 0x9aa3a8, 0.45, { metalness: 0.55, envMapIntensity: 0.3 }); S('geGlassR', 0xd8e6e2, 0.03, { transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 1.0 }); S('geSoil', 0x3a2c22, 0.95); S('geWinDark', 0x1c2228, 0.12, { envMapIntensity: 0.4 });
  S('geMacF', 0xf4ead6, 0.7); S('geCarB', 0x1a1c20, 0.3, { metalness: 0.4 }); S('geCarW', 0xd8d8d6, 0.35, { metalness: 0.3 }); S('geLampG', 0xfff2d8, 0.4, { emissive: col(0xffcf8a), emissiveIntensity: 0, cast: false });
  S('geTerrL', 0xfff2d8, 0.4, { emissive: col(0xffc070), emissiveIntensity: 0, cast: false, transparent: true, opacity: 0.85 });
  // façade strips: one tile is three bays and one storey (7.2 x 3.4 m; geFacade writes the UVs). After dusk some windows light up
  // (warm, a few cooler), picked per bay and storey from the façade's own position, so neighbours differ.
  GE.winU = { value: 0 };
  const WIN = (r0) => { const rects = r0.map(v => v.toFixed(3)); return `{ vec2 q = vUv; vec2 c = floor(q * vec2(3.0, 1.0)); vec2 f = fract(q * vec2(3.0, 1.0)); float h = fract(sin(dot(c + floor(vWPos.xz / 23.0) * 7.13, vec2(12.9898, 78.233))) * 43758.5453);
    float m = step(${rects[0]}, f.x) * step(f.x, ${rects[1]}) * step(${rects[2]}, f.y) * step(f.y, ${rects[3]}); float on = step(0.58, h) * m * uWin;
    totalEmissiveRadiance += mix(vec3(1.0, 0.55, 0.24), vec3(0.75, 0.72, 0.66), step(0.92, h)) * on * 0.22 * (0.6 + 0.8 * fract(h * 7.0)); }`; };
  for (const [n, t, r, fb] of [['geHF', 'geHFT', [0.3, 0.7, 0.27, 0.76], 0xd8c8a8], ['geHB', 'geHBT', [0.3, 0.7, 0.27, 0.76], 0xd8c8a8], ['geDecoF', 'geDecoT', [0.15, 0.85, 0.2, 0.8], 0xd8ccb0], ['geGrd', 'geGrT', [0.0, 0.0, 0.0, 0.0], 0xc8b898]]) {
    const T = TEX[t]; const o = { tile: 1, envMapIntensity: 0.05 }; if (T) Object.assign(o, { map: T.map, normalMap: T.normal, roughnessMap: T.rough, roughness: 1 }); else o.color = fb;
    stdMat(n, o, { noWet: true, key: 'gefac' + n, fragPars: 'uniform float uWin;\n', extraUniforms: { uWin: GE.winU }, afterEmissive: WIN(r) }); }
  // cut-outs (alpha-to-coverage, so the ironwork and leaves keep a clean edge in the headset)
  const CUT = (n, k, o, opt) => { const im = GEI[k]; if (!im) return null; const t = kitImgTex(im, !!(o && o.rep)); if (o && o.rep) t.wrapS = THREE.RepeatWrapping;
    const m = new THREE.MeshStandardMaterial(Object.assign({ map: t, alphaTest: 0.5, roughness: 0.75, metalness: 0, envMapIntensity: 0.1, side: THREE.DoubleSide }, o && o.m || {})); m.name = n; m.dithering = true; m.userData.tile = 1; m.userData.cast = !!(o && o.cast);
    patchStd(m, Object.assign({ noWet: true, key: 'gec' + n, a2c: true }, opt || {})); MATS[n] = m; return m; };
  CUT('geIronC', 'iron', { rep: true, m: { color: col(0x9a9a9a), roughness: 0.45, metalness: 0.35 }, cast: true }); CUT('geBalC', 'balus', { rep: true, cast: true }); CUT('geMansC', 'mansard', { rep: true });
  CUT('geBoxC', 'boxball', { cast: true }); CUT('gePlantC', 'planter', { cast: true }); CUT('geHyd', 'hydW', {}); CUT('geOliveC', 'olive', { cast: true });
  CUT('geBoatC', 'bateau', { m: { emissive: col(0xffd8a0), emissiveIntensity: 0 } });
  if (MATS.geBoatC) MATS.geBoatC.emissiveMap = MATS.geBoatC.map;
}
// ---------- façade helpers ----------
// a vertical quad from (x0, z0) to (x1, z1), y0..y1, facing the right of travel; u runs along it in tiles of tw metres (offset uo), v from 0 to vr
function geQuad(B, x0, z0, x1, z1, y0, y1, mat, tw, uo, vr, v0) { const L = Math.hypot(x1 - x0, z1 - z0), u1 = (uo || 0) + L / tw, va = v0 || 0, vb = va + (vr === undefined ? 1 : vr);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y0, z0, x1, y0, z1, x1, y1, z1, x0, y1, z0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([uo || 0, va, u1, va, u1, vb, uo || 0, vb], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); B.add(g, mat, null); return g; }
// a Haussmann front: ground floor, the balcony storeys (2nd and 5th), plain storeys, a cornice, then the mansard and chimneys.
// p0 -> p1 with the street on the right of travel; yg = the pavement; nf = storeys above the ground floor
function geFacade(B, x0, z0, x1, z1, yg, nf, o) { o = o || {}; const M = MATS, L = Math.hypot(x1 - x0, z1 - z0), tx = (x1 - x0) / L, tz = (z1 - z0) / L, nx = -tz, nz = tx, uo = o.uo || 0;
  const GH = 4.4, SH = 3.4; geQuad(B, x0, z0, x1, z1, yg, yg + GH, o.deco ? M.geDecoF : M.geGrd, 6.6, uo);
  for (let k = 0; k < nf; k++) { const y = yg + GH + k * SH, m = o.deco ? M.geDecoF : (k === 0 || k === 3) ? M.geHB : M.geHF; geQuad(B, x0, z0, x1, z1, y, y + SH, m, 7.2, uo + k * 0.37); }
  const yc = yg + GH + nf * SH;
  const cb = boxG(L, 0.45, 0.5); B.add(cb, M.geLimeF, (() => { const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(tx, 0, tz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(nx, 0, nz)); m.setPosition((x0 + x1) / 2 + nx * 0.15, yc + 0.22, (z0 + z1) / 2 + nz * 0.15); return m; })());
  if (o.mansard !== false) { // the mansard: a steep slope with dormers (Ollie's cut-out without its chimneys) over a zinc backing, a low zinc top
    const ins = 1.1, mh = 3.4, a0 = [x0 + nx * 0.0, yc + 0.45, z0 + nz * 0.0], b0 = [x1, yc + 0.45, z1], a1 = [x0 - nx * ins, yc + 0.45 + mh, z0 - nz * ins], b1 = [x1 - nx * ins, yc + 0.45 + mh, z1 - nz * ins];
    const g = new THREE.BufferGeometry(), ur = L / 7.2; g.setAttribute('position', new THREE.Float32BufferAttribute([...a0, ...b0, ...b1, ...a1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([uo, 0.146, uo + ur, 0.146, uo + ur, 0.64, uo, 0.64], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
    if (M.geMansC) B.add(g, M.geMansC, null); const g2 = g.clone(); const p = g2.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) - nx * 0.12, p.getY(i), p.getZ(i) - nz * 0.12); B.add(g2, M.geZinc, null); }
  return yc; }
// a city block: a footprint (x0..x1, z0..z1, axis-aligned in the river frame is not needed: world-aligned here), fronts on the listed sides,
// a zinc roof with chimney stacks. sides: string of 'n' (+z), 's' (-z), 'e' (-x), 'w' (+x)
function geBlock(B, x0, x1, z0, z1, yg, nf, sides, seed, o) { o = o || {}; const R = geRng(seed), M = MATS, tops = [];
  const F = (ax0, az0, ax1, az1) => tops.push(geFacade(B, ax0, az0, ax1, az1, yg, nf, { uo: R() * 3, deco: o.deco, mansard: o.mansard }));
  if (sides.includes('s')) F(x1, z0, x0, z0); if (sides.includes('n')) F(x0, z1, x1, z1); if (sides.includes('e')) F(x0, z0, x0, z1); if (sides.includes('w')) F(x1, z1, x1, z0);
  const yc = yg + 4.4 + nf * 3.4 + 0.45, ins = o.mansard === false ? 0 : 1.1, yt = yc + (o.mansard === false ? 0.3 : 3.4);
  // the plain walls (party walls, backs) in limestone, the roof deck in zinc
  geBox(x0 + 0.02, x1 - 0.02, yg, yc, z0 + 0.02, z1 - 0.02, M.geLimeF, B); geBox(x0 + ins, x1 - ins, yc, yt, z0 + ins, z1 - ins, M.geZinc, B);
  const nch = Math.max(2, Math.round((x1 - x0) * (z1 - z0) / (o.far ? 420 : 160))); for (let k = 0; k < nch; k++) { const cx = lerp(x0 + 2, x1 - 2, R()), cz = lerp(z0 + 2, z1 - 2, R()), w = 1.2 + R() * 2.2, d = 0.5 + R() * 0.3, h = 1.2 + R() * 1.4;
    geBox(cx - w / 2, cx + w / 2, yt - 0.2, yt + h, cz - d / 2, cz + d / 2, M.geLimeF, B); const np = o.far ? 0 : Math.round(w / 0.36); for (let j = 0; j < np; j++) GE.pots.push([cx - w / 2 + 0.16 + j * (w - 0.32) / Math.max(1, np - 1), yt + h, cz]); }
  if (o.col !== false) colRect((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, 'block'); return yt; }
// ---------- the terrace: teak deck, a stone kerb and Art Deco iron railing, the façades round it, planters, furniture, lanterns ----------
function geTerrace() {
  const B = SB, M = MATS, T = GE.TER, ty = GE.TY, H = GE.H;
  geFloor(T.x0, T.x1, T.z0, T.zS, M.geTeakF, ty); geFloor(T.xW, T.x1, T.zS, T.z1, M.geTeakF, ty);
  geBox(T.x0 - 0.2, T.x1 + 0.2, -0.65, ty - 0.002, T.z0 - 0.2, T.zS, M.geSlab); geBox(T.xW, T.x1 + 0.2, -0.65, ty - 0.002, T.zS, T.z1 + 0.2, M.geSlab);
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
  rail('z', T.z0 - 0.02, T.x0, 5.85); glass('z', T.z0 - 0.02, 5.85, T.x1 + 0.0); glass('x', T.x1 + 0.02, T.z0 + 0.06, T.z1);
  // screen walls at the two ends of the terrace (the neighbours' side), limestone with a coping and a box hedge planter
  geBox(T.x0 - 0.22, T.x0, ty, 1.9, T.z0 + 0.18, -GE.WT, M.geLimeF); geBox(T.x0 - 0.26, T.x0 + 0.04, 1.9, 1.96, T.z0 + 0.14, -GE.WT, M.geLimeF);
  geBox(T.xW, T.x1 - 0.16, ty, 1.9, T.z1, T.z1 + 0.22, M.geLimeF); geBox(T.xW, T.x1 - 0.12, 1.9, 1.96, T.z1 - 0.04, T.z1 + 0.26, M.geLimeF);
  // our floor's outside: a plinth, stone surrounds to the French doors, the cornice and the 7th floor's balustrade above, its zinc mansard set back
  const fz = -GE.WT, fx = GE.L.x1 + GE.WT;
  geBox(GE.B.x0 - 0.2, fx, ty, 0.1, fz - 0.03, fz, M.geLimeF); geBox(fx, fx + 0.03, ty, 0.1, fz, 4.4, M.geLimeF);
  for (const d of GE.doorsS.concat([GE.winB])) { geBox(d[0] - 0.16, d[0], 0, GE.DH + 0.16, fz - 0.06, fz, M.geLimeF); geBox(d[1], d[1] + 0.16, 0, GE.DH + 0.16, fz - 0.06, fz, M.geLimeF); geBox(d[0] - 0.22, d[1] + 0.22, GE.DH, GE.DH + 0.24, fz - 0.08, fz, M.geLimeF); }
  { const d = GE.doorW; geBox(fx, fx + 0.06, 0, GE.DH + 0.16, d[0] - 0.16, d[0], M.geLimeF); geBox(fx, fx + 0.06, 0, GE.DH + 0.16, d[1], d[1] + 0.16, M.geLimeF); geBox(fx, fx + 0.08, GE.DH, GE.DH + 0.24, d[0] - 0.22, d[1] + 0.22, M.geLimeF); }
  geBox(-40, fx + 0.3, H + 0.02, H + 0.5, fz - 0.32, fz + 0.3, M.geLimeF); geBox(fx - 0.3, fx + 0.32, H + 0.02, H + 0.5, fz - 0.32, 40, M.geLimeF);
  geBox(-40, fx + 0.22, H + 0.5, H + 0.6, fz - 0.26, 2.2, M.geSlab);
  if (M.geBalC) { const by0 = H + 0.6, by1 = H + 1.45, ym = (by0 + by1) / 2; for (let k = 0; k * 1.3 < 46; k++) { const x = fx - 0.65 - k * 1.3; B.add(planeUV(1.3, by1 - by0, [0, 0.133, 1, 0.809]), M.geBalC, mtx(x, ym, fz - 0.15)); }
    for (let k = 0; k * 1.3 < 40; k++) { const z = fz + 0.5 + k * 1.3; B.add(planeUV(1.3, by1 - by0, [0, 0.133, 1, 0.809]), M.geBalC, mtx(fx + 0.15, ym, z, 0, PI / 2, 0)); } }
  geBox(-40, fx + 0.22, H + 1.45, H + 1.55, fz - 0.26, fz - 0.04, M.geLimeF); geBox(fx - 0.04, fx + 0.22, H + 1.45, H + 1.55, fz - 0.26, 40, M.geLimeF);
  // the 7th floor: a mansard in zinc with dormers, set back over our living room
  { const y0 = H + 0.6, z7 = 1.6, x7 = fx - 2.1; geQuad(B, x7, z7, -40, z7, y0, y0 + 3.6, M.geMansC || M.geZinc, 7.2, 0, 0.494, 0.146); geQuad(B, x7, 40, x7, z7, y0, y0 + 3.6, M.geMansC || M.geZinc, 7.2, 0.3, 0.494, 0.146);
    geBox(-40, x7 - 0.1, y0, y0 + 3.5, z7 + 0.1, 40, M.geZinc); geBox(-40, x7 + 0.5, y0 + 3.6, y0 + 3.8, z7 - 0.4, 40, M.geZinc); }
  // our floor continues east past the bedroom: plain stone with French windows (dark glass, stone surrounds)
  { geBox(-40, GE.B.x0 - 0.2, 0, H, fz, 0, M.geLimeF); for (let x = GE.B.x0 - 1.6; x > -40; x -= 2.9) { geBox(x - 0.62, x + 0.62, 0.02, GE.DH - 0.05, fz - 0.005, fz + 0.02, M.geWinDark); geBox(x - 0.75, x + 0.75, GE.DH - 0.05, GE.DH + 0.15, fz - 0.07, fz, M.geLimeF); for (const s of [-1, 1]) geBox(x + s * 0.69 - 0.07, x + s * 0.69 + 0.07, 0, GE.DH, fz - 0.05, fz, M.geLimeF); } }
  // the bedroom's balconette
  { const d = GE.winB, w = d[1] - d[0] + 0.1; if (M.geIronC) B.add(planeUV(w, 0.72, [0.002, 0.134, 0.994, 0.841]), M.geIronC, mtx((d[0] + d[1]) / 2, 0.42, fz - 0.16)); geBox(d[0] - 0.08, d[1] + 0.08, 0.78, 0.81, fz - 0.19, fz - 0.13, M.geIronS); geBox(d[0] - 0.1, d[1] + 0.1, -0.06, 0.04, fz - 0.24, fz, M.geLimeF); }
  // the hotel below the terrace: the palace's stone fronts down to the street (south and west)
  { const yb = GE.GY; geFacadeStack(B, T.x1 + 0.2, T.z0 - 0.2, -40, T.z0 - 0.2, yb, -0.65); geFacadeStack(B, T.x1 + 0.2, 40, T.x1 + 0.2, T.z0 - 0.2, yb, -0.65);
    geBox(-40, T.x1 + 0.2, yb, -0.66, T.z0 - 0.19, 40, M.geLimeF); geBox(-40.5, T.x1 + 0.45, -1.1, -0.65, T.z0 - 0.45, T.z0, M.geLimeF); geBox(T.x1 + 0.2, T.x1 + 0.45, -1.1, -0.65, T.z0, 40, M.geLimeF); }
  // planters: zinc boxes with box balls at the corners, hydrangeas along the south kerb, an olive tree in the inside corner
  const zincBox = (x, z, w, d, h) => { geBox(x - w / 2, x + w / 2, ty, ty + h, z - d / 2, z + d / 2, M.geZincP); geBox(x - w / 2 - 0.02, x + w / 2 + 0.02, ty + h - 0.04, ty + h, z - d / 2 - 0.02, z + d / 2 + 0.02, M.geZincP); geBox(x - w / 2 + 0.03, x + w / 2 - 0.03, ty + h - 0.06, ty + h - 0.03, z - d / 2 + 0.03, z + d / 2 - 0.03, M.geSoil); colRect(x, z, w / 2 + 0.03, d / 2 + 0.03, 0, 'planter'); };
  const cards = (x, y, z, w, h, m, rect, n) => { if (!m) return; for (let k = 0; k < (n || 3); k++) { const g = planeUV(w, h, rect); g.translate(0, h / 2, 0); B.add(g, m, mtx(x, y, z, 0, k * PI / (n || 3) + 0.3, 0)); } };
  for (const [x, z] of [[8.25, 3.95], [-0.25, -0.95], [6.42, 0.15]]) { zincBox(x, z, 0.5, 0.5, 0.5); cards(x, ty + 0.44, z, 0.62, 0.62, M.geBoxC, [0.133, 0.42, 0.841, 0.99], 3); }
  for (const x of [0.6, 2.75]) { zincBox(x, -2.7, 1.2, 0.36, 0.42); cards(x, ty + 0.34, -2.7, 1.3, 0.62, M.gePlantC, [0, 0.4, 1, 0.78], 2); }
  { const x = 6.45, z = -0.86; zincBox(x, z, 0.62, 0.62, 0.62); geLeg(B, MATS.geBronze, [x, ty + 0.56, z], [x + 0.05, ty + 1.3, z - 0.03], 0.05, 0.035, 8); cards(x + 0.02, ty + 0.95, z, 1.5, 1.6, M.geOliveC, [0, 0.25, 1, 1], 4); }
  // the table for two at the corner: a round teak top on a bronze pedestal, champagne, macarons and a hurricane lantern
  { const [sx, sz] = GE.seatT, x = sx, z = sz - 0.83, R = 0.43; geCyl(x, z, ty + 0.72, ty + 0.745, R, R, M.geTeak, 40); geCyl(x, z, ty + 0.7, ty + 0.72, R - 0.02, R - 0.02, M.geBronze, 40, true);
    geLeg(B, M.geBronze, [x, ty, z], [x, ty + 0.7, z], 0.05, 0.035, 12); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; geLeg(B, M.geBronze, [x, ty + 0.12, z], [x + Math.cos(a) * 0.32, ty + 0.01, z + Math.sin(a) * 0.32], 0.025, 0.02, 6); }
    const yt = ty + 0.745; geTerrTable(B, x, yt, z); colCirc(x, z, R + 0.02, 'table');
    // the champagne bucket on its stand beside the table
    { const bx = 6.45, bz = -1.62; geLeg(B, M.geSilver, [bx, ty, bz], [bx, ty + 0.62, bz], 0.012, 0.012, 6); geCyl(bx, bz, ty, ty + 0.012, 0.16, 0.16, M.geSilver, 20);
      B.add(latheG([[0, 0], [0.09, 0], [0.11, 0.02], [0.12, 0.2], [0.13, 0.22], [0.125, 0.23], [0.11, 0.22], [0.1, 0.03], [0, 0.03]], 24), M.geSilver, mtx(bx, ty + 0.62, bz));
      B.add(latheG([[0, 0], [0.04, 0], [0.042, 0.2], [0.03, 0.26], [0.014, 0.3], [0.014, 0.34], [0, 0.34]], 14), M.geBottle, mtx(bx, ty + 0.68, bz, 0.25, 0, 0)); B.add(cylG(0.018, 0.018, 0.05, 10), M.geGold, mtx(bx, ty + 0.98, bz + 0.08, 0.25, 0, 0)); colCirc(bx, bz, 0.17, 'bucket'); } }
  // the second chair, turned to the view
  geTeakChair(B, GE.seatT[0], GE.seatT[1], PI); geTeakChair(B, 6.5, -2.28, PI + 1.3);
  // two loungers on the west run facing the sunset over Chaillot, a side table between them
  for (const z of [2.45, 3.55]) geLounger(B, 6.45, z); { const x = 6.62, z = 3.0; geCyl(x, z, ty + 0.42, ty + 0.45, 0.2, 0.2, M.geTeak, 24); geLeg(B, M.geBronze, [x, ty, z], [x, ty + 0.42, z], 0.03, 0.025, 8); geCyl(x, z, ty, ty + 0.01, 0.15, 0.15, M.geBronze, 16);
    geGlass(B, x + 0.05, ty + 0.45, z - 0.04, 0xf0b0a0); colCirc(x, z, 0.21, 'table'); }
  // wall lanterns either side of the west door and by the corner; the terrace light
  for (const [x, y, z, ry] of [[fx + 0.08, 2.35, GE.doorW[0] - 0.35, PI / 2], [fx + 0.08, 2.35, GE.doorW[1] + 0.35, PI / 2], [GE.doorsS[1][1] + 0.3, 2.35, fz - 0.08, PI]]) geWallLantern(B, x, y, z, ry);
  PL.geTerr = [7.2, 2.2, -1.0];
}
// the hotel's lower fronts: ground floor and five storeys of the palace, up to the terrace's kerb
function geFacadeStack(B, x0, z0, x1, z1, yb, ytop) { const M = MATS, h = ytop - yb, GH = 5.2, n = 5, SH = (h - GH) / n;
  geQuad(B, x0, z0, x1, z1, yb, yb + GH, M.geGrd, 6.6, 0.2); for (let k = 0; k < n; k++) geQuad(B, x0, z0, x1, z1, yb + GH + k * SH, yb + GH + (k + 1) * SH, k === 0 || k === 3 ? M.geHB : M.geHF, 7.2 * SH / 3.4, k * 0.3); }
// what's on the table: two coupes of champagne, a plate of macarons, a hurricane lantern with a candle, folded napkins
function geTerrTable(B, x, y, z) { const M = MATS;
  geGlass(B, x - 0.14, y, z + 0.22, 0xf0d890); geGlass(B, x + 0.18, y, z + 0.14, 0xf0d890);
  B.add(cylG(0.13, 0.12, 0.012, 32), M.gePorc, mtx(x - 0.02, y + 0.006, z - 0.08)); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU, r = k === 6 ? 0 : 0.07; geMacaron(B, x - 0.02 + Math.cos(a) * r, y + 0.012, z - 0.08 + Math.sin(a) * r, [M.geMacP, M.geMacG, M.geMacY][k % 3]); }
  B.add(latheG([[0, 0], [0.06, 0], [0.065, 0.01], [0.075, 0.08], [0.07, 0.18], [0.06, 0.24], [0.062, 0.26], [0, 0.26]], 20), M.geGlass, mtx(x + 0.05, y, z - 0.25)); B.add(cylG(0.03, 0.03, 0.09, 12), M.geWax, mtx(x + 0.05, y + 0.045, z - 0.25));
  B.add(new THREE.ConeGeometry(0.008, 0.026, 8), M.geFlame, mtx(x + 0.05, y + 0.105, z - 0.25)); halo(x + 0.05, y + 0.11, z - 0.25, 0.26, [1, 0.72, 0.4], 1); PL.geCandle = [x + 0.05, y + 0.2, z - 0.25];
  B.add(boxG(0.16, 0.012, 0.11), M.geLinenW, mtx(x - 0.25, y + 0.006, z - 0.05, 0, 0.4, 0)); }
// a macaron: a flat-bottomed shell with its ruffled foot, the filling, a domed top shell
const GE_MAC = [[0, 0], [0.017, 0], [0.019, 0.002], [0.0195, 0.005], [0.018, 0.0065], [0.0172, 0.0068], [0.0172, 0.0098], [0.018, 0.0102], [0.0195, 0.0118], [0.019, 0.0145], [0.015, 0.018], [0.008, 0.0198], [0, 0.0202]];
function geMacaron(B, x, y, z, m) { B.add(latheG(GE_MAC, 14), m, mtx(x, y, z)); B.add(cylG(0.0175, 0.0175, 0.003, 14), MATS.geMacF || m, mtx(x, y + 0.0083, z)); }
// a coupe of champagne (or a glass of rosé)
function geGlass(B, x, y, z, c) { const M = MATS; B.add(latheG([[0, 0], [0.035, 0], [0.036, 0.004], [0.006, 0.01], [0.005, 0.1], [0.012, 0.11], [0.05, 0.125], [0.055, 0.14], [0.05, 0.142], [0.01, 0.115], [0, 0.114]], 16), M.geGlass, mtx(x, y, z));
  const m = stdMat('geDrink' + c.toString(16), { color: c, roughness: 0.08, transparent: true, opacity: 0.6, depthWrite: false, cast: false, tile: 1 }, { noWet: true, key: 'gep' }); B.add(cylG(0.045, 0.012, 0.022, 16), m, mtx(x, y + 0.126, z)); }
// a teak armchair with canvas cushions; faces local +z. (x, z) is the seat's centre on the floor
function geTeakChair(B, x, z, ry) { const M = MATS, P = kitP(B, x, GE.TY, z, ry);
  for (const [lx, lz] of [[-0.27, 0.25], [0.27, 0.25], [-0.27, -0.25], [0.27, -0.25]]) P(boxG(0.045, 0.6, 0.045), M.geTeak, lx, 0.3, lz);
  P(boxG(0.6, 0.05, 0.58), M.geTeak, 0, 0.36, 0); for (const s of [-1, 1]) { P(boxG(0.06, 0.03, 0.62), M.geTeak, s * 0.29, 0.64, 0.01); P(boxG(0.04, 0.26, 0.04), M.geTeak, s * 0.28, 0.5, 0.26); }
  for (let k = 0; k < 5; k++) P(boxG(0.52, 0.06, 0.022), M.geTeak, 0, 0.48 + k * 0.1, -0.29, -0.16, 0, 0);
  P(geRB(0.54, 0.08, 0.52, 0.03, 3), M.geCanvas, 0, 0.42, 0.02); P(geRB(0.5, 0.36, 0.08, 0.035, 3), M.geCanvas, 0, 0.67, -0.23, -0.18, 0, 0);
  aoBlob(x, z, 0.36, 0.34, 0.4, ry); colCirc(x, z, 0.33, 'chair'); }
// a teak lounger along +x (the head end at x), the back raised, a canvas mattress
function geLounger(B, x, z) { const M = MATS, P = kitP(B, x, GE.TY, z, PI / 2), L = 1.95;
  for (const s of [-1, 1]) P(boxG(0.05, 0.08, L), M.geTeak, s * 0.33, 0.28, L / 2);
  for (const [lz] of [[0.12], [L - 0.12]]) for (const s of [-1, 1]) P(boxG(0.05, 0.26, 0.05), M.geTeak, s * 0.33, 0.13, lz);
  P(boxG(0.66, 0.03, L - 0.5), M.geTeak, 0, 0.31, 0.5 + (L - 0.5) / 2); P(geRB(0.62, 0.07, L - 0.62, 0.03, 3), M.geCanvas, 0, 0.36, 0.62 + (L - 0.62) / 2);
  P(boxG(0.64, 0.03, 0.72), M.geTeak, 0, 0.55, 0.3, -0.85, 0, 0); P(geRB(0.6, 0.06, 0.68, 0.03, 3), M.geCanvas, 0, 0.58, 0.33, -0.85, 0, 0); P(geRB(0.42, 0.14, 0.24, 0.06, 3), M.geLinenW, 0, 0.78, 0.22, -0.85, 0, 0);
  colRect(x + L / 2 + 0.4, z, L / 2 - 0.4, 0.36, 0, 'lounger'); aoBlob(x + L / 2, z, L / 2 + 0.05, 0.4, 0.35); }
// a bronze wall lantern with a glass box and a candle bulb; faces ry
function geWallLantern(B, x, y, z, ry) { const M = MATS, P = kitP(B, x, y, z, ry);
  P(boxG(0.12, 0.2, 0.03), M.geBronze, 0, 0, 0); P(boxG(0.02, 0.02, 0.2), M.geBronze, 0, 0.05, 0.1); P(boxG(0.18, 0.26, 0.18), M.geTerrL, 0, -0.02, 0.2); P(boxG(0.21, 0.025, 0.21), M.geBronze, 0, 0.12, 0.2); P(boxG(0.19, 0.02, 0.19), M.geBronze, 0, -0.16, 0.2);
  for (const [lx, lz] of [[-0.09, 0.11], [0.09, 0.11], [-0.09, 0.29], [0.09, 0.29]]) P(boxG(0.012, 0.28, 0.012), M.geBronze, lx, -0.02, lz);
  const c = Math.cos(ry), s = Math.sin(ry); halo(x + s * 0.2, y - 0.02, z + c * 0.2, 0.42, [1, 0.72, 0.42], 2); }
// ---------- the hotel's garden: a French parterre below the terrace, gravel walks, clipped box, a pair of chestnuts ----------
function geGarden(B) { const M = MATS, y = -27.15;
  geFloor(-60, 40, -62, -3.5, M.geGravel, y, B);
  for (const [x0, x1] of [[-46, -12], [-6, 26]]) for (const [z0, z1] of [[-56, -34], [-28, -9]]) { geFloor(x0, x1, z0, z1, M.geLawn, y + 0.03, B);
    for (const [a0, a1, b0, b1] of [[x0, x1, z0, z0 + 0.5], [x0, x1, z1 - 0.5, z1], [x0, x0 + 0.5, z0, z1], [x1 - 0.5, x1, z0, z1]]) geBox(a0, a1, y, y + 0.55, b0, b1, M.geHedge, B);
    // a scroll of box inside each lawn and topiary cones at the corners
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, r = Math.min(x1 - x0, z1 - z0) * 0.32; geBox(cx + Math.cos(a) * r * 1.3 - 0.35, cx + Math.cos(a) * r * 1.3 + 0.35, y, y + 0.4, cz + Math.sin(a) * r - 0.35, cz + Math.sin(a) * r + 0.35, M.geHedge, B); }
    for (const [px, pz] of [[x0 + 1, z0 + 1], [x1 - 1, z0 + 1], [x0 + 1, z1 - 1], [x1 - 1, z1 - 1]]) B.add(new THREE.ConeGeometry(0.7, 2.6, 10), M.geHedge, mtx(px, y + 1.3, pz)); }
  // the basin in the middle walk, the garden wall and railing along the street
  B.add(cylG(3.0, 3.0, 0.5, 40), M.geLimeF, mtx(-9, y + 0.25, -31)); B.add(new THREE.CircleGeometry(2.8, 40).rotateX(-PI / 2), MATS.geWaterS || M.geWinDark, mtx(-9, y + 0.42, -31));
  geBox(-60, 40, y - 4, y + 0.6, -62.6, -62, M.geLimeF, B); for (let x = -59; x < 40; x += 0.16) geBox(x - 0.012, x + 0.012, y + 0.6, y + 2.4, -62.33, -62.29, M.geIronS, B);
  geBox(-60, 40, y + 2.35, y + 2.42, -62.36, -62.26, M.geIronS, B);
}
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
    BB.build(scene, 'geIena').forEach(m => m.userData.noEnv = true); }
  // the Passerelle Debilly: a slim iron footbridge, its deck arching over the river (far to the left)
  { const cu = -420, n = 24, pts = []; for (let i = 0; i <= n; i++) { const t = i / n, s = lerp(GER.BANK + 4, -GER.BANK - 4, t), [x, z] = geP(cu - (s) * 0.15, s); pts.push([x, QY + 1.0 + 4.0 * Math.sin(t * PI), z]); }
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1]; addBeam(B, M.geIronS, a, b, 8, 0.6); addBeam(B, M.geIronS, [a[0], a[1] + 1.3, a[2]], [b[0], b[1] + 1.3, b[2]], 8.2, 0.08); }
    for (let i = 0; i <= n; i += 2) { const a = pts[i]; for (const sd of [-1, 1]) { const [ox, oz] = [GER.tx * sd * 4, GER.tz * sd * 4]; geLeg(B, M.geIronS, [a[0] + ox, a[1], a[2] + oz], [a[0] + ox, a[1] + 1.3, a[2] + oz], 0.05, 0.05, 6); } } }
  // street lamps along both quais
  for (const sd of [1, -1]) for (let u = -1200; u <= 1200; u += 26) { if (sd > 0 && Math.abs(u - 146) < 30) continue; const [x, z] = geP(u, sd * 86); const y = QY; geLeg(B, M.geIronS, [x, y, z], [x, y + 5.2, z], 0.09, 0.05, 6); B.add(new THREE.SphereGeometry(0.28, 6, 4), M.geLampG, mtx(x, y + 5.4, z)); halo(x, y + 5.4, z, 3.6, [1, 0.74, 0.44], 2); if (Math.abs(u) < 700) GE.wl.push([x, y + 5.4, z]); }
  B.build(scene, 'geRiver').forEach(m => m.userData.noEnv = true);
}
// ---------- the ground: one mesh per bank in the river frame (rows across, columns along), so each bank ends exactly at its quai ----------
function geTerrain() {
  const mk = (sA, sB, sd) => { const us = [], ss = []; let u = 0, du = 6; us.push(-40); for (let a = -40; a < 3000;) { a += du; us.push(a); du *= 1.07; } for (let a = -40, d = 6; a > -3000;) { a -= d; us.unshift(a); d *= 1.07; }
    let s = sA, ds = 3; ss.push(s); while (Math.abs(s) < Math.abs(sB)) { s += sd * ds; ss.push(s); ds *= 1.06; }
    const pos = [], uv = [], idx = [], NU = us.length; for (let j = 0; j < ss.length; j++) for (let i = 0; i < NU; i++) { const [x, z] = geP(us[i], ss[j]); pos.push(x, geGround(us[i], ss[j]), z); uv.push(x / 4, z / 4); }
    for (let j = 0; j < ss.length - 1; j++) for (let i = 0; i < NU - 1; i++) { const a = j * NU + i, b = a + 1, c = a + NU, d = c + 1; if (sd > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const mat = MATS.geLawn; for (const [a, b, sd] of [[90, 3200, 1], [-92, -3200, -1]]) { const m = new THREE.Mesh(mk(a, b, sd), mat); m.receiveShadow = true; m.name = 'geGround'; m.userData.noEnv = true; scene.add(m); STATS.draws++; }
}
// ---------- the city round the view: hand-placed blocks near, instanced blocks further out ----------
function geCity() {
  const B = new Builder(), R = geRng(8);
  // the right bank, left of the view (towards the Palais de Tokyo) and right of it (towards the Trocadéro), keeping the river in sight
  const near = [[262, 320, -40, 8, 'nsew'], [190, 240, -2, 40, 'nsew'], [-150, -70, -60, -12, 'nsw'], [-150, -82, -125, -72, 'nsw'], [-236, -160, -60, -12, 'ns'], [-236, -160, -128, -72, 'ns'], [-330, -246, -65, -10, 'ns'], [-330, -246, -140, -76, 'nsw'],
    [-420, -340, -150, -80, 'ns'], [-420, -340, -66, -8, 'ns'], [-520, -432, -160, -84, 'ns'], [-520, -432, -70, -6, 'ns'],
    ];
  for (let x = 40; x < 600; x += 66) for (let z = 50; z < 600; z += 58) { if (Math.hypot(x + 25 - 441, z + 20 + 114) < 200 || (x < 70 && z < 80)) continue; const w = 46 + R() * 8, d = 38 + R() * 8;
    near.push([x, x + w, z, z + d, 'se', Math.hypot(x, z) > 260]); }
  for (const [x0, x1, z0, z1, sd, far] of near) { const [u, s] = geUS((x0 + x1) / 2, (z0 + z1) / 2); geBlock(B, x0, x1, z0, z1, geGround(u, s) - 0.5, 5 + Math.round(R()), sd, (x0 * 7 + z0) | 0, { col: false, far: !!far }); }
  // the left bank along the quai Branly, either side of the tower's gardens, and the Musée du quai Branly's long low galleries
  const far = []; for (const [u0, u1] of [[-1100, -430], [250, 1100]]) for (let u = u0; u < u1; u += 70 + R() * 30) for (let s = -140; s > -560; s -= 60 + R() * 20) far.push([u, s]);
  for (const [u, s] of far) { const [x, z] = geP(u, s), w = 44 + R() * 20, d = 38 + R() * 14; geBlock(B, x - w / 2, x + w / 2, z - d / 2, z + d / 2, geGround(u, s), 5 + Math.round(R() * 1.4), 'nsew', (u * 13 + s) | 0, { col: false, far: Math.hypot(x, z) > 420 }); }
  { for (let k = 0; k < 5; k++) { const [x, z] = geP(-170 - k * 52, -150 - (k % 2) * 30); geBox(x - 24, x + 24, -38, -24 - (k % 3) * 2, z - 14, z + 14, [MATS.geLimeF, MATS.geWinDark, MATS.geLimeF][k % 3], B); } }
  B.build(scene, 'geCity').forEach(m => { m.userData.noEnv = true; });
  // chimney pots on every block: one instanced mesh
  { const g = new THREE.CylinderGeometry(0.12, 0.15, 0.6, 6, 1, true); g.translate(0, 0.3, 0); const m = stdMat('gePot', { color: 0xb05a32, roughness: 0.8, tile: 1, envMapIntensity: 0.05 }, { noWet: true, key: 'geo' });
    const im = new THREE.InstancedMesh(g, m, GE.pots.length), d = new THREE.Object3D(); GE.pots.forEach((p, i) => { d.position.set(p[0], p[1], p[2]); d.scale.set(1, 0.7 + ((i * 37) % 10) / 15, 1); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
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
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); const im = new THREE.InstancedMesh(g, m, list.length), rt = new THREE.InstancedMesh((() => { const q = new THREE.CylinderGeometry(0.62, 0.72, 1, 4, 1); q.rotateY(PI / 4); q.translate(0, 0.5, 0); return q; })(), kitTM('geZincI', 'geZincT', { tile: 1, color: 0xe4ecf2, roughness: 0.6, metalness: 0.25, envMapIntensity: 0.05 }, { noWet: true, key: 'geoi' }, 0x8a949c), list.length), d = new THREE.Object3D();
  list.forEach((b, i) => { d.position.set(b[0], b[1], b[2]); d.rotation.set(0, b[6], 0); d.scale.set(b[3], b[4], b[5]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, new THREE.Color(b[7], b[7] * 0.97, b[7] * 0.93)); rt.setColorAt(i, new THREE.Color(0.55 + b[7] * 0.3, 0.6 + b[7] * 0.3, 0.68 + b[7] * 0.3)); d.position.y = b[1] + b[4]; d.scale.set(b[3] * 1.02, 5.0, b[5] * 1.02); d.updateMatrix(); rt.setMatrixAt(i, d.matrix); });
  for (const x of [im, rt]) { x.frustumCulled = false; x.castShadow = false; x.receiveShadow = false; x.userData.noEnv = true; scene.add(x); STATS.draws++; }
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
  B.build(scene, 'geChaillot').forEach(m => m.userData.noEnv = true);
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
  B.build(scene, 'geLandmarks').forEach(m => m.userData.noEnv = true);
}
// ---------- tree cards (copied from the riad's grCardMesh): plane trees along the quais, in the gardens and round the tower ----------
function geCardMesh(list, img, key, thr) {
  const N = list.length; if (!N || !img) return null; const t = thr || 0.4;
  const tex = alphaMipTex(img, t), g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.02, roughness: 0.95, metalness: 0, envMapIntensity: 0.05 }); m.alphaToCoverage = true; m.name = 'geCard_' + key; m.extensions = { derivatives: true };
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
  const tree = (u, s, h, jit) => { const [x, z] = geP(u + (R() - 0.5) * (jit || 0), s + (R() - 0.5) * (jit || 0)); if (!free(x, z, 2.6)) return; L.push([x, geGround(...geUS(x, z)) - 0.3, z, h * (0.85 + R() * 0.3)]); };
  // the far bank: a double row of big planes all along the quai Branly, open where Pont d'Iéna lands
  for (let u = -1400; u <= 1400; u += 9) { if (Math.abs(u - 112) < 22) continue; tree(u, -96, 21, 2); tree(u + 4.5, -108, 22, 2); }
  // the near bank: the avenue's rows, kept out of the middle of the view so the river shows
  for (let u = -1400; u <= 1400; u += 10) { if (u > -70 && u < 120) continue; tree(u, 89, 15, 1.5); if (u < -90 || u > 330) tree(u + 5, 96, 16, 1.5); }
  // the tower's gardens and the Champ de Mars beyond, the Trocadéro gardens, the hotel garden's chestnuts, the garden slope's scattered trees
  for (let k = 0; k < 110; k++) { const a = R() * TAU, r = 90 + R() * 210, x = Math.sin(a) * r, z = -612 - Math.cos(a) * r; if (Math.abs(x) < 70 && Math.abs(z + 612) < 70) continue; const [u, s] = geUS(x, z); if (s > -95) continue; tree(u, s, 18 + R() * 6, 0); }
  // the Trocadéro gardens: only between Chaillot's wings and the river (in front of the palace, clear of the wings), plus the slope towards the hotel
  for (let k = 0; k < 320; k++) { const x = 40 + R() * 520, z = -330 + R() * 330, [u, s] = geUS(x, z); if (s < 92 || (x < 60 && z > -70)) continue; if (Math.abs(u - 146) < 26 && s < 120) continue;
    const fx = (x - 441) * -0.663 + (z + 114) * -0.749, dW = Math.abs(Math.hypot(x - 361.4, z + 203.9) - 150); if (x > 170 && (fx < 45 || dW < 28)) continue; tree(u, s, 12 + R() * 8, 0); }
  for (const [x, z] of [[-52, -14], [-55, -40], [32, -18], [35, -46], [-20, -70], [12, -72]]) { const [u, s] = geUS(x, z); tree(u, s, 19, 0); }
  for (let k = 0; k < 40; k++) { const u = -260 + R() * 220, s = 100 + R() * 70; if (u > -80 && u < 140) continue; tree(u, s, 12 + R() * 5, 0); }
  GE.trees = geCardMesh(L, GEI.plane, 'plane', 0.42);
}
// ---------- the bands: Ollie's rooftop panoramas on the horizon (copied from the riad's grBand) ----------
const GE_BAND_FS = `uniform sampler2D tMap; uniform float uFeather; uniform vec3 uK; uniform vec3 uHazeCol, uHazeSun, uSunDir; uniform float uHz; uniform float uLights; uniform float uFlip; varying vec2 vUv; varying vec3 vW;
uniform float uV0;
void main() { vec2 uv = vec2(uFlip > 0.5 ? 1.0 - fract(vUv.x) : vUv.x, mix(uV0, 1.0, vUv.y)); vec4 t = texture2D(tMap, uv); t.a *= uFeather > 0.0 ? smoothstep(0.0, uFeather, vUv.x) * (1.0 - smoothstep(1.0 - uFeather, 1.0, vUv.x)) : 1.0; if (t.a < 0.01) discard; vec3 c = pow(t.rgb, vec3(2.2)) * uK;
  vec3 V = normalize(vW - cameraPosition); vec3 hz = mix(uHazeCol, uHazeSun, pow(max(dot(normalize(V.xz), normalize(uSunDir.xz + vec2(1e-4))), 0.0), 4.0)); c = mix(c, hz, uHz * (0.6 + 0.4 * vUv.y));
  vec2 cell = floor(uv * vec2(300.0, 40.0)); float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453); vec2 f = fract(uv * vec2(300.0, 40.0)) - 0.5;
  c += vec3(1.0, 0.66, 0.36) * step(0.93, h) * (1.0 - smoothstep(0.12, 0.38, length(f))) * uLights * (1.0 - smoothstep(0.35, 0.8, vUv.y)) * t.a;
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
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: GE_BAND_FS });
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
  const m = new THREE.MeshStandardMaterial({ color: col(0x141c1a), roughness: 0.25, metalness: 0, envMapIntensity: 0.0 }); m.name = 'geWater'; m.dithering = true; m.userData.tile = 1; m.userData.cast = false; m.extensions = { derivatives: true };
  patchStd(m, { key: 'gewater', noWet: true, fragPars: 'uniform float uTimeX; uniform float uGoldW; uniform float uLightsW;\nfloat wN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = fract(sin(dot(i, vec2(12.9898, 78.233))) * 43758.5453), b = fract(sin(dot(i + vec2(1.0, 0.0), vec2(12.9898, 78.233))) * 43758.5453), c = fract(sin(dot(i + vec2(0.0, 1.0), vec2(12.9898, 78.233))) * 43758.5453), d = fract(sin(dot(i + vec2(1.0, 1.0), vec2(12.9898, 78.233))) * 43758.5453); return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }\n',
    extraUniforms: { uTimeX: SHU.uTime, uGoldW: GE.goldW, uLightsW: GE.waterU.uLights },
    afterEmissive: `{ vec3 P = vWPos, V = normalize(P - cameraPosition); float tw = uTimeX; vec2 q = P.xz; float dist = length(P - cameraPosition), fw = clamp(dist / 900.0, 0.0, 1.0);
      vec2 g = vec2(wN(q * 0.22 + vec2(tw * 0.35, tw * 0.1)) - 0.5, wN(q * 0.19 + vec2(-tw * 0.1, tw * 0.3) + 7.0) - 0.5) * 0.14 + vec2(wN(q * 0.9 + vec2(tw * 0.8, 0.0)) - 0.5, wN(q * 1.1 - vec2(0.0, tw * 0.7) + 3.0) - 0.5) * 0.07 * (1.0 - fw);
      vec3 Nw = normalize(vec3(g.x, 1.0, g.y)), Rr = reflect(V, Nw); float fr = 0.04 + 0.96 * pow(1.0 - max(dot(-V, Nw), 0.0), 5.0);
      float sunF = pow(max(dot(normalize(V.xz), normalize(uSunDir.xz + vec2(1e-4))), 0.0), 3.0); vec3 sky = mix(uHazeCol, uHazeSun, sunF) * 1.1;
      { float den = 0.1503 * Rr.x + 0.9886 * Rr.z; float tb = (-74.0 - 0.1503 * P.x - 0.9886 * (P.z + 251.05)) / min(den, -1e-4); float hb = P.y + tb * Rr.y + 43.4; float bank = step(0.0, tb) * (1.0 - smoothstep(14.0, 26.0, hb + 6.0 * wN(vec2(P.x * 0.04, 0.0))));
        sky = mix(sky, sky * 0.12 + vec3(0.012, 0.016, 0.012), bank); }
      totalEmissiveRadiance += sky * fr * (0.42 + 0.25 * wN(q * 0.05 + tw * 0.02)) + uSunCol * pow(max(dot(Rr, normalize(uSunDir)), 0.0), 380.0) * 3.0 * smoothstep(-0.02, 0.05, uSunDir.y);
      // the tower's lights mirrored: where the reflected ray meets the plane through the tower (z = -612), inside its silhouette
      if (Rr.z < -0.02) { vec3 H3 = P + Rr * ((-612.0 - P.z) / Rr.z); float hy = H3.y + 36.5, twd = max(2.5, 62.0 - 0.205 * hy) * (1.0 + 0.6 * step(hy, 0.0));
        float tow = step(-2.0, hy) * step(hy, 300.0) * (1.0 - smoothstep(twd * 0.55, twd, abs(H3.x))) * (0.6 + 0.4 * wN(vec2(H3.x * 0.3, hy * 0.08 - tw * 2.0)));
        totalEmissiveRadiance += vec3(1.0, 0.56, 0.2) * tow * uGoldW * 0.9; } }` });
  GE.waterM = m; return m;
}
// ---------- the tower itself, from the shared engine module ----------
function geTower() { const T = GE.TWR; GE.eif = eiffelTower({ x: T.x, y: T.y, z: T.z, ry: T.ry, haze: 0.42 }); }
function geOutside() { GE.pots = []; GE.wl = []; geTerrace(); { const B = new Builder(); geGarden(B); B.build(scene, 'geGarden').forEach(m => m.userData.noEnv = true); } geRiver(); geTerrain(); geCity(); geFarBlocks(); geChaillot(); geLandmarks(); geTrees(); geBands(); geTower(); }
