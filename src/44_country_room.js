// ===================== 44 COUNTRY HOUSE: THE DRAWING ROOM, WINTER 1925 (textures, materials, room, furniture, Christmas) =====================
// One room, 9 x 7 m and 3.8 m high. World -Z is north. The fireplace is on the north wall, the tall windows on the west wall look
// over the snowy garden, the double doors are on the east wall and the desk, bookcase and gramophone stand along the south wall.
const DR = { fx: 0.5, FW: 2.2, FH: 1.85, oT: 1.306, img: {}, xmas: false, music: false, xg: null, cg: null, top: 0.632,
  fireI: { value: 1 }, draft: { value: 0.3 }, hands: [], steamM: [], flames: [], chair: [-0.9, -0.85], chair2: [1.9, -0.85], table: [0.5, -1.22], tree: [-3.68, -2.68], wins: [-0.55, 2.05] };
DR.oL = DR.fx - DR.FW / 2 + 0.236 * DR.FW; DR.oR = DR.fx - DR.FW / 2 + 0.759 * DR.FW;
const DRT = { ok: false, n: 0 }, DRT2 = { ok: false, n: 0 }, DRT3 = { ok: false, n: 0 };
const XB = new Builder(), CB = new Builder();   // pieces shown only at Christmas, and only without it
const DR_WN = kitWall('z', -3.5, 1), DR_WS = kitWall('z', 3.5, -1), DR_WW = kitWall('x', -4.5, 1), DR_WE = kitWall('x', 4.5, -1);
// the shared kit (18_kit.js) does the generic work; these names keep the room's code short
const drCv = kitCv, drImg = kitImg, drImgTex = kitImgTex, drTM = kitTM, drP = kitP, drLathe = kitLathe, drStripG = kitStripG, drOnWall = kitOnWall, drWM = kitWM, drWallRect = kitWallRect, drWallBox = kitWallBox;
const drGiltRect = (B, W, a0, a1, y0, y1, fw, off) => kitBeadRect(B, W, a0, a1, y0, y1, fw, MATS.drGilt, 2.72, off);
const drFrame = (B, W, a, y, w, h, fw, mat, r) => kitFrame(B, W, a, y, w, h, fw, mat, r, { frame: MATS.drGilt, back: MATS.drMahogD, cord: MATS.drGold, asp: 2.72 });

// ---------- textures: Ollie's four sheets, plus tiles borrowed from the other places ----------
function drTexLoad() {
  const R = phRough;
  return (async () => {
    if (typeof DR_TEXP !== 'undefined') await phLoad(DR_TEXP, {
      damask: ['drDamaskT', { k: 0.8, rough: R(0.62, 0.2) }], parquet: ['drParqT', { k: 0.3, rough: (i, L, h) => clamp(0.3 - h * 0.1, 0.18, 0.5) }],
      velvetO: ['drVelOT', { k: 0.9, fine: 2, gain: 1.2, con: 0.6, rough: () => 0.88 }], brocade: ['drBrocT', { k: 1.0, rough: R(0.6, 0.25) }],
      needle: ['drNeedT', { k: 1.6, rough: () => 0.92 }], tartan: ['drTartT', { k: 1.2, rough: () => 0.95 }], yew: ['drYewT', { k: 1.6, rough: () => 0.85 }],
      brick: ['drBrickT', { k: 1.4, rough: () => 0.9 }], charlog: ['drCharT', { k: 2.2, rough: () => 0.9 }],
      fireplace: ['drFpT', { k: 1.7, clampT: true, rough: (i, L, h) => clamp(0.32 - h * 0.08, 0.2, 0.5) }], rug: ['drRugT', { k: 1.0, clampT: true, rough: () => 0.95 }],
      embers: ['drEmbT', { k: 1.6, rough: () => 0.9 }], gilt: ['drGiltT', { k: 2.0, rough: (i, L) => clamp(0.5 - L * 0.4, 0.18, 0.55) }], cornice: ['drCorT', { k: 2.4, rough: () => 0.85 }],
      books: ['drBooksT', { k: 1.2, rough: R(0.6, 0.2) }], china: ['drChinaT', { k: 0.15, rough: () => 0.12 }], bluew: ['drBlueT', { k: 0.15, rough: () => 0.12 }],
      pEarl: ['drPEarlT', { k: 0.5, clampT: true, rough: () => 0.5 }], pLady: ['drPLadyT', { k: 0.5, clampT: true, rough: () => 0.5 }], pVic: ['drPVicT', { k: 0.5, clampT: true, rough: () => 0.5 }], pLand: ['drPLandT', { k: 0.5, clampT: true, rough: () => 0.5 }],
      photos: ['drPhotoT', { k: 0.2, clampT: true, rough: () => 0.35 }], book: ['drBookT', { k: 0.3, clampT: true, rough: () => 0.85 }], news: ['drNewsT', { k: 0.3, clampT: true, rough: () => 0.9 }],
      wrapR: ['drWrapRT', { k: 0.4, rough: () => 0.5 }], wrapH: ['drWrapHT', { k: 0.4, rough: () => 0.6 }]
    }, DRT);
    await phLoad(LIB_TEXP, {
      mahog: ['drMahogT', { draw: phFilter('saturate(0.6) hue-rotate(9deg) brightness(1.3)'), k: 0.35, fine: 2, rough: (i, L, h) => clamp(0.3 - h * 0.08, 0.2, 0.45) }], burl: ['drBurlT', { k: 0.5, fine: 2, rough: () => 0.28 }],
      velvet: ['drVelBT', { k: 0.9, fine: 2, gain: 1.12, con: 0.45, rough: () => 0.9 }], brass: ['drBrassT', { k: 0.6, fine: 2, rough: (i, L) => clamp(0.32 + (0.48 - L) * 0.6, 0.18, 0.55) }],
      leather: ['drLeathT', { k: 1.5, rough: R(0.5, 0.2) }], snow: ['drSnowT', { k: 1.2, rough: () => 0.9 }], bark: ['drBarkT', { k: 2.0, rough: () => 0.95 }]
    }, DRT2);
    await phLoad(LIB_TEXP, { marble: ['drMarbT', { k: 0.4, rough: () => 0.18 }] }, DRT3);
    await phLoad(LIB_TEXP, { linen: ['drLinenT', { k: 0.4, rough: () => 0.95 }] }, DRT3);
    await phLoad(LIB_TEXP, { rattan: ['drRattanT', { k: 1.6, rough: () => 0.8 }] }, DRT3);
    // the cut-outs keep their alpha, so they go straight from the image into a texture
    if (typeof DR_TEXP !== 'undefined') for (const k of ['oak', 'lime', 'cedar', 'flW', 'flR', 'holly', 'garland', 'rose', 'park']) { const im = await drImg(DR_TEXP[k]); if (im) DR.img[k] = drImgTex(im, k === 'garland' || k === 'park'); }
    if (typeof EX_TEXP !== 'undefined') { const im = await drImg(EX_TEXP.spruce); if (im) DR.img.spruce = drImgTex(im); }
    // v36: Ollie's garden sheet (York flags, gravel, fine snow, weathered limestone, pond ice) and its cut-outs (village, statue, deer, frost)
    if (typeof DR_TEXP2 !== 'undefined') { await phLoad(DR_TEXP2, { flags: ['drFlagsT', { k: 1.3, rough: () => 0.88 }], gravel: ['drGravT', { k: 1.4, rough: () => 0.92 }], snowF: ['drSnowFT', { k: 0.7, rough: () => 0.72 }],
        limeS: ['drLimeST', { k: 1.2, rough: () => 0.9 }], ice: ['drIceT', { k: 0.5, rough: (i, L) => clamp(0.12 + (L - 0.4) * 0.6, 0.06, 0.6) }] }, DRT4);
      for (const k of ['village', 'statue', 'deer', 'frost']) { const im = await drImg(DR_TEXP2[k]); if (im) DR.img[k] = drImgTex(im, false); } }
  })();
}
// painted stand-ins: clock dials, letters, shortbread, rug fringe, the pierced fender and the glow of the windows on the snow
function drCanvasTex() {
  const dial = (W, H, arch) => { const [cv, g] = drCv(W, H), cx = W / 2, cy = arch ? H - W / 2 : H / 2, r = W / 2 - 6;
    g.fillStyle = '#efe4c8'; g.fillRect(0, 0, W, H);
    if (arch) { const gr = g.createLinearGradient(0, 0, 0, H - W); gr.addColorStop(0, '#2c4a78'); gr.addColorStop(1, '#8aa4c4'); g.fillStyle = gr; g.beginPath(); g.arc(cx, H - W + 4, W / 2 - 14, PI, 0); g.fill(); g.fillStyle = '#f4e6b0'; g.beginPath(); g.arc(cx - 18, H - W - 26, 17, 0, TAU); g.fill(); g.fillStyle = '#2c4a78'; g.beginPath(); g.arc(cx - 10, H - W - 30, 15, 0, TAU); g.fill();
      for (let k = 0; k < 14; k++) { g.fillStyle = 'rgba(255,250,220,0.8)'; g.fillRect(cx - 60 + rnd(120), H - W - 70 + rnd(50), 1.6, 1.6); } g.strokeStyle = '#b08a3a'; g.lineWidth = 3; g.beginPath(); g.arc(cx, H - W + 4, W / 2 - 12, PI, 0); g.stroke();
      for (const s of [-1, 1]) { g.fillStyle = '#b08a3a'; g.beginPath(); g.arc(cx + s * (r - 4), cy - r + 6, 9, 0, TAU); g.fill(); } }
    g.strokeStyle = '#2a2018'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx, cy, r * 0.74, 0, TAU); g.stroke();
    for (let m = 0; m < 60; m++) { const a = m / 60 * TAU, l = m % 5 ? 0.06 : 0.12; g.lineWidth = m % 5 ? 1.2 : 2.6; g.beginPath(); g.moveTo(cx + Math.sin(a) * r * 0.96, cy - Math.cos(a) * r * 0.96); g.lineTo(cx + Math.sin(a) * r * (0.96 - l), cy - Math.cos(a) * r * (0.96 - l)); g.stroke(); }
    const RN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; g.fillStyle = '#1e1810'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let h = 0; h < 12; h++) { const a = h / 12 * TAU; g.save(); g.translate(cx + Math.sin(a) * r * 0.62, cy - Math.cos(a) * r * 0.62); g.rotate(a); g.font = 'bold ' + Math.round(r * 0.2) + 'px Georgia, serif'; g.fillText(RN[h], 0, 0); g.restore(); }
    g.fillStyle = 'rgba(120,90,50,0.08)'; for (let k = 0; k < 400; k++) g.fillRect(rnd(W), rnd(H), 2, 2);
    return canvasTex(cv); };
  TEX.drDial = dial(256, 256, false); TEX.drDialL = dial(256, 352, true);
  { const [cv, g] = drCv(256, 256); g.fillStyle = '#eee4cc'; g.fillRect(0, 0, 256, 256); for (const [x, y, w, h, c] of [[8, 8, 118, 160, '#f6efdc'], [132, 14, 116, 154, '#f2ead6'], [10, 180, 236, 68, '#e8dcc0']]) { g.fillStyle = c; g.fillRect(x, y, w, h); }
    g.strokeStyle = 'rgba(30,30,60,0.75)'; g.lineWidth = 1.1; for (const [x0, y0, w, n] of [[16, 28, 100, 12], [140, 32, 98, 11]]) for (let l = 0; l < n; l++) { g.beginPath(); let x = x0 + (l ? 0 : 20); g.moveTo(x, y0 + l * 11); while (x < x0 + w - rnd(0, l === n - 1 ? 50 : 6)) { x += rnd(3, 7); g.lineTo(x, y0 + l * 11 + rnd(-2.2, 2.2)); } g.stroke(); }
    g.font = 'italic 15px Georgia, serif'; g.fillStyle = 'rgba(30,30,60,0.8)'; g.fillText('Lady Harcourt', 60, 214); g.fillText('Bramley Hall', 70, 232); g.fillStyle = '#8a1a14'; g.beginPath(); g.arc(214, 214, 12, 0, TAU); g.fill(); g.fillStyle = '#b8a070'; g.fillRect(196, 186, 30, 20);
    TEX.drLetters = canvasTex(cv); }
  { const [cv, g] = drCv(128, 64), gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#e9c886'); gr.addColorStop(1, '#d8ae68'); g.fillStyle = gr; g.fillRect(0, 0, 128, 64);
    for (let k = 0; k < 900; k++) { const v = rnd(); g.fillStyle = v < 0.5 ? 'rgba(160,110,50,0.18)' : 'rgba(255,248,230,0.55)'; g.fillRect(rnd(128), rnd(64), rnd(1, 2.4), rnd(1, 2.4)); }
    for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { g.fillStyle = 'rgba(120,70,30,0.7)'; g.beginPath(); g.arc(16 + c * 24, 20 + r * 24, 2.6, 0, TAU); g.fill(); }
    TEX.drShortb = canvasTex(cv); }
  { const [cv, g] = drCv(64, 32); g.clearRect(0, 0, 64, 32); for (let k = 0; k < 32; k++) { g.strokeStyle = 'rgba(238,228,204,1)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(k * 2 + 1, 0); g.lineTo(k * 2 + 1 + rnd(-1.5, 1.5), 32 - rnd(0, 6)); g.stroke(); } TEX.drFringe = canvasTex(cv); }
  { const [cv, g] = drCv(256, 64); g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#000'; for (let k = 0; k < 16; k++) { const x = 8 + k * 16; g.beginPath(); g.ellipse(x, 30, 4.5, 14, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(x + 8, 12, 3, 0, TAU); g.fill(); g.beginPath(); g.arc(x + 8, 50, 3, 0, TAU); g.fill(); } TEX.drPierce = canvasTex(cv, false); }
  { const [cv, g] = drCv(128, 128), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(255,190,110,1)'); gr.addColorStop(0.5, 'rgba(255,170,90,0.45)'); gr.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); TEX.drSpill = canvasTex(cv); }
  { const [cv, g] = drCv(64, 64), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); TEX.drSoft = canvasTex(cv, false); }
}
// ---------- materials ----------
const DR_VEL = s => 'totalEmissiveRadiance += diffuseColor.rgb * pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.5) * ' + s + ';';
const DR_FIREP = 'uniform float uFireI;\n' + GLSL_NOISE;
const DR_GLOW = k => '{ vec3 tx = diffuseColor.rgb / max(diffuse, vec3(0.02)); float gl = clamp((tx.r - tx.b * 1.4 - 0.1) * 2.6, 0.0, 1.0) * smoothstep(0.2, 0.55, tx.r); float fl = 0.5 + 0.5 * vn(vWPos.xz * 23.0 + vWPos.y * 17.0 + vec2(uTime * 1.3, -uTime * 0.9)); totalEmissiveRadiance += vec3(1.0, 0.34, 0.06) * gl * gl * fl * uFireI * ' + k.toFixed(2) + '; }';
function drMats() {
  const nw = { noWet: true };
  drTM('drDamask', 'drDamaskT', { tile: 0.95, envMapIntensity: 0.6 }, { noWet: true, key: 'drdm', afterEmissive: DR_VEL('0.06') }, 0x9aae88);
  drTM('drParquet', 'drParqT', { tile: 1.15, envMapIntensity: 0.8 }, { noWet: true, key: 'drpq' }, 0xb07a3a);
  drTM('drRug', 'drRugT', { tile: 1 }, { noWet: true, key: 'drrg' }, 0x8a2020);
  drTM('drVelO', 'drVelOT', { tile: 0.45 }, { noWet: true, key: 'drvo', afterEmissive: DR_VEL('0.4') }, 0x4a5a20);
  drTM('drVelB', 'drVelBT', { tile: 0.5 }, { noWet: true, key: 'drvb', afterEmissive: DR_VEL('0.35') }, 0x6a1020);
  drTM('drCurtain', 'drVelBT', { tile: 0.6, side: THREE.DoubleSide }, { noWet: true, key: 'drcu', vertPars: 'uniform float uTimeX; uniform float uDraft;\n', vertMain: 'transformed.x += sin(uTimeX * 0.9 + position.y * 1.7 + position.z * 2.3) * 0.007 * uDraft * clamp(3.3 - position.y, 0.0, 2.2);', extraUniforms: { uTimeX: SHU.uTime, uDraft: DR.draft }, afterEmissive: DR_VEL('0.35') }, 0x6a1020);
  drTM('drBrocade', 'drBrocT', { tile: 0.55 }, { noWet: true, key: 'drbr', afterEmissive: DR_VEL('0.12') }, 0xc8b078);
  drTM('drNeedle', 'drNeedT', { tile: 0.42 }, { noWet: true, key: 'drnd' }, 0xc09080);
  drTM('drTartan', 'drTartT', { tile: 0.42, side: THREE.DoubleSide }, { noWet: true, key: 'drtt' }, 0x7a2020);
  drTM('drMahog', 'drMahogT', { tile: 1.1 }, { noWet: true, key: 'drmh' }, 0x5a2a18);
  drTM('drMahogD', 'drMahogT', { tile: 1.1, color: 0x8a7468 }, { noWet: true, key: 'drmd' }, 0x3a1a10);
  drTM('drBurl', 'drBurlT', { tile: 0.6 }, { noWet: true, key: 'drbu' }, 0x7a4a20);
  drTM('drBrass', 'drBrassT', { tile: 0.5, metalness: 0.5, color: 0xf6ecd4, envMapIntensity: 1.8 }, { noWet: true, key: 'drbs' }, 0xc8963c);
  if (!TEX.drBrassT) MATS.drBrass.metalness = 0.9;
  drTM('drLeather', 'drLeathT', { tile: 0.5 }, { noWet: true, key: 'drle' }, 0x5a2a14);
  drTM('drLeatherG', 'drLeathT', { tile: 0.6, color: 0xb4d0a4 }, { noWet: true, key: 'drlg' }, 0x2a4a2a);
  drTM('drMarble', 'drMarbT', { tile: 1.0 }, { noWet: true, key: 'drmb' }, 0xe8e6e2);
  drTM('drMarbleG', 'drMarbT', { tile: 0.8, color: 0xb6b0a6, roughness: 1 }, { noWet: true, key: 'drsg' }, 0xb8b2a8);
  drTM('drFp', 'drFpT', { tile: 1 }, { noWet: true, key: 'drfp' }, 0xe8e6e2);
  drTM('drBrick', 'drBrickT', { tile: 0.42, color: 0xb8a498 }, { noWet: true, key: 'drbk', fragPars: 'uniform float uFireI;\n', extraUniforms: { uFireI: DR.fireI }, afterEmissive: '{ vec3 d = vWPos - vec3(' + DR.fx.toFixed(2) + ', 0.35, -3.72); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.40, 0.12) * uFireI * 4.0 * exp(-dot(d, d) * 5.0); }' }, 0x4a2a20);
  drTM('drChar', 'drCharT', { tile: 0.32 }, { noWet: true, key: 'drch', fragPars: DR_FIREP, extraUniforms: { uFireI: DR.fireI }, afterEmissive: DR_GLOW(3.2) }, 0x2a2420);
  drTM('drEmb', 'drEmbT', { tile: 0.42 }, { noWet: true, key: 'drem', fragPars: DR_FIREP, extraUniforms: { uFireI: DR.fireI }, afterEmissive: DR_GLOW(4.5) }, 0x3a2018);
  drTM('drEmb2', 'drEmbT', { tile: 0.5, color: 0x5a5450 }, { noWet: true, key: 'dre2', fragPars: DR_FIREP, extraUniforms: { uFireI: DR.fireI }, afterEmissive: DR_GLOW(0.15) }, 0x3a3430);
  drTM('drGilt', 'drGiltT', { tile: 1, metalness: 0.6, color: 0xfff2dc, envMapIntensity: 1.5 }, { noWet: true, key: 'drgl' }, 0xc89a40);
  if (!TEX.drGiltT) MATS.drGilt.metalness = 0.9;
  drTM('drCornice', 'drCorT', { tile: 1, color: 0xf2eadc, envMapIntensity: 0.5 }, { noWet: true, key: 'drco' }, 0xeee6d6);
  drTM('drBooks', 'drBooksT', { tile: 0.3 }, { noWet: true, key: 'drbo' }, 0x5a2a1a);
  drTM('drChina', 'drChinaT', { tile: 1 }, { noWet: true, key: 'drci' }, 0xf4f0ea);
  drTM('drBlueW', 'drBlueT', { tile: 1 }, { noWet: true, key: 'drbw' }, 0xe8eef8);
  [['drPEarl', 'drPEarlT', 'p1'], ['drPLady', 'drPLadyT', 'p2'], ['drPVic', 'drPVicT', 'p3'], ['drPLand', 'drPLandT', 'p4'], ['drPhotos', 'drPhotoT', 'p5'], ['drBookP', 'drBookT', 'p6'], ['drNews', 'drNewsT', 'p7']].forEach(([n, t, k]) => drTM(n, t, { tile: 1 }, { noWet: true, key: 'dr' + k }, 0x6a5a48));
  drTM('drWrapR', 'drWrapRT', { tile: 0.28 }, { noWet: true, key: 'drwr' }, 0x8a1a1a); drTM('drWrapH', 'drWrapHT', { tile: 0.3 }, { noWet: true, key: 'drwh' }, 0xeedcc0);
  drTM('drYew', 'drYewT', { tile: 1.1, envMapIntensity: 0.05 }, { noWet: true, key: 'drye' }, 0x2a4020);
  drTM('drSnow', 'drSnowT', { tile: 2.6, color: 0xf4f7fa, cast: false, envMapIntensity: 0.05 }, { noWet: true, key: 'drsn' }, 0xeef2f6);
  drTM('drBark', 'drBarkT', { tile: 0.45 }, { noWet: true, key: 'drba' }, 0x5a4a3a);
  drTM('drRattan', 'drRattanT', { tile: 0.3 }, { noWet: true, key: 'drra' }, 0x9a7a4a);
  drTM('drShade', 'drLinenT', { tile: 0.25, color: 0xf2e2c0, emissive: col(0xffb468), emissiveMap: TEX.drLinenT ? TEX.drLinenT.map : null, emissiveIntensity: 0.9, side: THREE.DoubleSide, cast: false }, { noWet: true, key: 'drsh' }, 0xf2e2c0);
  stdMat('drShadeD', { color: 0xf0e0c0, emissive: col(0xffb870), emissiveIntensity: 0.9, roughness: 0.8, side: THREE.DoubleSide, tile: 1, cast: false }, nw);
  stdMat('drCream', { color: 0xdcd0b6, roughness: 0.42, envMapIntensity: 0.6, tile: 1 }, nw); stdMat('drCreamD', { color: 0xd8cbae, roughness: 0.5, envMapIntensity: 0.6, tile: 1 }, nw);
  stdMat('drIvory', { color: 0xeee4d2, roughness: 0.92, envMapIntensity: 0.5, tile: 1 }, nw);
  stdMat('drSilver', { color: 0xeef0f2, metalness: 1.0, roughness: 0.26, envMapIntensity: 2.0, tile: 1 }, nw); stdMat('drPorc', { color: 0xfaf7f0, roughness: 0.12, tile: 1 }, nw);
  stdMat('drGold', { color: 0xe0b450, metalness: 1, roughness: 0.22, tile: 1 }, nw); stdMat('drIron', { color: 0x1c1b1a, metalness: 0.6, roughness: 0.55, envMapIntensity: 0.3, tile: 1 }, nw);
  stdMat('drSoot', { color: 0x090706, roughness: 1, tile: 1 }, nw); stdMat('drBronze', { color: 0x6a4a28, metalness: 0.85, roughness: 0.38, tile: 1 }, nw);
  stdMat('drBlack', { color: 0x0e0e0e, roughness: 0.22, tile: 1 }, nw); stdMat('drWax', { color: 0xf6f0e2, roughness: 0.6, tile: 1 }, nw); stdMat('drFelt', { color: 0x1e3a24, roughness: 1, tile: 1 }, nw);
  stdMat('drGlass', { color: 0xc8d6e0, transparent: true, depthWrite: false, opacity: 0.1, roughness: 0.04, metalness: 0.1, envMapIntensity: 1.4, side: THREE.DoubleSide, tile: 1, cast: false, receive: false }, nw);
  stdMat('drCrystal', { color: 0xf2f8fa, transparent: true, opacity: 0.3, roughness: 0.03, metalness: 0.1, envMapIntensity: 2.0, tile: 1, cast: false }, nw);
  stdMat('drWhisky', { color: 0x9a5212, transparent: true, opacity: 0.78, roughness: 0.05, tile: 1, cast: false }, nw);
  stdMat('drTea', { color: 0x5a2a0a, roughness: 0.06, tile: 1 }, nw);
  stdMat('drBulb', { color: 0xfff4e0, emissive: col(0xffd6a0), emissiveIntensity: 2, roughness: 0.3, tile: 1, cast: false }, nw);
  stdMat('drTreeBulb', { color: 0xfff2d8, emissive: col(0xffcc88), emissiveIntensity: 3, roughness: 0.3, tile: 1, cast: false }, nw);
  stdMat('drOrnR', { color: 0x8c1018, metalness: 0.55, roughness: 0.16, tile: 1 }, nw); stdMat('drOrnG', { color: 0xc8a048, metalness: 0.9, roughness: 0.2, tile: 1 }, nw); stdMat('drOrnS', { color: 0xd8dadc, metalness: 1, roughness: 0.15, tile: 1 }, nw);
  stdMat('drStar', { color: 0xe8c060, metalness: 1, roughness: 0.2, emissive: col(0x6a4a10), emissiveIntensity: 0.6, tile: 1 }, nw);
  stdMat('drRibbon', { color: 0x9a1018, roughness: 0.35, tile: 1 }, nw); stdMat('drRibbonG', { color: 0xc8a050, metalness: 0.5, roughness: 0.3, tile: 1 }, nw);
  stdMat('drTreeCore', { color: 0x10200f, roughness: 0.95, tile: 1, cast: false }, nw);
  stdMat('drOrange', { color: 0xe86a10, roughness: 0.42, tile: 1 }, { noWet: true, key: 'dror', fragPars: GLSL_NOISE, mapFrag: '#include <map_fragment>\n{ float n = vn(vWPos.xz * 900.0 + vWPos.y * 700.0); diffuseColor.rgb *= 0.85 + 0.2 * n; }' });
  stdMat('drCinnamon', { color: 0x7a3e1a, roughness: 0.8, tile: 1 }, nw); stdMat('drClove', { color: 0x2a160c, roughness: 0.9, tile: 1 }, nw);
  stdMat('drMirror', { color: 0xd8d2c4, metalness: 1, roughness: 0.05, tile: 1, cast: false }, { noWet: true, key: 'drmi', fragPars: GLSL_NOISE, mapFrag: '#include <map_fragment>\n{ float n = vn(vWPos.yz * 9.0 + vWPos.x) * 0.6 + vn(vWPos.yz * 31.0) * 0.4; diffuseColor.rgb *= 0.8 + 0.2 * smoothstep(0.35, 0.7, n); }' });
  stdMat('drStone', { color: 0xb4aea4, roughness: 0.92, envMapIntensity: 0.05, tile: 1 }, nw);
  stdMat('drPlainSnow', { color: 0xf0f3f7, roughness: 0.85, envMapIntensity: 0.05, tile: 1, cast: false }, nw);
  stdMat('drDial', { map: TEX.drDial, roughness: 0.4, tile: 1 }, nw); stdMat('drDialL', { map: TEX.drDialL, roughness: 0.4, tile: 1 }, nw);
  stdMat('drHand', { color: 0x141416, metalness: 0.6, roughness: 0.35, tile: 1, cast: false }, nw);
  stdMat('drLetters', { map: TEX.drLetters, roughness: 0.85, tile: 1 }, nw); stdMat('drShortb', { map: TEX.drShortb, roughness: 0.8, tile: 1 }, nw);
  stdMat('drFringeG', { map: TEX.drFringe, color: 0xc49a48, metalness: 0.5, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.5, tile: 1, cast: false }, nw);
  stdMat('drFringe', { map: TEX.drFringe, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1, tile: 1, cast: false }, nw);
  stdMat('drFender', { map: TEX.drBrassT ? TEX.drBrassT.map : null, alphaMap: TEX.drPierce, alphaTest: 0.5, color: 0xf0d8a8, metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide, tile: 1 }, nw);
  const alpha = (name, t, extra, key) => stdMat(name, Object.assign({ map: t || null, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.8, tile: 1, cast: false }, extra || {}), { noWet: true, key });
  alpha('drOak', DR.img.oak, { roughness: 1, envMapIntensity: 0.05 }, 'drak'); alpha('drLime', DR.img.lime, { roughness: 1, envMapIntensity: 0.05 }, 'drli'); alpha('drCedar', DR.img.cedar, { roughness: 1, envMapIntensity: 0.05 }, 'drce');
  alpha('drFlW', DR.img.flW, { roughness: 0.6 }, 'drfw'); alpha('drFlR', DR.img.flR, { roughness: 0.6 }, 'drfr'); alpha('drHolly', DR.img.holly, { roughness: 0.4 }, 'drho');
  alpha('drGarland', DR.img.garland, { roughness: 0.55 }, 'drga');
  // v59: the garland's free ends (the drops beside the chimneypiece, the run along the shelf) thin out instead of ending in a cut:
  // aTip runs 1 → 0 over the last 14 cm and raises a threshold on the foliage's local density, so the sparse sprigs at the edges
  // go first and the dense core last (drGarRun, 47).
  stdMat('drGarlandT', { map: DR.img.garland || null, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.55, tile: 1, cast: false }, { noWet: true, key: 'drgt',
    vertPars: 'attribute float aTip; varying float vTip;\n', vertMain: 'vTip = aTip;\n', fragPars: 'varying float vTip;\n',
    afterMap: `#ifdef USE_MAP
    { vec2 o = vec2(0.028, 0.06); float dn = (texture2D(map, vUv + vec2(o.x, 0.0)).a + texture2D(map, vUv - vec2(o.x, 0.0)).a + texture2D(map, vUv + vec2(0.0, o.y)).a + texture2D(map, vUv - vec2(0.0, o.y)).a) * 0.25;
      dn = mix(dn, diffuseColor.a, 0.4) * (1.2 - 1.1 * abs(vUv.y - 0.5)); float th = (1.0 - vTip) * 1.08;
      diffuseColor.a *= mix(1.0, smoothstep(-0.03, 0.03, dn - th), clamp(th * 25.0, 0.0, 1.0)); }
    #endif\n` }); alpha('drSpruce', DR.img.spruce, { roughness: 0.8, alphaTest: 0.5 }, 'drsp');
  if (MATS.drSpruce) MATS.drSpruce.color.setRGB(1.45, 1.7, 1.45);
  alpha('drRose', DR.img.rose, { roughness: 0.9, side: THREE.FrontSide, color: 0xfff8ee, alphaTest: 0.3 }, 'drro');
  drGardenMats();
}
// ---------- geometry helpers ----------
// a builder that places pieces in an object's own frame (local +z is its front)
// a strip whose texture runs along its length: rep = metres per repeat
// position an object that faces into the room on a wall: a = coordinate along the wall, off = distance out from it
// a wall rectangle with world-aligned texture coordinates (so pieces around openings line up)
// a rectangle of gilt beading on a wall
// a gilt picture frame with its canvas (r = texture rectangle of the painting)
