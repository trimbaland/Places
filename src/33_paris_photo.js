// ===================== 33 PARIS: PHOTO TEXTURES =====================
const PAT = { ok: false, n: 0 };
// the faded wall advert: keep the lettering band, feather the edges into the party wall with a ragged fade
const PA_GHOST_V = [0.313, 0.827];
function paGhostFade(g, W, H) { const d = g.getImageData(0, 0, W, H), p = d.data, v0 = 1 - PA_GHOST_V[1], v1 = 1 - PA_GHOST_V[0];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, n = pfbm(u, v, 6, 6, 3, 777) - 0.5, ev = Math.min(v - v0, v1 - v) / (v1 - v0), eu = Math.min(u, 1 - u);
    const a = clamp(Math.min(sstep(0.0, 0.16, eu + n * 0.08), sstep(0.0, 0.2, ev + n * 0.12)), 0, 1); p[(y * W + x) * 4 + 3] = a * 235; }
  g.putImageData(d, 0, 0); }
// recolour the navy strands of the chair weave (cream strands stay cream), keeping the photo's shading
const paRecolour = hex => (g, W, H) => { const d = g.getImageData(0, 0, W, H), p = d.data, t = [hex >> 16 & 255, hex >> 8 & 255, hex & 255];
  for (let i = 0; i < p.length; i += 4) { const r = p[i], gg = p[i + 1], b = p[i + 2], w = clamp((b - r) / 40, 0, 1), L = (r * 0.3 + gg * 0.59 + b * 0.11) / 60;
    for (let c = 0; c < 3; c++) p[i + c] = lerp(p[i + c], Math.min(255, t[c] * L), w); }
  g.putImageData(d, 0, 0); };
// banded ground-floor stonework cut into the limestone photo: six courses, two blocks each, chamfered grooves
function paRustDraw(g, W, H) { let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k <= 6; k++) { const y = k * H / 6, gr = g.createLinearGradient(0, y - 8, 0, y + 8);
    gr.addColorStop(0, 'rgba(255,248,230,0)'); gr.addColorStop(0.25, 'rgba(255,248,230,0.35)'); gr.addColorStop(0.42, 'rgba(60,52,42,0.75)'); gr.addColorStop(0.58, 'rgba(38,33,27,0.85)'); gr.addColorStop(0.8, 'rgba(80,70,58,0.3)'); gr.addColorStop(1, 'rgba(80,70,58,0)');
    g.fillStyle = gr; g.fillRect(0, y - 8, W, 16);
    if (k < 6) { const o = R() * W / 2; g.fillStyle = 'rgba(45,40,32,0.55)'; for (const x of [o, o + W / 2]) g.fillRect(x - 1, y + 6, 2.5, H / 6 - 12); } } }
function paTexLoad() {
  if (typeof PA_TEXP === 'undefined') return null; const R = phRough;
  const p = phLoad(PA_TEXP, {
    rust: ['rust', { src: 'lime', k: 2.4, fine: 2, con: 0.55, gain: 1.05, draw: paRustDraw, rough: R(0.86, 0.1) }],
    lime: ['limestone', { k: 1.6, fine: 2, con: 0.55, gain: 1.07, rough: R(0.86, 0.1) }],
    cobble: ['pave', { k: 3.6, con: 1.15, rough: (i, L, h) => clamp(0.72 - h * 0.4, 0.55, 0.97) }],
    asphalt: ['asphalt', { k: 1.1, fine: 2, rough: R(0.86, 0.1) }],
    zinc: ['zinc', { k: 2.0, fine: 2, rough: R(0.55, 0.15) }],
    marble: ['phMarble', { k: 0.4, fine: 2, rough: () => 0.16 }],
    hex: ['phHex', { k: 2.4, aspect: 1.167, rough: (i, L, h) => clamp(0.28 + Math.max(0, -h) * 2.2, 0.22, 0.92) }],
    weave: ['phWeaveA', { k: 2.0, draw: paRecolour(0xa8262c), rough: () => 0.6 }],
    weave2: ['phWeaveB', { src: 'weave', k: 2.0, draw: paRecolour(0x2f5a48), rough: () => 0.6 }],
    ghost: ['phGhost', { k: 1.0, alpha: true, draw: paGhostFade, rough: () => 0.92 }] }, PAT);
  // wrought-iron balconies, the striped awning and the painted shopfront panels
  return (async () => { await p; if (typeof EX_TEXP !== 'undefined') await phLoad(EX_TEXP, { rail: ['phRail', { k: 4.0, alpha: true, clampT: true, rough: () => 0.5 }],
    stripe: ['phStripe', { k: 1.2, rough: () => 0.85 }], panel: ['phPanel', { k: 2.6, rough: (i, L, h, r, g, b) => r - g > 0.08 ? 0.7 : 0.16 }] }, PAX); })(); }
const PAX = { ok: false, n: 0 };
const PA_PAINT = { paintBurg: 0x5e1726, paintGreen: 0x1f3a2e, paintCream: 0xece2c8, paintBlue: 0x1f2f4a, paintOx: 0x5a1f22, paintBlack: 0x1c1c1c };
// a framed panel in the shop's own paint colour: the photo's light and shade, the shop's colour
function paPanelMat(paint) { const n = paint && paint.name, k = 'pnl_' + n; if (!PAX.ok || !PA_PAINT[n]) return null; return MATS[k] || texMat(k, 'phPanel', { color: PA_PAINT[n], tile: 1 },
  { key: 'pnl', afterMap: '{ vec3 tx = diffuseColor.rgb / max(diffuse, vec3(0.02)); float gl = clamp(pow(dot(tx, vec3(0.3, 0.59, 0.11)) / 0.0368, 0.4), 0.55, 1.5); diffuseColor.rgb = diffuse * gl; }' }); }
function paPhotoMats() {
  if (!PAT.ok) return;
  for (const [n, t] of [['stone', 1.7], ['curb', 1.7], ['pave', 0.75], ['asphalt', 3.0], ['zinc', 1.1]]) MATS[n].userData.tile = t;
  // grey stone, kerbs and gutters: the warm photo is desaturated before the tint so grey reads as grey
  texMat('stoneGrey', 'limestone', { tile: 1.7, color: 0xe2ded6 }, { key: 'pads', afterMap: PH_SDS }); texMat('curb', 'limestone', { tile: 1.7, color: 0xa6a49e }, { key: 'pads', afterMap: PH_SDS }); texMat('gutter', 'limestone', { tile: 1.2, color: 0x8a8884 }, { key: 'pads', afterMap: PH_SDS });
  MATS.stoneHoney.userData.tile = 1.7; MATS.stoneHoney.color = col(0xfff2dc);
  phSwap('marble', 'phMarble', { tile: 0.7 }); phSwap('mosaic', 'phHex', { tile: 0.6 });
  phSwap('weaveA', 'phWeaveA', { tile: 0.2, color: 0xffffff }); phSwap('weaveB', 'phWeaveB', { tile: 0.2, color: 0xffffff });
  MATS.rustHoney.color = col(0xfff2dc);
  if (PAX.ok) { for (const n of ['rail', 'railB']) phSwap(n, 'phRail', { color: n === 'rail' ? 0xffffff : 0xd8dcd4, metalness: 0.4 }); phSwap('awnStripe', 'phStripe', { color: 0xffffff }); TEX.phStripe.map.repeat.set(4 / 3, 1); }
  const g = phSwap('ghost', 'phGhost', { color: 0xffffff }); if (g) { g.transparent = true; g.depthWrite = false; g.polygonOffset = true; g.polygonOffsetFactor = -2; g.polygonOffsetUnits = -2; g.userData.cast = false; } }
