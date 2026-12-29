// ===================== 74 LYNGEN: THE AURORA (curtains, their diffuse glow and pulsating patches, and the night's own rhythm) =====================
// Each curtain is a real sheet in the sky (in km, in "aurora space": x magnetic east, z magnetic south, y up, the eye at the origin). It hangs
// along a wavy east–west line from a sharp lower edge near 100 km up to 200–350 km, leaning south with height along the field lines (12° from
// vertical at 70°N), and Earth's curvature takes the far ones down to the horizon. Every vertex is pushed out along its own direction to uRad
// from the eye ("at infinity"): mountains hide the curtains, both eyes see them alike, and the water's capture sees them from its own point.
// Brightness goes with the path through the sheet, so folds seen edge-on blaze; green at the foot, fading to a dim red high up, and a pink
// fringe along the lower edge in a storm. Rays are fine streaks along the sheet that drift and flicker. Straight overhead the perspective
// gathers the rays into the corona by itself.
const LY_AN = 6, LY_ANS = 360, LY_ANV = 10, LY_AUR_LEN = 1000, LY_MAG_N = 12;
const LY_FOLD = `
float lyFold(float x, float ph, float sd){ return 0.55 * sin(x * 0.011 + ph + sd) + 0.3 * sin(x * 0.027 - ph * 1.6 + sd * 2.3) + 0.15 * sin(x * 0.061 + ph * 2.7 + sd * 4.1) + 0.06 * sin(x * 0.15 - ph * 4.3 + sd * 1.7); }
float lyFoldD(float x, float ph, float sd){ return 0.00605 * cos(x * 0.011 + ph + sd) + 0.0081 * cos(x * 0.027 - ph * 1.6 + sd * 2.3) + 0.00915 * cos(x * 0.061 + ph * 2.7 + sd * 4.1) + 0.009 * cos(x * 0.15 - ph * 4.3 + sd * 1.7); }
float lyFold2(float x, float ph, float sd){ return 0.55 * sin(x * 0.011 + ph + sd) + 0.3 * sin(x * 0.027 - ph * 1.6 + sd * 2.3); }
`;
const LY_AUR_VS = `attribute vec3 aC; uniform vec4 uA[6]; uniform vec4 uB[6]; uniform mat3 uRot; uniform float uRad; uniform float uLen;
varying float vH; varying float vV; varying float vX; varying float vB; varying float vEdge; varying float vSeed; varying float vRay; varying float vEnv;
` + LY_FOLD + `
void main(){
  int i = int(aC.z + 0.5); vec4 A = uA[i]; vec4 Bv = uB[i];
  float s = aC.x; float x = uLen * s * (0.12 + 0.88 * s * s) + Bv.z; float sd = Bv.w;
  float z0 = A.x + A.w * lyFold(x, Bv.x, sd); float dz = A.w * lyFoldD(x, Bv.x, sd);
  float hb = 100.0 + 6.0 * sin(x * 0.02 + sd * 3.0 + Bv.x * 0.3); float Hx = A.z * (0.65 + 0.35 * sin(x * 0.0085 + sd * 5.0 + Bv.x * 0.2));
  float hh = Hx * pow(aC.y, 1.5); float z = z0 + hh * 0.21; float y = hb + hh - (x * x + z * z) / 12742.0;
  vec3 da = normalize(vec3(x, y, z)); vec3 nrm = normalize(vec3(-dz, 0.0, 1.0));
  vEdge = 1.0 / (0.42 + abs(dot(da, nrm)));
  vEnv = (1.0 - smoothstep(uLen * 0.62, uLen, abs(x - Bv.z))) * (0.55 + 0.45 * sin(x * 0.0045 + sd * 2.0 + Bv.x * 0.15)) * smoothstep(-0.03, 0.12, da.y);
  vH = hh; vV = aC.y; vX = x; vB = A.y; vSeed = sd; vRay = Bv.y;
  gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + (uRot * da) * uRad, 1.0);
}`;
const LY_AUR_FS = `uniform float uI; uniform float uPink; uniform float uTime; uniform float uFlick;
varying float vH; varying float vV; varying float vX; varying float vB; varying float vEdge; varying float vSeed; varying float vRay; varying float vEnv;
float lyH1(float n){ return fract(sin(n) * 43758.5453); }
float lyN1(float x){ float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(lyH1(i), lyH1(i + 1.0), f); }
void main(){
  // rays: streaks along the sheet that drift and flicker; the fine ones fade before they get smaller than a pixel
  float fx = fwidth(vX);
  float r1 = lyN1(vX * 0.11 + vSeed * 13.0 + vRay * 0.3), r2 = lyN1(vX * 0.43 - vSeed * 7.0 - vRay * 0.9), r3 = lyN1(vX * 1.7 + vSeed * 3.0 + vRay * 2.1);
  float k2 = 1.0 - smoothstep(0.6, 2.2, fx * 0.43), k3 = 1.0 - smoothstep(0.6, 2.2, fx * 1.7);
  float rays = 0.25 + 0.75 * (r1 * 0.45 + mix(0.5, r2, k2) * 0.35 + mix(0.5, r3, k3) * 0.2); rays = pow(rays, 2.8) * 2.6;
  rays *= 1.0 - uFlick * 0.45 * lyN1(vX * 0.31 + uTime * 2.3 + vSeed * 5.0);
  // the curtain: a sharp lower edge, its brightest band just above, fading upwards to a ragged top
  float top = 1.0 - smoothstep(0.3 + 0.35 * r1, 1.0, vV);
  float prof = smoothstep(0.0, 2.5, vH) * (exp(-vH / 40.0) * 0.9 + exp(-vH / 140.0) * 0.1) * top;
  float redK = smoothstep(45.0, 170.0, vH) * top;
  vec3 col = vec3(0.12, 1.0, 0.24) * prof + vec3(0.85, 0.1, 0.28) * redK * 0.24 + vec3(1.0, 0.16, 0.55) * exp(-vH / 2.0) * uPink * 0.8;
  col *= rays * vB * vEdge * vEnv * uI;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;
const LY_GLOW_FS = `uniform vec4 uA[6]; uniform vec4 uB[6]; uniform mat3 uRotT; uniform float uI; uniform float uPulse; uniform float uTime; uniform float uDiff; uniform float uLen; varying vec3 vD;
` + LY_FOLD + GLSL_NOISE + `
void main(){
  vec3 v = normalize(vD); vec3 va = uRotT * v; float e = max(va.y, 0.004); const float R = 6371.0;
  // where the view ray meets the 110 km shell (the curtains' feet) and the 240 km shell (their red tops)
  float s1 = -R * e + sqrt(R * R * e * e + 2.0 * R * 110.0 + 12100.0); vec2 p1 = va.xz * s1;
  float s2 = -R * e + sqrt(R * R * e * e + 2.0 * R * 240.0 + 57600.0); vec2 p2 = va.xz * s2;
  float g = 0.0, r = 0.0;
  for (int i = 0; i < 6; i++) { vec4 A = uA[i]; vec4 Bv = uB[i]; if (A.y < 0.01) continue;
    float d1 = (p1.y - A.x - A.w * lyFold2(p1.x, Bv.x, Bv.w)) / 75.0; g += A.y * exp(-d1 * d1) * (1.0 - smoothstep(uLen * 0.6, uLen, abs(p1.x - Bv.z)));
    float d2 = (p2.y - A.x - A.w * lyFold2(p2.x, Bv.x, Bv.w) - 40.0) / 140.0; r += A.y * exp(-d2 * d2); }
  // pulsating aurora: soft patches that blink on and off, each to its own slow beat
  vec2 q = p1 / 42.0 + vec2(uTime * 0.008, 0.0); vec2 cid = floor(q * 0.5); float hs = fract(sin(dot(cid, vec2(41.3, 289.1))) * 43758.5453);
  float pat = smoothstep(0.45, 0.72, vn(q * 1.2 + hs * 7.0)); float ph = fract(uTime / (4.0 + hs * 9.0) + hs);
  float blink = smoothstep(0.0, 0.07, ph) * (1.0 - smoothstep(0.26 + hs * 0.2, 0.4 + hs * 0.2, ph)); float pul = pat * blink * uPulse * exp(-length(p1) / 520.0);
  float ext = smoothstep(-0.02, 0.15, va.y);
  vec3 c = (vec3(0.12, 1.0, 0.4) * (g * 0.045 * uDiff + pul * 0.3) + vec3(0.8, 0.12, 0.3) * r * 0.006 * uDiff) * ext * uI;
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;
function lyAurRot() {
  const r = (LY_MAG_N - LY.BEAR) * DEG, ex = new THREE.Vector3(Math.sin(r + PI / 2), 0, -Math.cos(r + PI / 2)), ez = new THREE.Vector3(Math.sin(r + PI), 0, -Math.cos(r + PI));
  const M = new THREE.Matrix3().set(ex.x, 0, ez.x, ex.y, 1, ez.y, ex.z, 0, ez.z); return [M, M.clone().transpose()];
}
function buildLyAurora() {
  const [Rm, RmT] = lyAurRot(), A = [], B = []; for (let i = 0; i < LY_AN; i++) { A.push(new THREE.Vector4(0, 0, 100, 10)); B.push(new THREE.Vector4(0, 0, 0, i * 1.37 + 0.4)); }
  const U = LY.aurU = { uA: { value: A }, uB: { value: B }, uRot: { value: Rm }, uRotT: { value: RmT }, uRad: { value: 90000 }, uLen: { value: LY_AUR_LEN }, uI: { value: 0 }, uPink: { value: 0 }, uTime: SHU.uTime, uFlick: { value: 0 }, uPulse: { value: 0 }, uDiff: { value: 1 } };
  for (const k of ['uGrOn', 'uGrLift', 'uGrGain', 'uGrGam', 'uGrSat', 'uGrCon', 'uGrTame', 'uGrSoft', 'uGradeN']) if (SHU[k]) U[k] = SHU[k];
  // the curtains: one mesh, six sheets of LY_ANS × LY_ANV quads
  { const pos = [], ac = [], idx = []; let base = 0;
    for (let c = 0; c < LY_AN; c++) { for (let i = 0; i <= LY_ANS; i++) for (let j = 0; j <= LY_ANV; j++) { pos.push(0, 0, 0); ac.push(-1 + 2 * i / LY_ANS, j / LY_ANV, c); }
      for (let i = 0; i < LY_ANS; i++) for (let j = 0; j < LY_ANV; j++) { const a = base + i * (LY_ANV + 1) + j, b = a + LY_ANV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } base += (LY_ANS + 1) * (LY_ANV + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(ac, 3)); g.setIndex(idx);
    const m = new THREE.ShaderMaterial({ uniforms: U, vertexShader: LY_AUR_VS, fragmentShader: LY_AUR_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, extensions: { derivatives: true } });
    const ms = new THREE.Mesh(g, m); ms.frustumCulled = false; ms.renderOrder = -6; ms.userData.noEnv = true; scene.add(ms); LY.aurMesh = ms; }
  // the diffuse glow round the arcs and the pulsating patches: a sphere at "infinity"
  { const g = new THREE.SphereGeometry(1, 48, 24), m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'uniform float uRad; varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(cameraPosition + position * uRad * 0.98, 1.0); }', fragmentShader: LY_GLOW_FS });
    const ms = new THREE.Mesh(g, m); ms.frustumCulled = false; ms.renderOrder = -7; ms.userData.noEnv = true; scene.add(ms); LY.glowMesh = ms; }
  LY.aur = { mode: 'auto', t: 0, C: [], pink: 0, pulse: 0, diff: 0.6, fs: 0.02, rs: 0.1, flick: 0 };
  for (let i = 0; i < LY_AN; i++) LY.aur.C.push({ d: -500, b: 0, H: 90, A: 10, ph: i * 2.1, rp: i * 5.3, xc: [0, 180, -220, 320, -120, 60][i], sd: i * 1.37 + 0.4 });
  if (LY.refl) { LY.refl.inc.add(LY.aurMesh); LY.refl.inc.add(LY.glowMesh); }
  lyAurState(0, true);
}
// ---------- the night's rhythm: a quiet arc low in the north brightens and drifts south, breaks up into dancing curtains, bursts into a corona
// overhead, fades to pulsating patches, and settles back into a quiet arc (about five and a half minutes round, in "auto") ----------
// C: per curtain [north offset km (- = north), brightness, height km, fold amplitude km]
const LY_AUR_PH = [
  { t: 0, C: [[-430, 0.5, 90, 10], [-540, 0.22, 70, 8], [-300, 0, 80, 10], [-600, 0, 80, 10], [-250, 0, 80, 10], [-650, 0, 70, 8]], fs: 0.02, rs: 0.12, pink: 0, pulse: 0, diff: 0.6, flick: 0.05 },
  { t: 70, C: [[-240, 0.95, 150, 26], [-340, 0.6, 110, 18], [-160, 0.3, 90, 14], [-480, 0.2, 80, 10], [-200, 0, 80, 10], [-600, 0.1, 70, 8]], fs: 0.05, rs: 0.5, pink: 0.1, pulse: 0, diff: 0.9, flick: 0.15 },
  { t: 140, C: [[-70, 1.35, 220, 58], [-140, 1.05, 180, 44], [5, 0.85, 200, 50], [-260, 0.7, 140, 30], [-30, 0.6, 160, 40], [-380, 0.35, 100, 20]], fs: 0.22, rs: 2.6, pink: 1.0, pulse: 0, diff: 1.3, flick: 0.7 },
  { t: 195, C: [[22, 1.05, 240, 66], [-28, 0.8, 220, 58], [70, 0.6, 200, 52], [-95, 0.6, 180, 44], [130, 0.35, 160, 36], [-190, 0.4, 140, 28]], fs: 0.3, rs: 3.4, pink: 0.6, pulse: 0.2, diff: 1.2, flick: 0.85 },
  { t: 240, C: [[170, 0.45, 120, 30], [120, 0.32, 100, 24], [230, 0.25, 90, 20], [60, 0, 80, 10], [260, 0, 80, 10], [-500, 0.12, 70, 8]], fs: 0.06, rs: 0.4, pink: 0, pulse: 1.0, diff: 0.8, flick: 0.2 },
  { t: 292, C: [[-480, 0.32, 80, 9], [-560, 0.12, 70, 8], [300, 0.05, 80, 10], [-600, 0, 80, 10], [-250, 0, 80, 10], [-650, 0, 70, 8]], fs: 0.02, rs: 0.12, pink: 0, pulse: 0.3, diff: 0.6, flick: 0.05 }];
const LY_AUR_T = 330;
// the held displays for the panel's Quiet / Dancing / Corona
const LY_AUR_HOLD = {
  quiet: { C: [[-250, 0.85, 140, 22], [-350, 0.5, 105, 16], [-170, 0.25, 90, 12], [-480, 0.18, 80, 10], [-200, 0, 80, 10], [-600, 0.08, 70, 8]], fs: 0.035, rs: 0.3, pink: 0, pulse: 0, diff: 0.85, flick: 0.1 },
  dance: { C: [[-120, 1.35, 220, 60], [-190, 1.05, 180, 46], [-60, 0.85, 200, 50], [-300, 0.7, 140, 30], [-90, 0.55, 160, 40], [-420, 0.35, 100, 20]], fs: 0.24, rs: 2.8, pink: 1.0, pulse: 0, diff: 1.3, flick: 0.75 },
  corona: LY_AUR_PH[3] };
function lyAurTarget() { const S = LY.aur; if (S.mode !== 'auto') return LY_AUR_HOLD[S.mode] || LY_AUR_HOLD.quiet; const t = S.t % LY_AUR_T; let k = 0; while (k < LY_AUR_PH.length - 1 && t >= LY_AUR_PH[k + 1].t) k++; return LY_AUR_PH[k]; }
function lyAurPhaseName() { const S = LY.aur; if (!S) return ''; if (S.mode !== 'auto') return S.mode; const t = S.t % LY_AUR_T; return t < 70 ? 'a quiet arc' : t < 140 ? 'brightening' : t < 195 ? 'breaking up' : t < 240 ? 'a corona overhead' : t < 292 ? 'pulsating' : 'settling'; }
function lyAurState(dt, snap) {
  const S = LY.aur; if (!S) return; S.t += dt * clamp(((LY.aurVis || 0) - 0.03) / 0.7, 0, 1); const T = lyAurTarget(), e = tau => snap ? 1 : 1 - Math.exp(-dt / tau), tt = ENV.time;
  S.fs += (T.fs - S.fs) * e(4); S.rs += (T.rs - S.rs) * e(4); S.pink += (T.pink - S.pink) * e(5); S.pulse += (T.pulse - S.pulse) * e(6); S.diff += (T.diff - S.diff) * e(5); S.flick += (T.flick - S.flick) * e(4);
  S.C.forEach((c, i) => { const [d, b, H, A] = T.C[i], wob = 25 * Math.sin(tt / (70 + i * 13) + i * 2.1) * (0.5 + 0.5 * S.fs / 0.3);
    if (c.b < 0.03 && b > c.b) c.d = d + wob; else c.d += (d + wob - c.d) * e(14);
    c.b += (b - c.b) * e(3); c.H += (H - c.H) * e(6); c.A += (A - c.A) * e(6); c.ph += S.fs * (0.8 + 0.1 * i) * dt; c.rp += S.rs * (0.85 + 0.12 * i) * dt; });
  const U = LY.aurU; if (!U) return;
  S.C.forEach((c, i) => { const live = c.b * (1 + S.flick * 0.35 * Math.sin(tt * (1.7 + i * 0.4) + i) * Math.sin(tt * 0.63 + i * 2.3)); U.uA.value[i].set(c.d, Math.max(0, live), c.H, c.A); U.uB.value[i].set(c.ph, c.rp, c.xc, c.sd); });
  U.uPink.value = S.pink; U.uPulse.value = S.pulse; U.uDiff.value = S.diff; U.uFlick.value = S.flick;
}
// how much the aurora lights the land, and its colour: brightest when a curtain hangs overhead
function lyAurLight() { const S = LY.aur; if (!S) return 0; let s = 0; for (const c of S.C) s += c.b * (0.35 + 1 / (1 + (c.d / 160) ** 2)); return s + S.pulse * 0.4; }
function lyAurMode(m) { if (!LY.aur) return; LY.aur.mode = m; try { localStorage.setItem('ly-aurora', m); } catch (e) { } if (typeof lyUIChips === 'function') lyUIChips(); }
