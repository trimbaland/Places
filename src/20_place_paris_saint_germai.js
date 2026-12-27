// ===================== 20 PLACE: PARIS (Saint-Germain street corner) =====================
const PX = 5.0, PC = 3.4, BW = 4.2, BC = 2.8;
function bFZ(x) { return -4.2 + ((-7.1 - x) / 8.9) * pzc(-16); }
function pzc(x) { return x < -10 ? 0.02 * (x + 10) * (x + 10) : 0; }
function pCourt(x, z) { return false; }   // v30: the passage and courtyard were cut (Ollie: one street)
function pOpen(x, z) {
  if (Math.abs(x) < PX && z > -24 && z < 18) return true;
  if (z >= 18 && z < 26 && Math.abs(x) < 24) return true;
  if (x <= -PX && x > -30 && Math.abs(z - pzc(x)) < BW) return true;
  if (x > -7.1 && x <= -PX && z > -6.3 && z <= -BW && (-PX - x) + (-BW - z) < 2.1) return true;
  if (z <= -24 && z > -34 && x > -40 && x < 44) return true;
  if (x <= -30 && x > -38.4 && z > -62 && z < 62) return true;   // v30: the quai is now a short street, its far side built up
  return pCourt(x, z);
}
function pPlaza(x, z) { return Math.hypot(x + 5, z - 4.2) < 3.0; }
function pRoad(x, z) { if (pPlaza(x, z)) return false; return (Math.abs(x) < PC && z > -25.6 && z < 24.4) || (z > 19.6 && z < 24.4 && Math.abs(x) < 24) || (x < -PC && x > -31.6 && Math.abs(z - pzc(x)) < BC) || (x < -31.6 && x > -37.6 && z > -150 && z < 150) || (z < -25.6 && z > -32.4 && x > -37.6 && x < 44); }
function parisSurf(x, z) { return pRoad(x, z) ? 0 : 0.14; }
const PARIS = { lamps: [], trees: [], tables: [], fall: null, pig: null };
let SIGN = {};
// ---------- textures ----------
function genParisTex() {
  if (!PAT.ok) { const W = 512, H = 512, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
    const base = hex3(0xd9ccb1), warm = hex3(0xe2d2b2), cool = hex3(0xcbc4b3), soot = hex3(0x7a7368), joint = hex3(0xb1a78f);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x;
      const cv = v * 6, ci = Math.floor(cv), fv = cv - ci, bu = u * 3 + hashI(ci, 1, 31) * 0.999, bi = Math.floor(bu), fu = bu - bi;
      const dm = Math.min(Math.min(fv, 1 - fv) * 0.4, Math.min(fu, 1 - fu) * 0.8), j = 1 - sstep(0.0015, 0.006, dm);
      const t = hashI(bi % 3, ci, 33), n = pfbm(u, v, 8, 8, 4, 34), st = pfbm(u, v, 24, 2, 3, 35);
      let c = mix3(base, t < 0.33 ? warm : t < 0.66 ? cool : base, 0.6); c = mix3(c, soot, sstep(0.62, 0.9, st) * 0.22 + (n - 0.5) * 0.12); c = mix3(c, joint, j * 0.8);
      put(cl, i * 4, c[0], c[1], c[2]); hf[i] = -j * 1.2 + n * 0.35; rf[i] = 0.82 + n * 0.1; }
    texSet('limestone', cl, hf, rf, W, H, 2.2); }
  if (!PAT.ok) { const W = 512, H = 512, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, fv = fract(v * 6), fu = fract(u * 2 + hashI(Math.floor(v * 6), 2, 36) * 0.99);
      const g = 1 - sstep(0.0, 0.035, Math.min(fv, 1 - fv)), vj = 1 - sstep(0.0, 0.004, Math.min(fu, 1 - fu)), n = pfbm(u, v, 8, 8, 4, 37);
      let c = mix3(hex3(0xd6c9ad), hex3(0xc8bea8), n); c = mix3(c, hex3(0x8c8474), g * 0.75 + vj * 0.5); c = mix3(c, hex3(0x6f685d), sstep(0.65, 0.9, pfbm(u, v, 16, 2, 3, 38)) * 0.2);
      put(cl, i * 4, c[0], c[1], c[2]); hf[i] = -g * 2.2 - vj * 0.6 + n * 0.3; rf[i] = 0.85; }
    texSet('rust', cl, hf, rf, W, H, 2.4); }
  if (!PAT.ok) { const W = 512, H = 512, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
    const G = [0x8b8882, 0x7c8087, 0x9a8d85, 0xa9a49b, 0x6e6b66, 0x928678].map(hex3);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, rv = v * 12, ri = Math.floor(rv), fv = rv - ri, su = u * 8 + hashI(ri, 2, 41) * 0.999, si = ((Math.floor(su) % 8) + 8) % 8, fu = su - Math.floor(su);
      const hx = 0.5 - 0.035 - 0.02 * hashI(si, ri, 45), hy = 0.5 - 0.05 - 0.03 * hashI(si, ri, 46), px = fu - 0.5 + (hashI(si, ri, 47) - 0.5) * 0.04, py = fv - 0.5 + (hashI(si, ri, 48) - 0.5) * 0.06;
      const rr = 0.12, qx = Math.abs(px) - hx + rr, qy = (Math.abs(py) - hy) * 0.67 + rr, d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rr + (pfbm(u, v, 48, 48, 2, 49) - 0.5) * 0.05;
      const e = sstep(0.0, 0.045, -d), dome = Math.max(0, 1 - (px * px) / (hx * hx) * 0.7 - (py * py) / (hy * hy) * 0.7), t = hashI(si, ri, 43), gr = hashI(x, y, 44), gr2 = hashI(x >> 1, y >> 1, 50);
      let c = mix3(G[Math.floor(t * 6) % 6], G[Math.floor(hashI(si, ri, 51) * 6) % 6], 0.35); c = c.map(q => q * (0.86 + 0.2 * gr + (gr2 > 0.92 ? 0.18 : gr2 < 0.06 ? -0.2 : 0))); c = c.map(q => q * (0.94 + 0.1 * dome));
      const jn = pfbm(u, v, 32, 32, 2, 52); c = mix3(mix3(hex3(0x3a352e), hex3(0x6b6150), jn * 0.7), c, e);
      put(cl, i * 4, c[0], c[1], c[2]); hf[i] = e * (0.55 + 0.75 * Math.sqrt(dome)) + gr * 0.06; rf[i] = lerp(0.97, 0.5 + 0.22 * t + 0.12 * gr, e); }
    texSet('pave', cl, hf, rf, W, H, 3.0); }
  if (!PAT.ok) { const W = 256, H = 256, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, g = hashI(x, y, 51), p = pfbm(u, v, 3, 3, 3, 52);
      const l = 0.27 + 0.07 * g + 0.05 * sstep(0.55, 0.75, p); put(cl, i * 4, l, l * 0.98, l * 0.95); hf[i] = g * 0.6; rf[i] = 0.9; }
    texSet('asphalt', cl, hf, rf, W, H, 1.2); }
  if (!PAT.ok) { const W = 256, H = 256, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, fu = fract(u * 4), seam = 1 - sstep(0.0, 0.03, Math.min(fu, 1 - fu)), st = pfbm(u, v, 8, 2, 3, 53);
      let c = mix3(hex3(0x7c878d), hex3(0x5f696f), st * 0.7); c = mix3(c, hex3(0x9aa4a8), seam * 0.5); put(cl, i * 4, c[0], c[1], c[2]); hf[i] = seam * 1.6; rf[i] = 0.55 + st * 0.15; }
    texSet('zinc', cl, hf, rf, W, H, 2); }
  { const W = 256, H = 256, cl = new Uint8Array(W * H * 4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = (y * W + x) * 4, n = pfbm(u, v, 3, 3, 4, 54), vein = Math.abs(Math.sin((u * 3 + v * 2 + n * 3) * PI)); const k = 1 - sstep(0.0, 0.06, vein); const c = mix3(hex3(0xf1eee7), hex3(0x8e8d8a), k * 0.6 + n * 0.08); put(cl, i, c[0], c[1], c[2]); }
    TEX.marble = dtex(cl, W, H, { srgb: true }); }
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  { const [cv, g] = cvs(1024, 1024); const SER = 'Didot,"Bodoni MT","Playfair Display",Georgia,serif';
    const board = (y0, h, bg, fg, text, sub, font) => { g.fillStyle = bg; g.fillRect(0, y0, 1024, h); g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(10, y0 + 8, 1004, h - 16); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = (font || 'italic 700 74px ') + SER; g.fillText(text, 512, y0 + h / 2 + (sub ? -8 : 2)); if (sub) { g.font = '600 22px ' + SER; g.fillText(sub, 512, y0 + h - 22); } };
    board(0, 128, '#5e1726', '#e3c068', 'Café Marguerite', 'CAFÉ  ·  BRASSERIE  ·  VINS');
    g.fillStyle = '#5e1726'; g.fillRect(0, 128, 1024, 70); g.fillStyle = '#e3c068'; g.font = '700 34px ' + SER; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CAFÉ MARGUERITE   ·   BRASSERIE   ·   CAFÉ MARGUERITE', 512, 162);
    g.clearRect(0, 198, 1024, 26); g.fillStyle = '#5e1726'; for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.arc(x + 32, 198, 32, 0, PI); g.fill(); }
    board(224, 128, '#1f3a2e', '#d9b45a', 'Librairie Colette', 'LIVRES ANCIENS & MODERNES');
    board(352, 128, '#efe6cf', '#1f3a6a', 'Boulangerie · Pâtisserie', 'PAIN AU LEVAIN  ·  VIENNOISERIES', 'italic 700 64px ');
    [['#5a1f22', '#e3c068', 'Antiquités'], ['#1b1b1b', '#e8e2d0', 'Galerie Rive Gauche'], ['#1f2f4a', '#e3c068', 'Épicerie fine'], ['#2b4a36', '#efe6cf', 'Fleurs']].forEach((s, k) => { const x0 = (k % 2) * 512, y0 = 480 + Math.floor(k / 2) * 80; g.fillStyle = s[0]; g.fillRect(x0, y0, 512, 80); g.fillStyle = s[1]; g.font = 'italic 700 46px ' + SER; g.fillText(s[2], x0 + 256, y0 + 42); });
    [['RUE DES TILLEULS'], ['RUE DES LIBRAIRES']].forEach((s, k) => { const y0 = 640 + k * 64; g.fillStyle = '#1d3f7a'; g.fillRect(0, y0, 512, 64); g.strokeStyle = '#e8eef4'; g.lineWidth = 3; g.strokeRect(6, y0 + 5, 500, 54); g.strokeStyle = '#2f7a4a'; g.strokeRect(2, y0 + 1, 508, 62); g.fillStyle = '#f4f6f8'; g.font = '700 30px Arial,sans-serif'; g.fillText(s[0], 280, y0 + 34); g.font = '700 14px Arial,sans-serif'; g.fillText('6e ARRt', 46, y0 + 34); });
    g.fillStyle = '#26302b'; g.fillRect(512, 640, 256, 384); g.fillStyle = 'rgba(245,245,235,0.92)'; g.textAlign = 'left';
    const L = (t, x, y, s, c) => { g.save(); g.translate(x, y); g.rotate(rnd(-0.03, 0.03)); g.font = 'bold ' + s + 'px ' + HAND; g.fillStyle = c || 'rgba(245,245,235,0.9)'; g.fillText(t, 0, 0); g.restore(); };
    L('Aujourd’hui', 548, 680, 30, 'rgba(250,226,160,0.95)'); [['Café', '2,50'], ['Crème', '4,20'], ['Chocolat', '4,80'], ['Thé', '4,00'], ['Croissant', '1,90'], ['Croque', '9,50'], ['Vin rouge', '6,50']].forEach(([n, p], k) => { L(n, 530, 730 + k * 40, 24); L(p, 704, 730 + k * 40, 22, 'rgba(200,236,200,0.9)'); });
    g.fillStyle = '#f6f1e6'; g.fillRect(768, 640, 256, 192); g.fillStyle = '#5e1726'; g.textAlign = 'center'; g.font = 'italic 700 30px ' + SER; g.fillText('Marguerite', 896, 676); g.font = '18px ' + HAND; g.fillStyle = '#333'; ['Café · 2,50', 'Crème · 4,20', 'Tarte du jour · 5', 'Verre de vin · 6,50'].forEach((t, k) => g.fillText(t, 896, 716 + k * 28));
    g.fillStyle = '#26302b'; g.fillRect(768, 832, 256, 96); g.fillStyle = '#f2ead6'; g.font = 'bold 26px ' + HAND; g.fillText('Livres d’occasion', 896, 866); g.fillText('2 € — 5 €', 896, 902);
    TEX.signs = canvasTex(cv); SIGN = { cafe: aUV(0, 0, 1024, 128), valance: aUV(0, 128, 1024, 224), book: aUV(0, 224, 1024, 352), boul: aUV(0, 352, 1024, 480), gen: [0, 1, 2, 3].map(k => aUV((k % 2) * 512, 480 + Math.floor(k / 2) * 80, (k % 2) * 512 + 512, 560 + Math.floor(k / 2) * 80)), plaque: [aUV(0, 640, 512, 704), aUV(0, 704, 512, 768)], ardoise: aUV(512, 640, 768, 1024), card: aUV(768, 640, 1024, 832), cart: aUV(768, 832, 1024, 928) }; }
  { const [cv, g] = cvs(512, 512); g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, 512, 512); const cols = ['#5e1f24', '#1f2f4a', '#2b4a36', '#7a5a2a', '#d8cfb4', '#3d2a20', '#8a3a2a', '#40506a', '#6a6040'];
    for (let r = 0; r < 4; r++) { let x = 4; const y1 = r * 128 + 124; g.fillStyle = '#5a4030'; g.fillRect(0, y1, 512, 4); while (x < 508) { const w = rnd(8, 22), h = rnd(70, 118); g.fillStyle = pick(cols); g.fillRect(x, y1 - h, w - 1, h); g.fillStyle = 'rgba(220,180,90,0.8)'; g.fillRect(x + 1, y1 - h + 10, w - 3, 2); g.fillRect(x + 1, y1 - 18, w - 3, 2); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + w - 2, y1 - h, 1, h); x += w; if (rnd() < 0.05) x += rnd(10, 30); } }
    TEX.books = canvasTex(cv); TEX.books.wrapS = TEX.books.wrapT = THREE.RepeatWrapping; }
  { const [cv, g] = cvs(256, 512); g.clearRect(0, 0, 256, 512); g.fillStyle = '#efece4'; const R = (x, y, w, h) => g.fillRect(x, y, w, h); R(0, 0, 256, 14); R(0, 498, 256, 14); R(0, 0, 14, 512); R(242, 0, 14, 512); R(122, 0, 12, 512); for (const y of [168, 330]) { R(0, y, 256, 8); } g.fillStyle = '#b8a070'; R(126, 200, 4, 120); TEX.fwin = canvasTex(cv); }
  { const [cv, g] = cvs(512, 256); g.clearRect(0, 0, 512, 256); g.strokeStyle = '#1c1e1d'; g.fillStyle = '#1c1e1d'; g.fillRect(0, 0, 512, 16); g.fillRect(0, 236, 512, 14); g.fillRect(0, 196, 512, 6); g.lineWidth = 5;
    for (let x = 0; x <= 512; x += 64) { g.fillRect(x - 3, 0, 6, 256); g.beginPath(); g.arc(x + 32, 100, 24, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(x + 8, 30); g.bezierCurveTo(x + 8, 70, x + 56, 60, x + 56, 30); g.stroke(); g.beginPath(); g.moveTo(x + 8, 190); g.bezierCurveTo(x + 8, 150, x + 56, 160, x + 56, 190); g.stroke(); g.beginPath(); g.arc(x + 32, 100, 8, 0, TAU); g.fill(); }
    TEX.rail = canvasTex(cv); TEX.rail.wrapS = THREE.RepeatWrapping; }
  for (const [nm, a, b] of [['weaveA', '#a8262c', '#efe4cc'], ['weaveB', '#2f5a48', '#efe4cc']]) { const [cv, g] = cvs(256, 256); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const d = (Math.abs(x - 7.5) + Math.abs(y - 7.5)) % 6 < 3; g.fillStyle = d ? a : b; g.fillRect(x * 16, y * 16, 16, 16); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x * 16 + ((x + y) % 2 ? 0 : 14), y * 16, 2, 16); } TEX[nm] = canvasTex(cv); TEX[nm].wrapS = TEX[nm].wrapT = THREE.RepeatWrapping; }
  { const [cv, g] = cvs(256, 256); g.fillStyle = '#efe9dc'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = ((x + y) % 2) ? '#e8e1d2' : '#f4efe4'; g.fillRect(x * 16 + 1, y * 16 + 1, 14, 14); } g.fillStyle = '#2a2a2a'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = x * 64 + 32, cy = y * 64 + 32; g.fillRect(cx - 8, cy - 8, 16, 16); g.fillRect(cx - 24, cy - 3, 48, 6); g.fillRect(cx - 3, cy - 24, 6, 48); } TEX.mosaic = canvasTex(cv); TEX.mosaic.wrapS = TEX.mosaic.wrapT = THREE.RepeatWrapping; }
  const leafCards = (name, pal, n, L0, L1, rad) => { const W = 512, H = 512, c = new Uint8Array(W * H * 4), P = pal.map(hex3);
    for (let k = 0; k < n; k++) { const r = Math.sqrt(rnd()) * rad, a = rnd(TAU), lx = 256 + Math.cos(a) * r, ly = 256 + Math.sin(a) * r, L = rnd(L0, L1), Wd = L * 0.5, rot = rnd(TAU), ca = Math.cos(rot), sa = Math.sin(rot), base = pick(P), sh = 0.6 + 0.4 * (1 - r / rad) + rnd(-0.1, 0.1);
      for (let y = -L; y <= L; y++) for (let x = -L; x <= L; x++) { const px = Math.round(lx + x), py = Math.round(ly + y); if (px < 0 || px >= W || py < 0 || py >= H) continue; const qx = (x * ca + y * sa) / L, qy = (-x * sa + y * ca) / Wd; const w = Math.sqrt(Math.max(0, 1 - qx * qx)) * (1 - 0.25 * qx) * (1 + 0.15 * Math.sin(qx * 9)); if (Math.abs(qy) > w) continue; const i = (py * W + px) * 4, lit = sh * (Math.abs(qy) < 0.07 ? 1.15 : 1); put(c, i, base[0] * lit, base[1] * lit, base[2] * lit, 1); } }
    TEX[name] = dtex(c, W, H, { srgb: true }); };
  leafCards('autumn', [0xe0821f, 0xf0b030, 0xc8501a, 0xe8c048, 0xb8401a, 0xd89a2a, 0x9a8a30], 150, 16, 28, 220);
  leafCards('ivy', [0x2a4a1c, 0x3a5e24, 0x22401a, 0x4a6a2a, 0x7a3a1c], 260, 10, 18, 240);
  // v49: bent rattan cane for the bistro chairs: honey with fine grain along the cane, a darker node every 30 cm and the torched mottling these chairs have
  { const W = 256, H = 64, cl = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = (y * W + x) * 4;
      const grain = pfbm(u, v, 1, 24, 3, 301), mot = pfbm(u, v, 3, 2, 3, 302), node = Math.exp(-Math.pow((u - 0.5) * 30, 2)), ring = Math.exp(-Math.pow((u - 0.47) * 120, 2)) + Math.exp(-Math.pow((u - 0.53) * 120, 2));
      let c = mix3(hex3(0xc8924c), hex3(0xa8722e), grain * 0.8); c = mix3(c, hex3(0x6e4318), sstep(0.55, 0.85, mot) * 0.55 + node * 0.45); c = mix3(c, hex3(0x4a2c10), ring * 0.6); put(cl, i, c[0], c[1], c[2]); }
    TEX.rattanT = dtex(cl, W, H, { srgb: true }); TEX.rattanT.wrapS = TEX.rattanT.wrapT = THREE.RepeatWrapping; }
  { const [cv, g] = cvs(128, 128); g.clearRect(0, 0, 128, 128); g.fillStyle = '#f2f2f2'; g.beginPath(); for (let k = 0; k <= 60; k++) { const a = k / 60 * TAU, r = 46 * (0.62 + 0.38 * Math.abs(Math.cos(a * 2.5))) ; g.lineTo(64 + Math.cos(a - PI / 2) * r, 64 + Math.sin(a - PI / 2) * r * 1.05); } g.fill(); g.strokeStyle = 'rgba(120,90,60,0.6)'; g.lineWidth = 2; for (const a of [-PI / 2, -PI / 2 - 1.1, -PI / 2 + 1.1, PI / 2]) { g.beginPath(); g.moveTo(64, 70); g.lineTo(64 + Math.cos(a) * 40, 70 + Math.sin(a) * 40); g.stroke(); } TEX.leaf1 = canvasTex(cv); }
}
function makeParisMaterials() {
  texMat('stone', 'limestone', { tile: 2.4 }); texMat('rust', 'rust', { tile: 2.52 }); texMat('pave', 'pave', { tile: 1.44 }); texMat('asphalt', 'asphalt', { tile: 2.0 }); texMat('zinc', 'zinc', { tile: 1.72, metalness: 0.35 });
  texMat('curb', 'limestone', { tile: 2.4, color: 0x9c9a96 });
  texMat('paintBurg', 'paintBurg', { tile: 1 }); texMat('paintGreen', 'paintGreen', { tile: 1 }); texMat('paintCream', 'paintCream', { tile: 1 }); texMat('paintBlue', 'paintBlue', { tile: 1 }); texMat('paintOx', 'paintOx', { tile: 1 }); texMat('paintBlack', 'paintBlack', { tile: 1 });
  for (const n of ['pdoorGreen', 'pdoorRed', 'pdoorBlue', 'pshutGrey', 'pshutSage']) texMat(n, n, { tile: 1 });
  stdMat('signs', { map: TEX.signs, roughness: 0.45, tile: 1 }); stdMat('valance', { map: TEX.signs, alphaTest: 0.5, side: THREE.FrontSide, roughness: 0.85, tile: 1 }, { key: 'va', trans: 0.45 });
  stdMat('books', { map: TEX.books, roughness: 0.8, tile: 1.6 }); stdMat('fwin', { map: TEX.fwin, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.45, tile: 1 }, { noWet: true });
  stdMat('rail', { map: TEX.rail, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.4, tile: 1 }); stdMat('iron', { color: 0x1d2420, roughness: 0.5, metalness: 0.35, tile: 1 });
  stdMat('weaveA', { map: TEX.weaveA, roughness: 0.7, side: THREE.DoubleSide, tile: 0.2 }); stdMat('weaveB', { map: TEX.weaveB, roughness: 0.7, side: THREE.DoubleSide, tile: 0.2 });
  stdMat('marble', { map: TEX.marble, roughness: 0.22, tile: 0.7 }, { noWet: true }); stdMat('mosaic', { map: TEX.mosaic, roughness: 0.4, tile: 1.2 }, { noWet: true });
  stdMat('interiorWarm', { color: 0xc9a46e, emissive: col(0xffc890), emissiveIntensity: 0.28, roughness: 0.9, side: THREE.DoubleSide, tile: 1 }, { noWet: true });
  stdMat('interiorDim', { color: 0xb8ab96, emissive: col(0xffd0a0), emissiveIntensity: 0.06, roughness: 0.9, side: THREE.DoubleSide, tile: 1 }, { noWet: true });
  stdMat('cafeBack', { color: 0x6a3a2a, emissive: col(0xffb070), emissiveIntensity: 0.22, roughness: 0.5, tile: 1 }, { noWet: true });
  stdMat('mirror', { color: 0xa89c90, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.1, tile: 1 }, { noWet: true });
  stdMat('globe', { color: 0xfff4e0, emissive: col(0xffd7a0), emissiveIntensity: 1.3, roughness: 0.3, tile: 1, cast: false }, { noWet: true });
  stdMat('winDark', { color: 0x262e33, roughness: 0.06, metalness: 0.15, envMapIntensity: 1.3, tile: 1 }, { noWet: true });
  stdMat('autumn', { map: TEX.autumn, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75, tile: 1 }, { wind: 'palm', key: 'au', trans: 0.9 });
  stdMat('ivy', { map: TEX.ivy, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.7, tile: 1 }, { key: 'iv', trans: 0.6 });
  stdMat('leafFall', { map: TEX.leaf1, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8, tile: 1 }, { key: 'lf', trans: 0.6 });
  stdMat('pastry', { vertexColors: true, roughness: 0.55, tile: 1 }, { noWet: true });
  stdMat('shopGlass', { color: 0xeef4f2, transparent: true, opacity: 0.1, roughness: 0.04, envMapIntensity: 0.45, depthWrite: false, tile: 1, cast: false }, { noWet: true });
  stdMat('rattanT', { map: TEX.rattanT, roughness: 0.42, tile: 0.3 });
  stdMat('ceilPl', { color: 0xe9dfcc, emissive: col(0xffd8a8), emissiveIntensity: 0.05, roughness: 0.92, tile: 1, cast: false }, { noWet: true });
  stdMat('bakeryBack', { color: 0x8a6a48, emissive: col(0xffc080), emissiveIntensity: 0.12, roughness: 0.8, side: THREE.DoubleSide, tile: 1 }, { noWet: true });
}
// ---------- buildings ----------
function facade(a, b, o) {
  const I0 = (o.inset || [0, 0])[0], I1 = (o.inset || [0, 0])[1];
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz, nz = ux, ry = Math.atan2(-uz, ux);
  const P = (u, w) => [a[0] + ux * u + nx * w, a[1] + uz * u + nz * w];
  const M = (u, y, w, rx, ry2) => { const p = P(u, w); return mtx(p[0], y, p[1], rx || 0, ry + (ry2 || 0), 0); };
  const SM = o.stoneM || MATS.stone, B = SB, gh = o.gh || 4.4, fh = (o.fh || [3.4, 3.15, 3.0, 2.9, 2.8]).slice(0, o.floors || 5), D = o.D || 11.6, uo = rnd(20);
  const levels = [gh]; for (const h of fh) levels.push(levels[levels.length - 1] + h); const H = levels[levels.length - 1];
  const F = { M, P, L, gh, H, ry, ux, uz, nx, nz, a };
  const nb = Math.max(1, Math.round((L - 0.6) / (o.bay || 2.6))), bw = (L - 0.6) / nb, ww = Math.min(o.rear ? 0.95 : 1.2, bw * 0.48);
  const ops = [], ground = o.ground || [];
  for (const f of ground) if (f.type !== 'blank') ops.push({ u0: f.u0, u1: f.u1, y0: f.y0 || 0, y1: f.h || 3.6 });
  const wins = [];
  for (let k = 1; k <= fh.length; k++) { const yb = levels[k - 1], wh = Math.max(1.5, fh[k - 1] - (o.rear ? 1.3 : 0.85)); for (let i = 0; i < nb; i++) { const u = 0.3 + (i + 0.5) * bw, y0 = yb + (o.rear ? 0.75 : 0.06); wins.push({ u, k, y0, y1: y0 + wh }); ops.push({ u0: u - ww / 2, u1: u + ww / 2, y0, y1: y0 + wh }); } }
  const wallMat = y1 => o.rear ? MATS.stucco : (y1 <= gh + 1e-6 ? (o.rustM || MATS.rust) : SM), wcol = o.rear ? { color: col(o.plaster || 0xe8dcc4) } : {};
  const piece = (ua, ub, ya, yb) => { if (ub - ua < 1e-3 || yb - ya < 1e-3) return; const parts = (ya < gh && yb > gh) ? [[ya, gh], [gh, yb]] : [[ya, yb]]; for (const [y0, y1] of parts) B.add(boxF(ub - ua, y1 - y0, 0.45), wallMat(y1), M((ua + ub) / 2, (y0 + y1) / 2, -0.225), Object.assign({ uvOff: [(ua + ub) / 2 + uo, (y0 + y1) / 2] }, wcol)); };
  const xs = [0, L]; for (const q of ops) xs.push(q.u0, q.u1); xs.sort((p, q) => p - q);
  for (let i = 0; i < xs.length - 1; i++) { const ua = xs[i], ub = xs[i + 1]; if (ub - ua < 1e-3) continue; const cov = ops.filter(q => q.u0 <= ua + 1e-6 && q.u1 >= ub - 1e-6).sort((p, q) => p.y0 - q.y0); let y = 0; for (const c of cov) { if (c.y0 > y + 1e-4) piece(ua, ub, y, c.y0); y = Math.max(y, c.y1); } if (y < H - 1e-4) piece(ua, ub, y, H); }
  if (!o.noMass) {
    B.add(boxF(L - I0 - I1, H + 0.34 - gh, D - 0.45), (o.rear ? MATS.stucco : MATS.pignon), M(I0 + (L - I0 - I1) / 2, (gh + H + 0.34) / 2, -(0.45 + D) / 2), { color: col(0xd6ccb8) });
    let u = I0; const gaps = (o.noGroundMass || (!o.rear && !o.simple)) ? [{ u0: 0, u1: L }] : ground.filter(f => f.type === 'passage').sort((p, q) => p.u0 - q.u0).map(f => ({ u0: f.u0 - 0.06, u1: f.u1 + 0.06 })); for (const g of gaps.concat([{ u0: L - I1, u1: L }])) { if (g.u0 - u > 0.01) B.add(boxF(g.u0 - u, gh, D - 4.6), (o.rear ? MATS.stucco : MATS.pignon), M((u + g.u0) / 2, gh / 2, -(4.6 + D) / 2), { color: col(0xc8bfae) }); u = g.u1; }
    if (!o.noMansard) B.add(boxF(L - I0 - I1, 3.96, Math.max(0.5, D - 5.5)), MATS.zinc, M(I0 + (L - I0 - I1) / 2, H + 0.34 + 1.98, -(5.5 + D) / 2));
  }
  // windows
  for (const wi of wins) {
    const wh = wi.y1 - wi.y0, cy = (wi.y0 + wi.y1) / 2, lit = !o.rear && rnd() < (o.litP || 0.6);
    const closed = !lit && (o.shutters || o.rear) && !o.simple && rnd() < (o.closed === undefined ? 0.12 : o.closed);
    if (closed) B.add(panelBoxG(ww, wh, 0.04, 0.5, 1.0), MATS[o.shut || 'pshutGrey'], M(wi.u, cy, -0.16));
    else { B.add(new THREE.PlaneGeometry(ww, wh), lit ? MATS.window : MATS.winDark, M(wi.u, cy, -0.268));
      if (!lit && !o.simple && rnd() < (o.curtains === undefined ? 0.4 : o.curtains)) { const cw = ww * rnd(0.28, 0.5), sd = rnd() < 0.5 ? -1 : 1; B.add(new THREE.PlaneGeometry(cw, wh * 0.92), MATS.plainVC, M(wi.u + sd * (ww / 2 - cw / 2), cy, -0.252), { color: col(pick([0xf0e8d8, 0xe8dcc4, 0x9a3a32, 0x7a8a6a, 0xd8c8a8, 0x4a5a7a])) }); }
      B.add(new THREE.PlaneGeometry(ww, wh), MATS[o.fwin || 'fwin'], M(wi.u, cy, -0.21)); if (!o.simple) B.add(new THREE.PlaneGeometry(ww, wh), MATS.winAO, M(wi.u, cy, -0.236)); }
    if (lit) { const [lx, lz] = P(wi.u, 1.4); }
    if (!o.simple) {
      for (const s of [-1, 1]) B.add(boxF(0.12, wh + 0.12, 0.05), o.rear ? (o.rear ? MATS.stucco : MATS.pignon) : SM, M(wi.u + s * (ww / 2 + 0.06), cy + 0.06, 0.025), o.rear ? { color: col(0xf0e8d8) } : undefined);
      B.add(boxF(ww + 0.36, 0.14, 0.07), o.rear ? (o.rear ? MATS.stucco : MATS.pignon) : SM, M(wi.u, wi.y1 + 0.13, 0.035), o.rear ? { color: col(0xf0e8d8) } : undefined);
      if (!o.rear) B.add(boxF(0.22, 0.3, 0.09), SM, M(wi.u, wi.y1 + 0.18, 0.045));
    }
    const cont = !o.rear && (o.cb || (fh.length >= 5 ? [1, 5] : [1])).includes(wi.k);
    if (!cont && !o.simple) { B.add(PAX.ok ? planeUV(ww, 0.92, [0, 0, ww / 0.69, 1]) : new THREE.PlaneGeometry(ww, 0.92), MATS[o.rail || 'rail'], M(wi.u, wi.y0 + 0.46, -0.06)); addRod(B, MATS.iron, P(wi.u - ww / 2, -0.06).reduce((r, v, i) => (r.push(v), i === 0 ? r.push(wi.y0 + 0.93) : 0, r), []), P(wi.u + ww / 2, -0.06).reduce((r, v, i) => (r.push(v), i === 0 ? r.push(wi.y0 + 0.93) : 0, r), []), 0.015, 6); }
    if ((o.shutters || o.rear) && !o.simple && !closed && rnd() < 0.85) { for (const s of [-1, 1]) { const q = P(wi.u + s * (ww * 0.75 + 0.04), 0.09); B.add(panelBoxG(ww / 2, wh, 0.03, 0.5, 1.0), MATS[o.shut || 'pshutGrey'], mtx(q[0], cy, q[1], 0, ry + s * 0.12, 0)); } }
    if (!o.rear && !o.simple && !cont && !closed && wi.k <= 3 && rnd() < (o.boxes === undefined ? 0.4 : o.boxes)) { SB.add(boxF(ww * 0.92, 0.17, 0.2), MATS.plainVC, M(wi.u, wi.y0 - 0.03, 0.11), { color: col(pick([0x2c3e30, 0x8a4a2e, 0x1e1e1e, 0x3a4a56, 0x6a3a28])) }); const pal = pick(BOX_PALS); for (const f of [-0.22, 0.22]) { const q = P(wi.u + f * ww, 0.11); boxPlants(q[0], wi.y0 + 0.055, q[1], pal, 1); } }
  }
  // continuous balconies, bands, cornice
  if (!o.rear) for (const k of (o.cb || (fh.length >= 5 ? [1, 5] : [1]))) {
    const yb = levels[k - 1]; B.add(boxF(L - 0.3, 0.14, 0.72), SM, M(L / 2, yb - 0.07, 0.36)); if (!o.simple) B.add(new THREE.PlaneGeometry(L - 0.3, 0.9), MATS.aoStrip, M(L / 2, yb - 0.59, 0.012));
    for (let u = 0.2; u < L - 0.25; u += 2.9) { const w2 = Math.min(2.9, L - 0.25 - u); if (w2 < 0.2) break; B.add(PAX.ok ? planeUV(w2, 0.92, [0, 0, w2 / 0.69, 1]) : new THREE.PlaneGeometry(w2, 0.92), MATS[o.rail || 'rail'], M(u + w2 / 2, yb + 0.46, 0.68)); }
    addRod(B, MATS.iron, [...P(0.18, 0.69).slice(0, 1), yb + 0.93, P(0.18, 0.69)[1]], [...P(L - 0.18, 0.69).slice(0, 1), yb + 0.93, P(L - 0.18, 0.69)[1]], 0.02, 6);
    if (!o.simple) for (let i = 0; i <= nb; i++) B.add(boxF(0.16, 0.4, 0.55), SM, M(0.3 + i * bw, yb - 0.34, 0.28));
  }
  if (!o.rear) B.add(boxF(L, 0.3, 0.14), SM, M(L / 2, gh + 0.15 - 0.3, 0.07));
  for (let k = 2; k < levels.length - 1; k++) if (!(k === 5)) B.add(boxF(L, 0.1, 0.06), o.rear ? (o.rear ? MATS.stucco : MATS.pignon) : SM, M(L / 2, levels[k - 1] - 0.08, 0.03), o.rear ? { color: col(0xf0e8d8) } : undefined);
  const cm = o.rear ? MATS.stucco : SM, cc = o.rear ? { color: col(0xf0e8d8) } : undefined;
  B.add(boxF(L, 0.12, 0.2), cm, M(L / 2, H + 0.06, 0.1), cc); B.add(boxF(L + 0.1, 0.12, 0.35), cm, M(L / 2, H + 0.18, 0.175), cc); B.add(boxF(L + 0.2, 0.1, 0.5), cm, M(L / 2, H + 0.29, 0.25), cc);
  if (!o.noMansard) {
    const sl = (w0, y0, w1, y1) => { const len = Math.hypot(w1 - w0, y1 - y0), rx = Math.atan2(w1 - w0, y1 - y0); B.add(boxF(L + 0.2, len, 0.08), MATS.zinc, M(L / 2, (y0 + y1) / 2, (w0 + w1) / 2, rx), { uvOff: [uo, 0] }); };
    sl(-0.05, H + 0.34, -1.1, H + 3.4); sl(-1.1, H + 3.4, -5.6, H + 4.3);
    for (let i = 0; i < nb; i++) { if (o.simple && i % 2) continue; const u = 0.3 + (i + 0.5) * bw; B.add(boxF(0.95, 1.6, 1.2), SM, M(u, H + 0.62 + 0.8, -0.7)); B.add(new THREE.PlaneGeometry(0.58, 0.95), MATS.winDark, M(u, H + 1.4, -0.11)); B.add(new THREE.PlaneGeometry(0.58, 0.95), MATS.fwin, M(u, H + 1.4, -0.08));
      if (o.dormer === 'ped') { const cap = new THREE.CylinderGeometry(0.66, 0.66, 1.25, 3, 1); cap.rotateX(-PI / 2); B.add(cap, SM, M(u, H + 2.3, -0.72)); } else { const cap = new THREE.CylinderGeometry(0.52, 0.52, 1.25, 10, 1, false, PI / 2, PI); cap.rotateX(PI / 2); B.add(cap, MATS.zinc, M(u, H + 2.22, -0.72)); } }
    for (const u of [0.45, L - 0.45]) { B.add(boxF(0.7, 1.9, 0.55), (o.rear ? MATS.stucco : MATS.pignon), M(u, H + 4.3 + 0.3, -3.6), { color: col(0xcdbfa8) }); for (let k = 0; k < 3; k++) B.add(cylG(0.07, 0.09, 0.4, 8), MATS.plainVC, M(u - 0.2 + k * 0.2, H + 5.45, -3.6), { color: col(0xb0583a) }); }
  }
  if (!o.rear && !o.simple && o.pipes !== false) for (const u of (o.pipes || [0.16, L - 0.16])) { B.add(cylG(0.045, 0.045, H - 0.2, 8), MATS.zinc, M(u, 0.1 + (H - 0.2) / 2, 0.08)); B.add(boxF(0.2, 0.25, 0.18), MATS.zinc, M(u, H - 0.12, 0.1)); }
  for (const [u, k] of (o.numbers || [])) B.add(planeUV(0.2, 0.1, SIGN2.num[k]), MATS.signs2, M(u, 2.75, 0.012));
  if (!o.rear && !o.simple) { const L2 = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L2, dz = (b[1] - a[1]) / L2; for (let u = 0.4; u < L2; u += 0.9) aoBlob(a[0] + dx * u - dz * 0.3, a[1] + dz * u + dx * 0.3, 0.55, 0.55, 0.3); }
  for (const f of ground) groundFeature(F, f, o);
  { let u = 0; for (const g of ground.filter(f => f.type === 'passage').sort((p, q) => p.u0 - q.u0).concat([{ u0: L, u1: L }])) { if (g.u0 - u > 0.01) { const p0 = P(u, 0.02), p1 = P(g.u0, 0.02); colSeg(p0[0], p0[1], p1[0], p1[1], 'wall'); } u = g.u1; } }
  return F;
}
function shopfront(F, f, paint, sign, opt) {
  const { M } = F, u0 = f.u0, u1 = f.u1, W = u1 - u0, h = f.h || 3.6, cu = (u0 + u1) / 2;
  for (const u of [u0 + 0.15, u1 - 0.15]) SB.add(boxF(0.3, h, 0.22), paint, M(u, h / 2, 0.11));
  SB.add(boxF(W + 0.1, 0.62, 0.26), paint, M(cu, h - 0.29, 0.13)); if (sign) SB.add(planeUV(W - 0.4, 0.5, sign), MATS.signs, M(cu, h - 0.29, 0.272));
  SB.add(boxF(W - 0.6, 0.62, 0.12), paint, M(cu, 0.45, 0.06)); { const pm = paPanelMat(paint); if (pm) { const n = Math.max(1, Math.round((W - 0.6) / 0.62)), pw = (W - 0.6) / n; for (let i = 0; i < n; i++) SB.add(planeUV(pw - 0.05, 0.5, [0, 0, 1, 1]), pm, M(u0 + 0.3 + (i + 0.5) * pw, 0.45, 0.124)); } } SB.add(boxF(W - 0.6, 0.08, 0.16), paint, M(cu, 0.8, 0.08));
  const gy0 = 0.84, gy1 = h - 0.6; SB.add(new THREE.PlaneGeometry(W - 0.6, gy1 - gy0), MATS.shopGlass, M(cu, (gy0 + gy1) / 2, 0.0));
  const n = Math.max(1, Math.round((W - 0.6) / 1.3)); for (let i = 1; i < n; i++) SB.add(boxF(0.07, gy1 - gy0, 0.1), paint, M(u0 + 0.3 + i * (W - 0.6) / n, (gy0 + gy1) / 2, 0.02));
  SB.add(boxF(W - 0.6, 0.07, 0.1), paint, M(cu, gy1 + 0.03, 0.02));
  interior(F, u0 + 0.3, u1 - 0.3, opt || {});
}
let INTK = 0;
function interior(F, u0, u1, o) {
  const { M } = F, W = u1 - u0, cu = (u0 + u1) / 2, D = 4.4, h = F.gh;
  SB.add(planeM(W, h), o.back || MATS.interiorDim, M(cu, h / 2, -D), { uvOff: [rnd(4), h / 2 - 0.14] });
  // v49: the side walls and floor run right up to the glass. They used to start 0.45 m back (the wall's thickness), and through
  // that slot you saw past the shop into the next one (the bookshop's shelves showed inside the boulangerie)
  for (const [u, s] of [[u0 + 0.005, 1], [u1 - 0.005, -1]]) SB.add(planeM(D, h), o.side || MATS.interiorDim, M(u, h / 2, -D / 2, 0, s * PI / 2), { uvOff: [rnd(4), h / 2 - 0.14] });
  const fl = planeM(W, D); fl.rotateX(-PI / 2); INTK = (INTK + 1) % 4; SB.add(fl, o.floor || MATS.woodWarm, M(cu, 0.141 + INTK * 0.013, -D / 2));
  // v49: a plaster ceiling with a cornice (the building's party-wall mass used to be the ceiling, bricks and all)
  const cy = h - 0.02, cl = new THREE.PlaneGeometry(W, D); cl.rotateX(PI / 2); SB.add(cl, o.ceil || MATS.ceilPl, M(cu, cy, -D / 2));
  SB.add(boxF(W, 0.12, 0.1), o.ceil || MATS.ceilPl, M(cu, cy - 0.06, -D + 0.05));
  for (const [u, s] of [[u0 + 0.05, 1], [u1 - 0.05, -1]]) SB.add(boxF(D - 0.1, 0.12, 0.1), o.ceil || MATS.ceilPl, M(u, cy - 0.06, -D / 2 - 0.05, 0, s * PI / 2));
}
// v49: a gilded moulded frame round a mirror or picture, in the facade's (u, y, w) frame
function giltFrame(M, cu, cy, w, W, H, t) { t = t || 0.07; for (const [du, dy, ww, hh] of [[0, H / 2 + t / 2, W + 2 * t, t], [0, -H / 2 - t / 2, W + 2 * t, t], [-W / 2 - t / 2, 0, t, H], [W / 2 + t / 2, 0, t, H]]) SB.add(roundBoxG(ww, hh, 0.035, 0.012, 2), MATS.brass, M(cu + du, cy + dy, w + 0.012)); }
// v49: the café's room: panelled dado on every wall, and where there's no bar, a red leather banquette along the back under big gilt mirrors with little tables in front
function cafeRoom(F, f, W, cu) {
  const { M } = F, D = 4.4, u0 = f.u0 + 0.3, u1 = f.u1 - 0.3, Wi = u1 - u0, pm = paPanelMat(MATS.paintBurg) || MATS.paintBurg, dado = 1.05;
  const panels = (L, at) => { const n = Math.max(1, Math.round(L / 0.7)), pw = L / n; for (let i = 0; i < n; i++) at(-L / 2 + (i + 0.5) * pw, pw); };
  // back wall dado (behind the bar it's hidden, but it reads through the gaps) and both side walls
  SB.add(boxF(Wi, dado, 0.03), MATS.paintBurg, M(cu, 0.14 + dado / 2, -D + 0.015)); panels(Wi, (du, pw) => SB.add(planeUV(pw - 0.08, dado - 0.3, [0, 0, 1, 1]), pm, M(cu + du, 0.14 + dado / 2, -D + 0.032)));
  SB.add(boxF(Wi, 0.05, 0.06), MATS.woodWarm, M(cu, 0.14 + dado + 0.02, -D + 0.03));
  for (const [u, s] of [[u0 + 0.015, 1], [u1 - 0.015, -1]]) { const L = D - 0.12; SB.add(boxF(L, dado, 0.03), MATS.paintBurg, M(u, 0.14 + dado / 2, -0.06 - L / 2, 0, s * PI / 2));
    panels(L, (dw, pw) => SB.add(planeUV(pw - 0.08, dado - 0.3, [0, 0, 1, 1]), pm, M(u + s * 0.017, 0.14 + dado / 2, -0.06 - L / 2 + dw * s, 0, s * PI / 2)));
    SB.add(boxF(L, 0.05, 0.06), MATS.woodWarm, M(u + s * 0.015, 0.14 + dado + 0.02, -0.06 - L / 2, 0, s * PI / 2)); }
  if (f.bar) return;
  // the banquette: a plinth, a buttoned seat and a channel-tufted back, in oxblood leather
  const bw = Wi - 0.1, by = 0.14, wb = -D + 0.03;
  SB.add(boxF(bw, 0.3, 0.5), MATS.paintBurg, M(cu, by + 0.15, wb + 0.25)); SB.add(roundBoxG(bw, 0.13, 0.52, 0.05, 2), MATS.leatherR, M(cu, by + 0.36, wb + 0.27));
  { const n = Math.round(bw / 0.24), cw = bw / n; for (let i = 0; i < n; i++) SB.add(roundBoxG(cw - 0.015, 0.5, 0.12, 0.05, 2), MATS.leatherR, M(cu - bw / 2 + (i + 0.5) * cw, by + 0.72, wb + 0.07, -0.1)); }
  SB.add(boxF(bw + 0.04, 0.05, 0.14), MATS.woodWarm, M(cu, by + 1.0, wb + 0.07));
  // mirrors above it, one per bay, framed in gilt, and a brass coat rail
  { const n = Math.max(1, Math.round(Wi / 2.1)), mw = Wi / n; for (let i = 0; i < n; i++) { const mc = cu - Wi / 2 + (i + 0.5) * mw; SB.add(new THREE.PlaneGeometry(mw - 0.36, 1.5), MATS.mirror, M(mc, 2.05, -D + 0.035)); giltFrame(M, mc, 2.05, -D + 0.03, mw - 0.36, 1.5, 0.08); } }
  addRod(SB, MATS.brass, F.P(u0 + 0.2, -D + 0.12).reduce((r, v, i) => (r.push(v), i === 0 ? r.push(3.05) : 0, r), []), F.P(u1 - 0.2, -D + 0.12).reduce((r, v, i) => (r.push(v), i === 0 ? r.push(3.05) : 0, r), []), 0.012, 6);
  // little round tables in front of the banquette, a cup or a glass on some
  for (let u = u0 + 0.75; u < u1 - 0.5; u += 1.5) { const q = F.P(u, -D + 0.85); cafeTable(q[0], 0.14, q[1], true); const c = F.P(u + rnd(-0.1, 0.1), -D + 0.85 + rnd(-0.08, 0.08)); if (rnd() < 0.6) cupSaucer(c[0], 0.14 + 0.743, c[1], true); else propTumbler(c[0], 0.14 + 0.743, c[1]);
    const ch = F.P(u, -D + 1.38); bistroChair(ch[0], 0.14, ch[1], F.ry + rnd(-0.2, 0.2), rnd() < 0.5 ? 'weaveA' : 'weaveB', true); }
}
function groundFeature(F, f, o) {
  const { M, P } = F, cu = (f.u0 + f.u1) / 2, W = f.u1 - f.u0;
  if (f.type === 'cafe') {
    shopfront(F, f, MATS.paintBurg, f.sign ? SIGN.cafe : null, { back: MATS.cafeBack, floor: MATS.mosaic, side: MATS.interiorWarm });
    if (f.bar) {   // the back bar: bottles on two lit shelves under a mirror
      for (let u = f.u0 + 0.6; u < f.u1 - 0.5; u += 1.2) { const q = P(u, -4.2); propBottle(q[0], 1.25, q[1], rnd() < 0.5 ? 0 : 1, pick(BOTTLE_COL), rnd() < 0.5 ? 0 : 2); const q2 = P(u + 0.4, -4.2); propBottle(q2[0], 1.65, q2[1], 2, BOTTLE_COL[4], 3); }
      SB.add(boxF(W - 0.7, 0.04, 0.3), MATS.woodWarm, M(cu, 1.23, -4.2)); SB.add(boxF(W - 0.7, 0.04, 0.3), MATS.woodWarm, M(cu, 1.63, -4.2)); SB.add(new THREE.PlaneGeometry(W - 0.8, 0.9), MATS.mirror, M(cu, 2.35, -4.38)); giltFrame(M, cu, 2.35, -4.37, W - 0.8, 0.9); }
    cafeRoom(F, f, W, cu);
    if (f.bar) { SB.add(boxF(Math.min(3.4, W - 1), 1.0, 0.55), MATS.paintBurg, M(cu, 0.64, -3.0));
      { const bw = Math.min(3.4, W - 1), pm = paPanelMat(MATS.paintBurg), n = Math.round(bw / 0.55), pw = bw / n; if (pm) for (let i = 0; i < n; i++) SB.add(planeUV(pw - 0.08, 0.62, [0, 0, 1, 1]), pm, M(cu - bw / 2 + (i + 0.5) * pw, 0.62, -2.723));   // v49: panelled bar front and a brass foot rail
        const r0 = F.P(cu - bw / 2 + 0.1, -2.6), r1 = F.P(cu + bw / 2 - 0.1, -2.6); addRod(SB, MATS.brass, [r0[0], 0.3, r0[1]], [r1[0], 0.3, r1[1]], 0.02, 10); for (let i = 0; i <= 3; i++) { const q = F.P(cu - bw / 2 + 0.2 + i * (bw - 0.4) / 3, -2.66); addRod(SB, MATS.brass, [q[0], 0.3, q[1]], [F.P(cu - bw / 2 + 0.2 + i * (bw - 0.4) / 3, -2.73)[0], 0.3, F.P(cu - bw / 2 + 0.2 + i * (bw - 0.4) / 3, -2.73)[1]], 0.012, 6); } } SB.add(boxF(Math.min(3.6, W - 0.8), 0.05, 0.65), MATS.metal, M(cu, 1.165, -3.0));
      SB.add(boxF(0.62, 0.4, 0.42), MATS.chromeM, M(cu - 1.0, 1.39, -3.1)); SB.add(boxF(0.66, 0.04, 0.46), MATS.brass, M(cu - 1.0, 1.61, -3.1)); for (const k of [-0.15, 0.15]) SB.add(cylG(0.035, 0.035, 0.08, 10), MATS.chromeM, M(cu - 1.0 + k, 1.3, -2.86));
      for (let k = 0; k < 4; k++) SB.add(latheG([[0, 0], [0.026, 0], [0.034, 0.03], [0.037, 0.058], [0, 0.058]], 12), MATS.porcelainS, M(cu - 1.18 + k * 0.12, 1.63, -3.1)); }
    if (f.bar) { SB.add(boxF(W - 0.8, 0.012, 0.025), MATS.ledWarm, M(cu, 1.203, -4.07)); SB.add(boxF(W - 0.8, 0.012, 0.025), MATS.ledWarm, M(cu, 1.603, -4.07)); }
    SB.add(planeUV(1.1, 0.62, SIGN.ardoise), MATS.signs, M(cu + W / 4, 3.25, -4.37)); SB.add(boxF(1.18, 0.7, 0.03), MATS.woodWarm, M(cu + W / 4, 3.25, -4.392));
    for (let u = f.u0 + 1.3; u < f.u1 - 0.8; u += 2.4) { const q = P(u, -2.6); SB.add(ellG(0.16, 0.16, 0.16, 12, 9), MATS.globe, mtx(q[0], 3.3, q[1])); addRod(SB, MATS.brass, [q[0], 3.46, q[1]], [q[0], 4.38, q[1]], 0.006, 4); halo(q[0], 3.3, q[1], 0.5, [1, 0.8, 0.5], 3); const t = P(u + 0.6, -1.6); cafeTable(t[0], 0.14, t[1], true); for (const s of [-1, 1]) { const c = P(u + 0.6 + s * 0.42, -1.6); bistroChair(c[0], 0.14, c[1], F.ry + (s > 0 ? PI / 2 : -PI / 2) + rnd(-0.15, 0.15), s > 0 ? 'weaveA' : 'weaveB', true); } }
    for (let u = f.u0 + 0.8; u < f.u1 - 0.4; u += 1.6) { const q = P(u, 1.0); pool(q[0], q[1], 2.4, 0.6, 3); }
  } else if (f.type === 'cafedoor') {
    SB.add(boxF(0.12, 3.2, 0.2), MATS.paintBurg, M(f.u0 + 0.06, 1.6, 0.05)); SB.add(boxF(0.12, 3.2, 0.2), MATS.paintBurg, M(f.u1 - 0.06, 1.6, 0.05)); SB.add(boxF(W, 0.5, 0.24), MATS.paintBurg, M(cu, 3.4, 0.08)); if (f.sign) SB.add(planeUV(W - 0.2, 0.4, SIGN.cafe), MATS.signs, M(cu, 3.4, 0.212));
    SB.add(new THREE.PlaneGeometry(W - 0.24, 2.9), MATS.shopGlass, M(cu, 1.6, -0.1)); SB.add(boxF(0.06, 2.9, 0.08), MATS.paintBurg, M(cu, 1.6, -0.08)); SB.add(boxF(W - 0.24, 0.5, 0.06), MATS.paintBurg, M(cu, 0.39, -0.1));
    interior(F, f.u0 + 0.12, f.u1 - 0.12, { back: MATS.cafeBack, floor: MATS.mosaic, side: MATS.interiorWarm });
    const q = P(cu, 0.55); parisWallLantern(q[0], 3.9, q[1], F.ry);
  } else if (f.type === 'bookshop') {
    shopfront(F, f, MATS.paintGreen, SIGN.book, { back: MATS.books, side: MATS.books, floor: MATS.woodWarm });
    for (let r = 0; r < 3; r++) { SB.add(boxF(W - 0.9, 0.12 + r * 0.22, 0.32), MATS.paintGreen, M(cu, 0.84 + (0.12 + r * 0.22) / 2, -0.25 - r * 0.32)); for (let u = f.u0 + 0.6; u < f.u1 - 0.6; u += rnd(0.14, 0.24)) { const bh = rnd(0.18, 0.3), bt = rnd(0.025, 0.05), top = 0.84 + 0.12 + r * 0.22; SB.add(boxF(rnd(0.12, 0.18), bh, bt), MATS.plainVC, M(u, top + bh / 2, -0.25 - r * 0.32 + rnd(-0.03, 0.03), rnd(-0.12, 0), rnd(-0.15, 0.15)), { color: col(pick([0x5e1f24, 0x1f2f4a, 0x2b4a36, 0xd8cfb4, 0x7a5a2a, 0xe8dcc0, 0x8a3a2a])) }); } }
    // v49: floor-to-ceiling bookcases: boards every 40 cm (where the shelf lines of the books texture fall), uprights, a plinth and a cornice
    { const uL = f.u0 + 0.3, uR = f.u1 - 0.3, Wi = uR - uL, D = 4.4, Wd = MATS.woodWarm, sl = 3.5, sc = -0.85 - sl / 2;
      for (let k = 1; k <= 9; k++) { const y = 0.14 + k * 0.4 - 0.012; SB.add(boxF(Wi, 0.024, 0.12), Wd, M(cu, y, -D + 0.06)); for (const [u, s] of [[uL, 1], [uR, -1]]) SB.add(boxF(sl, 0.024, 0.12), Wd, M(u + s * 0.06, y, sc, 0, s * PI / 2)); }
      SB.add(boxF(Wi, 0.13, 0.14), Wd, M(cu, 0.205, -D + 0.07)); SB.add(boxF(Wi, 0.1, 0.17), Wd, M(cu, 3.9, -D + 0.085));
      for (let i = 0, n = Math.max(2, Math.round(Wi / 0.9)); i <= n; i++) SB.add(boxF(0.035, 3.75, 0.13), Wd, M(uL + 0.02 + i * (Wi - 0.04) / n, 0.14 + 1.875, -D + 0.065));
      for (const [u, s] of [[uL, 1], [uR, -1]]) { SB.add(boxF(sl, 0.13, 0.14), Wd, M(u + s * 0.07, 0.205, sc, 0, s * PI / 2)); SB.add(boxF(sl, 0.1, 0.17), Wd, M(u + s * 0.085, 3.9, sc, 0, s * PI / 2));
        for (let i = 0; i <= 4; i++) SB.add(boxF(0.13, 3.75, 0.035), Wd, M(u + s * 0.065, 0.14 + 1.875, -0.85 - i * sl / 4)); } }
    const q = P(cu, -2.5); SB.add(ellG(0.12, 0.12, 0.12, 10, 8), MATS.globe, mtx(q[0], 3.4, q[1])); halo(q[0], 3.4, q[1], 0.4, [1, 0.8, 0.5], 3); pool(...P(cu, 0.9), 1.6, 0.25, 3);
  } else if (f.type === 'boulangerie') {
    shopfront(F, f, MATS.paintCream, SIGN.boul, { back: MATS.bakeryBack, side: MATS.bakeryBack, floor: MATS.mosaic });
    for (let r = 0; r < 3; r++) { const y = 0.9 + r * 0.3, w = -0.28 - r * 0.32; SB.add(boxF(W - 0.9, 0.04, 0.3), MATS.woodWarm, M(cu, y, w)); SB.add(boxF(W - 0.9, 0.012, 0.28), MATS.plainVC, M(cu, y + 0.026, w), { color: col(0xf4efe4) }); for (let u = f.u0 + 0.62; u < f.u1 - 0.55; u += 0.15) for (const dw of [-0.07, 0.07]) pastry(P(u + rnd(-0.02, 0.02), w + dw), y + 0.032, r, F.ry); }
    for (let k = 0; k < 3; k++) { SB.add(boxF(W - 1.0, 0.035, 0.32), MATS.woodWarm, M(cu, 1.3 + k * 0.45, -4.2)); for (let u = f.u0 + 0.7; u < f.u1 - 0.6; u += 0.24) SB.add(lumpy(ellG(0.11, 0.07, 0.09, 10, 7), 0.08, 12, u * 3 + k), MATS.pastry, M(u, 1.3 + k * 0.45 + 0.08, -4.2 + rnd(-0.06, 0.06), 0, rnd(-0.4, 0.4)), { color: col(pick([0xb8762e, 0xa86a2a, 0xc88a3c])) }); }
    for (const u of [f.u0 + 0.55, f.u1 - 0.55]) { const q = P(u, -0.7); SB.add(latheG([[0, 0], [0.14, 0], [0.16, 0.45], [0.15, 0.45], [0.13, 0.02], [0, 0.02]], 14), MATS.rattan || MATS.woodWarm, mtx(q[0], 0.84, q[1])); for (let k = 0; k < 6; k++) { const a = k * 1.05, r2 = 0.07; SB.add(cylG(0.028, 0.028, 0.7, 8), MATS.pastry, mtx(q[0] + Math.cos(a) * r2, 0.84 + 0.35 + 0.1, q[1] + Math.sin(a) * r2, Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15), { color: col(0xc98a3a) }); } }
    const q = P(cu, -2.5); SB.add(ellG(0.12, 0.12, 0.12, 10, 8), MATS.globe, mtx(q[0], 3.4, q[1])); halo(q[0], 3.4, q[1], 0.4, [1, 0.8, 0.5], 3); pool(...P(cu, 0.9), 1.6, 0.25, 3);
  } else if (f.type === 'shop') {
    const pm = MATS[f.paint || 'paintBlack']; shopfront(F, f, pm, f.sign !== undefined ? SIGN.gen[f.sign] : null, { back: MATS.interiorDim }); if (f.sign2 !== undefined) SB.add(planeUV(W - 0.4, 0.5, SIGN2.fascia[f.sign2]), MATS.signs2, M(cu, (f.h || 3.6) - 0.29, 0.278)); shopDisplay(F, f, W, cu);
  } else if (f.type === 'door') {
    const h = f.h || 3.6, y0 = f.y0 || 0; SB.add(panelBoxG(W - 0.08, h - 0.5 - y0, 0.1, 0, 0.5), MATS[f.paint || 'pdoorGreen'], M(cu, y0 + (h - 0.5 - y0) / 2, -0.25)); SB.add(new THREE.PlaneGeometry(W - 0.1, 0.42), MATS.winDark, M(cu, h - 0.25, -0.26)); SB.add(new THREE.PlaneGeometry(W - 0.1, 0.42), MATS.rail, M(cu, h - 0.25, -0.24));
    const q = P(cu, -0.18); SB.add(ellG(0.04, 0.04, 0.04), MATS.brass, mtx(q[0], y0 + 1.6, q[1]));
    for (const s of [-1, 1]) SB.add(boxF(0.18, h + 0.1, 0.06), MATS.stone, M(cu + s * (W / 2 + 0.09), (y0 + h + 0.1) / 2 + y0 / 2, 0.03));
  } else if (f.type === 'passage') {
    const r = W / 2, sp = (f.h || 4.2) - 1.6; const sh = new THREE.Shape(); sh.moveTo(r, 0); sh.lineTo(r, 1.6); sh.lineTo(-r, 1.6); sh.lineTo(-r, 0); sh.absarc(0, 0, r - 0.001, PI, 0, true);
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 0.45, bevelEnabled: false, curveSegments: 14 }); eg.userData.metric = true; SB.add(eg, MATS.rust, M(cu, sp, -0.45), { uvOff: [0, 0] });
    if (!f.inner) { const D = o.D || 11.6; for (const [u, s] of [[f.u0 - 0.15, -1], [f.u1 + 0.15, 1]]) SB.add(boxF(0.3, F.gh, D - 0.45), MATS.stone, M(u, F.gh / 2, -(0.45 + D) / 2), { uvOff: [rnd(5), 0] });
      const v = new THREE.CylinderGeometry(r, r, D - 0.45, 14, 1, true, PI / 2, PI); v.rotateX(PI / 2); SB.add(v, MATS.stone, M(cu, sp, -(0.45 + D) / 2)); }
  }
}
function pastry(q, y, r, ry) {
  const t = (r + Math.floor(rnd(3))) % 4, gold = col(pick([0xd9963a, 0xc98535, 0xe0a84a])), S = 1.45;
  if (t === 0) { const g = new THREE.TorusGeometry(0.05 * S, 0.022 * S, 6, 10, 2.3); g.scale(1, 1, 0.75); SB.add(g, MATS.pastry, mtx(q[0], y + 0.018, q[1], -PI / 2, ry + rnd(-0.5, 0.5), 0), { color: gold }); }
  else if (t === 1) SB.add(roundBoxG(0.1 * S, 0.035 * S, 0.07 * S, 0.015), MATS.pastry, mtx(q[0], y + 0.025, q[1], 0, ry + rnd(-0.3, 0.3), 0), { color: col(0xb87a38) });
  else if (t === 2) { SB.add(latheG([[0, 0], [0.08, 0], [0.087, 0.035], [0.08, 0.042], [0, 0.042]], 14), MATS.pastry, mtx(q[0], y, q[1]), { color: col(0xd8a050) }); SB.add(cylG(0.07, 0.07, 0.01, 14), MATS.pastry, mtx(q[0], y + 0.044, q[1]), { color: col(pick([0xc8203a, 0xf0d040, 0x6a2a20, 0x5a8a2a])) }); }
  else { SB.add(ellG(0.065 * S, 0.02 * S, 0.022 * S, 10, 6), MATS.pastry, mtx(q[0], y + 0.028, q[1], 0, ry + PI / 2, 0), { color: col(0xd8a050) }); SB.add(ellG(0.06 * S, 0.008 * S, 0.02 * S, 10, 4), MATS.pastry, mtx(q[0], y + 0.052, q[1], 0, ry + PI / 2, 0), { color: col(pick([0x4a2a18, 0xe8b8c8, 0xf0d888])) }); }
}
// ---------- café furniture ----------
// v49: a Parisian bent-rattan bistro chair (the Drucker / Gatti kind). One bent cane runs up from each back foot, past the seat
// and round the top of the back as a hoop; the seat is a woven panel inside a double rim; the back is a woven band curved round
// the sitter; the legs splay and a ring of cane ties them together. Built once in local space (+Z is the back) and stamped.
let CHAIR_G = null;
function rattanTube(pts, r, segs, closed, rad) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), !!closed, 'centripetal'), g = new THREE.TubeGeometry(c, segs, r, rad || 6, !!closed), uv = g.attributes.uv, L = c.getLength();
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L, uv.getY(i) * TAU * r);
  g.userData.metric = true; return g;
}
function chairGeos() {
  if (CHAIR_G) return CHAIR_G;
  const cane = [], weave = [], S = 0.465, n = 32;
  // seat outline: a squarish superellipse, the back edge pulled in to meet the hoop
  const outline = (k, y, i0) => { const out = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), e = 2 / 4.2;
    const x = Math.sign(c) * Math.pow(Math.abs(c), e) * 0.205 * k, zz = Math.sign(s) * Math.pow(Math.abs(s), e), z = (zz < 0 ? zz * 0.205 : zz * 0.175) * k + (zz > 0 ? -0.03 * x * x / 0.04 : 0); out.push([x, y, z]); } return out; };
  cane.push(rattanTube(outline(1, S - 0.012, 0), 0.0165, 30, true, 4));
  cane.push(rattanTube(outline(0.965, S - 0.045, 0), 0.012, 24, true, 3));
  { const sh = new THREE.Shape(outline(0.985, 0, 0).map(p => new THREE.Vector2(p[0], -p[2]))), g = new THREE.ShapeGeometry(sh, 3); g.rotateX(-PI / 2); g.translate(0, S - 0.006, 0);
    const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, S - 0.006 - 0.012 * (1 - (x * x) / 0.042) * (1 - Math.pow(z / 0.2, 2))); uv.setXY(i, x, z); } g.computeVertexNormals(); g.userData.metric = true; weave.push(g); }
  // the back: where the hoop runs across the top, and the woven band's curve (concave towards the sitter)
  const backZ = (x, y) => 0.205 + 0.07 * (1 - Math.min(1, (x * x) / 0.04)) + (y - S) * 0.16;
  for (const sd of [-1, 1]) {   // front legs, splayed
    cane.push(rattanTube([[sd * 0.18, S - 0.02, -0.165], [sd * 0.192, 0.24, -0.185], [sd * 0.205, 0.004, -0.205]], 0.0145, 8, false, 5)); }
  { const H = [], side = sd => [[sd * 0.215, 0.004, 0.255], [sd * 0.2, 0.22, 0.215], [sd * 0.188, S - 0.02, 0.172], [sd * 0.192, 0.6, 0.2], [sd * 0.197, 0.74, backZ(sd * 0.197, 0.74)], [sd * 0.185, 0.85, backZ(sd * 0.185, 0.85) + 0.004]];
    H.push(...side(-1)); for (let k = 1; k <= 7; k++) { const x = -0.15 + k * 0.3 / 8; H.push([x, 0.885 - 0.012 * Math.pow(x / 0.15, 2), backZ(x, 0.885) + 0.006]); } H.push(...side(1).reverse());
    cane.push(rattanTube(H, 0.0155, 44, false, 4)); }
  // the woven back band between y 0.63 and 0.83, with a cane top and bottom
  { const nx = 16, ny = 3, pos = [], uv = [], idx = [], y0 = 0.63, y1 = 0.83;
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = -0.188 + i * 0.376 / nx, y = y0 + (y1 - y0) * j / ny; pos.push(x, y, backZ(x, y) - 0.004); uv.push(x, y); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.metric = true; weave.push(g);
    for (const y of [y0 - 0.004, y1 + 0.004]) { const P = []; for (let i = 0; i <= 8; i++) { const x = -0.19 + i * 0.38 / 8; P.push([x, y, backZ(x, y) - 0.004]); } cane.push(rattanTube(P, 0.0095, 14, false, 4)); } }
  // the leg ring and the little hoops under the seat front
  { const y = 0.17, P = [[-0.198, y, -0.196], [0, y, -0.205], [0.198, y, -0.196], [0.207, y, 0.01], [0.207, y, 0.226], [0, y, 0.21], [-0.207, y, 0.226], [-0.207, y, 0.01]]; cane.push(rattanTube(P, 0.0105, 18, true, 3)); }
  for (const sd of [-1, 1]) cane.push(rattanTube([[sd * 0.186, S - 0.05, -0.17], [sd * 0.12, S - 0.11, -0.19], [sd * 0.04, S - 0.05, -0.192]], 0.008, 8, false, 4));
  const merge = L => { const g = mergeGeos(L.map(q => { const c = q.clone(); if (!c.index) { const a = []; for (let i = 0; i < c.attributes.position.count; i++) a.push(i); c.setIndex(a); } return c; })); g.userData.metric = true; return g; };   // metric: each stamp gets its own UV offset, so no two chairs' weave lines up
  CHAIR_G = { cane: merge(cane), weave: merge(weave) }; return CHAIR_G;
}
function bistroChair(x, y, z, ry, wv, inside) {
  const G = chairGeos(), m = mtx(x, y, z, 0, ry, 0);
  SB.add(G.cane, MATS.rattanT, m); SB.add(G.weave, MATS[wv], m);
  aoBlob(x, z, 0.27, 0.27, 0.22); aoBlob(x, z, 0.26, 0.26, 0.3); if (!inside) { colCirc(x, z, 0.24, 'chair'); reg('bistro-chair', x, y, z, 0.24, y); }
}
function cafeTable(x, y, z, inside) {
  SB.add(cylG(0.3, 0.3, 0.025, 24), MATS.marble, mtx(x, y + 0.73, z)); SB.add(cylG(0.305, 0.305, 0.012, 24), MATS.brass, mtx(x, y + 0.712, z));
  SB.add(cylG(0.025, 0.03, 0.7, 8), MATS.iron, mtx(x, y + 0.36, z)); SB.add(latheG([[0, 0], [0.24, 0], [0.22, 0.03], [0.05, 0.06], [0, 0.06]], 16), MATS.iron, mtx(x, y + 0.001, z));
  aoBlob(x, z, 0.32, 0.32, 0.3); if (!inside) { colCirc(x, z, 0.31, 'table'); reg('cafe-table', x, y, z, 0.31, y); }
}
function cupSaucer(x, y, z, full) {
  if (photoHas('cup') && photoCup(SB, x, y, z, x * 7 + z * 3, full ? MATS.pmCoffee || stdMat('pmCoffee', { color: 0x3a2010, roughness: 0.15 }) : null, { name: '' })) return;
  SB.add(latheG([[0, 0], [0.06, 0], [0.068, 0.008], [0.064, 0.012], [0.055, 0.006], [0, 0.006]], 18), MATS.plainVC, mtx(x, y, z), { color: col(0xf8f6f0) });
  SB.add(latheG([[0, 0], [0.026, 0], [0.034, 0.03], [0.037, 0.058], [0.034, 0.058], [0.031, 0.031], [0.024, 0.006], [0, 0.006]], 18), MATS.plainVC, mtx(x, y + 0.008, z), { color: col(0xf8f6f0) });
  SB.add(new THREE.TorusGeometry(0.014, 0.004, 5, 10, PI * 1.3), MATS.plainVC, mtx(x + 0.04, y + 0.04, z, 0, 0, -PI * 0.15), { color: col(0xf8f6f0) });
  if (full) SB.add(cylG(0.032, 0.032, 0.003, 14), MATS.plainVC, mtx(x, y + 0.055, z), { color: col(0x3a2416) });
  SB.add(boxG(0.012, 0.002, 0.075), MATS.metal, mtx(x + 0.045, y + 0.012, z + 0.01, 0, 0.5, 0));
}
function ashtray(x, y, z) { SB.add(latheG([[0, 0], [0.04, 0], [0.047, 0.004], [0.05, 0.016], [0.046, 0.018], [0.04, 0.01], [0.032, 0.007], [0, 0.007]], 20), MATS.porcelainS, mtx(x, y, z)); }
function smallVase(x, y, z, c) { SB.add(latheG([[0, 0], [0.025, 0], [0.03, 0.04], [0.014, 0.1], [0.016, 0.11], [0.013, 0.11], [0.011, 0.1], [0, 0.005]], 12), MATS.bottleGlass, mtx(x, y, z), { color: new THREE.Color(0.7, 0.85, 0.85) });
  const n = 2 + (Math.abs(Math.round(x * 7 + z * 3)) % 2); for (let k = 0; k < n; k++) { const a = k * 2.3 + x * 3, ln = 0.035 + 0.02 * k, hx = x + Math.cos(a) * ln, hz = z + Math.sin(a) * ln, hy = y + 0.19 + 0.03 * k; addRod(SB, MATS.stemG, [x, y + 0.02, z], [hx, hy, hz], 0.0025, 4);
    for (let p = 0; p < 5; p++) { const pa = p * TAU / 5 + a; SB.add(ellG(0.014, 0.004, 0.009, 6, 4), MATS.plainVC, mtx(hx + Math.cos(pa) * 0.011, hy, hz + Math.sin(pa) * 0.011, 0, -pa, 0.35), { color: col(c) }); }
    SB.add(ellG(0.006, 0.005, 0.006, 6, 4), MATS.plainVC, mtx(hx, hy + 0.003, hz), { color: col(c === 0xf2c94c ? 0x8a5a1a : 0xf2c230) }); SB.add(ellG(0.018, 0.003, 0.008, 6, 4), MATS.stemG, mtx((x + hx) / 2, (y + hy) / 2 + 0.03, (z + hz) / 2, 0, a, 0.5)); } }
function tableCard(x, y, z, ry) { SB.add(planeUV(0.09, 0.12, SIGN.card), MATS.signs, mtx(x, y + 0.065, z, -0.15, ry, 0)); SB.add(planeUV(0.09, 0.12, SIGN.card), MATS.signs, mtx(x, y + 0.065, z, 0.15, ry + PI, 0)); SB.add(boxG(0.06, 0.012, 0.04), MATS.brass, mtx(x, y + 0.006, z, 0, ry, 0)); }
function tealight(x, y, z) { SB.add(latheG([[0, 0], [0.033, 0], [0.035, 0.075], [0.031, 0.075], [0.029, 0.006], [0, 0.006]], 14), MATS.votive, mtx(x, y, z)); SB.add(cylG(0.024, 0.024, 0.02, 14), MATS.wax, mtx(x, y + 0.016, z)); SB.add(cylG(0.0012, 0.0012, 0.008, 4), MATS.paintBlack, mtx(x, y + 0.03, z)); SB.add(ellG(0.005, 0.012, 0.005, 6, 4), MATS.flame, mtx(x, y + 0.04, z)); halo(x, y + 0.04, z, 0.2, [1, 0.6, 0.28], 1); pool(x, z, 0.7, 0.2, 1); }
function cafeTerrace() {
  const Y = 0.14, T = Y + 0.743; let i = 0; const tx = -3.9, cx = -4.45; PARIS.drinks = [];
  for (const z of [-15.0, -13.0, -11.2, -7.6]) { cafeTable(tx, Y, z); bistroChair(cx, Y, z - 0.33, -PI / 2, i % 2 ? 'weaveA' : 'weaveB'); bistroChair(cx, Y, z + 0.33, -PI / 2, i % 2 ? 'weaveB' : 'weaveA'); if (z === -15.0 || z === -11.2) PARIS.drinks.push([tx + 0.06, T, z - 0.1, 0]); else if (z !== -7.6) propTumbler(tx + 0.1, T, z - 0.08); ashtray(tx - 0.12, T, z + 0.12); smallVase(tx + 0.12, T, z + 0.12, pick([0xe0405a, 0xf2c94c, 0xf6f0e6])); tealight(tx - 0.05, T, z - 0.15); i++; }
  { const z = -9.4; cafeTable(tx, Y, z); bistroChair(-4.45, Y, z, -PI / 2, 'weaveA'); PARIS.drinks.push([tx + 0.02, T, z + 0.04, 1]); propTumbler(tx - 0.12, T, z + 0.14); ashtray(tx - 0.1, T, z - 0.17); smallVase(tx + 0.17, T, z + 0.16, 0xe0405a); tableCard(tx - 0.2, T, z, -PI / 2); hitBox('Menu', tx - 0.2, T + 0.07, z, 0.3, 0.3, 0.3, 'menu'); tealight(tx - 0.02, T, z + 0.21); PL.table = [tx, T + 0.75, z]; PARIS.myTable = [tx, T, z];
    SB.add(boxG(0.16, 0.012, 0.24), MATS.plainVC, mtx(tx + 0.19, T + 0.006, z - 0.05, 0, 0.2, 0), { color: col(0xe8e2d4) }); }
  for (const x of [-9.0, -11.1, -13.2, -15.3]) { const tz = bFZ(x) + 1.01; cafeTable(x, Y, tz); bistroChair(x - 0.33, Y, bFZ(x - 0.33) + 0.56, PI, i % 2 ? 'weaveA' : 'weaveB'); bistroChair(x + 0.33, Y, bFZ(x + 0.33) + 0.56, PI, i % 2 ? 'weaveB' : 'weaveA'); if (x === -11.1 || x === -15.3) PARIS.drinks.push([x + 0.06, T, tz - 0.1, 0]); ashtray(x + 0.12, T, tz + 0.1); smallVase(x - 0.12, T, tz - 0.12, pick([0xe0405a, 0xf2c94c])); tealight(x + 0.04, T, tz + 0.14); i++; }
  { const z = -7.6, np = new THREE.PlaneGeometry(0.29, 0.21); np.rotateX(-PI / 2); SB.add(np, MATS.paperM, mtx(tx + 0.07, T + 0.004, z - 0.05, 0, 0.45, 0)); }
  const billTray = (x, z) => { SB.add(latheG([[0, 0], [0.05, 0], [0.055, 0.012], [0.05, 0.012], [0.045, 0.004], [0, 0.004]], 14), MATS.paintBlack, mtx(x, T, z)); const sl = new THREE.PlaneGeometry(0.04, 0.07); sl.rotateX(-PI / 2); SB.add(sl, MATS.paperM, mtx(x, T + 0.006, z, 0, 0.3, 0)); };
  const sugarBowl = (x, z) => { SB.add(latheG([[0, 0], [0.025, 0], [0.036, 0.03], [0.034, 0.042], [0.03, 0.042], [0.03, 0.03], [0, 0.03]], 14), MATS.porcelainS, mtx(x, T, z)); for (let k = 0; k < 3; k++) SB.add(boxG(0.013, 0.013, 0.013), MATS.porcelainS, mtx(x - 0.01 + k * 0.012, T + 0.037, z + (k % 2) * 0.008, 0, k, 0)); };
  billTray(-13.2 + 0.1, bFZ(-13.2) + 1.01 + 0.06); billTray(tx - 0.08, -13.0 - 0.02); sugarBowl(tx + 0.12, -13.0 - 0.16); sugarBowl(-9.0 + 0.1, bFZ(-9.0) + 1.01 - 0.06);
  colSeg(-4.78, -6.6, -4.78, -15.7, 'cafefront'); colSeg(-7.4, bFZ(-7.4) + 0.22, -15.7, bFZ(-15.7) + 0.22, 'cafefront');
  SB.add(new THREE.PlaneGeometry(3.4, 0.85), MATS.gilt, mtx(-5.012, 2.3, -11.15, 0, PI / 2, 0)); SB.add(new THREE.PlaneGeometry(2.6, 0.65), MATS.gilt, mtx(-11.6, 2.3, bFZ(-11.6) - 0.012, 0, 0.0807, 0));
  // v49: the awning is canvas now: it unrolls from a box on top of the fascia, sags a little between the arms and across its
  // width, and ends in a front bar with the lettered valance (it was a flat board)
  const aw = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, nx = -uz, nz = ux, ry = Math.atan2(-uz, ux), d = 1.2, y0 = 3.68, y1 = 3.02, w0 = 0.16;
    const P = (u, w) => [a[0] + ux * u + nx * w, a[1] + uz * u + nz * w];
    { const nu = Math.max(8, Math.ceil(L / 0.1)), nv = 10, pos = [], uv = [], idx = [], sag = (u, t) => 0.04 * Math.sin(PI * t) + 0.035 * t * Math.pow(Math.sin(PI * clamp((u - 0.2) / 2.4 - Math.floor((u - 0.2) / 2.4), 0, 1)), 2);
      for (const side of [0, 1]) { const b0 = pos.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = L * i / nu, t = j / nv, w = w0 + (d - w0) * t, q = P(u, w); pos.push(q[0], y0 + (y1 - y0) * t - sag(u, t) - side * 0.004, q[1]); uv.push(u, w * 1.18); }
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const A = b0 + j * (nu + 1) + i, B = A + 1, C = A + nu + 1, D = C + 1; if (side) idx.push(A, B, D, A, D, C); else idx.push(A, D, B, A, C, D); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.userData.metric = true; SB.add(g, MATS.cloth, null, { color: col(0x5e1726) }); }
    { const c = P(L / 2, 0.13), rb = cylG(0.085, 0.085, L + 0.04, 16); rb.rotateZ(PI / 2); SB.add(rb, MATS.paintBurg, mtx(c[0], 3.71, c[1], 0, ry, 0)); }
    const fv = P(L / 2, d + 0.012), bv = P(L / 2, d - 0.002); SB.add(planeUV(L, 0.3, SIGN.valance), MATS.valance, mtx(fv[0], 2.87, fv[1], 0, ry, 0)); SB.add(planeUV(L, 0.3, [SIGN.valance[0], SIGN.valance[1], SIGN.valance[2], SIGN.valance[1] + 0.001]), MATS.valance, mtx(bv[0], 2.87, bv[1], 0, ry + PI, 0));
    { const f0 = P(0, d), f1 = P(L, d); addRod(SB, MATS.iron, [f0[0], y1 - 0.005, f0[1]], [f1[0], y1 - 0.005, f1[1]], 0.016, 8); }
    for (let u = 0.2; u < L; u += 2.4) { const p0 = P(u, 0.1), p1 = P(u, d), pe = P(u, 0.45); addRod(SB, MATS.iron, [p0[0], 3.62, p0[1]], [p1[0], y1 - 0.02, p1[1]], 0.013, 6); addRod(SB, MATS.iron, [P(u, 0.03)[0], 2.95, P(u, 0.03)[1]], [pe[0], 3.43, pe[1]], 0.01, 5); }
    cover(Math.min(a[0], b[0], P(0, d)[0], P(L, d)[0]), Math.min(a[1], b[1], P(0, d)[1], P(L, d)[1]), Math.max(a[0], b[0], P(0, d)[0], P(L, d)[0]), Math.max(a[1], b[1], P(0, d)[1], P(L, d)[1]), () => 2.95, 0.6); };
  aw([-5, -6.3], [-5, -16]); aw([-7.1, -4.2], [-5, -6.3]); aw([-16, pzc(-16) - 4.2], [-7.1, -4.2]);
  { const x = -3.75, z = -16.6, ry = faceRY(0.3, 1); SB.add(planeUV(0.5, 0.75, SIGN.ardoise), MATS.signs, mtx(x, 0.14 + 0.62, z, -0.18, ry, 0).multiply(mtx(0, 0, -0.02, 0, PI, 0))); SB.add(boxG(0.56, 0.82, 0.03), MATS.woodWarm, mtx(x, 0.14 + 0.6, z, -0.18, ry, 0)); const back = mtx(x, 0.14, z, 0, ry, 0).multiply(mtx(0, 0.5, 0.18, 0.2, 0, 0)); SB.add(boxG(0.5, 1.0, 0.03), MATS.woodWarm, back); colRect(x, z, 0.3, 0.25, ry, 'menu'); reg('ardoise', x, 0.14, z, 0.3, 'none'); }
  { const g = new THREE.LatheGeometry([[0, -0.42], [0.16, 0], [0, 0.42]].map(p => new THREE.Vector2(p[0], p[1])), 4); SB.add(g, MATS.tabac, mtx(-5.62, 3.95, -4.88, 0, PI / 4, 0)); addRod(SB, MATS.iron, [-5.95, 4.55, -5.2], [-5.62, 4.55, -4.88], 0.015, 5); addRod(SB, MATS.iron, [-5.62, 4.55, -4.88], [-5.62, 4.37, -4.88], 0.006, 4); }
}
// ---------- street furniture ----------
function parisLamp(x, z, grp) {
  const y0 = parisSurf(x, z), M = MATS.iron, near = Math.hypot(x, z) < 18;
  if (photoPut('parislamp', x, y0, z, 0, 1, { slots: { lampglass: MATS.bulbStr, lampbulb: MATS.bulbStr } }, { cluster: near ? 'lamp' + Math.round(x) + '_' + Math.round(z) : 'lampsfar' })) { const hy = y0 + 3.4;
    halo(x, hy, z, 1.5, [1, 0.7, 0.36], grp === undefined ? 0 : grp); pool(x, z, 6.2, 1.5, 0); hitBox('Street lamps', x, hy, z, 0.7, 0.9, 0.7, 'string');
    colCirc(x, z, 0.14, 'lamp'); aoBlob(x, z, 0.22, 0.22, 0.4); reg('street-lamp', x, y0, z, 0.15, y0); PARIS.lamps.push([x, hy, z]); return; }
  SB.add(latheG([[0, 0], [0.16, 0], [0.16, 0.12], [0.12, 0.2], [0.11, 0.55], [0.075, 0.7], [0.06, 1.0], [0.05, 3.2], [0.07, 3.3], [0.04, 3.45], [0, 3.45]], 12), M, mtx(x, y0, z));
  const hy = y0 + 3.45; SB.add(latheG([[0, 0], [0.12, 0], [0.2, 0.55], [0.22, 0.58], [0, 0.58]], 6), MATS.bulbStr, mtx(x, hy, z, 0, PI / 6, 0)); SB.add(new THREE.ConeGeometry(0.27, 0.3, 6), M, mtx(x, hy + 0.73, z, 0, PI / 6, 0)); SB.add(ellG(0.04, 0.07, 0.04), M, mtx(x, hy + 0.92, z));
  halo(x, hy + 0.3, z, 1.7, [1, 0.7, 0.36], grp === undefined ? 0 : grp); pool(x, z, 6.2, 1.5, 0); hitBox('Street lamps', x, hy + 0.3, z, 0.7, 0.9, 0.7, 'string');
  colCirc(x, z, 0.14, 'lamp'); aoBlob(x, z, 0.22, 0.22, 0.4); reg('street-lamp', x, y0, z, 0.15, y0); PARIS.lamps.push([x, hy + 0.3, z]);
}
function parisWallLantern(x, y, z, ry) { SB.add(latheG([[0, 0], [0.09, 0], [0.14, 0.32], [0.15, 0.34], [0, 0.34]], 6), MATS.bulbStr, mtx(x, y, z, 0, ry, 0)); SB.add(new THREE.ConeGeometry(0.19, 0.18, 6), MATS.iron, mtx(x, y + 0.43, z, 0, ry, 0)); halo(x, y + 0.18, z, 0.6, [1, 0.74, 0.42], 0); pool(x, z, 3.0, 0.5, 0); }
function bollard(list, x, z) { if (!pOpen(x, z)) return; list.push([x, parisSurf(x, z), z]); colCirc(x, z, 0.08, 'bollard'); }
function buildBollards(list) { const g = latheG([[0, 0], [0.07, 0], [0.065, 0.1], [0.05, 0.14], [0.045, 0.82], [0.06, 0.86], [0.035, 0.9], [0.045, 0.94], [0, 0.97]], 10); const im = new THREE.InstancedMesh(g, MATS.iron, list.length), d = new THREE.Object3D(); list.forEach((b, i) => { d.position.set(...b); d.updateMatrix(); im.setMatrixAt(i, d.matrix); aoBlob(b[0], b[2], 0.1, 0.1, 0.35); }); im.castShadow = true; im.receiveShadow = true; scene.add(im); }
function bicycle(x, z, ry) {
  const y = parisSurf(x, z), Wr = 0.33, P = (lx, ly, lz) => { const [a, b] = LW(x, z, ry, lx, lz); return [a, y + ly, b]; }, frame = col(0x8ab8a8);
  for (const lz of [-0.52, 0.52]) { const t = new THREE.TorusGeometry(Wr, 0.018, 6, 28); SB.add(t, MATS.plainVC, mtx(...P(0, Wr + 0.005, lz), 0, ry + PI / 2, 0), { color: col(0x1c1c1c) }); SB.add(new THREE.TorusGeometry(Wr - 0.03, 0.006, 4, 24), MATS.metal, mtx(...P(0, Wr + 0.005, lz), 0, ry + PI / 2, 0)); for (let k = 0; k < 8; k++) { const a = k * PI / 8; addRod(SB, MATS.metal, P(0, Wr + Math.sin(a) * (Wr - 0.03), lz + Math.cos(a) * (Wr - 0.03)), P(0, Wr - Math.sin(a) * (Wr - 0.03), lz - Math.cos(a) * (Wr - 0.03)), 0.0015, 3); } }
  const bb = P(0, 0.32, 0.05), seat = P(0, 0.82, 0.18), head = P(0, 0.85, -0.38), fr = P(0, Wr, -0.52), rr = P(0, Wr, 0.52);
  for (const [p, q] of [[bb, seat], [bb, head], [seat, head], [bb, rr], [seat, rr], [head, fr]]) addRod(SB, MATS.plainVC, p, q, 0.016, 6);
  SB.b.get(MATS.plainVC).list.slice(-6).forEach(g => { const c = g.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, frame.r, frame.g, frame.b); });
  SB.add(ellG(0.13, 0.03, 0.07), MATS.plainVC, mtx(...P(0, 0.85, 0.2), 0, ry, 0), { color: col(0x4a3020) }); addRod(SB, MATS.metal, P(-0.26, 0.98, -0.4), P(0.26, 0.98, -0.4), 0.011, 6); addRod(SB, MATS.metal, head, P(0, 0.98, -0.4), 0.012, 6);
  SB.add(latheG([[0.14, 0], [0.16, 0.2], [0.155, 0.2], [0.135, 0.01], [0, 0.01]], 12), MATS.woodWarm, mtx(...P(0, 0.85, -0.6))); SB.add(cylG(0.03, 0.03, 0.62, 8), MATS.pastry, mtx(...P(0.04, 1.08, -0.6), 0.3, ry, 0.2), { color: col(0xc98a3a) });
  hitBox('Bicycle', ...P(0, 0.6, 0), 0.6, 1.0, 0.6, 'bell'); colRect(x, z, 0.2, 0.9, ry, 'bike'); aoBlob(x, z, 0.15, 0.85, 0.35, -ry); PARIS.bike = P(0, 1, -0.4);
}
// v49: a bouquiniste's cart in the shop's green: a panelled box on turned legs and two iron-rimmed wheels, and a tilted tray of
// second-hand books standing spine-up in three rows (it was a plain wooden box with a picture of books on top)
function bookCart(x, z, ry) {
  const y = 0.14, B = mtx(x, y, z, 0, ry, 0), L = (lx, ly, lz, rx, ry2, rz) => B.clone().multiply(mtx(lx, ly, lz, rx || 0, ry2 || 0, rz || 0)), G = MATS.paintGreen, pm = paPanelMat(G) || G;
  SB.add(boxF(1.1, 0.34, 0.5), G, L(0, 0.61, 0)); SB.add(boxF(1.16, 0.035, 0.56), G, L(0, 0.795, 0)); SB.add(boxF(1.14, 0.04, 0.54), G, L(0, 0.44, 0));
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) SB.add(planeUV(0.46, 0.22, [0, 0, 1, 1]), pm, L(-0.27 + k * 0.54, 0.61, s * 0.252, 0, s > 0 ? 0 : PI, 0));
  for (const s of [-1, 1]) SB.add(latheG([[0, 0], [0.026, 0], [0.022, 0.06], [0.03, 0.09], [0.018, 0.14], [0.02, 0.36], [0.03, 0.4], [0, 0.42]], 10), G, L(-0.49, 0, s * 0.2));
  for (const s of [-1, 1]) { const wl = L(0.47, 0.2, s * 0.285); SB.add(new THREE.TorusGeometry(0.19, 0.016, 6, 24), MATS.iron, wl); SB.add(cylG(0.035, 0.035, 0.05, 10), MATS.iron, L(0.47, 0.2, s * 0.275, PI / 2, 0, 0));
    for (let k = 0; k < 6; k++) SB.add(boxG(0.012, 0.36, 0.012), G, wl.clone().multiply(mtx(0, 0, 0, 0, 0, k * PI / 6))); }
  SB.add(cylG(0.012, 0.012, 0.62, 6), MATS.iron, L(0.47, 0.2, 0, PI / 2, 0, 0));
  for (const s of [-1, 1]) addRod(SB, MATS.woodWarm, new THREE.Vector3().setFromMatrixPosition(L(-0.55, 0.72, s * 0.22)).toArray(), new THREE.Vector3().setFromMatrixPosition(L(-0.85, 0.68, s * 0.22)).toArray(), 0.016, 6);
  // the tray, tilted towards the street (+Z here), with a low rim and the books
  const T = (lx, ly, lz, rx, ry2, rz) => L(0, 0.83, 0, 0.22, 0, 0).multiply(mtx(lx, ly, lz, rx || 0, ry2 || 0, rz || 0));
  SB.add(boxF(1.08, 0.02, 0.5), MATS.woodWarm, T(0, 0, 0)); for (const s of [-1, 1]) { SB.add(boxF(1.12, 0.07, 0.025), G, T(0, 0.035, s * 0.26)); SB.add(boxF(0.025, 0.07, 0.5), G, T(s * 0.55, 0.035, 0)); }
  const COLS = [0x5e1f24, 0x1f2f4a, 0x2b4a36, 0xd8cfb4, 0x7a5a2a, 0xe8dcc0, 0x8a3a2a, 0x3a2a20, 0x40506a, 0x9a8a5a, 0x6a2a3a];
  for (let r = 0; r < 3; r++) { const lz = -0.16 + r * 0.16; let lx = -0.52; while (lx < 0.5) { const t = rnd(0.018, 0.042), h = rnd(0.15, 0.23), d = rnd(0.11, 0.145), lean = lx > 0.44 ? -0.25 : rnd(-0.04, 0.04);
      SB.add(boxF(t, h, d), MATS.plainVC, T(lx + t / 2, 0.01 + h / 2, lz, 0, rnd(-0.05, 0.05), lean), { color: col(pick(COLS)) }); SB.add(boxF(t - 0.004, h + 0.003, d - 0.008), MATS.plainVC, T(lx + t / 2, 0.01 + h / 2, lz + 0.002, 0, 0, lean), { color: col(pick([0xefe6d0, 0xe6dcc4, 0xf2ead8])) });
      lx += t + 0.002; if (rnd() < 0.04) lx += 0.05; } }
  { const sp = T(0.3, 0.3, -0.14); SB.add(planeUV(0.24, 0.09, SIGN.cart), MATS.signs, sp.clone().multiply(mtx(0, 0, 0.004, -0.22, 0, 0))); SB.add(boxF(0.26, 0.11, 0.006), MATS.paintBlack, sp.clone().multiply(mtx(0, 0, 0, -0.22, 0, 0))); SB.add(cylG(0.003, 0.003, 0.26, 4), MATS.iron, T(0.3, 0.14, -0.145, -0.22, 0, 0)); }
  colRect(x, z, 0.72, 0.3, ry, 'cart'); aoBlob(x, z, 0.62, 0.32, 0.45, -ry); reg('book-cart', x, y, z, 0.5, 'none'); }
function autumnTree(x, z) {
  const y = parisSurf(x, z); SB.add(boxG(1.1, 0.02, 1.1), MATS.iron, mtx(x, y + 0.01, z)); const ph = rnd(TAU);
  const tube = (pts, r0, r1) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), g = new THREE.TubeGeometry(c, 8, 1, 7, false), p = g.attributes.position, uv = g.attributes.uv, L = c.getLength(); for (let i = 0; i < p.count; i++) { const t = uv.getX(i), q = c.getPointAt(Math.min(1, t)), r = lerp(r0, r1, t); p.setXYZ(i, q.x + (p.getX(i) - q.x) * r, q.y + (p.getY(i) - q.y) * r, q.z + (p.getZ(i) - q.z) * r); uv.setXY(i, uv.getY(i) * 0.5, t * L); } g.computeVertexNormals(); return g; };
  SB.add(tube([[x, y - 0.3, z], [x + 0.05, y + 1.5, z], [x - 0.05, y + 2.9, z + 0.05]], 0.13, 0.08), MATS.bark);
  for (let k = 0; k < 5; k++) { const a = k * 1.3 + ph, p0 = [x, y + 2.4 + k * 0.12, z], p2 = [x + Math.cos(a) * 1.3, y + 3.6 + rnd(0.4), z + Math.sin(a) * 1.3]; SB.add(tube([p0, [(p0[0] + p2[0]) / 2, p0[1] + 0.6, (p0[2] + p2[2]) / 2], p2], 0.06, 0.02), MATS.bark); }
  const cx = x, cy = y + 4.0, cz = z;
  for (let k = 0; k < 46; k++) { const a = rnd(TAU), r = Math.sqrt(rnd()) * 1.6, px = cx + Math.cos(a) * r, pz = cz + Math.sin(a) * r, py = cy + rnd(-0.8, 0.9) * (1 - r / 2.5);
    const g = new THREE.PlaneGeometry(1.1, 1.1), n = g.attributes.position.count, w = new Float32Array(n * 2), pp = new Float32Array(n).fill(ph + k * 0.2); for (let i = 0; i < n; i++) { w[i * 2] = 0.03; w[i * 2 + 1] = 0.1; } g.setAttribute('aWind', new THREE.BufferAttribute(w, 2)); g.setAttribute('aPhase', new THREE.BufferAttribute(pp, 1));
    SB.add(g, MATS.autumn, mtx(px, py, pz, rnd(-1.2, 1.2), rnd(TAU), rnd(-0.6, 0.6))); }
  colCirc(x, z, 0.16, 'tree'); aoBlob(x, z, 0.5, 0.5, 0.3); aoBlob(x, z, 1.6, 1.6, 0.18); reg('tree', x, y - 0.3, z, 0.15, 'none'); PARIS.trees.push([cx, cy, cz]);
}
function plaque(x, y, z, ry, k) { SB.add(planeUV(0.62, 0.078 * 1.0 + 0.0, SIGN.plaque[k]), MATS.signs, mtx(x, y, z, 0, ry, 0)); }
function pot(x, z, s, kind) { const y = parisSurf(x, z); SB.add(latheG([[0, 0], [0.16 * s, 0], [0.2 * s, 0.34 * s], [0.23 * s, 0.38 * s], [0.21 * s, 0.39 * s], [0.18 * s, 0.35 * s], [0, 0.32 * s]], 16), MATS.plainVC, mtx(x, y - 0.005, z), { color: col(0xb5603a) }); if (kind === 'h') addHibiscus(x, z, 0.55 * s, y + 0.3 * s); else addFoliage(x, z, 0.75 * s, y + 0.3 * s, true); colCirc(x, z, 0.24 * s, 'pot'); aoBlob(x, z, 0.26 * s, 0.26 * s, 0.4); reg('pot', x, y - 0.005, z, 0.2, y - 0.005); }
// ---------- ground ----------
function parisGround() {
  const R = 0.25, X0 = -46, X1 = 46, Z0 = -62, Z1 = 62; const bins = { road: [], side: [], court: [] };
  for (let z = Z0; z < Z1; z += R) for (let x = X0; x < X1; x += R) { const cx = x + R / 2, cz = z + R / 2; if (!pOpen(cx, cz)) continue; if (cx > 22.6 && cx < 25 && cz > 2.5 && cz < 5.5) continue; (pCourt(cx, cz) ? bins.court : pRoad(cx, cz) ? bins.road : bins.side).push([x, z]); }
  const mk = (cells, y, mat) => { const pos = new Float32Array(cells.length * 12), uv = new Float32Array(cells.length * 8), idx = new Uint32Array(cells.length * 6); cells.forEach(([x, z], i) => { pos.set([x, y, z, x + R, y, z, x + R, y, z + R, x, y, z + R], i * 12); uv.set([x, z, x + R, z, x + R, z + R, x, z + R], i * 8); idx.set([i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2], i * 6); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals(); g.userData.metric = true; SB.add(g, mat, null, { uvOff: [0, 0] }); };
  mk(bins.road, 0, MATS.pave); mk(bins.side, 0.14, MATS.asphalt); mk(bins.court, 0.14, MATS.pave);
  const base = planeM(88.5, 124); base.rotateX(-PI / 2); SB.add(base, MATS.asphalt, mtx(3.75, -0.02, 0)); for (const [z0, z1] of [[-150, -62], [62, 150]]) { const q = planeM(10.6, z1 - z0); q.rotateX(-PI / 2); SB.add(q, MATS.pave, mtx(-35.3, 0.0, (z0 + z1) / 2)); }
  const curb = (x0, z0, x1, z1, px, pz) => { const L = Math.hypot(x1 - x0, z1 - z0); if (L < 0.05) return; const ux = (x1 - x0) / L, uz = (z1 - z0) / L, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, side = Math.sign((-uz) * (px - mx) + ux * (pz - mz)) || 1, nx = -uz * side, nz = ux * side; SB.add(boxG(L + 0.02, 0.16, 0.4), MATS.curb, mtx(mx + nx * 0.065, 0.07, mz + nz * 0.065, 0, Math.atan2(-uz, ux), 0)); SB.add(boxG(L + 0.02, 0.03, 0.3), MATS.gutter, mtx(mx - nx * 0.285, 0.0, mz - nz * 0.285, 0, Math.atan2(-uz, ux), 0)); };
  curb(3.4, -25.6, 3.4, 19.6, 5, 0); curb(-3.4, -25.6, -3.4, -2.8, -5, -10); curb(-3.4, 6.74, -3.4, 19.6, -5, 10); curb(3.4, 19.6, 24, 19.6, 8, 18.8); curb(-24, 19.6, -3.4, 19.6, -8, 18.8); curb(-24, 24.4, 24, 24.4, 0, 25.2);
  { const t1 = Math.atan2(2.54, 1.6), t2 = Math.atan2(-1.4, -2.65) - TAU * 0; let a0 = t1; const n = 16, A = t2 - t1 > 0 ? t2 - TAU - t1 : t2 - t1; for (let k = 0; k < n; k++) { const a = t1 + A * k / n, b = t1 + A * (k + 1) / n; curb(-5 + 3 * Math.cos(a), 4.2 + 3 * Math.sin(a), -5 + 3 * Math.cos(b), 4.2 + 3 * Math.sin(b), -5, 4.2); } }
  for (let x = -31.6; x < -3.4; x += 1) { const xb = Math.min(-3.4, x + 1); curb(x, pzc(x) - 2.8, xb, pzc(xb) - 2.8, x, pzc(x) - 3.6); if (xb <= -7.65) curb(x, pzc(x) + 2.8, xb, pzc(xb) + 2.8, x, pzc(x) + 3.6); }
  { const zm0 = pzc(-31.6) - 2.8, zm1 = pzc(-31.6) + 2.8; curb(-31.6, -62, -31.6, -32.4, -30.8, -40); curb(-31.6, -25.6, -31.6, zm0, -30.8, -10); curb(-31.6, zm1, -31.6, 62, -30.8, 20); curb(-37.6, -62, -37.6, 62, -38.6, 0); }
  colSeg(-38.45, -150, -38.45, 150, 'shops');
  curb(-31.6, -25.6, -3.4, -25.6, -8, -24.5); curb(3.4, -25.6, 44, -25.6, 8, -24.5); curb(-31.6, -32.4, 44, -32.4, 0, -33.5);
  for (const [x, z] of [[0.9, -7.5], [-1.4, 11.0], [-18, pzc(-18)], [1.2, -29]]) { SB.add(cylG(0.34, 0.34, 0.02, 20), MATS.iron, mtx(x, 0.006, z)); }
}
// ---------- the corner's special pieces ----------
function morrisColumn(x, z) {
  const y = parisSurf(x, z), G = MATS.morris;
  SB.add(cylG(0.64, 0.66, 0.35, 24), G, mtx(x, y + 0.175, z)); SB.add(new THREE.CylinderGeometry(0.56, 0.56, 2.6, 48, 1, true), MATS.posters, mtx(x, y + 0.35 + 1.3, z));
  SB.add(cylG(0.66, 0.6, 0.18, 24), G, mtx(x, y + 3.04, z)); const d = new THREE.SphereGeometry(0.6, 20, 10, 0, TAU, 0, PI / 2); d.scale(1, 0.55, 1); SB.add(d, G, mtx(x, y + 3.13, z)); SB.add(ellG(0.06, 0.16, 0.06, 8, 6), G, mtx(x, y + 3.55, z));
  colCirc(x, z, 0.64, 'column'); aoBlob(x, z, 0.75, 0.75, 0.45); reg('morris-column', x, y, z, 0.6, y);
}
function ghostSign(x, y, z, ry, w, h) { if (PAT.ok) { const h2 = w * (PA_GHOST_V[1] - PA_GHOST_V[0]); y += (h - h2) / 2; h = h2; } SB.add(planeUV(w, h, PAT.ok ? [0, PA_GHOST_V[0], 1, PA_GHOST_V[1]] : [0, 0, 1, 1]), MATS.ghost, mtx(x, y, z, 0, ry, 0)); }
function florist(x0, z0, z1) {
  const y = 0.14; for (let z = z0 + 0.3; z < z1 - 0.2; z += 0.5) { const x = x0 + (Math.round((z - z0) / 0.5) % 2 ? 0.0 : -0.2); SB.add(cylG(0.15, 0.12, 0.32, 14), MATS.zinc, mtx(x, y + 0.16, z)); addHibiscus(x, z, 0.42, y + 0.25); }
  SB.add(boxG(0.4, 0.6, 1.2), MATS.woodWarm, mtx(x0 + 0.22, y + 0.3, (z0 + z1) / 2 + 0.6)); for (let k = 0; k < 3; k++) addFoliage(x0 + 0.25, (z0 + z1) / 2 + 0.2 + k * 0.35, 0.35, y + 0.6, true);
  colRect(x0, (z0 + z1) / 2, 0.38, (z1 - z0) / 2, 0, 'florist'); aoBlob(x0, (z0 + z1) / 2, 0.4, (z1 - z0) / 2, 0.4);
  const aw = boxG(1.0, 0.012, z1 - z0 + 0.3); SB.add(aw, MATS.awnStripe, mtx(4.55, 3.15, (z0 + z1) / 2, 0, 0, -0.35));
}
// ---------- layout ----------
function buildParis() {
  RNG = mulberry32(1789);
  parisGround();
  const bz = (x, s) => pzc(x) + s * BW, Hn = MATS.stoneHoney, Gr = MATS.stoneGrey, Cr = MATS.stone;
  facade([5, -24], [5, -12], { floors: 5, inset: [0.5, 0], stoneM: Hn, rustM: MATS.rustHoney, fwin: 'fwinB', rail: 'railB', curtains: 0.55, D: 9.6, ground: [{ u0: 0.6, u1: 6.4, type: 'shop', paint: 'paintCream', sign2: 0 }, { u0: 8.2, u1: 10.8, type: 'door', h: 3.8, paint: 'pdoorBlue' }], numbers: [[11.2, 0]] });
  facade([5, -12], [5, -6], { floors: 2, stoneM: Cr, shutters: true, shut: 'pshutSage', closed: 0.25, D: 9.6, bay: 2.9, cb: [1], dormer: 'ped', ground: [{ u0: 0.4, u1: 5.6, type: 'bookshop' }] });
  facade([5, -6], [5, 0], { floors: 5, stoneM: Gr, D: 9.6, bay: 2.9, boxes: 0.5, curtains: 0.6, ground: [{ u0: 0.4, u1: 5.6, type: 'boulangerie' }] });
  facade([5, 0], [5, 9], { floors: 6, fh: [3.4, 3.15, 3.0, 2.9, 2.8, 2.7], stoneM: Cr, fwin: 'fwinB', D: 9.6, ground: [{ u0: 0.4, u1: 2.4, type: 'door', h: 3.6, paint: 'pdoorGreen' }, { u0: 3.4, u1: 5.2, type: 'door', h: 3.8, paint: 'pdoorBlue' }, { u0: 6.1, u1: 8.6, type: 'shop', paint: 'paintGreen', sign2: 1 }], numbers: [[2.75, 1]] });
  facade([5, 9], [5, 18], { floors: 5, inset: [0, 0.5], stoneM: Hn, rustM: MATS.rustHoney, shutters: true, shut: 'pshutGrey', closed: 0.3, rail: 'railB', ground: [{ u0: 0.8, u1: 5.4, type: 'shop', paint: 'paintOx', sign: 0 }, { u0: 6.4, u1: 8.6, type: 'door', h: 3.6, paint: 'pdoorRed' }], numbers: [[8.95, 2]] });
  facade([-5, -6.3], [-5, -16], { floors: 5, stoneM: Cr, noGroundMass: true, ground: [{ u0: 0.3, u1: 9.4, type: 'cafe', sign: true, bar: true }] });
  facade([-7.1, -4.2], [-5, -6.3], { floors: 5, stoneM: Cr, bay: 2.9, noGroundMass: true, pipes: false, ground: [{ u0: 0.25, u1: 2.72, type: 'cafedoor' }] });
  facade([-16, bz(-16, -1)], [-7.1, -4.2], { floors: 5, stoneM: Cr, noGroundMass: true, ground: [{ u0: 0.3, u1: 8.6, type: 'cafe', sign: true }] });
  facade([-5, -16], [-5, -24], { floors: 6, inset: [0, 0.5], fh: [3.4, 3.15, 3.0, 2.9, 2.8, 2.7], stoneM: Hn, rustM: MATS.rustHoney, rail: 'railB', curtains: 0.5, ground: [{ u0: 0.8, u1: 3.4, type: 'door', h: 3.8, paint: 'pdoorRed' }, { u0: 4.4, u1: 7.6, type: 'shop', paint: 'paintBlack', sign: 1 }], numbers: [[3.7, 3]] });
  facade([-29.55, bz(-30, -1) - 0.3], [-23, bz(-23, -1)], { floors: 4, inset: [0.5, 0], stoneM: Gr, shutters: true, shut: 'pshutSage', closed: 0.35, ground: [{ u0: 1.6, u1: 4.2, type: 'door', h: 3.8, paint: 'pdoorBlue' }], numbers: [[4.5, 4]] });
  facade([-23, bz(-23, -1)], [-16, bz(-16, -1)], { floors: 5, stoneM: Hn, fwin: 'fwinB', ground: [{ u0: 0.6, u1: 5.6, type: 'shop', paint: 'paintBlue', sign: 2 }] });
  facade([-5.45, 4.205], [-12, bz(-12, 1)], { floors: 5, stoneM: Gr, rail: 'railB', ground: [{ u0: 0.8, u1: 5.8, type: 'shop', paint: 'paintOx', sign: 0 }], numbers: [[6.3, 5]] });
  facade([-12, bz(-12, 1)], [-19, bz(-19, 1)], { floors: 4, stoneM: Cr, shutters: true, shut: 'pshutGrey', closed: 0.3, ground: [{ u0: 1.4, u1: 4.0, type: 'door', h: 3.8, paint: 'pdoorGreen' }], numbers: [[4.3, 6]] });
  facade([-19, bz(-19, 1)], [-26, bz(-26, 1)], { floors: 5, stoneM: Hn, rustM: MATS.rustHoney, ground: [{ u0: 0.6, u1: 5.6, type: 'shop', paint: 'paintBlack' }] });
  facade([-26, bz(-26, 1)], [-29.55, bz(-30, 1) - 0.32], { floors: 6, inset: [0, 0.5], fh: [3.4, 3.15, 3.0, 2.9, 2.8, 2.7], stoneM: Gr, ground: [{ u0: 0.6, u1: 3.2, type: 'door', h: 3.8, paint: 'pdoorRed' }] });
  facade([-5, 18], [-5, 4.2], { floors: 5, inset: [0.5, 0.5], stoneM: Hn, shutters: true, shut: 'pshutSage', ground: [{ u0: 1.0, u1: 7.0, type: 'shop', paint: 'paintBlue', sign: 2 }, { u0: 9.0, u1: 11.4, type: 'door', h: 3.8, paint: 'pdoorGreen' }], numbers: [[11.7, 7]] });
  facade([5.45, 18], [23.55, 18], { floors: 5, D: 8.5, inset: [0.5, 0], stoneM: Gr, shutters: true, shut: 'pshutSage', ground: [{ u0: 2, u1: 7, type: 'shop', paint: 'paintBlue', sign: 1 }, { u0: 9, u1: 11.4, type: 'door', h: 3.8, paint: 'pdoorRed' }] });
  facade([-23.55, 18], [-5.45, 18], { floors: 6, fh: [3.4, 3.15, 3.0, 2.9, 2.8, 2.7], D: 8.5, inset: [0, 0.5], stoneM: Hn, ground: [{ u0: 4, u1: 10, type: 'shop', paint: 'paintOx' }, { u0: 13, u1: 15.4, type: 'door', h: 3.8, paint: 'pdoorGreen' }] });
  facade([23.55, 26], [4, 26], { floors: 5, stoneM: Hn, rail: 'railB', ground: [{ u0: 2, u1: 8, type: 'shop', paint: 'paintGreen', sign: 1 }, { u0: 11, u1: 13.4, type: 'door', h: 3.8, paint: 'pdoorBlue' }] });
  facade([4, 26], [-23.55, 26], { floors: 6, fh: [3.4, 3.15, 3.0, 2.9, 2.8, 2.7], stoneM: Cr, ground: [{ u0: 1.5, u1: 7.5, type: 'shop', paint: 'paintBurg', sign: 0 }, { u0: 9, u1: 11.4, type: 'door', h: 3.8, paint: 'pdoorBlue' }, { u0: 14, u1: 20, type: 'shop', paint: 'paintBlack', sign: 2 }] });
  facade([24, 18], [24, 26], { floors: 5, simple: true }); facade([-24, 26], [-24, 18], { floors: 5, simple: true, D: 5.5 });
  facade([-30, -24], [-30, -8], { floors: 5, D: 9, inset: [0.5, 0.5], stoneM: Hn, shutters: true, shut: 'pshutSage', ground: [{ u0: 3, u1: 9, type: 'shop', paint: 'paintGreen', sign: 1 }, { u0: 11.5, u1: 13.9, type: 'door', h: 3.8, paint: 'pdoorBlue' }] });
  facade([-30, -8], [-30, bz(-30, -1)], { floors: 5, D: 1.2, noGroundMass: true, inset: [0, 1.0], stoneM: Hn, shutters: true, shut: 'pshutSage', ground: [{ u0: 2, u1: 8, type: 'shop', paint: 'paintOx', sign: 0 }] });
  facade([-30, -60], [-30, -34], { floors: 6, fh: [3.4, 3.15, 3.0, 2.9, 2.8, 2.7], D: 9, inset: [0, 0.5], stoneM: Cr, ground: [{ u0: 4, u1: 10, type: 'shop', paint: 'paintBlue', sign: 2 }, { u0: 14, u1: 16.4, type: 'door', h: 3.8, paint: 'pdoorGreen' }] });
  facade([-30, -150], [-30, -60], { floors: 5, simple: true, D: 9, stoneM: Gr }); facade([-30, 60], [-30, 150], { floors: 5, simple: true, D: 9, stoneM: Gr });
  facade([-30, bz(-30, 1)], [-30, 60], { floors: 6, fh: [3.4, 3.15, 3.0, 2.9, 2.8, 2.7], D: 5.8, inset: [0.5, 0], stoneM: Cr, ground: [{ u0: 3, u1: 9, type: 'shop', paint: 'paintBlue', sign: 2 }, { u0: 14, u1: 16.4, type: 'door', h: 3.8, paint: 'pdoorRed' }, { u0: 24, u1: 30, type: 'shop', paint: 'paintBurg' }] });
  facade([-38.4, 46], [-38.4, 26], { floors: 2, D: 8, stoneM: Gr, shutters: true, shut: 'pshutGrey', closed: 0.3, ground: [{ u0: 3, u1: 9, type: 'shop', paint: 'paintGreen', sign: 1 }, { u0: 12, u1: 14.4, type: 'door', h: 3.8, paint: 'pdoorBlue' }] });
  facade([-38.4, 26], [-38.4, 4], { floors: 1, noMansard: true, D: 8, stoneM: Cr, ground: [{ u0: 1.5, u1: 8, type: 'shop', paint: 'paintBurg', sign: 0 }, { u0: 9.5, u1: 11.9, type: 'door', h: 3.6, paint: 'pdoorGreen' }, { u0: 13, u1: 20.5, type: 'shop', paint: 'paintBlue', sign: 2 }] });
  facade([-38.4, 4], [-38.4, -14], { floors: 1, noMansard: true, D: 8, stoneM: Hn, rustM: MATS.rustHoney, ground: [{ u0: 1.5, u1: 8, type: 'shop', paint: 'paintOx', sign: 0 }, { u0: 10, u1: 16.5, type: 'shop', paint: 'paintCream', sign: 1 }] });
  facade([-38.4, -14], [-38.4, -34], { floors: 4, D: 8, stoneM: Gr, shutters: true, shut: 'pshutSage', closed: 0.35, ground: [{ u0: 3, u1: 9, type: 'shop', paint: 'paintBlack' }, { u0: 12, u1: 14.4, type: 'door', h: 3.8, paint: 'pdoorRed' }] });
  facade([-38.4, 150], [-38.4, 46], { floors: 5, simple: true, D: 8, stoneM: Gr }); facade([-38.4, -34], [-38.4, -150], { floors: 5, simple: true, D: 8, stoneM: Hn });
  facade([-5.45, -24], [-16, -24], { floors: 6, fh: [3.4, 3.15, 3.0, 2.9, 2.8, 2.7], simple: true, D: 6.5, inset: [0.5, 0], stoneM: Gr, ground: [{ u0: 5.5, u1: 10, type: 'shop', paint: 'paintBlack' }] });
  facade([-16, -24], [-29.55, -24], { floors: 5, simple: true, D: 8, inset: [0, 0.5], stoneM: Hn, ground: [{ u0: 3, u1: 9, type: 'shop', paint: 'paintOx' }] });
  facade([16, -24], [5.45, -24], { floors: 5, simple: true, D: 6.5, inset: [0, 0.5], stoneM: Cr, ground: [{ u0: 1, u1: 5.5, type: 'shop', paint: 'paintOx' }] });
  facade([43.55, -24], [16, -24], { floors: 6, fh: [3.4, 3.15, 3.0, 2.9, 2.8, 2.7], simple: true, D: 8, stoneM: Gr, ground: [{ u0: 6, u1: 12, type: 'shop', paint: 'paintBlue' }, { u0: 17, u1: 24, type: 'shop', paint: 'paintBurg' }] });
  facade([-29.55, -34], [-14, -34], { floors: 5, simple: true, inset: [0.5, 0], stoneM: Gr, ground: [{ u0: 5, u1: 12, type: 'shop', paint: 'paintGreen' }] });
  facade([-14, -34], [14, -34], { floors: 6, fh: [3.4, 3.15, 3.0, 2.9, 2.8, 2.7], simple: true, stoneM: Hn, ground: [{ u0: 4, u1: 12, type: 'shop', paint: 'paintBurg' }, { u0: 16, u1: 24, type: 'shop', paint: 'paintBlack' }] });
  facade([14, -34], [43.55, -34], { floors: 5, simple: true, stoneM: Cr, ground: [{ u0: 5, u1: 12, type: 'shop', paint: 'paintBlue' }, { u0: 18, u1: 25, type: 'shop', paint: 'paintCream' }] });
  facade([44, -34], [44, -24], { floors: 5, simple: true });
  ghostSign(10.0, 17.6, -11.97, 0, 7.0, 3.2);
  cafeTerrace();
  for (const [x, z] of [[4.1, -17], [4.1, 12.4], [-4.1, -20], [-4.1, 12.2], [-17, pzc(-17) + 3.45], [-25, pzc(-25) - 3.45], [-9, -25.0], [9, -25.0], [-24, -25.0], [24, -25.0], [-16, -33.0], [16, -33.0], [34, -33.0], [12, 18.8], [-12, 18.8], [7, 25.2], [-9, 25.2], [-38.6, -34], [-38.6, -16], [-38.6, 2], [-38.6, 24], [-38.6, 44]]) parisLamp(x, z);
  PL.lampA = [-4.1, 3.75, -20]; PL.lampB = [4.1, 3.75, -17]; PL.cafe = [-7.6, 3.0, -9.0];
  parisWallLantern(4.75, 3.7, 2.7, -PI / 2);
  morrisColumn(-3.75, 2.75);
  florist(4.55, 6.1, 8.6);
  const bl = [];
  for (let z = -23.4; z < 17; z += 1.6) { if (Math.abs(z + 17) > 0.7 && Math.abs(z - 12.4) > 0.7 && (z < -3.1 || z > -0.4) && (z < 2.4 || z > 9.2) && Math.abs(z - 14.5) > 0.8) bollard(bl, 3.62, z); if ((z < -16.6 && Math.abs(z + 20) > 0.7) || (z > 7.2 && Math.abs(z - 12.2) > 0.7)) bollard(bl, -3.62, z); }
  for (let x = -29; x < -16.5; x += 1.6) for (const s of [-1, 1]) if (Math.abs(x + 17) > 0.7 && Math.abs(x + 25) > 0.7 && Math.abs(x + 13.5) > 0.8 && Math.abs(x + 21.5) > 0.8) bollard(bl, x, pzc(x) + s * 3.02);
  PARIS.bollards = bl;
  bicycle(3.85, -1.75, 0.0); bookCart(4.6, -9.0, -PI / 2);
  for (const [x, s] of [[-13.5, 1]]) autumnTree(x, pzc(x) + s * 3.4); autumnTree(4.15, 14.5); for (let z = 26; z < 200; z += 18) parisLamp(-192.6, z);
  plaque(-4.98, 3.3, -7.2, PI / 2, 0); plaque(-9.0, 3.3, -4.18, 0, 1); plaque(4.98, 3.3, -3.0, -PI / 2, 0);
  facadeIvy([-5, 18], [-5, 4.2], 11.4, 13.6, 9.5, 7, true); facadeIvy([4, 26], [-24, 26], 0.1, 1.5, 12, 6, true); facadeIvy([-5, -16], [-5, -24], 3.45, 4.35, 6.5, 4, false); facadeIvy([-30, -8], [-30, bz(-30, -1)], 8.2, 11.5, 8, 5, true);
  for (const [x, z] of [[4.55, -15.85], [4.55, -12.95], [-4.55, 9.6], [-4.55, 6.4], [-4.75, 25.55], [-7.65, 25.55]]) topiary(x, z);
  hydrangeaTrough(4.6, -18.7); hydrangeaTrough(-4.6, 16.2);
  for (const [z, k] of [[-17.25, 0], [-16.45, 1]]) { SB.add(planeUV(0.46, 0.66, POSTER_UV[k]), MATS.posterP, mtx(4.976, 1.85, z, 0, -PI / 2, 0)); SB.add(boxF(0.5, 0.7, 0.016), MATS.paintBlack, mtx(4.992, 1.85, z, 0, -PI / 2, 0)); }
  bicycle(4.62, -16.85, 0); bikeBasket(4.62, -16.85, 0); bikeBasket(3.85, -1.75, 0);
  { const x = 4.2, z = -4.6, ry = PI / 2; SB.add(planeUV(0.5, 0.75, [0, 0, 1, 1]), MATS.chalk2, mtx(x, 0.14 + 0.62, z, -0.18, ry, 0).multiply(mtx(0, 0, -0.02, 0, PI, 0))); SB.add(boxG(0.56, 0.82, 0.03), MATS.woodWarm, mtx(x, 0.14 + 0.6, z, -0.18, ry, 0)); SB.add(boxG(0.5, 1.0, 0.03), MATS.woodWarm, mtx(x, 0.14, z, 0, ry, 0).multiply(mtx(0, 0.5, 0.18, 0.2, 0, 0))); colRect(x, z, 0.3, 0.25, ry, 'board'); reg('chalkboard', x, 0.14, z, 0.3, 'none'); }
  RADIO.pos = [-8.2, 1.8, -8.0];
  hitBox('Café lights', -6.0, 2.6, -11, 1.4, 2.0, 5.0, 'barlamps');
  WLIGHTS.length = 0;
}
function genParisTex2() {
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }, SER = 'Didot,"Bodoni MT","Playfair Display",Georgia,serif';
  { const [cv, g] = cvs(256, 512); g.clearRect(0, 0, 256, 512); g.fillStyle = '#efece4'; const R = (x, y, w, h) => g.fillRect(x, y, w, h); R(0, 0, 256, 12); R(0, 500, 256, 12); R(0, 0, 12, 512); R(244, 0, 12, 512); R(0, 120, 256, 10); R(123, 120, 10, 392); for (const y of [250, 380]) R(0, y, 256, 6); R(60, 0, 6, 120); R(190, 0, 6, 120); TEX.fwinB = canvasTex(cv); }
  { const [cv, g] = cvs(512, 256); g.clearRect(0, 0, 512, 256); g.fillStyle = '#1c1e1d'; g.fillRect(0, 0, 512, 14); g.fillRect(0, 240, 512, 12); g.fillRect(0, 70, 512, 6); for (let x = 0; x < 512; x += 21) g.fillRect(x, 0, 5, 252); g.strokeStyle = '#1c1e1d'; g.lineWidth = 4; for (let x = 10; x < 512; x += 42) { g.beginPath(); g.arc(x + 10, 42, 13, 0, TAU); g.stroke(); } TEX.railB = canvasTex(cv); TEX.railB.wrapS = THREE.RepeatWrapping; }
  { const [cv, g] = cvs(1024, 1024); g.textAlign = 'center'; g.textBaseline = 'middle';
    const board = (y0, h, bg, fg, t, sub) => { g.fillStyle = bg; g.fillRect(0, y0, 1024, h); g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(10, y0 + 8, 1004, h - 16); g.fillStyle = fg; g.font = 'italic 700 70px ' + SER; g.fillText(t, 512, y0 + h / 2 - 6); g.font = '600 22px ' + SER; g.fillText(sub, 512, y0 + h - 22); };
    board(0, 128, '#efe6cf', '#5a3a1a', 'Fromagerie Lemoine', 'FROMAGES AFFINÉS  ·  CRÈMERIE'); board(128, 128, '#2b4a36', '#efe6cf', 'Fleurs de Saison', 'FLEURISTE  ·  BOUQUETS');
    g.fillStyle = '#c9b89a'; g.fillRect(0, 256, 1024, 384); g.globalAlpha = 0.55; g.fillStyle = '#7a2a1e'; g.fillRect(40, 290, 944, 316); g.fillStyle = '#efe0b8'; g.font = '700 108px ' + SER; g.fillText('CHOCOLAT', 512, 380); g.font = 'italic 700 92px ' + SER; g.fillText('Lefèvre', 512, 480); g.font = '600 38px ' + SER; g.fillText('DEPUIS 1898  ·  PARIS', 512, 560); g.globalAlpha = 1;
    for (let i = 0; i < 2600; i++) { g.fillStyle = 'rgba(201,184,154,' + rnd(0.2, 0.7) + ')'; g.fillRect(rnd(1024), 256 + rnd(384), rnd(2, 14), rnd(1, 5)); }
    ['3', '5', '7', '9', '12', '14', '16', '18'].forEach((n, k) => { const x0 = (k % 8) * 128, y0 = 640; g.fillStyle = '#1d3f7a'; g.fillRect(x0 + 4, y0 + 4, 120, 56); g.strokeStyle = '#f4f6f8'; g.lineWidth = 3; g.strokeRect(x0 + 9, y0 + 9, 110, 46); g.fillStyle = '#f4f6f8'; g.font = '700 34px Arial,sans-serif'; g.fillText(n, x0 + 64, y0 + 34); });
    TEX.signs2 = canvasTex(cv); SIGN2 = { fascia: [aUV(0, 0, 1024, 128), aUV(0, 128, 1024, 256)], num: [0, 1, 2, 3, 4, 5, 6, 7].map(k => aUV(k * 128, 640, k * 128 + 128, 704)) };
    TEX.ghost = new THREE.CanvasTexture((() => { const [c2, g2] = cvs(1024, 384); g2.drawImage(cv, 0, 256, 1024, 384, 0, 0, 1024, 384); return c2; })()); TEX.ghost.encoding = THREE.sRGBEncoding; }
  { const [cv, g] = cvs(1024, 512); const P = [['#1d3a5a', '#f2e6c8', 'LES NOCTURNES', 'Récital de piano · 14 nov.'], ['#7a2a1e', '#f2e6c8', 'Le Misanthrope', 'Théâtre du Vieux-Pont'], ['#e8d8a8', '#2a2a2a', 'Lumières d’automne', 'Galerie Rive Gauche'], ['#2b4a36', '#f2e6c8', 'BAL MUSETTE', 'Samedi · 21 h'], ['#f0e8d8', '#7a2a1e', 'Ciné-club', 'Chaque jeudi · 20 h'], ['#3a2a4a', '#efd8a8', 'Marché aux livres', 'Dimanche matin']];
    g.fillStyle = '#d8d0bc'; g.fillRect(0, 0, 1024, 512); P.forEach((p, k) => { const x0 = k * 170 + 4, y0 = 20 + (k % 2) * 30; g.fillStyle = p[0]; g.fillRect(x0, y0, 162, 440); g.fillStyle = p[1]; g.textAlign = 'center'; g.font = 'italic 700 26px ' + SER; const words = p[2].split(' '); words.forEach((w, i) => g.fillText(w, x0 + 81, y0 + 90 + i * 32)); g.font = '600 15px ' + SER; g.fillText(p[3], x0 + 81, y0 + 380); g.fillRect(x0 + 30, y0 + 200, 102, 3); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(255,255,255,' + rnd(0.05, 0.15) + ')'; g.fillRect(x0 + rnd(160), y0 + rnd(440), rnd(10, 40), rnd(2, 6)); } });
    TEX.posters = canvasTex(cv); TEX.posters.wrapS = THREE.RepeatWrapping; }
  { const [cv, g] = cvs(1024, 256); g.clearRect(0, 0, 1024, 256); g.textAlign = 'center'; g.textBaseline = 'middle';
    const gold = g.createLinearGradient(0, 30, 0, 230); gold.addColorStop(0, '#f6dc8a'); gold.addColorStop(0.45, '#c9963a'); gold.addColorStop(0.55, '#e8c066'); gold.addColorStop(1, '#a8742a');
    g.lineJoin = 'round'; g.font = 'italic 700 118px ' + SER; g.lineWidth = 10; g.strokeStyle = '#2a1408'; g.strokeText('Café · Brasserie', 512, 100); g.fillStyle = gold; g.fillText('Café · Brasserie', 512, 100);
    g.font = '700 40px ' + SER; g.lineWidth = 6; g.strokeText('VINS  ·  BIÈRES  ·  RESTAURATION', 512, 208); g.fillText('VINS  ·  BIÈRES  ·  RESTAURATION', 512, 208); TEX.gilt = canvasTex(cv); }
  { const [cv, g] = cvs(512, 384); g.fillStyle = '#ece6d6'; g.fillRect(0, 0, 512, 384); g.fillStyle = '#1a1a1a'; g.textAlign = 'center'; g.font = 'italic 700 58px ' + SER; g.fillText('Le Quotidien', 256, 64); g.fillRect(16, 82, 480, 3); g.font = '600 13px ' + SER; g.fillText('MERCREDI 15 OCTOBRE  ·  ÉDITION DE PARIS', 256, 102); g.fillRect(16, 110, 480, 1);
    g.font = '700 26px ' + SER; g.textAlign = 'left'; g.fillText('La rentrée littéraire', 20, 146); g.fillStyle = '#8a8478'; g.fillRect(20, 160, 200, 130);
    for (let c = 0; c < 3; c++) for (let l = 0; l < 30; l++) { const x0 = c === 0 ? 20 : 236 + (c - 1) * 132, y0 = (c === 0 ? 300 : 160) + l * 8; if (y0 > 372) continue; g.fillStyle = 'rgba(30,30,30,' + (0.35 + 0.3 * Math.random()) + ')'; g.fillRect(x0, y0, (c === 0 ? 200 : 120) * (0.7 + 0.3 * Math.random()), 3); }
    TEX.paper = canvasTex(cv); }
  { const [cv, g] = cvs(512, 384); const deco = (x0, bg, fg, sub) => { const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(x0, 0, 256, 384); g.fillStyle = fg; g.beginPath(); const cx = x0 + 128; g.moveTo(cx - 52, 330); g.quadraticCurveTo(cx - 14, 230, cx - 6, 92); g.lineTo(cx, 60); g.lineTo(cx + 6, 92); g.quadraticCurveTo(cx + 14, 230, cx + 52, 330); g.lineTo(cx + 30, 330); g.quadraticCurveTo(cx, 282, cx - 30, 330); g.closePath(); g.fill(); g.fillRect(cx - 30, 250, 60, 6); g.fillRect(cx - 18, 186, 36, 5); g.textAlign = 'center'; g.font = '700 46px ' + SER; g.fillText('PARIS', cx, 46); g.font = '600 15px ' + SER; g.fillText(sub, cx, 366); g.strokeStyle = fg; g.lineWidth = 4; g.strokeRect(x0 + 8, 8, 240, 368); };
    deco(0, ['#f2a65a', '#f6e7c8'], '#2a1a14', 'LA VILLE LUMIÈRE'); deco(256, ['#1d2b4a', '#3a2a4a'], '#e8c070', 'EXPOSITION · 1925'); TEX.posterP = canvasTex(cv); POSTER_UV = [aUV(0, 0, 256, 384, 512, 384), aUV(256, 0, 512, 384, 512, 384)]; }
  { const [cv, g] = cvs(768, 256); const pnt = (x0, f) => { g.save(); g.translate(x0, 0); f(); g.restore(); };
    pnt(0, () => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#9ab8d8'); gr.addColorStop(0.55, '#e8d8b0'); gr.addColorStop(1, '#8a9a4a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { g.fillStyle = ['#d8822a', '#b8501e', '#e8b040', '#6a7a2a'][i % 4]; g.beginPath(); g.arc(20 + Math.random() * 216, 120 + Math.random() * 60, 6 + Math.random() * 14, 0, TAU); g.fill(); } });
    pnt(256, () => { g.fillStyle = '#2a2420'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#d8d0b8'; g.fillRect(90, 90, 70, 110); for (const [x, y, r, c] of [[70, 200, 26, '#e07a20'], [118, 206, 22, '#c8302a'], [170, 198, 28, '#d8a030'], [200, 212, 18, '#8a9a3a']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } });
    pnt(512, () => { g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 256, 256); for (const [x, y, w, h, c] of [[20, 20, 120, 90, '#c8302a'], [150, 20, 86, 150, '#2a4a7a'], [20, 120, 70, 116, '#e8b830'], [100, 120, 40, 116, '#1a1a1a'], [150, 180, 86, 56, '#e8e0cc']]) { g.fillStyle = c; g.fillRect(x, y, w, h); } });
    TEX.paintings = canvasTex(cv); PAINT_UV = [0, 1, 2].map(k => aUV(k * 256, 0, k * 256 + 256, 256, 768, 256)); }
  { const [cv, g] = cvs(256, 384); g.fillStyle = '#262b29'; g.fillRect(0, 0, 256, 384); for (let i = 0; i < 1400; i++) { g.fillStyle = 'rgba(255,255,255,' + Math.random() * 0.05 + ')'; g.fillRect(Math.random() * 256, Math.random() * 384, 3, 1); } g.fillStyle = '#f2efe6'; g.strokeStyle = '#f2efe6'; g.textAlign = 'center'; g.font = 'italic 700 40px ' + SER; g.fillText('Café', 128, 52); g.lineWidth = 3; g.beginPath(); g.arc(128, 112, 28, 0, PI); g.stroke(); g.beginPath(); g.moveTo(98, 112); g.lineTo(158, 112); g.stroke(); g.beginPath(); g.arc(160, 120, 9, -1.5, 1.5); g.stroke(); for (const x of [116, 128, 140]) { g.beginPath(); g.moveTo(x, 98); g.quadraticCurveTo(x + 6, 88, x, 78); g.stroke(); }
    g.font = '600 20px ' + SER; g.textAlign = 'left'; [['Café crème', '4,20'], ['Croissant', '1,80'], ['Pain au choc.', '2,10'], ['Chocolat chaud', '4,80'], ['Vin chaud', '5,50']].forEach(([n, p], i) => { g.fillText(n, 22, 182 + i * 38); g.textAlign = 'right'; g.fillText(p, 236, 182 + i * 38); g.textAlign = 'left'; }); TEX.chalk2 = canvasTex(cv); }
  { const W = 256, H = 256, cl = new Uint8Array(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, n = pfbm(u, v, 4, 4, 4, 91), vn = 1 - sstep(0.0, 0.08, Math.abs(Math.sin((u * 2 + v * 1.3 + n * 1.8) * PI * 2))), fine = hashI(x, y, 92); let c = mix3(hex3(0xf4f2ee), hex3(0xe2dfda), n * 0.6 + fine * 0.15); c = mix3(c, hex3(0xa9a6a1), vn * 0.5 * (0.4 + n)); put(cl, (y * W + x) * 4, c[0], c[1], c[2]); } TEX.marble2 = dtex(cl, W, H, { srgb: true }); TEX.marble2.wrapS = TEX.marble2.wrapT = THREE.RepeatWrapping; }
  { const [cv, g] = cvs(128, 128); for (let x = 0; x < 128; x += 16) { g.fillStyle = (x / 16) % 2 ? '#f2ece0' : '#2f5a7a'; g.fillRect(x, 0, 16, 128); } TEX.awnStripe = canvasTex(cv); TEX.awnStripe.wrapS = TEX.awnStripe.wrapT = THREE.RepeatWrapping; }
}
let SIGN2 = {}, POSTER_UV = [], PAINT_UV = [];
const BOX_PALS = [[0xc81e30, 0xe0283a, 0xb01828], [0xd86a1e, 0xe8902a, 0xc85a18], [0x8a2030, 0xa82838, 0x6a1828], [0xf2c230, 0xe8a828, 0xd89020], [0xc84a8a, 0xe070a0, 0xb03a70], [0xf2eee6, 0xe8e0d0, 0xc81e30]];
function boxPlants(x, y, z, pal, sc) { const lb = lumpy(ellG(0.12 * sc, 0.08 * sc, 0.09 * sc, 8, 6), 0.25, 14, x * 5 + z); vcolor(lb, (px, py) => mix3(lin(0x2c4a22), lin(0x4f6e2c), 0.5 + 0.5 * Math.sin(px * 50 + py * 31))); SB.add(lb, MATS.plainVC, mtx(x, y + 0.05 * sc, z));
  for (let k = 0; k < 4; k++) { const a = k * 1.9 + x * 3, r = (0.04 + 0.03 * (k % 2)) * sc; SB.add(ellG(0.03 * sc, 0.024 * sc, 0.03 * sc, 6, 4), MATS.plainVC, mtx(x + Math.cos(a) * r, y + (0.1 + 0.015 * (k % 3)) * sc, z + Math.sin(a) * r), { color: col(pal[k % pal.length]) }); } }
function facadeIvy(a, b, u0, u1, hMax, vines, red) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, nx = -dz, nz = dx, ry = Math.atan2(nx, nz);
  for (let v = 0; v < vines; v++) { let u = rnd(u0, u1), y = 0.2, du = rnd(-0.3, 0.3); const top = rnd(0.5, 1) * hMax; while (y < top) { y += rnd(0.12, 0.2); du = clamp(du + rnd(-0.15, 0.15), -0.5, 0.5); u += du * 0.18; if (u < u0 || u > u1) break; const sp = 0.16 + 0.22 * Math.min(1, y / 3);
    for (let c = 0; c < 3; c++) { const uu = clamp(u + rnd(-sp, sp), u0, u1), yy = y + rnd(-0.12, 0.12), off = rnd(0.03, 0.12), sz = rnd(0.3, 0.52); SB.add(new THREE.PlaneGeometry(sz, sz), red && rnd() < 0.8 ? MATS.ivyRed : MATS.ivy, mtx(a[0] + dx * uu + nx * off, 0.14 + yy, a[1] + dz * uu + nz * off, rnd(-0.35, 0.35), ry + rnd(-0.35, 0.35), rnd(TAU))); } } } }
function topiary(x, z) { const y = parisSurf(x, z); SB.add(boxF(0.44, 0.44, 0.44), MATS.plainVC, mtx(x, y + 0.22, z), { color: col(0x2a3a30) }); SB.add(boxF(0.48, 0.04, 0.48), MATS.plainVC, mtx(x, y + 0.46, z), { color: col(0x1e2a24) }); const g = lumpy(ellG(0.3, 0.3, 0.3, 14, 10), 0.1, 9, x * 3 + z); vcolor(g, (px, py, pz) => mix3(lin(0x26421e), lin(0x56782e), 0.5 + 0.5 * Math.sin(px * 40 + py * 37 + (pz || 0) * 29))); SB.add(g, MATS.plainVC, mtx(x, y + 0.78, z)); colCirc(x, z, 0.28, 'planter'); aoBlob(x, z, 0.35, 0.35, 0.4); reg('planter', x, y, z, 0.25, y); }
function hydrangeaTrough(x, z) { const y = parisSurf(x, z); SB.add(boxF(0.36, 0.38, 0.9), MATS.woodWarm, mtx(x, y + 0.19, z)); for (const dz of [-0.28, 0, 0.28]) boxPlants(x, y + 0.36, z + dz, [0xc890a8, 0xa86a8a, 0x8a3a52, 0xb88098], 2.1); colRect(x, z, 0.2, 0.47, 0, 'trough'); aoBlob(x, z, 0.3, 0.55, 0.4); reg('trough', x, y, z, 0.3, y); }
function bikeBasket(x, z, ry) { const y = parisSurf(x, z), [bx, bz2] = LW(x, z, ry, 0, -0.6); SB.add(boxF(0.3, 0.2, 0.24), MATS.plainVC, mtx(bx, y + 0.98, bz2, 0, ry, 0), { color: col(0x9a7040) }); for (const s of [-0.05, 0.06]) SB.add(cylG(0.022, 0.024, 0.55, 8), MATS.plainVC, mtx(bx + s, y + 1.2, bz2, 0.15, ry, 0.35 * Math.sign(s)), { color: col(0xd49a48) }); }
function croissantGeo() { const parts = []; for (let k = -3; k <= 3; k++) { const t = k / 3, th = t * 1.15, s = 0.026 * (1 - 0.55 * Math.pow(Math.abs(t), 1.5)), g = new THREE.SphereGeometry(1, 12, 9); g.scale(s * 0.8, s * 0.75, s * 1.35); g.rotateY(th); g.translate(Math.sin(th) * 0.052, s * 0.7, -Math.cos(th) * 0.052 + 0.035); parts.push(g); } return mergeGeos(parts); }
function shopDisplay(F, f, W, cu) {
  const { M } = F, y0 = 0.88, wp = (u, w) => new THREE.Vector3().setFromMatrixPosition(M(u, 0, w));
  SB.add(boxF(W - 0.9, 0.05, 0.5), MATS.woodWarm, M(cu, y0 - 0.03, -0.5)); { const q = wp(cu, 1.0); pool(q.x, q.z, 2.2, 0.45, 3); }
  if (f.sign2 === 0) { for (let k = 0; k < 4; k++) { const u = cu - W / 2 + 0.75 + k * (W - 1.5) / 3; SB.add(cylG(0.16, 0.16, 0.09, 18), MATS.plainVC, M(u, y0 + 0.045, -0.5), { color: col(pick([0xe8c870, 0xf0dca0, 0xd8a850])) }); SB.add(cylG(0.1, 0.1, 0.07, 14), MATS.plainVC, M(u + 0.12, y0 + 0.125, -0.45), { color: col(pick([0xf4ecd8, 0xe8b060])) }); }
    for (const yy of [1.25, 1.75]) { SB.add(boxF(W - 0.8, 0.04, 0.32), MATS.woodWarm, M(cu, yy, -4.15)); for (let u = cu - W / 2 + 0.6; u < cu + W / 2 - 0.5; u += 0.42) SB.add(cylG(0.17, 0.17, 0.1, 16), MATS.plainVC, M(u, yy + 0.07, -4.15), { color: col(pick([0xe8c870, 0xd8a850, 0xf0dca0, 0xc89040])) }); } }
  else if (f.sign2 === 1) { for (let k = 0; k < 4; k++) { const q = wp(cu - W / 2 + 0.6 + k * (W - 1.2) / 3, -0.5); boxPlants(q.x, y0 + 0.05, q.z, pick(BOX_PALS), 2.4); } }
  else if (f.sign === 0) { SB.add(boxF(0.66, 0.86, 0.04), MATS.brass, M(cu + W / 4, 1.75, -0.8)); SB.add(new THREE.PlaneGeometry(0.56, 0.76), MATS.mirror, M(cu + W / 4, 1.75, -0.775)); SB.add(cylG(0.05, 0.07, 0.3, 10), MATS.brass, M(cu - W / 4, y0 + 0.15, -0.5)); SB.add(new THREE.CylinderGeometry(0.08, 0.16, 0.16, 12, 1, true), MATS.globe, M(cu - W / 4, y0 + 0.36, -0.5)); SB.add(ellG(0.13, 0.13, 0.13, 14, 10), MATS.plainVC, M(cu, y0 + 0.2, -0.55), { color: col(0x6a8aa0) }); SB.add(cylG(0.02, 0.05, 0.08, 8), MATS.brass, M(cu, y0 + 0.04, -0.55)); }
  else if (f.sign === 1) { for (let k = 0; k < 3; k++) { const u = cu - W / 3 + k * W / 3; SB.add(planeUV(0.9, 0.7, PAINT_UV[k]), MATS.paintings, M(u, 2.0, -4.345)); SB.add(boxF(1.0, 0.8, 0.03), MATS.brass, M(u, 2.0, -4.385)); } SB.add(planeUV(0.6, 0.48, PAINT_UV[(Math.round(cu * 3) % 3 + 3) % 3]), MATS.paintings, M(cu, y0 + 0.62, -0.603)); SB.add(boxF(0.66, 0.54, 0.03), MATS.woodWarm, M(cu, y0 + 0.62, -0.645)); }
  else if (f.sign === 2) { for (const yy of [1.2, 1.6, 2.0]) { SB.add(boxF(W - 0.8, 0.04, 0.3), MATS.woodWarm, M(cu, yy, -4.15)); for (let u = cu - W / 2 + 0.5; u < cu + W / 2 - 0.4; u += 0.17) SB.add(cylG(0.05, 0.05, 0.14, 10), MATS.plainVC, M(u, yy + 0.09, -4.15), { color: col(pick([0xa8202a, 0xd89a30, 0x6a7a2c, 0xc85a18, 0x8a3a52])) }); }
    for (let k = 0; k < 9; k++) SB.add(cylG(0.045, 0.045, 0.1, 10), MATS.plainVC, M(cu - 0.4 + (k % 4) * 0.1 + (k > 3 ? 0.05 : 0), y0 + 0.05 + (k > 3 ? 0.1 : 0) + (k > 6 ? 0.1 : 0), -0.5), { color: col(pick([0xc81e30, 0x2a5a8a, 0xe8c040])) });
    for (const [du, kind] of [[-0.4, 0], [0.4, 1]]) { const q = wp(cu + du, 0.45); SB.add(boxF(0.6, 0.28, 0.36), MATS.woodWarm, M(cu + du, 0.28, 0.45)); for (let k = 0; k < (kind ? 4 : 11); k++) { const r = kind ? [0.08, 0.06, 0.08] : [0.035, 0.033, 0.035]; SB.add(ellG(r[0], r[1], r[2], 8, 6), MATS.plainVC, M(cu + du + rnd(-0.22, 0.22), 0.44 + r[1] * 0.4, 0.45 + rnd(-0.12, 0.12)), { color: col(kind ? pick([0xe07a20, 0xd89a30, 0x8a9a5a]) : pick([0xb8202a, 0xd03a2a, 0x8aa83a, 0xc8a030])) }); } colCirc(q.x, q.z, 0.34, 'crate'); } }
}
function showMenuCard() {
  let el = document.getElementById('menuCard'); if (el) { el.remove(); return; }
  const row = (n, p) => `<div style="display:flex;justify-content:space-between;gap:12px;margin:3px 0"><span>${n}</span><span style="white-space:nowrap">${p}</span></div>`, sec = (t, items) => `<div style="margin-top:10px;font-size:12px;letter-spacing:.16em;color:#8a6a40">${t}</div>` + items.map(i => row(i[0], i[1])).join('');
  el = document.createElement('div'); el.id = 'menuCard'; el.style.cssText = 'position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;background:rgba(8,10,12,.55);padding:24px';
  el.innerHTML = `<div style="max-width:340px;width:100%;background:#f6efdf;color:#2a1c12;border-radius:6px;padding:22px 22px 16px;box-shadow:0 12px 40px rgba(0,0,0,.45);font-family:Georgia,'Times New Roman',serif;font-size:16px;border:1px solid #d8c8a8">
    <div style="text-align:center;font-style:italic;font-size:27px;font-weight:700;color:#5e1726">Café Marguerite</div><div style="text-align:center;font-size:11px;letter-spacing:.2em;margin-top:2px;color:#8a6a40">LA CARTE · AUTOMNE</div>`
    + sec('CAFÉS', [['Espresso', '2,50 €'], ['Café crème', '4,20 €'], ['Chocolat chaud', '4,80 €'], ['Thé', '4,00 €']]) + sec('À MANGER', [['Croissant', '1,80 €'], ['Tartine beurre-confiture', '4,50 €'], ['Croque-monsieur', '9,50 €'], ['Soupe à l’oignon', '9,00 €'], ['Tarte Tatin', '7,00 €']]) + sec('LE SOIR', [['Verre de vin rouge', '6,50 €'], ['Kir', '6,00 €'], ['Vin chaud', '5,50 €']])
    + `<div style="text-align:center;font-size:12px;font-style:italic;margin-top:14px;color:#8a6a40">Service compris · tap to close</div></div>`;
  el.onclick = () => el.remove(); document.body.appendChild(el);
}
function genPignon() {
  const W = 512, H = 512, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
  const seg = (u, v, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, t = clamp(((u - x0) * dx + (v - y0) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(u - x0 - dx * t, v - y0 - dy * t); };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, n = pfbm(u, v, 6, 6, 4, 81), fine = hashI(x, y, 82), st = pfbm(u, v, 14, 1, 3, 83);
    let c = mix3(hex3(0xd2c6b0), hex3(0xb4a893), n);
    const fl = Math.max(...[0.2, 0.27, 0.64, 0.71].map(q => 1 - sstep(0.012, 0.022, Math.abs(u - q)))) * sstep(0.35, 0.45, v);
    const rl = 1 - sstep(0.003, 0.012, Math.min(seg(u, v, 0.02, 0.62, 0.45, 0.3), seg(u, v, 0.45, 0.3, 0.9, 0.62)));
    const under = (v > 0.3 + Math.abs(u - 0.45) * 0.72 && u > 0.02 && u < 0.9) ? 1 : 0;
    c = mix3(c, hex3(0xc9bca4), under * 0.35); c = mix3(c, hex3(0xddd3bf), fl * 0.45); c = mix3(c, hex3(0x8c806c), rl * 0.6);
    c = mix3(c, hex3(0x7e7464), sstep(0.6, 0.85, st) * 0.3);
    const br = 0; if (br > 0) { const bv = fract(v * 64), bu = fract(u * 24 + (Math.floor(v * 64) % 2) * 0.5), j = (bv < 0.12 || bu < 0.05) ? 1 : 0; c = mix3(c, j ? hex3(0x9a9080) : mix3(hex3(0x9a5a44), hex3(0x7a4434), hashI(Math.floor(u * 24), Math.floor(v * 64), 85)), br); }
    c = c.map(q => q * (0.94 + 0.12 * fine));
    put(cl, i * 4, c[0], c[1], c[2]); hf[i] = n * 0.7 + fine * 0.35 - br * 0.6 + fl * 0.3; rf[i] = 0.93; }
  texSet('pignon', cl, hf, rf, W, H, 2.0);
}
const WEATHER_GLSL = `
{ float hz = vWPos.x * 0.83 + vWPos.z * 1.13, wy = vWPos.y;
  float st = vnP(vec2(hz * 2.3, wy * 0.16)); if (uLite < 0.5) st = st * 0.65 + vnP(vec2(hz * 7.0, wy * 0.45)) * 0.35;   // v84: one soot octave in the headset
  float soot = smoothstep(0.56, 0.86, st) * (0.45 + 0.55 * smoothstep(3.0, 18.0, wy));
  float mac = vnP(vec2(hz * 0.12 + 3.7, wy * 0.07)), base = 1.0 - smoothstep(0.05, 1.3, wy), grime = 0.5; if (base > 0.0) grime = vnP(vec2(hz * 1.3, wy * 1.3 + 11.0));
  diffuseColor.rgb *= (1.0 - 0.08 * soot) * (0.95 + 0.1 * mac) * (1.0 - base * (0.06 + 0.05 * grime));
  diffuseColor.rgb *= mix(vec3(1.0), vec3(0.95, 0.93, 0.9), soot); }
`;
const GROUND_GLSL = `
{ vec2 gQ = vWPos.xz; float gM1 = vnP(gQ * 0.31 + 1.7), gM2 = 0.5, gOil = 0.0; if (uLite < 0.5) { gM2 = vnP(gQ * 1.9 + 7.3); gOil = smoothstep(0.7, 0.92, vnP(gQ * 0.55 + 3.1)); }
  diffuseColor.rgb *= (0.84 + 0.22 * gM1 + 0.08 * (gM2 - 0.5)) * (1.0 - 0.3 * gOil); }
`;
const WINLIFE_GLSL = `
{ vec3 cell = floor(vWPos * vec3(0.7, 0.33, 0.7)); float h = fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
  vec3 tint = mix(vec3(1.0, 0.82, 0.6), vec3(1.0, 0.95, 0.86), h); float k = 0.5 + 0.95 * h;
  if (h > 0.93) { tint = vec3(0.55, 0.7, 1.0); k = 0.55 + 0.3 * sin(uTimeX * 7.0 + h * 40.0) * sin(uTimeX * 2.3 + h * 13.0); }
  totalEmissiveRadiance *= tint * k; }
`;
const SGLASS_GLSL = `
{ float gy = vWPos.y, hz = vWPos.x * 0.83 + vWPos.z * 1.13;
  float fog = (1.0 - smoothstep(0.95, 1.75, gy + 0.25 * vnP(vec2(hz * 3.0, 1.0)))) * (0.55 + 0.45 * vnP(vec2(hz * 6.0, gy * 6.0))) * uFogK;
  float drop = smoothstep(0.8, 0.95, vnP(vec2(hz * 55.0, gy * 55.0))) * (1.0 - smoothstep(0.9, 1.5, gy));
  float sm = smoothstep(0.6, 0.95, vnP(vec2(hz * 2.2 + 4.0, gy * 2.2))) * 0.6 + smoothstep(0.5, 1.0, vnP(vec2(hz * 0.8, gy * 9.0))) * 0.25;
  fog = clamp(fog - drop * 0.7 * uFogK, 0.0, 1.0);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.88, 0.88), clamp(fog * 0.6 + sm * 0.12 * uFogK, 0.0, 1.0));
  diffuseColor.a = clamp(diffuseColor.a + fog * 0.45 + sm * 0.05 * uFogK, 0.0, 0.9); }
`;
const FRESNEL_A_GLSL = `{ float frA = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 3.0); diffuseColor.a = clamp(diffuseColor.a + frA * 0.4, 0.0, 0.9); }`;
const GLASS_GLSL = `normal = normalize(normal + 0.03 * vec3(sin(vWPos.y * 23.0 + vWPos.x * 7.0 + vWPos.z * 5.0), sin(vWPos.x * 19.0 + vWPos.z * 17.0 + vWPos.y * 3.0), 0.0));`;
const PUDDLE_GLSL = `
if (uWet > 0.0) { float pdl = smoothstep(0.6, 0.68, vnP(vWPos.xz * 0.28 + 9.1) * 0.7 + vnP(vWPos.xz * 1.3 + 2.3) * 0.3) * uWet * (1.0 - covK);
  roughnessFactor = mix(roughnessFactor, 0.025, pdl); diffuseColor.rgb *= mix(1.0, 0.5, pdl); }
`;
const RIPPLE_GLSL = `
if (uWet * uRainX > 0.0) { float pdr = smoothstep(0.6, 0.68, vnP(vWPos.xz * 0.28 + 9.1) * 0.7 + vnP(vWPos.xz * 1.3 + 2.3) * 0.3) * uWet * (1.0 - covK) * uRainX;
  if (pdr > 0.01) { vec2 rq = vWPos.xz * 5.0, rci = floor(rq), rfq = fract(rq) - 0.5; float rph = fract(uTimeX * 0.8 + hP(rci) * 7.0), rrr = length(rfq);
    float ring = sin((rrr - rph * 0.45) * 70.0) * (1.0 - smoothstep(0.0, 0.08, abs(rrr - rph * 0.45))) * (1.0 - rph);
    normal = normalize(normal + vec3(rfq.x, 0.0, rfq.y) * ring * 1.2 * pdr); } }
`;
const EIFFEL_GLSL = `uniform float uTimeX; uniform float uGold; uniform float uSpark; varying float vHW; varying float vKind;
float eLine(float d, float w) { float fw = fwidth(d) + 1e-4; return 1.0 - smoothstep(w - fw, w + fw, d); }
float eMask(vec2 p, float hw, float kind) {
  float y = p.y, um = p.x * hw, au = abs(um);
  if (kind > 1.5) return 0.92;
  if (kind > 0.5) return 0.9 * (1.0 - 0.45 * eLine(abs(fract(um / 2.4) - 0.5) * 2.4, 0.35));
  float s = mix(4.5, 1.6, clamp(y / 300.0, 0.0, 1.0));
  float d1 = abs(fract((um + y) / s) - 0.5) * s, d2 = abs(fract((um - y) / s) - 0.5) * s, dh = abs(fract(y / (s * 1.6)) - 0.5) * s * 1.6;
  float avg = mix(0.5, 0.66, smoothstep(100.0, 220.0, y));
  float lat = max(max(eLine(d1, 0.22), eLine(d2, 0.22)), eLine(dh, 0.2)); lat = mix(avg, lat, smoothstep(2.5, 6.0, s / max(fwidth(y), 1e-4)));
  float girder = eLine(hw - au, max(0.9, hw * 0.07)), brace = eLine(abs(fract(y / 14.0) - 0.5) * 14.0, 0.45);
  return clamp(max(max(max(lat * 0.92, girder), brace * 0.85), 0.32), 0.0, 1.0); }
`;
const EIFFEL_EMIT = `{ totalEmissiveRadiance += vec3(1.0, 0.52, 0.16) * uGold * (0.24 + 0.22 * (1.0 - clamp(vUv.y / 300.0, 0.0, 1.0))); 
  float spk = step(0.975, hP(floor(vec2(vUv.x * 14.0, vUv.y / 2.5)) + floor(uTimeX * 9.0) * 1.37)) * uSpark;
  totalEmissiveRadiance += vec3(6.0, 6.0, 7.0) * spk; diffuseColor.a = max(diffuseColor.a, spk * 0.9); }`;
function makeEiffel() {
  if (PARIS.eiffel) return; let ang = 31;
  { const rc = new THREE.Raycaster(); rc.far = 1500; const objs = []; scene.traverse(o => { if (o.isMesh && o.visible && o !== skyMesh && !(o.material && o.material.transparent)) objs.push(o); }); const p0 = new THREE.Vector3(-10.77, 1.43, bFZ(-10.77) + 0.56); let run = [], best = [];
    for (let a = 5; a <= 60; a++) { let ok = true; for (const el of [9, 15]) { const th = a * PI / 180, e = el * PI / 180; rc.set(p0, new THREE.Vector3(-Math.cos(th) * Math.cos(e), Math.sin(e), Math.sin(th) * Math.cos(e))); if (rc.intersectObjects(objs, false).length) { ok = false; break; } } if (ok) { run.push(a); if (run.length > best.length) best = run.slice(); } else run = []; }
    if (best.length) ang = (best[0] + best[best.length - 1]) / 2; PARIS.eifAng = ang; PARIS.eifClear = best.length; }
  const DIST = 560, cx = -10.77 - Math.cos(ang * PI / 180) * DIST, cz = -3.64 + Math.sin(ang * PI / 180) * DIST, ry = 0.55; PARIS.eifPos = [cx, cz]; if (PARIS.towerU) PARIS.towerU.value.set(cx, cz);
  { const phi = LAT * DEG, dec = -23.44 * DEG * Math.cos(TAU / 365 * ((ENV.doy || LOC.doy) + 10)), e = 8 * DEG, cH = (Math.sin(e) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)), Hh = Math.acos(clamp(cH, -1, 1));
    const A = (Math.atan2(Math.sin(Hh), Math.cos(Hh) * Math.sin(phi) - Math.tan(dec) * Math.cos(phi)) / DEG + 540) % 360, ta = (ang + 3.5) * PI / 180, rel = Math.atan2(-Math.cos(ta), -Math.sin(ta)) / DEG;
    SEA_BEARING = ((A - rel) % 360 + 360) % 360; LOC.bearing = SEA_BEARING; PARIS.sunAz = A; }
  const pos = [], uv = [], hwA = [], kA = [], idx = [], cr = Math.cos(ry), sr = Math.sin(ry), Wp = (x, z) => [cx + x * cr - z * sr, cz + x * sr + z * cr];
  const quad = (p0, p1, p2, p3, u0, u1, v0, v1, h0, h1, kind) => { const b = pos.length / 3; for (const [p, u, v, h] of [[p0, u0, v0, h0], [p1, u1, v0, h0], [p2, u1, v1, h1], [p3, u0, v1, h1]]) { pos.push(p[0], p[1], p[2]); uv.push(u, v); hwA.push(h); kA.push(kind); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  const column = (rings, kind) => { for (let f = 0; f < 4; f++) { const a = f * PI / 2, nx = Math.cos(a), nz = Math.sin(a), tx = -nz, tz = nx; for (let i = 0; i < rings.length - 1; i++) { const r0 = rings[i], r1 = rings[i + 1], Pt = (r, sd) => { const w = Wp(r.x + nx * r.hw + tx * r.hw * sd, r.z + nz * r.hw + tz * r.hw * sd); return [w[0], r.y, w[1]]; }; quad(Pt(r0, -1), Pt(r0, 1), Pt(r1, 1), Pt(r1, -1), -1, 1, r0.y, r1.y, r0.hw, r1.hw, kind); } } };
  const LY = [0, 20, 40, 57.6, 80, 100, 116], LH = [12.5, 10.8, 9.2, 7.8, 7.2, 6.8, 6.5], LC = [62.5, 52, 43, 35, 28, 23.5, 20].map((o, k) => o - LH[k]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) column(LY.map((y, k) => ({ y, x: sx * LC[k], z: sz * LC[k], hw: LH[k] })), 0);
  column([116, 140, 170, 200, 230, 255, 276].map((y, k) => ({ y, x: 0, z: 0, hw: [16.5, 13.0, 10.0, 7.9, 6.3, 5.3, 4.6][k] })), 0);
  column([{ y: 57.6, x: 0, z: 0, hw: 36 }, { y: 64, x: 0, z: 0, hw: 36 }], 1); column([{ y: 115.7, x: 0, z: 0, hw: 21 }, { y: 120.5, x: 0, z: 0, hw: 21 }], 1);
  column([{ y: 276, x: 0, z: 0, hw: 9 }, { y: 280.5, x: 0, z: 0, hw: 9 }], 1); column([{ y: 280.5, x: 0, z: 0, hw: 4.0 }, { y: 290, x: 0, z: 0, hw: 3.6 }, { y: 300, x: 0, z: 0, hw: 1.2 }], 1);
  const lerpT = (arr, y) => { for (let k = 0; k < LY.length - 1; k++) if (y <= LY[k + 1]) return arr[k] + (arr[k + 1] - arr[k]) * (y - LY[k]) / (LY[k + 1] - LY[k]); return arr[arr.length - 1]; };
  for (let f = 0; f < 4; f++) { const a = f * PI / 2, nx = Math.cos(a), nz = Math.sin(a), tx = -nz, tz = nx, N = 16, ay = t => 10 + 29 * Math.sin(t), au = t => -34 * Math.cos(t);
    const pt = (u, y, off) => { const d = lerpT(LC, y) + lerpT(LH, y) - 0.6 + (off || 0), w = Wp(nx * d + tx * u, nz * d + tz * u); return [w[0], y, w[1]]; };
    for (let k = 0; k < N; k++) { const t0 = PI * k / N, t1 = PI * (k + 1) / N;
      quad(pt(au(t0), ay(t0)), pt(au(t1), ay(t1)), pt(au(t1) * 1.09, ay(t1) + 3 * Math.sin(t1) + 0.5), pt(au(t0) * 1.09, ay(t0) + 3 * Math.sin(t0) + 0.5), -1, 1, ay(t0), ay(t0) + 3, 3, 3, 2);
      quad(pt(au(t0), ay(t0) + 3, -0.3), pt(au(t1), ay(t1) + 3, -0.3), pt(au(t1), 57.6, -0.3), pt(au(t0), 57.6, -0.3), au(t0) / 34, au(t1) / 34, ay(t0) + 3, 57.6, 34, 34, 0); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aHW', new THREE.Float32BufferAttribute(hwA, 1)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(kA, 1)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, MATS.eiffel); m.renderOrder = 2; m.frustumCulled = false; scene.add(m);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.6, 30, 6), MATS.iron); ant.position.set(cx, 315, cz); scene.add(ant); PARIS.eiffel = m;
  const bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uG: PARIS.eifBeamK }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uG; varying vec2 vUv; void main(){ float x = abs(vUv.y - 0.5) * 2.0; float a = (1.0 - x) * (1.0 - x) * pow(1.0 - vUv.x, 1.5) * 0.14 * uG; gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * a, 1.0); }' });
  const beam = new THREE.Group(); beam.position.set(cx, 318, cz); for (const sd of [0, PI]) for (const rx of [0, PI / 2]) { const pg = new THREE.PlaneGeometry(1600, 34); pg.translate(800, 0, 0); const pm = new THREE.Mesh(pg, bm); pm.rotation.set(rx, sd, 0); pm.frustumCulled = false; beam.add(pm); } scene.add(beam); PARIS.eifBeam = beam;
  const gm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uG: PARIS.eifGold }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uG; varying vec2 vUv; void main(){ vec2 p = (vUv - vec2(0.5, 0.38)) * vec2(2.4, 1.3); float a = exp(-dot(p, p) * 3.2) * 0.2 * uG; gl_FragColor = vec4(vec3(1.0, 0.6, 0.26) * a, 1.0); }' });
  const glw = new THREE.Mesh(new THREE.PlaneGeometry(460, 600), gm); glw.position.set(cx, 190, cz); glw.renderOrder = 1; scene.add(glw); PARIS.eifGlow = glw;
}
function alphaTex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.round(255 * clamp(f(x / (w - 1), y / (h - 1)), 0, 1)), i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = a; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); return new THREE.CanvasTexture(c); }
function makeParisMaterials2() {
  SHU.uCanyon.value = 1; PARIS.rainK = { value: 0 };
  for (const [n, t] of [['winAO', alphaTex(64, 64, (u, v) => Math.pow(1 - clamp(Math.min(u, 1 - u, v, 1 - v) / 0.2, 0, 1), 1.6) * 0.6)], ['aoStrip', alphaTex(4, 64, (u, v) => Math.pow(1 - v, 2.2) * 0.42)]]) { const m = new THREE.MeshBasicMaterial({ color: 0x000000, alphaMap: t, transparent: true, depthWrite: false }); m.name = n; m.userData = { tile: 1, cast: false, receive: false }; MATS[n] = m; }
  PARIS.eifGold = PARIS.eifGold || { value: 0 }; PARIS.eifSpark = PARIS.eifSpark || { value: 0 }; PARIS.eifBeamK = { value: 0 }; PARIS.lightK = { value: 0 }; PARIS.towerU = { value: new THREE.Vector2(-490, 285) };
  stdMat('riverM', { color: 0x1c2834, roughness: 0.12, metalness: 0.0, envMapIntensity: 0.35, tile: 1, cast: false }, { noWet: true, key: 'riv2', fragPars: NOISE_P + 'uniform float uTimeX; uniform float uLightK; uniform float uGold; uniform vec2 uTower;\n', extraUniforms: { uTimeX: SHU.uTime, uLightK: PARIS.lightK, uGold: PARIS.eifGold, uTower: PARIS.towerU },
    afterNormal: 'normal = normalize(normal + 0.09 * vec3(vnP(vWPos.xz * 0.15 + vec2(uTimeX * 0.3, 0.0)) - 0.5, 0.0, vnP(vWPos.xz * 0.21 + vec2(0.0, uTimeX * 0.25)) - 0.5));',
    afterEmissive: `{ vec3 P = vWPos, V = normalize(P - cameraPosition); float tw = uTimeX; vec2 q = P.xz;
      float wx = (vnP(q * 0.35 + vec2(tw * 0.6, 0.0)) - 0.5) * 0.12 + (vnP(q * 1.3 - vec2(0.0, tw * 0.9)) - 0.5) * 0.07, wz = (vnP(q * 0.33 + vec2(0.0, tw * 0.5) + 7.0) - 0.5) * 0.12 + (vnP(q * 1.4 + vec2(tw * 0.8, 0.0) + 3.0) - 0.5) * 0.07;
      vec3 Nw = normalize(vec3(wx, 1.0, wz)), Rr = reflect(V, Nw); float frw = 0.25 + 0.75 * pow(1.0 - max(dot(-V, Nw), 0.0), 3.0);
      totalEmissiveRadiance += uHazeCol * 0.55 * frw + vec3(1.0, 0.72, 0.42) * pow(max(dot(Rr, normalize(uSunDir)), 0.0), 420.0) * 2.6 * smoothstep(-0.03, 0.04, uSunDir.y);
      if (Rr.x < -0.02) { vec3 H = P + Rr * ((-192.6 - P.x) / Rr.x); float lz = abs(fract((H.z - 26.0) / 18.0 + 0.5) - 0.5) * 18.0, ly = H.y - 3.7;
        float lamp = exp(-lz * lz * 1.2) * exp(-ly * ly * 0.04) * step(20.0, H.z) * step(H.z, 200.0);
        vec3 H2 = P + Rr * ((-205.0 - P.x) / Rr.x); float win = step(4.6, H2.y) * step(H2.y, 20.0) * step(0.45, hP(floor(vec2(H2.z / 2.6, (H2.y - 4.4) / 3.0)))) * 0.22;
        vec3 H3 = P + Rr * ((uTower.x - P.x) / Rr.x); float twd = max(4.0, 64.0 - 0.2 * H3.y), tow = step(0.0, H3.y) * step(H3.y, 300.0) * (1.0 - smoothstep(twd * 0.6, twd, abs(H3.z - uTower.y))) * 0.55 * uGold;
        totalEmissiveRadiance += vec3(1.0, 0.68, 0.32) * (lamp * 2.2 + win) * uLightK + vec3(1.0, 0.6, 0.22) * tow; } }` });
  PARIS.eifGold = PARIS.eifGold || { value: 0 }; PARIS.eifSpark = PARIS.eifSpark || { value: 0 };
  { const wt = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat); wt.needsUpdate = true;
    stdMat('eiffel', { color: 0x4e3a2a, roughness: 0.65, metalness: 0.3, envMapIntensity: 0.5, transparent: true, depthWrite: false, side: THREE.DoubleSide, alphaMap: wt, tile: 1, cast: false, receive: false }, { noWet: true, key: 'eif', vertPars: 'attribute float aHW; attribute float aKind; varying float vHW; varying float vKind;\n', vertMain: 'vHW = aHW; vKind = aKind;', fragPars: NOISE_P + EIFFEL_GLSL, extraUniforms: { uTimeX: SHU.uTime, uGold: PARIS.eifGold, uSpark: PARIS.eifSpark, uHazeMul: { value: 0.45 } }, afterMap: 'diffuseColor.a *= eMask(vUv, vHW, vKind); if (vKind > 0.5 && vKind < 1.5) diffuseColor.rgb *= 0.82;', afterEmissive: EIFFEL_EMIT }); }
  stdMat('votive', { color: 0xf2ece2, emissive: col(0xff9a40), emissiveIntensity: 0.3, transparent: true, opacity: 0.4, roughness: 0.05, envMapIntensity: 1.2, tile: 1, cast: false }, { noWet: true });
  stdMat('wax', { color: 0xf6efe2, emissive: col(0xffb060), emissiveIntensity: 0.1, roughness: 0.55, tile: 1, cast: false }, { noWet: true });
  stdMat('leatherR', { color: 0x5a1416, roughness: 0.42, tile: 1 }, { noWet: true });
  stdMat('stemG', { color: 0x4a7a3a, roughness: 0.7, tile: 1 }, { noWet: true });
  stdMat('ivyRed', { map: TEX.ivy, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.7, color: new THREE.Color(3.7, 0.52, 0.3), tile: 1 }, { key: 'ivr', trans: 0.6 });
  stdMat('posterP', { map: TEX.posterP, roughness: 0.6, tile: 1 }, { noWet: true }); stdMat('paintings', { map: TEX.paintings, roughness: 0.7, tile: 1 }, { noWet: true }); stdMat('chalk2', { map: TEX.chalk2, roughness: 0.9, tile: 1 }, { noWet: true });
  for (const n of ['interiorDim', 'interiorWarm']) if (MATS[n]) MATS[n].emissive = col(0xffb878);
  if (MATS.marble) { MATS.marble.map = TEX.marble2; MATS.marble.roughness = 0.18; MATS.marble.needsUpdate = true; }
  if (MATS.bulbStr) { MATS.bulbStr.color = col(0xfff0d0); MATS.bulbStr.emissive = col(0xffb050); }
  if (MATS.winDark) { MATS.winDark.color = col(0x34424c); MATS.winDark.envMapIntensity = 2.0; }
  stdMat('ledWarm', { color: 0xffe0b0, emissive: col(0xffb860), emissiveIntensity: 2.2, roughness: 0.5, tile: 1, cast: false }, { noWet: true });
  stdMat('chromeM', { color: 0xd0d4d8, roughness: 0.2, metalness: 0.9, tile: 1 }, { noWet: true }); stdMat('porcelainS', { color: 0xf6f3ec, roughness: 0.2, tile: 1 }, { noWet: true });
  stdMat('paperM', { map: TEX.paper, roughness: 0.85, side: THREE.DoubleSide, tile: 1 }, { noWet: true }); if (MATS.ivy) { MATS.ivy.color.setRGB(1.9, 2.3, 1.5); MATS.ivy.emissive = col(0x0c1608); }

  texMat('pignon', 'pignon', { tile: 7.0 }); texMat('gutter', 'limestone', { tile: 1.2, color: 0x7e7c78 });
  texMat('stoneHoney', 'limestone', { tile: 2.4, color: 0xf4e2c0 }); texMat('stoneGrey', 'limestone', { tile: 2.4, color: 0xd9d6cf }); texMat('rustHoney', 'rust', { tile: 2.52, color: 0xf2e0c0 });
  stdMat('fwinB', { map: TEX.fwinB, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.45, tile: 1 }, { noWet: true });
  stdMat('railB', { map: TEX.railB, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.4, tile: 1 });
  stdMat('signs2', { map: TEX.signs2, roughness: 0.5, tile: 1 }); stdMat('gilt', { map: TEX.gilt, alphaTest: 0.4, metalness: 0.3, roughness: 0.32, color: 0xfff0d0, emissive: col(0x3a2408), emissiveMap: TEX.gilt, emissiveIntensity: 0.6, side: THREE.DoubleSide, tile: 1, cast: false }, { noWet: true }); stdMat('ghost', { map: TEX.ghost, roughness: 0.9, tile: 1 });
  stdMat('posters', { map: TEX.posters, roughness: 0.75, tile: 1 }); stdMat('morris', { color: 0x2b4a36, roughness: 0.45, metalness: 0.3, tile: 1 });
  stdMat('tabac', { color: 0xb3261e, emissive: col(0xff3020), emissiveIntensity: 0.3, roughness: 0.4, tile: 1 }, { noWet: true });
  stdMat('awnStripe', { map: TEX.awnStripe, roughness: 0.85, side: THREE.DoubleSide, tile: 1 }, { key: 'aw', trans: 0.4 });
  for (const n of ['stone', 'stoneHoney', 'stoneGrey', 'rust', 'rustHoney', 'pignon', 'stucco']) if (MATS[n]) patchStd(MATS[n], { key: 'wx', fragPars: NOISE_P, afterMap: WEATHER_GLSL });
  for (const n of ['pave', 'asphalt']) if (MATS[n]) patchStd(MATS[n], { key: 'gr', fragPars: NOISE_P + 'uniform float uTimeX; uniform float uRainX;\n', extraUniforms: { uTimeX: SHU.uTime, uRainX: PARIS.rainK }, afterMap: GROUND_GLSL, afterRough: PUDDLE_GLSL, afterNormal: RIPPLE_GLSL });
  patchStd(MATS.window, { noWet: true, key: 'winP', fragPars: 'uniform float uTimeX;\n', extraUniforms: { uTimeX: SHU.uTime }, afterEmissive: WINLIFE_GLSL });
  patchStd(MATS.winDark, { noWet: true, key: 'wglass', afterNormal: GLASS_GLSL });
  PARIS.fogK = { value: 0.4 }; patchStd(MATS.shopGlass, { noWet: true, key: 'sglass', fragPars: NOISE_P + 'uniform float uFogK;\n', extraUniforms: { uFogK: PARIS.fogK }, afterMap: SGLASS_GLSL, afterNormal: FRESNEL_A_GLSL });
  MATS.shopGlass.opacity = 0.15; MATS.shopGlass.envMapIntensity = 1.1; MATS.shopGlass.color = col(0xe2ebe7); MATS.winDark.metalness = 0.05; MATS.winDark.roughness = 0.03; MATS.winDark.envMapIntensity = 1.6;
  for (const n of ['pave', 'asphalt', 'stone', 'stoneHoney', 'stoneGrey', 'rust', 'rustHoney', 'curb', 'gutter', 'pignon']) { const m = MATS[n]; if (m) for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) { m[k].anisotropy = Math.min(8, MAXANISO || 1); m[k].needsUpdate = true; } }
}
// ---------- leaves, pigeons ----------
function parisAfterMerge() {
  SCENV.ok = true; SCENV.key = ''; makeDrinks(); makeEiffel(); makeCat(-4.45, 0.61, -12.67, 0.6); makeSilhouettes(); makeSkitter(); makeMist();
  buildBushInstances(); buildBollards(PARIS.bollards);
  const d = new THREE.Object3D(), N = 900, im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.075).rotateX(-PI / 2), MATS.leafFall, N); let k = 0;
  const cols = [0xe0821f, 0xf0b030, 0xc8501a, 0xb88a40, 0x9a6a30, 0xd8a03a];
  while (k < N) { let x, z; const r = rnd(); if (r < 0.45) { const t = pick(PARIS.trees); const a = rnd(TAU), rr = Math.sqrt(rnd()) * 4.5; x = t[0] + Math.cos(a) * rr; z = t[2] + Math.sin(a) * rr; } else if (r < 0.8) { const s = rnd() < 0.5; x = s ? (rnd() < 0.5 ? 3.25 : -3.25) + rnd(-0.12, 0.12) : rnd(-29, -6); z = s ? rnd(-25, 17) : pzc(x) + (rnd() < 0.5 ? 2.65 : -2.65) + rnd(-0.12, 0.12); } else { x = rnd(-29, 5); z = rnd(-25, 17); } if (!pOpen(x, z)) continue; d.position.set(x, parisSurf(x, z) + 0.004 + rnd(0.004), z); d.rotation.set(rnd(-0.15, 0.15), rnd(TAU), rnd(-0.15, 0.15)); d.scale.setScalar(rnd(0.7, 1.4)); d.updateMatrix(); im.setMatrixAt(k, d.matrix); im.setColorAt(k, col(pick(cols))); k++; }
  im.receiveShadow = true; scene.add(im);
  const NF = 40, fm = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.075), MATS.leafFall, NF); fm.frustumCulled = false; PARIS.fallD = [];
  for (let i = 0; i < NF; i++) { fm.setColorAt(i, col(pick(cols))); PARIS.fallD.push({ t0: rnd(0, 20), sp: rnd(0.5, 0.9), tr: pick(PARIS.trees), a: rnd(TAU), r: rnd(0.3, 1.6), ph: rnd(TAU) }); }
  scene.add(fm); PARIS.fall = fm;
  const pg = new THREE.SphereGeometry(1, 10, 7); pg.scale(0.11, 0.08, 0.16); const head = new THREE.SphereGeometry(0.045, 8, 6); head.translate(0, 0.07, -0.13); const tail = new THREE.ConeGeometry(0.05, 0.12, 4); tail.rotateX(-PI / 2 - 0.3); tail.translate(0, 0.0, 0.17);
  const parts = [pg, head, tail].map((g, i) => vcolor(g, (x, y, z) => i === 1 ? lin(0x3e4a52) : (y > 0.03 && z < -0.05 ? lin(0x4e6458) : lin(0x626a74)))); parts.forEach(g => g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)));
  const pgeo = pigeonGeo(); const pm = new THREE.InstancedMesh(pgeo, MATS.plainVC, 7); pm.castShadow = true; scene.add(pm); PARIS.pig = pm; PARIS.pigD = [];
  for (let i = 0; i < 7; i++) PARIS.pigD.push({ c: [rnd(0.4, 2.6), rnd(-5.0, -0.5)], r: rnd(0.2, 0.8), w: rnd(0.15, 0.4) * (rnd() < 0.5 ? 1 : -1), ph: rnd(TAU) });
}
const _pd = new THREE.Object3D();
function parisUpdate(dt) {
  const t = ENV.time;
  if (PARIS.fall) { PARIS.fallD.forEach((f, i) => { const tr = f.tr, cyc = 7 / f.sp, s = ((t + f.t0) % cyc) / cyc, y = tr[1] - s * (tr[1] + 0.2); const x = tr[0] + Math.cos(f.a) * f.r + Math.sin(t * 1.3 + f.ph) * 0.35 + s * 1.2, z = tr[2] + Math.sin(f.a) * f.r + Math.cos(t * 1.1 + f.ph) * 0.3; _pd.position.set(x, Math.max(y, 0.16), z); _pd.rotation.set(t * 2.1 + f.ph, t * 1.3, t * 1.7 + f.ph); _pd.scale.setScalar(y < 0.2 ? 0.0001 : 1); _pd.updateMatrix(); PARIS.fall.setMatrixAt(i, _pd.matrix); }); PARIS.fall.instanceMatrix.needsUpdate = true; }
  if (PARIS.pig) { const day = sstep(-4, 0, ENV.el); PARIS.pigD.forEach((p, i) => {
    if (!p.fl && day > 0.02 && p.x0 !== undefined) { let thr = Math.hypot(WALK.x - p.x0, WALK.z - p.z0) < 2.4; for (const c of CARS.list) if (Math.hypot(c.x - p.x0, c.z - p.z0) < 3.2) thr = true; for (const b of BIKES.list) if (Math.hypot(b.x - p.x0, b.z - p.z0) < 2.5) thr = true;
      if (thr) { const ax = p.x0 - WALK.x, az = p.z0 - WALK.z, l = Math.hypot(ax, az) || 1; p.fl = { t: 0, sx: p.x0, sz: p.z0, dx: ax / l + rnd(-0.5, 0.5), dz: az / l + rnd(-0.5, 0.5), back: rnd(14, 26) }; if (SND.on && SND.ctx) pigeonFlap(p.x0, p.z0); } }
    let x, y, z, ry, rz = 0, sc = day > 0.02 ? 1 : 0.0001;
    if (p.fl) { const f = p.fl; f.t += dt; const u = Math.min(1, f.t / 3.2); x = f.sx + f.dx * u * 3.5; z = f.sz + f.dz * u * 3.5; y = u * u * 14 + u * 2; ry = Math.atan2(-f.dx, -f.dz); rz = Math.sin(f.t * 32) * 0.35; if (u >= 1) sc = 0.0001; if (f.t > f.back) p.fl = null; }
    else { const a = p.ph + t * p.w; x = p.c[0] + Math.cos(a) * p.r; z = p.c[1] + Math.sin(a) * p.r; y = Math.abs(Math.sin(t * 9 + p.ph)) * 0.008; ry = Math.atan2(-(-Math.sin(a) * p.w), -(Math.cos(a) * p.w)); }
    p.x0 = x; p.z0 = z; const peck = p.fl ? 0 : Math.max(0, Math.sin(t * 3.0 + p.ph * 3)) ** 6; _pd.position.set(x, y, z); _pd.rotation.set(-peck * 0.5, ry, rz); _pd.scale.setScalar(sc); _pd.updateMatrix(); PARIS.pig.setMatrixAt(i, _pd.matrix); }); PARIS.pig.instanceMatrix.needsUpdate = true; }
}
// ---------- plan image ----------
function parisPlanImage() {
  const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), id = g.createImageData(W, H), d = id.data;
  for (let py = 0; py < H; py += 2) for (let px = 0; px < W; px += 2) { const x = PLAN.x0 + px / PLAN.ppm, z = PLAN.z0 + py / PLAN.ppm; const c = !pOpen(x, z) ? [70, 66, 62] : pCourt(x, z) ? [190, 178, 156] : pRoad(x, z) ? [120, 118, 114] : [168, 166, 160]; for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) { const k = ((py + yy) * W + px + xx) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; } }
  g.putImageData(id, 0, 0); const T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  g.fillStyle = '#7a1e30'; { const [a, b] = T(-5.7, -16); g.fillRect(a, b, 0.7 * PLAN.ppm, 9.7 * PLAN.ppm); } g.fillStyle = '#2b4a36'; { const [a, b] = T(5, -12); g.fillRect(a, b, 0.6 * PLAN.ppm, 6 * PLAN.ppm); } g.fillStyle = '#e8dcc0'; { const [a, b] = T(5, -6); g.fillRect(a, b, 0.6 * PLAN.ppm, 6 * PLAN.ppm); }
  g.fillStyle = 'rgba(224,130,31,0.8)'; for (const t of PARIS.trees) { const [a, b] = T(t[0], t[2]); g.beginPath(); g.arc(a, b, 1.6 * PLAN.ppm, 0, TAU); g.fill(); }
  g.fillStyle = '#f2ead6'; g.font = '600 22px system-ui,sans-serif'; g.textAlign = 'center'; const lbl = (t, x, z) => { const [a, b] = T(x, z); g.fillText(t, a, b); }; lbl('Café', -9, -11); lbl('Librairie', 9, -9); lbl('Boulangerie', 9, -3); lbl('Cour', 20, 3);
  PLAN.img = cv;
}
// ---------- city sound & café waltz ----------
function citySoundInit(c, loop) {
  const s = loop(SND.pink), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; const g = c.createGain(); g.gain.value = 0.25; const p = sndPanner(0, 1.5, -29, 14); s.connect(lp); lp.connect(g); g.connect(p); p.connect(SND.amb); SND.traffic = { g, lp };
  const s2 = loop(SND.noise), bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.6; const g2 = c.createGain(); g2.gain.value = 0.03; s2.connect(bp); bp.connect(g2); g2.connect(p); SND.traffic.hiss = g2; SND.nextBell = 0; SND.lastHour = Math.floor(ENV.hour);
}
function citySoundUpdate(t, p) { if (!SND.traffic) return; SND.traffic.g.gain.setTargetAtTime(0.2 + 0.08 * Math.sin(ENV.time * 0.21) * Math.sin(ENV.time * 0.07), t, 1.5); }
function citySoundTick(t, p) {
  const c = SND.ctx;
  if (Math.random() < 0.1 / 9) { const g = SND.traffic.g; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.55, t, 1.2); g.gain.setTargetAtTime(0.2, t + 3, 1.5); }
  // (v30: the passing cyclists were removed at Ollie's request, and their bells with them)
  if (Math.random() < 0.1 * 0.25 * SND.dayF && PARIS.pigD) { const q = pick(PARIS.pigD); pigeonCoo(t + 0.05, q.c[0], 0.2, q.c[1]); }
  if (Math.random() < 0.1 * 0.3 * SND.dayF && PARIS.trees.length) { const tr = pick(PARIS.trees); sparrow(t + 0.05, tr[0], tr[1], tr[2]); }
  const hr = Math.floor(ENV.hour); if (hr !== SND.lastHour) { SND.lastHour = hr; for (let k = 0; k < 3; k++) churchBell(t + 0.5 + k * 2.4); }
  // (v67) rarer things: a two-tone siren across the Left Bank, a scooter down the street, a neighbour's piano scales... kept to a few
  { const out = (x, y, z, r) => { const pn = sndPanner(x, y, z, r); pn.connect(SND.amb); return pn; }; PARIS.rare = PARIS.rare || {}; const R = PARIS.rare;
    if (t > (R.siren || 0)) { if (R.siren) kitSiren(c, out(rnd(-250, 250), 0, rnd(-250, 250), 100), t + 0.1, 0.012); R.siren = t + rnd(240, 600); }
    if (t > (R.moto || 0)) { if (R.moto) { const d = Math.random() < 0.5 ? 1 : -1, pn = out(0, 0.5, -40 * d, 12); kitMoped(c, pn, t + 0.1, [[0.5, -40 * d], [0.5, 0], [0.5, 40 * d]], rnd(5, 8), 0.025); } R.moto = t + rnd(90, 240); } }
}
function bikeBell(t, x, y, z) { const c = SND.ctx, pn = sndPanner(x, y, z, 3); pn.connect(SND.master); for (const t0 of [t, t + 0.17]) for (const [f, v] of [[2950, 0.06], [4420, 0.035], [6100, 0.02]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.connect(g); g.connect(pn); env(g, t0, 0.002, v, 0.6); o.start(t0); o.stop(t0 + 0.65); } }
function pigeonCoo(t, x, y, z) { const c = SND.ctx, pn = sndPanner(x, y, z, 2); pn.connect(SND.amb); const o = c.createOscillator(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; const g = c.createGain(); g.gain.value = 0; o.connect(lp); lp.connect(g); g.connect(pn); let tt = t; for (const [d, f] of [[0.22, 400], [0.42, 430], [0.3, 380]]) { o.frequency.setValueAtTime(f, tt); o.frequency.linearRampToValueAtTime(f * 0.88, tt + d); g.gain.setValueAtTime(0, tt); g.gain.linearRampToValueAtTime(0.06, tt + 0.05); g.gain.linearRampToValueAtTime(0, tt + d); tt += d + 0.06; } o.start(t); o.stop(tt + 0.05); }
function sparrow(t, x, y, z) { const c = SND.ctx, pn = sndPanner(x, y, z, 4); pn.connect(SND.amb); for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) { const t0 = t + i * 0.11, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(rnd(4200, 5600), t0); o.frequency.exponentialRampToValueAtTime(rnd(3200, 4000), t0 + 0.06); o.connect(g); g.connect(pn); env(g, t0, 0.005, 0.04, 0.07); o.start(t0); o.stop(t0 + 0.09); } }
function churchBell(t) { const c = SND.ctx, pn = sndPanner(60, 40, -90, 40); pn.connect(SND.amb); for (const [r, v, d] of [[0.5, 0.05, 6], [1, 0.08, 4.5], [1.19, 0.05, 3.5], [1.5, 0.04, 3], [2, 0.03, 2.5], [2.6, 0.02, 2]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 196 * r; o.connect(g); g.connect(pn); env(g, t, 0.01, v, d); o.start(t); o.stop(t + d + 0.1); } }
const WALTZ = [[45, [57, 60, 64]], [45, [57, 60, 64]], [40, [56, 62, 64]], [40, [56, 62, 64]], [40, [56, 62, 64]], [40, [56, 62, 64]], [45, [57, 60, 64]], [45, [57, 60, 64]], [38, [57, 62, 65]], [38, [57, 62, 65]], [45, [57, 60, 64]], [45, [57, 60, 64]], [47, [57, 59, 63]], [40, [56, 62, 64]], [45, [57, 60, 64]], [45, [55, 61, 64]],
  [48, [55, 60, 64]], [48, [55, 60, 64]], [43, [55, 59, 65]], [43, [55, 59, 65]], [43, [55, 59, 65]], [43, [55, 59, 65]], [48, [55, 60, 64]], [48, [55, 60, 64]], [41, [57, 60, 65]], [41, [57, 60, 65]], [48, [55, 60, 64]], [48, [55, 60, 64]], [38, [57, 62, 65]], [40, [56, 62, 64]], [45, [57, 60, 64]], [45, [57, 60, 64]]];
function reed(m, t, dur, v) { const c = SND.ctx, f = 440 * Math.pow(2, (m - 69) / 12), g = c.createGain(), lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; const pk = c.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 1300; pk.gain.value = 5;
  for (const d of [-8, 8]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * Math.pow(2, d / 1200); o.connect(lp); o.start(t); o.stop(t + dur + 0.15); }
  lp.connect(pk); pk.connect(g); g.connect(SND.music.bus); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05 * v, t + 0.04); g.gain.setValueAtTime(0.05 * v, t + Math.max(0.05, dur - 0.05)); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.1); }
function musetteSchedule() {
  const M = SND.music, c = SND.ctx, bd = 60 / 160; if (M.beat === undefined) { M.beat = 0; M.mel = 69; M.busy = 0; }
  while (M.t < c.currentTime + 0.4) {
    const ch = WALTZ[M.bar % WALTZ.length], b = M.beat, t = M.t;
    if (b === 0) bassNote(ch[0], t, 1.0); else { ch[1].forEach((m, i) => pluck(m, t + i * 0.007, b === 1 ? 0.55 : 0.45)); ch[1].forEach(m => reed(m, t, bd * 0.4, 0.3)); }
    if (t >= M.busy - 0.01 && (b === 0 || Math.random() < 0.7)) { const pool = ch[1].map(m => m + 12).concat(ch[1].map(m => m + 24)).filter(m => m < 86); let best = pool[0]; for (const m of pool) if (Math.abs(m - M.mel) < Math.abs(best - M.mel) && Math.random() < 0.75) best = m; if (Math.random() < 0.3) best += pick([-2, 2, -1]); M.mel = clamp(best, 64, 86); const len = (b === 0 && Math.random() < 0.4) ? bd * 2.9 : bd * 0.95; reed(M.mel, t, len, 1.0); M.busy = t + len; }
    M.beat++; if (M.beat >= 3) { M.beat = 0; M.bar++; } M.t += bd;
  }
}
// ---------- drinks on the tables ----------
const DRINKS = { list: [], night: null };
function makeDrinks() {
  if (!PARIS.drinks || DRINKS.list.length) return;
  let croM; const porc = stdMat('porcelain', { color: 0xf6f3ec, roughness: 0.2, tile: 1 }, { noWet: true }), coffee = stdMat('coffeeM', { color: 0x8a5630, roughness: 0.1, tile: 1 }, { noWet: true }), wine = stdMat('wineM', { color: 0x420814, roughness: 0.05, transparent: true, opacity: 0.92, tile: 1, cast: false }, { noWet: true }), oliveM = stdMat('oliveM', { color: 0x6b7a2c, roughness: 0.3, tile: 1 }, { noWet: true }); croM = stdMat('croissantM', { color: 0xd18a34, roughness: 0.65, tile: 1 }, { noWet: true });
  const L = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 22);
  const saucer = L([[0, 0], [0.06, 0], [0.068, 0.008], [0.064, 0.012], [0.055, 0.006], [0, 0.006]]), cup = L([[0, 0], [0.026, 0], [0.034, 0.03], [0.037, 0.058], [0.034, 0.058], [0.031, 0.031], [0.024, 0.006], [0, 0.006]]), handle = new THREE.TorusGeometry(0.014, 0.004, 6, 10, PI * 1.3), crema = new THREE.CircleGeometry(0.031, 20); crema.rotateX(-PI / 2);
  const glassG = L([[0, 0], [0.036, 0], [0.036, 0.003], [0.005, 0.008], [0.004, 0.1], [0.022, 0.112], [0.038, 0.14], [0.04, 0.17], [0.036, 0.205], [0.034, 0.205], [0.037, 0.17], [0.035, 0.142], [0.021, 0.116], [0, 0.113]]), wineG = L([[0, 0.114], [0.02, 0.118], [0.033, 0.14], [0.0355, 0.156], [0, 0.156]]);
  const plate = L([[0, 0], [0.08, 0], [0.095, 0.012], [0.09, 0.014], [0.075, 0.005], [0, 0.005]]), cro = photoHas('croissant') ? modelGeo('croissant', 0, 0) : croissantGeo(); if (photoHas('croissant')) croM = photoMat('croissant', PHM.data.croissant.mats[0]); const olive = new THREE.SphereGeometry(0.011, 8, 6); olive.scale(1, 0.8, 1.25);
  const steamM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: SHU.uTime, uA: { value: 0.5 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uT; uniform float uA; varying vec2 vUv;\n' + GLSL_STEAM + 'void main(){ gl_FragColor = vec4(vec3(0.93), steamA(vUv, uT) * uA); }' });
  const steamG = new THREE.PlaneGeometry(0.22, 0.42); steamG.translate(0, 0.21, 0);
  const mk = (geo, m, x, y, z, sh) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = sh !== false; me.receiveShadow = true; return me; };
  for (const [x, y, z, kind] of PARIS.drinks) {
    const day = new THREE.Group(), night = new THREE.Group(); day.position.set(x, y, z); night.position.set(x, y, z);
    day.add(mk(saucer, porc, 0, 0, 0)); day.add(mk(cup, porc, 0, 0.008, 0)); const hd = mk(handle, porc, 0.04, 0.048, 0); hd.rotation.z = -PI * 0.15; day.add(hd); day.add(mk(crema, coffee, 0, 0.058, 0, false));
    const st = new THREE.Mesh(steamG, steamM); st.position.set(0, 0.07, 0); st.renderOrder = 3; day.add(st);
    night.add(mk(glassG, MATS.glass, 0, 0, 0, false)); night.add(mk(wineG, wine, 0, 0, 0, false));
    if (kind === 1) { day.add(mk(plate, porc, 0.09, 0, -0.17)); const c = mk(cro, croM, 0.09, 0.009, -0.17); c.rotation.set(0, 0.8, 0); day.add(c);
      night.add(mk(plate, porc, 0.1, 0, -0.17)); for (let k = 0; k < 6; k++) night.add(mk(olive, oliveM, 0.1 + Math.cos(k * 1.1) * 0.035, 0.016, -0.17 + Math.sin(k * 1.1) * 0.035)); }
    scene.add(day); scene.add(night); DRINKS.list.push({ day, night, st, x: x, z: z });
  }
}
function drinksUpdate() {
  const night = ENV.hour >= 18.75 || ENV.hour < 6;
  if (night !== DRINKS.night) { DRINKS.night = night; for (const d of DRINKS.list) { d.day.visible = !night; d.night.visible = night; } }
  if (!night) for (const d of DRINKS.list) d.st.rotation.y = Math.atan2(camera.position.x - d.x, camera.position.z - d.z);
  if (DRINKS.list.length) DRINKS.list[0].st.material.uniforms.uA.value = 0.85 * (1 - 0.4 * (ENV.rain || 0));
  if (PARIS.fogK) PARIS.fogK.value = clamp(0.05 + 0.55 * (ENV.dark || 0) + 0.45 * (ENV.rain || 0) + 0.15 * (ENV.wet || 0), 0, 1.2);
}
// ---------- people ----------
const PEOPLE = { list: [] };
function pMat(hex, r) { const k = 'pp' + hex.toString(16) + '_' + (r || 0.8); return MATS[k] || stdMat(k, { color: hex, roughness: r || 0.8, tile: 1 }, { noWet: true }); }
function pLimb(g, a, b, r0, r1, m) { const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A), L = d.length(), me = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, 10), m); me.position.copy(A).add(Bv).multiplyScalar(0.5); me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); me.castShadow = true; me.receiveShadow = true; g.add(me); const j = new THREE.Mesh(new THREE.SphereGeometry(Math.max(r0, r1) * 0.97, 10, 8), m); j.position.copy(Bv); j.castShadow = true; g.add(j); }
function pBlob(g, rx, ry, rz, m, x, y, z) { const geo = new THREE.SphereGeometry(1, 16, 12); geo.scale(rx, ry, rz); const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; g.add(me); return me; }
function makePerson(pose, lk) {
  const g = new THREE.Group(), S = pMat(lk.skin, 0.6), C = pMat(lk.coat, 0.85), Lg = pMat(lk.legs, 0.85), H = pMat(lk.hair, 0.7), Sh = pMat(0x1a1614, 0.5), seated = pose !== 'stand' && pose !== 'tray', hipY = pose === 'ride' ? 0.93 : seated ? 0.53 : 0.93;
  for (const s of [-1, 1]) { const x = s * 0.095; if (pose === 'ride') continue;
    if (seated) { pLimb(g, [x, hipY, 0], [x, hipY - 0.02, 0.42], 0.075, 0.062, Lg); pLimb(g, [x, hipY - 0.02, 0.42], [x, 0.09, 0.47], 0.058, 0.045, Lg); pBlob(g, 0.05, 0.04, 0.12, Sh, x, 0.04, 0.53); }
    else { pLimb(g, [x, hipY, 0], [x, 0.5, 0.01], 0.075, 0.06, Lg); pLimb(g, [x, 0.5, 0.01], [x, 0.09, 0], 0.056, 0.045, Lg); pBlob(g, 0.05, 0.04, 0.12, Sh, x, 0.04, 0.06); } }
  pBlob(g, 0.18, 0.11, 0.14, Lg, 0, hipY + 0.03, 0); const tb = hipY + 0.05;
  const torso = pBlob(g, 0.19, 0.28, 0.12, lk.vest ? pMat(0x18181a, 0.6) : C, 0, tb + 0.27, pose === 'ride' ? 0.05 : -0.02);
  if (lk.vest) { pBlob(g, 0.065, 0.12, 0.05, C, 0, tb + 0.43, 0.075); pBlob(g, 0.045, 0.016, 0.016, pMat(0x101010, 0.5), 0, tb + 0.53, 0.1); }
  if (lk.apron) { const ap = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.66, 0.02), pMat(0xf2f0ea, 0.9)); ap.position.set(0, hipY - 0.2, 0.15); g.add(ap); }
  if (lk.scarf) { const sc = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.032, 8, 16), pMat(lk.scarf, 0.9)); sc.rotation.x = PI / 2; sc.position.set(0, tb + 0.54, -0.01); g.add(sc); }
  pLimb(g, [0, tb + 0.5, -0.02], [0, tb + 0.62, -0.01], 0.045, 0.042, S);
  const head = new THREE.Group(); head.position.set(0, tb + 0.73, pose === 'ride' ? 0.09 : 0); g.add(head);
  pBlob(head, 0.085, 0.108, 0.095, S, 0, 0, 0.005); pBlob(head, 0.09, 0.08, 0.1, H, 0, 0.045, -0.014); pBlob(head, 0.012, 0.02, 0.014, S, 0, -0.008, 0.099);
  if (lk.hairStyle === 'long') pBlob(head, 0.088, 0.13, 0.06, H, 0, -0.045, -0.06); if (lk.hairStyle === 'bun') pBlob(head, 0.05, 0.05, 0.05, H, 0, 0.075, -0.1);
  const shY = tb + 0.47;
  for (const s of [-1, 1]) { let el, hd;
    if (pose === 'ride') { el = [s * 0.25, shY - 0.2, 0.26]; hd = [s * 0.22, 1.0, 0.56]; } else if (pose === 'read') { el = [s * 0.22, tb + 0.22, 0.12]; hd = [s * 0.15, tb + 0.42, 0.3]; } else if (pose === 'stand' || (pose === 'tray' && s < 0)) { el = [s * 0.23, shY - 0.3, 0.02]; hd = [s * 0.22, shY - 0.56, 0.07]; } else if (pose === 'tray') { el = [0.27, shY - 0.24, 0.1]; hd = [0.25, shY - 0.04, 0.28]; } else { el = [s * 0.22, tb + 0.2, 0.14]; hd = [s * 0.11, tb + 0.24, 0.38]; }
    pLimb(g, [s * 0.2, shY, -0.02], el, 0.05, 0.044, C); pLimb(g, el, hd, 0.043, 0.036, C); pBlob(g, 0.035, 0.022, 0.045, S, hd[0], hd[1], hd[2]); }
  if (pose === 'read') { const np = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.31), MATS.paperM); np.position.set(0, tb + 0.47, 0.33); np.rotation.x = -0.35; np.castShadow = true; g.add(np); }
  if (pose === 'tray') { const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 20), pMat(0xa0a4a8, 0.3)); tr.position.set(0.25, shY - 0.02, 0.28); tr.castShadow = true; g.add(tr); const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.11, 10), MATS.glass); gl.position.set(0.22, shY + 0.045, 0.3); g.add(gl); }
  g.userData.noEnv = true; return { g, head, torso };
}
function makePeople() {
  if (PEOPLE.list.length) return; const R = mulberry32(77), rp = a => a[Math.floor(R() * a.length)];
  const skins = [0xe8c0a0, 0xc89878, 0x8a5a3c, 0xf0d0b8, 0x6a4430, 0xd8a888], coats = [0xa07850, 0x1f2a44, 0x3a3a3c, 0x4a5038, 0x5a1f28, 0xd8cdb8, 0x2b2b2e], legs = [0x23262c, 0x3a4a66, 0x9a8a70, 0x2c2c30], hairs = [0x2a1c14, 0x6a4a2a, 0xb8a080, 0x1a1a1a, 0x8a8a88, 0x4a2a18], scarves = [0xb03a2e, 0xe8d8b0, 0x2f5a7a, 0, 0];
  const look = () => ({ skin: rp(skins), coat: rp(coats), legs: rp(legs), hair: rp(hairs), scarf: rp(scarves), hairStyle: rp(['short', 'long', 'bun', 'short']) });
  const place = (pose, lk, x, z, ry) => { const p = makePerson(pose, lk); p.g.position.set(x, 0.14, z); p.g.rotation.y = ry; scene.add(p.g); p.ph = R() * 10; p.ry = ry; PEOPLE.list.push(p); };
  place('sit', look(), -4.45, -15.33, PI / 2); place('sit', look(), -4.45, -14.67, PI / 2);
  { const x = -15.63, tz = pzc(x) - 3.2; place('read', look(), x, tz - 0.45, 0); }
  place('stand', look(), -8.6, -11.6, PI / 2); place('stand', look(), -7.35, -10.4, -PI / 2);
  place('tray', { skin: rp(skins), coat: 0xf0eee8, legs: 0x1a1a1c, hair: rp(hairs), apron: true, vest: true }, -5.0, -5.0, PI / 4);
}
function peopleUpdate() {
  const t = SHU.uTime.value;
  for (const p of PEOPLE.list) { p.head.rotation.y = 0.32 * Math.sin(t * 0.17 + p.ph) + 0.14 * Math.sin(t * 0.53 + p.ph * 2.1); p.head.rotation.x = 0.06 * Math.sin(t * 0.29 + p.ph); p.torso.scale.y = 1 + 0.012 * Math.sin(t * 1.6 + p.ph); p.g.rotation.y = p.ry + 0.03 * Math.sin(t * 0.21 + p.ph); }
}
// ---------- a car down the street now and then ----------
const ACAR = { curve: null, L: 0, sMerge: 0, t: 25 };
function aCarCurve() { if (ACAR.curve) return; ACAR.curve = new THREE.CatmullRomCurve3([[23.5, 22.4], [12, 22.4], [5, 22.0], [1.4, 19.2], [0.4, 15], [0.4, -21], [0.9, -24.6], [3.4, -27.3], [9, -27.6], [44.5, -27.6]].map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'); ACAR.L = ACAR.curve.getLength(); ACAR.sMerge = aSAtZ(-23.2); }
function aSAtZ(z) { for (let s = 0; s < ACAR.L; s += 0.25) if (ACAR.curve.getPointAt(s / ACAR.L).z < z) return s; return 0; }
function placeACar(c) { const u = clamp(c.s / ACAR.L, 0, 1), p = ACAR.curve.getPointAt(u), t = ACAR.curve.getTangentAt(u); c.g.position.set(p.x, 0, p.z); c.g.rotation.y = Math.atan2(-t.z, t.x); c.x = p.x; c.z = p.z; c.tx = t.x; c.tz = t.z; }
function spawnACar(s0, v0, style) { aCarCurve(); const r = rnd(), st = style || (r < 0.15 ? 'van' : r < 0.3 ? 'taxi' : 'hatch'), g = makeCar(st, st === 'taxi' ? 4 : Math.floor(rnd(8)) % 8); scene.add(g); const c = { g, a: true, s: s0 || 0, v: v0 !== undefined ? v0 : 5, wheels: g.userData.wheels, dir: 1, lane: -27.6, x: 0, z: 0 }; placeACar(c); CARS.list.push(c); carSound(c); return c; }
function aCarStep(c, dt) {
  const ah = ACAR.curve.getTangentAt(clamp((c.s + 4) / ACAR.L, 0, 1)), turn = Math.acos(clamp(ah.x * c.tx + ah.z * c.tz, -1, 1));
  let tgt = (c.s > ACAR.sMerge + 6 ? 9 : (c.z < 17 && c.z > -22 ? 4.5 : 5.5)) * (1 - 0.5 * clamp(turn / 0.9, 0, 1));
  const wdx = WALK.x - c.x, wdz = WALK.z - c.z, fw = wdx * c.tx + wdz * c.tz, lat = Math.abs(wdx * c.tz - wdz * c.tx); if (fw > 0 && fw < 9 && lat < 1.5) tgt = Math.min(tgt, Math.max(0, (fw - 3.2) * 1.2));
  if (c.s < ACAR.sMerge) for (const o of CARS.list) if (!o.a && o.dir > 0 && o.x > -14 && o.x < 6) tgt = Math.min(tgt, Math.max(0, ACAR.sMerge - c.s - 0.5));
  for (const o of CARS.list) if (o !== c && o.a && o.s > c.s && o.s - c.s < 12) tgt = Math.min(tgt, Math.max(0, o.s - c.s - 6.5));
  c.v += clamp(tgt - c.v, -6 * dt, 2.2 * dt); c.s += c.v * dt; placeACar(c); for (const w of c.wheels) w.rotation.z -= c.v * dt / 0.31;
  if (PARIS.pigD) for (const p of PARIS.pigD) { const dx = p.c[0] - c.x, dz = p.c[1] - c.z; if (dx * dx + dz * dz < 6.5) p.c[0] = clamp(p.c[0] + Math.sign(dx || 1) * 2.4 * dt, -3.0, 3.0); }
}
// ---------- passing cars ----------
const CARS = { list: [], t: 4, parts: {}, frozen: false, inited: false };
function carExtrude(pts, w, bev) { const sh = new THREE.Shape(); pts.forEach((p, i) => i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])); const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: !!bev, bevelThickness: bev || 0, bevelSize: bev || 0, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -w / 2); g.computeVertexNormals(); return g; }
function carExtrudeS(fn, w, bev) { const sh = new THREE.Shape(); fn(sh); const g = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: !!bev, bevelThickness: bev || 0, bevelSize: bev || 0, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, -w / 2); g.computeVertexNormals(); return g; }
function carMats() {
  if (MATS.carGlass) return;
  stdMat('carGlass', { color: 0x141b20, roughness: 0.05, metalness: 0.3, envMapIntensity: 1.5, tile: 1 }, { noWet: true });
  stdMat('carTyre', { color: 0x1a1a1a, roughness: 0.9, tile: 1 }, { noWet: true }); stdMat('carChrome', { color: 0xc8ccd0, roughness: 0.25, metalness: 0.9, tile: 1 }, { noWet: true });
  stdMat('carTrim', { color: 0x262829, roughness: 0.6, tile: 1 }, { noWet: true });
  stdMat('carHead', { color: 0xf4f0e6, emissive: col(0xfff0c8), emissiveIntensity: 0.2, roughness: 0.2, tile: 1 }, { noWet: true });
  stdMat('carTail', { color: 0x8a1010, emissive: col(0xff2010), emissiveIntensity: 0.3, roughness: 0.3, tile: 1 }, { noWet: true });
  stdMat('taxiSign', { color: 0xf2f2f0, emissive: col(0xfff6e0), emissiveIntensity: 0.4, roughness: 0.4, tile: 1 }, { noWet: true });
  [0x1d2b45, 0xe9e7e2, 0x9da3a8, 0x5a1c22, 0x161616, 0x9ec5b5, 0x2f4a3a, 0xc9b27c].forEach((c, i) => stdMat('carPaint' + i, { color: c, roughness: 0.28, metalness: 0.55, envMapIntensity: 1.3, tile: 1 }, { noWet: true }));
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 8, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,0.6)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  CARS.shadowMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, toneMapped: false });
}
function carParts(style) {
  if (CARS.parts[style]) return CARS.parts[style];
  const W = style === 'van' ? 1.8 : 1.68, P = [];
  if (style === 'van') { P.push([carExtrude([[-2.15, 0.32], [-2.15, 1.86], [-2.0, 1.95], [0.85, 1.95], [1.55, 1.15], [2.1, 1.0], [2.18, 0.7], [2.15, 0.32]], W - 0.08, 0.04), 'paint'], [carExtrude([[0.8, 1.1], [0.8, 1.9], [0.87, 1.965], [1.575, 1.155]], W + 0.02, 0), 'carGlass'], [carExtrude([[-1.9, 1.15], [-1.9, 1.7], [-0.4, 1.7], [-0.4, 1.15]], W + 0.02, 0), 'carGlass']); }
  else { P.push([carExtrudeS(s => { s.moveTo(-1.95, 0.3); s.lineTo(-1.99, 0.74); s.quadraticCurveTo(-1.99, 0.97, -1.72, 0.98); s.lineTo(1.0, 0.98); s.quadraticCurveTo(1.72, 0.94, 1.94, 0.8); s.quadraticCurveTo(2.04, 0.7, 2.0, 0.5); s.lineTo(1.97, 0.3); s.lineTo(-1.95, 0.3); }, W - 0.1, 0.05), 'paint'],
      [carExtrudeS(s => { s.moveTo(-1.74, 0.99); s.quadraticCurveTo(-1.62, 1.3, -1.32, 1.385); s.lineTo(0.3, 1.405); s.quadraticCurveTo(0.56, 1.36, 0.99, 0.99); s.lineTo(-1.74, 0.99); }, W - 0.2, 0), 'carGlass'],
      [carExtrudeS(s => { s.moveTo(-1.42, 1.355); s.quadraticCurveTo(-1.33, 1.43, -1.15, 1.44); s.lineTo(0.26, 1.45); s.quadraticCurveTo(0.4, 1.44, 0.48, 1.36); s.lineTo(-1.42, 1.355); }, W - 0.16, 0.02), 'paint']); if (style === 'taxi') P.push([boxG(0.5, 0.14, 0.2), 'taxiSign', -0.4, 1.53, 0]); }
  const hx = style === 'van' ? 2.2 : 2.03, tx = style === 'van' ? -2.2 : -2.03, ty = style === 'van' ? 0.95 : 0.74;
  for (const sz of [-1, 1]) { P.push([boxG(0.06, 0.12, 0.26), 'carHead', hx, 0.66, sz * (W / 2 - 0.3)], [boxG(0.06, 0.12, 0.2), 'carTail', tx, ty, sz * (W / 2 - 0.22)]); }
  P.push([boxG(0.12, 0.18, W - 0.06), 'carTrim', hx - 0.02, 0.38, 0], [boxG(0.12, 0.18, W - 0.06), 'carTrim', tx + 0.02, 0.38, 0]);
  const wxx = style === 'van' ? 1.45 : 1.28; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const a = new THREE.CircleGeometry(0.42, 18, 0, PI); if (sz < 0) a.rotateY(PI); P.push([a, 'carTrim', sx * wxx, 0.3, sz * (W / 2 + 0.014), 'noRecv']); }
  for (const sz of [-1, 1]) P.push([boxG(0.12, 0.08, 0.14), 'paint', style === 'van' ? 0.95 : 0.9, style === 'van' ? 1.25 : 1.03, sz * (W / 2 + 0.07)]);
  P.push([boxG(style === 'van' ? 3.4 : 2.9, 0.07, W + 0.012), 'carTrim', 0, 0.36, 0]);
  const tyre = new THREE.CylinderGeometry(0.31, 0.31, 0.21, 18); tyre.rotateX(PI / 2); const hub = new THREE.CylinderGeometry(0.17, 0.17, 0.215, 12); hub.rotateX(PI / 2);
  return CARS.parts[style] = { P, W, wx: style === 'van' ? 1.45 : 1.28, tyre, hub, sh: planeM(style === 'van' ? 4.9 : 4.6, W + 0.5) };
}
function makeCar(style, pi) {
  carMats(); const C = carParts(style), g = new THREE.Group(), wheels = [];
  for (const [geo, mk, x, y, z, fl] of C.P) { const me = new THREE.Mesh(geo, mk === 'paint' ? MATS['carPaint' + pi] : MATS[mk]); me.position.set(x || 0, y || 0, z || 0); me.castShadow = fl !== 'noRecv'; me.receiveShadow = fl !== 'noRecv'; g.add(me); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = new THREE.Group(); w.position.set(sx * C.wx, 0.31, sz * (C.W / 2 - 0.12)); const t = new THREE.Mesh(C.tyre, MATS.carTyre), h = new THREE.Mesh(C.hub, MATS.carChrome); t.castShadow = true; w.add(t); w.add(h); g.add(w); wheels.push(w); }
  const sh = new THREE.Mesh(C.sh, CARS.shadowMat); sh.rotation.x = -PI / 2; sh.position.y = 0.015; sh.renderOrder = 1; g.add(sh);
  g.userData.noEnv = true; g.userData.wheels = wheels; return g;
}
function spawnCar(dir, x0, v0, st) {
  const r = rnd(), style = st || (r < 0.1 ? 'van' : r < 0.26 ? 'taxi' : 'hatch'), pi = style === 'taxi' ? 4 : Math.floor(rnd(8)) % 8, g = makeCar(style, pi), lane = dir > 0 ? -27.6 : -30.4;
  g.rotation.y = dir > 0 ? 0 : PI; g.position.set(x0 !== undefined ? x0 : -43.5 * dir, 0, lane); scene.add(g);
  const c = { g, dir, lane, x: g.position.x, v: v0 !== undefined ? v0 : 8, vmax: rnd(7, 10), wheels: g.userData.wheels }; CARS.list.push(c); carSound(c); return c;
}
function carSound(c) {
  if (!SND.on || !SND.ctx || typeof sndPanner !== 'function') return;
  try { const ctx = SND.ctx; if (!CARS.noise) { const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = l * 6 + (Math.random() * 2 - 1) * 0.12; } CARS.noise = b; }
    const s = ctx.createBufferSource(); s.buffer = CARS.noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; const gn = ctx.createGain(); gn.gain.value = 0; const pn = sndPanner(c.x, 0.8, c.lane, 5); pn.connect(SND.amb || ctx.destination);
    s.connect(f); f.connect(gn); gn.connect(pn); s.start(); c.snd = { s, gn, pn, f }; } catch (e) { c.snd = null; }
}
const ROUTES = {};
function mkRoute(id, pts, vmax) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'); return ROUTES[id] = { id, curve: c, L: c.getLength(), vmax }; }
function initRoutes() { if (ROUTES.W) return;
  mkRoute('W', [[44.5, -30.4], [10, -30.4], [-27, -30.4], [-31.5, -31.6], [-33.1, -35.5], [-33.1, -70], [-33.1, -150]], 9);
  mkRoute('E', [[-36.1, -150], [-36.1, -70], [-36.1, -31.5], [-34.2, -28.3], [-30, -27.6], [10, -27.6], [44.5, -27.6]], 9);
  mkRoute('N', [[-36.1, -150], [-36.1, 0], [-36.1, 150]], 9); mkRoute('S', [[-33.1, 150], [-33.1, 0], [-33.1, -150]], 9);
  aCarCurve(); ROUTES.A = { id: 'A', curve: ACAR.curve, L: ACAR.L, vmax: 9 }; }
function routeSAt(r, f) { for (let s = 0; s < r.L; s += 0.25) if (f(r.curve.getPointAt(s / r.L))) return s; return 0; }
function placeCar(c) { const u = clamp(c.s / c.r.L, 0, 1), p = c.r.curve.getPointAt(u), t = c.r.curve.getTangentAt(u); c.g.position.set(p.x, 0, p.z); c.g.rotation.y = Math.atan2(-t.z, t.x); c.x = p.x; c.z = p.z; c.tx = t.x; c.tz = t.z; }
function spawnRoute(rid, s0, v0, style) { initRoutes(); const r = ROUTES[rid], rr = rnd(), st = style || (rr < 0.12 ? 'van' : rr < 0.28 ? 'taxi' : 'hatch'), g = makeCar(st, st === 'taxi' ? 4 : Math.floor(rnd(8)) % 8); scene.add(g); const c = { g, r, s: s0 || 0, v: v0 !== undefined ? v0 : 7, wheels: g.userData.wheels, x: 0, z: 0, tx: 1, tz: 0 }; placeCar(c); CARS.list.push(c); carSound(c); return c; }
function carsUpdate(dt) {
  initRoutes();
  if (!CARS.inited) { CARS.inited = true; if (SCENV.QA) { spawnRoute('E', routeSAt(ROUTES.E, p => p.x > -1.5 && p.z > -28.5), 0, 'hatch'); spawnRoute('W', routeSAt(ROUTES.W, p => p.x < 7), 0, 'taxi'); spawnRoute('A', routeSAt(ROUTES.A, p => p.z < 8), 0, 'hatch'); spawnRoute('S', routeSAt(ROUTES.S, p => p.z < 30), 0, 'van'); CARS.frozen = true; } }
  if (MATS.carHead) { const lf = clamp(ENV.villageF || 0, 0, 1); MATS.carHead.emissiveIntensity = 0.15 + 3.5 * lf; MATS.carTail.emissiveIntensity = 0.25 + 2.2 * lf; MATS.taxiSign.emissiveIntensity = 0.3 + 1.5 * lf; }
  if (CARS.frozen) return;
  CARS.t -= dt; if (CARS.t <= 0) { CARS.t = rnd(7, 20); if (CARS.list.length < 6) { const k = rnd(), rid = k < 0.3 ? 'W' : k < 0.6 ? 'E' : k < 0.8 ? 'N' : 'S'; if (!CARS.list.some(o => o.r.id === rid && o.s < 14)) spawnRoute(rid); } }
  ACAR.t -= dt; if (ACAR.t <= 0) { ACAR.t = rnd(45, 100); if (!CARS.list.some(o => o.r.id === 'A' && o.s < ACAR.sMerge)) spawnRoute('A', 0, 5); }
  for (const c of CARS.list) {
    const ah = c.r.curve.getTangentAt(clamp((c.s + 5) / c.r.L, 0, 1)), turn = Math.acos(clamp(ah.x * c.tx + ah.z * c.tz, -1, 1));
    let tgt = c.r.id === 'A' ? (c.s > ACAR.sMerge + 6 ? 9 : (c.z < 17 && c.z > -22 ? 4.5 : 5.5)) * (1 - 0.5 * clamp(turn / 0.9, 0, 1)) : c.r.vmax * (1 - 0.6 * clamp(turn / 0.9, 0, 1));
    const wdx = WALK.x - c.x, wdz = WALK.z - c.z, fw = wdx * c.tx + wdz * c.tz, lat = Math.abs(wdx * c.tz - wdz * c.tx); if (fw > 0 && fw < 11 && lat < 1.6) tgt = Math.min(tgt, Math.max(0, (fw - 3.4) * 1.3));
    if (c.r.id === 'A' && c.s < ACAR.sMerge) for (const o of CARS.list) if (o !== c && o.r.id !== 'A' && Math.abs(o.z + 27.6) < 1.5 && o.x > -16 && o.x < 6 && o.tx > 0.5) tgt = Math.min(tgt, Math.max(0, ACAR.sMerge - c.s - 0.5));
    for (const o of CARS.list.concat(BIKES.list)) { if (o === c || o.tx * c.tx + o.tz * c.tz < 0.3) continue; const dx = o.x - c.x, dz = o.z - c.z, f2 = dx * c.tx + dz * c.tz, l2 = Math.abs(dx * c.tz - dz * c.tx); if (f2 > 0 && f2 < 15 && l2 < 1.6) tgt = Math.min(tgt, Math.max(0, (f2 - 6.5) * 1.2)); }
    c.v += clamp(tgt - c.v, -7 * dt, 2.5 * dt); c.s += c.v * dt; placeCar(c); for (const w of c.wheels) w.rotation.z -= c.v * dt / 0.31;
    if (c.r.id === 'A' && PARIS.pigD) for (const p of PARIS.pigD) { const dx = p.c[0] - c.x, dz = p.c[1] - c.z; if (dx * dx + dz * dz < 6.5) p.c[0] = clamp(p.c[0] + Math.sign(dx || 1) * 2.4 * dt, -3.0, 3.0); }
    if (c.snd) { const t = SND.ctx.currentTime; c.snd.gn.gain.setTargetAtTime(0.06 + 0.5 * c.v / 10, t, 0.3); c.snd.f.frequency.setTargetAtTime(380 + 60 * c.v, t, 0.3); if (c.snd.pn.positionX) { c.snd.pn.positionX.value = c.x; c.snd.pn.positionZ.value = c.z; } else if (c.snd.pn.setPosition) c.snd.pn.setPosition(c.x, 0.8, c.z); }
  }
  for (let i = CARS.list.length - 1; i >= 0; i--) { const c = CARS.list[i]; if (c.s >= c.r.L - 0.2) { scene.remove(c.g); if (c.snd) { try { c.snd.gn.gain.setTargetAtTime(0, SND.ctx.currentTime, 0.2); c.snd.s.stop(SND.ctx.currentTime + 1.2); } catch (e) {} } CARS.list.splice(i, 1); } }
}
// ---------- life without mannequins ----------
const BIKES = { list: [], t: 30 }, SIL = { list: [] }, SFX = { noise: null, rain: null, crowd: null, lastX: 0, lastZ: 0, acc: 0 };
function pigeonGeo() { const Pp = [], E = (rx, ry, rz, x, y, z, c, rotX) => { const g = new THREE.SphereGeometry(1, 10, 8); g.scale(rx, ry, rz); if (rotX) g.rotateX(rotX); g.translate(x, y, z); vcolor(g, c); Pp.push(g); };
  E(0.06, 0.055, 0.11, 0, 0.11, 0, (px, py) => mix3(lin(0x9aa2ac), lin(0x727a86), clamp(0.5 - (py - 0.11) * 12, 0, 1))); E(0.045, 0.04, 0.045, 0, 0.15, -0.075, () => lin(0x56705f)); E(0.034, 0.032, 0.036, 0, 0.18, -0.105, () => lin(0x5a6470));
  const wing = (px, py, pz) => (Math.abs(pz - 0.03) < 0.012 || Math.abs(pz - 0.06) < 0.01) ? lin(0x2a2e34) : lin(0x8e96a0); E(0.03, 0.03, 0.095, 0.05, 0.125, 0.015, wing, -0.12); E(0.03, 0.03, 0.095, -0.05, 0.125, 0.015, wing, -0.12); E(0.032, 0.01, 0.07, 0, 0.11, 0.12, () => lin(0x3a3e46), 0.25);
  { const b = new THREE.ConeGeometry(0.008, 0.025, 6); b.rotateX(-PI / 2); b.translate(0, 0.175, -0.142); vcolor(b, () => lin(0x30302c)); Pp.push(b); } for (const sd of [-1, 1]) { const l = new THREE.CylinderGeometry(0.005, 0.005, 0.07, 5); l.translate(sd * 0.02, 0.035, 0.01); vcolor(l, () => lin(0xc06a6a)); Pp.push(l); }
  const pg2 = mergeGeos(Pp); for (const k of Object.keys(pg2.attributes)) if (!pg2.attributes[k]) pg2.deleteAttribute(k); return pg2; }
function makeCat(x, y, z, ry) { const g = new THREE.Group(), fur = pMat(0xc8743a, 0.9), dark = pMat(0x8a4a22, 0.9);
  const body = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.075, 10, 18, PI * 1.55), fur); body.rotation.x = PI / 2; body.scale.set(1, 1, 0.75); body.position.y = 0.06; g.add(body);
  for (let k = 0; k < 4; k++) { const st = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.0765, 6, 4, 0.1), dark); st.rotation.x = PI / 2; st.rotation.z = 0.5 + k * 0.95; st.scale.set(1, 1, 0.75); st.position.y = 0.06; g.add(st); }
  const head = new THREE.Group(); head.position.set(0.11, 0.07, 0.07); g.add(head); const hm = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 10), fur); hm.scale.set(1, 0.85, 1); head.add(hm);
  for (const sd of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(0.021, 0.04, 6), fur); e.position.set(sd * 0.03, 0.05, -0.006); e.rotation.z = -sd * 0.25; head.add(e); }
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.022, 6, 14, PI * 0.9), dark); tail.rotation.x = PI / 2; tail.rotation.z = 1.2; tail.position.y = 0.03; g.add(tail);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); g.position.set(x, y, z); g.rotation.y = ry; g.userData.noEnv = true; scene.add(g); PARIS.cat = { body, head, tail }; }
function makeSilhouettes() { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256; const g = cv.getContext('2d'); g.filter = 'blur(5px)'; g.fillStyle = '#fff';
  g.beginPath(); g.arc(64, 70, 17, 0, TAU); g.fill(); g.beginPath(); g.moveTo(30, 230); g.quadraticCurveTo(28, 110, 64, 100); g.quadraticCurveTo(100, 110, 98, 230); g.fill();
  g.beginPath(); g.arc(192, 40, 15, 0, TAU); g.fill(); g.beginPath(); g.moveTo(166, 250); g.lineTo(162, 120); g.quadraticCurveTo(164, 64, 192, 60); g.quadraticCurveTo(220, 64, 222, 120); g.lineTo(218, 250); g.fill();
  const tex = new THREE.CanvasTexture(cv), mk = (kind, x, y, z, h, ph, walk) => { const geo = new THREE.PlaneGeometry(h * 0.5, h), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 0.5 + (kind ? 0.5 : 0)); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x1a120c, alphaMap: tex, transparent: true, depthWrite: false, opacity: 0.4 })); m.position.set(x, y, z); scene.add(m); SIL.list.push({ m, ph, walk, x0: x }); };
  mk(0, -7.3, 0.76, -8.4, 1.25, 0); mk(0, -7.0, 0.76, -13.6, 1.25, 2); mk(1, -7.35, 1.02, -11.6, 1.75, 4); mk(1, -8.6, 1.02, -11.0, 1.75, 1, true); }
function makeCyclist() { const g = new THREE.Group(), fr = pMat(pick([0x1f3a5a, 0x7a1f24, 0x2f4a3a, 0x1a1a1a, 0x8ab8a8]), 0.5), blk = pMat(0x161616, 0.7), met = MATS.chromeM || blk, wheels = [], legs = [];
  for (const z of [-0.52, 0.52]) { const w = new THREE.Group(); w.position.set(0, 0.33, z); const tr = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.017, 6, 24), blk); tr.rotation.y = PI / 2; w.add(tr); for (let k = 0; k < 6; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.64, 3), met); sp.rotation.x = k * PI / 6; w.add(sp); } g.add(w); wheels.push(w); }
  for (const [a, b, m] of [[[0, 0.3, -0.05], [0, 0.85, -0.18], fr], [[0, 0.85, -0.18], [0, 0.9, 0.36], fr], [[0, 0.3, -0.05], [0, 0.72, 0.42], fr], [[0, 0.3, -0.05], [0, 0.33, -0.52], fr], [[0, 0.85, -0.18], [0, 0.33, -0.52], fr], [[0, 0.72, 0.42], [0, 0.33, 0.52], met], [[0, 0.9, 0.36], [0, 1.0, 0.38], met], [[-0.24, 1.0, 0.38], [0.24, 1.0, 0.38], met]]) pLimb(g, a, b, 0.016, 0.016, m);
  pBlob(g, 0.07, 0.025, 0.13, blk, 0, 0.9, -0.2);
  const skins = [0xe8c0a0, 0xc89878, 0x8a5a3c, 0xf0d0b8, 0x6a4430], lk = { skin: pick(skins), coat: pick([0xa07850, 0x1f2a44, 0x3a3a3c, 0x5a1f28, 0x4a5038]), legs: pick([0x23262c, 0x3a4a66, 0x2c2c30]), hair: pick([0x2a1c14, 0x6a4a2a, 0x1a1a1a, 0x8a8a88]), scarf: pick([0xb03a2e, 0xe8d8b0, 0x2f5a7a, 0]), hairStyle: pick(['short', 'long', 'short']) };
  const rider = makePerson('ride', lk); rider.g.position.z = -0.18; g.add(rider.g); const Lm = pMat(lk.legs, 0.85), Sh = pMat(0x1a1614, 0.5);
  for (const sd of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(sd * 0.095, 0.93, -0.18); g.add(hip); const th = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.44, 8), Lm); th.position.y = -0.22; hip.add(th); const knee = new THREE.Group(); knee.position.y = -0.44; hip.add(knee); const sn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.44, 8), Lm); sn.position.y = -0.22; knee.add(sn); const ft = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), Sh); ft.scale.set(0.05, 0.04, 0.11); ft.position.set(0, -0.45, 0.05); knee.add(ft); legs.push({ hip, knee, ph: sd > 0 ? 0 : PI }); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData.noEnv = true; return { g, wheels, legs }; }
function placeBike(b) { const u = clamp(b.s / b.r.L, 0, 1), p = b.r.curve.getPointAt(u), t = b.r.curve.getTangentAt(u); b.x = p.x - t.z * 1.15; b.z = p.z + t.x * 1.15; b.tx = t.x; b.tz = t.z; b.g.position.set(b.x, 0, b.z); b.g.rotation.y = Math.atan2(t.x, t.z); }
function spawnBike(rid, s0, v0) { initRoutes(); const C = makeCyclist(); scene.add(C.g); const b = { g: C.g, r: ROUTES[rid], s: s0 || 0, v: v0 !== undefined ? v0 : 4, wheels: C.wheels, legs: C.legs, cr: 0, x: 0, z: 0, tx: 0, tz: 1 }; placeBike(b); BIKES.list.push(b); return b; }
function bikesUpdate(dt) { initRoutes();
  if (SCENV.QA) { if (!BIKES.qa) { BIKES.qa = true; const b = spawnBike('A', routeSAt(ROUTES.A, p => p.z < 2), 0); for (const L of b.legs) { L.hip.rotation.x = -0.9 + 0.38 * Math.sin(L.ph); L.knee.rotation.x = 1.0 + 0.4 * Math.sin(L.ph + 0.7); } } return; }
  BIKES.t -= dt; if (BIKES.t <= 0) { BIKES.t = rnd(50, 110); if (BIKES.list.length < 2) spawnBike(pick(['A', 'N', 'S', 'A'])); }
  for (const b of BIKES.list) { let tgt = 4.4; const wdx = WALK.x - b.x, wdz = WALK.z - b.z, fw = wdx * b.tx + wdz * b.tz, lat = Math.abs(wdx * b.tz - wdz * b.tx); if (fw > 0 && fw < 7 && lat < 1.2) tgt = Math.max(0, (fw - 2.2) * 1.2);
    if (fw > 0 && fw < 11 && lat < 2.2 && performance.now() - (b.rang || 0) > 7000 && SND.on && SND.ctx) { b.rang = performance.now(); bikeBell(SND.ctx.currentTime + 0.02, b.x, 1.1, b.z); }
    b.v += clamp(tgt - b.v, -4 * dt, 1.5 * dt); b.s += b.v * dt; placeBike(b); for (const w of b.wheels) w.rotation.x += b.v * dt / 0.33; b.cr += b.v * dt / 1.1; for (const L of b.legs) { const ph = b.cr + L.ph; L.hip.rotation.x = -0.9 + 0.38 * Math.sin(ph); L.knee.rotation.x = 1.0 + 0.4 * Math.sin(ph + 0.7); } }
  for (let i = BIKES.list.length - 1; i >= 0; i--) if (BIKES.list[i].s >= BIKES.list[i].r.L - 0.2) { scene.remove(BIKES.list[i].g); BIKES.list.splice(i, 1); } }
function makeSkitter() { const N = 36, im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.08, 0.08), MATS.leafFall, N); im.frustumCulled = false; scene.add(im); const L = []; for (let i = 0; i < N; i++) L.push({ x: rnd(-3, 3), z: rnd(-20, 16), vx: 0, vz: 0, r: rnd(TAU), sp: 0 }); PARIS.sk = { im, L, t: rnd(15, 30) }; }
function skitterUpdate(dt) { const S = PARIS.sk; if (!S) return; S.t -= dt;
  if (S.t <= 0 && !SCENV.QA) { S.t = rnd(22, 45); const w = SHU.uWind ? SHU.uWind.value : { x: 0.45, y: 0.89 }; for (const l of S.L) if (Math.hypot(l.x - camera.position.x, l.z - camera.position.z) < 18 && Math.random() < 0.75) { const k = rnd(2, 4.5); l.vx = w.x * k + rnd(-0.8, 0.8); l.vz = w.y * k + rnd(-0.8, 0.8); l.sp = rnd(4, 9); } if (SND.on && SND.ctx) sfxWhoosh(SND.ctx.currentTime); }
  for (let i = 0; i < S.L.length; i++) { const l = S.L[i], sp = Math.hypot(l.vx, l.vz); if (sp > 0.05) { l.x += l.vx * dt; l.z += l.vz * dt; l.vx *= 1 - 0.9 * dt; l.vz *= 1 - 0.9 * dt; l.r += l.sp * dt; if (!pOpen(l.x, l.z)) { l.vx *= -0.3; l.vz *= -0.3; l.x += l.vx * dt * 2; l.z += l.vz * dt * 2; } }
    const y = parisSurf(l.x, l.z) + 0.006 + (sp > 0.3 ? Math.abs(Math.sin(l.r * 1.7)) * 0.12 * Math.min(1, sp / 3) : 0); _pd.position.set(l.x, y, l.z); _pd.rotation.set(sp > 0.3 ? l.r : -PI / 2, l.r * 0.7, sp > 0.3 ? l.r * 0.5 : 0); _pd.scale.setScalar(1); _pd.updateMatrix(); S.im.setMatrixAt(i, _pd.matrix); } S.im.instanceMatrix.needsUpdate = true; }
function makeMist() { PARIS.mistK = { value: 0 }; const mm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: SHU.uTime, uM: PARIS.mistK }, vertexShader: 'varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform float uT; uniform float uM; varying vec3 vP;\n' + NOISE_P + 'void main(){ float n = vnP(vP.xz * 0.03 + vec2(uT * 0.01, 0.0)) * 0.6 + vnP(vP.xz * 0.09 - vec2(0.0, uT * 0.015)) * 0.4; gl_FragColor = vec4(vec3(0.86, 0.88, 0.9), smoothstep(0.25, 0.85, n) * uM * 0.45); }' });
  for (const y of [-4.3, -3.4, -2.2]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(150, 420).rotateX(-PI / 2), mm); p.position.set(-116, y, 10); p.renderOrder = 2; scene.add(p); } }
function lifeUpdate() { const t = SHU.uTime.value, vf = ENV.villageF || 0; if (PARIS.lightK) PARIS.lightK.value = vf;
  if (!PARIS.san) { PARIS.san = true; scene.traverse(o => { if (o.geometry && o.geometry.attributes) for (const k of Object.keys(o.geometry.attributes)) if (!o.geometry.attributes[k]) o.geometry.deleteAttribute(k); }); }
  if (PARIS.cat) { const C = PARIS.cat; C.body.scale.x = 1 + 0.025 * Math.sin(t * 1.5); C.head.rotation.z = 0.05 * Math.sin(t * 0.4); C.tail.rotation.z = 1.2 + (Math.sin(t * 0.13) > 0.85 ? 0.15 * Math.sin(t * 6) : 0); }
  for (const sl of SIL.list) { sl.m.rotation.y = Math.atan2(camera.position.x - sl.m.position.x, camera.position.z - sl.m.position.z); sl.m.material.opacity = 0.5 * sstep(0.25, 0.8, vf); if (sl.walk) sl.m.position.z = -11.1 + 0.9 * Math.sin(t * 0.22 + sl.ph); else sl.m.position.x = sl.x0 + 0.03 * Math.sin(t * 0.5 + sl.ph); }
  if (PARIS.mistK) { const h = ENV.hour, mk = sstep(5.5, 7.0, h) * (1 - sstep(9.6, 11.0, h)); PARIS.mistK.value = mk; if (SHU.uHazeDen) SHU.uHazeDen.value = Math.max(SHU.uHazeDen.value, 0.0011 + 0.006 * mk); }
  for (const n of ['interiorDim', 'interiorWarm', 'ceilPl']) if (MATS[n]) MATS[n].emissiveIntensity = 0.03 + (n === 'interiorDim' ? 0.4 : 0.22) * vf; }
// ---------- sound: rain on the awning, footsteps, gusts, wings, the crowd at the sparkle ----------
function sfxNoise() { if (!SFX.noise) { const c = SND.ctx, b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; SFX.noise = b; } return SFX.noise; }
function sfxLoop(type, freq, q) { const c = SND.ctx, s = c.createBufferSource(); s.buffer = sfxNoise(); s.loop = true; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 0.7; const g = c.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(SND.amb); s.start(); return { s, f, g }; }
function sfxTick(t0, f0, v, dest) { const c = SND.ctx, s = c.createBufferSource(); s.buffer = sfxNoise(); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = f0; f.Q.value = 2; const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v, t0 + 0.003); g.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.05); s.connect(f); f.connect(g); g.connect(dest || SND.amb); s.start(t0, Math.random() * 1.5); s.stop(t0 + 0.07); }
function sfxStep(t0) { const wet = (ENV.wet || 0) > 0.3; sfxTick(t0, 900 + Math.random() * 500, 0.11); sfxTick(t0 + 0.012, 2200 + Math.random() * 900, wet ? 0.06 : 0.03); }
function sfxWhoosh(t0) { try { const c = SND.ctx, s = c.createBufferSource(); s.buffer = sfxNoise(); s.loop = true; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(300, t0); f.frequency.linearRampToValueAtTime(1000, t0 + 1.2); f.frequency.linearRampToValueAtTime(300, t0 + 3); const g = c.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.12, t0 + 1.0); g.gain.linearRampToValueAtTime(0, t0 + 3); s.connect(f); f.connect(g); g.connect(SND.amb); s.start(t0); s.stop(t0 + 3.1); } catch (e) {} }
function pigeonFlap(x, z) { try { const c = SND.ctx, t = c.currentTime, pn = sndPanner(x, 0.5, z, 4); pn.connect(SND.amb); for (let k = 0; k < 9; k++) sfxTick(t + k * 0.075 + Math.random() * 0.02, 900 + Math.random() * 600, 0.25 * (1 - k / 10), pn); } catch (e) {} }
function parisSfx() { if (!SND.on || !SND.ctx) return; const t = SND.ctx.currentTime;
  if (!SFX.rain) { SFX.rain = sfxLoop('bandpass', 1900, 0.6); SFX.crowd = sfxLoop('lowpass', 520, 0.7); }
  const cx = camera.position.x, cz = camera.position.z, under = camera.position.y < 3.0 && ((cx > -5 && cx < -3.85 && cz > -16 && cz < -6.3) || (cz > -4.2 && cz < -3.05 && cx > -16 && cx < -7.1));
  SFX.rain.g.gain.setTargetAtTime((ENV.rain || 0) * (under ? 0.32 : 0), t, 0.4); if ((ENV.rain || 0) > 0.2 && under && Math.random() < 0.12) sfxTick(t + Math.random() * 0.05, 2600 + Math.random() * 1800, 0.06);
  SFX.crowd.g.gain.setTargetAtTime(PARIS.eifSpark && PARIS.eifSpark.value > 0 && cx < -24 ? 0.07 : 0, t, 1.2);
  const d = Math.hypot(WALK.x - SFX.lastX, WALK.z - SFX.lastZ); SFX.lastX = WALK.x; SFX.lastZ = WALK.z; if (d < 0.5 && !WALK.seat) { SFX.acc += d; if (SFX.acc > 0.72) { SFX.acc = 0; sfxStep(t); } } else SFX.acc = 0; }
// ---------- place definition ----------
function parisSpots() {
  return [
    { id: 'paris-terrace', name: 'The café terrace', cap: 'Café Marguerite: a burgundy awning, marble tables and woven chairs facing the street.', p: [1.2, -17.5], look: [-5, 2.6, -9.0] },
    { id: 'paris-table', name: 'Your table', cap: 'A café crème, a croissant and a little vase of flowers. Tap the menu card to read it.', p: [-3.25, -10.1], y: 1.62, look: [-3.9, 0.88, -9.4], walk: [-3.2, -10.2] },
    { id: 'paris-window', name: 'The café window', cap: 'Inside, globe lamps glow over the zinc bar and mirrored walls.', p: [-2.9, -13.6], look: [-8.5, 1.8, -12.5] },
    { id: 'paris-bookshop', name: 'The bookshop', cap: 'Librairie Colette: a low old building, a green frontage and a cart of second-hand books.', p: [1.2, -8.8], look: [5, 1.9, -9.0] },
    { id: 'paris-boulangerie', name: 'The boulangerie', cap: 'Croissants, tarts and baguettes behind the glass, and a bicycle with a baguette in its basket.', p: [1.6, -2.9], look: [5, 1.5, -2.9] },
    { id: 'paris-corner', name: 'The corner', cap: 'A Morris column of posters on the corner, and the florist across the way.', p: [-1.6, 6.8], look: [-3.75, 2.0, 2.75] },
    { id: 'paris-street', name: 'The curving street', cap: 'Rue des Libraires curves away between the shops, and there, above the rooftops, is the Eiffel Tower.', p: [-10.77, -2.4], get look() { return PARIS.eifPos ? [PARIS.eifPos[0], 110, PARIS.eifPos[1]] : [-30, 3.5, 9]; } },
    { id: 'paris-evening', name: 'Your seat for the evening', cap: 'Back at your table as Paris slowly turns to evening.', p: [-4.45, -9.4], y: 1.39, look: [5, 6.5, -9], walk: [-3.2, -10.2], seat: true, sunset: true }];
}
defineLoc({
  id: 'paris', name: 'Café Marguerite, Paris', short: 'A street corner in Saint-Germain-des-Prés', brand: 'Café Marguerite', title: 'Café Marguerite · Paris',
  blurb: 'A quiet Saint-Germain corner on an autumn afternoon, turning into evening.',
  lat: 48.854, lon: 2.333, tz: 2, bearing: 345, doy: 290, startHour: 15.0, weather: 'clear', exposure: 1.32,
  site: { x0: -48, z0: -42, x1: 48, z1: 62 }, nav: { x0: -41, z0: -41, nx: 268, nz: 412 }, plan: { x0: -41, z0: -41, x1: 26, z1: 62 },
  spotIds: ['paris-terrace', 'paris-table', 'paris-window', 'paris-bookshop', 'paris-boulangerie', 'paris-corner', 'paris-street', 'paris-evening'],
  surfaceY: parisSurf, walkable: (x, z) => pOpen(x, z),
  stages: [
    ['Unpacking the photo textures', 4, () => paTexLoad()],
    ['Cutting the limestone', 8, () => { genParisTex(); genParisTex2(); genPignon(); }],
    ['Painting the shopfronts', 7, () => { genPaint('paintBurg', 0x5e1726, 61, 0.25); genPaint('paintGreen', 0x1f3a2e, 62, 0.25); genPaint('paintCream', 0xece2c8, 63, 0.3); genPaint('paintBlue', 0x1f2f4a, 64, 0.3); genPaint('paintOx', 0x5a1f22, 65, 0.3); genPaint('paintBlack', 0x1c1c1c, 66, 0.3); genShutter('pdoorGreen', 0x2c4a3e, 71, 0.12); genShutter('pdoorRed', 0x5e1f24, 72, 0.12); genShutter('pdoorBlue', 0x1f2f4a, 73, 0.12); genShutter('pshutGrey', 0xc4c0b6, 74, 0.5); genShutter('pshutSage', 0x8c9c8c, 75, 0.5); }],
    ['Brewing the coffee', 4, () => { genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); makeParisMaterials(); makeParisMaterials2(); paPhotoMats(); }],
    ['Building the street', 12, () => buildParis()]],
  afterMerge: () => parisAfterMerge(), update: dt => { parisUpdate(dt); carsUpdate(dt); drinksUpdate(); skitterUpdate(dt); lifeUpdate(); if (PARIS.eifGlow) PARIS.eifGlow.lookAt(camera.position); if (PARIS.eifBeam) PARIS.eifBeam.rotation.y = SHU.uTime.value * 0.35; if (typeof sunLight !== 'undefined' && sunLight) { const lowS = 1 - clamp(((ENV.el || 0) - 1) / 14, 0, 1); sunLight.shadow.normalBias = 0.035 + 0.07 * lowS; sunLight.shadow.bias = -0.00035 - 0.0006 * lowS; } if (SHU.uGradeN) SHU.uGradeN.value = 1 - clamp(((ENV.el || 0) + 6) / 10, 0, 1); if (MATS.votive) { MATS.votive.emissiveIntensity = 0.25 + 2.4 * (ENV.villageF || 0); if (MATS.wax) MATS.wax.emissiveIntensity = 0.1 + 0.9 * (ENV.villageF || 0); } if (PARIS.eifGold) { PARIS.eifGold.value = clamp((ENV.villageF || 0) * 1.2, 0, 1); if (PARIS.eifBeamK) PARIS.eifBeamK.value = PARIS.eifGold.value * clamp((-2 - (ENV.el || 0)) / 5, 0, 1); PARIS.eifSpark.value = ((ENV.villageF || 0) > 0.6 && (ENV.hour % 1) < 5 / 60) ? 1 : 0; } if (PARIS.rainK) PARIS.rainK.value = ENV.rain || 0; if (MATS.tabac) MATS.tabac.emissiveIntensity = 0.3 + 1.6 * ENV.villageF; },
  spots: () => parisSpots(),
  seats: () => [{ id: 'terrace', label: 'Your table on the terrace', spot: 'paris-evening' }, { id: 'corner', label: 'The corner table, looking down the street', pose: () => ({ p: [-10.77, bFZ(-10.77) + 0.56], y: 1.39, look: PARIS.eifPos ? [PARIS.eifPos[0], 95, PARIS.eifPos[1]] : [-30, 4.5, 9], walk: [-11.8, bFZ(-11.8) + 1.55] }) }],
  start: () => { setMode('walk'); WALK.x = -2.2; WALK.z = -17.2; WALK.y = 0.14 + 1.6; WALK.yaw = Math.atan2(-2.7, -14.2); WALK.pitch = -0.02; WALK.seat = null; TOUR.i = 0; if (!SCENV.QA) { ENV.hour = 18.25; if (typeof setWeather === 'function') setWeather('partly'); const st = LOC.seats().find(q => q.id === 'corner'); if (st) sitAt(st.pose()); if (typeof uiTime === 'function') uiTime(); } }, morningHour: 8.6,
  walkHint: 'Tap the cobbles to walk. Drag to look. Thumb in the lower left to steer. Tap the menu on your table, the lamps or a bicycle bell.',
  groupNames: { string: 'Street lamps', lanterns: 'Table candles', barlamps: 'Café lights' }, sunsetLede: 'Pick a table, an hour and the weather, and stay as long as you like.',
  music: 'none', ambience: 'city', planImage: () => parisPlanImage(),
  soundInit: (c, loop) => citySoundInit(c, loop), soundUpdate: (t, p) => { citySoundUpdate(t, p); parisSfx(); }, soundTick: (t, p) => citySoundTick(t, p),
  action: act => { if (act === 'menu') { showMenuCard(); return true; } if (act === 'bell') { if (SND.on) bikeBell(SND.ctx.currentTime + 0.02, ...PARIS.bike); toast(SND.on ? 'Ring ring' : 'Turn sound on to hear the bell'); return true; } return false; },
  qaKeys: [['café terrace', [-3.6, -12]], ['junction', [0, 0]], ['bookshop', [3.8, -9]], ['boulangerie', [3.8, -3]], ['curving street', [-22, pzc(-22)]], ['boulevard', [0, -29]], ['cross street', [0, 22]], ['short street', [-34.5, 10]], ['corner by the column', [-4.6, 1.4]]],
  plights: [['cafe', 9, 3, 0.95], ['lampA', 12, 0, 1.6], ['lampB', 12, 0, 1.6], ['table', 3, 1, 0.15]],
  rainCover: () => [-5, -16, -3.9, -6.3, 2.95], murmurK: 2.7, murmurPos: () => [-4.6, 1.2, -11],
  clinkSpots: () => [[-4.15, 0.9, -13], [-4.15, 0.9, -7.6], [-11.1, 0.9, -3.25], [-8, 1.2, -10]],
  sunDim: t => 0.82 + 0.18 * sstep(0.35, 0.7, 0.5 + 0.35 * Math.sin(t * 0.05) + 0.15 * Math.sin(t * 0.13 + 1.7)),
  recenterYaw: -PI / 2, barAlways: true, lightsEl: 9, qaWalk: [-2.5, -12], sceneEnv: true, sceneEnvY: 4.5, shadowR: 18
});

