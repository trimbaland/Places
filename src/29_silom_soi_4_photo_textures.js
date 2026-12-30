// ===================== 29 SILOM SOI 4: PHOTO TEXTURES (walls, road, shutters, railings, sign) =====================
// The tiles arrive flat-lit and seamless (see 28). Here each is decoded, given a relief map from its own
// light-and-dark detail and a shininess map, then handed to the same material pipeline as the painted textures.
const BKT = { ok: false, n: 0 };
const bkImg = phImg, bkBox = phBox, bkTile = phTile;
function bkGraffiti(g, W, H) { g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; const R = (() => { let s = 91; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const tag = (x, y, sc, c1, c2) => { g.strokeStyle = c1; g.shadowColor = c1; g.shadowBlur = 5; g.lineWidth = 7 * sc; g.globalAlpha = 0.75; g.beginPath(); for (let i = 0; i < 11; i++) g.lineTo(x + i * 16 * sc + R() * 9 * sc, y + Math.sin(i * 1.7) * 26 * sc + R() * 10 * sc); g.stroke();
    g.strokeStyle = c2; g.shadowBlur = 2; g.lineWidth = 2.5 * sc; g.globalAlpha = 0.85; g.stroke(); for (let i = 0; i < 70; i++) { g.globalAlpha = R() * 0.5; g.fillStyle = c1; g.fillRect(x + R() * 170 * sc, y - 34 * sc + R() * 68 * sc, 1.5, 1.5); } };
  tag(W * 0.12, H * 0.5, 1.15, 'rgba(40,190,170,1)', 'rgba(230,255,250,1)'); tag(W * 0.58, H * 0.66, 0.85, 'rgba(225,60,140,1)', 'rgba(255,220,240,1)'); g.restore(); }
function bkTexLoad() {
  if (typeof BK_TEXP === 'undefined') return null;
  const rough = (base, k) => (i, L, h) => clamp(base - h * k, 0.05, 1);
  const spec = {
    plaster: ['bkPhPlaster', { k: 1.3, fine: 2, gain: 1.06, rough: rough(0.9, 0.15) }], pink: ['bkPhPink', { k: 1.3, fine: 2, gain: 1.1, rough: rough(0.88, 0.15) }], cracked: ['bkPhCracked', { k: 1.5, fine: 2, gain: 1.28, rough: rough(0.92, 0.12) }],
    mould: ['bkPhMould', { k: 1.0, fine: 2, gain: 1.3, con: 0.55, rough: (i, L, h, r, g, b) => clamp(0.93 - Math.max(0, g - r) * 0.6, 0.6, 1) }],
    tiles: ['bkPhTiles', { k: 3.0, rough: (i, L, h, r, g, b) => clamp(0.24 + Math.max(0, -h) * 2.4 + Math.max(0, r - b - 0.06) * 2.0, 0.18, 0.95) }],
    shutter: ['bkPhShutter', { k: 2.6, fine: 2, rows: 0.8, clampT: true, draw: bkGraffiti, rough: (i, L, h, r, g, b) => clamp(0.42 + Math.max(0, r - b - 0.04) * 2.2, 0.35, 0.9) }],
    rail: ['bkPhRail', { k: 5.0, alpha: true, clampT: true, rough: (i, L, h, r, g, b) => clamp(0.48 + Math.max(0, r - b - 0.04) * 2.0, 0.4, 0.9) }],
    sign: ['bkPhSign', { k: 1.6, rough: rough(0.62, 0.3) }],
    // dark stone slabs laid across the lane in broken bond, their joints sunk, each stone its own shade; the low ones hold water
    pave: ['bkRoadT', { k: 1.0, fine: 2, rough: (i, L, h, r, g, b, u, v, col, hf) => { const nr = 10, nc = 5, V = v * nr, R = Math.floor(V), U = u * nc + (R % 2) * 0.5, C = ((Math.floor(U) % nc) + nc) % nc, fu = Math.abs(U - Math.floor(U) - 0.5) * 2, fv = Math.abs(V - R - 0.5) * 2, j = Math.max(sstep(0.972, 0.99, fu), sstep(0.945, 0.98, fv)), t = hashI(C, R, 717);
      const wet = Math.max(sstep(0.56, 0.64, pfbm(u, v, 2, 2, 3, 714)), t > 0.8 ? 0.35 : 0) * (1 - 0.7 * j), l = (0.17 + 0.62 * (L - 0.35)) * (0.82 + 0.3 * t) * (1 - 0.35 * wet) * (1 - 0.6 * j), q = clamp(l, 0.015, 0.6) * 255; col[i * 4] = q * 0.98; col[i * 4 + 1] = q; col[i * 4 + 2] = q * 1.06; hf[i] = hf[i] * 0.35 * (1 - wet) + (t - 0.5) * 0.25 - j * 1.5;
      return lerp(clamp(0.55 - h * 0.25, 0.42, 0.75), 0.07, wet) + 0.3 * j; } }] };
  return (async () => {
    for (const key in spec) { const url = BK_TEXP[key]; if (!url) continue; const im = await bkImg(url); if (!im) continue; const [name, o] = spec[key]; bkTile(name, im, o);
      BKT.n++; await yieldFrame(); }
    BKT.ok = BKT.n >= 8;
    if (typeof EX_TEXP !== 'undefined') await phLoad(EX_TEXP, { teak: ['bkPhTeak', { k: 0.7, fine: 2, rough: (i, L, h) => clamp(0.2 - h * 0.05, 0.12, 0.35) }],
      terrazzo: ['bkPhTerr', { k: 1.0, fine: 2, rough: (i, L, h) => clamp(0.24 - h * 0.08, 0.14, 0.4) }] }, BKX); })(); }
const BKX = { ok: false, n: 0 };
// materials made from the tiles; called at the end of makeBkMaterials when the tiles loaded
function bkPhotoMats() {
  if (!BKT.ok) { BK.wallN = 5; return; }
  // seven façade finishes: a desaturated tile tinted to a faded pastel reads as old paint over plaster
  const ds = { key: 'bkds', afterMap: '{ vec3 tx = diffuseColor.rgb / max(diffuse, vec3(0.02)); float gl = dot(tx, vec3(0.3, 0.59, 0.11)); diffuseColor.rgb = mix(vec3(gl), tx, 0.3) * diffuse; }' };
  const WV = [['bkPhPlaster', 'a09a98', 3.2], ['bkPhCracked', '9a9898', 3], ['bkPhPink', 'a08c90', 3], ['bkPhPlaster', '7c90a4', 3.2, ds], ['bkPhMould', '9a9c98', 3.4], ['bkPhPink', '80a094', 3, ds], ['bkPhPlaster', 'a89870', 3.2, ds]];
  WV.forEach(([t, h, s, p], i) => texMat('bkWall' + i, t, { tile: s, color: parseInt(h, 16) }, p)); BK.wallN = WV.length;
  texMat('bkTiles', 'bkPhTiles', { tile: 1.1, color: 0x8a8280 });
  stdMat('bkStone', { color: 0x4a4644, roughness: 0.3, tile: 1 }); if (BKX.ok) { texMat('bkStone', 'bkPhTerr', { tile: 0.8, color: 0x6a6462 }); phSwap('bkCounter', 'bkPhTeak', { tile: 1.0, color: 0x86968a }); if (MATS.bkCounter.normalScale) MATS.bkCounter.normalScale.set(0.2, 0.2); phSwap('bkWood', 'bkPhTeak', { tile: 0.7, color: 0xe0d0c4 }); texMat('bkFloorT', 'bkPhTerr', { tile: 1.3, color: 0xd6d0c8 }); }
  texMat('bkShutter', 'bkPhShutter', { metalness: 0.3, tile: 1 });
  texMat('bkRail', 'bkPhRail', { alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.3, tile: 1, cast: false });
  texMat('bkSignP', 'bkPhSign', { emissive: col(0xffd8a8), emissiveMap: TEX.bkPhSign.map, emissiveIntensity: 0.32, tile: 1 }, { noWet: true }); }
// an old hand-painted stationery sign hanging off the shutter shop next to the bar, lit by its own little lamp
function bkPhotoSignBuild() {
  if (!MATS.bkSignP) return; const x = 3.9, y = 4.6, s = 0.86, zw = -3.4, zc = zw + 0.25 + s / 2;
  bkB(0.06, s + 0.06, s + 0.06, MATS.bkDark, x, y, zc);
  for (const f of [-1, 1]) SB.add(planeUV(s, s, [0, 0, 1, 1]), MATS.bkSignP, mtx(x + f * 0.036, y, zc, 0, f * PI / 2, 0));
  for (const dy of [0.3, -0.25]) addRod(SB, MATS.bkDark, [x, y + dy, zw], [x, y + dy, zc - s / 2 - 0.03], 0.012, 5);
  addRod(SB, MATS.bkDark, [x, y + s / 2 + 0.05, zw], [x, y + s / 2 + 0.24, zc - 0.05], 0.01, 5);
  bkB(0.12, 0.05, 0.16, MATS.bkDark, x, y + s / 2 + 0.25, zc - 0.02);
  bkB(0.1, 0.012, 0.12, MATS.bkLampP || stdMat('bkLampP', { color: 0xfff0d0, emissive: col(0xffc878), emissiveIntensity: 2.4, tile: 1, cast: false }, { noWet: true }), x, y + s / 2 + 0.222, zc - 0.02);
  (BK.signL = BK.signL || []).push([x, y + 0.2, zc, 0xffc890, 0.25]); }
