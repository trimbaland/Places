// ===================== 51 PORTO CERVO: THE MARINA (water, neighbouring yachts, quays, village, church, granite hills, trees, clouds) =====================
// The basin is an ellipse of water round the yacht (village quay ~180 m ahead at -Z), opening to the sea through a channel to the right (+X),
// where the sun goes down. Pontoon rows of yachts either side of ours; superyachts stern-to along the village quay.
const PC_BASIN = { cx: -25, cz: -30, rx: 185, rz: 80 };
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
  const hf = renderer.capabilities.isWebGL2 && (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'));
  PC.reflRT = new THREE.WebGLRenderTarget(1024, 1024, { stencilBuffer: true, type: hf ? THREE.HalfFloatType : THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
  PC.reflCam = new THREE.PerspectiveCamera(); PC.reflTM = new THREE.Matrix4(); PC.reflHide = [];
  PC.wU = { tN: { value: TEX.waterN }, tRefl: { value: PC.reflRT.texture }, uTM: { value: PC.reflTM }, uLP: { value: PC.wLP }, uLC: { value: PC.wLC }, uNL: { value: 0 }, uWAmp: { value: 1 } };
  const m = stdMat('pcWater', { color: 0x000000, roughness: 0.9, metalness: 0, envMapIntensity: 0, tile: 1, cast: false }, { key: 'pcwt2', noWet: true, extraUniforms: PC.wU,
    fragPars: 'uniform sampler2D tN, tRefl; uniform mat4 uTM; uniform vec4 uLP[20]; uniform vec3 uLC[20]; uniform int uNL; uniform float uWAmp; uniform vec3 uAmbCol;\n' + GLSL_SPECAA,
    afterNormal: `{ vec2 p = vWPos.xz; float t = uTime; float dist = length(vWPos - cameraPosition);
      vec2 n1 = texture2D(tN, p * 0.032 + vec2(t * 0.006, t * 0.004)).xy * 2.0 - 1.0;
      vec2 n2 = texture2D(tN, p * vec2(0.085, 0.11) - vec2(t * 0.007, -t * 0.009)).xy * 2.0 - 1.0;
      vec2 n3 = texture2D(tN, p * 0.36 + vec2(-t * 0.02, t * 0.014)).xy * 2.0 - 1.0;
      vec2 d = (n1 * 0.6 + n2 * 0.5 + n3 * 0.35 * (1.0 - smoothstep(3.0, 25.0, dist))) * uWAmp * mix(0.2, 0.1, smoothstep(6.0, 200.0, dist));
      normal = normalize((viewMatrix * vec4(normalize(vec3(d.x, 1.0, d.y)), 0.0)).xyz); }`,
    afterEmissive: `{ vec3 Vw = normalize(vWPos - cameraPosition); vec3 nW = inverseTransformDirection(normal, viewMatrix); float dist = length(vWPos - cameraPosition);
      float cosT = max(dot(-Vw, nW), 0.0), fr = 0.03 + 0.97 * pow(1.0 - cosT, 4.0);
      vec4 pr = uTM * vec4(vWPos, 1.0); vec2 ruv = pr.xy / pr.w + vec2(nW.x * 0.5, nW.z * 1.8) * 0.17;
      vec2 bl = vec2(0.0, 0.0035 + 0.006 * smoothstep(8.0, 120.0, dist)); vec3 refl = (texture2D(tRefl, clamp(ruv, vec2(0.001), vec2(0.999))).rgb * 2.0 + texture2D(tRefl, clamp(ruv + bl, vec2(0.001), vec2(0.999))).rgb + texture2D(tRefl, clamp(ruv - bl, vec2(0.001), vec2(0.999))).rgb) * 0.25;
      vec3 body = uAmbCol * vec3(0.05, 0.15, 0.16) + uSunCol * vec3(0.004, 0.016, 0.018) * smoothstep(0.0, 0.25, uSunDir.y);
      vec3 ls = vec3(0.0); vec3 R = reflect(Vw, nW);
      float sv = specVar(nW); for (int i = 0; i < 20; i++) { if (i >= uNL) break; vec3 L = uLP[i].xyz - vWPos; float ld = length(L); L /= ld; ls += uLC[i] * powAA(max(dot(R, L), 0.0), uLP[i].w, sv) * (30.0 / (15.0 + ld)); }
      totalEmissiveRadiance += (refl + ls) * fr + body * (1.0 - fr); }` });
  const g = new THREE.CircleGeometry(9000, 96); g.rotateX(-PI / 2); const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; mesh.userData.noEnv = true; mesh.renderOrder = -1; scene.add(mesh); PC.water = mesh;
  mesh.onBeforeRender = (r, sc, cam) => pcReflect(cam);
}
// the mirror pass: the scene seen from the camera reflected in the water plane, clipped at the surface, rendered once per frame.
// In a headset each eye gets its own mirror: one mirror shared by both eyes puts the reflections at the wrong depth for the
// right eye, which reads as a blurred, doubled sea. three calls onBeforeRender once per eye, so the uniforms follow the eye.
function pcReflect(cam) {
  const xr = renderer.xr.isPresenting, eye = xr && cam.viewport && cam.viewport.x > 0 ? 1 : 0;
  if (!PC.reflRTs) { PC.reflRTs = [PC.reflRT, PC.reflRT.clone()]; PC.reflTMs = [PC.reflTM, new THREE.Matrix4()]; PC.reflFs = [-1, -1]; }
  PC.wU.tRefl.value = PC.reflRTs[eye].texture; PC.wU.uTM.value = PC.reflTMs[eye];
  if (PC.reflBusy || (xr && PC.reflFs[eye] === PC.frame)) return; PC.reflFs[eye] = PC.frame;
  const C = PC.reflCam, cp = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld); if (cp.y < 0.05) return;
  const rot = new THREE.Matrix4().extractRotation(cam.matrixWorld), look = new THREE.Vector3(0, 0, -1).applyMatrix4(rot).add(cp), up = new THREE.Vector3(0, 1, 0).applyMatrix4(rot);
  C.position.set(cp.x, -cp.y, cp.z); C.up.set(up.x, -up.y, up.z); C.lookAt(look.x, -look.y, look.z); C.near = cam.near; C.far = cam.far; C.updateMatrixWorld(); C.projectionMatrix.copy(cam.projectionMatrix); C.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
  PC.reflTMs[eye].set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(C.projectionMatrix).multiply(C.matrixWorldInverse);
  const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0).applyMatrix4(C.matrixWorldInverse), cv = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), P = C.projectionMatrix.elements;
  const q = new THREE.Vector4((Math.sign(cv.x) + P[8]) / P[0], (Math.sign(cv.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]); cv.multiplyScalar(2 / cv.dot(q)); P[2] = cv.x; P[6] = cv.y; P[10] = cv.z + 1 - 0.003; P[14] = cv.w;
  PC.reflBusy = true; PC.water.visible = false; for (const o of PC.reflHide) o.visible = false;
  const rt = renderer.getRenderTarget(), xe = renderer.xr.enabled, sa = renderer.shadowMap.autoUpdate, tm = renderer.toneMapping;
  renderer.xr.enabled = false; renderer.shadowMap.autoUpdate = false; renderer.toneMapping = THREE.NoToneMapping;
  try { renderer.setRenderTarget(PC.reflRTs[eye]); renderer.state.buffers.depth.setMask(true); renderer.clear(); renderer.render(scene, C); }
  finally { renderer.xr.enabled = xe; renderer.shadowMap.autoUpdate = sa; renderer.toneMapping = tm; renderer.setRenderTarget(rt); if (cam.viewport) renderer.state.viewport(cam.viewport);
    for (const o of PC.reflHide) o.visible = true; PC.water.visible = true; PC.reflBusy = false; } }

// ---------- neighbouring yachts: motor yachts and sloops, each in its own group so it rocks on its own ----------
function pcBoatWrap(B, o) { const BM = o.M || mtx(o.x, 0, 0), A = (g, m, M) => B.add(g, m, M ? BM.clone().multiply(M) : BM), W = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(BM).toArray(); return [A, W]; }
function pcMotorYacht(B, o) { // o: { x or M (base matrix), z0, L, hb, hull, sup, dk (deck y), fly }; built round x = 0 in its own frame
  const [A, W] = pcBoatWrap(B, o), L = o.L, hb = o.hb, D = o.dk, z0 = o.z0, BM = o.M || mtx(o.x, 0, 0), gs = o.sup || MATS.pcGelS;
  const H = { z0, L, hb, hbT: hb * 0.94, sh0: D + 0.45, sh1: D + 1.65, kd: 1.5, rake: 2.6, tr: D };
  A(pcHullGeo(H), o.hull); if (o.hull !== MATS.pcNavyH) A(pcHullGeo(Object.assign({}, H, { cut: 0.14, tr: 0.14 })), MATS.pcNavyH, mtx(0, 0, -0.004, 0, 0, 0, 1.006, 1, 1));
  for (const s of [1, -1]) { const pts = []; for (let i = 0; i <= 18; i++) { const z = z0 + 0.15 + i / 18 * L * 0.9, t = (z - z0) / L; pts.push([s * (pcHB(H, z) * 1.012 + 0.02), D - 0.28 + 0.9 * t * t, z]); } A(pcRibbonG(pts, 0.07, 0.06), MATS.pcChrome); }
  pcHullWindows(B, H, 0, [0.42, 0.5, 0.58].map(k => z0 + L * k), D - 0.75, BM);
  A(pcPolyG(pcDeckOutline(H, 0.09), D, 0.42, 1.6), MATS.pcDeck);
  A(pcPlanG(pcRoundRect(-hb * 0.92, z0 - 1.8, hb * 0.92, z0 + 0.05, 0.5), 0.1, 0.3, 0.03), gs); A(pcPolyG(pcRoundRect(-hb * 0.9, z0 - 1.75, hb * 0.9, z0, 0.48), 0.402, 0.42, 1.6), MATS.pcDeck);
  const z1 = z0 + L * 0.3, z2 = z0 + L * 0.67, y0 = D + 2.2, w = hb * 1.42;
  A(pcProfG([[z1, D], [z2 + 2.4, D], [z2 + 2.4, D + 0.55], [z2 + 0.3, y0], [z1 + 0.3, y0]], w), gs);
  A(pcProfG([[z1 + 0.7, D + 0.95], [z2 + 0.3, D + 0.95], [z2 + 2.0, D + 0.72], [z2 + 0.2, y0 - 0.22], [z1 + 0.7, y0 - 0.22]], w + 0.05, 0.02), MATS.pcTint);
  A(pcPlanG(pcRoundRect(-hb * 0.93, z0 + 1.2, hb * 0.93, z2 + 0.6, 1.0), y0, 0.22, 0.05), gs);
  for (const x of [-hb * 0.55, 0, hb * 0.55]) for (const zz of [z0 + 2.0, z0 + 3.6]) A(cylG(0.05, 0.05, 0.01, 10), PC.lit.down, mtx(x, y0 - 0.005, zz));
  if (o.fly !== false) { const zf = z1 + 0.9, y1 = y0 + 0.22;
    A(pcProfG([[zf, y1], [z2 - 0.5, y1], [z2 - 1.6, y1 + 1.0], [zf, y1 + 0.95]], w * 0.8), gs); A(pcProfG([[z2 - 1.5, y1 + 0.92], [z2 - 0.55, y1 + 0.18], [z2 - 1.0, y1 + 0.18], [z2 - 1.75, y1 + 0.92]], w * 0.82, 0.02), MATS.pcTint);
    A(pcPlanG(pcRoundRect(-hb * 0.78, zf - 2.2, hb * 0.78, zf + 3.6, 0.9), y1 + 2.05, 0.14, 0.05), gs);
    for (const s of [-1, 1]) A(pcProfG([[zf - 0.3, y1], [zf + 0.5, y1], [zf + 0.2, y1 + 2.06], [zf - 0.5, y1 + 2.06]], 0.2, 0.04), gs, mtx(s * hb * 0.72, 0, 0));
    A(ellG(0.42, 0.36, 0.42, 16, 10), gs, mtx(-hb * 0.3, y1 + 2.55, zf + 1.6)); A(ellG(0.34, 0.3, 0.34, 16, 10), gs, mtx(hb * 0.3, y1 + 2.5, zf + 2.2));
    A(cylG(0.03, 0.05, 1.6, 8), gs, mtx(0, y1 + 2.9, zf + 0.6, -0.2, 0, 0));
    const fr = []; for (const [x, z] of [[-hb * 0.8, zf - 2.4], [-hb * 0.82, z1 - 0.2], [hb * 0.82, z1 - 0.2], [hb * 0.8, zf - 2.4]]) fr.push([x, y1 + 0.95, z]); A(pcTubeG(fr, 0.018, 6), MATS.pcChrome); }
  for (const s of [1, -1]) { const rp = []; for (let z = z0 + 0.2; z < z0 + L * 0.95; z += 1.6) { const x = s * (pcHB(H, z) - 0.06), y1 = Math.max(D + 1.0, pcSH(H, z) + 0.42); rp.push([x, y1, z]); A(cylG(0.013, 0.013, y1 - pcSH(H, z), 6), MATS.pcChrome, mtx(x, (y1 + pcSH(H, z)) / 2, z)); } A(pcTubeG(rp, 0.02, 6), MATS.pcChrome); }
  A(boxG(hb * 1.7, 0.012, 0.012), PC.lit.led, mtx(0, D - 0.05, z0 - 0.002));
  if (o.fend) for (const zz of o.fend) { const x = o.fend.side * (pcHB(H, zz) + 0.16); A(pcCushG(0.26, 0.7, 0.26, 0.12), MATS.pcFender, mtx(x, D - 0.6, zz)); }
  // lit windows after dusk
  for (const s of [1, -1]) A(new THREE.PlaneGeometry((z2 - z1) * 0.7, 0.5), MATS.pcWinOn, mtx(s * (w / 2 + 0.035), D + 1.45, (z1 + z2) / 2, 0, s * PI / 2, 0), { color: new THREE.Color(1, rnd(0.4, 1), 1) });
  PC.boatWin.push(W(0, D + 1.4, z1 + 1.5), W(0, D + 1.4, (z1 + z2) / 2)); const hp = W(0, y0 - 0.1, z0 + 2.4); halo(hp[0], hp[1], hp[2], 0.6, [1, 0.8, 0.55], 2); PC.wl.push([hp[0], hp[1], hp[2], 0.8]);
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
  const near = [{ t: 'm', x: -9.5, z0: -8.5, L: 31, hb: 3.6, hull: MATS.pcNavyH, dk: 1.75, flip: true, fend: Object.assign([-6, -2, 2], { side: 1 }) }, { t: 's', x: -17.4, z0: 1.0, L: 16, hb: 2.3, mast: 21 },
    { t: 'm', x: -25.0, z0: 0.5, L: 26, hb: 3.3, hull: MATS.pcGel, dk: 1.5 }, { t: 's', x: 17.0, z0: 1.2, L: 15, hb: 2.2, mast: 19, hull: MATS.pcNavyH }, { t: 's', x: 23.6, z0: 1.8, L: 17, hb: 2.4, mast: 22 },
    { t: 's', x: 31.0, z0: 0.6, L: 16, hb: 2.3, mast: 20 }];
  for (const o of near) { const B = new Builder(), g = new THREE.Group(), zc = o.z0 + o.L / 2, ob = o.flip ? Object.assign({}, o, { M: mtx(o.x, 0, o.z0 + o.L, 0, PI, 0), z0: 0, fend: o.fend ? Object.assign(o.fend.map(z => o.z0 + o.L - z), { side: o.fend.side }) : null }) : o; (o.t === 'm' ? pcMotorYacht : pcSloop)(B, ob);
    const inner = new THREE.Group(); inner.position.set(-o.x, 0, -zc); g.position.set(o.x, 0, zc); g.add(inner); B.build(inner, 'boat'); scene.add(g);
    PC.boats.push({ g, ph: rnd(0, 20), roll: o.t === 's' ? 0.006 : 0.0035, f: rnd(0.35, 0.5) }); }
  // the rest of the pontoon rows, still
  for (let x = -33; x > -95; x -= rnd(7, 8.5)) (Math.random() < 0.45 ? pcSloop : pcMotorYacht)(SB, { x, z0: rnd(0, 3), L: rnd(15, 26), hb: rnd(2.3, 3.3), mast: rnd(16, 22), hull: [MATS.pcGel, MATS.pcGel, MATS.pcNavyH, MATS.pcGreyH][rndi(0, 3)], dk: 1.4, fly: Math.random() < 0.6 });
  for (let x = 38; x < 95; x += rnd(7, 8.5)) (x < 52 || Math.random() < 0.45 ? pcSloop : pcMotorYacht)(SB, { x, z0: rnd(0, 3), L: rnd(15, 26), hb: rnd(2.3, 3.3), mast: rnd(16, 22), hull: [MATS.pcGel, MATS.pcGel, MATS.pcNavyH, MATS.pcGreyH][rndi(0, 3)], dk: 1.4, fly: Math.random() < 0.6 });
  // the finger pontoon across the empty berth to starboard, and the ends of the others
  for (const x of [-21.2, 12.9, 20.3, 27.6]) { const P = PC.PONT; SB.add(boxG(1.7, 0.9, 30), MATS.pcFloat, mtx(x, P - 0.5, 16)); const g = pcPolyG([[x - 0.85, 1], [x + 0.85, 1], [x + 0.85, 31], [x - 0.85, 31]], P, 1, 1), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x + 0.85) / 1.7, p.getZ(i) / 0.75); SB.add(g, MATS.pcPont); SB.add(boxG(0.14, 0.62, 0.14), MATS.pcPost, mtx(x, P + 0.31, 1.6)); SB.add(boxG(0.11, 0.08, 0.11), PC.lit.dock, mtx(x, P + 0.54, 1.6));
    halo(x, P + 0.55, 1.6, 0.4, [1, 0.8, 0.55], 2); PC.wl.push([x, P + 0.55, 1.6, 0.9]); }
  // two superyachts alongside the village quay, at either end so the arcades stay in view
  for (const [x, L, hull, flip] of [[-120, 44, MATS.pcGel, false], [72, 38, MATS.pcNavyH, true]]) { const sp = pcShoreAt(x), hb = L * 0.1, tx = -sp.uz, tz = sp.ux, ry = Math.atan2(tx, tz) + (flip ? PI : 0);
    pcMotorYacht(SB, { M: mtx(sp.x - sp.ux * (hb + 2.6), 0, sp.z - sp.uz * (hb + 2.6), 0, ry, 0), z0: -L / 2, L, hb, hull, dk: 1.9, fly: true }); }
}

// ---------- terrain, quays and the promenade ----------
function buildPcTerrain() {
  const NR = 110, NA = 320, r0 = 60, r1 = 9000, pos = [], col = [], idx = [], rock = [];
  for (let i = 0; i <= NR; i++) { const r = r0 * Math.pow(r1 / r0, i / NR); for (let j = 0; j < NA; j++) { const a = j / NA * TAU, x = Math.sin(a) * r, z = -Math.cos(a) * r, h = pcLand(x, z); pos.push(x, h, z);
    const n = fbm(x * 0.02, z * 0.02, 3, 21), dry = sstep(0.58, 0.8, fbm(x * 0.006, z * 0.006, 3, 22)), wood = sstep(0.45, 0.65, fbm(x * 0.004 + 7, z * 0.004, 3, 23)), k = 0.5 + 0.22 * n - 0.24 * wood; col.push(k * (0.84 + 0.3 * dry), k * (0.92 + 0.1 * dry), k * (0.74 - 0.05 * dry));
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
// ---------- trees and bougainvillea: photo cut-outs on crossed cards ----------
function buildPcTrees() {
  const AT = { pine: 'umbrella', oak: 'holm', lentisk: 'macchia' }, mk = (k, name) => { const t = AT[k] && artHas('medtrees') ? kitImgTex(artCrop('medtrees', AT[k])) : pcImgTex(k); if (!t) return null; const m = stdMat(name, { map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85, vertexColors: true, tile: 1 }, { key: name, noWet: true, trans: 0.5 }); if (AT[k] && artHas('medtrees')) m.color.setRGB(1.55, 1.6, 1.35); return m; };
  const pine = mk('pine', 'pcPine'), oak = mk('oak', 'pcOakT'), len = mk('lentisk', 'pcLen'), cyp = mk('cypress', 'pcCyp'), bou = mk('boug2', 'pcBoug2');
  const card = (M, x, y, z, w, h, n, tint) => { if (!M) return; for (let i = 0; i < n; i++) { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); SB.add(g, M, mtx(x, y, z, 0, i * PI / n + rnd(-0.2, 0.2), 0), { color: new THREE.Color(...tint) }); } };
  // umbrella pines along the promenade and up the slopes; holm oak and lentisk scrub on the hills; a few cypresses
  for (const [sx, sz] of PC.shore) { if (Math.random() > 0.12) continue; const B = PC_BASIN, a = Math.atan2((sz - B.cz) / B.rz, (sx - B.cx) / B.rx), ux = Math.cos(a), uz = Math.sin(a), d = rnd(26, 40), x = sx + ux * d, z = sz + uz * d, s = rnd(10, 15); if (z < -60 && sx > -145 && sx < 92) continue;
    card(pine, x, pcLand(x, z) - 0.3, z, s * 1.1, s, 2, [rnd(0.85, 1), rnd(0.9, 1.05), rnd(0.85, 1)]); }
  for (let k = 0, n = 0; k < 12000 && n < 1500; k++) { const a = rnd(-PI, PI), r = 150 + Math.pow(Math.random(), 1.4) * 1300, x = Math.sin(a) * r, z = -Math.cos(a) * r, h = pcLand(x, z); if (h < 6 || pcWaterSD(x, z) > -30) continue; n++;
    const t = Math.random(), tint = [rnd(0.8, 1.0), rnd(0.85, 1.05), rnd(0.8, 0.95)];
    if (t < 0.35) { const s = rnd(8, 13); card(pine, x, h - 0.4, z, s * 1.1, s, 2, tint); } else if (t < 0.6) { const s = rnd(4, 7); card(oak, x, h - 0.3, z, s, s * 0.9, 2, tint); } else if (t < 0.95) { const s = rnd(2.5, 4.5); card(len, x, h - 0.3, z, s * 1.2, s * 0.8, 2, tint); } else { const s = rnd(9, 14); card(cyp, x, h - 0.3, z, s * 0.3, s, 2, tint); } }
  for (let k = 0, n = 0; k < 20000 && n < 2600; k++) { const a = rnd(-PI, PI), r = 150 + Math.pow(Math.random(), 1.2) * 700, x = Math.sin(a) * r, z = -Math.cos(a) * r, h = pcLand(x, z); if (h < 6 || pcWaterSD(x, z) > -32) continue; n++;
    const s = rnd(3, 7), tint = [rnd(0.62, 0.85), rnd(0.7, 0.92), rnd(0.6, 0.78)]; card(Math.random() < 0.6 ? len : oak, x, h - 0.4, z, s * 1.2, s * 0.8, 2, tint); }
  for (let k = 0, n = 0; k < 6000 && n < 260; k++) { const x = rnd(-170, 120), z = -110 - rnd(30, 260), h = pcLand(x, z); if (h < 5 || pcWaterSD(x, z) > -34) continue; n++; const s = rnd(11, 17); card(pine, x, h - 0.5, z, s * 1.15, s, 2, [rnd(0.72, 0.9), rnd(0.8, 0.98), rnd(0.72, 0.88)]); }
  pcTors();
  for (const [x, z] of PC.treeSpots) { const s = rnd(8, 13); card(pine, x, pcLand(x, z) - 0.3, z, s * 1.1, s, 2, [rnd(0.85, 1), rnd(0.9, 1.05), rnd(0.85, 1)]); }
  // bougainvillea spilling over façades, and in the planter on our pontoon
  if (bou) { const [px, py, pz] = PC.planter; for (let i = 0; i < 4; i++) { const g = new THREE.PlaneGeometry(1.1, 1.1); g.translate(0, 0.45, 0); SB.add(g, bou, mtx(px, py - 0.1, pz, 0, i * PI / 4 + 0.3, (i - 1.5) * 0.15), { color: new THREE.Color(1, 1, 1) }); } }
}
// ---------- granite tors: big weathered boulder piles on the crest behind the village, and smaller ones strewn on the slopes ----------
function pcTors() { const tor = (x, z, s0, m, k) => { for (let i = 0; i < m; i++) { const s = s0 * rnd(0.45, 1) * (i ? 0.75 : 1), bx = x + rnd(-1.2, 1.2) * s0, bz = z + rnd(-1.2, 1.2) * s0, g = lumpy(ellG(s, s * rnd(0.38, 0.62), s * rnd(0.7, 1.1), 14, 10), 0.26, 0.35 / Math.sqrt(s0), k + i);
      SB.add(g, MATS.pcRock, mtx(bx, pcLand(bx, bz) - s * rnd(0.05, 0.25) + (i > 3 ? s0 * 0.35 : 0), bz, rnd(-0.4, 0.4), rnd(TAU), rnd(-0.4, 0.4))); } };
  for (let k = 0, n = 0; k < 4000 && n < 5; k++) { const x = rnd(-180, 130), z = rnd(-300, -460), h = pcLand(x, z); if (h < 45) continue; n++; tor(x, z, rnd(6, 10), rndi(5, 8), k + 500); }
  for (let k = 0, n = 0; k < 6000 && n < 30; k++) { const a = rnd(-PI, PI), r = rnd(400, 1600), x = Math.sin(a) * r, z = -Math.cos(a) * r, h = pcLand(x, z); if (h < 40) continue;
    const hn = Math.max(pcLand(x + 40, z), pcLand(x - 40, z), pcLand(x, z + 40), pcLand(x, z - 40)); if (hn > h + 4) continue; n++; tor(x, z, rnd(6, 14) * (1 + r / 1600), rndi(4, 8), k); }
  for (let k = 0, n = 0; k < 4000 && n < 120; k++) { const a = rnd(-PI, PI), r = rnd(200, 900), x = Math.sin(a) * r, z = -Math.cos(a) * r, h = pcLand(x, z); if (h < 14 || pcWaterSD(x, z) > -40) continue; n++; tor(x, z, rnd(2, 5), rndi(1, 3), k + 99); } }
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
      vertexShader: 'attribute vec3 aC; attribute float aHz; varying vec2 vUv; varying float vHz;\n' + GLSL_UPRIGHT + 'void main(){ vUv = uv; vHz = aHz; gl_Position = projectionMatrix * viewMatrix * vec4(uprightBB(aC + cameraPosition * vec3(1.0, 0.0, 1.0), position.xy), 1.0); }',
      fragmentShader: 'uniform sampler2D tC; uniform vec3 uCSun, uCAmb, uCHaze; uniform float uCA; varying vec2 vUv; varying float vHz; void main(){ vec4 t = texture2D(tC, vUv); if (t.a < 0.01) discard; vec3 c = mix(uCAmb * 1.05, uCSun * 0.85 + uCAmb * 0.4, t.r); c = mix(c, uCHaze, vHz); gl_FragColor = vec4(c, t.a * uCA);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n gl_FragColor.rgb *= gl_FragColor.a; }' });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = -5; scene.add(mesh); };
  PC.cloudU = { uGrOn: SHU.uGrOn, uGrLift: SHU.uGrLift, uGrGain: SHU.uGrGain, uGrGam: SHU.uGrGam, uGrSat: SHU.uGrSat, uGrCon: SHU.uGrCon, uGrTame: SHU.uGrTame, uGrSoft: SHU.uGrSoft, uGradeN: SHU.uGradeN, uCSun: { value: new THREE.Color(1, 1, 1) }, uCAmb: { value: new THREE.Color(0.5, 0.55, 0.65) }, uCHaze: { value: new THREE.Color(0.7, 0.75, 0.8) }, uCA: { value: 1 } };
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
  TM('pcRock', 'pcGranT', { tile: 2.5, color: 0xb8aca4, envMapIntensity: 0.3 }, { key: 'pcrk', noWet: true }, 0xb89a86);
  stdMat('pcWhite', { color: 0xe6dccc, roughness: 0.9, tile: 1, envMapIntensity: 0.5 }, { key: 'pcwh', noWet: true });
  stdMat('pcIron', { color: 0x1c1c1e, roughness: 0.5, metalness: 0.5, tile: 1 }, { key: 'pcir', noWet: true });
  PC.lit.vil = stdMat('pcLampV', { color: 0xfff2dc, emissive: col(0xffc888), emissiveIntensity: 0, roughness: 0.4, tile: 1, cast: false }, { key: 'pclv', noWet: true });
}
