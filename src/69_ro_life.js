// ===================== 69 EXETER ROUGEMONT: QUEEN STREET AND EXETER CENTRAL, A NOVEMBER AFTERNOON'S LIGHT, TRAFFIC, SOUND, VIEWPOINTS AND THE PLACE =====================
// Outside, -Z is east-north-east (bearing 65). Queen Street runs along x, 8.2 m below the floor: our pavement z -0.52..-3.4, the road to -13, the far
// pavement to -16. Opposite stands the 1930s station: a two-storey crescent of shops in red brick and Portland stone (centre of its arc at (2, 15.9),
// radius 40, so its middle sits 24 m from the window) with a projecting entrance in the middle and the bigger station building behind. To the left
// (north-north-west) Queen Street's terraces run on; to the right (south-south-east) are Rougemont Gardens with their railings and bare trees.
// A zebra crossing with Belisha beacons sits right under the window. In late November the sun is behind the hotel all afternoon, so the street is in
// our building's shadow; it sets about 16:15 and the street lamps come on soon after.
const ROX = { movers: [], spotMat: null, litMat: null, shop: null, entr: null, lant: null, bel: null, head: null, tail: null, auto: true, t: 0 };
const RC = { cx: 2, cz: 15.9, R: 40, pa: -Math.asin(22 / 40), pb: Math.asin(22 / 40) };
function roRng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
// ---------- outdoor canvases ----------
function roCanvasO() {
  const cv = kitCv, rep = t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  // shopfronts along the crescent and the terraces: four units per 16.8 m, painted fascias with gilt names, and a matching glow map for dusk
  { const W = 2048, Hh = 512, [c, g] = cv(W, Hh), [c2, g2] = cv(W, Hh), r = roRng(12), uw = W / 4, names = ['CAFÉ', 'NEWS & BOOKS', 'FLORIST', 'PHARMACY', 'BAKERY', 'TRAVEL', 'TICKETS', 'DELI'];
    const fas = ['#1f3d34', '#2b2f4a', '#5a1f24', '#2a2a2a', '#3c4a2c', '#1d3550'];
    g.fillStyle = '#d6cfbf'; g.fillRect(0, 0, W, Hh); g2.fillStyle = '#000'; g2.fillRect(0, 0, W, Hh);
    g.fillStyle = '#c9c1b0'; g.fillRect(0, 0, W, 34); g.fillStyle = 'rgba(80,70,60,0.25)'; g.fillRect(0, 32, W, 3);
    for (let k = 0; k < 4; k++) { const x0 = k * uw + 30, w = uw - 60, fc = fas[Math.floor(r() * fas.length)], nm = names[(k * 3 + 1) % names.length];
      g.fillStyle = fc; g.fillRect(x0, 54, w, 72); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x0, 54, w, 6); g.fillStyle = '#d9b46a'; g.font = 'bold 44px Georgia, serif'; g.textAlign = 'center'; g.fillText(nm, x0 + w / 2, 106);
      g.fillStyle = '#20211f'; g.fillRect(x0, 140, w, 300); const gr = g.createLinearGradient(0, 150, 0, 430); gr.addColorStop(0, '#4b4d4c'); gr.addColorStop(1, '#232422'); g.fillStyle = gr; g.fillRect(x0 + 10, 150, w - 20, 280);
      g.fillStyle = 'rgba(210,190,150,0.22)'; for (let i = 0; i < 5; i++) g.fillRect(x0 + 30 + r() * (w - 100), 260 + r() * 120, 30 + r() * 60, 10 + r() * 40);
      if (artHas('shops')) artPane(g, 'shops', ['florist', 'books', 'bakery', 'antiques'][k], x0 + 10, 150, w - 20, 280, 0.6);
      g.fillStyle = '#1a1b1a'; for (let m = 1; m < 4; m++) g.fillRect(x0 + 10 + m * (w - 20) / 4 - 4, 150, 8, 280); g.fillRect(x0 + 10, 210, w - 20, 7);
      const dx = x0 + w - 130; g.fillStyle = fc; g.fillRect(dx, 160, 100, 290); g.fillStyle = 'rgba(30,30,30,0.8)'; g.fillRect(dx + 14, 176, 72, 150); g.fillStyle = '#c8a860'; g.fillRect(dx + 80, 330, 6, 26);
      g.fillStyle = '#8c8578'; g.fillRect(x0, 440, w, 72);
      const lg = g2.createLinearGradient(0, 150, 0, 430); lg.addColorStop(0, '#ffd59a'); lg.addColorStop(1, '#e8a556'); g2.fillStyle = lg; g2.globalAlpha = 0.65 + r() * 0.35; g2.fillRect(x0 + 10, 150, w - 130, 280); g2.fillRect(dx + 14, 176, 72, 150); g2.globalAlpha = 1; if (artHas('shops')) { artPane(g2, 'shops', ['florist', 'books', 'bakery', 'antiques'][k], x0 + 10, 150, w - 20, 280, 1.5); g2.fillStyle = '#000'; g2.fillRect(dx, 160, 14, 270); g2.fillRect(dx + 86, 160, 14, 270); g2.fillRect(dx, 326, 100, 110); }
      g2.fillStyle = '#000'; for (let m = 1; m < 4; m++) g2.fillRect(x0 + 10 + m * (w - 20) / 4 - 4, 150, 8, 280); g2.fillRect(x0 + 10, 210, w - 20, 7); g2.fillStyle = 'rgba(255,214,150,0.35)'; g2.fillRect(x0, 54, w, 72);
      g.fillStyle = '#cfc7b6'; g.fillRect(k * uw, 0, 30, Hh); g.fillRect((k + 1) * uw - 30, 0, 30, Hh); }
    TEX.roShop = rep(canvasTex(c)); TEX.roShopG = rep(canvasTex(c2)); }
  // the station entrance: three tall glazed openings in a stone surround, lit concourse behind
  { const W = 1024, Hh = 512, [c, g] = cv(W, Hh), [c2, g2] = cv(W, Hh); g.fillStyle = '#d8d1c2'; g.fillRect(0, 0, W, Hh); g2.fillStyle = '#000'; g2.fillRect(0, 0, W, Hh);
    for (let k = 0; k < 3; k++) { const x0 = 70 + k * 300, w = 230; g.fillStyle = '#c7bfae'; g.fillRect(x0 - 16, 46, w + 32, Hh - 46); g.fillStyle = '#1d1e1d'; g.fillRect(x0, 62, w, Hh - 62);
      const gr = g.createLinearGradient(0, 70, 0, Hh); gr.addColorStop(0, '#585a56'); gr.addColorStop(1, '#2a2b29'); g.fillStyle = gr; g.fillRect(x0 + 8, 70, w - 16, Hh - 70);
      g.fillStyle = '#151615'; g.fillRect(x0 + w / 2 - 4, 200, 8, Hh - 200); g.fillRect(x0 + 8, 196, w - 16, 8); for (let m = 1; m < 3; m++) g.fillRect(x0 + 8 + m * (w - 16) / 3 - 3, 70, 6, 126);
      g.fillStyle = '#b9b2a2'; g.fillRect(x0 + 30, 260, 16, 8); g.fillRect(x0 + w - 46, 260, 16, 8);
      const lg = g2.createLinearGradient(0, 70, 0, Hh); lg.addColorStop(0, '#fff2d8'); lg.addColorStop(1, '#f2c27c'); g2.fillStyle = lg; g2.fillRect(x0 + 8, 70, w - 16, Hh - 70); g2.fillStyle = '#000'; g2.fillRect(x0 + w / 2 - 4, 200, 8, Hh - 200); g2.fillRect(x0 + 8, 196, w - 16, 8); }
    g.fillStyle = '#26402f'; g.fillRect(400, 8, 224, 30); g.fillStyle = '#efe9da'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('WAY IN', 512, 31);
    TEX.roEntr = canvasTex(c); TEX.roEntrG = canvasTex(c2); }
  // EXETER CENTRAL on the entrance's stone frieze
  { const [c, g] = cv(1024, 128); g.fillStyle = '#d6cfbf'; g.fillRect(0, 0, 1024, 128); g.fillStyle = 'rgba(90,80,64,0.25)'; g.fillRect(0, 0, 1024, 6); g.fillRect(0, 122, 1024, 6);
    g.fillStyle = '#2f3532'; g.font = '600 74px Georgia, serif'; g.textAlign = 'center'; g.fillText('EXETER   CENTRAL', 512, 92); TEX.roSign = canvasTex(c); }
  // a stucco terrace front (cream, sashes with stone sills), one storey of 3.6 m by 6.4 m
  { const W = 512, Hh = 288, [c, g] = cv(W, Hh), r = roRng(5); g.fillStyle = '#e3dccb'; g.fillRect(0, 0, W, Hh); for (let i = 0; i < 200; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,250,240,0.06)' : 'rgba(90,80,60,0.05)'; g.fillRect(r() * W, r() * Hh, 20 + r() * 80, 10 + r() * 50); }
    g.fillStyle = 'rgba(255,255,250,0.6)'; g.fillRect(0, Hh - 10, W, 10); g.fillStyle = 'rgba(80,70,60,0.2)'; g.fillRect(0, Hh - 11, W, 2);
    for (let k = 0; k < 2; k++) { const cx = 128 + k * 256, w = 84, top = 50, bot = 236; g.fillStyle = '#cfc6b2'; g.fillRect(cx - w / 2 - 10, top - 12, w + 20, bot - top + 24);
      const gr = g.createLinearGradient(0, top, 0, bot); gr.addColorStop(0, '#7f8b92'); gr.addColorStop(1, '#2c3337'); g.fillStyle = gr; g.fillRect(cx - w / 2, top, w, bot - top);
      g.fillStyle = '#f2efe6'; g.fillRect(cx - w / 2, top, w, 6); g.fillRect(cx - w / 2, bot - 6, w, 6); g.fillRect(cx - w / 2, top, 6, bot - top); g.fillRect(cx + w / 2 - 6, top, 6, bot - top); g.fillRect(cx - w / 2, (top + bot) / 2 - 4, w, 8); g.fillRect(cx - 3, top, 6, bot - top);
      if (r() < 0.4) { g.fillStyle = 'rgba(236,230,214,0.7)'; g.fillRect(cx - w / 2 + 6, top + 6, w - 12, (bot - top) * 0.35); } g.fillStyle = '#d8d0bf'; g.fillRect(cx - w / 2 - 14, bot, w + 28, 10); }
    TEX.roStucco = rep(canvasTex(c)); }
  // lit windows for the station's upper floor (four tiles of three windows) and the terraces
  { const W = 1024, Hh = 256, [c, g] = cv(W, Hh), r = roRng(31); g.fillStyle = '#000'; g.fillRect(0, 0, W, Hh);
    for (let t = 0; t < 4; t++) for (const fx of [0.17, 0.5, 0.835]) { if (r() > 0.45) continue; const x = (t + fx) * 256, warm = r() < 0.8, gr = g.createLinearGradient(0, 70, 0, 190); gr.addColorStop(0, warm ? '#ffdca2' : '#d4e2ff'); gr.addColorStop(1, warm ? '#e8a456' : '#93a8d4');
      g.globalAlpha = 0.5 + r() * 0.5; g.fillStyle = gr; g.fillRect(x - 26, 72, 52, 116); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(x - 2, 72, 4, 116); g.fillRect(x - 26, 128, 52, 4); }
    TEX.roLit = rep(canvasTex(c)); }
  // road, paving slabs, a lamp's pool of light, the beacon pole's stripes
  { const [c, g] = cv(256, 256), r = roRng(3); g.fillStyle = '#4a4a48'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = r(); g.fillStyle = v < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)'; g.fillRect(r() * 256, r() * 256, 2, 2); } TEX.roRoad = rep(canvasTex(c)); }
  { const [c, g] = cv(256, 256), r = roRng(4); g.fillStyle = '#b2aea6'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = 0.92 + r() * 0.12; g.fillStyle = `rgba(${178 * v | 0},${174 * v | 0},${166 * v | 0},1)`; g.fillRect(x * 64 + 1, y * 64 + 1, 62, 62); }
    for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(60,55,50,0.06)'; g.fillRect(r() * 256, r() * 256, 2, 2); } TEX.roPave = rep(canvasTex(c)); }
  { const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,200,130,1)'); gr.addColorStop(0.5, 'rgba(255,190,120,0.35)'); gr.addColorStop(1, 'rgba(255,180,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); TEX.roPool = canvasTex(c); }
  { const [c, g] = cv(128, 16); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#111' : '#f2f2ee'; g.fillRect(i * 16, 0, 16, 16); } TEX.roBelP = rep(canvasTex(c)); }
}
function roMatsO() {
  const nw = { noWet: true }, O = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.92 : r, metalness: 0, tile: 1, envMapIntensity: 0.05 }, x || {}), nw);
  O('roFacO', 0xe2dac8); O('roRoofO', 0x4b4f56, 0.75); O('roStoneO', 0xd6cfbf); O('roBrickO', 0x8f5544); O('roRedSt', 0x8a4b3d); O('roLawn', 0x5e6b45, 1); O('roBarkO', 0x4e463f, 0.95);
  O('roHolm', 0x2f3a2d, 0.95); O('roLeafY', 0xa98236, 0.9); O('roIron', 0x15171a, 0.5); O('roKerb', 0x9e9a92); O('roYL', 0xe3b623, 0.7); O('roWL', 0xe9e7e0, 0.7); O('roHill', 0x56604f, 1); O('roHillF', 0x6d7468, 1);
  O('roGlassO', 0x13171c, 0.12, { envMapIntensity: 0.4 }); O('roTyre', 0x18191a, 0.85); O('roChim', 0x8a5a48); O('roPot', 0xa0603e); O('roRoofF', 0x3e4148, 0.8);
  for (const [k, c] of [['Wh', 0xe8e8e6], ['Bk', 0x1b1d20], ['Sv', 0xa9adb1], ['Rd', 0x8a1f22], ['Bl', 0x223a5c], ['Gr', 0x2f4a3a], ['Bus', 0x24543f]]) O('roCar' + k, c, 0.35, { envMapIntensity: 0.25 });
  stdMat('roFac', { map: TEX.roFacT ? TEX.roFacT.map : null, normalMap: TEX.roFacT ? TEX.roFacT.normal : null, color: col(TEX.roFacT ? 0xffffff : 0xa0584a), roughness: 0.9, tile: 1, envMapIntensity: 0.05 }, nw);
  ROX.shop = stdMat('roShop', { map: TEX.roShop, emissive: col(0xffffff), emissiveMap: TEX.roShopG, emissiveIntensity: 0, roughness: 0.6, tile: 1, envMapIntensity: 0.1 }, nw);
  ROX.entr = stdMat('roEntr', { map: TEX.roEntr, emissive: col(0xffffff), emissiveMap: TEX.roEntrG, emissiveIntensity: 0, roughness: 0.6, tile: 1, envMapIntensity: 0.1 }, nw);
  stdMat('roSignO', { map: TEX.roSign, roughness: 0.85, tile: 1, envMapIntensity: 0.05 }, nw); stdMat('roStucco', { map: TEX.roStucco, roughness: 0.9, tile: 1, envMapIntensity: 0.05 }, nw);
  stdMat('roRoad', { map: TEX.roRoad, roughness: 0.9, tile: 1, envMapIntensity: 0.05, cast: false }, nw); stdMat('roPave', { map: TEX.roPave, roughness: 0.92, tile: 1, envMapIntensity: 0.05, cast: false }, nw);
  stdMat('roBelP', { map: TEX.roBelP, roughness: 0.5, tile: 2.4, envMapIntensity: 0.1 }, nw);
  ROX.lant = O('roLant', 0xfff2d8, 0.3, { emissive: col(0xffcf8c), emissiveIntensity: 0, cast: false }); ROX.bel = O('roBel', 0xf0a020, 0.3, { emissive: col(0xffa21a), emissiveIntensity: 0.2, cast: false });
  ROX.head = O('roHeadL', 0xf4f2ec, 0.2, { emissive: col(0xfff6e0), emissiveIntensity: 0, cast: false }); ROX.tail = O('roTailL', 0x8a1010, 0.3, { emissive: col(0xff2010), emissiveIntensity: 0, cast: false });
  // at night the lamps and shop windows light the street: each outdoor surface gets a faint emissive copy of its own colour (set in roEnvPost)
  ROX.glow = []; for (const n of ['roFac', 'roStoneO', 'roStucco', 'roPave', 'roRoad', 'roBrickO', 'roKerb', 'roLawn', 'roRoofO', 'roRedSt', 'roEndL', 'roEndR']) { const m = MATS[n]; if (!m) continue; m.emissive = new THREE.Color(1, 0.86, 0.66); if (m.map) m.emissiveMap = m.map; else m.emissive.multiply(m.color); m.emissiveIntensity = 0; m.needsUpdate = true; ROX.glow.push(m); }
  ROX.spotMat = new THREE.MeshBasicMaterial({ map: TEX.roPool, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
  ROX.litMat = new THREE.MeshBasicMaterial({ map: TEX.roLit, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
}
// ---------- geometry helpers ----------
// a strip between two polylines A and B (arrays of [x,y,z]) with UVs; faces the side from which A runs left to right with B above (or behind) it
function roStripG(A, B, uvA, uvB) { const n = A.length, pos = new Float32Array(n * 6), uv = new Float32Array(n * 4), idx = [];
  for (let i = 0; i < n; i++) { pos.set(A[i], i * 6); pos.set(B[i], i * 6 + 3); uv.set(uvA[i], i * 4); uv.set(uvB[i], i * 4 + 2); }
  for (let i = 0; i < n - 1; i++) { const a0 = i * 2, a1 = i * 2 + 2, b0 = i * 2 + 1, b1 = i * 2 + 3; idx.push(a0, a1, b1, a0, b1, b0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
// a flat front facing +z from x0 to x1 at z, y0..y1, textured in metres (tile tw x th, offsets so storeys line up)
function roFront(OB, x0, x1, z, y0, y1, mat, tw, th, uo, vo) { OB.add(roStripG([[x0, y0, z], [x1, y0, z]], [[x0, y1, z], [x1, y1, z]], [[(uo || 0) / tw, (vo || 0) / th], [((uo || 0) + x1 - x0) / tw, (vo || 0) / th]], [[(uo || 0) / tw, ((vo || 0) + y1 - y0) / th], [((uo || 0) + x1 - x0) / tw, ((vo || 0) + y1 - y0) / th]]), mat, null); }
function roFlat(OB, x0, x1, z0, z1, y, mat, tw, td) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, ((x0 + x1) / 2 + p.getX(i)) / tw, -((z0 + z1) / 2 + p.getZ(i)) / (td || tw)); OB.add(g, mat, mtx((x0 + x1) / 2, y, (z0 + z1) / 2)); }
const roArc = (phi, dr) => [RC.cx + (RC.R + (dr || 0)) * Math.sin(phi), RC.cz - (RC.R + (dr || 0)) * Math.cos(phi)];
// a bare tree: trunk and three orders of branches, with a few late leaves on some
function roTree(OB, x, y, z, h, seed, leaves) { const r = roRng(seed), M = MATS;
  const br = (p, dir, len, rad, lev) => { const e = [p[0] + dir[0] * len, p[1] + dir[1] * len, p[2] + dir[2] * len]; roLeg(OB, M.roBarkO, p, e, rad, rad * 0.62, lev < 2 ? 7 : 5);
    if (lev >= 3) { if (leaves && r() < 0.5) OB.add(ellG(0.5 + r() * 0.4, 0.35 + r() * 0.2, 0.5 + r() * 0.4, 7, 5), M.roLeafY, mtx(e[0], e[1], e[2])); return; }
    const n = lev === 0 ? 4 : lev === 1 ? 3 : 2; for (let k = 0; k < n; k++) { const a = r() * TAU, up = 0.45 + r() * 0.45, d = [Math.cos(a) * (1 - up) + dir[0] * 0.4, up + dir[1] * 0.3, Math.sin(a) * (1 - up) + dir[2] * 0.4], l = Math.hypot(...d);
      br(lev === 0 ? [p[0] + dir[0] * len * (0.55 + 0.4 * k / n), p[1] + dir[1] * len * (0.55 + 0.4 * k / n), p[2]] : e, d.map(v => v / l), len * (0.55 + r() * 0.15), rad * 0.55, lev + 1); } };
  br([x, y, z], [0, 1, 0], h * 0.45, 0.06 * h / 3 + 0.12, 0); }
function roHolmOak(OB, x, y, z, s, seed) { const r = roRng(seed); roLeg(OB, MATS.roBarkO, [x, y, z], [x, y + s * 0.4, z], 0.25 * s / 6, 0.18 * s / 6, 7);
  for (let k = 0; k < 9; k++) { const a = r() * TAU, d = r() * s * 0.32; OB.add(ellG(s * (0.25 + r() * 0.12), s * (0.2 + r() * 0.1), s * (0.25 + r() * 0.12), 9, 7), MATS.roHolm, mtx(x + Math.cos(a) * d, y + s * (0.5 + r() * 0.35), z + Math.sin(a) * d)); } }
function roLampPost(OB, x, y, z) { const M = MATS;
  OB.add(latheG([[0, 0], [0.16, 0], [0.16, 0.3], [0.11, 0.42], [0.085, 0.9], [0.065, 4.6], [0.09, 4.7], [0.06, 4.8], [0, 4.8]], 12), M.roIron, mtx(x, y, z));
  OB.add(boxG(0.32, 0.46, 0.32), M.roLant, mtx(x, y + 5.08, z)); OB.add(cylG(0.02, 0.24, 0.18, 4), M.roIron, mtx(x, y + 5.4, z, 0, PI / 4, 0)); OB.add(boxG(0.38, 0.04, 0.38), M.roIron, mtx(x, y + 4.83, z));
  for (const [dx, dz] of [[-0.16, -0.16], [0.16, -0.16], [-0.16, 0.16], [0.16, 0.16]]) OB.add(boxG(0.02, 0.48, 0.02), M.roIron, mtx(x + dx, y + 5.08, z + dz));
  halo(x, y + 5.08, z, 2.2, [1, 0.78, 0.5], 2); const s = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), ROX.spotMat); s.rotation.x = -PI / 2; s.position.set(x, y + 0.02, z); s.renderOrder = 1; ROX.spots.push(s); }
function roCar(OB, x, y, z, ry, colK, taxi) { const M = MATS, P = kitP(OB, x, y, z, ry), body = M['roCar' + colK];
  P(roRB(4.3, 0.62, 1.78, 0.14, 2), body, 0, 0.56, 0); P(roRB(2.35, 0.52, 1.6, 0.16, 2), M.roGlassO, -0.25, 1.08, 0); P(roRB(1.9, 0.06, 1.48, 0.03, 1), body, -0.3, 1.36, 0);
  for (const [lx, lz] of [[1.35, 0.8], [1.35, -0.8], [-1.35, 0.8], [-1.35, -0.8]]) { P(cylG(0.33, 0.33, 0.22, 16), M.roTyre, lx, 0.33, lz, PI / 2); P(cylG(0.2, 0.2, 0.225, 12), M.roSteel, lx, 0.33, lz, PI / 2); }
  for (const lz of [0.6, -0.6]) { P(boxG(0.05, 0.12, 0.34), M.roHeadL, 2.15, 0.66, lz); P(boxG(0.05, 0.1, 0.36), M.roTailL, -2.15, 0.7, lz); }
  if (taxi) P(boxG(0.5, 0.14, 0.18), M.roYellow, -0.3, 1.46, 0); }
// ---------- Queen Street, built once and merged per material ----------
function roOutside() {
  const M = MATS, FE = RO.FE, yS = -FE, OB = new Builder(), kerb = 0.12, yP = yS + kerb, zN = -3.4, zF = -13.0, zFP = -16.0;
  ROX.spots = [];
  // our building: the façade round the room, the roof over it (it puts the street in shade on winter afternoons)
  roBox(-60, -0.2, yS, 7.2, -RO.WT, 0, M.roFacO, OB); roBox(3.6, 70, yS, 7.2, -RO.WT, 0, M.roFacO, OB); roBox(-0.2, 3.6, yS, -0.3, -RO.WT, 0, M.roFacO, OB); roBox(-0.2, 3.6, 3.25, 7.2, -RO.WT, 0, M.roFacO, OB);
  roBox(-60, 70, 7.2, 7.5, -0.7, 14, M.roRoofF, OB); roBox(-60, 70, 6.4, 7.9, -0.78, -RO.WT, M.roStoneO, OB); roBox(-60, 70, -0.42, -0.3, -0.62, -RO.WT, M.roStoneO, OB);
  for (const wx of [-5.6, -1.9, 5.4, 9.1]) { roBox(wx - 0.62, wx + 0.62, 0.62, 0.74, -0.66, -0.52, M.roStoneO, OB); roBox(wx - 0.575, wx + 0.575, 0.74, 2.62, -0.36, -0.34, M.roGlassO, OB); }
  // ground, road, pavements, kerbs
  { const g = new THREE.PlaneGeometry(3000, 3000); g.rotateX(-PI / 2); OB.add(g, M.roHillF, mtx(0, yS - 0.05, -400)); }
  roFlat(OB, -400, 400, zF, zN, yS, M.roRoad, 4); roFlat(OB, -400, 400, zN, -RO.WT, yP, M.roPave, 2.4); roFlat(OB, -400, 400, zFP, zF, yP, M.roPave, 2.4);
  for (const zz of [zN, zF]) roBox(-400, 400, yS, yP, zz - 0.1, zz + 0.1, M.roKerb, OB);
  // the forecourt in front of the crescent, granite setts
  { const A = [], B = [], ua = [], ub = []; for (let i = 0; i <= 24; i++) { const phi = RC.pa + (RC.pb - RC.pa) * i / 24, [x, z] = roArc(phi, -0.02); A.push([x, yP + 0.003, zFP]); B.push([x, yP + 0.003, z]); ua.push([x / 1.2, -zFP / 1.2]); ub.push([x / 1.2, -z / 1.2]); }
    OB.add(roStripG(A, B, ua, ub), M.roPave, null); }
  // road markings: double yellows, the centre line, the zebra and its zig-zags
  for (const zz of [zN - 0.2, zF + 0.2]) for (const s of [-1, 1]) for (const [a, b] of [[-200, -12.5], [16.5, 200]]) roBox(a, b, yS + 0.004, yS + 0.007, zz + s * 0.08 - 0.025, zz + s * 0.08 + 0.025, M.roYL, OB);
  for (let x = -200; x < 200; x += 9) if (x + 4 < -12.5 || x > 16.5) roBox(x, x + 4, yS + 0.004, yS + 0.007, (zN + zF) / 2 - 0.05, (zN + zF) / 2 + 0.05, M.roWL, OB);
  for (let z = zN - 0.3; z > zF + 0.3; z -= 1.0) roBox(0.6, 3.6, yS + 0.004, yS + 0.008, z - 0.5, z, M.roWL, OB);
  for (const zz of [zN - 0.35, zF + 0.35, (zN + zF) / 2]) for (const [a, b] of [[-12.5, 0.2], [4.0, 16.5]]) { const n = Math.round((b - a) / 1.0); for (let k = 0; k < n; k++) { const x0 = a + k * (b - a) / n, x1 = x0 + (b - a) / n, dz = (k % 2 ? 1 : -1) * 0.18; const q = beamM(x0, yS + 0.006, zz - dz, x1, yS + 0.006, zz + dz); OB.add(boxG(q.L, 0.004, 0.1), M.roWL, q.m); } }
  // Belisha beacons at the crossing (the globes blink; see roUpdate)
  ROX.belG = [];
  for (const [bx, bz] of [[0.25, zN + 0.45], [0.25, zF - 0.45]]) { const pole = cylG(0.06, 0.06, 2.6, 10); OB.add(pole, M.roBelP, mtx(bx, yP + 1.3, bz)); ROX.belG.push([bx, yP + 2.85, bz]); }
  // the station: a two-storey crescent (shops, then brick and stone), its parapet and slate roof, the entrance block and the station building behind
  { const N = 28, A = (dr, y) => { const o = []; for (let i = 0; i <= N; i++) { const [x, z] = roArc(RC.pa + (RC.pb - RC.pa) * i / N, dr); o.push([x, y, z]); } return o; }, S = i => RC.R * (RC.pb - RC.pa) * i / N;
    const band = (y0, y1, dr, mat, tw, th) => OB.add(roStripG(A(dr, y0), A(dr, y1), A(0, 0).map((p, i) => [S(i) / tw, 0]), A(0, 0).map((p, i) => [S(i) / tw, (y1 - y0) / th])), mat, null);
    band(yP, yS + 4.2, 0, ROX.shop, 16.8, 4.08); band(yS + 4.2, yS + 8.4, 0, M.roFac, 4.2, 4.2); band(yS + 8.4, yS + 9.15, 0, M.roStoneO, 4, 4); band(yS + 9.15, yS + 9.27, -0.12, M.roStoneO, 4, 4);
    OB.add(roStripG(A(-0.12, yS + 9.27), A(0.3, yS + 9.27), A(0, 0).map(() => [0, 0]), A(0, 0).map(() => [0, 1])), M.roStoneO, null); OB.add(roStripG(A(-0.12, yS + 9.15), A(-0.12, yS + 9.27), A(0, 0).map(() => [0, 0]), A(0, 0).map(() => [0, 1])), M.roStoneO, null);
    OB.add(roStripG(A(0.3, yS + 9.27), A(7, yS + 11.6), A(0, 0).map((p, i) => [S(i) / 4, 0]), A(0, 0).map((p, i) => [S(i) / 4, 1])), M.roRoofO, null);
    for (const phi of [RC.pa, RC.pb]) { const [xa, za] = roArc(phi, 0), [xb, zb] = roArc(phi, 7); const g = roStripG([[xa, yS, za], [xb, yS, zb]], [[xa, yS + 9.27, za], [xb, yS + 11.6, zb]], [[0, 0], [1, 0]], [[0, 1], [1, 1]]); OB.add(g, stdMat('roEnd' + (phi > 0 ? 'R' : 'L'), { color: col(0x8f5544), roughness: 0.92, side: THREE.DoubleSide, tile: 1, envMapIntensity: 0.05 }, { noWet: true }), null); }
    for (let i = 2; i < N; i += 5) { const [x, z] = roArc(RC.pa + (RC.pb - RC.pa) * i / N, 3.5); roBox(x - 0.4, x + 0.4, yS + 10.2, yS + 12.4, z - 0.35, z + 0.35, M.roChim, OB); for (const dx of [-0.2, 0.2]) roCyl(x + dx, z, yS + 12.4, yS + 12.75, 0.09, 0.11, M.roPot, 8); }
    // upper windows that light at dusk, just in front of the brick
    { const g = roStripG(A(-0.03, yS + 4.2), A(-0.03, yS + 8.4), A(0, 0).map((p, i) => [S(i) / 16.8, 0]), A(0, 0).map((p, i) => [S(i) / 16.8, 1])); const m = new THREE.Mesh(g, ROX.litMat); m.renderOrder = 1; ROX.lits = [m]; } }
  { const x0 = -2.5, x1 = 6.5, zf = -23.1, zb = -27.5, w = x1 - x0;   // the entrance block
    roBox(x0, x1, yS, yS + 10.4, zb, zf, M.roStoneO, OB); roFront(OB, x0, x1, zf + 0.01, yP, yS + 4.2, ROX.entr, w, 4.08); roFront(OB, x0, x1, zf + 0.01, yS + 4.2, yS + 8.4, M.roFac, 4.2, 4.2, 0.3);
    OB.add(planeUV(8.0, 1.0, [0, 0, 1, 1]), M.roSignO, mtx((x0 + x1) / 2, yS + 9.0, zf + 0.02)); roBox(x0 - 0.15, x1 + 0.15, yS + 10.25, yS + 10.55, zf - 0.15, zf + 0.15, M.roStoneO, OB); roBox(x0, x1, yS + 4.12, yS + 4.3, zf, zf + 0.12, M.roStoneO, OB);
    const lw = new THREE.Mesh(planeUV(w, 4.2, [0.3 / 16.8, 0, (0.3 + w) / 16.8, 1]), ROX.litMat); lw.position.set((x0 + x1) / 2, yS + 6.3, zf + 0.03); lw.renderOrder = 1; ROX.lits.push(lw); }
  // the forecourt: bollards along the kerb, two benches, stone planters with clipped holm oaks, a cycle rack
  { for (let x = -18; x <= 22; x += 2.2) if (Math.abs(x - 2) > 2.2 && (x < 7 || x > 21)) { OB.add(cylG(0.09, 0.1, 0.95, 12), M.roIron, mtx(x, yP + 0.475, zFP - 0.45)); OB.add(cylG(0.1, 0.1, 0.04, 12), M.roYellow, mtx(x, yP + 0.82, zFP - 0.45)); }
    for (const bx of [-11, 0.2]) { const P = kitP(OB, bx, yP, -20.6 + (bx < 0 ? 1.4 : -1.0), 0); for (let k = 0; k < 4; k++) P(boxG(1.8, 0.035, 0.09), M.roOak, 0, 0.45, -0.17 + k * 0.11); for (let k = 0; k < 3; k++) P(boxG(1.8, 0.09, 0.035), M.roOak, 0, 0.58 + k * 0.11, -0.25, -0.15);
      for (const s of [-0.8, 0.8]) { P(boxG(0.06, 0.45, 0.06), M.roIron, s, 0.225, 0.12); P(boxG(0.06, 0.8, 0.06), M.roIron, s, 0.4, -0.23); P(boxG(0.06, 0.05, 0.42), M.roIron, s, 0.43, -0.04); } }
    for (const [px, pz] of [[-7.5, -19.6], [11.5, -19.8]]) { roBox(px - 0.6, px + 0.6, yP, yP + 0.55, pz - 0.6, pz + 0.6, M.roStoneO, OB); roBox(px - 0.52, px + 0.52, yP + 0.55, yP + 0.57, pz - 0.52, pz + 0.52, M.roBarkO, OB);
      roLeg(OB, M.roBarkO, [px, yP + 0.55, pz], [px, yP + 1.9, pz], 0.06, 0.045, 7); OB.add(roUV(ellG(0.75, 0.7, 0.75, 14, 10)), M.roHolm, mtx(px, yP + 2.45, pz)); OB.add(roUV(ellG(0.5, 0.45, 0.5, 12, 8)), M.roHolm, mtx(px + 0.25, yP + 2.95, pz - 0.1)); }
    for (let k = 0; k < 4; k++) { const x = 15.5 + k * 0.9, z = -17.2; roLeg(OB, M.roSteel, [x - 0.3, yP, z], [x - 0.3, yP + 0.7, z], 0.024, 0.024, 8); roLeg(OB, M.roSteel, [x + 0.3, yP, z], [x + 0.3, yP + 0.7, z], 0.024, 0.024, 8); roLeg(OB, M.roSteel, [x - 0.3, yP + 0.7, z], [x + 0.3, yP + 0.7, z], 0.024, 0.024, 8); } }
  // Queen Street's far side to the left: terraces of brick and stucco, shops below
  { const r = roRng(77); let x = -21.5; const zf = zFP - 0.2;
    while (x > -220) { const w = 7 + Math.floor(r() * 4) * 2.1, n = 2 + (r() < 0.5 ? 1 : 0), stucco = r() < 0.4, hh = 4.2 + n * (stucco ? 3.6 : 4.2), x0 = x - w;
      roBox(x0, x, yS, yS + hh, zf - 12, zf, stucco ? M.roStoneO : M.roBrickO, OB); roFront(OB, x0, x, zf + 0.01, yP, yS + 4.2, ROX.shop, 16.8, 4.08, -x0 * 1.7);
      if (stucco) roFront(OB, x0, x, zf + 0.01, yS + 4.2, yS + hh, M.roStucco, 6.4, 3.6, -x0); else roFront(OB, x0, x, zf + 0.01, yS + 4.2, yS + hh, M.roFac, 4.2, 4.2, -x0);
      roBox(x0 - 0.1, x + 0.1, yS + hh, yS + hh + 0.45, zf - 0.3, zf + 0.25, M.roStoneO, OB); const ry = yS + hh + 0.45; OB.add(roStripG([[x0, ry, zf - 0.3], [x, ry, zf - 0.3]], [[x0, ry + 2.6, zf - 5.5], [x, ry + 2.6, zf - 5.5]], [[0, 0], [1, 0]], [[0, 1], [1, 1]]), M.roRoofO, null);
      roBox(x - 1.4, x - 0.6, ry, ry + 3.6, zf - 5.8, zf - 4.6, M.roChim, OB); for (const dx of [-1.2, -0.8]) roCyl(x + dx, zf - 5.2, ry + 3.6, ry + 4.0, 0.1, 0.12, M.roPot, 8);
      x = x0; } }
  // Rougemont Gardens to the right: railings, lawn, bare trees and holm oaks, the red sandstone of the castle wall beyond
  { roFlat(OB, 24, 140, -78, zFP - 0.3, yP + 0.03, M.roLawn, 5); roBox(24, 140, yP, yP + 0.35, zFP - 0.45, zFP - 0.2, M.roRedSt, OB); for (let x = 24.1; x < 140; x += 0.13) roBox(x - 0.009, x + 0.009, yP + 0.35, yP + 1.45, zFP - 0.34, zFP - 0.31, M.roIron, OB);
    roBox(24, 140, yP + 1.38, yP + 1.42, zFP - 0.36, zFP - 0.29, M.roIron, OB); roBox(24, 140, yP + 0.42, yP + 0.46, zFP - 0.36, zFP - 0.29, M.roIron, OB);
    roBox(24, 140, yS - 2, yS + 7, -86, -78, M.roRedSt, OB); const r = roRng(9);
    for (let k = 0; k < 14; k++) { const x = 30 + k * 7.5 + (r() - 0.5) * 4, z = -22 - r() * 48; if (k % 5 === 2) roHolmOak(OB, x, yP, z, 9 + r() * 3, 40 + k); else roTree(OB, x, yP, z, 13 + r() * 6, 100 + k, r() < 0.35); } }
  // trees of Northernhay behind the station, and the hills to the north-east
  { const r = roRng(19); for (let k = 0; k < 10; k++) roTree(OB, -30 + k * 7 + r() * 3, yS - 3, -62 - r() * 30, 15 + r() * 6, 300 + k, false); }
  { const A = [], B = [], ua = [], ub = [], r = roRng(23); for (let i = 0; i <= 60; i++) { const x = -1400 + i * 2800 / 60, h = 55 + 28 * Math.sin(i * 0.31) + 14 * Math.sin(i * 0.87 + 1) + r() * 6; A.push([x, yS - 2, -1100]); B.push([x, yS + h, -1150]); ua.push([0, 0]); ub.push([0, 1]); } OB.add(roStripG(A, B, ua, ub), M.roHill, null); }
  // lamp posts both sides, a pillar box, the taxis waiting outside the station
  for (let x = -110; x <= 110; x += 22) { if (Math.abs(x - 2) > 3) roLampPost(OB, x, yP, zFP + 0.5); roLampPost(OB, x + 11, yP, zN - 0.5); }
  { const P = kitP(OB, -6, yP, zFP - 0.6, 0); P(cylG(0.24, 0.24, 1.25, 20), stdMat('roPillar', { color: col(0xb5161b), roughness: 0.45, tile: 1, envMapIntensity: 0.2 }, { noWet: true }), 0, 0.625, 0); P(roUV(ellG(0.26, 0.1, 0.26, 16, 8)), MATS.roPillar, 0, 1.27, 0); P(boxG(0.22, 0.03, 0.05), MATS.roBlack, 0, 1.05, 0.23); }
  for (const [x, c] of [[9.5, 'Bk'], [14.5, 'Wh'], [19.5, 'Sv']]) { const [, zc] = roArc(Math.asin((x - RC.cx) / RC.R), 0); roCar(OB, x, yP, Math.max(zc + 2.6, zFP - 1.4 - 0.2 * (x - 9)), PI, c, true); }
  OB.build(scene, 'roStreet'); for (const s of ROX.spots) scene.add(s); for (const m of ROX.lits) scene.add(m);
  // the beacon globes, separate so they can blink
  for (const p of ROX.belG) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), ROX.bel); m.position.set(...p); scene.add(m); halo(p[0], p[1], p[2], 1.4, [1, 0.62, 0.15], 2); }
}
// ---------- traffic: a car and a bus along Queen Street ----------
function roMovers() {
  const mk = (kind) => { const g = new THREE.Group(), B = new Builder(); if (kind === 'bus') { const M = MATS, P = kitP(B, 0, 0, 0, 0);
      P(roRB(11.4, 2.5, 2.5, 0.12, 2), M.roCarBus, 0, 1.6, 0); P(boxG(10.2, 0.95, 2.52), M.roGlassO, -0.3, 2.15, 0); P(boxG(0.06, 1.3, 2.2), M.roGlassO, 5.71, 1.95, 0); P(boxG(10.6, 0.12, 2.53), M.roCarWh, 0, 1.55, 0);
      for (const lx of [3.6, -3.4]) for (const lz of [1.1, -1.1]) P(cylG(0.5, 0.5, 0.3, 16), M.roTyre, lx, 0.5, lz, PI / 2);
      for (const lz of [0.9, -0.9]) { P(boxG(0.06, 0.18, 0.3), M.roHeadL, 5.71, 0.75, lz); P(boxG(0.06, 0.25, 0.2), M.roTailL, -5.71, 0.9, lz); } }
    else roCar(B, 0, 0, 0, 0, 'Rd', false);
    B.build(g, 'roMover'); scene.add(g); return g; };
  ROX.movers = [{ g: mk('car'), x: -140, z: -6.0, dir: 1, v: 9, wait: 4, swished: false, big: false }, { g: mk('bus'), x: 160, z: -10.6, dir: -1, v: 7.5, wait: 25, swished: false, big: true }];
  for (const m of ROX.movers) { m.g.position.set(m.x, -RO.FE, m.z); m.g.rotation.y = m.dir > 0 ? 0 : PI; }
}
// ---------- per frame: hold time after the evening, blink the beacons, run the traffic ----------
function roMirrorInit() { RO.mirD = kitMirror(scene.getObjectByName('static:roMirrorD'), [0.08, 1.45, 0.72], { far: 40, every: 10, res: 320 }); RO.mirB = kitMirror(scene.getObjectByName('static:roMirrorB'), [0.08, 1.45, 4.88], { far: 9, every: 10, res: 320 });
  for (const M of [RO.mirD, RO.mirB]) if (M) M.update(true); }
function roUpdate(dt) {
  { const cp = camera.position, inBath = cp.x < 2.05 && cp.z > 4.0; if (inBath) { if (RO.mirB) RO.mirB.update(); } else if (RO.mirD) RO.mirD.update(); }
  if (ROX.auto && !ENV.sunset && ENV.hour > 18.6) ENV.rate = 0;
  ROX.t += dt; if (ROX.bel) ROX.bel.emissiveIntensity = (Math.floor(ROX.t * 1.6) % 2) ? 1.6 : 0.08;
  for (const m of ROX.movers) { if (m.wait > 0) { m.wait -= dt; m.g.visible = false; continue; } m.g.visible = true; m.x += m.dir * m.v * dt; m.g.position.x = m.x;
    if (!m.swished && (m.dir > 0 ? m.x > 2 - m.v * 2.6 : m.x < 2 + m.v * 2.6)) { m.swished = true; roSwish(m.big); }
    if (m.dir > 0 ? m.x > 160 : m.x < -160) { m.x = m.dir > 0 ? -160 : 160; m.wait = 8 + Math.random() * 40; m.swished = false; } }
}
// ---------- sound: Queen Street through the closed sash, buses and cars passing, trains at Central, the bathroom fan ----------
const ROS = {};
function roSoundInit(c, loop) {
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; const g = c.createGain(); g.gain.value = 1; lp.connect(g); g.connect(SND.amb); ROS.bus = lp; ROS.busG = g; ROS.c = c;
  const out = (pos, ref) => { const p = sndPanner(pos[0], pos[1], pos[2], ref); p.connect(ROS.bus); return p; };
  { const s = loop(SND.pink), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380; const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(gg); gg.connect(out([2, -8, -9], 8)); ROS.hum = gg; }
  { const s = loop(SND.pink), f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 230; f.Q.value = 0.9; const gg = c.createGain(); gg.gain.value = 0; s.connect(f); f.connect(gg); const p = sndPanner(0.95, 2.35, 4.35, 1.2); gg.connect(p); p.connect(SND.amb); ROS.fan = gg; }
  ROS.out = out; ROS.next = { train: c.currentTime + rnd(25, 70), chime: c.currentTime + rnd(45, 100) };
}
function roOneShot(buf, t, dur) { const s = ROS.c.createBufferSource(); s.buffer = buf; s.loop = true; s.start(t); s.stop(t + dur + 0.2); return s; }
function roSwish(big) { if (!ROS.c || !SND.on) return; const c = ROS.c, t = c.currentTime + 0.02, d = big ? 6.5 : 5.0, s = roOneShot(SND.noise, t, d), f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.7;
  f.frequency.setValueAtTime(big ? 520 : 900, t); f.frequency.linearRampToValueAtTime(big ? 300 : 520, t + d); const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(big ? 0.11 : 0.07, t + d * 0.5); g.gain.linearRampToValueAtTime(0, t + d);
  s.connect(f); f.connect(g); g.connect(ROS.out([2, -7.6, big ? -10.6 : -6], 6));
  if (big) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 46; const lpf = c.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 160; const g2 = c.createGain(); g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(0.05, t + d * 0.5); g2.gain.linearRampToValueAtTime(0, t + d); o.connect(lpf); lpf.connect(g2); g2.connect(ROS.out([2, -7.6, -10.6], 6)); o.start(t); o.stop(t + d + 0.1); } }
function roTrain(t) { const c = ROS.c, d = 26, s = roOneShot(SND.pink, t, d), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 150; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.13, t + 7); g.gain.setValueAtTime(0.13, t + 15); g.gain.linearRampToValueAtTime(0, t + d);
  s.connect(f); f.connect(g); g.connect(ROS.out([4, -12, -48], 14)); }
function roChime(t) { const c = ROS.c, p = ROS.out([2, -6, -30], 10); [523.25, 659.25, 783.99].forEach((fq, i) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = fq; const g = c.createGain(), t0 = t + i * 0.42; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.022, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 1.4); o.connect(g); g.connect(p); o.start(t0); o.stop(t0 + 1.5); }); }
function roSoundUpdate(t) { if (!ROS.hum) return; const day = sstep(-6, 6, ENV.el), cp = camera.position, inBath = cp.x < 1.9 && cp.z > 4.07 ? 1 : 0;
  if (SND.murmurBus) SND.murmurBus.gain.setTargetAtTime(0, t, 0.4);
  ROS.hum.gain.setTargetAtTime(0.05 * (0.65 + 0.35 * day), t, 1); ROS.busG.gain.setTargetAtTime(inBath ? 0.35 : 1, t, 0.3); ROS.fan.gain.setTargetAtTime(ENV.sw.string ? 0.03 * inBath + 0.004 : 0, t, 0.5); }
function roSoundTick(t) { const N = ROS.next; if (!N) return; if (t > N.train) { roTrain(t + 0.05); N.train = t + rnd(140, 320); } if (t > N.chime) { roChime(t + 0.05); N.chime = t + rnd(160, 380); }
  // (v67) the cathedral's great bell striking the hours over the rooftops, herring gulls, a siren now and then out on Sidwell Street
  const c = SND.ctx; { const h = Math.floor(ENV.hour); if (h !== N.hour) { if (N.hour !== undefined) kitBell(c, ROS.out([-220, 40, 300], 200), t + 0.4, 147, ((h + 11) % 12) + 1, 3.0, 0.035); N.hour = h; } }
  if (t > (N.gull || 0)) { if (N.gull && ENV.el > -5) kitGull(c, ROS.out([rnd(-40, 40), 20, rnd(-40, 10)], 25), t + 0.1, 0.02); N.gull = t + rnd(30, 90); }
  if (t > (N.siren || 0)) { if (N.siren) kitSiren(c, ROS.out([rnd(-300, 300), 0, rnd(-300, -100)], 120), t + 0.1, 0.012); N.siren = t + rnd(300, 700); } }
// ---------- light through a late-November afternoon (grey-blue daylight, then lamps and sodium-warm street light) ----------
const RO_LOOK = [
  { el: 14, ex: 1.0, gain: [1.0, 1.0, 1.0], lift: [0.004, 0.004, 0.006], gam: [1, 1, 1], sat: 1.02, con: 1.03 },
  { el: 3, ex: 1.0, gain: [1.02, 1.0, 0.98], lift: [0.007, 0.006, 0.007], gam: [1, 1, 1], sat: 1.04, con: 1.04 },
  { el: -5, ex: 1.0, gain: [1.03, 1.0, 0.97], lift: [0.007, 0.007, 0.012], gam: [1, 1, 1], sat: 1.06, con: 1.05 },
  { el: -12, ex: 1.0, gain: [1.04, 1.0, 0.96], lift: [0.005, 0.005, 0.012], gam: [1, 1, 1], sat: 1.07, con: 1.06 }];
function roLookAt(el) { const K = RO_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, j) => v + (b[k][j] - v) * f) : a[k] + (b[k] - a[k]) * f; return o; }
function roLightInit() {
  RO.dayL = new THREE.PointLight(0xdfe8f6, 0, 7, 2); RO.dayL.position.set(2.1, 2.1, 0.9); scene.add(RO.dayL);
  pool(1.85, 1.95, 2.2, 0.4, 0);
}
function roEnvPost(el, sd, dt) {
  if (RO.tdG) RO.tdG.visible = (ENV.tdn || 0) > 0.5;
  const D = sstep(-4, 9, el), U = SHU, S = ENV.sw, gloom = clamp(ENV.cloud * 0.7 + (ENV.rain || 0) * 0.5, 0, 1);
  const dark = clamp(1 - D + 0.45 * gloom * D, 0, 1), street = 1 - sstep(-1.5, 4, el) * (1 - 0.6 * gloom);
  const ceil = (S.string ? 1 : 0) * dark, inner = S.string ? 1 : 0, lamps = (S.lanterns ? 1 : 0) * (0.45 + 0.55 * dark), bed = (S.barlamps ? 1 : 0) * (0.45 + 0.55 * dark);
  U.uLightOn.value.set(ceil * 0.7, lamps * 0.6, street * 0.8, bed * 0.6); U.uPT0.value.setRGB(1.0, 0.93, 0.84); U.uPT1.value.setRGB(1.0, 0.9, 0.78); U.uPT2.value.setRGB(1, 0.82, 0.6); U.uPT3.value.setRGB(1.0, 0.9, 0.78);
  HALO_GRP.value.set(ceil * 0.4, lamps * 0.8, street * 0.9, bed * 0.85);
  const td = ENV.tdn || 0;   // v67 turn-down: the ceiling lights and the corridor low, the lamps lower and amber
  for (const P of PLIGHTS) { const on = (P.k === 'roBathL' || P.k === 'roHall') ? inner * lerp(1, 0.45, td) : P.grp === 0 ? ceil * lerp(1, 0.2, td) : P.grp === 1 ? lamps * lerp(1, 0.75, td) : bed * lerp(1, 0.8, td); P.L.intensity = on * P.mult; if (!P.c0) P.c0 = P.L.color.clone(); P.L.color.copy(P.c0).lerp(_tdWarm, 0.5 * td); }
  const Ms = MATS; if (Ms.roShade) Ms.roShade.emissiveIntensity = 0.04 + Math.max(lamps, bed) * 0.75; if (Ms.roBulb) Ms.roBulb.emissiveIntensity = 0.2 + 2.0 * Math.max(lamps, bed);
  if (Ms.roDiff) Ms.roDiff.emissiveIntensity = 0.05 + 1.4 * Math.max(ceil, inner * 0.6); if (Ms.roLed) Ms.roLed.emissiveIntensity = 0.1 + 1.6 * inner;
  if (Ms.roSheer) Ms.roSheer.emissiveIntensity = 0.32 * D * (1 - 0.4 * gloom) + 0.03;
  if (Ms.roScreen) Ms.roScreen.emissiveIntensity = RO.tvOn ? 0.9 : 0;
  if (ROX.shop) { ROX.shop.emissiveIntensity = 0.15 + 0.95 * street; ROX.entr.emissiveIntensity = 0.2 + 1.1 * street; ROX.lant.emissiveIntensity = 0.05 + 2.4 * street; ROX.head.emissiveIntensity = 0.2 + 2.0 * street; ROX.tail.emissiveIntensity = 0.1 + 1.6 * street;
    ROX.spotMat.opacity = 0.7 * street; ROX.litMat.opacity = 0.9 * street; for (const m of ROX.glow) m.emissiveIntensity = 0.11 * street; }
  if (RO.dayL) RO.dayL.intensity = 0.38 * D * (1 - 0.35 * gloom); psEnv(D);
  const LK = roLookAt(el); U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con; if (U.uGradeN) U.uGradeN.value = 0;
  renderer.toneMappingExposure = lerp(0.92, 1.0, D) * LK.ex * (LOC.exposure || 1);
}
// ---------- taps: sheers and the TV ----------
function roAction(act) {
  if (psAction(act)) return true;
  if (act === 'roSheer') { const k = (RO.sheer + 1) % 3; roSheerSet(k); toast(['Sheers drawn, as in the photos', 'Sheers parted', 'Sheers open'][k]); if (typeof xrPanelDirty === 'function') xrPanelDirty(); return true; }
  if (act === 'roTv') { RO.tvOn = !RO.tvOn; toast(RO.tvOn ? 'TV on' : 'TV off'); return true; }
  return false; }
// ---------- viewpoints ----------
function roSpots() { return [
  { id: 'ro-room', name: 'The room', cap: 'The view from the foot of the bed, as in the booking photo: the headboard, the yarn mural and the window.', p: [0.78, 2.7], look: [3.4, 1.35, 0.95] },
  { id: 'ro-chair', name: 'The armchair', cap: 'The tub chair in the corner: the bed, the sash window and, through the sheers, Queen Street and Exeter Central.', p: [2.92, 3.38], y: 1.23, look: [1.35, 1.12, 0.15], walk: [2.4, 3.1], seat: true },
  { id: 'ro-bed', name: 'Sitting up in bed', cap: 'Propped on the pillows under the yarn mural, the TV ahead and the window on your right.', p: [2.95, 1.61], y: 1.41, look: [0.1, 1.32, 1.9], walk: [2.2, 2.75], seat: true },
  { id: 'ro-desk', name: 'The desk', cap: 'The pale oak desk under the mirror, with the lamp, the phone and the tea tray. The window is on your right.', p: [0.78, 0.76], y: 1.27, look: [0.0, 1.18, 0.74], walk: [1.15, 1.45], seat: true },
  { id: 'ro-window', name: 'The window', cap: 'At the sash: Queen Street below, the zebra crossing, and Exeter Central across the road.', p: [2.1, 0.55], look: [2.1, -5.5, -24] },
  { id: 'ro-bath', name: 'The bathroom', cap: 'Stone-effect tiles, the square basin under the lit mirror, and the walk-in shower behind the glass.', p: [1.72, 4.88], look: [0.0, 1.32, 4.9] }]; }
function roWalk(x, z) { const R = (x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1;
  return R(0.1, 3.3, 0.1, 3.88) || R(2.06, 3.3, 3.8, 6.05) || R(0.1, 1.8, 4.18, 6.05) || R(1.55, 2.4, 4.58, 5.17); }
function roPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  const R = (x0, z0, x1, z1, c) => { const [a, b] = T(x0, z0); g.fillStyle = c; g.fillRect(a, b, (x1 - x0) * PLAN.ppm, (z1 - z0) * PLAN.ppm); };
  g.fillStyle = '#e8eef2'; g.fillRect(0, 0, W, H); R(0, 0, 3.4, 3.95, '#5a6478'); R(2.02, 3.95, 3.4, 6.15, '#5a6478'); R(0, 4.07, 1.9, 6.15, '#c9b9a0'); R(1.36, 0.72, 3.34, 2.22, '#f4f2ee'); R(0, 0.12, 0.52, 1.32, '#d2b07e'); R(1.52, -0.5, 2.68, 0, '#9fc3dc');
  PLAN.img = cv; return cv; }
function roXrOptions() { return [{ id: 's0', label: 'Drawn', on: RO.sheer === 0 }, { id: 's1', label: 'Parted', on: RO.sheer === 1 }, { id: 's2', label: 'Open', on: RO.sheer === 2 }]; }
defineLoc({
  id: 'exeter', name: 'Exeter Rougemont Hotel', short: 'A standard double on Queen Street, late November', brand: 'Exeter Rougemont', title: 'Exeter · The Rougemont, Queen Street',
  blurb: 'Your standard double at the Exeter Rougemont: the yarn mural over the bed, a tub chair by the sash window, and Exeter Central across Queen Street as a late-November afternoon turns to evening.',
  lat: 50.7258, lon: -3.5334, tz: 0, bearing: RO.BEAR, doy: 328, startHour: 15.0, weather: 'clear', exposure: 1.0, morningHour: 8.5,
  // rooms (v50): the bathroom (listed first: it sits inside the main box) and the room with its one sash window
  rooms: { boxes: [{ a: [0, 0, 3.95], b: [1.9, 2.4, 6.15] }, { a: [0, 0, 0], b: [3.4, 3.0, 6.15], ref: [1.9, 1.1, 2.0] }], windows: [{ room: 1, o: [1.525, 0.74, 0], u: [1.15, 0, 0], v: [0, 1.88, 0], k: 0.9 }],
    gamma: 0.85, lo: 0.3, hi: 1.9, ao: 0.46, aoR: 0.32, aoMin: 0.4 }, autoAO: { str: 0.42, r: 0.18 },
  site: { x0: -1, z0: -3, x1: 4.5, z1: 7 }, nav: { x0: -0.2, z0: -0.3, res: 0.1, nx: 38, nz: 66, R: 0.2 }, plan: { x0: -0.6, z0: -1.0, x1: 4.0, z1: 6.7 },
  spotIds: ['ro-room', 'ro-chair', 'ro-bed', 'ro-desk', 'ro-window', 'ro-bath'], turnDown: { msg: 'Turn-down: the ceiling lights low, the lamps warm, the bed turned down' }, surfaceY: () => 0, walkable: (x, z) => roWalk(x, z),
  stages: [['Unpacking the photo textures', 6, () => roTexLoad()],
    ['Mixing the paint', 6, () => { genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); roCanvasTex(); roMats(); roCanvasO(); roMatsO(); }],
    ['Making up the room', 12, () => { roShell(); roWindow(); roBath(); roFurnish(); psBuild(); }],
    ['Queen Street and Exeter Central', 8, () => { roOutside(); roMovers(); }]],
  afterMerge: () => { SCENV.ok = true; SCENV.key = ''; roLightInit(); psLightInit(); roMirrorInit(); RO.ready = true; }, update: dt => roUpdate(dt), spots: () => roSpots(),
  seats: () => [{ id: 'main', label: 'The armchair', spot: 'ro-chair' }, { id: 'bed', label: 'The bed', spot: 'ro-bed' }, { id: 'desk', label: 'The desk', spot: 'ro-desk' }],
  start: () => { camera.far = 4000; camera.updateProjectionMatrix(); setMode('walk'); WALK.x = 2.45; WALK.z = 3.05; WALK.y = 1.6; WALK.yaw = 0.3; WALK.pitch = 0; WALK.seat = null; TOUR.i = 0; ROX.auto = true;
    psUI(); if (!SCENV.QA) { sitAt(roSpots().find(p => p.id === 'ro-chair')); ENV.sunset = null; ENV.hour = 15.0; ENV.rate = 0.0055; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look and tap the floor to walk. Tap a lamp, the ceiling light, the TV or the sheers, or a photoshoot stand-in to see its phone view. ',
  groupNames: { string: 'Ceiling lights', lanterns: 'Desk lamp', barlamps: 'Reading lamps' }, sunsetLede: 'Sit in the armchair and watch a late-November afternoon fade over Queen Street and Exeter Central.', music: 'none', ambience: 'city', quiet: true,
  soundInit: (c, loop) => roSoundInit(c, loop), soundUpdate: t => roSoundUpdate(t), soundTick: t => roSoundTick(t), action: act => roAction(act),
  xrOptions: () => psXrOptions(), xrOption: id => psXrOption(id), xrOptionsLabel: 'Photoshoot',
  plights: [['roCeil', 6.0, 0, 0.5, 0xffe2c4], ['roHall', 3.9, 0, 0.5, 0xfff0dc, ['roHall', 'roBathL']], ['roDesk', 3.0, 1, 0.3, 0xffd6ac], ['roLampL', 3.6, 3, 0.45, 0xffd8b0, ['roLampL', 'roLampR']]],   // v84: 4 lights for 6 lamps (headset budget)
  envPost: (el, sd, dt) => roEnvPost(el, sd, dt), qaKeys: [['chair', [2.4, 3.1]], ['bed', [2.2, 2.75]], ['desk', [1.15, 1.45]], ['bath', [1.0, 4.9]]], qaWalk: [2.45, 3.05],
  rainCover: () => [0, 0, 3.4, 6.15, 2.95], planImage: () => roPlanImage(), recenterYaw: 0.3, barAlways: false, lightsEl: 4, sceneEnv: true, sceneEnvY: 1.5, sceneEnvX: 1.7, sceneEnvZ: 2.2, shadowR: 30
});
