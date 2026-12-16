// ===================== 124 TROMBETA BATH: the building =====================
// A reconstruction of the underground rooms at Rua do Trombeta 1C, from the published
// photographs and the listed rooms. Not a measured survey. No people.
// Floor y = 0. North is +Z (the stair and the jacuzzi hall). The bar is to the west.
const TB = {
  H: 2.72,
  tub: [2.05, 4.15],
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

function tbMats() {
  const plain = { noWet: true, key: 'tb' };
  const tread = tbDiamond(), dark = tbSpeckle('#1a191c', 700), tile = tbSpeckle('#3a4044', 500), wood = tbSpeckle('#8a5a32', 180);
  const neon = tbNeonMap(), name = tbNameMap();
  stdMat('tbWall', { color: 0x16141a, roughness: 0.9, metalness: 0.02 }, plain);
  stdMat('tbWallP', { color: 0x2a2430, roughness: 0.72, metalness: 0.08 }, plain);
  stdMat('tbMetal', { color: 0x8e9398, roughness: 0.38, metalness: 0.72 }, plain);
  stdMat('tbDuct', { color: 0xc5ccd2, roughness: 0.32, metalness: 0.8 }, plain);
  stdMat('tbBlack', { color: 0x0c0b0e, roughness: 0.6, metalness: 0.15 }, plain);
  stdMat('tbLeather', { color: 0x1a1614, roughness: 0.55, metalness: 0.06 }, plain);
  stdMat('tbWood', { map: wood, color: 0xffffff, roughness: 0.62, metalness: 0.04, tile: 0.45 }, plain);
  stdMat('tbTread', { map: tread, color: 0xffffff, roughness: 0.45, metalness: 0.35, emissive: col(0xff3038), emissiveIntensity: 0.22, tile: 0.28 }, plain);
  stdMat('tbFloorD', { map: dark, color: 0xffffff, roughness: 0.92, tile: 0.55 }, plain);
  stdMat('tbFloorW', { map: tile, color: 0xffffff, roughness: 0.55, metalness: 0.08, tile: 0.4 }, plain);
  stdMat('tbCeil', { color: 0x100e12, roughness: 0.95 }, plain);
  stdMat('tbNeon', { map: neon, emissiveMap: neon, emissive: col(0xffffff), emissiveIntensity: 1.35, roughness: 0.4, color: 0xffffff, tile: 4.2 }, plain);
  stdMat('tbSign', { map: name, emissiveMap: name, emissive: col(0xffffff), emissiveIntensity: 0.45, roughness: 0.5, color: 0xffffff, tile: 1 }, plain);
  stdMat('tbGlass', { color: 0xd5e4ea, roughness: 0.06, metalness: 0.04, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }, plain);
  stdMat('tbWater', { color: 0x6e8ec4, roughness: 0.18, metalness: 0.12, transparent: true, opacity: 0.92, emissive: col(0x6a48c8), emissiveIntensity: 0.45 }, plain);
  stdMat('tbMist', { color: 0xf2f4f6, roughness: 1, transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide }, plain);
  stdMat('tbScreen', { color: 0x14182a, roughness: 0.4, emissive: col(0x3a4a88), emissiveIntensity: 0.55 }, plain);
  stdMat('tbPad', { color: 0x0a1628, roughness: 0.3, emissive: col(0x2a6bff), emissiveIntensity: 0.7 }, plain);
  stdMat('tbAmber', { color: 0xffe2b8, roughness: 0.4, emissive: col(0xffa040), emissiveIntensity: 0.8 }, plain);
  stdMat('tbTowel', { color: 0xf7f4ee, roughness: 0.92 }, plain);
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
  }
  tbBox(B, S.x0, S.x0 + 0.06, 0, 1.55, S.z0, S.z1, M.tbMetal);
  addRod(B, M.tbMetal, [S.x0 + 0.04, 0.95, S.z0 + 0.1], [S.x0 + 0.04, 0.95, S.z1 - 0.1], 0.025, 8);
  tbBox(B, S.x0 - 0.2, S.x1 + 0.3, 1.35, TB.H, S.z1 - 0.08, S.z1 + 0.7, M.tbBlack);
  const sign = new THREE.PlaneGeometry(1.7, 0.42);
  B.add(sign, M.tbSign, mtx((S.x0 + S.x1) / 2, 2.15, S.z1 + 0.72, 0, Math.PI, 0));
}
function tbJacuzzi(B) {
  const [x, z] = TB.tub, M = MATS, y = 0.04;
  tbSlab(B, x - 2.3, x + 2.3, z - 2.1, z + 2.1, 0.04, 0.025, M.tbFloorW);
  B.add(cylG(1.15, 1.15, 0.42, 28), M.tbMetal, mtx(x, 0.28, z));
  B.add(cylG(1.02, 1.02, 0.08, 28), M.tbWater, mtx(x, 0.5, z));
  B.add(new THREE.TorusGeometry(1.12, 0.045, 8, 28), M.tbDuct, mtx(x, 0.5, z, Math.PI / 2, 0, 0));
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    B.add(new THREE.SphereGeometry(0.035, 8, 6), M.tbAmber, mtx(x + Math.cos(a) * 0.72, 0.46, z + Math.sin(a) * 0.72));
  }
  tbBox(B, 4.35, 4.62, 0, TB.H, 5.15, 6.55, M.tbMetal);
  colCirc(x, z, 1.2, 'tub');
  PL.tbPurp = [x, 2.35, z]; halo(x, 2.4, z, 1.4, [0.55, 0.35, 1], 2); pool(x, z, 2.2, 0.35, 2);
  PL.tbRed = [-1.7, 1.7, 6.4]; halo(-1.7, 1.55, 6.2, 0.9, [1, 0.15, 0.18], 3);
}
function tbBar(B) {
  const M = MATS;
  tbBox(B, -9.85, -9.55, 0.35, 2.45, 2.3, 7.5, M.tbNeon);
  addRod(B, M.tbDuct, [-7.6, 2.52, 2.15], [-7.6, 2.52, 7.7], 0.16, 12);
  addRod(B, M.tbMetal, [-8.15, 2.58, 2.3], [-8.15, 2.58, 7.6], 0.05, 8);
  const bench = (x, z, w, d, ry) => {
    const P = kitP(B, x, 0, z, ry || 0);
    P(roundBoxG(w, 0.12, d, 0.03, 2), M.tbLeather, 0, 0.46, 0);
    P(roundBoxG(w, 0.55, 0.1, 0.03, 2), M.tbLeather, 0, 0.78, -d / 2 + 0.05);
    P(boxG(w, 0.42, 0.08), M.tbWood, 0, 0.24, 0);
    aoBlob(x, z, w * 0.45, d * 0.4, 0.4, ry || 0);
    colRect(x, z, w * 0.48, d * 0.42, ry || 0, 'bench');
  };
  bench(-6.3, 2.45, 3.2, 0.55, 0);
  bench(-8.7, 5.1, 0.55, 2.4, Math.PI / 2);
  bench(-5.1, 6.55, 2.6, 0.55, Math.PI);
  kitRoundTable(B, -6.2, 3.7, 0.42, 0.62, M.tbWood);
  kitRoundTable(B, -7.5, 5.6, 0.38, 0.62, M.tbWood);
  B.add(boxG(0.22, 0.012, 0.16), M.tbPad, mtx(-6.2, 0.64, 3.7));
  B.add(boxG(0.22, 0.012, 0.16), M.tbPad, mtx(-7.5, 0.64, 5.6));
  B.add(cylG(0.16, 0.16, 0.03, 16), M.tbMetal, mtx(-6.6, 2.15, 7.72));
  PL.tbBlue = [-7.2, 2.2, 4.8]; halo(-9.2, 1.6, 4.9, 1.6, [0.25, 0.45, 1], 2);
}
function tbLockers(B) {
  const M = MATS;
  for (let col = 0; col < 7; col++) for (let row = 0; row < 3; row++) {
    const x = 5.15 + col * 0.62, y = 0.12 + row * 0.72;
    tbBox(B, x, x + 0.56, y, y + 0.66, 7.35, 7.72, M.tbMetal);
    tbBox(B, x + 0.46, x + 0.5, y + 0.28, y + 0.36, 7.28, 7.36, M.tbBlack);
  }
  colRect(6.9, 7.5, 2.3, 0.28, 0, 'lockers');
  PL.tbWarm = [7.2, 2.3, 4.6]; halo(7.2, 2.2, 4.8, 1.1, [1, 0.72, 0.45], 0);
}
function tbSauna(B) {
  const M = MATS;
  tbBox(B, -9.7, -3.5, 0, 2.2, -4.95, -4.75, M.tbWood);
  tbBox(B, -9.75, -3.55, 0, 2.2, 1.55, 1.75, M.tbWood);
  tbBox(B, -9.7, -3.6, 0.42, 0.58, -4.7, -0.3, M.tbWood);
  tbBox(B, -9.7, -3.6, 0.92, 1.08, -4.7, -1.5, M.tbWood);
  tbBox(B, -9.55, -9.15, 0.15, 0.85, -4.5, -3.7, M.tbMetal);
  B.add(new THREE.SphereGeometry(0.08, 8, 6), M.tbAmber, mtx(-9.35, 0.95, -4.1));
  colRect(-6.6, -0.9, 2.8, 0.35, 0, 'sauna bench');
  PL.tbHeat = [-7.2, 2.15, -1.6]; halo(-9.3, 0.9, -4.1, 0.45, [1, 0.55, 0.2], 0);
}
function tbSteam(B) {
  const M = MATS;
  tbBox(B, -2.9, -0.5, 0.2, 2.3, -1.05, -0.92, M.tbGlass);
  tbBox(B, 1.7, 1.95, 0.2, 2.3, -1.05, -0.92, M.tbGlass);
  for (const z of [-2.2, -3.3, -4.4]) {
    const g = new THREE.PlaneGeometry(3.6, 2.1);
    B.add(g, M.tbMist, mtx(-0.5, 1.3, z));
  }
  tbBox(B, -2.6, 1.5, 0.42, 0.52, -4.7, -2.4, M.tbFloorW);
}
function tbShowers(B) {
  const M = MATS;
  for (let i = 0; i < 3; i++) {
    const x = 2.55 + i * 1.45;
    tbBox(B, x, x + 0.08, 0, 2.1, -4.6, -1.5, M.tbWallP);
    B.add(cylG(0.08, 0.08, 0.02, 10), M.tbDuct, mtx(x + 0.55, 2.35, -3.1));
    tbBox(B, x + 0.35, x + 0.75, 0.02, 0.08, -3.45, -2.75, M.tbFloorW);
  }
}
function tbCabins(B) {
  const M = MATS;
  tbWallX(B, 8.45, -5.05, 1.7, [[-4.55, -3.85], [-2.85, -2.15], [-1.15, -0.45], [0.55, 1.25]], M.tbWall);
  const bands = [[-5.05, -3.35], [-3.35, -1.65], [-1.65, 0.05], [0.05, 1.7]];
  bands.forEach((b, i) => {
    if (i) tbWallZ(B, b[0], 8.55, 11.2, [], M.tbWall);
    tbBox(B, 8.9, 10.9, 0.4, 0.52, b[0] + 0.35, b[1] - 0.25, M.tbLeather);
    const px = 9.9, pz = (b[0] + b[1]) / 2;
    B.add(kitPillowG(0.55, 0.34, 0.08), M.tbTowel, mtx(px, 0.58, pz));
    aoBlob(px, pz, 0.7, 0.4, 0.25);
  });
}
function tbSouth(B) {
  const M = MATS;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const x = -8.6 + c * 1.15, z = -7.0 - r * 1.05;
    tbBox(B, x, x + 0.7, 0.28, 0.42, z, z + 0.5, M.tbLeather);
    tbBox(B, x + 0.28, x + 0.42, 0.42, 1.05, z + 0.08, z + 0.2, M.tbBlack);
  }
  tbBox(B, -8.4, -4.2, 1.15, 2.15, -10.85, -10.7, M.tbScreen);
  tbBox(B, -2.4, 1.6, 0.4, 0.52, -9.6, -8.9, M.tbLeather);
  tbBox(B, -2.4, 1.6, 0.4, 0.52, -7.6, -6.95, M.tbLeather);
  tbBox(B, 3.0, 6.4, 0.62, 0.78, -9.3, -7.7, M.tbLeather);
  kitChair(B, 4.7, -7.15, Math.PI, { uph: M.tbLeather, wood: M.tbWood, cushion: M.tbTowel });
  PL.tbLow = [-0.4, 2.2, -8.6]; halo(-6.2, 1.5, -10.5, 0.8, [0.3, 0.4, 0.9], 1);
  PL.tbDim = [1.2, 1.6, -8.4]; halo(4.6, 1.2, -8.6, 0.5, [0.45, 0.25, 0.7], 1);
}
function tbShell() {
  const B = SB, M = MATS;
  tbRoom(B, -10, -3.15, 1.85, 8.0, M.tbFloorD);
  tbRoom(B, -3.15, 4.7, 1.85, 8.0, M.tbFloorW);
  tbRoom(B, 4.7, 10.05, 1.85, 8.0, M.tbFloorD);
  tbRoom(B, -10, -3.15, -5.15, 1.85, M.tbWood);
  tbRoom(B, -3.15, 2.1, -5.15, 1.85, M.tbFloorW);
  tbRoom(B, 2.1, 7.2, -5.15, 1.85, M.tbFloorW);
  tbRoom(B, 7.2, 11.35, -5.15, 1.85, M.tbFloorD);
  tbRoom(B, -10, -3.15, -11.1, -5.15, M.tbFloorD);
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
  tbWallZ(B, 1.75, -10.05, 9.9, [[-7.5, -5.5], [-0.5, 1.9], [5.15, 6.7], [7.45, 8.9]], M.tbWall);
  tbWallZ(B, -5.2, -10.05, 7.05, [[-7.3, -5.3], [-1.3, 0.9], [3.3, 5.3]], M.tbWall);
  tbWallX(B, 7.1, -5.15, 1.75, [[-3.3, -1.15]], M.tbWall);
  tbSteps(B); tbJacuzzi(B); tbBar(B); tbLockers(B); tbSauna(B); tbSteam(B); tbShowers(B); tbCabins(B); tbSouth(B);
}
