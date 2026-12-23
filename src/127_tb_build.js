// ===================== 127 TROMBETA BATH: TEXTURES, MATERIALS, HELPERS, THE SHELL =====================
// A basement bath house under Rua do Trombeta, Bairro Alto, Lisbon, rebuilt for Places in Ollie's industrial look (Dec 2026,
// from his eight reference images and three sheets): riveted violet steel, red diamond-plate steps up to a round steel
// jacuzzi, a vaulted locker room, beige-mosaic showers, a dark mosaic steam room, a pine sauna, steel rest cabins and a
// small cinema. It grew out of the October walk-through (artifact "Trombeta Bath, walk-through"); the layout is a
// plausible one, not the venue's plan. Underground: no sun, no sky, no windows.
// World: floor y = 0, x east, z south (+z). Rooms are inner faces with 0.2 m walls between them:
//   lockers L x 0..6.3, z 0..4.9 (brick-like vault, crown 3.2) • the stair up to the street through its west wall
//   hall H x 6.5..17, z 0..7.5 (ceiling 3.3): bar on the north wall, steps up to the platform (x 11..17, z 0..5.2, top 0.6)
//     with the jacuzzi • showers S x 6.5..11.5, steam T 11.7..14.1, sauna N 14.3..17, all z 7.7..10.4
//   cabin corridor x 17.2..23.6, z 5.5..6.7 with three cabins each side • cinema M x 0..6.3, z 5.1..11.3
const TB = { H: 3.3, WT: 0.2,
  plat: { x0: 11, x1: 17, z0: 0, z1: 5.2, y: 0.6 }, steps: { x0: 9.8, x1: 11, z0: 1.0, z1: 4.4, n: 4 },
  tub: { x: 14.3, z: 2.6, ri: 1.22, ro: 1.41, wy: 0.53, seat: 0.12 },
  cab: { n: [17.4, 19.5, 21.6], w: 1.9 }, jets: 1, burst: 0, loyly: 0, film: 0, ready: false };
const TBT = { ok: false, n: 0 };
// ---------- photo tiles: Ollie's sheets; the panel seams and rivets, the coin rubber and the stone joints are painted onto the tiles ----------
function tbTexLoad() {
  if (typeof TB_TEXP === 'undefined') return null;
  const F = v => () => v, R = (b, k) => (i, L, h) => clamp(b - h * k, 0.04, 1);
  const rivet = (g, x, y, r) => { const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.6, 'rgba(160,150,175,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  // one 1.2 m steel panel per tile: a dark seam on two edges (they wrap), rivets 6 cm in from every edge
  const panel = (g, W, H) => { g.fillStyle = 'rgba(12,10,18,0.9)'; g.fillRect(0, 0, 3, H); g.fillRect(0, 0, W, 3); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(3, 3, 1, H - 3); g.fillRect(3, 3, W - 3, 1);
    const n = 6, m = W * 0.05, r = W * 0.009; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; rivet(g, m, t * H, r); rivet(g, W - m, t * H, r); rivet(g, t * W, m, r); rivet(g, t * W, H - m, r); } };
  // coin-pattern rubber: raised discs on a 4 cm grid
  const coins = (g, W, H) => { const n = 15, s = W / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + 0.5) * s, y = (j + 0.5) * s, r = s * 0.3;
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.beginPath(); g.arc(x + r * 0.15, y + r * 0.15, r * 1.08, 0, TAU); g.fill(); g.fillStyle = 'rgba(150,150,150,0.22)'; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } };
  // 60 cm stone flags: a pale joint on two edges
  const joints = (g, W, H) => { g.fillStyle = 'rgba(70,66,60,0.55)'; g.fillRect(0, 0, 2, H); g.fillRect(0, 0, W, 2); g.fillStyle = 'rgba(225,220,210,0.35)'; g.fillRect(2, 0, 1, H); g.fillRect(0, 2, W, 1); };
  return phLoad(TB_TEXP, {
    rivet: ['tbRivetT', { k: 0.9, rough: F(0.5), draw: panel }], diamond: ['tbDiamT', { k: 1.4, rough: R(0.42, 0.15) }], brushed: ['tbBrushT', { k: 0.3, rough: F(0.32) }],
    mosaicD: ['tbMosDT', { k: 0.8, rough: R(0.2, 0.1) }], mosaicL: ['tbMosLT', { k: 0.8, rough: R(0.22, 0.1) }], stone: ['tbStoneT', { k: 0.5, rough: F(0.24), draw: joints }],
    pine: ['tbPineT', { k: 0.6, rough: F(0.75) }], perf: ['tbPerfT', { k: 1.2, rough: F(0.45) }], leather: ['tbLeathT', { k: 0.7, rough: R(0.48, 0.1) }],
    rubber: ['tbRubT', { k: 1.2, rough: F(0.7), draw: coins }], neon: ['tbNeonT', { k: 0.1, rough: F(0.3) }], oak: ['tbOakT', { k: 0.6, rough: R(0.4, 0.1) }],
    carpet: ['tbCarpT', { k: 1.2, rough: F(0.97) }], water: ['tbWaterT', { k: 1.6, rough: F(0.1) }], towel: ['tbTowelT', { k: 1.4, rough: F(0.98) }],
    terrazzo: ['tbTerrT', { k: 0.4, rough: R(0.3, 0.08) }], scuff: ['tbScuffT', { k: 0.6, rough: F(0.42) }], plaster: ['tbPlasT', { k: 0.8, rough: F(0.9) }] }, TBT);
}
// ---------- canvases: the cinema screen, the bar's neon sign, the sauna thermometer, small signs ----------
function tbCanvases() {
  { const [c, g] = kitCv(512, 224); TB.scr = { c, g }; tbFilm(0); TEX.tbScreen = canvasTex(c); }
  { const [c, g] = kitCv(1024, 192); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 192); g.font = 'italic 600 132px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const [b, a] of [[26, 0.25], [12, 0.6], [0, 1]]) { g.shadowColor = '#ff3d9a'; g.shadowBlur = b; g.fillStyle = a < 1 ? 'rgba(255,61,154,' + a + ')' : '#ffd6ec'; g.fillText('Trombeta', 512, 100); }
    TEX.tbSign = canvasTex(c); }
  { const [c, g] = kitCv(256, 256); g.fillStyle = '#f3ead8'; g.beginPath(); g.arc(128, 128, 124, 0, TAU); g.fill(); g.strokeStyle = '#7a5a2a'; g.lineWidth = 6; g.stroke();
    g.fillStyle = '#3a2a18'; g.font = '600 22px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let v = 0; v <= 120; v += 20) { const a = PI * 0.75 + v / 120 * PI * 1.5; g.fillText(String(v), 128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92);
      g.fillRect(128 + Math.cos(a) * 108 - 2, 128 + Math.sin(a) * 108 - 2, 4, 4); }
    g.font = '600 18px sans-serif'; g.fillText('°C', 128, 178); const a = PI * 0.75 + 88 / 120 * PI * 1.5; g.strokeStyle = '#a01818'; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 84, 128 + Math.sin(a) * 84); g.stroke();
    g.fillStyle = '#222'; g.beginPath(); g.arc(128, 128, 9, 0, TAU); g.fill(); TEX.tbDial = canvasTex(c); }
  { const [c, g] = kitCv(512, 128); g.fillStyle = '#16131c'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#8a7fa0'; g.lineWidth = 4; g.strokeRect(6, 6, 500, 116);
    g.fillStyle = '#e8e2f0'; g.font = '600 46px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    TB.signs = {}; for (const [k, t] of [['sauna', 'SAUNA  90°'], ['steam', 'STEAM'], ['show', 'SHOWERS'], ['cine', 'CINEMA'], ['cab', 'CABINS'], ['lock', 'LOCKERS']]) {
      g.fillStyle = '#16131c'; g.fillRect(8, 8, 496, 112); g.fillStyle = '#e8e2f0'; g.fillText(t, 256, 66); TB.signs[k] = canvasTex(Object.assign(document.createElement('canvas'), { width: 512, height: 128 })); TB.signs[k].image.getContext('2d').drawImage(c, 0, 0); TB.signs[k].needsUpdate = true; } }
}
// the film on the cinema screen: slow colour fields and a horizon (abstract on purpose: it reads as light, never as a picture)
function tbFilm(t) { const S = TB.scr; if (!S) return; const g = S.g, W = 512, H = 224, k = TB.film % 3;
  const sky = [['#1b3a78', '#6ea0e8'], ['#4a1c5a', '#e88a6e'], ['#0e2a38', '#5ec8c8']][k], gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, sky[0]); gr.addColorStop(0.62, sky[1]); gr.addColorStop(0.63, '#141826'); gr.addColorStop(1, '#0a0c14'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) { const x = (W * (0.2 + 0.25 * i) + t * (8 + i * 5)) % (W + 160) - 80, y = H * (0.25 + 0.08 * Math.sin(t * 0.2 + i)), r = 40 + 18 * i, c = g.createRadialGradient(x, y, 0, x, y, r);
    c.addColorStop(0, 'rgba(255,255,255,0.32)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  const sx = W * (0.5 + 0.3 * Math.sin(t * 0.05)), s = g.createRadialGradient(sx, H * 0.6, 0, sx, H * 0.6, 120); s.addColorStop(0, 'rgba(255,230,190,0.5)'); s.addColorStop(1, 'rgba(255,230,190,0)'); g.fillStyle = s; g.fillRect(0, 0, W, H);
  if (TEX.tbScreen) TEX.tbScreen.needsUpdate = true; }
// ---------- materials ----------
function tbMats() {
  const nw = { noWet: true }, S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.8 : r, metalness: 0, tile: 1 }, x || {}), Object.assign({ key: 'tbplain' }, nw));
  const TM = (n, t, tile, x, fb) => kitTM(n, t, Object.assign({ tile }, x || {}), Object.assign({ key: 'tbtex' }, nw), fb);
  const E = (n, c, i, x) => S(n, 0x111111, 0.6, Object.assign({ emissive: col(c), emissiveIntensity: i, cast: false }, x || {}));
  TM('tbRivet', 'tbRivetT', 1.2, { color: 0xd8cce8, metalness: 0.15, envMapIntensity: 0.55 }, 0x5d536e);
  TM('tbRivetC', 'tbRivetT', 1.2, { color: 0xb08890, metalness: 0.15, envMapIntensity: 0.3 }, 0x4a3438);
  TM('tbDiam', 'tbDiamT', 0.5, { metalness: 0.35, envMapIntensity: 0.6 }, 0xa02020);
  TM('tbBrush', 'tbBrushT', 0.8, { metalness: 0.55, envMapIntensity: 0.9, color: 0xe8eaee }, 0x9a9da2);
  TM('tbPlate', 'tbScuffT', 1.2, { color: 0x8c8892, metalness: 0.25, roughness: 1.3, envMapIntensity: 0.6 }, 0x4a4650);
  TM('tbTerr', 'tbTerrT', 0.9, { envMapIntensity: 0.5 }, 0x26242a);
  TM('tbRub', 'tbRubT', 0.6, { color: 0x9a9a9a }, 0x1e1e20);
  TM('tbCeil', 'tbPlasT', 1.6, { color: 0xa098a8, envMapIntensity: 0.2 }, 0x2a2830);
  TM('tbVault', 'tbStoneT', 1.2, { color: 0x6a6158, envMapIntensity: 0.25 }, 0x3a3632);
  TM('tbMosD', 'tbMosDT', 0.32, { envMapIntensity: 0.4, color: 0xb0b4bc }, 0x2c2f35);
  TM('tbMosL', 'tbMosLT', 0.26, { envMapIntensity: 0.5, color: 0xd4ccc0 }, 0xc9c2b5);
  TM('tbStone', 'tbStoneT', 0.6, { color: 0xd8d2c8, envMapIntensity: 0.7 }, 0xb5aea2);
  TM('tbPine', 'tbPineT', 0.6, { envMapIntensity: 0.15, color: 0x948e86 }, 0xc98a4a);
  TM('tbPineL', 'tbPineT', 0.6, { envMapIntensity: 0.15, color: 0xa8a090 }, 0xd09a5a);
  // the sauna is pine on every pixel of its view: no normal map on its boards (the slats and the tile's grooves carry the relief; headset budget)
  for (const k of ['tbPine', 'tbPineL']) if (MATS[k]) MATS[k].normalMap = null;
  TM('tbPerf', 'tbPerfT', 0.42, { color: 0x9aa0a6, metalness: 0.25, envMapIntensity: 0.45 }, 0x5e6268);
  TM('tbLeath', 'tbLeathT', 0.45, { envMapIntensity: 0.6, color: 0x5a5a5e }, 0x161618);
  TM('tbOak', 'tbOakT', 0.9, { envMapIntensity: 0.3 }, 0x7a5030);
  TM('tbCarp', 'tbCarpT', 0.7, { color: 0x7a86a6 }, 0x1c2030);
  TM('tbTowel', 'tbTowelT', 0.22, { color: 0xf4f2ee }, 0xeeeeea);
  TM('tbNeon', 'tbNeonT', 1.0, { color: 0x080808, emissive: col(0xffffff), emissiveIntensity: 1.2, cast: false }, 0x221144);
  if (MATS.tbNeon && TEX.tbNeonT) MATS.tbNeon.emissiveMap = TEX.tbNeonT.map;
  S('tbWall', 0x5a5466, 0.85, { envMapIntensity: 0.3 }); S('tbCineW', 0x161a28, 0.95, { envMapIntensity: 0.15 });
  S('tbSteel', 0x3a3a40, 0.45, { metalness: 0.6 }); S('tbDark', 0x141416, 0.6); S('tbBlack', 0x0b0b0c, 0.35); S('tbChrome', 0xe8eaee, 0.12, { metalness: 0.95, envMapIntensity: 1.1 });
  S('tbBrass', 0xc8a060, 0.3, { metalness: 0.85 }); S('tbPineF', 0x8a6a4a, 0.8); S('tbStoneS', 0x5c5a58, 0.9); S('tbRubberB', 0x101012, 0.7); S('tbPineD', 0x6a4222, 0.8);
  S('tbGlass', 0xdce8ee, 0.04, { transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 1.4 });
  S('tbBottleG', 0x2f6b3a, 0.08, { emissive: col(0x2f6b3a), emissiveIntensity: 0.15 }); S('tbBottleA', 0x8a4a14, 0.08, { emissive: col(0x8a4a14), emissiveIntensity: 0.15 }); S('tbBottleC', 0xc8d8e0, 0.06, { emissive: col(0x6a7a80), emissiveIntensity: 0.15 });
  S('tbFlip', 0x1a1a1c, 0.6); S('tbFlipS', 0x2c4a8a, 0.6); S('tbDrink', 0xd88a2a, 0.1, { emissive: col(0x6a3a08), emissiveIntensity: 0.3 });
  // the jacuzzi: its water reads the water tile as ripples (normal) and as the light from below (emissive); both scroll in tbUpdate
  const WT = TEX.tbWaterT; S('tbWater', 0x05303c, 0.16, Object.assign({ transparent: true, opacity: 0.86, depthWrite: false, cast: false, envMapIntensity: 1.0, emissive: col(0x2ac0dc), emissiveIntensity: 0.75 }, WT ? { normalMap: WT.normal, normalScale: new THREE.Vector2(0.5, 0.5), emissiveMap: WT.map } : {}));
  if (WT) { for (const k of ['normal', 'map']) { WT[k].wrapS = WT[k].wrapT = THREE.RepeatWrapping; } }
  E('tbTubIn', 0x2ab4d0, 0.9, { color: col(0x7ac8d8) }); if (TEX.tbMosLT) { MATS.tbTubIn.map = TEX.tbMosLT.map; MATS.tbTubIn.userData.tile = 0.26; }
  // emissive lights: LED bars (violet, pink), step nosings (red), corridor strips (red), the cabins' cage bulbs, downlights, the sauna lamp
  E('tbLedV', 0xa070ff, 2.2); E('tbLedP', 0xff4fa0, 2.0); E('tbLedR', 0xff2a30, 1.8); E('tbLedB', 0x4a8aff, 1.6);
  E('tbBulb', 0xffc890, 2.4, { color: col(0xfff0dc) }); E('tbDown', 0xfff0e0, 1.6, { color: col(0xffffff) }); E('tbDownC', 0xdfefff, 1.6, { color: col(0xffffff) });
  E('tbSaunaL', 0xffb060, 1.8, { color: col(0xf8e0c0) }); E('tbStove', 0xff6a1a, 2.2); E('tbOcc', 0xff2020, 2.6);
  stdMat('tbSign', { map: TEX.tbSign, color: col(0x000000), emissive: col(0xffffff), emissiveMap: TEX.tbSign, emissiveIntensity: 1.4, roughness: 0.5, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, cast: false, tile: 1 }, { key: 'tbsign', noWet: true });
  stdMat('tbScreen', { color: col(0x000000), emissive: col(0xffffff), emissiveMap: TEX.tbScreen, emissiveIntensity: 1.0, roughness: 0.9, cast: false, tile: 1 }, { key: 'tbscr', noWet: true });
  stdMat('tbDial', { map: TEX.tbDial, roughness: 0.3, tile: 1 }, { key: 'tbdial', noWet: true });
  for (const k in TB.signs) stdMat('tbSign_' + k, { map: TB.signs[k], color: col(0xffffff), roughness: 0.5, emissive: col(0xffffff), emissiveMap: TB.signs[k], emissiveIntensity: 0.25, tile: 1 }, { key: 'tbsignp', noWet: true });
}
// ---------- helpers (world coordinates) ----------
// Build what SB holds so far as this room's meshes, each moved to its own centre: three sorts opaque meshes front to back
// by position and culls them by bounds, so a room's walls no longer get shaded behind another room's (all-at-the-origin
// merged meshes were drawn in arbitrary order: the sauna paid for the hall behind its pine). Headset budget.
function tbFlush(name) { const ms = SB.build(scene, name), c = new THREE.Vector3();
  for (const m of ms) { const g = m.geometry; g.computeBoundingBox(); g.boundingBox.getCenter(c); g.translate(-c.x, -c.y, -c.z); m.position.copy(c); m.updateMatrixWorld(); g.computeBoundingSphere(); g.computeBoundingBox(); m.userData.bakeMe = true; m.userData.bkCtr = c.clone(); } }
function tbBox(x0, x1, y0, y1, z0, z1, mat, B) { (B || SB).add(boxG(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)), MATS[mat] || mat, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), { uvOff: [0, 0] }); }
function tbRB(x, y, z, w, h, d, r, mat, ry, rx) { const g = roUVg(roundBoxG(w, h, d, r, 2)); SB.add(g, MATS[mat] || mat, mtx(x, y, z, rx || 0, ry || 0, 0), { uvOff: [0, 0] }); }
function roUVg(g) { const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else uv.setXY(i, p.getX(i), p.getY(i)); }
  g.userData.metric = true; return g; }
function tbCyl(x, z, y0, y1, r, mat, seg, rb, open) { SB.add(cylG(r, rb === undefined ? r : rb, y1 - y0, seg || 16, open), MATS[mat] || mat, mtx(x, (y0 + y1) / 2, z), { uvOff: [0, 0] }); }
function tbFloor(x0, x1, z0, z1, mat, y) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + x1) / 2 + p.getX(i), -((z0 + z1) / 2 + p.getZ(i))); g.userData.metric = true; SB.add(g, MATS[mat], mtx((x0 + x1) / 2, y === undefined ? 0 : y, (z0 + z1) / 2), { uvOff: [0, 0] }); }
function tbCeil(x0, x1, z0, z1, y, mat) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(PI / 2); const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + x1) / 2 + p.getX(i), (z0 + z1) / 2 + p.getZ(i)); g.userData.metric = true; SB.add(g, MATS[mat], mtx((x0 + x1) / 2, y, (z0 + z1) / 2), { uvOff: [0, 0] }); }
// a wall face with openings: W = kitWall(...), a0..a1 along it, ops [[b0, b1, top], ...]
function tbWall(W, a0, a1, h, mat, ops, y0) { y0 = y0 || 0; let a = a0; const m = MATS[mat];
  for (const [b0, b1, top] of (ops || []).slice().sort((p, q) => p[0] - q[0])) { kitWallRect(SB, W, a, b0, y0, h, m); if (top < h) kitWallRect(SB, W, b0, b1, top, h, m); a = b1; }
  kitWallRect(SB, W, a, a1, y0, h, m); }
// the reveal of an opening through the 0.2 m gap between two rooms: ax 'x' = the wall runs along z at x = c0..c1; 'z' = along x at z = c0..c1
function tbReveal(ax, c0, c1, b0, b1, top, mat, frame) { const m = MATS[mat], d = c1 - c0, cm = (c0 + c1) / 2, w = b1 - b0, bm = (b0 + b1) / 2;
  if (ax === 'x') { SB.add(planeM(d, top), m, mtx(cm, top / 2, b0, 0, 0, 0)); SB.add(planeM(d, top), m, mtx(cm, top / 2, b1, 0, PI, 0)); SB.add(planeM(d, w), m, mtx(cm, top, bm, PI / 2, 0, 0)); }
  else { SB.add(planeM(d, top), m, mtx(b0, top / 2, cm, 0, PI / 2, 0)); SB.add(planeM(d, top), m, mtx(b1, top / 2, cm, 0, -PI / 2, 0)); SB.add(planeM(w, d), m, mtx(bm, top, cm, PI / 2, 0, 0)); }
  if (frame) { const f = 0.05, p = 0.012;   // a steel door frame proud of both faces, its jambs stopping under the head
    if (ax === 'x') for (const x of [c0 - p / 2, c1 + p / 2]) { tbBox(x - p / 2, x + p / 2, 0, top, b0 - f, b0, frame); tbBox(x - p / 2, x + p / 2, 0, top, b1, b1 + f, frame); tbBox(x - p / 2, x + p / 2, top, top + f, b0 - f, b1 + f, frame); }
    else for (const z of [c0 - p / 2, c1 + p / 2]) { tbBox(b0 - f, b0, 0, top, z - p / 2, z + p / 2, frame); tbBox(b1, b1 + f, 0, top, z - p / 2, z + p / 2, frame); tbBox(b0 - f, b1 + f, top, top + f, z - p / 2, z + p / 2, frame); } } }
// a vertical LED light bar in a steel housing on a wall (the hall's reference image)
function tbLightBar(W, a, y0, y1, mat, grp, c) { const p = kitOnWall(W, a, (y0 + y1) / 2, 0.03), h = y1 - y0, M = mtx(p.x, p.y, p.z, 0, p.ry, 0);
  SB.add(boxG(0.11, h + 0.06, 0.06), MATS.tbBrush, M); SB.add(boxG(0.045, h, 0.01), MATS[mat], M.clone().multiply(mtx(0, 0, 0.032)));
  const q = kitOnWall(W, a, (y0 + y1) / 2, 0.12); for (let k = 0; k < 3; k++) halo(q.x, y0 + h * (k + 0.5) / 3, q.z, 0.55, c, grp); }
// ---------- the shell ----------
function tbShell() {
  const H = TB.H, wz = (c, n) => kitWall('z', c, n), wx = (c, n) => kitWall('x', c, n);
  // --- lockers: rubber floor, stone walls to the springing, a segmental vault along x (crown 3.2) ---
  tbFloor(0, 6.3, 0, 4.9, 'tbRub');
  const SP = 2.3, CR = 3.2, half = 2.45, rise = CR - SP, R = (half * half + rise * rise) / (2 * rise), yc = CR - R, th0 = Math.asin(half / R);
  tbWall(wz(0, 1), 0, 6.3, SP, 'tbVault'); tbWall(wz(4.9, -1), 0, 6.3, SP, 'tbVault');
  tbWall(wx(0, 1), 0, 4.9, SP, 'tbVault', [[1.8, 3.1, 2.25]]); tbWall(wx(6.3, -1), 0, 4.9, SP, 'tbVault', [[1.8, 3.0, 2.25]]);
  { const g = new THREE.PlaneGeometry(6.3, 1, 8, 28), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i) + 3.15, t = p.getY(i) + 0.5, th = lerp(-th0, th0, t); p.setXYZ(i, x, yc + R * Math.cos(th), half + R * Math.sin(th)); uv.setXY(i, x, R * th); }
    g.computeVertexNormals(); g.userData.metric = true; SB.add(g, MATS.tbVault, null, { uvOff: [0, 0] });
    // the lunettes over the end walls
    for (const [x, flip] of [[0, true], [6.3, false]]) { const sh = new THREE.Shape(); sh.moveTo(0, SP); for (let k = 0; k <= 24; k++) { const th = lerp(-th0, th0, k / 24); sh.lineTo(half + R * Math.sin(th), yc + R * Math.cos(th)); } sh.lineTo(4.9, SP);
      const lg = new THREE.ShapeGeometry(sh), lp = lg.attributes.position, lu = lg.attributes.uv; for (let i = 0; i < lp.count; i++) { const zz = lp.getX(i), yy = lp.getY(i); lp.setXYZ(i, x, yy, zz); lu.setXY(i, zz, yy); }
      if (flip) { const ix = lg.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } }
      lg.computeVertexNormals(); lg.userData.metric = true; SB.add(lg, MATS.tbVault, null, { uvOff: [0, 0] }); }
    // pipes along the vault and a cornice band at the springing
    for (const z of [0.28, 4.62]) { addRod(SB, MATS.tbSteel, [0.02, 2.52, z], [6.28, 2.52, z], 0.07, 12); for (let x = 0.6; x < 6.2; x += 1.4) tbBox(x - 0.03, x + 0.03, 2.3, 2.6, z - 0.08, z + 0.08, 'tbDark'); }
    for (const [z0, z1] of [[0, 0.06], [4.84, 4.9]]) tbBox(0, 6.3, SP - 0.04, SP + 0.04, z0, z1, 'tbStoneS'); }
  // --- the stair to the street: west through the lockers' wall, red diamond plate, rising to a closed steel door ---
  { const z0 = 1.8, z1 = 3.1, n = 15, rs = 0.2, run = 0.28, x0 = -0.2;
    tbReveal('x', -0.2, 0, z0, z1, 2.25, 'tbVault', 'tbSteel');
    for (let k = 0; k < n; k++) { const xa = x0 - (k + 1) * run, xb = x0 - k * run; tbBox(xa, xb, 0, (k + 1) * rs, z0 + 0.01, z1 - 0.01, 'tbDiam'); tbBox(xb - 0.03, xb + 0.006, (k + 1) * rs - 0.025, (k + 1) * rs - 0.008, z0 + 0.04, z1 - 0.04, 'tbLedB'); }
    const xt = x0 - n * run, yt = n * rs; tbBox(xt - 0.59, xt, 0, yt, z0 + 0.01, z1 - 0.01, 'tbDiam');
    tbWall(wz(z0, 1), xt - 0.6, x0, yt + 2.5, 'tbRivet'); tbWall(wz(z1, -1), xt - 0.6, x0, yt + 2.5, 'tbRivet'); tbWall(wx(xt - 0.6, 1), z0, z1, yt + 2.5, 'tbRivet');
    tbCeil(xt - 0.6, x0, z0, z1, yt + 2.5, 'tbCeil');
    // the street door at the top, shut: steel with a push bar and a green exit sign over it
    { const W = wx(xt - 0.6, 1); kitWallBox(SB, W, 2.45, yt + 1.05, 0.95, 2.1, 0.04, MATS.tbSteel); kitWallBox(SB, W, 2.45, yt + 1.0, 0.8, 0.05, 0.08, MATS.tbChrome, 0.04);
      kitWallBox(SB, W, 2.45, yt + 2.3, 0.36, 0.14, 0.03, MATS.tbLedB); halo(xt - 0.45, yt + 2.3, 2.45, 0.6, [0.4, 0.6, 1], 3); }
    addRod(SB, MATS.tbChrome, [x0, 0.95, z1 - 0.06], [xt, yt + 0.95, z1 - 0.06], 0.022, 10); }
  tbFlush('tbL');
  // --- the hall: terrazzo floor, riveted violet steel walls, dark ceiling with ducts ---
  tbFloor(6.5, 17, 0, 7.5, 'tbTerr'); tbCeil(6.5, 17, 0, 7.5, H, 'tbCeil');
  tbWall(wz(0, 1), 6.5, 17, H, 'tbRivet'); tbWall(wx(6.5, 1), 0, 7.5, H, 'tbRivet', [[1.8, 3.0, 2.25], [5.6, 6.6, 2.2]]);
  tbWall(wx(17, -1), 0, 7.5, H, 'tbRivet', [[5.6, 6.6, 2.2]]);
  tbWall(wz(7.5, -1), 6.5, 17, H, 'tbRivet', [[7.2, 8.3, 2.2], [12.2, 13.0, 2.1], [15.0, 15.8, 2.05]]);
  tbReveal('x', 6.3, 6.5, 1.8, 3.0, 2.25, 'tbRivet', 'tbSteel'); tbReveal('x', 6.3, 6.5, 5.6, 6.6, 2.2, 'tbRivet', 'tbSteel'); tbReveal('x', 17, 17.2, 5.6, 6.6, 2.2, 'tbRivet', 'tbSteel');
  tbReveal('z', 7.5, 7.7, 7.2, 8.3, 2.2, 'tbMosL', 'tbSteel'); tbReveal('z', 7.5, 7.7, 12.2, 13.0, 2.1, 'tbMosD', 'tbSteel'); tbReveal('z', 7.5, 7.7, 15.0, 15.8, 2.05, 'tbPine', 'tbPineD');
  // ducts and cable trays under the ceiling; a skirting of steel angle
  addRod(SB, MATS.tbBrush, [6.6, 2.95, 6.6], [16.9, 2.95, 6.6], 0.2, 16); addRod(SB, MATS.tbBrush, [8.0, 3.0, 0.45], [16.9, 3.0, 0.45], 0.16, 16);
  for (let x = 7.2; x < 16.8; x += 1.6) { tbBox(x - 0.02, x + 0.02, 2.95, H, 6.55, 6.65, 'tbDark'); tbBox(x - 0.02, x + 0.02, 3.0, H, 0.4, 0.5, 'tbDark'); }
  tbBox(6.6, 16.9, 3.08, 3.12, 3.4, 3.7, 'tbSteel');
  // LED light bars on the walls (violet, one pink pair by the steps)
  tbLightBar(wz(0, 1), 10.4, 0.9, 2.7, 'tbLedP', 3, [1, 0.35, 0.7]); tbLightBar(wz(0, 1), 16.2, 1.4, 3.0, 'tbLedV', 3, [0.65, 0.45, 1]);
  tbLightBar(wx(17, -1), 1.3, 1.4, 3.0, 'tbLedV', 3, [0.65, 0.45, 1]); tbLightBar(wx(17, -1), 4.2, 1.4, 3.0, 'tbLedV', 3, [0.65, 0.45, 1]);
  tbLightBar(wz(7.5, -1), 10.0, 0.6, 2.6, 'tbLedV', 3, [0.65, 0.45, 1]); tbLightBar(wz(7.5, -1), 14.4, 0.6, 2.6, 'tbLedV', 3, [0.65, 0.45, 1]);
  tbLightBar(wx(6.5, 1), 4.3, 0.6, 2.6, 'tbLedP', 3, [1, 0.35, 0.7]);
  // downlights
  for (const [x, z] of [[8.2, 3.6], [8.2, 6.0], [12.5, 6.4], [15.5, 6.4]]) { tbCyl(x, z, H - 0.02, H, 0.09, 'tbDown', 20); halo(x, H - 0.08, z, 0.7, [1, 0.9, 0.8], 0); pool(x, z, 1.4, 0.45, 0); }
  // --- the platform and the steps ---
  tbPlatform(); tbFlush('tbH');
  // --- showers: beige mosaic, stone floor ---
  { const x0 = 6.5, x1 = 11.5, z0 = 7.7, z1 = 10.4, h = 2.6; tbFloor(x0, x1, z0, z1, 'tbStone'); tbCeil(x0, x1, z0, z1, h, 'tbCeil');
    tbWall(wz(z0, 1), x0, x1, h, 'tbMosL', [[7.2, 8.3, 2.2]]); tbWall(wz(z1, -1), x0, x1, h, 'tbMosL'); tbWall(wx(x0, 1), z0, z1, h, 'tbMosL'); tbWall(wx(x1, -1), z0, z1, h, 'tbMosL'); }
  tbFlush('tbS');
  // --- steam room: dark mosaic all over, ceiling included ---
  { const x0 = 11.7, x1 = 14.1, z0 = 7.7, z1 = 10.4, h = 2.5; tbFloor(x0, x1, z0, z1, 'tbMosD'); tbCeil(x0, x1, z0, z1, h, 'tbMosD');
    tbWall(wz(z0, 1), x0, x1, h, 'tbMosD', [[12.2, 13.0, 2.1]]); tbWall(wz(z1, -1), x0, x1, h, 'tbMosD'); tbWall(wx(x0, 1), z0, z1, h, 'tbMosD'); tbWall(wx(x1, -1), z0, z1, h, 'tbMosD'); }
  tbFlush('tbT');
  // --- sauna: pine, a slatted floor over dark tile ---
  { const x0 = 14.3, x1 = 17, z0 = 7.7, z1 = 10.4, h = 2.4; tbFloor(x0, x1, z0, z1, 'tbStoneS'); tbCeil(x0, x1, z0, z1, h, 'tbPine');
    tbWall(wz(z0, 1), x0, x1, h, 'tbPine', [[15.0, 15.8, 2.05]]); tbWall(wz(z1, -1), x0, x1, h, 'tbPine'); tbWall(wx(x0, 1), z0, z1, h, 'tbPine'); tbWall(wx(x1, -1), z0, z1, h, 'tbPine');
    for (let x = x0 + 0.06; x < x1 - 0.05; x += 0.12) tbBox(x, x + 0.09, 0.0, 0.035, z0 + 0.05, z1 - 0.05, 'tbPineF'); }   // plain: the floor boards are under every sauna view (budget)
  tbFlush('tbN');
  // --- cabin corridor and the six cabins ---
  { const z0 = 5.5, z1 = 6.7, x0 = 17.2, x1 = 23.6, h = 2.55; tbFloor(x0, x1, z0, z1, 'tbTerr'); tbCeil(x0, x1, z0, z1, h, 'tbCeil');
    const dn = TB.cab.n.map(a => [a + 1.0, a + 1.75, 2.05]); tbWall(wz(z0, 1), x0, x1, h, 'tbRivetC', dn); tbWall(wz(z1, -1), x0, x1, h, 'tbRivetC', dn);
    tbWall(wx(x0, 1), z0, z1, h, 'tbRivetC', [[5.6, 6.6, 2.2]]); tbWall(wx(x1, -1), z0, z1, h, 'tbRivetC');
    for (const z of [z0 + 0.012, z1 - 0.012]) tbBox(x0 + 0.05, x1 - 0.05, 0.03, 0.05, z - 0.006, z + 0.006, 'tbLedR');
    for (const x of [18.4, 20.5, 22.6]) { tbCyl(x, 6.1, h - 0.02, h, 0.07, 'tbDown', 16); halo(x, h - 0.06, 6.1, 0.45, [1, 0.6, 0.6], 0); }
    tbFlush('tbC');
    for (let i = 0; i < 3; i++) for (const side of [-1, 1]) { tbCabin(TB.cab.n[i], side, i); tbFlush('tbC' + i + side); } }
  // --- cinema: dark blue fabric walls, carpet, the risers ---
  { const x0 = 0, x1 = 6.3, z0 = 5.1, z1 = 11.3, h = 3.0; tbFloor(x0, x1, z0, z1, 'tbCarp'); tbCeil(x0, x1, z0, z1, h, 'tbCineW');
    tbWall(wz(z0, 1), x0, x1, h, 'tbCineW'); tbWall(wz(z1, -1), x0, x1, h, 'tbCineW'); tbWall(wx(x0, 1), z0, z1, h, 'tbCineW'); tbWall(wx(x1, -1), z0, z1, h, 'tbCineW', [[5.6, 6.6, 2.2]]); tbFlush('tbM'); }
}
// the raised platform round the jacuzzi, and the red steps up to it
function tbPlatform() { const P = TB.plat, St = TB.steps, T = TB.tub, y = P.y;
  // the top: a steel plate with the tub's hole cut in it
  { const sh = new THREE.Shape(); sh.moveTo(P.x0, -P.z0); sh.lineTo(P.x1, -P.z0); sh.lineTo(P.x1, -P.z1); sh.lineTo(P.x0, -P.z1); sh.lineTo(P.x0, -P.z0);
    const hole = new THREE.Path(); hole.absarc(T.x, -T.z, T.ro - 0.005, 0, TAU, true); sh.holes.push(hole);
    const g = new THREE.ShapeGeometry(sh, 48); g.rotateX(-PI / 2); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), -p.getZ(i));
    g.userData.metric = true; SB.add(g, MATS.tbPlate, mtx(0, y, 0), { uvOff: [0, 0] }); }
  // faces: the front (x = 11) beside the steps and the south face, clad in riveted steel; brushed angle on the edges
  const W1 = kitWall('x', P.x0, -1), W2 = kitWall('z', P.z1, 1);
  kitWallRect(SB, W1, P.z0, St.z0, 0, y, MATS.tbRivet); kitWallRect(SB, W1, St.z1, P.z1, 0, y, MATS.tbRivet); kitWallRect(SB, W2, P.x0, P.x1, 0, y, MATS.tbRivet);
  tbBox(P.x0 - 0.03, P.x0 + 0.01, y - 0.04, y + 0.006, P.z0, St.z0, 'tbBrush'); tbBox(P.x0 - 0.03, P.x0 + 0.01, y - 0.04, y + 0.006, St.z1, P.z1 + 0.03, 'tbBrush'); tbBox(P.x0 + 0.01, P.x1, y - 0.04, y + 0.006, P.z1 - 0.01, P.z1 + 0.03, 'tbBrush');
  // steps: four 15 cm risers, 30 cm treads of red diamond plate, brushed nosings and a pink LED under each nose
  for (let k = 0; k < St.n; k++) { const xa = St.x0 + k * 0.3, xb = xa + 0.3, top = (k + 1) * 0.15; tbBox(xa, xb, 0, top, St.z0, St.z1, 'tbDiam');
    tbBox(xa - 0.012, xa + 0.04, top - 0.035, top + 0.004, St.z0, St.z1, 'tbBrush'); if (k > 0) tbBox(xa - 0.004, xa + 0.004, top - 0.15 + 0.01, top - 0.15 + 0.025, St.z0 + 0.05, St.z1 - 0.05, 'tbLedP'); }
  // a handrail beside the steps and along the platform's open edge
  const rail = (a, b) => addRod(SB, MATS.tbBrush, a, b, 0.022, 10), post = (x, z, y0) => addRod(SB, MATS.tbBrush, [x, y0, z], [x, y0 + 0.95, z], 0.02, 8);
  rail([St.x0 + 0.05, 1.0, St.z1 + 0.1], [P.x0 + 0.2, y + 0.95, St.z1 + 0.1]); post(St.x0 + 0.05, St.z1 + 0.1, 0.05); post(P.x0 + 0.2, St.z1 + 0.1, y);
  rail([P.x0 + 0.2, y + 0.95, P.z1 - 0.08], [P.x1 - 0.1, y + 0.95, P.z1 - 0.08]); rail([P.x0 + 0.2, y + 0.5, P.z1 - 0.08], [P.x1 - 0.1, y + 0.5, P.z1 - 0.08]);
  for (let x = P.x0 + 0.2; x < P.x1; x += 1.45) post(x, P.z1 - 0.08, y);
  colSeg(P.x0, P.z0, P.x0, St.z0, 'plat'); colSeg(P.x0, St.z1, P.x0, P.z1, 'plat'); colSeg(P.x0, P.z1, P.x1, P.z1, 'plat'); colSeg(St.x0, St.z0, P.x0, St.z0, 'steps'); colSeg(St.x0, St.z1, P.x0, St.z1, 'steps');
  // the tub: a brushed steel rim (outer band, flat top, inner lip), a lit mosaic shell with a seat ledge, the water
  SB.add(latheG([[T.ro, y - 0.02], [T.ro, y + 0.025], [T.ro - 0.03, y + 0.05], [T.ri + 0.03, y + 0.05], [T.ri, y + 0.025], [T.ri, T.wy - 0.06]], 72), MATS.tbBrush, mtx(T.x, 0, T.z));
  { const g = latheG([[T.ri, T.wy - 0.06], [T.ri, T.seat], [0.86, T.seat], [0.86, -0.32], [0.001, -0.32]], 64), uv = g.attributes.uv, p = g.attributes.position;
    for (let i = 0; i < uv.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), r = Math.hypot(p.getX(i), p.getZ(i)); uv.setXY(i, a * Math.max(r, 0.3) * (r < 0.85 ? 1 : 1), p.getY(i) + (r < 0.85 && p.getY(i) < -0.3 ? r : 0)); }
    g.userData.metric = true; SB.add(g, MATS.tbTubIn, mtx(T.x, 0, T.z), { uvOff: [0, 0] }); }
  { const g = new THREE.CircleGeometry(T.ri + 0.002, 64); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + T.x) / 1.4, -(p.getZ(i) + T.z) / 1.4);
    TB.water = new THREE.Mesh(g, MATS.tbWater); TB.water.position.set(T.x, T.wy, T.z); TB.water.renderOrder = 3; scene.add(TB.water); }
  PL.tbJac = [T.x - 0.6, 3.05, T.z - 0.9];
  colCirc(T.x, T.z, T.ro + 0.1, 'tub'); aoBlob(T.x, T.z, T.ro + 0.25, T.ro + 0.25, 0.35);
  hitBox('The jacuzzi', T.x, T.wy, T.z, 2.4, 0.4, 2.4, 'tbJets');
  // a stack of towels and a pair of flip-flops on the platform, a shelf of water bottles by the rail
  tbTowels(16.4, y, 0.45, 3, 0); tbFlips(12.0, y, 4.6, 0.3);
}
function tbTowels(x, y, z, n, ry) { for (let k = 0; k < n; k++) tbRB(x, y + 0.045 + k * 0.085, z, 0.5, 0.09, 0.34, 0.035, 'tbTowel', ry + (k % 2 ? 0.05 : -0.03)); }
function tbFlips(x, y, z, ry) { for (const s of [-1, 1]) { const dx = Math.cos(ry) * s * 0.07, dz = -Math.sin(ry) * s * 0.07; tbRB(x + dx, y + 0.012, z + dz + s * 0.03, 0.1, 0.022, 0.27, 0.01, 'tbFlip', ry + s * 0.12);
  addRod(SB, MATS.tbFlipS, [x + dx, y + 0.026, z + dz + s * 0.03 - 0.07], [x + dx + 0.03, y + 0.03, z + dz + s * 0.03], 0.006, 5); addRod(SB, MATS.tbFlipS, [x + dx, y + 0.026, z + dz + s * 0.03 - 0.07], [x + dx - 0.03, y + 0.03, z + dz + s * 0.03], 0.006, 5); } }
// one rest cabin: row side -1 = north of the corridor (z 2.5..5.3), +1 = south (z 6.9..9.7). Index 1 north is the one with its lamp on.
function tbCabin(x0, side, i) { const x1 = x0 + TB.cab.w, za = side < 0 ? 2.5 : 6.9, zb = side < 0 ? 5.3 : 9.7, h = 2.5, wz = (c, n) => kitWall('z', c, n), wx = (c, n) => kitWall('x', c, n);
  const zd = side < 0 ? zb : za, d0 = x0 + 1.0, d1 = x0 + 1.75, hero = side < 0 && i === 1, shut = (side < 0 && i === 0) || (side > 0 && i === 2);
  tbFloor(x0, x1, za, zb, 'tbTerr'); tbCeil(x0, x1, za, zb, h, 'tbCeil');
  tbWall(wz(za, 1), x0, x1, h, 'tbRivetC', side > 0 ? [[d0, d1, 2.05]] : null); tbWall(wz(zb, -1), x0, x1, h, 'tbRivetC', side < 0 ? [[d0, d1, 2.05]] : null);
  tbWall(wx(x0, 1), za, zb, h, 'tbRivetC'); tbWall(wx(x1, -1), za, zb, h, 'tbRivetC');
  tbReveal('z', side < 0 ? 5.3 : 6.7, side < 0 ? 5.5 : 6.9, d0, d1, 2.05, 'tbRivetC', 'tbSteel');
  // the mattress: black leather on a steel plinth, along the back wall
  const back = side < 0 ? za : zb, zm0 = side < 0 ? za + 0.05 : zb - 1.95, zm1 = zm0 + 1.9, mx0 = x0 + 0.08, mx1 = x0 + 1.6, zc = (zm0 + zm1) / 2, xc = (mx0 + mx1) / 2;
  tbBox(mx0 + 0.05, mx1 - 0.05, 0, 0.29, zm0 + 0.05, zm1 - 0.05, 'tbSteel'); tbRB(xc, 0.37, zc, mx1 - mx0, 0.17, zm1 - zm0, 0.05, 'tbLeath');
  tbBox(mx0, mx1, 0.28, 0.3, zm0, zm1, 'tbBrush'); colRect(xc, zc, (mx1 - mx0) / 2, (zm1 - zm0) / 2, 0, 'mattress'); aoBlob(xc, zc, 0.85, 1.05, 0.45);
  // the folded towel, a hook, the cage lamp on the side wall
  tbTowels(xc + 0.35, 0.455, back + side * -0.35, i === 2 ? 1 : 2, 0.2 * side);
  const lx = x0 + 0.012, lz = zc + side * -0.2; tbBox(lx, lx + 0.03, 1.62, 1.78, lz - 0.08, lz + 0.08, 'tbSteel'); tbCyl(lx + 0.12, lz, 1.62, 1.78, 0.055, 'tbBulb', 12);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; addRod(SB, MATS.tbDark, [lx + 0.12 + Math.cos(a) * 0.07, 1.6, lz + Math.sin(a) * 0.07], [lx + 0.12 + Math.cos(a) * 0.07, 1.8, lz + Math.sin(a) * 0.07], 0.006, 4); }
  for (const yy of [1.61, 1.7, 1.79]) SB.add(new THREE.TorusGeometry(0.072, 0.006, 4, 18), MATS.tbDark, mtx(lx + 0.12, yy, lz, PI / 2, 0, 0));
  halo(lx + 0.12, 1.7, lz, 0.6, [1, 0.72, 0.45], 1); pool(lx + 0.5, lz, 1.3, 0.5, 1); if (hero) PL.tbCabin = [lx + 0.35, 1.75, lz];
  hitBox('The cabin lamp', lx + 0.12, 1.7, lz, 0.25, 0.3, 0.25, 'lanterns');
  { const hx = x1 - 0.015, hz = zc + side * 0.5; tbBox(hx - 0.02, hx, 1.5, 1.58, hz - 0.03, hz + 0.03, 'tbBrush'); addRod(SB, MATS.tbBrush, [hx - 0.02, 1.54, hz], [hx - 0.09, 1.6, hz], 0.008, 6); }
  // the door: a steel leaf hinged at the corridor end, open into the cabin, or shut with the red light on over it
  { const hx = d1, hz = zd, ang = shut ? 0 : 1.48 * side, M = mtx(hx, 0, hz, 0, ang, 0), L = (g, m, lx, ly, lz) => SB.add(g, m, M.clone().multiply(mtx(lx, ly, lz)));
    L(boxG(0.74, 2.02, 0.04), MATS.tbSteel, -0.375, 1.02, side * 0.03); L(boxG(0.12, 0.025, 0.025), MATS.tbBrush, -0.66, 1.02, side * 0.07); L(boxG(0.12, 0.025, 0.025), MATS.tbBrush, -0.66, 1.02, -side * 0.01);
    if (shut) { const zo = side < 0 ? 5.52 : 6.68; tbBox((d0 + d1) / 2 - 0.05, (d0 + d1) / 2 + 0.05, 2.15, 2.22, zo - 0.01, zo + 0.01, 'tbOcc'); halo((d0 + d1) / 2, 2.18, zo - side * -0.05, 0.4, [1, 0.15, 0.15], 3); colSeg(d0, zd, d1, zd, 'door'); } } }
