// ===================== 35 PARATY: PHOTO TEXTURES =====================
const PTT = { ok: false, n: 0 };
function ptTexLoad() {
  if (typeof PT_TEXP === 'undefined') return null; const R = phRough;
  const p = phLoad(PT_TEXP, {
    white: ['stucco', { k: 1.4, fine: 2, rough: R(0.9, 0.1) }],
    timber: ['wood', { k: 1.8, gain: 1.08, aspect: 1.573, rough: R(0.85, 0.15) }],
    deck: ['deck', { k: 2.0, gain: 1.22, aspect: 1.047, rough: R(0.8, 0.2) }],
    turq: ['paintTurq', { k: 1.6, aspect: 0.924, rough: (i, L, h, r, g, b) => g - r > 0.12 ? 0.55 : 0.85 }],
    roof: ['tiles', { k: 3.0, aspect: 1.098, rough: R(0.75, 0.2) }],
    stones: ['phStones', { k: 2.4, rough: R(0.8, 0.2) }],
    sand: ['sand', { k: 1.4, con: 0.7, gain: 1.04, rough: (i, L, h, r, g, b, u, v, col, hf) => { hf[i] = hf[i] * 0.5 + (0.5 + 0.5 * Math.sin((v * 9 + pfbm(u, v, 3, 3, 3, 3) * 2.5) * TAU)) * 0.9 * (0.6 + 0.4 * pfbm(u, v, 4, 4, 3, 4)); return clamp(0.92 - h * 0.05, 0.8, 1); } }],  // wind ripples kept from the painted sand
    rock: ['rock', { k: 2.0, fine: 2, rough: R(0.8, 0.15) }],
    rattan: ['rattan', { k: 2.2, rough: R(0.6, 0.2) }] }, PTT);
  // the grass on the hills borrows the meadow tile from the Alps sheet
  return (async () => { await p; await phLoad(LIB_TEXP, { meadow: ['ground', { k: 1.2, gain: 1.1, rough: () => 0.95 }] }, PTG);
    // palm trunks and the oiled teak tables
    if (typeof EX_TEXP !== 'undefined') await phLoad(EX_TEXP, { palm: ['phPalm', { k: 2.4, rough: R(0.85, 0.1) }], planks: ['woodFine', { k: 1.2, aspect: 1.567, rough: (i, L, h) => clamp(0.42 - h * 0.1, 0.3, 0.6) }] }, PTX);
    // Ollie's surroundings sheet (v31): granite cliffs, barnacled shore rocks, rainforest canopy, roof tiles; the forest wall,
    // palms, church and two house fronts are kept as images (cut-outs and facades, made into textures in pyImgTex)
    if (typeof PY_TEXP2 !== 'undefined') await phLoad(PY_TEXP2, { cliff: ['pyCliff', { k: 2.2, rough: R(0.85, 0.1) }], shoreRock: ['pyShore', { k: 2.6, rough: R(0.6, 0.25) }], canopy: ['pyCanopy', { k: 0.8, rough: () => 0.92 }],
      roofT: ['pyRoof', { k: 2.6, rough: R(0.75, 0.2) }], forest: ['-', { imgOnly: true, keep: true }], palms: ['-', { imgOnly: true, keep: true }], church: ['-', { imgOnly: true, keep: true }],
      house1: ['-', { imgOnly: true, keep: true }], house2: ['-', { imgOnly: true, keep: true }] }, PYT); })(); }
const PYT = { ok: false, n: 0 };
function pyImgTex(key, clampIt) { const im = PH_IMG[key]; if (!im) return null; const t = new THREE.Texture(im); t.encoding = THREE.sRGBEncoding; t.anisotropy = Math.min(8, MAXANISO || 4); if (clampIt) t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t; }
const PTX = { ok: false, n: 0 };
const PTG = { ok: false, n: 0 };
function ptPhotoMats() {
  if (!PTT.ok) return;
  for (const [n, t] of [['wood', 0.8], ['woodDark', 0.8], ['deck', 0.62], ['paintTurq', 1.0], ['tiles', 0.85], ['rock', 3.0]]) if (MATS[n]) MATS[n].userData.tile = t;
  if (MATS.tiles) MATS.tiles.normalScale.set(1, 1);
  if (PTX.ok) { MATS.woodWarm.userData.tile = 0.6; MATS.woodWarm.color = col(0xf6eee4); MATS.woodWarm.roughness = 1; phSwap('barkPalm', 'phPalm', { color: 0xffffff }); TEX.phPalm.map.repeat.set(1.25, 1.25); } }
