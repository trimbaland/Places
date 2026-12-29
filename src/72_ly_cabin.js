// ===================== 72 LYNGEN: A WOOD-FIRED HOT TUB ON A FJORD-SIDE DECK (photo tiles, materials, the deck, the tub, its stove, the cabin) =====================
// World: deck floor at y = 0, the fjord 2.3 m below (LY.WL). -Z looks along bearing 340 (north-north-west), out across Lyngenfjord: the Lyngen Alps
// rise from the far shore on the left, and the fjord runs away north towards the open sea a little right of ahead. The shore runs from behind your
// left to ahead on your right; the cabin is behind you (+Z), its glass gable facing the water. Mid-December: polar night, the sun never rises.
// The tub: centre LY.TUB, inner radius 0.88, sunk into the deck (floor -0.45, rim +0.55, water 0.40); you sit on its bench at the cabin side,
// facing the fjord. Its stove stands on the deck to your front right. The deck: x -3.4..3.6, z -2.5..3.0. The cabin: x -4..4, z 3..9.
const LY = { WL: -2.3, BEAR: 340, TUB: [0.2, -0.75], TRI: 0.88, TRO: 0.925, RIM: 0.55, TF: -0.45, WY: 0.4, DX0: -3.4, DX1: 3.6, DZ0: -2.5, DZ1: 3.0,
  CX: 4.0, CZ0: 3.0, CZ1: 9.0, BED: [2.86, 4.95], EAVE: 2.7, RIDGE: 5.0, STOVE: [1.62, -1.32], u: { uGust: { value: 0 } }, aur: null, fires: [], steam: [] };
const LYT = { ok: false, n: 0 };
function lyTexLoad() {
  SEA_BEARING = LY.BEAR; LOC.bearing = LY.BEAR;
  if (typeof LY_TEXP === 'undefined') return null;
  const R = (b, k) => (i, L, h) => clamp(b - h * k, 0.05, 1), F = v => () => v, io = { imgOnly: true, keep: true };
  return phLoad(LY_TEXP, {
    tub: ['lyTubT', { k: 0.8, rough: R(0.55, 0.25) }], clad: ['lyCladT', { k: 1.1, rough: F(0.9) }], sheep: ['lySheepT', { k: 1.6, rough: F(0.97) }],
    knit: ['lyKnitT', { k: 1.2, rough: F(0.97) }], deer: ['lyDeerT', { k: 1.2, rough: F(0.95) }], birchB: ['lyBirchT', { k: 1.2, rough: F(0.85) }],
    logs: ['lyLogsT', { k: 1.8, rough: F(0.9) }], gabbro: ['lyGabbroT', { k: 1.4, rough: F(0.85) }], wrack: ['lyWrackT', { k: 1.6, rough: R(0.6, 0.3) }],
    sdeck: ['lySDeckT', { k: 1.4, rough: R(0.8, 0.15) }], larch: ['lyLarchT', { k: 1.3, rough: F(0.88) }], granite: ['lyGraniteT', { k: 1.4, rough: F(0.88) }],
    pine: ['lyPineT', { k: 0.8, rough: R(0.6, 0.1) }], charlog: ['lyCharT', { k: 1.2, rough: F(0.9) }], embers: ['lyEmbersT', { k: 1.0, rough: F(0.9) }],
    snow: ['lySnowT', { k: 0.9, rough: F(0.75) }], linen: ['lyLinenT', { k: 0.4, rough: F(0.95) }], leather: ['lyLeatherT', { k: 0.6, rough: R(0.6, 0.1) }],
    shoreF: ['lyShoreFT', { k: 0.3, rough: F(0.95) }],
    birch1: ['-', io], birch2: ['-', io], spruce: ['-', io], icicle: ['-', io], rug: ['-', io], house: ['-', io], boulder: ['-', io] }, LYT);
}
function lyImg(k, rep) { const im = PH_IMG[k]; return im ? kitImgTex(im, rep) : null; }
// ---------- geometry helpers ----------
// a box whose faces carry their own size in metres as UVs (so a tiled material keeps its scale on any box)
function lyBoxG(w, h, d) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * S[f][0], uv.getY(i) * S[f][1]); } g.userData.metric = true; return g; }
// UVs projected from world position along each face's main axis (walls keep one continuous texture across pieces)
function lyProjUV(g) { const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv || new THREE.BufferAttribute(new Float32Array(p.count * 2), 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), -p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i) * Math.sign(n.getX(i)), p.getY(i)); else uv.setXY(i, -p.getX(i) * Math.sign(n.getZ(i)), p.getY(i)); }
  g.setAttribute('uv', uv); g.userData.metric = true; return g; }
// add a world-projected piece (geometry g placed by matrix M) without the builder's random UV offset
function lyAddW(B, g, mat, M) { const q = g.clone(); if (M) q.applyMatrix4(M); if (!q.attributes.normal) q.computeVertexNormals(); lyProjUV(q); B.add(q, mat, null, { uvOff: [0, 0] }); return q; }
function lyBoxW(B, mat, x, y, z, w, h, d, ry) { return lyAddW(B, new THREE.BoxGeometry(w, h, d), mat, mtx(x, y, z, 0, ry || 0, 0)); }
// a soft cushion-like slab
function lySoft(B, mat, x, y, z, w, h, d, r, ry, rx) { B.add(roundBoxG(w, h, d, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001), 3), mat, mtx(x, y, z, rx || 0, ry || 0, 0)); }
// an open cylinder (ring wall) with u running round it `ur` times and v from y0 to y1 mapped 0..1
function lyRingG(r, y0, y1, seg, ur, inward) { const g = new THREE.CylinderGeometry(r, r, y1 - y0, seg, 1, true); g.translate(0, (y0 + y1) / 2, 0); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * ur);
  if (inward) { const ix = g.index.array; for (let k = 0; k < ix.length; k += 3) { const t = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = t; } const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } return g; }
// a flat annulus in the xz plane at height y
function lyAnnulusG(r0, r1, y, seg) { const g = new THREE.RingGeometry(r0, r1, seg, 1); g.rotateX(-PI / 2); g.translate(0, y, 0); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), -p.getZ(i)); g.userData.metric = true; return g; }
// lumpy snow: a squashed, noisy half-ellipsoid
function lySnowLumpG(rx, ry, rz, seed) { const g = new THREE.SphereGeometry(1, 24, 8, 0, TAU, 0, PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + 0.16 * Math.sin(x * 5.1 + seed) * Math.cos(z * 4.3 + seed * 1.7) + 0.08 * Math.sin((x + z) * 11 + seed * 3) + 0.05 * Math.sin(x * 23 - z * 17 + seed);
    // a flattened, wind-shaped heap: a steep side and a long tail, lumpy all over
    const yy = Math.pow(y, 1.6) * (0.8 + 0.4 * n) * (1 + 0.25 * Math.sin(x * 3 + seed * 2)); p.setXYZ(i, x * rx * n * (1 + 0.25 * Math.max(0, x)), yy * ry, z * rz * n); } g.computeVertexNormals(); lyProjUV(g); return g; }
// ---------- materials ----------
const LY_STEAM_GLSL = `
float lsH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float lsN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(lsH(i), lsH(i + vec2(1.0, 0.0)), f.x), mix(lsH(i + vec2(0.0, 1.0)), lsH(i + vec2(1.0, 1.0)), f.x), f.y); }
float lsF(vec2 p){ return lsN(p) * 0.55 + lsN(p * 2.1 + 3.7) * 0.3 + lsN(p * 4.3 + 9.1) * 0.15; }
`;
function lyMats() {
  const TM = (n, t, ex, po, fb) => kitTM(n, t, ex, po, fb);
  TM('lyDeck', 'lySDeckT', { tile: 0.78, color: 0xf2f2f4, envMapIntensity: 0.05 }, { key: 'lytex', noWet: true }, 0x8c8a86);
  TM('lyLarch', 'lyLarchT', { tile: 0.9, color: 0xd8d4cc, envMapIntensity: 0.05 }, { key: 'lytex', noWet: true }, 0x6e655a);
  TM('lyLarchD', 'lyLarchT', { tile: 0.9, color: 0x9a9690, envMapIntensity: 0.05 }, { key: 'lytex', noWet: true }, 0x4e4842);
  TM('lyTub', 'lyTubT', { tile: 1, color: 0xf0dccc, envMapIntensity: 0.25 }, { key: 'lytex', noWet: true }, 0x9a5a2a);
  TM('lyTubIn', 'lyTubT', { tile: 1, color: 0x8a5e44, roughness: 0.6, envMapIntensity: 0.35 }, { key: 'lytex', noWet: true }, 0x5a3418);
  TM('lyTubRim', 'lyTubT', { tile: 0.5, color: 0xe2c6ae, envMapIntensity: 0.25 }, { key: 'lytex', noWet: true }, 0x8a5430);
  TM('lyClad', 'lyCladT', { tile: 1.5, color: 0xd8d8d8, envMapIntensity: 0.06 }, { key: 'lytex', noWet: true }, 0x1c1c1e);
  TM('lySheep', 'lySheepT', { tile: 0.32, color: 0xfff8ee }, { key: 'lysheep', noWet: true, trans: 0.2 }, 0xeee4d0);
  { const m = TM('lyKnit', 'lyKnitT', { tile: 1 }, { key: 'lytex', noWet: true }, 0x3a3a3c); if (m && m.map) m.map.wrapS = m.map.wrapT = THREE.ClampToEdgeWrapping; }
  TM('lyDeer', 'lyDeerT', { tile: 0.55, color: 0xf4eee8 }, { key: 'lydeer', noWet: true, trans: 0.15 }, 0x7a6858);
  TM('lyLogs', 'lyLogsT', { tile: 0.62, color: 0xf2ece4 }, { key: 'lytex', noWet: true }, 0xb08a60);
  TM('lyBirch', 'lyBirchT', { tile: 0.45 }, { key: 'lytex', noWet: true }, 0xe8e6e0);
  TM('lyPine', 'lyPineT', { tile: 1.3, color: 0xf4dcc0, envMapIntensity: 0.1 }, { key: 'lytex', noWet: true }, 0xc49a70);
  TM('lyPineW', 'lyPineT', { tile: 1.1, color: 0xead6be, envMapIntensity: 0.08, cast: false }, { key: 'lytex', noWet: true }, 0xc49a70);
  TM('lyLinen', 'lyLinenT', { tile: 0.28, color: 0x9a9ea2 }, { key: 'lytex', noWet: true }, 0x8e9296);
  TM('lyLinenW', 'lyLinenT', { tile: 0.22, color: 0xf6f2ea }, { key: 'lytex', noWet: true }, 0xf0ece4);
  TM('lyLeather', 'lyLeatherT', { tile: 0.4, color: 0x9a7a62 }, { key: 'lytex', noWet: true }, 0x5a3e2a);
  // snow: the shared snow tile, very white, with a faint sparkle where the light catches it
  TM('lySnow', 'lySnowT', { tile: 1.6, color: 0xf8fbff, envMapIntensity: 0.2 }, { key: 'lysnow', noWet: true, fragPars: GLSL_NOISE + 'uniform vec3 uAmbCol;\n',
    afterEmissive: '{ vec3 vd = normalize(vWPos - cameraPosition); float sp = step(0.985, h21(floor(vWPos.xz * 140.0) + floor(vWPos.y * 140.0))) * pow(max(dot(normalize(vNormal), normalize(-(viewMatrix * vec4(vd, 0.0)).xyz)), 0.0), 2.0); totalEmissiveRadiance += vec3(0.6, 0.7, 0.9) * sp * (uAmbCol * 2.5 + vec3(0.02)); }' }, 0xf2f6fa);
  stdMat('lySteel', { color: 0x3a3c3e, roughness: 0.42, metalness: 0.75, tile: 1, envMapIntensity: 0.7 }, { key: 'lyplain', noWet: true });
  stdMat('lyStoveB', { color: 0x161616, roughness: 0.62, metalness: 0.35, tile: 1, envMapIntensity: 0.4 }, { key: 'lyplain', noWet: true });
  stdMat('lyFrame', { color: 0x141516, roughness: 0.45, metalness: 0.4, tile: 1, envMapIntensity: 0.5 }, { key: 'lyplain', noWet: true });
  stdMat('lyDark', { color: 0x0e0d0c, roughness: 0.95, tile: 1 }, { key: 'lyplain', noWet: true });
  stdMat('lyGlass', { color: 0xeef6fa, transparent: true, opacity: 0.1, roughness: 0.03, metalness: 0, envMapIntensity: 1.6, depthWrite: false, tile: 1, cast: false }, { key: 'lyplain', noWet: true });
  stdMat('lyGlassS', { color: 0x302820, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0, envMapIntensity: 1.2, depthWrite: false, tile: 1, cast: false }, { key: 'lyplain', noWet: true });
  stdMat('lyEnamel', { color: 0xf6f5f0, roughness: 0.22, tile: 1, envMapIntensity: 0.8 }, { key: 'lyplain', noWet: true });
  stdMat('lyEnamelB', { color: 0x1d3a6e, roughness: 0.22, tile: 1, envMapIntensity: 0.8 }, { key: 'lyplain', noWet: true });
  stdMat('lyCocoa', { color: 0x3a1e10, roughness: 0.18, tile: 1, envMapIntensity: 0.6 }, { key: 'lyplain', noWet: true });
  stdMat('lyIron', { color: 0x1e1e1e, roughness: 0.5, metalness: 0.6, tile: 1 }, { key: 'lyplain', noWet: true });
  stdMat('lyWax', { color: 0xf4ead8, roughness: 0.6, tile: 1, emissive: col(0xffa050), emissiveIntensity: 0.25 }, { key: 'lyplain', noWet: true });
  stdMat('lyFlame', { color: 0xffb060, roughness: 1, tile: 1, emissive: col(0xffa040), emissiveIntensity: 3.5, cast: false }, { key: 'lyplain', noWet: true });
  stdMat('lyShade', { color: 0xfff0d8, roughness: 0.9, tile: 1, emissive: col(0xffb870), emissiveIntensity: 1.6, side: THREE.DoubleSide, cast: false }, { key: 'lyplain', noWet: true });
  stdMat('lyCord', { color: 0x111111, roughness: 0.8, tile: 1 }, { key: 'lyplain', noWet: true });
  stdMat('lySlate', { color: 0x2a2c2e, roughness: 0.7, tile: 1 }, { key: 'lyplain', noWet: true });
  stdMat('lyTowel', { color: 0xf2efe8, roughness: 1, tile: 1, map: TEX.lyLinenT ? TEX.lyLinenT.map : null }, { key: 'lyplain', noWet: true });
  // the embers inside the stove's firebox: the log tile lit from within
  LY.emberU = { uEmb: { value: 1 } };
  { const T = TEX.lyCharT; stdMat('lyEmber', { color: 0x2a201a, roughness: 0.9, tile: 0.4, map: T ? T.map : null, emissive: col(0xff6a20), emissiveMap: T ? T.map : null, emissiveIntensity: 1.4 }, { key: 'lyemb', noWet: true, extraUniforms: LY.emberU, fragPars: 'uniform float uEmb;\n', afterEmissive: 'totalEmissiveRadiance *= uEmb;' }); }
  lyMatsWater();
}
// ---------- the tub's water: dark, tea-coloured cedar water that mirrors the sky and the aurora, the stove's glow and the lantern ----------
const LY_TUBW_FRAG = `
uniform float uTime; uniform sampler2D tN; uniform samplerCube tRefl; uniform float uHasR; uniform vec3 uAmbCol; uniform vec3 uFire; uniform vec3 uFireP; uniform vec3 uLamp; uniform vec3 uLampP; uniform vec3 uTub; varying vec3 vW;
void main(){
  vec2 p = vW.xz; float t = uTime; vec3 V = vW - cameraPosition; float dist = length(V); V /= dist;
  vec3 n1 = texture2D(tN, p * 0.55 + vec2(t * 0.018, -t * 0.012)).xzy * 2.0 - 1.0; vec3 n2 = texture2D(tN, p * 1.7 - vec2(t * 0.03, t * 0.021)).xzy * 2.0 - 1.0;
  // little rings where the stove's hot water comes in, and a slow swirl
  vec2 q = p - uFireP.xz; float rr = length(q); float ring = sin(rr * 38.0 - t * 5.0) * exp(-rr * 4.0) * 0.5;
  vec3 N = normalize(vec3(0.0, 1.0, 0.0) + vec3(n1.x + n2.x * 0.6, 0.0, n1.z + n2.z * 0.6) * 0.06 + vec3(q.x, 0.0, q.y) / max(rr, 0.01) * ring * 0.08);
  vec3 R = reflect(V, N); R.y = abs(R.y);
  float cosI = max(dot(-V, N), 0.0); float F = 0.02 + 0.98 * pow(1.0 - cosI, 5.0);
  vec3 refl = uHasR > 0.5 ? textureCube(tRefl, R).rgb : uAmbCol * 0.5;
  // the lights' highlights on the water
  vec3 Lf = uFireP - vW; float df = length(Lf); Lf /= df; vec3 Ll = uLampP - vW; float dl = length(Ll); Ll /= dl;
  float sf = pow(max(dot(R, Lf), 0.0), 220.0) * 14.0 + pow(max(dot(R, Lf), 0.0), 18.0) * 0.6; float sl = pow(max(dot(R, Ll), 0.0), 260.0) * 10.0;
  vec3 hl = uFire * sf / (1.0 + df * df * 0.4) + uLamp * sl / (1.0 + dl * dl * 0.25);
  // the body: dark amber water over a dark tub, lit a little by the fire and the sky
  float edge = length(p - uTub.xy) / uTub.z; vec3 body = vec3(0.022, 0.014, 0.008) * (uAmbCol * 1.2 + uFire * 0.08 / (1.0 + df * df * 0.5)) * 6.0 * (1.0 - 0.3 * smoothstep(0.6, 1.0, edge));
  vec3 c = refl * F * 0.9 + body * (1.0 - F) + hl;
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
}`;
function lyMatsWater() {
  LY.tubU = Object.assign({}, { uTime: SHU.uTime, uAmbCol: SHU.uAmbCol, tN: { value: TEX.waterN }, tRefl: { value: null }, uHasR: { value: 0 }, uFire: { value: new THREE.Color(0, 0, 0) }, uFireP: { value: new THREE.Vector3() },
    uLamp: { value: new THREE.Color(0, 0, 0) }, uLampP: { value: new THREE.Vector3() }, uTub: { value: new THREE.Vector3(LY.TUB[0], LY.TUB[1], LY.TRI) } });
  for (const k of ['uGrOn', 'uGrLift', 'uGrGain', 'uGrGam', 'uGrSat', 'uGrCon', 'uGrTame', 'uGrSoft', 'uGradeN']) if (SHU[k]) LY.tubU[k] = SHU[k];
  LY.tubMat = new THREE.ShaderMaterial({ uniforms: LY.tubU, vertexShader: 'varying vec3 vW; void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: LY_TUBW_FRAG, extensions: { derivatives: true } });
  // steam: soft, slowly rolling vapour over the hot water, lit by the sky, the aurora and the fire
  LY.steamU = { uT: SHU.uTime, uL: { value: new THREE.Color(0.3, 0.3, 0.32) }, uF: { value: new THREE.Color(0, 0, 0) }, uFireP: LY.tubU.uFireP, uGust: LY.u.uGust, uA: { value: 1 } };
  for (const k of ['uGrOn', 'uGrLift', 'uGrGain', 'uGrGam', 'uGrSat', 'uGrCon', 'uGrTame', 'uGrSoft', 'uGradeN']) if (SHU[k]) LY.steamU[k] = SHU[k];
  // (v67, Ollie: the steam was very blocky) ~90 soft puffs instead of nine sheets: each a round camera-facing card that rises, swells, drifts
  // with the wind and fades, its density from the engine's smooth billow noise (SHU.tCloudN), so there are no edges and no blocks
  LY.steamU.tN = SHU.tCloudN; LY.steamU.uC = { value: new THREE.Vector3(LY.TUB[0], LY.WY, LY.TUB[1]) };
  LY.steamMat = new THREE.ShaderMaterial({ uniforms: LY.steamU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'attribute vec4 aS; uniform float uT; uniform float uGust; uniform vec3 uC; varying vec2 vUv; varying vec3 vW; varying float vSeed; varying float vA;\n' +
      'void main(){ float life = 6.5 + aS.y * 5.0, t = fract(uT / life + aS.x), ang = aS.z * 6.2832 + t * (aS.y - 0.5) * 1.4, r = aS.w * 0.8 * (1.0 + t * 0.3);\n' +
      ' vec3 c = uC + vec3(sin(ang) * r, 0.03 + t * (0.75 + aS.y * 0.55), cos(ang) * r);\n' +
      ' c += vec3(0.5 + 0.7 * uGust, 0.0, 0.2) * t * t * 0.85 + vec3(sin(uT * 0.37 + aS.x * 21.0), 0.0, cos(uT * 0.29 + aS.x * 13.0)) * 0.07 * t;\n' +
      ' float sz = mix(0.16, 0.7, sqrt(t)) * (0.75 + 0.5 * fract(aS.x * 7.31));\n' +
      ' vec3 f = normalize(cameraPosition - c), rt = normalize(cross(vec3(0.0, 1.0, 0.0), f) + vec3(1e-3, 0.0, 0.0)), up = cross(f, rt);\n' +
      ' float ro = aS.x * 6.2832 + uT * 0.06 * (aS.y - 0.5); vec2 p = vec2(position.x * cos(ro) - position.y * sin(ro), position.x * sin(ro) + position.y * cos(ro));\n' +
      ' vec3 wp = c + (rt * p.x + up * p.y) * sz; float dc = length(cameraPosition - c);\n' +
      ' vA = smoothstep(0.0, 0.14, t) * (1.0 - smoothstep(0.4, 1.0, t)) * smoothstep(0.22, 0.75, dc) * (0.7 + 0.3 * aS.y);\n' +
      ' vUv = uv; vW = wp; vSeed = aS.x; gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }',
    fragmentShader: 'uniform float uT; uniform vec3 uL; uniform vec3 uF; uniform vec3 uFireP; uniform float uA; uniform sampler2D tN; varying vec2 vUv; varying vec3 vW; varying float vSeed; varying float vA;\n' +
      'void main(){ vec2 q = vUv - 0.5; float r2 = dot(q, q) * 4.0, g = exp(-r2 * 2.6) * (1.0 - smoothstep(0.55, 1.0, r2));\n' +
      ' vec2 u = vUv * 0.2 + vec2(vSeed * 3.71, vSeed * 1.93 - uT * 0.011); float n = texture2D(tN, u).r * 0.7 + texture2D(tN, u * 2.6 + 0.37).a * 0.45;\n' +
      ' float a = g * smoothstep(0.28, 0.9, n) * vA * uA * 0.42;\n' +
      ' float df = length(uFireP - vW); vec3 c = uL + uF / (1.0 + df * df * 0.9);\n gl_FragColor = vec4(c, 1.0);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n gl_FragColor = vec4(gl_FragColor.rgb * a, a * 0.8);\n}' });
}
// ---------- the deck: boards with snow between them, a hole for the tub, fascia, posts down to the rock, steps to the shore ----------
function buildLyDeck() {
  const B = SB, [tx, tz] = LY.TUB, x0 = LY.DX0, x1 = LY.DX1, z0 = LY.DZ0, z1 = LY.DZ1;
  { const s = new THREE.Shape([new THREE.Vector2(x0, -z0), new THREE.Vector2(x1, -z0), new THREE.Vector2(x1, -z1), new THREE.Vector2(x0, -z1)]);
    const hole = new THREE.Path(); hole.absarc(tx, -tz, LY.TRO + 0.005, 0, TAU, true); s.holes.push(hole);
    const g = new THREE.ShapeGeometry(s, 48); g.rotateX(-PI / 2); g.userData.metric = true; B.add(g, MATS.lyDeck, null, { uvOff: [0, 0] }); }
  // the boards' edge and the fascia round the deck
  for (const [x, z, w, d] of [[(x0 + x1) / 2, z0 - 0.015, x1 - x0 + 0.06, 0.03], [x0 - 0.015, (z0 + z1) / 2, 0.03, z1 - z0], [x1 + 0.015, (z0 + z1) / 2, 0.03, z1 - z0]]) lyBoxW(B, MATS.lyLarchD, x, -0.12, z, w, 0.24, d);
  // posts and a beam under the front edge (seen from the shore and the steps)
  for (let x = x0 + 0.1; x <= x1; x += 1.75) { const gy = Math.min(lyH(x, z0 + 0.1), -0.2); lyBoxW(B, MATS.lyLarchD, x, (gy - 0.24) / 2 - 0.12, z0 + 0.1, 0.12, -0.24 - gy + 0.5, 0.12); }
  // steps down to the shore at the front left corner
  { const sx0 = x0 + 0.15, sx1 = x0 + 1.05, top = 0, n = 4, gy = lyH((sx0 + sx1) / 2, z0 - 1.25), dh = (top - gy) / (n + 0.4);
    for (let i = 1; i <= n; i++) { const y = top - dh * i, z = z0 - 0.3 * i; lyBoxW(B, MATS.lyLarch, (sx0 + sx1) / 2, y - 0.025, z, sx1 - sx0, 0.05, 0.3);
      B.add(lySnowLumpG(0.1, 0.035, 0.06, i), MATS.lySnow, mtx(sx0 + 0.08, y, z + 0.02)); B.add(lySnowLumpG(0.1, 0.03, 0.06, i + 4), MATS.lySnow, mtx(sx1 - 0.09, y, z - 0.03)); }
    for (const sx of [sx0 - 0.03, sx1 + 0.03]) { const a = Math.atan2(dh * n, 0.3 * n); lyBoxW(B, MATS.lyLarchD, sx, -dh * n / 2 - 0.05, z0 - 0.15 * n - 0.1, 0.05, 0.2, Math.hypot(dh * n, 0.3 * n) + 0.25, 0); } }
  // snow heaped where the deck was swept: along the front edge either side of the steps, and in the corners by the cabin
  const lumps = [[x0 + 1.6, z0 + 0.12, 0.55, 0.12, 0.2], [x0 + 2.6, z0 + 0.1, 0.5, 0.1, 0.18], [x1 - 0.4, z0 + 0.14, 0.6, 0.14, 0.22], [x1 - 1.4, z0 + 0.1, 0.45, 0.09, 0.16],
    [x0 + 0.15, z0 + 1.5, 0.22, 0.13, 0.7], [x0 + 0.12, z0 + 2.7, 0.2, 0.11, 0.55], [x1 - 0.14, z0 + 1.0, 0.2, 0.12, 0.6], [x0 + 0.3, z1 - 0.25, 0.4, 0.16, 0.3], [x1 - 0.3, z1 - 0.2, 0.36, 0.14, 0.3]];
  lumps.forEach(([x, z, rx, ry, rz], i) => B.add(lySnowLumpG(rx, ry, rz, i * 1.7), MATS.lySnow, mtx(x, 0, z)));
  colRect((x0 + x1) / 2, z0 - 0.05, (x1 - x0) / 2, 0.05, 0, 'edge'); colRect(x0 - 0.05, (z0 + z1) / 2, 0.05, (z1 - z0) / 2, 0, 'edge'); colRect(x1 + 0.05, (z0 + z1) / 2, 0.05, (z1 - z0) / 2, 0, 'edge');
}
// ---------- the tub: cedar staves, two steel hoops, a rounded rim, and the water ----------
function buildLyTub() {
  const B = SB, [tx, tz] = LY.TUB, ro = LY.TRO, ri = LY.TRI, rim = LY.RIM;
  B.add(lyRingG(ro, -0.05, rim, 64, 7), MATS.lyTub, mtx(tx, 0, tz));
  B.add(lyRingG(ri, LY.WY - 0.25, rim, 64, 7, true), MATS.lyTubIn, mtx(tx, 0, tz));
  B.add(lyAnnulusG(ri, ro, rim, 64), MATS.lyTubRim, mtx(tx, 0, tz), { uvOff: [0, 0] });
  B.add(new THREE.TorusGeometry((ri + ro) / 2, (ro - ri) / 2 + 0.004, 6, 72), MATS.lyTubRim, mtx(tx, rim, tz, PI / 2, 0, 0));
  for (const y of [0.13, 0.4]) { B.add(lyRingG(ro + 0.006, y - 0.018, y + 0.018, 64, 1), MATS.lySteel, mtx(tx, 0, tz)); B.add(lyBoxG(0.05, 0.05, 0.03), MATS.lySteel, mtx(tx + Math.sin(2.4) * (ro + 0.02), y, tz + Math.cos(2.4) * (ro + 0.02), 0, 2.4, 0)); }
  // the bench inside, just visible through the water by the rim
  B.add(lyRingG(ri - 0.002, LY.WY - 0.25, LY.WY - 0.24, 64, 1, true), MATS.lyDark, mtx(tx, 0, tz));
  // the water
  const g = new THREE.CircleGeometry(ri + 0.004, 64); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, LY.tubMat); m.position.set(tx, LY.WY, tz); m.frustumCulled = false; scene.add(m); LY.water = m;
  colCirc(tx, tz, ro + 0.05, 'tub');
  hitBox('The hot tub', tx, LY.WY + 0.1, tz, ri * 1.8, 0.3, ri * 1.8, 'lytub');
  // steam: soft puffs rising off the water (the material is in lyMatsWater)
  { const N = 120, pg = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(), A = new Float32Array(N * 4); g.index = pg.index; g.setAttribute('position', pg.attributes.position); g.setAttribute('uv', pg.attributes.uv);
    for (let i = 0; i < N; i++) A.set([((i * 0.618034) % 1), ((i * 0.3819 + 0.17) % 1), Math.random(), Math.sqrt(Math.random())], i * 4);
    g.setAttribute('aS', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = N;
    const ms = new THREE.Mesh(g, LY.steamMat); ms.renderOrder = 4; ms.frustumCulled = false; ms.userData.noEnv = true; scene.add(ms); LY.steamM = ms; }
  // a little floating tray with two enamel mugs of hot chocolate, in reach on your right
  { const T = new Builder(), cx = tx + 0.36, cz = tz - 0.12, y0 = LY.WY;
    T.add(cylG(0.17, 0.165, 0.025, 32), MATS.lyLarch, mtx(cx, y0 + 0.005, cz)); T.add(new THREE.TorusGeometry(0.168, 0.012, 6, 40), MATS.lyLarchD, mtx(cx, y0 + 0.019, cz, PI / 2, 0, 0));
    LY.mugs = [[cx - 0.06, cz + 0.05], [cx + 0.07, cz - 0.04]];
    for (const [mx, mz] of LY.mugs) { const my = y0 + 0.018; T.add(latheG([[0, 0], [0.041, 0], [0.043, 0.004], [0.044, 0.085], [0.046, 0.088], [0.042, 0.088], [0.04, 0.006], [0, 0.006]], 24), MATS.lyEnamel, mtx(mx, my, mz));
      T.add(new THREE.TorusGeometry(0.044, 0.0035, 5, 24), MATS.lyEnamelB, mtx(mx, my + 0.087, mz, PI / 2, 0, 0)); T.add(cylG(0.04, 0.04, 0.003, 20), MATS.lyCocoa, mtx(mx, my + 0.074, mz));
      T.add(new THREE.TorusGeometry(0.022, 0.006, 6, 14, PI * 1.1), MATS.lyEnamel, mtx(mx + 0.048, my + 0.045, mz, 0, 0, -PI * 0.55)); }
    const G = new THREE.Group(); T.build(G, 'lyTray'); scene.add(G); LY.tray = G; LY.trayY = 0;
    for (const [mx, mz] of LY.mugs) LY.steam.push(kitSteam([mx, y0 + 0.11, mz], { w: 0.1, h: 0.24 })); }
}
// ---------- the tub's stove: a black firebox on the deck with a glass door, pipes into the tub, a tall flue with a rain cap ----------
function buildLyStove() {
  const B = SB, [sx, sz] = LY.STOVE, [tx, tz] = LY.TUB, seat = [tx, tz + 0.42], ry = Math.atan2(seat[0] - sx, seat[1] - sz), P = kitP(B, sx, 0, sz, ry);
  const W = 0.46, D = 0.5, H = 0.56, y0 = 0.12, yT = y0 + H, K = MATS.lyStoveB;
  for (const [lx, lz] of [[-0.18, -0.2], [0.18, -0.2], [-0.18, 0.2], [0.18, 0.2]]) P(cylG(0.018, 0.018, y0, 8), K, lx, y0 / 2, lz);
  P(boxG(W, 0.02, D), K, 0, y0 + 0.01, 0); P(boxG(W + 0.03, 0.025, D + 0.03), K, 0, yT - 0.012, 0); P(boxG(W, H, 0.02), K, 0, y0 + H / 2, -D / 2 + 0.01);
  for (const s of [-1, 1]) P(boxG(0.02, H, D), K, s * (W / 2 - 0.01), y0 + H / 2, 0);
  // the door: a frame round a window of dark glass, a handle, and the fire behind it
  const fw = 0.26, fh = 0.19, fy = y0 + 0.27, zf = D / 2 - 0.01;
  P(boxG(W, fy - fh / 2 - y0, 0.02), K, 0, (y0 + fy - fh / 2) / 2, zf); P(boxG(W, yT - (fy + fh / 2), 0.02), K, 0, (fy + fh / 2 + yT) / 2, zf);
  for (const s of [-1, 1]) P(boxG((W - fw) / 2, fh, 0.02), K, s * (fw / 2 + (W - fw) / 4), fy, zf);
  P(boxG(fw + 0.03, 0.012, 0.012), MATS.lySteel, 0, fy + fh / 2 + 0.008, zf + 0.012); P(boxG(fw + 0.03, 0.012, 0.012), MATS.lySteel, 0, fy - fh / 2 - 0.008, zf + 0.012);
  P(cylG(0.009, 0.009, 0.08, 8), MATS.lySteel, W / 2 - 0.06, fy, zf + 0.03, PI / 2, 0, 0); P(planeM(fw, fh), MATS.lyGlassS, 0, fy, zf + 0.004);
  // the firebox: embers on the floor, firebrick walls
  P(boxG(W - 0.06, 0.06, D - 0.08), MATS.lyEmber, 0, y0 + 0.05, 0.0); P(boxG(W - 0.05, H - 0.06, 0.012), MATS.lyDark, 0, y0 + H / 2, -D / 2 + 0.03);
  // pipes into the tub and the flue
  const toTub = Math.atan2(tx - sx, tz - sz), dTub = Math.hypot(tx - sx, tz - sz) - LY.TRO;
  for (const y of [0.18, 0.46]) addRod(B, MATS.lySteel, [sx + Math.sin(toTub) * 0.2, y, sz + Math.cos(toTub) * 0.2], [sx + Math.sin(toTub) * (dTub + 0.02), y, sz + Math.cos(toTub) * (dTub + 0.02)], 0.032, 12);
  B.add(cylG(0.075, 0.075, 2.05, 20, true), MATS.lyStoveB, mtx(sx - Math.sin(ry) * 0.08, yT + 1.025, sz - Math.cos(ry) * 0.08));
  B.add(cylG(0.085, 0.085, 0.06, 20), MATS.lySteel, mtx(sx - Math.sin(ry) * 0.08, yT + 0.04, sz - Math.cos(ry) * 0.08));
  B.add(cylG(0.006, 0.2, 0.11, 20), MATS.lyStoveB, mtx(sx - Math.sin(ry) * 0.08, yT + 2.255, sz - Math.cos(ry) * 0.08));
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; addRod(B, MATS.lySteel, [sx - Math.sin(ry) * 0.08 + Math.cos(a) * 0.07, yT + 2.07, sz - Math.cos(ry) * 0.08 + Math.sin(a) * 0.07], [sx - Math.sin(ry) * 0.08 + Math.cos(a) * 0.17, yT + 2.2, sz - Math.cos(ry) * 0.08 + Math.sin(a) * 0.17], 0.005, 4); }
  aoBlob(sx, sz, 0.36, 0.4, 0.5, ry); colRect(sx, sz, 0.32, 0.32, ry, 'stove');
  // the fire itself: small flames behind the glass, a warm light thrown through the door, sparks out of the flue now and then
  const fx = sx + Math.sin(ry) * 0.02, fz = sz + Math.cos(ry) * 0.02;
  LY.fire = kitFire([fx, y0 + 0.07, fz], { flames: [[-0.08, -0.02, 0.15, 0.2, 0.15], [0.03, 0.0, 0.17, 0.24, 0.42], [0.1, -0.03, 0.12, 0.17, 0.77], [-0.02, -0.07, 0.18, 0.15, 0.6]],
    light: { pos: [sx + Math.sin(ry) * 0.5, 0.42, sz + Math.cos(ry) * 0.5], range: 6.0, intensity: 0.42, color: 0xff8238 }, sparkTop: y0 + 0.4 });
  LY.fire.flames.forEach(f => f.scale.set(1, 1, 1)); LY.fires.push(LY.fire);
  LY.flueTop = [sx - Math.sin(ry) * 0.08, yT + 2.1, sz - Math.cos(ry) * 0.08];
  // sparks from the flue: a second little spark source with no flames and no light of its own
  LY.flue = { P: [], N: 24 }; { const N = LY.flue.N, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('aA', new THREE.BufferAttribute(new Float32Array(N), 1));
    const m = new THREE.ShaderMaterial({ uniforms: { uScale: HALO_SCALE }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute float aA; uniform float uScale; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(0.014 * uScale / max(-mv.z, 0.1), 1.0, 8.0) * step(0.001, aA); vA = aA; }',
      fragmentShader: 'varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(vec3(1.0, 0.5, 0.12) * vA * (1.0 - r) * 1.8, 1.0); }' });
    LY.flue.pts = new THREE.Points(g, m); LY.flue.pts.frustumCulled = false; LY.flue.pts.renderOrder = 7; scene.add(LY.flue.pts); for (let i = 0; i < N; i++) LY.flue.P.push({ life: 0, max: 1 }); }
  hitBox('The stove', sx, 0.4, sz, 0.6, 0.8, 0.6, 'lystove');
}
function lyFlueUpdate(dt) { const F = LY.flue; if (!F || !F.pts) return; const t = ENV.time, [fx, fy, fz] = LY.flueTop;
  if (!SCENV.QA && Math.random() < dt * (0.8 + 2.5 * (LY.fire ? LY.fire.flare : 0))) for (const s of F.P) { if (s.life > 0) continue; s.x = fx + rnd(-0.04, 0.04); s.y = fy; s.z = fz + rnd(-0.04, 0.04); s.vx = rnd(-0.15, 0.15); s.vy = rnd(0.6, 1.3); s.vz = rnd(-0.15, 0.15); s.life = s.max = rnd(0.8, 1.8); break; }
  const p = F.pts.geometry.attributes.position, a = F.pts.geometry.attributes.aA, g = LY.u.uGust.value;
  F.P.forEach((s, i) => { if (s.life > 0) { s.life -= dt; s.vy -= 0.15 * dt; s.vx += (0.25 + 0.6 * g) * dt + Math.sin(t * 7 + i) * 0.3 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; p.setXYZ(i, s.x, s.y, s.z); a.setX(i, Math.max(0, s.life / s.max) * (0.6 + 0.4 * Math.sin(t * 31 + i))); } else a.setX(i, 0); });
  p.needsUpdate = true; a.needsUpdate = true; }
// ---------- the cabin: black-tarred boards, a glass gable to the fjord under a snow-laden roof, icicles along the eaves, warm light inside ----------
function buildLyCabin() {
  const B = SB, X = LY.CX, z0 = LY.CZ0, z1 = LY.CZ1, E = LY.EAVE, Rg = LY.RIDGE, th = 0.18, C = MATS.lyClad, base = -0.55;
  // side and back walls (outside faces cladding, inside faces pine), down to a plinth below the deck
  lyBoxW(B, C, -X + th / 2, (E + base) / 2, (z0 + z1) / 2, th, E - base, z1 - z0); lyBoxW(B, C, X - th / 2, (E + base) / 2, (z0 + z1) / 2, th, E - base, z1 - z0);
  lyBoxW(B, C, 0, (E + base) / 2, z1 - th / 2, 2 * X, E - base, th);
  // the gables above the walls: front one is glass (frames below), back one is boards
  { const s = new THREE.Shape([new THREE.Vector2(-X, E), new THREE.Vector2(X, E), new THREE.Vector2(0, Rg)]), g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false }); g.translate(0, 0, z1 - th); lyAddW(B, g, C, null); }
  // inside: pine on the walls and the vaulted ceiling, a pine floor
  for (const s of [-1, 1]) lyAddW(B, new THREE.PlaneGeometry(z1 - z0 - th, E), MATS.lyPineW, mtx(s * (X - th - 0.002), E / 2, (z0 + z1 - th) / 2, 0, -s * PI / 2, 0));
  lyAddW(B, new THREE.PlaneGeometry(2 * X - 2 * th, E), MATS.lyPineW, mtx(0, E / 2, z1 - th - 0.002, 0, PI, 0));
  { const s = new THREE.Shape([new THREE.Vector2(-X + th, E), new THREE.Vector2(X - th, E), new THREE.Vector2(0, Rg - 0.12)]), g = new THREE.ShapeGeometry(s); g.rotateY(PI); g.translate(0, 0, z1 - th - 0.004); lyAddW(B, g, MATS.lyPineW, null); }
  const pitch = Math.atan2(Rg - E, X), sl = Math.hypot(Rg - E, X), cp = Math.cos(pitch), sp = Math.sin(pitch);
  // the vaulted ceiling: each slope's underside, facing down into the room (basis: along z, up the slope, the inward normal)
  for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(z1 - z0 - th, sl - 0.06), M = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, s), new THREE.Vector3(-s * cp, sp, 0), new THREE.Vector3(-s * sp, -cp, 0));
    M.setPosition(s * X / 2 - s * sp * 0.02, (E + Rg) / 2 - cp * 0.02, (z0 + z1 - th) / 2); lyAddW(B, g, MATS.lyPineW, M); }
  lyBoxW(B, MATS.lyPine, 0, -0.02, (z0 + z1) / 2, 2 * X - 0.02, 0.04, z1 - z0 - 0.02);
  // the roof: two sloping slabs with a thick blanket of snow, rounded over the edges, overhanging the walls and the glass gable
  const ov = 0.5, fz0 = z0 - 0.65, fz1 = z1 + 0.35, L = sl + ov; LY.eaveX = X + ov * cp; LY.eaveY = E - ov * sp;
  for (const s of [-1, 1]) {
    const c = [s * cp * L / 2, Rg - sp * L / 2], nrm = [s * sp, cp];
    B.add(boxG(L, 0.14, fz1 - fz0), MATS.lyFrame, mtx(c[0] + nrm[0] * 0.07, c[1] + nrm[1] * 0.07, (fz0 + fz1) / 2, 0, 0, -s * pitch));
    const sg = roundBoxG(L + 0.08, 0.26, fz1 - fz0 + 0.08, 0.12, 3); lyProjUV(sg); B.add(sg, MATS.lySnow, mtx(c[0] + nrm[0] * 0.25, c[1] + nrm[1] * 0.25, (fz0 + fz1) / 2, 0, 0, -s * pitch));
  }
  { const sg = new THREE.CylinderGeometry(0.16, 0.16, z1 - z0 + 1.1, 16, 1); sg.rotateX(PI / 2); B.add(sg, MATS.lySnow, mtx(0, Rg + 0.24, (z0 + z1) / 2 - 0.15)); }
  // the glass gable: black frames round big panes, a glass door
  const F = MATS.lyFrame, fz = z0 + 0.06, bays = [-X + 0.08, -1.9, 0, 1.9, X - 0.08];
  lyBoxW(B, F, 0, 0.04, fz, 2 * X, 0.08, 0.12); lyBoxW(B, F, 0, E, fz, 2 * X, 0.1, 0.12);
  for (const x of bays) lyBoxW(B, F, x, E / 2, fz, 0.08, E, 0.12);
  lyBoxW(B, F, -0.95, 2.18, fz + 0.02, 1.9, 0.06, 0.08); for (const x of [-1.85, -0.05]) lyBoxW(B, F, x, 1.1, fz + 0.03, 0.05, 2.18, 0.06);
  addRod(B, MATS.lySteel, [-0.25, 0.85, fz - 0.06], [-0.25, 1.35, fz - 0.06], 0.012, 8);
  for (let i = 0; i < 4; i++) { const xa = bays[i], xb = bays[i + 1], g = new THREE.PlaneGeometry(xb - xa - 0.08, E - 0.12); B.add(g, MATS.lyGlass, mtx((xa + xb) / 2, E / 2 + 0.01, fz, 0, PI, 0)); }
  { const s = new THREE.Shape([new THREE.Vector2(-X + 0.1, E + 0.05), new THREE.Vector2(X - 0.1, E + 0.05), new THREE.Vector2(0, Rg - 0.08)]), g = new THREE.ShapeGeometry(s); g.rotateY(PI); g.translate(0, 0, fz); B.add(g, MATS.lyGlass, null); }
  for (const s of [-1, 1]) addBeam(B, F, [s * (X - 0.05), E + 0.03, fz], [0, Rg - 0.02, fz], 0.1, 0.12);
  for (const x of [-1.9, 0, 1.9]) addBeam(B, F, [x, E, fz], [x, E + (Rg - E) * (1 - Math.abs(x) / X) - 0.02, fz], 0.06, 0.1);
  // icicles along both eaves, and a few at the gable's foot
  { const im = PH_IMG.icicle; if (im) { const t = kitImgTex(im, true); t.generateMipmaps = true; const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.05, roughness: 0.15, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 1.2, depthWrite: false });
      m.name = 'lyIcicle'; m.userData.tile = 1; m.userData.cast = false; patchStd(m, { key: 'lyice', noWet: true }); MATS.lyIcicle = m; const asp = im.height / im.width;
      for (const s of [-1, 1]) { const len = fz1 - fz0 - 0.2, h = 0.42, g = new THREE.PlaneGeometry(len, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len / (h / asp)); B.add(g, m, mtx(s * (LY.eaveX - 0.04), LY.eaveY - h / 2 + 0.06, (fz0 + fz1) / 2, 0, s * PI / 2, 0)); } } }
  // a wall lamp by the door
  { const P = kitP(B, 0.25, 1.95, fz - 0.07, 0); P(boxG(0.1, 0.16, 0.06), MATS.lyFrame, 0, 0, 0); P(boxG(0.07, 0.11, 0.065), MATS.lyShade, 0, -0.005, 0.005); halo(0.25, 1.95, fz - 0.12, 0.6, [1, 0.72, 0.42], 0); PL.lyGlow = [0.2, 1.7, fz - 0.6]; }
  colSeg(-X, z0, -X, z1, 'wall'); colSeg(X, z0, X, z1, 'wall'); colSeg(-X, z1, X, z1, 'wall'); colSeg(-X, z0, -1.9, z0, 'wall'); colSeg(-0.05, z0, X, z0, 'wall');
  buildLyInterior(); buildLyBed(); buildLyWoodpile();
}
// ---------- inside the cabin, seen through the glass: a sofa under sheepskins, a rag rug, a wood stove burning, a pendant lamp ----------
function buildLyInterior() {
  const B = SB, z0 = LY.CZ0, X = LY.CX;
  // the sofa faces the glass, a sheepskin over one arm and the Selbu blanket over the back
  { const x = 0.6, z = 6.9, P = kitP(B, x, 0, z, PI), U = MATS.lyLinen;
    P(roundBoxG(2.3, 0.36, 0.95, 0.06, 2), U, 0, 0.26, 0); P(roundBoxG(2.0, 0.17, 0.72, 0.07, 2), U, 0, 0.5, 0.07); P(roundBoxG(2.3, 0.62, 0.22, 0.08, 2), U, 0, 0.72, -0.37, -0.12);
    for (const s of [-1, 1]) P(roundBoxG(0.2, 0.52, 0.95, 0.07, 2), U, s * 1.05, 0.5, 0);
    P(roundBoxG(0.32, 0.06, 1.05, 0.03, 2), MATS.lySheep, -1.05, 0.79, 0.0); P(roundBoxG(0.06, 0.4, 0.9, 0.03, 2), MATS.lySheep, -1.2, 0.62, 0.0);
    P(roundBoxG(0.9, 0.04, 0.5, 0.02, 2), MATS.lyKnit, 0.35, 1.02, -0.4, -0.5); P(roundBoxG(0.9, 0.5, 0.03, 0.015, 2), MATS.lyKnit, 0.35, 0.8, -0.52, -0.1);
    for (const [cx, rz] of [[-0.6, 0.15], [0.55, -0.12]]) P(roundBoxG(0.48, 0.42, 0.13, 0.1, 3), MATS.lyLinenW, cx, 0.78, -0.22, -0.25, 0, rz); aoBlob(x, z, 1.3, 0.6, 0.5); }
  // a rag rug, a low table with candles
  { const im = PH_IMG.rug; if (im) { const t = kitImgTex(im, false); const m = new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.3, roughness: 0.97, metalness: 0 }); m.name = 'lyRug'; m.userData.tile = 1; m.userData.cast = false; patchStd(m, { key: 'lyrug', noWet: true }); MATS.lyRug = m;
      const g = new THREE.PlaneGeometry(2.0, 2.0 * im.height / im.width); g.rotateX(-PI / 2); B.add(g, m, mtx(0.6, 0.006, 5.55, 0, PI / 2, 0)); } }
  photoPut('burlbowl', 0.98, 0.43, 5.24, 0.6, 0.8); photoPut('w_bordeaux', 0.24, 0.43, 5.3, 0.5, 1);
  { const P = kitP(B, 0.6, 0, 5.4, 0); P(roundBoxG(1.1, 0.06, 0.6, 0.02, 2), MATS.lyPine, 0, 0.4, 0); for (const [lx, lz] of [[-0.48, -0.24], [0.48, -0.24], [-0.48, 0.24], [0.48, 0.24]]) P(boxG(0.05, 0.37, 0.05), MATS.lyPine, lx, 0.185, lz);
    for (const [lx, h] of [[-0.15, 0.14], [0.02, 0.1], [0.16, 0.18]]) { P(cylG(0.03, 0.03, h, 14), MATS.lyWax, lx, 0.43 + h / 2, 0.02); P(new THREE.SphereGeometry(0.008, 6, 5), MATS.lyFlame, lx, 0.44 + h, 0.02); halo(0.6 + lx, 0.44 + h, 5.42, 0.18, [1, 0.7, 0.35], 3); } }
  // the wood stove in the far left corner, on a slate hearth, its pipe up through the roof
  { const x = -2.95, z = 7.75, ry = PI * 0.78, P = kitP(B, x, 0, z, ry), K = MATS.lyStoveB;
    B.add(boxG(1.2, 0.04, 1.1), MATS.lySlate, mtx(x, 0.02, z)); P(roundBoxG(0.52, 0.72, 0.42, 0.04, 2), K, 0, 0.5, 0); P(boxG(0.48, 0.12, 0.38), K, 0, 0.08, 0);
    P(boxG(0.3, 0.26, 0.01), MATS.lyGlassS, 0, 0.55, 0.215); P(boxG(0.4, 0.04, 0.03), MATS.lySteel, 0, 0.36, 0.22);
    B.add(cylG(0.075, 0.075, LY.RIDGE - 1.0, 18, true), K, mtx(x, 0.86 + (LY.RIDGE - 1.0) / 2, z));
    LY.fire2 = kitFire([x + Math.sin(ry) * 0.05, 0.42, z + Math.cos(ry) * 0.05], { flames: [[-0.06, 0, 0.12, 0.2, 0.3], [0.05, 0.02, 0.13, 0.24, 0.62], [0.0, -0.04, 0.15, 0.16, 0.9]], light: { pos: [x + Math.sin(ry) * 0.7, 0.6, z + Math.cos(ry) * 0.7], range: 5.0, intensity: 0.38, color: 0xff8a40 }, sparkTop: 0.7 });
    LY.fires.push(LY.fire2); colRect(x, z, 0.5, 0.5, 0, 'stove'); }
  // a pendant lamp over the table
  { const x = 0.6, z = 5.4, y = 2.05; B.add(latheG([[0.21, 0], [0.2, 0.02], [0.06, 0.22], [0.02, 0.24]], 28), MATS.lyFrame, mtx(x, y, z)); B.add(latheG([[0.2, 0.005], [0.06, 0.215], [0.02, 0.23]], 28), MATS.lyShade, mtx(x, y, z));
    addRod(B, MATS.lyCord, [x, y + 0.24, z], [x, 4.0, z], 0.004, 4); PL.lyLamp = [x, y - 0.15, z]; halo(x, y + 0.02, z, 0.5, [1, 0.74, 0.45], 0); }
  // a kitchen counter along the back wall and open shelves
  { const z = 8.55; lyBoxW(B, MATS.lyDark, 2.2, 0.45, z, 2.6, 0.9, 0.6); lyBoxW(B, MATS.lyPine, 2.2, 0.92, z, 2.64, 0.04, 0.64); for (const y of [1.45, 1.85]) lyBoxW(B, MATS.lyPine, 2.2, y, 8.7, 2.0, 0.035, 0.28);
    for (let i = 0; i < 9; i++) { const sx = 1.35 + i * 0.2, sy = i % 2 ? 1.47 : 1.87, h = 0.1 + (i % 3) * 0.04; B.add(cylG(0.045, 0.045, h, 12), i % 3 ? MATS.lyEnamel : MATS.lyEnamelB, mtx(sx, sy + h / 2, 8.68)); } }
  // a sheepskin chair by the stove
  if (photoPut('rocker', -2.6, 0, 6.2, PI * 0.85, 1.04)) { colCirc(-2.6, 6.2, 0.4, 'chair'); aoBlob(-2.6, 6.2, 0.4, 0.42, 0.45, PI * 0.85); }
  else { const P = kitChair(B, -2.6, 6.2, PI * 0.85, { uph: MATS.lyLeather, wood: MATS.lyPine, cushion: MATS.lySheep }); void P; }
  colRect(0.6, 6.9, 1.2, 0.5, 0, 'sofa'); colRect(0.6, 5.4, 0.58, 0.32, 0, 'table'); colRect(2.2, 8.55, 1.3, 0.32, 0, 'counter');
}
// ---------- the bed (v67, Ollie: the cabin has no bed): a low pine bed along the right-hand wall, its foot to the glass, so you can lie and watch the sky ----------
// shams upright against the headboard, pillows leaning in front, a Selbu throw over the foot, a sheepskin on the floor, a birch table with a candle;
// at turn-down (LY.tdG) the duvet's corner folds back, a hot-water bottle in a knitted cover, chocolates on the pillow, slippers on the sheepskin
function buildLyBed() {
  const B = SB, X0 = LY.BED[0], Z0 = LY.BED[1], P = kitP(B, X0, 0, Z0, 0), M = MATS;
  P(roundBoxG(1.7, 0.26, 2.12, 0.025, 2), M.lyPine, 0, 0.17, 0);
  P(roundBoxG(1.76, 0.95, 0.07, 0.02, 2), M.lyPine, 0, 0.78, 1.07); P(roundBoxG(1.84, 0.06, 0.11, 0.02, 2), M.lyPine, 0, 1.27, 1.07);
  for (let i = -3; i <= 3; i++) P(boxG(0.006, 0.9, 0.004), M.lyLarchD, i * 0.24, 0.79, 1.033);
  P(roundBoxG(1.6, 0.22, 2.0, 0.07, 3), M.lyLinenW, 0, 0.41, 0);
  P(roundBoxG(1.7, 0.09, 1.58, 0.04, 3), M.lyLinenW, 0, 0.555, -0.22); for (const s of [-1, 1]) P(roundBoxG(0.035, 0.27, 1.58, 0.015, 2), M.lyLinenW, s * 0.845, 0.44, -0.22);
  P(roundBoxG(1.7, 0.27, 0.035, 0.015, 2), M.lyLinenW, 0, 0.44, -1.0); P(roundBoxG(1.66, 0.055, 0.3, 0.025, 3), M.lyLinenW, 0, 0.6, 0.44);
  P(roundBoxG(1.76, 0.03, 0.56, 0.012, 2), M.lyKnit, 0, 0.615, -0.68); for (const s of [-1, 1]) P(roundBoxG(0.02, 0.22, 0.56, 0.008, 2), M.lyKnit, s * 0.88, 0.5, -0.68);
  for (const s of [-1, 1]) { B.add(kitPillowG(0.72, 0.56, 0.2), M.lyLinen, mtx(X0 + s * 0.4, 0.83, Z0 + 0.9, 0.2, PI, 0)); B.add(kitPillowG(0.68, 0.44, 0.17), M.lyLinenW, mtx(X0 + s * 0.38, 0.72, Z0 + 0.66, 0.72, PI, s * 0.04)); }
  B.add(kitPillowG(0.42, 0.4, 0.13), M.lyKnit, mtx(X0 + 0.05, 0.69, Z0 + 0.47, 0.95, PI, 0.08));
  // the bedside: a turned pine table with a candle in a glass, a paperback and a mug
  { const bx = X0 - 1.06, bz = Z0 + 0.78, T = kitP(B, bx, 0, bz, 0); T(cylG(0.22, 0.22, 0.035, 28), M.lyPine, 0, 0.47, 0); T(cylG(0.035, 0.05, 0.44, 12), M.lyPine, 0, 0.23, 0); T(cylG(0.16, 0.18, 0.03, 20), M.lyPine, 0, 0.015, 0);
    T(cylG(0.035, 0.035, 0.07, 14), M.lyWax, -0.07, 0.523, 0.04); T(new THREE.SphereGeometry(0.007, 6, 5), M.lyFlame, -0.07, 0.572, 0.04); T(cylG(0.045, 0.045, 0.09, 16, true), M.lyGlassS, -0.07, 0.533, 0.04);
    halo(bx - 0.07, 0.575, bz + 0.04, 0.16, [1, 0.7, 0.35], 3);
    T(boxG(0.13, 0.025, 0.19), M.lyLeather, 0.07, 0.5, -0.03, 0, 0.3, 0); T(boxG(0.122, 0.018, 0.182), M.lyLinenW, 0.07, 0.502, -0.03, 0, 0.3, 0);
    B.add(latheG([[0, 0], [0.04, 0], [0.042, 0.004], [0.043, 0.085], [0.045, 0.088], [0.041, 0.088], [0.039, 0.006], [0, 0.006]], 20), M.lyEnamel, mtx(bx + 0.08, 0.488, bz + 0.12)); colCirc(bx, bz, 0.25, 'bedside'); }
  // a little black reading light on the wall over the pillows
  { const wx = LY.CX - 0.19, P2 = kitP(B, wx, 1.32, Z0 + 0.62, -PI / 2); P2(boxG(0.08, 0.12, 0.025), M.lyFrame, 0, 0, 0); P2(cylG(0.04, 0.03, 0.09, 16), M.lyFrame, 0, -0.01, 0.07, PI / 2 - 0.5, 0, 0); halo(wx - 0.09, 1.28, Z0 + 0.62, 0.32, [1, 0.74, 0.45], 3); }
  // a sheepskin on the floor beside the bed
  B.add(roundBoxG(0.72, 0.035, 1.05, 0.016, 2), M.lySheep, mtx(X0 - 1.12, 0.018, Z0 - 0.15, 0, 0.12, 0));
  aoBlob(X0, Z0, 0.95, 1.15, 0.5);   // the collider leaves the sitting-up place by the pillows clear (the bed seat, ly-bed)
  colRect(X0, Z0 - 0.64, 0.86, 0.44, 0, 'bed'); colRect(X0, Z0 + 0.86, 0.86, 0.22, 0, 'bed'); colRect(X0 + 0.48, Z0 + 0.22, 0.38, 0.42, 0, 'bed');
  // turn-down
  { const T = new Builder(); kitFold(T, M.lyLinenW, [X0 - 0.85, Z0 - 0.26], [X0 - 0.3, Z0 + 0.29], [X0 - 0.3, Z0 - 0.26], 0.6, 0.02); 
    T.add(kitPillowG(0.22, 0.3, 0.07), M.lyKnit, mtx(X0 - 0.5, 0.64, Z0 - 0.06, -PI / 2 + 0.08, 0.5, 0));
    for (const [dx, ry] of [[-0.06, 0.2], [0.03, -0.25]]) { T.add(boxG(0.035, 0.012, 0.035), M.lyCocoa, mtx(X0 - 0.38 + dx, 0.81, Z0 + 0.6, 0.72, PI + ry, 0)); }
    T.add(boxG(0.09, 0.003, 0.06), M.lyLinenW, mtx(X0 + 0.36, 0.8, Z0 + 0.6, 0.72, PI - 0.15, 0));
    for (const dx of [-0.07, 0.07]) T.add(roundBoxG(0.1, 0.05, 0.26, 0.022, 2), M.lySheep, mtx(X0 - 1.0 + dx, 0.06, Z0 + 0.15, 0, 0.12, 0));
    const g = new THREE.Group(); g.name = 'lyTurnDown'; T.build(g, 'lyTD'); scene.add(g); LY.tdG = g; }
}
// ---------- the woodpile under the right-hand eave, a chopping block with an axe ----------
function buildLyWoodpile() {
  const B = SB, X = LY.CX, x0 = X + 0.02, x1 = X + 0.5, z0 = 3.5, z1 = 7.6, y0 = -0.32, y1 = 1.45;
  lyBoxW(B, MATS.lyLogs, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0);
  B.add(lySnowLumpG(0.3, 0.07, 2.1, 3), MATS.lySnow, mtx((x0 + x1) / 2 + 0.03, y1, (z0 + z1) / 2));
  for (const z of [z0 - 0.04, z1 + 0.04]) lyBoxW(B, MATS.lyLarchD, (x0 + x1) / 2, (y0 + y1) / 2, z, 0.56, y1 - y0 + 0.05, 0.06);
  // the block, on the deck by the cabin
  { const x = 3.05, z = 2.3; B.add(cylG(0.22, 0.24, 0.42, 20, true), MATS.lyBirch, mtx(x, 0.21, z)); B.add(cylG(0.22, 0.22, 0.01, 20), MATS.lyLogs, mtx(x, 0.425, z));
    B.add(lySnowLumpG(0.16, 0.04, 0.13, 7), MATS.lySnow, mtx(x - 0.04, 0.43, z + 0.04));
    addRod(B, MATS.lyLarch, [x + 0.02, 0.42, z - 0.02], [x + 0.32, 0.86, z - 0.18], 0.017, 8); B.add(boxG(0.17, 0.065, 0.02), MATS.lySteel, mtx(x + 0.02, 0.44, z - 0.02, 0, 0.5, 0.95));
    aoBlob(x, z, 0.3, 0.3, 0.5); colCirc(x, z, 0.3, 'block'); }
}
// ---------- on the deck: a bench against the glass under a reindeer hide and the blanket, a chair with towels and a sheepskin, storm lanterns ----------
function lyLantern(x, y, z, s, key) { return photoFor(() => photoPut('stormlantern', x, y, z, x * 3, s * 0.98), () => lyLanternB(x, y, z, s, key), ['lyIron', 'lyGlass', 'lyWax']); }   // a paraffin storm lantern (Poly Haven) round the old flame
function lyLanternB(x, y, z, s, key) { const P = kitP(SB, x, y, z, 0), I = MATS.lyIron, w = 0.09 * s, h = 0.26 * s;
  P(cylG(w, w * 1.05, 0.03 * s, 16), I, 0, 0.015 * s, 0); P(cylG(w * 0.75, w * 0.75, h * 0.62, 16, true), MATS.lyGlass, 0, 0.03 * s + h * 0.31, 0);
  for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.4; addRod(SB, I, [x + Math.cos(a) * w * 0.85, y + 0.03 * s, z + Math.sin(a) * w * 0.85], [x + Math.cos(a) * w * 0.85, y + 0.03 * s + h * 0.64, z + Math.sin(a) * w * 0.85], 0.004 * s, 4); }
  P(latheG([[w * 0.9, 0], [w * 0.95, 0.01 * s], [w * 0.5, 0.07 * s], [0.012 * s, 0.09 * s], [0, 0.09 * s]], 16), I, 0, 0.03 * s + h * 0.64, 0); P(new THREE.TorusGeometry(0.045 * s, 0.004 * s, 4, 16, PI), I, 0, 0.03 * s + h * 0.64 + 0.1 * s, 0);
  P(cylG(0.022 * s, 0.022 * s, 0.07 * s, 12), MATS.lyWax, 0, 0.065 * s, 0); P(new THREE.SphereGeometry(0.008 * s, 6, 5), MATS.lyFlame, 0, 0.11 * s, 0); P(new THREE.ConeGeometry(0.006 * s, 0.022 * s, 6), MATS.lyFlame, 0, 0.122 * s, 0);
  halo(x, y + 0.115 * s, z, 0.35 * s, [1, 0.68, 0.32], 1); if (key) PL[key] = [x, y + 0.2 * s, z]; hitBox('Lantern', x, y + h / 2, z, w * 2.2, h + 0.1, w * 2.2, 'lanterns'); }
function buildLyDeckProps() {
  const B = SB;
  // the bench against the glass, right of the door
  { const x0 = 1.15, x1 = 2.95, z = 2.62, y = 0.44, P = kitP(B, (x0 + x1) / 2, 0, z, 0), L = MATS.lyLarch, w = x1 - x0;
    for (let i = 0; i < 3; i++) P(boxG(w, 0.035, 0.11), L, 0, y - 0.02, -0.14 + i * 0.125); for (const s of [-1, 1]) { P(boxG(0.06, y - 0.04, 0.34), MATS.lyLarchD, s * (w / 2 - 0.12), (y - 0.04) / 2, 0); }
    P(roundBoxG(0.82, 0.03, 0.42, 0.012, 2), MATS.lyDeer, -0.38, y + 0.012, 0.0); P(roundBoxG(0.82, 0.24, 0.025, 0.01, 2), MATS.lyDeer, -0.38, y - 0.11, -0.215);
    P(roundBoxG(0.46, 0.09, 0.36, 0.03, 2), MATS.lyKnit, 0.55, y + 0.05, 0.0); P(roundBoxG(0.46, 0.06, 0.34, 0.025, 2), MATS.lyKnit, 0.55, y + 0.12, 0.0, 0, 0.05, 0);
    aoBlob((x0 + x1) / 2, z, w / 2 + 0.1, 0.25, 0.45); colRect((x0 + x1) / 2, z + 0.12, w / 2, 0.1, 0, 'bench'); LY.bench = [(x0 + x1) / 2 - 0.38, z]; }
  // a chair beside the tub with a sheepskin and folded towels
  { const x = -1.72, z = -0.55, ry = PI / 2 - 0.25, P = kitP(B, x, 0, z, ry), L = MATS.lyLarch;
    for (let i = 0; i < 4; i++) P(boxG(0.5, 0.025, 0.1), L, 0, 0.4, -0.18 + i * 0.12); for (let i = 0; i < 5; i++) P(boxG(0.09, 0.62, 0.022), L, -0.2 + i * 0.1, 0.72, -0.27, -0.18, 0, 0);
    for (const s of [-1, 1]) { P(boxG(0.05, 0.4, 0.05), MATS.lyLarchD, s * 0.24, 0.2, 0.2); P(boxG(0.05, 0.4, 0.05), MATS.lyLarchD, s * 0.24, 0.2, -0.22); P(boxG(0.08, 0.025, 0.55), L, s * 0.29, 0.6, -0.02); P(boxG(0.04, 0.2, 0.04), MATS.lyLarchD, s * 0.29, 0.5, 0.2); }
    P(roundBoxG(0.48, 0.04, 0.5, 0.018, 2), MATS.lySheep, 0, 0.43, -0.02); P(roundBoxG(0.46, 0.5, 0.035, 0.016, 2), MATS.lySheep, 0, 0.72, -0.28, -0.18, 0, 0);
    for (let k = 0; k < 2; k++) P(roundBoxG(0.36, 0.06, 0.26, 0.025, 2), MATS.lyTowel, 0.02, 0.48 + k * 0.06, 0.04, 0, 0.04 * k, 0);
    aoBlob(x, z, 0.38, 0.38, 0.5); colCirc(x, z, 0.36, 'chair'); }
  // storm lanterns at the deck's front corners, one at the bench's end
  lyLantern(LY.DX0 + 1.3, 0, LY.DZ0 + 0.22, 1.25, 'lyLant'); lyLantern(LY.DX1 - 0.3, 0, LY.DZ0 + 0.3, 1.2, null); lyLantern(2.88, 0.44, 2.64, 0.95, null);
}
