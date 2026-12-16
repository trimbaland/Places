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
  if (typeof TB_TEXP === 'undefined' && typeof TB_TEXP2 === 'undefined') return null;
  const R = (b, k) => (i, L, h) => clamp(b - h * k, 0.04, 1), F = v => () => v;
  const pack = {
    tread: ['tbTreadT', { k: 1.15, rough: R(0.42, 0.2) }], rubber: ['tbRubberT', { k: 0.55, rough: R(0.92, 0.05) }],
    leather: ['tbLeatherT', { k: 0.75, rough: R(0.48, 0.15) }], steel: ['tbSteelT', { k: 0.3, rough: R(0.32, 0.08) }],
    panel: ['tbPanelT', { k: 0.85, rough: R(0.72, 0.1) }], cedar: ['tbCedarT', { k: 0.8, rough: R(0.7, 0.1) }],
    mosaic: ['tbMosaicT', { k: 0.65, rough: R(0.42, 0.1) }], plaster: ['tbPlasterT', { k: 0.35, rough: F(0.93) }],
    towel: ['tbTowelT', { k: 1.15, rough: F(0.96) }], neon: ['tbNeonT', { k: 0.15, rough: F(0.45) }],
    oak: ['tbOakT', { k: 0.7, rough: R(0.5, 0.1) }], shower: ['tbShowerT', { k: 0.55, rough: R(0.4, 0.08) }],
    locker: ['tbLockerT', { k: 0.45, rough: R(0.55, 0.08) }], carpet: ['tbCarpetT', { k: 1.2, rough: F(0.97) }],
    vinyl: ['tbVinylT', { k: 0.5, rough: R(0.38, 0.12) }], stone: ['tbStoneT', { k: 0.7, rough: R(0.28, 0.15) }],
    water: ['tbWaterT', { k: 0.25, rough: R(0.12, 0.05) }], towel2: ['tbFoldT', { k: 1.0, rough: F(0.95) }],
    cream: ['tbCreamT', { k: 0.5, rough: R(0.45, 0.08) }]
  };
  return (async () => {
    if (typeof TB_TEXP !== 'undefined') await phLoad(TB_TEXP, pack, TBT);
    if (typeof TB_TEXP2 !== 'undefined') await phLoad(TB_TEXP2, pack, { ok: false, n: 0 });
    TBT.ok = true;
  })();
}
function tbMats() {
  const o = { noWet: true }, K = (name, tex, extra, fb) => kitTM(name, tex, extra, Object.assign({ key: 'k' + name }, o), fb);
  K('tbTread', 'tbTreadT', { tile: 0.38, metalness: 0.35, roughness: 0.4, emissive: col(0xff1a22), emissiveIntensity: 0.08 }, 0x8a1820);
  K('tbFloorD', 'tbRubberT', { tile: 0.55, roughness: 0.92 }, 0x16141a);
  K('tbLeather', 'tbLeatherT', { tile: 0.48, metalness: 0.06, roughness: 0.45 }, 0x14110f);
  K('tbMetal', 'tbSteelT', { tile: 0.4, metalness: 0.82, roughness: 0.28 }, 0x9aa0a6);
  K('tbDuct', 'tbSteelT', { tile: 0.55, metalness: 0.88, roughness: 0.22 }, 0xd5dde4);
  K('tbWallP', 'tbPanelT', { tile: 0.95, metalness: 0.22, roughness: 0.62 }, 0x3a3540);
  K('tbHall', 'tbPanelT', { tile: 1.4, metalness: 0.4, roughness: 0.5, color: 0x4a4652 }, 0x24222a);
  K('tbCedar', 'tbCedarT', { tile: 0.72, roughness: 0.68 }, 0xc49868);
  K('tbMosaic', 'tbMosaicT', { tile: 0.32, metalness: 0.06, roughness: 0.38 }, 0x8a9098);
  K('tbWall', 'tbPlasterT', { tile: 1.6, roughness: 0.94 }, 0x121116);
  K('tbTowel', 'tbTowelT', { tile: 0.32, roughness: 0.96 }, 0xf6f3ee);
  K('tbWood', 'tbOakT', { tile: 0.55, roughness: 0.5 }, 0x8a5a32);
  K('tbShower', 'tbCreamT', { tile: 0.28, metalness: 0.05, roughness: 0.42 }, 0xd8d0c4);
  K('tbLocker', 'tbLockerT', { tile: 0.42, metalness: 0.45, roughness: 0.48 }, 0x6a6e72);
  K('tbCarpet', 'tbCarpetT', { tile: 0.7, roughness: 0.97 }, 0x14110e);
  K('tbVinyl', 'tbVinylT', { tile: 0.5, metalness: 0.06, roughness: 0.4 }, 0x14110f);
  K('tbStone', 'tbStoneT', { tile: 0.85, metalness: 0.12, roughness: 0.28 }, 0xc8c4bc);
  K('tbWater', 'tbWaterT', { tile: 0.7, metalness: 0.15, roughness: 0.12, emissive: col(0x7ee0ea), emissiveIntensity: 0.22, color: 0xc8fff8 }, 0x7eb8d0);
  K('tbFold', 'tbFoldT', { tile: 0.4, roughness: 0.95 }, 0xf4f1ec);
  K('tbNeon', 'tbNeonT', { tile: 1, roughness: 0.35, emissive: col(0xffffff), emissiveIntensity: 1.45, color: 0xffffff }, 0x101018);
  if (MATS.tbNeon && typeof TEX !== 'undefined' && TEX.tbNeonT) { MATS.tbNeon.emissiveMap = TEX.tbNeonT.map; MATS.tbNeon.needsUpdate = true; }
  const plain = { noWet: true, key: 'tbflat' };
  stdMat('tbBlack', { color: 0x0b0a0d, roughness: 0.55, metalness: 0.2 }, plain);
  stdMat('tbCeil', { color: 0x0c0b0f, roughness: 0.96 }, plain);
  stdMat('tbFloorW', { color: 0xd8d6d2, roughness: 0.4, metalness: 0.06 }, { noWet: true, key: 'tbfw' });
  stdMat('tbTile', { color: 0x8a9098, roughness: 0.4, metalness: 0.05 }, { noWet: true, key: 'tbtl' });
  stdMat('tbStrip', { color: 0xf7f2ff, roughness: 0.15, emissive: col(0xf0e8ff), emissiveIntensity: 2.4 }, { noWet: true, key: 'tbst' });
  stdMat('tbBulb', { color: 0xfff1d2, roughness: 0.2, emissive: col(0xffd9a0), emissiveIntensity: 1.8 }, { noWet: true, key: 'tbbb' });
  if (MATS.tbMosaic) MATS.tbTile = MATS.tbMosaic;
  if (MATS.tbStone) MATS.tbFloorW = MATS.tbStone;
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
  for (let i = 0; i < 6; i++) {
    const z = S.z0 + 0.25 + i * 0.42, y = (z - S.z0) / 0.32 * 0.16;
    tbBox(B, S.x0 - 0.01, S.x0 + 0.05, y + 0.05, y + 0.92, z, z + 0.035, M.tbMetal);
  }
  addRod(B, M.tbMetal, [S.x0 + 0.02, 0.95, S.z0 + 0.15], [S.x0 + 0.02, 2.05, S.z1 - 0.15], 0.022, 8);
  addRod(B, M.tbMetal, [S.x1 - 0.04, 0.55, S.z0 + 0.2], [S.x1 - 0.04, 1.55, S.z1 - 0.25], 0.018, 8);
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
  B.add(cylG(1.28, 1.34, 0.1, 40), M.tbDuct, mtx(x, 0.1, z));
  B.add(cylG(1.18, 1.18, 0.16, 32), M.tbBlack, mtx(x, 0.02, z));
  B.add(cylG(1.12, 1.12, 0.04, 36), M.tbWater, mtx(x, 0.12, z));
  B.add(new THREE.TorusGeometry(1.24, 0.028, 8, 48), M.tbDuct, mtx(x, 0.15, z, Math.PI / 2, 0, 0));
  tbPanels(B, 0.15, 4.45, 0.02, 2.45, 1.92, M.tbWallP);
  if (!MATS.tbCard) { const map = tbNoticeTex(); stdMat('tbCard', { map, roughness: 0.55, color: 0xffffff, tile: 1 }, { noWet: true, key: 'tbcard' }); }
  B.add(new THREE.PlaneGeometry(0.28, 0.46), MATS.tbCard, mtx(2.15, 1.45, 1.98, 0, 0, 0), { uvOff: [0, 0] });
  tbBox(B, -0.05, 0.62, 0, 2.68, 5.85, 6.65, M.tbWallP);
  tbBox(B, -0.07, 0.0, 1.05, 2.25, 6.05, 6.14, M.tbStrip);
  tbBox(B, -0.02, 0.08, 0.95, 1.05, 6.02, 6.16, M.tbBlack);
  tbBox(B, -0.02, 0.08, 2.25, 2.35, 6.02, 6.16, M.tbBlack);
  for (let i = 0; i < 6; i++) tbBox(B, 0.08, 0.12, 0.35 + i * 0.38, 0.39 + i * 0.38, 5.82, 5.86, M.tbMetal);
  for (let i = 0; i < 12; i++) tbBox(B, 0.55 + (i % 4) * 0.9, 0.59 + (i % 4) * 0.9, 0.35 + Math.floor(i / 4) * 0.7, 0.39 + Math.floor(i / 4) * 0.7, 1.95, 1.99, M.tbMetal);
  tbBox(B, -0.4, 4.4, 2.42, 2.55, 1.88, 2.08, M.tbBlack);
  colRect(0.28, 6.25, 0.38, 0.44, 0, 'column');
  colCirc(x, z, 1.32, 'tub');
  PL.tbPurp = [x + 0.2, 2.2, z + 1.2]; halo(x, 1.6, z, 1.6, [0.55, 0.28, 1], 2); pool(x, z, 2.2, 0.35, 2);
  PL.tbRed = [-1.9, 0.7, 6.4]; halo(-1.9, 0.45, 6.3, 1.2, [1, 0.1, 0.12], 3);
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
  const door = (x, y, z, w, h, ry) => {
    B.add(new THREE.PlaneGeometry(w, h), M.tbLocker, mtx(x, y, z, 0, ry, 0), { uvOff: [0, 0] });
  };
  for (let col = 0; col < 7; col++) for (let row = 0; row < 3; row++) {
    const x = 5.35 + col * 0.58, y = 0.12 + row * 0.78;
    tbBox(B, x, x + 0.54, y, y + 0.72, 7.28, 7.55, M.tbMetal);
    door(x + 0.27, y + 0.36, 7.26, 0.5, 0.68, Math.PI);
    tbBox(B, x + 0.4, x + 0.47, y + 0.32, y + 0.42, 7.2, 7.26, M.tbMetal);
    tbBox(B, x + 0.14, x + 0.32, y + 0.08, y + 0.13, 7.2, 7.25, M.tbNotice);
  }
  for (let col = 0; col < 6; col++) for (let row = 0; row < 3; row++) {
    const z = 2.35 + col * 0.72, y = 0.12 + row * 0.78;
    tbBox(B, 9.42, 9.7, y, y + 0.72, z, z + 0.66, M.tbMetal);
    door(9.4, y + 0.36, z + 0.33, 0.6, 0.68, -Math.PI / 2);
  }
  for (let i = 0; i < 8; i++) tbBox(B, 6.15, 8.55, 0.42, 0.48, 4.15 + i * 0.1, 4.2 + i * 0.1, M.tbWood);
  tbBox(B, 6.35, 6.48, 0.05, 0.42, 4.2, 4.95, M.tbWood);
  tbBox(B, 8.25, 8.38, 0.05, 0.42, 4.2, 4.95, M.tbWood);
  tbBox(B, 6.4, 8.3, 0.18, 0.24, 4.5, 4.58, M.tbWood);
  addRod(B, M.tbMetal, [5.3, 2.48, 6.6], [9.3, 2.48, 6.6], 0.055, 10);
  addRod(B, M.tbMetal, [5.5, 2.58, 2.3], [5.5, 2.58, 7.1], 0.04, 8);
  B.add(boxG(0.34, 0.08, 0.22), M.tbTowel, mtx(7.55, 0.56, 4.55));
  B.add(boxG(0.32, 0.07, 0.2), M.tbTowel, mtx(7.58, 0.66, 4.52));
  addRod(B, M.tbBlack, [7.2, 2.35, 4.6], [7.2, 2.68, 4.6], 0.015, 6);
  B.add(cylG(0.16, 0.22, 0.08, 12), M.tbBlack, mtx(7.2, 2.28, 4.6));
  B.add(new THREE.SphereGeometry(0.05, 8, 6), M.tbBulb, mtx(7.2, 2.22, 4.6));
  colRect(7.3, 7.42, 2.1, 0.18, 0, 'lockers');
  colRect(9.55, 4.4, 0.18, 2.2, 0, 'lockers');
  colRect(7.35, 4.55, 1.2, 0.42, 0, 'bench');
  PL.tbWarm = [7.2, 2.15, 4.6]; halo(7.2, 2.05, 4.6, 1.4, [1, 0.72, 0.42], 0);
}
function tbSlats(B, x0, x1, y, z0, z1, mat) {
  const n = Math.max(4, Math.round((z1 - z0) / 0.07));
  for (let i = 0; i < n; i++) {
    const z = z0 + (i + 0.2) * (z1 - z0) / n;
    tbBox(B, x0, x1, y, y + 0.035, z, z + 0.04, mat);
  }
}
function tbSauna(B) {
  const M = MATS;
  tbBox(B, -9.75, -3.4, 0.02, 2.55, -4.95, -4.82, M.tbCedar);
  tbBox(B, -9.75, -3.4, 0.02, 2.55, 1.42, 1.55, M.tbCedar);
  tbBox(B, -9.82, -9.68, 0.02, 2.55, -4.8, 1.45, M.tbCedar);
  tbSlats(B, -9.4, -4.2, 0.42, -4.35, -0.4, M.tbCedar);
  tbSlats(B, -9.4, -5.1, 0.88, -4.35, -1.6, M.tbCedar);
  for (let i = 0; i < 7; i++) tbBox(B, -9.35, -9.2, 0.5 + i * 0.08, 0.54 + i * 0.08, -4.35, -1.7, M.tbCedar);
  for (let i = 0; i < 14; i++) tbBox(B, -8.6 + (i % 7) * 0.55, -8.15 + (i % 7) * 0.55, 0.02, 0.05, -3.6 + Math.floor(i / 7) * 1.5, -2.2 + Math.floor(i / 7) * 1.5, M.tbCedar);
  tbBox(B, -4.15, -3.45, 0.05, 0.72, -4.55, -3.55, M.tbBlack);
  tbBox(B, -4.05, -3.5, 0.72, 0.78, -4.45, -3.65, M.tbMetal);
  for (let i = 0; i < 9; i++) B.add(new THREE.SphereGeometry(0.06, 8, 6), M.tbWallP, mtx(-3.82 + (i % 3) * 0.14, 0.84, -4.15 + (i % 4) * 0.12));
  addRod(B, M.tbBlack, [-3.55, 0.85, -3.85], [-3.55, 2.45, -3.85], 0.06, 8);
  for (const px of [-9.15, -7.4, -5.4]) tbBox(B, px, px + 0.08, 0.04, 0.42, -4.28, -4.18, M.tbCedar);
  for (let i = 0; i < 8; i++) tbBox(B, -3.5, -3.46, 0.16 + i * 0.06, 0.2 + i * 0.06, -3.58, -3.48, M.tbBlack);
  tbBox(B, -4.2, -3.42, 0.7, 0.76, -4.58, -3.5, M.tbMetal);
  for (let i = 0; i < 5; i++) tbBox(B, -9.72, -9.58, 1.45, 1.9, -4.15 + i * 0.055, -4.12 + i * 0.055, M.tbCedar);
  B.add(new THREE.SphereGeometry(0.04, 8, 6), M.tbBulb, mtx(-9.62, 1.68, -4.0));
  B.add(cylG(0.13, 0.15, 0.16, 12), M.tbWood, mtx(-8.7, 0.52, -3.5));
  B.add(new THREE.TorusGeometry(0.14, 0.012, 6, 14), M.tbWood, mtx(-8.7, 0.66, -3.5, Math.PI / 2, 0, 0));
  B.add(new THREE.CircleGeometry(0.16, 20), M.tbNotice, mtx(-4.55, 1.85, -4.78, 0, 0, 0), { uvOff: [0, 0] });
  colRect(-7.2, -2.9, 1.8, 0.7, 0, 'sauna bench');
  PL.tbHeat = [-6.4, 2.05, -1.1]; halo(-3.8, 0.9, -4.0, 0.7, [1, 0.55, 0.18], 0);
}
function tbSteam(B) {
  const M = MATS;
  tbBox(B, -2.7, 1.55, 0.02, 2.15, -4.95, -4.86, M.tbTile);
  tbBox(B, -2.95, -2.86, 0.02, 2.15, -4.85, 0.9, M.tbTile);
  tbBox(B, 1.55, 1.64, 0.02, 2.15, -4.85, 0.9, M.tbTile);
  tbBox(B, -2.55, 1.4, 0.38, 0.5, -4.7, -2.6, M.tbTile);
  tbBox(B, -2.55, 1.4, 0.82, 0.94, -4.7, -3.15, M.tbTile);
  tbBox(B, 0.85, 1.45, 0.38, 0.5, -4.55, -1.3, M.tbTile);
  tbBox(B, -2.5, 1.35, 0.02, 0.38, -2.66, -2.56, M.tbTile);
  tbBox(B, -2.5, 1.35, 0.5, 0.82, -3.2, -3.1, M.tbTile);
  tbBox(B, -0.22, -0.1, 0, 2.15, 0.48, 0.7, M.tbMetal);
  tbBox(B, 1.38, 1.5, 0, 2.15, 0.48, 0.7, M.tbMetal);
  tbBox(B, -0.15, 1.45, 2.02, 2.14, 0.48, 0.7, M.tbMetal);
  tbBox(B, -0.15, 1.4, 0.15, 2.0, 0.55, 0.62, M.tbGlass);
  addRod(B, M.tbDuct, [0.55, 0.45, 0.5], [0.55, 1.65, 0.5], 0.035, 8);
  tbBox(B, -0.15, 0.15, 0.01, 0.03, -3.3, -2.95, M.tbBlack);
  B.add(cylG(0.12, 0.12, 0.02, 16), M.tbBulb, mtx(0.2, 2.55, -2.6));
  B.add(new THREE.PlaneGeometry(2.4, 1.4), M.tbMist, mtx(-0.3, 1.4, -2.2));
}
function tbShowers(B) {
  const M = MATS;
  tbBox(B, 2.35, 6.85, 0.02, 2.45, -4.85, -4.72, M.tbShower);
  for (let i = 0; i < 4; i++) {
    const x = 2.4 + i * 1.12;
    tbBox(B, x, x + 0.16, 0, 2.45, -4.7, -3.15, M.tbShower);
    const cx = x + 0.62, z = -4.55;
    addRod(B, M.tbDuct, [cx, 2.15, z], [cx, 2.15, z + 0.28], 0.02, 6);
    B.add(cylG(0.1, 0.1, 0.025, 14), M.tbDuct, mtx(cx, 2.12, z + 0.28));
    B.add(cylG(0.045, 0.045, 0.02, 10), M.tbDuct, mtx(cx, 1.15, z + 0.02, Math.PI / 2, 0, 0));
    tbBox(B, x + 0.35, x + 0.85, 0.005, 0.02, -4.15, -3.55, M.tbBlack);
  }
  tbBox(B, 6.72, 6.88, 0, 2.45, -4.7, -3.15, M.tbShower);
}
function tbCabins(B) {
  const M = MATS;
  tbWallX(B, 8.45, -5.05, 1.7, [[-4.55, -3.85], [-2.85, -2.15], [-1.15, -0.45], [0.55, 1.25]], M.tbWallP);
  const bands = [[-5.05, -3.35], [-3.35, -1.65], [-1.65, 0.05], [0.05, 1.7]];
  bands.forEach((b, i) => {
    if (i) tbWallZ(B, b[0], 8.55, 11.2, [], M.tbWallP);
    const pz = (b[0] + b[1]) / 2;
    tbBox(B, 9.05, 10.85, 0.32, 0.42, b[0] + 0.35, b[1] - 0.28, M.tbMetal);
    tbBox(B, 9.1, 10.8, 0.42, 0.52, b[0] + 0.4, b[1] - 0.32, M.tbLeather);
    B.add(boxG(0.28, 0.06, 0.16), M.tbTowel, mtx(10.15, 0.58, pz));
    addRod(B, M.tbMetal, [10.55, 1.35, pz + 0.15], [10.55, 1.55, pz + 0.15], 0.015, 6);
    B.add(new THREE.SphereGeometry(0.06, 8, 6), M.tbBulb, mtx(8.7, 1.7, pz));
    aoBlob(9.9, pz, 0.7, 0.4, 0.2);
  });
}
function tbSouth(B) {
  const M = MATS;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = -8.55 + c * 1.15, z = -7.15 - r * 0.85, y = 0.18 + r * 0.06;
    tbBox(B, x, x + 0.72, y, y + 0.12, z, z + 0.48, M.tbLeather);
    tbBox(B, x + 0.06, x + 0.66, y + 0.12, y + 0.62, z - 0.02, z + 0.1, M.tbLeather);
    tbBox(B, x, x + 0.06, y, y + 0.42, z, z + 0.48, M.tbBlack);
    tbBox(B, x + 0.66, x + 0.72, y, y + 0.42, z, z + 0.48, M.tbBlack);
    tbBox(B, x + 0.14, x + 0.58, y + 0.58, y + 0.7, z - 0.02, z + 0.08, M.tbLeather);
  }
  tbBox(B, -8.9, -4.15, 0.85, 2.35, -10.92, -10.72, M.tbBlack);
  tbBox(B, -8.55, -4.5, 1.05, 2.15, -10.7, -10.58, M.tbScreen);
  B.add(new THREE.SphereGeometry(0.04, 8, 6), M.tbPad, mtx(-6.5, 2.48, -10.2));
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
  tbRoom(B, -3.15, 4.7, 1.85, 8.0, M.tbHall || M.tbWallP);
  tbRoom(B, 4.7, 10.05, 1.85, 8.0, M.tbFloorD);
  tbRoom(B, -10, -3.15, -5.15, 1.85, M.tbCedar);
  tbRoom(B, -3.15, 2.1, -5.15, 1.85, M.tbMosaic || M.tbTile);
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
