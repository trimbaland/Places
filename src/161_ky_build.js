// ===================== 161 THE MAPLE VILLA, KYOTO: TEXTURES, MATERIALS, HELPERS, THE HOUSE =====================
// An invented villa in the Kyoto foothills, 22 November, blue hour just after rain (brief: Ollie's doc "Places brief: The Kyoto villa",
// 23 Dec 2026, with his seven images). You sit in a low chair just inside an open room of straw mats and gold leaf and look out over a
// small walled garden of moss, wet stone and two crimson maples; a cypress bath steams under its own roof to the right.
// World: room floor y = 0, garden ground about -0.55, -Z looks south-west (bearing 230) into the garden.
//   main room x +-2.39, z 0..3.82 (10 mats) • sleeping room x -1.43..2.39, z 3.82..6.69 (6 mats) behind gold sliding panels
//   alcove x 2.39..3.2, z 0.2..1.9 • veranda z -1.3..0 • bath pavilion x 3.75..6.35, z -3.3..-0.75 • garden wall x -4.5, x 7, z -9
const KY = { hw: 2.3875, D: 3.82, H: 2.7, LH: 2.0, GY: -0.55, vz: -1.3, vx0: -2.55, vx1: 3.1, op: 1.14, bx0: -1.4325, bz1: 6.685, bH: 2.42,
  seat: [0.8, 2.95], chair2: [-0.78, 2.98], table: [0.05, 2.3], andon: [1.7, 1.2], candle: [-1.12, 0.86], hib: [-0.38, 1.55], lamp: [0.72, -5.4], basin: [1.2, -3.9],
  m1: [-2.0, -5.4], m2: [3.2, -6.6], tip: [2.35, -4.75], tub: { x: 5.0, z: -2.0, w: 1.62, d: 1.24, rim: 0.15, wy: 0.05 }, pav: { x0: 3.75, x1: 6.35, z0: -3.3, z1: -0.75, y: -0.42, eave: 1.95 },
  bed: { x0: -0.72, x1: 0.42, z0: 4.42, z1: 6.42 }, bedLamp: [-1.08, 6.2],
  on: { andon: 1, candle: 1, garden: 1, bed: 0 }, gust: 0, pour: 0, tipK: 0, ready: false };
const KYT = { ok: false, n: 0 };
// ---------- photo tiles ----------
function kyTexLoad() { const F = v => () => v, R = (b, k) => (i, L, h) => clamp(b - h * k, 0.04, 1);
  return phLoad(KY_TEXP, {
    tatami: ['kyTatT', { k: 0.8, rough: F(0.72) }], heri: ['kyHeriT', { k: 0.5, rough: F(0.8) }], washi: ['kyWashT', { k: 0.25, rough: F(0.95) }], juraku: ['kyJurT', { k: 0.6, rough: F(0.95) }],
    goldleaf: ['kyGoldT', { k: 0.45, rough: R(0.4, 0.12) }], screen: ['kyScrT', { k: 0.22, clampT: true, rough: (i, L, h, r, g, b) => r > 0.42 && g > 0.3 && b < g * 0.72 && Math.abs(r - g) < 0.32 ? 0.42 : 0.8 }],
    hinoki: ['kyHinT', { k: 0.4, rough: F(0.55) }], cedarV: ['kyCedT', { k: 0.5, rough: F(0.36) }], silkC: ['kySilkCT', { k: 0.4, rough: R(0.5, 0.15) }], silkI: ['kySilkIT', { k: 0.5, rough: R(0.5, 0.15) }],
    moss: ['kyMossT', { k: 1.6, rough: F(0.95) }], pebble: ['kyPebT', { k: 1.5, rough: R(0.5, 0.1) }], kawara: ['kyKawT', { k: 1.6, rough: F(0.5) }], gwall: ['kyGwT', { k: 0.6, rough: F(0.95) }],
    takegaki: ['kyTakT', { k: 1.3, rough: F(0.6) }], culm: ['kyCulT', { k: 0.4, rough: F(0.42) }], barkM: ['kyBarT', { k: 1.1, rough: F(0.85) }], slate: ['kySlaT', { k: 0.7, gain: 1.75, rough: F(0.55) }],
    granite: ['kyGraT', { k: 1.0, rough: F(0.82) }], embers: ['kyEmbT', { k: 0.8, rough: F(0.95) }], bedlin: ['kyLinT', { k: 0.5, rough: F(0.95) }],
    spray: ['', { keep: true, imgOnly: true }], sprayG: ['', { keep: true, imgOnly: true }], bough: ['', { keep: true, imgOnly: true }], bamboo: ['', { keep: true, imgOnly: true }], bambooS: ['', { keep: true, imgOnly: true }],
    fern: ['', { keep: true, imgOnly: true }], azalea: ['', { keep: true, imgOnly: true }], nandina: ['', { keep: true, imgOnly: true }] }, KYT); }
// ---------- canvases: the alcove's scroll (one brushed circle, no writing), the paperback's cover, the house's card ----------
function kyCanvases() {
  { const [c, g] = kitCv(384, 1024); g.fillStyle = '#e9e1cf'; g.fillRect(0, 0, 384, 1024); let s = 11; const rr = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 900; k++) { g.strokeStyle = 'rgba(120,100,70,' + (0.03 + rr() * 0.05) + ')'; const x = rr() * 384, y = rr() * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rr() - 0.5) * 30, y + (rr() - 0.5) * 30); g.stroke(); }
    const cx = 192, cy = 430, R = 116; for (let k = 0; k < 46; k++) { const o = (k / 46 - 0.5) * 38, a0 = -2.2 + rr() * 0.05, a1 = a0 + 5.55 + rr() * 0.35 - Math.abs(o) * 0.012; g.beginPath();
      for (let q = 0; q <= 70; q++) { const a = a0 + (a1 - a0) * q / 70, w = 1 - 0.55 * q / 70, r = R + o * w + 3 * Math.sin(a * 2 + k); q ? g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.02) : g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 1.02); }
      g.strokeStyle = 'rgba(18,16,15,' + (0.35 + rr() * 0.5) + ')'; g.lineWidth = 0.6 + rr() * 1.5; g.stroke(); }
    TEX.kyScroll = canvasTex(c); }
  { const [c, g] = kitCv(256, 384), gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, '#17364a'); gr.addColorStop(0.6, '#2f6472'); gr.addColorStop(1, '#0f2230'); g.fillStyle = gr; g.fillRect(0, 0, 256, 384); g.fillStyle = '#e8d9b0'; g.beginPath(); g.arc(170, 110, 34, 0, TAU); g.fill();
    g.fillStyle = '#0c1c26'; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(-20, 384); for (let x = -20; x <= 280; x += 20) g.lineTo(x, 240 + k * 26 + 16 * Math.sin(x * 0.03 + k * 1.7)); g.lineTo(280, 384); g.fill(); } TEX.kyBook = canvasTex(c); }
}
// ---------- materials. Names matter to the light tool: paper is a "Shade" (lets about half the light through); keep lantern, shade, glass, glow, water and ember off solid things ----------
function kyMats() {
  const nw = { noWet: true }, S = (n, c, r, x, p) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.8 : r, metalness: 0, tile: 1, envMapIntensity: 0.6 }, x || {}), Object.assign({ key: 'kyplain' }, nw, p || {}));
  const T = (n, t, tile, x, p) => kitTM(n, t, Object.assign({ tile, envMapIntensity: 0.6 }, x || {}), Object.assign({ key: 'kytex' }, nw, p || {}), 0x888888), OUT = { noWet: false, key: 'kyout' };
  T('kyTatami', 'kyTatT', 0.24, { color: 0xf2e4c0 }); T('kyHeri', 'kyHeriT', 0.12); T('kyJuraku', 'kyJurT', 0.5, { color: new THREE.Color(0.78, 0.87, 1.12) }); T('kyCeil', 'kyHinT', 0.5, { color: new THREE.Color(0.32, 0.32, 0.33), cast: false });
  T('kyHinoki', 'kyHinT', 0.4, { color: 0xf0dcc0 }); T('kyPost', 'kyCedT', 0.6, { color: new THREE.Color(1.55, 1.8, 2.1), roughness: 1.5, envMapIntensity: 0.45 }); T('kyBeam', 'kyCedT', 0.7, { color: new THREE.Color(1.1, 1.3, 1.5), roughness: 1.6, envMapIntensity: 0.4 }); T('kyChairW', 'kyCedT', 0.5, { color: new THREE.Color(2.0, 2.0, 2.1), roughness: 1.3, envMapIntensity: 0.6 }); T('kyDeck', 'kyCedT', 0.7, { color: new THREE.Color(1.4, 1.5, 1.65), roughness: 0.85, envMapIntensity: 1.6 }, { key: 'kydeck', fragPars: 'uniform vec3 uAmbCol;\n' + GLSL_NOISE, afterEmissive: '{ vec3 V = normalize(cameraPosition - vWPos); float fr = pow(1.0 - max(V.y, 0.0), 3.0) * step(0.9, normalize(cross(dFdx(vWPos), dFdy(vWPos))).y), wn = 0.35 + 0.65 * smoothstep(0.25, 0.75, vn(vWPos.xz * vec2(1.1, 5.0)) * 0.7 + vn(vWPos.xz * vec2(4.0, 21.0)) * 0.3); totalEmissiveRadiance += uAmbCol * vec3(0.55, 0.85, 1.15) * fr * wn * 0.15; }' });
  T('kyGoldLeaf', 'kyGoldT', 0.33, { color: 0xffe2a4, metalness: 0.45, envMapIntensity: 1.25 }); T('kyScreen', 'kyScrT', 1, { color: 0xfff0d0, metalness: 0.32, envMapIntensity: 1.1 });
  T('kyCushSilkC', 'kySilkCT', 0.2, { color: 0xffffff }); T('kySilkI', 'kySilkIT', 0.5, { color: new THREE.Color(1.0, 0.88, 0.7) }); T('kyLinen', 'kyLinT', 0.4, { color: new THREE.Color(1.0, 0.8, 0.58) });
  S('kyLacq', 0x0b0908, 0.12, { envMapIntensity: 1.7 }); S('kyLacqR', 0x5a0d0a, 0.16, { envMapIntensity: 1.0 }); S('kyIron', 0x1c1b1c, 0.55, { metalness: 0.35 }); S('kyBronze', 0x6b5230, 0.42, { metalness: 0.6 }); S('kyGoldM', 0xd8a848, 0.32, { metalness: 0.75, envMapIntensity: 1.2 });
  { const L = (n, c, o) => { const m = new THREE.MeshLambertMaterial(Object.assign({ color: col(c) }, o || {})); m.name = n; m.dithering = true; Object.assign(m.userData, { tile: 1, cast: true, receive: true }); m.onBeforeCompile = sh => { for (const k in SHU) sh.uniforms[k] = SHU[k]; sh.vertexShader = 'varying vec3 vKW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvKW = (modelMatrix * vec4(transformed, 1.0)).xyz;'); sh.fragmentShader = 'varying vec3 vKW; uniform float uHazeDen; uniform vec3 uHazeCol;\n' + sh.fragmentShader.replace('#include <envmap_fragment>', 'if (uHazeDen > 0.001) outgoingLight = mix(outgoingLight, uHazeCol, 1.0 - exp(-length(vKW - cameraPosition) * uHazeDen * 0.8));'); }; m.customProgramCacheKey = () => 'kyflat'; MATS[n] = m; }; L('kyDark', 0x0c0a09); L('kyTwigM', 0x2a211d); L('kyTileE', 0x3a3733); } S('kyCeramic', 0x23201c, 0.28); S('kyCelad', 0xa9b8a4, 0.2); S('kyCream', 0xe9e2d2, 0.4); S('kyWaxT', 0xf6ecd8, 0.5, { emissive: col(0xffb060), emissiveIntensity: 0.3 }); S('kyAsh', 0xb9b2a8, 1); S('kyTea', 0x6f7a22, 0.12); S('kySweet', 0xb8472a, 0.6); S('kyStraw', 0xc7ac6e, 0.85); S('kyCord', 0x4a1420, 0.8); S('kyCloth', 0x2b3a55, 0.9); S('kyPages', 0xe8e0cc, 0.9);
  T('kyEmb', 'kyEmbT', 0.3, { color: 0x3a3a3a, emissive: col(0xff6a22), emissiveIntensity: 0.6, cast: false }); if (TEX.kyEmbT) MATS.kyEmb.emissiveMap = TEX.kyEmbT.map;
  // paper: the room side shows the garden's light coming through, the garden side the lamps' light; both even out over the sheet
  // They are plain shaders, not full materials: paper has no shine, it only passes light on (headset budget)
  KY.papU = { uPapD: { value: new THREE.Color(0, 0, 0) }, uPapN: { value: new THREE.Color(0, 0, 0) }, uPapI: { value: new THREE.Color(0, 0, 0) }, uPapO: { value: new THREE.Color(0, 0, 0) }, uPapL: { value: new THREE.Vector3(KY.andon[0], 0.42, KY.andon[1]) }, uPapC: { value: new THREE.Vector3(KY.candle[0], 0.5, KY.candle[1]) } };
  const paper = (n, c, tile, frag, U) => { const m = new THREE.MeshLambertMaterial({ map: TEX.kyWashT ? TEX.kyWashT.map : null, color: col(c), side: THREE.DoubleSide, emissive: new THREE.Color(0, 0, 0) }); m.name = n; m.dithering = true; Object.assign(m.userData, { tile, cast: false, receive: false }); MATS[n] = m;
    m.onBeforeCompile = sh => { for (const k in SHU) sh.uniforms[k] = SHU[k]; Object.assign(sh.uniforms, KY.papU, U || {}); sh.vertexShader = 'varying vec3 vKW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvKW = (modelMatrix * vec4(transformed, 1.0)).xyz;'); sh.fragmentShader = 'varying vec3 vKW; uniform vec3 uPapD, uPapN, uPapI, uPapO, uPapL, uPapC;\n' + (U ? 'uniform float uGk;\n' : '') + sh.fragmentShader.replace('#include <envmap_fragment>', frag); }; m.customProgramCacheKey = () => 'kypap' + n; return m; };
  paper('kyPaperShade', 0xc4bbad, 0.6, 'if (gl_FrontFacing) { vec3 dl = uPapL - vKW, dc = uPapC - vKW; float a = dot(dl, dl), b = dot(dc, dc); outgoingLight = diffuseColor.rgb * (uPapD * mix(1.25, 0.6, smoothstep(0.25, 1.95, vKW.y)) + uPapO * 0.5 + uPapI * (0.10 + 0.62 * (0.25 + abs(dl.z) / sqrt(a)) / (0.5 + a) + uPapC.x * 0.0 + 0.16 / (0.35 + b))); } else { float dl = length(vKW - uPapL); outgoingLight = diffuseColor.rgb * (uPapN * (0.6 + 1.5 / (1.0 + dl * dl * 0.9)) + uPapO * 0.8); }');
  // lamps: the paper of the lamps themselves glows with its lamp, brightest near the flame, paler at the rims
  KY.glowU = {}; const G = (n, c, e, yc, sg) => { const u = KY.glowU[n] = { value: 0 }, k = col(e); paper(n, c, 0.5, '{ float q = (vKW.y - (' + yc.toFixed(3) + ')) / ' + sg.toFixed(3) + '; vec3 tx = diffuseColor.rgb; outgoingLight = tx * (uPapO * 0.8 + uPapI * 0.12) + tx * vec3(' + [k.r, k.g, k.b].map(v => v.toFixed(4)).join(',') + ') * uGk * (0.4 + 0.9 * exp(-q * q)); }', { uGk: u }); };
  G('kyLampShadeA', 0xf6e6c8, 0xff9444, 0.3, 0.26); G('kyLampShadeG', 0xf6e2c0, 0xffa044, 0.0, 0.3); G('kyLampShadeB', 0xf6e6c8, 0xffa850, 1.32, 0.12); G('kyLampShadeN', 0xf6e6c8, 0xffa850, 0.17, 0.13);
  S('kyFlame', 0x000000, 1, { emissive: col(0xffc070), emissiveIntensity: 5, cast: false });
  stdMat('kyScroll', { map: TEX.kyScroll, roughness: 0.9, tile: 1, envMapIntensity: 0.4 }, { key: 'kyplain', noWet: true }); stdMat('kyBook', { map: TEX.kyBook, roughness: 0.5, tile: 1 }, { key: 'kyplain', noWet: true });
  // outside: wet after the rain
  T('kyMoss', 'kyMossT', 0.62, { color: 0xffffff, vertexColors: true, envMapIntensity: 0.12 }, { key: 'kymoss', noWet: true,
    // the vertex colour carries: r shade, g how thickly the leaves have fallen, b spare. A second, larger reading of the moss breaks up its repeat
    mapFrag: 'vec3 kc = vColor; { vec3 tA = pow(texture2D(map, vUv).rgb, vec3(2.2)); float tB = texture2D(map, vUv * 0.31 + 0.37).g; float lt = smoothstep(0.35, 0.95, kc.g + (tB - 0.3) * 1.3); diffuseColor.rgb *= mix(tA * (0.75 + 3.2 * tB), vec3(0.17, 0.045, 0.022) * (0.4 + 2.2 * tB), lt * 0.75) * kc.r; }' });
  if (MATS.kyMoss) { const o = MATS.kyMoss.onBeforeCompile; MATS.kyMoss.onBeforeCompile = sh => { o(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', ''); }; }
  T('kyPebb', 'kyPebT', 0.42, { color: new THREE.Color(1.15, 1.02, 0.86), roughness: 1.35, envMapIntensity: 0.35 }); T('kyStone', 'kySlaT', 0.8, { color: new THREE.Color(1.3, 1.08, 0.84), envMapIntensity: 0.5, vertexColors: true }, OUT); T('kyRock', 'kyGraT', 0.75, { color: 0xb4b2aa, envMapIntensity: 0.2, vertexColors: true }, OUT); T('kyGraniteL', 'kySlaT', 0.35, { color: new THREE.Color(1.75, 1.36, 0.98), roughness: 1.5, envMapIntensity: 0.2 }, OUT);
  T('kySlate', 'kySlaT', 0.6, { color: new THREE.Color(1.3, 1.06, 0.84), envMapIntensity: 0.4 }, OUT); T('kyGwall', 'kyGwT', 1.2, { color: new THREE.Color(0.86, 0.9, 1.0), envMapIntensity: 0.12 }, { key: 'kygw', fragPars: GLSL_NOISE, mapFrag: '#include <map_fragment>\n{ vec2 q = vec2(vWPos.x + vWPos.z, vWPos.y); float n = vn(q * vec2(2.3, 1.1)) * 0.6 + vn(q * vec2(9.0, 1.6) + 7.0) * 0.4; float dmp = 1.0 - smoothstep(-0.5, 0.12 + 0.5 * n, q.y), str = smoothstep(0.5, 0.85, vn(vec2(q.x * 6.0, q.y * 0.5) + 3.0)) * smoothstep(0.1, 1.15, q.y); diffuseColor.rgb *= (1.0 - 0.42 * dmp - 0.2 * str) * (0.88 + 0.2 * n); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.72, 0.95, 0.6), dmp * 0.6 * n); }' }); T('kyKawara', 'kyKawT', 1.08, { color: 0xb8c0cc, envMapIntensity: 0.35 }, OUT);
  T('kyTake', 'kyTakT', 0.56, { envMapIntensity: 0.2 }); T('kyCulm', 'kyCulT', 0.25, { color: 0xc4cfa0, envMapIntensity: 0.25 }, OUT); T('kyCulmD', 'kyCulT', 0.25, { color: 0xd8c088, envMapIntensity: 0.25 }, OUT); T('kyBarkM', 'kyBarT', 0.4, { color: 0x9a8a80, envMapIntensity: 0.12 }, OUT);
  // headset budget: flat plaster, paper and slim timber keep their colour photo and lose the fine bumps; roughness is one number per material
  KY.lite = () => { for (const n in MATS) if (/^ky/.test(n)) { const m = MATS[n]; if (!m || !m.isMeshStandardMaterial) continue; if (m.roughnessMap && !/^ky(GoldLeaf|Screen)$/.test(n)) { const v = m.roughnessMap.userData && m.roughnessMap.userData.mean; m.roughness = Math.min(1, m.roughness * (v === undefined ? 0.8 : v)); m.roughnessMap = null; }
    if (m.normalMap && /^ky(Ceil|Juraku|Post|Beam|Linen|BarkM|Culm|CulmD|Heri|Board|TubW|WingW|ChairW|Emb|Hinoki|Take|Gwall)$/.test(n)) m.normalMap = null; } };
  for (const n of ['kyJurT', 'kyWashT', 'kyCedT', 'kyHinT', 'kyGwT', 'kyBarT', 'kyCulT', 'kyTakT', 'kyLinT', 'kyGoldT']) if (TEX[n]) for (const k of ['map', 'normal']) if (TEX[n][k]) TEX[n][k].anisotropy = 1; for (const n of ['kyTatT', 'kyMossT', 'kySlaT', 'kyPebT']) if (TEX[n]) for (const k of ['map', 'normalMap', 'normal']) if (TEX[n][k]) TEX[n][k].anisotropy = 2;   // upright faces: nothing is seen at a grazing angle for long
  // indoors and under the wall's cap the engine's site map (rain cover, contact shade) is not needed: the baked light knows it (headset budget)
  { const stub = 'vec2 sUV=vec2(0.0); float inSite=0.0; vec4 siteS=vec4(1.0,0.0,0.0,1.0); float hab=9.0; float aoK=0.0; float covK=0.0;'; KY.noSite = n => { const m = MATS[n]; if (!m || !m.isMeshStandardMaterial) return; const o = m.onBeforeCompile, ck = m.customProgramCacheKey.bind(m); m.onBeforeCompile = sh => { o(sh); sh.fragmentShader = sh.fragmentShader.replace(PATCH_SITE, () => stub); }; m.customProgramCacheKey = () => ck() + 'ns'; };
    for (const n in MATS) if (/^ky/.test(n) && !/^ky(Stone|Rock|GraniteL|Slate|Kawara|TileE|Culm|CulmD|BarkM)$/.test(n)) KY.noSite(n); }
  // wet wood and stone catch the lamps as a soft sheen, not as hot spots (the lamps' lights pass through the paper screens)
  for (const [n, k] of [['kyDeck', 0.07], ['kyPebb', 0.25], ['kyStone', 0.45], ['kyPost', 0.5], ['kyGoldLeaf', 0.3], ['kyScreen', 0.55]]) if (MATS[n]) { const o = MATS[n].onBeforeCompile, ck = MATS[n].customProgramCacheKey.bind(MATS[n]); MATS[n].onBeforeCompile = sh => { o(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular *= ' + k.toFixed(2) + '; reflectedLight.directSpecular /= 1.0 + dot(reflectedLight.directSpecular, vec3(0.3333)) / 0.12;'); }; MATS[n].customProgramCacheKey = () => ck() + 'kt' + k; }
  T('kyTubW', 'kyHinT', 0.4, { color: new THREE.Color(0.6, 0.66, 0.8), envMapIntensity: 0.35 }); T('kyBoard', 'kyCedT', 0.8, { color: new THREE.Color(1.0, 1.05, 1.1), roughness: 2.0, envMapIntensity: 0.25 }); T('kyWingW', 'kyGwT', 1.2, { color: 0xf6ecdc, envMapIntensity: 0.12 });
  KY.lite();
}
// ---------- helpers ----------
// Build what SB holds as this zone's meshes, each moved to its own centre (three sorts and culls by position: headset budget; as Trombeta's tbFlush)
function kyFlush(name) { const ms = SB.build(scene, name), c = new THREE.Vector3();
  for (const m of ms) { const g = m.geometry; g.computeBoundingBox(); g.boundingBox.getCenter(c); g.translate(-c.x, -c.y, -c.z); m.position.copy(c); m.updateMatrixWorld(); g.computeBoundingSphere(); g.computeBoundingBox(); m.userData.bakeMe = true; m.userData.bkCtr = c.clone(); } return ms; }
function kyBox(x0, x1, y0, y1, z0, z1, mat) { SB.add(boxG(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)), MATS[mat], mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); }
function kyM(g, mat, x, y, z, rx, ry, rz, sx, sy, sz, o) { return SB.add(g, MATS[mat], mtx(x, y, z, rx, ry, rz, sx, sy, sz), o); }
function kyFlat(x0, x1, z0, z1, y, mat, down) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(down ? PI / 2 : -PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + x1) / 2 + p.getX(i), (down ? 1 : -1) * ((z0 + z1) / 2 + p.getZ(i))); g.userData.metric = true; SB.add(g, MATS[mat], mtx((x0 + x1) / 2, y, (z0 + z1) / 2), { uvOff: [0, 0] }); }
function kyRB(x, y, z, w, h, d, r, mat, ry, rx, rz, seg) { const g = roundBoxG(w, h, d, r, seg || 2), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else uv.setXY(i, p.getX(i), p.getY(i)); }
  g.userData.metric = true; SB.add(g, MATS[mat], mtx(x, y, z, rx || 0, ry || 0, rz || 0), { uvOff: [0, 0] }); }
// a tube of varying radius along points [[x, y, z, r], ...], uv in metres (u along)
function kyTube(P, seg, mat, flatY) { const n = P.length, pos = [], uv = [], idx = [], V = P.map(p => new THREE.Vector3(p[0], p[1], p[2])), up = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3(); let L = 0; up.set(0.13, 0.2, 1).normalize();
  for (let i = 0; i < n; i++) { t.copy(V[Math.min(n - 1, i + 1)]).sub(V[Math.max(0, i - 1)]).normalize(); a.crossVectors(t, up); if (a.lengthSq() < 1e-4) a.set(1, 0, 0); a.normalize(); b.crossVectors(a, t).normalize(); up.copy(b); if (i) L += V[i].distanceTo(V[i - 1]);
    for (let k = 0; k <= seg; k++) { const q = k / seg * TAU, r = P[i][3], c = Math.cos(q) * r, s = Math.sin(q) * r * (flatY || 1); pos.push(V[i].x + a.x * c + b.x * s, V[i].y + a.y * c + b.y * s, V[i].z + a.z * c + b.z * s); uv.push(L, k / seg * Math.max(0.1, TAU * r)); } }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < seg; k++) { const o = i * (seg + 1) + k, q = o + seg + 1; idx.push(o, q, o + 1, o + 1, q, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.metric = true; return mat ? SB.add(g, MATS[mat], null) : g; }
// ---------- mats: no four corners ever meet (the lay for good occasions); each has its cloth border along the two long sides ----------
const KY_MATS10 = [[0, 0, 2, 1], [2, 0, 2, 1], [4, 0, 1, 2], [0, 1, 1, 2], [1, 1, 2, 1], [3, 1, 1, 2], [1, 2, 2, 1], [4, 2, 1, 2], [0, 3, 2, 1], [2, 3, 2, 1]], KY_MATS6 = [[0, 0, 2, 1], [2, 0, 2, 1], [0, 1, 1, 2], [1, 1, 2, 1], [3, 1, 1, 2], [1, 2, 2, 1]];
function kyMatLay(list, x0, z0) { const u = 0.955, e = 0.0015, b = 0.029;
  for (const [i, j, w, h] of list) { const a0 = x0 + i * u + e, a1 = x0 + (i + w) * u - e, c0 = z0 + j * u + e, c1 = z0 + (j + h) * u - e, lx = w > h, k = (i * 7 + j * 13) % 5;
    const pl = (p0, p1, q0, q1, m, alongX) => { const g = new THREE.PlaneGeometry(p1 - p0, q1 - q0); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let v = 0; v < uv.count; v++) { const X = p.getX(v), Z = p.getZ(v); alongX ? uv.setXY(v, Z, X) : uv.setXY(v, X, Z); } g.userData.metric = true; SB.add(g, MATS[m], mtx((p0 + p1) / 2, 0, (q0 + q1) / 2), { uvOff: [k * 0.05, k * 0.11] }); };
    if (lx) { pl(a0 - e, a1 + e, c0 + b, c1 - b, 'kyTatami', true); pl(a0, a1, c0, c0 + b, 'kyHeri'); pl(a0, a1, c1 - b, c1, 'kyHeri'); } else { pl(a0 + b, a1 - b, c0 - e, c1 + e, 'kyTatami', false); pl(a0, a0 + b, c0, c1, 'kyHeri', true); pl(a1 - b, a1, c0, c1, 'kyHeri', true); } } }
// ---------- a paper screen (shoji): frame, a wooden lower panel, lattice on both faces of the sheet; centred at xc, in the plane z ----------
function kyShoji(xc, z, w, h) { const y0 = 0.004, f = 0.034, t = 0.03, k = 0.3, b = 0.009; const X0 = xc - w / 2, X1 = xc + w / 2;
  kyBox(X0, X0 + f, y0, h, z - t / 2, z + t / 2, 'kyPost'); kyBox(X1 - f, X1, y0, h, z - t / 2, z + t / 2, 'kyPost'); kyBox(X0 + f, X1 - f, h - f, h, z - t / 2, z + t / 2, 'kyPost'); kyBox(X0 + f, X1 - f, y0, y0 + f + 0.02, z - t / 2, z + t / 2, 'kyPost'); kyBox(X0 + f, X1 - f, k, k + f, z - t / 2, z + t / 2, 'kyPost');
  kyBox(X0 + f, X1 - f, y0 + f, k, z - 0.006, z + 0.006, 'kyBeam');
  { const g = planeM(w - 2 * f, h - k - 2 * f); SB.add(g, MATS.kyPaperShade, mtx(xc, (h - f + k + f) / 2, z), { uvOff: [xc, 0] }); }
  for (let i = 1; i < 5; i++) { const x = X0 + f + (w - 2 * f) * i / 5; kyBox(x - b / 2, x + b / 2, k + f, h - f, z - 0.0095, z + 0.0095, 'kyPost'); }
  for (let i = 1; i < 8; i++) { const y = k + f + (h - k - 2 * f) * i / 8; kyBox(X0 + f, X1 - f, y - b / 2, y + b / 2, z - 0.0085, z + 0.0085, 'kyPost'); } }
// a gold sliding panel (fusuma): black lacquer edge, gold leaf on both faces, a round sunk pull
function kyFusuma(xc, z, w, h, pull) { const f = 0.022, t = 0.026, X0 = xc - w / 2, X1 = xc + w / 2; kyBox(X0, X0 + f, 0.004, h, z - t / 2, z + t / 2, 'kyLacq'); kyBox(X1 - f, X1, 0.004, h, z - t / 2, z + t / 2, 'kyLacq'); kyBox(X0 + f, X1 - f, h - f, h, z - t / 2, z + t / 2, 'kyLacq'); kyBox(X0 + f, X1 - f, 0.004, f, z - t / 2, z + t / 2, 'kyLacq');
  for (const s of [-1, 1]) { SB.add(planeM(w - 2 * f, h - 2 * f), MATS.kyGoldLeaf, mtx(xc, h / 2, z + s * 0.009, 0, s > 0 ? 0 : PI, 0), { uvOff: [xc * 0.7, 0] });
    if (pull) { const px = xc + pull * (w / 2 - 0.075); kyM(new THREE.TorusGeometry(0.028, 0.0045, 8, 26), 'kyGoldM', px, 0.92, z + s * 0.011); kyM(new THREE.CircleGeometry(0.026, 24), 'kyBronze', px, 0.92, z + s * 0.0102, 0, s > 0 ? 0 : PI, 0); } } }
// ---------- the house ----------
function kyHouse() {
  const { hw, D, H, LH, op, bx0, bz1, bH } = KY, wz = (c, n) => kitWall('z', c, n), wx = (c, n) => kitWall('x', c, n), J = MATS.kyJuraku, W = (w, a0, a1, y0, y1, m) => kitWallRect(SB, w, a0, a1, y0, y1, m || J);
  // --- floors ---
  kyMatLay(KY_MATS10, -hw, 0); kyMatLay(KY_MATS6, bx0, D + 0.0001); kyFlat(-hw, hw, 0, D, -0.014, 'kyDark'); kyFlat(bx0, hw, D, bz1, -0.014, 'kyDark');
  // --- the open front: sill and head tracks, paper screens slid back over their neighbours, plaster above ---
  kyBox(-hw, hw, -0.05, 0.003, -0.07, -0.0005, 'kyPost'); kyBox(-hw, hw, LH, LH + 0.05, -0.06, 0.06, 'kyPost'); kyBox(-hw + 0.05, hw - 0.05, LH + 0.052, LH + 0.165, -0.075, 0.075, 'kyPost');
  const sw = hw / 2; for (const s of [-1, 1]) { kyShoji(s * (hw - sw / 2), -0.018, sw, LH); kyShoji(s * (hw - sw / 2 - 0.055), -0.052, sw, LH - 0.001); }
  W(wz(0.035, 1), -hw, hw, LH + 0.165, H); W(wz(-0.035, -1), -hw, hw, LH + 0.165, H + 0.1, MATS.kyWingW);
  // --- posts (shown in the plaster) and rails ---
  const P = 0.055; for (const [x, z] of [[-hw - 0.03, 0], [hw + 0.03, 0], [-hw - 0.035, 1.91], [-hw - 0.035, D], [hw + 0.035, D], [bx0, D + 0.0]]) kyBox(x - P, x + P, -0.02, H, z - P, z + P, 'kyPost');
  kyBox(-hw, -hw + 0.022, LH + 0.055, LH + 0.16, 0.06, D - 0.06, 'kyPost'); kyBox(hw - 0.022, hw, LH + 0.055, LH + 0.16, 1.98, D - 0.06, 'kyPost');
  kyBox(-hw, -hw + 0.012, 0, 0.05, 0.06, D - 0.06, 'kyPost'); kyBox(hw - 0.012, hw, 0, 0.05, 1.98, D - 0.06, 'kyPost');
  // --- walls: left; right with the alcove; back with the gold panels ---
  W(wx(-hw, 1), 0, D, 0, H); W(wx(hw, -1), 1.9, D, 0, H); W(wx(hw, -1), 0, 0.2, 0, H); W(wx(hw, -1), 0.2, 1.9, 2.36, H);
  { const x1 = 3.2, y0 = 0.115; W(wx(x1, -1), 0.2, 1.9, y0, 2.62); W(wz(0.2, 1), hw, x1, y0, 2.62); W(wz(1.9, -1), hw, x1, y0, 2.62); kyFlat(hw + 0.09, x1, 0.2, 1.9, y0, 'kyBeam'); kyFlat(hw, x1, 0.2, 1.9, 2.62, 'kyCeil', true);
    kyBox(hw - 0.012, hw + 0.09, 0, y0 + 0.004, 0.26, 1.84, 'kyLacq'); kyBox(hw - 0.02, hw + 0.05, 2.25, 2.36, 0.26, 1.84, 'kyPost');
    // the alcove's own post: a polished tree trunk, slightly bowed
    kyTube([[hw + 0.01, 0, 1.9, 0.062], [hw + 0.004, 0.7, 1.905, 0.057], [hw + 0.012, 1.5, 1.895, 0.055], [hw + 0.006, 2.7, 1.9, 0.052]], 14, 'kyHinoki'); kyBox(hw - 0.05, hw + 0.055, 0, H, 0.15, 0.255, 'kyPost');
    // the scroll and one maple twig in a vase
    const zc = 1.05, sx = x1 - 0.012; SB.add(planeUV(0.44, 1.17, [0, 0, 1, 1]), MATS.kyScroll, mtx(sx, 1.36, zc, 0, -PI / 2, 0)); SB.add(planeM(0.56, 1.72), MATS.kySilkI, mtx(sx + 0.004, 1.36, zc, 0, -PI / 2, 0)); for (const y of [0.505, 2.215]) { const g = cylG(0.014, 0.014, 0.62, 10); kyM(g, 'kyLacq', sx - 0.008, y, zc, PI / 2, 0, 0); } }
  W(wz(D, -1), -hw, bx0, 0, H); W(wz(D - 0.03, -1), bx0, hw, LH + 0.6, H); W(wz(D + 0.03, 1), bx0, hw, LH + 0.6 - 0.18, bH);
  kyBox(bx0, hw, LH, LH + 0.05, D - 0.05, D + 0.05, 'kyPost'); kyBox(bx0 + 0.05, hw - 0.05, LH + 0.052, LH + 0.16, D - 0.07, D + 0.045, 'kyPost'); kyBox(bx0, hw, LH + 0.55, LH + 0.6, D - 0.04, D + 0.03, 'kyPost'); kyBox(bx0, hw, -0.012, 0.0032, D - 0.045, D + 0.045, 'kyPost');
  { const zz = D - 0.012, w = 0.955; kyFusuma(bx0 + w / 2, zz - 0.016, w, LH, 1); kyFusuma(bx0 + w / 2 + 0.055, zz + 0.018, w, LH - 0.001, 1); kyFusuma(hw - w / 2, zz - 0.016, w, LH, 0); kyFusuma(hw - w * 1.5 + 0.32, zz + 0.018, w, LH - 0.001, -1); }
  // the openwork above the gold panels: three bays of waves of fine bars
  { const y0 = LH + 0.16, y1 = LH + 0.55, n = 3, bw = (hw - bx0) / n; for (let b = 0; b < n; b++) { const x0 = bx0 + b * bw; if (b) kyBox(x0 - 0.02, x0 + 0.02, y0, y1, D - 0.025, D + 0.02, 'kyPost');
      for (let i = 1; i < 26; i++) { const x = x0 + 0.02 + (bw - 0.04) * i / 26; kyBox(x - 0.0045, x + 0.0045, y0, y1, D - 0.012, D, 'kyPost'); } for (const t of [0.3, 0.7]) kyBox(x0 + 0.02, x0 + bw - 0.02, lerp(y0, y1, t) - 0.006, lerp(y0, y1, t) + 0.006, D - 0.016, D + 0.004, 'kyPost'); } }
  // --- ceiling: broad boards on slim battens ---
  { const y = H; for (let i = 0; i < 8; i++) kyFlat(-hw, hw, i * D / 8 + 0.002, (i + 1) * D / 8 - 0.002, y - (i % 2) * 0.004, 'kyCeil', true); for (let i = 0; i < 11; i++) { const x = -hw + (i + 0.5) * (2 * hw) / 11; kyBox(x - 0.016, x + 0.016, y - 0.045, y - 0.006, 0, D, 'kyPost'); }
    for (const [a, b, c, d] of [[-hw, hw, 0.035, 0.075], [-hw, hw, D - 0.04, D]]) kyBox(a, b, y - 0.06, y, c, d, 'kyPost'); for (const s of [-1, 1]) kyBox(s > 0 ? hw - 0.04 : -hw, s > 0 ? hw : -hw + 0.04, y - 0.0595, y, 0.075, D - 0.04, 'kyPost'); }
  // --- the sleeping room ---
  W(wx(bx0, 1), D, bz1, 0, bH); W(wx(hw, -1), D, bz1, 0, bH); W(wz(bz1, -1), bx0, hw, 0, bH); kyFlat(bx0, hw, D, bz1, bH, 'kyCeil', true); for (let i = 0; i < 9; i++) { const x = bx0 + (i + 0.5) * (hw - bx0) / 9; kyBox(x - 0.014, x + 0.014, bH - 0.035, bH - 0.002, D + 0.05, bz1, 'kyPost'); }
  for (const [x, z] of [[bx0 - 0.03, bz1 + 0.03], [hw + 0.03, bz1 + 0.03]]) kyBox(x - P, x + P, 0, bH, z - P, z + P, 'kyPost'); kyBox(bx0, hw, LH + 0.055, LH + 0.15, bz1 - 0.02, bz1, 'kyPost'); kyBox(bx0, bx0 + 0.02, LH + 0.055, LH + 0.15, D + 0.05, bz1 - 0.02, 'kyPost'); kyBox(hw - 0.02, hw, LH + 0.055, LH + 0.15, D + 0.05, bz1 - 0.02, 'kyPost');
  kyFlush('kyroom');
  // --- the mass outside the rooms: keeps the sun and sky out ---
  const o = 0.12; kyBox(-hw - o - 0.1, -hw - o, -0.55, 3.0, 0.02, bz1 + 0.2, 'kyWingW'); kyBox(bx0 - o - 0.1, bx0 - o, 0, 2.9, D + o, bz1 + 0.2, 'kyDark'); kyBox(-hw - 0.2, 3.5, 0, 2.9, bz1 + o, bz1 + o + 0.1, 'kyDark'); kyBox(3.34, 3.44, -0.5, 2.9, 0.06, bz1 + 0.2, 'kyDark'); kyBox(-hw - 0.2, bx0 - o, 0, 2.9, D + o, D + o + 0.1, 'kyDark');
  kyBox(-hw - 0.2, 3.5, 2.84, 2.9, 0.1, bz1 + 0.2, 'kyDark');
  // --- the veranda: narrow cedar boards, polished by feet; the front of the wing to the right ---
  { const z0 = KY.vz, z1 = -0.075, n = 11, bw = (z1 - z0) / n; for (let i = 0; i < n; i++) { const cut = -1.6 + ((i * 0.77) % 1) * 3.6, a = z0 + i * bw + 0.0015, b = z0 + (i + 1) * bw - 0.0015; if (i === 0) { kyBox(KY.vx0, cut - 0.001, -0.05, -0.012, a, b, 'kyDeck'); kyBox(cut + 0.001, KY.vx1, -0.05, -0.012, a, b, 'kyDeck'); } else { kyFlat(KY.vx0, cut - 0.001, a, b, -0.012, 'kyDeck'); kyFlat(cut + 0.001, KY.vx1, a, b, -0.012, 'kyDeck'); } }
    kyFlat(KY.vx0, KY.vx1, z0 + 0.01, -0.07, -0.0155, 'kyDark'); kyBox(KY.vx0, KY.vx1, -0.2, -0.052, z0 + 0.02, z0 + 0.09, 'kyBeam'); kyBox(KY.vx0, KY.vx1, -0.6, -0.45, -0.32, -0.24, 'kyStoneD' in MATS ? 'kyStoneD' : 'kyDark'); kyFlat(KY.vx0, KY.vx1, z0 + 0.1, 0, -0.5, 'kyDark'); kyBox(-2.7, KY.vx1, -0.72, -0.5, z0 + 0.1, z0 + 0.14, 'kyDark'); kyBox(KY.vx0, KY.vx1, -0.6, -0.05, -0.12, -0.08, 'kyDark');
    for (const x of [-2.42, -0.9, 0.75, 2.95]) { kyBox(x - 0.05, x + 0.05, -0.47, -0.05, z0 + 0.03, z0 + 0.13, 'kyBeam'); const g = new THREE.CylinderGeometry(0.11, 0.14, 0.12, 10); kyM(g, 'kyGraniteL', x, -0.5, z0 + 0.08); }
    for (const x of [-2.42, 2.95]) kyBox(x - 0.05, x + 0.05, -0.012, 2.32, z0 + 0.03, z0 + 0.13, 'kyPost'); kyBox(-3.3, 7.25, 2.32, 2.45, z0 + 0.015, z0 + 0.145, 'kyPost'); }
  { const w = wz(-0.03, -1), M = MATS; W(w, hw + 0.085, 7.0, 0.92, 2.75, M.kyWingW); W(w, hw + 0.085, 7.0, -0.66, 0.92, M.kyBoard); for (let x = 2.62; x < 7; x += 0.24) kyBox(x - 0.012, x + 0.012, -0.5, 0.9, -0.044, -0.03, 'kyPost'); kyBox(hw + 0.085, 7, 0.9, 0.95, -0.06, -0.02, 'kyPost'); for (const x of [3.42, 5.2, 6.95]) kyBox(x - 0.05, x + 0.05, -0.55, 2.75, -0.07, 0.02, 'kyPost');
    kyBox(-2.62, -hw - 0.08, -0.55, 2.75, -0.04, 0.02, 'kyWingW'); kyBox(-3.3, 7.25, 2.68, 3.3, -0.048, 0.05, 'kyBeam');
    kyBox(-2.7, -2.63, -0.6, 0.85, -1.29, 0.02, 'kyBoard'); kyBox(-2.7, -2.63, 0.92, 2.32, -1.29, 0.02, 'kyWingW'); kyBox(-2.71, -2.62, 0.85, 0.92, -1.29, 0.02, 'kyPost'); }   // the end wall of the veranda
  kyFlush('kyhouse');
  // --- eaves and roof ---
  { const ze = -2.0, ye = 2.36, sl = 0.42, x0 = -3.35, x1 = 7.3, zr = 3.3, yr = ye + (zr - ze) * sl, L = Math.hypot(zr - ze, yr - ye), a = Math.atan(sl);
    for (let x = x0 + 0.12; x < x1; x += 0.3) { const zz = (ze + 0.05 + 0.6) / 2, len = 0.65 / Math.cos(a) + 0.95; kyM(boxG(0.045, 0.06, 2.1), 'kyPost', x, ye + 0.05 + (1.05 * Math.cos(a)) * sl - 0.02, ze + 0.06 + 1.0 * Math.cos(a), -a, 0, 0); }
    const slab = (y, mat, down, len, off) => { const g = new THREE.PlaneGeometry(x1 - x0, len); g.rotateX(down ? PI / 2 : -PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) + 0.135, -p.getZ(i)); g.userData.metric = true; g.rotateX(-a); SB.add(g, MATS[mat], mtx((x0 + x1) / 2, ye + y + len / 2 * Math.sin(a), ze + off + len / 2 * Math.cos(a)), { uvOff: [0, 0] }); };
    slab(0.082, 'kyBeam', true, 2.15, 0); slab(0.19, 'kyKawara', false, L, 0.02);
    kyBox(x0, x1, ye + 0.05, ye + 0.115, ze - 0.012, ze + 0.02, 'kyPost');                                          // the eaves board
    for (let x = x0 + 0.135; x < x1 - 0.05; x += 0.27) { const g = new THREE.CylinderGeometry(0.066, 0.066, 0.2, 10, 1); g.rotateX(PI / 2); kyM(g, 'kyTileE', x, ye + 0.215, ze + 0.07, -a, 0, 0); kyM(new THREE.TorusGeometry(0.036, 0.006, 3, 10), 'kyTileE', x, ye + 0.172, ze - 0.024, -a, 0, 0);
      const q = new THREE.CylinderGeometry(0.15, 0.15, 0.1, 10, 1, true, PI * 0.72, PI * 0.56); q.rotateX(-PI / 2); kyM(q, 'kyTileE', x + 0.135, ye + 0.292, ze + 0.045, -a, 0, 0); }
    { const yr1 = yr + 0.2; kyBox(x0 + 0.05, x1 - 0.05, yr1 - 0.12, yr1 + 0.16, zr - 0.12, zr + 0.12, 'kyTileE'); const g = cylG(0.1, 0.1, x1 - x0, 14); g.rotateZ(PI / 2); kyM(g, 'kyTileE', (x0 + x1) / 2, yr1 + 0.2, zr); for (const x of [x0, x1]) kyBox(x - 0.05, x + 0.05, yr1 - 0.2, yr1 + 0.42, zr - 0.2, zr + 0.2, 'kyTileE'); }
    kyBox(x0 - 0.02, x0 + 0.05, ye, ye + 0.02, ze, ze + 0.03, 'kyPost'); }
  kyFlush('kyroof');
  cover(-hw - 0.2, -1.95, 7.1, bz1 + 0.2, () => 2.3, 0.5); KY.steps = [[0.02, -2.5, 0.31, 0.27], [-0.07, -3.12, 0.33, 0.27], [0.06, -3.76, 0.3, 0.28], [-0.05, -4.42, 0.34, 0.27], [0.07, -5.06, 0.3, 0.27], [-0.03, -5.68, 0.32, 0.29], [0.0, -6.3, 0.33, 0.28], [-0.1, -6.92, 0.31, 0.28], [-0.14, -7.5, 0.4, 0.34]];
  KY.steps2 = [[0.62, -2.72, 0.24, 0.2], [1.18, -2.62, 0.25, 0.21], [1.76, -2.72, 0.24, 0.2], [2.34, -2.62, 0.25, 0.2], [2.92, -2.7, 0.24, 0.2], [3.42, -2.55, 0.23, 0.2]];
}
