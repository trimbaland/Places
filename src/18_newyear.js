// ===================== 18 NEW YEAR'S EVE (v95): fireworks over Paris, Venice and New York =====================
// One instanced mesh draws every star of every shell. The stars' paths are worked out in the vertex shader from the shell's
// age (a throw with drag, then the fall), so the CPU only writes a few numbers when a shell goes up. Each star is a ribbon
// between where it is and where it was a moment ago, never thinner than a couple of pixels, so it can't flicker at headset
// density. A shell's data is one row of a small float texture (NYE.D). While nothing is happening one empty instance is drawn:
// the shader is compiled at load and costs nothing.
// A place calls nyeBuild({ ... }) in afterMerge (see 90, 95, 115): where the shells go up, the show's centre, who rings the bells.
// Water: the shells are also drawn, small, from the mirrored eye into NYK.rt; the water shaders look it up along their own
// rippled reflection (nyeRefl), so the bursts break up on the ripples and hide behind mirrored buildings.
const NYE = { ready: false, on: false, live: false, t: -99, ev: null, k: 0, C: null, F: [0, 0, 0], f: [0, 0, 0], aim: null, hset: null, slots: [], puffs: [] };
const NYK = { rt: null, buf: null, job: null };                 // kept across places (15_xr_switch): the reflection's target, the sounds
const NYE_ST = 140, NYE_SL = 72, NYE_PF = 24, NYE_T0 = -20, NYE_END = 226;
SHU.tNye = { value: null }; SHU.uNyeK = { value: 0 }; SHU.uNyeM = { value: new THREE.Matrix4() };
// for a water shader: what the reflected ray R sees of the fireworks (spread v up and down, as real water smears lights)
const GLSL_NYE = `
uniform sampler2D tNye; uniform float uNyeK; uniform mat4 uNyeM;
vec3 nyeRefl(vec3 R, float v, float lod) { vec3 s = vec3(0.0); for (int k = 0; k < 5; k++) { float o = (float(k) - 2.0) * v; vec3 d = normalize(R + vec3(0.0, o, 0.0)); vec4 c = uNyeM * vec4(d, 0.0); vec2 u = c.xy / max(c.w, 1e-4) * 0.5 + 0.5;
    vec2 e = smoothstep(vec2(0.0), vec2(0.04), u) * (1.0 - smoothstep(vec2(0.96), vec2(1.0), u)); vec3 q = textureLod(tNye, clamp(u, 0.0, 1.0), lod).rgb; s += pow(q, vec3(2.2)) * e.x * e.y * step(0.0, c.w) * (1.0 - 0.18 * abs(float(k) - 2.0)); }
  return s * uNyeK * 0.25; }
`;
const NYE_VS = `
#define ST ${NYE_ST}.0
attribute float aI; uniform sampler2D tS, tG; uniform float uT, uHS, uFew; uniform vec3 uW;
varying vec4 vC; varying vec4 vQ; varying float vSd;
float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
vec4 D(float s, int k) { return texelFetch(tS, ivec2(k, int(s)), 0); }
vec3 gO, gDir; float gR, gK, gG;
vec3 P(float t) { t = max(t, 0.0); float e = 1.0 - exp(-gK * t); return gO + gDir * (gR * e) - vec3(0.0, gG, 0.0) * (t / gK - e / (gK * gK)) + uW * t; }
void main() {
  gl_Position = vec4(3.0, 3.0, 3.0, 1.0); vC = vec4(0.0); vQ = vec4(0.0); vSd = 0.0;
  float slot = floor(aI / ST), i = aI - slot * ST; vec4 d0 = D(slot, 0); float ta = uT - d0.w; vec4 d3 = D(slot, 3);
  if (ta < -d3.x || ta > d3.y) return;
  vec4 d1 = D(slot, 1), d2 = D(slot, 2), d4 = D(slot, 4), d5 = D(slot, 5);
  float ty = d2.w, sd = h1(d0.w * 3.71 + slot), r1 = h1(i * 1.37 + sd * 91.0), r2 = h1(i * 2.11 + sd * 53.0), r3 = h1(i * 3.77 + sd * 17.0), life = d3.y, u = clamp(ta / life, 0.0, 1.0);
  float sx = position.x, l = position.y; vec3 col = d1.rgb; float I = 1.0, dl = d4.w, wm = 1.0, gl = 0.0, tp = 1.5, hot = 1.0; vSd = r1;
  gO = d0.xyz; gR = d1.w; gG = d3.z; gK = 1.7; vec3 p, q;
  if (ta < 0.0) {
    // the shell going up: one bright, sputtering tail
    if (i > 0.5 || ty > 5.5 && ty < 6.5) return;
    float a = (ta + d3.x) / d3.x, da = 0.42 / d3.x, s = max(l, 0.0) * da, a0 = max(a - s, 0.0), a1 = max(a - s - 0.01, 0.0);
    vec3 g = d4.xyz, w = vec3(sin(a0 * 19.0 + sd * 6.0), 0.0, cos(a0 * 17.0 + sd * 9.0)) * 1.2 * a0;
    p = mix(g, gO, 1.0 - pow(1.0 - a0, 1.9)) + w; q = mix(g, gO, 1.0 - pow(1.0 - a1, 1.9)) + w; col = vec3(1.0, 0.72, 0.4); I = 0.5 * (1.0 - 0.75 * a * a); gl = 0.7; tp = 1.6; wm = 0.8;
  } else {
    if (i < 0.5) {
      // the flash: a soft disc of light round the burst, quick, then a faint glow while the stars burn
      vec3 V = normalize(gO - cameraPosition), X = normalize(cross(V, vec3(0.0, 1.0, 0.0))), Y = cross(X, V); float S = d5.w * (0.65 + 1.0 * sqrt(u));
      if (uFew > 0.5) S *= 0.72; if (S < 0.5 || uFew > 0.5 && u > 0.6) return; float a = 0.55 * exp(-ta * 9.0) + 0.22 * exp(-ta * 1.1); vC = vec4(mix(col, vec3(1.0), 0.45 * exp(-ta * 7.0)), a); vQ = vec4(sx, (l < 0.0 ? -1.0 : l * 2.0 - 1.0), 2.0, 0.0);
      gl_Position = projectionMatrix * viewMatrix * vec4(gO + X * (sx * S) + Y * (vQ.y * S), 1.0); return; }
    if (uFew > 0.5 && i > ST * 0.72 && ty != 6.0) return;
    // an even spread of directions over a ball (a golden-angle spiral), each shell turned its own way
    float y = 1.0 - 2.0 * (i + 0.5) / ST, ra = sqrt(max(1.0 - y * y, 0.0)), ph = i * 2.399963 + sd * 6.2832; vec3 b = normalize(vec3(cos(ph) * ra, y, sin(ph) * ra) + (vec3(r1, r2, r3) - 0.5) * 0.16);
    { float c = cos(sd * 40.0), s = sin(sd * 40.0); b = vec3(b.x * c - b.y * s, b.x * s + b.y * c, b.z); }
    gDir = b * (0.93 + 0.1 * r2); float jl = 0.86 + 0.14 * r3, uu = u / jl; I = 1.0 - smoothstep(0.55, 1.0, uu);
    if (ty < 0.5) { if (mod(i, 4.0) < 0.5) { gR *= 0.46; col = d2.rgb; } }                                              // peony, its heart in the second colour
    else if (ty < 1.5) { col = mix(col, d2.rgb, smoothstep(0.36, 0.5, u)); tp = 1.1; }                                  // chrysanthemum: long tails that change colour
    else if (ty < 2.5) { gK = 0.95; gl = 1.0; tp = 0.8; hot = 0.7; I = pow(max(1.0 - uu, 0.0), 0.8); col = mix(col, vec3(1.0, 0.42, 0.12), smoothstep(0.45, 1.0, u)); }   // willow: gold glitter that hangs and falls
    else if (ty < 3.5) { if (i > 17.5) return; float a = (i - 1.0) / 17.0 * 6.2832, up = 0.25 + 0.55 * r1; gDir = normalize(vec3(cos(a) * 0.95, up, sin(a) * 0.95)); gK = 1.15; wm = 1.7; gl = 0.35; tp = 0.8; }      // palm: a few thick fronds
    else if (ty < 4.5) { if (i < 62.0) { vec3 A = normalize(d5.xyz), X = normalize(cross(A, vec3(0.31, 0.9, 0.17))), Y = cross(A, X); float a = i / 61.0 * 6.2832; gDir = X * cos(a) + Y * sin(a); gR *= 1.22; } else { gR *= 0.62; col = d2.rgb; } }   // a ringed planet
    else if (ty < 5.5) { float s = smoothstep(0.34, 0.44, u); float k = step(0.8, h1(floor(uT * 15.0 + r1 * 40.0) + i * 7.0)); I = mix(I, k * 1.7 * (1.0 - smoothstep(0.86, 1.0, u)), s); col = mix(col, d2.rgb, s); dl *= 1.0 - 0.85 * s; wm = mix(1.0, 1.25, s * k); }   // crackle: the stars go out, then burst into white strobes
    else if (ty < 6.5) { vec4 g = texelFetch(tG, ivec2(int(i), int(d3.w)), 0); vec3 V = normalize(gO - cameraPosition), X = normalize(cross(V, vec3(0.0, 1.0, 0.0))); gDir = X * g.x + vec3(0.0, 1.0, 0.0) * g.y + V * (r1 - 0.5) * 0.05; gK = 4.6; gG *= smoothstep(0.55, 1.0, u); wm = 1.5;
      col = mix(col, d2.rgb, smoothstep(0.2, 0.7, r2)); I = (1.0 - smoothstep(0.62, 1.0, uu)) * (1.5 + 0.7 * h1(floor(uT * 12.0) + i)); }                     // dots that draw a number or a heart
    else if (ty < 7.5) { if (i > 30.5) return; vec3 A = normalize(d5.xyz), X = normalize(cross(A, vec3(0.0, 0.0, 1.0))); float a = ((i - 1.0) / 29.0 - 0.5) * d3.w + (r1 - 0.5) * 0.05; gDir = A * cos(a) + X * sin(a); gDir *= 0.86 + 0.2 * r2; gK = 0.9; gl = 0.45; tp = 0.9; wm = 1.15; }          // a fan of comets
    else { if (i > 70.5) return; vec3 A = normalize(d5.xyz); gDir = normalize(A + (vec3(r1, r2, r3) - 0.5) * d3.w) * (0.55 + 0.6 * h1(i * 5.3)); gK = 1.1; col = mix(col, d2.rgb, step(0.5, r3)); gl = 0.2; }   // a mine: everything thrown up at once
    float s = max(l, 0.0) * min(dl, ta); p = P(ta - s); q = P(ta - s - 0.03);
    if (ty > 5.5 && ty < 6.5) q = p - vec3(0.0, 0.2, 0.0);
    I *= 1.0 + 0.7 * exp(-ta * 5.0);
  }
  vec3 V = p - cameraPosition; float dist = length(V); V /= dist; vec3 T = p - q; T -= V * dot(T, V); float tl = length(T); T = tl > 1e-4 ? T / tl : vec3(0.0, 1.0, 0.0); vec3 X = normalize(cross(T, V));
  float px = dist / uHS, w = max(1.9 * wm, px * (ty > 5.5 && ty < 6.5 ? 3.3 : 2.6)); I *= clamp(1.0 / (px * 0.55), 0.55, 1.0);
  p += X * (sx * w) + T * (l < 0.0 ? w : 0.0);
  vC = vec4(col, I * hot); vQ = vec4(sx, l, gl, tp); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const NYE_FS = `
precision highp float; uniform float uT; varying vec4 vC; varying vec4 vQ; varying float vSd;
float h1(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
void main() {
  float x = vQ.x, l = vQ.y;
  if (vQ.z > 1.5) { float a = max(1.0 - x * x - l * l, 0.0); gl_FragColor = vec4(vC.rgb * (a * a * a * vC.a), 1.0); return; }
  float r2 = x * x + (l < 0.0 ? l * l : 0.0), b = max(1.0 - r2, 0.0), core = exp(-r2 * 9.0), pr = core + 0.2 * b * b, tf = l > 0.0 ? pow(max(1.0 - l, 0.0), vQ.w) : 1.0;
  float g = mix(1.0, 0.25 + 1.5 * step(0.5, h1(floor(l * 22.0) * 1.7 + vSd * 61.0 + floor(uT * 14.0))), vQ.z * smoothstep(0.0, 0.15, l));
  vec3 c = mix(vC.rgb, vec3(1.0), core * core * 0.7 * (1.0 - smoothstep(0.0, 0.3, l)));
  gl_FragColor = vec4(c * (pr * tf * g * vC.a), 1.0);
}`;
// ---------- the numbers: one line each, sampled into evenly spaced dots (x to the right, y up, one unit high) ----------
function nyeGlyph(ch) {
  const arc = (cx, cy, rx, ry, a0, a1) => { const P = []; for (let k = 0; k <= 24; k++) { const a = (a0 + (a1 - a0) * k / 24) * DEG; P.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return P; };
  const G = { 0: [arc(0, 0, 0.3, 0.5, 90, 450)], 1: [[[-0.18, 0.28], [0.04, 0.5], [0.04, -0.5]]], 2: [arc(0, 0.2, 0.29, 0.3, 160, -20).concat([[0.2, -0.02], [-0.3, -0.5], [0.32, -0.5]])],
    3: [arc(-0.02, 0.24, 0.26, 0.26, 150, -88), arc(-0.02, -0.23, 0.3, 0.27, 88, -150)], 4: [[[0.14, -0.5], [0.14, 0.5], [-0.32, -0.16], [0.32, -0.16]]], 5: [[[0.26, 0.5], [-0.22, 0.5], [-0.26, 0.06]].concat(arc(-0.02, -0.18, 0.3, 0.32, 130, -145))],
    6: [arc(0.14, 0.02, 0.44, 0.48, 100, 180).concat(arc(0, -0.2, 0.3, 0.3, 180, 540))], 7: [[[-0.3, 0.5], [0.3, 0.5], [-0.08, -0.5]]], 8: [arc(0, 0.26, 0.24, 0.24, 90, 450), arc(0, -0.23, 0.29, 0.27, 90, 450)], 9: [arc(-0.14, -0.02, 0.44, 0.48, -80, 0).concat(arc(0, 0.2, 0.3, 0.3, 0, 360))] };
  const L = []; if (ch === 'heart') { const P = []; for (let k = 0; k <= 80; k++) { const a = k / 80 * TAU, s = Math.sin(a); P.push([s * s * s * 0.56, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 29 + 0.06]); } L.push(P); }
  else { const n = ch.length; [...ch].forEach((c, i) => { for (const p of G[c]) L.push(p.map(([x, y]) => [x + (i - (n - 1) / 2) * 0.84, y])); }); }
  let len = 0; const segs = []; for (const P of L) for (let k = 0; k < P.length - 1; k++) { const d = Math.hypot(P[k + 1][0] - P[k][0], P[k + 1][1] - P[k][1]); segs.push([P[k], P[k + 1], len, d]); len += d; }
  const out = []; for (let i = 0; i < NYE_ST; i++) { const s = (i + 0.5) / NYE_ST * len, g = segs.find(q => s <= q[2] + q[3]) || segs[segs.length - 1], f = (s - g[2]) / Math.max(g[3], 1e-6), j = 0.028;
    out.push(g[0][0] + (g[1][0] - g[0][0]) * f + (Math.random() - 0.5) * j, g[0][1] + (g[1][1] - g[0][1]) * f + (Math.random() - 0.5) * j, 0, 1); }
  return out; }
function nyeYear() { const d = new Date(); return String(d.getMonth() >= 6 ? d.getFullYear() + 1 : d.getFullYear()); }
function nyeRng(s) { return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// ---------- the show ----------
const NYE_COL = { gold: [1, 0.66, 0.26], silver: [0.86, 0.93, 1], red: [1, 0.13, 0.1], green: [0.2, 1, 0.34], blue: [0.24, 0.4, 1], violet: [0.7, 0.28, 1], rose: [1, 0.3, 0.55], lemon: [1, 0.92, 0.36], aqua: [0.24, 0.92, 1], amber: [1, 0.44, 0.1], white: [1, 0.96, 0.9] };
const NYE_TY = { peony: 0, chrys: 1, willow: 2, palm: 3, saturn: 4, crackle: 5, glyph: 6, fan: 7, mine: 8 };
// the script: t = seconds from midnight. C: c [x, z] the centre, ax the way "right" points, W half the width, h [low, high], R a shell's radius,
// g [[x, y, z]...] where they go up from (left to right), txt { o, r, ry } the numbers, fans [{ p, a, w, R }] things that throw comets (the tower)
function nyeScript(C) {
  const r = nyeRng(20261231), E = [], N = NYE_COL, G = C.g, pick = a => a[Math.floor(r() * a.length)];
  const at = (u, v) => [C.c[0] + C.ax[0] * u * C.W + (r() - 0.5) * 30, C.h[0] + (C.h[1] - C.h[0]) * v, C.c[1] + C.ax[1] * u * C.W + (r() - 0.5) * 60];
  const sh = (t, ty, u, v, A, B, o) => { o = o || {}; const p = at(u, v), g = G[Math.min(G.length - 1, Math.max(0, Math.round((u * 0.8 + 1) / 2 * (G.length - 1))))], k = NYE_TY[ty];
    E.push({ t, k, o: p, g, R: C.R * (o.R || 1) * (0.92 + r() * 0.16), A, B: B || A, life: o.life || (k === 2 ? 5.2 : k === 3 ? 3.6 : k === 5 ? 3.2 : 2.7), gr: o.gr || (k === 2 ? 7.5 : k === 3 ? 9 : 5), tr: o.tr || (k === 2 ? 1.7 : k === 3 ? 0.9 : k === 1 ? 0.55 : 0.2), rise: o.rise || 1.7 + r() * 0.5, w: 0, ax: [r() - 0.5, 0.4 + r(), r() - 0.5], fl: 1.05, snd: o.snd === undefined ? 1 : o.snd }); };
  const txt = (t, row, R, life, A, B) => E.push({ t, k: 6, o: C.txt.o, g: C.txt.o, R, A, B, life, gr: 9, tr: 0.01, rise: 0.02, w: row, ax: [0, 1, 0], fl: 0.55, snd: 0.35 });
  const fan = (t, p, a, w, R, A, life, o) => E.push({ t, k: 7, o: p, g: p, R, A, B: A, life: life || 2.6, gr: 10, tr: 1.15, rise: 0.02, w, ax: a, fl: 0.2, snd: 0.3, ...(o || {}) });
  const mine = (t, p, R, A, B) => E.push({ t, k: 8, o: p, g: p, R, A, B, life: 2.4, gr: 12, tr: 0.35, rise: 0.02, w: 0.5, ax: [0, 1, 0], fl: 0.3, snd: 0.35 });
  const all = (t, R, A, w) => { for (const f of C.fans) fan(t, f.p, f.a, w || f.w, f.R * R, A); };
  const sweep = (t, dt, back, R, A) => { const F = back ? C.fans.slice().reverse() : C.fans; F.forEach((f, i) => fan(t + i * dt, f.p, f.a, f.w * 0.6, f.R * R, A[i % A.length])); };
  // the countdown
  for (let k = 10; k >= 1; k--) txt(-k, k - 1, C.txt.r, 1.12, k > 3 ? N.white : N.amber, k > 3 ? N.gold : N.red);
  // midnight
  txt(0.15, 10, C.txt.ry, 7.5, N.white, N.gold);
  all(0, 1, N.gold); all(0.9, 0.85, N.silver); for (const g of G) mine(0.05, g, C.R * 1.1, N.gold, N.white);
  [[-0.95, 0.5], [-0.55, 0.25], [0.55, 0.25], [0.95, 0.5]].forEach(([u, v], i) => sh(0.2 + i * 0.09, 'chrys', u, v, N.gold, i % 2 ? N.red : N.silver, { R: 1.15 }));
  [[-1.1, 0.2], [-0.75, 0.75], [0.75, 0.75], [1.1, 0.2]].forEach(([u, v], i) => sh(1.7 + i * 0.12, 'peony', u, v, pick([N.red, N.blue, N.violet]), N.white));
  [[-0.8, 0.45], [0.8, 0.45]].forEach(([u, v], i) => sh(3.3 + i * 0.1, 'willow', u, v, N.gold, null, { R: 1.25 }));
  all(4.2, 0.9, N.gold); [[-0.5, 0.15], [0.5, 0.15], [-1, 0.6], [1, 0.6]].forEach(([u, v], i) => sh(5 + i * 0.25, 'crackle', u, v, N.rose, N.white));
  // act one: pairs and chords of colour
  const ch = [[N.blue, N.silver], [N.red, N.gold], [N.violet, N.aqua], [N.green, N.lemon], [N.rose, N.white], [N.amber, N.blue], [N.aqua, N.rose], [N.gold, N.violet]];
  for (let i = 0, t = 8.0; t < 43; i++, t += 1.95) { const [A, B] = ch[i % ch.length], m = i % 5;
    if (m === 0) { for (const s of [-1, 1]) { sh(t, 'peony', s * 0.7, 0.55, A, B); sh(t + 0.9, 'peony', s * 0.3, 0.3, B, A, { R: 0.8 }); } }
    else if (m === 1) [-0.95, -0.42, 0.42, 0.95].forEach((u, k) => sh(t + k * 0.2, 'chrys', u, 0.4 + (k % 3 ? 0.45 : 0), A, B));
    else if (m === 2) { for (const s of [-1, 1]) sh(t + (s > 0 ? 0.35 : 0), 'saturn', s * 0.6, 0.55 + 0.2 * r(), s > 0 ? A : B, s > 0 ? B : A, { R: 1.1 }); for (const s of [-1, 1]) mine(t + 1.1, G[s < 0 ? 0 : G.length - 1], C.R * 1.2, B, A); }
    else if (m === 3) { [-1, -0.5, 0, 0.5, 1].forEach((u, k) => sh(t + k * 0.3, 'palm', u, 0.35 + 0.3 * Math.abs(u), N.gold, null)); }
    else { for (const s of [-1, 1]) { sh(t, 'crackle', s * 0.55, 0.65, A, N.white); sh(t + 0.8, 'peony', s * 1.05, 0.3, B, A); } sweep(t + 0.7, 0.16, i % 2, 0.8, [B, N.gold]); } }
  for (let i = 0, t = 9.1; t < 42; i++, t += 1.3) sh(t, i % 3 ? 'peony' : 'chrys', ((i * 0.618) % 1) * 2.2 - 1.1, 0.05 + r() * 0.2, pick([N.gold, N.silver, N.rose, N.blue]), N.white, { R: 0.6, snd: 0.45, rise: 1.3 });
  // act two: slow gold, hanging in the air
  for (let i = 0, t = 45.5; t < 77; i++, t += 1.6 + r() * 0.6) { const u = [-0.55, 0.45, -0.95, 0.9, 0.05, -0.3, 0.65][i % 7]; sh(t, 'willow', u, 0.6 + r() * 0.4, i % 3 === 2 ? N.silver : N.gold, null, { R: 1.3, life: 6.2, snd: 0.75 }); if (i % 2) sh(t + 1.1, 'peony', -u * 0.8, 0.12, N.blue, N.violet, { R: 0.7, snd: 0.5 }); }
  // act three: quick and bright
  for (let i = 0, t = 80; t < 111; i++, t += 0.68) { const u = ((i * 0.618) % 1) * 2 - 1, A = pick([N.red, N.green, N.blue, N.violet, N.rose, N.aqua, N.lemon]), B = pick([N.white, N.gold, N.silver]); sh(t, ['peony', 'crackle', 'chrys', 'saturn', 'peony'][i % 5], u, 0.2 + r() * 0.75, A, B, { R: 0.85 + r() * 0.3 }); }
  [-0.75, 0.05, 0.8].forEach((u, i) => { const p = at(u, 0.62 + (i === 1 ? 0.22 : 0)); E.push({ t: 95 + i * 0.5, k: 6, o: p, g: p, R: C.R * 1.35, A: N.rose, B: N.red, life: 3.4, gr: 8, tr: 0.01, rise: 0.02, w: 11, ax: [0, 1, 0], fl: 0.8, snd: 0.8 }); });
  // act four: comets, thrown back and forth
  for (let i = 0, t = 113; t < 138; i++, t += 1.95) { const cs = pick([[N.gold, N.silver], [N.red, N.gold], [N.aqua, N.violet], [N.green, N.gold]]); sweep(t, 0.17, i % 2, 1, cs); if (i % 2) for (const g of G) mine(t + 1.3, g, C.R * 1.15, cs[0], cs[1]); if (i % 3 === 2) all(t + 1.4, 1.05, N.gold); }
  // the finale
  for (let t = 141, gap = 1.0; t < 176; t += gap) { gap = Math.max(0.24, gap * 0.955); const u = r() * 2.1 - 1.05, A = pick([N.red, N.gold, N.blue, N.violet, N.green, N.rose, N.white, N.aqua]); sh(t, pick(['peony', 'chrys', 'chrys', 'crackle', 'palm', 'peony', 'saturn']), u, r(), A, pick([N.gold, N.white, N.silver]), { R: 0.95 + r() * 0.35, rise: 1.6 }); if (r() < 0.3) sweep(t, 0.1, r() < 0.5, 0.95, [N.gold, N.silver]); }
  for (let i = 0; i < 16; i++) sh(176.6 + i * 0.13, i % 3 ? 'crackle' : 'chrys', ((i * 0.618) % 1) * 2.2 - 1.1, (i * 0.37) % 1, i % 2 ? N.silver : N.gold, N.white, { R: 1.15 });
  all(179, 1.15, N.gold); all(180.2, 1.15, N.silver);
  [[-1, 0.55], [-0.5, 0.95], [0, 0.7], [0.5, 0.95], [1, 0.55]].forEach(([u, v], i) => sh(183.4 + [0.3, 0.12, 0, 0.12, 0.3][i], 'willow', u, v, N.gold, null, { R: 1.75, life: 9, tr: 2.4, snd: 1.2 }));
  if (C.extra) C.extra(E);
  for (const e of E) e.l = e.t - e.rise; E.sort((a, b) => a.l - b.l); return E; }
// ---------- building it (from a place's afterMerge) ----------
function nyeBuild(C) {
  if (!GL2 || NYE.ready) return; NYE.C = C; C.W = C.W || 200; C.R = C.R || 80;
  const n = NYE_ST * NYE_SL, g = new THREE.InstancedBufferGeometry(), P = [], I = []; [-1, 0, 0.3, 0.63, 1].forEach((y, j) => { P.push(-1, y, 0, 1, y, 0); if (j) { const a = j * 2; I.push(a - 2, a - 1, a, a - 1, a + 1, a); } });
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); const ai = new Float32Array(n); for (let i = 0; i < n; i++) ai[i] = i; g.setAttribute('aI', new THREE.InstancedBufferAttribute(ai, 1)); g.instanceCount = 1; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const D = NYE.D = new Float32Array(NYE_SL * 6 * 4); for (let s = 0; s < NYE_SL; s++) D[s * 24 + 3] = 1e6;
  const dt = (a, w, h) => { const t = new THREE.DataTexture(a, w, h, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
  NYE.tS = dt(D, 6, NYE_SL); const gl = []; for (let k = 1; k <= 10; k++) gl.push(...nyeGlyph(String(k))); gl.push(...nyeGlyph(nyeYear()), ...nyeGlyph('heart')); NYE.tG = dt(new Float32Array(gl), NYE_ST, 12);
  const U = NYE.U = { tS: { value: NYE.tS }, tG: { value: NYE.tG }, uT: { value: -1e3 }, uHS: HALO_SCALE, uFew: SHU.uLite, uW: { value: new THREE.Vector3(...(C.wind || [2.2, 0, 0.6])) } };
  const mk = u => { const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: NYE_VS, fragmentShader: NYE_FS, transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation }); m.toneMapped = false; return m; };
  const m = NYE.mesh = new THREE.Mesh(g, mk(U)); m.name = 'nyeStars'; m.frustumCulled = false; m.renderOrder = 0.6; m.userData.noEnv = true; scene.add(m); NYE.g = g;
  // the smoke: soft puffs that hang where shells burst, drift off, and catch the light of the next ones
  { const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(NYE_PF); for (let i = 0; i < NYE_PF; i++) a[i] = i; q.setAttribute('aI', new THREE.InstancedBufferAttribute(a, 1)); q.instanceCount = 1;
    const v4 = () => Array.from({ length: NYE_PF }, () => new THREE.Vector4(0, 0, 0, -1e4)); NYE.sU = { uP: { value: v4() }, uQ: { value: v4() }, uT: U.uT, uW: U.uW, tN: SHU.tCloudN, uF: { value: new THREE.Vector3() }, uA: { value: new THREE.Vector3() } };
    const sm = new THREE.ShaderMaterial({ uniforms: NYE.sU, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation,
      vertexShader: `attribute float aI; uniform vec4 uP[${NYE_PF}], uQ[${NYE_PF}]; uniform float uT; uniform vec3 uW; varying vec2 vU; varying vec4 vS; varying vec3 vK;
void main() { vec4 p = uP[int(aI)], q = uQ[int(aI)]; float a = uT - p.w; gl_Position = vec4(3.0, 3.0, 3.0, 1.0); vU = vec2(0.0); vS = vec4(0.0); vK = vec3(0.0); if (a < 0.0 || a > 17.0) return;
  float S = q.w * (0.55 + 0.5 * sqrt(a / 6.0)); vec3 o = p.xyz + uW * a * 1.6 - vec3(0.0, 0.6 * a, 0.0), V = normalize(o - cameraPosition), X = normalize(cross(V, vec3(0.0, 1.0, 0.0))), Y = cross(X, V);
  vU = position.xy; vS = vec4(smoothstep(0.0, 1.6, a) * pow(1.0 - a / 17.0, 1.5), aI * 0.37 + p.w * 0.013, a, 0.0); vK = q.xyz * exp(-a * 0.8); gl_Position = projectionMatrix * viewMatrix * vec4(o + X * position.x * S + Y * position.y * S, 1.0); }`,
      fragmentShader: `precision highp float; uniform sampler2D tN; uniform vec3 uF, uA; varying vec2 vU; varying vec4 vS; varying vec3 vK;
void main() { float r = dot(vU, vU); vec2 u = vU * 0.11 + vec2(vS.y, vS.y * 1.7) + vS.z * 0.0012; float n = texture2D(tN, u).r * 0.65 + texture2D(tN, u * 2.3 + 0.4).a * 0.45, d = smoothstep(0.28, 0.85, n - r * 0.42 + 0.12) * smoothstep(1.0, 0.35, r);
  float a = d * vS.x * 0.55; vec3 c = uA + (uF * 0.8 + vK * 0.6) * (0.4 + 0.6 * n); gl_FragColor = vec4(c * a, a); }` }); sm.toneMapped = false;
    const s = NYE.smoke = new THREE.Mesh(q, sm); s.name = 'nyeSmoke'; s.frustumCulled = false; s.renderOrder = 0.5; s.userData.noEnv = true; scene.add(s); NYE.sg = q; }
  // the picture of the shells for the water (its own material, so neither ever changes program)
  if (C.water !== undefined) { const RW = 768, RH = 448; if (!NYK.rt) { NYK.rt = new THREE.WebGLRenderTarget(RW, RH, { minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false, stencilBuffer: false }); }
    NYE.rs = new THREE.Scene(); const cam = NYE.rc = new THREE.PerspectiveCamera(C.rf || 62, RW / RH, 1, 9000), m2 = new THREE.Mesh(g, mk(Object.assign({}, U, { uHS: { value: RH / (2 * Math.tan(cam.fov * DEG / 2)) }, uFew: { value: 1 } }))); m2.frustumCulled = false; NYE.rs.add(m2); SHU.tNye.value = NYK.rt.texture; nyeReflDraw(); }
  // the light on the terrace comes from one fixed direction, the show's centre, so the shadows pulse but never jump
  NYE.dir = new THREE.Vector3(C.c[0] - C.eye[0], 0, C.c[1] - C.eye[2]).normalize().multiplyScalar(Math.cos(34 * DEG)).setY(Math.sin(34 * DEG));
  NYE.ready = true; nyeUI(); }
function nyeReflDraw() {
  if (!NYE.rs) return; const C = NYE.C, c = NYE.rc, e = camera.position, w = C.water; c.position.set(e.x, 2 * w - Math.max(e.y, w + 0.5), e.z); c.lookAt(C.c[0], c.position.y + Math.hypot(C.c[0] - e.x, C.c[1] - e.z) * Math.tan((C.rl || 26) * DEG), C.c[1]); c.updateMatrixWorld();
  const pr = renderer.getRenderTarget(), xe = renderer.xr.enabled, cc = renderer.getClearColor(new THREE.Color()).clone(), ca = renderer.getClearAlpha(), tm = renderer.toneMapping, oe = renderer.outputEncoding;
  renderer.xr.enabled = false; renderer.toneMapping = THREE.NoToneMapping; renderer.outputEncoding = THREE.LinearEncoding; renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(NYK.rt); renderer.clear(); renderer.render(NYE.rs, c);
  renderer.setRenderTarget(pr); renderer.setClearColor(cc, ca); renderer.xr.enabled = xe; renderer.toneMapping = tm; renderer.outputEncoding = oe;
  SHU.uNyeM.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); }
// ---------- a shell goes up ----------
function nyeLaunch(e) {
  const t = NYE.t, S = NYE.slots; let k = 0; while (k < NYE_SL && S[k] && S[k].t + S[k].life > t) k++; if (k >= NYE_SL) return; S[k] = e; e.shot = false;
  NYE.D.set([e.o[0], e.o[1], e.o[2], e.t, e.A[0], e.A[1], e.A[2], e.R, e.B[0], e.B[1], e.B[2], e.k, e.rise, e.life, e.gr, e.w, e.g[0], e.g[1], e.g[2], e.tr, e.ax[0], e.ax[1], e.ax[2], e.fl * NYE.C.R * (e.k === 6 ? 0.9 : Math.min(1.5, e.R / NYE.C.R))], k * 24); NYE.tS.needsUpdate = true;
  if (e.rise > 1 && NYE.snd) nyeSay('lift', e.g, 0.1, 0.9 + Math.random() * 0.2); }
function nyeBurst(e) {
  if (e.k !== 6 && e.k < 7) { const P = NYE.sU, i = NYE.pi = ((NYE.pi || 0) + 1) % (XR.on ? 12 : NYE_PF); P.uP.value[i].set(e.o[0], e.o[1], e.o[2], e.t); P.uQ.value[i].set(e.A[0], e.A[1], e.A[2], e.R * 1.15); }
  if (!NYE.snd) return; const d = Math.hypot(e.o[0] - camera.position.x, e.o[2] - camera.position.z), dl = Math.min(d / 343, 2.2), big = Math.pow(e.R / NYE.C.R, 1.3) * e.snd;
  if (e.k >= 7) nyeSay('lift', e.o, 0.16, 1, dl * 0.9); else nyeSay('boom' + Math.floor(Math.random() * 3), e.o, Math.min(1.6, 0.62 * big), 0.82 + Math.random() * 0.34 - 0.08 * Math.min(2, big), dl);
  if (e.k === 5) nyeSay('crackle', e.o, 0.3, 0.9 + Math.random() * 0.2, dl + e.life * 0.36); else if (e.k === 2 && Math.random() < 0.7) nyeSay('crackle', e.o, 0.1, 0.7, dl + 1.2); }
// ---------- starting and stopping ----------
function nyeStart(o) {
  o = o || {}; if (!NYE.ready) return false; const C = NYE.C; if (!NYE.ev) NYE.ev = nyeScript(C); nyeReset();
  if (typeof setWeather === 'function' && ENV.weather !== 'clear') setWeather('clear'); ENV.sunset = null; ENV.sunMode = null; ENV.shower = null; ENV.rate = 0; ENV.adaptSnap = 2;
  NYE.t = o.t !== undefined ? o.t : NYE_T0; NYE.p0 = performance.now(); NYE.t0 = NYE.t; NYE.on = NYE.live = true; NYE.hset = null; NYE.k = 0; NYE.said = {};
  if (!o.stay && C.view && !C.view(camera.position)) { const s = SPOTS.find(q => q.id === C.spot); if (s) { if (XR.on && typeof xrGoSpot === 'function') xrGoSpot(s); else goSpot(C.spot, true); } }
  if (typeof closeSheets === 'function' && !XR.on) closeSheets(); if (XR.on && typeof xuiShow === 'function') xuiShow(false);
  if (C.start) C.start(); nyeHour(); nyeChips(); toast('Twenty seconds to midnight. Look up.'); return true; }
function nyeReset() { NYE.slots.length = 0; for (let s = 0; s < NYE_SL; s++) NYE.D[s * 24 + 3] = 1e6; NYE.tS && (NYE.tS.needsUpdate = true); if (NYE.sU) for (const p of NYE.sU.uP.value) p.w = -1e4; NYE.F.fill(0); NYE.f.fill(0); }
// stop: no more shells; what is burning burns out. hard: everything off now (a change of place)
function nyeStop(hard) { if (!NYE.ready || !NYE.live) return; NYE.on = false; NYE.stopT = NYE.t; if (NYE.sb && SND.ctx) { const n = SND.ctx.currentTime; for (const p of NYE.sb.P) { p.g.gain.cancelScheduledValues(n); p.g.gain.setTargetAtTime(0, n, hard ? 0.05 : 1.2); } NYE.sb = null; NYE.snd = false; } if (hard) nyeOff(); else if (NYE.C.stop) NYE.C.stop(); nyeChips(); }
function nyeOff() { NYE.live = NYE.on = false; NYE.aim = null; nyeReset(); if (NYE.g) NYE.g.instanceCount = 1; if (NYE.sg) NYE.sg.instanceCount = 1; SHU.uNyeK.value = 0; if (SHU.uCloudGlow && !(NYE.C && NYE.C.ownGlow)) SHU.uCloudGlow.value.set(0, 0, 0); NYE.F.fill(0); if (NYE.U) NYE.U.uT.value = -1e3; if (NYE.C && NYE.C.stop) NYE.C.stop(); nyeChips(); }
function nyeSeek(t) { if (!NYE.on) nyeStart({ t, stay: true }); nyeReset(); NYE.t = t; NYE.t0 = t; NYE.p0 = performance.now(); NYE.k = 0; NYE.snd = false; const E = NYE.ev; while (NYE.k < E.length && E[NYE.k].l <= t) { const e = E[NYE.k++]; if (e.t + e.life > t) nyeLaunch(e); if (e.t <= t && e.t > t - 16) { nyeBurst(e); e.shot = true; } } nyeHour(); }
function nyeHour() { const h = (24 + Math.min(NYE.t, 200) / 3600) % 24; ENV.hour = h; ENV.rate = 0; NYE.hset = h; if (typeof uiTime === 'function') uiTime(true); }
// ---------- every frame ----------
function nyeTick(dt) {
  if (!NYE.ready) return; const C = NYE.C, now = performance.now(); nyeMidnight(now);
  if (!NYE.live) return;
  // moving the clock, or letting time pass, ends the show
  if (NYE.on && NYE.hset !== null && (Math.abs(ENV.hour - NYE.hset) > 2e-4 || ENV.rate || ENV.sunset)) nyeStop();
  if (QA) NYE.t += dt; else { const t = NYE.t0 + (now - NYE.p0) / 1000; if (t - NYE.t > 3) { NYE.t = t; } else NYE.t = Math.max(NYE.t, t); }
  const t = NYE.t, E = NYE.ev, S = NYE.slots;
  if (NYE.on) { nyeSoundTick(t); while (NYE.k < E.length && E[NYE.k].l <= t) { const e = E[NYE.k++]; if (e.t + e.life > t) nyeLaunch(e); } nyeHour(); }
  // the light of what is burning: quick at the burst, then the stars' own glow
  let top = 0, f0 = 0, f1 = 0, f2 = 0; for (let k = 0; k < S.length; k++) { const e = S[k]; if (!e) continue; const a = t - e.t; if (a > e.life) continue; top = k + 1; if (a < 0) continue; if (!e.shot) { e.shot = true; if (NYE.on) nyeBurst(e); }
    const w = (e.fl > 0.25 ? 1 : 0.35) * Math.pow(e.R / C.R, 1.4) * (0.9 * Math.exp(-a * 7) + 0.3 * (1 - sstep(0.4, 1, a / e.life))) * (e.k === 6 ? 0.5 : 1), m = Math.exp(-a * 7) * 0.5; f0 += w * lerp(e.A[0], 1, m); f1 += w * lerp(e.A[1], 1, m); f2 += w * lerp(e.A[2], 1, m); }
  const F = NYE.F, f = NYE.f, kf = Math.min(1, dt * 22), ks = Math.min(1, dt * 1.4); F[0] += (f0 - F[0]) * kf; F[1] += (f1 - F[1]) * kf; F[2] += (f2 - F[2]) * kf; for (let i = 0; i < 3; i++) f[i] += (F[i] - f[i]) * ks;
  NYE.U.uT.value = t; NYE.g.instanceCount = Math.max(1, top * NYE_ST); NYE.sg.instanceCount = XR.on ? 12 : NYE_PF; const sm = 1 / (1 + 0.25 * Math.max(F[0], F[1], F[2]));
  NYE.sU.uF.value.set(F[0], F[1], F[2]).multiplyScalar(0.34 * sm); NYE.sU.uA.value.set(...(C.amb || [0.03, 0.032, 0.045]));
  NYE.aim = NYE.dir; SHU.uNyeK.value = C.rk || 1; NYE.fc = (NYE.fc || 0) + 1; if (NYE.rs && (!XR.on || NYE.fc % 2)) nyeReflDraw();
  if (C.frame) C.frame(t, F, f, dt);
  if (NYE.on && t > NYE_END) { NYE.on = false; NYE.stopT = t; nyeChips(); }
  if (!NYE.on && !top && t > (NYE.stopT || 0) + 17) nyeOff(); }
// the flashes on the place (from envUpdate, after the place has set its night)
function nyeLight() {
  if (!NYE.live) return; const F = NYE.F, C = NYE.C, k = C.lk || 1, h = hemi, i = h.intensity, a = 0.012 * k / (1 + 0.1 * Math.max(F[0], F[1], F[2])), U = SHU;
  h.color.multiplyScalar(i); h.groundColor.multiplyScalar(i); h.color.r += F[0] * a; h.color.g += F[1] * a; h.color.b += F[2] * a; h.groundColor.r += F[0] * a * 0.5; h.groundColor.g += F[1] * a * 0.5; h.groundColor.b += F[2] * a * 0.5; h.intensity = 1;
  U.uAmbCol.value.r += F[0] * a * 0.8; U.uAmbCol.value.g += F[1] * a * 0.8; U.uAmbCol.value.b += F[2] * a * 0.8;
  const m = Math.max(F[0], F[1], F[2], 1e-4); sunLight.color.setRGB(F[0] / m, F[1] / m, F[2] / m); sunLight.intensity = 0.075 * k * m / (1 + 0.12 * m);
  if (!XR.on && U.uCloudGlow) { const c = U.uCloudGlow.value, g = 0.05; if (!C.ownGlow) c.set(0, 0, 0); c.x += NYE.f[0] * g; c.y += NYE.f[1] * g; c.z += NYE.f[2] * g; } }
// ---------- the real midnight: on 31 December the show starts by itself ----------
function nyeMidnight(now) {
  if (QA || now - (NYE.mt || 0) < 500) return; NYE.mt = now; const d = new Date(), mo = d.getMonth(), da = d.getDate(), s = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds() + d.getMilliseconds() / 1000;
  const eve = mo === 11 && da === 31, day1 = mo === 0 && da === 1, t = eve ? s - 86400 : day1 ? s : 1e9;
  if (t > NYE_T0 && t < 150 && !NYE.real) { NYE.real = true; nyeStart({ t, real: true }); return; }
  if (!NYE.hint && NYE.up && now - NYE.up > 6000) { NYE.hint = true; if (eve && s > 64800 && t < NYE_T0) toast('Stay until midnight: the fireworks start by themselves'); else if ((mo === 11 && da > 19) || (mo === 0 && da < 7)) toast('New Year’s Eve fireworks: tap the clock'); }
  if (!NYE.up) NYE.up = now; }
// ---------- the switches: the Time sheet, the seat sheet, the headset's Evening row ----------
function nyeUI() {
  if (LOC._nyeUI) { nyeChips(); return; } LOC._nyeUI = true;
  if (LOC.timeChips && !LOC.timeChips.some(c => c[0] === 'nye')) LOC.timeChips.push(['nye', 'New Year’s Eve']);
  const xo = LOC.xrOptions, xa = LOC.xrOption; LOC.xrOptions = () => [{ id: 'nye', label: NYE.on ? 'Stop fireworks' : 'New Year’s Eve', on: NYE.on }].concat(xo ? xo() : []); LOC.xrOption = id => { if (id === 'nye') { if (NYE.on) nyeStop(); else nyeStart(); XUI.dirty = true; } else if (xa) xa(id); };
  const sh = typeof document !== 'undefined' && document.getElementById('sheetTime'); if (sh && !document.getElementById('nyeRow')) { const h = document.createElement('h3'); h.textContent = 'New Year’s Eve'; h.id = 'nyeHead'; const d = document.createElement('div'); d.id = 'nyeRow'; d.className = 'rowline'; d.innerHTML = '<button class="btn" id="nyeGo"></button>'; const a = sh.querySelector('h2'); a.after(h); h.after(d); d.querySelector('#nyeGo').onclick = () => { if (NYE.on) nyeStop(); else nyeStart(); }; }
  nyeChips(); }
function nyeChips() { const b = typeof document !== 'undefined' && document.getElementById('nyeGo'); if (b) b.textContent = NYE.on ? 'Stop the fireworks' : 'Count down to midnight'; if (typeof XUI !== 'undefined') XUI.dirty = true; }
// ---------- sound: booms that arrive late (sound takes two seconds to cross 650 m), crackle, the crowd, the bells ----------
// made once, a slice a frame during the countdown, and kept for the session
function* nyeSynth(c) {
  const sr = 24000, mk = s => { const b = c.createBuffer(1, Math.floor(s * sr), sr); return [b, b.getChannelData(0)]; }, B = {}, W = () => Math.random() * 2 - 1;
  const norm = (x, v) => { let m = 1e-6; for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(x[i])); for (let i = 0; i < x.length; i++) x[i] *= v / m; };
  for (let v = 0; v < 3; v++) { const [b, x] = mk(3.4), n = x.length, y = new Float32Array(n); let l1 = 0, l2 = 0, t1 = 0, t2 = 0, ph = 0; const f0 = 30 + v * 5;
    for (let i = 0; i < n; i++) { const t = i / sr, w = W(); l1 += (w - l1) * 0.045; l2 += (l1 - l2) * 0.045; t1 += (w - t1) * 0.012; t2 += (t1 - t2) * 0.012; ph += TAU * (f0 + 75 * Math.exp(-t * 22)) / sr; y[i] = Math.sin(ph) * Math.exp(-t * 6.5) * 0.9 + l2 * 7 * Math.exp(-t * 4.2) + t2 * 16 * Math.exp(-t * 1.5) * Math.min(1, t * 8) * 0.55 + w * Math.exp(-t * 70) * 0.3; if (i % 12000 === 0) yield; }
    // its echoes off the city
    let q = 0; const E = [[0.21 + 0.05 * v, 0.4], [0.47 + 0.09 * v, 0.27], [0.83 + 0.07 * v, 0.18], [1.3 + 0.1 * v, 0.1]].map(([d, k]) => [Math.floor(d * sr), k]); for (let i = 0; i < n; i++) { let e = 0; for (const [d, k] of E) if (i >= d) e += y[i - d] * k; q += (e - q) * 0.16; x[i] = (y[i] + q) * Math.min(1, (n - i) / 6000); if (i % 16000 === 0) yield; }
    norm(x, 0.9); B['boom' + v] = b; }
  { const [b, x] = mk(2.4); for (let k = 0; k < 150; k++) { const s = Math.floor((0.05 + 2.1 * Math.pow(Math.random(), 1.3)) * sr), a = 0.2 + Math.random() * 0.8, d = 260 + Math.random() * 500; let p = 0; for (let i = 0; i < 900 && s + i < x.length; i++) { const w = W(); x[s + i] += (w - p) * a * Math.exp(-i / sr * d * 3); p = w * 0.6; } if (k % 40 === 0) yield; } norm(x, 0.8); B.crackle = b; }
  { const [b, x] = mk(1.6); let l = 0, h = 0; for (let i = 0; i < x.length; i++) { const t = i / sr, w = W(); l += (w - l) * 0.03; h += (w - h) * (0.12 + 0.1 * t); x[i] = l * 5 * Math.exp(-t * 13) + Math.sin(TAU * 62 * t) * Math.exp(-t * 16) * 0.9 + (w - h) * 0.05 * Math.min(1, t * 4) * Math.exp(-t * 1.6); } norm(x, 0.8); B.lift = b; yield; }
  // voices: a buzzing throat through two formants, each person starting and gliding their own way
  const crowd = function* (dur, nv, f, clap) { const [b, x] = mk(dur); for (let k = 0; k < nv; k++) { const s0 = Math.floor(f.on(k) * sr), L = Math.floor(f.len(k) * sr), p0 = f.p0(k), gl = f.gl(k), vow = f.vow(k), amp = 0.4 + Math.random() * 0.6; let ph = Math.random(), z = [0, 0, 0, 0]; const co = [[vow[0], 90], [vow[1], 140]].map(([fr, bw]) => { const r = Math.exp(-PI * bw / sr); return [2 * r * Math.cos(TAU * fr / sr), -r * r, (1 - r) * 1.6]; });
      for (let i = 0; i < L && s0 + i < x.length; i++) { const u = i / L, fq = p0 * (1 + gl * Math.sin(u * PI * 0.8)) * (1 + 0.012 * Math.sin(i / sr * 34 + k)); ph += fq / sr; ph -= Math.floor(ph); const s = (ph * 2 - 1) * 0.8 + W() * 0.4, a = co[0], c2 = co[1], y1 = a[0] * z[0] + a[1] * z[1] + a[2] * s; z[1] = z[0]; z[0] = y1; const y2 = c2[0] * z[2] + c2[1] * z[3] + c2[2] * s; z[3] = z[2]; z[2] = y2; x[s0 + i] += (y1 + y2 * 0.6) * amp * Math.min(1, i / 1600) * Math.min(1, (L - i) / 3000); } if (k % 3 === 0) yield; }
    for (let k = 0; k < clap; k++) { const s = Math.floor((0.3 + Math.random() * (dur - 0.6)) * sr), a = 0.02 + Math.random() * 0.05; let p = 0; for (let i = 0; i < 260 && s + i < x.length; i++) { const w = W(); p += (w - p) * 0.45; x[s + i] += p * a * Math.exp(-i / 60); } if (k % 200 === 0) yield; } 
    let l = 0; for (let i = 0; i < x.length; i++) { l += (x[i] - l) * 0.3; x[i] = l * Math.min(1, i / 4000) * Math.min(1, (x.length - i) / 14000); } norm(x, 0.8); return b; };
  const V = [[730, 1190], [640, 1250], [420, 1050], [560, 1700], [360, 880]], R = (a, b2) => a + Math.random() * (b2 - a);
  B.cheer0 = yield* crowd(6, 36, { on: () => Math.pow(Math.random(), 1.6) * 3.2, len: () => R(0.8, 2.6), p0: () => R(170, 480), gl: () => R(0.15, 0.7), vow: k => V[k % 5] }, 900);
  B.cheer1 = yield* crowd(5, 24, { on: () => Math.random() * 2.6, len: () => R(0.7, 2.1), p0: () => R(150, 430), gl: () => R(-0.25, 0.5), vow: k => V[(k * 2) % 5] }, 500);
  B.hey = yield* crowd(0.9, 26, { on: () => Math.random() * 0.12, len: () => R(0.28, 0.5), p0: () => R(130, 360), gl: () => R(0.02, 0.18), vow: k => V[(k * 3) % 5] }, 0);
  B.ooh = yield* crowd(3, 20, { on: () => Math.random() * 0.5, len: () => R(1.2, 2.2), p0: () => R(150, 380), gl: () => R(0.2, 0.5), vow: k => V[4 - (k % 2) * 2] }, 0);
  return B; }
function nyeSoundReady() {
  const c = SND.ctx, C = NYE.C; if (!c || !SND.on || c.state !== 'running' && !QA || !C.out) return false;
  if (!NYK.buf) { if (!NYK.job) NYK.job = nyeSynth(c); const t = performance.now(); let r; do r = NYK.job.next(); while (!r.done && performance.now() - t < (XR.on ? 2.5 : 4)); if (r.done) { NYK.buf = r.value; NYK.job = null; } else return false; }
  if (!NYE.sb || NYE.sb.c !== c) {
    // five directions across the show, each with its own limiter; the place's own bus muffles them indoors
    const L = Math.hypot(C.c[0] - C.eye[0], C.c[1] - C.eye[2]), dx = (C.c[0] - C.eye[0]) / L, dz = (C.c[1] - C.eye[2]) / L;
    const P = [-2, -1, 0, 1, 2].map(i => { const a = i * 16 * DEG, x = dx * Math.cos(a) - dz * Math.sin(a), z = dx * Math.sin(a) + dz * Math.cos(a), g = c.createGain(), k = c.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 5; k.attack.value = 0.003; k.release.value = 0.3;
      g.gain.value = 1; const o = c.createGain(); o.gain.value = 0.4 * (C.vol || 1);   // (the limiter adds its own make-up gain, about 8 dB)
      g.connect(k); k.connect(o); o.connect(C.out([C.eye[0] + x * 60, C.eye[1] + 25, C.eye[2] + z * 60], 60)); return { g, x, z }; }); NYE.sb = { c, P }; }
  return true; }
function nyeSay(name, pos, v, rate, delay) { const b = NYK.buf && NYK.buf[name], S = NYE.sb; if (!b || !S) return; const c = S.c, dx = pos[0] - NYE.C.eye[0], dz = pos[2] - NYE.C.eye[2], L = Math.hypot(dx, dz) || 1; let k = 0, m = -2; S.P.forEach((p, i) => { const d = p.x * dx / L + p.z * dz / L; if (d > m) { m = d; k = i; } });
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; g.gain.value = v; s.connect(g); g.connect(S.P[k].g); s.start(c.currentTime + (delay || 0) + 0.01); s.onended = () => { try { g.disconnect(); } catch (e) { } }; }
function nyeSoundTick(t) {
  const was = NYE.snd; NYE.snd = nyeSoundReady(); if (!NYE.snd) return; const C = NYE.C, S = NYE.said || (NYE.said = {}), c = NYE.sb.c, cr = C.crowd || [C.c[0], 0, C.c[1]], once = (k, a, fn) => { if (!S[k] && t >= a) { S[k] = 1; if (t < a + 1.5) fn(c.currentTime + 0.02); } };
  if (!was && t > 2) for (const k of ['bells', 'horns']) S[k] = S[k] || (t > 25 ? 1 : 0);
  for (let k = 10; k >= 1; k--) once('n' + k, -k, () => nyeSay('hey', cr, 0.1 + 0.022 * (10 - k), k > 3 ? 1 : 1.08));
  once('pre', -17, () => nyeSay('cheer1', cr, 0.07, 0.95)); once('roar', 0.05, () => { nyeSay('cheer0', cr, 0.42, 1); nyeSay('cheer1', cr, 0.3, 1.04, 1.8); nyeSay('cheer0', cr, 0.26, 0.96, 4.2); });
  once('bells', 0.4, a => C.bells && C.bells(a)); once('horns', 3, a => C.horns && C.horns(a)); once('horns2', 150, a => C.horns && C.horns(a)); once('song', C.songT || 9, a => C.song && C.song(a));
  [[24, 'cheer1', 0.12], [47.5, 'ooh', 0.16], [56, 'ooh', 0.13], [66, 'ooh', 0.12], [79, 'cheer1', 0.14], [96, 'ooh', 0.18], [112, 'cheer1', 0.15], [139, 'cheer1', 0.16], [160, 'cheer0', 0.18], [178, 'cheer0', 0.26], [185.5, 'ooh', 0.24], [189, 'cheer0', 0.44], [193, 'cheer1', 0.32], [197, 'cheer0', 0.22], [204, 'cheer1', 0.12]].forEach(([a, n, v], i) => once('c' + i, a, () => nyeSay(n, cr, v, 0.95 + Math.random() * 0.1)));
  once('bells2', 192, a => C.bells2 && C.bells2(a)); }
// Auld Lang Syne (traditional), a far-off brass band: melody, an octave below, and held chords
function nyeAuld(out, t0, v) {
  const c = SND.ctx, q = 0.62, F = { C: 261.63, D: 293.66, E: 329.63, F: 349.23, G: 392, A: 440, c: 523.25, d: 587.33 }, m = 'C1 F1.5 F.5 F1 A1 G1.5 F.5 G1 A1 F1.5 F.5 A1 c1 d3 d1 c1.5 A.5 A1 F1 G1.5 F.5 G1 A1 F1.5 D.5 D1 C1 F3 d1 c1.5 A.5 A1 F1 G1.5 F.5 G1 d1 c1.5 A.5 A1 c1 d3 d1 c1.5 A.5 A1 F1 G1.5 F.5 G1 A1 F1.5 D.5 D1 C1 F4'.split(' ');
  const f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.value = 1500; f.Q.value = 0.6; g.gain.value = v; f.connect(g); g.connect(out); const nt = (fr, t, d, a, ty) => { const o = c.createOscillator(), e = c.createGain(); o.type = ty || 'sawtooth'; o.frequency.setValueAtTime(fr * 0.985, t); o.frequency.linearRampToValueAtTime(fr, t + 0.06); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(a, t + 0.07); e.gain.setTargetAtTime(a * 0.7, t + 0.09, 0.2); e.gain.setTargetAtTime(0, t + d * 0.92, 0.07); o.connect(e); e.connect(f); o.start(t); o.stop(t + d + 0.5); };
  let t = t0; for (const s of m) { const fr = F[s[0]], d = parseFloat(s.slice(1)) * q; nt(fr, t, d, 0.24); nt(fr * 1.004, t + 0.01, d, 0.16); nt(fr / 2, t, d, 0.16); t += d; }
  const ch = { F: [87.3, 220, 261.6], C: [65.4, 196, 329.6], B: [116.5, 233.1, 293.7], D: [73.4, 220, 293.7] }; 'F C F B F C B F B F C F B F C B F'.split(' ').forEach((k, i) => { const a = t0 + q + i * 4 * q; if (i < 16) for (const x of ch[k]) nt(x, a, 3.8 * q, 0.09); }); return t - t0; }
// a ship's horn: two reeds a third apart
function nyeHorn(out, t, f0, v) { const c = SND.ctx; for (const f of [f0, f0 * 1.26]) { const o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 620; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.15); g.gain.setValueAtTime(v, t + 2.1); g.gain.linearRampToValueAtTime(0, t + 2.6); o.connect(lp); lp.connect(g); g.connect(out); o.start(t); o.stop(t + 2.7); } }
