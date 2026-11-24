// ===================== 67 EXETER ROUGEMONT: A STANDARD DOUBLE ON QUEEN STREET (textures, materials, the shell, the window and curtains, the bathroom) =====================
// From Ollie's booking photos (Exeter Rougemont Hotel by Sunday, Queen Street, opposite Exeter Central station). The room is about 21 m² (226 ft²).
// World: floor y = 0, ceiling 3.0. x runs from the desk wall (x = 0) to the headboard wall (x = 3.4); z from the window wall (z = 0; the sash window
// looks out along -Z, east-north-east over Queen Street to the station) to the entry wall (z = 6.15). The bathroom fills the corner x 0..1.9,
// z 3.95..6.15 (its door is in its side wall at x 1.9); the little corridor (x 2.02..3.4) runs from the room to the door at z 6.15.
// The room is on the second floor, 8.2 m above the pavement. The outer wall is 0.52 m of Victorian brick.
const RO = { W: 3.4, D: 6.15, H: 3.0, WT: 0.52, FE: 8.2, BEAR: 65,
  win: { x0: 1.525, x1: 2.675, sill: 0.74, head: 2.62 },
  bath: { x1: 1.9, z0: 3.95, zi: 4.07, z1: 6.15, H: 2.4, d0: 4.5, d1: 5.25 }, entry: [2.25, 3.1],
  bed: { x0: 1.42, x1: 3.34, z0: 0.86, z1: 2.36 }, sheer: 1, sheers: [], tvOn: false, ready: false };
const ROT = { ok: false, n: 0 };
// ---------- textures: Ollie's sheet (plus the library's linen and Lisbon's charcoal tile) ----------
function roTexLoad() {
  if (typeof RO_TEXP === 'undefined') return null;
  const R = (b, k) => (i, L, h) => clamp(b - h * k, 0.05, 1), F = v => () => v;
  // the bathroom tile is 60 x 30: the sheet gives the horizontal joints, the vertical joint is drawn in at the tile's edge
  const grout = (g, W, H) => { g.fillStyle = 'rgba(236,231,222,0.95)'; g.fillRect(0, 0, 2, H); g.fillStyle = 'rgba(120,108,92,0.35)'; g.fillRect(2, 0, 1, H); };
  return phLoad(RO_TEXP, {
    carpet: ['roCarpetT', { k: 1.5, rough: F(0.97) }], headbd: ['roHeadT', { k: 1.3, rough: F(0.96) }], boucle: ['roBoucleT', { k: 2.0, rough: F(0.98) }],
    oak: ['roOakT', { k: 0.5, rough: R(0.5, 0.1) }], btile: ['roTileT', { k: 0.45, rough: R(0.18, 0.06), draw: grout }], drape: ['roDrapeT', { k: 1.3, gain: 1.35, rough: F(0.96) }],
    paisley: ['roPaisT', { k: 0.8, rough: F(0.9) }], linen: ['roLinenT', { k: 0.35, rough: F(0.95) }], floortile: ['roFloorT', { k: 0.5, rough: F(0.45) }],
    facade: ['roFacT', { k: 0.7, rough: F(0.88) }], yarn: ['-', { imgOnly: true, keep: true }] }, ROT);
}
// ---------- canvas textures: the mural blended into the wall, the TV's welcome screen, the fire notice, the station sign ----------
function roCanvasTex() {
  { const im = PH_IMG.yarn, S = 512, [c, g] = kitCv(S, S); g.fillStyle = '#dfd7e1'; g.fillRect(0, 0, S, S);
    if (im) { g.drawImage(im, 0, 0, S, S);
      // feather the top, right and bottom edges into the wall colour (the left edge runs into the corner)
      for (const [x0, y0, x1, y1, w] of [[0, 0, 0, 40, 'v'], [0, S, 0, S - 40, 'v'], [S, 0, S - 60, 0, 'h']]) { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, 'rgba(223,215,225,1)'); gr.addColorStop(1, 'rgba(223,215,225,0)'); g.fillStyle = gr; if (w === 'v') g.fillRect(0, Math.min(y0, y1), S, 40); else g.fillRect(S - 60, 0, 60, S); } }
    TEX.roMural = canvasTex(c); }
  { const W = 640, Hh = 360, [c, g] = kitCv(W, Hh), gr = g.createLinearGradient(0, 0, W, Hh); gr.addColorStop(0, '#3b2a4a'); gr.addColorStop(1, '#151b2c'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    g.fillStyle = 'rgba(160,110,190,0.35)'; g.beginPath(); g.arc(520, 90, 120, 0, TAU); g.fill(); g.fillStyle = '#f4efe6'; g.font = '300 22px Georgia, serif'; g.fillText('Exeter Rougemont', 48, 78);
    g.font = '500 44px Georgia, serif'; g.fillText('Welcome, Mr Trimble', 48, 168); g.font = '300 20px Georgia, serif'; g.fillStyle = 'rgba(244,239,230,0.75)'; g.fillText('Breakfast is served in Drakes from 7:00', 48, 214); g.fillText('Wi-Fi: Rougemont-Guest', 48, 246);
    g.fillStyle = 'rgba(244,239,230,0.18)'; g.fillRect(48, 290, 544, 1); g.fillStyle = 'rgba(244,239,230,0.6)'; g.font = '18px sans-serif'; g.fillText('TV   ·   Radio   ·   Hotel information   ·   Checkout', 48, 324);
    TEX.roWelcome = canvasTex(c); }
  { const [c, g] = kitCv(256, 340); g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#1f7a3f'; g.fillRect(0, 0, 256, 54); g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.fillText('FIRE ACTION', 52, 36);
    g.fillStyle = '#333'; g.font = '13px sans-serif'; ['On discovering a fire:', '1  Raise the alarm', '2  Leave by the nearest exit', '3  Do not use the lift', '4  Assemble opposite,', '    by Central Station'].forEach((t, i) => g.fillText(t, 18, 88 + i * 22));
    g.strokeStyle = '#555'; g.lineWidth = 2; g.strokeRect(20, 228, 216, 92); g.fillStyle = '#c62828'; g.beginPath(); g.arc(120, 262, 7, 0, TAU); g.fill(); g.strokeStyle = '#1f7a3f'; g.lineWidth = 4; g.beginPath(); g.moveTo(120, 262); g.lineTo(120, 300); g.lineTo(220, 300); g.stroke();
    TEX.roFire = canvasTex(c); }
}
// ---------- materials ----------
function roMats() {
  const nw = { noWet: true }, S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.85 : r, metalness: 0, tile: 1 }, x || {}), nw);
  const TM = (n, t, tile, x, fb) => kitTM(n, t, Object.assign({ tile }, x || {}), nw, fb);
  S('roWall', 0xebe4d9, 0.93); S('roWallL', 0xdfd7e1, 0.93); S('roCeil', 0xf7f5f0, 0.97, { envMapIntensity: 0.3 }); S('roSlab', 0x55524e, 0.9); S('roGloss', 0xf4f2ec, 0.38);
  S('roFrame', 0xf6f4ee, 0.42); S('roDoor', 0xf1efe9, 0.45);
  TM('roCarpet', 'roCarpetT', 0.55, { color: 0xc8ccd6 }, 0x3e4656); TM('roHead', 'roHeadT', 0.5, { color: 0xc4d2ec }, 0x7d7873); TM('roPanel', 'roHeadT', 0.5, { color: 0xbccae4 }, 0x77726d);
  TM('roBase', 'roHeadT', 0.5, { color: 0x6a6764 }, 0x4a4846); TM('roBoucle', 'roBoucleT', 0.22, { color: 0xb4b0cc }, 0x45325e); TM('roBoucleN', 'roBoucleT', 0.22, { color: 0x8c96c4 }, 0x2c3150);
  TM('roOak', 'roOakT', 0.8, { envMapIntensity: 0.6 }, 0xd2b07e); TM('roTile', 'roTileT', 0.6, { envMapIntensity: 0.7 }, 0xc9b9a0); TM('roBathFl', 'roFloorT', 0.6, { envMapIntensity: 0.6 }, 0x55595b);
  TM('roDrape', 'roDrapeT', 0.55, { side: THREE.DoubleSide, color: 0xe3effe }, 0x9a948e); TM('roPais', 'roPaisT', 0.42, {}, 0x5a3a34);
  // crisp white bedding: the library linen gives only its weave (its colour is oatmeal)
  const LN = TEX.roLinenT; S('roLinen', 0xf7f6f3, 0.95, LN ? { normalMap: LN.normal, normalScale: new THREE.Vector2(0.6, 0.6), tile: 0.3 } : {}); S('roLinenS', 0xefeeea, 0.95, LN ? { normalMap: LN.normal, normalScale: new THREE.Vector2(0.5, 0.5), tile: 0.3 } : {});
  S('roSheer', 0xfbfaf6, 1, { transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, cast: false, emissive: col(0xfbf8f2), emissiveIntensity: 0 });
  S('roGlass', 0xdce8ee, 0.04, { transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 1.2 });
  S('roScreenG', 0xe6eef0, 0.04, { transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 1.4 });
  S('roMirrorD', 0xd8dfe2, 0.04, { metalness: 1.0, envMapIntensity: 1.0 }); S('roMirrorB', 0xd8dfe2, 0.04, { metalness: 1.0, envMapIntensity: 1.0 }); S('roChrome', 0xe2e5e8, 0.14, { metalness: 0.9 }); S('roSteel', 0xb7babd, 0.36, { metalness: 0.6 });
  S('roLedge', 0x4b4d51, 0.42); S('roPorc', 0xf7f7f5, 0.1, { envMapIntensity: 0.9 }); S('roPorcIn', 0xeeeeec, 0.14); S('roTowel', 0xfbfbf9, 1); S('roTray', 0x2e2d2c, 0.5);
  S('roBlack', 0x1b1b1c, 0.42); S('roMatte', 0x262627, 0.75); S('roTop', 0xdedbd5, 0.45); S('roYellow', 0xe7b02a, 0.55); S('roRad', 0xf3f3f0, 0.38); S('roRadG', 0xc9c9c6, 0.6);
  S('roStrand', 0x6c3a78, 0.9); S('roTv', 0x0d0e10, 0.3); S('roPlug', 0xf2f2ef, 0.5); S('roKettle', 0xf2f1ee, 0.25); S('roCup', 0xfbfbf9, 0.15); S('roBottle', 0xd8e8ef, 0.06, { transparent: true, opacity: 0.4, depthWrite: false, cast: false });
  S('roAmber', 0x8a5a2e, 0.3); S('roStone', 0xd9d1c2, 0.85); S('roGreen', 0x4f6b4a, 0.6); S('roSachet', 0xc7a46c, 0.8);
  S('roShade', 0xf6f1e6, 0.9, { side: THREE.DoubleSide, emissive: col(0xffc98c), emissiveIntensity: 0.05, cast: false }); S('roBulb', 0xfff4dc, 0.5, { emissive: col(0xffd6a0), emissiveIntensity: 0.2, cast: false });
  S('roDiff', 0xfbf9f4, 0.6, { emissive: col(0xfff0d8), emissiveIntensity: 0.05, cast: false }); S('roLed', 0xfffbf2, 0.5, { emissive: col(0xfff6e4), emissiveIntensity: 0.3, cast: false });
  stdMat('roMural', { map: TEX.roMural, roughness: 0.94, tile: 1 }, nw);
  stdMat('roScreen', { color: col(0x0a0b0d), roughness: 0.12, emissive: col(0xffffff), emissiveMap: TEX.roWelcome, emissiveIntensity: 0, envMapIntensity: 0.8, tile: 1 }, nw);
  stdMat('roFire', { map: TEX.roFire, roughness: 0.6, tile: 1 }, nw);
}
// ---------- helpers (world coordinates) ----------
function roBox(x0, x1, y0, y1, z0, z1, mat, B) { (B || SB).add(boxG(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)), mat, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); }
function roCyl(x, z, y0, y1, rt, rb, mat, seg, open) { SB.add(cylG(rt, rb, y1 - y0, seg || 16, open), mat, mtx(x, (y0 + y1) / 2, z)); }
function roFloor(x0, x1, z0, z1, mat, y) { const w = x1 - x0, d = z1 - z0, g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + x1) / 2 + p.getX(i), -((z0 + z1) / 2 + p.getZ(i))); g.userData.metric = true; SB.add(g, mat, mtx((x0 + x1) / 2, y === undefined ? 0.002 : y, (z0 + z1) / 2), { uvOff: [0, 0] }); }
// box-projected metres for any soft shape (round boxes, cushions)
function roUV(g) { const p = g.attributes.position, n = g.attributes.normal || (g.computeVertexNormals(), g.attributes.normal), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else uv.setXY(i, p.getX(i), p.getY(i)); }
  g.userData.metric = true; return g; }
const roRB = (w, h, d, r, seg) => roUV(roundBoxG(w, h, d, r, seg || 2));
// a tapered leg or rod between two points (rb at a, rt at b)
function roLeg(B, mat, a, b, rb, rt, seg) { const q = beamM(a[0], a[1], a[2], b[0], b[1], b[2]); const g = cylG(rt, rb, q.L, seg || 10); g.rotateZ(-PI / 2); return B.add(g, mat, q.m); }
// a run of wall with openings: ax 'z' = a wall at constant z between c0 and c1, spanning a0..a1 along x (ax 'x': constant x, spanning z)
function roWallRun(ax, c0, c1, a0, a1, ops, H, mat) {
  H = H || RO.H; const E = 0.003, M = mat || MATS.roWall;
  const mk = (a, b, y0, y1) => { if (b - a < 1e-3 || y1 - y0 < 1e-3) return; if (ax === 'z') roBox(a, b, y0, y1, c0, c1, M); else roBox(c0, c1, y0, y1, a, b, M); };
  let cur = a0; (ops || []).slice().sort((p, q) => p.a - q.a).forEach(o => { mk(cur, o.a, 0, H); mk(o.a - E, o.b + E, -E, o.y0); mk(o.a - E, o.b + E, o.y1, H + E); cur = o.b; }); mk(cur, a1, 0, H);
}
// a concave plaster cove where wall meets ceiling, radius r (built in the wall's frame: local +z into the room)
function roCoveG(L, r) { const g = new THREE.PlaneGeometry(L, 1, 1, 7), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const t = PI - (p.getY(i) + 0.5) * PI / 2; p.setXYZ(i, p.getX(i), -r + r * Math.sin(t), r + r * Math.cos(t)); } g.computeVertexNormals(); return g; }
function roCove(W, a0, a1) { const r = 0.1, am = (a0 + a1) / 2, L = a1 - a0; SB.add(roCoveG(L, r), MATS.roCeil, kitWM(W, am, RO.H, 0));
  // a small step under the cove and a flat on the ceiling, as the hotel's plaster has
  SB.add(boxG(L, 0.025, 0.018), MATS.roCeil, kitWM(W, am, RO.H - r - 0.012, 0.009)); SB.add(boxG(L, 0.012, 0.05), MATS.roCeil, kitWM(W, am, RO.H - 0.006, r + 0.025)); }
// reverse a geometry's faces (an inside surface)
function roFlip(g) { const ix = g.index; if (ix) { const a = ix.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } ix.needsUpdate = true; } const n = g.attributes.normal; if (n) { for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } return g; }
// an open cylinder segment with metric UVs (theta measured as in three: x = r sin, z = r cos)
function roArcG(rt, rb, h, t0, tl, seg) { const g = new THREE.CylinderGeometry(rt, rb, h, seg || 32, 1, true, t0, tl), uv = g.attributes.uv, p = g.attributes.position, r = (rt + rb) / 2;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * tl * r, p.getY(i)); g.userData.metric = true; return g; }
// ---------- the shell ----------
function roShell() {
  const H = RO.H, W = RO.win, Bt = RO.bath, M = MATS, T = 0.2;
  // outer wall with the window, the side walls, the entry wall with its door, the bathroom's two partitions
  roWallRun('z', -RO.WT, 0, -T, RO.W + T, [{ a: W.x0, b: W.x1, y0: W.sill, y1: W.head }]);
  roWallRun('x', -T, 0, 0, RO.D, []); roWallRun('x', RO.W, RO.W + T, 0, RO.D, []);
  roWallRun('z', RO.D, RO.D + T, -T, RO.W + T, [{ a: RO.entry[0], b: RO.entry[1], y0: 0, y1: 2.1 }]);
  roWallRun('z', Bt.z0, Bt.zi, 0, Bt.x1 + 0.12, []); roWallRun('x', Bt.x1, Bt.x1 + 0.12, Bt.zi, RO.D, [{ a: Bt.d0, b: Bt.d1, y0: 0, y1: 2.05 }]);
  roBox(-T, RO.W + T, H, H + 0.25, -RO.WT, RO.D + T, M.roCeil); roBox(-T, RO.W + T, -0.3, 0, -RO.WT, RO.D + T, M.roSlab);
  roFloor(0, RO.W, 0, Bt.z0, M.roCarpet); roFloor(Bt.x1 + 0.12, RO.W, Bt.z0, RO.D, M.roCarpet); roFloor(RO.entry[0], RO.entry[1], RO.D, RO.D + 0.12, M.roCarpet);
  roFloor(Bt.x1, Bt.x1 + 0.12, Bt.d0, Bt.d1, M.roBathFl, 0.004);
  // the headboard wall is the hotel's pale lilac, for the yarn mural
  kitWallRect(SB, kitWall('x', RO.W, -1), 0, Bt.z0, 0.12, H - 0.1, M.roWallL, 0.002);
  // skirting
  const sk = (x0, x1, z0, z1) => roBox(x0, x1, 0, 0.12, z0, z1, M.roGloss);
  sk(0, 0.016, 0, Bt.z0); sk(RO.W - 0.016, RO.W, 0, RO.D); sk(0, RO.W, 0, 0.016); sk(0, Bt.x1 + 0.12, Bt.z0 - 0.016, Bt.z0);
  sk(Bt.x1 + 0.12, Bt.x1 + 0.136, Bt.z0, Bt.d0 - 0.06); sk(Bt.x1 + 0.12, Bt.x1 + 0.136, Bt.d1 + 0.06, RO.D); sk(Bt.x1 + 0.12, RO.entry[0] - 0.07, RO.D - 0.016, RO.D); sk(RO.entry[1] + 0.07, RO.W, RO.D - 0.016, RO.D);
  // plaster cove round the room and the corridor
  roCove(kitWall('z', 0, 1), 0, RO.W); roCove(kitWall('x', 0, 1), 0, Bt.z0); roCove(kitWall('x', RO.W, -1), 0, RO.D); roCove(kitWall('z', Bt.z0, -1), 0, Bt.x1 + 0.12);
  roCove(kitWall('x', Bt.x1 + 0.12, 1), Bt.z0, RO.D); roCove(kitWall('z', RO.D, -1), Bt.x1 + 0.12, RO.W);
  // the entry door (closed): an oak-veneer fire door with a closer, lever, spyhole and the fire notice
  { const d0 = RO.entry[0], d1 = RO.entry[1], z = RO.D, F = M.roGloss;
    roBox(d0 + 0.005, d1 - 0.005, 0.005, 2.095, z + 0.02, z + 0.065, M.roOak);
    for (const [a, b] of [[d0 - 0.07, d0], [d1, d1 + 0.07]]) roBox(a, b, 0, 2.17, z - 0.015, z, F); roBox(d0 - 0.07, d1 + 0.07, 2.1, 2.17, z - 0.015, z, F);
    roBox(d0, d0 + 0.02, 0, 2.1, z, z + 0.02, F); roBox(d1 - 0.02, d1, 0, 2.1, z, z + 0.02, F); roBox(d0, d1, 2.08, 2.1, z, z + 0.02, F);
    roBox(d1 - 0.16, d1 - 0.07, 1.02, 1.04, z - 0.005, z + 0.02, M.roSteel); roBox(d1 - 0.1, d1 - 0.07, 0.98, 1.08, z + 0.012, z + 0.02, M.roSteel); roCyl((d0 + d1) / 2, z + 0.018, 1.5, 1.52, 0.009, 0.009, M.roSteel, 10);
    roBox(d0 + 0.08, d0 + 0.42, 1.98, 2.03, z + 0.0, z + 0.02, M.roSteel); roBox(d0 + 0.06, d0 + 0.44, 2.02, 2.04, z - 0.06, z + 0.0, M.roSteel);
    SB.add(planeUV(0.25, 0.33, [0, 0, 1, 1]), M.roFire, kitWM(kitWall('z', z, -1), d0 + 0.4, 1.55, -0.0185));
    // the card slot and switches beside it
    roBox(d1 + 0.13, d1 + 0.22, 1.08, 1.2, z - 0.012, z, M.roPlug); roBox(d1 + 0.15, d1 + 0.2, 1.1, 1.17, z - 0.018, z - 0.012, M.roMatte); roBox(d1 + 0.13, d1 + 0.22, 0.95, 1.04, z - 0.012, z, M.roPlug); }
  // the bathroom door's frame, from the corridor side
  { const x = Bt.x1 + 0.12, F = M.roGloss; roBox(x, x + 0.015, 0, 2.12, Bt.d0 - 0.07, Bt.d0, F); roBox(x, x + 0.015, 0, 2.12, Bt.d1, Bt.d1 + 0.07, F); roBox(x, x + 0.015, 2.05, 2.12, Bt.d0 - 0.07, Bt.d1 + 0.07, F);
    roBox(Bt.x1 - 0.01, x + 0.002, 0, 2.05, Bt.d0, Bt.d0 + 0.02, F); roBox(Bt.x1 - 0.01, x + 0.002, 0, 2.05, Bt.d1 - 0.02, Bt.d1, F); roBox(Bt.x1 - 0.01, x + 0.002, 2.03, 2.05, Bt.d0, Bt.d1, F); }
  // ceiling light (a flush opal disc), the corridor and bathroom downlights
  roCyl(1.85, 1.95, H - 0.05, H, 0.2, 0.21, M.roDiff, 40); roCyl(1.85, 1.95, H - 0.052, H - 0.048, 0.212, 0.212, M.roSteel, 40, true); PL.roCeil = [1.85, H - 0.25, 1.95];
  roCyl(2.7, 5.2, H - 0.012, H, 0.05, 0.05, M.roDiff, 20); roCyl(2.7, 5.2, H - 0.014, H - 0.008, 0.062, 0.062, M.roSteel, 20, true); PL.roHall = [2.7, H - 0.3, 5.2];
  hitBox('Light', 1.85, H - 0.04, 1.95, 0.5, 0.15, 0.5, 'string');
  // smoke detector
  roCyl(1.0, 2.9, H - 0.04, H, 0.055, 0.06, M.roPlug, 20);
  // sockets under the desk and by the beds
  for (const [x, y, z, ax] of [[0.002, 0.3, 1.25, 'x'], [RO.W - 0.002, 0.42, 0.8, 'x'], [RO.W - 0.002, 0.42, 2.42, 'x']]) roBox(x - 0.006, x + 0.006, y, y + 0.085, z - 0.075, z + 0.075, M.roPlug);
  cover(-0.1, -0.1, RO.W + 0.1, RO.D + 0.1, () => H - 0.05, 0.3);
}
// ---------- the sash window, radiator, curtains and sheers ----------
function roPleatG(w, h, fold, amp, segH) { const n = Math.max(8, Math.round(w / fold * 8)), g = new THREE.PlaneGeometry(w, h, n, segH || 3), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), f = 1 + 0.25 * (0.5 - y / h); p.setZ(i, Math.sin((x + w / 2) / fold * TAU) * amp * f); uv.setXY(i, x + w / 2, y + h / 2); }
  g.computeVertexNormals(); g.userData.metric = true; return g; }
function roWindow() {
  const W = RO.win, M = MATS, F = M.roFrame, x0 = W.x0, x1 = W.x1, xi0 = x0 + 0.07, xi1 = x1 - 0.07, xm = (x0 + x1) / 2;
  // box frame: jambs, head and the oak-coloured sill under the lower sash
  roBox(x0, xi0, W.sill, W.head, -0.37, -0.21, F); roBox(xi1, x1, W.sill, W.head, -0.37, -0.21, F); roBox(x0, x1, W.head - 0.07, W.head, -0.37, -0.21, F); roBox(x0, x1, W.sill, W.sill + 0.05, -0.38, -0.21, F);
  // two sashes, two panes each; the upper sash sits in the outer track
  const yb = W.sill + 0.05, yt = W.head - 0.07, ym = (yb + yt) / 2;
  const sash = (y0, y1, zc, bot, top) => { const a = zc - 0.022, b = zc + 0.022;
    roBox(xi0, xi0 + 0.05, y0, y1, a, b, F); roBox(xi1 - 0.05, xi1, y0, y1, a, b, F); roBox(xi0, xi1, y0, y0 + bot, a, b, F); roBox(xi0, xi1, y1 - top, y1, a, b, F); roBox(xm - 0.012, xm + 0.012, y0 + bot, y1 - top, a + 0.006, b - 0.006, F);
    for (const [p0, p1] of [[xi0 + 0.05, xm - 0.012], [xm + 0.012, xi1 - 0.05]]) { const g = new THREE.PlaneGeometry(p1 - p0, y1 - top - y0 - bot); SB.add(g, M.roGlass, mtx((p0 + p1) / 2, (y0 + bot + y1 - top) / 2, zc)); } };
  sash(yb, ym + 0.02, -0.25, 0.08, 0.04); sash(ym - 0.02, yt, -0.31, 0.04, 0.05);
  roBox(xm - 0.04, xm + 0.04, ym + 0.02, ym + 0.035, -0.27, -0.235, M.roChrome); for (const x of [xi0 + 0.2, xi1 - 0.2]) roBox(x - 0.02, x + 0.02, yb + 0.03, yb + 0.06, -0.226, -0.214, M.roChrome);
  // window board and the stone sill outside
  roBox(x0 - 0.06, x1 + 0.06, W.sill - 0.03, W.sill + 0.004, -0.22, 0.035, M.roGloss); roBox(x0 - 0.1, x1 + 0.1, W.sill - 0.14, W.sill - 0.02, -0.66, -0.38, M.roStone);
  // a panel radiator under it, with its valve and pipes
  { const r0 = 1.62, r1 = 2.58, y0 = 0.15, y1 = 0.62; roBox(r0, r1, y0, y1, 0.04, 0.1, M.roRad); for (let x = r0 + 0.02; x < r1 - 0.01; x += 0.048) roBox(x, x + 0.012, y0 + 0.02, y1 - 0.02, 0.1, 0.106, M.roRad);
    roBox(r0, r1, y1, y1 + 0.004, 0.045, 0.095, M.roRadG); roCyl(r1 + 0.05, 0.08, 0.16, 0.24, 0.016, 0.016, M.roChrome, 10); roCyl(r1 + 0.05, 0.08, 0.24, 0.31, 0.024, 0.024, M.roRad, 14);
    roCyl(r1 + 0.05, 0.08, 0, 0.16, 0.008, 0.008, M.roChrome, 8); roCyl(r0 - 0.04, 0.08, 0, 0.2, 0.008, 0.008, M.roChrome, 8); roCyl(r0 - 0.04, 0.08, 0.16, 0.22, 0.018, 0.018, M.roChrome, 10); colRect((r0 + r1) / 2, 0.07, 0.52, 0.07, 0, 'rad'); }
  // curtain track (two runs) and the drapes, gathered either side
  roBox(0.96, 3.24, 2.86, 2.89, 0.12, 0.27, M.roGloss);
  SB.add(roPleatG(0.5, 2.84, 0.11, 0.04), M.roDrape, mtx(1.24, 0.01 + 1.42, 0.235)); SB.add(roPleatG(0.5, 2.84, 0.11, 0.04), M.roDrape, mtx(2.96, 0.01 + 1.42, 0.235));
  colRect(1.24, 0.23, 0.26, 0.06, 0, 'drape'); colRect(2.96, 0.23, 0.26, 0.06, 0, 'drape');
  // sheers: three states (drawn as in the photos, parted, open), separate meshes so a tap can swap them
  const sheer = (a, b, fold) => { const g = roPleatG(b - a, 2.83, fold, 0.022, 2); const m = new THREE.Mesh(g, M.roSheer); m.position.set((a + b) / 2, 0.02 + 1.415, 0.16); m.renderOrder = 2; scene.add(m); return m; };
  RO.sheers = [[sheer(1.18, 2.14, 0.075), sheer(2.06, 3.02, 0.075)], [sheer(1.18, 1.92, 0.06), sheer(2.28, 3.02, 0.06)], [sheer(1.18, 1.5, 0.035), sheer(2.7, 3.02, 0.035)]];
  roSheerSet(RO.sheer);
  hitBox('Sheers', xm, 1.6, 0.16, 1.4, 1.6, 0.1, 'roSheer');
}
function roSheerSet(k) { RO.sheer = k; RO.sheers.forEach((pair, i) => pair.forEach(m => { m.visible = i === k; })); }
// ---------- bathroom ----------
function roBath() {
  const M = MATS, B = RO.bath, H = B.H, zi = B.zi, x1 = B.x1;
  // tiles to the ceiling on every wall, the charcoal floor, a lowered ceiling
  const Wd = kitWall('x', 0, 1), Wf = kitWall('z', zi, 1), Wb = kitWall('z', B.z1, -1), Ws = kitWall('x', x1, -1);
  kitWallRect(SB, Wd, zi, B.z1, 0, H, M.roTile, 0.003); kitWallRect(SB, Wf, 0, x1, 0, H, M.roTile, 0.003); kitWallRect(SB, Wb, 0, x1, 0, H, M.roTile, 0.003);
  kitWallRect(SB, Ws, zi, B.d0, 0, H, M.roTile, 0.003); kitWallRect(SB, Ws, B.d1, B.z1, 0, H, M.roTile, 0.003); kitWallRect(SB, Ws, B.d0, B.d1, 2.05, H, M.roTile, 0.003);
  roFloor(0, x1, zi, B.z1, M.roBathFl, 0.003); roBox(0, x1, H, H + 0.04, zi, B.z1, M.roCeil);
  roCyl(0.95, 5.1, H - 0.012, H, 0.045, 0.045, M.roDiff, 20); roCyl(0.95, 5.1, H - 0.014, H - 0.008, 0.058, 0.058, M.roChrome, 20, true); PL.roBathL = [0.95, H - 0.25, 5.1];
  roCyl(0.95, 4.35, H - 0.006, H, 0.09, 0.09, M.roPlug, 24);
  // the boxed-in cistern along the back wall, tiled, with a dark grey shelf; the WC hangs on it, the basin sits through it
  const bx = 0.2, bz0 = zi, bz1 = 5.12, sh = 0.93;
  roBox(0, bx, 0, sh, bz0, bz1, M.roTile); kitWallRect(SB, kitWall('x', bx, 1), bz0, bz1, 0, sh, M.roTile, 0.003); roBox(0, bx + 0.025, sh, sh + 0.035, bz0, bz1, M.roLedge);
  { const zc = 4.88, x0 = bx, xe = 0.6, w = 0.42, t = 0.018, yb = 0.8, yt = sh + 0.035;   // the square basin
    roBox(x0, xe, yb, yb + 0.04, zc - w / 2, zc + w / 2, M.roPorc); roBox(x0, xe, yb, yt, zc - w / 2, zc - w / 2 + t, M.roPorc); roBox(x0, xe, yb, yt, zc + w / 2 - t, zc + w / 2, M.roPorc);
    roBox(xe - t, xe, yb, yt, zc - w / 2, zc + w / 2, M.roPorc); roBox(x0, x0 + t, yb, yt, zc - w / 2, zc + w / 2, M.roPorc); roBox(x0 + t, xe - t, yb + 0.04, yb + 0.042, zc - w / 2 + t, zc + w / 2 - t, M.roPorcIn);
    roCyl(0.4, zc, yb + 0.042, yb + 0.046, 0.022, 0.022, M.roChrome, 16);
    roCyl(0.1, zc, yt, yt + 0.19, 0.022, 0.022, M.roChrome, 16); roLeg(SB, M.roChrome, [0.1, yt + 0.17, zc], [0.33, yt + 0.14, zc], 0.012, 0.011); roBox(0.08, 0.12, yt + 0.19, yt + 0.205, zc - 0.012, zc + 0.012, M.roChrome);
    colRect(0.4, zc, 0.22, 0.23, 0, 'basin'); }
  { const zc = 4.45; const g = new THREE.SphereGeometry(1, 24, 10, 0, TAU, PI / 2, PI / 2); g.scale(0.19, 0.22, 0.27); g.translate(0, 0, 0.27); SB.add(g, M.roPorc, mtx(bx, 0.42, zc, 0, PI / 2, 0));
    roBox(bx, bx + 0.08, 0.2, 0.42, zc - 0.17, zc + 0.17, M.roPorc); SB.add(roRB(0.36, 0.03, 0.5, 0.012, 2), M.roPorc, mtx(bx + 0.27, 0.43, zc));
    roBox(bx, bx + 0.012, 0.68, 0.84, zc - 0.11, zc + 0.11, M.roChrome); roBox(bx + 0.012, bx + 0.016, 0.72, 0.8, zc - 0.08, zc - 0.005, M.roSteel); roBox(bx + 0.012, bx + 0.016, 0.72, 0.8, zc + 0.005, zc + 0.08, M.roSteel);
    colRect(0.45, zc, 0.27, 0.2, 0, 'wc');
    roBox(0.48, 0.5, 0.6, 0.7, zi, zi + 0.08, M.roChrome); roLeg(SB, M.roChrome, [0.49, 0.65, zi + 0.075], [0.63, 0.65, zi + 0.075], 0.008, 0.008, 8); roLeg(SB, M.roTowel, [0.5, 0.65, zi + 0.075], [0.61, 0.65, zi + 0.075], 0.055, 0.055, 18); }
  // toiletries tray on the shelf, the LED mirror above the basin, the towel shelf over the WC
  roBox(0.03, 0.17, sh + 0.035, sh + 0.045, 4.18, 4.42, M.roTray); for (const [z, h, m] of [[4.22, 0.13, M.roAmber], [4.28, 0.11, M.roAmber], [4.34, 0.13, M.roPorc], [4.39, 0.08, M.roGreen]]) roCyl(0.1, z, sh + 0.045, sh + 0.045 + h, 0.02, 0.02, m, 12);
  { const z0 = 4.6, z1 = 5.16, y0 = 1.12, y1 = 1.88; roBox(0, 0.025, y0, y1, z0, z1, M.roSteel); kitWallRect(SB, kitWall('x', 0.025, 1), z0 + 0.005, z1 - 0.005, y0 + 0.005, y1 - 0.005, M.roMirrorB, 0.001);
    for (const y of [y0 + 0.06, y1 - 0.06]) kitWallRect(SB, kitWall('x', 0.025, 1), z0 + 0.06, z1 - 0.06, y - 0.012, y + 0.012, M.roLed, 0.003); }
  { const z0 = 4.13, z1 = 4.58, y = 1.78;
    for (let k = 0; k < 5; k++) { const x = 0.05 + k * 0.045; roLeg(SB, M.roChrome, [x, y, z0], [x, y, z1], 0.006, 0.006, 8); } for (const z of [z0, z1]) roLeg(SB, M.roChrome, [0, y, z], [0.24, y, z], 0.008, 0.008, 8);
    roLeg(SB, M.roChrome, [0.2, y - 0.25, z0], [0.2, y - 0.25, z1], 0.008, 0.008, 8); for (const z of [z0, z1]) roLeg(SB, M.roChrome, [0, y - 0.25, z], [0.2, y - 0.25, z], 0.008, 0.008, 8);
    SB.add(roRB(0.21, 0.07, 0.4, 0.02), M.roTowel, mtx(0.12, y + 0.042, (z0 + z1) / 2)); SB.add(roRB(0.21, 0.06, 0.38, 0.02), M.roTowel, mtx(0.12, y + 0.105, (z0 + z1) / 2 + 0.01));
    SB.add(roRB(0.06, 0.34, 0.3, 0.02), M.roTowel, mtx(0.2, y - 0.4, (z0 + z1) / 2)); }
  // the walk-in shower: low tray, fixed glass panel, thermostatic bar, riser rail with handset, rain head
  { const z0 = bz1, z1 = B.z1; roBox(0.01, x1 - 0.01, 0, 0.035, z0 + 0.01, z1 - 0.01, M.roPorc); roBox(0.8, 1.1, 0.035, 0.037, z1 - 0.12, z1 - 0.06, M.roSteel);
    kitWallRect(SB, kitWall('z', z0, 1), 0.015, 1.05, 0.04, 2.0, M.roScreenG, 0.012); roBox(0.0, 0.015, 0.035, 2.0, z0, z0 + 0.03, M.roChrome); roBox(1.04, 1.06, 0.035, 2.0, z0 + 0.004, z0 + 0.02, M.roChrome);
    roLeg(SB, M.roChrome, [1.05, 1.95, z0 + 0.012], [1.05, 1.95, z1], 0.01, 0.01, 8); colRect(0.53, z0 + 0.015, 0.53, 0.03, 0, 'glass');
    const zc = 5.72; roLeg(SB, M.roChrome, [0.05, 1.05, zc - 0.2], [0.05, 1.05, zc + 0.2], 0.035, 0.035, 20); for (const z of [zc - 0.2, zc + 0.2]) roCyl(0.05, z, 1.03, 1.07, 0.04, 0.04, M.roChrome, 16);
    roLeg(SB, M.roChrome, [0.05, 1.05, zc - 0.12], [0.05, 2.12, zc - 0.12], 0.012, 0.012, 10); roLeg(SB, M.roChrome, [0.0, 2.12, zc - 0.12], [0.32, 2.12, zc - 0.12], 0.011, 0.011, 10);
    roCyl(0.36, zc - 0.12, 2.1, 2.12, 0.13, 0.13, M.roChrome, 32); roCyl(0.36, zc - 0.12, 2.096, 2.1, 0.12, 0.12, M.roSteel, 32);
    roLeg(SB, M.roChrome, [0.04, 1.15, zc + 0.12], [0.04, 1.95, zc + 0.12], 0.011, 0.011, 10); roCyl(0.06, zc + 0.12, 1.5, 1.56, 0.022, 0.022, M.roChrome, 12);
    roLeg(SB, M.roChrome, [0.07, 1.48, zc + 0.12], [0.16, 1.7, zc + 0.12], 0.016, 0.024, 12); roCyl(0.17, zc + 0.12, 1.69, 1.73, 0.04, 0.04, M.roChrome, 16);
    { const c = new THREE.CatmullRomCurve3([[0.07, 1.47], [0.12, 1.2], [0.16, 0.95], [0.1, 0.9], [0.06, 1.0]].map(p => new THREE.Vector3(p[0], p[1], zc + 0.12 + (p[1] < 1 ? 0.03 : 0)))), g = new THREE.TubeGeometry(c, 30, 0.008, 6, false); SB.add(g, M.roChrome, null); }
    roBox(0.0, 0.1, 1.3, 1.32, zc + 0.3, zc + 0.5, M.roChrome); for (const [z, h, m] of [[zc + 0.35, 0.16, M.roPorc], [zc + 0.44, 0.14, M.roAmber]]) roCyl(0.05, z, 1.32, 1.32 + h, 0.025, 0.025, m, 12); }
  // the door, open against the front wall
  { const P = kitP(SB, x1 - 0.01, 0, B.d0 + 0.02, 0.06); P(boxG(0.73, 2.02, 0.04), M.roDoor, -0.365, 1.01, -0.02); P(boxG(0.13, 0.018, 0.018), M.roSteel, -0.66, 1.02, 0.03); P(boxG(0.13, 0.018, 0.018), M.roSteel, -0.66, 1.02, -0.07); }
}
