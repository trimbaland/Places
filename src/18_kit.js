// ===================== 18 KIT: BUILDING BLOCKS FOR NEW PLACES (taken from the country house) =====================
// Textures: kitCv, kitImg, kitImgTex (cut-outs keep their alpha), kitTM (texMat with a plain fallback).
// Geometry: kitP (pieces in an object's own frame, local +z = its front), kitLathe, kitStripG (texture along a strip),
//   walls: kitWall('z'|'x', coord, inward sign) then kitOnWall / kitWM / kitWallRect (world-aligned UVs) / kitWallBox / kitBeadRect,
//   kitFrame (picture in a bevelled frame), kitLamp (table lamp with light, halo, pool and tap), kitRoundTable, kitChair.
// Effects (each returns an object with update(...)): kitFire, kitSteam, kitSnow, kitSkyDome, kitMirror.
// 3-D flowers and plants (v67, from the Paris suite): kitBouquet (heads on a dome over a vase), kitFlowers (vase + bouquet: s = size, kind 'grand' | 'blush' | white roses),
//   kitOrchid, kitKentia (a palm in a jardinière), kitBloom (rose, peony, hydrangea), kitShrub (olive, citrus, rosemary, lavender, box ball in 3-D),
//   kitPillowG (a puffy pillow). Turn-down: kitTD(id) (see below).
const kitCv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
function kitImg(url) { return new Promise(res => { if (!url) return res(null); const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = url; }); }
function kitImgTex(im, rep) { const t = new THREE.Texture(im); t.encoding = THREE.sRGBEncoding; t.anisotropy = Math.min(4, MAXANISO); t.wrapS = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t; }
function kitTM(name, t, extra, popt, fb) { if (TEX[t]) return texMat(name, t, extra, popt); return stdMat(name, Object.assign({ color: fb || 0x888888, roughness: 0.8 }, extra), popt); }
function kitP(B, x, y, z, ry) { const M = mtx(x, y, z, 0, ry || 0, 0); return (g, m, lx, ly, lz, rx, rY, rz, sx, sy, sz, o) => B.add(g, m, M.clone().multiply(mtx(lx || 0, ly || 0, lz || 0, rx, rY, rz, sx, sy, sz)), o); }
function kitLathe(pts, seg, ur, vr) { const g = latheG(pts, seg), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (ur || 1), uv.getY(i) * (vr || 1)); return g; }
function kitStripG(len, w, rep) { const g = new THREE.PlaneGeometry(len, w), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / rep); return g; }
// ---------- walls: a wall is { ax: the axis it runs across ('z' = a wall at constant z), c: its coordinate, n: +1/-1 towards the room } ----------
function kitWall(ax, c, n) { return { ax, c, n, k: ax === 'z' ? n : -n }; }
function kitOnWall(W, a, y, off) { return W.ax === 'z' ? { x: a, y, z: W.c + W.n * off, ry: W.n > 0 ? 0 : PI } : { x: W.c + W.n * off, y, z: a, ry: W.n > 0 ? PI / 2 : -PI / 2 }; }
function kitWM(W, a, y, off, rz, sx, sy, sz) { const p = kitOnWall(W, a, y, off); return mtx(p.x, p.y, p.z, 0, p.ry, rz || 0, sx, sy, sz); }
function kitWallRect(B, W, a0, a1, y0, y1, mat, off) {
  const w = a1 - a0, h = y1 - y0; if (w <= 0.001 || h <= 0.001) return; const am = (a0 + a1) / 2, g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) + W.k * am, p.getY(i) + (y0 + y1) / 2);
  g.userData.metric = true; B.add(g, mat, kitWM(W, am, (y0 + y1) / 2, off || 0), { uvOff: [0, 0] });
}
function kitWallBox(B, W, a, y, w, h, d, mat, off) { const p = kitOnWall(W, a, y, (off || 0) + d / 2); B.add(W.ax === 'z' ? boxG(w, h, d) : boxG(d, h, w), mat, mtx(p.x, p.y, p.z)); }
// a rectangle of beading on a wall; asp = the strip tile's width / height
function kitBeadRect(B, W, a0, a1, y0, y1, fw, mat, asp, off) {
  const am = (a0 + a1) / 2, ym = (y0 + y1) / 2, w = a1 - a0, h = y1 - y0, o = off || 0.006, rep = fw * (asp || 2.72);
  for (const s of [-1, 1]) { B.add(kitStripG(w + fw, fw, rep), mat, kitWM(W, am, ym + s * h / 2, o)); B.add(kitStripG(h - fw, fw, rep), mat, kitWM(W, am + s * W.k * w / 2, ym, o, PI / 2)); }
}
// a picture in a bevelled frame with cords up to the picture rail. o: { frame, back, cord, asp, cordTo (rail height) }
function kitFrame(B, W, a, y, w, h, fw, canvas, rect, o) {
  const p = kitOnWall(W, a, y, 0.035), M0 = mtx(p.x, p.y, p.z, 0, p.ry, 0), L = (g, m, lx, ly, lz, rx, ry, rz) => B.add(g, m, M0.clone().multiply(mtx(lx, ly, lz, rx || 0, ry || 0, rz || 0))), rep = fw * (o.asp || 2.72);
  L(planeUV(w, h, rect || [0, 0, 1, 1]), canvas, 0, 0, 0.004); L(boxG(w + fw * 2, h + fw * 2, 0.03), o.back, 0, 0, -0.018);
  for (const s of [-1, 1]) { L(kitStripG(w + fw * 2, fw, rep), o.frame, 0, s * (h / 2 + fw / 2), 0.012, s * 0.35, 0, 0); L(kitStripG(h + fw * 2, fw, rep), o.frame, s * (w / 2 + fw / 2), 0, 0.012, 0, -s * 0.35, PI / 2); }
  if (o.cord) for (const s of [-1, 1]) { const q0 = kitOnWall(W, a + s * W.k * w * 0.3, y + h / 2 + fw, 0.02), q1 = kitOnWall(W, a, o.cordTo || 3.4, 0.012); addRod(B, o.cord, [q0.x, q0.y, q0.z], [q1.x, q1.y, q1.z], 0.003, 4); }
}
// a table lamp on a surface at height y. Registers PL[key] (list it in LOC.plights), a halo and light pool in group grp, and a tap target.
// o: { base, shade, trim, bulb } materials
function kitLamp(B, x, y, z, key, grp, sc, o) { sc = sc || 1; const hS = 0.2 * sc, r0 = 0.085 * sc, r1 = 0.155 * sc, yS = y + 0.36 * sc;
  B.add(latheG([[0, 0], [0.07, 0], [0.075, 0.012], [0.05, 0.03], [0.03, 0.05], [0.022, 0.12], [0.04, 0.17], [0.02, 0.22], [0.016, 0.3], [0, 0.31]].map(p => [p[0] * sc, p[1] * sc]), 16), o.base, mtx(x, y, z));
  const g = cylG(r0, r1, hS, 40, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), f = 1 + 0.035 * Math.cos(a * 20); p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); } g.computeVertexNormals();
  B.add(g, o.shade, mtx(x, yS + hS / 2, z)); if (o.trim) for (const [yy, r] of [[yS, r1], [yS + hS, r0]]) B.add(new THREE.TorusGeometry(r * 1.02, 0.004, 4, 40), o.trim, mtx(x, yy, z, PI / 2, 0, 0));
  if (o.bulb) B.add(new THREE.SphereGeometry(0.025 * sc, 10, 8), o.bulb, mtx(x, yS + 0.04 * sc, z));
  PL[key] = [x, yS + hS * 0.4, z]; halo(x, yS + hS * 0.45, z, 0.5 * sc, [1, 0.72, 0.42], grp); pool(x, z, 1.5, 0.5, 1); hitBox('Lamp', x, yS + hS / 2, z, r1 * 2, hS + 0.1, r1 * 2, grp === 3 ? 'barlamps' : grp === 0 ? 'string' : 'lanterns'); }
function kitRoundTable(B, x, z, R, Y, wood) { const P = kitP(B, x, 0, z, 0), M = wood;
  P(cylG(R, R, 0.024, 40), M, 0, Y - 0.012, 0); P(new THREE.TorusGeometry(R, 0.013, 6, 48), M, 0, Y - 0.018, 0, PI / 2, 0, 0);
  P(latheG([[0, 0.1], [0.045, 0.1], [0.06, 0.16], [0.035, 0.24], [0.03, Y * 0.62], [0.045, Y * 0.78], [0.028, Y * 0.88], [0.05, Y - 0.025], [0, Y - 0.02]], 14), M, 0, 0, 0);
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.3, ca = Math.cos(a), sa = Math.sin(a); addBeam(B, M, [x + ca * 0.03, 0.15, z + sa * 0.03], [x + ca * 0.22, 0.05, z + sa * 0.22], 0.035, 0.05); addBeam(B, M, [x + ca * 0.22, 0.05, z + sa * 0.22], [x + ca * 0.31, 0.012, z + sa * 0.31], 0.03, 0.025); }
  aoBlob(x, z, R + 0.05, R + 0.05, 0.35); colCirc(x, z, R + 0.02, 'table'); }
const KIT_LEG = h => [[0, 0], [0.022, 0], [0.03, h * 0.25], [0.02, h * 0.55], [0.03, h * 0.8], [0.034, h], [0, h]];
// a deep upholstered armchair (wing chair, or club chair without wings). o: { uph, wood, cushion, wings }. Returns its frame builder.
function kitChair(B, x, z, ry, o) {
  const P = kitP(B, x, 0, z, ry), U = o.uph, M = o.wood;
  for (const [lx, lz] of [[-0.36, 0.33], [0.36, 0.33], [-0.36, -0.33], [0.36, -0.33]]) P(latheG(KIT_LEG(0.135), 10), M, lx, 0, lz);
  P(roundBoxG(0.88, 0.3, 0.84, 0.05, 2), U, 0, 0.28, 0); P(roundBoxG(0.6, 0.15, 0.68, 0.065, 2), U, 0, 0.495, 0.05); P(roundBoxG(0.68, 0.8, 0.2, 0.09, 2), U, 0, 0.84, -0.33, -0.1);
  if (o.wings) for (const s of [-1, 1]) P(roundBoxG(0.13, 0.54, 0.46, 0.06, 2), U, s * 0.4, 0.99, -0.16, 0, s * 0.12); else P(roundBoxG(0.86, 0.15, 0.26, 0.07, 2), U, 0, 1.1, -0.36, -0.1);
  for (const s of [-1, 1]) { P(roundBoxG(0.15, 0.27, 0.82, 0.05, 2), U, s * 0.375, 0.55, 0.01); P(cylG(0.082, 0.082, 0.84, 16), U, s * 0.4, 0.68, 0.02, PI / 2, 0, 0); P(ellG(0.084, 0.084, 0.03, 14, 8), U, s * 0.4, 0.68, 0.44); }
  if (o.cushion) P(roundBoxG(0.5, 0.36, 0.12, 0.08, 2), o.cushion, 0, 0.72, -0.2, -0.22);
  aoBlob(x, z, 0.52, 0.5, 0.6, ry); colCirc(x, z, 0.5, 'chair'); return P;
}
// ---------- a live fire ----------
const KIT_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const KIT_FLAME_FS = `uniform float uT; uniform float uSeed; uniform float uI; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y); }
float fb(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * n(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return s; }
void main(){ vec2 uv = vUv; float t = uT + uSeed * 7.0;
  float q = fb(vec2(uv.x * 2.6 + uSeed * 3.1, uv.y * 2.0 - t * 1.9)); float r = fb(vec2(uv.x * 5.5 - uSeed * 1.7, uv.y * 4.2 - t * 3.3));
  float x = (uv.x - 0.5) * 2.0 + (q - 0.5) * 1.1 * uv.y + (r - 0.5) * 0.3, y = uv.y; float w = mix(0.9, 0.05, pow(y, 0.85));
  float body = 1.0 - smoothstep(w * 0.45, w, abs(x)); float top = 1.0 - smoothstep(0.3, 0.98, y + (r - 0.5) * 0.6 + (q - 0.5) * 0.35);
  float f = body * top * smoothstep(0.0, 0.1, y) * smoothstep(0.2, 0.6, q + 0.62 - y * 0.55); float I = clamp(f * 1.7, 0.0, 1.0);
  vec3 c = mix(vec3(0.5, 0.05, 0.0), vec3(1.0, 0.32, 0.03), smoothstep(0.04, 0.4, I)); c = mix(c, vec3(1.0, 0.62, 0.16), smoothstep(0.4, 0.8, I)); c = mix(c, vec3(1.0, 0.86, 0.55), smoothstep(0.85, 1.0, I) * (1.0 - y));
  gl_FragColor = vec4(c * I * uI * 0.85, 1.0); }`;
// at = [x, y, z] at the base of the fire. o: { flames: [[dx, dz, w, h, seed], ...], light: { pos, range, intensity, color }, sparkTop, sparkZ (sparks above sparkTop are kept at or behind this z) }
// The object's flick (about 0.8–1.2) and flare (0–1.4) drive glowing materials and sound; spark(n) throws sparks.
function kitFire(at, o) {
  const F = { at, flare: 0, flick: 1, U: { value: 1 }, flames: [], P: [], o };
  const flames = o.flames || [[-0.22, -0.06, 0.3, 0.55, 0.1], [-0.05, -0.02, 0.36, 0.74, 0.37], [0.14, -0.05, 0.32, 0.62, 0.71], [0.28, 0.0, 0.22, 0.42, 0.93], [0.02, 0.09, 0.42, 0.36, 0.55], [-0.15, 0.1, 0.22, 0.3, 0.2], [0.1, -0.12, 0.26, 0.7, 0.82]];
  for (const [dx, dz, w, h, sd] of flames) { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0);
    const m = new THREE.ShaderMaterial({ uniforms: { uT: SHU.uTime, uSeed: { value: sd }, uI: F.U }, vertexShader: KIT_VS, fragmentShader: KIT_FLAME_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const ms = new THREE.Mesh(g, m); ms.position.set(at[0] + dx, at[1], at[2] + dz); ms.renderOrder = 6; scene.add(ms); F.flames.push(ms); }
  const Lo = o.light || {}; F.base = Lo.intensity || 1.5; F.light = new THREE.PointLight(Lo.color || 0xff8a3c, F.base, Lo.range || 6.8, 2); F.light.position.set(...(Lo.pos || [at[0], at[1] + 0.3, at[2] + 0.6])); F.lx = F.light.position.x; scene.add(F.light);
  const N = 40, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(N), 1));
  const m = new THREE.ShaderMaterial({ uniforms: { uScale: HALO_SCALE }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute float aA; uniform float uScale; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(0.011 * uScale / max(-mv.z, 0.1), 1.0, 8.0) * step(0.001, aA); vA = aA; }',
    fragmentShader: 'varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(vec3(1.0, 0.55, 0.15) * vA * (1.0 - r) * 1.6, 1.0); }' });
  F.pts = new THREE.Points(g, m); F.pts.frustumCulled = false; F.pts.renderOrder = 7; scene.add(F.pts); for (let i = 0; i < N; i++) F.P.push({ life: 0, max: 1 });
  F.spark = n => { for (const s of F.P) { if (n <= 0) break; if (s.life > 0) continue; s.x = at[0] + rnd(-0.25, 0.25); s.y = at[1] + rnd(0.02, 0.17); s.z = at[2] + rnd(-0.1, 0.1); s.vx = rnd(-0.08, 0.08); s.vy = rnd(0.5, 1.2); s.vz = rnd(-0.06, 0.02); s.life = s.max = rnd(0.6, 1.4); n--; } };
  F.kick = (a, n) => { F.flare = Math.min(1.4, F.flare + a); F.spark(n || 0); };
  F.update = dt => { const t = ENV.time; F.flare = Math.max(0, F.flare - dt * 0.9); if (!SCENV.QA && Math.random() < dt / 8) F.kick(rnd(0.3, 0.8), rndi(2, 5)); if (!SCENV.QA && Math.random() < dt / 2.5) F.spark(1);
    F.flick = 0.86 + 0.07 * Math.sin(t * 7.3) * Math.sin(t * 3.1 + 1) + 0.05 * Math.sin(t * 17 + Math.sin(t * 5.3)) + 0.12 * F.flare; F.U.value = 0.85 + 0.15 * F.flick + 0.25 * F.flare;
    F.light.intensity = F.base * F.flick; F.light.position.x = F.lx + 0.05 * Math.sin(t * 2.3);
    const cp = camera.position; for (const ms of F.flames) ms.rotation.y = Math.atan2(cp.x - ms.position.x, cp.z - ms.position.z);
    const p = F.pts.geometry.attributes.position, a = F.pts.geometry.attributes.aA, top = o.sparkTop || at[1] + 1.0;
    F.P.forEach((s, i) => { if (s.life > 0) { s.life -= dt; s.vy += 0.3 * dt; s.vx += Math.sin(t * 9 + i) * 0.4 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (o.sparkZ !== undefined && s.y > top - 0.05) s.z = Math.min(s.z, o.sparkZ); if (s.y > top + 0.3) s.life = 0;
      p.setXYZ(i, s.x, s.y, s.z); a.setX(i, Math.max(0, s.life / s.max) * (0.6 + 0.4 * Math.sin(t * 40 + i))); } else a.setX(i, 0); }); p.needsUpdate = true; a.needsUpdate = true; };
  return F;
}
// ---------- steam from a cup: two wisps that turn to face you. o: { w, h } ----------
function kitSteam(at, o) { o = o || {}; const S = { meshes: [] };
  S.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: SHU.uTime, uL: { value: new THREE.Color(1, 0.92, 0.82) } }, vertexShader: KIT_VS,
    fragmentShader: 'uniform float uT; uniform vec3 uL; varying vec2 vUv;\n' + GLSL_STEAM + 'void main(){ gl_FragColor = vec4(uL, steamA(vUv, uT) * 0.4); }' });
  const w = o.w || 0.12, h = o.h || 0.28; for (let k = 0; k < 2; k++) { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); const m = new THREE.Mesh(g, S.mat); m.position.set(at[0] + k * 0.006, at[1], at[2] - k * 0.004); m.renderOrder = 5; scene.add(m); S.meshes.push(m); }
  S.update = () => { const cp = camera.position; for (const m of S.meshes) m.rotation.y = Math.atan2(cp.x - m.position.x, cp.z - m.position.z); }; return S; }
// ---------- falling snow in a box (keep the box outside any room): o: { x0, x1, z0, z1, h, G (ground height), n } ----------
function kitSnow(o) { const N = o.n || 2600, W = o.x1 - o.x0, D = o.z1 - o.z0, H = o.h || 12.4, p = new Float32Array(N * 3), s = new Float32Array(N);
  for (let i = 0; i < N; i++) { p[i * 3] = rnd(0, W); p[i * 3 + 1] = rnd(0, H); p[i * 3 + 2] = rnd(0, D); s[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const U = { uT: SHU.uTime, uDrift: { value: new THREE.Vector2() }, uScale: HALO_SCALE, uCol: { value: new THREE.Color(0.8, 0.85, 0.9) }, uAmt: { value: 1 }, uBox: { value: new THREE.Vector4(o.x0, o.z0, W, D) }, uY: { value: new THREE.Vector2(o.G || 0, H) } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: 'attribute float aS; uniform float uT; uniform vec2 uDrift; uniform float uScale; uniform float uAmt; uniform vec4 uBox; uniform vec2 uY; varying float vA;\nvoid main(){ vec3 p = position; float fall = 0.45 + aS * 0.45; p.y = mod(p.y - uT * fall, uY.y) + uY.x; p.x += sin(uT * (0.6 + aS) + aS * 40.0) * 0.22 + uDrift.x * (0.6 + aS * 0.8); p.z += cos(uT * (0.5 + aS * 0.7) + aS * 23.0) * 0.25 + uDrift.y * (0.6 + aS * 0.8); p.x = mod(p.x, uBox.z) + uBox.x; p.z = mod(p.z, uBox.w) + uBox.y;\n vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; float d = -mv.z; gl_PointSize = clamp((0.022 + aS * 0.02) * uScale / max(d, 0.1), 0.0, 18.0); vA = step(aS, uAmt) * (1.0 - smoothstep(9.0, 50.0, d)) * smoothstep(0.3, 1.2, d); }',
    fragmentShader: 'uniform vec3 uCol; varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(uCol, vA * (1.0 - r) * 0.92); }' });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 3; scene.add(pts);
  return { pts, U, update(dt, gust, amount) { U.uDrift.value.y += dt * (0.15 + 1.4 * gust * gust); U.uDrift.value.x = Math.sin(ENV.time * 0.13) * 0.3; U.uAmt.value = clamp(amount, 0, 1); } }; }
// ---------- an overcast sky dome over the engine sky: set uHor / uZen (linear colours, tone-mapped like the haze) and uA (0 = show the real sky) ----------
function kitSkyDome() { const U = { uHor: { value: new THREE.Color(0.6, 0.62, 0.68) }, uZen: { value: new THREE.Color(0.5, 0.55, 0.65) }, uA: { value: 1 }, uTime: SHU.uTime };
  for (const k of ['uGrOn', 'uGrLift', 'uGrGain', 'uGrGam', 'uGrSat', 'uGrCon', 'uGrTame', 'uGrSoft', 'uGradeN']) if (SHU[k]) U[k] = SHU[k];
  const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, transparent: true, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize((modelMatrix * vec4(position, 1.0)).xyz - cameraPosition); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uHor; uniform vec3 uZen; uniform float uA; uniform float uTime; varying vec3 vD;\n' + GLSL_NOISE + 'void main(){ vec3 v = normalize(vD); float e = max(v.y, 0.0); vec3 c = mix(uHor, uZen, smoothstep(0.0, 0.5, e)); vec2 q = v.xz / (v.y + 0.12) * 1.6 + vec2(uTime * 0.004, 0.0); float n = fbm5(q); c *= 0.9 + 0.2 * n; c = mix(uHor, c, smoothstep(-0.02, 0.06, v.y)); gl_FragColor = vec4(c, uA);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(2400, 32, 16), m); mesh.renderOrder = -9; mesh.frustumCulled = false; scene.add(mesh); return { mesh, U }; }
// ---------- a mirror that reflects a cube view taken from its own face (pass the merged mirror mesh, e.g. scene.getObjectByName('static:myMirror')) ----------
// The reflection doesn't shift with your head, so keep mirrors a few metres from where people stand. hide = objects to leave out of the capture.
function kitMirror(mesh, pos, o) { o = o || {}; if (!mesh) return null; const rt = new THREE.WebGLCubeRenderTarget(o.res || 384, { format: THREE.RGBAFormat, generateMipmaps: false, minFilter: THREE.LinearFilter, encoding: THREE.sRGBEncoding });
  const cam = new THREE.CubeCamera(0.15, o.far || 60, rt); cam.position.set(...pos); scene.add(cam); const m = mesh.material; m.envMap = rt.texture; m.envMapIntensity = o.intensity || 0.92; m.roughness = 0; m.needsUpdate = true;
  const M = { mesh, rt, cam, t: -99, hide: o.hide || [], face: -1 };
  // one face: the mirror and M.hide left out. In a headset the six faces go one per frame (all six in one frame every
  // 12 s was a stalled frame, black at the edges of the view, v42).
  const face = i => { mesh.visible = false; const hid = []; for (const ob of M.hide) if (ob && ob.visible) { ob.visible = false; hid.push(ob); } const prev = renderer.getRenderTarget(), sa = renderer.shadowMap.autoUpdate, nu = renderer.shadowMap.needsUpdate;
    try { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false; cam.updateMatrixWorld(true); renderer.setRenderTarget(rt, i); renderer.render(scene, cam.children[i]); }
    finally { renderer.setRenderTarget(prev); renderer.shadowMap.autoUpdate = sa; renderer.shadowMap.needsUpdate = nu; mesh.visible = true; hid.forEach(ob => ob.visible = true); } };
  M.update = force => {
    if (M.face >= 0 && !force) { face(M.face); if (++M.face === 6) M.face = -1; return; }
    if (!force && ENV.time - M.t < (SCENV.QA ? 0 : (o.every || 12))) return; M.t = ENV.time;
    if (XR.on && !force) { face(0); M.face = 1; return; }
    M.face = -1; for (let i = 0; i < 6; i++) face(i); };
  return M; }

// ---------- 3-D flowers and plants (v67; the Paris suite's builders, so every place can model what is seen close) ----------
const KITF = {};
function kitFlMats() { if (MATS.kitFlowerV) return; stdMat('kitPorc', { color: 0xf4f2ee, roughness: 0.18, envMapIntensity: 0.6 }, { noWet: true, key: 'kitplain' }); stdMat('kitSilver', { color: 0xd8d8d4, roughness: 0.22, metalness: 1, envMapIntensity: 1.0 }, { noWet: true, key: 'kitplain' });
  stdMat('kitCrys', { color: 0xeef4f6, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.45, depthWrite: false, envMapIntensity: 1.6 }, { noWet: true, key: 'kitplain' }); stdMat('kitGold', { color: 0xc9a052, roughness: 0.3, metalness: 1, envMapIntensity: 1.0 }, { noWet: true, key: 'kitplain' });
  stdMat('kitFlowerV', { color: 0xffffff, roughness: 0.62, vertexColors: true, side: THREE.DoubleSide, envMapIntensity: 0.45 }, { noWet: true, key: 'kitflv' });
  stdMat('kitLeafV', { color: 0xffffff, roughness: 0.48, vertexColors: true, side: THREE.DoubleSide, envMapIntensity: 0.6 }, { noWet: true, key: 'kitlfv' }); }
// a unit petal: base at the origin, 1 long up +y, cupped towards +z (the flower's axis); rf curls the tip back
// v90: a round, softly rolled tip instead of a point (the old petals read as folded paper close up)
function kitPetalG(rf, seg) { const k = (rf || 0).toFixed(2) + (seg || 3); if (KITF[k]) return KITF[k]; const n = seg || 3, g = new THREE.PlaneGeometry(1, 1, n, n); g.translate(0, 0.5, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), e = x * 2, w = n < 2 ? 0.42 + 0.5 * y : y < 0.67 ? 0.28 + 0.72 * Math.sin(y / 0.67 * PI / 2) : 1 - 0.46 * Math.pow((y - 0.67) / 0.33, 2), X = x * w;
    p.setXYZ(i, X, y - (n < 2 ? 0.1 : 0.13) * e * e * y * y * y, 0.95 * X * X * (1 - 0.35 * y) - (rf || 0) * y * y * y - 0.1 * Math.pow(y, 5) * (0.4 + e * e)); }
  g.computeVertexNormals(); return KITF[k] = g; }
// a unit leaf: 1 long up +y, folded along the midrib, arching back
function kitLeafG(seg) { const k = 'leaf' + (seg || 5); if (KITF[k]) return KITF[k]; const g = new THREE.PlaneGeometry(1, 1, 2, seg || 5); g.translate(0, 0.5, 0); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), w = 0.4 * Math.pow(Math.sin(PI * Math.min(0.999, y * 0.96 + 0.02)), 0.8), X = x * w; p.setXYZ(i, X, y, 0.3 * Math.abs(X) - 0.28 * y * y); }
  g.computeVertexNormals(); return KITF[k] = g; }
const _kq = new THREE.Quaternion(), _kv = new THREE.Vector3(), _ku = new THREE.Vector3(0, 1, 0);
// a piece with vertex colours (c0 at the base -> c1 at the tip, by local y), transformed by m
function kitColG(g, m, c0, c1, jit) { const q = g.clone(); q.applyMatrix4(m); const n = q.attributes.position.count, a = new Float32Array(n * 3), py = g.attributes.position, j = jit || 0;
  const r = 1 + (Math.random() - 0.5) * j; for (let i = 0; i < n; i++) { const t = clamp(py.getY(i), 0, 1); for (let c = 0; c < 3; c++) a[i * 3 + c] = (c0[c] + (c1[c] - c0[c]) * t) * r; }
  q.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); return q; }
// the frame of a flower head: axis along dir, at p
function kitHeadM(p, dir, s, spin) { _kv.set(dir[0], dir[1], dir[2]).normalize(); _kq.setFromUnitVectors(_ku, _kv); const m = new THREE.Matrix4().compose(new THREE.Vector3(p[0], p[1], p[2]), _kq, new THREE.Vector3(s, s, s));
  return m.multiply(new THREE.Matrix4().makeRotationY(spin || 0)); }
const KIT_FCOL = { white: [[0.78, 0.8, 0.66], [0.98, 0.97, 0.92]], ivory: [[0.8, 0.74, 0.55], [0.98, 0.93, 0.82]], blush: [[0.86, 0.6, 0.58], [0.99, 0.86, 0.84]], pink: [[0.8, 0.42, 0.5], [0.97, 0.7, 0.76]],
  peach: [[0.9, 0.62, 0.42], [0.99, 0.84, 0.7]], lav: [[0.62, 0.62, 0.86], [0.86, 0.86, 0.98]], cream: [[0.86, 0.8, 0.5], [0.99, 0.96, 0.8]],
  magenta: [[0.55, 0.06, 0.32], [0.9, 0.24, 0.58]], red: [[0.55, 0.06, 0.06], [0.88, 0.16, 0.12]], orange: [[0.85, 0.42, 0.06], [0.98, 0.62, 0.16]] };
// a ball moved by m, with an index and uvs so it merges with the petals
function kitUnidx(g, m) { const q = g.clone().applyMatrix4(m), n = q.attributes.position.count; if (!q.index) q.setIndex([...Array(n).keys()]); if (!q.attributes.uv) q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); return q; }
// petals of one bloom into L (kind: rose, peony, hyd), head frame m
function kitBloom(L, m, kind, colr) { const C = KIT_FCOL[colr] || KIT_FCOL.white, tmp = new THREE.Matrix4(), ring = (n, th, len, r0, yb, rf, ph, wd) => {
    for (let i = 0; i < n; i++) { const f = (i + ph) / n * TAU + (Math.random() - 0.5) * 0.3, l = len * (0.9 + Math.random() * 0.2), w = (wd || 0.8) * l;
      tmp.makeRotationY(f).multiply(new THREE.Matrix4().makeTranslation(0, yb, r0)).multiply(new THREE.Matrix4().makeRotationX(th + (Math.random() - 0.5) * 0.15)).multiply(new THREE.Matrix4().makeRotationY(PI)).multiply(new THREE.Matrix4().makeScale(w, l, w));
      const q = kitColG(kitPetalG(rf, kind === 'hyd' ? 1 : 3), m.clone().multiply(tmp), C[0], C[1], 0.08); L.push(q);
      // shade the head as one soft ball: each petal's normals lean out from the middle of the flower
      { const c = [m.elements[12], m.elements[13], m.elements[14]], P = q.attributes.position, N = q.attributes.normal; for (let v = 0; v < P.count; v++) { let x = P.getX(v) - c[0], y = P.getY(v) - c[1], z = P.getZ(v) - c[2]; const l = Math.hypot(x, y, z) || 1, sg = N.getX(v) * x + N.getY(v) * y + N.getZ(v) * z < 0 ? -1 : 1, k = 0.9 * sg / l; x = N.getX(v) + x * k; y = N.getY(v) + y * k; z = N.getZ(v) + z * k; const h = Math.hypot(x, y, z) || 1; N.setXYZ(v, x / h, y / h, z / h); } } } };
  if (kind === 'rose') { ring(3, 0.12, 0.5, 0.02, 0.1, 0, 0, 1.0); ring(5, 0.3, 0.64, 0.06, 0.06, 0, 0.5, 1.1); ring(7, 0.55, 0.8, 0.1, 0.02, 0.06, 0.2, 1.15); ring(8, 0.85, 0.92, 0.14, -0.02, 0.2, 0.7, 1.2); ring(8, 1.15, 0.95, 0.16, -0.06, 0.35, 0.1, 1.2); }
  else if (kind === 'peony') { ring(8, 0.2, 0.5, 0.05, 0.14, 0, 0, 0.9); ring(10, 0.45, 0.62, 0.1, 0.1, 0.05, 0.3, 1.0); ring(12, 0.75, 0.78, 0.15, 0.05, 0.12, 0.6, 1.1); ring(13, 1.05, 0.92, 0.2, 0.0, 0.25, 0.1, 1.15); ring(12, 1.35, 0.95, 0.24, -0.05, 0.35, 0.4, 1.2); }
  else if (kind === 'hyd') { // a dome of four-petalled florets
    { // the heart behind them: a shaded ball in the florets' deep colour, or you see right through the head (no Math.random here: the seeded builders keep their sequence)
      const q = new THREE.IcosahedronGeometry(0.74, 1); q.scale(1, 0.92, 1); q.deleteAttribute('uv'); const P = q.attributes.position, a = new Float32Array(P.count * 3), g = kitUnidx(q, m); for (let i = 0; i < P.count; i++) { const t = 0.42 + 0.3 * clamp(P.getY(i) * 0.7 + 0.5, 0, 1); a[i * 3] = C[0][0] * t; a[i * 3 + 1] = C[0][1] * (t + 0.05); a[i * 3 + 2] = C[0][2] * t; } g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); L.push(g); }
    const n = 46; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = Math.acos(1 - t * 1.25), az = i * 2.39996, d = [Math.sin(a) * Math.cos(az), Math.cos(a), Math.sin(a) * Math.sin(az)], fm = m.clone().multiply(kitHeadM([d[0] * 0.8, d[1] * 0.8, d[2] * 0.8], d, 0.32, az));
      for (let k = 0; k < 4; k++) { tmp.makeRotationY(k * PI / 2 + 0.4).multiply(new THREE.Matrix4().makeRotationX(1.35)).multiply(new THREE.Matrix4().makeRotationY(PI)).multiply(new THREE.Matrix4().makeScale(0.75, 0.62, 0.75)); L.push(kitColG(kitPetalG(0, 1), fm.clone().multiply(tmp), C[0], C[1], 0.12)); } } } }
// a stem from a to b and a few leaves along it (into G)
function kitStem(G, a, b, r, nl, ls) { const q = beamM(a[0], a[1], a[2], b[0], b[1], b[2]), g = cylG(r, r * 1.2, q.L, 4, true); g.rotateZ(-PI / 2); G.push(kitColG(g, q.m || q, [0.2, 0.32, 0.12], [0.26, 0.4, 0.16]));
  for (let k = 0; k < (nl || 0); k++) { const t = 0.3 + 0.5 * k / Math.max(1, nl), p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], az = Math.random() * TAU, d = [Math.cos(az) * 0.8, 0.45, Math.sin(az) * 0.8];
    G.push(kitColG(kitLeafG(), kitHeadM(p, d, ls || 0.07, Math.random() * TAU), [0.08, 0.2, 0.06], [0.16, 0.32, 0.1], 0.2)); } }
// a bouquet: heads on a dome over the vase's mouth (x, y, z = the mouth's centre). o: { R, h, n, mix: [[kind, colour, weight]...], s (head size), lv (rim leaves) }
function kitBouquet(B, x, y, z, o) { kitFlMats(); const L = [], G = [], R = o.R, n = o.n, mixW = o.mix.reduce((t, k) => t + k[2], 0), th = o.th || 1.25, c = [x, y + o.h, z];
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = Math.acos(1 - t * (1 - Math.cos(th))), az = i * 2.39996 + (o.spin || 0), d = [Math.sin(a) * Math.cos(az), Math.cos(a), Math.sin(a) * Math.sin(az)];
    let pick = Math.random() * mixW, kd = o.mix[0]; for (const k of o.mix) { if ((pick -= k[2]) <= 0) { kd = k; break; } }
    const rr = R * (0.88 + Math.random() * 0.18), p = [c[0] + d[0] * rr * (o.sx || 1), c[1] + d[1] * rr * (o.sy || 1), c[2] + d[2] * rr * (o.sx || 1)], sz = (o.s || 0.05) * (kd[0] === 'peony' ? 1.5 : kd[0] === 'hyd' ? 1.9 : 1) * (0.85 + Math.random() * 0.3);
    kitBloom(L, kitHeadM(p, [d[0] * 0.8, d[1] * 0.8 + 0.35, d[2] * 0.8], sz, Math.random() * TAU), kd[0], kd[1]);
    // the sepals under a rose, the stem down into the vase
    if (kd[0] === 'rose') for (let k = 0; k < 5; k++) { const sm = kitHeadM(p, [d[0] * 0.8, d[1] * 0.8 + 0.35, d[2] * 0.8], sz, k * TAU / 5).multiply(new THREE.Matrix4().makeTranslation(0, -0.06, 0)).multiply(new THREE.Matrix4().makeRotationX(2.0)).multiply(new THREE.Matrix4().makeScale(0.5, 0.75, 0.5)); G.push(kitColG(kitLeafG(3), sm, [0.14, 0.26, 0.08], [0.2, 0.34, 0.12])); }
    kitStem(G, [x + (Math.random() - 0.5) * 0.03, y - 0.04, z + (Math.random() - 0.5) * 0.03], [p[0] - d[0] * sz * 0.4, p[1] - d[1] * sz * 0.4 - sz * 0.3, p[2] - d[2] * sz * 0.4], 0.0035 * (o.s || 0.05) / 0.05, 0, (o.s || 0.05) * 1.3);
    for (let k = 0; k < 2; k++) { const az2 = Math.random() * TAU, dl = [d[0] + Math.cos(az2) * 0.7, d[1] * 0.5 - 0.1, d[2] + Math.sin(az2) * 0.7]; G.push(kitColG(kitLeafG(), kitHeadM([p[0] - d[0] * sz * 0.9, p[1] - d[1] * sz * 0.9 - sz * 0.4, p[2] - d[2] * sz * 0.9], dl, (o.s || 0.05) * 1.9 * (0.8 + Math.random() * 0.4), Math.random() * TAU), [0.06, 0.17, 0.05], [0.15, 0.3, 0.1], 0.25)); } }
  // greenery round the rim, arching out over the vase
  for (let k = 0; k < (o.lv || 10); k++) { const az = k / (o.lv || 10) * TAU + Math.random() * 0.4, d = [Math.cos(az), 0.1 + Math.random() * 0.4, Math.sin(az)];
    G.push(kitColG(kitLeafG(), kitHeadM([x + d[0] * R * 0.3, y + o.h * 0.5 + R * 0.1, z + d[2] * R * 0.3], d, (o.s || 0.05) * 2.6 * (0.8 + Math.random() * 0.4), Math.random() * TAU), [0.06, 0.16, 0.05], [0.14, 0.28, 0.09], 0.25)); }
  for (const g of L) B.add(g, MATS.kitFlowerV, null); for (const g of G) B.add(g, MATS.kitLeafV, null); }
// a turned profile rounded through its points (Catmull-Rom, k steps a span; the ends on the axis stay sharp)
function kitCurve(P, k) { const n = P.length, o = [P[0]]; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)]; if (i === 0 || i === n - 2) { o.push(c); continue; }
    for (let j = 1; j <= k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(q => Math.max(0, 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)))); } } return o; }
// vases (the mouth's height is returned): crystal, silver or blanc-de-chine porcelain
function kitVase(B, x, y, z, s, kind) { kitFlMats(); const M = MATS, pr = kind === 'urn' ? [[0, 0], [0.07, 0], [0.075, 0.02], [0.04, 0.05], [0.05, 0.09], [0.11, 0.17], [0.12, 0.24], [0.09, 0.3], [0.07, 0.33], [0.1, 0.36], [0, 0.36]] : kind === 'bud' ? [[0, 0], [0.035, 0], [0.04, 0.02], [0.03, 0.12], [0.012, 0.2], [0.016, 0.22], [0, 0.22]] : [[0, 0], [0.05, 0], [0.06, 0.02], [0.045, 0.06], [0.07, 0.16], [0.075, 0.2], [0, 0.2]];
  B.add(latheG(kitCurve(pr, 4).map(p => [p[0] * s, p[1] * s]), 32), kind === 'urn' ? M.kitPorc : kind === 'silver' ? M.kitSilver : M.kitCrys, mtx(x, y, z)); return y + pr[pr.length - 1][1] * s; }
// the old signature, now in 3-D: s = 1 is a table bouquet about 0.35 m across
function kitFlowers(B, x, y, z, s, kind) { const top = kitVase(B, x, y, z, s, kind === 'urn' ? 'urn' : 'crystal');
  kitBouquet(B, x, top, z, { R: 0.12 * s, h: 0.015 * s, n: Math.round(12 * Math.min(1.6, s)), s: 0.036 * s, th: 1.35, lv: 12, mix: kind === 'grand' ? [['peony', 'blush', 3], ['rose', 'ivory', 4], ['hyd', 'white', 2], ['rose', 'peach', 2]] : kind === 'blush' ? [['rose', 'blush', 3], ['peony', 'blush', 1], ['rose', 'ivory', 2]] : [['rose', 'white', 5], ['rose', 'ivory', 2]] }); }
// a white Phalaenopsis in a porcelain cachepot: broad leaves, two arching spikes of flowers
function kitOrchid(B, x, y, z, s, ry) { kitFlMats(); const M = MATS, L = [], G = [], tmp = new THREE.Matrix4();
  B.add(latheG([[0, 0], [0.06, 0], [0.07, 0.01], [0.075, 0.11], [0.08, 0.12], [0.0, 0.12]].map(p => [p[0] * s, p[1] * s]), 20), M.kitPorc, mtx(x, y, z)); const top = y + 0.12 * s;
  for (let k = 0; k < 4; k++) { const az = (ry || 0) + k * PI / 2 + 0.3, d = [Math.cos(az), 0.35, Math.sin(az)]; G.push(kitColG(kitLeafG(), kitHeadM([x, top, z], d, 0.2 * s, az + PI / 2).multiply(new THREE.Matrix4().makeScale(2.0, 1, 1)), [0.1, 0.22, 0.08], [0.18, 0.34, 0.12], 0.1)); }
  for (const sd of [-1, 1]) { const az = (ry || 0) + (sd > 0 ? 0.2 : PI + 0.5), pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8, r = 0.2 * s * t * t, h = 0.42 * s * Math.sin(t * PI * 0.62) / Math.sin(PI * 0.62); pts.push([x + Math.cos(az) * r, top + h + (sd > 0 ? 0.04 * s : 0), z + Math.sin(az) * r]); }
    for (let i = 0; i < 8; i++) kitStem(G, pts[i], pts[i + 1], 0.0025 * s, 0);
    for (let i = 3; i <= 8; i++) { const p = pts[i], f = 0.035 * s * (i === 8 ? 0.6 : 1), fm = kitHeadM(p, [Math.cos(az) * 0.9, -0.15, Math.sin(az) * 0.9], f, i);
      for (let k = 0; k < 5; k++) { const wide = k % 2 === 0 && k < 4; tmp.makeRotationY(k * TAU / 5).multiply(new THREE.Matrix4().makeRotationX(1.45)).multiply(new THREE.Matrix4().makeRotationY(PI)).multiply(new THREE.Matrix4().makeScale(wide ? 1.5 : 0.8, 1, wide ? 1.5 : 0.8)); L.push(kitColG(kitPetalG(0.05, 2), fm.clone().multiply(tmp), [0.92, 0.88, 0.86], [0.99, 0.98, 0.97])); }
      L.push(kitColG(kitPetalG(0, 1), fm.clone().multiply(new THREE.Matrix4().makeRotationX(0.6)).multiply(new THREE.Matrix4().makeScale(0.5, 0.55, 0.5)), [0.85, 0.5, 0.55], [0.95, 0.85, 0.5])); } }
  for (const g of L) B.add(g, M.kitFlowerV, null); for (const g of G) B.add(g, M.kitLeafV, null); }
// a kentia palm in a jardinière: arching fronds of paired leaflets
function kitKentia(B, x, z, h) { kitFlMats(); const M = MATS, G = [];
  B.add(latheG([[0, 0], [0.16, 0], [0.18, 0.04], [0.2, 0.36], [0.23, 0.4], [0.22, 0.43], [0, 0.43]], 24), M.kitPorc, mtx(x, 0, z)); for (const y of [0.05, 0.36]) B.add(cylG(y > 0.2 ? 0.205 : 0.185, y > 0.2 ? 0.205 : 0.185, 0.025, 24), M.kitGold, mtx(x, y + 0.0125, z));
  for (let f = 0; f < 9; f++) { const az = f * 2.39996, up = 0.45 + (f % 3) * 0.35, L = h * (0.75 + (f % 4) * 0.08), pts = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10, r = L * t * Math.cos(up) * (0.6 + 0.4 * t), hh = L * Math.sin(up + 0.6) * Math.sin(t * PI * 0.55) - 0.25 * L * t * t * t; pts.push([x + Math.cos(az) * r, 0.43 + 0.15 + hh, z + Math.sin(az) * r]); }
    for (let i = 0; i < 10; i++) kitStem(G, pts[i], pts[i + 1], 0.006 * (1 - i / 12), 0);
    for (let i = 1; i < 10; i++) for (let hf = 0; hf < 2; hf++) { const p = hf ? pts[i].map((v, j) => (v + pts[i + 1][j]) / 2) : pts[i], q = pts[i + 1], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], ll = Math.hypot(dx, dz) || 1;
      for (const sd of [-1, 1]) { const d = [dx * 0.4 - dz / ll * sd * 0.9, dy * 0.4 - 0.25, dz * 0.4 + dx / ll * sd * 0.9]; G.push(kitColG(kitLeafG(3), kitHeadM(p, d, 0.24 * h * (1 - Math.abs(i - 5.5) / 8), az).multiply(new THREE.Matrix4().makeScale(0.16, 1, 1)), [0.1, 0.2, 0.07], [0.2, 0.36, 0.13], 0.15)); } } }
  for (const g of G) B.add(g, M.kitLeafV, null); colCirc(x, z, 0.26, 'plant'); aoBlob(x, z, 0.3, 0.3, 0.45); }
// (v67) potted shrubs and small trees in 3-D, for anything close enough to walk round (Ollie: no flat cards up close). kitShrub(B, x, y, z, o):
// x, y, z = the soil's centre; o.kind 'olive' (twisted trunk, a loose crown of narrow silver leaves), 'citrus' (round glossy crown with fruit),
// 'rosemary' (upright needled stems), 'box' (a clipped ball), 'lavender' (grey tufts with purple spikes); o.h height, o.r crown radius, o.n leaves
// clipped box seen close: a tile of small overlapping leaves, dark in the gaps (drawn once, from its own fixed sequence)
function kitBoxMat() { if (MATS.kitBox) return MATS.kitBox; const n = 256, [cv, g] = kitCv(n, n); let sd = 41; const rr = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  g.fillStyle = '#0c1a08'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 1500; i++) { const t = i / 1500, x = rr() * n, y = rr() * n, a = rr() * TAU, l = 7 + rr() * 5, k = 0.45 + 0.55 * t + (rr() - 0.5) * 0.25, c = v => Math.round(clamp(v * k, 0, 255));
    for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { if (x + ox < -16 || x + ox > n + 16 || y + oy < -16 || y + oy > n + 16) continue; g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.fillStyle = `rgb(${c(74)},${c(112)},${c(46)})`; g.beginPath(); g.ellipse(0, 0, l, l * 0.52, 0, 0, TAU); g.fill(); g.fillStyle = `rgba(${c(120)},${c(160)},${c(84)},0.5)`; g.beginPath(); g.ellipse(0, -l * 0.16, l * 0.8, l * 0.2, 0, 0, TAU); g.fill(); g.restore(); } }
  const t = canvasTex(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return stdMat('kitBox', { color: 0xffffff, roughness: 0.7, map: t, tile: 1, envMapIntensity: 0.5 }, { noWet: true, key: 'kitbox' }); }
function kitShrub(B, x, y, z, o) { kitFlMats(); const M = MATS, G = [], L = [], k = o.kind, h = o.h || 1, r = o.r || h * 0.4, rn = Math.random, bark = [[0.24, 0.2, 0.16], [0.36, 0.31, 0.25]];
  const rod = (a, b, rad, c) => { const q = beamM(a[0], a[1], a[2], b[0], b[1], b[2]), g = cylG(rad * 0.8, rad, q.L, 6, true); g.rotateZ(-PI / 2); G.push(kitColG(g, q.m || q, (c || bark)[0], (c || bark)[1], 0.1)); };
  const leaf = (p, d, s, w, c0, c1) => G.push(kitColG(kitLeafG(2), kitHeadM(p, d, s, rn() * TAU).multiply(new THREE.Matrix4().makeScale(w, 1, 1)), c0, c1, 0.3));
  if (k === 'olive' || k === 'citrus') { const ol = k === 'olive', cy = y + h - r * 0.95, tops = [];
    let p = [x, y, z]; for (let i = 1; i <= 3; i++) { const q = [x + Math.sin(i * 2.1 + (o.seed || 0)) * r * 0.12, y + (cy - y) * 0.62 * i / 3, z + Math.cos(i * 1.7 + (o.seed || 0)) * r * 0.12]; rod(p, q, (ol ? 0.05 : 0.035) * h * (1.15 - i * 0.18)); p = q; }
    const nb = ol ? 6 : 5; for (let i = 0; i < nb; i++) { const az = i * 2.39996 + (o.seed || 0), e = [x + Math.cos(az) * r * 0.62, cy + (rn() - 0.3) * r * 0.5, z + Math.sin(az) * r * 0.62], m = [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2 + r * 0.12, (p[2] + e[2]) / 2]; rod(p, m, 0.02 * h); rod(m, e, 0.012 * h); tops.push(e); }
    const n = o.n || (ol ? 1500 : 800); for (let i = 0; i < n; i++) { const t = rn(), a = Math.acos(1 - 2 * rn()) , az = rn() * TAU, rr = r * (0.55 + 0.45 * Math.cbrt(t)), sy = ol ? 0.78 : 0.9;
      const d = [Math.sin(a) * Math.cos(az), Math.cos(a) * sy, Math.sin(a) * Math.sin(az)], q = [x + d[0] * rr, cy + d[1] * rr, z + d[2] * rr]; if (q[1] < y + (cy - y) * 0.55) continue;
      const dl = [d[0] + (rn() - 0.5) * 1.2, d[1] + (rn() - 0.5) * 1.2 + 0.2, d[2] + (rn() - 0.5) * 1.2];
      if (ol) leaf(q, dl, 0.075 * (0.8 + rn() * 0.4), 0.55, [0.26, 0.32, 0.2], [0.52, 0.58, 0.46]); else leaf(q, dl, 0.085 * (0.8 + rn() * 0.4), 0.95, [0.05, 0.18, 0.04], [0.13, 0.33, 0.09]); }
    if (ol) for (let i = 0; i < 26; i++) { const e = tops[i % tops.length]; rod(e, [e[0] + (rn() - 0.5) * r * 0.7, e[1] + (rn() - 0.2) * r * 0.5, e[2] + (rn() - 0.5) * r * 0.7], 0.004 * h); }
    if (!ol) { const fr = o.fruit === undefined ? 14 : o.fruit; for (let i = 0; i < fr; i++) { const a = 0.6 + rn() * 1.6, az = rn() * TAU, d = [Math.sin(a) * Math.cos(az), Math.cos(a), Math.sin(a) * Math.sin(az)], g = new THREE.SphereGeometry(0.035 * (o.fs || 1), 8, 6); if (o.lemon) g.scale(1, 1.3, 1);
      L.push(kitColG(g, new THREE.Matrix4().makeTranslation(x + d[0] * r * 0.93, cy + d[1] * r * 0.9, z + d[2] * r * 0.93), o.lemon ? [0.82, 0.68, 0.08] : [0.85, 0.38, 0.04], o.lemon ? [0.98, 0.88, 0.22] : [0.98, 0.58, 0.1], 0.15)); } } }
  else if (k === 'rosemary' || k === 'lavender') { const lv = k === 'lavender', ns = o.stems || (lv ? 46 : 52);
    for (let i = 0; i < ns; i++) { const az = rn() * TAU, sp = rn(), top = [x + Math.cos(az) * r * (0.35 + 0.65 * sp), y + h * (0.7 + 0.3 * rn()) * (1 - 0.25 * sp), z + Math.sin(az) * r * (0.35 + 0.65 * sp)], base = [x + Math.cos(az) * r * 0.12 * sp, y, z + Math.sin(az) * r * 0.12 * sp];
      const mid = [(base[0] + top[0]) / 2, (base[1] + top[1]) / 2 - h * 0.05, (base[2] + top[2]) / 2]; rod(base, mid, 0.004, lv ? [[0.32, 0.36, 0.26], [0.42, 0.46, 0.34]] : bark); rod(mid, top, 0.003, lv ? [[0.36, 0.42, 0.3], [0.46, 0.52, 0.38]] : [[0.2, 0.26, 0.14], [0.28, 0.34, 0.2]]);
      const nl = lv ? 6 : 24; for (let j = 0; j < nl; j++) { const t = (lv ? 0.05 : 0.3) + (lv ? 0.4 : 0.68) * j / nl, b = t < 0.5 ? base : mid, e = t < 0.5 ? mid : top, u = t < 0.5 ? t * 2 : t * 2 - 1, q = [b[0] + (e[0] - b[0]) * u, b[1] + (e[1] - b[1]) * u, b[2] + (e[2] - b[2]) * u], a2 = rn() * TAU;
        leaf(q, [Math.cos(a2), lv ? 0.5 : 0.7, Math.sin(a2)], lv ? 0.05 : 0.034, lv ? 0.35 : 0.3, lv ? [0.4, 0.46, 0.38] : [0.1, 0.2, 0.12], lv ? [0.6, 0.66, 0.56] : [0.22, 0.34, 0.24]); }
      if (lv) { for (let j = 0; j < 8; j++) { const q = [top[0], top[1] + 0.012 * j, top[2]], g = new THREE.SphereGeometry(0.008, 5, 4); L.push(kitColG(g, new THREE.Matrix4().makeTranslation(q[0] + (rn() - 0.5) * 0.01, q[1], q[2] + (rn() - 0.5) * 0.01), [0.32, 0.22, 0.55], [0.5, 0.36, 0.72], 0.2)); } rod(mid, [top[0], top[1] + 0.1, top[2]], 0.002, [[0.36, 0.42, 0.3], [0.46, 0.52, 0.38]]); }
      else if (rn() < 0.3) for (let j = 0; j < 3; j++) { const q = [top[0] + (rn() - 0.5) * 0.03, top[1] - 0.03 - rn() * 0.05, top[2] + (rn() - 0.5) * 0.03], g = new THREE.SphereGeometry(0.005, 5, 4); L.push(kitColG(g, new THREE.Matrix4().makeTranslation(q[0], q[1], q[2]), [0.55, 0.6, 0.8], [0.7, 0.75, 0.92], 0.1)); } } }
  else if (k === 'geranium') { const n = o.n || 70; for (let i = 0; i < n; i++) { const a = rn() * TAU, rr = r * Math.sqrt(rn()), q = [x + Math.cos(a) * rr, y + h * 0.45 * (1 - rr / r * 0.6) + rn() * 0.03, z + Math.sin(a) * rr];
      rod([x + Math.cos(a) * rr * 0.3, y, z + Math.sin(a) * rr * 0.3], q, 0.003, [[0.2, 0.3, 0.12], [0.26, 0.38, 0.16]]); G.push(kitColG(kitPetalG(0.1, 2), kitHeadM(q, [Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4], 0.055, rn() * TAU).multiply(new THREE.Matrix4().makeScale(1.3, 1, 1.3)), [0.12, 0.26, 0.08], [0.24, 0.42, 0.14], 0.25)); }
    for (let i = 0; i < (o.fl || 6); i++) { const a = rn() * TAU, rr = r * 0.6 * Math.sqrt(rn()), q = [x + Math.cos(a) * rr, y + h, z + Math.sin(a) * rr]; rod([x + Math.cos(a) * rr * 0.4, y + h * 0.4, z + Math.sin(a) * rr * 0.4], q, 0.0025, [[0.2, 0.3, 0.12], [0.26, 0.38, 0.16]]);
      kitBloom(L, kitHeadM(q, [0, 1, 0], 0.085, rn() * TAU), 'hyd', o.col || 'red'); } }
  else if (k === 'box') { // clipped box: a slightly uneven ball in a leaf texture, with a skin of small leaves lying along it to break its edge
    const n = o.n || 700, cy = y + r * 0.95, sd = x * 7.1 + z * 3.3; rod([x, y, z], [x, cy - r * 0.5, z], 0.025);
    { let g = new THREE.IcosahedronGeometry(r * 0.95, 3); const P = g.attributes.position, N = g.attributes.normal, uv = new Float32Array(P.count * 2), lump = (a, b, c) => 1 + 0.022 * Math.sin(a * 9 + sd) * Math.sin(b * 8 + sd * 2) + 0.014 * Math.sin(c * 17 + sd * 3 + a * 6);
      for (let i = 0; i < P.count; i += 3) { let nx = 0, ny = 0, nz = 0; for (let k3 = 0; k3 < 3; k3++) { nx += P.getX(i + k3); ny += P.getY(i + k3); nz += P.getZ(i + k3); } const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);   // each facet looks at the texture from its own side: no pinched pole
        for (let k3 = 0; k3 < 3; k3++) { const j = i + k3, X = P.getX(j), Y = P.getY(j), Z = P.getZ(j), u = ay >= ax && ay >= az ? [X, Z] : ax >= az ? [Z, Y] : [X, Y]; uv[j * 2] = u[0] / 0.3 + sd; uv[j * 2 + 1] = u[1] / 0.3; const q = lump(X / r, Y / r, Z / r); P.setXYZ(j, X * q, Y * q, Z * q); } }
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex([...Array(P.count).keys()]); B.add(g, kitBoxMat(), mtx(x, cy, z)); }
    for (let i = 0; i < n; i++) { const a = Math.acos(1 - 2 * rn()), az = rn() * TAU, d = [Math.sin(a) * Math.cos(az), Math.cos(a), Math.sin(a) * Math.sin(az)], rr = r * (0.93 + rn() * 0.05); if (d[1] < -0.8) { rn(); continue; }
      const t = rn() * TAU, e1 = [-Math.sin(az), 0, Math.cos(az)], e2 = [Math.cos(a) * Math.cos(az), -Math.sin(a), Math.cos(a) * Math.sin(az)], tg = [0, 1, 2].map(c => (e1[c] * Math.cos(t) + e2[c] * Math.sin(t)) * 0.85 + d[c] * 0.5);
      leaf([x + d[0] * rr, cy + d[1] * rr, z + d[2] * rr], tg, 0.034, 0.95, [0.07, 0.18, 0.05], [0.17, 0.34, 0.1]); } }
  for (const g of G) B.add(g, M.kitLeafV, null); for (const g of L) B.add(g, M.kitFlowerV, null); }
// one small open flower (a petunia, a jasmine star): np petals round matrix m's +Y, in a KIT_FCOL colour; ~20 triangles
function kitFloret(L, m, col, np) { const C = KIT_FCOL[col] || KIT_FCOL.white, n = np || 5, tmp = new THREE.Matrix4();
  for (let k = 0; k < n; k++) { tmp.makeRotationY(k * TAU / n).multiply(new THREE.Matrix4().makeRotationX(1.25)).multiply(new THREE.Matrix4().makeRotationY(PI)).multiply(new THREE.Matrix4().makeScale(0.8, 0.7, 0.8)); L.push(kitColG(kitPetalG(0, 1), m.clone().multiply(tmp), C[0], C[1], 0.08)); } }
// a turned-down duvet's corner: the folded flap, a thin triangle lying on the duvet at height y (A, Bp: the fold line's ends, C: where the corner now points)
function kitFold(B, mat, A, Bp, C, y, t) { const s = new THREE.Shape([new THREE.Vector2(A[0], -A[1]), new THREE.Vector2(Bp[0], -Bp[1]), new THREE.Vector2(C[0], -C[1])]);
  const g = new THREE.ExtrudeGeometry(s, { depth: t || 0.025, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.008, bevelSegments: 2 }); g.rotateX(-PI / 2); g.translate(0, y, 0); B.add(g, mat, null); }
// a puffy pillow (w wide, h tall, t thick), from a sphere pushed into a squircle with thin seams
function kitPillowG(w, h, t) { const g = new THREE.SphereGeometry(1, 28, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), sx = Math.sign(x) * Math.pow(Math.abs(x), 0.3), sy = Math.sign(y) * Math.pow(Math.abs(y), 0.3), e = 1 - 0.5 * Math.pow(Math.max(Math.abs(sx), Math.abs(sy)), 5);
    p.setXYZ(i, sx * w / 2, sy * h / 2, z * t / 2 * e); }
  g.computeVertexNormals(); return g; }

// ---------- turn-down (v67, Ollie: every place with interiors gets a soft, cosy night mode): one per place. T.update(el, dt, snap) gives 0..1
// (after dark in 'auto', or 'on' / 'off'); the place dims its main lights, warms and lowers its lamps, eases its exposure and turns its bed
// down by T.v. T.ui() adds the Turn-down chips to the phone's Time sheet, T.opt() a button for the headset panel's options row
function kitTD(id, o) { o = o || {}; const T = { id, mode: 'auto', v: 0, el0: o.el0 === undefined ? -2.5 : o.el0, el1: o.el1 === undefined ? -5 : o.el1, msg: o.msg || 'Turn-down: the lights low and warm' };
  try { T.mode = localStorage.getItem('td-' + id) || 'auto'; } catch (e) { }
  T.update = (el, dt, snap) => { const w = T.mode === 'on' ? 1 : T.mode === 'off' ? 0 : sstep(T.el0, T.el1, el); T.v = snap || !(dt > 0) ? w : T.v + (w - T.v) * Math.min(1, dt * 0.6); return T.v; };
  T.chips = () => document.querySelectorAll('[data-ktd]').forEach(b => b.classList.toggle('on', b.dataset.ktd === T.mode));
  T.set = m => { T.mode = m; try { localStorage.setItem('td-' + id, m); } catch (e) { } T.chips(); if (typeof xrPanelDirty === 'function') xrPanelDirty(); toast(m === 'on' ? T.msg : m === 'off' ? 'The lights up for the evening' : 'Turn-down after dark'); };
  T.toggle = () => T.set(T.v > 0.5 ? 'off' : 'on');
  T.ui = () => { const sh = document.getElementById('sheetTime'); if (sh && !document.getElementById('kitTD')) { const h = document.createElement('h3'); h.textContent = 'Turn-down'; const d = document.createElement('div'); d.className = 'chips'; d.id = 'kitTD';
      d.innerHTML = '<button data-ktd="auto">After dark</button><button data-ktd="on">Now</button><button data-ktd="off">Lights up</button>'; sh.appendChild(h); sh.appendChild(d); }
    document.querySelectorAll('[data-ktd]').forEach(b => { b.onclick = () => T.set(b.dataset.ktd); }); T.chips(); };
  T.opt = () => ({ id: 'td', label: 'Turn-down', on: T.v > 0.5 });
  return T; }

// ---------- sound events (v67, Ollie: layered, authentic soundscapes with rare events in every place). Each schedules one event at time t
// into dest (a panner or bus): kitGull, kitBell(f0, strikes, gap), kitTramBell, kitSiren (two-tone, far), kitMoped (dest moves: pass a panner
// and a path [[x, z]...] over dur), kitDog, kitOwl, kitCoo (a pigeon), kitTick (a clock), kitPluck (a Portuguese guitar phrase), kitJet ----------
function kitEnv(g, t, a, peak, d) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function kitGull(c, dest, t, v) { const n = 2 + Math.floor(Math.random() * 4), f0 = 1150 + Math.random() * 350;
  for (let k = 0; k < n; k++) { const t0 = t + k * (0.32 + Math.random() * 0.1), o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * 1.25, t0); o.frequency.exponentialRampToValueAtTime(f0 * 0.75, t0 + 0.24);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 2.2; const g = c.createGain(); kitEnv(g, t0, 0.02, (v || 0.03) * (k === 0 ? 1 : 0.8), 0.24); o.connect(bp); bp.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + 0.3); } }
function kitBell(c, dest, t, f0, strikes, gap, v) { for (let s = 0; s < (strikes || 1); s++) { const t0 = t + s * (gap || 2.4);
    for (const [r, a, d] of [[0.5, 0.5, 6], [1, 1, 4.2], [1.19, 0.6, 3.4], [1.5, 0.45, 2.6], [2.0, 0.4, 2.0], [2.61, 0.25, 1.4], [3.0, 0.2, 1.1], [4.2, 0.1, 0.7]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f0 * r * (1 + (Math.random() - 0.5) * 0.002);
      const g = c.createGain(); kitEnv(g, t0, 0.004, (v || 0.04) * a, d); o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + d + 0.1); } } }
function kitTramBell(c, dest, t, v) { for (let s = 0; s < 2; s++) { const t0 = t + s * 0.28; for (const [f, a, d] of [[1760, 1, 0.9], [2420, 0.6, 0.6], [3310, 0.35, 0.4], [4690, 0.2, 0.25]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const g = c.createGain(); kitEnv(g, t0, 0.002, (v || 0.03) * a, d); o.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + d + 0.05); } }
  // the wheels' squeal on a curve, a little after the bell
  const b = c.createBufferSource(); b.buffer = SND.noise; b.loop = true; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 18; bp.frequency.setValueAtTime(3200, t + 1.2); bp.frequency.linearRampToValueAtTime(3900, t + 3.6);
  const g = c.createGain(); g.gain.setValueAtTime(0, t + 1.2); g.gain.linearRampToValueAtTime((v || 0.03) * 0.35, t + 1.8); g.gain.linearRampToValueAtTime(0, t + 4.0); b.connect(bp); bp.connect(g); g.connect(dest); b.start(t + 1.2); b.stop(t + 4.1); }
function kitSiren(c, dest, t, v) { const o = c.createOscillator(); o.type = 'square'; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; const g = c.createGain(), D = 14 + Math.random() * 8;
  for (let k = 0; k * 0.62 < D; k++) o.frequency.setValueAtTime(k % 2 ? 580 : 435, t + k * 0.62); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v || 0.012, t + D * 0.45); g.gain.linearRampToValueAtTime(0, t + D);
  o.connect(lp); lp.connect(g); g.connect(dest); o.start(t); o.stop(t + D + 0.1); }
function kitMoped(c, pan, t, path, dur, v) { const D = dur || 9; if (pan.positionX && path) path.forEach((q, k) => { pan.positionX.setValueAtTime(q[0], t + D * k / (path.length - 1)); pan.positionZ.setValueAtTime(q[1], t + D * k / (path.length - 1)); });
  const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(92, t); o.frequency.linearRampToValueAtTime(128, t + 2.5); o.frequency.linearRampToValueAtTime(118, t + D);
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = 31; lg.gain.value = 6; lfo.connect(lg); lg.connect(o.frequency);
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 1.2; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v || 0.03, t + 1); g.gain.setValueAtTime(v || 0.03, t + D - 1.5); g.gain.linearRampToValueAtTime(0, t + D);
  o.connect(bp); bp.connect(g); g.connect(pan); o.start(t); o.stop(t + D + 0.1); lfo.start(t); lfo.stop(t + D + 0.1); }
function kitDog(c, dest, t, v) { const n = 2 + Math.floor(Math.random() * 3); for (let k = 0; k < n; k++) { const t0 = t + k * (0.38 + Math.random() * 0.2), o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(420, t0); o.frequency.exponentialRampToValueAtTime(260, t0 + 0.14);
    const b = c.createBufferSource(); b.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 850; bp.Q.value = 1.4; const g = c.createGain(); kitEnv(g, t0, 0.01, v || 0.03, 0.16);
    o.connect(bp); b.connect(bp); bp.connect(g); g.connect(dest); o.start(t0); o.stop(t0 + 0.2); b.start(t0, Math.random()); b.stop(t0 + 0.2); } }
function kitOwl(c, dest, t, v) { for (const [dt, d, f] of [[0, 0.5, 410], [1.2, 0.18, 395], [1.75, 0.16, 400], [2.1, 1.1, 405]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f, t + dt); o.frequency.linearRampToValueAtTime(f * 0.9, t + dt + d);
    const vb = c.createOscillator(), vg = c.createGain(); vb.frequency.value = 7; vg.gain.value = d > 0.6 ? 9 : 0; vb.connect(vg); vg.connect(o.frequency); const g = c.createGain(); g.gain.setValueAtTime(0, t + dt); g.gain.linearRampToValueAtTime(v || 0.02, t + dt + 0.06); g.gain.linearRampToValueAtTime(0, t + dt + d);
    o.connect(g); g.connect(dest); o.start(t + dt); o.stop(t + dt + d + 0.05); vb.start(t + dt); vb.stop(t + dt + d + 0.05); } }
function kitCoo(c, dest, t, v) { for (const [dt, f0, d] of [[0, 330, 0.28], [0.36, 300, 0.22], [0.66, 380, 0.5]]) { const o = c.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f0, t + dt); o.frequency.linearRampToValueAtTime(f0 * 0.82, t + dt + d);
    const vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 22; vg.gain.value = 12; vib.connect(vg); vg.connect(o.frequency); const g = c.createGain(); g.gain.setValueAtTime(0, t + dt); g.gain.linearRampToValueAtTime(v || 0.02, t + dt + 0.05); g.gain.linearRampToValueAtTime(0, t + dt + d);
    o.connect(g); g.connect(dest); o.start(t + dt); o.stop(t + dt + d + 0.05); vib.start(t + dt); vib.stop(t + dt + d + 0.05); } }
function kitTick(c, dest, t, hi, v) { const b = c.createBufferSource(); b.buffer = SND.noise; const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = hi ? 3600 : 2900; bp.Q.value = 6; const g = c.createGain(); kitEnv(g, t, 0.0005, v || 0.012, 0.02);
  b.connect(bp); bp.connect(g); g.connect(dest); b.start(t, Math.random()); b.stop(t + 0.05); }
// a plucked string (Karplus-Strong), cached per pitch; kitPluck plays a short phrase in a minor key, as from a neighbour's open window
const KIT_KS = {};
function kitKS(c, f) { const k = Math.round(f); if (KIT_KS[k]) return KIT_KS[k]; const sr = c.sampleRate, N = Math.floor(sr * 1.6), P = Math.max(2, Math.round(sr / f)), b = c.createBuffer(1, N, sr), d = b.getChannelData(0), ring = new Float32Array(P);
  for (let i = 0; i < P; i++) ring[i] = Math.random() * 2 - 1; let j = 0; for (let i = 0; i < N; i++) { const a = ring[j], nx = ring[(j + 1) % P]; d[i] = a; ring[j] = 0.497 * (a + nx); j = (j + 1) % P; } return KIT_KS[k] = b; }
function kitPluck(c, dest, t, v) { const root = [196, 220, 246.9][Math.floor(Math.random() * 3)], sc = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15], n = 10 + Math.floor(Math.random() * 10); let i = 4 + Math.floor(Math.random() * 3), tt = t;
  for (let k = 0; k < n; k++) { i = Math.max(0, Math.min(sc.length - 1, i + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])); const f = root * Math.pow(2, sc[i] / 12), s = c.createBufferSource(); s.buffer = kitKS(c, f);
    const g = c.createGain(); g.gain.value = (v || 0.03) * (0.7 + Math.random() * 0.3); s.connect(g); g.connect(dest); s.start(tt); s.stop(tt + 1.6); tt += [0.22, 0.22, 0.33, 0.44, 0.66][Math.floor(Math.random() * 5)]; } return tt - t; }
function kitJet(c, dest, t, v) { const b = c.createBufferSource(); b.buffer = SND.pink || SND.noise; b.loop = true; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; const g = c.createGain(), D = 28;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v || 0.02, t + D * 0.5); g.gain.linearRampToValueAtTime(0, t + D); b.connect(lp); lp.connect(g);
  // it crosses the sky: given a panner, that one moves; given a bus, it gets one of its own above you (1.4 makes up for a panner's 0.7 an ear)
  let pn = dest; if (!dest.positionX) { const q = camera.position; pn = sndPanner(q.x, q.y + 400, q.z, 400); pn.connect(dest); g.gain.cancelScheduledValues(0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((v || 0.02) * 1.4, t + D * 0.5); g.gain.linearRampToValueAtTime(0, t + D); }
  if (pn.positionX) { const a = Math.random() * 6.283, x = pn.positionX.value, z = pn.positionZ.value, r = Math.max(300, Math.abs(pn.positionY.value - camera.position.y)) * 1.6; for (const [P, o, s] of [[pn.positionX, x, Math.cos(a)], [pn.positionZ, z, Math.sin(a)]]) { P.setValueAtTime(o - s * r, t); P.linearRampToValueAtTime(o + s * r, t + D); } }
  g.connect(pn); b.start(t); b.stop(t + D + 0.1); }
