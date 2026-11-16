// ===================== 51 PORTO CERVO: THE MARINA (water, neighbouring yachts, quays, village, church, granite hills, trees, clouds) =====================
// The basin is an ellipse of water round the yacht (village quay ~180 m ahead at -Z), opening to the sea through a channel to the right (+X),
// where the sun goes down. Pontoon rows of yachts either side of ours; superyachts stern-to along the village quay.
const PC_BASIN = { cx: -25, cz: -42, rx: 185, rz: 102 };
// signed distance into the water (metres, positive in the water)
function pcWaterSD(x, z) { const B = PC_BASIN, qx = (x - B.cx) / B.rx, qz = (z - B.cz) / B.rz, e = (1 - Math.hypot(qx, qz)) * Math.min(B.rx, B.rz) * 1.05;
  // the channel out to the open sea leaves the basin behind the yacht's starboard quarter, towards the sunset, and widens into the sea
  const px = x - PC_CH.x, pz = z - PC_CH.z, along = px * PC_CH.ux + pz * PC_CH.uz, across = Math.abs(-px * PC_CH.uz + pz * PC_CH.ux), hw = 42 + Math.max(0, along) * 0.36;
  return Math.max(e, along < -30 ? -1e9 : Math.min(hw - across, along + 30)); }
const PC_CH = { x: 70, z: 34, ux: 0.819, uz: 0.574 };
// ground height: a promenade at 1.4 m behind the quays, then macchia hills with granite crests, and far Gallura mountains
function pcLand(x, z) { const d = -pcWaterSD(x, z); if (d < -1) return -2.5; if (d < 3) return lerp(-2.5, 1.2, (d + 1) / 4);
  const n1 = fbm(x * 0.004, z * 0.004, 4, 11), n2 = fbm(x * 0.0016 + 3, z * 0.0016, 4, 12), r = Math.hypot(x, z);
  const hill = 25 + 165 * n2 * n2 + 35 * n1 + (z < -150 ? 20 : 0), ramp = d < 16 ? 1.2 : 1.2 + (d - 16) * (0.2 + 0.25 * n1), k = 18;
  let h = -k * Math.log(Math.exp(-ramp / k) + Math.exp(-hill / k)) + (d > 22 ? 7 * (fbm(x * 0.025, z * 0.025, 3, 13) - 0.5) * sstep(22, 70, d) : 0);
  h += 520 * sstep(3500, 8000, r) * (0.45 + 0.7 * fbm(x * 0.0005, z * 0.0005, 3, 14)); return h; }

// ---------- the water: a mirror of the marina from the scene capture, rippled, with lamp glints ----------
function buildPcWater() {
  const N = 20; PC.wLP = Array.from({ length: N }, () => new THREE.Vector4(0, -100, 0, 300)); PC.wLC = Array.from({ length: N }, () => new THREE.Vector3());
  PC.wU = { tN: { value: TEX.waterN }, uLP: { value: PC.wLP }, uLC: { value: PC.wLC }, uNL: { value: 0 }, uWAmp: { value: 1 } };
  const m = stdMat('pcWater', { color: 0x0b2f33, roughness: 0.05, metalness: 0, envMapIntensity: 1.0, tile: 1, cast: false }, { key: 'pcwt', noWet: true, extraUniforms: PC.wU,
    fragPars: 'uniform sampler2D tN; uniform vec4 uLP[20]; uniform vec3 uLC[20]; uniform int uNL; uniform float uWAmp;\n',
    afterNormal: `{ vec2 p = vWPos.xz; float t = uTime; float dist = length(vWPos - cameraPosition);
      vec3 n1 = texture2D(tN, p * 0.09 + vec2(t * 0.011, t * 0.006)).xyz * 2.0 - 1.0;
      vec3 n2 = texture2D(tN, p * vec2(0.21, 0.29) - vec2(t * 0.008, -t * 0.013)).xyz * 2.0 - 1.0;
      vec3 n3 = texture2D(tN, p * 0.55 + vec2(-t * 0.028, t * 0.019)).xyz * 2.0 - 1.0;
      vec2 d = (n1.xy * 0.55 + n2.xy * 0.35 + n3.xy * 0.3 * (1.0 - smoothstep(4.0, 30.0, dist))) * uWAmp * mix(0.3, 0.06, smoothstep(10.0, 350.0, dist));
      vec3 nW = normalize(vec3(d.x, 1.0, d.y)); normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz); }`,
    afterEmissive: `{ vec3 Vw = normalize(vWPos - cameraPosition); vec3 nW = inverseTransformDirection(normal, viewMatrix); vec3 R = reflect(Vw, nW);
      float fr = 0.04 + 0.96 * pow(1.0 - max(dot(-Vw, nW), 0.0), 5.0); vec3 ls = vec3(0.0);
      for (int i = 0; i < 20; i++) { if (i >= uNL) break; vec3 L = uLP[i].xyz - vWPos; float ld = length(L); L /= ld; float s = pow(max(dot(R, L), 0.0), uLP[i].w); ls += uLC[i] * s * (60.0 / (15.0 + ld)); }
      totalEmissiveRadiance += ls * (0.2 + fr); }` });
  const g = new THREE.CircleGeometry(9000, 96); g.rotateX(-PI / 2); const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.userData.noEnv = true; mesh.renderOrder = -1; scene.add(mesh); PC.water = mesh;
}

// ---------- neighbouring yachts: motor yachts and sloops, each in its own group so it rocks on its own ----------
function pcBoatWrap(B, o) { const BM = o.M || mtx(o.x, 0, 0), A = (g, m, M) => B.add(g, m, M ? BM.clone().multiply(M) : BM), W = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(BM).toArray(); return [A, W]; }
function pcMotorYacht(B, o) { // o: { x or M (base matrix), z0, L, hb, hull, sup, dk (deck y), fly }; built round x = 0 in its own frame
  const [A, W] = pcBoatWrap(B, o), H = { z0: o.z0, L: o.L, hb: o.hb, hbT: o.hb * 0.93, sh0: o.dk + 0.5, sh1: o.dk + 1.2, kd: 1.4, rake: 1.8, tr: o.dk }, gs = o.sup || MATS.pcGelS, D = o.dk;
  A(pcHullGeo(H), o.hull); A(pcPolyG(pcDeckOutline(H, 0.09), D, 0.42, 1.6), MATS.pcDeck);
  A(pcPlanG(pcRoundRect(-o.hb * 0.92, o.z0 - 1.8, o.hb * 0.92, o.z0 + 0.05, 0.5), 0.1, 0.32, 0.03), gs);
  const z1 = o.z0 + o.L * 0.36, z2 = o.z0 + o.L * 0.72, y0 = D + 2.2, w = o.hb * 1.36;
  A(pcProfG([[z1, D], [z2 + 1.6, D], [z2 + 1.6, D + 0.9], [z2, y0], [z1, y0]], w), gs);
  A(pcProfG([[z1 + 0.4, D + 0.85], [z2, D + 0.85], [z2 + 1.3, D + 1.1], [z2 - 0.2, y0 - 0.2], [z1 + 0.4, y0 - 0.2]], w + 0.04, 0.02), MATS.pcTint);
  A(pcPlanG(pcRoundRect(-o.hb * 0.9, o.z0 + 1.6, o.hb * 0.9, z2 + 0.4, 0.8), y0, 0.2, 0.03), gs);
  if (o.fly !== false) { const zf = z1 + 0.6, y1 = y0 + 0.2; A(pcProfG([[zf, y1], [z2 - 0.4, y1], [z2 - 1.4, y1 + 0.95], [zf, y1 + 0.9]], w * 0.8), gs);
    A(pcProfG([[z2 - 1.3, y1 + 0.85], [z2 - 0.5, y1 + 0.2], [z2 - 0.9, y1 + 0.2], [z2 - 1.5, y1 + 0.85]], w * 0.82, 0.02), MATS.pcTint);
    A(pcPlanG(pcRoundRect(-o.hb * 0.75, zf - 1.5, o.hb * 0.75, zf + 4.5, 0.8), y1 + 2.0, 0.14, 0.04), gs);
    for (const s of [-1, 1]) A(cylG(0.05, 0.05, 2.0, 8), MATS.pcChrome, mtx(s * o.hb * 0.6, y1 + 1.0, zf - 1.0));
    A(ellG(0.38, 0.34, 0.38, 14, 10), gs, mtx(0, y1 + 2.5, zf + 2.0)); }
  for (const s of [1, -1]) { const rp = []; for (let z = o.z0 + 0.2; z < o.z0 + o.L * 0.95; z += 2) rp.push([s * (pcHB(H, z) - 0.06), Math.max(D + 1.0, pcSH(H, z) + 0.4), z]); A(pcTubeG(rp, 0.018, 6), MATS.pcChrome); }
  A(boxG(o.hb * 1.7, 0.012, 0.012), PC.lit.led, mtx(0, D + 0.3, o.z0 + 0.6));
  PC.boatWin.push(W(0, D + 1.4, z1 + 1.5), W(0, D + 1.4, (z1 + z2) / 2)); const hp = W(0, D + 2.0, o.z0 + 1.3); halo(hp[0], hp[1], hp[2], 0.5, [1, 0.8, 0.55], 2); PC.wl.push([hp[0], hp[1], hp[2], 0.8]);
}
function pcSloop(B, o) { // o: { x or M, z0, L, hb, mast, hull }
  const [A, W] = pcBoatWrap(B, o), H = { z0: o.z0, L: o.L, hb: o.hb, hbT: o.hb * 0.75, sh0: 1.05, sh1: 1.35, kd: 1.1, rake: 0.6, tr: 1.0 }, zm = o.z0 + o.L * 0.58;
  A(pcHullGeo(H), o.hull || MATS.pcGel); A(pcPolyG(pcDeckOutline(H, 0.06), 1.0, 0.42, 1.6), MATS.pcDeck);
  A(pcProfG([[o.z0 + o.L * 0.45, 1.0], [zm + 1.2, 1.0], [zm + 0.8, 1.55], [o.z0 + o.L * 0.47, 1.6]], o.hb * 1.1), MATS.pcGelS);
  A(pcProfG([[o.z0 + o.L * 0.5, 1.28], [zm + 0.6, 1.28], [zm + 0.5, 1.45], [o.z0 + o.L * 0.5, 1.48]], o.hb * 1.12, 0.01), MATS.pcTint);
  A(cylG(0.08, 0.11, o.mast, 8), MATS.pcSteel, mtx(0, 1.0 + o.mast / 2, zm)); A(cylG(0.06, 0.06, o.L * 0.42, 6), MATS.pcSteel, mtx(0, 2.3, zm - o.L * 0.21, PI / 2, 0, 0));
  A(pcCushG(0.42, 0.4, o.L * 0.4, 0.15), MATS.pcNavyC, mtx(0, 2.55, zm - o.L * 0.2));
  const top = [0, 1.0 + o.mast, zm]; for (const s of [-1, 1]) A(pcTubeG([[s * o.hb * 0.92, 1.1, zm - 0.3], top], 0.006, 3, 0, 2), MATS.pcSteel);
  A(pcTubeG([[0, 1.2, o.z0 + o.L * 0.995], top], 0.006, 3, 0, 2), MATS.pcSteel); A(pcTubeG([[0, 1.2, o.z0 + 0.3], top], 0.006, 3, 0, 2), MATS.pcSteel);
  const mt = W(0, 1.0 + o.mast, zm); PC.masts.push(mt); halo(mt[0], mt[1] + 0.05, mt[2], 0.25, [1, 0.95, 0.85], 2);
}
function buildPcBoats() {
  PC.masts = []; PC.boatWin = [];
  const near = [{ t: 'm', x: -8.6, z0: 3.0, L: 24, hb: 3.1, hull: MATS.pcGel, dk: 1.4 }, { t: 's', x: -15.6, z0: 2.0, L: 16, hb: 2.3, mast: 21 },
    { t: 'm', x: -23.5, z0: 1.0, L: 29, hb: 3.5, hull: MATS.pcNavyH, dk: 1.6 }, { t: 's', x: 17.0, z0: 1.2, L: 15, hb: 2.2, mast: 19, hull: MATS.pcNavyH }, { t: 's', x: 23.6, z0: 1.8, L: 17, hb: 2.4, mast: 22 },
    { t: 's', x: 31.0, z0: 0.6, L: 16, hb: 2.3, mast: 20 }];
  for (const o of near) { const B = new Builder(), g = new THREE.Group(), zc = o.z0 + o.L / 2; (o.t === 'm' ? pcMotorYacht : pcSloop)(B, o);
    const inner = new THREE.Group(); inner.position.set(-o.x, 0, -zc); g.position.set(o.x, 0, zc); g.add(inner); B.build(inner, 'boat'); scene.add(g);
    PC.boats.push({ g, ph: rnd(0, 20), roll: o.t === 's' ? 0.006 : 0.0035, f: rnd(0.35, 0.5) }); }
  // the rest of the pontoon rows, still
  for (let x = -31; x > -95; x -= rnd(7, 8.5)) (Math.random() < 0.45 ? pcSloop : pcMotorYacht)(SB, { x, z0: rnd(0, 3), L: rnd(15, 26), hb: rnd(2.3, 3.3), mast: rnd(16, 22), hull: [MATS.pcGel, MATS.pcGel, MATS.pcNavyH, MATS.pcGreyH][rndi(0, 3)], dk: 1.4, fly: Math.random() < 0.6 });
  for (let x = 38; x < 95; x += rnd(7, 8.5)) (x < 52 || Math.random() < 0.45 ? pcSloop : pcMotorYacht)(SB, { x, z0: rnd(0, 3), L: rnd(15, 26), hb: rnd(2.3, 3.3), mast: rnd(16, 22), hull: [MATS.pcGel, MATS.pcGel, MATS.pcNavyH, MATS.pcGreyH][rndi(0, 3)], dk: 1.4, fly: Math.random() < 0.6 });
  // the finger pontoon across the empty berth to starboard, and the ends of the others
  for (const x of [-12.2, -19.5, 12.9, 20.3, 27.6]) { const P = PC.PONT; SB.add(boxG(1.7, 0.9, 30), MATS.pcFloat, mtx(x, P - 0.5, 16)); const g = pcPolyG([[x - 0.85, 1], [x + 0.85, 1], [x + 0.85, 31], [x - 0.85, 31]], P, 1, 1), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x + 0.85) / 1.7, p.getZ(i) / 0.75); SB.add(g, MATS.pcPont); SB.add(boxG(0.14, 0.62, 0.14), MATS.pcPost, mtx(x, P + 0.31, 1.6)); SB.add(boxG(0.11, 0.08, 0.11), PC.lit.dock, mtx(x, P + 0.54, 1.6));
    halo(x, P + 0.55, 1.6, 0.4, [1, 0.8, 0.55], 2); PC.wl.push([x, P + 0.55, 1.6, 0.9]); }
  // superyachts stern-to along the village quay, bows towards us
  for (let i = 0; i < 26; i++) { if (Math.random() < 0.3) continue; const a = -2.6 + i * 0.1 + rnd(-0.02, 0.02), B = PC_BASIN, sx = B.cx + Math.cos(a) * B.rx * 0.95, sz = B.cz + Math.sin(a) * B.rz * 0.95; if (pcWaterSD(sx, sz) < 4) continue;
    const L = rnd(24, 46), hb = L * 0.1, nx = Math.cos(a) / B.rx, nz = Math.sin(a) / B.rz, nl = Math.hypot(nx, nz), tx = -Math.sin(a) * B.rx, tz = Math.cos(a) * B.rz, ry = Math.atan2(tx, tz) + (i % 3 ? 0 : PI), qx = B.cx + Math.cos(a) * B.rx - nx / nl * (hb + 3), qz = B.cz + Math.sin(a) * B.rz - nz / nl * (hb + 3);
    pcMotorYacht(SB, { M: mtx(qx, 0, qz, 0, ry, 0), z0: -L / 2, L, hb, hull: [MATS.pcGel, MATS.pcNavyH, MATS.pcGel, MATS.pcGreyH][i % 4], dk: 1.8, fly: true }); i += 2; }
}

// ---------- terrain, quays and the promenade ----------
function buildPcTerrain() {
  const NR = 110, NA = 320, r0 = 60, r1 = 9000, pos = [], col = [], idx = [], rock = [];
  for (let i = 0; i <= NR; i++) { const r = r0 * Math.pow(r1 / r0, i / NR); for (let j = 0; j < NA; j++) { const a = j / NA * TAU, x = Math.sin(a) * r, z = -Math.cos(a) * r, h = pcLand(x, z); pos.push(x, h, z);
    const n = fbm(x * 0.02, z * 0.02, 3, 21), dry = sstep(0.58, 0.8, fbm(x * 0.006, z * 0.006, 3, 22)), wood = sstep(0.45, 0.65, fbm(x * 0.004 + 7, z * 0.004, 3, 23)), k = 0.62 + 0.26 * n - 0.26 * wood; col.push(k * (0.86 + 0.3 * dry), k * (0.92 + 0.1 * dry), k * (0.78 - 0.05 * dry));
    rock.push(clamp(sstep(0.62, 0.74, fbm(x * 0.012 + 3, z * 0.012, 4, 24)) * sstep(25, 80, h) * (0.55 + 0.45 * fbm(x * 0.05, z * 0.05, 2, 25)) + sstep(0.9, 1.7, Math.abs(h - pcLand(x + 6, z)) / 6 + Math.abs(h - pcLand(x, z + 6)) / 6) * 0.45, 0, 1)); } }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * NA + j, b = i * NA + (j + 1) % NA, c = a + NA, d = b + NA; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const uv = new Float32Array(pos.length / 3 * 2); for (let i = 0; i < pos.length / 3; i++) { uv[i * 2] = pos[i * 3] / 14; uv[i * 2 + 1] = pos[i * 3 + 2] / 14; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('aRock', new THREE.Float32BufferAttribute(rock, 1));
  const m = kitTM('pcLand', 'pcMacT', { tile: 1, vertexColors: true, envMapIntensity: 0.4 }, { key: 'pcland', noWet: true, extraUniforms: { tRock: { value: TEX.pcGranT ? TEX.pcGranT.map : null } }, vertPars: 'attribute float aRock; varying float vRock;\n', vertMain: 'vRock = aRock;',
    fragPars: 'uniform sampler2D tRock; varying float vRock;\n', mapFrag: '#include <map_fragment>\n{ vec3 g = pow(texture2D(tRock, vWPos.xz / 11.0).rgb, vec3(2.2)) * vec3(1.05, 0.98, 0.95); float r = smoothstep(0.3, 0.75, vRock) * smoothstep(0.25, 0.6, dot(g, vec3(0.33)) + vRock * 0.4); diffuseColor.rgb = mix(diffuseColor.rgb, g * 0.85 / max(vColor, vec3(0.3)), r); }' }, 0x5a6a3c); m.userData.receive = true;
  const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; scene.add(mesh); STATS.tris += idx.length / 3;
  // quay walls of dressed granite and the paved promenade along every shore of the basin
  const shore = []; for (let k = 0; k <= 400; k++) { const a = k / 400 * TAU, B = PC_BASIN, x = B.cx + Math.cos(a) * B.rx, z = B.cz + Math.sin(a) * B.rz; const qx = Math.cos(a) / PC_BASIN.rx, qz = Math.sin(a) / PC_BASIN.rz, ql = Math.hypot(qx, qz); if (pcWaterSD(x + qx / ql * 4, z + qz / ql * 4) > 0) continue; shore.push([x, z, a]); }
  PC.shore = shore; const wall = [], prom = [];
  for (let k = 0; k < shore.length - 1; k++) { const [ax, az] = shore[k], [bx, bz] = shore[k + 1]; if (Math.hypot(bx - ax, bz - az) > 10) continue; const nx = ax - PC_BASIN.cx, nz = (az - PC_BASIN.cz) * (PC_BASIN.rx / PC_BASIN.rz) ** 2, nl = Math.hypot(nx, nz), ux = nx / nl, uz = nz / nl;
    const l = Math.hypot(bx - ax, bz - az), m0 = mtx((ax + bx) / 2 - ux * 0.3, 0.45, (az + bz) / 2 - uz * 0.3, 0, Math.atan2(-(bz - az), bx - ax), 0); SB.add(boxF(l + 0.05, 1.9, 0.6), MATS.pcQuay, m0);
    SB.add(pcPolyG([[ax - ux * 0.6, az - uz * 0.6], [bx - ux * 0.6, bz - uz * 0.6], [bx + ux * 15, bz + uz * 15], [ax + ux * 15, az + uz * 15]], 1.41, 3, 3), MATS.pcPave); }
}
// ---------- the village: Costa Smeralda stucco in peach and apricot, arcades on the quay, shuttered windows, terracotta roofs ----------
const PC_TINTS = [[1, 1, 1], [1.04, 0.95, 0.86], [1.03, 0.86, 0.8], [1.08, 1.04, 0.97], [1.05, 0.96, 0.74], [0.98, 0.9, 0.86]];
function pcFacadeQuad(B, mat, ax, az, bx, bz, y0, y1, uW, vH, v0, v1, tint, out) { // a wall from a to b (left to right seen from outside), UVs u along / uW, v (y - y0) / vH
  const l = Math.hypot(bx - ax, bz - az), g = new THREE.PlaneGeometry(l, y1 - y0), uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) { const u = (p.getX(i) + l / 2) / uW, v = v1 === undefined ? (p.getY(i) + (y1 - y0) / 2) / vH : lerp(v0, v1, (p.getY(i) + (y1 - y0) / 2) / (y1 - y0)); uv.setXY(i, u + (out || 0), v); }
  B.add(g, mat, mtx((ax + bx) / 2, (y0 + y1) / 2, (az + bz) / 2, 0, Math.atan2(-(bz - az), bx - ax), 0), { color: new THREE.Color(...tint) }); }
function pcDecal(B, mat, x, y, z, ry, w, h, u0, u1, v0, v1, k, tint) { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, k + lerp(u0, u1, uv.getX(i)), lerp(v0, v1, uv.getY(i))); B.add(g, mat, mtx(x, y, z, 0, ry, 0), { color: new THREE.Color(...tint) }); }
// windows along one wall from a to b (seen from outside), floor by floor: shuttered singles, now and then a pair with a balcony
function pcWindows(B, a, b, y0, floors, tint, dense) { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, nx = uz, nz = -ux, ry = Math.atan2(-dz, dx);
  for (let f = 0; f < floors; f++) { const yc = y0 + f * 3.3 + 1.75, n = Math.max(0, Math.floor((l - 1.0) / rnd(dense ? 2.4 : 2.9, dense ? 3.1 : 4.0))); if (!n) continue; const st = l / n;
    for (let i = 0; i < n; i++) { if (Math.random() < 0.06) continue; const t = st * (i + 0.5) + rnd(-0.25, 0.25), x = a[0] + ux * t + nx * 0.04, z = a[1] + uz * t + nz * 0.04, k = rndi(0, 40);
      if (dense && f > 0 && st > 4.6 && Math.random() < 0.3) pcDecal(B, MATS.pcUp, x, yc - 0.2, z, ry, 4.3, 1.95, 0.0, 1.0, 0.21, 0.85, k, tint);
      else pcDecal(B, MATS.pcUp, x, yc, z, ry, 2.25, 1.38, 0.0, 0.48, 0.43, 0.84, k, tint); } } }
function pcBuilding(B, cx, cz, ry, w, d, floors, arcade, tint, gy) { // centred at (cx, cz), front facing local +z rotated by ry
  const c = Math.cos(ry), s = Math.sin(ry), W = (lx, lz) => [cx + lx * c + lz * s, cz - lx * s + lz * c], y0 = gy - 3, ya = arcade ? gy + 4.6 : gy, yt = ya + floors * 3.3;
  const F = W(-w / 2, d / 2), G = W(w / 2, d / 2), Hh = W(w / 2, -d / 2), I = W(-w / 2, -d / 2);
  if (arcade) pcFacadeQuad(B, MATS.pcArc, F[0], F[1], G[0], G[1], gy, ya, w / Math.max(1, Math.round(w / 3.6)), 1, 0.12, 1.0, tint, rndi(0, 30));
  pcFacadeQuad(B, MATS.pcStucco, F[0], F[1], G[0], G[1], arcade ? ya : y0, yt, 4, 4, undefined, undefined, tint, rnd(0, 4));
  for (const [a, b] of [[G, Hh], [Hh, I], [I, F]]) pcFacadeQuad(B, MATS.pcStucco, a[0], a[1], b[0], b[1], y0, yt, 4, 4, undefined, undefined, tint, rnd(0, 4));
  pcWindows(B, F, G, ya, floors + (arcade ? 0 : 0), tint, true); pcWindows(B, G, Hh, arcade ? ya : gy, floors, tint, false); pcWindows(B, I, F, arcade ? ya : gy, floors, tint, false);
  if (Math.random() < 0.22) { const K = kitP(B, cx, yt, cz, ry); K(boxF(w + 0.1, 0.7, d + 0.1), MATS.pcStucco, 0, 0.35, 0); return { F, G, ya, yt }; }
  // a low hipped roof with a little overhang
  const o = 0.45, rh = Math.min(w, d) * 0.2, R = [W(-w / 2 - o, d / 2 + o), W(w / 2 + o, d / 2 + o), W(w / 2 + o, -d / 2 - o), W(-w / 2 - o, -d / 2 - o)], rd = Math.max(0, (w - d) / 2), A = W(-rd, 0), Bp = W(rd, 0);
  const pos = [...R[0], ...R[1], ...R[2], ...R[3]].reduce((acc, v, i) => (i % 2 === 0 ? acc.push(v, yt - 0.15) : acc.push(v), acc), []);
  pos.push(A[0], yt + rh, A[1], Bp[0], yt + rh, Bp[1]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex([0, 1, 4, 1, 5, 4, 1, 2, 5, 2, 3, 5, 3, 4, 5, 3, 0, 4]); g.computeVertexNormals();
  const uv = new Float32Array(12); for (let i = 0; i < 6; i++) { uv[i * 2] = (pos[i * 3] * c - pos[i * 3 + 2] * s) / 2.6; uv[i * 2 + 1] = (pos[i * 3] * s + pos[i * 3 + 2] * c + pos[i * 3 + 1] * 1.2) / 2.6; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  B.add(g, MATS.pcRoof, null, { color: new THREE.Color(1 + rnd(-0.06, 0.06), 1 + rnd(-0.08, 0.04), 1 + rnd(-0.08, 0.04)) });
  return { F, G, ya, yt };
}
function buildPcVillage() {
  const B = PC_BASIN; PC.lamps = []; PC.boug = []; PC.treeSpots = [];
  // waterfront rows round the south and west shores: arcades on the quay, then rows climbing behind
  const rows = [[14, 2, 3, true, -2.95, 0.42], [33, 2, 3, false, -2.9, 0.35], [53, 1, 3, false, -2.8, 0.25], [74, 1, 2, false, -2.6, 0.1], [96, 1, 2, false, -2.5, 0.0]];
  for (const [off, f0, f1, arc, a0, a1] of rows) { let a = a0; while (a < a1) { const w = rnd(9, 17), sx = B.cx + Math.cos(a) * B.rx, sz = B.cz + Math.sin(a) * B.rz, nx = Math.cos(a) / B.rx, nz = Math.sin(a) / B.rz, nl = Math.hypot(nx, nz), ux = nx / nl, uz = nz / nl;
      const d = rnd(9, 13), cx = sx + ux * (off + d / 2), cz = sz + uz * (off + d / 2), gy = Math.max(1.4, pcLand(cx - ux * d / 2, cz - uz * d / 2)), ry = Math.atan2(-ux, -uz), tint = PC_TINTS[rndi(0, PC_TINTS.length - 1)];
      if (pcWaterSD(cx, cz) > -3 || Math.random() < (arc ? 0.04 : 0.3)) { a += arc ? 0.05 : rnd(0.05, 0.14); continue; }
      const bd = pcBuilding(SB, cx, cz, ry + (arc ? 0 : rnd(-0.12, 0.12)), w, d, rndi(f0, f1), arc, tint, gy); if (Math.random() < 0.35) PC.treeSpots.push([cx + ux * (d / 2 + rnd(2, 6)) + uz * rnd(-w / 2, w / 2), cz + uz * (d / 2 + rnd(2, 6)) - ux * rnd(-w / 2, w / 2)]);
      if (Math.random() < (arc ? 0.45 : 0.25)) { const e = Math.random() < 0.5 ? bd.F : bd.G, t = e === bd.F ? 0.12 : 0.88; PC.boug.push([lerp(bd.F[0], bd.G[0], t), (arc && Math.random() < 0.6 ? bd.ya : bd.yt) - 1.6, lerp(bd.F[1], bd.G[1], t), ry, rnd(2.4, 3.8)]); }
      if (arc) { const lx = sx + ux * 5, lz = sz + uz * 5; if (!PC.lamps.length || Math.hypot(lx - PC.lamps[PC.lamps.length - 1][0], lz - PC.lamps[PC.lamps.length - 1][2]) > 14) PC.lamps.push([lx, 1.4, lz]); }
      a += (w + rnd(1.5, 4)) / (Math.hypot(B.rx * Math.sin(a), B.rz * Math.cos(a)) || 1) + (Math.random() < 0.12 ? 0.06 : 0); } }
  // the shore behind us: lower buildings, the marina office
  { let a = 0.35; while (a < 2.6) { const w = rnd(10, 16), sx = B.cx + Math.cos(a) * B.rx, sz = B.cz + Math.sin(a) * B.rz, nx = Math.cos(a) / B.rx, nz = Math.sin(a) / B.rz, nl = Math.hypot(nx, nz), ux = nx / nl, uz = nz / nl, d = 10;
      const cx = sx + ux * 26, cz = sz + uz * 26; if (pcWaterSD(cx, cz) > -3) { a += 0.05; continue; } pcBuilding(SB, cx, cz, Math.atan2(-ux, -uz), w, d, rndi(1, 2), false, PC_TINTS[rndi(0, 5)], Math.max(1.4, pcLand(cx, cz))); a += (w + rnd(5, 14)) / Math.hypot(B.rx * Math.sin(a), B.rz * Math.cos(a)); } }
  // villas scattered up the hillsides
  for (let k = 0, n = 0; k < 8000 && n < 340; k++) { const a = rnd(-PI, PI), r = 190 + Math.pow(Math.random(), 1.8) * 900, x = Math.sin(a) * r, z = -Math.cos(a) * r; const h = pcLand(x, z); if (h < 8 || h > 160) continue;
    const sl = Math.hypot(pcLand(x + 10, z) - h, pcLand(x, z + 10) - h) / 10; if (sl > 0.45) continue; const ry = Math.atan2(x, z) + PI + rnd(-0.6, 0.6); pcBuilding(SB, x, z, ry, rnd(9, 16), rnd(8, 11), rndi(1, 2), false, PC_TINTS[rndi(0, 5)], h); n++; }
  // the church on the rise to the right: white nave and bell tower
  { const x = 70, z = -330, gy = pcLand(x, z), ry = 0.15; PC.church = [x, gy, z]; const K = kitP(SB, x, gy, z, ry), W = MATS.pcWhite;
    K(boxF(9, 9, 18), W, 0, 3.5, 0); { const g = new THREE.CylinderGeometry(0.01, 6.3, 3.2, 4, 1); g.rotateY(PI / 4); g.scale(1, 1, 18.6 / 9); K(g, MATS.pcRoof, 0, 9.6, 0, 0, 0, 0, 1, 1, 1); }
    K(boxF(4.4, 21, 4.4), W, -6.8, 9.5, 4); for (const [lx, lz, ry2] of [[0, 2.21, 0], [0, -2.21, PI], [2.21, 0, PI / 2], [-2.21, 0, -PI / 2]]) K(boxF(1.4, 2.4, 0.06), MATS.pcTint, -6.8 + lx, 17.2, 4 + lz, 0, ry2);
    K(cylG(0.01, 3.2, 2.6, 4), MATS.pcRoof, -6.8, 21.3, 4, 0, PI / 4); K(boxF(2.2, 3.2, 0.06), MATS.pcTint, 0, 2.6, 9.02); halo(x - 6.8, gy + 17, z + 4, 1.6, [1, 0.82, 0.55], 2); }
  // granite tors along the crests
  const tor = (x, z, s0, m, k) => { for (let i = 0; i < m; i++) { const s = s0 * rnd(0.45, 1) * (i ? 0.75 : 1), bx = x + rnd(-1.2, 1.2) * s0, bz = z + rnd(-1.2, 1.2) * s0, g = lumpy(ellG(s, s * rnd(0.38, 0.62), s * rnd(0.7, 1.1), 14, 10), 0.26, 0.35 / Math.sqrt(s0), k + i);
      SB.add(g, MATS.pcRock, mtx(bx, pcLand(bx, bz) + s * rnd(0.15, 0.4) + (i > 2 ? s0 * 0.5 : 0), bz, rnd(-0.3, 0.3), rnd(TAU), rnd(-0.3, 0.3))); } };
  for (let k = 0, n = 0; k < 6000 && n < 70; k++) { const a = rnd(-PI, PI), r = rnd(240, 1600), x = Math.sin(a) * r, z = -Math.cos(a) * r, h = pcLand(x, z); if (h < 40) continue;
    const hn = Math.max(pcLand(x + 40, z), pcLand(x - 40, z), pcLand(x, z + 40), pcLand(x, z - 40)); if (hn > h + 4) continue; n++; tor(x, z, rnd(6, 16) * (1 + r / 1600), rndi(4, 8), k); }
  for (let k = 0, n = 0; k < 4000 && n < 160; k++) { const a = rnd(-PI, PI), r = rnd(200, 900), x = Math.sin(a) * r, z = -Math.cos(a) * r, h = pcLand(x, z); if (h < 12) continue; n++; tor(x, z, rnd(2, 5), rndi(1, 3), k + 99); }
  // promenade lamp posts with warm globes
  for (const [x, y, z] of PC.lamps) { SB.add(cylG(0.05, 0.07, 3.4, 6), MATS.pcIron, mtx(x, y + 1.7, z)); SB.add(new THREE.SphereGeometry(0.2, 10, 8), MATS.pcLampV, mtx(x, y + 3.55, z)); halo(x, y + 3.55, z, 1.4, [1, 0.78, 0.48], 2); PC.wl.push([x, y + 3.55, z, 1.4]); }
}
// ---------- trees and bougainvillea: photo cut-outs on crossed cards ----------
function buildPcTrees() {
  const mk = (k, name) => { const t = pcImgTex(k); if (!t) return null; return stdMat(name, { map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85, vertexColors: true, tile: 1 }, { key: name, noWet: true, trans: 0.5 }); };
  const pine = mk('pine', 'pcPine'), oak = mk('oak', 'pcOakT'), len = mk('lentisk', 'pcLen'), cyp = mk('cypress', 'pcCyp'), bou = mk('boug2', 'pcBoug2');
  const card = (M, x, y, z, w, h, n, tint) => { if (!M) return; for (let i = 0; i < n; i++) { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); SB.add(g, M, mtx(x, y, z, 0, i * PI / n + rnd(-0.2, 0.2), 0), { color: new THREE.Color(...tint) }); } };
  // umbrella pines along the promenade and up the slopes; holm oak and lentisk scrub on the hills; a few cypresses
  for (const [sx, sz] of PC.shore) { if (Math.random() > 0.16) continue; const B = PC_BASIN, a = Math.atan2((sz - B.cz) / B.rz, (sx - B.cx) / B.rx), ux = Math.cos(a), uz = Math.sin(a), d = rnd(12, 30), x = sx + ux * d, z = sz + uz * d, s = rnd(9, 14);
    card(pine, x, pcLand(x, z) - 0.3, z, s * 1.1, s, 2, [rnd(0.85, 1), rnd(0.9, 1.05), rnd(0.85, 1)]); }
  for (let k = 0, n = 0; k < 12000 && n < 1500; k++) { const a = rnd(-PI, PI), r = 200 + Math.pow(Math.random(), 1.4) * 1300, x = Math.sin(a) * r, z = -Math.cos(a) * r, h = pcLand(x, z); if (h < 6) continue; n++;
    const t = Math.random(), tint = [rnd(0.8, 1.0), rnd(0.85, 1.05), rnd(0.8, 0.95)];
    if (t < 0.35) { const s = rnd(8, 13); card(pine, x, h - 0.4, z, s * 1.1, s, 2, tint); } else if (t < 0.6) { const s = rnd(4, 7); card(oak, x, h - 0.3, z, s, s * 0.9, 2, tint); } else if (t < 0.95) { const s = rnd(2.5, 4.5); card(len, x, h - 0.3, z, s * 1.2, s * 0.8, 2, tint); } else { const s = rnd(9, 14); card(cyp, x, h - 0.3, z, s * 0.3, s, 2, tint); } }
  for (let k = 0, n = 0; k < 20000 && n < 2600; k++) { const a = rnd(-PI, PI), r = 190 + Math.pow(Math.random(), 1.2) * 700, x = Math.sin(a) * r, z = -Math.cos(a) * r, h = pcLand(x, z); if (h < 4) continue; n++;
    const s = rnd(3, 7), tint = [rnd(0.62, 0.85), rnd(0.7, 0.92), rnd(0.6, 0.78)]; card(Math.random() < 0.6 ? len : oak, x, h - 0.4, z, s * 1.2, s * 0.8, 2, tint); }
  for (const [x, z] of PC.treeSpots) { const s = rnd(8, 13); card(pine, x, pcLand(x, z) - 0.3, z, s * 1.1, s, 2, [rnd(0.85, 1), rnd(0.9, 1.05), rnd(0.85, 1)]); }
  // bougainvillea spilling over façades, and in the planter on our pontoon
  if (bou) { for (const [x, y, z, ry, s] of PC.boug) { const g = new THREE.PlaneGeometry(s, s); SB.add(g, bou, mtx(x + Math.sin(ry) * 0.2, y, z + Math.cos(ry) * 0.2, 0, ry, 0), { color: new THREE.Color(0.85, 0.82, 0.85) }); }
    const [px, py, pz] = PC.planter; for (let i = 0; i < 4; i++) { const g = new THREE.PlaneGeometry(1.1, 1.1); g.translate(0, 0.45, 0); SB.add(g, bou, mtx(px, py - 0.1, pz, 0, i * PI / 4 + 0.3, (i - 1.5) * 0.15), { color: new THREE.Color(1, 1, 1) }); } }
}
// ---------- the harbour mouth: red and green beacons on little towers either side of the channel ----------
function buildPcBeacons() {
  PC.beacons = [];
  for (const [x, z, c] of [[1, 0.12, 0.08], [0.15, 1, 0.35]].map((c, i) => { const a = 230, w = 42 + a * 0.36 - 6, s = i ? 1 : -1; return [PC_CH.x + PC_CH.ux * a - PC_CH.uz * w * s, PC_CH.z + PC_CH.uz * a + PC_CH.ux * w * s, c]; })) { const y = 1.4; SB.add(cylG(0.9, 1.1, 6, 10), MATS.pcWhite, mtx(x, y + 3, z));
    SB.add(cylG(0.92, 0.92, 1.4, 10), stdMat('pcBeac' + PC.beacons.length, { color: c[0] > c[1] ? 0xb01818 : 0x188a38, roughness: 0.6, tile: 1 }, { key: 'pcbc' + PC.beacons.length, noWet: true }), mtx(x, y + 5, z));
    const lm = stdMat('pcBeacL' + PC.beacons.length, { color: 0x222222, emissive: new THREE.Color(...c), emissiveIntensity: 0, roughness: 0.5, tile: 1, cast: false }, { key: 'pcbl' + PC.beacons.length, noWet: true });
    SB.add(new THREE.SphereGeometry(0.4, 10, 8), lm, mtx(x, y + 6.6, z)); PC.beacons.push({ x, y: y + 6.6, z, c, m: lm }); }
}
// ---------- clouds: wisps of cirrus high in the evening sky and a few fair-weather cumulus over the hills ----------
function buildPcClouds() {
  const mk = (k, list) => { const tex = pcImgTex(k); if (!tex) return; const pos = [], uv = [], ctr = [], hz = [], idx = [];
    for (const c of list) { const n = pos.length / 3, hzA = 1 - Math.exp(-c.d * 0.00005); for (const [cx, cy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(cx * c.w * 0.5, cy * c.h * 0.5, 0); uv.push(c.fl ? (1 - cx) / 2 : (cx + 1) / 2, (cy + 1) / 2); ctr.push(c.x, c.y, c.z); hz.push(hzA); } idx.push(n, n + 1, n + 2, n, n + 2, n + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aC', new THREE.Float32BufferAttribute(ctr, 3)); g.setAttribute('aHz', new THREE.Float32BufferAttribute(hz, 1)); g.setIndex(idx);
    const U = Object.assign({ tC: { value: tex } }, PC.cloudU), m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, depthTest: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: 'attribute vec3 aC; attribute float aHz; varying vec2 vUv; varying float vHz; void main(){ vUv = uv; vHz = aHz; vec4 mv = viewMatrix * vec4(aC + cameraPosition * vec3(1.0, 0.0, 1.0), 1.0); mv.xy += position.xy; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D tC; uniform vec3 uCSun, uCAmb, uCHaze; uniform float uCA; varying vec2 vUv; varying float vHz; void main(){ vec4 t = texture2D(tC, vUv); if (t.a < 0.01) discard; vec3 c = mix(uCAmb * 1.05, uCSun * 0.85 + uCAmb * 0.4, t.r); c = mix(c, uCHaze, vHz); gl_FragColor = vec4(c, t.a * uCA);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n gl_FragColor.rgb *= gl_FragColor.a; }' });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -5; scene.add(mesh); };
  PC.cloudU = { uGrOn: SHU.uGrOn, uGrLift: SHU.uGrLift, uGrGain: SHU.uGrGain, uGrGam: SHU.uGrGam, uGrSat: SHU.uGrSat, uGrCon: SHU.uGrCon, uGradeN: SHU.uGradeN, uCSun: { value: new THREE.Color(1, 1, 1) }, uCAmb: { value: new THREE.Color(0.5, 0.55, 0.65) }, uCHaze: { value: new THREE.Color(0.7, 0.75, 0.8) }, uCA: { value: 1 } };
  const wisp = (n, seed) => { const L = []; for (let i = 0; i < n; i++) { const a = rnd(-PI, PI), d = rnd(6000, 16000), w = rnd(3500, 7000); L.push({ x: Math.sin(a) * d, y: rnd(1800, 3800), z: -Math.cos(a) * d, w, h: w * rnd(0.45, 0.7), d, fl: Math.random() < 0.5 }); } return L.sort((p, q) => q.d - p.d); };
  mk('wispA', wisp(9)); mk('wispB', wisp(8));
  const cum = []; for (let i = 0; i < 6; i++) { const a = rnd(-PI * 0.9, -PI * 0.2) + (i % 2 ? PI * 0.7 : 0), d = rnd(7000, 14000), w = rnd(1800, 3200); cum.push({ x: Math.sin(a) * d, y: rnd(700, 1200), z: -Math.cos(a) * d, w, h: w * 0.55, d, fl: i % 2 === 0 }); } mk('cloud', cum.sort((p, q) => q.d - p.d));
}
function pcCloudsEnv(el) { if (!PC.cloudU) return; const U = PC.cloudU, cs = SHU.uCloudSun.value, a = SHU.uAmbCol.value, h = SHU.uHazeCol.value, L = PC.look || { cs: [1, 1, 1], ca: [1, 1, 1] };
  U.uCSun.value.setRGB(cs.r * 1.05 * L.cs[0], cs.g * 1.05 * L.cs[1], cs.b * 1.05 * L.cs[2]); U.uCAmb.value.setRGB((a.r * 1.25 + 0.01) * L.ca[0], (a.g * 1.25 + 0.012) * L.ca[1], (a.b * 1.25 + 0.02) * L.ca[2]); U.uCHaze.value.copy(h); U.uCA.value = 0.3 + 0.7 * sstep(-14, -2, el); }
// village materials (made after the photo tiles are in)
function pcMats2() {
  const TM = (n, t, ex, po, fb) => kitTM(n, t, ex, po, fb);
  // façades: windows and shopfronts glow after dusk, each window on its own from a hash of its cell
  PC.vilU = { uVilN: { value: 0 } };
  const win = (rects) => `{ vec2 cell = floor(vUv); vec2 f = fract(vUv); float h = fract(sin(dot(cell + vec2(${(Math.random() * 9).toFixed(2)}), vec2(127.1, 311.7))) * 43758.5453); float m = 0.0;
    ${rects} totalEmissiveRadiance += diffuseColor.rgb * m * step(0.48, h) * uVilN * (0.5 + 0.9 * fract(h * 13.7)) * vec3(1.6, 1.15, 0.7); }`;
  const box = (u0, u1, v0, v1) => `m = max(m, step(${u0}, f.x) * step(f.x, ${u1}) * step(${v0}, f.y) * step(f.y, ${v1}));`;
  TM('pcArc', 'pcArcT', { tile: 1, vertexColors: true, envMapIntensity: 0.5 }, { key: 'pcarc', noWet: true, extraUniforms: PC.vilU, fragPars: 'uniform float uVilN;\n', afterEmissive: win(box(0.26, 0.74, 0.27, 0.68)).replace('step(0.48, h)', 'step(0.08, h)') + '{ totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.62, 0.32) * uVilN * 0.14; }' }, 0xd89a74);
  if (TEX.pcArcT) for (const t of ['map', 'normal', 'rough']) { TEX.pcArcT[t].wrapT = THREE.ClampToEdgeWrapping; TEX.pcArcT[t].needsUpdate = true; }
  TM('pcUp', 'pcUpT', { tile: 1, vertexColors: true, envMapIntensity: 0.5 }, { key: 'pcup', noWet: true, extraUniforms: PC.vilU, fragPars: 'uniform float uVilN;\n', afterEmissive: win(box(0.15, 0.36, 0.45, 0.78) + box(0.72, 0.94, 0.45, 0.78)) }, 0xe0a07a);
  TM('pcStucco', 'pcStuccoT', { tile: 1, vertexColors: true, envMapIntensity: 0.5 }, { key: 'pcstu', noWet: true, extraUniforms: PC.vilU, fragPars: 'uniform float uVilN;\n', afterEmissive: '{ float k = exp(-max(vWPos.y - 1.4, 0.0) / 5.0) + 0.25 * exp(-max(vWPos.y - 1.4, 0.0) / 30.0); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.62, 0.32) * k * uVilN * 0.16; }' }, 0xe4a27c);
  TM('pcRoof', 'pcRoofT', { tile: 1, vertexColors: true, envMapIntensity: 0.4 }, { key: 'pcroof', noWet: true }, 0xb8603a);
  TM('pcQuay', 'pcQuayT', { tile: 1.6, envMapIntensity: 0.5 }, { key: 'pcqy', noWet: true }, 0xb09a90);
  TM('pcPave', 'pcQuayT', { tile: 1, color: 0xe8ddd4, envMapIntensity: 0.5 }, { key: 'pcpv', noWet: true }, 0xc8b8a8);
  TM('pcRock', 'pcGranT', { tile: 7, color: 0xd8c8bc, envMapIntensity: 0.3 }, { key: 'pcrk', noWet: true }, 0xb89a86);
  stdMat('pcWhite', { color: 0xe6dccc, roughness: 0.9, tile: 1, envMapIntensity: 0.5 }, { key: 'pcwh', noWet: true });
  stdMat('pcIron', { color: 0x1c1c1e, roughness: 0.5, metalness: 0.5, tile: 1 }, { key: 'pcir', noWet: true });
  PC.lit.vil = stdMat('pcLampV', { color: 0xfff2dc, emissive: col(0xffc888), emissiveIntensity: 0, roughness: 0.4, tile: 1, cast: false }, { key: 'pclv', noWet: true });
}
