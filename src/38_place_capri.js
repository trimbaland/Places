// ===================== 38 CAPRI: A CAFÉ ABOVE THE FARAGLIONI (terrace, villa, pergola, tables) =====================
// World: terrace floor at y = 0, sea at y = -95. Forward (-Z) looks at the Faraglioni; +X is the open sea where the sun sets.
const CP = { SEA: -95, auto: true, table: [-0.95, -5.6], colX: [-4.2, 3.0], steamM: [], fabric: [], lamps: [], u: { uGust: { value: 0 } } };
function cpCv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
// ---------- placeholder textures (replaced by the photo sheets when they arrive) ----------
function genCpTex() {
  if (!TEX.cpTerra) { CP.procTerra = true; const W = 512, H = 512, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H), N = 4; // terracotta, 25 cm tiles
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, tx = Math.floor(u * N), ty = Math.floor(v * N), fu = u * N - tx, fv = v * N - ty, hs = hashI(tx, ty, 61), hs2 = hashI(tx, ty, 62);
      const e = Math.min(fu, 1 - fu, fv, 1 - fv), gr = 1 - sstep(0.012, 0.03, e), n = pfbm(u, v, 16, 16, 4, 63), wear = sstep(0.55, 0.8, pfbm(u, v, 6, 6, 3, 64));
      let c = mix3(hex3(0xb85a35), hex3(0xd08452), hs); c = mix3(c, hex3(0x9c4a2e), hs2 * 0.45); c = mix3(c, hex3(0xd9a27a), wear * 0.45 + n * 0.12); c = mix3(c, hex3(0x8a7c6c), sstep(0.06, 0.0, e) * 0.35); c = mix3(c, hex3(0xc8b8a0), gr * 0.9);
      put(cl, i * 4, c[0], c[1], c[2]); hf[i] = -gr * 1.6 + n * 0.35 + (fu - 0.5) * (hs - 0.5) * 0.25 + (fv - 0.5) * (hs2 - 0.5) * 0.25 - sstep(0.05, 0.0, e) * 0.3; rf[i] = 0.82 - wear * 0.1 + gr * 0.12; }
    texSet('cpTerra', cl, hf, rf, W, H, 2.4); }
  if (!TEX.cpPlaster) { const W = 512, H = 512, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H); // ivory lime plaster
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, n = pfbm(u, v, 8, 8, 5, 71), n2 = pfbm(u, v, 3, 3, 3, 72), cr = sstep(0.006, 0.0, Math.abs(pfbm(u, v, 9, 9, 4, 73) - 0.5));
      let c = mix3(hex3(0xe8dcc6), hex3(0xd8caae), n2); c = mix3(c, hex3(0xd8c9ae), sstep(0.62, 0.85, n) * 0.4); c = mix3(c, hex3(0xc8b89e), cr * 0.12);
      put(cl, i * 4, c[0], c[1], c[2]); hf[i] = n * 0.6 - cr * 0.15; rf[i] = 0.92; }
    texSet('cpPlaster', cl, hf, rf, W, H, 1.4); }
  if (!TEX.cpStone) { const W = 512, H = 512, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H); // rough limestone blocks
    const rows = 5; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, r = Math.floor(v * rows), fv = v * rows - r, off = hashI(r, 1, 81), cols = 2 + Math.floor(hashI(r, 2, 82) * 2), fu = (u * cols + off) % 1, b = Math.floor(u * cols + off), hb = hashI(b, r, 83);
      const e = Math.min(fu * 2.2, (1 - fu) * 2.2, fv, 1 - fv), mo = 1 - sstep(0.03, 0.07, e), n = pfbm(u, v, 12, 12, 4, 84), n2 = pfbm(u, v, 30, 30, 3, 85);
      let c = mix3(hex3(0xd9cbb0), hex3(0xc2b294), hb); c = mix3(c, hex3(0xa89a80), n2 * 0.35); c = mix3(c, hex3(0xb8ad9a), mo);
      put(cl, i * 4, c[0], c[1], c[2]); hf[i] = -mo * 1.4 + n * 0.8 + n2 * 0.3 + sstep(0.0, 0.25, e) * 0.3; rf[i] = 0.9; }
    texSet('cpStone', cl, hf, rf, W, H, 2.6); }
  if (!TEX.cpCap) { const W = 256, H = 256, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H); // smooth sandstone
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, n = pfbm(u, v, 6, 6, 4, 91), pit = sstep(0.82, 0.9, pfbm(u, v, 40, 40, 2, 92));
      const c = mix3(mix3(hex3(0xd8c8a8), hex3(0xc4b290), n), hex3(0x8c7c60), pit * 0.5); put(cl, i * 4, c[0], c[1], c[2]); hf[i] = n * 0.4 - pit * 0.8; rf[i] = 0.78; }
    texSet('cpCap', cl, hf, rf, W, H, 1.6); }
  if (!TEX.cpWood) { const W = 256, H = 512, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H); // chestnut beam, grain along u
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, g = pfbm(u * 0.25, v, 1, 24, 4, 101), k = sstep(0.82, 0.95, pfbm(u, v, 3, 6, 3, 102)), sp = sstep(0.75, 0.95, pfbm(u, v, 2, 40, 2, 103));
      let c = mix3(hex3(0x6e4a30), hex3(0x9a7050), g); c = mix3(c, hex3(0x4a3020), k * 0.6 + sp * 0.4); c = mix3(c, hex3(0xb09a80), sstep(0.7, 0.9, pfbm(u, v, 4, 8, 3, 104)) * 0.25);
      put(cl, i * 4, c[0], c[1], c[2]); hf[i] = g * 0.8 - sp * 0.9 - k * 0.4; rf[i] = 0.82; }
    texSet('cpWood', cl, hf, rf, W, H, 2.0); }
  if (!TEX.cpLinen) { const W = 256, H = 256, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H); // cream linen weave
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, wx = Math.sin(x * PI / 2) * 0.5 + 0.5, wy = Math.sin(y * PI / 2) * 0.5 + 0.5, n = pfbm(u, v, 8, 8, 3, 111);
      const c = mix3(hex3(0xe6dcc4), hex3(0xd6c8a8), n * 0.6 + (wx * wy) * 0.2); put(cl, i * 4, c[0], c[1], c[2]); hf[i] = (wx + wy) * 0.3 + n * 0.2; rf[i] = 0.92; }
    texSet('cpLinen', cl, hf, rf, W, H, 0.8); }
  { const [cv, g] = cpCv(256, 64); for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? '#f4f1e8' : '#2c5a8c'; g.fillRect(x, 0, 32, 64); } g.globalAlpha = 0.08; for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < 0.5 ? '#000' : '#fff'; g.fillRect(Math.random() * 256, Math.random() * 64, 1, 1); }
    TEX.cpStripe = canvasTex(cv); TEX.cpStripe.wrapS = TEX.cpStripe.wrapT = THREE.RepeatWrapping; }
  { const [cv, g] = cpCv(256, 512); g.fillStyle = '#7f9a84'; g.fillRect(0, 0, 256, 512); g.fillStyle = '#6a8470'; g.fillRect(0, 0, 256, 18); g.fillRect(0, 494, 256, 18); g.fillRect(0, 0, 18, 512); g.fillRect(238, 0, 18, 512); g.fillRect(0, 247, 256, 16);
    for (let y = 26; y < 490; y += 15) { if (y > 240 && y < 268) continue; const gr = g.createLinearGradient(0, y, 0, y + 13); gr.addColorStop(0, '#9ab09c'); gr.addColorStop(0.5, '#7e967f'); gr.addColorStop(1, '#4e6450'); g.fillStyle = gr; g.fillRect(20, y, 216, 12); }
    g.globalAlpha = 0.25; for (let i = 0; i < 300; i++) { g.fillStyle = '#e8e2d0'; g.fillRect(Math.random() * 256, Math.random() * 512, 1 + Math.random() * 3, 1); } TEX.cpShutter = canvasTex(cv); }
  { const [cv, g] = cpCv(256, 256); for (let ty = 0; ty < 4; ty++) for (let tx = 0; tx < 4; tx++) { const x = tx * 64, y = ty * 64; g.fillStyle = '#f4f0e4'; g.fillRect(x, y, 64, 64); g.strokeStyle = '#2a5c9a'; g.lineWidth = 3; g.strokeRect(x + 4, y + 4, 56, 56);
      g.fillStyle = '#e8c22a'; g.beginPath(); g.ellipse(x + 32, y + 30, 11, 8, 0.4, 0, TAU); g.fill(); g.fillStyle = '#3f7a3a'; g.beginPath(); g.ellipse(x + 44, y + 22, 9, 4, -0.6, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x + 22, y + 42, 8, 3.5, -0.9, 0, TAU); g.fill(); g.fillStyle = '#c9d6e4'; g.fillRect(x, y, 64, 1); g.fillRect(x, y, 1, 64); }
    TEX.cpMajolica = canvasTex(cv); TEX.cpMajolica.wrapS = TEX.cpMajolica.wrapT = THREE.RepeatWrapping; }
  if (TEX.cpPhStripe) TEX.cpStripe = TEX.cpPhStripe.map;
  genCpLeaves(); genCpPaper(); genCpTrees();
}
// whole plants from Ollie's third sheet, one per atlas cell, standing on the cell's bottom edge:
// 0 stone pine, 1 holm oak, 2 lentisk, 3 broom, 4 cypress, 5 agave and prickly pear, 6-8 the pine, oak and lentisk mirrored
function genCpTrees() { const P = PH_IMG; if (!P.pine || !P.oak) return; const S = 1024, C = S / 3, [cv, g] = cpCv(S, S);
  [['pine'], ['oak'], ['lentisk'], ['broom'], ['cypress'], ['agave'], ['pine', 1], ['oak', 1], ['lentisk', 1]].forEach(([n, flip], k) => { const im = P[n]; if (!im) return; const ox = (k % 3) * C, oy = Math.floor(k / 3) * C, sc = (C - 4) / Math.max(im.width, im.height), w = im.width * sc, h = im.height * sc;
    g.save(); g.beginPath(); g.rect(ox + 1, oy + 1, C - 2, C - 2); g.clip(); g.translate(ox + C / 2, oy + C - 2); if (flip) g.scale(-1, 1); g.drawImage(im, -w / 2, -h, w, h); g.restore(); });
  TEX.cpTrees = canvasTex(cv); TEX.cpTrees.generateMipmaps = true; }
// foliage atlas (3x3 cells of 341 px): 0-2 bougainvillea, 3 lemon leaves, 4 rosemary, 5 jasmine, 6 scrub, 7-8 stone pine canopy
function genCpLeaves() {
  const S = 1024, C = S / 3, [cv, g] = cpCv(S, S), R = (a, b) => a + Math.random() * (b - a);
  const leaf = (x, y, l, w, a, c1, c2) => { g.save(); g.translate(x, y); g.rotate(a); const gr = g.createLinearGradient(0, -w, 0, w); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.45, -w, l, 0); g.quadraticCurveTo(l * 0.45, w, 0, 0); g.fill(); g.strokeStyle = 'rgba(20,40,10,0.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.92, 0); g.stroke(); g.restore(); };
  const bract = (x, y, s, a) => { for (let k = 0; k < 3; k++) { g.save(); g.translate(x, y); g.rotate(a + k * TAU / 3); const gr = g.createRadialGradient(s * 0.5, 0, 1, s * 0.5, 0, s); gr.addColorStop(0, '#f2589f'); gr.addColorStop(0.7, '#c91c7c'); gr.addColorStop(1, '#850e54'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 0.4, -s * 0.75, s * 1.15, -s * 0.45, s, 0); g.bezierCurveTo(s * 1.15, s * 0.45, s * 0.4, s * 0.75, 0, 0); g.fill(); g.strokeStyle = 'rgba(120,10,70,0.35)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(1, 0); g.lineTo(s * 0.9, 0); g.stroke(); g.restore(); }
    g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(x, y, s * 0.12, 0, TAU); g.fill(); };
  const cell = (k, f) => { const ox = (k % 3) * C, oy = Math.floor(k / 3) * C; g.save(); g.beginPath(); g.rect(ox + 2, oy + 2, C - 4, C - 4); g.clip(); f(ox, oy); g.restore(); };
  const clump = (ox, oy, cx, cy, rx, ry) => { const r = Math.hypot(cx - ox - C / 2, (cy - oy - C / 2) * (rx / ry)); return r; };
  for (let k = 0; k < 3; k++) cell(k, (ox, oy) => { const hang = k === 2, cx = ox + C / 2, cy = oy + C / 2;
    for (let b = 0; b < (hang ? 3 : 7); b++) { let x = hang ? cx + R(-60, 60) : cx + R(-90, 90), y = hang ? oy + 6 : cy + R(-90, 90), a = hang ? PI / 2 + R(-0.25, 0.25) : R(0, TAU);
      g.strokeStyle = '#4a3420'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); const pts = [];
      for (let q = 0; q < (hang ? 16 : 7); q++) { a += R(-0.3, 0.3); x += Math.cos(a) * 19; y += Math.sin(a) * 19; if (!hang && Math.hypot(x - cx, y - cy) > C * 0.46) break; pts.push([x, y, a]); g.lineTo(x, y); } g.stroke();
      for (const [px, py, pa] of pts) { for (let q = 0; q < 3; q++) { const sh = R(0.75, 1.15); leaf(px, py, R(26, 42), R(11, 17), pa + R(-1.8, 1.8), `rgb(${Math.round(84 * sh)},${Math.round(140 * sh)},${Math.round(48 * sh)})`, `rgb(${Math.round(36 * sh)},${Math.round(80 * sh)},${Math.round(22 * sh)})`); }
        for (let q = 0; q < 3; q++) bract(px + R(-18, 18), py + R(-18, 18), R(12, 18), R(0, TAU)); } }
    for (let i = 0; i < (hang ? 50 : 120); i++) { const a = R(0, TAU), rr = Math.sqrt(Math.random()) * C * 0.42, x = hang ? cx + R(-70, 70) : cx + Math.cos(a) * rr, y = hang ? oy + R(10, C - 20) : cy + Math.sin(a) * rr; if (Math.random() < 0.56) leaf(x, y, R(24, 38), R(10, 15), R(0, TAU), '#4f8a2e', '#24501a'); else bract(x, y, R(11, 17), R(0, TAU)); } });
  cell(3, (ox, oy) => { const cx = ox + C / 2, cy = oy + C / 2; for (let i = 0; i < 190; i++) { const a = R(0, TAU), rr = Math.sqrt(Math.random()) * C * 0.42, sh = R(0.7, 1.2); leaf(cx + Math.cos(a) * rr - 20, cy + Math.sin(a) * rr, R(40, 62), R(15, 22), R(0, TAU), `rgb(${Math.round(70 * sh)},${Math.round(130 * sh)},${Math.round(46 * sh)})`, `rgb(${Math.round(22 * sh)},${Math.round(64 * sh)},${Math.round(18 * sh)})`); }
    for (let i = 0; i < 4; i++) { g.fillStyle = '#fbfaf0'; g.beginPath(); g.arc(cx + R(-110, 110), cy + R(-110, 110), R(3, 5), 0, TAU); g.fill(); } });
  cell(4, (ox, oy) => { for (let s = 0; s < 9; s++) { const x0 = ox + R(40, C - 40), y0 = oy + C - 10; g.strokeStyle = '#6a5a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); const x1 = x0 + R(-60, 60), y1 = oy + R(20, 90); g.lineTo(x1, y1); g.stroke();
      for (let t = 0; t < 1; t += 0.03) { const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t; for (const sd of [-1, 1]) { g.strokeStyle = Math.random() < 0.5 ? '#4d6b4a' : '#6f8a68'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(px, py); g.lineTo(px + sd * R(7, 14), py - R(2, 8)); g.stroke(); } } } });
  cell(5, (ox, oy) => { for (let i = 0; i < 260; i++) { const a = R(0, TAU), rr = Math.sqrt(Math.random()) * C * 0.44; leaf(ox + C / 2 + Math.cos(a) * rr, oy + C / 2 + Math.sin(a) * rr, R(18, 30), R(7, 11), R(0, TAU), '#3f7a2c', '#1f4414'); } for (let i = 0; i < 9; i++) { const x0 = ox + R(40, C - 40), y0 = oy + R(40, C - 40); for (let f = 0; f < 3; f++) { const x = x0 + R(-14, 14), y = y0 + R(-14, 14); for (let p = 0; p < 5; p++) { g.fillStyle = p % 2 ? '#fbf8ef' : '#f4efe2'; g.beginPath(); g.ellipse(x + Math.cos(p * TAU / 5) * 5.5, y + Math.sin(p * TAU / 5) * 5.5, 5.5, 2.8, p * TAU / 5, 0, TAU); g.fill(); } g.fillStyle = '#e8d890'; g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); } } });
  cell(6, (ox, oy) => { for (let i = 0; i < 1400; i++) { const x = ox + R(10, C - 10), y = oy + R(10, C - 10), d = Math.hypot(x - ox - C / 2, (y - oy - C * 0.6) * 1.4) / (C * 0.48); if (d > 1 - R(0, 0.15)) continue; g.fillStyle = ['#3d5a2a', '#516e34', '#2d4420', '#6a7a40', '#455e30'][i % 5]; g.beginPath(); g.ellipse(x, y, R(3, 7), R(2, 4), R(0, TAU), 0, TAU); g.fill(); } });
  for (const k of [7, 8]) cell(k, (ox, oy) => { const cx = ox + C / 2, cy = oy + C * 0.42; g.strokeStyle = '#4a3a2a'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx + R(-8, 8), oy + C); g.quadraticCurveTo(cx + R(-30, 30), oy + C * 0.7, cx, cy + 10); g.stroke();
      for (let b = 0; b < 6; b++) { g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy + 14); g.lineTo(cx + R(-120, 120), cy + R(-10, 20)); g.stroke(); }
      for (let i = 0; i < 2600; i++) { const a = R(0, TAU), rr = Math.sqrt(Math.random()), x = cx + Math.cos(a) * rr * C * 0.47, y = cy + Math.sin(a) * rr * C * 0.17 - (1 - rr * rr) * C * 0.08; const sh = 0.55 + 0.45 * (1 - (y - cy + C * 0.25) / (C * 0.45));
        g.fillStyle = `rgb(${Math.round(R(36, 60) * sh)},${Math.round(R(66, 96) * sh)},${Math.round(R(30, 46) * sh)})`; g.beginPath(); g.ellipse(x, y, R(3, 8), R(2, 4), R(-0.5, 0.5), 0, TAU); g.fill(); } });
  if (PH_IMG.boug) cpLeafPhotos(g, C);
  TEX.cpLeaves = canvasTex(cv); TEX.cpLeaves.generateMipmaps = true; CP.leafCv = cv;
}
// Ollie's plant cut-outs, stamped into the atlas cells as clumps, sprays and canopies (the painted cells stay as the fallback)
function cpLeafPhotos(g, C) {
  const P = PH_IMG, R = (a, b) => a + Math.random() * (b - a);
  const st = (im, x, y, s, a, o) => { o = o || {}; const sx = o.sx || 0, sy = o.sy || 0, sw = o.sw || im.width, sh = o.sh || im.height, w = s, h = s * sh / sw; g.save(); g.translate(x, y); g.rotate(a); if (o.flip) g.scale(-1, 1); g.drawImage(im, sx, sy, sw, sh, -w / 2, o.base ? -h : -h / 2, w, h); g.restore(); };
  const inCell = (k, f) => { const ox = (k % 3) * C, oy = Math.floor(k / 3) * C; g.clearRect(ox, oy, C, C); g.save(); g.beginPath(); g.rect(ox + 2, oy + 2, C - 4, C - 4); g.clip(); f(ox, oy, ox + C / 2, oy + C / 2); g.restore(); };
  const shade = (k, c, top) => { const ox = (k % 3) * C, oy = Math.floor(k / 3) * C; g.save(); g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(0, oy, 0, oy + C); gr.addColorStop(0, top || 'rgba(0,0,0,0)'); gr.addColorStop(1, c); g.fillStyle = gr; g.fillRect(ox, oy, C, C); g.restore(); };
  if (P.boug) { for (const k of [0, 1]) inCell(k, (ox, oy, cx, cy) => { for (let i = 0; i < 12; i++) { const a = R(0, TAU), r = Math.sqrt(Math.random()) * C * 0.16; st(P.boug, cx + Math.cos(a) * r, cy + Math.sin(a) * r, C * R(0.4, 0.54), R(0, TAU), { flip: Math.random() < 0.5 }); } });
    inCell(2, (ox, oy, cx) => { for (let i = 0; i < 7; i++) st(P.boug, cx + R(-0.17, 0.17) * C, oy + C * (0.06 + i * 0.065), C * R(0.4, 0.5), PI + R(-0.4, 0.4), { base: true, flip: i % 2 }); }); }
  if (P.lemon) inCell(3, (ox, oy, cx, cy) => { const im = P.lemon; for (let i = 0; i < 9; i++) { const a = R(0, TAU), r = Math.sqrt(Math.random()) * C * 0.14; st(im, cx + Math.cos(a) * r, cy + Math.sin(a) * r, C * R(0.62, 0.78), R(0, TAU), { sh: im.height * 0.42, flip: Math.random() < 0.5 }); } });
  if (P.rosemary) { inCell(4, (ox, oy) => { for (let i = 0; i < 7; i++) st(P.rosemary, ox + C * (0.14 + i * 0.12) + R(-12, 12), oy + C - 3, C * R(0.5, 0.66), R(-0.3, 0.3), { base: true, flip: i % 2 }); }); shade(4, 'rgba(20,30,15,0.35)'); }
  if (P.jasmine) inCell(5, (ox, oy, cx, cy) => { for (let i = 0; i < 10; i++) { const a = R(0, TAU), r = Math.sqrt(Math.random()) * C * 0.16; st(P.jasmine, cx + Math.cos(a) * r, cy + Math.sin(a) * r, C * R(0.42, 0.52), R(0, TAU), { flip: Math.random() < 0.5 }); } });
  if (P.pine) for (const k of [7, 8]) { inCell(k, (ox, oy, cx) => { const cy = oy + C * 0.36; g.strokeStyle = '#4a3a2a'; g.lineCap = 'round'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx + R(-8, 8), oy + C); g.quadraticCurveTo(cx + R(-30, 30), oy + C * 0.7, cx, cy + 16); g.stroke();
      for (let b = 0; b < 5; b++) { g.lineWidth = 3.5; g.beginPath(); g.moveTo(cx, cy + 18); g.lineTo(cx + R(-110, 110), cy + R(-4, 16)); g.stroke(); }
      for (let i = 0; i < 26; i++) { const a = R(0, TAU), r = Math.sqrt(Math.random()); st(P.pine, cx + Math.cos(a) * r * C * 0.34, cy + Math.sin(a) * r * C * 0.09 - (1 - r * r) * C * 0.05, C * R(0.24, 0.32), R(-PI, PI), { flip: Math.random() < 0.5 }); } });
    shade(k, 'rgba(10,22,8,0.34)', 'rgba(40,60,20,0.0)'); }
  // scrub: lentisk and myrtle bushes from the glossy leaves, tinted olive, darker underneath
  if (P.lemon) { inCell(6, (ox, oy, cx) => { const im = P.lemon, cy = oy + C * 0.58; for (let i = 0; i < 46; i++) { const a = R(0, TAU), r = Math.sqrt(Math.random()); st(im, cx + Math.cos(a) * r * C * 0.36, cy + Math.sin(a) * r * C * 0.24 - (1 - r * r) * C * 0.06, C * R(0.2, 0.3), R(0, TAU), { sh: im.height * 0.42, flip: Math.random() < 0.5 }); }
      if (P.rosemary) for (let i = 0; i < 6; i++) st(P.rosemary, cx + R(-0.3, 0.3) * C, oy + C * 0.86, C * R(0.3, 0.42), R(-0.4, 0.4), { base: true }); });
    shade(6, 'rgba(70,82,40,0.3)', 'rgba(150,158,90,0.3)'); }
}
// the newspaper and the bottle label (all invented names)
function genCpPaper() {
  { const [cv, g] = cpCv(512, 360); g.fillStyle = '#ece6d6'; g.fillRect(0, 0, 512, 360); g.fillStyle = '#1c1a18'; g.font = 'bold 40px Georgia, serif'; g.fillText('Il Faro di Capri', 70, 46); g.fillRect(16, 58, 480, 2); g.font = '11px Georgia'; g.fillText('SABATO 27 GIUGNO', 18, 74); g.fillText('€ 1,50', 440, 74);
    g.font = 'bold 22px Georgia'; g.fillText('Estate sull’isola: il mare più bello', 18, 104); g.fillStyle = '#9a9488'; g.fillRect(18, 116, 230, 140); g.fillStyle = '#6f8aa0'; g.fillRect(24, 122, 218, 90); g.fillStyle = '#c9b48c'; g.beginPath(); g.moveTo(80, 212); g.lineTo(110, 140); g.lineTo(140, 212); g.fill(); g.beginPath(); g.moveTo(150, 212); g.lineTo(175, 150); g.lineTo(200, 212); g.fill();
    g.fillStyle = '#3a3632'; for (let c = 0; c < 3; c++) for (let l = 0; l < 22; l++) { const x = c === 0 ? 18 : 262 + (c - 1) * 120, y = c === 0 ? 268 + l * 6 : 120 + l * 10, w = c === 0 ? 230 : 110; if (c === 0 && l > 13) break; g.fillRect(x, y, w * (0.75 + 0.25 * Math.random()), 3); } TEX.cpNews = canvasTex(cv); }
  { const [cv, g] = cpCv(256, 128); g.fillStyle = '#f1ece0'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#1f4a8a'; g.fillRect(0, 0, 256, 18); g.fillRect(0, 110, 256, 18); g.fillStyle = '#c4281e'; g.beginPath(); g.arc(128, 52, 16, 0, TAU); g.fill(); g.fillStyle = '#1f4a8a'; g.font = 'bold 18px Georgia'; g.textAlign = 'center'; g.fillText('Fonte Tragara', 128, 90); g.font = '10px Georgia'; g.fillText('acqua minerale frizzante', 128, 104); TEX.cpLabel = canvasTex(cv); }
}
// ---------- materials ----------
function makeCpMaterials() {
  const cpEX = (CP.table[0] - 0.1).toFixed(4), cpEZ = (CP.table[1] + 0.12).toFixed(4);
  texMat('cpTerra', 'cpTerra', { tile: CP.procTerra ? 1.0 : 0.75 }); texMat('cpPlaster', 'cpPlaster', { tile: 2.2 }); texMat('cpStone', 'cpStone', { tile: 1.35, color: 0xfff0dc }); texMat('cpCap', 'cpCap', { tile: 0.9, color: 0xeee2d2 });
  texMat('cpWood', 'cpWood', { tile: 1.6 }); texMat('cpBeam', 'cpWood', { tile: 1.25, color: 0xf2e8de }); texMat('cpLime', 'cpCap', { tile: 0.85, color: 0xfff6e8 }); texMat('cpLinen', 'cpLinen', { tile: 0.11, side: THREE.DoubleSide }, { key: 'cpl', trans: 0.35 });
  stdMat('cpStripe', { map: TEX.cpStripe, roughness: 0.85, side: THREE.DoubleSide, tile: 1 }, { key: 'cpst', trans: 0.5 });
  stdMat('cpShutter', { map: TEX.cpShutter, roughness: 0.7, tile: 1 }); stdMat('cpMajolica', { map: TEX.cpMajolica, roughness: 0.18, tile: 0.8 }, { noWet: true });
  stdMat('cpIron', { color: 0x1a1a1c, roughness: 0.42, metalness: 0.65, tile: 1 }); stdMat('cpChrome', { color: 0xd8dade, roughness: 0.12, metalness: 1.0, tile: 1 }, { noWet: true }); stdMat('cpBrass', { color: 0xc89a50, roughness: 0.25, metalness: 1.0, tile: 1 }, { noWet: true });
  stdMat('cpPorc', { color: 0xf8f6f0, roughness: 0.12, tile: 1 }, { noWet: true }); stdMat('cpMarble', { color: 0xece8e0, roughness: 0.2, tile: 1 }, { noWet: true }); stdMat('cpTerraPot', { color: 0xb8653c, roughness: 0.85, tile: 1 });
  stdMat('cpDark', { color: 0x2a2018, roughness: 0.9, tile: 1 }); stdMat('cpInterior', { color: 0x4a3c30, roughness: 0.95, tile: 1 }, { noWet: true }); stdMat('cpSoil', { color: 0x4a3626, roughness: 1, tile: 1 });
  stdMat('cpSilver', { color: 0xd4d6d8, roughness: 0.18, metalness: 1, tile: 1 }, { noWet: true });
  stdMat('cpGlassW', { color: 0xf4fbff, transparent: true, opacity: 0.18, roughness: 0.03, metalness: 0, envMapIntensity: 2.2, depthWrite: false, tile: 1, cast: false }, { noWet: true });
  stdMat('cpBottle', { color: 0x9ccfae, transparent: true, opacity: 0.42, roughness: 0.04, metalness: 0, envMapIntensity: 2.0, depthWrite: false, tile: 1, cast: false }, { noWet: true });
  CP.winU = { uWinL: { value: new THREE.Vector3(0.15, 0.17, 0.2) }, uWinN: { value: 0 } };
  stdMat('cpWindowG', { color: 0x07090a, roughness: 0.05, metalness: 0.1, envMapIntensity: 1.3, emissive: col(0xffffff), emissiveIntensity: 1, vertexColors: true, tile: 1 }, { key: 'cpwin', noWet: true, extraUniforms: CP.winU,
    vertPars: 'varying vec2 vWUv;\n', vertMain: 'vWUv = uv;', fragPars: 'varying vec2 vWUv; uniform vec3 uWinL; uniform float uWinN;\n', afterEmissive: CP_WIN_ROOM });
  stdMat('cpNews', { map: TEX.cpNews, roughness: 0.92, side: THREE.DoubleSide, tile: 1 }, { noWet: true }); stdMat('cpLabel', { map: TEX.cpLabel, roughness: 0.5, tile: 1 }, { noWet: true });
  stdMat('cpLemon', { color: 0xf2cc2a, roughness: 0.45, tile: 1 }); stdMat('cpCake', { color: 0x3a2014, roughness: 0.7, tile: 1 }, { key: 'cpck', noWet: true, extraUniforms: { tCake: { value: TEX.cpPhCake ? TEX.cpPhCake.map : null }, uHasCake: { value: TEX.cpPhCake ? 1 : 0 } }, fragPars: GLSL_NOISE + 'uniform sampler2D tCake; uniform float uHasCake;\n', mapFrag: '#include <map_fragment>\n{ float top = smoothstep(0.55, 0.85, (vec4(normalize(vNormal), 0.0) * viewMatrix).y); if (uHasCake > 0.5) { vec3 tc = pow(texture2D(tCake, vWPos.xz * 5.5).rgb, vec3(2.2)); vec2 cq = vWPos.xy * 900.0 + vWPos.z * 700.0; vec3 crumb = vec3(0.44, 0.22, 0.115) * (0.85 + 0.3 * vn(cq * 0.6)); crumb = mix(crumb, vec3(0.55, 0.44, 0.3), step(0.8, vn(cq * 2.1)) * 0.35); diffuseColor.rgb = mix(crumb, tc, top); } else { float sg = vn(vWPos.xz * 900.0) * 0.6 + vn(vWPos.xz * 2400.0) * 0.4; diffuseColor.rgb = mix(diffuseColor.rgb * (0.75 + 0.5 * vn(vWPos.xy * 600.0 + vWPos.z * 500.0)), vec3(0.92, 0.9, 0.86) * (0.8 + 0.25 * sg), top * smoothstep(0.25, 0.6, sg + 0.25)); } }' });
  stdMat('cpCoffee', { color: 0x2a1408, roughness: 0.15, tile: 1 }, { key: 'cpcf', noWet: true, fragPars: GLSL_NOISE, mapFrag: '#include <map_fragment>\n{ vec2 q = vWPos.xz * 140.0; float r = vn(q) * 0.55 + vn(q * 2.3 + 4.0) * 0.3 + vn(q * 6.0) * 0.15; vec2 c = vWPos.xz - vec2(' + cpEX + ', ' + cpEZ + '); float e = smoothstep(0.019, 0.028, length(c)); diffuseColor.rgb = mix(mix(vec3(0.36, 0.19, 0.08), vec3(0.52, 0.31, 0.14), smoothstep(0.3, 0.75, r)), vec3(0.2, 0.09, 0.035), e * 0.7); }' });
  // foliage: shared atlas, alpha-cut, swaying from aSw (0 = fixed, 1 = free end); cards carry their own phase
  CP.leafM = stdMat('cpLeaf', { map: TEX.cpLeaves, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.6, vertexColors: true, tile: 1 }, { key: 'cplf', trans: 0.6, vertPars: 'uniform float uTime; attribute float aSw; attribute float aPh; uniform float uGust;\n', vertMain: CP_SWAY, noWet: true, extraUniforms: CP.u });
  CP.leafM.userData.cpSway = true;
  if (TEX.cpTrees) { CP.treeM = stdMat('cpTree', { map: TEX.cpTrees, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.75, vertexColors: true, tile: 1 }, { key: 'cptr', trans: 0.55, vertPars: 'uniform float uTime; attribute float aSw; attribute float aPh; uniform float uGust;\n', vertMain: CP_SWAY, noWet: true, extraUniforms: CP.u }); }
}
// a room behind each pane (interior mapping): walls, tiled floor, beamed ceiling, a doorway and a picture, sheer curtains drawn to the sides.
// The pane's size and a per-window seed arrive in the vertex colour (w/4, h/4, seed); the room is lit by the daylight outside, or warmly at night.
const CP_WIN_ROOM = `{ vec3 wn = normalize((vec4(normalize(vNormal), 0.0) * viewMatrix).xyz); vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), wn)); vec3 vd = normalize(vWPos - cameraPosition);
  vec3 rd = vec3(dot(vd, T), vd.y, min(dot(vd, wn), -0.02)); float ww = vColor.r * 4.0, wh = vColor.g * 4.0, sd = vColor.b;
  vec3 ro = vec3((vWUv.x - 0.5) * ww, (vWUv.y - 0.5) * wh, 0.0); float RW = max(3.2, ww * 3.0), off = (sd - 0.5) * 0.9, yf = -wh * 0.5 - 0.85, D = 3.4 + sd * 1.6;
  vec3 bmin = vec3(-RW * 0.5 + off, yf, -D), bmax = vec3(RW * 0.5 + off, yf + 3.0, 0.0);
  vec3 tb = (vec3(rd.x > 0.0 ? bmax.x : bmin.x, rd.y > 0.0 ? bmax.y : bmin.y, bmin.z) - ro) / rd; float t = min(min(tb.x, tb.y), tb.z); vec3 hp = ro + rd * t;
  vec3 wallC = mix(vec3(0.92, 0.88, 0.79), vec3(0.82, 0.88, 0.84), step(0.55, fract(sd * 7.31))); vec3 rc;
  if (t >= tb.z - 1e-4) { rc = wallC; float dx = hp.x - off - (sd - 0.5) * 1.4; if (abs(dx) < 0.42 && hp.y < yf + 2.1) rc = vec3(0.14, 0.11, 0.09);
    vec2 pc = vec2(hp.x - off + (sd > 0.5 ? -1.0 : 1.0) * 0.95, hp.y - yf - 1.6); if (abs(pc.x) < 0.34 && abs(pc.y) < 0.24) rc = (abs(pc.x) > 0.3 || abs(pc.y) > 0.2) ? vec3(0.32, 0.22, 0.12) : mix(vec3(0.24, 0.4, 0.55), vec3(0.78, 0.62, 0.36), smoothstep(-0.05, 0.05, pc.y + pc.x * 0.3));
    if (hp.y < yf + 0.75 && abs(dx) > 0.6 && abs(dx) < 1.5) rc = vec3(0.36, 0.24, 0.15) * (0.85 + 0.15 * step(0.5, fract((hp.y - yf) * 2.6))); }
  else if (t >= tb.y - 1e-4) { if (rd.y < 0.0) { vec2 tq = hp.xz / 0.3; vec2 f = fract(tq); rc = vec3(0.52, 0.27, 0.15) * (0.88 + 0.12 * step(0.5, fract((floor(tq.x) + floor(tq.y)) * 0.5))) * (0.88 + 0.12 * smoothstep(0.0, 0.05, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)))); }
    else rc = vec3(0.94, 0.93, 0.89) * (abs(fract(hp.z / 0.75) - 0.5) < 0.07 ? 0.55 : 1.0); }
  else rc = wallC * 0.8;
  rc *= mix(1.0, 0.4, clamp(-hp.z / D, 0.0, 1.0));
  float ct = -0.08 / rd.z; vec3 cq = ro + rd * ct; float cur = smoothstep(ww * 0.12, ww * 0.19, abs(cq.x)) * step(abs(cq.y), wh * 0.5 + 0.15);
  vec3 lit = vec3(1.0, 0.7, 0.42) * uWinN * (0.8 + 0.4 * sd), curC = vec3(0.97, 0.95, 0.9) * (0.62 + 0.38 * sin(cq.x * 44.0 + sd * 9.0));
  totalEmissiveRadiance = mix(rc * (uWinL + lit), curC * (uWinL * 2.0 + lit), cur * 0.65); }`;
const CP_SWAY = `{ float t = uTime; float g = 0.55 + 0.45 * uGust; float s = sin(t * 1.3 + aPh) * 0.6 + sin(t * 2.9 + aPh * 1.7) * 0.3 + sin(t * 0.47 + aPh * 0.3) * 0.5;
  transformed += vec3(s * 0.05, sin(t * 3.7 + aPh * 2.0) * 0.012, s * 0.035 + 0.02 * g) * aSw * g; }`;
// ---------- small helpers ----------
function cpB(w, h, d, M, x, y, z, ry) { SB.add(boxF(w, h, d), M, mtx(x, y, z, 0, ry || 0, 0)); }
function cpLatheAt(pts, seg, M, x, y, z, s) { SB.add(latheG(pts, seg), M, mtx(x, y, z, 0, 0, 0, s || 1)); }
// foliage card builder: quads with atlas cell, sway weight and phase, collected into one mesh per material
function cpCards() { return { pos: [], uv: [], col: [], sw: [], ph: [], idx: [] }; }
function cpCard(C, cx, cy, cz, w, h, cell, rx, ry, rz, hang, tint) {
  const u0 = (cell % 3) / 3, v1 = 1 - Math.floor(cell / 3) / 3, v0 = v1 - 1 / 3, e = new THREE.Euler(rx, ry, rz, 'YXZ'), m = new THREE.Matrix4().makeRotationFromEuler(e), ph = Math.random() * TAU, n = C.pos.length / 3;
  const corners = hang ? [[-w / 2, 0], [w / 2, 0], [w / 2, -h], [-w / 2, -h]] : [[-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]], uvs = [[u0, v1], [u0 + 1 / 3, v1], [u0 + 1 / 3, v0], [u0, v0]];
  const tc = tint || [1, 1, 1]; corners.forEach(([a, b], k) => { const v = new THREE.Vector3(a, b, 0).applyMatrix4(m); C.pos.push(cx + v.x, cy + v.y, cz + v.z); C.uv.push(uvs[k][0], uvs[k][1]); C.col.push(tc[0], tc[1], tc[2]); C.sw.push(hang ? (k < 2 ? 0.1 : 1.0) : 0.55); C.ph.push(ph); });
  C.idx.push(n, n + 2, n + 1, n, n + 3, n + 2); }
function cpCardsMesh(C, M, cast) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(C.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(C.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C.col, 3));
  g.setAttribute('aSw', new THREE.Float32BufferAttribute(C.sw, 1)); g.setAttribute('aPh', new THREE.Float32BufferAttribute(C.ph, 1)); g.setIndex(C.idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * 0.4, Math.abs(n.getY(i)) * 0.6 + 0.5, n.getZ(i) * 0.4); // soft, sky-facing normals read better on foliage cards
  const mesh = new THREE.Mesh(g, M); mesh.castShadow = cast !== false; mesh.receiveShadow = true;
  if (cast !== false) { const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: M.map, alphaTest: 0.45, side: THREE.DoubleSide });
    dm.onBeforeCompile = sh => { sh.uniforms.uTime = SHU.uTime; sh.uniforms.uGust = CP.u.uGust; sh.vertexShader = 'uniform float uTime; uniform float uGust; attribute float aSw; attribute float aPh;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + CP_SWAY); }; mesh.customDepthMaterial = dm; }
  scene.add(mesh); return mesh; }
// ---------- the villa ----------
function cpWindow(x, y, z, nx, nz, w, h, shut) { // frame, sill, dark glass and painted shutters on a façade whose outward normal is (nx, nz)
  const ux = -nz, uz = nx, ry = Math.atan2(nx, nz), P = (du, dy, dn) => [x + ux * du + nx * dn, y + dy, z + uz * du + nz * dn];
  const Bx = (gw, gh, gd, M, du, dy, dn) => { const p = P(du, dy, dn); SB.add(boxF(Math.abs(nx) > 0.5 ? gd : gw, gh, Math.abs(nx) > 0.5 ? gw : gd), M, mtx(p[0], p[1], p[2])); };
  Bx(w + 0.3, 0.1, 0.16, MATS.cpCap, 0, -h / 2 - 0.05, 0.06); Bx(w + 0.24, 0.12, 0.1, MATS.cpCap, 0, h / 2 + 0.06, 0.03);
  for (const s of [-1, 1]) Bx(0.12, h, 0.1, MATS.cpCap, s * (w / 2 + 0.06), 0, 0.03);   // v60: jambs stop under the head (they ran into it, front faces coplanar)
  { const p = P(0, 0, 0.012); SB.add(planeUV(w, h, [0, 0, 1, 1]), MATS.cpWindowG, mtx(p[0], p[1], p[2], 0, ry, 0), { color: new THREE.Color(w / 4, h / 4, cpHash(x * 3.1 + y, z * 1.7 - y)) }); }
  const hu = s => TEX.cpPhShutter ? (s < 0 ? [0, 0, 0.5, 1] : [0.5, 0, 1, 1]) : [0, 0, 1, 1];
  if (shut === 'closed') for (const s of [-1, 1]) { const p = P(s * w / 4, 0, 0.03); SB.add(planeUV(w / 2, h, hu(s)), MATS.cpShutter, mtx(p[0], p[1], p[2], 0, ry, 0)); }
  else for (const s of [-1, 1]) { const p = P(s * (w / 2 + 0.13 + w / 4), 0, 0.03); SB.add(planeUV(w / 2, h, hu(s)), MATS.cpShutter, mtx(p[0], p[1], p[2], 0, ry, 0)); }
}
function buildCpVilla() {
  const PL0 = MATS.cpPlaster, ST = MATS.cpCap;
  // left block (façade at x = -7.2), with a doorway into a dim room at z ~ 1.6
  cpB(4.3, 7.6, 7.35, PL0, -9.35, 3.8, -2.725); cpB(4.3, 7.6, 7.95, PL0, -9.35, 3.8, 6.225); cpB(4.3, 5.1, 1.3, PL0, -9.35, 5.05, 1.6);
  { const fl = planeM(4.0, 1.3); fl.rotateX(-PI / 2); SB.add(fl, MATS.cpTerra, mtx(-9.3, 0.005, 1.6)); SB.add(new THREE.PlaneGeometry(1.3, 2.5), MATS.cpInterior, mtx(-11.2, 1.25, 1.6, 0, PI / 2, 0)); }
  // door surround (v60: the jambs stop under the head, and both stand on the façade instead of 2 cm into it, where they shared faces with the reveal and soffit)
  cpB(0.10, 2.5, 0.14, ST, -7.15, 1.25, 0.88); cpB(0.10, 2.5, 0.14, ST, -7.15, 1.25, 2.32); cpB(0.10, 0.2, 1.58, ST, -7.15, 2.6, 1.6);
  for (const [z, y, sh] of [[-3.8, 1.55, 'open'], [4.4, 1.55, 'open'], [-3.8, 4.9, 'open'], [1.6, 4.9, 'closed'], [4.4, 4.9, 'open']]) cpWindow(-7.2, y, z, 1, 0, 1.0, 1.45, sh);
  cpB(0.06, 0.32, 16.4, ST, -7.17, 0.16, 1.8); cpB(0.12, 0.16, 16.6, ST, -7.14, 7.55, 1.8); cpB(4.6, 0.5, 16.6, PL0, -9.35, 7.85, 1.8);
  // back block (façade at z = 6.2): café doorway, a window and the counter recess
  cpB(15.2, 6.2, 4.3, PL0, 0.4, 3.1, 8.35); cpB(15.4, 0.4, 4.5, PL0, 0.4, 6.4, 8.35); cpB(15.3, 0.28, 0.1, ST, 0.4, 0.14, 6.17);
  cpWindow(4.6, 1.6, 6.2, 0, -1, 1.0, 1.45, 'open'); cpWindow(4.6, 4.4, 6.2, 0, -1, 1.0, 1.4, 'open'); cpWindow(-4.8, 4.4, 6.2, 0, -1, 1.0, 1.4, 'closed'); cpWindow(0.0, 4.4, 6.2, 0, -1, 1.0, 1.4, 'open');
  // corner pilaster
  cpB(0.36, 7.6, 0.36, ST, -7.2, 3.8, 6.2);
  // villa roofline: a small whitewashed vault on the left block, as on Capri's old houses
  { const v = new THREE.CylinderGeometry(2.0, 2.0, 5.0, 20, 1, false, -PI / 2, PI); v.rotateX(PI / 2); SB.add(v, PL0, mtx(-9.35, 8.1, -2.6, 0, 0, 0, 1, 0.45, 1)); }
  CP.lamps.push([-7.05, 2.45, -1.2], [-7.05, 2.45, 4.0], [2.8, 2.6, 6.05], [-6.0, 2.6, 6.05]);
  for (const [x, y, z] of CP.lamps) { const ax = Math.abs(x + 7.05) < 0.1; cpB(ax ? 0.18 : 0.12, 0.12, ax ? 0.12 : 0.18, MATS.cpIron, x - (ax ? -0.08 : 0), y + 0.32, z - (ax ? 0 : 0.06));
    cpLatheAt([[0, 0], [0.09, 0], [0.11, 0.05], [0.1, 0.22], [0.13, 0.26], [0.02, 0.32], [0, 0.32]], 8, MATS.cpIron, x + (ax ? 0.2 : 0), y - 0.05, z - (ax ? 0 : 0.2), 1);
    cpLatheAt([[0, 0.05], [0.085, 0.05], [0.085, 0.21], [0, 0.21]], 8, MATS.lampShade, x + (ax ? 0.2 : 0), y - 0.05, z - (ax ? 0 : 0.2), 1);
    halo(x + (ax ? 0.2 : 0), y + 0.08, z - (ax ? 0 : 0.2), 0.9, [1, 0.72, 0.42], 3); }
  PL.cpLampL = [-6.7, 2.4, 1.2]; PL.cpLampB = [-1.6, 2.5, 5.6];
}
// ---------- pergola, parapet and floor ----------
// a square pier turned like a lathe: each profile point is [half-width, height]; four mitred faces, metric UVs, smooth normals
// across shallow bends of the profile so the tori and the ovolo read as rounded mouldings
function cpSqLathe(prof, smoothDeg) {
  const n = prof.length, pos = [], nor = [], uv = [], idx = [], sn = [], s = [0], ct = Math.cos((smoothDeg || 40) * DEG);
  for (let i = 0; i < n - 1; i++) { const dr = prof[i + 1][0] - prof[i][0], dy = prof[i + 1][1] - prof[i][1], L = Math.hypot(dr, dy) || 1; sn.push([dy / L, -dr / L]); s.push(s[i] + L); }
  const nrm = (a, b) => { const x = a[0] + b[0], y = a[1] + b[1], L = Math.hypot(x, y) || 1; return [x / L, y / L]; }, dt = (a, b) => a[0] * b[0] + a[1] * b[1];
  for (let f = 0; f < 4; f++) { const a = f * PI / 2, nx = Math.sin(a), nz = Math.cos(a), tx = Math.cos(a), tz = -Math.sin(a);
    for (let i = 0; i < n - 1; i++) { if (s[i + 1] - s[i] < 1e-6) continue;
      const nA = i > 0 && dt(sn[i - 1], sn[i]) > ct ? nrm(sn[i - 1], sn[i]) : sn[i], nB = i < n - 2 && dt(sn[i], sn[i + 1]) > ct ? nrm(sn[i], sn[i + 1]) : sn[i], b = pos.length / 3;
      for (const [k, sd] of [[i, -1], [i, 1], [i + 1, 1], [i + 1, -1]]) { const r = prof[k][0], y = prof[k][1], q = k === i ? nA : nB;
        pos.push(nx * r + tx * r * sd, y, nz * r + tz * r * sd); nor.push(nx * q[0], q[1], nz * q[0]); uv.push(r * sd + f * 0.61, s[k]); }
      idx.push(b, b + 1, b + 2, b, b + 2, b + 3); } }
  { const r = prof[n - 1][0], y = prof[n - 1][1], b = pos.length / 3; for (const [x, z] of [[-r, r], [r, r], [r, -r], [-r, -r]]) { pos.push(x, y, z); nor.push(0, 1, 0); uv.push(x, z); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }
function cpPierGeo() { // plinth, torus and cove at the foot; a slightly tapering shaft; astragal, neck, ovolo and abacus at the head (2.68 m)
  const P = [], pt = (r, y) => P.push([r, y]), arc = (cr, cy, rad, a0, a1, k) => { for (let i = 0; i <= k; i++) { const a = (a0 + (a1 - a0) * i / k) * DEG; P.push([cr + Math.cos(a) * rad, cy + Math.sin(a) * rad]); } };
  pt(0.29, 0); pt(0.29, 0.15); pt(0.25, 0.15); arc(0.233, 0.19, 0.04, -65, 90, 8); pt(0.21, 0.23); pt(0.21, 0.244); arc(0.21, 0.27, 0.026, -90, -180, 5);
  pt(0.181, 1.3); pt(0.178, 2.28); arc(0.178, 2.303, 0.023, -90, 90, 7); pt(0.176, 2.326); pt(0.176, 2.43); pt(0.19, 2.43); pt(0.19, 2.444);
  arc(0.19, 2.524, 0.08, -90, 0, 8); pt(0.284, 2.524); pt(0.284, 2.638); pt(0.296, 2.638); pt(0.296, 2.68);
  return cpSqLathe(P, 42); }
function buildCpTerrace() {
  { const fl = planeM(14.8, 12.6); fl.rotateX(-PI / 2); SB.add(fl, MATS.cpTerra, mtx(0.2, 0, -0.1)); }
  // low stone parapet with a smooth cap, along the sea (front) and the sunset side (right)
  cpB(15.2, 0.7, 0.5, MATS.cpStone, 0.3, 0.35, -6.4); cpB(15.4, 0.08, 0.62, MATS.cpCap, 0.3, 0.74, -6.4);
  // v60: the front run owns the corner and the side run starts 2 mm inside it (both used to reach past the corner, so their
  // caps' tops overlapped coplanar there and flickered in the headset)
  cpB(0.5, 0.7, 6.2 + 6.148, MATS.cpStone, 7.65, 0.35, (6.2 - 6.148) / 2); cpB(0.62, 0.08, 6.3 + 6.088, MATS.cpCap, 7.65, 0.74, (6.3 - 6.088) / 2);
  colRect(0.3, -6.4, 7.6, 0.3, 0, 'wall'); colRect(7.65, -0.1, 0.3, 6.4, 0, 'wall');
  // pergola: two pairs of pale limestone piers with moulded bases and capitals, set wide so they frame the view rather than cut it,
  // carrying heavy weathered timber beams (the left ends bear on the villa wall) and a run of rafters under the bougainvillea
  const CX = CP.colX, CZ = [-5.55, -1.75], pier = cpPierGeo();
  for (const x of CX) for (const z of CZ) { SB.add(pier, MATS.cpLime, mtx(x, 0, z)); colRect(x, z, 0.29, 0.29, 0, 'col'); }
  const bx0 = -7.1, bx1 = CX[1] + 0.95; CP.beamTop = 2.68 + 0.32;
  for (const z of CZ) { cpB(bx1 - bx0, 0.32, 0.26, MATS.cpBeam, (bx0 + bx1) / 2, 2.68 + 0.16, z); cpB(0.22, 0.12, 0.22, MATS.cpBeam, bx1 - 0.11, 2.62, z); }
  for (let x = -6.85; x <= bx1 - 0.25; x += 0.55) { cpB(0.1, 0.18, 4.75, MATS.cpBeam, x, CP.beamTop + 0.09, -3.675); }
  cpB(0.14, 0.2, 4.9, MATS.cpBeam, -7.05, CP.beamTop - 0.1, -3.65);
  CP.perg = { x0: -7.0, x1: bx1 - 0.15, z0: -6.05, z1: -1.3, y: CP.beamTop + 0.18 };
  // festoon lights along both beams and across the middle
  const bulbs = []; for (const z of CZ) for (let x = -6.8; x <= bx1 - 0.3; x += 0.62) bulbs.push([x, 2.6 - 0.08 * Math.sin((x + 6.8) / 1.24 * PI) ** 2, z + (z < -3 ? 0.2 : -0.2)]);
  const bg = new THREE.SphereGeometry(0.035, 8, 6); for (const b of bulbs) { SB.add(bg, MATS.bulbStr, mtx(b[0], b[1], b[2])); halo(b[0], b[1], b[2], 0.32, [1, 0.78, 0.5], 0); }
  for (let i = 0; i < bulbs.length - 1; i++) { const a = bulbs[i], b = bulbs[i + 1]; if (Math.abs(a[2] - b[2]) > 0.1) continue; addRod(SB, MATS.cpIron, [a[0], a[1] + 0.03, a[2]], [b[0], b[1] + 0.03, b[2]], 0.004, 3); }
  PL.cpStr1 = [-3.5, 2.5, -3.7]; PL.cpStr2 = [2.4, 2.5, -3.7];
}
// ---------- tables, chairs, tablecloths ----------
function cpTablecloth(x, z, ry, H) { // a small cream square cloth over a round table, corners hanging and free to lift in the wind
  const g = new THREE.PlaneGeometry(0.98, 0.98, 40, 40); g.rotateX(-PI / 2); const p = g.attributes.position, hang = new Float32Array(p.count), tu = g.attributes.uv; for (let i = 0; i < tu.count; i++) tu.setXY(i, tu.getX(i) * 9, tu.getY(i) * 9);
  for (let i = 0; i < p.count; i++) { const px = p.getX(i), pz = p.getZ(i), r = Math.hypot(px, pz), over = Math.max(0, r - 0.362), k = Math.min(over / 0.36, 1);
    const fold = 0.012 * Math.sin(Math.atan2(pz, px) * 9 + r * 6); const nx = px - (px / (r + 1e-5)) * over * 0.55 * k, nz = pz - (pz / (r + 1e-5)) * over * 0.55 * k;
    p.setXYZ(i, nx, -over * 0.92 + fold * k, nz); hang[i] = k; }
  g.setAttribute('aSw', new THREE.BufferAttribute(hang, 1)); const ph = new Float32Array(p.count).fill(Math.random() * TAU); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, CP.clothM); m.position.set(x, H + 0.004, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; scene.add(m); }
function cpChair(x, z, ry, woven, noCol) {
  const S = SB, M = MATS.cpIron, c = Math.cos(ry), s = Math.sin(ry), L = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  if (woven) { const pts = [[0, 0], [0.2, 0], [0.21, 0.02]]; cpB(0.44, 0.04, 0.42, MATS.rattan || MATS.cpWood, x, 0.45, z, ry);
    for (const [dx, dz] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) { const p = L(dx, dz); S.add(cylG(0.016, 0.016, 0.45, 6), MATS.cpWood, mtx(p[0], 0.225, p[1])); }
    { const p = L(0, 0.2); S.add(boxF(0.44, 0.42, 0.03), MATS.rattan || MATS.cpWood, mtx(p[0], 0.7, p[1], -0.12, ry, 0)); } colRect(x, z, 0.24, 0.24, ry, 'chair'); return; }
  for (const [dx, dz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.19], [0.19, 0.19]]) { const p = L(dx, dz), q = L(dx * 1.12, dz * 1.15); addRod(S, M, [q[0], 0.0, q[1]], [p[0], 0.44, p[1]], 0.011, 6); }
  for (const [a, b] of [[[-0.19, -0.18], [0.19, -0.18]], [[0.19, -0.18], [0.19, 0.19]], [[0.19, 0.19], [-0.19, 0.19]], [[-0.19, 0.19], [-0.19, -0.18]]]) { const p = L(...a), q = L(...b); addRod(S, M, [p[0], 0.44, p[1]], [q[0], 0.44, q[1]], 0.01, 5); addRod(S, M, [p[0], 0.18, p[1]], [q[0], 0.18, q[1]], 0.006, 4); }
  for (const dx of [-0.19, 0.19]) { const p = L(dx, 0.19), q = L(dx * 0.95, 0.27); addRod(S, M, [p[0], 0.44, p[1]], [q[0], 0.92, q[1]], 0.01, 5); }
  { const p = L(-0.18, 0.27), q = L(0.18, 0.27); addRod(S, M, [p[0], 0.92, p[1]], [q[0], 0.92, q[1]], 0.01, 5); addRod(S, M, [p[0], 0.62, p[1]], [q[0], 0.62, q[1]], 0.008, 5); }
  for (let k = 0; k < 3; k++) { const pts = []; for (let t = 0; t <= 1.001; t += 0.1) { const a = t * TAU * 0.85, r = 0.055 * (1 - t * 0.6); const p = L((k - 1) * 0.11 + Math.cos(a) * r, 0.25 + Math.sin(a) * 0.012); pts.push(new THREE.Vector3(p[0], 0.77 + Math.sin(a) * r, p[1])); }
    S.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.006, 4, false), M, new THREE.Matrix4()); }
  { const g = roundBoxG(0.42, 0.06, 0.4, 0.025, 3), uv = g.attributes.uv, pp = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 0.42 * 3.0, pp.getZ(i)); S.add(g, MATS.cpStripe, mtx(x, 0.48, z, 0, ry, 0)); }
  if (!noCol) colRect(x, z, 0.24, 0.24, ry, 'chair');
}
function cpTable(x, z, cloth) { const H = 0.74; SB.add(cylG(0.34, 0.34, 0.025, 28), MATS.cpMarble, mtx(x, H - 0.012, z)); SB.add(cylG(0.022, 0.03, H - 0.03, 8), MATS.cpIron, mtx(x, (H - 0.03) / 2, z));
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3; addRod(SB, MATS.cpIron, [x, 0.12, z], [x + Math.cos(a) * 0.26, 0.0, z + Math.sin(a) * 0.26], 0.012, 5); }
  if (cloth) cpTablecloth(x, z, rnd(-0.2, 0.2) + PI / 4, H); colRect(x, z, 0.34, 0.34, 0, 'table'); }
function buildCpTables() {
  CP.clothM = texMat('cpCloth', 'cpLinen', { tile: 0.3, side: THREE.DoubleSide }, { key: 'cpcl', trans: 0.4, vertPars: 'uniform float uTime; attribute float aSw; attribute float aPh; uniform float uGust;\n', vertMain: '{ float t = uTime; float g = 0.35 + 0.65 * uGust; transformed.y += (sin(t * 2.1 + aPh + position.x * 4.0) * 0.012 + sin(t * 3.7 + position.z * 6.0) * 0.006) * aSw * aSw * g; transformed.xz += normalize(position.xz + vec2(1e-4)) * sin(t * 1.7 + aPh) * 0.02 * aSw * aSw * g; }', extraUniforms: CP.u });
  const T = [[CP.table[0], CP.table[1], [[CP.table[0], CP.table[1] + 0.64, 0, false, true], [CP.table[0] + 0.68, CP.table[1] - 0.02, PI / 2, true]]], [2.9, -4.35, [[2.9, -3.7, 0], [3.58, -4.4, PI / 2]]], [-4.35, -4.3, [[-4.35, -3.65, 0], [-5.02, -4.38, -PI / 2]]],
    [3.5, -0.35, [[3.5, 0.32, 0], [2.85, -0.4, -PI / 2], [4.15, -0.35, PI / 2]]], [-3.1, 0.7, [[-3.1, 1.36, 0], [-3.1, 0.04, PI, true]]]];
  for (const [x, z, chairs] of T) { cpTable(x, z, true); for (const [cx, cz, ry, wv, nc] of chairs) cpChair(cx, cz, ry, wv, nc); }
}
// ---------- the counter under its awning ----------
function buildCpCounter() {
  const x0 = -0.2, z = 5.82; cpB(2.9, 0.92, 0.62, MATS.cpWood, x0, 0.46, z); { const g = planeUV(2.8, 0.78, [0, 0, 2.8 / 0.8, 0.78 / 0.8]); SB.add(g, MATS.cpMajolica, mtx(x0, 0.48, z - 0.315, 0, PI, 0)); }
  cpB(3.0, 0.05, 0.7, MATS.cpMarble, x0, 0.945, z - 0.03); colRect(x0, z, 1.5, 0.36, 0, 'counter');
  // espresso machine: polished body, three groups, warming tray of cups
  const ex = x0 + 0.55, ey = 0.97, ez = z + 0.04; cpB(0.66, 0.42, 0.44, MATS.cpChrome, ex, ey + 0.21, ez); cpB(0.7, 0.04, 0.48, MATS.cpBrass, ex, ey + 0.44, ez); cpB(0.62, 0.05, 0.3, MATS.cpChrome, ex, ey + 0.03, ez - 0.22);
  for (let k = -1; k <= 1; k++) { cpLatheAt([[0, 0], [0.045, 0], [0.05, 0.06], [0.03, 0.08], [0, 0.08]], 12, MATS.cpChrome, ex + k * 0.2, ey + 0.2, ez - 0.25, 1); addRod(SB, MATS.cpDark, [ex + k * 0.2, ey + 0.2, ez - 0.27], [ex + k * 0.2, ey + 0.21, ez - 0.42], 0.012, 6); }
  addRod(SB, MATS.cpChrome, [ex + 0.36, ey + 0.32, ez - 0.2], [ex + 0.4, ey + 0.08, ez - 0.3], 0.007, 6); cpLatheAt([[0, 0], [0.045, 0], [0.045, 0.012], [0, 0.012]], 16, MATS.cpPorc, ex - 0.1, ey + 0.38, ez - 0.22, 1);
  for (let i = 0; i < 12; i++) for (let l = 0; l < 2; l++) cpLatheAt(CP_CUP, 12, MATS.cpPorc, ex - 0.27 + (i % 6) * 0.1, ey + 0.46 + l * 0.055, ez - 0.08 + Math.floor(i / 6) * 0.13, 1);
  // stacked saucers, glasses, sugar, and a little pastry case
  for (let i = 0; i < 8; i++) cpLatheAt([[0, 0], [0.065, 0.004], [0.072, 0.012], [0.07, 0.014], [0, 0.008]], 16, MATS.cpPorc, x0 - 0.35, 0.97 + i * 0.012, z - 0.12, 1);
  for (let i = 0; i < 5; i++) cpLatheAt([[0, 0], [0.032, 0], [0.036, 0.1], [0.034, 0.1], [0.03, 0.004], [0, 0.004]], 10, MATS.cpGlassW, x0 - 0.05 + (i % 3) * 0.08, 0.97, z + 0.12 - Math.floor(i / 3) * 0.08, 1);
  { const px = x0 - 1.0, pz = z - 0.08; cpB(0.62, 0.02, 0.36, MATS.cpWood, px, 0.98, pz); SB.add(new THREE.BoxGeometry(0.6, 0.26, 0.34), MATS.cpGlassW, mtx(px, 1.12, pz));
    for (let i = 0; i < 6; i++) { const sx = px - 0.21 + (i % 3) * 0.21, sz = pz - 0.07 + Math.floor(i / 3) * 0.14; if (i < 3) { const g = new THREE.SphereGeometry(0.05, 12, 8, 0, TAU, 0, PI / 2); SB.add(g, stdMat('cpPastry' + i, { color: [0xd8a058, 0xc88a40, 0xe2b870][i], roughness: 0.6, tile: 1 }, { noWet: true }), mtx(sx, 0.99, sz, 0, 0, 0, 1, 0.7, 1.25)); }
      else SB.add(new THREE.CylinderGeometry(0.04, 0.045, 0.06, 12), MATS.cpCake, mtx(sx, 1.02, sz)); } }
  // shelves of glasses and bottles on the wall behind
  for (const y of [1.55, 1.9]) { cpB(2.2, 0.03, 0.2, MATS.cpWood, x0, y, 6.1); for (let i = 0; i < 9; i++) cpLatheAt([[0, 0], [0.028, 0], [0.032, 0.09], [0.03, 0.09], [0.026, 0.004], [0, 0.004]], 8, MATS.cpGlassW, x0 - 0.95 + i * 0.24, y + 0.015, 6.08, 1); }
  // striped awning with a scalloped edge, gently lifting
  { const g = new THREE.PlaneGeometry(3.4, 1.15, 24, 8), p = g.attributes.position, sw = new Float32Array(p.count), ph = new Float32Array(p.count).fill(1.3);
    for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getY(i) / 1.15 + 0.5; p.setXYZ(i, u, -0.0 - (1 - v) * 0.42, -(1 - v) * 1.07 + 0.02 * Math.sin(u * 3)); sw[i] = (1 - v) * (1 - v); }
    g.setAttribute('aSw', new THREE.BufferAttribute(sw, 1)); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1)); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 7, uv.getY(i));
    g.computeVertexNormals(); const m = new THREE.Mesh(g, stdMat('cpAwn', { map: TEX.cpStripe, roughness: 0.85, side: THREE.DoubleSide, tile: 1 }, { key: 'cpaw', trans: 0.55, vertPars: 'uniform float uTime; attribute float aSw; attribute float aPh; uniform float uGust;\n', vertMain: '{ float t = uTime; float g = 0.3 + 0.7 * uGust; transformed.y += (sin(t * 1.9 + position.x * 2.0) * 0.02 + sin(t * 4.3 + position.x * 5.0) * 0.006) * aSw * g; }', extraUniforms: CP.u }));
    m.position.set(x0, 2.7, 6.18); m.castShadow = true; m.receiveShadow = true; scene.add(m);
    const sc = new THREE.Shape(); sc.moveTo(-1.7, 0); for (let i = 0; i <= 12; i++) { const xx = -1.7 + i * 3.4 / 12; sc.absarc(xx + 3.4 / 24, 0, 3.4 / 24, PI, 0, true); } sc.lineTo(1.7, 0.12); sc.lineTo(-1.7, 0.12); const sg = new THREE.ShapeGeometry(sc, 4); const suv = sg.attributes.uv, sp = sg.attributes.position; for (let i = 0; i < suv.count; i++) suv.setXY(i, (sp.getX(i) + 1.7) / 3.4 * 7, 0.5);
    const sm = new THREE.Mesh(sg, MATS.cpAwn); sm.position.set(x0, 2.7 - 0.42 - 0.12, 6.18 - 1.07); sm.castShadow = true; scene.add(sm); CP.awnScal = sm; }
  PL.cpCounter = [x0, 2.3, 5.4];
}
const CP_CUP = [[0, 0], [0.022, 0], [0.026, 0.006], [0.032, 0.045], [0.033, 0.055], [0.03, 0.055], [0.028, 0.012], [0, 0.01]];
// ---------- the main table, set for one ----------
function buildCpMainSet() {
  const [tx, tz] = CP.table, H = 0.745, S = SB;
  // espresso on its saucer, with a spoon
  const ex = tx - 0.1, ez = tz + 0.12; cpLatheAt([[0, 0], [0.06, 0.003], [0.068, 0.012], [0.066, 0.014], [0.024, 0.006], [0, 0.006]], 24, MATS.cpPorc, ex, H, ez, 1);
  cpLatheAt(CP_CUP, 20, MATS.cpPorc, ex, H + 0.006, ez, 1); { const g = new THREE.TorusGeometry(0.014, 0.0035, 6, 12, PI * 1.2); S.add(g, MATS.cpPorc, mtx(ex + 0.034, H + 0.038, ez, 0, 0, -PI * 0.6)); }
  { const g = new THREE.CircleGeometry(0.029, 20); g.rotateX(-PI / 2); S.add(g, MATS.cpCoffee, mtx(ex, H + 0.052, ez)); }
  { const g = new THREE.BoxGeometry(0.075, 0.003, 0.008); S.add(g, MATS.cpSilver, mtx(ex + 0.02, H + 0.016, ez + 0.045, 0, 0.6, 0)); }
  CP.steamAt = [ex, H + 0.058, ez];
  // lemon granita: tall glass, frosted ice, lemon slice on the rim, condensation
  const gx = tx + 0.12, gz = tz + 0.02; CP.granita = [gx, H, gz];
  cpLatheAt([[0, 0], [0.03, 0], [0.031, 0.012], [0.026, 0.02], [0.028, 0.12], [0.036, 0.17], [0.0345, 0.17], [0.0265, 0.12], [0.0245, 0.02], [0, 0.016]], 24, MATS.cpFrostGlass, gx, H, gz, 1);
  cpLatheAt([[0, 0.02], [0.024, 0.02], [0.026, 0.12], [0.034, 0.16], [0.03, 0.175], [0.015, 0.182], [0, 0.183]], 20, MATS.cpGranita, gx, H, gz, 1);
  { const g = new THREE.CylinderGeometry(0.024, 0.024, 0.005, 20); S.add(g, MATS.cpLemonSlice, mtx(gx + 0.026, H + 0.175, gz, 0, 0.3, 1.25)); }
  addRod(S, MATS.cpSilver, [gx - 0.01, H + 0.14, gz + 0.005], [gx - 0.03, H + 0.24, gz + 0.01], 0.0025, 4);
  // torta caprese on a plate, with a small fork
  const px = tx + 0.0, pz = tz - 0.12; cpLatheAt([[0, 0], [0.075, 0.002], [0.095, 0.012], [0.093, 0.014], [0.07, 0.006], [0, 0.006]], 28, MATS.cpPorc, px, H, pz, 1);
  { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.085, -0.03); sh.absarc(0, 0, 0.09, -0.34, 0.34, false); sh.lineTo(0, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.032, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2, curveSegments: 8 }); g.rotateX(-PI / 2); g.translate(-0.04, 0, 0);
    S.add(g, MATS.cpCake, mtx(px, H + 0.009, pz, 0, 0.5, 0)); }
  { const g = new THREE.BoxGeometry(0.11, 0.003, 0.012); S.add(g, MATS.cpSilver, mtx(px + 0.065, H + 0.012, pz + 0.04, 0, -0.9, 0)); }
  // sparkling water: bottle with a label, and a tumbler with bubbles
  const bx = tx + 0.2, bz = tz - 0.14; cpLatheAt([[0, 0], [0.034, 0], [0.036, 0.01], [0.036, 0.17], [0.03, 0.2], [0.014, 0.24], [0.012, 0.27], [0.014, 0.275], [0, 0.275]], 24, MATS.cpBottle, bx, H, bz, 1);
  { const g = new THREE.CylinderGeometry(0.0365, 0.0365, 0.07, 24, 1, true, -1.2, 2.4); S.add(g, MATS.cpLabel, mtx(bx, H + 0.09, bz, 0, PI * 0.15, 0)); }
  cpLatheAt([[0, 0], [0.03, 0], [0.034, 0.1], [0.0325, 0.1], [0.0285, 0.004], [0, 0.004]], 20, MATS.cpGlassW, bx - 0.09, H, bz + 0.05, 1); cpLatheAt([[0, 0.005], [0.028, 0.005], [0.031, 0.07], [0, 0.07]], 18, MATS.cpWater, bx - 0.09, H, bz + 0.05, 1);
  // lemons from the terrace's own trees (scans, Poly Haven)
  for (const [dx, dy, dz, a] of [[0.02, 0.031, -0.2, 0.4], [0.085, 0.031, -0.235, 2.2], [0.05, 0.031, -0.265, 1.2]]) photoPut('lemon', 0, 0, 0, 0, 1, null, { cluster: 'cptable', m: mtx(tx + dx - 0.045 * Math.sin(a), H + dy, tz + dz - 0.045 * Math.cos(a), PI / 2, 0, -a, 0.95, 0.95, 0.95) });
  // a single flower in a little ceramic vase
  const vx = tx - 0.22, vz = tz - 0.1; cpLatheAt([[0, 0], [0.025, 0], [0.032, 0.03], [0.022, 0.07], [0.012, 0.09], [0.016, 0.1], [0, 0.1]], 16, stdMat('cpVase', { color: 0x2f5f9a, roughness: 0.15, tile: 1 }, { noWet: true }), vx, H, vz, 1);
  addRod(S, stdMat('cpStem', { color: 0x3c6a28, roughness: 0.7, tile: 1 }), [vx, H + 0.09, vz], [vx + 0.01, H + 0.2, vz + 0.005], 0.0018, 4);
  for (let k = 0; k < 7; k++) { const g = new THREE.SphereGeometry(0.014, 8, 6); S.add(g, stdMat('cpPetal', { color: 0xfff6ee, roughness: 0.5, tile: 1 }, { noWet: true, trans: 0.6 }), mtx(vx + 0.01 + Math.cos(k * 0.9) * 0.01, H + 0.205, vz + 0.005 + Math.sin(k * 0.9) * 0.01, 0.3 * Math.cos(k), 0, 0.3 * Math.sin(k), 1, 0.35, 1)); }
  { const g = new THREE.SphereGeometry(0.006, 8, 6); S.add(g, MATS.cpLemon, mtx(vx + 0.01, H + 0.212, vz + 0.005)); }
  // folded newspaper, napkin and teaspoon
  { const g = planeUV(0.2, 0.28, [0, 0, 1, 1]); g.rotateX(-PI / 2); S.add(g, MATS.cpNews, mtx(tx + 0.21, H + 0.006, tz + 0.15, 0, 0.35, 0)); const g2 = planeUV(0.2, 0.28, [0.02, 0.05, 0.98, 0.95]); g2.rotateX(-PI / 2); S.add(g2, MATS.cpNews, mtx(tx + 0.215, H + 0.011, tz + 0.152, 0.02, 0.33, 0)); }
  { const g = roundBoxG(0.1, 0.008, 0.16, 0.003, 2); S.add(g, MATS.cpLinen, mtx(tx - 0.25, H + 0.004, tz + 0.12, 0, -0.2, 0)); const sp = new THREE.BoxGeometry(0.11, 0.003, 0.01); S.add(sp, MATS.cpSilver, mtx(tx - 0.25, H + 0.011, tz + 0.12, 0, -0.2 + PI / 2, 0)); }
}
// ---------- plants: lemon trees, rosemary, jasmine and bougainvillea ----------
function cpPot(x, z, r, h) { if (!photoPut('claypot', 0, 0, 0, 0, 1, null, { m: mtx(x, 0, z, 0, x * 5, 0, r * 2.16 / 0.266, h / 0.222, r * 2.16 / 0.266) })) { const g = latheG([[0, 0], [r * 0.7, 0], [r * 0.85, h * 0.5], [r, h * 0.92], [r * 1.08, h * 0.95], [r * 1.08, h], [r * 0.95, h], [0, h * 0.94]], 20), uv = g.attributes.uv, k = Math.max(1, Math.round(TAU * r / 0.42)); for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * k); SB.add(g, MATS.cpTerraPot, mtx(x, 0, z)); } { const g = new THREE.CircleGeometry(r * 0.94, 20); g.rotateX(-PI / 2); SB.add(g, MATS.cpSoil, mtx(x, h * 0.93, z)); } colRect(x, z, r, r, 0, 'pot'); }
function cpOrcio(x, z, k) { // a tall bellied terracotta jar with a rolled lip; returns the soil height
  const P = [[0, 0], [0.16, 0], [0.24, 0.12], [0.31, 0.32], [0.335, 0.48], [0.315, 0.62], [0.26, 0.74], [0.21, 0.8], [0.2, 0.83], [0.235, 0.85], [0.24, 0.885], [0.225, 0.9], [0.19, 0.895], [0, 0.88]].map(p => [p[0] * k, p[1] * k]);
  const g = latheG(P, 24), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 5); SB.add(g, MATS.cpTerraPot, mtx(x, 0, z));
  { const c = new THREE.CircleGeometry(0.19 * k, 16); c.rotateX(-PI / 2); SB.add(c, MATS.cpSoil || MATS.cpWood, mtx(x, 0.86 * k, z)); } return 0.86 * k; }
function buildCpPlants() {
  const C = cpCards(), lem = [];
  // v67: the lemon trees in 3-D (they were clusters of leaf cards)
  const tree = (x, z, hgt, y0, rr0) => { kitShrub(SB, x, y0, z, { kind: 'citrus', h: hgt, r: 0.62 * (rr0 || 1), n: 650, lemon: true, fruit: 22 }); };   // v84: 650 leaves (was 1100; headset budget)
  const treeOld = (x, z, hgt, y0, rr0) => { SB.add(cylG(0.035, 0.05, hgt * 0.55, 6), MATS.cpWood, mtx(x, y0 + hgt * 0.27, z)); const cy = y0 + hgt * 0.62, R = rr0 || 1;
    for (let i = 0; i < 150 * R; i++) { const a = rnd(TAU), b = Math.acos(rnd(-0.9, 1)), rr = rnd(0.25, 0.62) * R, px = x + Math.sin(b) * Math.cos(a) * rr, py = cy + Math.cos(b) * rr * 0.85, pz = z + Math.sin(b) * Math.sin(a) * rr; cpCard(C, px, py, pz, rnd(0.22, 0.32), rnd(0.22, 0.32), 3, rnd(-1, 1), rnd(TAU), rnd(-1, 1), false, [rnd(0.85, 1.05), rnd(0.9, 1.05), 1]); }
    for (let i = 0; i < 34 * R; i++) { const a = rnd(TAU), b = Math.acos(rnd(-0.6, 0.8)), rr = rnd(0.42, 0.64) * R; lem.push([x + Math.sin(b) * Math.cos(a) * rr, cy + Math.cos(b) * rr * 0.85 - 0.05, z + Math.sin(b) * Math.sin(a) * rr]); } };
  for (const [x, z, hgt] of [[-6.25, 2.6, 2.3], [-6.3, 4.6, 2.0], [-4.7, 5.45, 2.15]]) { cpPot(x, z, 0.36, 0.62); tree(x, z, hgt, 0.62); }
  // two lemon trees in big terracotta orci, one inside each front pier, as on the old terraces
  for (const x of [CP.colX[0] + 0.66, CP.colX[1] - 0.66]) { const z = -5.74, h = cpOrcio(x, z, 1); tree(x, z, 1.75, h - 0.06, 0.92); colCirc(x, z, 0.34, 'pot'); }
  { const g = new THREE.SphereGeometry(0.037, 12, 9); g.scale(1, 1.3, 1); for (const p of lem) SB.add(g, MATS.cpLemon, mtx(p[0], p[1], p[2], rnd(-0.4, 0.4), 0, rnd(-0.4, 0.4))); }
  // rosemary in a long planter along the villa wall, jasmine on a trellis by the doorway
  cpB(0.45, 0.42, 1.8, MATS.cpTerraPot, -6.85, 0.21, -0.6); colRect(-6.85, -0.6, 0.25, 0.9, 0, 'pot');
  for (const dz of [-0.55, 0, 0.55]) kitShrub(SB, -6.85, 0.42, -0.6 + dz, { kind: 'rosemary', h: 0.5, r: 0.24 });   // v67: 3-D (were cards)
  for (let i = 0; i < 70; i++) { const zz = rnd(2.65, 3.6), yy = rnd(0.3, 2.9); cpCard(artHas('climbers') ? cpCards() : C, -7.12 + rnd(0, 0.12), yy, zz, rnd(0.3, 0.45), rnd(0.3, 0.45), 5, rnd(-0.4, 0.4), PI / 2 + rnd(-0.5, 0.5), rnd(-0.6, 0.6)); }
  cpPot(-6.9, 3.15, 0.2, 0.32);
  // geraniums by the parapet corner
  for (const [x, z] of [[7.22, -6.0], [7.25, -3.3], [7.22, -2.75]]) { cpPot(x, z, 0.2, 0.3); kitShrub(SB, x, 0.28, z, { kind: 'geranium', h: 0.22, r: 0.2, fl: 6 }); }   // v67: 3-D geraniums (were cards)
  // bougainvillea: a mat over the rafters with gaps, cascades from the front beam, climbing two columns and the villa wall
  const P = CP.perg; for (let i = 0; i < 420; i++) { const x = rnd(P.x0, P.x1), z = rnd(P.z0, P.z1), d = pfbm((x + 20) / 14, (z + 20) / 14, 4, 4, 3, 301); if (d < 0.42 + 0.1 * Math.random()) continue;
    cpCard(C, x, P.y + rnd(0.0, 0.18), z, rnd(0.55, 0.85), rnd(0.55, 0.85), rndi(0, 1), -PI / 2 + rnd(-0.55, 0.55), rnd(TAU), rnd(-0.4, 0.4)); }
  // drapes from the front beam: chains of blossom clusters that taper as they fall, heavier by the piers
  for (let i = 0; i < 44; i++) { const near = i < 14, x0 = near ? CP.colX[i % 2] + rnd(-1.0, 1.0) : rnd(P.x0 + 0.3, P.x1 - 0.2); if (!near && pfbm((x0 + 20) / 9, 0.3, 4, 1, 3, 302) < 0.4) continue;
    const n = rndi(2, near ? 7 : 5); let x = x0, y = CP.beamTop - 0.12, z = -5.62 + rnd(-0.1, 0.08);
    for (let k = 0; k < n; k++) { const sz = rnd(0.34, 0.5) * (1 - k / (n + 2)); cpCard(C, x, y, z, sz, sz * rnd(0.9, 1.2), rndi(0, 1), rnd(-0.5, 0.5), rnd(-0.6, 0.6), rnd(-PI, PI)); x += rnd(-0.1, 0.1); y -= sz * rnd(0.45, 0.65); z += rnd(-0.05, 0.03); } }
  // climbing the front piers (the left one from its foot, the right one down one side) and over the heads of the back pair
  for (const [cx, cz, n, y0, side] of [[CP.colX[0], -5.55, 34, 0.35, 0], [CP.colX[1], -5.55, 26, 0.9, 1], [CP.colX[0], -1.75, 12, 1.9, 0], [CP.colX[1], -1.75, 12, 1.9, 0]])
    for (let i = 0; i < n; i++) { const y = rnd(y0, 2.95), a = side ? rnd(-PI * 0.8, PI * 0.1) : rnd(TAU), r = 0.205 + rnd(0, 0.06) + (y > 2.4 ? 0.08 : 0); cpCard(C, cx + Math.sin(a) * r, y, cz + Math.cos(a) * r, rnd(0.4, 0.6), rnd(0.4, 0.6), rndi(0, 1), rnd(-0.3, 0.3), a, rnd(-0.6, 0.6)); }
  for (let i = 0; i < 70; i++) { const z = rnd(-6.0, 0.4), y = z < -1.5 ? rnd(2.0, 3.6) : rnd(2.6, 4.2); cpCard(C, -7.1 + rnd(0, 0.15), y, z, rnd(0.5, 0.8), rnd(0.5, 0.8), rndi(0, 2), rnd(-0.3, 0.3), PI / 2 + rnd(-0.4, 0.4), rnd(-0.5, 0.5), i % 4 === 0); }
  CP.leafMesh = cpCardsMesh(C, CP.leafM, true);
}
function buildCpAll() { buildCpVilla(); buildCpTerrace(); buildCpTables(); buildCpCounter(); buildCpMainSet(); buildCpPlants(); }
