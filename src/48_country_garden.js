// ===================== 48 COUNTRY HOUSE: THE GARDEN UNDER SNOW (terrace, parterre, trees, the distant park, falling snow) =====================
const DR_G = -0.35;
function drGarden() {
  const B = SB, G = DR_G, St = MATS.drStone, Sn = MATS.drPlainSnow;
  { const g = planeM(1800, 1800); g.rotateX(-PI / 2); B.add(g, MATS.drSnow, mtx(-880, G, 0)); }
  // terrace balustrade with urns on the piers and an opening down to the lawn
  const bx = -9.0, segs = [[-15, -0.2], [1.7, 17]], bal = [[0, 0], [0.07, 0], [0.07, 0.04], [0.05, 0.06], [0.045, 0.1], [0.075, 0.22], [0.08, 0.3], [0.06, 0.4], [0.035, 0.48], [0.045, 0.52], [0.06, 0.56], [0.06, 0.61], [0, 0.61]];
  const urn = (x, y, z, s) => { B.add(latheG([[0, 0], [0.14, 0], [0.14, 0.06], [0.08, 0.1], [0.07, 0.18], [0.1, 0.22], [0.2, 0.32], [0.24, 0.42], [0.22, 0.5], [0.25, 0.52], [0.25, 0.56], [0, 0.56]].map(p => [p[0] * s, p[1] * s]), 14), St, mtx(x, y, z)); B.add(ellG(0.24 * s, 0.07 * s, 0.24 * s, 12, 6), Sn, mtx(x, y + 0.56 * s, z)); };
  for (const [z0, z1] of segs) { const L = z1 - z0, zc = (z0 + z1) / 2; addBox(B, St, 0.42, 0.14, L, bx, G + 0.07, zc); addBox(B, St, 0.34, 0.1, L, bx, G + 0.8, zc); B.add(roundBoxG(0.36, 0.07, L, 0.03, 2), Sn, mtx(bx, G + 0.865, zc));
    for (let z = z0 + 0.25; z < z1 - 0.15; z += 0.26) { const near = Math.abs(((z - z0) % 4) - 2) > 1.8; if (near) continue; B.add(latheG(bal, 8), St, mtx(bx, G + 0.14, z)); }
    for (let z = z0; z <= z1 + 0.01; z += 4) { const zz = Math.min(z, z1); addBox(B, St, 0.46, 0.95, 0.46, bx, G + 0.475, zz); B.add(roundBoxG(0.5, 0.08, 0.5, 0.035, 2), Sn, mtx(bx, G + 0.98, zz)); } }
  for (const z of [-0.2, 1.7]) urn(bx, G + 0.95, z, 1.25);
  // the parterre: clipped yew under a crust of snow, box-edged beds and topiary cones
  const hedge = (x0, z0, x1, z1, h, t) => { const w = Math.abs(x1 - x0) || t, d = Math.abs(z1 - z0) || t, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; addBox(B, MATS.drYew, w, h, d, cx, G + h / 2, cz); B.add(roundBoxG(w + 0.05, 0.1, d + 0.05, 0.045, 2), Sn, mtx(cx, G + h + 0.025, cz)); };
  for (const x of [-13, -31]) { hedge(x, -12, x, -0.4, 1.15, 0.75); hedge(x, 1.9, x, 14, 1.15, 0.75); }
  for (const z of [-12, 14]) hedge(-13, z, -31, z, 1.15, 0.75);
  for (const [cx, cz] of [[-18.2, -6], [-25.8, -6], [-18.2, 7.7], [-25.8, 7.7]]) { const r = 2.6; hedge(cx - r, cz - r, cx + r, cz - r, 0.45, 0.32); hedge(cx - r, cz + r, cx + r, cz + r, 0.45, 0.32); hedge(cx - r, cz - r + 0.2, cx - r, cz + r - 0.2, 0.45, 0.32); hedge(cx + r, cz - r + 0.2, cx + r, cz + r - 0.2, 0.45, 0.32); B.add(new THREE.ConeGeometry(0.45, 1.5, 10), MATS.drYew, mtx(cx, G + 0.75, cz)); B.add(new THREE.ConeGeometry(0.22, 0.55, 10), Sn, mtx(cx, G + 1.25, cz)); }
  for (const [x, z] of [[-13, -12], [-13, 14], [-31, -12], [-31, 14], [-13, -1.0], [-13, 2.5], [-31, -1.0], [-31, 2.5]]) { B.add(new THREE.ConeGeometry(0.62, 2.5, 12), MATS.drYew, mtx(x, G + 1.25, z)); B.add(new THREE.ConeGeometry(0.3, 0.95, 12), Sn, mtx(x, G + 2.05, z)); }
  { addBox(B, St, 0.7, 0.9, 0.7, -22, G + 0.45, 0.75); B.add(roundBoxG(0.74, 0.07, 0.74, 0.03, 2), Sn, mtx(-22, G + 0.93, 0.75)); urn(-22, G + 0.9, 0.75, 1.5); }
  // trees: winter oaks and limes and a great cedar on the lawns, more beyond in the park
  const card = (k, x, z, h) => { const t = DR.img[k]; if (!t) return; const asp = t.image.width / t.image.height, g = new THREE.PlaneGeometry(h * asp, h); g.translate(0, h / 2, 0); B.add(g, MATS[{ oak: 'drOak', lime: 'drLime', cedar: 'drCedar' }[k]], mtx(x, G - 0.02 * h, z, 0, Math.atan2(-x, -z), 0)); };
  for (const [k, x, z, h] of [['cedar', -40, -19, 16], ['oak', -47, 21, 17], ['oak', -74, -37, 19], ['lime', -60, 4, 18], ['lime', -86, 24, 17], ['oak', -104, 50, 19], ['lime', -124, -54, 18], ['oak', -146, -10, 20], ['cedar', -98, -72, 16], ['oak', -21, -31, 15], ['lime', -25, 34, 16], ['oak', -170, 32, 19], ['lime', -62, -62, 15], ['oak', -36, 46, 15]]) card(k, x, z, h);
  RNG = mulberry32(1925); for (let i = 0; i < 40; i++) { const a = rnd(-1.35, 1.35), d = rnd(190, 460); card(pick(['oak', 'lime', 'oak', 'cedar']), -Math.cos(a) * d, Math.sin(a) * d, rnd(12, 21)); }
}
// the distant park and downs: Ollie's misty treeline on a far curtain, behind everything
function drParkBand() {
  if (!DR.img.park) return; const R = 720, Hh = 78, g = new THREE.CylinderGeometry(R, R, Hh, 64, 1, true, -PI / 2 - 1.35, 2.7), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 3);
  const m = new THREE.MeshBasicMaterial({ map: DR.img.park, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: 0xffffff }); const mesh = new THREE.Mesh(g, m); mesh.position.set(0, DR_G - 3 + Hh / 2, 0); mesh.renderOrder = 1; scene.add(mesh); DR.park = mesh;
}
// falling snow outside the windows (it never falls in the room)
function drSnowInit() {
  const N = 4200, p = new Float32Array(N * 3), s = new Float32Array(N); for (let i = 0; i < N; i++) { const near = i < 2600; p[i * 3] = near ? rnd(-14, -5.3) : rnd(-34, -14); p[i * 3 + 1] = rnd(0, 12.4); p[i * 3 + 2] = near ? rnd(-9, 12) : rnd(-18, 20); s[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const U = { uT: SHU.uTime, uDrift: { value: new THREE.Vector2() }, uScale: HALO_SCALE, uCol: { value: new THREE.Color(0.8, 0.85, 0.9) }, uAmt: { value: 1 }, uG: { value: DR_G } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'attribute float aS; uniform float uT; uniform vec2 uDrift; uniform float uScale; uniform float uAmt; uniform float uG; varying float vA;\nvoid main(){ vec3 p = position; float fall = 0.45 + aS * 0.45; p.y = mod(p.y - uT * fall, 12.4) + uG; p.x += sin(uT * (0.6 + aS) + aS * 40.0) * 0.22 + uDrift.x * (0.6 + aS * 0.8); p.z += cos(uT * (0.5 + aS * 0.7) + aS * 23.0) * 0.25 + uDrift.y * (0.6 + aS * 0.8); p.z = position.z > -9.0 && position.z < 12.0 && position.x > -14.0 ? mod(p.z + 9.0, 21.0) - 9.0 : mod(p.z + 18.0, 38.0) - 18.0; p.x = min(p.x, -5.1);\n vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; float d = -mv.z; gl_PointSize = clamp((0.022 + aS * 0.02) * uScale / max(d, 0.1), 0.0, 18.0); vA = step(aS, uAmt) * (1.0 - smoothstep(9.0, 50.0, d)) * smoothstep(0.3, 1.2, d); }',
    fragmentShader: 'uniform vec3 uCol; varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(uCol, vA * (1.0 - r) * 0.92); }' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 3; scene.add(pts); DR.snow = pts; DR.snowU = U;
  // the glow of the windows on the snow after dark
  DR.spill = []; for (const zc of DR.wins) { const g2 = new THREE.PlaneGeometry(4.6, 2.4); g2.rotateX(-PI / 2); const m2 = new THREE.MeshBasicMaterial({ map: TEX.drSpill, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, toneMapped: false }); const ms = new THREE.Mesh(g2, m2); ms.position.set(-7.2, DR_G + 0.025, zc); ms.renderOrder = 2; scene.add(ms); DR.spill.push(m2); }
}
