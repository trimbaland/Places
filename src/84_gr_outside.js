// ===================== 84 THE GRAND RIAD: OUTSIDE (the fountain's water, the garden and its lit pool behind the salon, the palms round the riad, the medina's roofs, Ollie's two panoramas, the Koutoubia, swifts, petals) =====================
// The Royal Mansour is just inside the medina's western walls, near Bab Jdid: the Koutoubia stands about 0.8 km away at bearing 104 (a little
// right of straight ahead from the roof's daybed, which faces 140), the snowy High Atlas run along the southern horizon 50-70 km away.
// Bearings to scene directions: -Z is 90 (east), +X is 180 (south).
const grDir = b => { const p = (b - GR.BEAR) * DEG; return [Math.sin(p), -Math.cos(p)]; };
// ---------- water: the fountain basin and the garden pool (sky and courtyard reflections from the room capture, rings, the uplights at night) ----------
function grWaterMat(name, key, base, o) {
  const m = new THREE.MeshStandardMaterial({ color: col(base), roughness: 0.04, metalness: 0, transparent: true, opacity: o.op || 0.82, depthWrite: false, envMapIntensity: 1.0, normalMap: TEX.waterN || null, normalScale: new THREE.Vector2(0.25, 0.25) });
  m.name = name; m.dithering = true; m.userData.tile = 1; m.userData.cast = false; m.userData.receive = false; m.extensions = { derivatives: true };
  const U = { uUp: o.U.uUp, uRing: { value: o.ring || 0 }, uC: { value: new THREE.Vector2(o.cx || 0, o.cz || 0) } };
  patchStd(m, { key, noWet: true, extraUniforms: U, fragPars: 'uniform float uUp; uniform float uRing; uniform vec2 uC;\n',
    normalFrag: `vec2 wp = vWPos.xz; vec3 mapN = texture2D(normalMap, wp * 0.7 + vec2(uTime * 0.02, uTime * 0.013)).xyz * 2.0 - 1.0; mapN += texture2D(normalMap, wp * 1.9 - vec2(uTime * 0.03, -uTime * 0.021)).xyz * 2.0 - 1.0;
      { float r = length(wp - uC), w = sin(r * 34.0 - uTime * 4.2) * exp(-r * 1.6) * uRing; vec2 dr = (wp - uC) / max(r, 1e-3); mapN.xy += dr * w * 1.8; }
      mapN = normalize(mapN);`,
    afterEmissive: `totalEmissiveRadiance += vec3(0.22, 0.78, 0.74) * uUp * (0.75 + 0.25 * sin(vWPos.x * 3.0 + vWPos.z * 2.0 + uTime * 0.7));` });
  MATS[name] = m; return m;
}
function grWater() {
  const B = new Builder(), F = GR.fount, U = GR.waterU = GR.waterU || { uUp: { value: 0 }, uUpP: { value: 0 } };
  const fm = grWaterMat('grFountW', 'grfw', 0x7ab8a8, { U: { uUp: U.uUp }, ring: 1, op: 0.55 });
  { const g = new THREE.CircleGeometry((F.R - 0.155) / Math.cos(PI / 8), 8, PI / 8); g.rotateX(-PI / 2); B.add(g, fm, mtx(0, F.wy, 0)); }
  // the jet: a thin falling stream from the spout into the bowl, and the bowl's overflow veil
  { const m = stdMat('grJet', { color: col(0xe8f4f4), roughness: 0.05, transparent: true, opacity: 0.4, depthWrite: false, envMapIntensity: 1.4, cast: false, receive: false }, { noWet: true, key: 'grjet', vertPars: 'uniform float uTime;\n',
      vertMain: 'transformed.x += sin(position.y * 40.0 + uTime * 9.0) * 0.002;' });
    B.add(lbTubeLike([[0, 0.74, 0], [0, 0.84, 0], [0, 0.86, 0], [0, 0.78, 0.0]], [0.006, 0.004], 10, 6), m, null);
    const g = cylG(0.462, 0.5, F.by - F.wy - 0.02, 32, true); B.add(g, m, mtx(0, (F.by + F.wy) / 2 - 0.01, 0)); }
  B.build(scene, 'grWater');
}
// ---------- tree cards: upright, turning about their own axis to face you, alpha-to-coverage (copied from the Lake Library's cards) ----------
function grCardMesh(list, img, key, thr) {
  const N = list.length; if (!N || !img) return null; const t = thr || 0.4;
  const tex = alphaMipTex(img, t), g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.02, roughness: 0.95, metalness: 0, envMapIntensity: 0.05 }); m.alphaToCoverage = true; m.name = 'grCard_' + key; m.extensions = { derivatives: true };
  patchStd(m, { key: 'grc' + key, noWet: true, vertPars: 'attribute float aAsp;\n',
    vertMain: '{ vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 tc = cameraPosition - ip; float a = atan(tc.x, tc.z); float x = transformed.x * aAsp; transformed = vec3(x * cos(a), transformed.y, -x * sin(a)); }',
    mapFrag: 'vec4 texelColor = mapTexelToLinear(texture2D(map, vUv)); texelColor.a = clamp((texelColor.a - ' + t.toFixed(2) + ') / max(fwidth(texelColor.a), 1e-4) + 0.5, 0.0, 1.0); diffuseColor *= texelColor;',
    afterProject: '{ vec3 ip2 = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 t2 = cameraPosition - ip2; t2.y = 0.0; vNormal = normalize((viewMatrix * vec4(normalize(vec3(0.0, 0.9, 0.0) + normalize(t2 + vec3(1e-4, 0.0, 0.0))), 0.0)).xyz); }' });
  const im = new THREE.InstancedMesh(g, m, N), aa = new Float32Array(N), d = new THREE.Object3D(), ta = img.width / img.height, R = grRng(N * 7 + key.length);
  list.sort((p, q) => Math.hypot(q[0] - 6, q[2] + 2) - Math.hypot(p[0] - 6, p[2] + 2));
  list.forEach((c, i) => { d.position.set(c[0], c[1], c[2]); d.rotation.set(0, 0, 0); d.scale.setScalar(c[3]); d.updateMatrix(); im.setMatrixAt(i, d.matrix); aa[i] = ta * (c[4] || 1);
    im.setColorAt(i, new THREE.Color().setScalar(c[5] || (0.82 + 0.2 * R())).multiply(new THREE.Color(0.97 + 0.06 * R(), 0.97 + 0.05 * R(), 0.94 + 0.06 * R()))); });
  g.setAttribute('aAsp', new THREE.InstancedBufferAttribute(aa, 1)); im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; im.name = 'grCards_' + key; scene.add(im); STATS.draws++; STATS.tris += N * 2; return im;
}
// ---------- the garden behind the salon: a terrace, the long lit pool between rows of orange trees, lawns, palms and olives, high walls with bougainvillea ----------
function grGarden() {
  const B = new Builder(), M = MATS, S = GR.salon, Z0 = S.wz, X = GR.OX, ZE = -34, R = grRng(77);
  grFlat(-X, X, -15.6, Z0, -0.02, 1, M.grTerra, B);
  // the pool: coping, plain green zellige walls, the plaster lining, the water
  const px = 1.5, pz0 = -16.5, pz1 = -30.5, wy = -0.22, dep = -1.3;
  grFlat(-X, -px - 0.35, ZE + 0.4, -15.6, -0.03, 1, M.grLawn, B); grFlat(px + 0.35, X, ZE + 0.4, -15.6, -0.03, 1, M.grLawn, B);
  grFlat(-px - 0.35, px + 0.35, -16.5 + 0.0, -15.6, -0.02, 1, M.grTerra, B); grFlat(-px - 0.35, px + 0.35, ZE + 0.4, pz1, -0.02, 1, M.grTerra, B);
  for (const s of [-1, 1]) { grBox(Math.min(s * px, s * (px + 0.35)), Math.max(s * px, s * (px + 0.35)), -0.06, 0.0, pz1, pz0, M.grMarb, B); }
  for (const z of [pz0, pz1]) grBox(-px - 0.35, px + 0.35, -0.06, 0.0, Math.min(z, z + (z === pz0 ? 0.35 : -0.35)), Math.max(z, z + (z === pz0 ? 0.35 : -0.35)), M.grMarb, B);
  for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(pz0 - pz1, -0.06 - dep); g.userData.metric = true; B.add(g, M.grZPl, mtx(s * px, (-0.06 + dep) / 2, (pz0 + pz1) / 2, 0, -s * PI / 2, 0), { uvOff: [0, 0] }); }
  for (const z of [pz0, pz1]) { const g = new THREE.PlaneGeometry(2 * px, -0.06 - dep); g.userData.metric = true; B.add(g, M.grZPl, mtx(0, (-0.06 + dep) / 2, z, 0, z === pz0 ? PI : 0, 0), { uvOff: [0, 0] }); }
  grFlat(-px, px, pz1, pz0, dep, 1, MATS.grPoolL || M.grZPl, B);
  const wm = grWaterMat('grPoolW2', 'grpw', 0x2a6a6e, { U: { uUp: GR.waterU.uUpP }, op: 0.78 }); grFlat(-px, px, pz1, pz0, wy, 1, wm, B);
  // the garden walls with a coping, bougainvillea spilling over them
  const wh = 4.6; for (const s of [-1, 1]) grBox(Math.min(s * X, s * (X + 0.4)), Math.max(s * X, s * (X + 0.4)), -0.3, wh, ZE, Z0, M.grRenderR, B); grBox(-X - 0.4, X + 0.4, -0.3, wh, ZE - 0.4, ZE, M.grRenderR, B);
  // each bougainvillea card stands at its own distance from the wall (3-7.5 cm): overlapping cards at one depth z-fought (v58)
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, z = lerp(Z0 - 1.5, ZE + 1.5, R()), sc = 1.2 + R() * 0.8; B.add(new THREE.PlaneGeometry(sc * 1.4, sc), M.grBougC, mtx(s * (X - 0.03 - (i >> 1) * 0.0065), wh - sc * 0.36, z, 0, s * PI / 2, 0)); }
  for (let i = 0; i < 6; i++) { const x = lerp(-X + 1.5, X - 1.5, (i + 0.5) / 6) + (R() - 0.5), sc = 1.3 + R() * 0.6; B.add(new THREE.PlaneGeometry(sc * 1.4, sc), M.grBougC, mtx(x, wh - sc * 0.36, ZE + 0.03 + (i % 2) * 0.008)); }
  // orange trees along the pool (three crossed cards each, set in round beds), olives near the walls
  const tree = (x, z, h, mat, n) => { for (let i = 0; i < (n || 3); i++) { const g = new THREE.PlaneGeometry(h, h); g.translate(0, h / 2, 0); B.add(g, mat, mtx(x, -0.03, z, 0, i * PI / (n || 3) + R(), 0)); } aoBlob(x, z, h * 0.3, h * 0.3, 0.4); };
  for (const s of [-1, 1]) for (let z = -17.4; z > -30; z -= 2.9) tree(s * 2.7, z, 3.0 + R() * 0.4, M.grOrangeC);
  for (const [x, z] of [[-7.5, -18], [7.8, -22], [-8.2, -28], [6.5, -31]]) tree(x, z, 5.5 + R(), M.grOliveC, 3);
  // floor lanterns along the pool (halos on the lantern group)
  for (const s of [-1, 1]) for (let z = -17.0; z > -31; z -= 3.5) { grLanternBody(B, s * 2.05, 0.3, z, 0.1, 0.3, 0); halo(s * 2.05, 0.3, z, 0.6, [1, 0.66, 0.34], 0); }
  for (const m of B.build(scene, 'grGarden')) m.userData.noEnv = true;
  // palms: tall date palms round the garden and the riad, a few close enough to show over the courtyard's roofline
  const palms = [[-8.6, -0.03, -14.6, 18.5], [-4.6, -0.03, -19.5, 15], [-8.9, -0.03, -26, 16.5], [-3.6, -0.03, -31.2, 14], [-6.6, -0.03, -33.2, 13.5],
    [13.5, 0, 9, 17], [-14, 0, 6, 16], [11.5, 0, 15.5, 15], [-13, 0, -10, 15.5], [3, 0, 16, 17.5], [-6, 0, 15, 14], [17, 0, 3, 14.5], [-16.5, 0, -2, 13]];
  GR.palms = grCardMesh(palms.map(p => [p[0], p[1], p[2], p[3], 1, 0.74 + R() * 0.08]), PH_IMG.gr_palm, 'palm', 0.4);
  const cyp = []; for (let i = 0; i < 9; i++) cyp.push([lerp(-X + 1, X - 1, (i + 0.5) / 9), -0.03, ZE + 0.9, 7 + R() * 1.5, 1, 0.6 + R() * 0.08]);
  GR.cyp = grCardMesh(cyp, PH_IMG.gr_cypress, 'cyp', 0.35); if (GR.cyp) GR.cyp.userData.noEnv = true;
}
// ---------- the medina: hand-placed neighbours within ~80 m (other riads' walls and roof terraces, parapets with merlons, rooftop pavilions,
// canopies, bougainvillea, lit windows at night), then a field of plainer blocks to ~700 m, then Ollie's photo of the roofs ----------
function grMedina() {
  const B = new Builder(), M = MATS, R = grRng(1234);
  const CT = TEX.grCityT || TEX.grRenderT, city = stdMat('grCity', { map: CT ? CT.map : null, normalMap: CT ? CT.normal : null, roughness: 0.92, metalness: 0, vertexColors: true, tile: 2.6, envMapIntensity: 0.05, cast: false }, { noWet: true, key: 'grcity' });
  const winL = stdMat('grWinL', { color: col(0x1a120c), roughness: 0.6, emissive: col(0xffa458), emissiveIntensity: 0, cast: false }, { noWet: true, key: 'grplain' });
  const winD = MATS.grDark;
  const tints = [0xffffff, 0xf4d8cc, 0xffe4d0, 0xe8c0b0, 0xfff4ea, 0xffd8c0, 0xe0b8a8, 0xf0e0d0];
  const inRiad = (x, z, m) => x > -GR.OX - m && x < GR.OX + m && z > -34.4 - m && z < GR.OZ1 + m;
  const block = (x0, x1, z0, z1, h, near) => { const c = new THREE.Color(tints[Math.floor(R() * tints.length)]).convertSRGBToLinear(), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    B.add(boxF(w, h, d), city, mtx(cx, h / 2 - 0.3, cz), { color: c });
    if (!near) return;
    // parapet round the roof, merlons on some, a pavilion with a pyramid cap on some, a canopy or a rail on a few
    const ph = 0.6 + R() * 0.5, pt = 0.25, cren = R() < 0.35;
    for (const [a0, a1, b0, b1] of [[x0, x1, z0, z0 + pt], [x0, x1, z1 - pt, z1], [x0, x0 + pt, z0 + pt, z1 - pt], [x1 - pt, x1, z0 + pt, z1 - pt]]) { B.add(boxF(a1 - a0, ph, b1 - b0), city, mtx((a0 + a1) / 2, h - 0.3 + ph / 2, (b0 + b1) / 2), { color: c });
      if (cren) { const L = Math.max(a1 - a0, b1 - b0), ax = a1 - a0 > b1 - b0, n = Math.floor(L / 0.9); for (let i = 0; i < n; i++) { const t = -L / 2 + (i + 0.5) * L / n; B.add(boxF(ax ? 0.42 : b1 - b0, 0.34, ax ? b1 - b0 : 0.42), city, mtx(ax ? (a0 + a1) / 2 + t : (a0 + a1) / 2, h - 0.3 + ph + 0.17, ax ? (b0 + b1) / 2 : (b0 + b1) / 2 + t), { color: c }); } } }
    if (R() < 0.3) { const pw = 1.4 + R() * 1.2, px = lerp(x0 + pw, x1 - pw, R()), pz = lerp(z0 + pw, z1 - pw, R()), hh = 2.0 + R() * 0.8; B.add(boxF(pw, hh, pw), city, mtx(px, h - 0.3 + hh / 2, pz), { color: c });
      const cap = new THREE.ConeGeometry(pw * 0.78, 0.7, 4, 1); cap.rotateY(PI / 4); B.add(cap, M.grGlaze, mtx(px, h - 0.3 + hh + 0.35, pz));
      // a small window in the pavilion on the side towards the riad (pavilions stand above the roofs, so these show from the terrace)
      const ax = Math.abs(px) > Math.abs(pz), nx = ax ? -Math.sign(px) : 0, nz = ax ? 0 : -Math.sign(pz);
      B.add(new THREE.PlaneGeometry(0.5, 0.8), R() < 0.6 ? winL : winD, mtx(px + nx * (pw / 2 + 0.02), h - 0.3 + hh * 0.55, pz + nz * (pw / 2 + 0.02), 0, Math.atan2(nx, nz), 0)); }
    if (R() < 0.12) { const cw = 2.5 + R() * 1.5, cx2 = lerp(x0 + cw, x1 - cw, R()), cz2 = lerp(z0 + cw, z1 - cw, R()); for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.add(cylG(0.04, 0.04, 2.2, 6), M.grCedar, mtx(cx2 + sx * cw / 2, h - 0.3 + 1.1, cz2 + sz * cw * 0.35));
      const g = new THREE.PlaneGeometry(cw + 0.2, cw * 0.7 + 0.2); g.rotateX(-PI / 2); B.add(g, M.grLinen, mtx(cx2, h - 0.3 + 2.2, cz2)); const g2 = new THREE.PlaneGeometry(cw + 0.2, cw * 0.7 + 0.2); g2.rotateX(PI / 2); B.add(g2, M.grLinen, mtx(cx2, h - 0.31 + 2.2, cz2)); }
    // windows on the walls facing the riad, some lit at night
    for (const [fx, fz, nx, nz, L] of [[cx, z0, 0, -1, w], [cx, z1, 0, 1, w], [x0, cz, -1, 0, d], [x1, cz, 1, 0, d]]) { if (fx * nx + fz * nz > 0) continue; const nwin = Math.floor(L / 3.2);
      for (let i = 0; i < nwin; i++) for (let fl = 0; fl < (h > 7.2 ? 2 : 1); fl++) { if (R() < 0.4) continue; const t = -L / 2 + (i + 0.5) * L / nwin, wx = nx ? fx + nx * 0.02 : fx + t, wz = nz ? fz + nz * 0.02 : fz + t;
        B.add(new THREE.PlaneGeometry(0.7, 1.05), R() < 0.4 ? winL : winD, mtx(wx, h - 0.3 - 1.25 - fl * 3.1, wz, 0, Math.atan2(nx, nz), 0)); } }
    // a lantern or two on some roof terraces after dark (halo group 2)
    for (let q = 0; q < 2; q++) if (R() < 0.38) { const lx = lerp(x0 + 0.8, x1 - 0.8, R()), lz = lerp(z0 + 0.8, z1 - 0.8, R()); halo(lx, h - 0.3 + 0.45, lz, 0.6 + R() * 0.4, [1, 0.62, 0.32], 2); }
    if (R() < 0.18) { const fx = R() < 0.5 ? x0 : x1, s = fx === x0 ? -1 : 1, sc = 1.4 + R(); B.add(new THREE.PlaneGeometry(sc * 1.4, sc), M.grBougC, mtx(fx + s * 0.03, h - 0.3 - sc * 0.3, lerp(z0 + 1, z1 - 1, R()), 0, s * PI / 2, 0)); }
  };
  // the near ring: plots on a 9 m grid with lanes between, out to ~85 m
  const near = [], G = 9;
  for (let gx = -10; gx <= 10; gx++) for (let gz = -10; gz <= 10; gz++) { const x0 = gx * G + (R() - 0.5) * 2, z0 = gz * G + (R() - 0.5) * 2, x1 = x0 + G - 1.2 - R() * 2.2, z1 = z0 + G - 1.2 - R() * 2.2, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (Math.hypot(cx, cz) > 88 || inRiad(cx, cz, 4) || x1 > -GR.OX - 2.5 && x0 < GR.OX + 2.5 && z1 > -35 && z0 < GR.OZ1 + 2.5) continue; if (R() < 0.12) continue;
    // lower than the riad's roof (8.45), and lower still in the daybed's view to the south-east, so the view opens over the roofs
    const bv = (Math.atan2(cx - GR.bed.x, -(cz - GR.bed.z)) / DEG + 360 + GR.BEAR) % 360, inView = bv > 95 && bv < 215, dist = Math.hypot(cx - GR.bed.x, cz - GR.bed.z);
    let h = 5.4 + R() * 2.6 + (R() < 0.12 ? 1.6 : 0); if (inView) h = Math.min(h, 5.2 + dist * 0.035 + R() * 0.6); block(x0, x1, z0, z1, h, true); near.push([cx, cz]); }
  for (const m of B.build(scene, 'grMedinaNear')) m.userData.noEnv = true;
  // the far field: instanced blocks with a colour each, 90-700 m
  const cityI = stdMat('grCityI', { map: CT ? CT.map : null, roughness: 0.92, metalness: 0, tile: 1, envMapIntensity: 0.05 }, { noWet: true, key: 'grcityi' });
  { const N = 1600, g = boxF(1, 1, 1); g.translate(0, 0.5, 0); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 3); const im = new THREE.InstancedMesh(g, cityI, N), d = new THREE.Object3D(); let n = 0;
    for (let i = 0; i < N * 3 && n < N; i++) { const a = R() * TAU, r = 90 + Math.pow(R(), 0.8) * 620, x = Math.sin(a) * r, z = -Math.cos(a) * r; if (inRiad(x, z, 6)) continue;
      const w = 6 + R() * 12, dd = 6 + R() * 12, h = 5.5 + R() * 4.5; d.position.set(x, -0.3, z); d.rotation.set(0, (R() - 0.5) * 0.25, 0); d.scale.set(w, h, dd); d.updateMatrix(); im.setMatrixAt(n, d.matrix);
      im.setColorAt(n, new THREE.Color(tints[Math.floor(R() * tints.length)]).convertSRGBToLinear().multiplyScalar(0.92 + R() * 0.12)); if (r < 400 && R() < 0.12) halo(x + (R() - 0.5) * w * 0.6, h - 0.3 + 0.5, z + (R() - 0.5) * dd * 0.6, 1.2, [1, 0.62, 0.32], 2); n++; }
    im.count = n; im.frustumCulled = false; im.castShadow = false; im.receiveShadow = true; im.userData.noEnv = true; im.name = 'grMedinaFar'; scene.add(im); STATS.draws++; GR.far = im; }
  // palms and olives among the roofs
  const pl = [], ol = [];
  for (let i = 0; i < 260; i++) { const a = R() * TAU, r = 18 + Math.pow(R(), 0.7) * 560, x = Math.sin(a) * r, z = -Math.cos(a) * r; if (inRiad(x, z, 3)) continue; (R() < 0.7 ? pl : ol).push([x, -0.3, z, R() < 0.7 ? 11 + R() * 7 : 6 + R() * 3, 1, 0.85 + R() * 0.12]); }
  GR.palmsFar = grCardMesh(pl, PH_IMG.gr_palm, 'palmF', 0.4); GR.olives = grCardMesh(ol, PH_IMG.gr_olive, 'olive', 0.4); for (const o of [GR.palmsFar, GR.olives]) if (o) o.userData.noEnv = true;
}
// ---------- the distant views: Ollie's medina roofs all round at 1.1 km, his snowy Atlas along the southern horizon at 12 km, the Koutoubia ----------
const GR_BAND_FS = `uniform sampler2D tMap; uniform float uFeather; uniform vec3 uK; uniform vec3 uHazeCol, uHazeSun, uSunDir; uniform float uHz; uniform float uNight; uniform float uLights; varying vec2 vUv; varying vec3 vW;
void main() { vec4 t = texture2D(tMap, vUv); t.a *= uFeather > 0.0 ? smoothstep(0.0, uFeather, vUv.x) * (1.0 - smoothstep(1.0 - uFeather, 1.0, vUv.x)) : 1.0; if (t.a < 0.01) discard; vec3 c = pow(t.rgb, vec3(2.2)) * uK;
  vec3 V = normalize(vW - cameraPosition); vec3 hz = mix(uHazeCol, uHazeSun, pow(max(dot(normalize(V.xz), normalize(uSunDir.xz + vec2(1e-4))), 0.0), 4.0)); c = mix(c, hz, uHz);
  vec2 cell = floor(vUv * vec2(240.0, 20.0)); float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453); vec2 f = fract(vUv * vec2(240.0, 20.0)) - 0.5;
  c += vec3(1.0, 0.62, 0.32) * step(0.97, h) * (1.0 - smoothstep(0.1, 0.35, length(f))) * uLights * (1.0 - smoothstep(0.3, 0.75, vUv.y)) * t.a;
  gl_FragColor = vec4(c, t.a);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;
function grBand(img, R, b0, b1, y0, y1, rep, key, hz, fe) {
  if (!img) return null; const n = 96, P = [], T = [], I = [];
  for (let i = 0; i <= n; i++) { const t = i / n, [dx, dz] = grDir(lerp(b0, b1, t)); P.push(dx * R, y0, dz * R, dx * R, y1, dz * R); T.push(t * rep, 0, t * rep, 1); if (i < n) { const q = i * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
  const U = Object.assign({}, SHU, { tMap: { value: img }, uFeather: { value: fe || 0 }, uK: { value: new THREE.Vector3(1, 1, 1) }, uHz: { value: hz }, uNight: { value: 0 }, uLights: { value: 0 } });
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: GR_BAND_FS });
  m.name = 'grBand_' + key; const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -1; mesh.name = 'grBand_' + key; scene.add(mesh); STATS.draws++; return { mesh, U };
}
function grDistant() {
  // the medina photo: horizon about 60% of the way down the strip; 3 copies of the mirrored pair round the full circle (each pair is about 116 degrees wide)
  { const R = 1100, h = R * Math.tan(7.3 * DEG), yH = 9.6, vb = 0.39; GR.bandM = grBand(GR.img.medina, R, 0, 360, yH - h * vb, yH + h * (1 - vb), 3, 'medina', 0.22); }
  // the Atlas: 12 km out, over bearings 120-240, peaks about 5.5 degrees up from the roof
  { const R = 12000, y1 = 9.6 + R * Math.tan(8.2 * DEG), y0 = 9.6 - R * Math.tan(0.8 * DEG); GR.bandA = grBand(GR.img.atlas, R, 118, 242, y0, y1, 1, 'atlas', 0.3, 0.16); if (GR.bandA) GR.bandA.mesh.renderOrder = -2; }
  // the Koutoubia: a cut-out at 820 m, 77 m tall to the tip of its finial, facing the riad; floodlit at night
  { const im = PH_IMG.gr_minaret; if (im) { const [dx, dz] = grDir(104), D = 820, H = 82, W = H * im.width / im.height, t = kitImgTex(im, false);
      const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: col(0xffc890), emissiveIntensity: 0, alphaTest: 0.5, roughness: 0.9, metalness: 0, envMapIntensity: 0.05, side: THREE.DoubleSide }); m.name = 'grKout'; m.dithering = true; m.userData.tile = 1; m.userData.cast = false;
      patchStd(m, { noWet: true, key: 'grkout', a2c: true }); MATS.grKout = m;
      const g = new THREE.PlaneGeometry(W, H); g.translate(0, H / 2, 0); const mesh = new THREE.Mesh(g, m); mesh.position.set(dx * D, -2, dz * D); mesh.rotation.y = Math.atan2(-dx, -dz); mesh.name = 'grKoutoubia'; mesh.userData.noEnv = true; scene.add(mesh); STATS.draws++; GR.kout = mesh; } }
}
// ---------- life in the sky and on the water: swifts circling high over the courtyard, rose petals drifting on the fountain, the odd aircraft at night ----------
function grLife() {
  const M = MATS;
  { const g = new THREE.BufferGeometry(), P = [-0.0, 0, 0.06, -0.19, 0, -0.05, 0.0, 0, -0.01, 0.0, 0, 0.06, 0.0, 0, -0.01, 0.19, 0, -0.05, 0, 0, 0.06, 0, 0, -0.01, 0, 0, -0.13];
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
    const m = new THREE.MeshBasicMaterial({ color: 0x1a1612, side: THREE.DoubleSide, transparent: true, opacity: 1 }); m.name = 'grSwift';
    const im = new THREE.InstancedMesh(g, m, 9); im.frustumCulled = false; im.castShadow = false; im.name = 'grSwifts'; scene.add(im); STATS.draws++; GR.swifts = im; GR.swiftP = [];
    const R = grRng(5); for (let i = 0; i < 9; i++) GR.swiftP.push({ r: 14 + R() * 30, h: 22 + R() * 30, w: (0.25 + R() * 0.35) * (R() < 0.5 ? 1 : -1), ph: R() * TAU, cx: (R() - 0.5) * 30, cz: (R() - 0.5) * 30, s: 1.0 + R() * 0.4 }); }
  { const g = new THREE.PlaneGeometry(0.035, 0.028), im = new THREE.InstancedMesh(g, M.grPetal, 12); im.frustumCulled = false; im.castShadow = false; im.name = 'grPetals'; scene.add(im); STATS.draws++; GR.petals = im; GR.petalP = [];
    const R = grRng(9); for (let i = 0; i < 12; i++) GR.petalP.push({ r: 0.62 + R() * 0.35, a: R() * TAU, w: (0.02 + R() * 0.04) * (R() < 0.6 ? 1 : -1), rot: R() * TAU }); }
  { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)); const m = new THREE.PointsMaterial({ color: 0xffe0d0, size: 2.5, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
    const p = new THREE.Points(g, m); p.frustumCulled = false; p.name = 'grPlane'; scene.add(p); GR.plane = p; GR.planeT = 0; }
}
function grOutside() { grWater(); grGarden(); grMedina(); grDistant(); grLife(); }
