// ===================== 58 LISBON FLAT: THE STREET AND BUILDINGS OPPOSITE, LIGHT THROUGH THE DAY, VIEWPOINTS AND THE PLACE DEFINITION =====================
// Av. Duque de Loulé runs 20 m below and across from the windows. The pink block opposite is 8 storeys, the yellow one beside it 5 (assumed from the photos).
const LS = { sw: null, litMat: null, lits: [], dayL: null, built: false };
// ---- facades: 3.2 m bays, 3.4 m storeys (ground floor 4.0 m). A tile is 4 bays x 2 storeys (12.8 x 6.8 m), 80 px per metre. ----
const LS_BAY = 3.2, LS_ST = 3.4, LS_GF = 4.0;
function lsRng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function lsFacadeTex(kind, seed) {
  const W = 1024, Hh = 544, PM = 80, [cv, g] = kitCv(W, Hh), r = lsRng(seed || 7);
  const base = { pink: '#d6a597', yellow: '#ecd498', ours: '#e9e4d9', cream: '#e3d6bd', ochre: '#d9b27a', sage: '#c3c5a4', blue: '#b7c3c9', terra: '#c98b6e' }[kind] || '#d6a597';
  g.fillStyle = base; g.fillRect(0, 0, W, Hh);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,248,236,0.05)' : 'rgba(90,60,40,0.05)'; g.fillRect(r() * W, r() * Hh, 30 + r() * 120, 20 + r() * 90); }
  const arch = kind === 'yellow' || kind === 'cream' || kind === 'ochre';
  for (let s = 0; s < 2; s++) {
    const yB = Hh * (1 - s / 2), yT = yB - LS_ST * PM;
    g.fillStyle = 'rgba(255,250,242,0.5)'; g.fillRect(0, yB - 9, W, 9); g.fillStyle = 'rgba(70,50,40,0.18)'; g.fillRect(0, yB - 1, W, 2);
    for (let b = 0; b < 4; b++) {
      const cx = b * 256 + 128, wd = arch ? 92 : 104, x0 = cx - wd / 2, top = yT + (arch ? 30 : 22), bot = yB - 10;
      g.fillStyle = kind === 'ours' ? '#f5f2ea' : '#f3efe6';
      if (arch) { g.beginPath(); g.moveTo(x0 - 10, bot + 6); g.lineTo(x0 - 10, top + wd / 2); g.arc(cx, top + wd / 2, wd / 2 + 10, PI, 0); g.lineTo(x0 + wd + 10, bot + 6); g.closePath(); g.fill(); } else g.fillRect(x0 - 10, top - 10, wd + 20, bot - top + 16);
      const gr = g.createLinearGradient(0, top, 0, bot); gr.addColorStop(0, '#8fa1ac'); gr.addColorStop(0.55, '#4b5a64'); gr.addColorStop(1, '#2b353b'); g.fillStyle = gr;
      if (arch) { g.beginPath(); g.moveTo(x0, bot); g.lineTo(x0, top + wd / 2); g.arc(cx, top + wd / 2, wd / 2, PI, 0); g.lineTo(x0 + wd, bot); g.closePath(); g.fill(); } else g.fillRect(x0, top, wd, bot - top);
      const k = r(); if (k < 0.34) { g.fillStyle = 'rgba(238,232,220,' + (0.35 + r() * 0.4) + ')'; g.fillRect(x0, top + (arch ? wd / 2 : 0), wd, (bot - top) * (0.3 + r() * 0.5)); }
      else if (k < 0.55) { const hh = (bot - top) * (0.25 + r() * 0.6); g.fillStyle = '#b9b2a4'; g.fillRect(x0, top + (arch ? wd / 2 : 0), wd, hh); g.fillStyle = 'rgba(60,50,40,0.25)'; for (let y = top; y < top + hh + (arch ? wd / 2 : 0); y += 5) g.fillRect(x0, y, wd, 1.5); }
      if (!arch) { g.fillStyle = '#f3efe6'; g.fillRect(cx - 3, top, 6, bot - top); g.fillRect(x0, top + (bot - top) * 0.28, wd, 5); }
      else { g.fillStyle = '#f3efe6'; g.fillRect(cx - 3, top + wd / 2, 6, bot - top); }
      g.strokeStyle = '#1d1d1d'; g.lineWidth = 2.5; g.strokeRect(x0 - 16, bot - 70, wd + 32, 70); for (let q = 0; q <= 13; q++) { const xx = x0 - 16 + q * (wd + 32) / 13; g.beginPath(); g.moveTo(xx, bot - 70); g.lineTo(xx, bot); g.stroke(); }
      if (r() < 0.25) { g.fillStyle = '#6a8a4e'; g.beginPath(); g.arc(x0 + r() * wd, bot - 76, 11, 0, TAU); g.fill(); }
    }
  }
  const t = canvasTex(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function lsShopTex(seed) {
  const W = 640, Hh = 400, [cv, g] = kitCv(W, Hh), r = lsRng(seed || 3);
  g.fillStyle = '#c9c0b2'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#9a9488'; g.fillRect(0, 0, W, 24); g.fillStyle = '#d9d2c5'; g.fillRect(0, Hh - 30, W, 30);
  const cols = ['#7b2b2b', '#1f4a3a', '#26364f', '#3a3a3a', '#8a6a2a'];
  for (let b = 0; b < 2; b++) { const x0 = b * 320 + 24, w = 272, ac = cols[Math.floor(r() * cols.length)];
    g.fillStyle = '#2a2724'; g.fillRect(x0 - 8, 50, w + 16, 330);
    const gr = g.createLinearGradient(0, 120, 0, 380); gr.addColorStop(0, '#6b6a62'); gr.addColorStop(1, '#25231f'); g.fillStyle = gr; g.fillRect(x0, 130, w, 250);
    g.fillStyle = 'rgba(240,215,160,0.28)'; g.fillRect(x0 + 10, 190, w - 20, 120);
    if (artHas('shops')) artPane(g, 'shops', (seed % 2 ? ['deli', 'tailor'] : ['bakery', 'antiques'])[b], x0, 130, w, 250, 1.0);
    g.fillStyle = ac; g.fillRect(x0 - 8, 60, w + 16, 72); g.fillStyle = 'rgba(0,0,0,0.25)'; for (let k = 0; k < w + 16; k += 16) g.fillRect(x0 - 8 + k, 60, 8, 72);
    g.fillStyle = '#e8e2d4'; g.fillRect(x0 + 80, 150, 110, 18); }
  const t = canvasTex(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function lsLitTex() {
  const big = kitCv(1024, 1024), G = big[1], r = lsRng(31); G.fillStyle = '#000'; G.fillRect(0, 0, 1024, 1024);
  for (let s = 0; s < 4; s++) for (let b = 0; b < 4; b++) { if (r() > 0.42) continue; const x0 = b * 256 + 76, top = s * 256 + 68, warm = r() < 0.8, bot = s * 256 + 248;
    const gr = G.createLinearGradient(x0, top, x0, bot); gr.addColorStop(0, warm ? '#ffd79a' : '#cfe0ff'); gr.addColorStop(1, warm ? '#e39a4e' : '#8fa6d6');
    G.globalAlpha = 0.5 + r() * 0.5; G.fillStyle = gr; G.fillRect(x0, top, 104, bot - top); if (warm && artHas('rooms')) { G.globalAlpha = 0.86; artPane(G, 'rooms', Object.keys(ART.data.rooms.r)[(s * 4 + b * 7) % 6], x0, top, 104, bot - top, 1.8); } G.globalAlpha = 1; G.fillStyle = '#000'; G.fillRect(x0 + 49, top, 6, bot - top); G.fillRect(x0, top + 50, 104, 5); G.fillRect(x0 - 16, bot - 70, 136, 3); for (let q = 0; q <= 13; q++) G.fillRect(x0 - 16 + q * 136 / 13, bot - 70, 2, 70); }
  const t = canvasTex(big[0]); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
// a plane facing +z (towards the flat) or -z, textured by world metres so storeys line up across blocks
function lsFacePlane(x0, x1, y0, y1, zc, tex, tw, th, facing, mat, add, xo, yo) {
  const w = x1 - x0, h = y1 - y0; if (w <= 0 || h <= 0) return null; const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const wx = x0 + uv.getX(i) * w, wy = y0 + uv.getY(i) * h; uv.setXY(i, (wx - (xo || 0)) / tw, (wy - (yo || 0)) / th); }
  const m = new THREE.Mesh(g, mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, zc); if (facing < 0) { m.rotation.y = PI; uv.needsUpdate = true; for (let i = 0; i < uv.count; i++) uv.setX(i, -(uv.getX(i)) + (x0 + x1 - 2 * (xo || 0)) / tw); } m.receiveShadow = true; (add || scene).add(m); return m;
}
function lsOutside() {
  const FE = LSW.FE, D = LSW.STREET_W, FOUT = LSW.FOUT, H = LSW.H, GF = LS_GF, yo = -FE + GF, zF = -(FOUT + D);
  const mk = (key, o) => stdMat(key, Object.assign({ roughness: 0.95, tile: 1, cast: false }, o), { noWet: true });
  const noise = (base, a) => { const [cv, g] = kitCv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 1800; i++) { g.fillStyle = 'rgba(' + (i % 2 ? '255,255,255' : '0,0,0') + ',' + a + ')'; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } const t = canvasTex(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const road = noise('#4a4946', 0.05);
  const pave = (() => { const [cv, g] = kitCv(256, 256); g.fillStyle = '#b9b3a6'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) if ((x / 32 + y / 32) % 2) { g.fillStyle = '#a8a294'; g.fillRect(x, y, 32, 32); } const t = canvasTex(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const flat = (x0, x1, z0, z1, y, mat, tx, tz) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / tx, uv.getY(i) * (z1 - z0) / tz); const m = new THREE.Mesh(g, mat); m.rotation.x = -PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); return m; };
  const gp = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), mk('lsGround', { color: 0x77706a })); gp.rotation.x = -PI / 2; gp.position.set(6.5, -FE - 0.05, -10); gp.receiveShadow = true; scene.add(gp);
  const zN = -FOUT, XA = -420, XB = 440, curb = 0.14, pw = 4.2;
  flat(XA, XB, zF + pw, zN - pw, -FE, mk('lsRoad', { map: road, color: 0xb8b8b8 }), 6, 6);
  flat(XA, XB, zN - pw, zN, -FE + curb, mk('lsPaveN', { map: pave, color: 0xcfcfcf }), 3.2, 3.2); flat(XA, XB, zF, zF + pw, -FE + curb, mk('lsPaveS', { map: pave, color: 0xcfcfcf }), 3.2, 3.2);
  const kb = mk('lsKerb', { color: 0xaaa69d }); for (const zz of [zN - pw, zF + pw]) { const m = new THREE.Mesh(new THREE.BoxGeometry(XB - XA, curb, 0.2), kb); m.position.set((XA + XB) / 2, -FE + curb / 2, zz); scene.add(m); }
  const dash = mk('lsDash', { color: 0xe8e4d8 }); { const zc = (zN - pw + zF + pw) / 2; for (let x = XA; x < XB; x += 6) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.14), dash); m.rotation.x = -PI / 2; m.position.set(x + 1.3, -FE + 0.012, zc); scene.add(m); } }
  const side = mk('lsOppSide', { color: 0x8a7468 }), roofM = mk('lsOppTop', { color: 0x4d4a47 }), stone = mk('lsStone', { color: 0xcfc8bb }), iron = mk('lsIron', { color: 0x1d1d1d, roughness: 0.6 });
  const shopM = mk('lsShop', { map: lsShopTex(5), color: 0xa0a0a0 });
  LS.litMat = new THREE.MeshBasicMaterial({ map: lsLitTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
  const slabs = [], rails = [], cache = {}, faceMat = (kind, seed) => { const k = kind + seed; if (!cache[k]) cache[k] = mk('lsF' + k, { map: lsFacadeTex(kind, seed), color: 0xa6a6a6 }); return cache[k]; };
  const block = (xa, xb, n, kind, seed, lit) => { const c0 = scene.children.length;
    const hh = GF + n * LS_ST, depth = 14, fm = faceMat(kind, seed);
    const body = new THREE.Mesh(new THREE.BoxGeometry(xb - xa, hh + 0.4, depth), [side, side, roofM, side, side, side]); body.position.set((xa + xb) / 2, (hh + 0.4) / 2 - FE, zF - depth / 2 - 0.02); body.castShadow = true; body.receiveShadow = true; scene.add(body);
    lsFacePlane(xa, xb, -FE + GF, -FE + hh, zF + 0.03, fm.map, 12.8, 6.8, 1, fm, scene, xa, yo);
    lsFacePlane(xa, xb, -FE, -FE + GF, zF + 0.03, shopM.map, 6.4, 4.0, 1, shopM, scene, xa, -FE);
    if (lit) { const g = new THREE.PlaneGeometry(xb - xa, n * LS_ST), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (xb - xa) / 12.8, uv.getY(i) * n * LS_ST / 13.6); const m = new THREE.Mesh(g, LS.litMat); m.position.set((xa + xb) / 2, -FE + GF + n * LS_ST / 2, zF + 0.05); scene.add(m); LS.lits.push(m); }
    const cor = new THREE.Mesh(new THREE.BoxGeometry(xb - xa + 0.5, 0.55, 0.9), stone); cor.position.set((xa + xb) / 2, -FE + hh + 0.1, zF + 0.4); cor.castShadow = true; scene.add(cor);
    const att = new THREE.Mesh(new THREE.BoxGeometry(xb - xa - 0.6, 2.2, depth - 4), roofM); att.position.set((xa + xb) / 2, -FE + hh + 0.4 + 1.1, zF - depth / 2 - 0.5); scene.add(att);
    (LS.artB = LS.artB || []).push([xa, xb, hh, zF, scene.children.slice(c0)]);
    const nb = Math.round((xb - xa) / LS_BAY);
    for (let s = 1; s < n; s++) for (let b = 0; b < nb; b++) { const cx = xa + b * LS_BAY + LS_BAY / 2, y = -FE + GF + s * LS_ST; slabs.push([cx, y - 0.06, zF + 0.4]); rails.push([cx, y + 0.5, zF + 0.75]); }
  };
  // our own building, on the same grid (our windows are centred at 1.75 + 3.2 k, so the tile starts at x = 0.15)
  const ourM = faceMat('ours', 11), ourTop = H + 0.25 + 2 * LS_ST + 1.2;
  const ourBlock = (xa, xb, ya, yb, m) => lsFacePlane(xa, xb, ya, yb, -FOUT, (m || ourM).map, 12.8, 6.8, -1, m || ourM, scene, 0.15, yo);
  ourBlock(-0.25 - 38.4, -0.25, -FE + GF, ourTop); ourBlock(13.15, 13.15 + 38.4, -FE + GF, ourTop); ourBlock(-0.25, 13.15, -FE + GF, -0.16); ourBlock(-0.25, 13.15, H + 0.25, ourTop);
  { const fm = faceMat('cream', 4); ourBlock(-0.25 - 38.4 * 6, -0.25 - 38.4, -FE + GF, ourTop - 3, fm); ourBlock(13.15 + 38.4, 13.15 + 38.4 * 6, -FE + GF, ourTop - 3, fm); }
  for (const [xa, xb] of [[-0.25 - 38.4 * 6, -0.25], [13.15, 13.15 + 38.4 * 6]]) lsFacePlane(xa, xb, -FE, -FE + GF, -FOUT, shopM.map, 6.4, 4.0, -1, shopM, scene, 0, -FE);
  // opposite side: pink (8 storeys with the ground floor) and yellow (5), then a run of varied blocks both ways
  const kinds = ['cream', 'ochre', 'sage', 'blue', 'terra'], pr = lsRng(99);
  block(-25.6, 8.0, 7, 'pink', 1, true); block(8.0, 59.2, 4, 'yellow', 2, true);
  let x = 59.2, i = 0; while (x < 330) { const wd = (6 + Math.floor(pr() * 6)) * LS_BAY, n = 4 + Math.floor(pr() * 4); block(x, x + wd, n, kinds[i++ % 5], 20 + i, false); x += wd; }
  x = -25.6; i = 0; while (x > -330) { const wd = (6 + Math.floor(pr() * 6)) * LS_BAY, n = 4 + Math.floor(pr() * 4); block(x - wd, x, n, kinds[(i++ + 2) % 5], 60 + i, false); x -= wd; }
  const inst = (geo, mat, list) => { const im = new THREE.InstancedMesh(geo, mat, list.length), m4 = new THREE.Matrix4(); list.forEach((p, k) => { m4.makeTranslation(p[0], p[1], p[2]); im.setMatrixAt(k, m4); }); im.castShadow = true; scene.add(im); };
  inst(new THREE.BoxGeometry(2.2, 0.12, 0.8), stone, slabs); inst(new THREE.BoxGeometry(2.2, 0.06, 0.06), iron, rails);
  // plane trees along both pavements, bare in February
  { const bark = mk('lsBark', { color: 0x6d6258 }), br = lsRng(5);
    for (let tx = -300; tx < 300; tx += 11) for (const zz of [zF + 1.6, zN - 1.6]) { const jx = tx + (br() - 0.5) * 2, hgt = 6 + br() * 2.5;
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, hgt, 7), bark); tr.position.set(jx, -FE + hgt / 2, zz); scene.add(tr);
      for (let k = 0; k < 6; k++) { const a = br() * TAU, len = 2.2 + br() * 2.2, tilt = 0.5 + br() * 0.6, bm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.09, len, 5), bark); bm.position.set(jx + Math.cos(a) * Math.sin(tilt) * len * 0.5, -FE + hgt + Math.cos(tilt) * len * 0.5, zz + Math.sin(a) * Math.sin(tilt) * len * 0.5); bm.rotation.order = 'YXZ'; bm.rotation.y = -a; bm.rotation.z = 0; bm.rotateOnWorldAxis(new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), 0); bm.lookAt(bm.position.x + Math.cos(a) * Math.sin(tilt), bm.position.y + Math.cos(tilt), bm.position.z + Math.sin(a) * Math.sin(tilt)); bm.rotateX(PI / 2); scene.add(bm); } } }
  { const cr = lsRng(8), cols = [0x2b2f36, 0xb9b9bb, 0x7a1f1f, 0x1f3a5a, 0xe0ddd5, 0x4b4f4a], glass = mk('lsCarGl', { color: 0x15181c, roughness: 0.2 });
    for (let cx = -200; cx < 220; cx += 5.4 + cr() * 6) { if (cr() < 0.3) continue; const zz = cr() < 0.5 ? zF + pw + 1.1 : zN - pw - 1.1, c = cols[Math.floor(cr() * cols.length)];
      const b = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.75, 1.75), mk('lsCar' + c, { color: c, roughness: 0.4 })); b.position.set(cx, -FE + 0.65, zz); scene.add(b); const t = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.6, 1.6), glass); t.position.set(cx - 0.2, -FE + 1.3, zz); scene.add(t); } }
  { const hz = mk('lsHill', { color: 0x7d8a78, roughness: 1 }); for (const [hx, hw, hh2] of [[-380, 160, 40], [-190, 130, 26], [380, 170, 46], [230, 120, 24]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(hw, hh2, 30), hz); m.position.set(hx, -FE + hh2 / 2, zF - 300); scene.add(m); } }
}
// the lights the plan names: pools on the floor and the interior fill from the windows
function lsLightInit() {
  pool(1.4, -3.3, 1.8, 0.6, 1); pool(6.22, -4.36, 1.6, 0.55, 1); pool(4.0, -0.9, 2.2, 0.5, 0); pool(8.15, -1.05, 1.4, 0.5, 0); pool(7.9, -3.05, 1.4, 0.5, 0); pool(1.5, -0.3, 1.4, 0.4, 0); pool(12.45, -1.3, 1.2, 0.5, 3); pool(12.45, -3.7, 1.2, 0.5, 3);
  LS.dayL = new THREE.PointLight(0xdde8ff, 0, 10, 2); LS.dayL.position.set(3.35, 2.3, -3.3); scene.add(LS.dayL);
  LS.dayB = new THREE.PointLight(0xdde8ff, 0, 6, 2); LS.dayB.position.set(10.85, 2.3, -3.3); scene.add(LS.dayB);
  hitBox('Lamp', 1.4, 1.5, -3.3, 0.6, 0.4, 0.6, 'lanterns'); hitBox('Lamp', 6.22, 1.44, -4.36, 0.5, 0.5, 0.5, 'lanterns'); hitBox('Lamp', 12.45, 1.3, -1.3, 0.3, 0.3, 0.3, 'barlamps'); hitBox('Lamp', 12.45, 1.3, -3.7, 0.3, 0.3, 0.3, 'barlamps');
  hitBox('Light', 4.0, 3.1, -0.9, 0.4, 0.2, 0.4, 'string'); hitBox('Light', 8.15, 3.1, -1.05, 0.4, 0.2, 0.4, 'string');
}
// ---------- light through the day (a bright Lisbon winter day, cool and even from the north-west) ----------
const LS_LOOK = [
  { el: 14, ex: 1.0, gain: [1.01, 1.0, 0.985], lift: [0.004, 0.004, 0.006], gam: [1, 1, 1], sat: 1.04, con: 1.03 },
  { el: 3, ex: 1.0, gain: [1.03, 1.0, 0.96], lift: [0.008, 0.006, 0.006], gam: [1, 1, 1], sat: 1.07, con: 1.04 },
  { el: -5, ex: 1.0, gain: [1.03, 1.0, 0.97], lift: [0.008, 0.007, 0.012], gam: [1, 1, 1], sat: 1.07, con: 1.05 },
  { el: -12, ex: 1.0, gain: [1.04, 1.0, 0.96], lift: [0.005, 0.005, 0.012], gam: [1, 1, 1], sat: 1.08, con: 1.06 }];
function lsLookAt(el) { const K = LS_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++; const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, j) => v + (b[k][j] - v) * f) : a[k] + (b[k] - a[k]) * f; return o; }
function lsEnvPost(el, sd, dt) {
  const D = sstep(-4, 9, el), U = SHU, S = ENV.sw, gloom = clamp(ENV.cloud * 0.7 + (ENV.rain || 0) * 0.5, 0, 1);
  // the turn-down (v67): after dark the ceiling lights dim, the lamps go low and warm, the bed is turned down
  if (!LS.td) { LS.td = kitTD('lisbon', { msg: 'Turn-down: the lamps low and warm, the bed turned down' }); LOC._td = LS.td; LS.td.ui(); } const td = LS.td.update(el, dt, !(dt > 0)); if (LS.tdG) LS.tdG.visible = td > 0.5;
  const dark = clamp(1 - D + 0.4 * gloom * D, 0, 1), ceil = (S.string ? 1 : 0) * dark * (1 - 0.8 * td), lamps = (S.lanterns ? 1 : 0) * dark * (1 - 0.25 * td), bed = (S.barlamps ? 1 : 0) * dark * (1 - 0.2 * td);
  U.uLightOn.value.set(ceil * 0.7, lamps * 0.6, 0, bed * 0.6); U.uPT0.value.setRGB(1.0, 0.9, 0.78); U.uPT1.value.setRGB(1.0, 0.88 - 0.1 * td, 0.72 - 0.18 * td); U.uPT2.value.setRGB(1, 1, 1); U.uPT3.value.setRGB(1.0, 0.82 - 0.08 * td, 0.66 - 0.14 * td);
  HALO_GRP.value.set(ceil * 0.5, lamps * 0.9, 0, bed * 0.9);
  for (const P of PLIGHTS) { const on = P.grp === 0 ? ceil : P.grp === 1 ? lamps : bed; P.L.intensity = on * P.mult; }
  if (MATS.lsShade) MATS.lsShade.emissiveIntensity = 0.05 + lamps * 0.7; if (MATS.lsDome) MATS.lsDome.emissiveIntensity = 0.05 + lamps * 0.8; if (MATS.lsBulb) MATS.lsBulb.emissiveIntensity = 0.2 + 2.2 * Math.max(ceil, bed); if (MATS.lsLed) MATS.lsLed.emissiveIntensity = 0.1 + 1.4 * ceil;
  if (LS.dayL) { LS.dayL.intensity = 0.34 * D * (1 - 0.3 * gloom); LS.dayB.intensity = 0.2 * D * (1 - 0.3 * gloom); }
  if (LS.litMat) LS.litMat.opacity = clamp(1 - D, 0, 1) * 0.95;
  const LK = lsLookAt(el); U.uGrOn.value = 1; U.uGrLift.value.set(...LK.lift); U.uGrGain.value.set(...LK.gain); U.uGrGam.value.set(...LK.gam); U.uGrSat.value = LK.sat; U.uGrCon.value = LK.con; if (U.uGradeN) U.uGradeN.value = 0;
  renderer.toneMappingExposure = lerp(0.9, 1.0, D) * LK.ex * lerp(1, 0.86, td) * (LOC.exposure || 1);
}
// ---------- sound (v67): gulls over the rooftops, a tram's bell and squeal below, planes on the approach to the airport, a church bell on
// the hour, mopeds, a dog, a Portuguese guitar from an open window across the avenue in the evening, all through the closed glass ----------
const LSS = {};
function lsSoundInit(c, loop) { const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; const g = c.createGain(); g.gain.value = 1; lp.connect(g); g.connect(SND.amb); LSS.bus = lp; LSS.c = c;
  LSS.out = (x, y, z, ref) => { const p = sndPanner(x, y, z, ref); p.connect(LSS.bus); return p; }; const n = c.currentTime;
  LSS.next = { gull: n + rnd(4, 12), tram: n + rnd(30, 90), jet: n + rnd(60, 200), moto: n + rnd(15, 50), dog: n + rnd(90, 300), guitar: n + rnd(30, 120), siren: n + rnd(200, 500) }; LSS.hour = -1; }
function lsSoundTick(t) { if (!LSS.c) return; const c = LSS.c, N = LSS.next, el = ENV.el, st = (x) => LSS.out(x, -13.5, -15, 22);
  if (t > N.gull) { if (el > -4) kitGull(c, LSS.out(rnd(-10, 25), 12 + rnd(0, 20), -rnd(5, 40), 30), t + 0.1, 0.035); N.gull = t + rnd(18, 55); }
  if (t > N.tram) { kitTramBell(c, st(rnd(-20, 30)), t + 0.1, 0.03); N.tram = t + rnd(150, 360); }
  if (t > N.jet) { if (ENV.hour > 6 && ENV.hour < 24) kitJet(c, LSS.out(rnd(-200, 200), 400, -300, 300), t + 0.1, 0.03); N.jet = t + rnd(220, 480); }
  if (t > N.moto) { const d = Math.random() < 0.5 ? 1 : -1, p = LSS.out(0, -13.5, -15, 14); kitMoped(c, p, t + 0.1, [[-60 * d, -14], [80 * d, -16]], 8, 0.03); N.moto = t + rnd(45, 130) * (el > -3 ? 1 : 2); }
  if (t > N.dog) { kitDog(c, LSS.out(rnd(-30, 40), -12, -rnd(20, 60), 20), t + 0.1, 0.02); N.dog = t + rnd(240, 600); }
  if (t > N.guitar) { if (el < 3) kitPluck(c, LSS.out(rnd(0, 12), 6, -24, 14), t + 0.1, 0.035); N.guitar = t + rnd(240, 420); }
  if (t > N.siren) { kitSiren(c, LSS.out(rnd(-400, 400), -10, -rnd(200, 600), 120), t + 0.1, 0.012); N.siren = t + rnd(420, 900); }
  { const h = Math.floor(ENV.hour); if (h !== LSS.hour) { if (LSS.hour >= 0 && ENV.rate !== 0 || LSS.hour >= 0) kitBell(c, LSS.out(-120, 30, -260, 120), t + 0.3, 196, ((h + 11) % 12) + 1, 2.6, 0.03); LSS.hour = h; } } }
// ---------- viewpoints ----------
function lsSeatPose(c, look, walk, y) { return { p: c, y: y || 1.24, look, walk }; }
function lsSpots() { return [
  Object.assign({ id: 'ls-work', name: 'Your desk', cap: 'The round table by the window: laptop, 15.6" portable monitor, keyboard and mouse. The window is on your right and no direct sun reaches the screens in working hours.', seat: true }, lsSeatPose([2.15, -3.3], [1.5, 0.93, -3.3], [2.9, -3.3], 1.24)),
  { id: 'ls-window', name: 'The window', cap: 'At the living-room window: Avenida Duque de Loulé twenty metres below, the pink block opposite.', p: [4.1, -3.0], look: [4.95, 1.75, -4.7] },
  { id: 'ls-kitchen', name: 'The kitchen', cap: 'Nespresso, kettle and toaster on the counter, an induction hob and an oven under it.', p: [1.65, -2.0], look: [1.5, 1.15, -0.3] },
  Object.assign({ id: 'ls-sofa', name: 'The sofa', cap: 'The grey linen sofa with its mustard cushions, the marble coffee table and the sisal rug.', seat: true }, lsSeatPose([6.2, -2.8], [3.2, 0.95, -3.9], [5.3, -1.6], 1.19)),
  { id: 'ls-bed', name: 'The bedroom', cap: 'A double bed with an olive waffle throw, marble bedside tables, a rattan shade of light and a window onto the avenue.', p: [10.1, -1.0], look: [11.9, 0.7, -2.6] },
  { id: 'ls-bath', name: 'The bathroom', cap: 'Green zellige tiles, a limestone vanity, a walk-in shower and a small window over the avenue.', p: [8.7, -2.3], look: [7.0, 1.0, -2.9] }]; }
function lsPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, y) => [(x - PLAN.x0) * PLAN.ppm, (-y - PLAN.z0) * PLAN.ppm];
  g.fillStyle = '#e8eef2'; g.fillRect(0, 0, W, H); for (const [x0, x1, y0, y1, c] of [[0, 6.8, 0, 4.7, '#d4a060'], [6.95, 9.35, 1.75, 4.7, '#7a7e80'], [6.95, 9.35, 0.5, 1.6, '#d4a060'], [9.5, 12.9, 0.5, 4.7, '#d4a060']]) { const [a, b] = T(x0, y1), [c2, d] = T(x1, y0); g.fillStyle = c; g.fillRect(a, b, c2 - a, d - b); } PLAN.img = cv; return cv; }
function lsWalkable(x, z) { const y = -z, R = (x0, x1, y0, y1) => x > x0 && x < x1 && y > y0 && y < y1;
  // rooms plus doorways cut generously through the thin partitions, so the 0.25 m nav cells cannot miss them
  return R(0.12, 6.68, 0.12, 4.58) || R(6.4, 7.3, 0.7, 1.4) || R(6.95, 9.25, 0.6, 1.5) || R(7.2, 7.7, 1.3, 2.0) || R(7.0, 9.3, 1.8, 4.6) || R(9.1, 9.8, 0.7, 1.4) || R(9.5, 12.8, 0.6, 4.6); }
// rooms for the engine's daylight, corner shade and sunbeams (18_rooms_light, v50): the living room, bathroom, hall and bedroom
// (box indices match LSW.WINS[].room), each window an area light on the façade's inner face
function lsRooms() {
  const F = -LSW.FIN, H = LSW.H, K = [0.85, 0.85, 0.8, 0.7];
  return { boxes: [{ a: [0, 0, F], b: [6.875, H, 0], ref: [3.4, 1.1, -2.6] }, { a: [6.875, 0, F], b: [9.425, H, -1.675] }, { a: [6.875, 0, -1.675], b: [9.425, H, -0.5] }, { a: [9.425, 0, F], b: [12.9, H, -0.5] }] /* (v67) the boxes meet at the partitions' middles: a doorway's threshold in no box missed the falloff and showed as a line of light */,
    windows: LSW.WINS.map((w, i) => ({ room: w.room, o: [w.x0, w.sill, F], u: [w.w, 0, 0], v: [0, w.head - w.sill, 0], k: K[i], beam: true })),
    gamma: 0.7, lo: 0.32, hi: 1.4, ao: 0.46, aoR: 0.34, aoMin: 0.4, beamK: 1 };
}
function lsUI() {
  document.querySelectorAll('[data-w="snow"],[data-w="shower"]').forEach(b => { b.style.display = 'none'; });
}
function lsAfterMerge() { lsLightInit(); lsUI(); }
function lsAction(act) { return false; }
defineLoc({
  id: 'lisbon', name: 'Liberdade Flat, Lisbon', short: 'A fourth-floor flat on Avenida Duque de Loulé, late February', brand: 'Lisbon Flat', title: 'Lisbon Flat · Avenida Duque de Loulé',
  blurb: 'An 80 m² fourth-floor apartment on Avenida Duque de Loulé, with a round work table by the window, a long balcony over the avenue and the real late-February light.',
  lat: 38.72, lon: -9.145, tz: 0, bearing: 319, doy: 54, startHour: 9.5, weather: 'clear', exposure: 1.0, morningHour: 8.0,
  rooms: lsRooms(), autoAO: { str: 0.42, r: 0.2 },
  site: { x0: -1, z0: -7, x1: 14, z1: 1.5 }, nav: { x0: -0.5, z0: -6.2, res: 0.1, nx: 140, nz: 68 }, plan: { x0: -1, z0: -6.5, x1: 14, z1: 1 },
  spotIds: ['ls-work', 'ls-window', 'ls-kitchen', 'ls-sofa', 'ls-bed', 'ls-bath'], surfaceY: () => 0, walkable: (x, z) => lsWalkable(x, z),
  stages: [['Unpacking the photo textures', 6, () => lsTexLoad()],
    ['Mixing the paint', 6, () => { genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); lsCanvasTex(); lsMats(); }],
    ['Building the flat', 14, () => { lsShell(); lsWindows(); lsKitchen(); lsDining(); lsLiving(); lsBath(); lsBed(); }],
    // the street is ~1000 separate meshes as built; it never moves, so it is merged into one mesh per material (v42)
    ['The street outside', 6, () => { const g = new THREE.Group(); scene.add = function (...o) { g.add(...o); return this; }; try { lsOutside(); } finally { delete scene.add; } scene.add(g); mergeStatic(g, scene, 'lsStreet'); }]],
  afterMerge: () => { SCENV.ok = true; SCENV.key = ''; lsAfterMerge(); }, update: dt => { }, spots: () => lsSpots(),
  seats: () => [{ id: 'main', label: 'Your desk', spot: 'ls-work' }, { id: 'sofa', label: 'The sofa', spot: 'ls-sofa' }],
  start: () => { camera.far = 3000; camera.updateProjectionMatrix(); setMode('walk'); WALK.x = 2.7; WALK.z = -3.3; WALK.y = 1.6; WALK.yaw = PI / 2; WALK.pitch = 0; WALK.seat = null; TOUR.i = 0; lsUI();
    if (!SCENV.QA) { sitAt(SPOTS[0]); ENV.sunset = null; ENV.hour = 9.5; ENV.rate = 0; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look and tap the floor to walk. Tap a lamp or ceiling light to switch it. ',
  groupNames: { string: 'Ceiling lights', lanterns: 'Lamps', barlamps: 'Bedside lamps' }, sunsetLede: 'Sit at the table by the window and watch a late-February afternoon turn to evening over the avenue.', music: 'none', ambience: 'city', quiet: false,
  action: act => lsAction(act),
  plights: [['lsLiv', 6.2, 0, 0.62, 0xffc890, ['lsLiv', 'lsKit']], ['lsHall', 5.4, 0, 0.58, 0xffc68c, ['lsHall', 'lsBath']], ['lsPend', 5.2, 1, 0.62, 0xffc080, ['lsPend', 'lsFloor']], ['lsBed1', 3.8, 3, 0.62, 0xffc888, ['lsBed1', 'lsBed2']]],   // v84: 4 lights for 8 lamps (headset budget)
  envPost: (el, sd, dt) => lsEnvPost(el, sd, dt), soundInit: (c, loop) => lsSoundInit(c, loop), soundTick: t => lsSoundTick(t), qaKeys: [['desk', [2.32, -3.3]], ['kitchen', [1.65, -1.25]], ['bedroom', [10.1, -1.0]], ['window', [4.1, -3.0]]], qaWalk: [2.7, -3.3],
  rainCover: () => [-0.25, -5.2, 13.15, 0.25, 3.1], planImage: () => lsPlanImage(), recenterYaw: PI / 2, barAlways: false, lightsEl: 4, sceneEnv: true, sceneEnvY: 1.5, sceneEnvX: 3.4, sceneEnvZ: -2.5, shadowR: 9
});
