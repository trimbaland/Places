// ===================== 57 LISBON FLAT: TEXTURES, MATERIALS, SHELL, WINDOWS, BALCONY AND FURNITURE =====================
// The Liberdade Hotel apartment, Av. Duque de Loulé 79, 4B (about 80 m2, fourth floor). Plan coordinates (px, py): px runs along the façade
// (0 to 12.9 m) and py from the back wall (0) to the façade (4.7). World: x = px, z = -py, y up, floor level y = 0. The windows face -Z,
// and the place's bearing (319 degrees, north-west) points -Z at that compass direction. The street is 14.2 m below.
const LSW = { H: 3.2, FIN: 4.7, FOUT: 5.15, FRAMEY: 5.02, BAL_Y: 5.85, BAL_TOP: 3.32, FE: 14.2, STREET_W: 20, STOREYS: 8, TBL: { x: 1.4, y: 3.3 }, WORK: { x: 1.95, y: 3.3 },
  WINS: [{ room: 0, cx: 1.75, w: 1.25, sill: 0.12, head: 2.95, curtains: true }, { room: 0, cx: 4.95, w: 1.25, sill: 0.12, head: 2.95, curtains: true },
    { room: 1, cx: 7.7, w: 1.05, sill: 0.28, head: 2.95 }, { room: 3, cx: 10.85, w: 1.25, sill: 0.12, head: 2.95, blind: true }],
  lamps: [], img: {} };
LSW.WINS.forEach(w => { w.x0 = w.cx - w.w / 2; w.x1 = w.cx + w.w / 2; w.g0 = w.sill + 0.58; w.t0 = 2.36; w.t1 = 2.44; w.g1 = w.head - 0.07; });
const LST = { ok: false, n: 0 };
// ---------- textures: Ollie's sheet, one tile each ----------
function lsTexLoad() {
  const R = phRough;
  return (async () => {
    if (typeof LS_TEXP !== 'undefined') await phLoad(LS_TEXP, {
      pine: ['lsPineT', { k: 0.7, rough: (i, L, h) => clamp(0.55 - h * 0.1, 0.35, 0.7) }], sofa: ['lsSofaT', { k: 1.4, rough: () => 0.96 }],
      zellige: ['lsZelT', { k: 0.5, rough: R(0.3, 0.2) }], floortile: ['lsFTileT', { k: 0.5, rough: () => 0.5 }], limestone: ['lsStoneT', { k: 1.3, rough: () => 0.7 }],
      marble: ['lsMarbT', { k: 0.4, rough: () => 0.2 }], cane: ['lsCaneT', { k: 1.4, rough: () => 0.8 }], sisal: ['lsSisalT', { k: 1.5, rough: () => 0.95 }], waffle: ['lsWaffleT', { k: 1.5, rough: () => 0.92 }]
    }, LST);
  })();
}
// ---------- canvas textures (screens, facades, pictures) ----------
function lsCanvasTex() {
  const cv = kitCv;
  { const [c, g] = cv(256, 80); g.fillStyle = '#26272a'; g.fillRect(0, 0, 256, 80); g.fillStyle = '#46484c'; const cols = 15, rows = 5, kw = 256 / cols, kh = 80 / rows;
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { if (r === 4 && q >= 4 && q < 11) { if (q === 4) g.fillRect(4 * kw + 2, r * kh + 2, 7 * kw - 4, kh - 4); continue; } g.fillRect(q * kw + 2, r * kh + 2, kw - 4, kh - 4); } TEX.lsKey = canvasTex(c); }
  { const [c, g] = cv(512, 288), W = 512, Hh = 288; g.fillStyle = '#f3f4f6'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#2d333b'; g.fillRect(0, 0, 64, Hh); g.fillStyle = '#e4e6e9'; g.fillRect(64, 0, W - 64, 26); g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 6; i++) g.fillRect(14, 40 + i * 30, 36, 8);
    for (let i = 0; i < 3; i++) { const x = 80 + i * 142; g.fillStyle = '#fff'; g.fillRect(x, 40, 130, 64); g.fillStyle = '#8a9099'; g.fillRect(x + 10, 52, 60, 7); g.fillStyle = '#22262b'; g.font = 'bold 25px sans-serif'; g.fillText(['12,480', '+4.2%', '18.6%'][i], x + 10, 92); }
    g.fillStyle = '#fff'; g.fillRect(80, 118, 272, 156); g.strokeStyle = '#56603a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 12; i++) { const x = 92 + i * 20, y = 250 - (i * 7 + Math.sin(i * 1.3) * 14); if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke();
    g.fillStyle = '#fff'; g.fillRect(364, 118, 134, 156); g.fillStyle = '#de951f'; for (let i = 0; i < 5; i++) { const h = 30 + i * 20 + (i % 2) * 10; g.fillRect(378 + i * 23, 262 - h, 14, h); } TEX.lsMon = canvasTex(c); }
  { const [c, g] = cv(512, 320), W = 512, Hh = 320; g.fillStyle = '#1e2227'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#2a2f36'; g.fillRect(0, 0, 120, Hh); for (let i = 0; i < 8; i++) { g.fillStyle = i === 2 ? 'rgba(181,191,137,0.6)' : 'rgba(255,255,255,0.18)'; g.fillRect(14, 24 + i * 28, i === 2 ? 92 : 70, 9); }
    for (let i = 0; i < 6; i++) { const y = 30 + i * 44; g.fillStyle = '#4a525c'; g.beginPath(); g.arc(146, y + 10, 10, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(166, y, 70, 8); g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(166, y + 14, 180 + ((i * 53) % 140), 7); g.fillRect(166, y + 26, 120 + ((i * 37) % 120), 7); }
    g.fillStyle = '#2a2f36'; g.fillRect(132, Hh - 40, W - 146, 28); TEX.lsLap = canvasTex(c); }
  { const [c, g] = cv(256, 320); g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#1d1d1b'; g.fillRect(42, 58, 104, 176); g.fillStyle = '#8b8983'; g.fillRect(118, 118, 82, 150); g.fillStyle = '#f2f0ea'; g.fillRect(70, 150, 40, 92); g.strokeStyle = '#1d1d1b'; g.lineWidth = 6; g.beginPath(); g.moveTo(150, 236); g.lineTo(214, 236); g.stroke(); TEX.lsAbs = canvasTex(c); }
  { const [c, g] = cv(512, 200); const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#dcd6c9'); gr.addColorStop(0.55, '#c9c0ae'); gr.addColorStop(1, '#a89b84'); g.fillStyle = gr; g.fillRect(0, 0, 512, 200); g.fillStyle = 'rgba(242,238,229,0.88)'; g.beginPath(); g.ellipse(372, 84, 74, 52, 0.35, 0, TAU); g.fill();
    g.fillStyle = 'rgba(118,110,92,0.35)'; g.fillRect(0, 124, 512, 9); g.fillStyle = 'rgba(88,82,68,0.3)'; for (let i = 0; i < 6; i++) g.fillRect(36 + i * 56, 38, 13, 92); TEX.lsLand = canvasTex(c); }
  { const [c, g] = cv(512, 384), W = 512, Hh = 384; g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 6); g.lineTo(W, 6); g.moveTo(0, Hh - 6); g.lineTo(W, Hh - 6); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(4, 0); g.lineTo(4, Hh); g.stroke();
    for (let i = 0; i < 4; i++) { const cx = (i + 0.5) * W / 4, bw = W / 4; g.lineWidth = 5;
      for (const sg of [-1, 1]) { g.beginPath(); g.arc(cx + sg * bw * 0.22, Hh * 0.28, bw * 0.16, 0, TAU); g.stroke(); g.beginPath(); g.arc(cx + sg * bw * 0.22, Hh * 0.72, bw * 0.16, 0, TAU); g.stroke();
        g.beginPath(); g.moveTo(cx, Hh * 0.5); g.bezierCurveTo(cx + sg * bw * 0.1, Hh * 0.15, cx + sg * bw * 0.45, Hh * 0.2, cx + sg * bw * 0.42, Hh * 0.45); g.stroke();
        g.beginPath(); g.moveTo(cx, Hh * 0.5); g.bezierCurveTo(cx + sg * bw * 0.1, Hh * 0.85, cx + sg * bw * 0.45, Hh * 0.8, cx + sg * bw * 0.42, Hh * 0.55); g.stroke(); }
      g.beginPath(); g.moveTo(cx, 10); g.lineTo(cx, Hh - 10); g.stroke(); }
    const t = canvasTex(c, false); t.wrapS = THREE.RepeatWrapping; TEX.lsRail = t; }
}
// ---------- materials ----------
function lsMats() {
  const nw = { noWet: true }, S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.85 : r, metalness: 0, tile: 1 }, x || {}), nw);
  const TM = (n, t, tile, x, fb) => kitTM(n, t, Object.assign({ tile }, x || {}), nw, fb);
  S('lsWall', 0xefede7, 0.93); MATS.lsWall.shadowSide = THREE.DoubleSide; /* (v67) the wall's near face goes into the sun's shadow map: no strip of sun at the foot of walls or under door jambs */ S('lsCeil', 0xffffff, 1, { envMapIntensity: 0.3, emissive: col(0x2a2926), emissiveIntensity: 0.5 }); MATS.lsCeil.shadowSide = THREE.DoubleSide; /* v120: a bright line ran along the top of the walls */ S('lsSlab', 0x3b3d36, 0.9); S('lsCab', 0xf2f1ed, 0.45); S('lsFrame', 0xf6f6f3, 0.4); S('lsSkirt', 0xf1f0ec, 0.5);
  TM('lsPine', 'lsPineT', 2.25, { envMapIntensity: 0.7 }, 0xd4a060); TM('lsTile', 'lsFTileT', 1.2, { envMapIntensity: 0.8 }, 0x55595b); TM('lsZel', 'lsZelT', 0.5, { envMapIntensity: 0.9 }, 0xb8c4b4);
  S('lsOak', 0xc49866, 0.6); S('lsOakLight', 0xd4b182, 0.62); TM('lsCane', 'lsCaneT', 0.12, { side: THREE.DoubleSide }, 0xd8b878);
  TM('lsJute', 'lsSisalT', 0.4, {}, 0xb39c78); TM('lsMarble', 'lsMarbT', 0.6, { envMapIntensity: 0.9 }, 0xe8e8e4); TM('lsStone', 'lsStoneT', 0.6, {}, 0xd8c6a0);
  TM('lsSofa', 'lsSofaT', 0.3, { color: 0xe4e1da }, 0xb9b6af); TM('lsSofaL', 'lsSofaT', 0.3, { color: 0xf3f0e9 }, 0xc9c6bf); TM('lsHead', 'lsSofaT', 0.3, { color: 0xeeebe4 }, 0xd1cec7);
  S('lsSeat', 0xdacfc1, 0.96); S('lsMustard', 0xc2861d, 0.96); S('lsGreen', 0x2d7a3a, 0.9); TM('lsOlive', 'lsWaffleT', 0.22, {}, 0x4c5133); S('lsCushion', 0x4b4334, 0.95);
  S('lsLinen', 0xf7f6f2, 0.9); S('lsTowel', 0xfbfbf9, 1); S('lsBlack', 0x1d1d1d, 0.45); S('lsMatte', 0x232321, 0.8); S('lsSteel', 0xc4c6c8, 0.35, { metalness: 0.3 }); S('lsChrome', 0xe2e4e6, 0.2, { metalness: 0.35 });
  S('lsBrass', 0xb88a48, 0.35, { metalness: 0.8 }); S('lsTv', 0x0c0d0f, 0.14); S('lsOrange', 0xe07a1c, 0.5); S('lsLemon', 0xe8c838, 0.5);
  { const [c, g] = kitCv(512, 288); const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, '#16233c'); gr.addColorStop(0.55, '#c8704a'); gr.addColorStop(0.72, '#e8a868'); gr.addColorStop(0.73, '#24303c'); gr.addColorStop(1, '#101820'); g.fillStyle = gr; g.fillRect(0, 0, 512, 288);
    g.fillStyle = '#0c1218'; g.fillRect(0, 196, 512, 6); for (const x of [150, 362]) { g.fillRect(x - 4, 92, 8, 110); g.fillRect(x - 12, 96, 24, 8); } g.strokeStyle = '#0c1218'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 150); g.quadraticCurveTo(150, 96, 256, 140); g.quadraticCurveTo(362, 96, 512, 150); g.stroke();
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,214,150,' + (0.3 + Math.random() * 0.6) + ')'; g.fillRect(Math.random() * 512, 205 + Math.random() * 20, 2, 1); }
    g.fillStyle = 'rgba(255,255,255,0.92)'; g.font = '600 30px Georgia, serif'; g.textAlign = 'center'; g.fillText('Bem-vindo a Lisboa', 256, 246); g.font = '18px Helvetica, Arial, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillText('Welcome, Ollie  ·  Liberdade 4B', 256, 272);
    const t = canvasTex(c); stdMat('lsTvS', { color: 0x050607, emissive: col(0xffffff), emissiveMap: t, emissiveIntensity: 0.32, roughness: 0.12, tile: 1 }, { noWet: true, key: 'lstvs' }); } S('lsOven', 0x141618, 0.15); S('lsHob', 0x0f1012, 0.12);
  S('lsGlass', 0xdce8ee, 0.05, { transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 1.2 });
  S('lsBottle', 0xcfe3f0, 0.1, { transparent: true, opacity: 0.45, depthWrite: false, cast: false }); S('lsMirror', 0xd5dde0, 0.06, { metalness: 0.9 });
  S('lsSheer', 0xfbfbf8, 1, { transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false, cast: false });
  S('lsDome', 0xcbb9a7, 0.6, { side: THREE.DoubleSide, emissive: col(0xffb468), emissiveIntensity: 0.05 }); S('lsGrille', 0xd7d7d4, 0.7); S('lsBin', 0x2b2b2b, 0.35, { metalness: 0.45 });
  S('lsBlind', 0xd9d1c3, 0.97, { side: THREE.DoubleSide }); S('lsGloss', 0xf8f8f6, 0.15); S('lsAmber', 0x7a4a26, 0.3);
  S('lsShade', 0xf4f1ea, 0.9, { side: THREE.DoubleSide, emissive: col(0xffb468), emissiveIntensity: 0.05, cast: false }); S('lsBulb', 0xfff4dc, 0.5, { emissive: col(0xffd6a0), emissiveIntensity: 0.2, cast: false });
  S('lsLed', 0xfff6e6, 0.5, { emissive: col(0xffe2b0), emissiveIntensity: 0.1, cast: false });
  S('lsStep', 0x7c8183, 0.5); S('lsStoneB', 0xdcd8d0, 0.7); S('lsFloorG', 0xcfcdc8, 0.6); S('lsHobSteel', 0xbfc2c3, 0.3, { metalness: 0.6 });
  S('lsAlu', 0xa3a6aa, 0.35, { metalness: 0.3 }); S('lsDk', 0x1c1d1f, 0.45); S('lsFelt', 0x3c3e41, 0.98); S('lsGlossB', 0xe9ebec, 0.2); S('lsCup', 0x3a3a3a, 0.3, { metalness: 0.5 });
  S('lsShellC', 0xc99a62, 0.55, { side: THREE.DoubleSide }); S('lsRoundTop', 0xd8b98c, 0.6, { side: THREE.DoubleSide }); S('lsClay', 0xdcd4ca, 0.85);
  S('lsTop1', 0x2e3a50, 0.95); S('lsTr1', 0xcbbfa9, 0.9); S('lsSh1', 0xf1f0ec, 0.6); S('lsTop2', 0x9d5236, 0.95); S('lsTr2', 0x2c2e33, 0.9); S('lsSh2', 0x4a3528, 0.6);
  stdMat('lsMon', { map: TEX.lsMon, emissive: col(0xffffff), emissiveMap: TEX.lsMon, emissiveIntensity: 0.75, roughness: 0.3, tile: 1 }, nw);
  stdMat('lsLap', { map: TEX.lsLap, emissive: col(0xffffff), emissiveMap: TEX.lsLap, emissiveIntensity: 0.75, roughness: 0.3, tile: 1 }, nw);
  stdMat('lsKeys', { map: TEX.lsKey, roughness: 0.6, tile: 1 }, nw); stdMat('lsAbs', { map: TEX.lsAbs, roughness: 0.85, tile: 1 }, nw); stdMat('lsLand', { map: TEX.lsLand, roughness: 0.9, tile: 1 }, nw);
  stdMat('lsRail', { color: 0x5f6d77, roughness: 0.55, metalness: 0.4, map: TEX.lsRail, alphaTest: 0.5, side: THREE.DoubleSide, tile: 1, cast: false }, nw);
  if (!TEX.lsCaneT) MATS.lsCane.color.set(0xd8b878);
}
// ---------- helpers in plan coordinates ----------
const lsE = (x, y, z) => [x, z, -y];
function lsBoxP(x0, x1, y0, y1, z0, z1, mat, rx, ry, rz) { SB.add(boxG(Math.max(x1 - x0, 1e-3), Math.max(z1 - z0, 1e-3), Math.max(y1 - y0, 1e-3)), mat, mtx((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2, rx, ry, rz)); }
const LS_PLAIN = new Set(['lsWall', 'lsCeil', 'lsSlab', 'lsSkirt', 'lsPine', 'lsTile', 'lsZel', 'lsGrille', 'lsLed', 'lsMatte', 'lsTv', 'lsHob', 'lsHobSteel', 'lsGlass', 'lsGlassB']);
function lsBox(x0, x1, y0, y1, z0, z1, mat, rx, ry, rz) { const w = Math.max(x1 - x0, 1e-3), h = Math.max(z1 - z0, 1e-3), d = Math.max(y1 - y0, 1e-3), mn = Math.min(w, h, d);
  if (!mat || LS_PLAIN.has(mat.name) || mn < 0.012 || Math.max(w, h, d) > 2.6) return lsBoxP(x0, x1, y0, y1, z0, z1, mat, rx, ry, rz);
  if (softMat(mat) && mn > 0.02) { const g = roundBoxG(w, h, d, Math.min(0.05, mn * 0.45), 2), P = g.attributes.position, N = g.attributes.normal, uv = g.attributes.uv; g.userData.metric = true;   // cushions, mattress, towels (18_soft.js)
    for (let f = 0; f < 6; f++) for (let k = 0; k < P.count / 6; k++) { const i = f * P.count / 6 + k; uv.setXY(i, f < 2 ? P.getZ(i) : P.getX(i), f === 2 || f === 3 ? P.getZ(i) : P.getY(i)); }
    SB.add(g, mat, mtx((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2, rx, ry, rz)); return; }
  SB.add(lsChamferG(w, h, d, Math.min(0.009, mn * 0.22)), mat, mtx((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2, rx, ry, rz)); }
// a box with chamfered edges and corners (flat-shaded: 6 faces, 12 edge strips, 8 corner triangles), metric UVs like boxG
function lsChamferG(w, h, d, r) { const a = w / 2, b = h / 2, c = d / 2, P = [], N = [], U = [], I = [], V = (x, y, z) => [x, y, z];
  const quad = (p0, p1, p2, p3) => { const e1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], e2 = [p3[0] - p0[0], p3[1] - p0[1], p3[2] - p0[2]], n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(...n) || 1, k = P.length / 3;
    const ax = Math.abs(n[0]) / l, ay = Math.abs(n[1]) / l; for (const q of [p0, p1, p2, p3]) { P.push(...q); N.push(n[0] / l, n[1] / l, n[2] / l); U.push(ax > 0.6 ? q[2] : q[0], ax > 0.6 || ay < 0.6 ? q[1] : q[2]); } I.push(k, k + 1, k + 2, k, k + 2, k + 3); };
  const tri = (p0, p1, p2) => { const k = P.length / 3, e1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], e2 = [p2[0] - p0[0], p2[1] - p0[1], p2[2] - p0[2]], n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(...n) || 1;
    for (const q of [p0, p1, p2]) { P.push(...q); N.push(n[0] / l, n[1] / l, n[2] / l); U.push(q[0], q[1]); } I.push(k, k + 1, k + 2); };
  const ar = a - r, br = b - r, cr = c - r;
  quad(V(ar, br, c), V(-ar, br, c), V(-ar, -br, c), V(ar, -br, c)); quad(V(-ar, br, -c), V(ar, br, -c), V(ar, -br, -c), V(-ar, -br, -c));
  quad(V(a, br, -cr), V(a, br, cr), V(a, -br, cr), V(a, -br, -cr)); quad(V(-a, br, cr), V(-a, br, -cr), V(-a, -br, -cr), V(-a, -br, cr));
  quad(V(ar, b, -cr), V(-ar, b, -cr), V(-ar, b, cr), V(ar, b, cr)); quad(V(ar, -b, cr), V(-ar, -b, cr), V(-ar, -b, -cr), V(ar, -b, -cr));
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const f = sx * sy < 0;
    const q1 = [V(sx * ar, sy * b, cr), V(sx * ar, sy * b, -cr), V(sx * a, sy * br, -cr), V(sx * a, sy * br, cr)]; f ? quad(...q1) : quad(q1[3], q1[2], q1[1], q1[0]); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const f = sx * sz < 0;
    const q2 = [V(sx * ar, br, sz * c), V(sx * a, br, sz * cr), V(sx * a, -br, sz * cr), V(sx * ar, -br, sz * c)]; f ? quad(...q2) : quad(q2[3], q2[2], q2[1], q2[0]); }
  for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const f = sy * sz > 0;
    const q3 = [V(ar, sy * b, sz * cr), V(-ar, sy * b, sz * cr), V(-ar, sy * br, sz * c), V(ar, sy * br, sz * c)]; f ? quad(...q3) : quad(q3[3], q3[2], q3[1], q3[0]); }
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const t = [V(sx * a, sy * br, sz * cr), V(sx * ar, sy * b, sz * cr), V(sx * ar, sy * br, sz * c)]; sx * sy * sz > 0 ? tri(t[0], t[1], t[2]) : tri(t[0], t[2], t[1]); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }
function lsCyl(cx, cy, z0, z1, rt, rb, mat, seg, open) { SB.add(cylG(rt, rb, z1 - z0, seg || 16, open), mat, mtx(cx, (z0 + z1) / 2, -cy)); }
function lsRod(a, b, r, mat) { addRod(SB, mat, lsE(...a), lsE(...b), r, 8); }
function lsBall(x, y, z, rx, ry, rz, mat) { SB.add(ellG(rx, ry === undefined ? rx : ry, rz === undefined ? rx : rz, 16, 10), mat, mtx(x, z, -y)); }
function lsFloor(x0, x1, y0, y1, mat, z) {
  const w = x1 - x0, h = y1 - y0, g = new THREE.PlaneGeometry(w, h); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + x1) / 2 + p.getX(i), -p.getZ(i) + (y0 + y1) / 2); g.userData.metric = true; SB.add(g, mat, mtx((x0 + x1) / 2, z === undefined ? 0.001 : z, -(y0 + y1) / 2), { uvOff: [0, 0] });
}
function lsDisc(cx, cy, r, z, mat) { const g = new THREE.CircleGeometry(r, 64); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i), -p.getZ(i)); g.userData.metric = true; SB.add(g, mat, mtx(cx, z, -cy), { uvOff: [0, 0] }); }
// a vertical panel: face 'S' faces towards the back wall (plan -y), 'N' the façade, 'W' plan -x, 'E' plan +x. a0..a1 run along the wall.
// full: a picture (the whole canvas once; v67: the prints used metric UVs and showed a blank corner of their canvas)
function lsVP(a0, a1, fixed, z0, z1, mat, face, full) {
  const w = a1 - a0, h = z1 - z0; if (w < 1e-3 || h < 1e-3) return; const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; if (!full) { for (let i = 0; i < uv.count; i++) uv.setXY(i, a0 + uv.getX(i) * w, z0 + uv.getY(i) * h); g.userData.metric = true; }
  const c = (a0 + a1) / 2, zc = (z0 + z1) / 2, M = face === 'S' ? mtx(c, zc, -fixed) : face === 'N' ? mtx(c, zc, -fixed, 0, PI) : face === 'W' ? mtx(fixed, zc, -c, 0, -PI / 2) : mtx(fixed, zc, -c, 0, PI / 2); SB.add(g, mat, M, full ? undefined : { uvOff: [0, 0] });
}
const lsG = (x, y, fx, fy) => kitP(SB, x, 0, -y, Math.atan2(fx, -fy));
const lsLb = (P, w, h, d, x, y, z, mat, rx, ry, rz) => P(boxG(w, h, d), mat, x, y, z, rx || 0, ry || 0, rz || 0);
const lsLc = (P, rt, rb, h, x, y, z, mat, seg, open) => P(cylG(rt, rb, h, seg || 16, open), mat, x, y, z);
// ---------- the shell ----------
function lsShell() {
  const H = LSW.H, FIN = LSW.FIN, FOUT = LSW.FOUT, M = MATS, W = LSW.WINS;
  function wallRun(axis, f0, f1, from, to, ops) {
    // v67: three draws a single-sided wall's back faces into the sun's shadow map, so the depth it stores is the wall's far face, only a few
    // centimetres from the floor at the wall's foot: with the low morning sun behind the building the bias let a 10-15 cm strip of sun
    // through along the base of the back wall (Ollie's line of light from the entrance to the bedroom). Two thin cores just inside each
    // face of every wall give the shadow map a face near the lit side, so the shadow reaches the wall's foot.
    const E = 0.004, mk = (a, b, z0, z1) => { if (b - a < 1e-3 || z1 - z0 < 1e-3) return; const t = f1 - f0, k0 = f0 + Math.min(0.006, t * 0.1), k1 = f1 - Math.min(0.006, t * 0.1), c = Math.min(0.01, t * 0.1);
      if (axis === 'x') { lsBoxP(a, b, f0, f1, z0, z1, M.lsWall); lsBoxP(a + 0.003, b - 0.003, k0, k0 + c, z0 + 0.003, z1 - 0.003, M.lsWall); lsBoxP(a + 0.003, b - 0.003, k1 - c, k1, z0 + 0.003, z1 - 0.003, M.lsWall); }
      else { lsBoxP(f0, f1, a, b, z0, z1, M.lsWall); lsBoxP(k0, k0 + c, a + 0.003, b - 0.003, z0 + 0.003, z1 - 0.003, M.lsWall); lsBoxP(k1 - c, k1, a + 0.003, b - 0.003, z0 + 0.003, z1 - 0.003, M.lsWall); } }; let cur = from;
    (ops || []).slice().sort((p, q) => p.a - q.a).forEach(o => { mk(cur, o.a, -0.3, H); mk(o.a - E, o.b + E, -0.3, o.z0); mk(o.a - E, o.b + E, o.z1, H + E); cur = o.b; }); mk(cur, to, -0.3, H);
  }
  wallRun('x', FIN, FOUT, -0.25, 13.15, W.map(w => ({ a: w.x0, b: w.x1, z0: w.sill, z1: w.head })));
  wallRun('y', -0.25, 0, -0.25, FIN + 0.01, []); wallRun('x', -0.25, 0, -0.25, 6.81, [{ a: 3.2, b: 4.1, z0: 0, z1: 2.22 }]); wallRun('x', 0.25, 0.5, 6.8, 13.15, []); wallRun('y', 12.9, 13.15, 0.25, FIN + 0.01, []);
  wallRun('y', 6.8, 6.95, -0.25, FIN + 0.01, [{ a: 0.6, b: 1.5, z0: 0, z1: 2.25 }]); wallRun('x', 1.6, 1.75, 6.94, 9.36, [{ a: 7.1, b: 7.8, z0: 0, z1: 2.1 }]); wallRun('y', 9.35, 9.5, 0.49, FIN + 0.01, [{ a: 0.6, b: 1.5, z0: 0, z1: 2.2 }]);
  lsBox(-0.25, 6.95, -0.25, FOUT, H, H + 0.25, M.lsCeil); lsBox(6.8, 13.15, 0.25, FOUT, H, H + 0.25, M.lsCeil);
  lsBox(-0.25, 6.95, -0.25, FOUT, -0.3, 0, M.lsSlab); lsBox(6.8, 13.15, 0.25, FOUT, -0.3, 0, M.lsSlab);
  lsFloor(0, 6.8, 0, 4.7, M.lsPine); lsFloor(6.95, 9.35, 1.75, 4.7, M.lsTile); lsFloor(6.95, 9.35, 0.5, 1.6, M.lsPine); lsFloor(9.5, 12.9, 0.5, 4.7, M.lsPine);
  lsFloor(6.8, 6.95, 0.6, 1.5, M.lsPine); lsFloor(9.35, 9.5, 0.6, 1.5, M.lsPine); lsFloor(7.1, 7.8, 1.6, 1.75, M.lsTile); lsFloor(3.2, 4.1, -0.25, 0, M.lsPine);
  const sx = (y0, y1, a, b, ex) => { let cur = a; (ex || []).forEach(e => { if (e[0] > cur) lsBox(cur, e[0], y0, y1, 0, 0.17, M.lsSkirt); cur = Math.max(cur, e[1]); }); if (b > cur) lsBox(cur, b, y0, y1, 0, 0.17, M.lsSkirt); };
  const sy = (x0, x1, a, b, ex) => { let cur = a; (ex || []).forEach(e => { if (e[0] > cur) lsBox(x0, x1, cur, e[0], 0, 0.17, M.lsSkirt); cur = Math.max(cur, e[1]); }); if (b > cur) lsBox(x0, x1, cur, b, 0, 0.17, M.lsSkirt); };
  sy(0, 0.014, 0.62, 4.7); sx(4.686, 4.7, 0, 6.8, [[W[0].x0, W[0].x1], [W[1].x0, W[1].x1]]); sy(6.786, 6.8, 0, 4.7, [[0.6, 1.5]]); sx(0, 0.014, 3.02, 6.8, [[3.2, 4.1]]);
  sy(9.5, 9.514, 0.5, 4.7, [[0.6, 1.5]]); sx(4.686, 4.7, 9.5, 12.9, [[W[3].x0, W[3].x1]]); sy(12.886, 12.9, 0.5, 4.7); sx(0.5, 0.514, 9.5, 12.9); sx(1.586, 1.6, 6.95, 9.35, [[7.1, 7.8]]); sx(0.5, 0.514, 6.95, 9.35);
  // doors and their frames
  const leaf = (hx, hy, w, h) => { const P = kitP(SB, hx, 0, -hy, 0); lsLb(P, w, h, 0.04, w / 2, h / 2, 0, M.lsCab);
    for (const s of [-1, 1]) { lsLb(P, w - 0.26, 0.78, 0.012, w / 2, 0.58, s * 0.024, M.lsCab); lsLb(P, w - 0.26, h - 1.32, 0.012, w / 2, 1.1 + (h - 1.32) / 2, s * 0.024, M.lsCab); lsLb(P, 0.13, 0.018, 0.018, w - 0.13, 1.02, s * 0.05, M.lsSteel); lsLb(P, 0.05, 0.05, 0.012, w - 0.08, 1.02, s * 0.028, M.lsSteel); } };
  leaf(6.95, 0.56, 0.9, 2.22); leaf(9.5, 0.56, 0.9, 2.2); leaf(3.2, -0.07, 0.9, 2.2);
  const F = M.lsFrame; lsBox(3.13, 3.2, -0.02, 0.02, 0, 2.29, F); lsBox(4.1, 4.17, -0.02, 0.02, 0, 2.29, F); lsBox(3.13, 4.17, -0.02, 0.02, 2.22, 2.29, F);
  lsBox(6.78, 6.82, 0.53, 0.6, 0, 2.32, F); lsBox(6.78, 6.82, 1.5, 1.57, 0, 2.32, F); lsBox(6.78, 6.82, 0.53, 1.57, 2.25, 2.32, F);
  lsBox(9.48, 9.52, 0.53, 0.6, 0, 2.27, F); lsBox(9.48, 9.52, 1.5, 1.57, 0, 2.27, F); lsBox(9.48, 9.52, 0.53, 1.57, 2.2, 2.27, F);
  lsBox(6.782, 6.8, 0.53, 1.57, 2.4, 2.98, F); lsBox(6.776, 6.782, 0.6, 1.5, 2.47, 2.91, F);
  cover(-0.25, -5.2, 13.15, 0.25, () => H - 0.05, 0.3);
}
// ---------- windows, curtains, blinds and the long balcony ----------
function lsWindows() {
  const FIN = LSW.FIN, FY = LSW.FRAMEY, M = MATS, H = LSW.H, F = M.lsFrame;
  const curtain = (x0, x1) => { const w = x1 - x0, h = 2.93, g = new THREE.PlaneGeometry(w, h, 28, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) / w * PI * 9) * 0.035); g.computeVertexNormals(); SB.add(g, M.lsSheer, mtx((x0 + x1) / 2, 0.02 + h / 2, -(FIN - 0.1))); };
  LSW.WINS.forEach(w => {
    const a = FY - 0.035, b = FY + 0.035;
    lsBox(w.x0, w.x0 + 0.07, a, b, w.sill, w.head, F); lsBox(w.x1 - 0.07, w.x1, a, b, w.sill, w.head, F); lsBox(w.x0, w.x1, a, b, w.head - 0.07, w.head, F); lsBox(w.x0, w.x1, a, b, w.sill, w.sill + 0.06, F);
    lsBox(w.cx - 0.045, w.cx + 0.045, a, b, w.sill, w.t1, F); lsBox(w.x0, w.x1, a, b, w.t0, w.t1, F);
    lsBox(w.x0 + 0.07, w.cx - 0.045, a + 0.008, b - 0.008, w.sill + 0.06, w.g0, F); lsBox(w.cx + 0.045, w.x1 - 0.07, a + 0.008, b - 0.008, w.sill + 0.06, w.g0, F);
    lsVP(w.x0 + 0.07, w.cx - 0.045, FY, w.g0, w.t0, M.lsGlass, 'S'); lsVP(w.cx + 0.045, w.x1 - 0.07, FY, w.g0, w.t0, M.lsGlass, 'S'); lsVP(w.x0 + 0.07, w.x1 - 0.07, FY, w.t1, w.g1, M.lsGlass, 'S');
    lsBox(w.cx - 0.03, w.cx - 0.012, a - 0.06, a, 1.08, 1.1, M.lsChrome); lsBox(w.x0 - 0.02, w.x1 + 0.02, FIN - 0.025, FY - 0.035, w.sill - 0.02, w.sill + 0.012, M.lsStone);
    if (w.curtains) { lsRod([w.x0 - 0.6, FIN - 0.1, 2.99], [w.x1 + 0.6, FIN - 0.1, 2.99], 0.013, M.lsBrass); curtain(w.x0 - 0.5, w.x0 + 0.14); curtain(w.x1 - 0.14, w.x1 + 0.5); }
    if (w.blind) { lsBox(w.x0 + 0.04, w.x1 - 0.04, a - 0.11, a - 0.1, 2.3, w.head - 0.06, M.lsBlind); SB.add(cylG(0.035, 0.035, w.w - 0.06, 16), M.lsBlind, mtx(w.cx, w.head - 0.07, -(a - 0.1), 0, 0, PI / 2)); lsBox(w.cx - 0.15, w.cx + 0.15, a - 0.115, a - 0.095, 2.28, 2.31, F); }
  });
  lsBox(LSW.WINS[2].x0 - 0.12, LSW.WINS[2].x1 + 0.12, 4.32, FIN, 0, 0.17, M.lsStep);
  // the long balcony along the façade, and the one above that overhangs it
  const bx0 = -0.25, bx1 = 13.15, L = bx1 - bx0, FOUT = LSW.FOUT, BY = LSW.BAL_Y, BT = LSW.BAL_TOP;
  lsBox(bx0, bx1, FOUT, BY, -0.16, 0, M.lsStoneB);
  const rail = (y) => { const g = new THREE.PlaneGeometry(L, 0.95), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / 1.3); SB.add(g, M.lsRail, mtx((bx0 + bx1) / 2, y, -(BY - 0.04)), { uvOff: [0, 0] }); };
  rail(0.475); lsBox(bx0, bx1, BY - 0.1, BY, 0.95, 1.0, M.lsOak); lsBox(bx0, bx1, FOUT, BY, BT, BT + 0.16, M.lsStoneB); rail(BT + 0.16 + 0.475); lsBox(bx0, bx1, BY - 0.1, BY, BT + 1.11, BT + 1.16, M.lsOak);
  // two chairs' worth of balcony: a small stool and a pot for the person on the left window
}
// ---------- kitchen, dining corner and the work setup ----------
function lsKitchen() {
  const M = MATS, km = M.lsCab, H = LSW.H, B = (...a) => lsBox(...a);
  B(0, 0.6, 0, 0.6, 0.08, 2.5, km); B(2.4, 3.0, 0, 0.6, 0.08, 2.5, km); B(0.6, 2.4, 0, 0.58, 0.08, 0.87, km); B(0, 3.0, 0.06, 0.54, 0, 0.08, M.lsFloorG); B(0.6, 2.4, 0, 0.62, 0.87, 0.9, M.lsGloss);
  B(0.6, 2.4, 0, 0.34, 1.5, 2.22, km); B(0, 3.0, 0, 0.6, 2.5, H, km); B(0.62, 2.38, 0.26, 0.3, 1.488, 1.5, M.lsLed);
  [0.6, 1.2, 1.8, 2.4].forEach(x => B(x - 0.002, x + 0.002, 0.58, 0.6, 0.1, 0.86, M.lsMatte)); [1.2, 1.8].forEach(x => B(x - 0.002, x + 0.002, 0.34, 0.345, 1.5, 2.22, M.lsMatte));
  B(0.3 - 0.002, 0.3 + 0.002, 0.6, 0.605, 0.1, 2.5, M.lsMatte); B(0, 0.6, 0.6, 0.605, 1.3, 1.304, M.lsMatte); B(2.4, 3.0, 0.6, 0.605, 0.95, 0.954, M.lsMatte);
  B(1.83, 2.37, 0.58, 0.6, 0.2, 0.82, M.lsSteel); B(1.86, 2.34, 0.6, 0.61, 0.3, 0.74, M.lsOven); lsRod([1.88, 0.64, 0.77], [2.32, 0.64, 0.77], 0.008, M.lsSteel); B(1.96, 2.14, 0.6, 0.615, 0.42, 0.775, M.lsLinen); B(1.96, 2.14, 0.6, 0.618, 0.47, 0.49, M.lsOrange);
  B(1.82, 2.38, 0.05, 0.56, 0.9, 0.906, M.lsHob); B(0.68, 1.12, 0.14, 0.52, 0.896, 0.902, M.lsHobSteel);
  lsCyl(0.9, 0.07, 0.9, 1.22, 0.012, 0.015, M.lsChrome); lsRod([0.9, 0.07, 1.22], [0.9, 0.24, 1.22], 0.009, M.lsChrome); lsCyl(0.62, 0.08, 0.9, 1.06, 0.025, 0.025, M.lsAmber); lsCyl(1.72, 0.45, 0.9, 1.21, 0.04, 0.04, M.lsBottle);
  // (v120: these were black lumps) an espresso machine in brushed steel, a chrome kettle on its base
  B(1.46, 1.72, 0.2, 0.46, 1.14, 1.23, M.lsSteel); B(1.46, 1.72, 0.2, 0.3, 0.93, 1.14, M.lsSteel); B(1.46, 1.72, 0.2, 0.5, 0.9, 0.93, M.lsSteel); B(1.48, 1.7, 0.32, 0.49, 0.93, 0.934, M.lsBlack);
  lsCyl(1.59, 0.39, 1.1, 1.14, 0.034, 0.034, M.lsChrome, 20); lsRod([1.59, 0.42, 1.105], [1.59, 0.56, 1.095], 0.013, M.lsOak); lsRod([1.7, 0.45, 1.16], [1.71, 0.47, 1.0], 0.005, M.lsChrome); lsCyl(1.52, 0.462, 1.17, 1.2, 0.012, 0.012, M.lsChrome, 12);
  lsCyl(1.32, 0.33, 0.9, 0.92, 0.09, 0.09, M.lsBlack, 24); lsCyl(1.32, 0.33, 0.92, 1.09, 0.06, 0.084, M.lsChrome, 28); lsBall(1.32, 0.33, 1.09, 0.06, 0.018, 0.06, M.lsChrome); lsBall(1.32, 0.33, 1.115, 0.012, 0.012, 0.012, M.lsOak); lsRod([1.4, 0.33, 1.06], [1.45, 0.33, 1.03], 0.008, M.lsOak); lsRod([1.45, 0.33, 1.03], [1.44, 0.33, 0.95], 0.008, M.lsOak); lsRod([1.25, 0.33, 0.99], [1.2, 0.33, 1.07], 0.009, M.lsChrome);
  lsCyl(1.25, 0.45, 0.9, 1.13, 0.07, 0.08, M.lsGloss); lsRod([1.33, 0.45, 1.0], [1.36, 0.45, 1.1], 0.01, M.lsGloss); B(1.13, 1.16, 0.3, 0.52, 0.9, 1.16, M.lsOak); B(1.17, 1.19, 0.32, 0.5, 0.9, 1.1, M.lsOakLight);   // chopping boards
  colRect(1.5, -0.3, 1.5, 0.32, 0, 'kitchen'); colRect(0.3, -0.3, 0.3, 0.32, 0, 'kitchen'); colRect(2.7, -0.3, 0.3, 0.32, 0, 'kitchen');
  PL.lsKit = [1.5, 1.4, -0.3]; LSW.lamps.push(['led']);
  // (v67, Ollie: the kitchen had no detail) green zellige between the worktop and the wall cupboards, steel bar handles, the sink's basin and
  // drain, a dish rack, a rail of utensils, espresso cups by the machine, a cookbook, a pot of basil, a bowl of lemons and oranges
  if (!MATS.lsSinkIn) stdMat('lsSinkIn', { color: 0x5e6266, roughness: 0.32, metalness: 0.9, tile: 1 }, { noWet: true, key: 'lssink' });
  B(0.6, 2.4, 0.0, 0.012, 0.9, 1.488, M.lsZel); B(0.6, 2.4, 0.012, 0.03, 0.9, 0.93, M.lsGloss);
  for (const x of [0.9, 1.5]) B(x - 0.13, x + 0.13, 0.6, 0.62, 0.8, 0.814, M.lsSteel); for (const x of [0.528, 2.472]) B(x - 0.007, x + 0.007, 0.6, 0.62, 0.95, 1.55, M.lsSteel);
  for (const x of [0.9, 1.5, 2.1]) B(x - 0.1, x + 0.1, 0.34, 0.356, 1.512, 1.524, M.lsSteel); B(2.0, 2.24, 0.6, 0.62, 0.79, 0.8, M.lsSteel);
  B(0.72, 1.08, 0.17, 0.49, 0.9025, 0.9035, M.lsSinkIn); lsCyl(0.9, 0.33, 0.9036, 0.9042, 0.028, 0.028, M.lsChrome, 16);
  { const x0 = 0.62, y0 = 0.3; B(x0, x0 + 0.005, y0, y0 + 0.26, 0.9, 1.06, M.lsChrome); for (let k = 0; k < 3; k++) SB.add(cylG(0.11, 0.11, 0.012, 24).rotateX(PI / 2), M.lsGloss, mtx(x0 + 0.09, 1.01, -(y0 + 0.06 + k * 0.08))); }
  lsRod([1.15, 0.035, 1.42], [1.82, 0.035, 1.42], 0.006, M.lsSteel); for (const [x, L] of [[1.26, 0.28], [1.4, 0.32], [1.55, 0.26], [1.7, 0.3]]) { lsRod([x, 0.04, 1.42], [x, 0.045, 1.42 - L], 0.005, M.lsSteel); lsBall(x, 0.05, 1.42 - L - 0.03, 0.035, 0.03, 0.012, M.lsSteel); }
  for (const dx of [-0.05, 0.05]) { lsCyl(1.59 + dx, 0.4, 1.23, 1.28, 0.028, 0.022, M.lsCup, 16); }
  lsCyl(0.64, 0.46, 0.9, 1.0, 0.045, 0.036, M.lsCup, 16); if (typeof kitBouquet === 'function') kitBouquet(SB, 0.64, 1.0, -0.46, { R: 0.04, h: 0.03, n: 0, s: 0.02, th: 1.2, lv: 26, mix: [['rose', 'white', 1]] });
}
function lsDining() {
  const M = MATS, T = LSW.TBL, H = LSW.H;
  lsCyl(T.x, T.y, 0, 0.72, 0.19, 0.33, M.lsCab); lsCyl(T.x, T.y, 0.72, 0.75, 0.55, 0.55, M.lsGloss, 48); lsDisc(T.x, T.y, 0.95, 0.012, M.lsJute);
  lsCyl(T.x - 0.24, T.y + 0.27, 0.75, 0.756, 0.13, 0.13, M.lsJute); if (!photoPut('vasewhite', T.x - 0.24, 0.756, -(T.y + 0.27), 0.6, 0.57)) lsCyl(T.x - 0.24, T.y + 0.27, 0.756, 0.98, 0.045, 0.06, M.lsBottle);
  // (v67) ranunculus-like blooms in the bottle vase, a bowl of lemons and oranges
  if (typeof kitBouquet === 'function') kitBouquet(SB, T.x - 0.24, 0.98, -(T.y + 0.27), { R: 0.06, h: 0.09, n: 6, s: 0.03, th: 1.0, lv: 6, mix: [['rose', 'peach', 2], ['rose', 'cream', 1]] });
  if (photoPut('burlbowl', T.x - 0.32, 0.75, -(T.y - 0.18), 0.5, 0.86)) { for (let k = 0; k < 4; k++) photoPut('lemon', 0, 0, 0, 0, 1, null, { m: mtx(T.x - 0.32 + [0.045, -0.03, -0.015, 0.012][k], 0.75 + [0.06, 0.06, 0.062, 0.108][k], -(T.y - 0.18) + [0.01, 0.045, -0.045, 0.0][k], 1.4, k * 1.9, 0.2, 0.88, 0.88, 0.88) }); }
  else { const bx = T.x - 0.32, by = T.y - 0.18; lsCyl(bx, by, 0.75, 0.8, 0.12, 0.07, M.lsOakLight, 24); for (let k = 0; k < 6; k++) { const a = k * 1.05, r = k < 5 ? 0.06 : 0; lsBall(bx + Math.cos(a) * r, by + Math.sin(a) * r, 0.835 + (k === 5 ? 0.05 : 0), 0.038, 0.034, 0.034, k % 2 ? M.lsOrange : M.lsLemon); } }
  const chair = (x, y, fx, fy) => { const P = lsG(x, y, fx, fy), O = M.lsOakLight;
    [[-0.19, 0.17], [0.19, 0.17], [-0.19, -0.17], [0.19, -0.17]].forEach(p => lsLb(P, 0.035, 0.38, 0.035, p[0], 0.19, p[1], O)); lsLb(P, 0.44, 0.04, 0.42, 0, 0.39, 0, O); lsLb(P, 0.45, 0.05, 0.43, 0, 0.435, 0.01, M.lsSeat);
    lsLb(P, 0.03, 0.03, 0.36, -0.19, 0.15, 0, O); lsLb(P, 0.03, 0.03, 0.36, 0.19, 0.15, 0, O); for (const sx of [-0.19, 0.19]) lsLb(P, 0.035, 0.45, 0.035, sx, 0.63, -0.2, O, -0.12);
    lsLb(P, 0.42, 0.27, 0.03, 0, 0.69, -0.215, O, -0.12); lsLb(P, 0.36, 0.21, 0.032, 0, 0.69, -0.215, M.lsCane, -0.12); colCirc(x, -y, 0.3, 'chair'); };
  chair(T.x, T.y - 0.62, 0, 1); chair(T.x, T.y + 0.62, 0, -1); chair(T.x - 0.62, T.y, 1, 0); chair(T.x + 0.62, T.y, -1, 0);
  SB.add(new THREE.SphereGeometry(0.28, 40, 14, 0, TAU, 0, PI / 2), M.lsDome, mtx(T.x, 1.55, -T.y, 0, 0, 0, 1, 0.42, 1)); lsRod([T.x, T.y, 1.47], [T.x, T.y, 1.78], 0.008, M.lsDome);
  lsRod([T.x, T.y, 1.78], [T.x, T.y, H], 0.003, M.lsBlack); lsRod([T.x, T.y, H - 0.01], [0.01, 3.6, 2.05], 0.003, M.lsBlack); lsCyl(0.02, 3.6, 2.03, 2.07, 0.015, 0.015, M.lsOak);
  colCirc(T.x, -T.y, 0.62, 'table'); aoBlob(T.x, -T.y, 0.95, 0.95, 0.25); PL.lsPend = [T.x, 1.52, -T.y];
  halo(T.x, 1.5, -T.y, 0.7, [1, 0.75, 0.45], 1);
  // the work setup: laptop, 15.6" portable monitor, keyboard and mouse
  const Wk = LSW.WORK, P = kitP(SB, Wk.x, 0.75, -Wk.y, Math.atan2(1, 0)), R = (g, m, x, y, z, rx, ry, rz) => P(g, m, x, y, z, rx || 0, ry || 0, rz || 0);
  lsLb(P, 0.8, 0.003, 0.3, 0.05, 0.0015, -0.17, M.lsFelt); lsLb(P, 0.43, 0.016, 0.13, -0.03, 0.011, -0.16, M.lsDk);
  { const g = new THREE.PlaneGeometry(0.41, 0.112); R(g, M.lsKeys, -0.03, 0.0195, -0.16, -PI / 2); }
  R(ellG(0.031, 0.019, 0.056, 14, 9), M.lsDk, 0.3, 0.012, -0.16);
  // monitor (turned a little towards the seat) and laptop
  const Pm = kitP(SB, Wk.x, 0.75, -Wk.y, Math.atan2(1, 0)), mon = (g, m, x, y, z, rx) => { const c = Math.cos(0.22), s = Math.sin(0.22); Pm(g, m, -0.21 + x * c + z * s, y, -0.45 - x * s + z * c, rx || 0, 0.22, 0); };
  mon(boxG(0.357, 0.224, 0.008), M.lsDk, 0, 0.1112, -0.0287, -0.26); mon(new THREE.PlaneGeometry(0.345, 0.194), M.lsMon, 0, 0.1183, -0.0262, -0.26); mon(boxG(0.357, 0.012, 0.03), M.lsDk, 0, 0.009, 0.02);
  mon(boxG(0.33, 0.2, 0.005), M.lsDk, 0, 0.093, -0.1, 0.42);
  const Pl = kitP(SB, Wk.x, 0.75, -Wk.y, Math.atan2(1, 0)), lap = (g, m, x, y, z, rx) => { const c = Math.cos(-0.2), s = Math.sin(-0.2); Pl(g, m, 0.19 + x * c + z * s, y, -0.42 - x * s + z * c, rx || 0, -0.2, 0); };
  lap(boxG(0.312, 0.016, 0.221), M.lsAlu, 0, 0.008, 0); lap(new THREE.PlaneGeometry(0.27, 0.095), M.lsKeys, 0, 0.0165, -0.035, -PI / 2); lap(new THREE.PlaneGeometry(0.11, 0.068), M.lsAlu, 0, 0.0164, 0.065, -PI / 2);
  lap(boxG(0.312, 0.212, 0.006), M.lsAlu, 0, 0.016 + 0.106 * Math.cos(0.3), -0.108 - 0.106 * Math.sin(0.3), -0.3); lap(new THREE.PlaneGeometry(0.29, 0.181), M.lsLap, 0, 0.016 + 0.109 * Math.cos(0.3), -0.108 - 0.109 * Math.sin(0.3) + 0.0034, -0.3);
  LSW.work = { x: Wk.x, y: Wk.y };
}
// ---------- hallway items, the living room ----------
function lsLiving() {
  const M = MATS, H = LSW.H;
  { const P = lsG(0.45, 4.33, 0, -1); lsLc(P, 0.018, 0.022, 1.78, 0, 0.89, 0, M.lsOakLight, 10);
    for (let i = 0; i < 3; i++) { const a = i * 2.094; lsLb(P, 0.025, 0.45, 0.025, Math.cos(a) * 0.12, 0.2, Math.sin(a) * 0.12, M.lsOakLight, -Math.sin(a) * 0.5, 0, Math.cos(a) * 0.5); }
    for (let i = 0; i < 4; i++) { const a = i * 1.57; lsLb(P, 0.018, 0.16, 0.018, Math.cos(a) * 0.05, 1.62, Math.sin(a) * 0.05, M.lsOakLight, -Math.sin(a) * 0.6, 0, Math.cos(a) * 0.6); } colCirc(0.45, -4.33, 0.22, 'tree'); }
  { const P = lsG(0.24, 1.0, 1, 0); lsLb(P, 0.4, 0.025, 0.25, 0, 0.23, 0.06, M.lsOakLight); lsLb(P, 0.4, 0.025, 0.25, 0, 0.48, -0.07, M.lsOakLight); for (const sx of [-0.19, 0.19]) { lsLb(P, 0.025, 0.5, 0.04, sx, 0.25, -0.17, M.lsOakLight); lsLb(P, 0.025, 0.25, 0.04, sx, 0.12, 0.17, M.lsOakLight); } colCirc(0.24, -1.0, 0.3, 'stool'); }
  lsCyl(0.22, 1.48, 0, 0.6, 0.145, 0.145, M.lsBin); lsCyl(0.22, 1.48, 0.6, 0.64, 0.145, 0.13, M.lsCup); colCirc(0.22, -1.48, 0.17, 'bin');
  lsBox(0, 0.03, 2.2, 2.72, 1.32, 1.96, M.lsOak); lsVP(2.24, 2.68, 0.032, 1.36, 1.92, M.lsAbs, 'E', true); lsBox(0, 0.012, 4.05, 4.13, 1.12, 1.2, M.lsFrame);
  lsDisc(5.56, 2.78, 1.35, 0.008, M.lsJute);   // the sisal rug under the sofa and coffee table (a rectangle in the photos, a soft shape here)
  { const x0 = 2.75, x1 = 3.95; lsBox(x0, x1, 4.27, 4.66, 0.06, 0.44, M.lsOak); for (let x = x0 + 0.03; x < x1 - 0.02; x += 0.045) lsBox(x, x + 0.022, 4.255, 4.27, 0.08, 0.42, M.lsOakLight);
    [x0 + 0.05, x1 - 0.05].forEach(x => { lsBox(x - 0.02, x + 0.02, 4.3, 4.34, 0, 0.06, M.lsOak); lsBox(x - 0.02, x + 0.02, 4.6, 4.64, 0, 0.06, M.lsOak); });
    lsBox(3.25, 3.45, 4.42, 4.56, 0.44, 0.46, M.lsBlack); lsBox(3.33, 3.37, 4.48, 4.52, 0.46, 0.52, M.lsBlack); lsBox(2.87, 3.83, 4.47, 4.52, 0.52, 1.08, M.lsTv); colRect(3.35, -4.47, 0.62, 0.22, 0, 'tv');
    // (v67) never a black box: a welcome screen, glowing faintly
    if (M.lsTvS) SB.add(new THREE.PlaneGeometry(0.92, 0.52), M.lsTvS, mtx(3.35, 0.8, -4.468)); }
  if (photoPut('easychair', 4.35, 0, -3.92, Math.atan2(0.3, 1), 0.92)) { colCirc(4.35, -3.92, 0.36, 'chair'); aoBlob(4.35, -3.92, 0.4, 0.42, 0.45); }   // an oak and leather easy chair (Poly Haven)
  else { const P = lsG(4.35, 3.92, 0.3, -1), O = M.lsOakLight;
    for (const sx of [-0.3, 0.3]) { lsLb(P, 0.04, 0.7, 0.04, sx, 0.33, 0.12, O, 0.42); lsLb(P, 0.04, 0.7, 0.04, sx, 0.33, -0.12, O, -0.42); lsLb(P, 0.05, 0.035, 0.62, sx, 0.6, 0.02, O); }
    lsLb(P, 0.58, 0.03, 0.5, 0, 0.38, 0.05, M.lsCane, -0.08); lsLb(P, 0.58, 0.05, 0.5, 0, 0.36, 0.05, O, -0.08); lsLb(P, 0.54, 0.42, 0.03, 0, 0.66, -0.24, M.lsCane, -0.3); lsLb(P, 0.44, 0.36, 0.11, 0, 0.68, -0.18, M.lsGreen, -0.3); colCirc(4.35, -3.92, 0.42, 'armchair'); }
  { const P = lsG(6.32, 2.8, -1, 0);
    lsLb(P, 2.42, 0.23, 0.92, 0, 0.205, 0, M.lsSofa); lsLb(P, 2.42, 0.52, 0.18, 0, 0.55, -0.37, M.lsSofa); for (const sx of [-1.14, 1.14]) lsLb(P, 0.14, 0.32, 0.92, sx, 0.48, 0, M.lsSofa);
    for (const sx of [-0.72, 0, 0.72]) { lsLb(P, 0.71, 0.15, 0.74, sx, 0.395, 0.08, M.lsSofaL); lsLb(P, 0.7, 0.4, 0.19, sx, 0.65, -0.26, M.lsSofaL, -0.12); } for (const sx of [-1.12, 1.12]) lsLb(P, 0.12, 0.38, 0.7, sx, 0.81, -0.03, M.lsSofaL);
    [[-1.15, 0.4], [1.15, 0.4], [-1.15, -0.4], [1.15, -0.4]].forEach(p => lsLc(P, 0.02, 0.02, 0.09, p[0], 0.045, p[1], M.lsSteel, 8));
    lsLb(P, 0.42, 0.42, 0.12, -0.85, 0.67, -0.12, M.lsSofa, -0.25, 0, 0.12); lsLb(P, 0.4, 0.4, 0.12, 0.15, 0.66, -0.1, M.lsSofa, -0.25, 0, -0.1);
    lsLb(P, 0.34, 0.03, 0.96, 1.12, 0.665, 0, M.lsMustard); lsLb(P, 0.03, 0.42, 0.96, 1.205, 0.46, 0, M.lsMustard); lsLb(P, 0.4, 0.03, 0.6, 0.75, 0.485, 0.18, M.lsMustard); colRect(6.32, -2.8, 0.5, 1.25, 0, 'sofa'); aoBlob(6.1, -2.8, 0.7, 1.4, 0.35); }
  lsBox(6.765, 6.8, 2.03, 3.57, 1.26, 1.86, M.lsOakLight); lsVP(2.07, 3.53, 6.764, 1.3, 1.82, M.lsLand, 'W', true);
  { const cx = 5.3, cy = 2.8; lsCyl(cx, cy, 0.4, 0.43, 0.4, 0.4, M.lsMarble, 48); lsCyl(cx, cy, 0.33, 0.4, 0.37, 0.37, M.lsRoundTop, 40, true); lsCyl(cx, cy, 0.06, 0.08, 0.33, 0.33, M.lsOakLight, 40); lsCyl(cx, cy, 0.06, 0.13, 0.335, 0.335, M.lsRoundTop, 40, true);
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; lsBox(cx + Math.cos(a) * 0.35 - 0.02, cx + Math.cos(a) * 0.35 + 0.02, cy + Math.sin(a) * 0.35 - 0.02, cy + Math.sin(a) * 0.35 + 0.02, 0.02, 0.4, M.lsOakLight); }
    photoPut('succulent', cx + 0.03, 0.43, -(cy + 0.2), 0.8, 0.72);
    lsCyl(cx - 0.1, cy + 0.05, 0.43, 0.63, 0.06, 0.05, M.lsGloss); lsRod([cx - 0.1, cy + 0.05, 0.6], [cx - 0.25, cy + 0.1, 1.0], 0.004, M.lsOak); lsRod([cx - 0.1, cy + 0.05, 0.6], [cx, cy - 0.05, 1.05], 0.004, M.lsOak);
    lsBox(cx + 0.08, cx + 0.12, cy - 0.2, cy, 0.43, 0.445, M.lsBlack); lsBox(cx + 0.16, cx + 0.2, cy - 0.22, cy - 0.04, 0.43, 0.445, M.lsBlack); colCirc(cx, -cy, 0.42, 'coffee'); }
  { lsCyl(6.42, 4.36, 0, 0.025, 0.14, 0.15, M.lsBlack); lsCyl(6.42, 4.36, 0.025, 1.62, 0.016, 0.016, M.lsOakLight, 10); lsBox(6.3, 6.44, 4.34, 4.38, 1.42, 1.45, M.lsBlack); lsCyl(6.22, 4.36, 1.32, 1.56, 0.2, 0.2, M.lsShade, 36, true); colCirc(6.4, -4.36, 0.2, 'lamp');
    PL.lsFloor = [6.22, 1.44, -4.36]; halo(6.22, 1.44, -4.36, 0.55, [1, 0.72, 0.42], 1); }
  const gr = M.lsGrille; lsBox(6.78, 6.8, 0.62, 1.48, 2.98, 3.1, gr); lsBox(6.78, 6.8, 3.85, 4.55, 2.96, 3.08, gr); lsBox(4.32, 4.62, 0, 0.035, 1.55, 1.95, M.lsCab); lsBox(4.36, 4.58, 0, 0.04, 1.08, 1.3, M.lsCab);
  { const L = M.lsOakLight; lsRod([4.85, 0.34, 0], [4.85, 0.04, 1.85], 0.017, L); lsRod([5.25, 0.34, 0], [5.25, 0.04, 1.85], 0.017, L); for (let z = 0.35; z < 1.8; z += 0.32) { const yy = 0.34 - 0.3 * z / 1.85; lsRod([4.85, yy, z], [5.25, yy, z], 0.011, L); } }
  // ceiling lights in the corridor, living room and bathroom
  lsCyl(8.15, 1.05, H - 0.012, H, 0.05, 0.05, M.lsBulb); lsCyl(4.0, 0.9, H - 0.012, H, 0.045, 0.045, M.lsBulb); lsCyl(7.9, 3.05, H - 0.012, H, 0.045, 0.045, M.lsBulb); lsCyl(8.0, 2.6, H - 0.015, H, 0.08, 0.08, M.lsCab);
  PL.lsLiv = [4.0, 3.15, -0.9]; PL.lsHall = [8.15, 3.15, -1.05]; PL.lsBath = [7.9, 3.15, -3.05];
}
// ---------- bathroom ----------
function lsBath() {
  const M = MATS, FIN = LSW.FIN, H = LSW.H, W = LSW.WINS[2], B = lsBox;
  lsVP(6.95, W.x0, FIN - 0.004, 0, H, M.lsZel, 'S'); lsVP(W.x1, 9.35, FIN - 0.004, 0, H, M.lsZel, 'S'); lsVP(W.x0, W.x1, FIN - 0.004, W.head, H, M.lsZel, 'S'); lsVP(3.3, 4.7, 9.346, 0, H, M.lsZel, 'W'); lsVP(8.35, 9.35, 3.3, 0, H, M.lsZel, 'N');
  B(6.95, 7.47, 2.15, 3.45, 0.78, 0.9, M.lsStone); B(6.95, 6.975, 2.15, 3.45, 0.9, 1.24, M.lsStone); B(6.95, 7.06, 2.15, 3.45, 1.24, 1.27, M.lsStone); B(6.95, 6.96, 2.22, 3.38, 1.29, 2.28, M.lsMirror);
  B(7.0, 7.38, 2.55, 3.05, 0.9, 1.03, M.lsGloss); B(7.04, 7.34, 2.6, 3.0, 1.0, 1.031, M.lsGlossB); lsRod([6.975, 2.8, 1.1], [7.17, 2.8, 1.1], 0.01, M.lsChrome); lsCyl(6.99, 2.98, 1.08, 1.12, 0.02, 0.02, M.lsChrome);
  lsCyl(7.0, 3.25, 1.27, 1.39, 0.035, 0.035, M.lsGloss); lsCyl(7.0, 3.35, 1.27, 1.39, 0.035, 0.035, M.lsGloss); lsCyl(7.02, 2.3, 1.27, 1.35, 0.03, 0.03, M.lsGloss); lsCyl(7.32, 3.22, 0.9, 1.07, 0.03, 0.03, M.lsGloss);
  B(7.0, 7.42, 2.3, 3.3, 0.33, 0.35, M.lsOakLight); B(7.0, 7.42, 2.3, 3.3, 0.12, 0.14, M.lsOakLight); [[7.02, 2.32], [7.4, 2.32], [7.02, 3.28], [7.4, 3.28]].forEach(p => B(p[0] - 0.015, p[0] + 0.015, p[1] - 0.015, p[1] + 0.015, 0, 0.35, M.lsOakLight));
  B(7.1, 7.3, 2.5, 2.75, 0.35, 0.42, M.lsBlack); lsCyl(7.25, 3.05, 0.35, 0.45, 0.055, 0.055, M.lsTowel); lsCyl(7.25, 3.17, 0.14, 0.24, 0.055, 0.055, M.lsTowel); colRect(7.2, -2.8, 0.3, 0.7, 0, 'vanity');
  B(8.95, 9.35, 2.6, 2.92, 0.3, 0.42, M.lsGloss); lsCyl(8.97, 2.76, 0.3, 0.42, 0.17, 0.15, M.lsGloss); lsCyl(8.97, 2.76, 0.42, 0.44, 0.175, 0.175, M.lsGloss); B(8.95, 9.35, 2.59, 2.93, 0.42, 0.44, M.lsGloss); B(9.33, 9.35, 2.62, 2.9, 1.0, 1.17, M.lsGloss); lsCyl(9.33, 3.05, 0.55, 0.6, 0.02, 0.02, M.lsChrome); colRect(9.15, -2.76, 0.25, 0.22, 0, 'wc');
  lsVP(3.5, 4.7, 8.35, 0, 2.0, M.lsGlass, 'E'); lsVP(8.75, 9.35, 3.3, 0, 2.0, M.lsGlass, 'S'); lsRod([8.35, 3.5, 0], [8.35, 3.5, 2.0], 0.01, M.lsChrome); lsCyl(8.85, 4.15, 2.31, 2.33, 0.15, 0.15, M.lsChrome); lsRod([8.85, 4.15, 2.33], [8.85, 4.69, 2.33], 0.012, M.lsChrome);
  lsCyl(9.34, 4.0, 1.05, 1.15, 0.06, 0.06, M.lsChrome); lsRod([9.33, 4.35, 0.9], [9.33, 4.35, 1.9], 0.01, M.lsChrome); lsCyl(9.29, 4.35, 1.65, 1.72, 0.04, 0.035, M.lsChrome);
  B(8.42, 8.52, 4.66, 4.69, 1.25, 1.42, M.lsAmber); B(8.55, 8.65, 4.66, 4.69, 1.25, 1.42, M.lsAmber); lsCyl(8.85, 3.9, 0.002, 0.006, 0.05, 0.05, M.lsSteel);
  { const L = M.lsOak; lsRod([9.0, 1.95, 0], [9.33, 1.95, 1.9], 0.016, L); lsRod([9.0, 2.38, 0], [9.33, 2.38, 1.9], 0.016, L); for (let z = 0.95; z < 1.85; z += 0.3) { const xx = 9.0 + 0.33 * z / 1.9; lsRod([xx, 1.95, z], [xx, 2.38, z], 0.01, L); }
    B(8.98, 9.2, 1.95, 2.38, 0.36, 0.38, L); B(9.0, 9.24, 1.95, 2.38, 0.6, 0.62, L); B(9.0, 9.2, 2.0, 2.33, 0.62, 0.66, M.lsTowel); }
}
// ---------- bedroom ----------
function lsBed() {
  const M = MATS, H = LSW.H, B = lsBox;
  lsDisc(11.3, 2.5, 1.2, 0.008, M.lsJute);
  B(12.82, 12.9, 1.6, 3.4, 0.25, 1.24, M.lsHead); B(10.86, 12.82, 1.7, 3.3, 0.12, 0.38, M.lsHead); [[10.92, 1.76], [10.92, 3.24], [12.76, 1.76], [12.76, 3.24]].forEach(p => lsCyl(p[0], p[1], 0, 0.12, 0.025, 0.02, M.lsOak, 10));
  B(10.88, 12.8, 1.72, 3.28, 0.38, 0.6, M.lsLinen); B(10.86, 12.55, 1.69, 3.31, 0.6, 0.66, M.lsLinen);
  { const pm = (x, y, z, rx) => new THREE.Matrix4().makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeRotationY(-PI / 2)).multiply(new THREE.Matrix4().makeRotationX(rx));
    for (const py of [2.14, 2.86]) { SB.add(kitPillowG(0.66, 0.62, 0.19), M.lsCushion, pm(12.67, 0.93, -py, -0.12)); SB.add(kitPillowG(0.68, 0.46, 0.18), M.lsTowel, pm(12.45, 0.83, -py, -0.52)); } }
  B(10.84, 11.58, 1.67, 3.33, 0.66, 0.69, M.lsOlive); B(10.82, 10.85, 1.67, 3.33, 0.32, 0.69, M.lsOlive); B(11.05, 11.42, 2.0, 2.36, 0.69, 0.79, M.lsTowel); B(11.05, 11.42, 2.7, 3.06, 0.69, 0.79, M.lsTowel);
  colRect(11.85, -2.5, 1.05, 0.85, 0, 'bed');
  if (typeof kitKentia === 'function') kitKentia(SB, 12.4, -4.3, 1.25);   // (v67) a kentia palm in the corner by the window
  // the turn-down (v67, shown at night): the duvet's corner folded back on the door side, two chocolates on it, slippers on a towel on the floor
  { const B2 = new Builder(), tri = (pts, y, m) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(q => [q[0], y, -q[1]]), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2)); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) g.index ? 0 : g.setAttribute('position', new THREE.Float32BufferAttribute(pts.slice().reverse().flatMap(q => [q[0], y, -q[1]]), 3)); g.computeVertexNormals(); B2.add(g, m, null); };
    tri([[12.55, 1.685], [11.85, 1.685], [12.55, 2.385]], 0.664, M.lsCup); tri([[11.85, 1.688], [12.55, 2.388], [11.85, 2.388]], 0.69, M.lsLinen);
    for (const [x, y] of [[12.0, 2.22], [12.07, 2.27]]) { B2.add(boxG(0.04, 0.012, 0.04), M.lsBlack, mtx(x, 0.697, -y, 0, 0.3, 0)); B2.add(boxG(0.03, 0.002, 0.03), M.lsBrass, mtx(x, 0.704, -y, 0, 0.3, 0)); }
    B2.add(boxG(0.4, 0.006, 0.55), M.lsTowel, mtx(11.55, 0.011, -1.3, 0, 0.1, 0)); for (const dx of [-0.07, 0.07]) B2.add(boxG(0.1, 0.035, 0.27), M.lsTowel, mtx(11.55 + dx, 0.032, -1.3, 0, 0.1 + PI / 2, 0));
    const g = new THREE.Group(); g.name = 'lsTurnDown'; B2.build(g, 'lsTD'); scene.add(g); LS.tdG = g; }
  const side = (x, y) => { lsCyl(x, y, 0.54, 0.56, 0.23, 0.23, M.lsMarble, 36); lsCyl(x, y, 0.52, 0.56, 0.235, 0.235, M.lsBlack, 36, true); for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.785; lsRod([x + Math.cos(a) * 0.22, y + Math.sin(a) * 0.22, 0], [x + Math.cos(a) * 0.22, y + Math.sin(a) * 0.22, 0.53], 0.008, M.lsBlack); }
    lsRod([x - 0.155, y - 0.155, 0.03], [x + 0.155, y + 0.155, 0.03], 0.007, M.lsBlack); lsRod([x - 0.155, y + 0.155, 0.03], [x + 0.155, y - 0.155, 0.03], 0.007, M.lsBlack); colCirc(x, -y, 0.26, 'side'); };
  side(12.6, 1.3); side(12.6, 3.7);
  [[12.45, 1.3], [12.45, 3.7]].forEach((p, i) => { lsRod([p[0], p[1], 1.36], [p[0], p[1], H], 0.003, M.lsBlack); lsCyl(p[0], p[1], 1.23, 1.37, 0.055, 0.065, M.lsBlack, 16, true); lsCyl(p[0], p[1], 1.36, 1.38, 0.055, 0.055, M.lsBlack); lsBall(p[0], p[1], 1.85, 0.03, 0.03, 0.03, M.lsBlack); lsBall(p[0], p[1], 1.27, 0.03, 0.03, 0.03, M.lsBulb);
    PL['lsBed' + (i + 1)] = [p[0], 1.24, -p[1]]; halo(p[0], 1.27, -p[1], 0.4, [1, 0.72, 0.42], 3); });
  { const P = lsG(9.98, 4.2, 0.35, -1); [[-0.2, 0.18], [0.2, 0.18], [-0.2, -0.18], [0.2, -0.18]].forEach(p => lsLc(P, 0.016, 0.016, 0.4, p[0], 0.2, p[1], M.lsOak, 8)); lsLc(P, 0.26, 0.26, 0.03, 0, 0.42, 0.02, M.lsOakLight, 32);
    const g = new THREE.CylinderGeometry(0.29, 0.27, 0.3, 32, 1, true, PI * 0.62, PI * 0.76); P(g, M.lsShellC, 0, 0.66, 0, 0, 0, 0); colCirc(9.98, -4.2, 0.3, 'shellchair'); }
  B(9.5, 9.52, 2.45, 2.57, 1.42, 1.54, M.lsCab); B(9.5, 9.515, 1.62, 1.7, 1.12, 1.2, M.lsFrame); B(9.5, 9.52, 2.0, 2.8, 2.86, 2.98, M.lsGrille);
}
