// ===================== 101 ZERMATT: THE CHALET (constants, textures, materials, helpers, the top floor's shell under the roof, the glazed gable,
// the balcony and its carved balustrade, the roof under snow, the chalet's lower storeys seen from the balcony) =====================
// The top floor of an old chalet at Ried, on the slope above the village's east side, a few days before Christmas (21 December).
// World: the floor y = 0 (about 1840 m above the sea), -Z faces the Matterhorn (bearing ZM.BEAR, about 236, 9.5 km away), +X is roughly
// north-west (down the valley, the church and the station), -X south-east (the Gornergrat railway climbing the left-hand slope).
// The room is x -4.6..4.6, z 0..9 under a pitched ceiling (knee walls 1.7 m, ridge 4.9 m); the gable at z = 0 is glazed from floor to
// ridge in a larch frame, with a sliding door onto the balcony (z -2.5..0, the full width, under the roof's deep overhang).
const ZM = { BEAR: 236, EL0: 1840, R: { x0: -4.6, x1: 4.6, z0: 0, z1: 9.0 }, KN: 1.7, RG: 4.9, WX: 4.85, TR: 2.3, GY: -9.6,
  BAL: { x0: -4.85, x1: 4.85, z0: -2.5, z1: -0.1 }, POSTS: [-2.75, -0.95, 0.95, 2.75], DOOR: [0.0, 0.95], OUT: { z0: -2.95, z1: 9.85, eave: 5.85, top: 5.25, th: 0.28, snow: 0.36 },
  FIRE: { x0: 3.6, z0: 3.0, z1: 4.8 }, seatB: [0.95, -1.15], seatB2: [-1.25, -1.15], seatS: [-0.45, 4.3], seatR: [-2.15, 3.3], seatA: [2.15, 2.05], seatT: [-2.05, 6.15],
  bed: [2.6, 7.9], tree: [-3.0, 1.35], chand: [0, 3.0], ready: false };
const zmCeil = x => ZM.RG - (ZM.RG - ZM.KN) * Math.abs(x) / ZM.R.x1;            // the board ceiling's height over x (inside)
const zmRoofY = x => ZM.OUT.top - (ZM.RG - ZM.KN) / ZM.R.x1 * Math.abs(x);        // the roof's outer surface (under the snow)
const ZMT = { ok: false, n: 0 }, ZMT2 = { ok: false, n: 0 }, ZMI = {};
function zmRng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
// real offsets (metres east, north of the chalet) to the scene, and back
function zmXZ(E, N) { const b = ZM.BEAR * DEG, cb = Math.cos(b), sb = Math.sin(b); return [E * cb - N * sb, -(N * cb + E * sb)]; }
function zmToEN(x, z) { const b = ZM.BEAR * DEG, cb = Math.cos(b), sb = Math.sin(b); return [x * cb - z * sb, -x * sb - z * cb]; }
// ---------- textures: Ollie's two sheets (100), tiles copied from Lyngen and the country house, the shared library ----------
function zmTexLoad() {
  if (typeof ZM_TEXP === 'undefined') return null;
  const F = v => () => v, R = phRough;
  return (async () => {
    await phLoad(ZM_TEXP, {
      zirbe: ['zmZirbeT', { k: 0.7, rough: F(0.62) }], beam: ['zmBeamT', { k: 1.5, rough: F(0.78), draw: phFilter('saturate(0.3) brightness(1.22) contrast(0.8)') }], floorL: ['zmFloorT', { k: 0.9, rough: R(0.42, 0.16), draw: phFilter('saturate(0.46) brightness(1.06) contrast(0.88)') }],
      gneiss: ['zmGneissT', { k: 1.5, rough: F(0.82) }], loden: ['zmLodenT', { k: 0.7, rough: F(0.96) }], check: ['zmCheckT', { k: 0.45, rough: F(0.9) }],
      cable: ['zmCableT', { k: 1.4, rough: F(0.96) }], chest: ['zmChestT', { k: 0.7, rough: F(0.72), clampT: true }], logs: ['zmLogsT', { k: 1.4, rough: F(0.86) }],
      slabs: ['zmSlabsT', { k: 1.5, rough: F(0.86) }], rockS: ['zmRockT', { k: 1.0, rough: F(0.82) }], forestT: ['zmForestT', { k: 0.5, rough: F(0.92) }],
      sheep: ['zmSheepT', { k: 1.1, rough: F(0.96) }], sdeck: ['zmDeckT', { k: 0.9, rough: F(0.72) }], charlog: ['zmCharT', { k: 1.2, rough: F(0.9) }], embers: ['zmEmberT', { k: 0.6, rough: F(0.9) }],
      logsB: ['zmLogsBT', { k: 1.3, rough: F(0.85) }], tartan: ['zmTartanT', { k: 0.5, rough: F(0.92) }], books: ['zmBooksT', { k: 0.6, rough: F(0.8) }],
      wrapR: ['zmWrapRT', { k: 0.3, rough: F(0.45) }], wrapH: ['zmWrapHT', { k: 0.3, rough: F(0.45) }], boucle: ['zmBoucleT', { k: 1.0, rough: F(0.97) }], snowF: ['zmSnowFT', { k: 0.5, rough: F(0.7) }],
      snow: ['zmSnowT', { k: 0.6, rough: F(0.72) }], leather: ['zmLeatherT', { k: 0.8, rough: R(0.5, 0.2) }], linen: ['zmLinenT', { k: 0.5, rough: F(0.95) }],
      brass: ['zmBrassT', { k: 0.6, fine: 2, rough: (i, L) => clamp(0.3 + (0.48 - L) * 0.6, 0.18, 0.5) }], bark: ['zmBarkT', { k: 1.2, rough: F(0.9) }], velvet: ['zmVelT', { k: 0.5, rough: F(0.78) }]
    }, ZMT);
    // cut-outs keep their alpha: the cowhide, the balustrade, icicles, the snowy larch and spruces, a chalet and a granary for far away, garland,
    // holly, and (from the shared extra sheet) a spruce branch for the Christmas tree
    for (const k of ['cowhide', 'balus', 'icicle', 'larch', 'spruce', 'spruce2', 'chalet', 'stadel', 'garland', 'holly']) { const im = await kitImg(ZM_TEXP[k]); if (im) { ZMI[k] = im; PH_IMG['zm_' + k] = im; } }
    if (typeof EX_TEXP !== 'undefined' && EX_TEXP.spruce) { const im = await kitImg(EX_TEXP.spruce); if (im) ZMI.branch = im; }
  })();
}
// ---------- canvas textures: the cuckoo clock's dial, a welcome card, an old resort poster, a book, the church clock ----------
function zmCanvasTex() {
  // the cuckoo clock: a carved-bone dial with Roman hours and pierced hands
  { const S = 256, [c, g] = kitCv(S, S); g.fillStyle = '#efe6d2'; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.fill(); g.strokeStyle = '#3a2a18'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#2a1e12'; g.font = '600 26px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; R.forEach((t, i) => { const a = i / 12 * TAU; g.save(); g.translate(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); g.rotate(a); g.fillText(t, 0, 0); g.restore(); });
    g.lineCap = 'round'; g.strokeStyle = '#1a120a'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(-0.55) * 52, 128 - Math.cos(-0.55) * 52); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(2.1) * 80, 128 - Math.cos(2.1) * 80); g.stroke(); g.fillStyle = '#1a120a'; g.beginPath(); g.arc(128, 128, 7, 0, TAU); g.fill();
    TEX.zmDial = canvasTex(c); }
  // the welcome card on the coffee table
  { const [c, g] = kitCv(384, 256); g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, 384, 256); g.strokeStyle = '#a3262a'; g.lineWidth = 5; g.strokeRect(10, 10, 364, 236);
    g.fillStyle = '#a3262a'; g.font = 'italic 34px Georgia, serif'; g.textAlign = 'center'; g.fillText('Willkommen,', 192, 92); g.fillText('Mr Trimble', 192, 138);
    g.fillStyle = '#5a4a3a'; g.font = '16px Georgia, serif'; g.fillText('The fire is laid and the fondue is on.', 192, 186); g.fillText('Frohe Weihnachten from all at the chalet', 192, 210);
    // an edelweiss
    g.save(); g.translate(192, 40); g.fillStyle = '#e8e4da'; g.strokeStyle = '#8a8a7a'; g.lineWidth = 1; for (let k = 0; k < 8; k++) { g.rotate(TAU / 8); g.beginPath(); g.ellipse(0, -11, 4, 10, 0, 0, TAU); g.fill(); g.stroke(); } g.fillStyle = '#c8b860'; g.beginPath(); g.arc(0, 0, 4.5, 0, TAU); g.fill(); g.restore();
    TEX.zmCard = canvasTex(c); }
  // an old resort poster for the back wall: a peak in flat colour over a blue sky and lettering (an original design)
  { const W = 320, H = 448, [c, g] = kitCv(W, H); const gr = g.createLinearGradient(0, 0, 0, H * 0.7); gr.addColorStop(0, '#1e4f8a'); gr.addColorStop(1, '#8fbce0'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f6efe0'; g.beginPath(); g.moveTo(40, 330); g.lineTo(150, 90); g.lineTo(168, 98); g.lineTo(190, 150); g.lineTo(280, 330); g.closePath(); g.fill();
    g.fillStyle = '#c9b8a0'; g.beginPath(); g.moveTo(150, 90); g.lineTo(168, 98); g.lineTo(178, 210); g.lineTo(120, 330); g.lineTo(40, 330); g.closePath(); g.fill();
    g.fillStyle = '#2e5a3a'; g.beginPath(); g.moveTo(0, 360); for (let x = 0; x <= W; x += 16) g.lineTo(x, 300 + (x % 32 ? 10 : -14) + Math.sin(x * 0.05) * 8); g.lineTo(W, 360); g.closePath(); g.fill();
    g.fillStyle = '#c0282c'; g.fillRect(0, 360, W, 88); g.fillStyle = '#fff6e6'; g.font = '700 40px Georgia, serif'; g.textAlign = 'center'; g.fillText('ZERMATT', W / 2, 408); g.font = '15px Georgia, serif'; g.fillText('1620 m · Valais · Suisse', W / 2, 432);
    TEX.zmPoster = canvasTex(c); }
  // a book's cover (left open on the side table it shows its pages instead)
  { const [c, g] = kitCv(256, 360); g.fillStyle = '#23462e'; g.fillRect(0, 0, 256, 360); g.strokeStyle = '#d8c070'; g.lineWidth = 3; g.strokeRect(16, 16, 224, 328); g.fillStyle = '#e8d488'; g.font = '700 26px Georgia, serif'; g.textAlign = 'center';
    g.fillText('The Ascent', 128, 150); g.font = 'italic 18px Georgia, serif'; g.fillText('of the Matterhorn', 128, 182); g.font = '14px Georgia, serif'; g.fillText('1865', 128, 300); TEX.zmBook = canvasTex(c); }
  { const [c, g] = kitCv(256, 256); g.fillStyle = '#f6efe2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#4a4036'; for (let i = 0; i < 22; i++) g.fillRect(18 + (i % 2) * 2, 22 + i * 10, 96 + ((i * 37) % 17), 2.2); for (let i = 0; i < 22; i++) g.fillRect(142, 22 + i * 10, 92 - ((i * 23) % 13), 2.2);
    g.fillStyle = '#d8ccb8'; g.fillRect(126, 0, 4, 256); TEX.zmPages = canvasTex(c); }
  // the church clock: black face, gold hands and numerals
  { const S = 128, [c, g] = kitCv(S, S); g.fillStyle = '#121418'; g.beginPath(); g.arc(64, 64, 62, 0, TAU); g.fill(); g.strokeStyle = '#d8b050'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#d8b050';
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.fillRect(64 + Math.sin(a) * 50 - 2, 64 - Math.cos(a) * 50 - 6, 4, 12); } g.strokeStyle = '#d8b050'; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + 30 * Math.sin(-1.6), 64 - 30 * Math.cos(-1.6)); g.stroke(); g.beginPath(); g.moveTo(64, 64); g.lineTo(64, 20); g.stroke();
    TEX.zmChDial = canvasTex(c); }
}
// ---------- materials ----------
function zmMats() {
  const nw = { noWet: true, key: 'zmp' }, S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.85 : r, metalness: 0, tile: 1 }, x || {}), nw);
  const TM = (n, t, tile, x, fb, key) => kitTM(n, t, Object.assign({ tile }, x || {}), { noWet: true, key: key || 'zmt' }, fb);
  // the room: stone-pine panelling on the walls and the ceiling boards (the ceiling a shade warmer and darker with age), hewn larch beams,
  // wide oiled larch boards on the floor, the fireplace's split gneiss
  TM('zmZirbe', 'zmZirbeT', 0.86, { envMapIntensity: 0.55, color: 0xf4f0ea }, 0xd8b080); TM('zmZirbeC', 'zmZirbeT', 0.86, { envMapIntensity: 0.45, color: 0xe8dccc }, 0xc89a68);
  TM('zmBeam', 'zmBeamT', 1.3, { envMapIntensity: 0.45, color: 0xc6b8a6 }, 0x8a5a34); TM('zmBeamD', 'zmBeamT', 1.3, { envMapIntensity: 0.1, color: 0x7c6a58 }, 0x5a3a24);
  { const m = TM('zmFloor', 'zmFloorT', 0.8, { envMapIntensity: 0.85, color: 0xdccdb8 }, 0xb07a48); if (m && m.normalScale) m.normalScale.set(0.6, 0.6); }
  TM('zmGneiss', 'zmGneissT', 1.4, { envMapIntensity: 0.4 }, 0x7a7670); TM('zmGneissD', 'zmGneissT', 1.4, { envMapIntensity: 0.2, color: 0x6a645e }, 0x4a4642);
  // fabrics and leather
  TM('zmLoden', 'zmLodenT', 0.4, { envMapIntensity: 0.4, color: 0xd8e8c0 }, 0x3e4a22); MATS.zmLoden.color.multiplyScalar(2.1); TM('zmCheck', 'zmCheckT', 0.36, { envMapIntensity: 0.4 }, 0xa02424); TM('zmCable', 'zmCableT', 0.3, { envMapIntensity: 0.4 }, 0xe8dcc4);
  TM('zmSheep', 'zmSheepT', 0.42, { envMapIntensity: 0.35 }, 0xece2cc); TM('zmTartan', 'zmTartanT', 0.5, { envMapIntensity: 0.4 }, 0x8a2020); TM('zmBoucle', 'zmBoucleT', 0.5, { envMapIntensity: 0.4, color: 0xfffaf2 }, 0xe8e0d0);
  TM('zmLeather', 'zmLeatherT', 0.5, { envMapIntensity: 0.6, color: 0xc89070 }, 0x6a3a1e); TM('zmLinen', 'zmLinenT', 0.4, { color: 0xfffcf6, envMapIntensity: 0.4 }, 0xf2ece0);
  TM('zmVel', 'zmVelT', 0.4, { envMapIntensity: 0.45 }, 0x7a1018); TM('zmChest', 'zmChestT', 1, { envMapIntensity: 0.35 }, 0x4a6a6a);
  TM('zmBrass', 'zmBrassT', 0.4, { metalness: 0.85, envMapIntensity: 1.0 }, 0xc8a464); TM('zmBooks', 'zmBooksT', 1, { envMapIntensity: 0.35 }, 0x6a4a3a);
  TM('zmWrapR', 'zmWrapRT', 0.4, { envMapIntensity: 0.6 }, 0x9a1a1a); TM('zmWrapH', 'zmWrapHT', 0.4, { envMapIntensity: 0.6 }, 0x1a4a2a); TM('zmLogsB', 'zmLogsBT', 0.7, { envMapIntensity: 0.2 }, 0x8a6a4a);
  TM('zmChar', 'zmCharT', 0.5, { envMapIntensity: 0.1 }, 0x2a2420); stdMat('zmEmber', { map: TEX.zmEmberT ? TEX.zmEmberT.map : null, color: col(0xffffff), emissive: col(0xff6a20), emissiveMap: TEX.zmEmberT ? TEX.zmEmberT.map : null, emissiveIntensity: 1.6, roughness: 0.9, tile: 0.5, cast: false }, nw);
  S('zmIron', 0x1c1b1a, 0.5, { metalness: 0.6, envMapIntensity: 0.6 }); S('zmBlack', 0x121110, 0.4); S('zmPewter', 0x9a9a96, 0.35, { metalness: 0.8, envMapIntensity: 0.8 }); S('zmCopper', 0xb86a40, 0.3, { metalness: 0.9, envMapIntensity: 0.9 });
  S('zmCeram', 0xb83224, 0.35, { envMapIntensity: 0.6 }); S('zmCeramW', 0xf2ece0, 0.25, { envMapIntensity: 0.7 }); S('zmPorc', 0xf8f6f2, 0.15, { envMapIntensity: 0.8 });
  S('zmGlass', 0xdfe8ee, 0.03, { transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 0.55 });
  S('zmGlassC', 0xe8f0f2, 0.04, { transparent: true, opacity: 0.3, depthWrite: false, cast: false, envMapIntensity: 1.5 });
  S('zmWine', 0x5a0a14, 0.05, { transparent: true, opacity: 0.85, depthWrite: false, cast: false }); S('zmCocoa', 0x3a2214, 0.3); S('zmCream', 0xf4ecdc, 0.6); S('zmCheese', 0xf0d890, 0.35, { emissive: col(0x402800), emissiveIntensity: 0.05 });
  S('zmBread', 0xc8904c, 0.85); S('zmOrange', 0xf07a1a, 0.55); S('zmWineW', 0xf0e0a0, 0.05, { transparent: true, opacity: 0.7, depthWrite: false, cast: false }); S('zmWhisky', 0xc8701c, 0.05, { transparent: true, opacity: 0.75, depthWrite: false, cast: false }); S('zmPaperW', 0xf6f0e2, 0.9); S('zmRed', 0xa8181c, 0.6); S('zmGreen', 0x2a4a26, 0.7);
  S('zmGold', 0xd8b06a, 0.3, { metalness: 0.85, envMapIntensity: 1.0 }); S('zmSilver', 0xd8d8d8, 0.2, { metalness: 0.9, envMapIntensity: 1.0 }); S('zmStraw', 0xe8c878, 0.7); S('zmBauble', 0xa8141c, 0.18, { metalness: 0.5, envMapIntensity: 1.2 });
  S('zmBaubleG', 0xd8b048, 0.2, { metalness: 0.8, envMapIntensity: 1.2 }); S('zmTreeCore', 0x0e1c10, 0.95, { cast: false }); S('zmRibbon', 0xb01c22, 0.5, { envMapIntensity: 0.6 }); S('zmRibbonG', 0xd8b048, 0.4, { metalness: 0.5 });
  // lamps, candles, bulbs (driven in zmEnvPost)
  S('zmShade', 0xf6e6c8, 0.9, { side: THREE.DoubleSide, emissive: col(0xffc98c), emissiveIntensity: 0.05, cast: false }); S('zmBulb', 0xfff4dc, 0.5, { emissive: col(0xffd6a0), emissiveIntensity: 0.2, cast: false });
  S('zmFlame', 0xffd080, 0.5, { emissive: col(0xffa040), emissiveIntensity: 0, cast: false }); S('zmWax', 0xf6efe2, 0.55, { emissive: col(0xffb060), emissiveIntensity: 0.1, cast: false });
  S('zmTreeBulb', 0xfff2d8, 0.3, { emissive: col(0xffcc88), emissiveIntensity: 2, cast: false }); S('zmFondueF', 0x7ab0ff, 0.5, { emissive: col(0x4a80ff), emissiveIntensity: 0, cast: false, transparent: true, opacity: 0.8, depthWrite: false });
  // the painted things: the dial, the card, the poster, the book
  for (const [n, t, r] of [['zmDialM', 'zmDial', 0.5], ['zmCardM', 'zmCard', 0.8], ['zmPosterM', 'zmPoster', 0.7], ['zmBookM', 'zmBook', 0.7], ['zmPagesM', 'zmPages', 0.9], ['zmChDialM', 'zmChDial', 0.5]])
    if (TEX[t]) stdMat(n, { map: TEX[t], roughness: r, tile: 1, envMapIntensity: 0.3 }, nw); else S(n, 0xf0eadc, r);
  // cut-outs: the cowhide, the balustrade boards (double-sided), icicles, garland and holly
  for (const [n, k, o, rep] of [['zmCow', 'cowhide', { roughness: 0.85, envMapIntensity: 0.3 }], ['zmBalus', 'balus', { roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.15, color: 0xe8d8c8 }, true],
    ['zmIcicle', 'icicle', { roughness: 0.08, side: THREE.DoubleSide, envMapIntensity: 1.2, color: 0xf0f6ff }, true], ['zmGarland', 'garland', { roughness: 0.7, side: THREE.DoubleSide, envMapIntensity: 0.3 }, true],
    ['zmHolly', 'holly', { roughness: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.4 }], ['zmBranch', 'branch', { roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.2, color: 0xd8e8d0 }]]) {
    const im = ZMI[k]; if (!im) { S(n, 0x6a6a5a, 0.8, { side: THREE.DoubleSide }); continue; } const t = kitImgTex(im, rep); stdMat(n, Object.assign({ map: t, transparent: false, alphaTest: 0.4, tile: 1 }, o), { noWet: true, key: 'zmo', a2c: true }); }
  // outside: the chalet's sun-blackened logs, the white-rendered stone ground floor, the roof slabs, snow on the roof and the deck, the deck's
  // planks, shutters, window glass dark and lit
  TM('zmLogs', 'zmLogsT', 1.0, { envMapIntensity: 0.06, color: 0xffeedd }, 0x3a2a1e); TM('zmSlabs', 'zmSlabsT', 1.8, { envMapIntensity: 0.06 }, 0x6a6a68);
  S('zmRender', 0xece8e0, 0.92, { envMapIntensity: 0.06 }); TM('zmDeck', 'zmDeckT', 1.6, { envMapIntensity: 0.1, color: 0xf4ece4 }, 0x8a7a6a);
  TM('zmSnow', 'zmSnowT', 1.6, { envMapIntensity: 0.12, color: 0xf8faff }, 0xf2f4f8); TM('zmSnowD', 'zmSnowT', 1.2, { envMapIntensity: 0.12, color: 0xf4f6fa }, 0xeef0f4);
  S('zmShutR', 0x8a2a22, 0.75, { envMapIntensity: 0.05 }); S('zmShutW', 0xe8e0d0, 0.75, { envMapIntensity: 0.05 }); S('zmWinD', 0x101418, 0.12, { envMapIntensity: 0.3, metalness: 0.3 });
  S('zmWinL', 0x2a2014, 0.3, { emissive: col(0xffb866), emissiveIntensity: 0, envMapIntensity: 0.1 }); S('zmSlate', 0x3c3e44, 0.6, { envMapIntensity: 0.08 });
  zmLite();
}
// headset budget: one roughness number a material, no fine bumps on boards and cloth, and no site map indoors (the baked light knows the contact shade)
function zmLite() {
  const stub = 'vec2 sUV=vec2(0.0); float inSite=0.0; vec4 siteS=vec4(1.0,0.0,0.0,1.0); float hab=9.0; float aoK=0.0; float covK=0.0;', out = /^zm(Snow|SnowD|Deck|Logs|Slabs|Render|Shut|Win|Slate|Icicle|V)/;
  for (const n in MATS) { const m = MATS[n]; if (!/^zm/.test(n) || !m || !m.isMeshStandardMaterial) continue;
    if (m.roughnessMap) { const v = m.roughnessMap.userData && m.roughnessMap.userData.mean; m.roughness = Math.min(1, m.roughness * (v === undefined ? 0.8 : v)); m.roughnessMap = null; }
    if (/^zm(Zirbe|ZirbeC|BeamD|Linen|Loden|Check|Tartan|Wrap.|Books|Vel|Logs|LogsB|Slabs|Char|Leather)$/.test(n)) m.normalMap = null;
    if (out.test(n)) continue; const o = m.onBeforeCompile, ck = m.customProgramCacheKey.bind(m); m.onBeforeCompile = sh => { o(sh); sh.fragmentShader = sh.fragmentShader.replace(PATCH_SITE, () => stub); }; m.customProgramCacheKey = () => ck() + 'ns'; } }
// ---------- helpers (world coordinates) ----------
function zmBox(x0, x1, y0, y1, z0, z1, mat, B, o) { const g = boxF(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)), h = y1 - y0;
  // a post: the grain runs up it, not across
  if (/^zmBeam/.test(mat.name || '') || mat === MATS.zmBeam || mat === MATS.zmBeamD) if (h > 0.6 && h > 3 * Math.max(x1 - x0, z1 - z0)) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getY(i), u.getX(i)); }
  (B || SB).add(g, mat, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), o); }
// a floor quad with metric UVs; rot: boards along z instead of x
function zmFloor(x0, x1, z0, z1, mat, y, B, rot) { const w = x1 - x0, d = z1 - z0, g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) { const X = (x0 + x1) / 2 + p.getX(i), Z = (z0 + z1) / 2 + p.getZ(i); if (rot) uv.setXY(i, -Z, X); else uv.setXY(i, X, -Z); }
  g.userData.metric = true; (B || SB).add(g, mat, mtx((x0 + x1) / 2, y === undefined ? 0.002 : y, (z0 + z1) / 2), { uvOff: [0, 0] }); }
// box-projected metric UVs on any geometry (in its own frame)
function zmUV(g) { const p = g.attributes.position, n = g.attributes.normal || (g.computeVertexNormals(), g.attributes.normal), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else uv.setXY(i, p.getX(i), p.getY(i)); }
  g.userData.metric = true; return g; }
const zmRB = (w, h, d, r, seg) => zmUV(roundBoxG(w, h, d, r, seg || 3));
// a flat polygon in the plane z = zc (points [x, y]), facing +z (or -z with back), metric UVs (x, y)
function zmPolyZ(pts, zc, back) { const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ShapeGeometry(sh); const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), p.getY(i)); if (back) { g.rotateY(PI); g.translate(0, 0, zc); } else g.translate(0, 0, zc); g.userData.metric = true; return g; }
// a strip of roof or ceiling: the line (x0, y0)-(x1, y1) swept along z from z0 to z1; uv u along z, v down the slope (metres); up: faces up, else down
function zmSlopeG(x0, y0, x1, y1, z0, z1, up) { const L = Math.hypot(x1 - x0, y1 - y0), g = new THREE.BufferGeometry(), pos = [x0, y0, z0, x1, y1, z0, x1, y1, z1, x0, y0, z1], uv = [z0, 0, z0, L, z1, L, z1, 0];
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  // winding so the face points up (or down)
  const nx = -(y1 - y0), ny = x1 - x0, upSide = ny > 0 ? 1 : -1; g.setIndex(((up ? 1 : -1) * upSide) * (z1 - z0) > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); g.userData.metric = true; return g; }
// a hewn beam between two points (w wide, h deep), box-projected UVs
function zmBeamAB(B, mat, a, b, w, h, up) { const r = beamM(a[0], a[1], a[2], b[0], b[1], b[2], up ? up[0] : 0, up ? up[1] : 1, up ? up[2] : 0); B.add(zmUV(boxG(r.L, h, w)), mat, r.m); }
// ---------- the room's shell ----------
function zmShell() {
  const M = MATS, R = ZM.R, B = SB, KN = ZM.KN, RG = ZM.RG, X1 = R.x1;
  // the floor: wide larch boards running out towards the glass; a larch skirting along the knee walls and the back wall
  zmFloor(R.x0, R.x1, R.z0, R.z1, M.zmFloor, 0.002, B, true);
  zmBox(R.x0 - 0.3, R.x1 + 0.3, -0.45, -0.005, R.z0 - 0.1, R.z1 + 0.3, M.zmBeamD, B);
  // knee walls (x = +-4.6): stone-pine panelling to 1.7 m, logs outside
  for (const s of [-1, 1]) { const W = kitWall('x', s * X1, -s); kitWallRect(B, W, R.z0, R.z1, 0, KN, M.zmZirbe, 0.004);
    const sk = kitOnWall(W, (R.z0 + R.z1) / 2, 0.06, 0.012); B.add(boxF(0.024, 0.12, R.z1 - R.z0), M.zmBeam, mtx(sk.x, sk.y, sk.z));
    zmBox(s > 0 ? X1 + 0.012 : -ZM.WX, s > 0 ? ZM.WX : -X1 - 0.012, -0.3, KN + 0.25, -0.12, R.z1 + 0.25, M.zmLogs, B); }
  // the back wall (z = 9): stone-pine panelling up to the ceiling line, logs outside; the door to the stairs and the bathroom (closed)
  { const pts = [[R.x0, 0], [R.x1, 0], [R.x1, KN], [0, RG], [R.x0, KN]]; B.add(zmPolyZ(pts, R.z1, true), M.zmZirbe, null);
    const po = [[-ZM.WX, -0.3], [ZM.WX, -0.3], [ZM.WX, KN + 0.25], [0, RG + 0.35], [-ZM.WX, KN + 0.25]]; B.add(zmPolyZ(po, R.z1 + 0.25, false), M.zmLogs, null);
    const Wb = kitWall('z', R.z1, -1), sk = kitOnWall(Wb, 0, 0.06, 0.012); B.add(boxF(R.x1 - R.x0, 0.12, 0.024), M.zmBeam, mtx(sk.x, sk.y, sk.z));
    const dx0 = -3.6, dx1 = -2.7, dh = 2.02, dm = (dx0 + dx1) / 2, dp = kitOnWall(Wb, dm, dh / 2, 0.025); B.add(boxF(dx1 - dx0, dh, 0.045), M.zmBeam, mtx(dp.x, dp.y, dp.z));
    for (const [y0, y1] of [[0.18, 0.95], [1.1, 1.85]]) { const q = kitOnWall(Wb, dm, (y0 + y1) / 2, 0.052); B.add(boxF(dx1 - dx0 - 0.2, y1 - y0, 0.012), M.zmZirbe, mtx(q.x, q.y, q.z)); }
    for (const a of [dx0 - 0.05, dx1 + 0.05]) { const q = kitOnWall(Wb, a, dh / 2 + 0.04, 0.03); B.add(boxF(0.1, dh + 0.08, 0.06), M.zmBeamD, mtx(q.x, q.y, q.z)); }
    { const q = kitOnWall(Wb, dm, dh + 0.1, 0.03); B.add(boxF(dx1 - dx0 + 0.2, 0.12, 0.06), M.zmBeamD, mtx(q.x, q.y, q.z)); }
    { const q = kitOnWall(Wb, dx1 - 0.12, 1.02, 0.08); B.add(boxF(0.04, 0.16, 0.025), M.zmIron, mtx(q.x, q.y, q.z)); B.add(boxF(0.12, 0.022, 0.03), M.zmIron, mtx(q.x - 0.04, q.y + 0.03, q.z + 0.02)); }
    colRect(dm, R.z1 - 0.05, 0.5, 0.06, 0, 'door'); }
  // the ceiling: stone-pine boards on the two slopes, on rafters every 0.85 m, two purlins a side and the ridge beam (all running on out
  // over the balcony to the roof's edge), collar ties with king posts at z 3 and 6
  for (const s of [-1, 1]) B.add(zmSlopeG(s * X1, KN, 0, RG, R.z0, R.z1, false), M.zmZirbeC, null);
  const zo = ZM.OUT.z0 + 0.06, ang = Math.atan2(RG - KN, X1);
  for (const s of [-1, 1]) {
    for (let z = zo + 0.1; z < R.z1 - 0.05; z += 0.85) { if (Math.abs(z) < 0.12) continue; const a = [s * (X1 + 0.9), zmCeil(X1 + 0.9) - 0.08, z], b = [s * 0.12, RG - 0.08 - 0.12 * Math.tan(ang), z]; zmBeamAB(B, z > 0 ? M.zmBeam : M.zmBeamD, a, b, 0.11, 0.15, [-s * Math.sin(ang), Math.cos(ang), 0]); }
    for (const px of [1.55, 3.1]) { const y = zmCeil(px) - 0.16 - 0.13; zmBox(s * px - 0.1, s * px + 0.1, y - 0.13, y + 0.13, zo, R.z1, M.zmBeam, B); } }
  zmBox(-0.13, 0.13, RG - 0.16 - 0.32, RG - 0.16, zo, R.z1, M.zmBeam, B);
  for (const zc of [3.0, 6.0]) { zmBox(-1.95, 1.95, 3.18, 3.42, zc - 0.11, zc + 0.11, M.zmBeam, B); zmBox(-0.1, 0.1, 3.42, RG - 0.48, zc - 0.1, zc + 0.1, M.zmBeam, B);
    for (const s of [-1, 1]) zmBeamAB(B, M.zmBeam, [s * 0.09, 3.85, zc], [s * 1.0, RG - 0.16 - 0.08 - 1.0 * Math.tan(ang) + 0.05, zc], 0.12, 0.12); }
  // the glazed gable (z = 0): a larch frame (corner posts and four posts up to the roof, a tie at 2.3 m in the outer bays only, a head over the
  // door bay with a post above it to the ridge, the sill); glass from the floor to the roof line in the middle bays, so nothing crosses the
  // Matterhorn from the sofa or the bed; a tall sliding door in the middle bay, its right leaf drawn back behind the left one
  const FR = M.zmBeam, TR = ZM.TR, DH = 2.75, P = [-X1, ...ZM.POSTS, X1], xt = X1 * (RG - TR) / (RG - KN);   // the tie meets the slope at |x| = xt
  zmBox(-ZM.WX, ZM.WX, -0.02, 0.07, -0.1, 0.1, FR, B);
  for (const x of P) { const yt = zmCeil(Math.abs(x) - 0.08); zmBox(x - 0.08, x + 0.08, 0.07, Math.abs(x) > 4 ? KN + 0.02 : yt - 0.05, -0.09, 0.09, FR, B); }
  zmBox(-0.06, 0.06, DH + 0.1, RG - 0.2, -0.08, 0.08, FR, B); zmBox(-0.87, 0.87, DH, DH + 0.1, -0.09, 0.09, FR, B);
  for (const s of [-1, 1]) zmBox(s > 0 ? 2.83 : -xt, s > 0 ? xt : -2.83, TR - 0.07, TR + 0.07, -0.09, 0.09, FR, B);
  for (const s of [-1, 1]) zmBeamAB(B, FR, [s * X1, KN, 0], [0, RG, 0], 0.19, 0.19, [-s * Math.sin(ang), Math.cos(ang), 0]);
  // the panes (glass a hair inside the frame's middle)
  const pane = pts => B.add(zmPolyZ(pts, -0.01, false), M.zmGlass, null), lo = 0.07;
  for (const s of [-1, 1]) { const a = s * 1.03, b = s * 2.67; pane(s > 0 ? [[a, lo], [b, lo], [b, zmCeil(b) - 0.07], [a, zmCeil(a) - 0.07]] : [[b, lo], [a, lo], [a, zmCeil(a) - 0.07], [b, zmCeil(b) - 0.07]]);
    const c = s * 2.83, d = s * 4.52, e = s * (xt - 0.02); pane(s > 0 ? [[c, lo], [d, lo], [d, zmCeil(d) - 0.06], [e, TR - 0.07], [c, TR - 0.07]] : [[d, lo], [c, lo], [c, TR - 0.07], [e, TR - 0.07], [d, zmCeil(d) - 0.06]]);
    pane(s > 0 ? [[c, TR + 0.07], [e, TR + 0.07], [c, zmCeil(c) - 0.07]] : [[e, TR + 0.07], [c, TR + 0.07], [c, zmCeil(c) - 0.07]]);
    const f = s * 0.07, g = s * 0.87; pane(s > 0 ? [[f, DH + 0.1], [g, DH + 0.1], [g, zmCeil(g) - 0.08], [f, zmCeil(f) - 0.1]] : [[g, DH + 0.1], [f, DH + 0.1], [f, zmCeil(f) - 0.1], [g, zmCeil(g) - 0.08]]); }
  // the sliding door: two framed leaves; the fixed left leaf, the right leaf slid behind it (inside), leaving the right half open
  for (const [x0, x1, z] of [[-0.87, 0.02, -0.02], [-0.9, 0.06, 0.07]]) {
    for (const [xa, xb, ya, yb] of [[x0, x0 + 0.06, 0.08, DH], [x1 - 0.06, x1, 0.08, DH], [x0 + 0.06, x1 - 0.06, 0.08, 0.18], [x0 + 0.06, x1 - 0.06, DH - 0.06, DH]]) zmBox(xa, xb, ya, yb, z - 0.025, z + 0.025, FR, B);
    B.add(zmPolyZ([[x0 + 0.06, 0.18], [x1 - 0.06, 0.18], [x1 - 0.06, DH - 0.06], [x0 + 0.06, DH - 0.06]], z, false), M.zmGlass, null);
    zmBox(x1 - 0.11, x1 - 0.09, 0.95, 1.25, z + 0.025, z + 0.055, M.zmIron, B); }
  colRect(-0.48, 0.0, 0.5, 0.12, 0, 'glass'); colRect(1.85, 0.0, 0.9, 0.12, 0, 'glass'); colRect(-2.78, 0.0, 1.85, 0.12, 0, 'glass'); colRect(3.7, 0.0, 0.95, 0.12, 0, 'glass');
  zmBalcony(); zmRoof(); zmFacade();
}
// ---------- the balcony: larch decking under snow-dusted boards, a balustrade of cut-out boards (hearts and tulips) with snow along its rail,
// drifts in the corners, brackets under it, the roof's deep overhang above ----------
function zmBalcony() {
  const M = MATS, B = SB, L = ZM.BAL, yD = -0.04;
  zmFloor(L.x0, L.x1, L.z0, L.z1 + 0.06, M.zmDeck, yD, B, false); zmBox(L.x0, L.x1, yD - 0.24, yD - 0.004, L.z0, L.z1 + 0.06, M.zmBeamD, B);
  // brackets (hewn larch knees) under the deck, at the posts
  for (const x of [-4.6, -2.75, -0.95, 0.95, 2.75, 4.6]) { zmBeamAB(B, M.zmBeamD, [x, -1.6, -0.12], [x, yD - 0.24, L.z0 + 0.25], 0.16, 0.16); zmBox(x - 0.085, x + 0.085, yD - 0.4, yD - 0.24, L.z0, -0.12, M.zmBeamD, B); }
  // the balustrade: posts at the corners and every ~1.6 m, the cut-out boards between a bottom rail and the top rail, snow along the top
  const top = 0.92, bot = 0.06, runs = [[[L.x0 + 0.06, L.z0 + 0.06], [L.x1 - 0.06, L.z0 + 0.06]], [[L.x0 + 0.06, L.z0 + 0.06], [L.x0 + 0.06, L.z1]], [[L.x1 - 0.06, L.z0 + 0.06], [L.x1 - 0.06, L.z1]]];
  ZM.railRuns = runs;
  for (const ab of runs) { const [a, b] = ab, len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, ry = Math.atan2(-uz, ux), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
    const n = Math.max(2, Math.round(len / 1.6)); for (let i = runs.indexOf(ab) > 0 ? 1 : 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; zmBox(x - 0.065, x + 0.065, yD, top + 0.02, z - 0.065, z + 0.065, M.zmBeamD, B);
      B.add(zmRB(0.15, 0.04, 0.15, 0.018, 2), M.zmSnow, mtx(x, top + 0.035, z)); }
    // the cut-out boards: one plane, double-sided; the tile is 1.1 m of boards (two hearts, two tulips)
    { const h = top - 0.08 - bot - 0.08, g = new THREE.PlaneGeometry(len - 0.13, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (len - 0.13) / 1.1, uv.getY(i)); B.add(g, M.zmBalus, mtx(mx, bot + 0.08 + h / 2, mz, 0, ry, 0)); }
    // rails: the bottom rail, the top rail (a little wider, bevelled) and its cap of snow, sagging and lumpy between the posts
    B.add(zmUV(boxG(len, 0.08, 0.07)), M.zmBeamD, mtx(mx, bot + 0.04, mz, 0, ry, 0)); B.add(zmRB(len, 0.07, 0.12, 0.02, 2), M.zmBeamD, mtx(mx, top - 0.035, mz, 0, ry, 0));
    { const nx = Math.max(8, Math.round(len * 8)), g = new THREE.BoxGeometry(len, 0.04, 0.14, nx, 1, 2), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const lx = p.getX(i), ly = p.getY(i), lz = p.getZ(i), t = lx / len + 0.5, ed = Math.abs(lz) / 0.075, lump = 0.012 * Math.sin(lx * 9.3 + mx) + 0.008 * Math.sin(lx * 23.1 + mz);
        p.setXYZ(i, lx, ly > 0 ? ly * (1 - 0.6 * ed * ed) + lump * 0.6 + 0.006 * Math.sin(PI * t) : ly, lz * (ly > 0 ? 0.9 : 1.04)); } g.computeVertexNormals(); B.add(zmUV(g), M.zmSnow, mtx(mx, top + 0.02, mz, 0, ry, 0)); }
    // the drift along its foot inside: snow blown under the boards
    { const nx = Math.max(8, Math.round(len * 5)), g = new THREE.PlaneGeometry(len, 0.42, nx, 4), p = g.attributes.position; g.rotateX(-PI / 2);
      for (let i = 0; i < p.count; i++) { const lx = p.getX(i), lz = p.getZ(i), w = clamp(1 - (lz + 0.21) / 0.42, 0, 1), h = 0.11 * Math.pow(w, 1.6) * (0.7 + 0.3 * Math.sin(lx * 3.1 + mz) + 0.15 * Math.sin(lx * 11.7));
        p.setY(i, h * (0.6 + 0.4 * Math.min(1, Math.min(lx + len / 2, len / 2 - lx) / 0.6))); } g.computeVertexNormals();
      const o = 0.21 + 0.07; B.add(zmUV(g), M.zmSnowD, mtx(mx - uz * o * (a[0] === b[0] ? (a[0] < 0 ? -1 : 1) : 0) * 0 + (a[0] === b[0] ? (a[0] < 0 ? o : -o) : 0), yD + 0.004, mz + (a[0] === b[0] ? 0 : o), 0, ry, 0)); } }
  colRect(0, L.z0 + 0.06, 4.9, 0.12, 0, 'rail'); for (const s of [-1, 1]) colRect(s * (L.x1 - 0.06), (L.z0 + L.z1) / 2, 0.12, 1.3, 0, 'rail');
}
// ---------- the roof: gneiss slabs under a thick quilt of snow, a cornice of snow and icicles along the eaves, the verge boards over the balcony,
// the underside of the overhang, the chimney ----------
function zmRoof() {
  const M = MATS, B = SB, O = ZM.OUT, k = (ZM.RG - ZM.KN) / ZM.R.x1, z0 = O.z0, z1 = O.z1, E = O.eave, sn = O.snow;
  for (const s of [-1, 1]) {
    // the slab roof (its edge shows at the eaves and the verges) and the snow on it, rounded and overhanging at the eaves
    const yE = zmRoofY(E); B.add(zmSlopeG(0, O.top, s * E, yE, z0, z1, true), M.zmSlabs, null);
    zmBox(s > 0 ? E - 0.05 : -E - 0.12, s > 0 ? E + 0.12 : -E + 0.05, yE - O.th, yE + 0.04, z0, z1, M.zmSlabs, B);
    { const nz = 64, nx = 10, g = new THREE.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5, x = s * u * (E + 0.18), z = z0 - 0.08 + v * (z1 - z0 + 0.16), lump = 0.03 * Math.sin(z * 1.7 + u * 4) + 0.02 * Math.sin(z * 4.3 - u * 7);
        let y = zmRoofY(Math.min(Math.abs(x), E)) + sn + lump - (u > 0.93 ? (u - 0.93) / 0.07 * sn * 0.85 : 0) - (v < 0.02 || v > 0.98 ? sn * 0.6 : 0); p.setXYZ(i, x, y, z); }
      if (s < 0) { const ia = g.index.array; for (let q = 0; q < ia.length; q += 3) { const t = ia[q + 1]; ia[q + 1] = ia[q + 2]; ia[q + 2] = t; } }
      { const ia = g.index.array; for (let q = 0; q < ia.length; q += 3) { const t = ia[q + 1]; ia[q + 1] = ia[q + 2]; ia[q + 2] = t; } }
      g.computeVertexNormals(); B.add(zmUV(g), M.zmSnow, null); }
    // the eave's snow cornice and the icicles hanging from it
    { const g = new THREE.CylinderGeometry(sn * 0.55, sn * 0.55, z1 - z0, 10, 1, true); g.rotateX(PI / 2); B.add(zmUV(g), M.zmSnow, mtx(s * (E + 0.1), yE + sn * 0.35, (z0 + z1) / 2)); }
    { const len = z1 - z0, h = 0.55, gi = new THREE.PlaneGeometry(len, h), uv = gi.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 1.4, uv.getY(i));
      B.add(gi, M.zmIcicle, mtx(s * (E + 0.16), yE - h / 2 + 0.08, (z0 + z1) / 2, 0, PI / 2, 0)); }
    // the underside of the overhang over the balcony (larch boards) and the verge board along the front edge
    B.add(zmSlopeG(s * (ZM.R.x1 + 0.0), ZM.KN, 0, ZM.RG, z0, -0.1, false), M.zmBeamD, null);
    B.add(zmSlopeG(s * (E + 0.0), zmRoofY(E) - O.th, s * ZM.R.x1, ZM.KN, z0, z1, false), M.zmBeamD, null);
    zmBeamAB(B, M.zmBeamD, [s * (E + 0.12), zmRoofY(E) - 0.12, z0 - 0.03], [0, O.top + 0.08, z0 - 0.03], 0.06, 0.4, [0, 0, 1]);
    zmBeamAB(B, M.zmBeamD, [s * (E + 0.12), zmRoofY(E) - 0.12, z1 + 0.03], [0, O.top + 0.08, z1 + 0.03], 0.06, 0.4, [0, 0, 1]); }
  // the ridge's snow, a soft roll along the top
  { const g = new THREE.CylinderGeometry(0.3, 0.3, z1 - z0 + 0.1, 12, 1, true); g.rotateX(PI / 2); g.scale(1, 0.55, 1); B.add(zmUV(g), M.zmSnow, mtx(0, O.top + sn - 0.05, (z0 + z1) / 2)); }
  // the chimney: a stone stack through the roof over the fireplace, a slate cap on stone corbels, snow on the cap
  { const cx = 4.05, cz = 3.9, yb = zmRoofY(cx) - 0.4, yt = zmRoofY(cx) + 1.9; zmBox(cx - 0.41, cx + 0.45, yb, yt, cz - 0.45, cz + 0.45, M.zmGneiss, B);
    for (const [dx, dz] of [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]]) zmBox(cx + dx - 0.07, cx + dx + 0.07, yt, yt + 0.32, cz + dz - 0.07, cz + dz + 0.07, M.zmGneiss, B);
    zmBox(cx - 0.62, cx + 0.62, yt + 0.32, yt + 0.4, cz - 0.62, cz + 0.62, M.zmSlate, B); B.add(zmRB(1.18, 0.16, 1.18, 0.07, 2), M.zmSnow, mtx(cx, yt + 0.47, cz)); ZM.flue = [cx, yt + 0.36, cz]; }
}
// ---------- the chalet below the balcony: three storeys of logs on a white stone ground floor, small shuttered windows (lit at night), a balcony on
// the floor below with the same boards; the ground under it is levelled at ZM.GY ----------
function zmFacade() {
  const M = MATS, B = SB, G = ZM.GY, X = ZM.WX, zf = -0.12, zb = ZM.R.z1 + 0.25, yS = G + 3.0;
  // the stone ground floor and the log storeys, each a box round the footprint (inside unseen)
  zmBox(-X - 0.08, X + 0.08, G - 0.6, yS, zf - 0.08, zb + 0.08, M.zmRender, B); zmBox(-X, X, yS, -0.3, zf, zb, M.zmLogs, B);
  // windows: the gable front gets three a floor, the sides four; each with a frame, two red-and-white shutters and its glass (lit in the evening)
  const win = (x, y, z, ry, lit) => { const P = kitP(B, x, y, z, ry); P(boxG(0.98, 1.16, 0.06), M.zmShutW, 0, 0, 0.03); P(boxG(0.8, 0.98, 0.02), lit ? M.zmWinL : M.zmWinD, 0, 0, 0.065); P(boxG(0.04, 0.98, 0.04), M.zmShutW, 0, 0, 0.08);
    for (const s of [-1, 1]) { P(boxG(0.44, 1.12, 0.04), M.zmShutR, s * 0.74, 0, 0.06, 0, s * 0.12, 0); for (const yy of [-0.3, 0.3]) P(boxG(0.42, 0.06, 0.05), M.zmShutW, s * 0.74, yy, 0.085, 0, s * 0.12, 0); } };
  const rr = zmRng(7);
  for (const y of [G + 1.6, yS + 1.6, yS + 4.9]) { for (const x of [-2.6, 0, 2.6]) win(x, y, zf - 0.08, PI, rr() < 0.5);
    for (const s of [-1, 1]) for (const z of [1.4, 3.6, 5.8, 8.0]) win(s * (X + 0.02), y, z, s > 0 ? PI / 2 : -PI / 2, rr() < 0.35); }
  // the door on the ground floor's gable front, under a little snow roof
  { const P = kitP(B, 1.6, G, zf - 0.1, PI); P(boxG(1.1, 2.1, 0.08), M.zmBeamD, 0, 1.05, 0.02); P(boxG(1.3, 0.08, 0.6), M.zmBeamD, 0, 2.35, 0.3); P(zmRB(1.36, 0.12, 0.66, 0.05, 2), M.zmSnow, 0, 2.45, 0.3); }
  // the balcony of the floor below ours, the same carved boards, snow along its rail
  { const yb = yS + 3.4, z0 = zf - 1.4; zmBox(-X, X, yb - 0.2, yb, z0, zf, M.zmBeamD, B); B.add(zmRB(2 * X, 0.06, 1.3, 0.03, 2), M.zmSnowD, mtx(0, yb + 0.02, (z0 + zf) / 2 - 0.05));
    const h = 0.86, g = new THREE.PlaneGeometry(2 * X - 0.1, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (2 * X - 0.1) / 1.1, uv.getY(i)); B.add(g, M.zmBalus, mtx(0, yb + h / 2, z0 + 0.04));
    B.add(zmRB(2 * X, 0.07, 0.13, 0.02, 2), M.zmBeamD, mtx(0, yb + h + 0.03, z0 + 0.04)); B.add(zmRB(2 * X, 0.06, 0.15, 0.03, 2), M.zmSnow, mtx(0, yb + h + 0.09, z0 + 0.04));
    for (const s of [-1, 1]) { const g2 = new THREE.PlaneGeometry(1.3, h); const u2 = g2.attributes.uv; for (let i = 0; i < u2.count; i++) u2.setXY(i, u2.getX(i) * 1.3 / 1.1, u2.getY(i)); B.add(g2, M.zmBalus, mtx(s * (X - 0.04), yb + h / 2, (z0 + zf) / 2, 0, PI / 2, 0)); }
    for (const x of [-X + 0.06, -1.6, 1.6, X - 0.06]) zmBox(x - 0.06, x + 0.06, yb, yb + h + 0.06, z0, z0 + 0.12, M.zmBeamD, B); }
  // woodpile against the side wall, under the eave, capped with snow
  { const x = -X - 0.55, z0 = 2.2, z1 = 6.4; zmBox(x - 0.45, x + 0.45, G, G + 1.6, z0, z1, M.zmLogsB, B); B.add(zmRB(1.0, 0.18, z1 - z0 + 0.1, 0.08, 2), M.zmSnow, mtx(x, G + 1.68, (z0 + z1) / 2)); }
}
