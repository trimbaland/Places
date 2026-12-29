// ===================== 62 SANTORINI: A CAVE SUITE IN IMEROVIGLI (photo tiles, materials, the cave, the terrace and its pool) =====================
// World: terrace floor at y = 0, the sea 300 m below. Forward (-Z) looks west-north-west over the caldera to Therasia (bearing 282); the late-June
// sun sets a little right of that, between Therasia and Oia. +X runs north-north-east along the rim: Firostefani and Fira are behind your left
// shoulder and the cliffs towards Oia recede ahead on the right.
// The cave: x -2.44..2.44, z 0.35..4.35 inside (the façade's face is z = 0), walls to 1.9 m under an elliptical vault to 3.0 m, the bed in an
// arched alcove in the back wall. The terrace: x -4..4, z -5..0. The pool: x 1.5..4, z -5..-1.5, with an infinity edge on its front and right.
const ST = { SEA: -300, BEAR: 282, WL: -0.06, PF: -1.25, PX0: 1.75, PX1: 4.0, PZ0: -5.0, PZ1: -1.75, table: [-2.75, -4.32], TY: 0.745,
  u: { uGust: { value: 0 } }, boats: [], ready: false };
const STT = { ok: false, n: 0 };
// v68 relief for the crazy paving: the grey stones stand proud, slightly domed, and the white lime mortar lies sunk between them
// (luminance alone would raise the mortar: it is the brightest thing in the tile)
function stPaveH(L, W, H) { const N = W * H, b = phBox(L, W, H, 2), m = new Float32Array(N), o = new Float32Array(N); for (let i = 0; i < N; i++) m[i] = 1 - sstep(0.79, 0.855, b[i]);
  const s = phBox(m, W, H, 2), d = phBox(phBox(m, W, H, 8), W, H, 8); for (let i = 0; i < N; i++) o[i] = s[i] * (0.62 + 0.38 * Math.min(1, d[i] * 1.5)); return o; }
function stTexLoad() {
  SEA_BEARING = ST.BEAR; LOC.bearing = ST.BEAR; ST.sunsetAz = solarPos(ENV.doy, sunsetHour(ENV.doy)).az;
  if (typeof ST_TEXP === 'undefined') return null;
  const R = (b, k) => (i, L, h) => clamp(b - h * k, 0.05, 1), F = v => () => v, io = { imgOnly: true, keep: true };
  const D = Object.assign({}, ST_TEXP); if (typeof EX_TEXP !== 'undefined') { D.teak = EX_TEXP.planks || EX_TEXP.teak; D.stripe = EX_TEXP.stripe; }
  return phLoad(D, {
    wash: ['stWashT', { k: 0.2, rough: F(0.93) }], paving: ['stPaveT', { k: 1.5, rough: R(0.86, 0.2), height: stPaveH, hNormal: 1.0 }], poolp: ['stPoolT', { k: 0.4, rough: F(0.55) }],
    strata: ['stStrataT', { k: 1.2, rough: F(0.9) }], vrock: ['stVRockT', { k: 2.0, rough: F(0.9) }], lava: ['stLavaT', { k: 1.8, rough: F(0.85) }],
    bedlin: ['stBedT', { k: 0.5, rough: F(0.95) }], weave: ['stWeaveT', { k: 1.1, rough: F(0.95) }], blueW: ['stBlueT', { k: 1.4, rough: R(0.7, 0.2) }],
    door: ['stDoorT', { k: 1.1, clampT: true, rough: F(0.75) }], ceram: ['stCeramT', { k: 0.3, rough: F(0.12) }], fSide: ['stFSideT', { k: 0.2, rough: F(0.15) }],
    plaster: ['stPlasterT', { k: 0.6, rough: F(0.93) }], pot: ['stPotT', { k: 0.9, clampT: true, rough: F(0.86) }], limestone: ['stLimeT', { k: 0.6, rough: R(0.55, 0.12) }],
    sisal: ['stSisalT', { k: 1.4, rough: F(0.95) }], pine: ['stPineT', { k: 1.1, rough: R(0.7, 0.1) }], linen: ['stLinenT', { k: 0.35, rough: F(0.95) }],
    rattan: ['stRattanT', { k: 1.4, rough: F(0.8) }], marble: ['stMarbleT', { k: 0.3, rough: F(0.18) }], teak: ['stTeakT', { k: 1.2, rough: R(0.62, 0.1) }],
    stripe: ['stStripeT', { k: 0.6, rough: F(0.9) }], bark: ['stBarkT', { k: 1.6, rough: F(0.9) }],
    olive: ['-', io], fTop: ['-', io], yog: ['-', io], figs: ['-', io], thera: ['-', io], village: ['-', io], boug: ['-', io], boug2: ['-', io], rosemary: ['-', io], cloud: ['-', io], wispA: ['-', io], wispB: ['-', io] }, STT);
}
// an image kept by phLoad as a texture (cut-outs keep their alpha)
function stImg(k, rep) { const im = PH_IMG[k]; return im ? kitImgTex(im, rep) : null; }
// ---------- materials ----------
// soft shading in the cave's concave corners: floor and walls, the vault meeting the back and front walls (the cave is axis-aligned)
const ST_CAVE_AO = `
float stCaveAO(vec3 p){ float m = step(-2.7, p.x) * step(p.x, 2.7) * step(0.2, p.z) * step(p.z, 5.1) * step(p.y, 3.2) * step(-0.1, p.y); if (m < 0.5) return 1.0;
  float dF = max(p.y, 0.0), dS = max(2.44 - abs(p.x), 0.0), dB = max(4.35 - p.z, 0.0), dK = max(p.z - 0.35, 0.0);
  float ev = length(vec2(p.x / 2.44, max(p.y - 1.9, 0.0) / 1.1)); float dV = max(1.0 - ev, 0.0) * 1.1 + max(1.9 - p.y, 0.0) * 3.0;   /* v67: continuous (it jumped at 1.75 m: a faint line along the back and front walls, found by ChatGPT's graphics lab) */
  float o = (1.0 - 0.32 * exp(-(dF + dS) / 0.42)) * (1.0 - 0.3 * exp(-(dF + dB) / 0.42)) * (1.0 - 0.24 * exp(-(dS + dB) / 0.5)) * (1.0 - 0.16 * exp(-(dS + dK) / 0.45));
  o *= (1.0 - 0.22 * exp(-(dV + dB) / 0.55)) * (1.0 - 0.14 * exp(-(dV + dK) / 0.5)) * (1.0 - 0.1 * smoothstep(1.2, 3.8, p.z));
  return o; }
`;
// 2D simplex noise (Ashima Arts / Stefan Gustavson, MIT licence: github.com/ashima/webgl-noise), about -1..1. Used for
// bumps instead of the value noise vn(): vn's smoothstep fade flattens its slope along every lattice line, so a bump
// built from it shows a faint grid of creases.
const ST_SNOISE = `
vec3 snP(vec3 x){ return mod(((x * 34.0) + 1.0) * x, 289.0); }
float sn2(vec2 v){ const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy)); vec2 x0 = v - i + dot(i, C.xx); vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.0);
  vec3 p = snP(snP(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0); m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0; vec3 h = abs(x) - 0.5; vec3 ox = floor(x + 0.5); vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g; g.x = a0.x * x0.x + h.x * x0.y; g.yz = a0.yz * x12.xz + h.yz * x12.yw; return 130.0 * dot(m, g); }
`;
// gentle hand-plastered undulation (a bump from noise, strongest close up); fd sets how far out it fades
const ST_LUMPY = (k, far) => `{ vec3 vp = -vViewPosition; float fd = clamp(length(vp) / ${(far || 12).toFixed(1)}, 0.0, 1.0); float h = (sn2(vWPos.xz * 1.1 + vWPos.y * 0.9) * 0.3 + sn2(vWPos.zy * 2.3 + vWPos.x * 1.7) * 0.14) * (1.0 - fd);
  vec3 dpx = dFdx(vp), dpy = dFdy(vp); float hx = dFdx(h), hyy = dFdy(h); vec3 bn1 = cross(dpy, normal), bn2 = cross(normal, dpx); float bdet = dot(dpx, bn1); vec3 bgr = sign(bdet) * (hx * bn1 + hyy * bn2); normal = normalize(abs(bdet) * normal - bgr * ${k.toFixed(3)}); }`;
function stMats() {
  const TM = (n, t, ex, po, fb) => kitTM(n, t, ex, po, fb), N = GLSL_NOISE;
  TM('stWash', 'stWashT', { tile: 1.9, color: 0xefece5, envMapIntensity: 0.15 }, { key: 'stwash', noWet: true, fragPars: N + ST_SNOISE, mapFrag: '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuse, diffuseColor.rgb, 0.3);', afterNormal: ST_LUMPY(0.05, 22) }, 0xf0ede6);
  TM('stWashV', 'stWashT', { tile: 1.9, color: 0xf0ede6, envMapIntensity: 0.12, vertexColors: true }, { key: 'stwashv', noWet: true, mapFrag: '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuse, diffuseColor.rgb, 0.3);' }, 0xf0ede6);
  TM('stPlas', 'stPlasterT', { tile: 1.5, color: 0xfffcf6, envMapIntensity: 0.1 }, { key: 'stplas', noWet: true, fragPars: N + ST_SNOISE + ST_CAVE_AO + 'uniform vec3 uAmbCol;\n', mapFrag: '#include <map_fragment>\ndiffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, 0.18) * vec3(1.04, 1.03, 1.0);\ndiffuseColor.rgb *= stCaveAO(vWPos);', afterEmissive: '\n  totalEmissiveRadiance += diffuseColor.rgb * (uAmbCol * 0.32 + uSunCol * max(uSunDir.y, 0.0) * 0.07) * (1.0 - 0.55 * smoothstep(0.6, 4.3, vWPos.z)) * step(0.3, vWPos.z) * step(abs(vWPos.x), 2.7);', afterNormal: ST_LUMPY(0.03) }, 0xf6efe2);
  TM('stPlasShell', 'stPlasterT', { tile: 1.5, color: 0xfffcf6, envMapIntensity: 0.1, cast: false }, { key: 'stplas', noWet: true, fragPars: N + ST_SNOISE + ST_CAVE_AO + 'uniform vec3 uAmbCol;\n', mapFrag: '#include <map_fragment>\ndiffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, 0.18) * vec3(1.04, 1.03, 1.0);\ndiffuseColor.rgb *= stCaveAO(vWPos);', afterEmissive: '\n  totalEmissiveRadiance += diffuseColor.rgb * (uAmbCol * 0.32 + uSunCol * max(uSunDir.y, 0.0) * 0.07) * (1.0 - 0.55 * smoothstep(0.6, 4.3, vWPos.z)) * step(0.3, vWPos.z) * step(abs(vWPos.x), 2.7);', afterNormal: ST_LUMPY(0.03) }, 0xf6efe2);
  TM('stCaveFloor', 'stLimeT', { tile: 1.1, color: 0xfff6ec, envMapIntensity: 0.12, cast: false }, { key: 'stcfl', noWet: true, fragPars: ST_CAVE_AO + 'uniform vec3 uAmbCol;\n', mapFrag: '#include <map_fragment>\ndiffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11))), diffuseColor.rgb, 0.55);\ndiffuseColor.rgb *= stCaveAO(vWPos);', afterEmissive: '\n  totalEmissiveRadiance += diffuseColor.rgb * (uAmbCol * 0.32 + uSunCol * max(uSunDir.y, 0.0) * 0.07) * (1.0 - 0.55 * smoothstep(0.6, 4.3, vWPos.z)) * step(0.3, vWPos.z) * step(abs(vWPos.x), 2.7);' }, 0xe8dccb);
  TM('stPave', 'stPaveT', { tile: 1.8, color: 0xf4f2ee, envMapIntensity: 0.1 }, { key: 'stpave', noWet: true, pom: TEX.stPaveT && TEX.stPaveT.height ? { h: TEX.stPaveT.height, d: 0.026, ao: 0.15 } : null }, 0xb8b4ae);
  TM('stCope', 'stPoolT', { tile: 0.9, color: 0xf7f2ea, envMapIntensity: 0.2 }, { key: 'sttex', noWet: true }, 0xece6dc);
  TM('stLinen', 'stLinenT', { tile: 0.22, color: 0xf4ecdc }, { key: 'stlin', noWet: true, trans: 0.3 }, 0xeee4d2);
  TM('stLinenS', 'stLinenT', { tile: 0.22, color: 0xe6d8c0 }, { key: 'sttex', noWet: true }, 0xe0d2bc);
  TM('stLinenB', 'stLinenT', { tile: 0.22, color: 0x89a6c2 }, { key: 'sttex', noWet: true }, 0x86a0bc);
  TM('stLinenK', 'stLinenT', { tile: 0.22, color: 0xd8c6a6 }, { key: 'sttex', noWet: true }, 0xd4c2a2);
  TM('stCanvas', 'stLinenT', { tile: 0.35, color: 0xf2eadb, side: THREE.DoubleSide }, { key: 'stcanv', noWet: true, trans: 0.65, vertPars: 'uniform float uTime; uniform float uGust;\n', vertMain: ST_PARASOL, extraUniforms: ST.u }, 0xeee6d6);
  TM('stBed', 'stBedT', { tile: 0.7, color: 0xfdfcfa }, { key: 'sttex', noWet: true }, 0xf6f4f0);
  TM('stWeave', 'stWeaveT', { tile: 0.32 }, { key: 'sttex', noWet: true }, 0x7d98b8);
  TM('stRattan', 'stRattanT', { tile: 0.22, side: THREE.DoubleSide }, { key: 'sttex', noWet: true }, 0xb08a58);
  TM('stTeak', 'stTeakT', { tile: 0.9, color: 0xe8d6c2 }, { key: 'sttex', noWet: true }, 0x9a7048);
  TM('stPine', 'stPineT', { tile: 0.7, color: 0xf0dcc4 }, { key: 'sttex', noWet: true }, 0xc4a07a);
  TM('stSisal', 'stSisalT', { tile: 0.45 }, { key: 'sttex', noWet: true }, 0xc8ae84);
  TM('stStone', 'stLimeT', { tile: 0.7, color: 0xf2ece2 }, { key: 'sttex', noWet: true }, 0xe0d8ca);
  TM('stMarble', 'stMarbleT', { tile: 0.8, color: 0xf2eee6, roughness: 1 }, { key: 'sttex', noWet: true }, 0xece6dc);
  TM('stBlue', 'stBlueT', { tile: 1.1 }, { key: 'sttex', noWet: true }, 0x5a86b4);
  TM('stStripe', 'stStripeT', { tile: 0.5 }, { key: 'sttex', noWet: true }, 0x8aa8c8);
  TM('stBark', 'stBarkT', { tile: 0.5, color: 0xb8ab9a }, { key: 'sttex', noWet: true }, 0x6a5a48);
  { const m = TM('stDoor', 'stDoorT', { tile: 1 }, { key: 'sttex', noWet: true }, 0x2e5ca8); if (m && TEX.stDoorT) m.map.wrapS = THREE.ClampToEdgeWrapping; }
  TM('stCeram', 'stCeramT', { tile: 1, roughness: 1 }, { key: 'sttex', noWet: true }, 0xe8eef6);
  TM('stPot', 'stPotT', { tile: 1, color: 0xf2e8e2 }, { key: 'sttex', noWet: true }, 0xb8653c);
  stdMat('stSoil', { color: 0x4a3828, roughness: 1, tile: 1 }, { key: 'stsoil', noWet: true, fragPars: N, mapFrag: '#include <map_fragment>\ndiffuseColor.rgb *= 0.7 + 0.6 * vn(vWPos.xz * 60.0);' });
  stdMat('stBrass', { color: 0xc89a52, roughness: 0.3, metalness: 1, tile: 1, envMapIntensity: 1.2 }, { key: 'stplain', noWet: true });
  stdMat('stIron', { color: 0x262422, roughness: 0.5, metalness: 0.6, tile: 1 }, { key: 'stplain', noWet: true });
  stdMat('stPorc', { color: 0xfbfaf6, roughness: 0.26, tile: 1, envMapIntensity: 0.6 }, { key: 'stplain', noWet: true });
  stdMat('stSilver', { color: 0xd8dadc, roughness: 0.2, metalness: 1, tile: 1, envMapIntensity: 1.2 }, { key: 'stplain', noWet: true });
  stdMat('stWax', { color: 0xf4ead8, roughness: 0.6, tile: 1, emissive: col(0xffa050), emissiveIntensity: 0 }, { key: 'stwax', noWet: true, trans: 0.6 });
  stdMat('stGlass', { color: 0xf4fbff, transparent: true, opacity: 0.16, roughness: 0.03, metalness: 0, envMapIntensity: 2.0, depthWrite: false, tile: 1, cast: false }, { key: 'stplain', noWet: true });
  stdMat('stGlassD', { color: 0xe8f2f4, transparent: true, opacity: 0.12, roughness: 0.02, metalness: 0, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide, tile: 1, cast: false }, { key: 'stplain', noWet: true });
  stdMat('stBottle', { color: 0xdcefff, transparent: true, opacity: 0.3, roughness: 0.04, metalness: 0, envMapIntensity: 2.0, depthWrite: false, tile: 1, cast: false }, { key: 'stplain', noWet: true });
  stdMat('stWaterIn', { color: 0xeef8ff, transparent: true, opacity: 0.22, roughness: 0.02, envMapIntensity: 1.8, depthWrite: false, tile: 1, cast: false }, { key: 'stplain', noWet: true });
  stdMat('stCap', { color: 0x2c5aa0, roughness: 0.35, tile: 1 }, { key: 'stplain', noWet: true });
  stdMat('stWhitePaint', { color: 0xf6f4ef, roughness: 0.5, tile: 1 }, { key: 'stplain', noWet: true });
  stdMat('stDarkIn', { color: 0x1a1612, roughness: 0.95, tile: 1 }, { key: 'stplain', noWet: true });
  // the arched recess: a warm glow from a hidden strip at its foot
  ST.glowU = { uGlowN: { value: 0 } };
  stdMat('stGlowWall', { color: 0xfff6ea, roughness: 0.92, tile: 1, map: TEX.stPlasterT ? TEX.stPlasterT.map : null }, { key: 'stglw', noWet: true, extraUniforms: ST.glowU, fragPars: 'uniform float uGlowN;\n',
    afterEmissive: '{ float k = exp(-max(vWPos.y - 0.45, 0.0) * 2.4) * (0.6 + 0.4 * smoothstep(4.95, 4.6, vWPos.z)); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.7, 0.42) * k * uGlowN * 0.5; }' });
  stMatsPool();
}
// ---------- the pool: lining with caustics and the colour of the water over it, the surface, the overflow ----------
ST.poolU = { uPoolN: { value: 0 }, uSoft: SHU.uSoft };
const ST_POOL_GLSL = `
float stCaus(vec2 p, float t, float fw){
  // v60: the caustic net is lines where two noise fields are equal; each line is a gaussian of the fields' difference whose width
  // grows with the pixel's footprint (fw, metres) and whose strength drops to match, so the lines soften instead of breaking up
  // into crawling pixels in the headset (they were pow(1 - |a - b|, 10..12): about 1 cm wide, sharp-crested).
  vec2 q = p * 4.4; float fq = fw * 4.4;   /* 4.4 since v59 (2.4 drew 40 cm swirls that read as marble veins; pool caustics are a 10-20 cm net) */
  float a = abs(vn(q + vec2(t * 0.31, t * 0.17)) - vn(q * 1.37 + vec2(-t * 0.23, t * 0.29) + 3.7));
  float b = abs(vn(q * 1.9 + vec2(t * 0.19, -t * 0.27) + 7.1) - vn(q * 2.3 + vec2(-t * 0.33, -t * 0.11) + 1.3));
  float sa = max(0.075, fq * 1.6), sb = max(0.06, fq * 3.2);
  return exp(-a * a / (sa * sa)) * 1.3 * (0.075 / sa) + exp(-b * b / (sb * sb)) * 0.8 * (0.06 / sb); }
`;
function stMatsPool() {
  const WL = ST.WL.toFixed(3), N = GLSL_NOISE;
  kitTM('stPoolIn', 'stPoolT', { tile: 1.1, color: 0xf0f9fb, envMapIntensity: 0.1 }, { key: 'stpoolin', noWet: true, extraUniforms: ST.poolU, fragPars: N + 'uniform float uSoft;\n' + ST_POOL_GLSL + 'uniform float uPoolN; uniform vec3 uAmbCol;\n',
    mapFrag: `#include <map_fragment>
vec3 stT = vec3(1.0); float stD = max(${WL} - vWPos.y, 0.0);
{ vec3 Vd = normalize(vWPos - cameraPosition); float L = stD / max(-Vd.y, 0.12) + stD; stT = exp(-vec3(0.72, 0.085, 0.032) * L); diffuseColor.rgb *= stT; }`,
    afterEmissive: `{ float sunUp = smoothstep(-0.02, 0.1, uSunDir.y); vec2 cp = vWPos.xz + vWPos.y * vec2(0.3, 0.2); float ca = stCaus(cp, uTime, length(fwidth(cp)) * uSoft) * smoothstep(0.02, 0.25, stD);
  totalEmissiveRadiance += diffuseColor.rgb * uSunCol * ca * 0.26 * sunUp * max(uSunDir.y, 0.15);
  vec3 sc = vec3(0.02, 0.36, 0.52) * (uAmbCol * 1.45 + uSunCol * max(uSunDir.y, 0.0) * 0.22); totalEmissiveRadiance += sc * (1.0 - stT.b * 0.6) * 1.1;
  float lamp = exp(-dot(vWPos - vec3(2.9, -0.75, -1.8), vWPos - vec3(2.9, -0.75, -1.8)) / 1.6) * 0.95 + 0.1;
  totalEmissiveRadiance += vec3(0.06, 0.5, 0.6) * uPoolN * lamp * (0.35 + 0.65 * stT.g) * (0.55 + 1.5 * ca) * smoothstep(0.0, 0.1, stD) * 0.7; }` }, 0xdfe8e8);
  MATS.stPoolIn.extensions = Object.assign(MATS.stPoolIn.extensions || {}, { derivatives: true });   // fwidth for the caustics (v60)
  ST.waterU = Object.assign({}, SHU, { tN: { value: TEX.waterN }, uPoolN: ST.poolU.uPoolN });
  ST.waterMat = new THREE.ShaderMaterial({ uniforms: ST.waterU, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, extensions: { derivatives: true },
    vertexShader: 'varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: 'uniform float uTime; uniform sampler2D tN; uniform float uPoolN; uniform vec3 uAmbCol; uniform float uSoft; varying vec3 vW;\n' + N + GLSL_SKY + GLSL_SKYR + GLSL_SPECAA + GLSL_DITHER + `
void main(){ vec3 V = vW - cameraPosition; float dist = length(V); V /= dist; vec2 p = vW.xz; float t = uTime;
  // v59: wind ripples at 12-75 cm instead of 0.9-2.4 m (the big slopes swirled the sky into marble veins at a glance across the
  // pool); the finest layer fades by pixel footprint so it never sparkles
  float fwp = length(fwidth(p)) * uSoft, fine = 1.0 - smoothstep(0.012, 0.04, fwp), mid = 1.0 - 0.6 * smoothstep(0.03, 0.1, fwp), nb = (uSoft - 1.0) * 1.1;
  vec3 n1 = texture2D(tN, p * 1.35 + vec2(t * 0.05, t * 0.04), nb).xzy * 2.0 - 1.0; vec3 n2 = texture2D(tN, p * 3.6 - vec2(t * 0.09, t * 0.11), nb).xzy * 2.0 - 1.0; vec3 n3 = texture2D(tN, p * 8.3 + vec2(t * 0.16, -t * 0.13), nb).xzy * 2.0 - 1.0;
  float gust = 0.6 + 0.4 * sin(t * 0.21) * sin(t * 0.077 + 1.3);
  vec3 N = normalize(vec3(0.0, 1.0, 0.0) + vec3(n1.x * 0.6 + n2.x * 0.5 * mid + n3.x * 0.35 * fine, 0.0, n1.z * 0.6 + n2.z * 0.5 * mid + n3.z * 0.35 * fine) * 0.07 * gust);
  float sv = specVar(N) * uSoft;   // v60: the sun's glint widens where the ripples swing inside a pixel, instead of sparkling
  vec3 R = reflect(V, N); R.y = abs(R.y) + 0.01; R = normalize(R);
  float cosI = max(dot(-V, N), 0.0); float F = 0.02 + 0.98 * pow(1.0 - cosI, 5.0);
  vec3 refl = skyR(R) * 0.92;
  float sunUp = smoothstep(-0.02, 0.04, uSunDir.y); float sg = max(dot(R, uSunDir), 0.0);
  vec3 spec = uSunCol * (powAA(sg, 900.0, sv * 4.0) * 9.0 + powAA(sg, 90.0, sv) * 0.18) * sunUp;
  vec3 body = vec3(0.02, 0.21, 0.32) * (uAmbCol * 0.7 + uSunCol * max(uSunDir.y, 0.0) * 0.25) + vec3(0.02, 0.3, 0.33) * uPoolN * 0.18;
  float a = clamp(F * 0.95 + 0.06, 0.0, 1.0); vec3 c = (refl * F + spec + body * 0.06) / a;
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  gl_FragColor.rgb = ditherOut(gl_FragColor.rgb) * a; gl_FragColor.a = a; }` });
  // water sliding over the knife edge into the gutter: bright streaks running down
  stdMat('stSpill', { color: 0xdff4f6, transparent: true, opacity: 0.5, roughness: 0.04, metalness: 0, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide, tile: 1, cast: false }, { key: 'stspill', noWet: true, fragPars: N,
    afterEmissive: '{ float s = vn(vec2((vWPos.x + vWPos.z) * 24.0, vWPos.y * 9.0 + uTime * 3.2)); totalEmissiveRadiance += vec3(0.6, 0.8, 0.82) * smoothstep(0.62, 0.9, s) * (0.15 + 0.6 * max(uSunDir.y, 0.0)); }' });
}
// the parasol's canopy breathes in the breeze (more at the rim), lifting between the ribs and pinned along them (v61: the ribs
// follow the cloth 1.2 cm under it, so the cloth must not dip onto them)
const ST_PARASOL = `{ float t = uTime, g = 0.45 + 0.55 * uGust; vec2 q = position.xz + vec2(1e-4, 0.0); float r = length(q), th = atan(q.y, q.x), pin = abs(sin((th - 0.3927) * 4.0));
  float w = sin(t * 1.7 + position.x * 2.0) * 0.5 + sin(t * 2.9 + position.z * 3.1) * 0.3;
  transformed.y += (0.6 + w) * 0.016 * g * smoothstep(0.3, 1.3, r) * pin; transformed.xz += normalize(q) * sin(t * 2.3 + th * 3.0) * 0.01 * g * smoothstep(0.6, 1.3, r) * pin; }`;
// ---------- geometry helpers ----------
// a wall frame: n points out of the face towards the viewer; local u runs to the viewer's right, v up, d out of the face
function stFrame(o, n) { const N = new THREE.Vector3(n[0], n[1], n[2]).normalize(), Y = new THREE.Vector3(0, 1, 0), U = new THREE.Vector3().crossVectors(Y, N), O = new THREE.Vector3(o[0], o[1], o[2]);
  return { M: new THREE.Matrix4().makeBasis(U, Y, N).setPosition(O), U, N, O }; }
function stShapeG(outline, holes) { const s = new THREE.Shape(outline.map(p => new THREE.Vector2(p[0], p[1]))); for (const h of holes || []) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1]))));
  const g = new THREE.ShapeGeometry(s, 6); g.userData.metric = true; return g; }
// an arched opening from y0: jambs to ys, then an elliptical arch to yt (bottom-left, up, over, down to bottom-right)
function stArch(cu, y0, w, ys, yt, n) { const P = [[cu - w / 2, y0], [cu - w / 2, ys]]; n = n || 14; for (let i = 1; i < n; i++) { const a = PI - i / n * PI; P.push([cu + w / 2 * Math.cos(a), ys + (yt - ys) * Math.sin(a)]); } P.push([cu + w / 2, ys], [cu + w / 2, y0]); return P; }
// the reveal of an opening: the outline swept d into the wall, facing into the opening
function stRevealG(pts, d) { const pos = [], uv = [], idx = []; let L = 0;
  for (let i = 0; i < pts.length; i++) { if (i) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); pos.push(pts[i][0], pts[i][1], 0, pts[i][0], pts[i][1], -d); uv.push(L, 0, L, d); }
  for (let i = 0; i < pts.length - 1; i++) { const a0 = i * 2, b0 = a0 + 1, a1 = a0 + 2, b1 = a0 + 3; idx.push(a0, b0, a1, a1, b0, b1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.metric = true; return g; }
// a niche in a wall: back face, reveal and sill
function stNiche(B, Fr, cu, y0, w, ys, yt, d, mat, back) { const P = stArch(cu, y0, w, ys, yt, 12); B.add(stRevealG(P.concat([P[0]]), d), mat, Fr.M); B.add(stShapeG(P), back || mat, Fr.M.clone().multiply(mtx(0, 0, -d))); return P; }
// an elliptical barrel: half-width a, springing at ys, crown at yt, from z0 to z1 along z; inward (cave) or outward (roof)
function stBarrelG(a, ys, yt, z0, z1, nA, nZ, inward) { const pos = [], uv = [], idx = [], arc = [0];
  for (let i = 1; i <= nA; i++) { const p0 = PI * (i - 1) / nA, p1 = PI * i / nA; arc.push(arc[i - 1] + Math.hypot(a * (Math.cos(p1) - Math.cos(p0)), (yt - ys) * (Math.sin(p1) - Math.sin(p0)))); }
  for (let j = 0; j <= nZ; j++) for (let i = 0; i <= nA; i++) { const ph = PI * i / nA, z = z0 + (z1 - z0) * j / nZ; pos.push(a * Math.cos(ph), ys + (yt - ys) * Math.sin(ph), z); uv.push(arc[i], z); }
  for (let j = 0; j < nZ; j++) for (let i = 0; i < nA; i++) { const A = j * (nA + 1) + i, Bq = A + 1, C = A + nA + 1, D = C + 1; if (inward) idx.push(A, C, Bq, Bq, C, D); else idx.push(A, Bq, C, Bq, D, C); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.metric = true; return g; }
// the barrel's cross-section as an outline (u = x), from (-a, y0) round to (a, y0)
function stVaultPts(a, ys, yt, y0, n) { const P = [[-a, y0], [-a, ys]]; for (let i = 1; i < n; i++) { const ph = PI - i / n * PI; P.push([a * Math.cos(ph), ys + (yt - ys) * Math.sin(ph)]); } P.push([a, ys], [a, y0]); return P; }
// a low wall with a softly rounded top along a path of [x, z, top]; th thick, from yb up; ends capped
function stRoundWallG(path, th, yb) { const NP = 9, pos = [], uv = [], idx = [], r = th / 2; let L = 0;
  const rv = Math.min(r, 0.13), prof = (h, wb, wt) => { wb = wb || 0; wt = wt || 0; const bat = y => (h - y) * 0.022, P = [[-r - bat(yb) - wb, yb], [-r - wb, h - rv]]; for (let i = 1; i < NP; i++) { const a = PI - i / NP * PI; P.push([(r + wb) * Math.cos(a), h - rv + wt + rv * Math.sin(a)]); } P.push([r + wb, h - rv], [r + bat(yb) + wb, yb]); return P; };
  const n = prof(1).length;
  // mitred joins: at a corner the cross-section lies on the bisector and is widened by 1/cos(half the turn), so the wall keeps its full thickness round it
  let LT = 0; for (let k = 1; k < path.length; k++) LT += Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]);
  const dir = (i, j) => { const dx = path[j][0] - path[i][0], dz = path[j][1] - path[i][1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
  for (let k = 0; k < path.length; k++) { const [x, z, h] = path[k], d0 = k ? dir(k - 1, k) : dir(0, 1), d1 = k < path.length - 1 ? dir(k, k + 1) : d0;
    const n0 = [d0[1], -d0[0]], n1 = [d1[1], -d1[0]]; let nx = n0[0] + n1[0], nz = n0[1] + n1[1]; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl; const mi = 1 / Math.max(0.35, nx * n0[0] + nz * n0[1]);
    if (k) L += Math.hypot(x - path[k - 1][0], z - path[k - 1][1]); let s = 0; const ew = Math.min(1, L / 0.4, (LT - L) / 0.4), P = prof(h, 0.012 * ew * Math.sin(L * 1.7 + 0.6) + 0.006 * ew * Math.sin(L * 4.3), 0.01 * ew * Math.sin(L * 2.3 + 1.1));
    P.forEach((pp, i) => { if (i) s += Math.hypot(pp[0] - P[i - 1][0], pp[1] - P[i - 1][1]); pos.push(x + nx * pp[0] * mi, pp[1], z + nz * pp[0] * mi); uv.push(L, s); }); }
  for (let k = 0; k < path.length - 1; k++) for (let i = 0; i < n - 1; i++) { const a = k * n + i, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.metric = true;
  // end caps
  const caps = []; for (const k of [0, path.length - 1]) { const [x, z, h] = path[k], q = path[k ? k - 1 : 1], tx0 = (k ? x - q[0] : q[0] - x), tz0 = (k ? z - q[1] : q[1] - z), tl = Math.hypot(tx0, tz0) || 1, tx = tx0 / tl, tz = tz0 / tl;
    const Zx = k ? tx : -tx, Zz = k ? tz : -tz, sh = stShapeG(prof(h)), m = new THREE.Matrix4().makeBasis(new THREE.Vector3(Zz, 0, -Zx), new THREE.Vector3(0, 1, 0), new THREE.Vector3(Zx, 0, Zz)).setPosition(x, 0, z);
    caps.push([sh, m]); }
  g.userData.caps = caps; return g; }
// a soft contact shadow on the floor along one side of a wall path (side -1: the side the wall's profile starts on), so walls sit on the paving
function stContactAO(path, off, w, side, y) {
  if (!ST.aoMat) { const N = 64, d = new Uint8Array(N * 4); for (let i = 0; i < N; i++) { const v = i / (N - 1), a = Math.round(255 * Math.pow(1 - v, 2.2)); d.set([a, a, a, 255], i * 4); }
    const t = new THREE.DataTexture(d, 1, N, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true;
    ST.aoMat = new THREE.MeshBasicMaterial({ color: 0x2a2219, transparent: true, opacity: 0.5, alphaMap: t, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); }
  const dir = (i, j) => { const dx = path[j][0] - path[i][0], dz = path[j][1] - path[i][1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; }, pos = [], uv = [], idx = []; let L = 0;
  for (let k = 0; k < path.length; k++) { const [x, z] = path[k], d0 = k ? dir(k - 1, k) : dir(0, 1), d1 = k < path.length - 1 ? dir(k, k + 1) : d0, n0 = [d0[1], -d0[0]], n1 = [d1[1], -d1[0]];
    let nx = n0[0] + n1[0], nz = n0[1] + n1[1]; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl; const mi = 1 / Math.max(0.35, nx * n0[0] + nz * n0[1]); if (k) L += Math.hypot(x - path[k - 1][0], z - path[k - 1][1]);
    pos.push(x + nx * side * off * mi, y, z + nz * side * off * mi, x + nx * side * (off + w) * mi, y, z + nz * side * (off + w) * mi); uv.push(L, 0, L, 1); }
  for (let k = 0; k < path.length - 1; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, ST.aoMat); m.renderOrder = 2; m.receiveShadow = false; scene.add(m); return m; }
function stRoundWall(B, mat, path, th, yb) { const g = stRoundWallG(path, th, yb); B.add(g, mat, null); for (const [c, m] of g.userData.caps) B.add(c, mat, m); }
// a box with rounded vertical edges and a pillowed top (for plaster built-ins)
function stSoftBox(B, mat, x, y, z, w, h, d, r, ry) { B.add(roundBoxG(w, h, d, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001), 3), mat, mtx(x, y, z, 0, ry || 0, 0)); }
// ---------- the cave ----------
function buildStCave() {
  const B = SB, P = MATS.stPlasShell, A = 2.44, YS = 1.9, YT = 3.0, Z0 = 0.35, Z1 = 4.35;
  // vault, side walls, back and front walls
  B.add(stBarrelG(A, YS, YT, Z0, Z1, 30, 10, true), P, null);
  const left = stFrame([-A, 0, 0], [1, 0, 0]), right = stFrame([A, 0, 0], [-1, 0, 0]), back = stFrame([0, 0, Z1], [0, 0, -1]), front = stFrame([0, 0, Z0], [0, 0, 1]);
  // left wall (u = -z): two niches above the sofa
  const nL = [stArch(-1.85, 1.12, 0.48, 1.5, 1.74, 12), stArch(-3.05, 1.12, 0.48, 1.5, 1.74, 12)];
  B.add(stShapeG([[-Z1, 0], [-Z0, 0], [-Z0, YS], [-Z1, YS]], nL), P, left.M); for (const h of nL) { B.add(stRevealG(h.concat([h[0]]), 0.26), P, left.M); B.add(stShapeG(h), P, left.M.clone().multiply(mtx(0, 0, -0.26))); }
  ST.nicheL = [[-A + 0.13, 1.12, 1.85], [-A + 0.13, 1.12, 3.05]];
  // right wall (u = z): one niche
  const nR = [stArch(1.75, 0.98, 0.52, 1.36, 1.62, 12)];
  B.add(stShapeG([[Z0, 0], [Z1, 0], [Z1, YS], [Z0, YS]], nR), P, right.M); { const h = nR[0]; B.add(stRevealG(h.concat([h[0]]), 0.26), P, right.M); B.add(stShapeG(h), P, right.M.clone().multiply(mtx(0, 0, -0.26))); }
  ST.nicheR = [A - 0.13, 0.98, 1.75];
  // back wall (u = -x): the bed alcove (x -0.4..2.2) reaching the floor, and the lit arched recess at x -1.45
  const alc = stArch(-0.9, 0, 2.6, 1.42, 2.28, 18), rec = stArch(1.45, 0.42, 0.86, 1.45, 1.86, 14), vp = stVaultPts(A, YS, YT, 0, 30);
  const outlineB = [[-A, 0]].concat(alc.slice(0, alc.length), [[A, 0]], vp.slice(1).reverse().slice(1)).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 1e-4);
  B.add(stShapeG(outlineB, [rec]), P, back.M);
  B.add(stRevealG(alc, 0.62), P, back.M); B.add(stShapeG(alc.concat([])), P, back.M.clone().multiply(mtx(0, 0, -0.62)));
  B.add(stRevealG(rec.concat([rec[0]]), 0.3), MATS.stGlowWall, back.M); B.add(stShapeG(rec), MATS.stGlowWall, back.M.clone().multiply(mtx(0, 0, -0.3)));
  ST.recess = [-1.45, 0.42, Z1 + 0.15];
  // front wall inside (u = x): the door (x -1.6..0.1) and the small window (x 1.55)
  const door = stArch(-0.75, 0, 1.7, 1.75, 2.6, 18), win = stArch(1.55, 0.82, 0.74, 1.55, 1.92, 12);
  const outlineF = [[-A, 0]].concat(door, [[A, 0]], vp.slice(1).reverse().slice(1));
  B.add(stShapeG(outlineF, [win]), P, front.M);
  // floor (with the alcove's), a step of stone at the threshold
  B.add(planeM(2 * A, Z1 - Z0), MATS.stCaveFloor, mtx(0, 0, (Z0 + Z1) / 2, -PI / 2, 0, 0)); B.add(planeM(2.6, 0.62), MATS.stCaveFloor, mtx(0.9, 0, Z1 + 0.31, -PI / 2, 0, 0));
  B.add(planeM(1.7, 0.35), MATS.stCope, mtx(-0.75, 0.004, 0.175, -PI / 2, 0, 0));
  // a soft cove where the walls meet the floor
  const cove = (len, M) => { const g = new THREE.CylinderGeometry(0.05, 0.05, len, 6, 1, true, PI, PI / 2); g.rotateZ(PI / 2); B.add(g, P, M); };
  cove(Z1 - Z0, mtx(-A, 0, (Z0 + Z1) / 2, 0, PI / 2, 0)); cove(Z1 - Z0, mtx(A, 0, (Z0 + Z1) / 2, 0, -PI / 2, 0));
  ST.door = door; ST.win = win;
  cover(-A - 0.1, Z0 - 0.05, A + 0.1, Z1 + 0.7, () => 2.9, 0.6);
}
// ---------- the façade, the roof and the house behind ----------
function buildStFacade() {
  const B = SB, W = MATS.stWash, ext = stFrame([0, 0, 0], [0, 0, -1]);
  // exterior outline in u = -x: the door notch (x 0.1..-1.6), the barrel top between x = ±2.85
  const door = stArch(0.75, 0, 1.7, 1.75, 2.6, 18), win = stArch(-1.55, 0.82, 0.74, 1.55, 1.92, 12), top = [];
  for (let i = 0; i <= 24; i++) { const th = i / 24 * PI; top.push([2.85 * Math.cos(th), 2.3 + 1.15 * Math.sin(th)]); }
  const outline = [[-4.3, 0], [-4.3, 2.0]].concat(top.slice().reverse().map(p => [p[0], p[1]]), [[4.3, 2.36], [4.3, 0]]);
  // the outline must run round once: bottom from x = 4.3 (u -4.3) to the door, the door, on to x = -4.3 (u 4.3), up, the top back
  const ol = [[-4.3, 0]].concat(door, [[4.3, 0], [4.3, 2.36]], top.map(p => [p[0], p[1]]), [[-4.3, 2.0]]);
  B.add(stShapeG(ol, [win]), W, ext.M); ST.facadeOL = outline;
  B.add(stRevealG(door, 0.35), W, ext.M); B.add(stRevealG(win.concat([win[0]]), 0.35), W, ext.M);
  // the roof: a whitewashed barrel over the cave, and the mass of the house it belongs to (its top just above the vault)
  B.add(stBarrelG(2.85, 2.3, 3.45, 0, 5.2, 28, 6, false), MATS.stWash, null);
  // (the side masses start 2 cm behind the façade plane: their front faces lay on it and z-fought beside the door, v58)
  for (const s of [-1, 1]) { let g = boxF(1.48, 4.2, 6.86); if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, keep = [];   // without its inner face: seen edge-on 2 cm behind the façade it drew a dark line down it (v120)
    for (let i = 0; i < p.count; i += 3) if (!(p.getX(i) * s < -0.7 && p.getX(i + 1) * s < -0.7 && p.getX(i + 2) * s < -0.7)) keep.push(i, i + 1, i + 2);
    const h = new THREE.BufferGeometry(); for (const k in g.attributes) { const A = g.attributes[k], n = A.itemSize, a = new Float32Array(keep.length * n); keep.forEach((v, j) => { for (let c = 0; c < n; c++) a[j * n + c] = A.array[v * n + c]; }); h.setAttribute(k, new THREE.BufferAttribute(a, n)); }
    B.add(h, W, mtx(s * 3.54, 1.0, 3.45)); }   // and 2 cm inside the copings' end caps at x = +-4.3
  B.add(boxF(5.6, 4.2, 1.8), W, mtx(0, 1.0, 6.0));   // the back of the house (this line sat inside the comment above from v58 to v119, so it was never built)
  // rounded copings along the façade's top beside the barrel
  stRoundWall(B, W, [[-4.3, 0.15, 2.36], [-3.4, 0.15, 2.34], [-2.75, 0.15, 2.32]], 0.32, 1.6);
  stRoundWall(B, W, [[2.75, 0.15, 2.3], [3.5, 0.15, 2.18], [4.3, 0.15, 2.0]], 0.32, 1.6);
  // door: two glazed leaves with slim painted frames, folded back into the room; the small window's frame and glass
  // a leaf: hinge edge straight to the springing (1.75), a quarter-circle head up to 2.6 at the meeting edge; frame, glazing bars, glass
  const leafOL = (w, ys, yt, n) => { const P = [[0, 0], [w, 0], [w, yt]]; for (let i = 1; i <= n; i++) { const a = PI / 2 * i / n; P.push([w - w * Math.sin(a), ys + (yt - ys) * Math.cos(a)]); } return P; };
  const leafIn = (w, d, ys, yt, n) => { const iw = w - d, rv = yt - ys - d, P = [[d, 0.1], [w - d, 0.1]]; for (let i = 0; i <= n; i++) { const u = (w - d) - i / n * (w - 2 * d); P.push([u, ys + rv * Math.sqrt(Math.max(0, 1 - ((w - u) / iw) ** 2))]); } return P; };
  const leaf = (hx, s) => { const w = 0.84, zf = -0.012, out = leafOL(w, 1.75, 2.58, 10), inn = leafIn(w, 0.055, 1.75, 2.58, 12);
    // right-handed frame: u runs away from the opening (s = -1 to the left, +1 to the right), v up; the leaf lies on the façade just in front of it
    const M = new THREE.Matrix4().makeBasis(new THREE.Vector3(s, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, s)).setPosition(hx, 0, zf), at = (u, v) => new THREE.Vector3(u, v, -0.022 * s).applyMatrix4(M).toArray();
    const sh = new THREE.Shape(out.map(p => new THREE.Vector2(p[0], p[1]))); sh.holes.push(new THREE.Path(inn.map(p => new THREE.Vector2(p[0], p[1]))));
    const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.045, bevelEnabled: false, curveSegments: 1 }); fg.translate(0, 0, s > 0 ? -0.045 : 0); B.add(fg, MATS.stWhitePaint, M);
    B.add(new THREE.ShapeGeometry(new THREE.Shape(inn.map(p => new THREE.Vector2(p[0], p[1])))), MATS.stGlassD, M.clone().multiply(mtx(0, 0, -0.022 * s)));
    for (const yb of [0.95, 1.79]) addBeam(B, MATS.stWhitePaint, at(0.05, yb), at(w - 0.05, yb), 0.035, 0.04);
    addBeam(B, MATS.stWhitePaint, at(w / 2, 0.08), at(w / 2, 1.79), 0.03, 0.04); };
  leaf(-1.6, -1); leaf(0.1, 1);
  { const P = door.slice(1, -1); for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; addBeam(B, MATS.stWhitePaint, [-a[0], a[1], -0.02], [-b[0], b[1], -0.02], 0.05, 0.05); } }
  { const fr = stFrame([0, 0, 0.27], [0, 0, -1]); B.add(stShapeG(win), MATS.stGlassD, fr.M); const P = win.concat([win[0]]); for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; addBeam(B, MATS.stWhitePaint, [-a[0], a[1], 0.27], [-b[0], b[1], 0.27], 0.04, 0.05); }
    addBeam(B, MATS.stWhitePaint, [1.55, 0.82, 0.27], [1.55, 1.92, 0.27], 0.035, 0.04); }
  // a low whitewashed sill-bench under the window, a step at the door
  stSoftBox(B, W, 1.55, 0.22, -0.2, 1.3, 0.44, 0.4, 0.08);
}
// ---------- the terrace ----------
function buildStTerrace() {
  const B = SB, W = MATS.stWash, PV = MATS.stPave;
  // paving (around the pool), the stone coping on the pool's two inner sides
  B.add(planeM(5.5, 5.0), PV, mtx(-1.25, 0, -2.5, -PI / 2, 0, 0)); B.add(planeM(2.5, 1.5), PV, mtx(2.75, 0, -0.75, -PI / 2, 0, 0));
  B.add(roundBoxG(0.3, 0.05, 3.55, 0.02, 2), MATS.stCope, mtx(1.62, 0.012, -3.23)); B.add(roundBoxG(2.32, 0.05, 0.3, 0.02, 2), MATS.stCope, mtx(2.88, 0.012, -1.62));
  // walls with rounded tops: the front parapet, a privacy wall on the left rising to the façade, a low wall on the right behind the pool
  stRoundWall(B, W, [[-4.15, 0.15, 2.36], [-4.15, -0.6, 2.1], [-4.15, -1.4, 1.75], [-4.15, -2.2, 1.35], [-4.15, -3.0, 1.05], [-4.15, -4.0, 0.88], [-4.15, -5.15, 0.82], [-2.0, -5.15, 0.82], [-1.15, -5.15, 0.8], [-0.6, -5.15, 0.66], [0.4, -5.15, 0.64], [1.5, -5.15, 0.64]], 0.42, -1.7);
  stRoundWall(B, W, [[4.26, -5.15, 0.55], [4.26, -2.5, 0.56], [4.26, -1.6, 0.98], [4.26, -0.9, 1.25], [4.26, -0.2, 1.7], [4.26, 0.15, 2.0]], 0.42, -1.7);
  // the plinth the terrace stands on, whitewashed, its foot in the slope
  B.add(boxF(8.9, 9.0, 6.0), MATS.stWashV, mtx(0.05, -6.0, -2.4), { color: new THREE.Color(0.97, 0.96, 0.94) });
  { const wallP = [[-4.15, 0.15], [-4.15, -0.6], [-4.15, -1.4], [-4.15, -2.2], [-4.15, -3.0], [-4.15, -4.0], [-4.15, -5.15], [-2.0, -5.15], [-1.15, -5.15], [-0.6, -5.15], [0.4, -5.15], [1.5, -5.15]];
    stContactAO(wallP, 0.23, 0.34, -1, 0.004); stContactAO([[-4.0, 0], [-1.6, 0]], 0.0, 0.3, 1, 0.004); stContactAO([[0.1, 0], [4.05, 0]], 0.0, 0.3, 1, 0.004); stContactAO([[4.26, -1.55], [4.26, 0]], 0.23, 0.3, -1, 0.004); }
  colRect(-1.25, -5.15, 2.9, 0.21, 0, 'wall'); colRect(-4.15, -2.5, 0.21, 2.65, 0, 'wall'); colRect(4.26, -2.5, 0.21, 2.65, 0, 'wall');
}
// ---------- the pool ----------
function buildStPool() {
  const B = SB, X0 = ST.PX0, X1 = ST.PX1, Z0 = ST.PZ0, Z1 = ST.PZ1, WL = ST.WL, F = ST.PF, PI_ = MATS.stPoolIn, W = MATS.stWash;
  const w = X1 - X0, d = Z1 - Z0;
  // lining: floor, three walls up to the coping (the right one meets the low wall), the front knife-edge wall up to the water
  B.add(planeM(w, d), PI_, mtx((X0 + X1) / 2, F, (Z0 + Z1) / 2, -PI / 2, 0, 0));
  B.add(planeM(d, -F), PI_, mtx(X0, F / 2, (Z0 + Z1) / 2, 0, PI / 2, 0)); B.add(planeM(w, -F), PI_, mtx((X0 + X1) / 2, F / 2, Z1, 0, PI, 0)); B.add(planeM(d, -F), PI_, mtx(X1, F / 2, (Z0 + Z1) / 2, 0, -PI / 2, 0));
  B.add(planeM(w, WL - 0.042 - F), PI_, mtx((X0 + X1) / 2, (F + WL - 0.042) / 2, Z0, 0, 0, 0)); // v61: stops under the knife-edge lip (its top 3 cm lay on the lip's inner face, under the water)
  // pale stone steps in the back-left corner
  [[-0.32, 0.3], [-0.62, 0.6], [-0.92, 0.9]].forEach(([y, dz]) => { const zc = Z1 - dz + 0.15; B.add(boxF(1.1, y - F, 0.3), MATS.stStone, mtx(X0 + 0.55, (y + F) / 2, zc)); });
  // the knife edge: a thin stone lip just under the water, the overflow sheet, the gutter below and its outer lip
  B.add(boxF(w, 0.03, 0.04), MATS.stStone, mtx((X0 + X1) / 2, WL - 0.027, Z0 - 0.02));
  B.add(planeM(w, 0.37), MATS.stSpill, mtx((X0 + X1) / 2, WL - 0.205, Z0 - 0.045, 0, PI, 0)); // v61: ends at the gutter's top (its foot lay on the gutter's back face)
  B.add(boxF(w + 0.3, 0.06, 0.35), MATS.stStone, mtx((X0 + X1) / 2 + 0.1, -0.48, Z0 - 0.22));
  B.add(boxF(w + 0.28, 1.4, 0.08), W, mtx((X0 + X1) / 2 + 0.1, -1.05, Z0 - 0.42)); B.add(planeM(w, 0.45), W, mtx((X0 + X1) / 2, -0.28, Z0 - 0.06, 0, PI, 0));
  // the surface
  const g = new THREE.PlaneGeometry(w + 0.03, d + 0.03); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, ST.waterMat); m.position.set((X0 + X1) / 2 + 0.015, WL, (Z0 + Z1) / 2 - 0.015); m.renderOrder = 3; m.frustumCulled = false; scene.add(m); ST.water = m;
  // no walking into the water
  colRect((X0 + X1) / 2, (Z0 + Z1) / 2, w / 2 + 0.08, d / 2 + 0.08, 0, 'pool');
}
