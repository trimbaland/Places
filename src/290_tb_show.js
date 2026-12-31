// ===================== 290 TROMBETA BATH: THE LIGHT SHOW (v103, Ollie 24 Dec 2026: "more realistic, more intense, more fun") =====================
// The LED tubes are real lights now. Every tube in the hall, the ring over the jacuzzi, the four moving beams, the mirror ball's
// spots and the laser sheet are worked out per pixel in the place's own materials (GLSL_TB): diffuse light, and on glossy things a
// reflection of the tube itself, so the wet floor, the steel and the water mirror the show. No extra point lights and no extra layers:
//   tbRoomL(P, N, R, rough, D, S)  D = light falling on the surface, S = what a mirror ray sees; it branches by room (positions)
//   tbPost(c, P)                   steam-room fog and hall haze, along the part of the view ray that is inside each room's box
// One clock drives lights and music: tbBeatNow() (beats, 124 bpm), from the audio clock while sound is on (291), else from ENV.time.
// The song is 64 bars (TB_SECT); the big red button jumps to the last four bars of the build (tbDrop).
// Photosensitivity: nothing in here pulses faster than the beat (2.07 Hz). Keep it so: under 3 flashes a second, no strobes.
const TB_BPM = 124;
const TB_SEG = [[10.4, 0.9, 0.075, 10.4, 2.7, 0.075], [16.2, 1.4, 0.075, 16.2, 3.0, 0.075], [16.925, 1.4, 1.3, 16.925, 3.0, 1.3], [16.925, 1.4, 4.2, 16.925, 3.0, 4.2],
  [14.4, 0.7, 7.425, 14.4, 2.7, 7.425], [10.0, 0.7, 7.425, 10.0, 2.7, 7.425], [6.575, 0.6, 3.24, 6.575, 2.9, 3.24], [6.575, 0.6, 5.36, 6.575, 2.9, 5.36],
  [7.05, 2.75, 0.06, 9.35, 2.75, 0.06], [9.77, 0.07, 1.05, 9.77, 0.07, 4.35]];   // the tubes: 8 bars, the sign over the bar, the glow under the red steps
const TB_RING = { x: 14.3, y: 2.62, z: 2.6, r: 1.12 };   // the LED ring over the jacuzzi
const TB_BALL = { x: 10.75, y: 2.72, z: 3.85, r: 0.21 };
const TB_HEAD = [[10.35, 2.98, 1.1], [10.35, 2.98, 2.8], [10.35, 2.98, 4.9], [10.35, 2.98, 6.45]];   // the moving heads on the truss
const TB_LAS = [6.62, 2.5, 4.3];   // the laser over the DJ
const TBU = { uTbC: { value: TB_SEG.map(() => new THREE.Vector3()) }, uTbR: { value: new THREE.Vector3() }, uTbT: { value: new THREE.Vector3() }, uTbBD: { value: TB_HEAD.map(() => new THREE.Vector3(0, -1, 0)) }, uTbBC: { value: TB_HEAD.map(() => new THREE.Vector3()) },
  uTbK: { value: new THREE.Vector4() }, uTbLP: { value: new THREE.Vector4(0, 1, 0, -2.5) }, uTbLC: { value: new THREE.Vector3() }, uTbH: { value: [0, 1, 2, 3].map(() => new THREE.Vector3()) }, uTbX: { value: [0, 1, 2, 3, 4, 5].map(() => new THREE.Vector3()) },
  uTbZ: { value: new THREE.Vector4() }, uTbFog: { value: new THREE.Vector4(0.9, 0, 0, 0) }, uTbLen: { value: [3, 3, 3, 3] }, uTbW: { value: new THREE.Vector4(1, 0, 0, 0) }, uTbEq: { value: new Float32Array(16) } };
const tbV3 = a => 'vec3(' + a.map(v => v.toFixed(4)).join(',') + ')';
const GLSL_TBU = `
uniform vec3 uTbC[10]; uniform vec3 uTbR; uniform vec3 uTbT; uniform vec3 uTbBD[4]; uniform vec3 uTbBC[4]; uniform vec4 uTbK; uniform vec4 uTbLP; uniform vec3 uTbLC; uniform vec3 uTbH[4]; uniform vec3 uTbX[6]; uniform vec4 uTbZ; uniform vec4 uTbFog; uniform sampler2D tCloudN;
const vec3 TBa[10] = vec3[10](${TB_SEG.map(s => tbV3(s.slice(0, 3))).join(', ')});
const vec3 TBb[10] = vec3[10](${TB_SEG.map(s => tbV3([s[3] - s[0], s[4] - s[1], s[5] - s[2]])).join(', ')});
const vec3 TBh[4] = vec3[4](${TB_HEAD.map(tbV3).join(', ')});
const vec3 TBball = ${tbV3([TB_BALL.x, TB_BALL.y, TB_BALL.z])};
float tbHash(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
// what a mirror ray from P along R meets of the hall's tubes and ring; w0 = how much the ray spreads per metre
vec3 tbMirror(vec3 P, vec3 R, float w0) { vec3 s = vec3(0.0);
  for (int i = 0; i < 10; i++) { vec3 ab = TBb[i], w = P - TBa[i]; float b = dot(R, ab), e = dot(w, R), k = clamp((dot(w, ab) - b * e) / max(dot(ab, ab) - b * b, 1e-3), 0.0, 1.0), t = max(k * b - e, 0.0);
    vec3 q = w + R * t - ab * k; float wd = 0.03 + t * w0; s += uTbC[i] * step(0.03, t) * exp(-dot(q, q) / (wd * wd)) * (0.03 / wd); }
  float t = (${TB_RING.y.toFixed(3)} - P.y) / max(R.y, 0.02); if (R.y > 0.02 && t > 0.0) { float wd = 0.028 + t * w0, d = (length(P.xz + R.xz * t - vec2(${TB_RING.x.toFixed(3)}, ${TB_RING.z.toFixed(3)})) - ${TB_RING.r.toFixed(3)}) / wd; s += uTbR * exp(-d * d) * (0.028 / wd); }
  return s * 5.0; }
vec3 tbPt(vec3 P, vec3 N, vec3 L, float k) { vec3 d = L - P; float q = dot(d, d); return vec3(max(dot(N, d) * inversesqrt(q) + 0.1, 0.0) / (q + k)); }
// a horizontal line of light along x (a floor strip), seen from P
float tbStrip(vec3 P, vec3 N, float x0, float x1, float y, float z) { vec3 d = vec3(clamp(P.x, x0, x1), y, z) - P; float q = dot(d, d); return max(dot(N, d) * inversesqrt(q) + 0.15, 0.0) / (q * 1.6 + 0.05); }
void tbRoomL(vec3 P, vec3 N, vec3 R, float rough, bool gloss, out vec3 D, out vec3 S) { D = vec3(0.0); S = vec3(0.0);
// a material that lives in one room only carries that room's light (tbPatch(.., { room }))
#if defined(TBR_N)
  D = vec3(1.0, 0.36, 0.09) * uTbX[5].x * tbPt(P, N, vec3(15.02, 0.3, 8.62), 0.06) * 0.42;
#elif defined(TBR_T)
  D = uTbX[0] * (0.5 + 0.35 * N.y + 0.5 * exp(-length(P - vec3(12.9, 2.4, 9.0)) * 0.9));
#else
  if (P.z < 7.62 && P.x > 6.38 && P.x < 17.12) {   // the hall
    for (int i = 0; i < 10; i++) { vec3 ab = TBb[i], w = P - TBa[i]; vec3 L = ab * clamp(dot(w, ab) / dot(ab, ab), 0.0, 1.0) - w; float q = dot(L, L); D += uTbC[i] * max(dot(N, L) * inversesqrt(q) + 0.09, 0.0) / ((q + 0.1) * (1.0 + q * 0.045)); }
    D *= 0.62;
    vec2 rq = P.xz - vec2(${TB_RING.x.toFixed(3)}, ${TB_RING.z.toFixed(3)}); vec3 rl = vec3(rq * (${TB_RING.r.toFixed(3)} / max(length(rq), 0.2)) + vec2(${TB_RING.x.toFixed(3)}, ${TB_RING.z.toFixed(3)}), ${TB_RING.y.toFixed(3)}).xzy; D += uTbR * tbPt(P, N, rl, 0.35) * 2.2;
    vec3 tl = vec3(${TB_RING.x.toFixed(3)}, 0.56, ${TB_RING.z.toFixed(3)}) - P; float tq = dot(tl, tl); D += uTbT * max(dot(N, tl) * inversesqrt(tq), 0.0) * clamp(-tl.y * inversesqrt(tq) + 0.12, 0.0, 1.0) / (tq + 0.6) * 1.8;   // the lit water, upwards
    for (int i = 0; i < 4; i++) { vec3 L = P - TBh[i]; float d = length(L); L /= d; D += uTbBC[i] * smoothstep(0.9968, 0.9988, dot(L, uTbBD[i])) * max(-dot(N, L), 0.0) * 9.0 / (d * d + 2.0); }
    if (uTbK.x > 0.003) { vec3 L = P - TBball; float d = length(L); L /= d; float th = acos(clamp(L.y, -1.0, 1.0)), row = floor(th / 0.2), rc = (row + 0.5) * 0.2, n = max(floor(sin(rc) * 31.4), 3.0), ph = (atan(L.z, L.x) * 0.15915 + 0.5 + uTbK.y + tbHash(row + 3.0)) * n, id = mod(floor(ph), n) + row * 41.0;
      vec2 o = vec2(tbHash(id) - 0.5, tbHash(id + 7.7) - 0.5) * 0.07, p = vec2((fract(ph) - 0.5) * 6.2832 * sin(rc) / n, th - rc) - o; float sz = 0.02 + 0.014 * tbHash(id + 2.1);
      D += vec3(1.0, 0.94, 0.86) * uTbK.x * (1.0 - smoothstep(sz * 0.7, sz * 1.25, length(p))) * step(0.22, tbHash(id + 5.3)) * max(-dot(N, L), 0.0) * 7.0 / (d * d * 0.35 + 1.0); }
    if (uTbK.z > 0.003) { float e = dot(vec4(P, 1.0), uTbLP); D += uTbLC * uTbK.z * exp(-e * e / 0.00012) * 14.0; }
    if (gloss) { if (rough < 0.5) S = tbMirror(P, R, 0.012 + 0.9 * rough * rough); } }
  else if (P.x < 6.38) {
    if (P.z < 5.0) { float st = step(P.x, 0.02); D = uTbX[4] * (tbStrip(P, N, 0.55, 5.95, 0.05, 0.56) + tbStrip(P, N, 0.55, 5.95, 0.05, 4.34)) * 0.5 * (1.0 - st) + uTbC[0] * st * 0.5; }   // lockers: a strip under each bank; the stair takes the hall's colour
    else { vec3 d = vec3(3.05, 1.8, 11.25) - P; float q = dot(d, d); d *= inversesqrt(q); D = uTbX[3] * max(dot(N, d) + 0.08, 0.0) * max(d.z, 0.0) * 7.0 / (q + 1.5); if (gloss) { float t = (11.27 - P.z) / max(R.z, 0.02); vec2 h = abs(P.xy + R.xy * t - vec2(3.05, 1.8)) - vec2(2.1, 0.95); float b = 0.05 + t * rough; S = uTbX[3] * step(0.02, R.z) * (1.0 - smoothstep(-b, b, h.x)) * (1.0 - smoothstep(-b, b, h.y)); } } }
  else if (P.x > 17.12) { float w = abs(P.z - 6.1); if (w < 0.62) D = uTbX[2] * (tbStrip(P, N, 17.25, 23.5, 0.05, 5.53) + tbStrip(P, N, 17.25, 23.5, 0.05, 6.67)) * 0.4;   // the corridor's red strips
    else { vec3 q = vec3(mod(P.x - 17.35, 2.1) - 0.05, P.y, w), n = vec3(N.x, N.y, N.z * sign(P.z - 6.1)); D = uTbX[1] * (tbStrip(q, n, 0.15, 1.55, 0.12, 1.6) * 0.75 + 0.2 * exp(-P.y * 1.1)) + vec3(1.0, 0.55, 0.26) * uTbX[5].y * tbPt(q, n, vec3(0.16, 1.7, 2.4), 0.3) * 0.9; } }   // the six cabins at once: a strip under the mattress, the cage lamp
  else if (P.x < 11.6) { float k = clamp(floor((P.x - 6.5) / 1.25), 0.0, 3.0); vec3 h = uTbH[int(k)]; D = h * tbPt(P, N, vec3(7.125 + 1.25 * k, 2.12, 9.8), 0.6) * 0.62 * step(9.05, P.z); }   // showers: each head lights its own stall
  else if (P.x < 14.2) D = uTbX[0] * (0.5 + 0.35 * N.y + 0.5 * exp(-length(P - vec3(12.9, 2.4, 9.0)) * 0.9));
  else D = vec3(1.0, 0.36, 0.09) * uTbX[5].x * tbPt(P, N, vec3(15.02, 0.3, 8.62), 0.06) * 0.42;
#endif
}
vec2 tbBox(vec3 ro, vec3 iv, vec3 lo, vec3 hi, float T) { vec3 a = (lo - ro) * iv, b = (hi - ro) * iv, n = min(a, b), f = max(a, b); return vec2(max(max(n.x, n.y), max(n.z, 0.0)), min(min(f.x, f.y), min(f.z, T))); }
void tbPost(inout vec3 c, vec3 P) { vec3 rd = P - cameraPosition; float T = length(rd); rd /= max(T, 1e-4); vec3 iv = 1.0 / (rd + vec3(1e-5, 1.3e-5, 0.7e-5));
  vec2 h = tbBox(cameraPosition, iv, vec3(6.5, 0.0, 0.0), vec3(17.0, 3.3, 7.5), T);
  if (h.y > h.x) { float L = h.y - h.x; vec3 m = cameraPosition + rd * (h.x + L * 0.6); c = c * exp(-L * uTbZ.w * 0.4) + uTbZ.rgb * (1.0 - exp(-L * uTbZ.w)) * (0.55 + 0.45 * smoothstep(0.2, 2.8, m.y)); }
#if !defined(TBR_N) && !defined(TBR_L)
#if !defined(TBR_T)
  if (uTbFog.z < 0.5) return;   // other rooms' materials only need the steam while you are in it or at its door
#endif
  vec2 s = tbBox(cameraPosition, iv, vec3(11.7, 0.0, 7.72), vec3(14.1, 2.5, 10.4), T);
  if (s.y > s.x) { float L = s.y - s.x, a = 0.0; vec3 g = vec3(0.0); float tr = 1.0;
    for (int i = 0; i < 3; i++) { vec3 q = cameraPosition + rd * (s.x + (float(i) + 0.5) * 0.3333 * L); vec2 u = q.xz * 0.16 + vec2(q.y * 0.11 - uTime * 0.008, uTime * 0.006 - q.y * 0.09); vec4 nn = textureLod(tCloudN, u * 1.6, 0.0); float n = nn.r * 0.7 + nn.g * 0.3;
      float k = uTbFog.x * (0.35 + 1.5 * smoothstep(0.34, 0.56, n)) * (0.7 + 0.35 * q.y), e = exp(-k * L * 0.3333), lm = 0.2 + 2.6 / (1.0 + 3.4 * dot(q - vec3(12.6, 2.45, 8.9), q - vec3(12.6, 2.45, 8.9)));
      g += tr * (1.0 - e) * uTbX[0] * lm * (0.75 + 0.5 * n); tr *= e; }
    c = c * tr + g * uTbFog.y; }
#endif
}
`;
// ---------- the materials' hook: popt for stdMat, plus the fog before tone mapping ----------
function tbPatch(gloss, extra) { const x = extra || {};
  return Object.assign({ noWet: true, extraUniforms: Object.assign({}, TBU, x.uni || {}), fragPars: (x.room ? '#define TBR_' + x.room + '\n' : '') + GLSL_TBU + (x.pars || ''),
    afterEmissive: `{ vec3 tN = inverseTransformDirection(normal, viewMatrix), tV = normalize(vWPos - cameraPosition), tD, tS; if (dot(tN, tV) > 0.0 && !gl_FrontFacing) tN = -tN; tbRoomL(vWPos, tN, reflect(tV, tN), roughnessFactor, ${gloss ? 'true' : 'false'}, tD, tS);
  float tA = mix(1.0, siteS.r, aoK * 0.85); totalEmissiveRadiance += diffuseColor.rgb * (1.0 - 0.55 * metalnessFactor) * tD * tA;` + (gloss ? ' float tF = pow(1.0 - clamp(-dot(tN, tV), 0.0, 1.0), 5.0); totalEmissiveRadiance += tS * mix(vec3(0.045 + 0.7 * tF * (1.0 - roughnessFactor)), diffuseColor.rgb * 1.3 + tF * 0.3, metalnessFactor) * tA;' : '') + (x.post || '') + ' }' }, x.opt || {}, { key: 'tb' + (gloss ? 'g' : 'd') + (x.key || '') + (x.room || '') }); }
// the site map (contact shade, lamp pools on the floor) is only read by the floors: the baked light knows the rest (Kyoto's trick)
const TB_SITE = /^tb(Terr|Rub|Plate|Stone|Carp)$/;
const TB_STUB = 'vec2 sUV=vec2(0.0); float inSite=0.0; vec4 siteS=vec4(1.0,0.0,0.0,1.0); float hab=9.0; float aoK=0.0; float covK=0.0;';
function tbFogOn(m) { if (!m || m.userData.tbFog) return m; m.userData.tbFog = true; const o = m.onBeforeCompile; const st = !TB_SITE.test(m.name); m.onBeforeCompile = (sh, r) => { o(sh, r); if (st) sh.fragmentShader = sh.fragmentShader.replace(PATCH_SITE, () => TB_STUB).replace(PATCH_LIGHT, ''); sh.fragmentShader = sh.fragmentShader.replace('#include <tonemapping_fragment>', 'tbPost(gl_FragColor.rgb, vWPos);\n#include <tonemapping_fragment>'); }; const k = m.customProgramCacheKey; m.customProgramCacheKey = () => k.call(m) + (st ? 'Fn' : 'F'); return m; }
// ---------- the clock and the song ----------
const TB_SECT = [[0, 'groove', 0], [16, 'groove', 1], [24, 'break', 0], [32, 'build', 0], [40, 'drop', 0], [56, 'groove', 0]];   // [first bar, section, more parts]
const TBS = { b: 0, J: { b: 0, p: 0 }, N: null, mode: 'full', off: false, kick: 0, sec: 'groove', aim: [0, 0, 0, 0], E: 0, foam: 0, bub: 0, ball: 0, las: 0, beam: 0, pal: 0, big: 0 };
const TB_LEN = 256;
// the recording the hall plays instead (18_score: "EDM Detection Mode", 128 bpm exactly): its own 128 bars, measured, so the lights still break, build and drop with the music
const TB_REC = 'edm-detection-mode', TB_RSECT = [[0, 'break', 0], [8, 'groove', 0], [24, 'groove', 1], [56, 'break', 0], [64, 'build', 0], [72, 'drop', 0], [96, 'groove', 1], [112, 'groove', 0], [124, 'break', 0]];
const tbBpm = () => scoreHas() ? TRACKS[TB_REC].bpm : TB_BPM;
// line the show's clock up with the recording: M.t0 is where beat 0 of the show falls in audio time
function tbRecSync(M) { const T = SCORE.cur, R = TRACKS[TB_REC], c = TB.audio.c; if (!T || T.id !== TB_REC || !T.t0) return; if (T.tbK === undefined) { T.tbK = Math.ceil((TBS.b - (c.currentTime - T.t0 - R.beat) / M.sp) / 4) * 4; TBS.J = { b: T.tbK, p: 0 }; TBS.N = null; } M.t0 = T.t0 + R.beat - T.tbK * M.sp; }
function tbSongAt(b) { const L = scoreHas() ? 512 : TB_LEN, J = TBS.N && b >= TBS.N.b ? TBS.N : TBS.J; return ((J.p + (b - J.b)) % L + L) % L; }
function tbSecAt(p) { const bar = p / 4, L = scoreHas() ? TB_RSECT : TB_SECT; let s = L[0]; for (const q of L) if (bar >= q[0]) s = q; const i = L.indexOf(s), end = i + 1 < L.length ? L[i + 1][0] : scoreHas() ? 128 : 64; return { name: s[1], more: s[2], k: (bar - s[0]) / (end - s[0]), bar }; }
function tbBeatNow() { return TB.qaBeat !== undefined ? TB.qaBeat : TBS.b; }
// the big red button: the last four bars of the build, from the next bar line, then the drop
function tbDrop() { const b = Math.ceil((TBS.b + 0.6) / 4) * 4, s = tbSecAt(tbSongAt(TBS.b)); if (TBS.mode !== 'full') tbMode('full'); if (s.name === 'drop' && s.k < 0.7) { TBS.big = 1; toast('It is already going off'); return false; } if (TBS.N) TBS.J = TBS.N; TBS.N = { b, p: scoreHas() ? 272 : 144 }; if (scoreHas()) { const M = TB.audio && TB.audio.M, T = SCORE.cur; if (M && T && T.id === TB_REC && scoreSeek(272 * M.sp + TRACKS[TB_REC].beat, M.t0 + b * M.sp)) T.tbK = b - 272; } TBS.big = 1; return true; }
function tbMode(m) { TBS.mode = m; if (typeof tbMusicMode === 'function') tbMusicMode(); }
// palettes: [bars A, bars B, ring and water, beams]; linear colours
const TB_PAL = [[[0.42, 0.12, 1.0], [1.0, 0.09, 0.42], [0.1, 0.62, 1.0], [0.75, 0.35, 1.0]], [[0.02, 0.22, 1.0], [1.0, 0.04, 0.5], [0.0, 0.75, 0.95], [0.25, 0.55, 1.0]], [[1.0, 0.05, 0.12], [1.0, 0.34, 0.03], [1.0, 0.1, 0.45], [1.0, 0.5, 0.2]], [[0.9, 0.05, 0.75], [0.12, 0.2, 1.0], [0.0, 0.8, 0.55], [1.0, 0.3, 0.75]]];
const tbMix3 = (o, a, b, k, s) => o.set((a[0] + (b[0] - a[0]) * k) * s, (a[1] + (b[1] - a[1]) * k) * s, (a[2] + (b[2] - a[2]) * k) * s);
function tbShowStep(dt) { const S = TBS, snap = TB.qaBeat !== undefined || (typeof QA_STATE !== 'undefined' && QA_STATE.freeze), A = TB.audio, on = A && A.M && A.M.run;
  if (S.N && S.b >= S.N.b) { S.J = S.N; S.N = null; }
  if (TB.qaBeat === undefined) { if (on) { const n = (A.c.currentTime - A.M.t0) / A.M.sp; if (n > S.b - 2) S.b = Math.max(n, 0); } else S.b += dt * tbBpm() / 60; } else S.b = TB.qaBeat;
  const b = S.b, p = tbSongAt(b), sec = tbSecAt(p), fr = b - Math.floor(b), bt = Math.floor(p), slow = S.mode !== 'full', neon = ENV.sw.barlamps ? 1 : 0, late = ENV.tdn || 0;
  S.sec = slow ? 'slow' : sec.name; S.p = p; const kickOn = !slow && (sec.name === 'groove' || sec.name === 'drop' || (sec.name === 'build' && sec.k < 0.94)); S.kick = kickOn ? Math.exp(-fr * 3.4) : 0;
  const nm = S.sec, tgt = (k, v, r) => { S[k] = snap ? v : S[k] + (v - S[k]) * Math.min(1, dt * r); };
  tgt('E', nm === 'drop' ? 1 : nm === 'groove' ? 0.62 : nm === 'build' ? 0.45 + 0.4 * sec.k : nm === 'break' ? 0.24 : 0.36, 4);
  tgt('ball', nm === 'break' ? 1.15 : nm === 'slow' ? 1 : nm === 'drop' ? 1 : 0.14 + 0.4 * late, 1.6); tgt('las', nm === 'drop' ? 1 : 0, nm === 'drop' ? 9 : 2.2); tgt('beam', nm === 'drop' ? 1 : nm === 'groove' ? 0.5 : nm === 'build' ? 0.4 + 0.5 * sec.k : nm === 'break' ? 0.12 : 0.1, 3);
  tgt('foam', (nm === 'drop' ? 0.34 : 0) * (TB.jets > 0.1 ? 1 : 0.6), nm === 'drop' ? 0.8 : 0.12); tgt('bub', nm === 'drop' || TB.bubT > 0 ? 1 : nm === 'break' ? 0.35 : 0.08, 0.9); TB.bubT = Math.max(0, (TB.bubT || 0) - dt); S.big = Math.max(0, S.big - dt * 1.4);
  // colours: a palette every eight bars, crossfading over a beat; the late session leans red
  const per = Math.floor(b / 32) + (late > 0.5 ? 2 : 0), k8 = (b % 32), P1 = TB_PAL[(per + 3) % 4], P2 = TB_PAL[per % 4], x = clamp(k8 / 2, 0, 1), C = TBU.uTbC.value, c = _tbV;
  const base = nm === 'drop' ? 0.5 : nm === 'groove' ? 0.46 : nm === 'build' ? 0.2 + 0.45 * sec.k : nm === 'break' ? 0.14 : 0.3;
  for (let i = 0; i < 8; i++) { const j = i % 2, a = [P1[j][0] + (P2[j][0] - P1[j][0]) * x, P1[j][1] + (P2[j][1] - P1[j][1]) * x, P1[j][2] + (P2[j][2] - P1[j][2]) * x], step = (((bt - i) % 4) + 4) % 4 === 0 ? Math.exp(-fr * 1.6) : (((bt - i) % 4) + 4) % 4 === 1 ? Math.exp(-(fr + 1) * 1.6) : 0;
    const l = slow || nm === 'break' ? base * (1 + 0.45 * Math.sin(b * 0.39 + i * 0.8)) : base * (0.62 + 0.38 * S.kick) + (nm === 'drop' ? 1.15 : 0.7) * step * (kickOn ? 1 : 0.4), w = nm === 'build' ? 0.35 * sec.k : 0.0;
    C[i].set(lerp(a[0], 1, w), lerp(a[1], 1, w), lerp(a[2], 1, w)).multiplyScalar(l * neon * (1 + 0.12 * late)); }
  tbMix3(C[8], [1.0, 0.12, 0.45], [1.0, 0.12, 0.45], 0, 0.62 * neon * (0.92 + 0.08 * Math.sin(ENV.time * 9.3))); tbMix3(C[9], P1[1], P2[1], x, (0.3 + 0.35 * S.kick) * neon * 0.8);
  const rl = nm === 'drop' ? 0.75 + 0.35 * S.kick : nm === 'build' ? 0.3 + 0.8 * sec.k : nm === 'break' ? 0.34 : 0.5 + 0.18 * S.kick; tbMix3(TBU.uTbR.value, P1[2], P2[2], x, rl * neon); tbMix3(TBU.uTbT.value, P1[2], P2[2], x, (0.75 + 0.3 * S.kick * S.E) * (0.35 + 0.65 * neon));
  // the beams: a slow weave in the groove, gathering on the ball in the build, wide sweeps in the drop
  const pat = nm === 'drop' ? 1 : 0, gat = nm === 'build' ? sstep(0.3, 1, sec.k) : nm === 'break' || nm === 'slow' ? 0.5 : 0;
  for (let i = 0; i < 4; i++) { const h = TB_HEAD[i], a = b * TAU / (pat ? 8 : 16) + i * (pat ? 0.8 : 1.6), sx = pat ? 1.15 * Math.sin(a) : 0.55 * Math.sin(a), sz = pat ? 0.7 * Math.sin(a * 2 + i) : 0.4 * Math.cos(a * 0.5 + i * 2), d = c.set(sx, -1, sz).normalize();
    const g = _tbW.set(TB_BALL.x - h[0], TB_BALL.y - 0.9 - h[1], TB_BALL.z - h[2]).normalize(); d.lerp(g, gat).normalize(); const D = TBU.uTbBD.value[i]; if (snap) D.copy(d); else D.lerp(d, Math.min(1, dt * 7)).normalize();
    const far = (o, v, lo, hi) => v > 1e-4 ? (hi - o) / v : v < -1e-4 ? (lo - o) / v : 1e9; TBU.uTbLen.value[i] = Math.min(far(h[0], D.x, 6.5, 17), far(h[1], D.y, 0, 3.3), far(h[2], D.z, 0, 7.5));
    tbMix3(TBU.uTbBC.value[i], i % 2 ? P1[3] : P1[2], i % 2 ? P2[3] : P2[2], x, S.beam * neon * (0.7 + 0.3 * S.kick)); }
  const tilt = 0.16 * Math.sin(b * TAU / 32), roll = 0.1 * Math.sin(b * TAU / 24 + 1); _tbW.set(-Math.sin(tilt), Math.cos(tilt), roll).normalize(); TBU.uTbLP.value.set(_tbW.x, _tbW.y, _tbW.z, -(_tbW.x * TB_LAS[0] + _tbW.y * TB_LAS[1] + _tbW.z * TB_LAS[2])); TBU.uTbLC.value.set(0.05, 1.0, 0.42);
  TBU.uTbK.value.set(S.ball * neon, b * 0.0042, S.las * neon, S.kick);
  // the haze takes the colour of the tubes
  const hz = nm === 'drop' ? 0.055 : nm === 'build' ? 0.045 : 0.034, av = TBU.uTbZ.value; av.set(0, 0, 0, hz); for (let i = 0; i < 8; i++) { av.x += C[i].x / 8; av.y += C[i].y / 8; av.z += C[i].z / 8; } const h3 = 0.3, r3 = 0.05; av.x = av.x * h3 + TBU.uTbR.value.x * r3; av.y = av.y * h3 + TBU.uTbR.value.y * r3; av.z = av.z * h3 + TBU.uTbR.value.z * r3;
  // the DJ's level display: the real spectrum while the music plays, else worked out from the beat
  const Q = TBU.uTbEq.value; for (let i = 0; i < 16; i++) { const f = i / 15, v = slow ? 0.3 + 0.2 * Math.sin(b * 0.7 + i * 0.5) : clamp(S.kick * Math.exp(-f * 3.2) * 1.0 + 0.34 * S.E * (0.6 + 0.4 * Math.sin(b * 2.1 + i * 1.7)) * (1 - 0.35 * f) + 0.3 * S.E * Math.exp(-((b * 2) % 1) * 4) * f, 0.03, 1); Q[i] = snap ? v : Math.max(v, Q[i] - dt * 2.4); }
  if (TB.film) tbFilmStep(dt, snap); }
const _tbV = new THREE.Vector3();
const _tbW = new THREE.Vector3();
// ---------- meshes of the show ----------
// merge parts [{ g, m (matrix), i (which light) }] into one geometry with an index attribute aI
function tbMergeI(L) { const P = [], N = [], U = [], I = [], X = []; for (const { g, m, i } of L) { const h = g.clone(); if (m) h.applyMatrix4(m); const o = P.length / 3, p = h.attributes.position, n = h.attributes.normal, u = h.attributes.uv; for (let k = 0; k < p.count; k++) { P.push(p.getX(k), p.getY(k), p.getZ(k)); N.push(n.getX(k), n.getY(k), n.getZ(k)); U.push(u ? u.getX(k) : 0, u ? u.getY(k) : 0); X.push(i); } if (h.index) for (const q of h.index.array) I.push(o + q); else for (let k = 0; k < p.count; k++) I.push(o + k); }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); r.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); r.setAttribute('aI', new THREE.Float32BufferAttribute(X, 1)); r.setIndex(I); return r; }
function tbShaderM(o) { return new THREE.ShaderMaterial(Object.assign({}, o, { uniforms: Object.assign({}, SHU, TBU, o.uniforms || {}) })); }
const TB_VS = 'attribute float aI; varying vec3 vP; varying vec3 vN; varying vec2 vUv; varying float vI; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vUv = uv; vI = aI; gl_Position = projectionMatrix * viewMatrix * w; }';
const TB_OUT = '\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n#include <dithering_fragment>\n}';
const TB_PRE = '#include <common>\n#include <dithering_pars_fragment>\nuniform float uTime; varying vec3 vP; varying vec3 vN; varying vec2 vUv; varying float vI;\n';
function tbAdd(mesh, name, order) { mesh.name = name; mesh.renderOrder = order || 0; mesh.castShadow = mesh.receiveShadow = false; mesh.userData.noEnv = false; scene.add(mesh); return mesh; }
function tbShowBuild() { const R = TB_RING, cap = (h, r) => { const p = [], n = 6; for (let k = 0; k <= n; k++) { const a = -PI / 2 + k / n * PI / 2; p.push([Math.cos(a) * r + 1e-4, Math.sin(a) * r]); } for (let k = 0; k <= n; k++) { const a = k / n * PI / 2; p.push([Math.cos(a) * r + 1e-4, h + Math.sin(a) * r]); } return latheG(p, 18); };
  const put = (s, r) => { const a = new THREE.Vector3(s[0], s[1], s[2]), d = new THREE.Vector3(s[3] - s[0], s[4] - s[1], s[5] - s[2]), h = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return [cap(h, r), new THREE.Matrix4().compose(a, q, new THREE.Vector3(1, 1, 1))]; };
  // the tubes themselves: a white-hot core in the colour of their light; the ring chases round
  const parts = []; TB_SEG.slice(0, 8).forEach((s, i) => { const [g, m] = put(s, 0.017); parts.push({ g, m, i }); }); { const g = new THREE.TorusGeometry(R.r, 0.02, 10, 72); g.rotateX(PI / 2); parts.push({ g, m: mtx(R.x, R.y, R.z), i: 10 }); }
  const cs = 'vec3 cI(){ if (vI > 9.5) { float a = atan(vP.z - ' + R.z.toFixed(2) + ', vP.x - ' + R.x.toFixed(2) + '); return uTbR * (0.7 + 0.6 * pow(0.5 + 0.5 * sin(a * 2.0 + uTime * 1.6), 3.0)); } return uTbC[int(vI + 0.5)]; }\n';
  tbAdd(new THREE.Mesh(tbMergeI(parts), tbShaderM({ vertexShader: TB_VS, fragmentShader: TB_PRE + GLSL_TBU + cs + 'void main(){ vec3 c = cI(), v = normalize(cameraPosition - vP); float l = dot(c, vec3(0.4)), f = pow(max(dot(normalize(vN), v), 0.0), 1.5); vec3 k = c * 2.4 + vec3(l) * 2.2 * f + 0.015; tbPost(k, vP); gl_FragColor = vec4(k, 1.0);' + TB_OUT })), 'tbTubes');
  // the glow of each tube in the haze: a capsule whose brightness falls with the distance between the view ray and the tube
  const gl = []; TB_SEG.slice(0, 9).forEach((s, i) => { const [g, m] = put(s, i === 8 ? 0.42 : 0.3); gl.push({ g, m, i }); }); { const g = new THREE.TorusGeometry(R.r, 0.17, 12, 56); g.rotateX(PI / 2); gl.push({ g, m: mtx(R.x, R.y, R.z), i: 10 }); }
  tbAdd(new THREE.Mesh(tbMergeI(gl), tbShaderM({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: TB_VS, fragmentShader: TB_PRE + GLSL_TBU + cs + 'void main(){ float n = clamp(dot(normalize(vN), normalize(cameraPosition - vP)), 0.0, 1.0), b = sqrt(1.0 - n * n), g = (exp(-b * 4.6) - 0.01) * 0.34; g *= smoothstep(0.1, 0.7, length(cameraPosition - vP)); gl_FragColor = vec4(cI() * max(g, 0.0), 1.0);' + TB_OUT })), 'tbGlow', 5);
  // the beams: four cones, each turned to its head's direction in the vertex shader; dust drifts through them
  { const L = []; for (let i = 0; i < 4; i++) { const g = new THREE.CylinderGeometry(1, 1, 1, 20, 1, true); g.translate(0, 0.5, 0); L.push({ g, i }); }
    TB.beams = tbAdd(new THREE.Mesh(tbMergeI(L), tbShaderM({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float aI; uniform vec3 uTbBD[4]; uniform float uTbLen[4]; varying vec3 vP; varying vec3 vN; varying float vI; varying float vT;\nconst vec3 TBh[4] = vec3[4](' + TB_HEAD.map(tbV3).join(', ') + ');\nvoid main(){ int i = int(aI + 0.5); vec3 d = uTbBD[i], u = normalize(cross(d, vec3(0.31, 0.02, 0.95))), w = cross(d, u); float L = uTbLen[i], r = 0.045 + position.y * L * 0.052; vN = u * position.x + w * position.z; vP = TBh[i] + d * (position.y * L + 0.07) + vN * r; vI = aI; vT = position.y * L; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }',
      fragmentShader: '#include <common>\n#include <dithering_pars_fragment>\nuniform float uTime; varying vec3 vP; varying vec3 vN; varying float vI; varying float vT;\n' + GLSL_TBU + 'void main(){ vec3 v = normalize(cameraPosition - vP); float n = abs(dot(normalize(vN), v)), a = n * n * n / (1.0 + vT * 0.55); float d = texture2D(tCloudN, vP.xz * 0.22 + vec2(vP.y * 0.17 - uTime * 0.012, uTime * 0.009)).r; a *= 0.35 + 1.1 * smoothstep(0.24, 0.58, d); a *= smoothstep(0.15, 0.9, length(cameraPosition - vP)); gl_FragColor = vec4(uTbBC[int(vI + 0.5)] * a * 0.38, 1.0);' + TB_OUT })), 'tbBeams', 6); TB.beams.frustumCulled = false; }
  // the laser: one thin sheet of light from over the DJ, smoke rolling through it like clouds seen from below
  { const g = new THREE.CircleGeometry(1, 36, -1.0, 2.0); TB.laser = tbAdd(new THREE.Mesh(g, tbShaderM({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'uniform vec4 uTbLP; varying vec3 vP; varying vec2 vQ;\nvoid main(){ vec3 n = uTbLP.xyz, x = normalize(vec3(1.0, 0.0, 0.0) - n * n.x), z = cross(x, n); vQ = position.xy; vP = ' + tbV3(TB_LAS) + ' + (x * position.x + z * position.y) * 13.0; vP.x = min(vP.x, 17.4); gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }',
      fragmentShader: '#include <common>\n#include <dithering_pars_fragment>\nuniform float uTime; varying vec3 vP; varying vec2 vQ;\n' + GLSL_TBU + 'void main(){ if (vP.x > 16.98 || vP.z < 0.01 || vP.z > 7.49 || vP.y > 3.29) discard; float r = length(vQ) * 13.0, a = atan(vQ.y, vQ.x); vec2 u = vP.xz * 0.12 + vec2(-uTime * 0.02, uTime * 0.011); float s = texture2D(tCloudN, u).r * 0.6 + texture2D(tCloudN, u * 3.1 + uTime * 0.01).g * 0.4; s = smoothstep(0.34, 0.57, s); float ry = 0.6 + 0.4 * sin(a * 46.0 + 2.0 * sin(uTime * 0.7)); float g = (0.05 + 1.1 * s * s) * ry / (0.6 + r * 0.32); float e = abs(dot(normalize(cameraPosition - vP), uTbLP.xyz)); g *= mix(1.8, 0.8, smoothstep(0.03, 0.4, e)) * smoothstep(0.2, 0.9, length(cameraPosition - vP)); gl_FragColor = vec4(uTbLC * uTbK.z * g * 0.5, 1.0);' + TB_OUT })), 'tbLaser', 7); TB.laser.frustumCulled = false; }
  // the mirror ball: flat facets, each reflecting the tubes, with a pin-spot's sparkle
  { const B = TB_BALL; const m = tbShaderM({ vertexShader: TB_VS, fragmentShader: TB_PRE + GLSL_TBU + 'void main(){ vec3 n = normalize(vP - TBball); float th = acos(clamp(n.y, -1.0, 1.0)), a = atan(n.z, n.x) + uTbK.y * 6.2832, row = floor(th / 0.105), rc = (row + 0.5) * 0.105, c = max(floor(sin(rc) * 60.0), 4.0), q = a / 6.2832 * c, col = floor(q); float ac = (col + 0.5) / c * 6.2832 - uTbK.y * 6.2832; vec3 f = vec3(sin(rc) * cos(ac), cos(rc), sin(rc) * sin(ac)); f = normalize(f + (vec3(tbHash(col + row * 57.0), tbHash(col + row * 31.0 + 9.0), tbHash(col * 3.0 + row)) - 0.5) * 0.06); vec3 v = normalize(vP - cameraPosition), r = reflect(v, f); vec2 e = abs(vec2(fract(q), fract(th / 0.105)) - 0.5); float g = 1.0 - smoothstep(0.42, 0.48, max(e.x, e.y)); float sp = pow(max(dot(r, normalize(vec3(-0.5, 0.35, 0.8))), 0.0), 60.0) + pow(max(dot(r, normalize(vec3(0.6, 0.3, -0.7))), 0.0), 60.0) + pow(max(dot(r, normalize(vec3(0.1, -0.9, 0.3))), 0.0), 40.0) * 0.4; vec3 k = tbMirror(vP, r, 0.03) * 1.6 + vec3(1.0, 0.95, 0.88) * sp * (0.5 + 6.0 * uTbK.x) + uTbZ.rgb * 1.6 + vec3(0.02 + 0.05 * max(r.y, 0.0)); k = mix(vec3(0.006), k, g); gl_FragColor = vec4(k, 1.0);' + TB_OUT });
    tbAdd(new THREE.Mesh(tbMergeI([{ g: new THREE.SphereGeometry(B.r, 48, 32), m: mtx(B.x, B.y, B.z), i: 0 }]), m), 'tbBall'); addRod(SB, MATS.tbDark, [B.x, B.y + B.r - 0.01, B.z], [B.x, TB.H, B.z], 0.007, 6); tbCyl(B.x, B.z, B.y + B.r - 0.012, B.y + B.r + 0.03, 0.035, 'tbSteel', 14); tbCyl(B.x, B.z, TB.H - 0.07, TB.H, 0.06, 'tbDark', 14); }
  // the truss along the hall and the four heads (yoke, body, lens); wires for the ring
  { const x = 10.35, y = 3.12, w = 0.13, ch = [[-w, -w], [w, -w], [0, w * 0.8]]; for (const [dx, dy] of ch) addRod(SB, MATS.tbBrush, [x + dx, y + dy, 0.72], [x + dx, y + dy, 6.85], 0.019, 8); let k = 0; for (let z = 0.75; z < 6.55; z += 0.3, k++) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) addRod(SB, MATS.tbBrush, [x + ch[a][0], y + ch[a][1], z], [x + ch[b][0], y + ch[b][1], z + 0.3], 0.008, 4);
    for (const [hx, hy, hz] of TB_HEAD) { tbBox(hx - 0.1, hx + 0.1, hy - 0.02, hy + 0.05, hz - 0.12, hz + 0.12, 'tbDark'); for (const s of [-1, 1]) tbBox(hx - 0.03, hx + 0.03, hy - 0.2, hy, hz + s * 0.115 - 0.012, hz + s * 0.115 + 0.012, 'tbDark'); SB.add(new THREE.SphereGeometry(0.098, 18, 12), MATS.tbBlack, mtx(hx, hy - 0.12, hz)); }
    for (let a = 0; a < 3; a++) { const c = Math.cos(a * TAU / 3 + 0.4) * R.r, s = Math.sin(a * TAU / 3 + 0.4) * R.r; addRod(SB, MATS.tbDark, [R.x + c, R.y, R.z + s], [R.x + c * 0.25, TB.H, R.z + s * 0.25], 0.004, 4); } SB.add(new THREE.TorusGeometry(R.r, 0.026, 8, 60), MATS.tbDark, mtx(R.x, R.y + 0.026, R.z, PI / 2, 0, 0)); }
  { const L = []; for (let i = 0; i < 4; i++) L.push({ g: new THREE.CircleGeometry(0.062, 20), i }); TB.lens = tbAdd(new THREE.Mesh(tbMergeI(L), tbShaderM({ side: THREE.DoubleSide, vertexShader: 'attribute float aI; uniform vec3 uTbBD[4]; varying float vI; varying vec2 vUv;\nconst vec3 TBh[4] = vec3[4](' + TB_HEAD.map(h => tbV3([h[0], h[1] - 0.12, h[2]])).join(', ') + ');\nvoid main(){ int i = int(aI + 0.5); vec3 d = uTbBD[i], u = normalize(cross(d, vec3(0.31, 0.02, 0.95))), w = cross(d, u); vI = aI; vUv = position.xy / 0.062; gl_Position = projectionMatrix * viewMatrix * vec4(TBh[i] + d * 0.092 + u * position.x + w * position.y, 1.0); }',
    fragmentShader: '#include <common>\n#include <dithering_pars_fragment>\nvarying float vI; varying vec2 vUv;\nuniform float uTime;\n' + GLSL_TBU + 'void main(){ float r = length(vUv); vec3 c = uTbBC[int(vI + 0.5)]; gl_FragColor = vec4(c * (5.0 * exp(-r * r * 2.0)) + vec3(dot(c, vec3(1.0))) * 1.6 * exp(-r * r * 7.0) + 0.01, 1.0);' + TB_OUT })), 'tbLens'); TB.lens.frustumCulled = false; }
}
// ---------- the jacuzzi's water: one opaque surface that looks into the tub by ray (tiled wall, seat ledge, floor), lit by six lamps under the water, with foam over the jets and the show mirrored on top ----------
function tbWaterM() { const T = TB.tub, W = TEX.tbWaterT; return tbShaderM({ uniforms: { tWn: { value: W ? W.normal : null }, tWc: { value: W ? W.map : null } }, vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `#include <common>
#include <dithering_pars_fragment>
uniform float uTime; uniform sampler2D tWn; uniform sampler2D tWc; uniform vec4 uTbW; varying vec3 vP;
${GLSL_TBU}
#define RI ${T.ri.toFixed(3)}
#define RS 0.86
#define YS ${(T.seat - T.wy).toFixed(3)}
#define YF ${(-0.32 - T.wy).toFixed(3)}
float h2(vec2 p) { p = fract(p * vec2(0.3183, 0.3679) + 0.1); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x * 17.0); }
float cyl(vec2 q, vec2 d, float r) { float a = dot(d, d), b = dot(q, d), c = dot(q, q) - r * r; return (-b + sqrt(max(b * b - a * c, 0.0))) / max(a, 1e-5); }
// soap and air bubbles standing on the surface: one ring-shaped dome per cell, each with its own short life
vec2 bub(vec2 p, float s, float t) { vec2 c = floor(p / s), f = p / s - c - 0.5; float r1 = h2(c), r2 = h2(c + 17.3), ph = fract(t * (0.25 + 0.5 * r1) + r2), sz = 0.16 + 0.3 * r1; vec2 o = (vec2(h2(c + floor(t * (0.25 + 0.5 * r1) + r2)), h2(c + 5.1 + floor(t * (0.25 + 0.5 * r1) + r2))) - 0.5) * (1.0 - 2.0 * sz); float d = length(f - o) / sz, w = fwidth(p.x) / (s * sz) + 0.08, k = step(ph, 0.8); return vec2(k * smoothstep(1.0 + w, 1.0, d) * smoothstep(0.55, 0.95, d), k * exp(-dot(f - o - vec2(-0.3, -0.3) * sz, f - o - vec2(-0.3, -0.3) * sz) * 260.0)); }
void main() {
  vec2 q = vP.xz - vec2(${T.x.toFixed(2)}, ${T.z.toFixed(2)}); float r = length(q), t = uTime, J = uTbW.x; vec3 V = normalize(vP - cameraPosition); float dist = length(vP - cameraPosition);
  // ripples: two sheets of the photographed water, plus the swell each jet pushes out from the wall
  float a = atan(q.y, q.x), a5 = (fract(a * 0.79577 + 0.5) - 0.5) / 0.79577; vec2 jd = q / max(r, 0.05), jq = vec2(r - 0.92, a5 * r); float plume = exp(-dot(jq, jq) * 11.0) * J;
  vec2 n1 = texture2D(tWn, vP.xz * 0.8 + t * vec2(0.055, 0.031) * (0.4 + J)).xy * 2.0 - 1.0, n2 = texture2D(tWn, vP.zx * 1.55 - t * vec2(0.047, 0.066) * (0.4 + J)).xy * 2.0 - 1.0;
  vec2 g = (n1 + n2 * 0.8) * (0.03 + 0.055 * J + 0.24 * plume + 0.05 * uTbW.y) - jd * sin((r - 0.9) * 24.0 + t * 6.0) * 0.045 * J * exp(-abs(r - 0.75) * 2.0); g /= 1.0 + dist * 0.1;
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y)), D = refract(V, N, 0.752);
  // where the bent ray lands in the tub (y from the waterline)
  float ts = YS / D.y, tc = cyl(q, D.xz, RI), s; vec3 H, Nh; vec2 uvT; vec2 q1 = q + D.xz * ts;
  if (tc < ts) { s = tc; H = vec3(q + D.xz * s, D.y * s).xzy; Nh = vec3(-H.xz / RI, 0.0).xzy; uvT = vec2(atan(H.z, H.x) * RI, H.y); }
  else if (dot(q1, q1) > RS * RS) { s = ts; H = vec3(q1, YS).xzy; Nh = vec3(0.0, 1.0, 0.0); uvT = vec2(atan(H.z, H.x) * 1.04, length(q1)); }
  else { float tf = YF / D.y, ti = cyl(q, D.xz, RS); s = min(tf, ti); H = vec3(q + D.xz * s, D.y * s).xzy; Nh = tf < ti ? vec3(0.0, 1.0, 0.0) : normalize(vec3(-H.x, 0.0, -H.z)); uvT = tf < ti ? H.xz : vec2(atan(H.z, H.x) * RS, H.y); }
  // glass mosaic: 3 cm tiles, each its own shade, pale joints
  vec2 tc2 = uvT / 0.034, id = floor(tc2), fr = abs(fract(tc2) - 0.5); float fw = clamp((dist + s) * 0.0011 / 0.034 * 2.2, 0.02, 0.5), jn = smoothstep(0.44 - fw, 0.44 + fw, max(fr.x, fr.y)) * (1.0 - smoothstep(0.25, 0.5, fw)) + 0.13 * smoothstep(0.25, 0.5, fw); float hs = h2(id);
  vec3 al = mix(mix(vec3(0.10, 0.36, 0.42), vec3(0.30, 0.62, 0.62), hs), vec3(0.03, 0.16, 0.26), step(0.82, h2(id + 3.7))); al = mix(al, vec3(0.62, 0.66, 0.64), jn);
  // six lamps in the wall under the water, folded to the nearest one
  float ah = atan(H.z, H.x), af = (floor(ah * 0.95493) + 0.5) / 0.95493; vec3 lp = vec3(cos(af) * (RI - 0.02), -0.17, sin(af) * (RI - 0.02)), ld = lp - H; float lq = dot(ld, ld); vec3 li = uTbT * (0.26 + 0.34 * max(dot(Nh, ld) * inversesqrt(lq + 1e-4) + 0.1, 0.0) / (lq + 0.12));
  float ca = texture2D(tWc, H.xz * 0.95 + g * 0.35 + t * vec2(0.021, -0.017)).g; ca = clamp((ca - 0.62) / 0.27, 0.0, 1.0); li *= 0.6 + 2.6 * ca * ca * max(Nh.y, 0.3);
  vec3 tr = exp(-s * vec3(1.5, 0.42, 0.34)), body = uTbT * (0.035 + 0.06 * J) + vec3(0.004, 0.012, 0.016); vec3 below = al * li * tr + body * (1.0 - exp(-s * (0.9 + 1.3 * J)));
  float puck = 1.0 - smoothstep(0.035, 0.055, length(H - lp)); below = mix(below, uTbT * 2.0 + dot(uTbT, vec3(0.6)), puck * tr.g);
  // foam: thick over the jets, dragged into lace by the ripple picture; a whole head of it when the place goes off
  float lace = clamp((texture2D(tWc, vP.xz * 1.3 + g * 0.5 - t * vec2(0.05, 0.02) * J).g - 0.6) / 0.3, 0.0, 1.0) * 0.6 + clamp((textureLod(tCloudN, vP.xz * 0.9 + t * 0.02, 0.0).r - 0.2) / 0.42, 0.0, 1.0) * 0.4, fo = smoothstep(0.62, 1.02, lace * 0.66 + plume * 0.55 + uTbW.y * 0.85 + 0.16 * J * smoothstep(1.02, 1.2, r));
  vec2 b1 = bub(vP.xz + g * 0.02, 0.021, t), b2 = bub(vP.xz + 3.3 + g * 0.02, 0.043, t * 0.8); float near = smoothstep(3.2, 0.8, dist), bk = smoothstep(0.12, 0.6, plume + fo * 0.7 + uTbW.y) * near;
  vec3 fl = uTbR * 0.17 + uTbT * 0.19 + uTbZ.rgb * 0.8 + vec3(0.025); below = mix(below, fl * (0.55 + 0.75 * lace) * (0.86 + 0.14 * sin(lace * 17.0)), fo * 0.82); below += (b1.x + b2.x) * bk * fl * 0.55 + (b1.y + b2.y) * bk * (uTbR + 0.25) * 1.1;
  // the surface: the tubes, the ring and the dim room above
  vec3 R = reflect(V, N); R.y = abs(R.y); float F = 0.02 + 0.98 * pow(1.0 - clamp(-dot(V, N), 0.0, 1.0), 5.0); vec3 rf = tbMirror(vP, normalize(R), 0.02) * 0.55 + uTbZ.rgb * (1.1 + 1.2 * R.y) + vec3(0.006);
  if (uTbK.x > 0.003) { vec3 bl = normalize(TBball - vP); rf += vec3(1.0, 0.95, 0.9) * uTbK.x * smoothstep(0.9975, 0.9992, dot(normalize(R), bl)) * 2.0; }
  vec3 c = mix(below, rf, clamp(F * (1.0 - 0.75 * fo) + 0.012, 0.0, 1.0)); c *= mix(0.45, 1.0, smoothstep(0.0, 0.05, RI - r)); tbPost(c, vP); gl_FragColor = vec4(c, 1.0);
#include <tonemapping_fragment>
#include <encodings_fragment>
#include <dithering_fragment>
}` }); }
