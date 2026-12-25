// ===================== 251 VERSAILLES, 1689: CONSTANTS, TEXTURES, THE GALLERY'S OWN LIGHT, MATERIALS, HELPERS =====================
// The Hall of Mirrors on Monday 15 August 1689, the last summer of the silver (brief: Claude Doc "Places brief: Versailles", WEzGndnSgPRzv3YFdjWXc9,
// and Ollie's eight images). Sizes: 73 x 10.5 x 12.3 m are published; the bay spacing and every height below the vault are read off photographs.
// World: floor y = 0, x = 0 the centre line, z = 0 the inside face of the window wall, -Z down the canal (bearing 291.83), +X to the right (War Salon).
//   windows at x = 4.15 k (k = -8..8), mirrors opposite on z = 10.5, garden terrace y = -8.3, the lower garden y = -14.3.
// Everything in the gallery is lit by one small set of functions (VG_GL): the sun through the seventeen arches worked out ray by ray (and again off the
// mirrors), the row of windows as one long strip of daylight, the candles by their pattern. No engine lamps, no light bake, the same at 2 m and at 70 m.
// The mirrors are holes: behind them stands the gallery again with z turned round 10.5 (a mesh with scale z = -1). It shares geometry and shaders, and
// shades itself as seen by your own reflected eye, so the depth and the reflections in it are right for both eyes.
const VG = { P: 4.15, n: 8, hl: 36.5, D: 10.5, r: 1.1, sp: 5.5, sill: 0.12, ent: 7.55, cor: 8.75, crown: 12.3, wt: 0.9, GY: -8.3, LY: -14.3, bearing: 291.832,
  table: [0, 4.5], cs: [0.25, 4.40], chair: [0, 5.6], stool: [0, 7.4], day: [12.45, 3.3], door: 2, stand: [2.3, 10.6, 18.9, 27.2], tree: [6.2, 14.5, 22.8, 31.1], ped: [4.15, 12.45, 20.75, 29.05], chx: [6.1, 18.3, 30.5], ready: false, I: [], S: [] };
const VGT = { ok: false, n: 0 };
function vgTexLoad() { const F = v => () => v; return phLoad(VG_TEXP, { red: ['vgRedT', { k: 0.05, gain: 1.15, con: 0.7, rough: F(0.12) }], white: ['vgWhiT', { k: 0.05, con: 0.8, rough: F(0.16) }], green: ['vgGrnT', { k: 0.05, gain: 0.82, con: 0.8, rough: F(0.14) }], parquet: ['vgParT', { k: 0.5, rough: F(0.3) }],
  damask: ['vgDamT', { k: 0.8, rough: F(0.6) }], emboss: ['vgEmbT', { k: 2.2, rough: F(0.3) }], velvet: ['vgVelT', { k: 0.3, gain: 1.3, rough: F(0.9) }], gravel: ['vgGraT', { k: 1.0, rough: F(0.9) }],
  ceiling: ['', { keep: true, imgOnly: true }], garden: ['', { keep: true, imgOnly: true }], roof: ['', { keep: true, imgOnly: true }], lady: ['', { keep: true, imgOnly: true }] }, VGT); }
// ---------- what every shader here shares ----------
const VC3 = (r, g, b) => ({ value: new THREE.Color(r, g, b) });
VG.U = { uVsD: { value: new THREE.Vector3(0, 0.1, -1) }, uVsC: VC3(0, 0, 0), uVsG: VC3(0, 0, 0), uVk0: VC3(1, 0.6, 0.3), uVk1: VC3(0.5, 0.6, 0.8), uVg: VC3(0.1, 0.12, 0.06), uVa: VC3(0.05, 0.05, 0.05), uVcl: VC3(0.05, 0.04, 0.04), uVfl: VC3(0.05, 0.03, 0.02), uVwl: VC3(0.1, 0.1, 0.1),
  uVf: { value: new THREE.Vector4(40, 40, 0, 1) }, uVm: { value: new THREE.Vector4(0, 0, 0, 0) }, uVcC: VC3(1, 0.56, 0.24), uVoA: VC3(0.1, 0.1, 0.1), uVoS: VC3(0, 0, 0), uVoW: { value: 0 }, uVfs: { value: 0 }, uVdk: { value: 1 }, tSh: { value: null }, mSh: { value: null }, uShOn: { value: 0 }, uVdoor: { value: 0 }, uNs: { value: 0 } };
// uVf: x = how far in the flames have come (they are lit where |x| > it), y = the same for the chandeliers going out (lit where |x| < it), z = everything's level, w = flicker
// uVm: x = chandeliers, y = stands, z = pedestals, w = your own candlestick
const VG_GL = `
uniform vec3 uVsD, uVsC, uVsG, uVk0, uVk1, uVg, uVa, uVcl, uVfl, uVwl, uVcC, uVoA, uVoS; uniform vec4 uVf, uVm; uniform float uVoW, uVfs, uVdk, uNs, uShOn, uTime, uLite; uniform sampler2D tSh; uniform mat4 mSh;
float vgBx(float x){ return (fract(x / 4.15 + 0.5) - 0.5) * 4.15; }
// the clear night's own blue, over and above the engine's stars
vec3 vgNs(float y){ return mix(vec3(0.0165, 0.029, 0.064), vec3(0.0032, 0.0095, 0.036), pow(clamp(y, 0.0, 1.0), 0.42)) * uNs; }
// one arch of the row: 1 inside the opening, soft over w
float vgArch(vec2 q, float w){ float ax = abs(vgBx(q.x)); return (1.0 - smoothstep(1.1 - w, 1.1 + w, length(vec2(ax, max(q.y - 5.5, 0.0))))) * smoothstep(0.12 - w, 0.12 + w, q.y) * step(abs(q.x), 35.2); }
float vgLn(float d, float h, float w){ return clamp((h + w - d) / (2.0 * w), 0.0, 1.0) * min(1.0, h / w); }
// the casements' stiles and glazing bars (the middle window stands open)
float vgBars(vec2 q, float w){ float x = abs(vgBx(q.x)), y = abs(fract((q.y - 0.12) / 0.9 + 0.5) - 0.5) * 0.9, b = max(max(vgLn(x, 0.055, w), vgLn(abs(x - 0.55), 0.017, w)), max(vgLn(y, 0.017, w), vgLn(max(1.1 - length(vec2(x, max(q.y - 5.5, 0.0))), 0.0), 0.06, w))); return 1.0 - b * step(2.0, abs(q.x)); }
#include <packing>
float vgSh(vec3 p){ if (uShOn < 0.5) return 1.0; vec4 q = mSh * vec4(p, 1.0); q.xyz /= q.w; vec2 e = abs(q.xy - 0.5); if (max(e.x, e.y) > 0.495 || q.z > 1.0) return 1.0; float s = 0.0, z = q.z - 0.0009; const float o = 0.00032; s += step(z, unpackRGBAToDepth(texture2D(tSh, q.xy + vec2(-o, -o * 0.4)))); s += step(z, unpackRGBAToDepth(texture2D(tSh, q.xy + vec2(o * 0.4, -o)))); s += step(z, unpackRGBAToDepth(texture2D(tSh, q.xy + vec2(o, o * 0.4)))); s += step(z, unpackRGBAToDepth(texture2D(tSh, q.xy + vec2(-o * 0.4, o)))); return mix(1.0, s * 0.25, 1.0 - smoothstep(0.42, 0.495, max(e.x, e.y))); }
// how much of the sun's disc reaches P through its window (x) and off the mirrors (y)
vec2 vgSunK(vec3 P){ float iz = 1.0 / max(-uVsD.z, 0.08), t = max(P.z, 0.0) * iz, w = 0.012 + 0.0062 * t; vec2 q = P.xy + uVsD.xy * t, r; w = min(w + 0.7 * fwidth(q.x), 2.0); r.x = mix(1.0, vgArch(q, w) * vgBars(q, w), step(-0.02, P.z));
  float t1 = max(10.5 - P.z, 0.0) * iz, t2 = (21.0 - P.z) * iz; vec2 q1 = P.xy + uVsD.xy * t1, q2 = P.xy + uVsD.xy * t2; r.y = vgArch(q1, 0.02 + 0.006 * t1) * vgArch(q2, 0.03 + 0.007 * t2); return r; }
// daylight: the windows as one long strip of light 0.12 .. 6.4 m up, sky above your eye line and garden below it; and the same strip once more in the mirrors
vec3 vgStrip(float z, float y, float nz, float ny){ z = max(z, 0.08); float d0 = 0.12 - y, d1 = 6.4 - y, r0 = inversesqrt(z * z + d0 * d0), r1 = inversesqrt(z * z + d1 * d1), s0 = d0 * r0, s1 = d1 * r1, c0 = z * r0, c1 = z * r1, sh = clamp(0.0, s0, s1), ch = sqrt(1.0 - sh * sh);
  return mix(uVk0, uVk1, 0.42) * max(nz * (s1 - sh) + ny * (ch - c1), 0.0) + uVg * max(nz * (sh - s0) + ny * (c0 - ch), 0.0); }
vec3 vgDay(vec3 P, vec3 N){ return uVdk * (0.27 * vgStrip(P.z, P.y, -N.z, N.y) + 0.15 * vgStrip(21.0 - P.z, P.y, N.z, N.y)); }
float vgLit(float x){ return smoothstep(uVf.x - 0.7, uVf.x + 0.7, abs(x) + 0.7); }
// one lamp: diffuse in x, its glint along R in y (e: how sharp)
vec2 vgLamp(vec3 P, vec3 N, vec3 R, float e, vec4 L, float k){ vec3 d = L.xyz - P; float d2 = dot(d, d), id = inversesqrt(d2 + 0.02); d *= id; k /= (d2 + L.w); return vec2(max(dot(N, d) * 0.85 + 0.15, 0.0) * k, pow(max(dot(R, d), 0.0), e) * k * min(d2 * 0.35 + 0.4, 6.0) * (e * 0.055 + 0.6)); }
vec2 vgCandles(vec3 P, vec3 N, vec3 R, float e){ if (uVf.z < 0.002) return vec2(0.0); vec2 c = vec2(0.0); float sx = P.x < 0.0 ? -1.0 : 1.0, ax = abs(P.x);
  if (uVm.x > 0.004) { float a = (floor(P.x / 12.2) + 0.5) * 12.2, b = a + (P.x < a ? -12.2 : 12.2); a = clamp(a, -30.5, 30.5); c += vgLamp(P, N, R, e, vec4(a, 4.55, 5.25, 0.5), 15.0 * uVm.x * vgLit(a) * step(abs(a), uVf.y)); c += vgLamp(P, N, R, e, vec4(b, 4.55, 5.25, 0.5), 15.0 * uVm.x * vgLit(b) * step(abs(b), min(uVf.y, 31.0))); }
  float s = 2.3 + 8.3 * clamp(floor((ax - 2.3) / 8.3 + 0.5), 0.0, 3.0); c += vgLamp(P, N, R, e, vec4(s * sx, 2.12, 0.62, 0.75), 4.6 * uVm.y * vgLit(s));
  float p = 4.15 + 8.3 * clamp(floor((ax - 4.15) / 8.3 + 0.5), 0.0, 3.0); c += vgLamp(P, N, R, e, vec4(p * sx, 2.3, 9.68, 0.75), 3.6 * uVm.z * vgLit(p));
  c += vgLamp(P, N, R, e, vec4(0.25, 1.13, 4.40, 0.07), 0.62 * uVm.w); return c * uVf.w; }
// outside, along d (d.z < 0 is out over the garden): sky, the sun's glow, trees. b = blur 0..1
vec3 vgOut(vec3 d, float b){ float y = d.y; vec3 c = mix(uVk0, uVk1, smoothstep(0.0, 0.55, y)); float m = max(dot(d, uVsD), 0.0); c += uVsG * (0.28 * pow(m, 9.0) + mix(3.2 * pow(m, 260.0), 0.5 * pow(m, 26.0), b)); return mix(uVg, c, smoothstep(-0.02 - b * 0.35, 0.02 + b * 0.35, y)); }
// what a ray from P along R meets in the gallery: arches full of evening, the same arches again in the mirrors, marble, the vault, the floor
vec3 vgEnv(vec3 P, vec3 R, float rg){ float tz = R.z < 0.0 ? max(P.z, 0.01) / max(-R.z, 1e-3) : max(10.5 - P.z, 0.01) / max(R.z, 1e-3), ty = R.y > 0.0 ? max(10.6 - P.y, 0.05) / max(R.y, 1e-3) : max(P.y, 0.01) / max(-R.y, 1e-3), b = clamp(rg * 1.6, 0.0, 1.0);
  vec2 h = P.xy + R.xy * tz; float w = 0.02 + rg * min(tz, 9.0) * 0.8 + 1.3 * min(fwidth(h.x), 4.0), av = smoothstep(0.6, 1.7, w); w = min(w, 1.6); vec3 o = vgOut(vec3(R.xy, -abs(R.z)), b); vec3 wl = uVwl * (0.75 + 0.35 * mix(smoothstep(0.6 - w * 0.5, 1.2 + w * 0.5, abs(vgBx(h.x))), 0.56, av)); float hz = smoothstep(7.4, 6.0, h.y) * 0.5; vec3 a = mix(wl, o, mix(vgArch(h, w), hz, av));
  if (R.z > 0.0) { vec2 h2 = P.xy + R.xy * ((21.0 - P.z) / max(R.z, 1e-3)); vec3 i = mix(uVwl * 0.7, o, mix(vgArch(h2, min(w * 1.5, 1.6)), hz, av)) * 0.66; a = mix(wl, i, mix(vgArch(h, w), hz, av)); }
  vec3 f = R.y > 0.0 ? uVcl * (1.0 + 0.4 * sin(h.x * 2.3 + R.z * 7.0) * (1.0 - b) * (1.0 - smoothstep(0.35, 1.1, w))) : uVfl; return mix(a, f, smoothstep(-0.02 - b * 1.5, 0.02 + b * 1.5, (tz - ty) / (tz + ty))); }
`;
const VG_VS = `varying vec3 vP, vN, vE; varying vec2 vUv; varying float vTw;
#ifdef VC
attribute vec3 color; varying vec3 vC;
#endif
void main(){ vec4 p = vec4(position, 1.0); vec3 n = normal;
#ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
#endif
#ifdef VC
  vC = color;
#endif
  vP = p.xyz; vN = n; vUv = uv; vTw = modelMatrix[2][2] < 0.0 ? 1.0 : 0.0; vE = vTw > 0.5 ? vec3(cameraPosition.xy, 21.0 - cameraPosition.z) : cameraPosition;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * p; }`;
const VG_END = `
#ifndef NOTWIN
  // old quicksilver: a third of the light is lost and what comes back is a little cold
  if (vTw > 0.5) { float g = dot(c, vec3(0.3, 0.6, 0.1)); c = mix(vec3(g), c, 0.94) * vec3(0.70, 0.725, 0.70) + uVwl * 0.022; }
#endif
  gl_FragColor = vec4(min(c, vec3(24.0)), 1.0);
#include <tonemapping_fragment>
#include <encodings_fragment>
#include <dithering_fragment>
}`;
// defines: MAP, VC (vertex colours), BUMP (normal map), METAL, FLOOR (parquet: contact shade, long reflections), SHD (takes furniture shadows), DS, WAX, SHEEN, LEAF, CEIL
const VG_FS = `varying vec3 vP, vN, vE; varying vec2 vUv; varying float vTw; uniform vec3 uCol; uniform float uRg, uSp, uBk, uSoft;
#ifdef VC
varying vec3 vC;
#endif
#ifdef MAP
uniform sampler2D tM;
#endif
#ifdef BUMP
uniform sampler2D tN;
#endif
#ifdef EXTRA
uniform float uX;
#endif
#include <common>
#include <dithering_pars_fragment>
` + VG_GL + `
void main(){ vec3 N = normalize(vN);
#ifdef DS
  if (!gl_FrontFacing) N = -N;
#endif
  vec3 V = normalize(vE - vP), a = uCol; float rg = uRg;
#ifdef VC
  a *= abs(vC);
#endif
#ifdef MAP
  a *= pow(texture2D(tM, vUv, (uSoft - 1.0) * 1.1).rgb, vec3(2.2)); // softer in the headset, where fine detail falls under a pixel
#endif
#ifdef BUMP
  { vec3 m = texture2D(tN, vUv).xyz * 2.0 - 1.0; float fw = max(fwidth(vUv.x), fwidth(vUv.y)); m.xy *= uBk * (1.0 - smoothstep(0.004, 0.02, fw)); vec3 d1 = dFdx(vP), d2 = dFdy(vP); vec2 u1 = dFdx(vUv), u2 = dFdy(vUv); vec3 p1 = cross(N, d1), p2 = cross(d2, N), T = p2 * u1.x + p1 * u2.x, B = p2 * u1.y + p1 * u2.y; float s = sign(dot(d1, p2)) * inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12)); N = normalize(T * s * m.x + B * s * m.y + N * m.z); }
#endif
  float nv = max(dot(N, V), 0.0); vec3 R = reflect(-V, N); vec2 sk = uVsC.r > 0.0005 ? vgSunK(vP) : vec2(0.0);
#ifdef SHD
  if (uVsC.r > 0.0005) sk.x *= vgSh(vP + N * 0.012);
#endif
  float ao = 1.0;
#ifdef FLOOR
  { // the shade under the things that stand on it, by their pattern
    float ax = abs(vP.x), s = 2.3 + 8.3 * clamp(floor((ax - 2.3) / 8.3 + 0.5), 0.0, 3.0), t = 6.2 + 8.3 * clamp(floor((ax - 6.2) / 8.3 + 0.5), 0.0, 3.0), p = 4.15 + 8.3 * clamp(floor((ax - 4.15) / 8.3 + 0.5), 0.0, 3.0); ao *= 1.0 - 0.6 * exp(-max(length(vec2(ax - s, vP.z - 0.58)) - 0.2, 0.0) * 7.0); ao *= 1.0 - 0.72 * exp(-max(length(vec2(ax - t, vP.z - 0.72)) - 0.4, 0.0) * 5.0); ao *= 1.0 - 0.7 * exp(-max(length(vec2(ax - p, vP.z - 9.72)) - 0.24, 0.0) * 6.0);
    ao *= 1.0 - 0.34 * exp(-max(length(max(abs(vP.xz - vec2(0.0, 4.5)) - vec2(0.55, 0.28), 0.0)), 0.0) * 3.4); ao *= 1.0 - 0.45 * exp(-length(max(abs(vP.xz - vec2(0.0, 5.72)) - vec2(0.28, 0.26), 0.0)) * 4.5); ao *= 1.0 - 0.5 * exp(-length(max(abs(vP.xz - vec2(0.0, 7.4)) - vec2(0.2, 0.18), 0.0)) * 6.0); ao *= 1.0 - 0.62 * exp(-length(max(abs(vP.xz - vec2(12.45, 3.3)) - vec2(0.95, 0.38), 0.0)) * 4.5); ao *= 1.0 - 0.3 * exp(-min(vP.z + 0.1, 10.55 - vP.z) * 2.6); }
#else
  ao = 1.0 - 0.32 * exp(-max(vP.y, 0.0) * 2.4) * (1.0 - abs(N.y)) - 0.2 * exp(-abs(vP.y - 8.0) * 1.6) * step(vP.y, 8.0) * step(abs(N.y), 0.5);
#endif
  vec3 L2 = vec3(uVsD.xy, -uVsD.z); float e = 2.0 / (rg * rg * rg * rg + 0.0006); vec2 cd = vgCandles(vP, N, R, min(e, 900.0));
#ifdef LEAF
  vec3 dl = vgDay(vP, N) + uVa + uVsC * (max(dot(N, uVsD), 0.0) + 0.45 * pow(max(dot(-V, uVsD), 0.0), 2.0)) * sk.x + uVcC * cd.x;
#else
  vec3 dl = vgDay(vP, N) * ao + uVa * ao + uVsC * (max(dot(N, uVsD), 0.0) * sk.x + 0.55 * max(dot(N, L2), 0.0) * sk.y) + uVcC * cd.x * (0.55 + 0.45 * ao);
#endif
  dl += uVfl * (2.6 * max(-N.y, 0.0));
#ifdef CEIL
  dl += uVcC * cd.x * 1.6; { float l = dot(dl, vec3(0.45, 0.45, 0.1)); dl = mix(dl, vec3(l), 0.72) * vec3(1.45, 1.38, 1.5); }
#endif
  vec3 sp = vgEnv(vP, R, rg) * mix(1.0, ao, 0.6) + uVsC * sk.x * 0.18 * pow(max(dot(R, uVsD), 0.0), min(e, 400.0)) * (1.0 + e * 0.02);
  // a bright lamp is only a point: let its glint show without setting fire to the whole edge
#ifdef FLOOR
  sp += uVcC * min(cd.y * 0.12, 0.5);
#elif defined(METAL)
  sp += uVcC * min(cd.y, 3.2);
#else
  sp += uVcC * min(cd.y * 0.4, 2.0);
#endif
#ifdef METAL
  vec3 F = a + (1.0 - a) * pow(1.0 - nv, 5.0) * 0.6; vec3 c = F * sp * uSp + a * dl * 0.16;
#ifdef MIXM
  if (vC.r < 0.0) c = a * dl + sp * (0.04 + 0.7 * pow(1.0 - nv, 5.0));
#endif
#else
  float F = (0.04 + 0.96 * pow(1.0 - nv, 5.0) * (1.0 - rg * 0.75)) * uSp; vec3 c = a * dl + sp * F;
#endif
#ifdef SHEEN
  c += a * dl * (1.1 * pow(1.0 - nv, 2.5) - 0.12);
#endif
#ifdef EXTRA
  c += a * uX;
#endif
` + VG_END;
function vgM(name, o) { o = o || {}; const d = Object.assign({}, o.def || {}), T = o.t ? TEX[o.t] : null, U = Object.assign({}, SHU, VG.U, { uCol: { value: o.c || new THREE.Color(1, 1, 1) }, uRg: { value: o.rg === undefined ? 0.5 : o.rg }, uSp: { value: o.sp === undefined ? 1 : o.sp }, uBk: { value: o.bk || 1 }, uX: { value: 0 } });
  if (T) { d.MAP = 1; U.tM = { value: T.map }; T.map.anisotropy = Math.min(o.an || 4, MAXANISO); } if (o.map) { d.MAP = 1; U.tM = { value: o.map }; } if (o.n && TEX[o.n]) { d.BUMP = 1; U.tN = { value: TEX[o.n].normal }; } if (o.vc) d.VC = 1; if (o.metal) d.METAL = 1; if (o.shd !== false) d.SHD = 1; if (o.ds) d.DS = 1;
  const m = new THREE.ShaderMaterial({ defines: d, uniforms: U, vertexShader: VG_VS, fragmentShader: VG_FS, side: o.ds ? THREE.DoubleSide : THREE.FrontSide }); m.extensions.derivatives = true; m.name = name; m.dithering = true; m.userData.tile = o.tile || 1; m.userData.cast = !!o.cast; m.userData.receive = false; if (o.vc) m.userData.vc = 1; MATS[name] = m; return m; }
function vgMats() { const C = (r, g, b) => new THREE.Color(r, g, b);
  vgM('vgWhite', { t: 'vgWhiT', c: C(0.88, 0.83, 0.74), rg: 0.2, tile: 1.9 }); vgM('vgRed', { t: 'vgRedT', c: C(1.0, 0.84, 0.8), rg: 0.14, tile: 1.5, sp: 1.1 }); vgM('vgGreen', { t: 'vgGrnT', c: C(0.40, 0.50, 0.42), rg: 0.15, tile: 1.25, sp: 1.1 });
  vgM('vgFloor', { t: 'vgParT', c: C(0.62, 0.535, 0.40), rg: 0.17, tile: 1.05, sp: 1.35, def: { FLOOR: 1 }, an: 8 });
  // gilding and silver: one shader each, the metal's own colour on the vertices
  vgM('vgGilt', { vc: true, metal: true, rg: 0.3, sp: 1.05, cast: true }); vgM('vgSilver', { vc: true, metal: true, rg: 0.2, sp: 1.2, cast: true }); vgM('vgEmb', { c: C(0.93, 0.90, 0.85), metal: true, rg: 0.24, sp: 1.2, n: 'vgEmbT', bk: 1.5, tile: 0.62, cast: true });
  vgM('vgPaint', { vc: true, rg: 0.42, cast: true }); vgM('vgMix', { vc: true, metal: true, rg: 0.27, sp: 1.1, def: { MIXM: 1 } }); vgM('vgGloss', { vc: true, rg: 0.1, sp: 1.3, cast: true }); vgM('vgWood', { vc: true, rg: 0.3 });
  vgM('vgDamask', { t: 'vgDamT', c: C(0.92, 0.88, 0.78), rg: 0.55, tile: 0.66, ds: true, cast: true, def: { SHEEN: 1 } }); vgM('vgVelG', { t: 'vgVelT', c: C(3.2, 5.0, 3.7), rg: 0.9, sp: 0.2, tile: 0.4, def: { SHEEN: 1 }, cast: true }); vgM('vgVelR', { vc: true, c: C(1, 1, 1), rg: 0.9, sp: 0.2, def: { SHEEN: 1 }, cast: true });
  vgM('vgLeaf', { vc: true, rg: 0.34, ds: true, cast: true, def: { LEAF: 1 } }); vgM('vgFruit', { vc: true, rg: 0.45, cast: true });
  vgM('vgCrys', { c: C(0.92, 0.95, 1.0), metal: true, rg: 0.07, sp: 0.95 });
  vgM('vgEmbT', { c: C(0.62, 0.60, 0.57), metal: true, rg: 0.13, sp: 1.1, n: 'vgEmbT', bk: 0.2, tile: 0.5 }); vgM('vgPlainF', { t: 'vgParT', c: C(0.5, 0.42, 0.31), rg: 0.25, tile: 1.05, shd: false }); vgM('vgLetterM', { map: vgLetter(), c: C(0.95, 0.92, 0.85), rg: 0.8, sp: 0.4 });
  { const t = kitImgTex(PH_IMG.ceiling); t.anisotropy = Math.min(8, MAXANISO); t.wrapT = THREE.ClampToEdgeWrapping; vgM('vgCeil', { map: t, c: C(1.55, 1.42, 1.3), rg: 0.6, sp: 0.35, shd: false, def: { CEIL: 1 } }); VG.ceilT = t; const l = kitImgTex(PH_IMG.lady); vgM('vgLady', { map: l, c: C(1.5, 1.45, 1.3), metal: true, rg: 0.36, cast: true }); } }
// ---------- helpers ----------
const VG_GOLD = [1.0, 0.68, 0.27], VG_GOLDD = [0.62, 0.38, 0.13], VG_SIL = [0.93, 0.90, 0.85], VG_SILD = [0.5, 0.48, 0.45];
const vgC = c => new THREE.Color(c[0], c[1], c[2]);
// every piece knows its colour, so gilding, silver, paint and wood are one mesh each
// (VG.lo: building a far version, where every metal, paint and stuff shares one mesh)
const VG_FOLD = { vgGilt: 1, vgSilver: 1, vgEmb: 1, vgPaint: -1, vgGloss: -1, vgWood: -1, vgVelR: -1, vgVelG: -1 };
function vgAdd(B, g, mat, m, c, o) { if (mat === 'vgWax') { mat = 'vgPaint'; c = [0.9, 0.84, 0.7]; } if (VG.lo && VG_FOLD[mat]) { c = c || (mat === 'vgVelG' ? [0.04, 0.17, 0.10] : [1, 1, 1]); if (VG_FOLD[mat] < 0) c = c.map(v => -Math.max(v, 1e-3)); mat = 'vgMix'; } const M = MATS[mat]; if (M.userData.vc && !g.attributes.color) { const n = g.attributes.position.count, a = new Float32Array(n * 3), q = c || [1, 1, 1]; for (let i = 0; i < n; i++) { a[i * 3] = q[0]; a[i * 3 + 1] = q[1]; a[i * 3 + 2] = q[2]; } g = g.clone(); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); } return B.add(g, M, m || null, o || (g.userData && g.userData.metric ? { uvOff: [0, 0] } : undefined)); }
function vgBox(B, x0, x1, y0, y1, z0, z1, mat, c, off) { return vgAdd(B, boxG(x1 - x0, y1 - y0, z1 - z0), mat, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), c, { uvOff: off || [((x0 * 0.37 + y0 * 0.61) % 1 + 1) % 1, ((z0 * 0.7 + x1 * 0.23) % 1 + 1) % 1] }); }
// a flat piece facing +z, uv in metres
function vgFace(B, x0, x1, y0, y1, z, mat, c, off) { const g = planeM(x1 - x0, y1 - y0); return vgAdd(B, g, mat, mtx((x0 + x1) / 2, (y0 + y1) / 2, z), c, { uvOff: off || [0, 0] }); }
function vgGeo(pos, idx, uv, col) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv || new Array(pos.length / 3 * 2).fill(0), 2)); if (col) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); g.userData.metric = true; return g; }
// carry a moulding along a line in the xy plane: path [[x, y], ...]; prof [[out from the line (to its left), z], ...]
function vgRun(path, prof, closed) { const n = path.length, m = prof.length, pos = [], uv = [], idx = []; let s = 0; const nr = path.map((p, i) => { const a = path[closed ? (i - 1 + n) % n : Math.max(0, i - 1)], b = path[closed ? (i + 1) % n : Math.min(n - 1, i + 1)]; const e = [p[0] - a[0], p[1] - a[1]], f = [b[0] - p[0], b[1] - p[1]], le = Math.hypot(...e) || 1, lf = Math.hypot(...f) || 1; let tx = e[0] / le * (i || closed ? 1 : 0) + f[0] / lf * (i < n - 1 || closed ? 1 : 0), ty = e[1] / le * (i || closed ? 1 : 0) + f[1] / lf * (i < n - 1 || closed ? 1 : 0); const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const cs = (i || closed) && (i < n - 1 || closed) ? Math.max(0.5, (e[0] / le * tx + e[1] / le * ty)) : 1; return [-ty / cs, tx / cs]; });
  const vl = [0]; for (let j = 1; j < m; j++) vl.push(vl[j - 1] + Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1]));
  for (let j = 0; j < m - 1; j++) { const b0 = pos.length / 3; s = 0; const N = closed ? n + 1 : n; for (let i = 0; i < N; i++) { const p = path[i % n], q = nr[i % n]; if (i) { const a = path[(i - 1) % n]; s += Math.hypot(p[0] - a[0], p[1] - a[1]); } for (const k of [j, j + 1]) { pos.push(p[0] + q[0] * prof[k][0], p[1] + q[1] * prof[k][0], prof[k][1]); uv.push(s, vl[k]); } } for (let i = 0; i < N - 1; i++) { const a = b0 + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  return vgGeo(pos, idx, uv); }
function vgTube(pts, r, seg, k, taper) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, seg, r, k, false); if (taper !== undefined) { const p = g.attributes.position, q = new THREE.Vector3(); for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, q); const s = lerp(1, taper, i / seg); for (let j = 0; j <= k; j++) { const v = i * (k + 1) + j; p.setXYZ(v, q.x + (p.getX(v) - q.x) * s, q.y + (p.getY(v) - q.y) * s, q.z + (p.getZ(v) - q.z) * s); } } } return g; }
// a leaf that curls: along +y from the origin, face +z. w, h, curl (how far the tip comes forward), n rows
function vgLeafG(w, h, curl, n, back) { const pos = [], idx = [], uv = []; for (let i = 0; i <= n; i++) { const t = i / n, ww = w * Math.sin(Math.PI * Math.min(1, 0.16 + 0.84 * t)) ** 0.7 * (t > 0.98 ? 0.05 : 1), a = t * t * 1.9, y = h * (t - 0.30 * t * t * t * (curl ? 1 : 0)), z = curl * a * 0.55 + 0.012; pos.push(-ww, y, z - ww * 0.25, 0, y, z + ww * 0.18, ww, y, z - ww * 0.25); uv.push(0, t, 0.5, t, 1, t); if (i) { const b = i * 3 - 3; for (const k of [0, 1]) { idx.push(b + k, b + k + 1, b + k + 3, b + k + 1, b + k + 4, b + k + 3); if (back) idx.push(b + k, b + k + 3, b + k + 1, b + k + 1, b + k + 3, b + k + 4); } } } return vgGeo(pos, idx, uv); }
function vgPieces(fn, lo) { const B = new Builder(), g = new THREE.Group(); VG.lo = !!lo; fn(B); VG.lo = false; return B.build(g, 'x').map(m => [m.geometry, m.material]); }
// ---------- things that repeat: near and far versions, only what is in front of you, and once more in the mirrors ----------
// at: [{ x, y, z, ry, s }]; o: { d: near distance, cast, twin (false: not seen in the mirrors), tw(place): this one shows there, r: its radius }
function vgInst(name, near, far, at, o) { o = o || {}; const I = { name, at: at.map(p => { const M = mtx(p.x || 0, p.y || 0, p.z || 0, 0, p.ry || 0, 0, p.s || 1); return Object.assign({ M }, p); }), d: o.d || 9, r: o.r || 1.6, sets: [] };
  const mk = (list, kind, tw) => list.map(([g, m]) => { const q = new THREE.InstancedMesh(g, m, at.length); q.name = (tw ? 'vgtw' : 'vgin') + name + ':' + m.name; q.frustumCulled = false; q.castShadow = !tw && kind === 'n' && !!o.cast && m.userData.cast; q.receiveShadow = false; q.userData.noEnv = true; q.count = at.length; q.instanceMatrix.setUsage(THREE.DynamicDrawUsage); I.at.forEach((p, i) => q.setMatrixAt(i, p.M)); if (tw) VG.tw.add(q); else VG.real.add(q); return q; });
  for (const tw of o.twin === false ? [0] : [0, 1]) { I.sets.push({ tw, kind: 'n', m: mk(near, 'n', tw), key: '' }); if (far) I.sets.push({ tw, kind: 'f', m: mk(far, 'f', tw), key: '' }); } I.ok = p => !o.tw || o.tw(p); I.far = !!far; VG.I.push(I); return I; }
// one-off pieces: a mesh, and the same mesh in the mirrors
function vgStatic(name, fn, o) { o = o || {}; const L = vgPieces(fn), out = []; for (const [g, m] of L) { const q = new THREE.Mesh(g, m); q.name = 'vgst' + name + ':' + m.name; q.castShadow = !!o.cast && m.userData.cast; q.userData.noEnv = true; VG.real.add(q); out.push(q); if (o.twin !== false) { const t = new THREE.Mesh(g, m); t.name = 'vgtw' + name + ':' + m.name; t.userData.noEnv = true; VG.tw.add(t); q.userData.tw = t; } } return out; }
const _vgF = new THREE.Vector3(), _vgQ = new THREE.Vector3();
function vgCull() { const cp = camera.position; camera.getWorldDirection(_vgF); const fx = _vgF.x, fy = _vgF.y, fz = _vgF.z, fl = Math.hypot(fx, fz) || 1e-3, half = XR.on ? 1.02 : Math.atan(Math.tan(camera.fov / 114.6) * camera.aspect) + 0.06, warm = VG.warm > 0 && !vgSnap(), steep = Math.abs(fy) > 0.72, out = cp.z < -0.95;
  const an = Math.atan2(fz, fx), hv = steep ? 9 : half / Math.max(0.35, fl) ;
  // the mirror wall shows if any part of the view turns towards +z
  const seeM = warm || (cp.z > -8 && cp.z < 10.5 && (steep || (() => { const d = Math.abs(((an - PI / 2 + PI * 3) % TAU) - PI); return d < PI / 2 + half; })())); VG.tw.visible = seeM && !out || warm;
  for (const I of VG.I) for (const S of I.sets) { if (S.tw && !VG.tw.visible) continue; let k = ''; const L = []; I.at.forEach((p, i) => { if (S.tw && !I.ok(p)) return; const z = S.tw ? 21 - p.z : p.z, dx = p.x - cp.x, dz = z - cp.z, d = Math.hypot(dx, dz); if (!warm && d > I.r + 0.6) { let q = Math.abs(((Math.atan2(dz, dx) - an + PI * 3) % TAU) - PI); if (q > hv + Math.asin(Math.min(1, I.r / d))) return; }
      const near = !I.far || (d < I.d + (S.kind === 'n' && p.wasN ? 0.8 : 0)); if (!S.tw && I.far) p.wasN = near; if (I.far && !warm && near !== (S.kind === 'n')) return; L.push(i); k += i + ','; });
    if (k !== S.key) { S.key = k; for (const q of S.m) { L.forEach((i, j) => q.setMatrixAt(j, I.at[i].M)); q.count = L.length; q.instanceMatrix.needsUpdate = true; } } for (const q of S.m) q.visible = L.length > 0; } }
