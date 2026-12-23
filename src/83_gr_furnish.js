// ===================== 83 THE GRAND RIAD: FURNISHING (the iwan's banquette, tea tray and lanterns, the citrus trees, the hanging lanterns and their light, the salon, the roof terrace) =====================
// ---------- small pieces ----------
function grCushion(B, mat, x, y, z, w, h, d, ry, rx, rz) { B.add(grRB(w, h, d, Math.min(h, d) * 0.45, 3), mat, mtx(x, y, z, rx || 0, ry || 0, rz || 0)); }
// v67 (Ollie: cushions sometimes sink into the sofas): a cushion that rests on a seat (top sy) and leans back by lean (radians) against a backrest
// whose front is the vertical plane dot(P, back) = bp (back = unit [x, z] towards the backrest). Its pose is worked out from its own vertices:
// the lowest sits 6 mm into the seat, the furthest back 4 mm short of the backrest, so nothing passes through. w wide, h tall, d thick
function grRest(B, mat, x, z, w, h, d, sy, back, bp, lean, spin, puffy) {
  const g = puffy ? kitPillowG(w, h, d) : grRB(w, h, d, Math.min(h, d) * 0.45, 3), m = new THREE.Matrix4().makeRotationY(Math.atan2(back[0], back[1]) + (spin || 0)).multiply(new THREE.Matrix4().makeRotationX(lean));
  const p = g.attributes.position, v = new THREE.Vector3(); let lo = 1e9, far = -1e9;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); lo = Math.min(lo, v.y); far = Math.max(far, v.x * back[0] + v.z * back[1]); }
  const k = bp === null ? 0 : bp - 0.004 - far - (x * back[0] + z * back[1]); m.setPosition(x + back[0] * k, sy - 0.006 - lo, z + back[1] * k); B.add(g, mat, m); }
// a citrus tree in a big green Tamegroute pot: lathe pot, bark trunk, a crown of small leaf cards cut from Ollie's orange tree, real oranges
function grCitrus(B, x, y, z, s, seed) { const M = MATS, R = grRng(seed || 7), P = kitP(B, x, y, z, R() * TAU);
  // the pot: open at the top, its inner wall going down to the soil (a closed lathe top sat on the soil and z-fought)
  P(latheG([[0, 0], [0.22, 0], [0.26, 0.04], [0.33, 0.2], [0.36, 0.38], [0.34, 0.52], [0.3, 0.58], [0.34, 0.6], [0.35, 0.64], [0.3, 0.645], [0.285, 0.6], [0.275, 0.5]].map(p => [p[0] * s, p[1] * s]), 28), M.grGlaze, 0, 0, 0);
  P(new THREE.CircleGeometry(0.282 * s, 24).rotateX(-PI / 2), M.grSoil || M.grDark, 0, 0.545 * s, 0);
  // v67: the tree in 3-D (Ollie: no flat plants up close; it was Ollie's orange tree's crown on four crossed planes): trunk, branches,
  // a round crown of glossy leaves and oranges
  const sy = 0.545 * s, h = 1.69 * s, cy = sy + h - 0.6 * s; kitShrub(B, x, y + sy, z, { kind: 'citrus', h, r: 0.6 * s, n: 1500, fs: s, seed: R() * 6 });
  aoBlob(x, z, 0.42 * s, 0.42 * s, 0.5); return { x, z, top: y + sy + h }; }
function lbTubeLike(pts, r, seg, rad) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))), n = seg || 16, k = rad || 8, g = new THREE.TubeGeometry(c, n, 1, k, false);
  const p = g.attributes.position; for (let i = 0; i <= n; i++) { const t = i / n, rr = Array.isArray(r) ? lerp(r[0], r[1], t) : r, cp = c.getPointAt(t); for (let j = 0; j <= k; j++) { const q = i * (k + 1) + j; p.setXYZ(q, cp.x + (p.getX(q) - cp.x) * rr, cp.y + (p.getY(q) - cp.y) * rr, cp.z + (p.getZ(q) - cp.z) * rr); } }
  g.computeVertexNormals(); return g; }
// a Moroccan brass lantern: hexagonal pierced body, domed cap and finial, a base; hang = chain length up to the ceiling (0 = standing on the floor)
function grLanternBody(B, x, y, z, r, h, hang) { const M = MATS, n = 6;
  for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, x0 = Math.cos(a0) * r, z0 = Math.sin(a0) * r, x1 = Math.cos(a1) * r, z1 = Math.sin(a1) * r, w = Math.hypot(x1 - x0, z1 - z0), am = (a0 + a1) / 2;
    const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let j = 0; j < u.count; j++) u.setXY(j, u.getX(j) * w / 0.09 + i * 0.37, u.getY(j) * h / 0.1); B.add(g, M.grPierce, mtx(x + (x0 + x1) / 2, y, z + (z0 + z1) / 2, 0, PI / 2 - am, 0));
    B.add(cylG(0.006, 0.006, h, 4), M.grBrassP, mtx(x + x0, y, z + z0)); }
  B.add(latheG([[0, 0], [1.1, 0], [1.08, 0.12], [0.92, 0.42], [0.66, 0.7], [0.36, 0.92], [0.14, 1.06], [0.11, 1.2], [0.15, 1.3], [0.05, 1.46], [0, 1.62]].map(p => [p[0] * r, p[1] * r]), 6), M.grBrass, mtx(x, y + h / 2, z, 0, PI / 6, 0));
  B.add(latheG([[0, -0.0], [r * 0.5, -0.02], [r * 1.08, 0.0], [r * 1.1, 0.03], [0, 0.03]].map(p => [p[0], p[1] - 0.03]), 6), M.grBrass, mtx(x, y - h / 2, z, 0, PI / 6, 0));
  if (hang > 0) { const top = y + h / 2 + 1.6 * r; B.add(cylG(0.005, 0.005, hang, 4), M.grBrassP, mtx(x, top + hang / 2, z)); }
  else B.add(latheG([[r * 0.9, 0], [r * 0.95, 0.04], [r * 0.6, 0.08], [r * 0.6, 0.12], [0, 0.12]], 6), M.grBrass, mtx(x, y - h / 2 - 0.12, z, 0, PI / 6, 0)); }
// ---------- the lanterns' light: a pattern of light through the pierced brass on the walls, floor and ceiling near each lantern, a halo, a glowing core.
// Each lantern has its own switch (GR.lanU.uLan[i], 0..1), so they can light one by one at dusk. One additive mesh for all of them. ----------
const GR_NL = 30;
const GRL_VS = `attribute vec3 aL; attribute vec3 aN; attribute float aId; attribute float aK; attribute vec2 aC; attribute float aP;
uniform float uLan[${GR_NL}]; varying vec3 vW; varying vec3 vL; varying vec3 vN; varying float vOn; varying float vK; varying vec2 vC; varying float vId;
void main() { vOn = uLan[int(aId + 0.5)] * aP; vK = aK; vL = aL; vN = aN; vC = aC; vId = aId;
  if (aK > 0.5 && aK < 1.5) { vec4 v = viewMatrix * vec4(aL, 1.0); v.xy += aC * aN.x; vW = aL; gl_Position = projectionMatrix * v; }
  else { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; } }`;
const GRL_FS = `uniform sampler2D tP; uniform vec3 uCol; uniform float uK; uniform float uHalo; uniform float uCore; uniform float uTime;
varying vec3 vW; varying vec3 vL; varying vec3 vN; varying float vOn; varying float vK; varying vec2 vC; varying float vId;
void main() { vec3 c = vec3(0.0); float fl = 0.93 + 0.07 * sin(uTime * 9.0 + vId * 3.1) * sin(uTime * 5.3 + vId);
  if (vK < 0.5) { vec3 d = vW - vL; float r = length(d), dn = abs(dot(d, vN)) + 0.002;
    vec3 T = normalize(cross(vN, abs(vN.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0))), Bv = cross(vN, T);
    vec2 ang = vec2(atan(dot(d, T), dn), atan(dot(d, Bv), dn)) * 3.1 + vec2(vId * 0.37, vId * 0.21);
    float a = texture2D(tP, ang, 1.2).a, pat = (1.0 - a) * 0.92 + 0.08;
    float up = 1.0 - 0.75 * smoothstep(0.05, 0.4, d.y / max(r, 1e-3));
    c = uCol * pat * up * dn / (r * r * r + 0.12) * uK;
  } else if (vK < 1.5) { float q = max(1.0 - length(vC), 0.0); c = uCol * q * q * q * uHalo; }
  else c = uCol * uCore;
  c *= vOn * fl; gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;
// L: [x, y, z, r (body radius), h, hang, decals: [[n (world normal), centre, half-size u, half-size v] ...], roof]
function grLanternLight() {
  const P = [], N = [], Ls = [], Id = [], K = [], C = [], Pw = [], idx = []; let vi = 0, pw = 1;
  const quad = (id, L, pts, n, k, cs) => { for (let j = 0; j < 4; j++) { P.push(...pts[j]); N.push(...n); Ls.push(...L); Id.push(id); K.push(k); C.push(...(cs ? cs[j] : [0, 0])); Pw.push(k === 0 ? pw : 1); } idx.push(vi, vi + 1, vi + 2, vi, vi + 2, vi + 3); vi += 4; };
  GR.lan.forEach((l, id) => { const L = [l.x, l.y, l.z]; pw = l.pw || 1;
    for (const D of l.decals) { const [n, c, hu, hv, tu] = D, nv = new THREE.Vector3(...n), t = new THREE.Vector3(...tu), b = new THREE.Vector3().crossVectors(nv, t), cv = new THREE.Vector3(...c);
      const p = (su, sv) => cv.clone().addScaledVector(t, su * hu).addScaledVector(b, sv * hv).toArray(); quad(id, L, [p(-1, -1), p(1, -1), p(1, 1), p(-1, 1)], n, 0); }
    const hs = l.r * 4.2; quad(id, L, [L, L, L, L], [hs, 0, 0], 1, [[-1, -1], [1, -1], [1, 1], [-1, 1]]);
    // the core: a small upright octagonal column inside the pierced body
    const cr = l.r * 0.45, ch = l.h * 0.62, n8 = 6; for (let i = 0; i < n8; i++) { const a0 = i / n8 * TAU, a1 = (i + 1) / n8 * TAU, p0 = [l.x + Math.cos(a0) * cr, l.y - ch / 2, l.z + Math.sin(a0) * cr], p1 = [l.x + Math.cos(a1) * cr, l.y - ch / 2, l.z + Math.sin(a1) * cr];
      quad(id, L, [p0, p1, [p1[0], l.y + ch / 2, p1[2]], [p0[0], l.y + ch / 2, p0[2]]], [0, 1, 0], 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aN', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aL', new THREE.Float32BufferAttribute(Ls, 3));
  g.setAttribute('aId', new THREE.Float32BufferAttribute(Id, 1)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 2)); g.setAttribute('aP', new THREE.Float32BufferAttribute(Pw, 1)); g.setIndex(idx); g.computeBoundingSphere();
  const U = GR.lanU = Object.assign({}, SHU, { tP: { value: GR.img.pierce || null }, uLan: { value: new Array(GR_NL).fill(0) }, uCol: { value: new THREE.Color(1.0, 0.62, 0.3) }, uK: { value: 0.5 }, uHalo: { value: 0.5 }, uCore: { value: 2.0 }, uTime: SHU.uTime });
  const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: GRL_VS, fragmentShader: GRL_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  m.name = 'grLanLight'; const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.name = 'grLanLight'; scene.add(mesh); GR.lanMesh = mesh; STATS.draws++;
}
// all the lanterns: the courtyard's (one in each bay of both floors and the arcade corners), the iwan's big one, three on the roof terrace
function grLanterns() {
  const B = SB, IN = GR.IN, d1 = GR.W + GR.T / 2, dm = (d1 + IN) / 2, list = [];
  const nW = k => { const [x, z] = grW(k, 0, 1); return [x, 0, z]; }, tW = k => { const [x, z] = grW(k, 1, 0); return [x, 0, z]; };
  for (let k = 0; k < 4; k++) { const n = nW(k), t = tW(k), bays = GR.bays.filter(b => !(k === 0 && b.c === 0));
    for (const b of bays) { const [x, z] = grW(k, b.c, dm), [wx, wz] = grW(k, b.c, IN - 0.012), [fx, fz] = grW(k, b.c, (IN + d1 - 2.2) / 2), [cx, cz] = grW(k, b.c, dm);
      list.push({ x, y: 3.1, z, r: 0.14, h: 0.34, hang: GR.FY - 3.1 - 0.17 - 0.23, lvl: 0, decals: [[n, [wx, GR.FY / 2, wz], 1.7, GR.FY / 2 - 0.01, t], [[0, 1, 0], [fx, 0.008, fz], 1.7, (IN - d1 + 2.2) / 2, t], [[0, 1, 0], [cx, GR.FY - 0.004, cz], 1.7, (IN - d1) / 2, t]] });
      const [ux, uz] = grW(k, b.c, dm), [uwx, uwz] = grW(k, b.c, IN - 0.012), uh = GR.UC - GR.UY, ly = GR.UY + 1.85;
      list.push({ x: ux, y: ly, z: uz, r: 0.12, h: 0.3, hang: GR.UC - ly - 0.36, lvl: 1, decals: [[n, [uwx, GR.UY + uh / 2, uwz], 1.7, uh / 2 - 0.01, t], [[0, 1, 0], [ux, GR.UY + 0.008, uz], 1.7, (IN - d1) / 2, t], [[0, 1, 0], [ux, GR.UC - 0.004, uz], 1.7, (IN - d1) / 2, t]] }); }
    // the arcade's corner at this side's a < 0 end
    const [x, z] = grW(k, -dm, dm), t2 = tW((k + 3) % 4), n2 = nW((k + 3) % 4), [w1x, w1z] = grW(k, -dm, IN - 0.012), [w2x, w2z] = grW(k, -IN + 0.012, dm);
    list.push({ x, y: 3.1, z, r: 0.14, h: 0.34, hang: GR.FY - 3.1 - 0.4, lvl: 0, decals: [[n, [w1x, GR.FY / 2, w1z], 1.0, GR.FY / 2 - 0.01, t], [n2, [w2x, GR.FY / 2, w2z], 1.0, GR.FY / 2 - 0.01, t2], [[0, 1, 0], [x, 0.008, z], 1.2, 1.2, t], [[0, 1, 0], [x, GR.FY - 0.004, z], 0.8, 0.8, t]] }); }
  // order: round the courtyard from the east (in front of you) clockwise, the ground floor first, then the gallery
  const ang = l => (Math.atan2(l.x, -l.z) + TAU) % TAU; list.sort((a, b) => a.lvl - b.lvl || ang(a) - ang(b));
  // the iwan's big lantern (last), then the roof terrace's three floor lanterns
  { const I = GR.iwan, y = 3.75, z = 4.75; list.push({ x: 0, y, z, r: 0.22, h: 0.55, hang: I.h - y - 0.62, lvl: 2, pw: 0.4, decals: [[[0, 0, 1], [0, 3.0, I.d1 - 0.012], I.a, 2.98, [1, 0, 0]], [[1, 0, 0], [-I.a + 0.012, 3.0, (d1 + I.d1) / 2], (I.d1 - d1) / 2, 2.98, [0, 0, 1]], [[1, 0, 0], [I.a - 0.012, 3.0, (d1 + I.d1) / 2], (I.d1 - d1) / 2, 2.98, [0, 0, 1]], [[0, 1, 0], [0, I.h - 0.004, (d1 + I.d1) / 2], I.a, (I.d1 - d1) / 2, [1, 0, 0]], [[0, 1, 0], [0, 0.008, 4.4], I.a, 1.8, [1, 0, 0]]] }); }
  for (const [x, z] of [[GR.bed.x - 1.55, GR.bed.z + 0.25], [GR.bed.x + 0.5, GR.bed.z + 1.55], [6.2, -2.4]]) list.push({ x, y: GR.RY + 0.42, z, r: 0.16, h: 0.42, hang: 0, lvl: 3, roof: true, decals: [[[0, 1, 0], [x, GR.RY + 0.02, z], 2.2, 2.2, [1, 0, 0]]] });
  GR.lan = list.slice(0, GR_NL);
  for (const l of GR.lan) { grLanternBody(B, l.x, l.y, l.z, l.r, l.h, l.hang); if (!l.roof && l.lvl < 2) hitBox('Lantern', l.x, l.y, l.z, 0.5, 0.7, 0.5, 'string'); }
  hitBox('Lantern', 0, 3.75, 4.75, 0.7, 1.0, 0.7, 'string');
  grLanternLight();
  // a soft warm pool on the arcade floor under each ground-floor lantern (the engine's light map, group 0)
  for (const l of GR.lan) if (l.lvl === 0) pool(l.x, l.z, 2.2, 0.55, 0);
  PL.grCourtW = [0, 3.0, 4.2]; PL.grCourtE = [0, 3.0, -4.4];
  pool(0, 4.6, 2.6, 0.6, 0);
}
// ---------- the iwan: the banquette round three sides, the cushions, the rug, the tea tray, two standing lanterns, candles ----------
function grIwanFurnish() {
  const B = SB, M = MATS, I = GR.iwan, d1 = GR.W + GR.T / 2, zb = I.d1, sd = 0.78, sy = 0.42, R = grRng(31);
  // plinths clad in zellige under a cedar edge, mattresses in the sabra stripe, back cushions of saffron damask
  const run = (x0, x1, z0, z1) => { grBox(x0, x1, 0, 0.24, z0, z1, M.grZel); grBox(x0 - 0.01, x1 + 0.01, 0.24, 0.27, z0 - 0.01, z1 + 0.01, M.grCedar);
    B.add(grRB(x1 - x0, 0.16, z1 - z0, 0.05, 3), M.grSabra, mtx((x0 + x1) / 2, 0.345, (z0 + z1) / 2)); };
  run(-I.a, I.a, zb - sd, zb); for (const s of [-1, 1]) run(Math.min(s * I.a, s * (I.a - 0.62)), Math.max(s * I.a, s * (I.a - 0.62)), d1 + 0.5, zb - sd);
  // back cushions along the back wall and the sides
  const st = 0.425;   // the mattresses' top
  for (let i = 0; i < 4; i++) { const x = -I.a + 0.36 + i * (2 * I.a - 0.72) / 3; grRest(B, M.grDam, x, zb - 0.2, 0.6, 0.52, 0.2, st, [0, 1], zb, 0.12, 0); }
  for (const s of [-1, 1]) for (const z of [d1 + 0.85, d1 + 1.35]) grRest(B, M.grDam, s * (I.a - 0.2), z, 0.58, 0.5, 0.2, st, [s, 0], I.a, 0.1, 0);
  // hero cushions: ivory silk with gold, oxblood velvet, the sabra stripe, propped in front of the back cushions and at the corners
  const hc = [[M.grSilk, -0.55, 0.44, 0.44, 0.15, -0.15], [M.grVel, 0.52, 0.44, 0.44, 0.15, 0.2], [M.grSabra, -1.0, 0.38, 0.38, 0.13, -0.5], [M.grVel, 1.02, 0.38, 0.38, 0.13, 0.5], [M.grSilk, 0.0, 0.36, 0.3, 0.13, -0.05]];
  for (const [m, x, w, h, d, sp] of hc) grRest(B, m, x, zb - 0.4, w, h, d, st, [0, 1], zb - 0.205 - Math.abs(sp) * 0.12, 0.3, sp, true);
  for (const s of [-1, 1]) grRest(B, s < 0 ? M.grVel : M.grSilk, s * (I.a - 0.4), d1 + 1.1, 0.36, 0.36, 0.13, st, [s, 0], I.a - 0.205, 0.28, -s * 0.3, true);
  // a bolster at each end of the back run
  for (const s of [-1, 1]) { const g = cylG(0.11, 0.11, 0.55, 18); g.rotateZ(PI / 2); grUV(g); B.add(g, M.grDam, mtx(s * (I.a - 0.36), 0.54, zb - 0.6, 0, s * 0.25, 0)); }
  // the Rabat carpet, the tray table on its folding cedar stand, the tea service, candles
  { const g = new THREE.PlaneGeometry(2.1, 2.1); g.rotateX(-PI / 2); B.add(g, M.grRabat, mtx(0, 0.006, d1 + 0.95)); }
  const tz = d1 + 0.88, ty = 0.36; GR.tray = [0, ty, tz];
  for (const s of [-1, 1]) for (const t of [-1, 1]) addBeam(B, M.grCedar, [s * 0.26, 0.0, tz + t * 0.12], [-s * 0.26, ty - 0.03, tz + t * 0.12], 0.03, 0.025);
  B.add(cylG(0.36, 0.36, 0.015, 40), M.grBrassP, mtx(0, ty, tz)); B.add(new THREE.TorusGeometry(0.36, 0.012, 6, 48), M.grBrassP, mtx(0, ty + 0.012, tz, PI / 2, 0, 0));
  if (M.grTray) B.add(new THREE.CircleGeometry(0.355, 40).rotateX(-PI / 2), M.grTray, mtx(0, ty + 0.009, tz));
  // the teapot (brass, a pear body, a long curved spout), three glasses of mint tea
  { const px = -0.1, pz = tz - 0.05, py = ty + 0.009; B.add(latheG([[0, 0], [0.05, 0], [0.055, 0.01], [0.04, 0.02], [0.075, 0.07], [0.08, 0.1], [0.065, 0.14], [0.03, 0.17], [0.032, 0.19], [0.045, 0.2], [0.02, 0.24], [0.012, 0.27], [0, 0.28]], 24), M.grBrassP, mtx(px, py, pz));
    B.add(lbTubeLike([[px + 0.06, py + 0.07, pz], [px + 0.13, py + 0.13, pz], [px + 0.17, py + 0.22, pz]], [0.013, 0.006], 12, 6), M.grBrassP, null);
    B.add(lbTubeLike([[px - 0.06, py + 0.17, pz], [px - 0.12, py + 0.15, pz], [px - 0.12, py + 0.07, pz], [px - 0.07, py + 0.05, pz]], 0.008, 12, 6), M.grBrassP, null);
    for (const [gx, gz] of [[0.12, tz + 0.08], [0.2, tz - 0.06], [0.04, tz + 0.18]]) { const g = latheG([[0, 0], [0.025, 0], [0.026, 0.01], [0.032, 0.1], [0.031, 0.1], [0.024, 0.01], [0, 0.008]], 16); B.add(g, M.grTeaG, mtx(gx, py, gz));
      B.add(cylG(0.027, 0.023, 0.07, 14), M.grTea, mtx(gx, py + 0.045, gz)); B.add(new THREE.PlaneGeometry(0.04, 0.05), M.grMint, mtx(gx + 0.01, py + 0.105, gz, 0.2, 0.6, 0.2)); } }
  // a brass sugar box (a scan, Poly Haven)
  photoPut('brasspot', 0.13, ty + 0.009, tz - 0.2, 0.4, 0.36);
  // candles in glass on the tray, and two more on the zellige plinths' ends
  GR.candles = [];
  for (const [cx, cz, hh] of [[0.24, tz + 0.2, 0.12], [-0.22, tz + 0.2, 0.09], [0.28, tz - 0.18, 0.1]]) { B.add(cylG(0.03, 0.03, hh, 12), M.grWax, mtx(cx, ty + 0.009 + hh / 2, cz)); B.add(cylG(0.045, 0.045, hh + 0.05, 14, true), M.grGlass, mtx(cx, ty + 0.009 + (hh + 0.05) / 2, cz));
    const fy = ty + 0.009 + hh + 0.018; B.add(new THREE.ConeGeometry(0.007, 0.032, 8), M.grFlame, mtx(cx, fy, cz)); halo(cx, fy + 0.005, cz, 0.2, [1, 0.7, 0.36], 1); GR.candles.push([cx, fy, cz]); }
  hitBox('Candles', 0, ty + 0.08, tz, 0.8, 0.25, 0.8, 'lanterns');
  // a tan leather pouf by the tray
  if (photoPut('silkpouf', 0, 0, 0, 0, 1, { color: '#b3532a', rough: 0.9 }, { m: mtx(2.55, 0, 4.5, 0, 0.4, 0, 0.95, 1.9, 0.95) })) { aoBlob(2.55, 4.5, 0.32, 0.32, 0.5); colCirc(2.55, 4.5, 0.3, 'pouf'); }   // a silk pouf (Wayfair)
  else { const x = 2.55, z = 4.5; B.add(new THREE.CircleGeometry(0.26, 32).rotateX(-PI / 2), M.grLeath, mtx(x, 0.38, z)); const g = cylG(0.27, 0.27, 0.36, 32, true); B.add(g, M.grLeath, mtx(x, 0.19, z));
    B.add(new THREE.TorusGeometry(0.265, 0.03, 8, 32), M.grLeath, mtx(x, 0.37, z, PI / 2, 0, 0)); aoBlob(x, z, 0.32, 0.32, 0.5); colCirc(x, z, 0.3, 'pouf'); }
  // two tall standing lanterns at the front corners of the banquette
  for (const s of [-1, 1]) { const x = s * 0.95, z = d1 + 0.24; grLanternBody(B, x, 0.12 + 0.23, z, 0.11, 0.46, 0); halo(x, 0.36, z, 0.55, [1, 0.66, 0.34], 1); hitBox('Lantern', x, 0.4, z, 0.4, 0.8, 0.4, 'lanterns'); }
  PL.grAlc = [0, 1.05, d1 + 0.9]; pool(0, d1 + 0.9, 2.4, 0.7, 1);
  aoBlob(0, zb - 0.35, I.a, 0.45, 0.55);
}
// ---------- the courtyard: the two citrus trees flanking the iwan, a pair of brass floor lanterns by the fountain? no: only the trees, the fountain is enough ----------
function grCourtFurnish() { const B = SB; GR.trees = [grCitrus(B, -2.05, 0, 3.05, 1.0, 11), grCitrus(B, 2.05, 0, 3.05, 1.0, 23)]; for (const t of GR.trees) colCirc(t.x, t.z, 0.42, 'pot'); }
// ---------- the salon: walls, coffered cedar ceiling, the far wall with its three arches and voile curtains, the open cedar doors, sofas, the chandelier, the painting ----------
function grSalon() {
  const B = SB, M = MATS, S = GR.salon, IN = GR.IN, zc = (S.z0 + S.z1) / 2;
  grFlat(-S.x, S.x, S.z1, S.z0, 0, 1, M.grFloor); grFlat(-GR.door.w / 2 - 0.05, GR.door.w / 2 + 0.05, S.z0, -IN, 0.0005, 1, M.grFloor);
  // side walls (planes: north x = -3.6 faces +x, south x = 3.6 faces -x)
  for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(S.z0 - S.z1, S.h); g.userData.metric = true; B.add(g, M.grWallS, mtx(s * S.x, S.h / 2, zc, 0, s < 0 ? PI / 2 : -PI / 2, 0), { uvOff: [0, 0] }); }
  // the ceiling: 6 x 5 painted panels in a cedar grid
  { const nx = 6, nz = 5, wx = 2 * S.x / nx, wz = (S.z0 - S.z1) / nz; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const g = new THREE.PlaneGeometry(wx - 0.08, wz - 0.08); g.rotateX(PI / 2); B.add(g, M.grCeil, mtx(-S.x + (i + 0.5) * wx, S.h - 0.001, S.z1 + (j + 0.5) * wz)); }
    for (let i = 0; i <= nx; i++) grBox(-S.x + i * wx - 0.05, -S.x + i * wx + 0.05, S.h - 0.13, S.h, S.z1, S.z0, M.grCedar); for (let j = 0; j <= nz; j++) grBox(-S.x, S.x, S.h - 0.14, S.h - 0.01, S.z1 + j * wz - 0.05, S.z1 + j * wz + 0.05, M.grCedar);
    for (const s of [-1, 1]) { const L = S.z0 - S.z1, g = new THREE.PlaneGeometry(L, 0.3), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * L / 0.42); B.add(g, M.grCap, mtx(s * (S.x - 0.01), S.h - 0.29, zc, 0, s < 0 ? PI / 2 : -PI / 2, 0)); }
    for (const [z, r] of [[S.z1 + 0.01, 0], [S.z0 - 0.01, PI]]) { const L = 2 * S.x, g = new THREE.PlaneGeometry(L, 0.3), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * L / 0.42); B.add(g, M.grCap, mtx(0, S.h - 0.29, z, 0, r, 0)); } }
  // the far wall, extruded with its three tall arches onto the garden
  GR.arches = [-2.3, 0, 2.3].map(c => ({ c, a0: c - 0.7, a1: c + 0.7, jt: 3.2 }));
  { const s = new THREE.Shape(); s.moveTo(-S.x, -0.02); s.lineTo(S.x, -0.02); s.lineTo(S.x, S.h); s.lineTo(-S.x, S.h); s.lineTo(-S.x, -0.02);
    for (const A of GR.arches) s.holes.push(grHorseShape(A.a0, A.a1, -0.01, A.jt, 26));
    const g = new THREE.ExtrudeGeometry(s, { depth: S.z1 - S.wz, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, S.wz); const sp = grSplit(g, true);
    B.add(sp.capsB, M.grWallS, null); B.add(sp.capsF, M.grRenderR, null); B.add(sp.sides, M.grGebs, null);
    for (const A of GR.arches) { B.add(grArchStrip(grHorse(A.c, A.jt, grHR(A.a0, A.a1) + 0.01, 26), 0.1, 0.33, 1), M.grZB, mtx(0, 0, S.z1 + 0.005)); B.add(grArchStrip(grHorse(A.c, A.jt, grHR(A.a0, A.a1) + 0.01, 26), 0.1, 0.33, -1), M.grZB, mtx(0, 0, S.wz - 0.005)); } }
  // voile curtains in each arch, gathered towards the jambs (they stir in the breeze: grVoile's shader)
  for (const A of GR.arches) for (const s of [-1, 1]) { const w = 0.42, h = 4.3, n = 14, g = new THREE.PlaneGeometry(w, h, n, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = (p.getY(i) + h / 2) / h, pinch = 1 - 0.62 * Math.exp(-Math.pow((t - 0.3) / 0.1, 2)); const x0 = p.getX(i), xs = s * w / 2 - (s * w / 2 - x0) * pinch; p.setX(i, xs); p.setZ(i, Math.sin(x0 / w * n * 0.5 * PI) * 0.055 * (0.6 + 0.4 * pinch)); }
    g.computeVertexNormals(); B.add(g, M.grVoile, mtx(A.c + s * (0.7 - w / 2 - 0.02), h / 2, S.z1 - 0.12)); }
  // the doors from the courtyard: two cedar leaves cut to the arch, swung open into the salon, painted panels and brass studs
  { const Dw = GR.door, r = grHR(-Dw.w / 2, Dw.w / 2), P = grHorse(0, Dw.jt, r, 30), half = s => { const sh = new THREE.Shape(); if (s < 0) { sh.moveTo(-Dw.w / 2, 0); sh.lineTo(0, 0); P.filter(p => p[0] <= 0.001).forEach((p, i) => sh.lineTo(p[0], p[1])); sh.lineTo(-Dw.w / 2, 0); }
        else { sh.moveTo(0, 0); sh.lineTo(Dw.w / 2, 0); P.filter(p => p[0] >= -0.001).forEach(p => sh.lineTo(p[0], p[1])); sh.lineTo(0, 0); } return sh; };
    for (const s of [-1, 1]) { const g = new THREE.ExtrudeGeometry(half(s), { depth: 0.07, bevelEnabled: false, curveSegments: 1 }); grUV(g); const hx = s * Dw.w / 2 * 0.98, op = 1.42;
      const piv = mtx(hx, 0, S.z0 - 0.04, 0, -s * op, 0).multiply(mtx(-hx, 0, 0)); B.add(g, M.grCedar, piv);
      // a painted star panel on each face, brass studs, a ring handle
      for (const [fz, rot] of [[0.072, 0], [-0.002, PI]]) { const pw = 0.62, ph = 0.62, px = s * 0.5; B.add(new THREE.PlaneGeometry(pw, ph), M.grCeil, piv.clone().multiply(mtx(px, 1.35, fz, 0, rot, 0)));
        B.add(new THREE.PlaneGeometry(pw, ph), M.grCeil, piv.clone().multiply(mtx(px, 2.15, fz, 0, rot, 0)));
        for (let i = 0; i < 4; i++) for (let j = 0; j < 9; j++) B.add(new THREE.SphereGeometry(0.014, 6, 4), M.grBrassP, piv.clone().multiply(mtx(s * (0.12 + i * 0.25), 0.22 + j * 0.31, fz))); }
      B.add(new THREE.TorusGeometry(0.06, 0.009, 6, 20), M.grBrassP, piv.clone().multiply(mtx(s * 0.12, 1.15, 0.09))); } }
  // sofas along the side walls, facing each other: cedar frames, saffron damask, velvet and silk cushions
  for (const s of [-1, 1]) { const x = s * (S.x - 0.48), L = 2.5, z = zc;
    grBox(x - 0.42, x + 0.42, 0.06, 0.3, z - L / 2, z + L / 2, M.grCedar); B.add(grRB(0.8, 0.16, L, 0.05), M.grDam, mtx(x, 0.38, z));
    B.add(grRB(0.2, 0.55, L, 0.07), M.grDam, mtx(x + s * 0.32, 0.72, z, 0, 0, -s * 0.12));
    for (const e of [-1, 1]) B.add(grRB(0.8, 0.3, 0.16, 0.06), M.grDam, mtx(x, 0.58, z + e * (L / 2 - 0.08)));
    for (const [dz, m, ry] of [[-0.8, M.grVel, 0.15], [-0.2, M.grSilk, -0.1], [0.42, M.grSabra, 0.1], [0.95, M.grVel, -0.18]]) grRest(B, m, x, z + dz, 0.42, 0.42, 0.15, 0.46, [s, 0], s * x + 0.205, 0.3, ry, true);
    colRect(x, z, 0.45, L / 2, 0, 'sofa'); aoBlob(x, z, 0.5, L / 2 + 0.1, 0.5); }
  { const g = new THREE.PlaneGeometry(2.4, 3.2); g.rotateX(-PI / 2); B.add(g, M.grKilim, mtx(0, 0.006, zc)); }
  // a brass tray table in the middle, a bowl of oranges on it
  { const ty = 0.42; for (const s of [-1, 1]) for (const t of [-1, 1]) addBeam(B, M.grCedar, [s * 0.36, 0.0, zc + t * 0.18], [-s * 0.36, ty - 0.03, zc + t * 0.18], 0.035, 0.03);
    B.add(cylG(0.5, 0.5, 0.016, 48), M.grBrassP, mtx(0, ty, zc)); if (M.grTray) B.add(new THREE.CircleGeometry(0.49, 48).rotateX(-PI / 2), M.grTray, mtx(0, ty + 0.009, zc));
    B.add(latheG([[0, 0], [0.05, 0], [0.06, 0.01], [0.13, 0.05], [0.15, 0.08], [0.14, 0.085], [0.12, 0.055], [0, 0.04]], 24), M.grGlaze, mtx(0, ty + 0.01, zc));
    if (photoHas('pomegranate')) { for (let i = 0; i < 6; i++) { const a = i / 5 * TAU; photoPut('pomegranate', 0, 0, 0, 0, 1, null, { cluster: 'salon', m: mtx(i < 5 ? Math.cos(a) * 0.078 : 0, ty + (i < 5 ? 0.055 : 0.115), zc + (i < 5 ? Math.sin(a) * 0.078 : 0), Math.sin(i * 7) * 0.5, i * 1.7, Math.cos(i * 5) * 0.5, 0.74, 0.74, 0.74) }); } photoPut('ewer', 0.3, ty + 0.009, zc - 0.16, 0.8, 0.8); photoPut('goblet', -0.3, ty + 0.009, zc + 0.1, 0, 0.6); photoPut('goblet', -0.24, ty + 0.009, zc + 0.24, 1, 0.6); }
    else for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; B.add(new THREE.SphereGeometry(0.038, 10, 8), M.grOrangeF, mtx(Math.cos(a) * (i ? 0.07 : 0), ty + 0.09 + (i ? 0 : 0.04), zc + Math.sin(a) * (i ? 0.07 : 0))); } colCirc(0, zc, 0.55, 'table'); }
  // the painting: one large original abstract canvas on the north wall, above the sofa
  { const W = 1.9, H = 1.9; grBox(-S.x + 0.01, -S.x + 0.05, 2.75 - H / 2, 2.75 + H / 2, zc - W / 2, zc + W / 2, M.grIvory); B.add(new THREE.PlaneGeometry(W, H), M.grArt, mtx(-S.x + 0.052, 2.75, zc, 0, PI / 2, 0)); }
  // mashrabiya-backed niches on the south wall: two lamps (brass lanterns on the floor) either side of the sofa? keep the wall quiet: a pair of zellige-clad niches with glazed vases
  for (const dz of [-2.15, 2.15]) { const z = zc + dz; grBox(S.x - 0.02, S.x, 1.45, 2.45, z - 0.32, z + 0.32, M.grDark); grBox(S.x - 0.34, S.x, 1.41, 1.45, z - 0.3, z + 0.3, M.grCedar); if (!photoPut('brassvase', S.x - 0.2, 1.45, z, dz, 1.12)) B.add(latheG([[0, 0], [0.07, 0], [0.12, 0.08], [0.14, 0.2], [0.1, 0.32], [0.05, 0.38], [0.06, 0.42], [0, 0.42]], 22), M.grGlaze, mtx(S.x - 0.2, 1.45, z)); }
  // the chandelier: a brass column, two hoops of candle bulbs, tiers of crystal drops
  { const x = 0, z = zc, y0 = 3.55; B.add(cylG(0.008, 0.008, S.h - y0 - 0.9, 4), M.grBrassP, mtx(x, (S.h + y0 + 0.9) / 2, z));
    B.add(latheG([[0, 0], [0.06, 0.02], [0.08, 0.1], [0.04, 0.2], [0.05, 0.5], [0.03, 0.75], [0.05, 0.85], [0, 0.9]], 16), M.grBrassP, mtx(x, y0, z));
    const oct = new THREE.OctahedronGeometry(0.022, 0); oct.scale(1, 1.8, 1);
    for (const [r, y, n] of [[0.62, y0 + 0.12, 10], [0.4, y0 + 0.5, 7]]) { B.add(new THREE.TorusGeometry(r, 0.012, 6, 48), M.grBrassP, mtx(x, y, z, PI / 2, 0, 0));
      for (let i = 0; i < n; i++) { const a = i / n * TAU, cx = x + Math.cos(a) * r, cz = z + Math.sin(a) * r; B.add(cylG(0.016, 0.016, 0.1, 8), M.grWax, mtx(cx, y + 0.07, cz)); B.add(new THREE.SphereGeometry(0.022, 8, 6), M.grBulb, mtx(cx, y + 0.14, cz));
        for (let j = 0; j < 4; j++) B.add(oct, M.grCrystal, mtx(cx + Math.cos(a) * 0.02, y - 0.05 - j * 0.055, cz + Math.sin(a) * 0.02)); }
      for (let i = 0; i < n * 3; i++) { const a = (i + 0.5) / (n * 3) * TAU; B.add(oct, M.grCrystal, mtx(x + Math.cos(a) * r * 0.97, y - 0.08 - (i % 2) * 0.05, z + Math.sin(a) * r * 0.97)); } }
    halo(x, y0 + 0.3, z, 0.55, [1, 0.72, 0.42], 3); PL.grSalon = [x, y0 + 0.2, z]; hitBox('Chandelier', x, y0 + 0.3, z, 1.4, 0.9, 1.4, 'barlamps'); pool(0, zc, 3.6, 0.8, 3); }
  aoBlob(0, zc, 1.4, 1.8, 0.25);
}
// ---------- the roof terrace: the canopied daybed facing the Koutoubia and the Atlas, a rug, a side table, potted citrus and olive, a few lanterns (see grLanterns) ----------
function grRoofFurnish() {
  const B = SB, M = MATS, b = GR.bed, ry = Math.atan2(b.dx, b.dz), RY = GR.RY, P = kitP(B, b.x, RY, b.z, ry), L = 2.1, D = 1.05;
  // in the daybed's frame: +z faces the view, x along its length
  P(boxF(L, 0.3, D), M.grCedar, 0, 0.15, 0); P(grRB(L + 0.02, 0.17, D + 0.02, 0.06), M.grLinen, 0, 0.385, 0);
  P(grRB(L - 0.1, 0.5, 0.22, 0.08), M.grDam, 0, 0.72, -D / 2 + 0.13, -0.18, 0, 0);
  for (const s of [-1, 1]) { const g = cylG(0.12, 0.12, D - 0.1, 18); g.rotateX(PI / 2); grUV(g); P(g, M.grSabra, s * (L / 2 - 0.12), 0.59, 0.02); }
  for (const [x, m, r] of [[-0.55, M.grSilk, 0.2], [0.05, M.grVel, -0.1], [0.6, M.grSilk, 0.15]]) P(grRB(0.42, 0.42, 0.13, 0.06), m, x, 0.66, -D / 2 + 0.3, -0.3, r, 0);
  // the canopy: four slim cedar posts, a linen top with a scalloped valance, voile tied back at the posts
  const ph = 2.45; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { P(cylG(0.035, 0.035, ph, 10), M.grCedar, sx * (L / 2 + 0.12), ph / 2, sz * (D / 2 + 0.14)); P(new THREE.SphereGeometry(0.05, 10, 8), M.grBrassP, sx * (L / 2 + 0.12), ph + 0.04, sz * (D / 2 + 0.14)); }
  { const g = new THREE.PlaneGeometry(L + 0.34, D + 0.38); g.rotateX(-PI / 2); P(g, M.grLinen, 0, ph, 0); const g2 = new THREE.PlaneGeometry(L + 0.34, D + 0.38); g2.rotateX(PI / 2); P(g2, M.grLinen, 0, ph - 0.003, 0);
    for (const [w, x, z, r] of [[L + 0.34, 0, D / 2 + 0.19, 0], [L + 0.34, 0, -D / 2 - 0.19, PI], [D + 0.38, L / 2 + 0.17, 0, PI / 2], [D + 0.38, -L / 2 - 0.17, 0, -PI / 2]]) { const n = Math.round(w / 0.22), g3 = new THREE.PlaneGeometry(w, 0.2, n * 4, 1), p3 = g3.attributes.position;
      for (let i = 0; i < p3.count; i++) if (p3.getY(i) < 0) p3.setY(i, -0.1 + 0.05 * Math.abs(Math.cos((p3.getX(i) / w + 0.5) * n * PI))); g3.computeVertexNormals(); P(g3, M.grVoile, x, ph - 0.1, z, 0, r, 0); }
    // the voile tied back at each post: a soft column of gathered cloth, bunched at the tie and pooling a little at the foot
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const H = ph - 0.12, g4 = latheG([[0, 0], [0.085, 0], [0.09, 0.05], [0.075, 0.35], [0.06, 0.8], [0.032, 1.02], [0.03, 1.08], [0.05, 1.2], [0.058, 1.7], [0.064, H - 0.12], [0.07, H], [0, H]], 30), p4 = g4.attributes.position;
      for (let i = 0; i < p4.count; i++) { const x = p4.getX(i), z = p4.getZ(i), a = Math.atan2(z, x), k = 1 + 0.16 * Math.sin(a * 7 + p4.getY(i) * 1.3) + 0.06 * Math.sin(a * 13); p4.setX(i, x * k); p4.setZ(i, z * k); }
      g4.computeVertexNormals(); P(g4, M.grLinen, sx * (L / 2 + 0.12 + 0.075), 0, sz * (D / 2 + 0.14 + 0.03)); } }
  // a kilim under it, a small brass tray table beside it with a glass of tea
  { const g = new THREE.PlaneGeometry(2.8, 2.0); g.rotateX(-PI / 2); P(g, M.grKilim, 0, 0.015, 0.25); }
  { const tx = L / 2 + 0.45, tz = 0.35, ty = 0.42; for (const s of [-1, 1]) P(boxF(0.03, ty, 0.03), M.grCedar, tx + s * 0.2, ty / 2, tz); P(cylG(0.28, 0.28, 0.014, 32), M.grBrassP, tx, ty, tz); if (M.grTray) P(new THREE.CircleGeometry(0.275, 32).rotateX(-PI / 2), M.grTray, tx, ty + 0.008, tz);
    P(latheG([[0, 0], [0.025, 0], [0.026, 0.01], [0.032, 0.1], [0.031, 0.1], [0.024, 0.01], [0, 0.008]], 16), M.grTeaG, tx - 0.06, ty + 0.008, tz); P(cylG(0.027, 0.023, 0.07, 14), M.grTea, tx - 0.06, ty + 0.05, tz); }
  // potted trees along the terrace: citrus near the daybed, an olive in a big pot behind it
  GR.roofTrees = [grCitrus(B, b.x - 1.9, RY, b.z + 1.6, 0.85, 41), grCitrus(B, 9.6, RY, 1.4, 0.9, 43), grCitrus(B, 5.0, RY, -6.4, 0.85, 47)];
  { const x = 6.0, z = -0.6; B.add(latheG([[0, 0], [0.3, 0], [0.38, 0.1], [0.45, 0.4], [0.44, 0.62], [0.4, 0.7], [0.45, 0.72], [0.46, 0.76], [0.41, 0.765], [0.385, 0.7], [0.375, 0.6]], 28), M.grGlaze, mtx(x, RY, z));
    B.add(new THREE.CircleGeometry(0.38, 24).rotateX(-PI / 2), M.grSoil, mtx(x, RY + 0.66, z));
    // the olive without its root flare (cut off the cut-out's bottom), its trunk going down into the soil
    const w = 2.1, h = w * 0.86; for (let i = 0; i < 3; i++) { const g = planeUV(w, h, [0, 0.11, 1, 0.97]); g.translate(0, h / 2, 0); B.add(g, M.grOliveC, mtx(x, RY + 0.5, z, 0, i * PI / 3, 0)); } }
  // bougainvillea spilling over the south parapet near the corner
  for (const [x, z, s, r] of [[GR.OX + 0.03, -2.0, 1.4, PI / 2], [GR.OX + 0.03, 3.5, 1.2, PI / 2], [8.2, GR.OZ0 - 0.03, 1.3, 0]]) { const g = new THREE.PlaneGeometry(s * 1.4, s); B.add(g, M.grBougC, mtx(x, RY + 0.78 - s * 0.35, z, 0, r, 0)); }
}
