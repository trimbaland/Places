// ===================== 31 ORIENT EXPRESS: PHOTO TEXTURES (dining car) =====================
const OET = { ok: false, n: 0 };
function oeTexLoad() {
  if (typeof OE_TEXP === 'undefined') return null; const R = phRough;
  const p = phLoad(OE_TEXP, {
    mahog: ['mahogT', { k: 0.12, fine: 2, draw: phFilter('hue-rotate(12deg) saturate(0.78) brightness(1.18)'), rough: (i, L, h) => clamp(0.47 - h * 0.05, 0.4, 0.56) }],
    marq: ['phMarq', { k: 0.8, fine: 2, rough: () => 0.3 }],
    velvet: ['velvetT', { k: 0.9, fine: 2, gain: 1.12, con: 0.45, rough: () => 0.9 }],
    carpet: ['phCarpet', { k: 1.8, aspect: 1.124, rough: () => 0.95 }],
    damask: ['linenT', { k: 0.9, fine: 2, rough: R(0.8, 0.25) }],
    glass: ['phGlass', { k: 3, rough: () => 0.22 }],
    brass: ['phBrass', { k: 0.6, fine: 2, rough: (i, L) => clamp(0.34 + (0.48 - L) * 0.6, 0.2, 0.6) }],
    leather: ['phLeather', { k: 1.5, rough: R(0.55, 0.2) }],
    burl: ['phBurl', { k: 0.5, fine: 2, rough: () => 0.3 }],
    // outside: rock faces, snow, the viaduct and tunnel stone, and the track
    cliff: ['phCliff', { k: 1.5, rough: R(0.85, 0.1) }], granite: ['phGranite', { k: 1.5, rough: R(0.85, 0.1) }], snow: ['phSnow', { k: 1.2, rough: () => 0.8 }],
    masonry: ['phMasonry', { k: 2.4, rough: R(0.9, 0.1) }], ballast: ['phBallast', { imgOnly: true, keep: true }], larch: ['phLarch', { imgOnly: true, keep: true }] }, OET);
  // the embossed ceiling and the spruce branches for the trees come from the extra sheet
  return (async () => { await p; if (typeof EX_TEXP !== 'undefined') await phLoad(EX_TEXP, { ceiling: ['phCeil', { k: 3.0, rough: () => 0.8 }], spruce: ['phSpruce', { imgOnly: true, keep: true }] }, OEX); })(); }
const OEX = { ok: false, n: 0 };
// a photo spruce branch laid into one cell of the fir atlas, base on the left like the painted fronds
function oeSprucePhoto(g, ox, oy, W, H, cy, type) { const im = PH_IMG.spruce, s = (W - 6) / 640; g.save(); g.translate(ox + W / 2, cy); g.rotate(0.82); g.scale(s, type === 2 ? -s : s); g.drawImage(im, -im.width / 2, -im.height / 2); g.restore();
  // snow caught on the needles (drawn only where the branch is)
  const snow = type === 2 ? 0.8 : oy < 100 && ox < 100 ? 1.0 : 0.4; g.save(); g.globalCompositeOperation = 'source-atop';
  for (let k = 0; k < 90 * snow; k++) { const px = ox + 10 + Math.random() * (W - 20), py = cy - 46 + Math.random() * 80, rx = 5 + Math.random() * 11, ry = rx * (0.35 + Math.random() * 0.2), gr = g.createLinearGradient(px, py - ry, px, py + ry);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.65, '#e9eff6'); gr.addColorStop(1, '#a7b6c6'); g.fillStyle = gr; g.beginPath(); g.ellipse(px, py, rx, ry, (Math.random() - 0.5) * 0.5, 0, TAU); g.fill(); }
  g.restore(); }
function oePhotoMats() {
  if (!OET.ok) return;
  for (const n of ['mahog', 'mahogDark']) { MATS[n].roughness = 1; } MATS.mahogDark.color = col(0x8a7064);
  MATS.linen.userData.tile = 0.45; for (const n of ['velvet', 'curtainV']) MATS[n].userData.tile = 0.3;
  phSwap('carpet', 'phCarpet', { tile: 1.2 });
  phSwap('brass', 'phBrass', { tile: 0.4, color: 0xffffff, metalness: 0.9 });
  phSwap('leather', 'phLeather', { tile: 0.6, color: 0xffffff }); phSwap('leatherDk', 'phLeather', { tile: 0.6, color: 0x6a5444 });
  const L = phSwap('lalique', 'phGlass', { emissiveMap: true, color: 0xffffff }); if (L) { L.emissiveIntensity = 0.6; L.roughness = 1; }
  texMat('marq', 'phMarq', { tile: 1, color: 0xd2b8a0 });
  if (TEX.phCeil) { phSwap('ivory', 'phCeil', { color: 0xfff8ec }); TEX.phCeil.map.repeat.set(3, 16); TEX.phCeil.map.offset.set(0, 0.5); }
  // viaduct, avalanche gallery and tunnel portals: their UVs are in metres, so the stone is scaled on the map itself
  for (const n of ['stoneV', 'portalM']) phSwap(n, 'phMasonry', { color: n === 'stoneV' ? 0xe8e2d8 : 0xeae6e0 }); TEX.phMasonry.map.repeat.set(1 / 1.7, 1.136 / 1.7);
  const U = OE.phU; U.tCliff.value = TEX.phCliff.map; U.tGran.value = TEX.phGranite.map; U.tSnowP.value = TEX.phSnow.map; U.uPh.value = 1; texMat('burl', 'phBurl', { tile: 0.8 }); }
// marquetry panels: in the brass frames under the windows and above the seat backs, where the Pullman cars had them
function oeMarqPanel(x, y, w, h, s) { if (!MATS.marq) return; const zi = s * 1.4 - s * 0.003, u = w / (1.31 * h);
  SB.add(planeUV(w, h, [0, 0, u, 1]), MATS.marq, mtx(x, y, zi, 0, s > 0 ? PI : 0, 0)); }
// the track bed: photo ballast with larch sleepers laid across it
function oeBallastCanvas() { const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), B = PH_IMG.ballast, Lr = PH_IMG.larch;
  g.save(); g.scale(107 / B.width, 95 / B.height); g.fillStyle = g.createPattern(B, 'repeat'); g.fillRect(0, 0, W * B.width / 107, H * B.height / 95); g.restore();
  for (let x = 0; x < W; x += 102.4) { g.save(); g.beginPath(); g.rect(x + 30, H * 0.13, 42, H * 0.74); g.clip(); g.translate(x + 30, 0); g.rotate(PI / 2); g.scale(0.35, 0.35); g.fillStyle = g.createPattern(Lr, 'repeat'); g.fillRect(0, -400, H * 3, 400); g.restore();
    g.fillStyle = 'rgba(28,18,10,0.55)'; g.fillRect(x + 30, H * 0.13, 42, H * 0.74); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 72, H * 0.13, 5, H * 0.74); }
  g.fillStyle = 'rgba(240,244,250,0.5)'; for (let i = 0; i < 2600; i++) g.fillRect(Math.random() * W, Math.random() * H, 3 + Math.random() * 5, 2 + Math.random() * 2);
  const t = canvasTex(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
