// ===================== 18 ROOMS: DAYLIGHT THROUGH THE WINDOWS, ROOM AO, SUNBEAMS AND DUST (v50) =====================
// A place can describe its rooms (LOC.rooms) and the engine then does three things for every patched material inside them:
//  1. Daylight falls off away from the windows. Each window is treated as a rectangular area light: the form factor from a
//     point to the rectangle (Lambert's edge integral, horizon-clipped like a sphere light, Frostbite / Snyder) says how much
//     of the window a surface sees. The indirect light (the room capture and the hemisphere light) is scaled by that, relative
//     to a reference point in the room, so the side of a chair facing the window is bright, its back dark, and the far
//     corner of the room falls into shade, as in a photograph. Fades out after sunset (lamps take over).
//  2. Corner AO: where two walls, or a wall and the floor or ceiling, meet, the indirect light is darkened over ~30 cm.
//  3. Sunbeams (windows with beam: true): the sun's shafts through the window, ray-marched through the shadow map so the
//     glazing bars, the curtains and the buildings outside cut them as they cut the sunlit patch on the floor, with dust
//     motes drifting in them. Only where the sun really comes in.
// LOC.rooms = { boxes: [{ a: [x0, y0, z0], b: [x1, y1, z1], walls: 'xXyYzZ' (lower-case = the low face is a wall), ref: [x, y, z],
//   day: 1 }], windows: [{ room: i, o: [x, y, z], u: [..], v: [..], k: 1, beam: true }], beams: [windows] (instead of the windows marked beam),
//   gamma, lo, hi, ao, aoR, aoMin, dayEl: [e0, e1], beamK, motes, moteLen }. A window's o/u/v span its opening on the room's inner wall plane. At most 4 boxes and 8 windows; the first
//   box that contains a point wins, so list a room nested inside another first. Boxes should match the inner wall faces.
const ROOMS = { on: false, dayW: 0, beams: [] };
// (with a room capture, sceneEnv, a fourth: reflections in the capture's room are traced to its walls, see rmBoxProj)
const GLSL_ROOMS_PARS = `
uniform vec3 uRmA[4]; uniform vec3 uRmB[4]; uniform vec3 uRmFL[4]; uniform vec3 uRmFH[4]; uniform vec4 uRmRef[4];
uniform vec3 uWnO[8]; uniform vec3 uWnI[8]; uniform vec4 uWnR[8];
uniform float uRmN; uniform float uWnN; uniform vec4 uDLp; uniform vec4 uAOp;
float rmSphFF(float z, float s2){ s2 = clamp(s2, 1e-5, 0.999); if (z * z > s2) return s2 * max(z, 0.0);
  float st = sqrt(max(1.0 - z * z, 1e-6)), x = sqrt(1.0 / s2 - 1.0), y = clamp(-x * z / st, -1.0, 1.0), sy = st * sqrt(max(1.0 - y * y, 0.0));
  return max(((z * acos(y) - x * sy) * s2 + atan(sy / x)) * 0.31830989, 0.0); }
float rmVecFF(vec3 F, vec3 N){ float l = length(F); return l < 1e-6 ? 0.0 : rmSphFF(dot(F / l, N), l); }
`;
const GLSL_ROOMS = `
#ifdef ROOMS
{ vec3 wnS = inverseTransformDirection(geometry.normal, viewMatrix); float rmI = -1.0; vec3 ra = vec3(0.0), rb = vec3(0.0), rfl = vec3(0.0), rfh = vec3(0.0); vec4 rr = vec4(0.0);
  for (int i = 0; i < 4; i++) { if (float(i) >= uRmN) break; if (all(greaterThanEqual(vWPos, uRmA[i] - 0.03)) && all(lessThanEqual(vWPos, uRmB[i] + 0.03))) { rmI = float(i); ra = uRmA[i]; rb = uRmB[i]; rfl = uRmFL[i]; rfh = uRmFH[i]; rr = uRmRef[i]; break; } }
  if (rmI > -0.5) {
    vec3 an = abs(wnS), dl = max(vWPos - ra, 0.0), dh = max(rb - vWPos, 0.0);
    vec3 oc = (rfl * exp(-dl / uAOp.y) + rfh * exp(-dh / uAOp.y)) * (1.0 - an);
    float aoR = clamp(1.0 - uAOp.x * (oc.x + oc.y + oc.z), uAOp.z, 1.0);
    float ff = 0.0;
    for (int j = 0; j < 8; j++) { if (float(j) >= uWnN) break; if (abs(uWnR[j].x - rmI) > 0.5) continue;
      // only what stands in front of the opening sees it; the opening as a disc of the same area facing into the room
      // (exact on its axis, sin^2 of its angular radius = a / (a + d^2), a = area / pi; off the axis scaled by the cosine there)
      vec3 dv = uWnO[j] - vWPos; float d2 = dot(dv, dv), dpl = -dot(dv, uWnI[j]); if (dpl < 0.005) continue;
      float id = inversesqrt(d2), s2 = uWnR[j].z * dpl * id / (uWnR[j].z + d2);
      ff += rmSphFF(dot(dv * id, wnS), s2) * uWnR[j].y * smoothstep(0.005, 0.12, dpl); }
    float fr = rmVecFF(rr.xyz, wnS), rat = (ff + 0.004) / (fr + 0.004);
    float mW = mix(1.0, clamp(pow(rat, uDLp.y), uDLp.z, uDLp.w), uDLp.x * rr.w);
    irradiance *= mW * aoR; iblIrradiance *= mW * aoR; radiance *= mix(1.0, aoR, 0.7) * mix(1.0, mW, 0.3);
  } }
#endif
`;
// parallax-corrected reflections: inside the room that holds the room capture, a reflected ray is traced to the room's
// box and the capture is looked up towards that point, so the windows reflect in a glossy floor where they really are
// (an infinitely distant cube map paints them on at infinity, which in a headset reads as a picture, not a reflection)
function rmBoxOn(mat) { return typeof LOC !== 'undefined' && !!(LOC && LOC.rooms && LOC.sceneEnv && (!mat.envMap || (mat.userData && mat.userData.roomMirror))); }
// a framed mirror for nothing (v94): the material reads the room capture itself (sharp, HDR, already kept up to date) instead of its blurred copy,
// traced to the room's walls, so it moves with your head. Give LOC.sceneEnvRes 512 and leave the mirror's own mesh out of the capture (noEnv: it can't read what is being drawn)
function roomMirror(mat, o) { o = o || {}; mat.userData.roomMirror = true; mat.envMap = sceneEnvCube().texture; mat.envMapIntensity = o.intensity || 0.95; mat.roughness = 0; mat.metalness = 1;
  const obc = mat.onBeforeCompile; mat.onBeforeCompile = function (s, r) { obc.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.directSpecular = vec3(0.0);'); };   // no glint from the fill lights: they stand for daylight, there is nothing there to see
  const pk = mat.customProgramCacheKey; mat.customProgramCacheKey = function () { return pk.call(this) + 'M'; }; return mat; }
function rmBoxChunk() {
  return 'uniform vec3 uEnvP; uniform vec3 uEnvA; uniform vec3 uEnvB; uniform float uEnvBox;\n' +
    'vec3 rmBoxProj(vec3 r){ if (uEnvBox < 0.5 || any(lessThan(vWPos, uEnvA - 0.05)) || any(greaterThan(vWPos, uEnvB + 0.05))) return r; vec3 iv = 1.0 / (r + vec3(1e-6)); vec3 t1 = (uEnvA - vWPos) * iv, t2 = (uEnvB - vWPos) * iv, tm = max(t1, t2); float t = max(min(min(tm.x, tm.y), tm.z), 0.0); return normalize(vWPos + r * t - uEnvP); }\n' +
    THREE.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );', 'reflectVec = inverseTransformDirection( reflectVec, viewMatrix ); reflectVec = rmBoxProj( reflectVec );');
}
// the same maths in JS (the per-room reference): the window's vector form factor from P, as the shader's equivalent disc
function rmV3(a) { return new THREE.Vector3(a[0], a[1], a[2]); }
function rmWinGeo(w, box) { const U = rmV3(w.u), V = rmV3(w.v), c = rmV3(w.o).addScaledVector(U, 0.5).addScaledVector(V, 0.5), n = U.clone().cross(V), ap = n.length() / Math.PI; n.normalize();
  if (box && n.dot(rmV3(box.a).add(rmV3(box.b)).multiplyScalar(0.5).sub(c)) < 0) n.negate(); return { c, n, ap }; }
function rmVecWin(P, w, box) { const G = rmWinGeo(w, box), dv = G.c.clone().sub(P), d2 = dv.lengthSq(), dpl = -dv.dot(G.n); if (dpl < 0.005) return new THREE.Vector3();
  return dv.multiplyScalar(1 / Math.sqrt(d2)).multiplyScalar(G.ap * dpl / Math.sqrt(d2) / (G.ap + d2)); }
function roomsSetup() {
  const R = LOC.rooms, U = SHU; ROOMS.on = false; ROOMS.beams = []; U.uRmN.value = 0; U.uWnN.value = 0; U.uEnvBox.value = 0; if (!R || !R.boxes) return;
  const boxes = R.boxes.slice(0, 4), wins = (R.windows || []).slice(0, 8);
  boxes.forEach((b, i) => { U.uRmA.value[i].set(b.a[0], b.a[1], b.a[2]); U.uRmB.value[i].set(b.b[0], b.b[1], b.b[2]); const w = b.walls === undefined ? 'xXyYzZ' : b.walls;
    U.uRmFL.value[i].set(w.includes('x') ? 1 : 0, w.includes('y') ? 1 : 0, w.includes('z') ? 1 : 0); U.uRmFH.value[i].set(w.includes('X') ? 1 : 0, w.includes('Y') ? 1 : 0, w.includes('Z') ? 1 : 0);
    const ref = rmV3(b.ref || [(b.a[0] + b.b[0]) / 2, b.a[1] + 1.1, (b.a[2] + b.b[2]) / 2]), F = new THREE.Vector3(); let n = 0;
    wins.forEach(w => { if (w.room !== i) return; F.addScaledVector(rmVecWin(ref, w, b), w.k === undefined ? 1 : w.k); n++; });
    U.uRmRef.value[i].set(F.x, F.y, F.z, n ? (b.day === undefined ? 1 : b.day) : 0); });
  wins.forEach((w, j) => { const G = rmWinGeo(w, boxes[w.room]); U.uWnO.value[j].copy(G.c); U.uWnI.value[j].copy(G.n); U.uWnR.value[j].set(w.room, w.k === undefined ? 1 : w.k, G.ap, 0); });
  U.uRmN.value = boxes.length; U.uWnN.value = wins.length;
  U.uDLp.value.set(1, R.gamma === undefined ? 0.6 : R.gamma, R.lo === undefined ? 0.38 : R.lo, R.hi === undefined ? 1.8 : R.hi);
  U.uAOp.value.set(R.ao === undefined ? 0.34 : R.ao, R.aoR === undefined ? 0.3 : R.aoR, R.aoMin === undefined ? 0.5 : R.aoMin, 0);
  ROOMS.on = true;
  { const P = [LOC.sceneEnvX || 0, LOC.sceneEnvY || 4.5, LOC.sceneEnvZ || 0], bx = R.envBox || boxes.find(b => P.every((v, k) => v >= b.a[k] && v <= b.b[k]));
    U.uEnvBox.value = LOC.sceneEnv && bx ? 1 : 0; U.uEnvP.value.set(P[0], P[1], P[2]); if (bx) { U.uEnvA.value.set(bx.a[0], bx.a[1], bx.a[2]); U.uEnvB.value.set(bx.b[0], bx.b[1], bx.b[2]); } }
  (R.beams || wins.filter(w => w.beam)).forEach(w => ROOMS.beams.push(rmBeam(w, boxes[w.room], R)));
}
function roomsTick(el) {
  if (!ROOMS.on) return; const R = LOC.rooms, de = R.dayEl || [-7, 3];
  ROOMS.dayW = sstep(de[0], de[1], el) * (1 - 0.35 * ENV.dark); SHU.uDLp.value.x = ROOMS.dayW;
  if (ROOMS.beams.length) rmBeamsTick(el);
}
// ---------- sunbeams ----------
const GLSL_BEAM_COMMON = `
uniform vec3 uO; uniform vec3 uU; uniform vec3 uV; uniform vec3 uD; uniform vec3 uRa; uniform vec3 uRb; uniform mat3 uMi;
uniform sampler2D tSh; uniform mat4 mSh; uniform float uShOn; uniform float uK;
float bmShadow(vec3 p){ vec4 c = mSh * vec4(p, 1.0); c.xyz /= c.w; float inF = step(0.0, c.x) * step(c.x, 1.0) * step(0.0, c.y) * step(c.y, 1.0) * step(c.z, 1.0);
  float d = unpackRGBAToDepth(texture2D(tSh, clamp(c.xy, 0.0, 1.0))); return mix(1.0, step(c.z - 0.0006, d), inF * uShOn); }
float bmExit(vec3 p, vec3 d){ vec3 iv = 1.0 / (d + vec3(1e-6)); vec3 t1 = (uRa - p) * iv, t2 = (uRb - p) * iv, tm = max(t1, t2); return max(min(min(tm.x, tm.y), tm.z), 0.0); }
`;
const BEAM_VS = `#include <packing>
` + GLSL_BEAM_COMMON + `attribute vec3 aB; uniform vec3 uNi; varying vec3 vW;
// the near cap sits 2.5 cm inside the room: on the window's own plane it was coplanar with the inner wall face round the
// opening (an arch's corners inside the window's rectangle) and z-fought there, a flickering patch round the arch in the headset (v58)
void main(){ vec3 p0 = uO + uU * aB.x + uV * aB.y + uNi * 0.025; vec3 pe = p0 + uD * 0.02, iv = 1.0 / (uD + vec3(1e-6)), tm = max((uRa - pe) * iv, (uRb - pe) * iv);
  // the far cap stops short of the wall it reaches by at least 1.5 cm measured square to that wall (3 cm along a grazing light was a few mm)
  float te = max(min(min(tm.x, tm.y), tm.z), 0.0), dn = tm.x <= min(tm.y, tm.z) ? abs(uD.x) : (tm.y <= tm.z ? abs(uD.y) : abs(uD.z));
  vec3 p = p0 + uD * max(te + 0.02 - max(0.05, 0.015 / max(dn, 0.05)), 0.0) * aB.z; vW = p;
  gl_Position = uK > 1e-5 ? projectionMatrix * viewMatrix * vec4(p, 1.0) : vec4(0.0, 0.0, -2.0, 1.0); }`;
const BEAM_FS = `#include <packing>
` + GLSL_BEAM_COMMON + `uniform vec3 uSunCol; uniform float uTime; uniform float uSteps; varying vec3 vW;
float bmH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bmN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(bmH(i), bmH(i + vec2(1.0, 0.0)), f.x), mix(bmH(i + vec2(0.0, 1.0)), bmH(i + vec2(1.0, 1.0)), f.x), f.y); }
void main(){
  vec3 ro = cameraPosition, rd = vW - ro; float L = length(rd); rd /= L;
  vec3 q0 = uMi * (ro - uO), qd = uMi * rd;
  vec3 iv = 1.0 / (qd + vec3(1e-7)); vec3 s1 = -q0 * iv, s2 = (vec3(1.0) - q0) * iv; vec3 smn = min(s1, s2), smx = max(s1, s2);
  float l0 = max(max(smn.x, smn.y), 0.0), l1 = min(min(smx.x, smx.y), L);
  if (qd.z > 1e-7) l0 = max(l0, -q0.z / qd.z); else if (qd.z < -1e-7) l1 = min(l1, -q0.z / qd.z); else if (q0.z < 0.0) discard;
  { vec3 jv = 1.0 / (rd + vec3(1e-7)); vec3 t1 = (uRa - ro) * jv, t2 = (uRb - ro) * jv, tn = min(t1, t2), tx = max(t1, t2); l0 = max(l0, max(max(tn.x, tn.y), tn.z)); l1 = min(l1, min(min(tx.x, tx.y), tx.z)); }
  if (l1 <= l0 + 1e-4) discard;
  float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), dl = (l1 - l0) / uSteps, acc = 0.0;
  for (int i = 0; i < 10; i++) { if (float(i) >= uSteps) break; float l = l0 + (float(i) + jit) * dl; vec3 q = q0 + qd * l;
    float e = smoothstep(0.0, 0.035, q.x) * smoothstep(1.0, 0.965, q.x) * smoothstep(0.0, 0.035, q.y) * smoothstep(1.0, 0.965, q.y);
    acc += bmShadow(ro + rd * l) * e * smoothstep(0.2, 1.5, l); }   // the air right round the eye is left out: sitting in a beam, it would veil the whole view
  { vec3 qm = q0 + qd * (0.5 * (l0 + l1)); acc *= 0.65 + 0.7 * bmN(qm.xy * vec2(7.0, 5.0) + vec2(uTime * 0.05, -uTime * 0.03) + qm.z * 0.6); }
  float dens = acc * dl, mu = dot(rd, -uD), g = 0.25, ph = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * mu, 1.5) * 0.25 + 0.12;
  // v93: looking towards the sun you look down the whole length of the beam, and it laid a white veil over the view it comes from (the Maldives sunset from the living room, the library's garden); beams show from the side and clear in front of the sun
  ph *= mix(1.0, 0.16, smoothstep(0.3, 0.92, mu));
  gl_FragColor = vec4(uSunCol * dens * uK * ph, 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;
const MOTE_VS = `#include <packing>
` + GLSL_BEAM_COMMON + `attribute vec4 aM; uniform float uTime; uniform float uScale; uniform float uLen; varying float vA;
void main(){
  float t = uTime, ph = aM.w * 37.0;
  vec3 q = vec3(fract(aM.x + 0.012 * sin(t * 0.07 + ph) + t * 0.0021), fract(aM.y - t * (0.004 + 0.004 * aM.w) + 0.01 * sin(t * 0.11 + ph * 1.3)), aM.z);
  vec3 p0 = uO + uU * q.x + uV * q.y; float te = bmExit(p0 + uD * 0.02, uD); vec3 p = p0 + uD * te * q.z;
  p += vec3(sin(t * 0.31 + ph), sin(t * 0.23 + ph * 1.7), cos(t * 0.27 + ph * 0.9)) * 0.03;
  vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = uK > 1e-5 ? projectionMatrix * mv : vec4(0.0, 0.0, -2.0, 1.0);
  float d = -mv.z, e = smoothstep(0.0, 0.06, q.x) * smoothstep(1.0, 0.94, q.x) * smoothstep(0.0, 0.06, q.y) * smoothstep(1.0, 0.94, q.y);
  float tw = pow(0.5 + 0.5 * sin(t * (0.8 + aM.w * 1.6) + ph), 3.0);
  vec3 rd = normalize(p - cameraPosition); float mu = dot(rd, -uD), ph2 = 0.25 + 1.6 * pow(max(mu, 0.0), 6.0);
  vA = bmShadow(p) * e * (0.25 + 0.75 * tw) * ph2 * smoothstep(0.35, 0.9, d) * (1.0 - smoothstep(4.0, 7.0, d)) * step(q.z * te, uLen);
  gl_PointSize = clamp((0.0022 + 0.0016 * aM.w) * uScale / max(d, 0.2), 1.0, 4.0); }`;
const MOTE_FS = `uniform vec3 uSunCol; uniform float uK; varying float vA;
void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0 || vA < 0.003) discard; gl_FragColor = vec4(uSunCol * vA * uK * 0.9 * (1.0 - r), 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;
function rmBeam(w, box, R) {
  const U = Object.assign({}, SHU, { uO: { value: rmV3(w.o) }, uU: { value: rmV3(w.u) }, uV: { value: rmV3(w.v) }, uD: { value: new THREE.Vector3(0, -1, 0) }, uRa: { value: rmV3(box.a) }, uRb: { value: rmV3(box.b) },
    uMi: { value: new THREE.Matrix3() }, uNi: { value: (() => { const n = rmV3(w.u).cross(rmV3(w.v)).normalize(); if (n.dot(rmV3(box.a).add(rmV3(box.b)).multiplyScalar(0.5).sub(rmV3(w.o))) < 0) n.negate(); return n; })() }, tSh: { value: null }, mSh: { value: sunLight.shadow.matrix }, uShOn: { value: 0 }, uK: { value: 2e-5 }, uSteps: { value: 8 }, uScale: HALO_SCALE, uLen: { value: R.moteLen || 4.5 } });
  // the beam's volume: the window's rectangle (aB.z = 0) and the same corners carried along the light to where it leaves the room (aB.z = 1)
  const c = [[0, 0], [1, 0], [1, 1], [0, 1]], pos = [], ab = [], idx = [];
  for (let z = 0; z < 2; z++) for (const [a, b] of c) { pos.push(0, 0, 0); ab.push(a, b, z); }
  const quad = (a, b, cc, d) => idx.push(a, b, cc, a, cc, d); quad(0, 1, 2, 3); quad(4, 7, 6, 5); quad(0, 4, 5, 1); quad(1, 5, 6, 2); quad(2, 6, 7, 3); quad(3, 7, 4, 0);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aB', new THREE.Float32BufferAttribute(ab, 3));
  // drawn from the inside (back faces): the far faces lie on the room's walls and floor, so they pass the depth test there,
  // and the march runs from the eye (or where the ray enters the shaft) to that face. Wound so its outward side faces away from the room's light.
  if (rmV3(w.u).cross(rmV3(w.v)).dot(rmV3(box.a).add(rmV3(box.b)).multiplyScalar(0.5).sub(rmV3(w.o))) > 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  g.setIndex(idx);
  const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: BEAM_VS, fragmentShader: BEAM_FS, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 4; mesh.userData.noEnv = true; scene.add(mesh);
  // dust motes: fixed coordinates across the window (x, y) and along the light (z, as a share of the way to the far wall)
  const N = R.motes === undefined ? Math.round(clamp(Math.hypot(...w.u) * Math.hypot(...w.v) * 260, 120, 900)) : R.motes, am = new Float32Array(N * 4), mp = new Float32Array(N * 3);
  let s = 12345 + Math.round(w.o[0] * 977 + w.o[2] * 131); const rr = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < N; i++) { am[i * 4] = rr(); am[i * 4 + 1] = rr(); am[i * 4 + 2] = Math.pow(rr(), 1.4); am[i * 4 + 3] = rr(); }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3)); mg.setAttribute('aM', new THREE.BufferAttribute(am, 4));
  const mm = new THREE.ShaderMaterial({ uniforms: U, vertexShader: MOTE_VS, fragmentShader: MOTE_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(mg, mm); pts.frustumCulled = false; pts.renderOrder = 5; pts.userData.noEnv = true; scene.add(pts);
  return { w, U, mesh, pts, k: w.beamK || R.beamK || 1, n: rmV3(w.u).cross(rmV3(w.v)).normalize() };
}
const _bmD = new THREE.Vector3(), _bmM = new THREE.Matrix4(), _bmC = new THREE.Vector3();
function rmBeamsTick(el) {
  const sd = SHU.uSunDir.value, sunK = sstep(-0.5, 2.5, el) * (1 - ENV.dark) * (1 - 0.6 * sstep(0.35, 0.9, ENV.cloud)) * (LOC.sunDim ? LOC.sunDim(ENV.time) : 1), sm = sunLight.shadow.map;
  _bmD.copy(sd).negate();
  for (const B of ROOMS.beams) {
    const U = B.U, n = B.n, into = n.dot(_bmD) * (n.dot(_bmC.copy(U.uRa.value).add(U.uRb.value).multiplyScalar(0.5).sub(U.uO.value)) > 0 ? 1 : -1);
    U.uD.value.copy(_bmD); U.tSh.value = sm ? sm.texture : null; U.uShOn.value = sm ? 1 : 0;
    U.uK.value = Math.max(into > 0.02 ? sunK * B.k * 0.07 * sstep(0.02, 0.12, into) : 0, (B.warm = (B.warm || 0) + 1) < 30 ? 2e-5 : 0);
    U.uSteps.value = XR.on ? 5 : 9;
    _bmM.makeBasis(U.uU.value, U.uV.value, _bmD); U.uMi.value.setFromMatrix4(_bmM).invert();
  }
}
// furniture grounding: a soft contact shade on the floor round every collider (chairs, tables, beds, sofas), for places
// that ask for it (LOC.autoAO = { str, r, max }); added to the site map's AO before it is baked
function roomsAutoAO(ao, W, H, sx, sz) {
  const A = LOC.autoAO; if (!A) return; const str = A.str === undefined ? 0.38 : A.str, r = A.r === undefined ? 0.22 : A.r, mx = A.max === undefined ? 1.8 : A.max, skip = A.skip || [];
  const put = (x0, z0, x1, z1, f) => { const i0 = Math.max(0, Math.floor((x0 - SITE.x0) / sx)), i1 = Math.min(W - 1, Math.ceil((x1 - SITE.x0) / sx)), j0 = Math.max(0, Math.floor((z0 - SITE.z0) / sz)), j1 = Math.min(H - 1, Math.ceil((z1 - SITE.z0) / sz));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = f(SITE.x0 + (i + 0.5) * sx, SITE.z0 + (j + 0.5) * sz); if (d < r * 2.5) ao[j * W + i] *= 1 - str * (d <= 0 ? 1 : Math.exp(-(d / r) * (d / r))); } };
  for (const c of COLL.circ) { if (c.r > mx || skip.includes(c.tag)) continue; const R2 = c.r + r * 2.5; put(c.x - R2, c.z - R2, c.x + R2, c.z + R2, (x, z) => Math.hypot(x - c.x, z - c.z) - c.r); }
  for (const q of COLL.rect) { if (q.hw > mx || q.hd > mx || skip.includes(q.tag)) continue; const cs = Math.cos(q.rot), sn = Math.sin(q.rot), R2 = Math.hypot(q.hw, q.hd) + r * 2.5;
    put(q.x - R2, q.z - R2, q.x + R2, q.z + R2, (x, z) => { const dx = x - q.x, dz = z - q.z, lx = Math.abs(dx * cs - dz * sn) - q.hw, lz = Math.abs(dx * sn + dz * cs) - q.hd; return lx > 0 || lz > 0 ? Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) : Math.max(lx, lz); }); }
}
