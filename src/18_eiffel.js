// ===================== 18 EIFFEL: THE EIFFEL TOWER AS A SHARED BUILDING BLOCK (v61, made for the Suite Gustave Eiffel) =====================
// eiffelTower({ x, y, z, ry }) builds the tower with its base centre at (x, y, z) (y = the Champ de Mars) and its faces turned by ry
// (ry 0: faces along the world axes). Returns { mesh, U: { gold, spark, beam }, glow, beam, update(dt) }: set U.gold (0..1, the
// amber lighting), U.spark (0..1, the white sparkle on the hour) and U.beam (0..1, the beacon) from the place's envPost.
// The structure is real geometry (four curved legs, the arches, the platforms, the tapering shaft, the campanile, each leg a four-sided
// tube), but the lattice is drawn: every face is a quad whose alpha is the ironwork (edge girders, panel struts, X-braces and the fine
// lattice inside them), each layer fading to its average coverage once it is finer than a few pixels, so it never crawls. Branch-free,
// so derivatives stay defined along the edges between faces of different kinds. Paris (20) still has its own older tower.
const EIF = {
  // legs: height, distance of each leg's centre from the axis (along x and z), the leg's half-width (real: base 124.9 m square,
  // first floor 57.6 m / 70.7 m square, second floor 115.7 m / 40.9 m square, third floor 276 m)
  ly: [0, 10, 20, 30, 40, 50, 57.6, 70, 80, 90, 100, 108, 116], lc: [50, 45.4, 41.2, 37.3, 33.8, 30.3, 27.2, 23.6, 20.8, 18.6, 16.7, 15.0, 13.5], lh: [12.5, 11.6, 10.8, 10.0, 9.2, 8.4, 7.8, 7.5, 7.2, 7.0, 6.8, 6.65, 6.5],
  // the shaft above the second floor: height and half-width
  sy: [116, 128, 140, 155, 170, 185, 200, 215, 230, 243, 255, 266, 276], sh: [16.5, 14.6, 13.0, 11.4, 10.0, 8.9, 7.9, 7.0, 6.3, 5.75, 5.3, 4.95, 4.6]
};
function eifInterp(xs, ys, x) {   // monotone cubic (Fritsch-Carlson), so the legs curve smoothly through the keyframes without overshoot
  const n = xs.length; if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1];
  let i = 0; while (x > xs[i + 1]) i++; const d = [], m = [];
  for (let k = 0; k < n - 1; k++) d.push((ys[k + 1] - ys[k]) / (xs[k + 1] - xs[k]));
  for (let k = 0; k < n; k++) m.push(k === 0 ? d[0] : k === n - 1 ? d[n - 2] : (d[k - 1] * d[k] <= 0 ? 0 : (d[k - 1] + d[k]) / 2));
  const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
}
// the ironwork. vUv.x = across the face (-1..1), vUv.y = height in metres, vHW = the face's half-width there (so um is metres from
// the face's centre line), vKind: 0 lattice face, 1 platform band, 2 arch rib, 3 solid
const EIF_GLSL = `uniform float uTimeX; uniform float uGold; uniform float uSpark; uniform float uSoft; varying float vHW; varying float vKind;
// v76: footprints are scaled by uSoft (1.9 in the headset, 1 elsewhere): at the Quest's density the ironwork's sub-pixel bars crawled
float eFW(float x) { return fwidth(x) * uSoft; }
float eAA(float d, float w, float fw) { return 1.0 - smoothstep(w - fw, w + fw, d); }
// a family of parallel bars (period s, half-width w), faded to its average once a period is under ~4 pixels
float eBars(float x, float s, float w, float fx) { float d = abs(fract(x / s) - 0.5) * s; float a = eAA(d, w, fx * 0.75 + 1e-4); return mix(min(2.0 * w / s, 1.0), a, smoothstep(2.5, 5.0, s / max(fx, 1e-4))); }
float eHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float eMask(vec2 p, float hw, float kind) {
  float y = p.y, um = p.x * hw, au = abs(um), fy = eFW(y), fu = eFW(um), fa = max(fy, fu);
  // panels: struts every 9.6 m on the lower legs, 9.7 m on the upper legs, 13.4 m on the shaft (p = the panel coordinate)
  float pitch = mix(mix(9.6, 9.68, step(57.6, y)), 13.36, step(115.7, y));
  float pc = clamp(y, 0.0, 57.6) / 9.6 + clamp(y - 57.6, 0.0, 58.1) / 9.68 + clamp(y - 115.7, 0.0, 160.3) / 13.36, t = fract(pc);
  float strut = eBars(pc * pitch, pitch, mix(0.55, 0.38, step(115.7, y)), fy);
  // the edge girders: solid columns down each corner of the face (wider low down)
  float gw = max(0.7, hw * 0.11), girder = eAA(hw - au, gw, fu * 0.75 + 1e-4);
  // a pair of girders a little inside the edges (the real corner members are lattice boxes, so each edge reads as a double line)
  float girder2 = eAA(abs(hw - gw * 2.6 - au), gw * 0.32, fu * 0.75 + 1e-4) * step(8.0, hw);
  // the X-brace in each panel, corner to corner
  float sl = pitch / sqrt(pitch * pitch + 4.0 * hw * hw), dd1 = abs(um - hw * (2.0 * t - 1.0)) * sl, dd2 = abs(um + hw * (2.0 * t - 1.0)) * sl;
  float bw = mix(0.42, 0.3, step(115.7, y)), diag = max(eAA(dd1, bw, fa + 1e-4), eAA(dd2, bw, fa + 1e-4));
  diag = mix(bw * 2.0 * 2.0 / max(pitch, 1.0) * 1.6, diag, smoothstep(2.0, 5.0, pitch / max(fa, 1e-4)));
  // the fine lattice that fills each member's web: small diamonds, 2.6 m low down to 1.3 m at the top
  float s = mix(2.6, 1.3, clamp(y / 280.0, 0.0, 1.0));
  float lat = max(eBars(um + y, s, 0.11, fa), eBars(um - y, s, 0.11, fa));
  float lattice = clamp(max(max(max(girder, girder2), strut), max(diag, lat * 0.8)), 0.0, 1.0);
  // platform bands: a solid girder with a row of small arches hanging below it (the first floor's lambrequins) and a railing on top
  float yb = y - (y < 90.0 ? 57.6 : (y < 200.0 ? 115.7 : 276.0)), hb = y < 90.0 ? 6.4 : 4.8;
  float arch = 1.0 - eAA(length(vec2((fract(um / 4.6) - 0.5) * 4.6, max(yb - 0.6, 0.0) * 1.2)), 1.5, fa + 1e-4) * (1.0 - step(2.2, yb));
  float rail = mix(1.0, 0.45 + 0.55 * eBars(um, 0.9, 0.08, fu), step(hb - 1.1, yb));
  float band = 0.96 * mix(1.0, arch, step(80.0, 200.0 - y) * step(y, 90.0)) * rail;
  return kind < 0.5 ? lattice : (kind < 1.5 ? band : (kind < 2.5 ? 0.95 : (kind < 3.5 ? 0.98 : 1.0)));
}
// the sparkle: a scatter of small white flashes over the whole ironwork, re-dealt ten times a second
float eSpark(vec2 p, float hw) { vec2 q = vec2(p.x * hw, p.y) / 1.6, c = floor(q), f = fract(q) - 0.5; float h = eHash(c + floor(uTimeX * 10.0) * 0.731);
  float fq = max(eFW(q.x), eFW(q.y)), r = length(f), dot1 = 1.0 - smoothstep(0.3 - fq, 0.3 + fq, r); dot1 = mix(0.4, dot1, smoothstep(0.6, 1.6, 1.0 / max(fq, 1e-4)));
  return step(0.94, h) * dot1; }
`;
const EIF_EMIT = `{ float yy = clamp(vUv.y / 300.0, 0.0, 1.0), band = step(0.5, vKind) * step(vKind, 1.5), gz = step(3.5, vKind), gum = vUv.x * vHW, mul = eBars(gum, 1.6, 0.07, eFW(gum)) + eBars(vUv.y, 2.6, 0.06, eFW(vUv.y));
  totalEmissiveRadiance += vec3(1.0, 0.46, 0.12) * uGold * (0.2 + 0.18 * (1.0 - yy) + 0.16 * band) * (1.0 - gz) + vec3(1.0, 0.7, 0.4) * uGold * gz * clamp(1.0 - mul, 0.0, 1.0) * 1.1;
  float spk = eSpark(vUv, vHW) * uSpark; totalEmissiveRadiance += vec3(9.0, 9.0, 10.0) * spk; diffuseColor.a = max(diffuseColor.a, spk * 0.95); }`;
function eiffelTower(o) {
  const pos = [], uv = [], hwA = [], kA = [], idx = [];
  const quad = (p0, p1, p2, p3, u0, u1, v0, v1, h0, h1, kind) => { const b = pos.length / 3; for (const [p, u, v, h] of [[p0, u0, v0, h0], [p1, u1, v0, h0], [p2, u1, v1, h1], [p3, u0, v1, h1]]) { pos.push(p[0], p[1], p[2]); uv.push(u, v); hwA.push(h); kA.push(kind); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  // a square tube through rings { y, x, z (its centre), hw }: four faces, each face drawn with u from -1 to 1
  const column = (rings, kind) => { for (let f = 0; f < 4; f++) { const a = f * PI / 2, nx = Math.cos(a), nz = Math.sin(a), tx = -nz, tz = nx;
    for (let i = 0; i < rings.length - 1; i++) { const r0 = rings[i], r1 = rings[i + 1], P = (r, sd) => [r.x + nx * r.hw + tx * r.hw * sd, r.y, r.z + nz * r.hw + tz * r.hw * sd];
      quad(P(r0, -1), P(r0, 1), P(r1, 1), P(r1, -1), -1, 1, r0.y, r1.y, r0.hw, r1.hw, kind); } } };
  const LC = y => eifInterp(EIF.ly, EIF.lc, y), LH = y => eifInterp(EIF.ly, EIF.lh, y), SH = y => eifInterp(EIF.sy, EIF.sh, y);
  const legY = []; for (let y = 0; y < 116; y += (y < 57.6 ? 4.8 : 5.8)) legY.push(Math.min(y, 116)); if (legY[legY.length - 1] !== 116) legY.push(116);
  // (v66) solid parts first, so the ironwork blends over them: the glazed pavilions and restaurants inside the platforms (kind 4: glass with
  // mullions, lit warm after dark), the platforms' undersides (seen from below the first floor), the enclosed top deck
  const floor = (y, ho, hi) => { for (let f = 0; f < 4; f++) { const a = f * PI / 2, nx = Math.cos(a), nz = Math.sin(a), tx = -nz, tz = nx, P = (h, sd) => [nx * h + tx * h * sd, y, nz * h + tz * h * sd]; quad(P(hi, -1), P(hi, 1), P(ho, 1), P(ho, -1), -1, 1, y, y, hi, ho, 3); } };
  column([{ y: 57.9, x: 0, z: 0, hw: 30.5 }, { y: 63.4, x: 0, z: 0, hw: 30.5 }], 4); floor(57.6, 35.4, 15.5);
  column([{ y: 116.0, x: 0, z: 0, hw: 17.4 }, { y: 121.2, x: 0, z: 0, hw: 17.4 }], 4); floor(115.7, 20.6, 8.5);
  column([{ y: 276.3, x: 0, z: 0, hw: 8.3 }, { y: 280.6, x: 0, z: 0, hw: 8.3 }], 4);
  // the legs (they lean in along the curve), the shaft, the platform bands, the campanile
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) column(legY.map(y => ({ y, x: sx * LC(y), z: sz * LC(y), hw: LH(y) })), 0);
  const shY = []; for (let y = 116; y <= 276; y += 8) shY.push(y); if (shY[shY.length - 1] !== 276) shY.push(276);
  column(shY.map(y => ({ y, x: 0, z: 0, hw: SH(y) })), 0);
  column([{ y: 57.6, x: 0, z: 0, hw: 35.4 }, { y: 64.0, x: 0, z: 0, hw: 35.4 }], 1); column([{ y: 115.7, x: 0, z: 0, hw: 20.6 }, { y: 120.5, x: 0, z: 0, hw: 20.6 }], 1);
  column([{ y: 276, x: 0, z: 0, hw: 9.3 }, { y: 280.8, x: 0, z: 0, hw: 9.3 }], 1);
  // railings round the first and second floors and the open deck at the top
  column([{ y: 64.0, x: 0, z: 0, hw: 34.9 }, { y: 66.3, x: 0, z: 0, hw: 34.9 }], 1); column([{ y: 120.5, x: 0, z: 0, hw: 20.3 }, { y: 122.6, x: 0, z: 0, hw: 20.3 }], 1); column([{ y: 280.8, x: 0, z: 0, hw: 9.8 }, { y: 283.4, x: 0, z: 0, hw: 9.8 }], 1);
  column([{ y: 280.8, x: 0, z: 0, hw: 4.6 }, { y: 288, x: 0, z: 0, hw: 4.1 }, { y: 293, x: 0, z: 0, hw: 3.0 }, { y: 300, x: 0, z: 0, hw: 1.3 }], 3);
  // the four arches under the first floor, on the legs' outer faces, with lattice spandrels up to the platform
  for (let f = 0; f < 4; f++) { const a = f * PI / 2, nx = Math.cos(a), nz = Math.sin(a), tx = -nz, tz = nx, N = 20, ay = t => 10 + 29 * Math.sin(t), au = t => -34 * Math.cos(t);
    const pt = (u, y, off) => { const d = LC(y) + LH(y) - 0.6 + (off || 0); return [nx * d + tx * u, y, nz * d + tz * u]; };
    for (let k = 0; k < N; k++) { const t0 = PI * k / N, t1 = PI * (k + 1) / N;
      quad(pt(au(t0), ay(t0)), pt(au(t1), ay(t1)), pt(au(t1) * 1.08, ay(t1) + 2.6 * Math.sin(t1) + 0.6), pt(au(t0) * 1.08, ay(t0) + 2.6 * Math.sin(t0) + 0.6), -1, 1, ay(t0), ay(t0) + 3, 3, 3, 2);
      quad(pt(au(t0), ay(t0) + 3, -0.3), pt(au(t1), ay(t1) + 3, -0.3), pt(au(t1), 57.6, -0.3), pt(au(t0), 57.6, -0.3), au(t0) / 34, au(t1) / 34, ay(t0) + 3, 57.6, 34, 34, 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aHW', new THREE.Float32BufferAttribute(hwA, 1)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(kA, 1)); g.setIndex(idx); g.computeVertexNormals();
  const U = { gold: { value: 0 }, spark: { value: 0 }, beam: { value: 0 } };
  const wt = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat); wt.needsUpdate = true;
  // "brun Tour Eiffel": a bronze-brown paint, darker at the foot and lighter towards the top, as the real three shades are
  const m = stdMat('eif2', { color: 0x5e4a36, roughness: 0.7, metalness: 0.15, envMapIntensity: 0.06, transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaMap: wt, tile: 1, cast: false, receive: false },
    { noWet: true, key: 'eif2', vertPars: 'attribute float aHW; attribute float aKind; varying float vHW; varying float vKind;\n', vertMain: 'vHW = aHW; vKind = aKind;', fragPars: EIF_GLSL,
      extraUniforms: { uTimeX: SHU.uTime, uSoft: SHU.uSoft, uGold: U.gold, uSpark: U.spark, uHazeMul: { value: o.haze === undefined ? 0.5 : o.haze } },
      afterMap: 'diffuseColor.a *= eMask(vUv, vHW, vKind); diffuseColor.rgb *= mix(0.86, 1.14, clamp(vUv.y / 280.0, 0.0, 1.0)) * (vKind > 0.5 && vKind < 1.5 ? 0.85 : 1.0); { float gz = step(3.5, vKind), gum = vUv.x * vHW, mul = clamp(eBars(gum, 1.6, 0.07, eFW(gum)) + eBars(vUv.y, 2.6, 0.06, eFW(vUv.y)), 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.07, 0.085, 0.1), vec3(0.3, 0.25, 0.2), mul), gz); }', afterEmissive: EIF_EMIT });
  m.extensions = { derivatives: true };
  const root = new THREE.Group(); root.position.set(o.x, o.y, o.z); root.rotation.y = o.ry || 0; root.name = 'eiffel';
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 2; mesh.frustumCulled = false; mesh.name = 'eiffelTower'; mesh.userData.noEnv = true; root.add(mesh);
  // the masts at the top: the main antenna and a cluster of thinner ones, a ring of dishes on the campanile
  { const L = [], c = (r0, r1, h, x, y, z) => { const q = new THREE.CylinderGeometry(r0, r1, h, 8); q.translate(x, y + h / 2, z); L.push(q); };
    c(0.5, 1.3, 30, 0, 300, 0); c(0.18, 0.3, 11, 1.5, 300, 0.8); c(0.15, 0.25, 8, -1.3, 300, 1.2); c(0.15, 0.25, 9.5, -0.9, 300, -1.4); c(0.12, 0.2, 6, 1.2, 300, -1.3); c(2.2, 2.2, 0.5, 0, 300, 0);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, q = new THREE.CylinderGeometry(0.55, 0.55, 0.18, 10); q.rotateZ(PI / 2); q.rotateY(-a); q.translate(Math.cos(a) * 2.6, 289 + (k % 2) * 3, Math.sin(a) * 2.6); L.push(q); }
    const ant = new THREE.Mesh(mergeGeos(L), stdMat('eif2Ant', { color: 0x8a8580, roughness: 0.5, tile: 1, cast: false }, { noWet: true })); ant.userData.noEnv = true; root.add(ant); }
  // the lighthouse at the top: a warm lamp house, and the beacon's two beams (each two crossed planes) sweeping round
  const lampM = stdMat('eif2Lamp', { color: 0xfff2d8, emissive: col(0xffd9a0), emissiveIntensity: 0, roughness: 0.4, tile: 1, cast: false }, { noWet: true });
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 3.2, 12), lampM); lamp.position.set(0, 296, 0); lamp.userData.noEnv = true; root.add(lamp);
  const bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uG: U.beam },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uG; varying vec2 vUv; void main(){ float x = abs(vUv.y - 0.5) * 2.0; float a = (1.0 - x) * (1.0 - x) * pow(1.0 - vUv.x, 1.6) * 0.11 * uG; gl_FragColor = vec4(vec3(1.0, 0.88, 0.66) * a, 1.0); }' });
  const beam = new THREE.Group(); beam.position.set(0, 297, 0); for (const sd of [0, PI]) for (const rx of [0, PI / 2]) { const pg = new THREE.PlaneGeometry(2400, 40); pg.translate(1200, 0, 0); const pm = new THREE.Mesh(pg, bm); pm.rotation.set(rx, sd, 0); pm.frustumCulled = false; pm.userData.noEnv = true; beam.add(pm); } root.add(beam);
  // a soft amber glow round the lit tower (a camera-facing quad, added in the scene so it can face the viewer)
  const gm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uG: U.gold },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uG; varying vec2 vUv; void main(){ vec2 p = (vUv - vec2(0.5, 0.36)) * vec2(2.6, 1.3); float a = exp(-dot(p, p) * 3.4) * 0.12 * uG; gl_FragColor = vec4(vec3(1.0, 0.58, 0.24) * a, 1.0); }' });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(420, 560), gm); glow.position.set(o.x, o.y + 175, o.z); glow.renderOrder = 1; glow.frustumCulled = false; glow.userData.noEnv = true;
  scene.add(root); scene.add(glow); STATS.draws += 8; STATS.tris += idx.length / 3;
  return { root, mesh, U, glow, beam, lampM, update() { glow.lookAt(camera.position); beam.rotation.y = SHU.uTime.value * 0.42; beam.visible = U.beam.value > 0.002; lampM.emissiveIntensity = 2.5 * U.beam.value; } };
}
