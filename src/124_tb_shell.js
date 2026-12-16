// ===================== 124 TROMBETA BATH: the building =====================
// A reconstruction of the underground rooms at Rua do Trombeta 1C, from the published
// photographs and the listed rooms. Not a measured survey. No people.
// Floor y = 0. North is +Z (the stair and the jacuzzi hall). The bar is to the west.
const TB = {
  H: 2.72,
  tub: [1.75, 3.25],
  stair: { x0: -3.05, x1: -0.85, z0: 5.15, z1: 7.85 }
};

function tbBox(B, x0, x1, y0, y1, z0, z1, mat) {
  const w = Math.abs(x1 - x0), h = Math.abs(y1 - y0), d = Math.abs(z1 - z0);
  if (w < 0.02 || h < 0.02 || d < 0.02) return;
  (B || SB).add(boxG(w, h, d), mat, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
}
function tbSegs(a, b, gaps) {
  let segs = [[a, b]];
  for (const [g0, g1] of gaps || []) {
    const n = [];
    for (const [s, e] of segs) {
      if (g1 <= s || g0 >= e) { n.push([s, e]); continue; }
      if (g0 > s + 0.04) n.push([s, g0]);
      if (g1 < e - 0.04) n.push([g1, e]);
    }
    segs = n;
  }
  return segs;
}
function tbWallX(B, x, z0, z1, gaps, mat) {
  for (const [s, e] of tbSegs(z0, z1, gaps)) {
    tbBox(B, x, x + 0.14, 0, TB.H, s, e, mat);
    colRect(x + 0.07, (s + e) / 2, 0.12, (e - s) / 2, 0, 'wall');
  }
}
function tbWallZ(B, z, x0, x1, gaps, mat) {
  for (const [s, e] of tbSegs(x0, x1, gaps)) {
    tbBox(B, s, e, 0, TB.H, z, z + 0.14, mat);
    colRect((s + e) / 2, z + 0.07, (e - s) / 2, 0.12, 0, 'wall');
  }
}
function tbSlab(B, x0, x1, z0, z1, y, h, mat) {
  tbBox(B, x0, x1, y, y + h, z0, z1, mat);
}

function tbDiamond() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#7a141c'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#e23a42';
  for (let row = 0; row < 16; row++) for (let col = 0; col < 16; col++) {
    const ox = (row % 2) * 8, x = col * 16 + ox, y = row * 16;
    g.beginPath(); g.moveTo(x + 8, y + 2); g.lineTo(x + 14, y + 8); g.lineTo(x + 8, y + 14); g.lineTo(x + 2, y + 8); g.closePath(); g.fill();
  }
  g.strokeStyle = '#4a0c10'; g.lineWidth = 2; g.strokeRect(1, 1, 254, 254);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function tbSpeckle(hex, n) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d'); g.fillStyle = hex; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) {
    const v = 40 + (i * 17) % 80;
    g.fillStyle = 'rgba(' + v + ',' + v + ',' + (v + 6) + ',0.35)';
    g.fillRect((i * 53) % 256, (i * 97) % 256, 2, 2);
  }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function tbNeonMap() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#07060e'; g.fillRect(0, 0, 1024, 1024);
  const cols = ['#3c78ff', '#7a5cff', '#3ad4ff', '#2450d0'];
  let s = 17;
  const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < 46; i++) {
    g.strokeStyle = cols[i % cols.length]; g.globalAlpha = 0.55 + rnd() * 0.4; g.lineWidth = 1.5 + rnd() * 3.5;
    let x = 80 + rnd() * 860, y = 40 + rnd() * 940; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 7; k++) { const nx = x + (rnd() - 0.5) * 280, ny = y + (rnd() - 0.5) * 220; g.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2); x = nx; y = ny; }
    g.stroke();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}
function tbNameMap() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#120c14'; g.fillRect(0, 0, 1024, 256);
  g.strokeStyle = '#c9b7d4'; g.lineWidth = 3; g.strokeRect(18, 18, 988, 220);
  g.fillStyle = '#f4eef8'; g.font = '600 92px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('TROMBETA', 512, 108);
  g.font = '500 42px sans-serif'; g.fillStyle = '#d7c6e4'; g.fillText('BATH', 512, 176);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}

const TBT = { ok: false, n: 0 };
function tbTexLoad() {
  if (typeof TB_TEXP === 'undefined') return null;
  const R = (b, k) => (i, L, h) => clamp(b - h * k, 0.04, 1), F = v => () => v;
  return phLoad(TB_TEXP, {
    tread: ['tbTreadT', { k: 1.15, rough: R(0.42, 0.2) }], rubber: ['tbRubberT', { k: 0.55, rough: R(0.92, 0.05) }],
    leather: ['tbLeatherT', { k: 0.75, rough: R(0.48, 0.15) }], steel: ['tbSteelT', { k: 0.3, rough: R(0.32, 0.08) }],
    panel: ['tbPanelT', { k: 0.85, rough: R(0.72, 0.1) }], cedar: ['tbCedarT', { k: 0.8, rough: R(0.7, 0.1) }],
    mosaic: ['tbMosaicT', { k: 0.65, rough: R(0.42, 0.1) }], plaster: ['tbPlasterT', { k: 0.35, rough: F(0.93) }],
    towel: ['tbTowelT', { k: 1.15, rough: F(0.96) }], neon: ['tbNeonT', { k: 0.15, rough: F(0.45) }],
    oak: ['tbOakT', { k: 0.7, rough: R(0.5, 0.1) }], shower: ['tbShowerT', { k: 0.55, rough: R(0.4, 0.08) }],
    locker: ['tbLockerT', { k: 0.45, rough: R(0.55, 0.08) }], carpet: ['tbCarpetT', { k: 1.2, rough: F(0.97) }],
    vinyl: ['tbVinylT', { k: 0.5, rough: R(0.38, 0.12) }], stone: ['tbStoneT', { k: 0.7, rough: R(0.28, 0.15) }],
    water: ['tbWaterT', { k: 0.25, rough: R(0.12, 0.05) }], towel2: ['tbFoldT', { k: 1.0, rough: F(0.95) }]
  }, TBT);
}
function tbMats() {
  const o = { noWet: true }, K = (name, tex, extra, fb) => kitTM(name, tex, extra, Object.assign({ key: 'k' + name }, o), fb);
  K('tbTread', 'tbTreadT', { tile: 0.22, metalness: 0.22, roughness: 0.42, emissive: col(0xff1a22), emissiveIntensity: 0.18 }, 0x8a1820);
  K('tbFloorD', 'tbRubberT', { tile: 0.7, roughness: 0.92 }, 0x16141a);
  K('tbLeather', 'tbLeatherT', { tile: 0.42, metalness: 0.04, roughness: 0.5 }, 0x14110f);
  K('tbMetal', 'tbSteelT', { tile: 0.35, metalness: 0.72, roughness: 0.32 }, 0x9aa0a6);
  K('tbDuct', 'tbSteelT', { tile: 0.45, metalness: 0.8, roughness: 0.28 }, 0xd5dde4);
  K('tbWallP', 'tbPanelT', { tile: 1.1, metalness: 0.18, roughness: 0.7 }, 0x3a3540);
  K('tbCedar', 'tbCedarT', { tile: 0.55, roughness: 0.72 }, 0xc49868);
  K('tbMosaic', 'tbMosaicT', { tile: 0.32, metalness: 0.04, roughness: 0.42 }, 0xd5d2cc);
  K('tbWall', 'tbPlasterT', { tile: 1.6, roughness: 0.94 }, 0x121116);
  K('tbTowel', 'tbTowelT', { tile: 0.32, roughness: 0.96 }, 0xf6f3ee);
  K('tbWood', 'tbOakT', { tile: 0.62, roughness: 0.52 }, 0x8a5a32);
  K('tbShower', 'tbShowerT', { tile: 0.36, metalness: 0.04, roughness: 0.4 }, 0x6e7874);
  K('tbLocker', 'tbLockerT', { tile: 0.5, metalness: 0.35, roughness: 0.55 }, 0x6a6e72);
  K('tbCarpet', 'tbCarpetT', { tile: 0.85, roughness: 0.97 }, 0x14110e);
  K('tbVinyl', 'tbVinylT', { tile: 0.5, metalness: 0.06, roughness: 0.4 }, 0x14110f);
  K('tbStone', 'tbStoneT', { tile: 0.55, metalness: 0.08, roughness: 0.32 }, 0x2a2c30);
  K('tbWater', 'tbWaterT', { tile: 0.9, metalness: 0.08, roughness: 0.18, emissive: col(0x9ad4ea), emissiveIntensity: 0.12 }, 0x7eb8d0);
  K('tbFold', 'tbFoldT', { tile: 0.4, roughness: 0.95 }, 0xf4f1ec);
  K('tbNeon', 'tbNeonT', { tile: 1, roughness: 0.35, emissive: col(0xffffff), emissiveIntensity: 1.45, color: 0xffffff }, 0x101018);
  if (MATS.tbNeon && typeof TEX !== 'undefined' && TEX.tbNeonT) { MATS.tbNeon.emissiveMap = TEX.tbNeonT.map; MATS.tbNeon.needsUpdate = true; }
  const plain = { noWet: true, key: 'tbflat' };
  stdMat('tbBlack', { color: 0x0b0a0d, roughness: 0.55, metalness: 0.2 }, plain);
  stdMat('tbCeil', { color: 0x0c0b0f, roughness: 0.96 }, plain);
  stdMat('tbFloorW', { color: 0xd8d6d2, roughness: 0.4, metalness: 0.06 }, { noWet: true, key: 'tbfw' });
  if (MATS.tbMosaic) MATS.tbFloorW = MATS.tbMosaic;
  stdMat('tbDeck', { color: 0x6a5040, roughness: 0.84 }, { noWet: true, key: 'tbdk' });
  if (MATS.tbCedar) MATS.tbDeck = MATS.tbCedar;
  stdMat('tbTile', { color: 0xd0ccc6, roughness: 0.42 }, { noWet: true, key: 'tbtl' });
  if (MATS.tbMosaic) MATS.tbTile = MATS.tbMosaic;
  const name = tbNameMap();
  stdMat('tbSign', { map: name, emissiveMap: name, emissive: col(0xffffff), emissiveIntensity: 0.35, roughness: 0.5, color: 0xffffff, tile: 1.6 }, { noWet: true, key: 'tbsign' });
  stdMat('tbGlass', { color: 0xd7e6ec, roughness: 0.05, metalness: 0.05, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }, { noWet: true, key: 'tbgl' });
  stdMat('tbMist', { color: 0xf4f6f8, roughness: 1, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }, { noWet: true, key: 'tbms' });
  stdMat('tbScreen', { color: 0x1a2448, roughness: 0.3, emissive: col(0x4a62c0), emissiveIntensity: 0.85 }, { noWet: true, key: 'tbsc' });
  stdMat('tbPad', { color: 0x071018, roughness: 0.25, emissive: col(0x3a78ff), emissiveIntensity: 0.85 }, { noWet: true, key: 'tbpd' });
  stdMat('tbAmber', { color: 0xffe6c0, roughness: 0.4, emissive: col(0xffa040), emissiveIntensity: 0.7 }, { noWet: true, key: 'tbam' });
  stdMat('tbNotice', { color: 0xf7f4ef, roughness: 0.7, emissive: col(0xfff6ea), emissiveIntensity: 0.12 }, { noWet: true, key: 'tbnt' });
}

function tbRoom(B, x0, x1, z0, z1, floor) {
  tbSlab(B, x0 + 0.08, x1 - 0.08, z0 + 0.08, z1 - 0.08, 0, 0.04, floor);
  tbSlab(B, x0, x1, z0, z1, TB.H, 0.1, MATS.tbCeil);
}
function tbSteps(B) {
  const S = TB.stair, M = MATS;
  for (let i = 0; i < 8; i++) {
    const y0 = i * 0.16, z0 = S.z0 + i * 0.32;
    tbBox(B, S.x0 + 0.08, S.x1 - 0.08, y0, y0 + 0.16, z0, z0 + 0.34, M.tbTread);
    tbBox(B, S.x0 + 0.08, S.x1 - 0.08, y0 + 0.14, y0 + 0.175, z0 + 0.28, z0 + 0.36, M.tbMetal);
  }
  tbBox(B, S.x0, S.x0 + 0.06, 0, 1.55, S.z0, S.z1, M.tbMetal);
  addRod(B, M.tbMetal, [S.x0 + 0.04, 0.95, S.z0 + 0.1], [S.x0 + 0.04, 0.95, S.z1 - 0.1], 0.025, 8);
  tbBox(B, S.x0 - 0.2, S.x1 + 0.3, 1.35, TB.H, S.z1 - 0.08, S.z1 + 0.7, M.tbBlack);
  const sign = new THREE.PlaneGeometry(1.7, 0.42);
  B.add(sign, M.tbSign, mtx((S.x0 + S.x1) / 2, 2.15, S.z1 + 0.72, 0, Math.PI, 0));
}
function tbNoticeTex() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 420;
  const g = c.getContext('2d');
  g.fillStyle = '#f6f3ec'; g.fillRect(0, 0, 256, 420);
  g.fillStyle = '#16141c'; g.textAlign = 'center'; g.font = '700 34px sans-serif';
  g.fillText('TOUCH', 128, 58); g.fillText('TO', 128, 98); g.fillText('UNLOCK', 128, 138);
  g.beginPath(); g.arc(128, 200, 28, 0, Math.PI * 2); g.fillStyle = '#e23a62'; g.fill();
  g.fillStyle = '#16141c'; g.font = '700 26px sans-serif';
  g.fillText('TOQUE', 128, 280); g.fillText('PARA', 128, 316); g.fillText('ATIVAR', 128, 352);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}
function tbArtTex(a, b) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 320;
  const g = c.getContext('2d');
  g.fillStyle = a; g.fillRect(0, 0, 256, 320);
  g.fillStyle = b; g.fillRect(28, 36, 200, 248);
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}
  function tbPanels(B, x0, x1, y0, y1, z, mat) {
  const n = Math.max(2, Math.round((x1 - x0) / 0.78));
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w;
    tbBox(B, x + 0.015, x + w - 0.015, y0 + 0.02, y1, z, z + 0.035, mat);
  }
}
function tbJacuzzi(B) {
  const [x, z] = TB.tub, M = MATS;
  tbSlab(B, -2.6, 4.55, 2.05, 7.7, 0.05, 0.018, M.tbTread);
  B.add(cylG(1.18, 1.22, 0.46, 32), M.tbWallP, mtx(x, 0.28, z));
  B.add(cylG(1.05, 1.05, 0.1, 32), M.tbWater, mtx(x, 0.52, z));
  B.add(new THREE.TorusGeometry(1.16, 0.028, 8, 40), M.tbAmber, mtx(x, 0.54, z, Math.PI / 2, 0, 0));
  tbPanels(B, 0.15, 4.45, 0.02, 2.45, 1.92, M.tbWallP);
  if (!MATS.tbCard) { const map = tbNoticeTex(); stdMat('tbCard', { map, roughness: 0.55, color: 0xffffff, tile: 1 }, { noWet: true, key: 'tbcard' }); }
  B.add(new THREE.PlaneGeometry(0.28, 0.46), MATS.tbCard, mtx(0.85, 1.35, 1.98, 0, 0, 0), { uvOff: [0, 0] });
  B.add(new THREE.PlaneGeometry(0.28, 0.46), MATS.tbCard, mtx(1.22, 1.05, 1.98, 0, 0, 0), { uvOff: [0, 0] });
  tbBox(B, 2.85, 3.45, 0, 2.7, 4.55, 5.2, M.tbWallP);
  tbBox(B, 3.38, 3.46, 1.15, 2.1, 4.65, 4.82, M.tbDuct);
  tbBox(B, -0.4, 4.4, 2.38, 2.55, 1.88, 2.12, M.tbBlack);
  tbBox(B, -2.4, 3.6, 2.5, 2.64, 5.85, 6.08, M.tbBlack);
  colRect(3.15, 4.88, 0.34, 0.36, 0, 'column');
  colCirc(x, z, 1.28, 'tub');
  PL.tbPurp = [x - 0.2, 2.15, z + 0.4]; halo(x, 2.2, z, 1.5, [0.62, 0.28, 1], 2); pool(x, z, 2.4, 0.4, 2);
  PL.tbRed = [-1.9, 1.15, 6.5]; halo(-1.9, 0.7, 6.3, 1.1, [1, 0.12, 0.14], 3);
}
function tbBench(B, x, z, w, d, ry) {
  const P = kitP(B, x, 0, z, ry || 0), M = MATS;
  P(boxG(w, 0.38, 0.08), M.tbWood, 0, 0.22, 0.02);
  P(roundBoxG(w, 0.1, d, 0.025, 2), M.tbLeather, 0, 0.46, 0);
  P(roundBoxG(w, 0.62, 0.1, 0.03, 2), M.tbLeather, 0, 0.82, -d / 2 + 0.06);
  P(roundBoxG(0.1, 0.42, d, 0.02, 2), M.tbLeather, -w / 2 + 0.05, 0.66, 0);
  P(roundBoxG(0.1, 0.42, d, 0.02, 2), M.tbLeather, w / 2 - 0.05, 0.66, 0);
  aoBlob(x, z, Math.max(w, d) * 0.42, Math.min(w, d) * 0.4, 0.32, ry || 0);
  const hw = Math.abs(Math.cos(ry || 0)) * w / 2 + Math.abs(Math.sin(ry || 0)) * d / 2;
  const hd = Math.abs(Math.sin(ry || 0)) * w / 2 + Math.abs(Math.cos(ry || 0)) * d / 2;
  colRect(x, z, hw * 0.9, hd * 0.9, 0, 'bench');
}
function tbSquare(B, x, z, w, d) {
  const M = MATS;
  tbBox(B, x - w / 2, x + w / 2, 0.6, 0.645, z - d / 2, z + d / 2, M.tbWood);
  tbBox(B, x - 0.035, x + 0.035, 0.04, 0.6, z - 0.035, z + 0.035, M.tbBlack);
  B.add(boxG(0.2, 0.01, 0.14), M.tbPad, mtx(x, 0.66, z));
  colCirc(x, z, Math.max(w, d) * 0.42, 'table');
}
function tbBar(B) {
  const M = MATS;
  B.add(new THREE.PlaneGeometry(5.35, 2.32), M.tbNeon, mtx(-9.78, 1.32, 4.9, 0, -Math.PI / 2, 0), { uvOff: [0, 0] });
  addRod(B, M.tbDuct, [-8.15, 2.48, 2.2], [-8.15, 2.48, 7.65], 0.18, 14);
  addRod(B, M.tbMetal, [-8.55, 2.55, 2.3], [-8.55, 2.55, 7.55], 0.045, 8);
  addRod(B, M.tbMetal, [-7.7, 2.42, 2.4], [-7.7, 2.42, 7.5], 0.03, 8);
  tbBench(B, -7.35, 4.85, 3.1, 0.62, -Math.PI / 2);
  tbBench(B, -6.15, 2.55, 2.2, 0.52, 0);
  for (let i = 0; i < 3; i++) {
    const x = -8.15 + i * 1.4;
    tbBench(B, x, 7.2, 1.15, 0.55, Math.PI);
    tbSquare(B, x, 6.4, 0.7, 0.52);
  }
  tbBox(B, -8.85, -7.2, 0.62, 0.66, 2.4, 3.2, M.tbWood);
  tbBox(B, -8.15, -8.11, 0.08, 0.62, 2.6, 2.64, M.tbBlack);
  tbBox(B, -8.15, -8.11, 0.08, 0.62, 3.0, 3.04, M.tbBlack);
  tbBox(B, -5.5, -5.1, 1.7, 2.1, 7.74, 7.8, M.tbBlack);
  tbBox(B, -4.65, -4.22, 1.5, 2.12, 7.74, 7.8, M.tbWood);
  tbBox(B, -4.05, -3.62, 1.32, 1.92, 7.74, 7.8, M.tbWood);
  tbSlab(B, -9.3, -4.3, 2.35, 7.35, 0.042, 0.012, M.tbStone);
  if (!MATS.tbArt) { const map = tbArtTex('#1a1020', '#c45a3a'); stdMat('tbArt', { map, roughness: 0.6, tile: 1 }, { noWet: true, key: 'tbart' }); }
  if (!MATS.tbArt2) { const map = tbArtTex('#101820', '#3a4a88'); stdMat('tbArt2', { map, roughness: 0.6, tile: 1 }, { noWet: true, key: 'tbart2' }); }
  B.add(new THREE.CircleGeometry(0.14, 24), M.tbNotice, mtx(-5.35, 1.95, 7.72, 0, Math.PI, 0), { uvOff: [0, 0] });
  B.add(new THREE.PlaneGeometry(0.32, 0.42), MATS.tbArt, mtx(-4.55, 1.7, 7.72, 0, Math.PI, 0), { uvOff: [0, 0] });
  B.add(new THREE.PlaneGeometry(0.28, 0.36), MATS.tbArt2, mtx(-3.95, 1.55, 7.72, 0, Math.PI, 0), { uvOff: [0, 0] });
  tbBox(B, -3.55, -3.48, 0.4, 2.3, 2.4, 7.4, M.tbWallP);
  PL.tbBlue = [-8.4, 2.05, 4.9]; halo(-9.5, 1.55, 4.8, 2.2, [0.35, 0.5, 1], 2);
}
function tbLockers(B) {
  const M = MATS;
  const bank = (x0, z, face) => {
    for (let col = 0; col < 6; col++) for (let row = 0; row < 4; row++) {
      const x = x0 + col * 0.48, y = 0.08 + row * 0.58;
      const z0 = face > 0 ? z : z - 0.32, z1 = face > 0 ? z + 0.32 : z;
      tbBox(B, x, x + 0.44, y, y + 0.54, z0, z1, M.tbLocker);
      tbBox(B, x + 0.36, x + 0.4, y + 0.24, y + 0.3, face > 0 ? z0 - 0.02 : z1, face > 0 ? z0 : z1 + 0.02, M.tbBlack);
    }
  };
  bank(5.2, 7.35, 1);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 5; i++) {
    const y = 0.08 + row * 0.58, z = 2.3 + i * 0.7;
    tbBox(B, 9.45, 9.78, y, y + 0.54, z, z + 0.6, M.tbLocker);
  }
  tbBox(B, 6.3, 8.4, 0.4, 0.48, 4.3, 6.5, M.tbWood);
  for (let i = 0; i < 5; i++) B.add(boxG(0.32, 0.07, 0.2), M.tbTowel, mtx(6.6 + (i % 3) * 0.28, 1.15 + Math.floor(i / 3) * 0.08, 2.55));
  tbBox(B, 5.7, 7.5, 0.92, 1.08, 2.2, 2.95, M.tbBlack);
  tbBox(B, 5.8, 7.4, 1.08, 1.14, 2.28, 2.88, M.tbWood);
  colRect(6.6, 7.52, 1.6, 0.22, 0, 'lockers');
  colRect(9.6, 4.2, 0.22, 2.0, 0, 'lockers');
  colRect(6.6, 2.55, 0.95, 0.42, 0, 'desk');
  PL.tbWarm = [7.1, 2.25, 4.4]; halo(7.1, 2.15, 4.5, 1.2, [1, 0.72, 0.45], 0);
}
function tbSlats(B, x0, x1, y, z0, z1, mat) {
  const n = Math.max(4, Math.round((z1 - z0) / 0.08));
  for (let i = 0; i < n; i++) {
    const z = z0 + (i + 0.15) * (z1 - z0) / n;
    tbBox(B, x0, x1, y, y + 0.04, z, z + 0.045, mat);
  }
}
function tbSauna(B) {
  const M = MATS;
  tbBox(B, -9.75, -3.45, 0.05, 2.35, -4.95, -4.78, M.tbCedar);
  tbBox(B, -9.8, -3.5, 0.05, 2.35, 1.5, 1.68, M.tbCedar);
  tbBox(B, -9.8, -9.62, 0.05, 2.35, -4.8, 1.5, M.tbCedar);
  tbSlats(B, -9.45, -4.5, 0.46, -4.4, -0.55, M.tbCedar);
  tbSlats(B, -9.45, -4.7, 0.92, -4.4, -2.3, M.tbCedar);
  tbBox(B, -9.55, -9.4, 0.46, 1.15, -4.4, -2.3, M.tbCedar);
  tbBox(B, -4.25, -3.5, 0.12, 0.82, -4.4, -3.4, M.tbBlack);
  tbBox(B, -4.2, -3.55, 0.82, 0.88, -4.35, -3.45, M.tbMetal);
  for (let i = 0; i < 8; i++) B.add(new THREE.SphereGeometry(0.055, 8, 6), M.tbWallP, mtx(-3.88 + (i % 3) * 0.12, 0.92, -3.95 + (i % 4) * 0.1));
  addRod(B, M.tbMetal, [-3.7, 0.9, -3.7], [-3.7, 2.2, -3.7], 0.04, 8);
  B.add(cylG(0.12, 0.14, 0.18, 12), M.tbWood, mtx(-5.4, 0.58, -0.9));
  colRect(-6.9, -2.5, 2.2, 0.85, 0, 'sauna bench');
  PL.tbHeat = [-6.6, 2.05, -1.2]; halo(-3.85, 1.0, -3.85, 0.55, [1, 0.55, 0.2], 0);
}
function tbSteam(B) {
  const M = MATS;
  tbBox(B, -2.95, -0.35, 0.05, 2.35, -1.08, -0.98, M.tbMetal);
  tbBox(B, 1.55, 1.95, 0.05, 2.35, -1.08, -0.98, M.tbMetal);
  tbBox(B, -0.35, 1.55, 2.05, 2.35, -1.08, -0.96, M.tbMetal);
  tbBox(B, -0.28, 1.48, 0.15, 2.0, -1.02, -0.96, M.tbGlass);
  tbBox(B, -2.7, 1.6, 0.42, 0.56, -4.85, -3.4, M.tbTile);
  tbBox(B, -2.85, -2.2, 0.42, 0.56, -4.6, -1.35, M.tbTile);
  tbBox(B, 1.2, 1.75, 0.42, 0.56, -4.6, -1.35, M.tbTile);
  tbBox(B, -2.7, 1.6, 0.02, 2.2, -4.92, -4.84, M.tbShower);
  tbBox(B, -2.92, -2.84, 0.02, 2.2, -4.8, -1.2, M.tbShower);
  tbBox(B, 1.72, 1.8, 0.02, 2.2, -4.8, -1.2, M.tbShower);
  for (const z of [-2.6, -3.9]) B.add(new THREE.PlaneGeometry(2.8, 1.5), M.tbMist, mtx(-0.4, 1.35, z));
}
function tbShowers(B) {
  const M = MATS;
  for (let i = 0; i < 4; i++) {
    const x = 2.4 + i * 1.1;
    tbBox(B, x, x + 0.06, 0, 2.05, -4.7, -1.45, M.tbShower);
    B.add(cylG(0.07, 0.07, 0.015, 10), M.tbDuct, mtx(x + 0.48, 2.28, -3.05));
    tbBox(B, x + 0.42, x + 0.5, 1.7, 1.86, -3.15, -2.95, M.tbMetal);
    tbBox(B, x + 0.2, x + 0.75, 0.02, 0.07, -3.4, -2.6, M.tbFloorW);
  }
}
function tbCabins(B) {
  const M = MATS;
  tbWallX(B, 8.45, -5.05, 1.7, [[-4.55, -3.85], [-2.85, -2.15], [-1.15, -0.45], [0.55, 1.25]], M.tbWall);
  const bands = [[-5.05, -3.35], [-3.35, -1.65], [-1.65, 0.05], [0.05, 1.7]];
  bands.forEach((b, i) => {
    if (i) tbWallZ(B, b[0], 8.55, 11.2, [], M.tbWall);
    tbBox(B, 8.9, 10.95, 0.42, 0.62, b[0] + 0.28, b[1] - 0.22, M.tbLeather);
    const px = 9.85, pz = (b[0] + b[1]) / 2 + 0.15;
    B.add(kitPillowG(0.42, 0.28, 0.1), M.tbTowel, mtx(px - 0.55, 0.72, pz));
    B.add(boxG(0.45, 0.06, 0.28), M.tbFold, mtx(px + 0.35, 0.68, pz - 0.15));
    tbBox(B, 10.95, 11.05, 0.7, 1.35, pz - 0.22, pz + 0.22, M.tbMetal);
    aoBlob(px, pz, 0.8, 0.45, 0.22);
  });
}
function tbSouth(B) {
  const M = MATS;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    const x = -8.8 + c * 0.95, z = -6.7 - r * 0.95, y = 0.22 + r * 0.08;
    tbBox(B, x, x + 0.62, y, y + 0.1, z, z + 0.42, M.tbLeather);
    tbBox(B, x + 0.06, x + 0.56, y + 0.1, y + 0.72, z + 0.02, z + 0.12, M.tbLeather);
    tbBox(B, x, x + 0.06, y, y + 0.48, z, z + 0.42, M.tbBlack);
  }
  tbBox(B, -8.7, -4.0, 1.05, 2.25, -10.9, -10.72, M.tbBlack);
  tbBox(B, -8.35, -4.35, 1.2, 2.05, -10.7, -10.62, M.tbScreen);
  tbBox(B, -2.4, 1.6, 0.4, 0.52, -9.6, -8.9, M.tbLeather);
  tbBox(B, -2.4, 1.6, 0.4, 0.52, -7.6, -6.95, M.tbLeather);
  tbBox(B, 3.0, 6.4, 0.62, 0.78, -9.3, -7.7, M.tbVinyl);
  kitChair(B, 4.7, -7.15, Math.PI, { uph: M.tbLeather, wood: M.tbWood, cushion: M.tbTowel });
  PL.tbLow = [-0.4, 2.2, -8.6]; halo(-6.2, 1.5, -10.5, 0.8, [0.3, 0.4, 0.9], 1);
  PL.tbDim = [1.2, 1.6, -8.4]; halo(4.6, 1.2, -8.6, 0.5, [0.45, 0.25, 0.7], 1);
}
function tbShell() {
  const B = SB, M = MATS;
  tbRoom(B, -10, -3.15, 1.85, 8.0, M.tbFloorD);
  tbRoom(B, -3.15, 4.7, 1.85, 8.0, M.tbTread);
  tbRoom(B, 4.7, 10.05, 1.85, 8.0, M.tbFloorD);
  tbRoom(B, -10, -3.15, -5.15, 1.85, M.tbCedar);
  tbRoom(B, -3.15, 2.1, -5.15, 1.85, M.tbFloorW);
  tbRoom(B, 2.1, 7.2, -5.15, 1.85, M.tbFloorW);
  tbRoom(B, 7.2, 11.35, -5.15, 1.85, M.tbFloorD);
  tbRoom(B, -10, -3.15, -11.1, -5.15, M.tbCarpet);
  tbRoom(B, -3.15, 2.1, -11.1, -5.15, M.tbBlack);
  tbRoom(B, 2.1, 7.2, -11.1, -5.15, M.tbFloorD);
  tbWallX(B, -10.05, -11.1, 8.05, [], M.tbWall);
  tbWallX(B, 9.9, 1.85, 8.05, [], M.tbWall);
  tbWallX(B, 11.2, -5.15, 1.85, [], M.tbWall);
  tbWallX(B, 7.05, -11.1, -5.15, [], M.tbWall);
  tbWallZ(B, 7.9, -10.05, 9.9, [], M.tbWall);
  tbWallZ(B, -11.1, -10.05, 7.05, [], M.tbWall);
  tbWallX(B, -3.2, 1.85, 7.9, [[3.5, 5.9]], M.tbWall);
  tbWallX(B, 4.6, 1.85, 7.9, [[3.15, 5.45]], M.tbWallP);
  tbWallZ(B, 1.75, -10.05, 9.9, [[-7.5, -5.5], [-2.85, -1.15], [5.15, 6.7], [7.45, 8.9]], M.tbWall);
  tbWallZ(B, -5.2, -10.05, 7.05, [[-7.3, -5.3], [-1.3, 0.9], [3.3, 5.3]], M.tbWall);
  tbWallX(B, 7.1, -5.15, 1.75, [[-3.3, -1.15]], M.tbWall);
  tbSteps(B); tbJacuzzi(B); tbBar(B); tbLockers(B); tbSauna(B); tbSteam(B); tbShowers(B); tbCabins(B); tbSouth(B);
}
