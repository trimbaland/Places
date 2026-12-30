// ===================== 94 VENICE: THE GRAND CANAL (the water and its reflections, the palazzi of both banks, the Salute, the Seminario and the Dogana,
// San Giorgio Maggiore, the Campanile of San Marco, the Accademia bridge, the city behind, mooring poles, the boats' shapes) =====================
// Venice stands on the water, so one water plane (VN.WL) runs under everything and the buildings rise straight out of it. Banks are
// polylines of façade lines; each palazzo is built in its own frame (u along the façade, left to right as seen from the canal; y up;
// z out towards the water) with real window openings (piers, sills and arched heads round recessed glass), stone trims, a cornice,
// a hipped tile roof with Venetian bell chimneys and the odd altana. Everything outside goes in one group (VN.outG), which is what the
// water reflects (18_sea_refl: a cube from the eye mirrored in the water). Moving boats are not in it: the water shader draws their
// reflections itself from their positions and colours (uBP/uBQ/uBC), with their wakes.
const VNG = {
  NR: [[460, 3.2], [320, 2.4], [180, 1.4], [70, 0.4], [9, -0.6]],
  NL: [[-9, -0.6], [-62, -1.6], [-130, -6.5], [-205, -24], [-290, -52], [-380, -84], [-462, -110], [-560, -128], [-700, -150]],
  S: [[460, -84], [330, -80], [210, -76.5], [110, -74], [36, -72]],
  SEM: [[-82, -80], [-160, -111]], DOG: [[-160, -111], [-212, -146]],
  SAL: { x: -36, z: -107 }, GRE: [[34, -72], [9, -72.5]],
  SG: { x: -740, z: -380 }, CSM: { x: -470, z: -18 } };
// ---------- the water ----------
const VN_WATER_FRAG = `
uniform vec4 uBP[10]; uniform vec4 uBQ[10]; uniform vec4 uBC[10]; uniform float uWL; uniform float uLite;
float vnWake(vec2 p, out float trail) { float w = 0.0; trail = 0.0;
  for (int i = 0; i < 10; i++) { vec4 b = uBP[i]; vec4 q = uBQ[i]; if (q.x < 0.5) continue; vec2 f = vec2(sin(b.z), -cos(b.z)); vec2 rt = vec2(-f.y, f.x); vec2 d = p - b.xy; float bk = -dot(d, f) - q.y; float lat = dot(d, rt);
    if (bk < -q.y * 2.2 || bk > q.z) continue; float k = clamp(b.w / 5.0, 0.0, 1.2); float arm = abs(abs(lat) - max(bk, 0.0) * 0.34 - q.w); float wid = 0.35 + bk * 0.035;
    float fade = exp(-bk / (q.z * 0.35)) * smoothstep(-q.y, 0.0, bk);
    w += exp(-arm * arm / (wid * wid)) * fade * 0.8 * k; float tw = q.w * 0.9 + bk * 0.04; trail += exp(-lat * lat / (tw * tw)) * exp(-bk / (q.z * 0.25)) * smoothstep(-2.0, 1.0, bk) * k;
    float bow = -dot(d, f) + q.y; if (bow > -1.0 && bow < 2.5) w += exp(-pow(abs(lat) - q.w * 0.9 - max(bow, 0.0) * 0.3, 2.0) * 6.0) * smoothstep(2.5, 0.0, bow) * 0.5 * k; }
  return w; }
// a boat's reflection: the mirrored ray from this water point rises away from the eye; it meets the hull if, within the hull's height,
// it passes over the hull's footprint (a capsule from stern to bow)
vec4 vnBoatRefl(vec2 p, vec2 away, float dxz, float hEye) { vec4 o = vec4(0.0);
  for (int i = 0; i < 10; i++) { vec4 b = uBP[i]; vec4 q = uBQ[i]; vec4 c = uBC[i]; if (q.x < 0.5) continue; vec2 f = vec2(sin(b.z), -cos(b.z));
    float reach = c.w * dxz / max(hEye, 0.5); if (length(p - b.xy) > reach + q.y + q.w + 0.4) continue;   // v84: boats out of reach skipped (exact)
    vec2 a0 = b.xy - f * q.y, a1 = b.xy + f * q.y;
    float m = 0.0; for (int k = 0; k < 3; k++) { vec2 s = p + away * reach * (float(k) * 0.45 + 0.08); vec2 pa = s - a0, ba = a1 - a0; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
      float d = length(pa - ba * h) - q.w * (1.0 - 0.6 * pow(abs(h * 2.0 - 1.0), 3.0)); m = max(m, 1.0 - smoothstep(-0.05, 0.22, d)); }
    if (m > o.a) o = vec4(c.rgb, m); }
  return o; }
void main(){
  vec2 p = vW.xz; float t = uTime; vec3 V = vW - cameraPosition; float dist = length(V); V /= dist;
  float fw = length(fwidth(p)) * uSoft, nb = (uSoft - 1.0) * 1.1;
  float det = 1.0 / (1.0 + dist * 0.004) * (1.0 - smoothstep(0.35, 1.6, fw)), det2 = 1.0 / (1.0 + dist * 0.012) * (1.0 - smoothstep(0.06, 0.4, fw));
  vec3 n1 = texture2D(tN, p / 11.0 + vec2(t * 0.03, -t * 0.021), nb).xzy * 2.0 - 1.0; vec3 n2 = texture2D(tN, p / 3.7 - vec2(t * 0.05, t * 0.06), nb).xzy * 2.0 - 1.0; vec3 n3 = vec3(0.0); if (uLite < 0.5) n3 = texture2D(tN, p / 1.15 + vec2(t * 0.09, -t * 0.11), nb).xzy * 2.0 - 1.0;
  vec3 n4 = texture2D(tN, p / 31.0 - vec2(t * 0.009, t * 0.013), nb).xzy * 2.0 - 1.0;
  float trail; float wk = vnWake(p, trail);
  vec3 N = normalize(vec3(0.0, 1.0, 0.0) + vec3(n4.x, 0.0, n4.z) * 0.08 + vec3(n1.x + n2.x * det, 0.0, n1.z + n2.z * det) * 0.16 * (0.3 + 0.7 * det) + vec3(n3.x, 0.0, n3.z) * 0.12 * det2);
  // the slap of wakes: short choppy crests along the arms and in the trail
  N = normalize(N + vec3(sin(p.x * 2.1 + t * 4.0), 0.0, cos(p.y * 1.9 - t * 3.6)) * (wk * 0.3 + trail * 0.25) * det);
  float sv = specVar(N) * uSoft;
  vec3 R = reflect(V, N); R.y = abs(R.y) + 0.002; R = normalize(R);
  float cosI = max(dot(-V, N), 0.0); float F = (0.02 + 0.98 * pow(1.0 - cosI, 5.0)) * 0.9;
  vec3 sk = skyR(R); if (uNyeK > 0.0) sk += nyeRefl(R, 0.05, 1.0); vec3 refl = seaLand(sk, vW, V, R);
  { vec2 aw = p - cameraPosition.xz; float dxz = length(aw); vec4 br = vnBoatRefl(p + vec2(N.x, N.z) * 0.6, aw / max(dxz, 1e-3), dxz, cameraPosition.y - uWL);
    vec3 bl = br.rgb * (uSunCol * max(uSunDir.y, 0.0) * 0.35 + uAmbCol * 0.9); refl = mix(refl, bl, br.a * 0.9); }
  vec3 H = normalize(uSunDir - V); float nh = max(dot(N, H), 0.0); float rgh = mix(0.04, 0.12, 1.0 - det); float a2 = rgh * rgh + sv; float dd = nh * nh * (a2 - 1.0) + 1.0; float ggx = a2 / (3.14159 * dd * dd);
  float sunUp = smoothstep(-0.02, 0.03, uSunDir.y); refl += uSunCol * ggx * 0.012 * sunUp * (1.0 - uCloud * 0.6);
  { vec3 Hm = normalize(uMoonDir - V); float nm = max(dot(N, Hm), 0.0); float rm = mix(0.05, 0.14, 1.0 - det); float am = rm * rm + sv; float dm = nm * nm * (am - 1.0) + 1.0;
    refl += vec3(0.78, 0.84, 1.0) * am / (3.14159 * dm * dm) * 0.004 * uNightF * smoothstep(0.0, 0.12, uMoonDir.y); }
  float sg = max(dot(R, uSunDir), 0.0); float spk = powAA(sg, 1800.0, sv * 4.0) * smoothstep(0.66, 0.74, vn(p * 2.6 + t * 1.9)) * 30.0 * (1.0 - smoothstep(0.04, 0.18, fw)); refl += uSunCol * spk * sunUp * det;
  // the Grand Canal's jade-green water, opaque with silt
  vec3 body = vec3(0.07, 0.15, 0.115) * (0.9 + 0.2 * vn(p * 0.05));
  vec3 lightC = uSunCol * max(uSunDir.y, 0.0) * 0.45 + uAmbCol * 0.9 + uHazeCol * 0.45; vec3 c = refl * F + body * lightC * (1.0 - F);
  float foam = 0.0; if (wk + trail > 0.001) { foam = clamp(wk * 0.8, 0.0, 1.0) * smoothstep(0.35, 0.75, vn(p * 2.4 + t * 0.7)); foam = max(foam, clamp(trail * 1.0, 0.0, 1.0) * smoothstep(0.3, 0.8, vn(p * 3.1 - t * 0.9))); }
  vec3 foamC = vec3(0.86, 0.9, 0.86) * (uSunCol * max(uSunDir.y, 0.0) * 0.5 + uAmbCol * 0.9); c = mix(c, foamC, clamp(foam, 0.0, 1.0) * (0.75 * det2 + 0.25 * (1.0 - det2)));
  float hf = 1.0 - exp(-dist * uHazeDen); float sa = pow(max(dot(normalize(V.xz + vec2(1e-5)), normalize(uSunDir.xz + vec2(1e-5))), 0.0), 5.0) * uHazeSunAmt;
  c = mix(c, mix(uHazeCol, uHazeSun, sa), hf * 0.5);
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  gl_FragColor.rgb = ditherOut(gl_FragColor.rgb);
}`;
function vnWater() {
  const NA = 220, rs = [0]; let r = 0.6, s = 0.6; while (r < 7000) { rs.push(r); s *= 1.065; r += s; } rs.push(7000);
  const pos = [], idx = []; for (let j = 0; j < rs.length; j++) for (let i = 0; i <= NA; i++) { const a = i / NA * TAU; pos.push(Math.sin(a) * rs[j], 0, -Math.cos(a) * rs[j]); }
  for (let j = 0; j < rs.length - 1; j++) for (let i = 0; i < NA; i++) { const a = j * (NA + 1) + i, b = a + NA + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const BP = [], BQ = [], BC = []; for (let i = 0; i < 10; i++) { BP.push(new THREE.Vector4()); BQ.push(new THREE.Vector4()); BC.push(new THREE.Vector4()); }
  VN.landR = seaReflInit(VN.WL, 512);
  VN.seaU = Object.assign({}, SHU, { tN: { value: TEX.waterN }, uSeaY: { value: VN.WL }, uWL: { value: VN.WL }, uBP: { value: BP }, uBQ: { value: BQ }, uBC: { value: BC } }, seaReflU(VN.landR));
  const mat = new THREE.ShaderMaterial({ uniforms: VN.seaU,
    vertexShader: 'uniform float uSeaY; varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); float d2 = dot(wp.xz, wp.xz); wp.y = uSeaY - d2 / 12.72e6; vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: 'uniform float uTime; uniform vec3 uHazeCol, uHazeSun, uAmbCol; uniform float uHazeDen, uHazeSunAmt; uniform sampler2D tN;\nvarying vec3 vW;\n' + GLSL_NOISE + GLSL_SKY + GLSL_SKYR + GLSL_SPECAA + GLSL_DITHER + GLSL_SEAREFL + GLSL_NYE + VN_WATER_FRAG,
    depthWrite: true, extensions: { derivatives: true, shaderTextureLOD: true } });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 0.55; m.name = 'vnWater'; m.userData.cutSea = mat.uniforms.uSeaY.value; scene.add(m); VN.sea = m; }
// ---------- geometry helpers ----------
function vnBoxG(x0, x1, y0, y1, z0, z1) { const g = new THREE.BoxGeometry(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return vnUV(g); }
// a frame for a façade at o = [x, z] facing n = [nx, nz] (unit, towards the water): local x along it (left to right seen from the water), y up, z = n
function vnFrame(o, n, y) { const X = new THREE.Vector3(n[1], 0, -n[0]), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(n[0], 0, n[1]); return new THREE.Matrix4().makeBasis(X, Y, Z).setPosition(o[0], y || 0, o[1]); }
// a hipped roof over u0..u1 (along x) and z0..z1 (z1 at the façade) with its eaves at y and its ridge h higher
function vnRoofG(u0, u1, z0, z1, y, h) { const w = u1 - u0, d = z1 - z0, r = Math.min(w, d) / 2, zm = (z0 + z1) / 2, ra = u0 + r, rb = u1 - r, P = [], UV = [], tri = (a, b, c) => { for (const q of [a, b, c]) { P.push(q[0], q[1], q[2]); } };
  const E = [[u0, y, z1], [u1, y, z1], [u1, y, z0], [u0, y, z0]], A = [ra, y + h, zm], Bq = [rb, y + h, zm];
  tri(E[0], E[1], Bq); tri(E[0], Bq, A); tri(E[2], E[3], A); tri(E[2], A, Bq); tri(E[1], E[2], Bq); tri(E[3], E[0], A);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
  const p = g.attributes.position, nn = g.attributes.normal; for (let i = 0; i < p.count; i++) { const nx = nn.getX(i), nz = nn.getZ(i), sl = Math.hypot(nx, nz) || 1; // along the eave and up the slope (tiles run down the slope)
    const ax = -nz / sl, az = nx / sl; UV.push(p.getX(i) * ax + p.getZ(i) * az, (p.getY(i) - y) / Math.max(nn.getY(i), 0.3) * 1.0); }
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.userData.metric = true; return g; }
// the roof's height at (u, z) for chimneys and altane
function vnRoofY(u0, u1, z0, z1, y, h, u, z) { const w = u1 - u0, d = z1 - z0, r = Math.min(w, d) / 2, k = h / r, du = Math.min(u - u0, u1 - u), dz = Math.min(z - z0, z1 - z); return y + Math.min(du, dz, r) * k; }
// a Venetian bell chimney (fumaiolo a campana)
function vnChimney(B, M, x, yb, z, h, c, brick) { const sh = brick ? MATS.vnBrick : MATS.vnStuc, o = { uvOff: [0, 0], color: sh.vertexColors ? c : undefined };
  B.add(vnBoxG(x - 0.32, x + 0.32, yb - 0.4, yb + h, z - 0.32, z + 0.32), sh, M, o);
  B.add(latheG([[0, 0], [0.34, 0], [0.38, 0.1], [0.55, 0.45], [0.72, 0.85], [0.74, 0.95], [0.66, 0.98], [0.2, 1.0], [0.24, 1.18], [0.3, 1.24], [0, 1.26]], 10), sh, M.clone().multiply(mtx(x, yb + h, z)), o); }
// ---------- a palazzo ----------
// P: { M (frame), w, H (wall top, world y), style 'gothic' | 'ren' | 'plain', tint (Color), mat 'stuc' | 'peel' | 'stone' | 'brick', lod 0 | 1 | 2, seed, depth,
//      floors (optional [{ y0, y1, kind }]), skipY [y0, y1] (rows left out, built elsewhere), noMass, gate (water gate, default true), lit (share of windows lit at night) }
function vnPalazzo(B, P) {
  const R = vnRng(P.seed), M = P.M, w = P.w, D = 0.34, lod = P.lod, uo = R() * 30, WL = VN.WL, Ms = MATS;
  const wallM = P.mat === 'stone' ? Ms.vnStone : P.mat === 'peel' ? Ms.vnPeel : P.mat === 'brick' ? Ms.vnBrick : Ms.vnStuc, stone = Ms.vnStone;
  const add = (g, m, c) => B.add(g, m, M, { uvOff: [uo, 0], color: m.vertexColors ? (c || P.tint) : undefined });
  const bx = (u0, u1, y0, y1, z0, z1, m) => add(vnBoxG(u0, u1, y0, y1, z0, z1), m || wallM);
  const nH = lod === 0 ? 8 : lod === 1 ? 3 : 2;
  // floors
  let F = P.floors; if (!F) { const s = 0.92 + R() * 0.16, g1 = WL + 4.4 * s, n1 = g1 + 5.0 * s, n2 = n1 + 4.4 * s; F = [{ y0: WL - 0.6, y1: g1, kind: 'ground' }, { y0: g1, y1: n1, kind: 'noble' }];
    if (P.H > n2 + 0.5) { F.push({ y0: n1, y1: n2, kind: 'upper' }); if (P.H > n2 + 1.4) F.push({ y0: n2, y1: P.H, kind: 'attic' }); else F[F.length - 1].y1 = P.H; } else F[F.length - 1].y1 = P.H; }
  const H = F[F.length - 1].y1, sty = P.style;
  // the bays: a central polifora (or one big window) with side windows at regular spacing
  const kL = sty === 'plain' ? 1 : w > 17 ? 5 : w > 12.5 ? 4 : 3, pw = sty === 'plain' ? 1.15 : kL * 1.0 - 0.2, uc = w / 2;
  const side = []; for (let i = 0; ; i++) { const du = pw / 2 + 1.35 + i * 2.55; if (uc + du + 0.6 > w - 0.9) break; side.push(du); }
  const head = sty === 'gothic' ? 'ogee' : sty === 'ren' ? 'round' : 'flat';
  for (const fl of F) { const fy0 = fl.y0, fy1 = fl.y1, fh = fy1 - fy0; if (P.skipY && fy0 >= P.skipY[0] - 0.01 && fy1 <= P.skipY[1] + 0.01) continue;
    const W = [];   // windows: { u, hw, y0, ys, head, hh, kind, poly }
    if (fl.kind === 'ground') { if (P.gate !== false) { const gw = Math.min(3.0, w * 0.2) / 2, gs = WL + Math.min(2.6, fh - gw - 0.6); W.push({ u: uc, hw: gw, y0: WL - 0.6, ys: gs, head: 'round', hh: gw, kind: 'gate' }); }
      for (const du of side) for (const sg of [-1, 1]) { const u = uc + sg * du; if (Math.abs(u - uc) < 2.4) continue; W.push({ u, hw: 0.4, y0: WL + 1.7, ys: WL + 2.9, head: sty === 'plain' ? 'flat' : 'round', hh: sty === 'plain' ? 0 : 0.4, kind: 'win', grille: true }); } }
    else if (fl.kind === 'attic') { for (const du of [0].concat(side)) for (const sg of du ? [-1, 1] : [1]) W.push({ u: uc + sg * du, hw: 0.36, y0: fy0 + Math.max(0.3, fh * 0.25), ys: fy0 + Math.max(0.3, fh * 0.25) + Math.min(0.9, fh * 0.45), head: 'flat', hh: 0, kind: 'win' }); }
    else { const big = fl.kind === 'noble', hh0 = head === 'ogee' ? 0.7 : head === 'round' ? 0.39 : 0, sp = Math.min(fh - 0.9 - hh0, big ? 3.0 : 2.6), y0p = fy0 + (big ? 0.02 : 0.5), ysp = y0p + sp;
      if (sty === 'plain') W.push({ u: uc, hw: 0.58, y0: fy0 + 0.02, ys: fy0 + 0.02 + Math.min(fh - 0.8, 3.0), head: 'flat', hh: 0, kind: 'win', bal: big, shut: true });
      else for (let k = 0; k < kL; k++) W.push({ u: uc - pw / 2 + 0.39 + k * 1.0, hw: 0.39, y0: y0p, ys: ysp, head, hh: hh0, kind: 'light', poly: true });
      const y0s = fy0 + (big ? 0.55 : 0.75), hs = head === 'ogee' ? 0.8 : head === 'round' ? 0.46 : 0, yss = Math.min(fy0 + fh - 0.75 - hs, y0s + (big ? 2.5 : 2.1));
      for (const du of side) for (const sg of [-1, 1]) W.push({ u: uc + sg * du, hw: sty === 'plain' ? 0.5 : 0.46, y0: y0s, ys: yss, head, hh: hs, kind: 'win', shut: sty === 'plain', smallBal: sty === 'plain' && big && R() < 0.4 }); }
    if (lod === 2) for (const o of W) if (o.head !== 'flat') { o.ys += o.hh * 0.7; o.head = 'flat'; o.hh = 0; }
    W.sort((a, b) => a.u - b.u);
    // the wall: piers between openings (stone columns between polifora lights), under-sill panels, heads
    let a = 0; for (let i = 0; i < W.length; i++) { const o = W[i], l = o.u - o.hw, r = o.u + o.hw, colm = i > 0 && W[i - 1].poly && o.poly;
      if (l > a + 1e-3) bx(a, l, fy0, fy1, -D, 0, colm ? stone : wallM);
      if (o.y0 > fy0 + 1e-3) bx(l, r, fy0, o.y0, -D, 0);
      const top = o.ys + o.hh; if (o.head === 'flat') { if (top < fy1 - 1e-3) bx(l, r, top, fy1, -D, 0); }
      else { const hp = vnHead(o.u, o.hw, o.ys, o.head, o.hh, nH), out = hp.concat([[r, Math.max(fy1, top + 0.02)], [l, Math.max(fy1, top + 0.02)]]), g = vnExtr(out, [], D, 0); g.translate(0, 0, -D); add(g, wallM); }
      // the glass (or the dark of the water gate) set back in the opening
      { const pts = [[l, o.y0]].concat(o.head === 'flat' ? [[l, o.ys], [r, o.ys]] : vnHead(o.u, o.hw, o.ys, o.head, o.hh, nH), [[r, o.y0]]), g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(V2)), 2);
        const lit = o.kind !== 'gate' && R() < (P.lit === undefined ? 0.32 : P.lit); g.translate(0, 0, o.kind === 'gate' ? -D + 0.02 : -D + 0.06); if (lit && lod < 2) (VN.artW = VN.artW || []).push([M, o.u, o.y0, o.ys, o.hw, -D + 0.09]); B.add(g, o.kind === 'gate' ? Ms.vnDark : lit ? Ms.vnWinL : Ms.vnWinD, M); }
      // trims
      if (o.kind === 'win' && lod < 2 && !o.bal && !o.smallBal) bx(l - 0.13, r + 0.13, o.y0 - 0.1, o.y0, 0, 0.12, stone);
      if (lod < 2 && o.kind !== 'gate') { const t = o.kind === 'light' ? 0.05 : 0.1;
        if (o.head === 'flat') { bx(l - t, l, o.y0, o.ys + t, 0, 0.035, stone); bx(r, r + t, o.y0, o.ys + t, 0, 0.035, stone); bx(l - t, r + t, o.ys, o.ys + t * 1.2, 0, 0.05, stone); }
        else if (!o.poly || lod === 0) { const hpO = vnHead(o.u, o.hw + t, o.ys, o.head, o.hh + t * (o.head === 'ogee' ? 1.6 : 1), nH), hpI = vnHead(o.u, o.hw, o.ys, o.head, o.hh, nH);
          const band = [[l - t, o.poly ? o.ys : o.y0]].concat(hpO, [[r + t, o.poly ? o.ys : o.y0], [r, o.poly ? o.ys : o.y0]], hpI.slice().reverse(), [[l, o.poly ? o.ys : o.y0]]); add(vnExtr(band, [], 0.035, 0), stone);
          if (o.head === 'ogee' && lod === 0) B.add(latheG([[0, 0], [0.05, 0.02], [0.035, 0.1], [0.05, 0.15], [0, 0.25]], 6), stone, M.clone().multiply(mtx(o.u, o.ys + o.hh + t * 1.6, 0.02))); } }
      if (o.kind === 'gate') { bx(l - 0.25, l, WL - 0.6, o.ys, 0, 0.06, stone); bx(r, r + 0.25, WL - 0.6, o.ys, 0, 0.06, stone);
        const hpO = vnHead(o.u, o.hw + 0.25, o.ys, 'round', o.hw + 0.25, nH * 2), hpI = vnHead(o.u, o.hw, o.ys, 'round', o.hw, nH * 2); add(vnExtr(hpO.concat(hpI.slice().reverse()), [], 0.06, 0), stone);
        bx(l, r, WL - 0.6, WL + 0.05, -D, 0.25, stone); bx(l, r, WL + 0.05, WL + 0.25, -D, -0.05, stone); }
      if (o.grille && lod === 0) for (let k = 1; k < 5; k++) bx(l + k * o.hw * 0.4 - 0.012, l + k * o.hw * 0.4 + 0.012, o.y0, o.ys + o.hh * 0.6, -D + 0.1, -D + 0.12, Ms.vnIron);
      if (o.shut && lod < 2) for (const sg of [-1, 1]) { const sw = o.hw, sh = o.ys - o.y0, g = planeUV(sw, sh, sg < 0 ? [0.04, 0.03, 0.5, 0.97] : [0.5, 0.03, 0.96, 0.97]); B.add(g, Ms.vnShut || Ms.vnGreen, M.clone().multiply(mtx(o.u + sg * (o.hw + sw / 2 + 0.03), o.y0 + sh / 2, 0.025))); }
      if ((o.bal || o.smallBal) && lod < 2) vnBalconyF(B, M, uo, l - 0.2, r + 0.2, o.y0, o.smallBal ? 0.45 : 0.7);
      a = r; }
    if (a < w - 1e-3) bx(a, w, fy0, fy1, -D, 0);
    // a balcony along the polifora on the noble floor
    if (fl.kind === 'noble' && sty !== 'plain' && lod < 2) vnBalconyF(B, M, uo, uc - pw / 2 - 0.3, uc + pw / 2 + 0.3, W.find(o => o.poly) ? W.find(o => o.poly).y0 : fy0, 0.8);
    if (fl.kind !== 'ground' && lod < 2) bx(-0.02, w + 0.02, fy0 - 0.07, fy0 + 0.05, 0, 0.06, stone); }
  // corner strips of stone (gothic palazzi)
  if (sty === 'gothic' && lod < 2) for (const u of [0, w - 0.16]) bx(u, u + 0.16, WL + 0.6, H - 0.4, 0, 0.03, stone);
  // the cornice, with corbels near by
  bx(-0.12, w + 0.12, H - 0.42, H - 0.18, 0, 0.22, stone); bx(-0.25, w + 0.25, H - 0.18, H, 0, 0.5, stone);
  if (lod === 0) for (let u = 0.3; u < w - 0.2; u += 0.55) bx(u - 0.07, u + 0.07, H - 0.34, H - 0.18, 0.2, 0.45, stone);
  // the mass behind
  if (!P.noMass) bx(0, w, WL - 0.6, H - 0.01, -P.depth, -D - 0.004);
  // the roof, chimneys and the odd altana
  const rz0 = -P.depth - 0.3, rz1 = 0.42, rh = Math.min(w, P.depth) * 0.2;
  B.add(vnRoofG(-0.3, w + 0.3, rz0, rz1, H, rh), Ms.vnRoof, M, { uvOff: [uo, 0], color: new THREE.Color(0.95 + R() * 0.1, 0.9 + R() * 0.12, 0.88 + R() * 0.1) });
  if (lod < 2) { const nc = 1 + Math.floor(R() * 3); for (let k = 0; k < nc; k++) { const u = 1.2 + R() * (w - 2.4), z = -0.8 - R() * Math.min(5, P.depth * 0.5), yb = vnRoofY(-0.3, w + 0.3, rz0, rz1, H, rh, u, z); vnChimney(B, M, u, yb, z, 1.4 + R() * 1.4, P.tint, R() < 0.4); }
    if (R() < 0.35 && w > 9) { const u = w * (0.3 + R() * 0.4), z = -P.depth * 0.45, yb = vnRoofY(-0.3, w + 0.3, rz0, rz1, H, rh, u, z), yp = H + rh + 0.4, aw = 2.2, ad = 1.8;
      for (const [du, dz] of [[-aw, -ad], [aw, -ad], [-aw, ad], [aw, ad]]) bx(u + du - 0.15, u + du + 0.15, H + rh * 0.2, yp, z + dz - 0.15, z + dz + 0.15, Ms.vnBrick);
      bx(u - aw - 0.2, u + aw + 0.2, yp, yp + 0.12, z - ad - 0.2, z + ad + 0.2, Ms.vnTimber);
      for (let k = 0; k <= 8; k++) { const t = k / 8; for (const dz of [-ad - 0.15, ad + 0.15]) bx(u - aw + t * aw * 2 - 0.03, u - aw + t * aw * 2 + 0.03, yp + 0.12, yp + 1.0, z + dz - 0.03, z + dz + 0.03, Ms.vnTimber); }
      for (const dz of [-ad - 0.15, ad + 0.15]) bx(u - aw - 0.1, u + aw + 0.1, yp + 0.95, yp + 1.04, z + dz - 0.04, z + dz + 0.04, Ms.vnTimber); void yb; } }
  return H; }
// a balcony on a façade: a stone slab on two corbels and a balustrade of the balus cut-out (front and sides)
function vnBalconyF(B, M, uo, u0, u1, y, d) { const Ms = MATS, st = Ms.vnStone, add = (g, m) => B.add(g, m, M, { uvOff: [uo, 0] });
  add(vnBoxG(u0, u1, y - 0.16, y, 0, d), st); add(vnBoxG(u0 - 0.03, u1 + 0.03, y - 0.22, y - 0.14, 0, d + 0.03), st);
  for (const u of [u0 + 0.2, u1 - 0.2]) add(vnBoxG(u - 0.09, u + 0.09, y - 0.55, y - 0.16, 0, d * 0.75), st);
  if (!Ms.vnBalus) { add(vnBoxG(u0, u1, y, y + 0.9, d - 0.08, d), st); return; }
  const L = u1 - u0, g = planeUV(L, 0.92, [0, 0.02, L / 1.05, 0.98]); B.add(g, Ms.vnBalus, M.clone().multiply(mtx((u0 + u1) / 2, y + 0.46, d - 0.06)));
  for (const u of [u0 + 0.04, u1 - 0.04]) { const gs = planeUV(d - 0.08, 0.92, [0, 0.02, (d - 0.08) / 1.05, 0.98]); B.add(gs, Ms.vnBalus, M.clone().multiply(mtx(u, y + 0.46, (d - 0.08) / 2, 0, PI / 2, 0))); }
  add(vnBoxG(u0, u1, y + 0.9, y + 0.98, d - 0.12, d), st); for (const u of [u0 + 0.04, u1 - 0.04]) add(vnBoxG(u - 0.04, u + 0.04, y + 0.9, y + 0.98, 0, d), st); }
// ---------- the banks: a row of palazzi along a polyline (side -1: our north bank, facing -z; +1: the south bank, facing +z) ----------
const VN_TINTS = [[0.82, 0.47, 0.4], [0.93, 0.73, 0.5], [0.96, 0.76, 0.7], [0.95, 0.88, 0.76], [0.84, 0.54, 0.42], [0.94, 0.66, 0.54], [0.9, 0.88, 0.84], [0.68, 0.32, 0.27], [0.97, 0.82, 0.62], [0.88, 0.6, 0.5]];
function vnRow(B, pts, side, seed, o) { o = o || {}; const R = vnRng(seed), out = [];
  for (let s = 0; s < pts.length - 1; s++) { const A = pts[s], Bp = pts[s + 1], dx = Bp[0] - A[0], dz = Bp[1] - A[1], L = Math.hypot(dx, dz); let nx = -dz / L, nz = dx / L; if (Math.sign(nz) !== side) { nx = -nx; nz = -nz; }
    const X = [nz, -nx], dir = (dx * X[0] + dz * X[1]) > 0 ? 1 : -1; let t = 0;
    while (t < L - 4) { let w = 10 + R() * 12; if (t + w > L - 3) w = L - t; if (w < 6) break;
      const rio = !o.noRio && R() < 0.07 && t > 8; if (rio) { t += 4 + R() * 3; continue; }
      const p0 = [A[0] + dx / L * t, A[1] + dz / L * t], p1 = [A[0] + dx / L * (t + w), A[1] + dz / L * (t + w)], org = dir > 0 ? p0 : p1, jog = (R() - 0.5) * 0.8;
      const cx = (p0[0] + p1[0]) / 2, cz = (p0[1] + p1[1]) / 2, dist = Math.hypot(cx, cz), lod = dist < 40 ? 0 : dist < 110 ? 1 : 2;   // v84: 110 m (was 170; headset budget)
      const sty = R() < 0.42 ? 'gothic' : R() < 0.45 ? 'ren' : 'plain', tc = VN_TINTS[Math.floor(R() * VN_TINTS.length)], tint = new THREE.Color(tc[0], tc[1], tc[2]);
      const mat = R() < 0.12 ? 'stone' : R() < 0.18 ? 'peel' : R() < 0.05 ? 'brick' : 'stuc', H = VN.WL + (o.hMin || 14.2) + R() * (o.hVar || 4.5);
      const M = vnFrame([org[0] + nx * jog, org[1] + nz * jog], [nx, nz]);
      vnPalazzo(B, { M, w, H, style: sty, tint, mat, lod, seed: Math.floor(R() * 1e9), depth: 12 + R() * 10, lit: o.lit });
      if (side > 0) (VN.artRow = VN.artRow || []).push([M, w, H, dist]);
      out.push({ p0, p1, n: [nx, nz], H }); t += w; } }
  return out; }
// ---------- Santa Maria della Salute (Longhena, 1631-87): the octagon on its podium, the triumphal-arch front, sixteen great volutes round the drum,
// the lead dome and its lantern with the Virgin, the smaller dome and two campanili behind; built in its own frame (façade to local +z) ----------
function vnStatue(B, m, M, x, y, z, s, ry, arm) { const P = (g, lx, ly, lz, rx, rY, rz) => B.add(g, m, M.clone().multiply(mtx(x, y, z, 0, ry || 0, 0)).multiply(mtx(lx * s, ly * s, lz * s, rx, rY, rz, s, s, s)));
  P(latheG([[0, 0], [0.3, 0], [0.32, 0.08], [0.27, 0.5], [0.21, 0.95], [0.17, 1.1], [0.22, 1.35], [0.24, 1.48], [0.12, 1.58], [0.07, 1.62], [0, 1.64]], 8), 0, 0, 0);
  P(new THREE.SphereGeometry(0.12, 8, 6), 0, 1.75, 0.01); const g = cylG(0.05, 0.06, 0.62, 5); P(g, 0.25, 1.62, 0.06, 0, 0, arm ? -2.4 : -0.35); P(cylG(0.05, 0.06, 0.6, 5), -0.24, 1.2, 0.05, 0.2, 0, 0.3);
  P(boxF(0.5, 0.12, 0.42), 0, -0.06, 0); }
// a Salute volute in (r out from the drum, y up): a broad band sweeping out and down from the drum's top to a great curl at its foot
const VN_VOL = { c: [[-0.4, 10.2], [1.6, 9.9], [3.5, 8.6], [4.9, 6.4], [5.6, 4.2], [5.6, 2.4]], w0: 0.95, w1: 0.62, curl: [5.0, 1.85, 1.55], top: [0.75, 10.55, 0.85], th: 1.5 };
function vnVoluteShape() { const V = VN_VOL, c = new THREE.CatmullRomCurve3(V.c.map(p => new THREE.Vector3(p[0], p[1], 0))), n = 22, out = [], inn = [];
  for (let i = 0; i <= n; i++) { const t = i / n, p = c.getPointAt(t), d = c.getTangentAt(t), w = lerp(V.w0, V.w1, t), nx = d.y, ny = -d.x; out.push([p.x + nx * w, p.y + ny * w]); inn.push([p.x - nx * w, p.y - ny * w]); }
  return out.concat(inn.reverse()); }
function vnSalute(B) {
  const Ms = MATS, S = VNG.SAL, st = Ms.vnStone, py = VN.WL + 4.0, M = mtx(S.x, py, S.z, 0, 0, 0), A = 19, sd = 2 * A * Math.tan(PI / 8);
  const L = (g, m, lm) => B.add(g, m, lm ? M.clone().multiply(lm) : M, { uvOff: [0, 0] });
  const bx = (x0, x1, y0, y1, z0, z1, m) => L(vnBoxG(x0, x1, y0, y1, z0, z1), m || st);
  // the podium (octagonal, 4 m), the campo in front at the quay, and the great flight of steps
  { const sh = new THREE.Shape(Array.from({ length: 8 }, (_, k) => { const a = (k + 0.5) * PI / 4, rr = (A + 3.2) / Math.cos(PI / 8); return new THREE.Vector2(Math.sin(a) * rr, Math.cos(a) * rr); })); const g = new THREE.ExtrudeGeometry(sh, { depth: 4.2, bevelEnabled: false }); g.rotateX(-PI / 2); g.translate(0, -4.2, 0); g.userData.metric = true; L(vnUV(g), Ms.vnAsh); }
  bx(-34, 45, -4.0, -2.95, 20, 33.5, Ms.vnAsh); bx(-34, 45, -4.6, -2.95, 33.3, 33.7, st); bx(-34, 45, -4.0, -2.95, 12, 20, Ms.vnAsh);
  for (let i = 0; i < 15; i++) { const y = -3.0 + i * 0.2, z = 27.6 - i * 0.4, hw = 15 - i * 0.12; bx(-hw, hw, y - 0.02, y + 0.2, z - 0.4, z + 0.02, st); }
  // the octagon: walls, giant paired columns at the corners, entablature, attic; on each side an arched window over a niche between engaged columns under a pediment
  for (let k = 0; k < 8; k++) { const a = k * PI / 4, Mk = mtx(0, 0, 0, 0, a, 0), P = (g, m, lm) => L(g, m, lm ? Mk.clone().multiply(lm) : Mk);
    const sb = (x0, x1, y0, y1, z0, z1, m) => P(vnBoxG(x0, x1, y0, y1, z0, z1), m || st), hw = sd / 2;
    if (k === 0) continue;   // the front gets the triumphal arch (below)
    sb(-hw - 0.4, hw + 0.4, 0, 21, A - 1.2, A, Ms.vnIstr);
    // the window: an arch with a dark opening, its surround, a niche below with a statue
    const ys = 13.2, wh = 2.1; { const out = vnHead(0, wh, ys, 'round', wh, 12).concat([[wh, 9.0], [-wh, 9.0]]); const g = new THREE.ShapeGeometry(new THREE.Shape(out.map(V2)), 4); P(g, Ms.vnWinD, mtx(0, 0, A + 0.01)); }
    { const hpO = vnHead(0, wh + 0.45, ys, 'round', wh + 0.45, 12), hpI = vnHead(0, wh, ys, 'round', wh, 12); P(vnExtr([[-wh - 0.45, 9.0]].concat(hpO, [[wh + 0.45, 9.0], [wh, 9.0]], hpI.slice().reverse(), [[-wh, 9.0]]), [], 0.3, 0.03), st, mtx(0, 0, A)); }
    sb(-wh - 0.6, wh + 0.6, 8.6, 9.0, A, A + 0.5); { const out = vnHead(0, 1.1, 5.2, 'round', 1.1, 10).concat([[1.1, 1.6], [-1.1, 1.6]]); const g = new THREE.ShapeGeometry(new THREE.Shape(out.map(V2)), 4); P(g, Ms.vnDark, mtx(0, 0, A + 0.02)); }
    vnStatue(B, Ms.vnStatue, M.clone().multiply(Mk), 0, 1.65, A + 0.2, 2.0, 0);
    for (const s of [-1, 1]) { // engaged columns flanking, on pedestals, and the pediment
      sb(s * 3.6 - 0.75, s * 3.6 + 0.75, 0, 3.2, A, A + 1.1); P(cylG(0.62, 0.66, 12.8, 16), st, mtx(s * 3.6, 9.6, A + 0.5)); P(vnBoxG(-0.85, 0.85, 0, 0.7, -0.6, 0.6), st, mtx(s * 3.6, 16.0, A + 0.5));
      // the giant pilasters at the corners
      sb(s * hw - 0.9, s * hw + 0.9, 0, 18.6, A - 0.2, A + 0.45); sb(s * hw - 1.0, s * hw + 1.0, 18.0, 18.6, A - 0.2, A + 0.6); }
    sb(-4.5, 4.5, 16.7, 17.3, A, A + 1.3); { const g = vnExtr([[-4.8, 0], [4.8, 0], [0, 2.1]], [], 1.2, 0.04); P(g, st, mtx(0, 17.3, A)); }
    // entablature and attic
    sb(-hw - 1.0, hw + 1.0, 18.6, 20.0, A - 0.5, A + 0.6); sb(-hw - 1.3, hw + 1.3, 20.0, 20.7, A - 0.5, A + 1.2); sb(-hw - 0.6, hw + 0.6, 20.7, 24.4, A - 1.6, A - 0.2, Ms.vnIstr); sb(-hw - 0.8, hw + 0.8, 24.2, 24.6, A - 1.7, A); }
  // the corner statues on the attic
  for (let k = 0; k < 8; k++) { const a = (k + 0.5) * PI / 4, rr = (A - 0.6) / Math.cos(PI / 8); vnStatue(B, Ms.vnStatue, M, Math.sin(a) * rr, 24.6, Math.cos(a) * rr, 2.4, a); }
  // the front: a triumphal arch with four giant columns on high pedestals, the great door, niches with statues, a deep entablature and a statued attic
  { const zf = A + 2.6, hw = 10.5, gw = 3.1, gs = 12.8, zb = A - 1.2; bx(-hw, -gw, 0, 22.6, zb, zf, Ms.vnIstr); bx(gw, hw, 0, 22.6, zb, zf, Ms.vnIstr); bx(-gw, gw, gs + gw + 0.6, 22.6, zb, zf, Ms.vnIstr);
    { const g = vnExtr(vnHead(0, gw, gs, 'round', gw, 14).concat([[gw, gs + gw + 0.61], [-gw, gs + gw + 0.61]]), [], zf - zb, 0); L(g, Ms.vnIstr, mtx(0, 0, zb)); }
    { const out = vnHead(0, gw, gs, 'round', gw, 14).concat([[gw, 0.3], [-gw, 0.3]]); const g = new THREE.ShapeGeometry(new THREE.Shape(out.map(V2)), 4); L(g, Ms.vnDark, mtx(0, 0, zf - 1.4)); }
    bx(-gw, gw, 0.3, 8.6, zf - 1.42, zf - 1.3, Ms.vnDoorG); bx(-gw - 0.02, gw + 0.02, 0, 0.3, zf - 1.42, zf, st);
    { const g = vnExtr(vnHead(0, gw + 0.55, gs, 'round', gw + 0.55, 14).concat(vnHead(0, gw, gs, 'round', gw, 14).reverse()), [], 0.16, 0.03); L(g, st, mtx(0, 0, zf)); }
    for (const x of [-7.6, -4.5, 4.5, 7.6]) { bx(x - 1.15, x + 1.15, 0, 5.4, zf, zf + 1.3); bx(x - 1.3, x + 1.3, 5.2, 5.6, zf - 0.1, zf + 1.45); L(cylG(0.72, 0.8, 13.6, 18), st, mtx(x, 12.4, zf + 0.62)); bx(x - 1.05, x + 1.05, 19.2, 20.0, zf - 0.2, zf + 1.45);
      for (let kk = 0; kk < 8; kk++) { const aa = kk * PI / 4; L(ellG(0.32, 0.38, 0.22, 5, 4), st, mtx(x + Math.sin(aa) * 0.78, 18.9, zf + 0.62 + Math.cos(aa) * 0.78, 0, aa, 0)); } }
    for (const s of [-1, 1]) for (const yy of [2.0, 10.8]) { const x = s * 9.3; { const out = vnHead(x, 0.75, yy + 2.4, 'round', 0.75, 8).concat([[x + 0.75, yy], [x - 0.75, yy]]); L(new THREE.ShapeGeometry(new THREE.Shape(out.map(V2)), 3), Ms.vnDark, mtx(0, 0, zf + 0.02)); } vnStatue(B, Ms.vnStatue, M, x, yy + 0.05, zf + 0.2, 1.55, 0, yy > 5); }
    bx(-hw - 0.4, hw + 0.4, 20.0, 21.6, zf - 0.6, zf + 1.6); bx(-hw - 0.7, hw + 0.7, 21.6, 22.6, zf - 0.6, zf + 2.0); bx(-hw + 0.2, hw - 0.2, 22.6, 26.0, zf - 0.8, zf + 0.6, Ms.vnIstr); bx(-hw, hw, 25.8, 26.3, zf - 0.9, zf + 0.8);
    { const g = vnExtr([[-6, 0], [6, 0], [0, 2.6]], [], 1.0, 0.05); L(g, st, mtx(0, 26.3, zf - 0.6)); }
    for (const x of [-9.4, -4.5, 4.5, 9.4]) vnStatue(B, Ms.vnStatue, M, x, 26.35, zf - 0.1, 2.6, 0, Math.abs(x) < 5); vnStatue(B, Ms.vnStatue, M, 0, 28.95, zf - 0.2, 2.8, 0, true); }
  // the roof ring from the attic to the drum, the drum, sixteen volutes with statues, the dome with ribs, the lantern
  L(latheG([[A / Math.cos(PI / 8) - 1.4, 24.5], [13.6, 27.6], [0, 27.6]], 8), Ms.vnLead, mtx(0, 0, 0, 0, PI / 8, 0));
  L(cylG(13.5, 13.5, 11.5, 48, true), Ms.vnIstr, mtx(0, 31.6, 0));
  for (let k = 0; k < 16; k++) { const a = (k + 0.5) * TAU / 16; L(vnBoxG(-0.55, 0.55, 25.8, 37.2, 13.3, 13.9), st, mtx(0, 0, 0, 0, a, 0)); }
  for (let k = 0; k < 8; k++) { const a = k * TAU / 8; const g = new THREE.ShapeGeometry(new THREE.Shape([[-1.15, 29.6], [1.15, 29.6], [1.15, 33.2], [0, 34.3], [-1.15, 33.2]].map(V2)), 1); L(g, Ms.vnWinD, mtx(0, 0, 0, 0, a, 0).multiply(mtx(0, 0, 13.52)));
    L(vnBoxG(-1.5, 1.5, 34.2, 34.6, 13.4, 14.0), st, mtx(0, 0, 0, 0, a, 0)); }
  L(cylG(14.0, 13.7, 0.8, 48), st, mtx(0, 37.6, 0)); L(cylG(14.3, 14.1, 0.55, 48), st, mtx(0, 38.25, 0));
  { const vs = vnVoluteShape(), V = VN_VOL; for (let k = 0; k < 16; k++) { const a = (k + 0.5) * TAU / 16, Mv = mtx(0, 24.6, 0, 0, a, 0).multiply(mtx(0, 0, 13.4)), g = vnExtr(vs, [], V.th, 0.06); g.translate(0, 0, -V.th / 2); g.rotateY(-PI / 2); L(g, Ms.vnIstr, Mv);
      // the great curl at the foot and the small one at the drum: discs with a raised eye and a rim, each side
      for (const [cr, cy, rr] of [[V.curl[0], V.curl[1], V.curl[2]], [V.top[0], V.top[1], V.top[2]]]) { L(cylG(rr, rr, V.th + 0.12, 28), Ms.vnIstr, Mv.clone().multiply(mtx(0, cy, cr, 0, 0, PI / 2)));
        for (const sg of [-1, 1]) { L(new THREE.TorusGeometry(rr * 0.82, rr * 0.07, 6, 28), st, Mv.clone().multiply(mtx(sg * (V.th / 2 + 0.06), cy, cr, 0, PI / 2, 0))); L(cylG(rr * 0.32, rr * 0.36, 0.14, 16), st, Mv.clone().multiply(mtx(sg * (V.th / 2 + 0.12), cy, cr, 0, 0, PI / 2))); } }
      vnStatue(B, Ms.vnStatue, M.clone().multiply(mtx(0, 0, 0, 0, a, 0)), 0, 24.6 + V.curl[1] + V.curl[2] - 0.05, 13.4 + V.curl[0], 2.4, 0, k % 2 === 0); } }
  { const g = latheG(Array.from({ length: 17 }, (_, i) => { const t = i / 16 * PI / 2; return [Math.cos(t) * 14.2, 38.5 + Math.sin(t) * 14.8]; }), 48); L(vnUV(g), Ms.vnLead); }
  for (let k = 0; k < 16; k++) { const a = k * TAU / 16, pts = Array.from({ length: 13 }, (_, i) => { const t = i / 12 * PI / 2 * 0.93; return new THREE.Vector3(Math.sin(a) * Math.cos(t) * 14.28, 38.5 + Math.sin(t) * 14.88, Math.cos(a) * Math.cos(t) * 14.28); });
    L(vnUV(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.16, 4, false)), Ms.vnLead); }
  { const ly = 52.6; L(cylG(4.0, 4.2, 1.0, 24), st, mtx(0, ly + 0.5, 0)); L(cylG(3.0, 3.0, 5.6, 24, true), Ms.vnDark, mtx(0, ly + 3.8, 0));
    for (let k = 0; k < 8; k++) { const a = k * TAU / 8; L(cylG(0.28, 0.3, 4.6, 8), st, mtx(Math.sin(a) * 3.3, ly + 3.4, Math.cos(a) * 3.3)); L(vnBoxG(-0.5, 0.5, ly + 1.0, ly + 1.4, 2.8, 3.8), st, mtx(0, 0, 0, 0, a, 0)); }
    L(cylG(3.8, 3.7, 0.9, 24), st, mtx(0, ly + 6.15, 0)); L(latheG(Array.from({ length: 9 }, (_, i) => { const t = i / 8 * PI / 2; return [Math.cos(t) * 3.5, ly + 6.6 + Math.sin(t) * 3.2]; }), 24), Ms.vnLead);
    L(latheG([[0, 0], [0.7, 0], [0.5, 0.6], [0.3, 1.0], [0.45, 1.3], [0.2, 1.8], [0, 1.9]], 10), st, mtx(0, ly + 9.7, 0)); vnStatue(B, Ms.vnStatue, M, 0, ly + 11.6, 0, 2.2, PI * 0.0, true); }
  // behind: the presbytery's smaller dome and the two campanili
  { bx(-11, 11, 0, 19, -A - 14, -A + 2, Ms.vnIstr); bx(-11.4, 11.4, 19, 20.2, -A - 14.4, -A + 2.2); L(cylG(7.6, 7.6, 5.5, 32, true), Ms.vnIstr, mtx(0, 22.9, -A - 6)); L(cylG(8.0, 7.8, 0.6, 32), st, mtx(0, 25.9, -A - 6));
    L(latheG(Array.from({ length: 9 }, (_, i) => { const t = i / 8 * PI / 2; return [Math.cos(t) * 7.9, 26.2 + Math.sin(t) * 7.6]; }), 32), Ms.vnLead, mtx(0, 0, -A - 6));
    L(cylG(1.8, 1.8, 3.2, 12), st, mtx(0, 35.2, -A - 6)); L(latheG(Array.from({ length: 7 }, (_, i) => { const t = i / 6 * PI / 2; return [Math.cos(t) * 2.0, 36.8 + Math.sin(t) * 2.0]; }), 12), Ms.vnLead, mtx(0, 0, -A - 6));
    for (const s of [-1, 1]) { const x = s * 13.5, z = -A - 12; bx(x - 2.3, x + 2.3, 0, 31, z - 2.3, z + 2.3, Ms.vnIstr); bx(x - 2.6, x + 2.6, 31, 31.5, z - 2.6, z + 2.6);
      bx(x - 2.1, x + 2.1, 31.5, 36, z - 2.1, z + 2.1, Ms.vnDark); for (const [dx, dz] of [[-1.95, -1.95], [1.95, -1.95], [-1.95, 1.95], [1.95, 1.95]]) bx(x + dx - 0.35, x + dx + 0.35, 31.5, 36, z + dz - 0.35, z + dz + 0.35);
      bx(x - 2.5, x + 2.5, 36, 36.6, z - 2.5, z + 2.5); L(latheG(Array.from({ length: 7 }, (_, i) => { const t = i / 6 * PI / 2; return [Math.cos(t) * 2.0, Math.sin(t) * 2.4]; }), 12), Ms.vnLead, mtx(x, 36.6, z)); L(cylG(0.06, 0.12, 2.2, 5), Ms.vnIron, mtx(x, 40.1, z)); } }
}
// ---------- the Seminario Patriarcale and the Punta della Dogana with its golden globe (Atlases and Fortuna) ----------
function vnDogana(B) { const Ms = MATS, WL = VN.WL;
  // the quay in front (Fondamenta della Salute / Dogana): a stone edge, paving, iron lamp posts
  const [a, b] = VNG.SEM, [, c] = VNG.DOG, Q = [a, b, c];
  for (let i = 0; i < Q.length - 1; i++) { const p = Q[i], q = Q[i + 1], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L, sg = nz > 0 ? 1 : -1, n = [nx * sg, nz * sg];
    const M = vnFrame(dx * n[1] - dz * n[0] > 0 ? p : q, n), add = (g, m) => B.add(g, m, M, { uvOff: [0, 0] });
    add(vnBoxG(0, L, WL - 0.6, WL + 1.0, -5.5, 0), Ms.vnAsh); add(vnBoxG(0, L, WL + 0.85, WL + 1.06, -0.05, 0.18), Ms.vnStone);
    for (let u = 6; u < L - 2; u += 22) { B.add(latheG([[0, 0], [0.18, 0], [0.14, 0.3], [0.07, 0.5], [0.06, 3.2], [0.1, 3.3], [0, 3.32]], 8), Ms.vnIron, M.clone().multiply(mtx(u, WL + 1.0, -0.8)));
      B.add(latheG([[0, 0], [0.12, 0], [0.2, 0.15], [0.22, 0.5], [0.16, 0.62], [0.05, 0.75], [0, 0.78]], 6), Ms.vnLampG, M.clone().multiply(mtx(u, WL + 4.3, -0.8)));
      const wp = new THREE.Vector3(u, WL + 4.6, -0.8).applyMatrix4(M); halo(wp.x, wp.y, wp.z, 1.4, [1, 0.78, 0.5], 2); VN.lamps.push([wp.x, wp.y, wp.z]); } }
  // the Seminario: a long, plain, pale building (set back behind its quay)
  { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L, sg = nz > 0 ? 1 : -1, n = [nx * sg, nz * sg], org = dx * n[1] - dz * n[0] > 0 ? a : b;
    const M = vnFrame([org[0] - n[0] * 5.5, org[1] - n[1] * 5.5], n);
    vnPalazzo(B, { M, w: L, H: VN.WL + 17.5, style: 'plain', tint: new THREE.Color(0.86, 0.8, 0.74), mat: 'stuc', lod: 1, seed: 991, depth: 40, gate: false, lit: 0.15,
      floors: [{ y0: WL - 0.6, y1: WL + 5.4, kind: 'upper' }, { y0: WL + 5.4, y1: WL + 10.6, kind: 'noble' }, { y0: WL + 10.6, y1: WL + 15.6, kind: 'upper' }, { y0: WL + 15.6, y1: WL + 17.5, kind: 'attic' }] }); }
  // the Dogana: a low rusticated range along the point, its arcade on the quay, and the tower at the tip
  { const dx = c[0] - b[0], dz = c[1] - b[1], L = Math.hypot(dx, dz), nx = -dz / L, nz = dx / L, sg = nz > 0 ? 1 : -1, n = [nx * sg, nz * sg], org = dx * n[1] - dz * n[0] > 0 ? b : c, M = vnFrame([org[0] - n[0] * 5.5, org[1] - n[1] * 5.5], n), add = (g, m) => B.add(g, m, M, { uvOff: [0, 0] });
    add(vnBoxG(0, L - 6, WL + 1.0, WL + 10.5, -16, 0), Ms.vnAsh); add(vnBoxG(-0.2, L - 6, WL + 10.5, WL + 11.2, -16, 0.4), Ms.vnStone);
    for (let u = 2.5; u < L - 8; u += 4.2) { const g = new THREE.ShapeGeometry(new THREE.Shape([[-1.2, WL + 1.0]].concat(vnHead(0, 1.2, WL + 4.0, 'round', 1.2, 8), [[1.2, WL + 1.0]]).map(V2)), 3); B.add(g, Ms.vnDark, M.clone().multiply(mtx(u, 0, 0.02)));
      const g2 = new THREE.ShapeGeometry(new THREE.Shape([[-0.6, WL + 6.4], [0.6, WL + 6.4], [0.6, WL + 8.4], [-0.6, WL + 8.4]].map(V2)), 1); B.add(g2, Ms.vnWinD, M.clone().multiply(mtx(u, 0, 0.02))); }
    B.add(vnRoofG(-0.3, L - 6, -16.3, 0.5, WL + 11.2, 2.6), Ms.vnRoof, M, { uvOff: [0, 0], color: new THREE.Color(1, 0.95, 0.9) }); }
  { const [tx, tz] = c, y0 = WL + 1.0, ht = 15.5, hw = 3.6; B.add(vnBoxG(tx - hw, tx + hw, y0, y0 + ht, tz - hw, tz + hw), Ms.vnAsh, null, { uvOff: [0, 0] }); B.add(vnBoxG(tx - hw - 0.4, tx + hw + 0.4, y0 + ht, y0 + ht + 0.8, tz - hw - 0.4, tz + hw + 0.4), Ms.vnStone, null, { uvOff: [0, 0] });
    for (let k = 1; k < 7; k++) B.add(vnBoxG(tx - hw - 0.05, tx + hw + 0.05, y0 + k * 2.1, y0 + k * 2.1 + 0.12, tz - hw - 0.05, tz + hw + 0.05), Ms.vnStone, null, { uvOff: [0, 0] });
    const yt = y0 + ht + 0.8, Mt = mtx(tx, yt, tz, 0, -0.6, 0); for (const s of [-1, 1]) { vnStatue(B, Ms.vnIron, Mt, s * 0.95, 0, 0, 1.25, s * PI / 2, true); }
    B.add(new THREE.SphereGeometry(1.45, 24, 16), Ms.vnGlobe, mtx(tx, yt + 2.75, tz)); VN.globe = [tx, yt + 2.75, tz];
    vnStatue(B, Ms.vnGlobe, mtx(tx, yt + 4.15, tz, 0, 0.4, 0), 0, 0, 0, 1.15, 0, true); { const g = new THREE.PlaneGeometry(1.4, 1.6); B.add(g, Ms.vnGlobe, mtx(tx + 0.55, yt + 5.6, tz + 0.1, 0, 0.4 + PI / 2, 0.1)); } }
}
// ---------- San Giorgio Maggiore across the Bacino: Palladio's white temple front, the dome, the campanile, the monastery ----------
function vnSanGiorgio(B) { const Ms = MATS, WL = VN.WL, G = VNG.SG, ry = Math.atan2(-G.x, -G.z) + 0.35, M = mtx(G.x, WL + 1.2, G.z, 0, ry, 0), add = (g, m, lm) => B.add(g, m, lm ? M.clone().multiply(lm) : M, { uvOff: [0, 0] });
  const bx = (x0, x1, y0, y1, z0, z1, m, c) => B.add(vnBoxG(x0, x1, y0, y1, z0, z1), m || Ms.vnStone, M, { uvOff: [0, 0], color: m && m.vertexColors ? c : undefined });
  bx(-70, 70, -1.8, 0, -120, 22, Ms.vnAsh); bx(-70, 70, -2.0, 0.15, 21.8, 22.4, Ms.vnStone);
  // the church: nave, the temple front with its aisles' half-pediments, the dome on its drum, the lantern
  bx(-14, 14, 0, 24, -62, 0, Ms.vnStuc, new THREE.Color(0.97, 0.94, 0.88)); bx(-15, 15, 0, 15, 0, 1.6, Ms.vnStone); bx(-7.5, 7.5, 0, 30, 0, 2.6, Ms.vnStone);
  for (const x of [-6.2, -2.1, 2.1, 6.2]) add(cylG(0.85, 0.9, 22, 14), Ms.vnStone, mtx(x, 13.5, 3.2)); bx(-8, 8, 0, 3.2, 2.4, 4.1, Ms.vnStone); bx(-8.2, 8.2, 24.4, 26.6, 1.8, 4.2, Ms.vnStone);
  add(vnExtr([[-8.2, 0], [8.2, 0], [0, 4.6]], [], 2.4, 0.05), Ms.vnStone, mtx(0, 26.6, 1.8)); for (const s of [-1, 1]) add(vnExtr([[0, 0], [7.5, 0], [0, 3.6]].map(p => [p[0] * s, p[1]]), [], 1.4, 0.05), Ms.vnStone, mtx(s * 7.5, 15, 0.4));
  add(new THREE.ShapeGeometry(new THREE.Shape([[-1.8, 0.2], [1.8, 0.2], [1.8, 6.5], [0, 8.3], [-1.8, 6.5]].map(V2)), 1), Ms.vnDark, mtx(0, 0, 2.62));
  add(cylG(8.5, 8.5, 6, 32, true), Ms.vnStuc, mtx(0, 27, -34), new THREE.Color(0.97, 0.94, 0.88)); add(latheG(Array.from({ length: 9 }, (_, i) => { const t = i / 8 * PI / 2; return [Math.cos(t) * 8.8, Math.sin(t) * 8.6]; }), 32), Ms.vnLead, mtx(0, 30, -34));
  add(cylG(1.6, 1.6, 3, 12), Ms.vnStone, mtx(0, 40, -34)); add(latheG([[0, 0], [1.8, 0], [1.5, 0.8], [0.6, 1.6], [0.2, 2.6], [0, 3.0]], 12), Ms.vnLead, mtx(0, 41.5, -34));
  // the campanile: brick shaft, white belfry, octagonal drum and the conical spire
  { const x = 22, z = -58; bx(x - 3.6, x + 3.6, 0, 42, z - 3.6, z + 3.6, Ms.vnBrick); bx(x - 3.9, x + 3.9, 42, 43, z - 3.9, z + 3.9); bx(x - 3.5, x + 3.5, 43, 49, z - 3.5, z + 3.5, Ms.vnDark);
    for (const [dx, dz] of [[-3.1, -3.1], [3.1, -3.1], [-3.1, 3.1], [3.1, 3.1], [0, 3.3], [0, -3.3], [3.3, 0], [-3.3, 0]]) bx(x + dx - 0.45, x + dx + 0.45, 43, 49, z + dz - 0.45, z + dz + 0.45);
    bx(x - 3.9, x + 3.9, 49, 50, z - 3.9, z + 3.9); add(cylG(2.6, 2.8, 3.2, 8), Ms.vnStone, mtx(x, 51.6, z)); add(latheG([[0, 0], [2.6, 0], [1.2, 6], [0.4, 9.5], [0, 10.4]], 10), Ms.vnGreen, mtx(x, 53.2, z));
    add(new THREE.SphereGeometry(0.5, 8, 6), Ms.vnGlobe, mtx(x, 63.9, z)); }
  // the monastery: cloister ranges, tiled
  for (const [x0, x1, z0, z1, h] of [[-60, -16, -40, -8, 15], [16, 60, -36, -8, 14], [-60, -16, -110, -70, 16], [16, 62, -110, -72, 15], [-40, 40, -118, -100, 16]]) { const c = new THREE.Color(0.93, 0.86, 0.74);
    bx(x0, x1, 0, h, z0, z1, Ms.vnStuc, c); add(vnRoofG(x0 - 0.4, x1 + 0.4, z0 - 0.4, z1 + 0.4, h, Math.min(x1 - x0, z1 - z0) * 0.18), Ms.vnRoof2); }
  for (let u = -55; u < 60; u += 20) { const wp = new THREE.Vector3(u, 4.0, 20.5).applyMatrix4(M); halo(wp.x, wp.y, wp.z, 3.0, [1, 0.78, 0.5], 2); }
}
// ---------- a brick campanile (the Campanile of San Marco, and lesser ones over the roofs) ----------
function vnCampanile(B, x, z, o) { const Ms = MATS, y0 = VN.WL + 1, s = o.s || 6, h = o.h || 50, add = (g, m, lm) => B.add(g, m, lm, { uvOff: [0, 0] }), bx = (x0, x1, a, b, z0, z1, m) => add(vnBoxG(x0, x1, a, b, z0, z1), m || Ms.vnBrick, null);
  bx(x - s, x + s, y0, y0 + h, z - s, z + s); for (const [dx, dz] of [[-s, -s], [s, -s], [-s, s], [s, s]]) bx(x + dx - 0.5 * Math.sign(dx) - 0.4, x + dx - 0.5 * Math.sign(dx) + 0.4, y0, y0 + h, z + dz - 0.5 * Math.sign(dz) - 0.4, z + dz - 0.5 * Math.sign(dz) + 0.4);
  const yb = y0 + h, bh = s * 1.1; bx(x - s - 0.3, x + s + 0.3, yb, yb + 0.6, z - s - 0.3, z + s + 0.3, Ms.vnStone); bx(x - s + 0.6, x + s - 0.6, yb + 0.6, yb + 0.6 + bh, z - s + 0.6, z + s - 0.6, Ms.vnDark);
  const np = o.arches || 4; for (let i = 0; i <= np; i++) { const t = -s + i * 2 * s / np; for (const [ax, az] of [[t, -s + 0.4], [t, s - 0.4], [-s + 0.4, t], [s - 0.4, t]]) bx(x + ax - 0.4, x + ax + 0.4, yb + 0.6, yb + 0.6 + bh, z + az - 0.4, z + az + 0.4, Ms.vnStone); }
  const ya = yb + 0.6 + bh; bx(x - s - 0.3, x + s + 0.3, ya, ya + 0.6, z - s - 0.3, z + s + 0.3, Ms.vnStone);
  if (o.attic) { bx(x - s + 0.3, x + s - 0.3, ya + 0.6, ya + 0.6 + o.attic, z - s + 0.3, z + s - 0.3, Ms.vnLimeS); }
  const ys = ya + 0.6 + (o.attic || 0);
  if (o.spire === 'pyramid') { const g = new THREE.ConeGeometry(s * 1.0, o.sh || s * 3.8, 4, 1); g.rotateY(PI / 4); add(g, Ms.vnGreen, mtx(x, ys + (o.sh || s * 3.8) / 2, z)); if (o.angel) add(new THREE.SphereGeometry(0.6, 8, 6), Ms.vnGlobe, mtx(x, ys + (o.sh || s * 3.8) + 0.8, z)); }
  else if (o.spire === 'cone') add(latheG([[0, 0], [s * 0.85, 0], [s * 0.3, s * 2.6], [0, s * 3.0]], 10), Ms.vnBrick, mtx(x, ys, z));
  else add(latheG(Array.from({ length: 7 }, (_, i) => { const t = i / 6 * PI / 2; return [Math.cos(t) * s * 0.8, Math.sin(t) * s * 1.0]; }), 12), Ms.vnLead, mtx(x, ys, z));
  return ys; }
// ---------- the Ponte dell'Accademia up the canal: a timber arch on stone abutments, its lattice silhouetted against the sunset ----------
function vnAccademia(B) { const Ms = MATS, WL = VN.WL, x = 400, z0 = 4, z1 = -84, W = 4.5, n = 24, yA = (t) => WL + 2.2 + 7.2 * Math.sin(t * PI), add = (g, m, lm) => B.add(g, m, lm, { uvOff: [0, 0] });
  for (const z of [z0, z1]) add(vnBoxG(x - 6, x + 6, WL - 0.6, WL + 2.4, z - 4, z + 4), Ms.vnStone, null);
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, za = z0 + (z1 - z0) * t0, zb = z0 + (z1 - z0) * t1, ya = yA(t0), yb = yA(t1);
    addBeam(B, Ms.vnTimber, [x, ya, za], [x, yb, zb], W * 2, 0.25);
    for (const s of [-1, 1]) { addBeam(B, Ms.vnTimber, [x + s * W, ya - 0.9, za], [x + s * W, yb - 0.9, zb], 0.3, 0.45); addBeam(B, Ms.vnTimber, [x + s * W, ya + 1.1, za], [x + s * W, yb + 1.1, zb], 0.16, 0.16);
      addBeam(B, Ms.vnTimber, [x + s * W, ya - 0.9, za], [x + s * W, yb + 1.1, zb], 0.1, 0.1); addBeam(B, Ms.vnTimber, [x + s * W, ya + 1.1, za], [x + s * W, yb - 0.9, zb], 0.1, 0.1); addBeam(B, Ms.vnTimber, [x + s * W, ya - 0.9, za], [x + s * W, ya + 1.1, za], 0.12, 0.12); } }
  for (let i = 0; i <= 8; i++) { const t = i / 8, z = z0 + (z1 - z0) * t; addBeam(B, Ms.vnTimber, [x, VN.WL - 0.4, z], [x, yA(t) - 1.0, z], 0.3, 0.3); } }
// z of a bank polyline at x (points in decreasing x)
function vnBankZ(pts, x) { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (x <= a[0] && x >= b[0]) return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return x > pts[0][0] ? pts[0][1] : pts[pts.length - 1][1]; }
// ---------- the city behind the waterfronts: instanced blocks and roofs, never seen whole, only over the near roofs ----------
function vnFill() { const R = vnRng(77), boxes = [];
  const free = (x, z) => Math.hypot(x - VNG.SAL.x, z - VNG.SAL.z) > 52 && Math.hypot(x - VNG.CSM.x, z - VNG.CSM.z) > 14;
  for (let x = -60; x < 460; x += 13) for (let z = -106; z > -330; z -= 14) { const xx = x + (R() - 0.5) * 5, zz = z + (R() - 0.5) * 5; if (!free(xx, zz)) continue; if (zz > -100 + Math.max(0, -xx) * 0.3) continue; if (xx > -16 && xx < 10 && zz > -112) continue; boxes.push([xx, zz, 9 + R() * 6, 9 + R() * 5, VN.WL + 11 + R() * 9]); }
  for (let x = -640; x < -60; x += 14) for (let k = 0; k < 7; k++) { const zb = vnBankZ(VNG.NL, x), zz = zb + 16 + k * 14 + (R() - 0.5) * 4; if (!free(x, zz)) continue; boxes.push([x + (R() - 0.5) * 5, zz, 9 + R() * 6, 9 + R() * 5, VN.WL + 12 + R() * 9]); }
  for (let x = 20; x < 460; x += 14) for (let k = 0; k < 4; k++) boxes.push([x + (R() - 0.5) * 5, 20 + k * 14 + (R() - 0.5) * 4, 9 + R() * 6, 9 + R() * 5, VN.WL + 12 + R() * 8]);
  // the Giudecca, far behind the Dogana's point
  for (let x = -660; x < 120; x += 12) boxes.push([x + (R() - 0.5) * 4, -505 + (R() - 0.5) * 20, 8 + R() * 5, 10 + R() * 4, VN.WL + 8 + R() * 8]);
  const n = boxes.length, bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(0, 0.5, 0); const rg = new THREE.ConeGeometry(0.72, 1, 4, 1); rg.rotateY(PI / 4); rg.translate(0, 0.5, 0);
  const mB = stdMat('vnFillB', { color: 0xffffff, roughness: 0.92, envMapIntensity: 0.04 }, { noWet: true, key: 'vnfill' }), mR = stdMat('vnFillR', { color: 0xffffff, roughness: 0.88, envMapIntensity: 0.03 }, { noWet: true, key: 'vnfill' });
  const IB = new THREE.InstancedMesh(bg, mB, n), IR = new THREE.InstancedMesh(rg, mR, n), m4 = new THREE.Matrix4(), c = new THREE.Color();
  boxes.forEach((b, i) => { const [x, z, w, d, top] = b, h = top - (VN.WL - 0.5); m4.compose(new THREE.Vector3(x, VN.WL - 0.5, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d)); IB.setMatrixAt(i, m4);
    const t = VN_TINTS[Math.floor(R() * VN_TINTS.length)]; c.setRGB(t[0] * 0.8, t[1] * 0.8, t[2] * 0.8).convertSRGBToLinear(); IB.setColorAt(i, c);
    m4.compose(new THREE.Vector3(x, top, z), new THREE.Quaternion(), new THREE.Vector3(w * 1.4, 2.2 + R(), d * 1.4)); IR.setMatrixAt(i, m4); c.setRGB(0.62 + R() * 0.1, 0.33 + R() * 0.06, 0.24).convertSRGBToLinear(); IR.setColorAt(i, c); });
  for (const I of [IB, IR]) { I.frustumCulled = false; I.castShadow = false; I.receiveShadow = true; I.userData.noEnv = true; VN.outG.add(I); } }
// ---------- mooring poles (paline) in front of the water gates ----------
function vnPoles(B, list) { const Ms = MATS; for (const [x, z, red, h] of list) { const hh = h || 4.6; B.add(cylG(0.11, 0.13, hh, 10), red ? Ms.vnPoleR : Ms.vnPole, mtx(x, VN.WL - 0.8 + hh / 2, z), { uvOff: [0, 0] });
  B.add(latheG([[0, 0], [0.14, 0], [0.16, 0.06], [0.1, 0.12], [0.12, 0.2], [0, 0.28]], 10), Ms.vnGold, mtx(x, VN.WL - 0.8 + hh, z)); B.add(cylG(0.135, 0.135, 0.4, 10, true), Ms.vnPile, mtx(x, VN.WL + 0.05, z)); } }
// ---------- the Salute's vaporetto stop: a floating pontoon with its cabin and yellow sign, a gangway to the quay ----------
function vnImbarcadero(B) { const Ms = MATS, WL = VN.WL, x = -60, z = -70.5, M = mtx(x, WL, z, 0, 0.06, 0), bx = (x0, x1, y0, y1, z0, z1, m) => B.add(vnBoxG(x0, x1, y0, y1, z0, z1), m, M, { uvOff: [0, 0] });
  bx(-11, 11, -0.4, 0.45, -2.2, 2.2, Ms.vnHullW); bx(-11, 11, 0.45, 0.5, -2.2, 2.2, Ms.vnTimber); bx(-9, 9, 0.5, 2.9, -1.3, 1.6, Ms.vnCabin); bx(-9.3, 9.3, 2.9, 3.15, -1.6, 1.9, Ms.vnHullW);
  for (let k = -4; k <= 4; k++) bx(k * 2 - 0.05, k * 2 + 0.05, 0.5, 2.9, -1.35, -1.25, Ms.vnHullW);
  for (const sx of [-5.5, 5.5]) { B.add(planeUV(3.2, 0.6, [0, 0, 1, 1]), Ms.vnStop, M.clone().multiply(mtx(sx, 3.5, 1.93))); bx(sx - 1.7, sx + 1.7, 3.15, 3.8, 1.86, 1.9, Ms.vnIron); }
  bx(-2, 2, 0.45, 0.6, -6.4, -2.2, Ms.vnTimber); for (const s of [-1, 1]) bx(s * 2, s * 2 + 0.06 * s, 0.6, 1.6, -6.4, -2.2, Ms.vnIron);
  vnPoles(B, [[x - 12.5, z + 2.6, false, 5.2], [x + 12.5, z + 2.6, false, 5.2], [x - 12.5, z - 2.6, false, 5.2], [x + 12.5, z - 2.6, false, 5.2]]);
  for (const s of [-1, 1]) { const wp = new THREE.Vector3(s * 8, 3.3, -1.7).applyMatrix4(M); halo(wp.x, wp.y, wp.z, 1.2, [1, 0.86, 0.62], 2); } }
// ---------- boats: a gondola (asymmetric black hull, ferro at the bow, forcola, the felze-less seats), a vaporetto, a water taxi, a topo ----------
// each builds into B in the boat's own frame: bow towards local -z, waterline y = 0
function vnHullG(L, W, Hh, rockB, rockS, lean, segL, segR) { segL = segL || 28; segR = segR || 10; const P = [], idx = [], UV = [];
  for (let i = 0; i <= segL; i++) { const t = i / segL, z = (t - 0.5) * L, e = Math.pow(Math.abs(t * 2 - 1), 2.4), halfW = W / 2 * Math.pow(1 - Math.pow(Math.abs(t * 2 - 1), 2.2), 0.55), rock = t < 0.5 ? rockB * Math.pow(1 - t * 2, 2.2) : rockS * Math.pow(t * 2 - 1, 2.4);
    for (let j = 0; j <= segR; j++) { const a = j / segR * PI, s = Math.cos(a), y = -Math.sin(a) * Hh * 0.7 * (1 - e * 0.85) + rock, x = s * halfW + lean * halfW * (1 - Math.abs(s)) * 0.3 * Math.sin(a);
      P.push(x, y + Hh * 0.3 + (1 - Math.sin(a)) * Hh * 0.35 * (1 - e), z); UV.push(j / segR, t * L); } }
  for (let i = 0; i < segL; i++) for (let j = 0; j < segR; j++) { const a = i * (segR + 1) + j, b = a + segR + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
function vnGondolaB(B, o) { const Ms = MATS; o = o || {}; const L = 10.8, W = 1.4;
  const g = vnHullG(L, W, 0.62, 1.05, 0.7, 0.25); B.add(g, Ms.vnLacq, mtx(0, 0, 0)); const gi = g.clone(); gi.scale(0.94, 1, 0.97); gi.translate(0, 0.03, 0); const ix = gi.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } gi.computeVertexNormals(); B.add(gi, Ms.vnLacq, null);
  // the ferro: a steel comb on the bow, and the curl at the stern
  B.add(boxF(0.03, 0.9, 0.5), Ms.vnChrome, mtx(0, 1.25, -L / 2 - 0.05, -0.15, 0, 0)); for (let k = 0; k < 6; k++) B.add(boxF(0.035, 0.07, 0.22), Ms.vnChrome, mtx(0, 0.95 + k * 0.1, -L / 2 - 0.3, 0, 0, 0));
  B.add(boxF(0.04, 0.5, 0.18), Ms.vnChrome, mtx(0, 1.45, -L / 2 + 0.05)); B.add(new THREE.TorusGeometry(0.16, 0.04, 6, 12, PI * 1.3), Ms.vnLacq, mtx(0, 0.95, L / 2 + 0.1, 0, PI / 2, 0));
  // the seats: a red velvet bench and two little chairs, gilt sea horses
  B.add(roundBoxG(0.95, 0.22, 0.7, 0.06, 2), Ms.vnSeat, mtx(0.05, 0.42, 0.4)); B.add(roundBoxG(0.95, 0.5, 0.12, 0.05, 2), Ms.vnSeat, mtx(0.05, 0.62, 0.78)); for (const s of [-1, 1]) B.add(roundBoxG(0.42, 0.18, 0.42, 0.05, 2), Ms.vnSeat, mtx(s * 0.28, 0.42, -0.6));
  for (const s of [-1, 1]) B.add(ellG(0.08, 0.16, 0.12, 6, 5), Ms.vnGold, mtx(s * 0.6, 0.55, 0.1)); B.add(boxF(1.1, 0.06, 2.6), Ms.vnVarn, mtx(0.05, 0.22, 0));
  // the forcola (oarlock) aft on the right
  B.add(boxF(0.12, 0.62, 0.16), Ms.vnVarn, mtx(0.62, 0.75, 2.6, 0, 0, -0.18));
  if (o.cover) B.add(roundBoxG(1.2, 0.28, 3.4, 0.12, 2), Ms.vnCover, mtx(0.05, 0.6, 0.1));
  if (o.lamp) { B.add(new THREE.SphereGeometry(0.08, 8, 6), Ms.vnLampG, mtx(0, 1.2, -L / 2 + 0.6)); } }
// a gondolier: striped jersey, straw boater with a red ribbon; returns the group to pose his stroke
function vnGondolier() { const Ms = MATS, B = new Builder(), g = new THREE.Group();
  B.add(cylG(0.09, 0.1, 0.85, 8), Ms.vnCloth, mtx(-0.09, 0.43, 0)); B.add(cylG(0.09, 0.1, 0.85, 8), Ms.vnCloth, mtx(0.09, 0.43, 0)); B.add(cylG(0.17, 0.19, 0.62, 10), Ms.vnShirt, mtx(0, 1.18, 0));
  for (let k = 0; k < 4; k++) B.add(cylG(0.182 - k * 0.004, 0.186 - k * 0.004, 0.06, 10, true), Ms.vnStripe, mtx(0, 0.95 + k * 0.14, 0));
  B.add(new THREE.SphereGeometry(0.11, 10, 8), Ms.vnSkin, mtx(0, 1.62, 0)); B.add(cylG(0.25, 0.25, 0.02, 14), Ms.vnHat, mtx(0, 1.72, 0)); B.add(cylG(0.13, 0.135, 0.09, 12), Ms.vnHat, mtx(0, 1.77, 0)); B.add(cylG(0.137, 0.137, 0.03, 12, true), Ms.vnRibbon, mtx(0, 1.745, 0));
  B.build(g, 'vnGdl'); const arm = new Builder(), ag = new THREE.Group(); ag.position.set(0, 1.42, 0); arm.add(cylG(0.045, 0.05, 0.55, 6), Ms.vnShirt, mtx(0.18, -0.2, -0.15, 0.6, 0, 0.3)); arm.add(cylG(0.045, 0.05, 0.55, 6), Ms.vnShirt, mtx(-0.15, -0.2, -0.2, 0.7, 0, -0.3));
  arm.add(cylG(0.025, 0.025, 4.2, 6), Ms.vnVarn, mtx(0.32, -0.55, -0.9, 0.95, 0, 0)); arm.add(boxF(0.02, 0.6, 0.14), Ms.vnVarn, mtx(0.32, -2.4, -1.75, 0.95, 0, 0)); arm.build(ag, 'vnOar'); g.add(ag); g.userData.oar = ag; return g; }
function vnVaporettoB(B) { const Ms = MATS, L = 23.5, W = 4.4;
  B.add(vnHullG(L, W, 1.3, 0.55, 0.35, 0, 24, 8), Ms.vnHullW, null); B.add(vnBoxG(-W / 2 + 0.05, W / 2 - 0.05, 0.85, 1.0, -L / 2 + 2.2, L / 2 - 1.2), Ms.vnTimber, null);
  B.add(vnBoxG(-W / 2 + 0.25, W / 2 - 0.25, 1.0, 3.1, -L / 2 + 5.2, L / 2 - 3.5), Ms.vnCabin, null); B.add(vnBoxG(-W / 2 + 0.1, W / 2 - 0.1, 3.1, 3.3, -L / 2 + 4.8, L / 2 - 3.0), Ms.vnHullW, null);
  for (let k = 0; k <= 8; k++) { const z = -L / 2 + 5.2 + k * (L - 8.7) / 8; for (const s of [-1, 1]) B.add(vnBoxG(s * (W / 2 - 0.25) - 0.05, s * (W / 2 - 0.25) + 0.05, 1.0, 3.1, z - 0.06, z + 0.06), Ms.vnHullW, null); }
  B.add(vnBoxG(-0.9, 0.9, 3.3, 4.4, -L / 2 + 2.6, -L / 2 + 4.6), Ms.vnCabin, null); B.add(vnBoxG(-1.0, 1.0, 4.4, 4.55, -L / 2 + 2.5, -L / 2 + 4.7), Ms.vnHullW, null);
  B.add(planeUV(1.8, 0.45, [0, 0, 1, 1]), Ms.vnLine, mtx(0, 3.85, -L / 2 + 2.58, 0, PI, 0)); B.add(vnBoxG(-W / 2, W / 2, 0.4, 0.62, -L / 2 + 1.5, L / 2 - 0.8), Ms.vnPile, null);
  for (const s of [-1, 1]) B.add(new THREE.SphereGeometry(0.09, 6, 5), Ms.vnLampG, mtx(s * 1.0, 4.6, -L / 2 + 3.6)); }
function vnTaxiB(B) { const Ms = MATS, L = 10, W = 2.4;
  B.add(vnHullG(L, W, 1.0, 0.45, 0.15, 0, 22, 8), Ms.vnVarn, null); B.add(vnBoxG(-W / 2 + 0.15, W / 2 - 0.15, 0.7, 0.78, -L / 2 + 1.0, L / 2 - 0.5), Ms.vnVarn, null);
  B.add(roundBoxG(W - 0.5, 1.15, 3.4, 0.2, 2), Ms.vnCabin, mtx(0, 1.3, 0.6)); B.add(roundBoxG(W - 0.4, 0.16, 3.6, 0.07, 2), Ms.vnHullW, mtx(0, 1.92, 0.6)); B.add(vnBoxG(-0.5, 0.5, 0.78, 1.25, -1.9, -1.4), Ms.vnChrome, null);
  for (const [s, c] of [[-1, 0xff3030], [1, 0x30ff60]]) { B.add(new THREE.SphereGeometry(0.06, 6, 5), Ms.vnLampG, mtx(s * (W / 2 - 0.2), 0.9, -1.5)); void c; } }
function vnTopoB(B) { const Ms = MATS, L = 12, W = 2.8; B.add(vnHullG(L, W, 1.0, 0.7, 0.3, 0, 22, 8), Ms.vnGreen, null); B.add(vnBoxG(-W / 2 + 0.2, W / 2 - 0.2, 0.55, 0.62, -L / 2 + 1.2, L / 2 - 0.6), Ms.vnTimber, null);
  for (let k = 0; k < 6; k++) B.add(vnBoxG(-0.7 + (k % 2) * 0.2, 0.7 - (k % 3) * 0.1, 0.62, 1.1 + (k % 2) * 0.2, -3.5 + k * 1.1, -2.6 + k * 1.1), k % 2 ? Ms.vnCover : Ms.vnTimber, null); B.add(vnBoxG(-0.5, 0.5, 0.62, 1.7, 3.8, 4.8), Ms.vnCabin, null); }
// ---------- everything outside ----------
function vnOutside() {
  VN.outG = new THREE.Group(); VN.outG.name = 'vnOut'; scene.add(VN.outG); VN.lamps = []; const B = new Builder(), WL = VN.WL;
  vnWater();
  // our own palazzo: the ground floor with its water gate, the upper floors above the salon, the roof (the salon's wall is built in 92)
  vnPalazzo(B, { M: vnFrame([9, -0.6], [0, -1]), w: 18, H: 11.8, style: 'gothic', tint: new THREE.Color(0.94, 0.66, 0.6), mat: 'stuc', lod: 0, seed: 4242, depth: 22, noMass: true, skipY: [-0.6, 5.8], lit: 0.4,
    floors: [{ y0: WL - 0.6, y1: -0.6, kind: 'ground' }, { y0: -0.6, y1: 5.8, kind: 'noble' }, { y0: 5.8, y1: 10.1, kind: 'upper' }, { y0: 10.1, y1: 11.8, kind: 'attic' }] });
  B.add(vnBoxG(-9, 9, VN.H + 0.5, 11.7, 0, 22), MATS.vnStuc, null, { uvOff: [0, 0], color: new THREE.Color(0.9, 0.62, 0.56) });
  // the banks
  vnRow(B, VNG.NR, -1, 11, { hMin: 13.5 }); vnRow(B, VNG.NL, -1, 23, { hMin: 13.8 }); vnRow(B, VNG.S, 1, 37, { hMin: 13.0, hVar: 5.5, noRio: true });
  // the Abbazia di San Gregorio (brick Gothic, set back behind a little garden wall) and the campo before the Salute
  { const M = vnFrame([9, -72.5], [0, 1]); vnPalazzo(B, { M, w: 25, H: WL + 15.5, style: 'gothic', tint: new THREE.Color(1, 1, 1), mat: 'brick', lod: 1, seed: 515, depth: 26, lit: 0.1 }); }
  // the palazzi closing the Campo della Salute at the back
  { let x = -12; for (const [w, sd, tc] of [[10.5, 616, [0.95, 0.86, 0.72]], [10.5, 617, [0.86, 0.55, 0.45]]]) { vnPalazzo(B, { M: vnFrame([x, -89], [0, 1]), w, H: WL + 14.8, style: sd % 2 ? 'plain' : 'ren', tint: new THREE.Color(...tc), mat: 'stuc', lod: 1, seed: sd, depth: 14, gate: false, lit: 0.3 }); x += w; } }
  vnSalute(B); vnDogana(B); vnSanGiorgio(B); vnImbarcadero(B); vnAccademia(B);
  // the Campanile of San Marco over the roofs to the left; lesser campanili over Dorsoduro and behind our bank
  vnCampanile(B, VNG.CSM.x, VNG.CSM.z, { s: 6, h: 49, arches: 4, attic: 7, spire: 'pyramid', sh: 23, angel: true });
  vnCampanile(B, 70, -235, { s: 3.4, h: 44, arches: 2, spire: 'cone' }); vnCampanile(B, 255, -190, { s: 3.2, h: 40, arches: 2, spire: 'dome' }); vnCampanile(B, -250, 60, { s: 3.6, h: 46, arches: 2, spire: 'cone' });
  // the Zitelle's dome on the Giudecca
  { const x = -470, z = -500; B.add(vnBoxG(x - 10, x + 10, WL, WL + 16, z - 12, z + 12), MATS.vnStuc, null, { uvOff: [0, 0], color: new THREE.Color(0.96, 0.92, 0.86) }); B.add(cylG(6, 6, 5, 20, true), MATS.vnStuc, mtx(x, WL + 18.5, z), { uvOff: [0, 0], color: new THREE.Color(0.96, 0.92, 0.86) });
    B.add(latheG(Array.from({ length: 7 }, (_, i) => { const t = i / 6 * PI / 2; return [Math.cos(t) * 6.3, Math.sin(t) * 6.5]; }), 20), MATS.vnLead, mtx(x, WL + 21, z)); }
  // mooring poles: ours (blue and white) before the water gate, a neighbour's (red and white), more along both banks
  vnPoles(B, [[-1.9, -3.4], [1.9, -3.4], [-4.6, -2.9], [4.6, -2.9], [-14.5, -3.6, true], [-11, -3.8, true], [24, -3.2, true], [28, -3.3, true], [52, -2.8], [60, -2.6], [96, -73.5 + 3.5, true], [101, -73.6 + 3.5, true], [150, -74.8 + 3.5], [-70, -2.9, true]]);
  // moored at our poles: a gondola under its blue cover; a water taxi at the neighbours'
  { const g = new THREE.Group(), Bg = new Builder(); vnGondolaB(Bg, { cover: true }); Bg.build(g, 'vnGondM'); g.position.set(0.6, WL, -4.1); g.rotation.y = PI / 2 + 0.03; VN.outG.add(g); VN.moored = g; }
  { const g = new THREE.Group(), Bg = new Builder(); vnTaxiB(Bg); Bg.build(g, 'vnTaxiM'); g.position.set(-12.8, WL, -5.0); g.rotation.y = -PI / 2; VN.outG.add(g); VN.moored2 = g; }
  B.build(VN.outG, 'vnOut'); VN.outG.traverse(o => { if (o.isMesh && o.material && /vnWin|vnLamp/.test(o.material.name)) o.castShadow = false; });
  vnFill();
  for (const L of VN.lamps) WLIGHTS.push({ x: L[0], y: L[1], z: L[2], i: 0.8, grp: 2 });
}
