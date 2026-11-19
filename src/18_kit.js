// ===================== 18 KIT: BUILDING BLOCKS FOR NEW PLACES (taken from the country house) =====================
// Textures: kitCv, kitImg, kitImgTex (cut-outs keep their alpha), kitTM (texMat with a plain fallback).
// Geometry: kitP (pieces in an object's own frame, local +z = its front), kitLathe, kitStripG (texture along a strip),
//   walls: kitWall('z'|'x', coord, inward sign) then kitOnWall / kitWM / kitWallRect (world-aligned UVs) / kitWallBox / kitBeadRect,
//   kitFrame (picture in a bevelled frame), kitLamp (table lamp with light, halo, pool and tap), kitRoundTable, kitChair.
// Effects (each returns an object with update(...)): kitFire, kitSteam, kitSnow, kitSkyDome, kitMirror.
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
  for (const k of ['uGrOn', 'uGrLift', 'uGrGain', 'uGrGam', 'uGrSat', 'uGrCon', 'uGradeN']) if (SHU[k]) U[k] = SHU[k];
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
