// ===================== 50 PORTO CERVO: THE YACHT (textures, materials, hull builder, aft deck, table, stern, pontoon) =====================
// World: marina water at y = 0. The yacht lies bow to +Z with its stern towards -Z, the open basin and the village across it.
// Aft deck floor y = 1.35, swim platform 0.40, finger pontoon along the starboard side (+X) 0.52. The world origin is open water
// just astern: the scene capture (sceneEnv) sits under the surface there, so the water's reflections are a mirror view of the marina.
const PC = { DECK: 1.35, PLAT: 0.40, PONT: 0.52, table: [-0.6, 6.8], u: { uGust: { value: 0 } }, ropes: [], boats: [], wl: [], lit: {} };
const PCT = { ok: false, n: 0 }, PCT2 = { ok: false, n: 0 }, PCT3 = { ok: false, n: 0 };
// our yacht: 26 m hull from the transom (z 4.45) to the stem, 6.6 m beam
const PC_Y = { z0: 4.45, L: 26, hb: 3.3, hbT: 3.08, sh0: 1.85, sh1: 2.55, kd: 1.4, rake: 1.8, tr: 1.35 };
function pcHBt(o, t) { return t < 0.5 ? o.hbT + (o.hb - o.hbT) * sstep(0, 0.5, t) : o.hb * Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.5) / 0.5, 2.2))); }
function pcHB(o, z) { return pcHBt(o, clamp((z - o.z0) / o.L, 0, 1)); }
function pcSH(o, z) { const t = clamp((z - o.z0) / o.L, 0, 1); return o.sh0 + (o.sh1 - o.sh0) * t * t; }

// ---------- textures ----------
function pcTexLoad() {
  // seated facing the basin and the village, the sun goes down behind the right shoulder over the channel to the open sea, so the village and the
  // water ahead take the warm light: world -Z points 125 degrees left of the sunset
  const A = solarPos(ENV.doy, sunsetHour(ENV.doy)).az; SEA_BEARING = ((A - 125) % 360 + 360) % 360; LOC.bearing = SEA_BEARING; PC.sunsetAz = A;
  const R = phRough, io = { imgOnly: true, keep: true };
  return (async () => {
    if (typeof PC_TEXP !== 'undefined') await phLoad(PC_TEXP, {
      deck: ['pcDeckT', { k: 0.9, rough: (i, L, h) => clamp(0.5 - h * 0.12 + (L < 0.14 ? 0.35 : 0), 0.28, 0.9) }], pontoon: ['pcPontT', { k: 1.3, rough: R(0.78, 0.15) }],
      rope: ['pcRopeT', { k: 2.0, rough: () => 0.85 }], quay: ['pcQuayT', { k: 2.0, rough: R(0.86, 0.1) }], granite: ['pcGranT', { k: 1.8, rough: R(0.82, 0.12) }],
      stucco: ['pcStuccoT', { k: 1.5, rough: () => 0.93 }], roof: ['pcRoofT', { k: 1.8, rough: R(0.84, 0.1) }],
      linen: ['pcLinenT', { k: 0.5, rough: () => 0.95 }], marble: ['pcMarbleT', { k: 0.15, rough: () => 0.12 }],
      label: ['-', io], olives: ['-', io], nibbles: ['-', io], salon: ['-', io], boug2: ['-', io] }, PCT);
    if (typeof PC_TEXP2 !== 'undefined') await phLoad(PC_TEXP2, {
      arcade: ['pcArcT', { k: 1.0, rough: R(0.86, 0.1) }], upper: ['pcUpT', { k: 1.0, rough: R(0.86, 0.1) }], macchia: ['pcMacT', { k: 1.6, rough: () => 0.92 }],
      varnish: ['pcVarnT', { k: 0.5, rough: () => 0.2 }], mag: ['-', io], wispA: ['-', io], wispB: ['-', io], boug: ['-', io], pine: ['-', io], oak: ['-', io], lentisk: ['-', io], cypress: ['-', io], cloud: ['-', io] }, PCT2);
    if (typeof EX_TEXP !== 'undefined') await phLoad(EX_TEXP, { teak: ['pcVarT', { k: 0.5, gain: 1.75, con: 0.9, rough: () => 0.18 }], stripe: ['pcStripeT', { k: 0.8, rough: () => 0.9 }], planks: ['pcPlankT', { k: 0.4, gain: 1.35, con: 0.85, rough: () => 0.35 }] }, PCT3);
  })(); }
const pcImgTex = (k, rep) => PH_IMG[k] ? kitImgTex(PH_IMG[k], rep) : null;

// ---------- shader snippets ----------
// sunlight thrown up off the rippled water onto the hulls: a moving caustic dapple near the waterline on the sunward side
const PC_CAUS_P = `float pcCa(vec2 p, float t){ vec2 i = p; float c = 1.0; for (int n = 0; n < 3; n++) { float tt = t * (1.0 - (3.5 / float(n + 1)));
  i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x)); c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / 0.005), p.y / (cos(i.y + tt) / 0.005))); }
  c /= 3.0; c = 1.17 - pow(c, 1.4); return pow(abs(c), 8.0); }
`;
const PC_CAUS = `{ vec3 nW = inverseTransformDirection(normal, viewMatrix); float side = 1.0 - smoothstep(0.2, 0.75, abs(nW.y));
  float fall = (1.0 - smoothstep(0.12, 2.4, vWPos.y)) * smoothstep(-0.05, 0.1, vWPos.y);
  vec2 sh = normalize(uSunDir.xz + vec2(1e-4)); float face = max(dot(normalize(nW.xz + vec2(1e-4)), sh), 0.0) * smoothstep(0.0, 0.1, uSunDir.y);
  float c = pcCa(vec2(vWPos.x * 0.7 + vWPos.z * 0.7, vWPos.y * 1.4) * 2.6 + 7.0, uTime * 0.5);
  totalEmissiveRadiance += uSunCol * min(c, 1.6) * fall * side * face * 0.045; }`;
// condensation on chilled glass and steel: tiny droplets that catch the sun and the lamps
const PC_DROPS = `{ vec3 q = vWPos * 520.0; vec3 id = floor(q); float h = fract(sin(dot(id, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  vec3 f = fract(q) - 0.5; float d = length(f - (vec3(fract(h * 7.1), fract(h * 13.7), fract(h * 3.3)) - 0.5) * 0.4); float drop = step(0.55, h) * (1.0 - smoothstep(0.18, 0.32, d));
  vec3 Vw = normalize(vWPos - cameraPosition); vec3 nW = inverseTransformDirection(normal, viewMatrix); vec3 R = reflect(Vw, nW);
  float gl = pow(max(dot(R, uSunDir), 0.0), 24.0) * step(0.0, uSunDir.y); totalEmissiveRadiance += (uSunCol * gl * 1.2 + vec3(1.0, 0.75, 0.45) * PCDROPL * 0.25) * drop; }`;

// ---------- materials ----------
function pcMats() {
  const TM = (n, t, ex, po, fb) => kitTM(n, t, ex, po, fb), U = PC.u;
  TM('pcDeck', 'pcDeckT', { tile: 1 }, { key: 'pcdk' }, 0xb98a55); TM('pcTrim', 'pcDeckT', { tile: 0.45, color: 0xf2dcc0 }, { key: 'pctr', noWet: true }, 0xa87a48); MATS.pcTrim.roughness = 0.5;
  TM('pcVarnish', 'pcVarnT', { tile: 0.3, color: 0xd2c6be, envMapIntensity: 1.3 }, { key: 'pcvr2', noWet: true }, 0x7a4a28); MATS.pcVarnish.roughness = 0.26;
  TM('pcPlank', 'pcPlankT', { tile: 1, color: 0xf4e2c8 }, { key: 'pcplk', noWet: true }, 0xc8a070);
  stdMat('pcBronze', { color: 0x2b2622, roughness: 0.35, metalness: 0.6, tile: 1 }, { key: 'pcbz', noWet: true });
  PC.lit.shade = stdMat('pcShade', { color: 0xf3e8d6, emissive: col(0xffc890), emissiveIntensity: 0.4, roughness: 0.9, side: THREE.DoubleSide, tile: 1, cast: false }, { key: 'pcshd', noWet: true, trans: 0.7 });
  { const N = 64, d = new Uint8Array(N * N * 4); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const r = Math.hypot(x - N / 2 + 0.5, y - N / 2 + 0.5) / (N / 2), a = Math.pow(clamp(1 - r, 0, 1), 1.6) * 255, k = (y * N + x) * 4; d[k] = d[k + 1] = d[k + 2] = a; d[k + 3] = 255; }
    const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.needsUpdate = true; t.magFilter = THREE.LinearFilter;
    PC.mShadow = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: t, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); PC.mShadow.userData = { tile: 1, cast: false }; MATS.pcShadow = PC.mShadow; }
  stdMat('pcGel', { color: 0xf5f4f0, roughness: 0.16, tile: 1 }, { key: 'pcgel', noWet: true, fragPars: PC_CAUS_P, afterEmissive: PC_CAUS });
  stdMat('pcGelS', { color: 0xf3f2ed, roughness: 0.24, tile: 1 }, { key: 'pcgels', noWet: true });
  stdMat('pcNavyH', { color: 0x141f36, roughness: 0.12, tile: 1 }, { key: 'pcnvh', noWet: true, fragPars: PC_CAUS_P, afterEmissive: PC_CAUS });
  stdMat('pcGreyH', { color: 0xc9ccce, roughness: 0.18, metalness: 0.2, tile: 1 }, { key: 'pcgyh', noWet: true, fragPars: PC_CAUS_P, afterEmissive: PC_CAUS });
  stdMat('pcAntif', { color: 0x1a2440, roughness: 0.6, tile: 1, cast: false }, { key: 'pcaf', noWet: true });
  stdMat('pcChrome', { color: 0xeef0f2, roughness: 0.07, metalness: 1, tile: 1 }, { key: 'pccr', noWet: true });
  stdMat('pcSteel', { color: 0xd6d9dc, roughness: 0.3, metalness: 1, tile: 1 }, { key: 'pcst', noWet: true });
  stdMat('pcGlass', { color: 0xe6f4f2, transparent: true, opacity: 0.14, roughness: 0.02, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide, tile: 1, cast: false }, { key: 'pcgl', noWet: true });
  stdMat('pcTint', { color: 0x0b1216, roughness: 0.04, metalness: 0.1, envMapIntensity: 1.5, tile: 1 }, { key: 'pctn', noWet: true });
  stdMat('pcCeil', { color: 0xf7f5f0, roughness: 0.42, tile: 1, cast: false }, { key: 'pcce', noWet: true, fragPars: 'uniform vec3 uAmbCol;\n', afterEmissive: '{ vec3 nW = inverseTransformDirection(normal, viewMatrix); float dn = max(-nW.y, 0.0); totalEmissiveRadiance += diffuseColor.rgb * dn * (uSunCol * vec3(1.0, 0.82, 0.62) * 0.05 * smoothstep(0.0, 0.12, uSunDir.y) + uAmbCol * 0.22); }' });
  PC.lit.down = stdMat('pcDown', { color: 0xfff6e6, emissive: col(0xffdcae), emissiveIntensity: 0, roughness: 0.4, tile: 1, cast: false }, { key: 'pcdn', noWet: true });
  PC.lit.led = stdMat('pcLed', { color: 0x30281e, emissive: col(0xffbe72), emissiveIntensity: 0, roughness: 0.6, tile: 1, cast: false }, { key: 'pcled', noWet: true });
  PC.lit.step = stdMat('pcStepL', { color: 0x30281e, emissive: col(0xfff0d8), emissiveIntensity: 0, roughness: 0.6, tile: 1, cast: false }, { key: 'pcsl', noWet: true });
  PC.lit.dock = stdMat('pcDockL', { color: 0xd8d4c8, emissive: col(0xffd9a0), emissiveIntensity: 0, roughness: 0.4, tile: 1, cast: false }, { key: 'pcdl', noWet: true });
  TM('pcUph', 'pcLinenT', { tile: 0.32, color: 0xfbf7ee }, { key: 'pcuph', trans: 0.25 }, 0xece6d8);
  TM('pcStripe', 'pcStripeT', { tile: 0.36 }, { key: 'pcstr', trans: 0.2 }, 0x2c5a8c);
  TM('pcNavyC', 'pcLinenT', { tile: 0.3, color: 0x2a3858 }, { key: 'pcnav' }, 0x1c2a48);
  TM('pcFender', 'pcLinenT', { tile: 0.22, color: 0x1b2846 }, { key: 'pcfd' }, 0x1a2744); MATS.pcFender.roughness = 0.85;
  TM('pcMarble', 'pcMarbleT', { tile: 0.28 }, { key: 'pcmb', noWet: true }, 0xeeeae4); MATS.pcMarble.roughness = 0.35;
  TM('pcNapkin', 'pcLinenT', { tile: 0.1, color: 0xffffff }, { key: 'pcnp', trans: 0.3 }, 0xf6f4ee);
  stdMat('pcPorc', { color: 0xf8f6f1, roughness: 0.1, tile: 1 }, { key: 'pcpc', noWet: true });
  stdMat('pcBlueRim', { color: 0x1f3577, roughness: 0.12, tile: 1 }, { key: 'pcbr', noWet: true });
  stdMat('pcBottle', { color: 0x0b2213, roughness: 0.03, metalness: 0.15, envMapIntensity: 1.6, tile: 1 }, { key: 'pcbt', noWet: true, afterEmissive: 'PCDROPS' });
  stdMat('pcFoil', { color: 0xcaa452, roughness: 0.32, metalness: 1, tile: 1 }, { key: 'pcfo', noWet: true });
  const drops = PC_DROPS.replace('PCDROPL', '0.0'); MATS.pcBottle.onBeforeCompile = (ob => sh => { ob(sh); sh.fragmentShader = sh.fragmentShader.replace('PCDROPS', drops); })(MATS.pcBottle.onBeforeCompile);
  stdMat('pcBucket', { color: 0xe4e8ea, roughness: 0.22, metalness: 0.72, tile: 1 }, { key: 'pcbk', noWet: true, afterNormal: '{ vec3 nW = inverseTransformDirection(normal, viewMatrix); vec3 q = vWPos * 48.0; vec3 id = floor(q); vec3 h3 = fract(sin(vec3(dot(id, vec3(127.1, 311.7, 74.7)), dot(id, vec3(269.5, 183.3, 246.1)), dot(id, vec3(113.5, 271.9, 124.6)))) * 43758.5453); vec3 f = fract(q) - 0.5 - (h3 - 0.5) * 0.35; nW = normalize(nW + f * 0.16); normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz); }', afterEmissive: drops });
  stdMat('pcFlute', { color: 0xf4fbff, transparent: true, opacity: 0.2, roughness: 0.03, envMapIntensity: 2.0, depthWrite: false, side: THREE.DoubleSide, tile: 1, cast: false }, { key: 'pcfl', noWet: true, afterEmissive: drops });
  stdMat('pcChamp', { color: 0xf6e3a0, transparent: true, opacity: 0.42, roughness: 0.04, envMapIntensity: 1.2, depthWrite: false, tile: 1, cast: false }, { key: 'pcch', noWet: true, fragPars: GLSL_NOISE,
    afterEmissive: '{ vec2 q = vec2(atan(vWPos.x - floor(vWPos.x * 6.0) / 6.0, vWPos.z) * 30.0, vWPos.y * 900.0 - uTime * 6.0); vec2 id = floor(q); float h = h21(id); vec2 f = fract(q) - 0.5; totalEmissiveRadiance += vec3(1.0, 0.95, 0.8) * step(0.94, h) * (1.0 - smoothstep(0.05, 0.25, length(f))) * 0.5; }' });
  stdMat('pcIce', { color: 0xeef6fa, transparent: true, opacity: 0.7, roughness: 0.06, envMapIntensity: 1.5, depthWrite: false, tile: 1, cast: false }, { key: 'pcic', noWet: true });
  stdMat('pcOlive', { color: 0x6f7a2a, roughness: 0.18, tile: 1 }, { key: 'pcolv', noWet: true, trans: 0.35 }); stdMat('pcGrissini', { color: 0xd8a868, roughness: 0.7, tile: 1 }, { key: 'pcgri', noWet: true });
  stdMat('pcCheese', { color: 0xf0e2b8, roughness: 0.6, tile: 1 }, { key: 'pcchz', noWet: true, trans: 0.3 }); TM('pcNapkinS', 'pcStripeT', { tile: 0.16 }, { key: 'pcnps', trans: 0.3 }, 0xf0ece4);
  stdMat('pcCandle', { color: 0xf7f0e2, roughness: 0.6, tile: 1 }, { key: 'pccd', noWet: true, trans: 0.6 });
  stdMat('pcVase', { color: 0x274788, roughness: 0.1, tile: 1 }, { key: 'pcvs', noWet: true });
  // the salon is lit from within: its surfaces glow warm, more so as the light outside fades
  PC.lit.inOak = stdMat('pcOak', { color: 0xc49a6c, emissive: col(0x8a5a30), emissiveIntensity: 0.3, roughness: 0.45, tile: 1, cast: false }, { key: 'pcok', noWet: true });
  PC.lit.inCarpet = stdMat('pcCarpet', { color: 0xd6cab2, emissive: col(0x9a7a58), emissiveIntensity: 0.3, roughness: 1, tile: 1, cast: false }, { key: 'pccp', noWet: true });
  PC.lit.inLinen = TM('pcInLinen', 'pcLinenT', { tile: 0.4, color: 0xf1e8d8, emissive: col(0x8a6a48), emissiveIntensity: 0.3 }, { key: 'pcinl', noWet: true }, 0xe8dcc8);
  stdMat('pcHydr', { color: 0xf4f2ee, roughness: 0.85, tile: 1 }, { key: 'pchy', noWet: true, trans: 0.5 });
  PC.lit.inCeil = stdMat('pcInCeil', { color: 0xf2f0eb, emissive: col(0xb8946c), emissiveIntensity: 0.3, roughness: 0.75, tile: 1, cast: false }, { key: 'pcice', noWet: true });
  TM('pcPont', 'pcPontT', { tile: 1 }, { key: 'pcpt' }, 0x7a5238);
  stdMat('pcFloat', { color: 0x7d8184, roughness: 0.85, tile: 1 }, { key: 'pcflt', noWet: true });
  stdMat('pcRubber', { color: 0x26292c, roughness: 0.8, tile: 1 }, { key: 'pcrb', noWet: true });
  stdMat('pcPost', { color: 0x8c9092, roughness: 0.45, metalness: 0.35, tile: 1 }, { key: 'pcpo', noWet: true });
  stdMat('pcPlastic', { color: 0xe9e9e5, roughness: 0.35, tile: 1 }, { key: 'pcpl', noWet: true });
  TM('pcRope', 'pcRopeT', { tile: 1 }, { key: 'pcrp' }, 0x1c2a4c); MATS.pcRope.side = THREE.DoubleSide;
  TM('pcPlanter', 'pcGranT', { tile: 0.6 }, { key: 'pcpn' }, 0xb89a88);
  stdMat('pcSoil', { color: 0x3c2c20, roughness: 1, tile: 1 }, { key: 'pcsoil', noWet: true });
  // pictures and cut-outs
  const lab = pcImgTex('label'); stdMat('pcLabel', { map: lab, color: lab ? 0xffffff : 0xf2ead6, alphaTest: lab ? 0.4 : 0, roughness: 0.45, tile: 1 }, { key: 'pclb', noWet: true });
  const mg = pcImgTex('mag'); stdMat('pcMag', { map: mg, color: mg ? 0xffffff : 0x4a7ab0, roughness: 0.3, tile: 1 }, { key: 'pcmg', noWet: true });
  const ol = pcImgTex('olives'); stdMat('pcOlives', { map: ol, color: ol ? 0xffffff : 0x6a7a30, roughness: 0.22, tile: 1 }, { key: 'pcol', noWet: true });
  const nb = pcImgTex('nibbles'); stdMat('pcNibbles', { map: nb, color: nb ? 0xffffff : 0xd8b090, roughness: 0.5, alphaTest: nb ? 0.5 : 0, tile: 1 }, { key: 'pcnb', noWet: true, trans: 0.3 });
  const bg = pcImgTex('boug'); stdMat('pcBougS', { map: bg, color: bg ? 0xffffff : 0xc0306a, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.6, tile: 1 }, { key: 'pcbs', noWet: true, trans: 0.6 });
  const sl = pcImgTex('salon'); PC.lit.salon = stdMat('pcSalon', { map: sl, color: sl ? 0x606060 : 0x806040, emissive: col(0xffffff), emissiveMap: sl, emissiveIntensity: 0.4, roughness: 0.9, tile: 1, cast: false }, { key: 'pcsa', noWet: true });
  // sheer curtains in the open salon doors and the ensign, both lifting in the breeze
  const sway = 'uniform float uTime; uniform float uGust;\n';
  stdMat('pcCurtain', { color: 0xfbfaf5, transparent: true, opacity: 0.55, roughness: 0.9, side: THREE.DoubleSide, depthWrite: false, tile: 1, cast: false }, { key: 'pcct', noWet: true, trans: 0.8, extraUniforms: U, vertPars: sway,
    vertMain: '{ float k = clamp((3.2 - transformed.y) / 1.8, 0.0, 1.0); k *= k; float w = sin(uTime * 1.1 + transformed.x * 4.0) * 0.6 + sin(uTime * 2.3 + transformed.x * 9.0 + transformed.y * 2.0) * 0.3; transformed.z += (0.05 + 0.07 * uGust) * k * w - 0.06 * k * uGust; transformed.x += 0.02 * k * w; }' });
  { const [cv, g] = kitCv(96, 64); g.fillStyle = '#1a8a4a'; g.fillRect(0, 0, 32, 64); g.fillStyle = '#f6f4ee'; g.fillRect(32, 0, 32, 64); g.fillStyle = '#c8252e'; g.fillRect(64, 0, 32, 64);
    stdMat('pcFlag', { map: canvasTex(cv), roughness: 0.85, side: THREE.DoubleSide, tile: 1 }, { key: 'pcfg', noWet: true, trans: 0.7, extraUniforms: U, vertPars: sway + 'varying float vFl;\n',
      vertMain: '{ float k = uv.x; float w = sin(uTime * 4.5 - uv.x * 5.0) * 0.06 + sin(uTime * 7.0 - uv.x * 9.0 + uv.y * 2.0) * 0.025; transformed.x += w * k * (0.6 + 0.6 * uGust); transformed.y -= 0.05 * k * k * (1.0 - uGust); }' }); }
}

// ---------- geometry helpers ----------
// a flat polygon (points [x, z]) facing up at height y, with UVs from x / su and z / sv
function pcPolyG(pts, y, su, sv) { const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), g = new THREE.ShapeGeometry(sh); g.rotateX(-PI / 2); g.translate(0, y, 0);
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (su || 1), p.getZ(i) / (sv || 1)); return g; }
// a cushion: rounded box with UVs in metres
function pcCushG(w, h, d, r) { const g = roundBoxG(w, h, d, Math.min(r, h / 2 - 0.002, w / 2, d / 2), 3), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else uv.setXY(i, p.getX(i), p.getY(i)); }
  g.userData.metric = true; return g; }
// a tube along points (rope, rails); u runs along the length in units of rep metres (or 0..1), v around
function pcTubeG(pts, r, rad, rep, seg) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), len = c.getLength(), g = new THREE.TubeGeometry(c, seg || Math.max(8, Math.ceil(len / 0.08)), r, rad || 6, false);
  if (rep) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / rep, 0.12 + uv.getY(i) * 0.76); } return g; }
function pcLatheAt(B, pts, seg, M, x, y, z, s, ry) { B.add(latheG(pts, seg), M, mtx(x, y, z, 0, ry || 0, 0, s || 1)); }
// a quad strip following a polyline at constant width, for caprails and LED strips: pts [[x, y, z]], normal side given by up
function pcRibbonG(pts, w, h) { const pos = [], idx = []; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2, p = pts[i];
    pos.push(p[0] - nx, p[1] + h, p[2] - nz, p[0] + nx, p[1] + h, p[2] + nz, p[0] - nx, p[1], p[2] - nz, p[0] + nx, p[1], p[2] + nz); }
  for (let i = 0; i < pts.length - 1; i++) { const a = i * 4, b = a + 4; idx.push(a, b, a + 1, a + 1, b, b + 1, a + 2, a, b + 2, a, b, b + 2, a + 1, b + 1, a + 3, a + 3, b + 1, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const uv = new Float32Array(pos.length / 3 * 2); for (let i = 0; i < pos.length / 3; i++) { uv[i * 2] = pos[i * 3 + 2]; uv[i * 2 + 1] = pos[i * 3]; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.userData.metric = true; return g; }

// varnished timber along a ribbon: grain runs with the length (u across / 0.12 m, v along / 0.5 m)
function pcAlongUV(g) { const p = g.attributes.position, uv = g.attributes.uv; let L = 0; const pz = [];
  for (let i = 0; i < p.count; i += 4) { if (i) L += Math.hypot(p.getX(i) - p.getX(i - 4), p.getZ(i) - p.getZ(i - 4)); for (let k = 0; k < 4 && i + k < p.count; k++) pz[i + k] = L; }
  for (let i = 0; i < p.count; i++) uv.setXY(i, (i % 2) * 0.5 + (i % 4 > 1 ? 0.25 : 0), pz[i] / 0.5); g.userData.metric = false; return g; }
// a seat or back cushion: crowned top, rounded edges, piping round the top edge
function pcCush2(B, M, w, h, d, mat, pipe, crown) { const g = roundBoxG(w, h, d, Math.min(0.06, h / 2 - 0.004, w / 2, d / 2), 4), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv, c = crown === undefined ? 0.025 : crown;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y > 0) p.setY(i, y + c * Math.max(0, 1 - (2 * x / w) ** 2) * Math.max(0, 1 - (2 * z / d) ** 2)); }
  g.computeVertexNormals(); for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else uv.setXY(i, p.getX(i), p.getY(i)); }
  g.userData.metric = true; B.add(g, mat, M);
  if (pipe) { const r = Math.min(0.05, w / 2, d / 2), pts = pcRoundRect(-w / 2 + 0.005, -d / 2 + 0.005, w / 2 - 0.005, d / 2 - 0.005, r).map(([x, z]) => new THREE.Vector3(x, h / 2 - 0.012, z));
    B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, 0.0075, 5, true), pipe, M); } }
// a soft contact shadow on a surface (radius r, at height y)
function pcShadowAt(B, x, y, z, rx, rz, op) { const g = new THREE.PlaneGeometry(rx * 2, rz * 2); g.rotateX(-PI / 2); B.add(g, op ? PC.mShadowS : PC.mShadow, mtx(x, y + 0.002, z)); }
// ---------- a motor-yacht hull, lofted from sections: keel, chine, waterline, knuckle, sheer ----------
// o: { z0 (transom), L, hb, hbT, sh0, sh1, kd (draft), rake (stem rake at the sheer), tr (transom top) }; s = +1 starboard / -1 port
function pcHullGeo(o) {
  const N = 30, rows = [];
  for (let i = 0; i <= N; i++) { const t = i / N, b = pcHBt(o, t), sh = o.sh0 + (o.sh1 - o.sh0) * t * t, kd = -o.kd * (t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3 * 0.9), z = o.z0 + t * o.L;
    const cut = o.cut === undefined ? 99 : o.cut, sec = [[0, kd], [b * 0.86, kd * 0.32], [b * 0.985, -0.06], [b, Math.min(0.3, cut)], [b * 1.012, Math.min(sh, cut)]];
    rows.push(sec.map(([x, y]) => [x, y, z + o.rake * Math.pow(t, 3) * clamp((y - kd) / (sh - kd), 0, 1)])); }
  const pos = [], idx = [], M = rows[0].length;
  for (const s of [1, -1]) { const base = pos.length / 3; for (const r of rows) for (const p of r) pos.push(p[0] * s, p[1], p[2]);
    for (let i = 0; i < N; i++) for (let j = 0; j < M - 1; j++) { const a = base + i * M + j, b = a + M, c = b + 1, d = a + 1; if (s > 0) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); } }
  // the transom: a flat panel up to the deck (the bulwarks rise above it at the sides)
  const tb = [], r0 = rows[0], tr = o.tr; const sec0 = r0.map(p => [p[0], Math.min(p[1], tr)]); sec0[sec0.length - 1][1] = tr;
  const ct = pos.length / 3; pos.push(0, (r0[0][1] + tr) / 2, o.z0); const ring = []; for (const p of sec0) ring.push([p[0], p[1]]); for (let k = sec0.length - 1; k >= 0; k--) ring.push([-sec0[k][0], sec0[k][1]]);
  for (const [x, y] of ring) pos.push(x, y, o.z0 - 0.001); for (let k = 0; k < ring.length - 1; k++) idx.push(ct, ct + 2 + k, ct + 1 + k);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const uv = new Float32Array(pos.length / 3 * 2); for (let i = 0; i < pos.length / 3; i++) { uv[i * 2] = pos[i * 3 + 2]; uv[i * 2 + 1] = pos[i * 3 + 1]; } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.userData.metric = true; return g; }
// long dark hull windows on both sides, set on the hull's own side line
function pcHullWindows(B, o, x0, zs, y, M) { for (const s of [1, -1]) for (const z of zs) { const b = pcHB(o, z) + 0.004, db = (pcHB(o, z + 0.3) - pcHB(o, z - 0.3)) / 0.6, g = new THREE.CircleGeometry(0.5, 20); g.scale(1, 0.16, 1);
    const m = mtx(x0 + s * b, y, z, 0, s * (PI / 2 + Math.atan(db)), 0); B.add(g, MATS.pcTint, M ? M.clone().multiply(m) : m); } }
// the deck outline inside the bulwarks, as [x, z] points (starboard aft to bow, back down the port side)
function pcDeckOutline(o, inset, z1) { const pts = [], N = 26, zE = z1 || o.z0 + o.L * 0.97; for (let i = 0; i <= N; i++) { const z = o.z0 + (zE - o.z0) * i / N; pts.push([Math.max(0.02, pcHB(o, z) - inset), z]); }
  return pts.concat(pts.slice().reverse().map(([x, z]) => [-x, z])); }
// a side-profile extrusion across the boat (superstructures, window bands): prof [[z, y]], width w centred on x = 0
function pcProfG(prof, w, bev) { const sh = new THREE.Shape(prof.map(([z, y]) => new THREE.Vector2(-z, y))), b = bev === undefined ? 0.06 : bev;
  const g = new THREE.ExtrudeGeometry(sh, { depth: w - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 6 }); g.rotateY(PI / 2); g.translate(-(w - 2 * b) / 2, 0, 0); return g; }
// a plan-view extrusion (deck slabs): plan [[x, z]], from y0 up by h
function pcPlanG(plan, y0, h, bev) { const sh = new THREE.Shape(plan.map(([x, z]) => new THREE.Vector2(x, -z))), b = bev || 0;
  const g = new THREE.ExtrudeGeometry(sh, { depth: h - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 8 }); g.rotateX(-PI / 2); g.translate(0, y0 + b, 0); return g; }
function pcRoundRect(x0, z0, x1, z1, r) { const pts = []; const cs = [[x1 - r, z0 + r, -PI / 2], [x1 - r, z1 - r, 0], [x0 + r, z1 - r, PI / 2], [x0 + r, z0 + r, PI]];
  for (const [cx, cz, a0] of cs) for (let k = 0; k <= 4; k++) { const a = a0 + k / 4 * PI / 2; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return pts; }

// ---------- our yacht ----------
function buildPcYacht() {
  const B = PC.YB = new Builder(), o = PC_Y, D = PC.DECK, P = PC.PLAT, gel = MATS.pcGel, gs = MATS.pcGelS, cr = MATS.pcChrome;
  PC.yG = new THREE.Group(); PC.yG.position.set(0, 0, 15); PC.yIn = new THREE.Group(); PC.yIn.position.set(0, 0, -15); PC.yG.add(PC.yIn); scene.add(PC.yG);
  // hull, boot stripe and antifouling below it (seen through the water near the pontoon)
  B.add(pcHullGeo(o), gel); pcHullWindows(B, o, 0, [11.5, 13.6, 15.7, 17.8], 0.95);
  { const g = pcHullGeo(Object.assign({}, o, { cut: 0.2, tr: 0.2 })); B.add(g, MATS.pcNavyH, mtx(0, 0, -0.004, 0, 0, 0, 1.005, 1, 1)); }
  for (const s of [1, -1]) { const cl = []; for (let i = 0; i <= 22; i++) { const z = o.z0 + 0.05 + i / 22 * o.L * 0.93, t = (z - o.z0) / o.L; cl.push([s * (pcHB(o, z) * 1.014 + 0.008), pcSH(o, z) - 0.17, z]); } const g = pcRibbonG(cl, 0.014, 0.05); B.add(g, MATS.pcNavyH); }
  // decks: teak inside the bulwarks, planks fore and aft
  const ol = pcDeckOutline(o, 0.09); B.add(pcPolyG(ol, D, 0.42, 1.6), MATS.pcDeck);
  // bulwarks: inner faces, the varnished caprail and LED strips under it on the aft deck
  for (const s of [1, -1]) { const pts = [], inner = []; for (let i = 0; i <= 24; i++) { const z = o.z0 + i / 24 * o.L * 0.95; pts.push([s * (pcHB(o, z) * 1.006), pcSH(o, z), z]); inner.push([s * (pcHB(o, z) - 0.09), z]); }
    { const pos = [], idx = []; inner.forEach(([x, z], i) => { pos.push(x, D, z, x, pcSH(o, z) - 0.02, z); if (i) { const a = (i - 1) * 2; if (s > 0) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); B.add(g, gs); }
    B.add(pcAlongUV(pcRibbonG(pts.map(([x, y, z]) => [x - s * 0.05, y - 0.035, z]), 0.17, 0.045)), MATS.pcVarnish);
    { const rs = []; for (let i = 0; i <= 22; i++) { const z = o.z0 + 0.1 + i / 22 * o.L * 0.9, t = (z - o.z0) / o.L; rs.push([s * (pcHB(o, z) * 1.012 + 0.025), D - 0.15 + 0.75 * t * t, z]); } B.add(pcRibbonG(rs, 0.08, 0.06), cr); }
    B.add(pcAlongUV(pcRibbonG(inner.filter(([, z]) => z < 10.05).map(([x, z]) => [x - s * 0.07, D + 0.002, z]), 0.13, 0.004)), MATS.pcVarnish);
    B.add(pcRibbonG(inner.filter(([, z]) => z < 10.1).map(([x, z]) => [x + s * 0.005, pcSH(o, z) - 0.07, z]), 0.012, 0.018), PC.lit.led);
    // bulwark ends at the transom
    B.add(boxG(0.1, pcSH(o, o.z0) - D, 0.03), gs, mtx(s * (o.hbT - 0.04), (D + pcSH(o, o.z0)) / 2, o.z0 + 0.015));
    // chrome stanchions and top rail
    const rp = []; for (let z = o.z0 + 0.15; z < o.z0 + o.L * 0.93; z += 1.25) { const x = s * (pcHB(o, z) - 0.06), y0 = pcSH(o, z), y1 = Math.max(D + 1.0, y0 + 0.42); B.add(cylG(0.014, 0.014, y1 - y0, 8), cr, mtx(x, (y0 + y1) / 2, z)); rp.push([x, y1, z]); }
    { const z = o.z0 + o.L * 0.985, x = 0; rp.push([s * 0.25, Math.max(D + 1.0, pcSH(o, z) + 0.42), z - 0.15]); }
    B.add(pcTubeG(rp, 0.019, 8), cr); }
  // swim platform: teak on a gelcoat slab, rounded aft corners
  { const pl = pcRoundRect(-3.02, 2.62, 3.02, o.z0 + 0.05, 0.5); B.add(pcPlanG(pl, P - 0.26, 0.26, 0.02), gs); B.add(pcPolyG(pl.map(([x, z]) => [x * 0.985, z + (z < 3 ? 0.03 : 0)]), P + 0.002, 0.42, 1.6), MATS.pcDeck);
    // swim ladder at the port aft edge
    for (const dx of [-0.17, 0.17]) B.add(pcTubeG([[-2.0 + dx, P + 0.02, 2.95], [-2.0 + dx, P + 0.12, 2.68], [-2.0 + dx, P - 0.1, 2.55], [-2.0 + dx, -0.9, 2.52]], 0.013, 6), cr);
    for (const y of [-0.25, -0.55]) B.add(cylG(0.016, 0.016, 0.34, 6), cr, mtx(-2.0, y, 2.53, 0, 0, PI / 2)); }
  // starboard stairs down to the platform, with LED step lights
  { const x0 = 1.92, x1 = 3.0, treads = [[D - 0.237, 4.45, 4.17], [D - 0.474, 4.17, 3.89], [D - 0.711, 3.89, 3.61]];
    for (const [y, za, zb] of treads) { B.add(pcPolyG([[x0, zb], [x1, zb], [x1, za], [x0, za]], y, 0.42, 1.6), MATS.pcDeck); B.add(boxG(x1 - x0, 0.237, 0.03), gs, mtx((x0 + x1) / 2, y + 0.118 - 0.237, zb + 0.015));
      B.add(boxG(x1 - x0 - 0.04, 0.03, 0.012), gs, mtx((x0 + x1) / 2, y - 0.015, zb - 0.006)); B.add(boxG(0.06, 0.03, 0.006), PC.lit.step, mtx(x0 + 0.2, y - 0.08, zb - 0.003)); B.add(boxG(0.06, 0.03, 0.006), PC.lit.step, mtx(x1 - 0.2, y - 0.08, zb - 0.003)); }
    B.add(boxG(x1 - x0, 0.237, 0.03), gs, mtx((x0 + x1) / 2, D - 0.118, 4.45 - 0.015)); B.add(boxG(0.06, D - P, 0.84), gs, mtx(x0 - 0.03, (D + P) / 2, 4.03));
    B.add(pcTubeG([[x0 + 0.03, D + 0.95, 4.6], [x0 + 0.03, D + 0.6, 4.3], [x0 + 0.03, P + 0.95, 3.6], [x0 + 0.03, P + 0.9, 3.3]], 0.016, 8), cr);
    for (const [y, z] of [[D + 0.0, 4.4], [P + 0.4, 3.62]]) B.add(cylG(0.012, 0.012, 0.9, 6), cr, mtx(x0 + 0.03, y + 0.45, z)); }
  // the transom face below the stern rail carries the LED strip and the ensign staff
  B.add(boxG(3.6, 0.012, 0.012), PC.lit.led, mtx(-0.9, D - 0.06, o.z0 - 0.008));
  B.add(cylG(0.012, 0.014, 1.5, 6), MATS.pcChrome, mtx(-2.55, D + 0.6, o.z0 - 0.06, -0.35, 0, 0));
  { const g = new THREE.PlaneGeometry(0.48, 0.32, 8, 4); g.translate(0.24, 0, 0); B.add(g, MATS.pcFlag, mtx(-2.55, D + 1.13, o.z0 - 0.32, 0, PI / 2 + 0.25, 0)); }
  // stern rail: glass on a low gelcoat coaming, polished stanchions on flanges, a chrome rail capped with a varnished teak handrail
  { const z = o.z0 + 0.07, xs = [-2.98, -2.0, -1.0, 0, 0.95, 1.92]; B.add(boxG(4.95, 0.14, 0.16), gs, mtx(-0.53, D + 0.07, z)); B.add(pcAlongUV(pcRibbonG([[-2.98, D + 0.14, z], [1.92, D + 0.14, z]], 0.17, 0.02)), MATS.pcVarnish);
    for (let i = 0; i < xs.length; i++) { B.add(cylG(0.02, 0.02, 0.86, 10), cr, mtx(xs[i], D + 0.57, z)); B.add(cylG(0.045, 0.05, 0.02, 14), cr, mtx(xs[i], D + 0.165, z)); if (i) { B.add(boxG(xs[i] - xs[i - 1] - 0.07, 0.7, 0.014), MATS.pcGlass, mtx((xs[i] + xs[i - 1]) / 2, D + 0.52, z)); for (const yy of [0.2, 0.87]) for (const xx of [xs[i - 1] + 0.06, xs[i] - 0.06]) B.add(boxG(0.03, 0.04, 0.03), cr, mtx(xx, D + yy, z)); } }
    B.add(pcTubeG([[-3.02, D + 0.98, z + 0.45], [-2.98, D + 0.98, z + 0.03], [-1.0, D + 0.98, z], [1.92, D + 0.98, z]], 0.022, 10), cr);
    B.add(pcAlongUV(pcRibbonG([[-3.02, D + 1.0, z + 0.45], [-2.99, D + 1.0, z + 0.06], [-2.9, D + 1.0, z], [1.95, D + 1.0, z]], 0.075, 0.032)), MATS.pcVarnish); }
  // aft deck furniture, the overhang and the salon front
  pcAftDeck(B); pcOverhang(B); pcSuper(B); pcStern(B);
  B.build(PC.yIn, 'yacht');
  // collision: hull sides, stern rail, stairs wall
  colSeg(-2.98, o.z0 + 0.06, 1.92, o.z0 + 0.06); colSeg(-2.98, o.z0, -2.98, 10.0); colSeg(1.92, 3.61, 1.92, o.z0);
}
// ---------- the aft deck: an L-shaped banquette (you sit in its return, facing the stern) and a two-seat sofa opposite, round a slatted teak table ----------
function pcAftDeck(B) {
  const D = PC.DECK, U = MATS.pcUph, V = MATS.pcVarnish, NV = MATS.pcNavyC, gs = MATS.pcGelS, T = PC.table, sy = D + 0.3;
  // bases: gelcoat plinths with a varnished teak lip, a chrome kick and a warm LED under the lip
  const base = (x, z, w, d) => { B.add(boxG(w, 0.27, d), gs, mtx(x, D + 0.135, z)); B.add(boxG(w + 0.02, 0.03, d + 0.02), V, mtx(x, sy - 0.015, z)); B.add(boxG(w - 0.04, 0.025, d - 0.04), MATS.pcChrome, mtx(x, D + 0.0125, z)); };
  base(-0.95, 8.36, 4.0, 0.72); base(-2.57, 6.6, 0.72, 2.8); base(1.61, 6.15, 0.72, 1.8);
  B.add(boxG(3.96, 0.012, 0.012), PC.lit.led, mtx(-0.95, sy - 0.04, 7.995)); B.add(boxG(0.012, 0.012, 2.76), PC.lit.led, mtx(-2.205, sy - 0.04, 6.6)); B.add(boxG(0.012, 0.012, 1.76), PC.lit.led, mtx(1.245, sy - 0.04, 6.15));
  for (const x of [-2.6, -1.6, -0.6, 0.4]) pool(x, 7.75, 0.55, 0.12, 0); for (const z of [5.6, 6.6, 7.4]) pool(-2.0, z, 0.5, 0.1, 0); for (const z of [5.6, 6.6]) pool(1.05, z, 0.5, 0.1, 0);
  // backrests: a gelcoat panel capped in varnished teak behind the return and the sofa; the port side leans on the bulwark
  B.add(boxG(4.0, 0.62, 0.16), gs, mtx(-0.95, D + 0.31, 8.8)); B.add(pcAlongUV(pcRibbonG([[-2.95, D + 0.62, 8.8], [1.05, D + 0.62, 8.8]], 0.2, 0.035)), V);
  B.add(boxG(0.16, 0.62, 1.8), gs, mtx(2.05, D + 0.31, 6.15)); B.add(pcAlongUV(pcRibbonG([[2.05, D + 0.62, 5.25], [2.05, D + 0.62, 7.05]], 0.2, 0.035)), V);
  // seat cushions, piped in navy
  for (const [x, w] of [[-2.57, 0.72], [-1.6, 1.22], [-0.4, 1.18], [0.66, 0.78]]) pcCush2(B, mtx(x, sy + 0.08, 8.34), w - 0.02, 0.16, 0.7, U, NV, 0.02);
  for (const z of [5.65, 6.6, 7.53]) pcCush2(B, mtx(-2.57, sy + 0.08, z), 0.7, 0.16, 0.92, U, NV, 0.02);
  for (const z of [5.7, 6.6]) pcCush2(B, mtx(1.61, sy + 0.08, z), 0.7, 0.16, 0.88, U, NV, 0.02);
  // back cushions
  for (const [x, w] of [[-2.25, 1.1], [-1.1, 1.15], [0.05, 1.15]]) pcCush2(B, mtx(x, D + 0.66, 8.62, 0.2, 0, 0), w - 0.03, 0.46, 0.2, U, NV, 0.03);
  for (const z of [5.55, 6.5, 7.45]) pcCush2(B, mtx(-2.84, D + 0.66, z, 0, 0, 0.18), 0.2, 0.46, 0.92, U, NV, 0.03);
  for (const z of [5.7, 6.6]) pcCush2(B, mtx(1.88, D + 0.66, z, 0, 0, -0.2), 0.2, 0.46, 0.88, U, NV, 0.03);
  // scatter cushions: blue-and-cream stripes, navy, plain cream
  const sc = [[-2.55, 8.42, PI - 0.7, MATS.pcStripe], [-1.85, 8.47, PI - 0.08, NV], [0.55, 8.47, PI + 0.12, MATS.pcStripe], [-2.7, 5.35, PI / 2 - 0.15, MATS.pcStripe], [-2.72, 7.6, PI / 2 + 0.25, U], [1.78, 5.45, -PI / 2 + 0.15, NV], [1.78, 6.9, -PI / 2 - 0.2, MATS.pcStripe]];
  for (const [x, z, ry, m] of sc) pcCush2(B, mtx(x, sy + 0.36, z, 0, ry, 0).multiply(mtx(0, 0, 0, -0.25, 0, 0)), 0.44, 0.44, 0.13, m, null, 0.03);
  aoBlob(-0.95, 8.4, 2.1, 0.5, 0.5); aoBlob(-2.57, 6.6, 0.5, 1.5, 0.5); aoBlob(1.61, 6.15, 0.5, 1.0, 0.5); colRect(-0.95, 8.62, 2.0, 0.22); colRect(-2.57, 6.6, 0.4, 1.4); colRect(1.61, 6.15, 0.4, 0.9);
  // the table: a slatted teak top with a thick rounded varnished edge, an apron, twin stainless pedestals
  { const [x, z] = T, top = D + 0.64, tw = 1.5, td = 0.84, r = 0.13; PC.top = top + 0.02;
    B.add(pcPolyG(pcRoundRect(x - tw / 2 + 0.04, z - td / 2 + 0.04, x + tw / 2 - 0.04, z + td / 2 - 0.04, r - 0.04), top + 0.02, 0.42, 1.6), MATS.pcDeck); B.add(boxG(tw - 0.1, 0.02, td - 0.1), V, mtx(x, top + 0.008, z));
    const sh = new THREE.Shape(pcRoundRect(-tw / 2, -td / 2, tw / 2, td / 2, r).map(([a, b]) => new THREE.Vector2(a, b))); sh.holes.push(new THREE.Path(pcRoundRect(-tw / 2 + 0.045, -td / 2 + 0.045, tw / 2 - 0.045, td / 2 - 0.045, r - 0.04).map(([a, b]) => new THREE.Vector2(a, b))));
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 3, curveSegments: 6 }); eg.rotateX(-PI / 2); eg.userData.metric = true; B.add(eg, V, mtx(x, top - 0.012, z));
    B.add(boxG(tw - 0.3, 0.09, td - 0.3), V, mtx(x, top - 0.06, z)); B.add(cylG(0.06, 0.07, 0.56, 20), MATS.pcBronze, mtx(x, D + 0.3, z)); B.add(pcPlanG(pcRoundRect(x - 0.32, z - 0.2, x + 0.32, z + 0.2, 0.1), D, 0.03, 0.01), MATS.pcBronze);
    aoBlob(x, z, 0.85, 0.5, 0.45); colRect(x, z, tw / 2, td / 2); }
  // chrome capstans at the aft quarters, each with a coil of navy line
  for (const [x, z] of [[-2.55, 4.85], [1.5, 4.85]]) { pcLatheAt(B, [[0, 0], [0.14, 0], [0.14, 0.03], [0.095, 0.06], [0.085, 0.2], [0.105, 0.24], [0.105, 0.27], [0, 0.29]], 24, MATS.pcChrome, x, D, z); pcCoil(B, x + (x < 0 ? 0.36 : -0.36), D, z + 0.08, 0.17, 5, 0.016); colCirc(x, z, 0.22); pcShadowAt(B, x, D, z, 0.24, 0.24); }
}
// a flat coil of rope lying on a deck
function pcCoil(B, x, y, z, r, turns, rr) { const pts = []; for (let k = 0; k <= turns * 20; k++) { const a = k / 20 * TAU, rad = r * (1 - 0.32 * k / (turns * 20)); pts.push([x + Math.cos(a) * rad, y + rr + 0.003 * Math.sin(a * 3), z + Math.sin(a) * rad]); }
  B.add(pcTubeG(pts, rr, 6, 0.1), MATS.pcRope); }
// ---------- the upper-deck overhang above the aft deck: white ceiling with downlights, slim stainless posts ----------
function pcOverhang(B) {
  const D = PC.DECK, y0 = 3.55, side = [9, 14, 18.5, 21.5, 22.7].map(z => [Math.min(3.0, pcHB(PC_Y, z) - 0.1 - (z > 22 ? 0.5 : 0)), z]);
  const plan = [[-2.95, 7.75], [-2.75, 7.45], [-1.5, 7.3], [0, 7.25], [1.5, 7.3], [2.75, 7.45], [2.95, 7.75]].concat(side, side.slice().reverse().map(([x, z]) => [-x, z]));
  B.add(pcPlanG(plan, y0 - 0.04, 0.3, 0.08), MATS.pcGelS); B.add(pcPolyG(plan.map(([x, z]) => [x * 0.975, z + 0.05]), 0, 1, 1), MATS.pcCeil, mtx(0, y0 - 0.045, 0, 0, 0, PI));
  // a coffer outlined by a soffit ring with a warm LED cove, downlights in chrome trims, a strip of light under the aft lip
  const cx0 = -2.25, cx1 = 2.25, cz0 = 7.95, cz1 = 9.7, yc = y0 - 0.05;
  for (const [x, z, w, d] of [[0, cz0, cx1 - cx0 + 0.14, 0.14], [0, cz1, cx1 - cx0 + 0.14, 0.14], [cx0, (cz0 + cz1) / 2, 0.14, cz1 - cz0], [cx1, (cz0 + cz1) / 2, 0.14, cz1 - cz0]]) { B.add(boxG(w, 0.07, d), MATS.pcCeil, mtx(x, yc - 0.035, z)); }
  for (const [x, z, w, d] of [[0, cz0 + 0.075, cx1 - cx0 - 0.02, 0.012], [0, cz1 - 0.075, cx1 - cx0 - 0.02, 0.012], [cx0 + 0.075, (cz0 + cz1) / 2, 0.012, cz1 - cz0 - 0.02], [cx1 - 0.075, (cz0 + cz1) / 2, 0.012, cz1 - cz0 - 0.02]]) B.add(boxG(w, 0.012, d), PC.lit.led, mtx(x, yc - 0.012, z));
  for (const [x, z] of [[-1.4, 8.4], [0, 8.4], [1.4, 8.4], [-1.4, 9.3], [0, 9.3], [1.4, 9.3], [-2.2, 7.7], [-0.6, 7.6], [1.0, 7.6], [2.3, 7.7]]) { B.add(cylG(0.042, 0.042, 0.01, 18), PC.lit.down, mtx(x, yc - 0.006, z)); B.add(new THREE.TorusGeometry(0.052, 0.009, 6, 20), MATS.pcChrome, mtx(x, yc - 0.004, z, PI / 2, 0, 0)); pool(x, z, 0.85, 0.06, 0); }
  B.add(pcRibbonG([[-2.95, y0 - 0.2, 7.71], [-2.75, y0 - 0.2, 7.41], [-1.5, y0 - 0.2, 7.26], [0, y0 - 0.2, 7.21], [1.5, y0 - 0.2, 7.26], [2.75, y0 - 0.2, 7.41], [2.95, y0 - 0.2, 7.71]], 0.012, 0.03), MATS.pcChrome);
  PL.pcCeilA = [-1.2, y0 - 0.3, 8.4]; PL.pcCeilB = [1.2, y0 - 0.3, 8.0];
  for (const x of [-2.66, 2.66]) { B.add(cylG(0.055, 0.055, y0 - D - 0.05, 20), MATS.pcChrome, mtx(x, (y0 + D) / 2 - 0.03, 7.7)); B.add(cylG(0.09, 0.09, 0.02, 20), MATS.pcChrome, mtx(x, D + 0.01, 7.7)); colCirc(x, 7.7, 0.09); }
  cover(-3, 7.25, 3, 10.2, () => y0, 1.6);
  // flybridge above: glass-and-chrome rail round the overhang edge, a helm station, the hardtop with radar domes and a mast
  const y1 = y0 + 0.26, rp = [[-2.88, y1 + 0.95, 10.0], [-2.85, y1 + 0.95, 7.8], [-2.6, y1 + 0.95, 7.52], [0, y1 + 0.95, 7.33], [2.6, y1 + 0.95, 7.52], [2.85, y1 + 0.95, 7.8], [2.88, y1 + 0.95, 10.0]];
  B.add(pcTubeG(rp, 0.02, 8), MATS.pcChrome); for (let i = 0; i < rp.length - 1; i++) { const [ax, , az] = rp[i], [bx, , bz] = rp[i + 1], l = Math.hypot(bx - ax, bz - az);
    B.add(boxG(l - 0.05, 0.8, 0.012), MATS.pcGlass, mtx((ax + bx) / 2, y1 + 0.5, (az + bz) / 2, 0, Math.atan2(-(bz - az), bx - ax), 0)); B.add(cylG(0.016, 0.016, 0.95, 8), MATS.pcChrome, mtx(ax, y1 + 0.47, az)); }
  B.add(pcProfG([[17.5, y1], [21.6, y1], [20.6, y1 + 1.05], [17.5, y1 + 1.0]], 4.6), MATS.pcGelS); B.add(pcProfG([[19.2, y1 + 0.98], [20.65, y1 + 1.0], [20.0, y1 + 1.55], [19.2, y1 + 1.5]], 3.8, 0.03), MATS.pcTint);
  B.add(pcProfG([[10.4, y1 + 0.5], [13.0, y1 + 0.5], [13.0, y1 + 0.95], [10.4, y1 + 0.95]], 3.4), MATS.pcUph);
  const yH = 6.05; B.add(pcPlanG(pcRoundRect(-2.4, 11.2, 2.4, 19.6, 0.9), yH, 0.16, 0.05), MATS.pcGelS);
  for (const s of [-1, 1]) { B.add(pcProfG([[11.6, y1], [12.4, y1], [12.1, yH], [11.4, yH]], 0.22, 0.04), MATS.pcGelS, mtx(s * 2.15, 0, 0)); B.add(pcProfG([[19.0, y1 + 1.0], [19.6, y1 + 1.0], [19.4, yH], [18.9, yH]], 0.16, 0.03), MATS.pcGelS, mtx(s * 1.85, 0, 0)); }
  for (const [x, z, r] of [[-0.8, 15.6, 0.42], [0.85, 16.4, 0.36]]) { B.add(cylG(0.12, 0.16, 0.35, 12), MATS.pcGelS, mtx(x, yH + 0.33, z)); B.add(ellG(r, r * 0.9, r, 18, 12), MATS.pcGelS, mtx(x, yH + 0.5 + r * 0.8, z)); }
  B.add(cylG(0.035, 0.05, 1.5, 8), MATS.pcGelS, mtx(0, yH + 0.9, 14.2, -0.25, 0, 0)); B.add(cylG(0.012, 0.012, 1.1, 6), MATS.pcSteel, mtx(0.5, yH + 0.75, 13.5));
}
// ---------- the salon: sides with dark glass, the open aft doors with sheer curtains, a lit interior beyond; the deckhouse forward ----------
function pcSuper(B) {
  const D = PC.DECK, y0 = 3.55, gs = MATS.pcGelS, zA = 10.0, zB = 16.0;
  for (const s of [-1, 1]) { B.add(boxG(0.1, y0 - D, zB - zA), gs, mtx(s * 2.2, (y0 + D) / 2, (zA + zB) / 2)); B.add(boxG(0.012, 1.25, zB - zA - 0.6), MATS.pcTint, mtx(s * 2.256, D + 1.38, (zA + zB) / 2 + 0.1)); }
  // aft bulkhead: a gelcoat header, dark bronze-framed glazing either side, the sliding doors stacked open behind the fixed panes
  const hd = y0 - 0.34; B.add(boxG(4.5, 0.36, 0.16), gs, mtx(0, y0 - 0.18, zA));
  for (const s of [-1, 1]) { B.add(boxG(0.66, hd - D, 0.012), MATS.pcGlass, mtx(s * 1.86, (hd + D) / 2, zA - 0.02)); B.add(boxG(0.62, hd - D - 0.1, 0.012), MATS.pcGlass, mtx(s * 1.82, (hd + D) / 2, zA + 0.07));
    for (const x of [1.52, 2.2]) B.add(boxG(0.05, hd - D, 0.07), MATS.pcBronze, mtx(s * x, (hd + D) / 2, zA)); B.add(boxG(0.05, hd - D, 0.05), MATS.pcBronze, mtx(s * 1.53, (hd + D) / 2, zA + 0.07)); B.add(boxG(0.03, 0.3, 0.04), MATS.pcSteel, mtx(s * 1.6, D + 1.05, zA + 0.1)); }
  B.add(boxG(4.42, 0.05, 0.1), MATS.pcBronze, mtx(0, hd + 0.02, zA)); B.add(boxG(3.0, 0.02, 0.16), MATS.pcSteel, mtx(0, D + 0.01, zA));
  // sheer curtains gathered at either side of the opening
  for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(0.5, hd - D - 0.06, 10, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 40) * 0.025); B.add(g, MATS.pcCurtain, mtx(s * 1.24, (hd + D) / 2 - 0.02, zA + 0.24)); }
  B.add(cylG(0.01, 0.01, 3.0, 6), MATS.pcSteel, mtx(0, hd - 0.04, zA + 0.24, 0, 0, PI / 2));
  // the salon: pale oak floor and a rug, teak wainscot under cream panels, a white ceiling with a warm cove, a long sofa, armchairs, lamps and a seascape
  const iy = hd + 0.05, W2 = 2.12; { const g = pcPolyG([[-W2, zA + 0.08], [W2, zA + 0.08], [W2, zB], [-W2, zB]], D + 0.004, 1, 1), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.2, p.getZ(i) / 1.2); B.add(g, MATS.pcPlank); }
  { const [cv, gx] = kitCv(256, 160); gx.fillStyle = '#efe6d6'; gx.fillRect(0, 0, 256, 160); gx.strokeStyle = '#25365e'; gx.lineWidth = 7; gx.strokeRect(12, 12, 232, 136); gx.lineWidth = 2; gx.strokeRect(24, 24, 208, 112);
    const m = stdMat('pcRug', { map: canvasTex(cv), roughness: 1, tile: 1, cast: false }, { key: 'pcrug', noWet: true }); const g = new THREE.PlaneGeometry(2.6, 1.8); g.rotateX(-PI / 2); B.add(g, m, mtx(-0.55, D + 0.01, 13.4)); }
  for (const s of [-1, 1]) { const g1 = new THREE.PlaneGeometry(zB - zA, 0.9), g2 = new THREE.PlaneGeometry(zB - zA, iy - D - 0.9); B.add(g1, MATS.pcVarnish, mtx(s * (W2 + 0.01), D + 0.45, (zA + zB) / 2, 0, -s * PI / 2, 0)); B.add(g2, MATS.pcInLinen, mtx(s * (W2 + 0.01), (iy + D + 0.9) / 2, (zA + zB) / 2, 0, -s * PI / 2, 0));
    for (let z = zA + 0.8; z < zB; z += 1.1) B.add(boxG(0.03, iy - D - 0.9, 0.05), MATS.pcVarnish, mtx(s * W2, (iy + D + 0.9) / 2, z)); B.add(boxG(0.04, 0.05, zB - zA), MATS.pcVarnish, mtx(s * W2, D + 0.92, (zA + zB) / 2)); }
  { const g = new THREE.PlaneGeometry(2 * W2, zB - zA); B.add(g, MATS.pcInCeil, mtx(0, iy, (zA + zB) / 2, PI / 2, 0, 0)); for (const x of [-1.1, 0, 1.1]) for (const z of [11.2, 13.0, 14.8]) B.add(cylG(0.04, 0.04, 0.01, 12), PC.lit.down, mtx(x, iy - 0.004, z));
    for (const s of [-1, 1]) B.add(boxG(0.012, 0.012, zB - zA - 0.2), PC.lit.led, mtx(s * (W2 - 0.12), iy - 0.012, (zA + zB) / 2)); }
  { const g = new THREE.PlaneGeometry(2 * W2, iy - D); B.add(g, MATS.pcVarnish, mtx(0, (iy + D) / 2, zB - 0.01, 0, PI, 0)); const im = pcImgTex('mag'); if (im) { const m = stdMat('pcArt', { map: im, roughness: 0.5, tile: 1, cast: false }, { key: 'pcart', noWet: true }); const a = pcCropPlane(1.25, 0.9, 0.04, 0.96, 0.02, 0.8); B.add(a, m, mtx(0.3, D + 1.55, zB - 0.04, 0, PI, 0)); B.add(boxG(1.37, 1.02, 0.03), MATS.pcBronze, mtx(0.3, D + 1.55, zB - 0.025)); } }
  // long sofa down the port side and across the back, piped cushions
  B.add(boxG(0.78, 0.28, 4.1), MATS.pcInLinen, mtx(-1.72, D + 0.14, 13.0)); B.add(boxG(2.6, 0.28, 0.78), MATS.pcInLinen, mtx(-0.82, D + 0.14, 15.55));
  for (const z of [11.5, 12.5, 13.5, 14.5]) pcCush2(B, mtx(-1.72, D + 0.36, z), 0.76, 0.16, 0.98, MATS.pcUph, MATS.pcNavyC, 0.02); for (const x of [-1.1, -0.1]) pcCush2(B, mtx(x, D + 0.36, 15.55), 0.98, 0.16, 0.76, MATS.pcUph, MATS.pcNavyC, 0.02);
  for (const z of [11.5, 12.5, 13.5, 14.5]) pcCush2(B, mtx(-2.0, D + 0.7, z, 0, 0, 0.15), 0.2, 0.48, 0.96, MATS.pcUph, null, 0.02); for (const x of [-1.1, -0.1]) pcCush2(B, mtx(x, D + 0.7, 15.85, 0.15, 0, 0), 0.96, 0.48, 0.2, MATS.pcUph, null, 0.02);
  for (const [x, z, ry, m] of [[-1.8, 11.1, PI / 2, MATS.pcStripe], [-1.8, 14.1, PI / 2 + 0.2, MATS.pcNavyC], [-0.5, 15.7, PI, MATS.pcStripe]]) pcCush2(B, mtx(x, D + 0.66, z, 0, ry, 0).multiply(mtx(0, 0, 0, -0.25, 0, 0)), 0.44, 0.44, 0.13, m, null, 0.03);
  // coffee table with books and white hydrangeas; two armchairs opposite; side tables with glowing lamps
  B.add(boxG(1.1, 0.36, 0.7), MATS.pcVarnish, mtx(-0.55, D + 0.18, 13.4)); B.add(boxG(1.12, 0.02, 0.72), MATS.pcGlass, mtx(-0.55, D + 0.37, 13.4));
  B.add(boxG(0.3, 0.04, 0.22), MATS.pcNavyC, mtx(-0.75, D + 0.4, 13.4)); B.add(boxG(0.27, 0.03, 0.2), MATS.pcPorc, mtx(-0.75, D + 0.435, 13.4, 0, 0.2, 0));
  { const x = -0.3, z = 13.35; pcLatheAt(B, [[0, 0], [0.06, 0], [0.07, 0.08], [0.05, 0.14], [0, 0.14]], 20, MATS.pcPorc, x, D + 0.38, z); for (let k = 0; k < 9; k++) { const a = k * 2.4, r = 0.06 * Math.sqrt(k / 9); B.add(ellG(0.07, 0.06, 0.07, 10, 8), MATS.pcHydr, mtx(x + Math.cos(a) * r, D + 0.6 + (k % 3) * 0.02, z + Math.sin(a) * r)); } }
  for (const z of [12.2, 14.4]) { const M0 = mtx(1.4, D, z, 0, -PI / 2, 0), BK = { add: (g, m, M) => B.add(g, m, M0.clone().multiply(M || new THREE.Matrix4())) };
    BK.add(boxG(0.82, 0.3, 0.8), MATS.pcInLinen, mtx(0, 0.15, 0)); pcCush2(BK, mtx(0, 0.38, 0.03), 0.64, 0.16, 0.7, MATS.pcUph, MATS.pcNavyC, 0.02);
    pcCush2(BK, mtx(0, 0.62, -0.32, -0.15, 0, 0), 0.78, 0.46, 0.18, MATS.pcUph, null, 0.02); for (const sx of [-1, 1]) pcCush2(BK, mtx(sx * 0.36, 0.5, 0), 0.12, 0.26, 0.74, MATS.pcUph, null, 0.02); }
  for (const [x, z] of [[-1.72, 10.65], [1.5, 15.45]]) { B.add(cylG(0.24, 0.24, 0.55, 20), MATS.pcVarnish, mtx(x, D + 0.275, z)); pcLatheAt(B, [[0, 0], [0.07, 0], [0.09, 0.12], [0.06, 0.26], [0.02, 0.3], [0, 0.3]], 20, MATS.pcPorc, x, D + 0.55, z);
    B.add(latheG([[0.13, 0], [0.19, 0], [0.19, 0.002], [0.12, 0.24], [0.115, 0.24]], 24), PC.lit.shade, mtx(x, D + 0.8, z)); halo(x, D + 0.95, z, 0.35, [1, 0.78, 0.5], 1); }
  B.add(boxG(4.4, y0 - D, 0.1), gs, mtx(0, (y0 + D) / 2, zB + 0.06));
  // forward deckhouse with its raked windscreen, a window band down each side; foredeck sunpad and bow rail
  B.add(pcProfG([[zB, D], [23.4, D], [23.4, 2.2], [21.4, y0 + 0.02], [zB, y0 + 0.02]], 4.4), gs);
  B.add(pcProfG([[zB + 0.3, D + 0.85], [21.6, D + 0.85], [23.0, 2.35], [21.4, y0 - 0.12], [zB + 0.3, y0 - 0.12]], 4.44, 0.02), MATS.pcTint);
  B.add(pcCushG(2.6, 0.14, 2.2, 0.06), MATS.pcUph, mtx(0, D + 0.42, 25.6)); B.add(boxG(2.7, 0.35, 2.3), gs, mtx(0, D + 0.17, 25.6));
}
// ---------- the stern: fenders on the starboard side, cleats on the caprail ----------
function pcStern(B) {
  const o = PC_Y;
  for (const [z, y] of [[6.2, 0.62], [9.6, 0.66], [13.2, 0.7]]) { const x = pcHB(o, z) + 0.17; B.add(pcCushG(0.24, 0.62, 0.24, 0.11), MATS.pcFender, mtx(x, y, z)); B.add(cylG(0.03, 0.03, 0.05, 8), MATS.pcPlastic, mtx(x, y + 0.33, z));
    B.add(pcTubeG([[x, y + 0.35, z], [x - 0.05, (y + pcSH(o, z)) / 2 + 0.2, z], [pcHB(o, z) - 0.02, pcSH(o, z) + 0.02, z]], 0.006, 4), MATS.pcPlastic); }
  for (const z of [5.0, 12.5, 20.0]) { const x = pcHB(o, z) - 0.03, y = pcSH(o, z) + 0.01; B.add(boxG(0.05, 0.04, 0.28), MATS.pcChrome, mtx(x, y + 0.04, z)); B.add(boxG(0.04, 0.05, 0.06), MATS.pcChrome, mtx(x, y + 0.02, z)); }
}
// ---------- the table: champagne on ice, two flutes, olives, nibbles, a lantern, a magazine, bougainvillea ----------
// a round photo as a low relief: the food stands up from the plate by how far it is from the plate's white
function pcReliefG(im, r, hMax, crop, rimH) { const N = 48, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); let d = null;
  if (im) { g.drawImage(im, 0, 0, N, N); d = g.getImageData(0, 0, N, N).data; }
  const H = (u, v) => { if (!d) return 0; const px = clamp(Math.round(u * (N - 1)), 0, N - 1), py = clamp(Math.round((1 - v) * (N - 1)), 0, N - 1), k = (py * N + px) * 4, R = d[k] / 255, G = d[k + 1] / 255, B = d[k + 2] / 255, mx = Math.max(R, G, B), mn = Math.min(R, G, B);
    return clamp((1 - mn) * 1.25 + (mx - mn) * 0.6 - 0.22, 0, 1); };
  const geo = new THREE.RingGeometry(0.0005, r, 64, 18), p = geo.attributes.position, uv = geo.attributes.uv, c = crop || 1;
  for (let i = 0; i < p.count; i++) { const u = 0.5 + (uv.getX(i) - 0.5) * c, v = 0.5 + (uv.getY(i) - 0.5) * c, rho = Math.hypot(p.getX(i), p.getY(i)) / r; uv.setXY(i, u, v);
    const food = rho < 0.86 ? H(u, v) * (1 - sstep(0.7, 0.86, rho)) : 0; p.setZ(i, food * hMax + (rimH || 0) * sstep(0.8, 0.97, rho)); }
  geo.rotateX(-PI / 2); geo.computeVertexNormals(); return geo; }
function buildPcTable() {
  const B = PC.YB2 = new Builder(), [tx, tz] = PC.table, ty = PC.top, at = (dx, dz) => [tx + dx, tz + dz], sh = (x, z, r, rz) => pcShadowAt(B, x, ty, z, r, rz || r);
  // ice bucket, the bottle tilted in it, label towards the seat
  { const [x, z] = at(0.24, -0.14); pcLatheAt(B, [[0, 0], [0.084, 0], [0.088, 0.012], [0.108, 0.2], [0.112, 0.213], [0.106, 0.217], [0.1, 0.205], [0.08, 0.025], [0, 0.025]], 40, MATS.pcBucket, x, ty, z);
    for (const s of [-1, 1]) B.add(new THREE.TorusGeometry(0.026, 0.004, 6, 16), MATS.pcBucket, mtx(x + s * 0.112, ty + 0.17, z, 0, PI / 2, 0));
    for (let k = 0; k < 11; k++) { const a = k / 11 * TAU + 0.4, r = 0.055 + (k % 3) * 0.014; B.add(roundBoxG(0.034, 0.03, 0.034, 0.007, 1), MATS.pcIce, mtx(x + Math.cos(a) * r, ty + 0.19 + (k % 2) * 0.012, z + Math.sin(a) * r, k, k * 0.7, k * 1.3)); }
    const bm = mtx(x - 0.01, ty + 0.03, z + 0.005, 0.16, 0.25, -0.12);
    B.add(latheG([[0, 0], [0.044, 0], [0.046, 0.012], [0.046, 0.19], [0.041, 0.228], [0.024, 0.266], [0.0165, 0.288], [0.0165, 0.302], [0.018, 0.306], [0, 0.306]], 28), MATS.pcBottle, bm);
    B.add(latheG([[0.0185, 0.248], [0.0175, 0.31], [0.0, 0.312]], 20), MATS.pcFoil, bm); B.add(latheG([[0.026, 0.236], [0.0255, 0.258], [0.0215, 0.27], [0.0195, 0.268]], 20), MATS.pcFoil, bm);
    { const g = new THREE.CylinderGeometry(0.0468, 0.0468, 0.088, 24, 1, true, -1.05, 2.1); B.add(g, MATS.pcLabel, bm.clone().multiply(mtx(0, 0.105, 0, 0, PI / 2 - 0.25, 0))); }
    PC.bucket = [x, ty, z]; sh(x, z, 0.15); }
  // flutes on marble coasters
  const flute = [[0, 0], [0.033, 0], [0.033, 0.003], [0.008, 0.008], [0.0042, 0.014], [0.0038, 0.09], [0.008, 0.098], [0.019, 0.12], [0.026, 0.17], [0.0285, 0.215], [0.0285, 0.245]];
  const liq = [[0, 0.1], [0.007, 0.1], [0.018, 0.12], [0.0245, 0.165], [0.0255, 0.19], [0, 0.19]];
  for (const [dx, dz] of [[-0.3, 0.2], [0.5, 0.12]]) { const [x, z] = at(dx, dz); B.add(cylG(0.05, 0.05, 0.008, 32), MATS.pcMarble, mtx(x, ty + 0.004, z)); pcLatheAt(B, flute, 28, MATS.pcFlute, x, ty + 0.008, z); pcLatheAt(B, liq, 24, MATS.pcChamp, x, ty + 0.008, z); sh(x, z, 0.07); }
  PC.flute = at(-0.3, 0.2);
  // olives: glossy green, heaped in a small white bowl with a blue rim
  { const [x, z] = at(-0.06, 0.06); pcLatheAt(B, [[0, 0], [0.04, 0], [0.042, 0.004], [0.062, 0.036], [0.066, 0.042], [0.062, 0.043], [0.058, 0.038], [0.04, 0.012], [0, 0.012]], 40, MATS.pcPorc, x, ty, z);
    B.add(new THREE.TorusGeometry(0.064, 0.0025, 6, 40), MATS.pcBlueRim, mtx(x, ty + 0.0425, z, PI / 2, 0, 0));
    for (let k = 0; k < 15; k++) { const a = k * 2.39996, r = 0.043 * Math.sqrt((k + 0.5) / 15), y = ty + 0.022 + (1 - r / 0.043) * 0.022 + (k > 10 ? 0.012 : 0); B.add(ellG(0.0105, 0.0085, 0.0135, 10, 8), MATS.pcOlive, mtx(x + Math.cos(a) * r, y, z + Math.sin(a) * r, rnd(-0.4, 0.4), a + rnd(-0.6, 0.6), rnd(-0.3, 0.3))); }
    sh(x, z, 0.09); }
  // the plate: prosciutto, pecorino and pane carasau in low relief, with 3D grissini and cubes of cheese on top
  { const [x, z] = at(0.16, 0.2); pcLatheAt(B, [[0, 0], [0.07, 0], [0.075, 0.004], [0.128, 0.012], [0.134, 0.016], [0.0, 0.012]], 48, MATS.pcPorc, x, ty, z); B.add(pcReliefG(PH_IMG.nibbles, 0.134, 0.02, 1, 0.004), MATS.pcNibbles, mtx(x, ty + 0.012, z, 0, -0.4, 0));
    for (let k = 0; k < 4; k++) B.add(cylG(0.0045, 0.0045, 0.2, 6), MATS.pcGrissini, mtx(x + 0.02 + k * 0.012, ty + 0.03 + k * 0.004, z - 0.03 + k * 0.01, PI / 2, 0.9 + k * 0.08, 0));
    for (let k = 0; k < 4; k++) B.add(roundBoxG(0.022, 0.018, 0.022, 0.003, 1), MATS.pcCheese, mtx(x - 0.05 + (k % 2) * 0.026, ty + 0.035, z + 0.04 + Math.floor(k / 2) * 0.024, 0, k * 0.4, 0));
    sh(x, z, 0.17); }
  // a folded napkin in blue-and-cream stripes
  { const [x, z] = at(-0.56, 0.22); pcCush2(B, mtx(x, ty + 0.008, z, 0, 0.35, 0), 0.13, 0.016, 0.22, MATS.pcNapkinS, null, 0.003); sh(x, z, 0.14, 0.16); }
  // a hurricane lantern: candle in a glass cylinder on a brushed steel base with a top ring
  { const [x, z] = at(-0.08, -0.22); B.add(cylG(0.066, 0.07, 0.016, 28), MATS.pcSteel, mtx(x, ty + 0.008, z)); B.add(cylG(0.03, 0.03, 0.075, 20), MATS.pcCandle, mtx(x, ty + 0.054, z));
    B.add(cylG(0.056, 0.056, 0.17, 32, true), MATS.pcFlute, mtx(x, ty + 0.1, z)); B.add(new THREE.TorusGeometry(0.057, 0.004, 6, 28), MATS.pcSteel, mtx(x, ty + 0.186, z, PI / 2, 0, 0)); { const g = new THREE.SphereGeometry(0.0065, 8, 6); g.scale(1, 2.3, 1); B.add(g, MATS.flame, mtx(x, ty + 0.106, z)); }
    halo(x, ty + 0.11, z, 0.14, [1, 0.72, 0.4], 1); PL.pcLantern = [x, ty + 0.2, z]; pool(x, z, 0.6, 0.05, 1); hitBox('Lantern', x, ty + 0.1, z, 0.16, 0.22, 0.16, 'lanterns'); sh(x, z, 0.1); }
  // magazine, glossy cover up
  { const [x, z] = at(0.52, -0.2), m = mtx(x, ty + 0.004, z, 0, 0.28, 0); B.add(boxG(0.21, 0.006, 0.275), MATS.pcPorc, m); const g = new THREE.PlaneGeometry(0.21, 0.275); g.rotateX(-PI / 2); B.add(g, MATS.pcMag, m.clone().multiply(mtx(0, 0.0032, 0))); sh(x, z, 0.17, 0.19); }
  // bougainvillea in a blue glazed vase
  { const [x, z] = at(-0.5, -0.2); pcLatheAt(B, [[0, 0], [0.035, 0], [0.05, 0.04], [0.048, 0.1], [0.026, 0.145], [0.022, 0.16], [0.026, 0.165], [0, 0.165]], 28, MATS.pcVase, x, ty, z);
    for (let k = 0; k < 7; k++) { const g = new THREE.PlaneGeometry(0.24, 0.24); g.translate(0, 0.11, 0); B.add(g, MATS.pcBougS, mtx(x, ty + 0.13, z, -0.12 - 0.18 * (k % 3) / 2, k / 7 * PI, (k - 3) * 0.16)); } sh(x, z, 0.08); }
  const g = new THREE.Group(); PC.yIn.add(g); B.build(g, 'table'); PC.tabG = g;
  hitBox('Champagne', PC.bucket[0], ty + 0.15, PC.bucket[2], 0.25, 0.32, 0.25, 'pcPour');
}
// ---------- the finger pontoon on the starboard side ----------
function buildPcPontoon() {
  const P = PC.PONT, x0 = 3.48, x1 = 5.28, z0 = -2.6, z1 = 31;
  { const g = pcPolyG([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], P, 1, 1), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / (x1 - x0), p.getZ(i) / 0.75); SB.add(g, MATS.pcPont); }
  SB.add(boxG(x1 - x0, 0.9, z1 - z0), MATS.pcFloat, mtx((x0 + x1) / 2, P - 0.5, (z0 + z1) / 2)); for (const x of [x0, x1]) SB.add(boxG(0.08, 0.14, z1 - z0), MATS.pcRubber, mtx(x, P - 0.09, (z0 + z1) / 2)); SB.add(boxG(x1 - x0, 0.14, 0.08), MATS.pcRubber, mtx((x0 + x1) / 2, P - 0.09, z0));
  // the main walkway pontoon the fingers come off, out of reach
  SB.add(boxG(60, 0.9, 3), MATS.pcFloat, mtx(0, P - 0.5, 32.6)); { const g = pcPolyG([[-30, 31.1], [30, 31.1], [30, 34.1], [-30, 34.1]], P, 1, 1), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getZ(i) - 31.1) / 3, p.getX(i) / 0.75); SB.add(g, MATS.pcPont); }
  // cleats on the yacht side
  PC.cleats = []; for (const z of [1.6, 8.4, 15.5]) { const x = x0 + 0.16; SB.add(boxG(0.06, 0.05, 0.3), MATS.pcChrome, mtx(x, P + 0.065, z)); SB.add(boxG(0.05, 0.05, 0.08), MATS.pcChrome, mtx(x, P + 0.025, z)); PC.cleats.push([x, P + 0.07, z]); }
  // dock-light bollards and a power pedestal
  for (const z of [-1.6, 10.8, 22]) { SB.add(boxG(0.14, 0.62, 0.14), MATS.pcPost, mtx(x1 - 0.2, P + 0.31, z)); SB.add(boxG(0.11, 0.08, 0.11), PC.lit.dock, mtx(x1 - 0.2, P + 0.54, z)); halo(x1 - 0.2, P + 0.55, z, 0.4, [1, 0.8, 0.55], 2); pool(x1 - 0.2, z, 1.4, 0.5, 2); PC.wl.push([x1 - 0.2, P + 0.55, z, 1.0]); colRect(x1 - 0.2, z, 0.1, 0.1); }
  PL.pcDock = [x1 - 0.2, P + 0.9, -1.6];
  SB.add(boxG(0.3, 0.9, 0.24), MATS.pcPlastic, mtx(x1 - 0.25, P + 0.45, 6.2)); SB.add(boxG(0.32, 0.05, 0.26), MATS.pcPost, mtx(x1 - 0.25, P + 0.92, 6.2)); SB.add(boxG(0.2, 0.04, 0.01), PC.lit.dock, mtx(x1 - 0.25, P + 0.8, 6.07)); colRect(x1 - 0.25, 6.2, 0.16, 0.13);
  { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x1 - 0.25, P + 0.4, 6.07), new THREE.Vector3(x1 - 0.6, P + 0.03, 5.9), new THREE.Vector3(x0 + 0.3, P + 0.03, 5.4), new THREE.Vector3(x0 + 0.05, P + 0.15, 5.2), new THREE.Vector3(x0 - 0.2, 1.3, 5.1)]), 24, 0.012, 6); SB.add(g, MATS.pcRubber); }
  // a granite planter of bougainvillea at the end of the finger
  { const x = (x0 + x1) / 2 + 0.2, z = -1.9; SB.add(latheG([[0, 0], [0.36, 0], [0.4, 0.05], [0.42, 0.55], [0.38, 0.56], [0.36, 0.5], [0, 0.5]], 32), MATS.pcPlanter, mtx(x, P, z)); SB.add(cylG(0.37, 0.37, 0.02, 24), MATS.pcSoil, mtx(x, P + 0.5, z));
    PC.planter = [x, P + 0.5, z]; colCirc(x, z, 0.45); }
  // coils of line on the pontoon by the stern cleat
  pcCoil(SB, x0 + 0.55, P, 1.0, 0.2, 5, 0.014);
  aoBlob((x0 + x1) / 2, 4, 0.9, 7, 0.15);
}
