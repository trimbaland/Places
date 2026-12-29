// ===================== 22 PLACE: SILOM SOI 4, BANGKOK — FRIDAY NIGHT =====================
const BK = { imps: [], impWin: [], t: 0, fans: [], doorK: 0, doorT: 35, applT: 80, rainT: null, rainDone: false, mq: [], mqPh: 0, drips: null, bts: null, cars: null, neonM: [], glowTex: null };
const BK_THAI = '"Noto Sans Thai","Leelawadee UI","Thonburi","Sukhumvit Set",Tahoma,sans-serif', BK_SANS = '"Arial Black","Helvetica Neue",Impact,Arial,sans-serif';
function bkCv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function bkB(w, h, d, m, x, y, z, ry, opts) { SB.add(boxF(w, h, d), m, mtx(x, y, z, 0, ry || 0, 0), opts); }
function bkP(w, h, m, x, y, z, ry, rx) { SB.add(planeUV(w, h, [0, 0, 1, 1]), m, mtx(x, y, z, rx || 0, ry || 0, 0)); }
// ---------- neon, lightbox and marquee textures ----------
function bkNeonTex(lines, w, h, bg) { const [cv, g] = bkCv(w || 512, h || 128); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); } g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  for (const L of lines) { g.font = L.font; for (const [blur, a, c, lw] of [[30, 0.85, L.col, L.lw + 4], [12, 1, L.col, L.lw + 1], [2, 1, L.core || '#ffffff', Math.max(1.5, L.lw * 0.45)]]) { g.shadowColor = L.col; g.shadowBlur = blur; g.globalAlpha = a; g.strokeStyle = c; g.fillStyle = c; g.lineWidth = lw; if (L.fill) g.fillText(L.t, cv.width / 2, L.y); else g.strokeText(L.t, cv.width / 2, L.y); } }
  g.globalAlpha = 1; g.shadowBlur = 0; return canvasTex(cv); }
function bkBoxTex(lines, w, h, bg, edge) { const [cv, g] = bkCv(w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h); if (edge) { g.strokeStyle = edge; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; for (const L of lines) { g.font = L.font; g.fillStyle = L.col; g.fillText(L.t, w / 2, L.y); } return canvasTex(cv); }
function bkMarqueeTex(text, phase) { const W = 1024, H = 192, [cv, g] = bkCv(W, H), cw = W / 8, ch = H / 8, [mc, mg] = bkCv(cw, ch); g.fillStyle = '#0d1230'; g.fillRect(0, 0, W, H);
  mg.fillStyle = '#fff'; mg.font = 'bold ' + Math.round(ch * 0.78) + 'px ' + BK_SANS; mg.textAlign = 'center'; mg.textBaseline = 'middle'; mg.fillText(text, cw / 2, ch / 2 + 1); const d = mg.getImageData(0, 0, cw, ch).data;
  const bulb = (cx, cy, lit, r) => { const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, lit ? '#fffdf0' : '#b8a888'); gr.addColorStop(0.45, lit ? 'rgba(255,214,140,0.95)' : 'rgba(110,92,60,0.55)'); gr.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = gr; g.fillRect(cx - r, cy - r, 2 * r, 2 * r); };
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 110) bulb(x * 8 + 4, y * 8 + 4, (x + y) % 2 === phase, 6);
  for (let x = 10; x < W; x += 16) { bulb(x, 8, (x / 16 | 0) % 2 === phase, 6); bulb(x, H - 8, (x / 16 | 0) % 2 !== phase, 6); } return canvasTex(cv); }
function bkGlowTex() { const [cv, g] = bkCv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return canvasTex(cv, false); }
function bkPosterTex(kind) { const [cv, g] = bkCv(256, 384), R = Math.random; const cols = [['#2a0a3a', '#a01a7a'], ['#081a3a', '#1a6ab0'], ['#3a0a10', '#c0302a'], ['#0a2a2a', '#2a9a8a']][kind % 4], gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]); g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
  for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(255,235,200,' + (0.2 + R() * 0.6) + ')'; g.beginPath(); g.arc(R() * 256, R() * 260, R() * 2.2, 0, TAU); g.fill(); }
  g.textAlign = 'center'; g.fillStyle = '#ffd86a';
  if (kind % 4 === 0) { g.fillStyle = '#120612'; g.beginPath(); g.ellipse(128, 120, 64, 70, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(84, 300); g.quadraticCurveTo(128, 150, 172, 300); g.fill(); g.fillStyle = '#ffd86a'; g.beginPath(); g.ellipse(128, 128, 30, 38, 0, 0, TAU); g.fill(); g.fillStyle = '#120612'; g.beginPath(); g.ellipse(128, 132, 24, 32, 0, 0, TAU); g.fill();
    g.fillStyle = '#ffd86a'; g.font = 'bold 40px ' + BK_SANS; g.fillText('DRAG', 128, 318); g.font = 'bold 30px ' + BK_SANS; g.fillText('SHOW', 128, 350); g.font = '16px ' + BK_THAI; g.fillStyle = '#fff'; g.fillText('แดร็กโชว์ คืนนี้ 23:00', 128, 374); }
  else if (kind % 4 === 1) { g.font = 'bold 54px ' + BK_SANS; g.fillStyle = '#7af0ff'; g.fillText('POP', 128, 150); g.fillText('NIGHT', 128, 210); g.font = 'bold 24px ' + BK_SANS; g.fillStyle = '#fff'; g.fillText('EVERY FRIDAY', 128, 270); g.font = '18px ' + BK_THAI; g.fillText('ทุกคืนวันศุกร์', 128, 304); }
  else if (kind % 4 === 2) { g.font = 'bold 46px ' + BK_SANS; g.fillText('HAPPY', 128, 140); g.fillText('HOUR', 128, 192); g.font = 'bold 30px ' + BK_SANS; g.fillStyle = '#fff'; g.fillText('18:00 – 21:00', 128, 250); g.fillText('2 FOR 1', 128, 292); }
  else { g.font = 'bold 40px ' + BK_SANS; g.fillStyle = '#fff'; g.fillText('FOAM', 128, 150); g.fillText('PARTY', 128, 200); g.font = 'bold 26px ' + BK_SANS; g.fillStyle = '#ffd86a'; g.fillText('SATURDAY', 128, 256); g.font = '18px ' + BK_THAI; g.fillText('วันเสาร์', 128, 290); }
  return canvasTex(cv); }
function bkMenuTex() { const [cv, g] = bkCv(256, 384); g.fillStyle = '#141018'; g.fillRect(0, 0, 256, 384); g.strokeStyle = '#ffcc66'; g.lineWidth = 4; g.strokeRect(8, 8, 240, 368); g.textAlign = 'center'; g.fillStyle = '#ffcc66'; g.font = 'bold 30px ' + BK_SANS; g.fillText('DRINKS', 128, 48); g.font = '18px ' + BK_THAI; g.fillText('เครื่องดื่ม', 128, 74);
  g.textAlign = 'left'; g.font = '19px Arial,sans-serif'; [['Beer', '120'], ['Cocktails', '180'], ['Mojito', '200'], ['Mai Tai', '220'], ['Gin & tonic', '180'], ['Shots', '100'], ['Soft drinks', '60'], ['Water', '40']].forEach(([n, p], i) => { g.fillStyle = '#fff'; g.fillText(n, 24, 118 + i * 31); g.textAlign = 'right'; g.fillStyle = '#ffcc66'; g.fillText(p + ' ฿', 232, 118 + i * 31); g.textAlign = 'left'; }); return canvasTex(cv); }
// ---------- surface textures ----------
function genBkTex() {
  if (!BKT.ok) { { const W = 512, H = 512, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, n = pfbm(u, v, 6, 6, 4, 701), st = pfbm(u, v, 40, 2, 3, 702), pa = pfbm(u, v, 3, 3, 3, 703), sp = hashI(x, y, 704);
      let c = 0.8 + 0.08 * n - 0.22 * sstep(0.55, 0.8, st) * (0.4 + 0.6 * v) - 0.04 * sp; if (pa > 0.66) c *= 0.8; put(cl, i * 4, c, c * 0.985, c * 0.96); hf[i] = n * 0.5 + (pa > 0.66 ? 0.3 : 0); rf[i] = 0.88; }
    texSet('bkWallT', cl, hf, rf, W, H, 0.9); }
  { const W = 512, H = 512, cl = new Uint8Array(W * H * 4), hf = new Float32Array(W * H), rf = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = x / W, v = y / H, i = y * W + x, n = pfbm(u, v, 8, 8, 4, 711), ag = hashI(x, y, 712), cr = Math.abs(pfbm(u, v, 5, 5, 4, 713) - 0.5), pud = pfbm(u, v, 2, 2, 3, 714), pt = pfbm(u, v, 3, 3, 2, 715);
      let c = 0.5 + 0.12 * n + 0.08 * (ag - 0.5); if (cr < 0.012) c *= 0.55; if (pt > 0.7) c *= 0.82; const wet = sstep(0.6, 0.66, pud); c *= 1 - 0.35 * wet; put(cl, i * 4, c, c * 0.98, c * 0.95); hf[i] = n * 0.6 + ag * 0.2 - (cr < 0.012 ? 0.4 : 0); rf[i] = lerp(0.82 - 0.1 * n, 0.04, wet); }
    texSet('bkRoadT', cl, hf, rf, W, H, 1.1); } }
  { const [cv, g] = bkCv(256, 256); for (let x = 0; x < 256; x += 32) { g.fillStyle = (x / 32) % 2 ? '#e8dcc0' : '#1d2a4a'; g.fillRect(x, 0, 32, 256); } for (let i = 0; i < 2000; i++) { g.fillStyle = 'rgba(0,0,0,' + Math.random() * 0.06 + ')'; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2); } TEX.bkAwn = canvasTex(cv); TEX.bkAwn.wrapS = TEX.bkAwn.wrapT = THREE.RepeatWrapping; }
  { const [cv, g] = bkCv(128, 96); g.fillStyle = '#d8d8d2'; g.fillRect(0, 0, 128, 96); g.fillStyle = '#9a9a96'; g.fillRect(0, 88, 128, 8); g.strokeStyle = '#6a6a68'; g.lineWidth = 2; g.beginPath(); g.arc(80, 46, 30, 0, TAU); g.stroke(); for (let r = 6; r < 30; r += 6) { g.beginPath(); g.arc(80, 46, r, 0, TAU); g.stroke(); } for (let y = 14; y < 80; y += 7) { g.fillStyle = '#8a8a86'; g.fillRect(10, y, 30, 3); } TEX.bkAC = canvasTex(cv); }
  { const [cv, g] = bkCv(256, 256); g.fillStyle = '#7a7c7e'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 8) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, y + 6, 256, 2); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, y, 256, 2); }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(120,60,30,' + Math.random() * 0.3 + ')'; g.fillRect(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 20, 2 + Math.random() * 30); }
    g.strokeStyle = 'rgba(40,200,180,0.7)'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 9; i++) g.lineTo(40 + i * 20 + Math.random() * 10, 150 + Math.sin(i) * 30); g.stroke(); g.strokeStyle = 'rgba(230,60,140,0.7)'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 7; i++) g.lineTo(60 + i * 22, 190 + Math.cos(i * 1.3) * 22); g.stroke(); TEX.bkShutter = canvasTex(cv); TEX.bkShutter.wrapS = THREE.RepeatWrapping; }
  { const [cv, g] = bkCv(128, 128); g.clearRect(0, 0, 128, 128); g.strokeStyle = '#ffffff'; g.lineWidth = 5; for (let x = 6; x < 128; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } for (const y of [4, 64, 124]) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } TEX.bkGrille = canvasTex(cv); }
  { const [cv, g] = bkCv(256, 160), cols = ['#e40303', '#ff8c00', '#ffed00', '#008026', '#004dff', '#750787']; cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, i * 160 / 6, 256, 160 / 6 + 1); }); TEX.bkFlag = canvasTex(cv); }
  { const [cv, g] = bkCv(256, 256); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#3a1c06'); gr.addColorStop(1, '#5a2e0a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); g.fillStyle = '#efe4c8'; g.fillRect(0, 70, 256, 96); g.fillStyle = '#b01e22'; g.fillRect(0, 76, 256, 12); g.fillRect(0, 148, 256, 12);
    g.fillStyle = '#7a1218'; g.textAlign = 'center'; g.font = 'bold 26px ' + BK_SANS; g.fillText('SIAM LAGER', 128, 118); g.font = '16px ' + BK_THAI; g.fillStyle = '#3a2a12'; g.fillText('เบียร์ไทย', 128, 140);
    for (let i = 0; i < 520; i++) { const x = Math.random() * 256, y = Math.random() * 256, r = 0.8 + Math.random() * 2.4; g.fillStyle = 'rgba(255,255,255,' + (0.25 + Math.random() * 0.5) + ')'; g.beginPath(); g.ellipse(x, y, r * 0.8, r, 0, 0, TAU); g.fill(); } TEX.bkBeer = canvasTex(cv); }
  { const [cv, g] = bkCv(128, 128); g.fillStyle = '#4a8a1a'; g.beginPath(); g.arc(64, 64, 62, 0, TAU); g.fill(); g.fillStyle = '#e8f0b0'; g.beginPath(); g.arc(64, 64, 54, 0, TAU); g.fill(); g.fillStyle = '#b8d860'; for (let k = 0; k < 9; k++) { const a0 = k * TAU / 9 + 0.06, a1 = (k + 1) * TAU / 9 - 0.06; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 48, a0, a1); g.closePath(); g.fill(); } TEX.bkLime = canvasTex(cv); }
  { const [cv, g] = bkCv(128, 64); g.fillStyle = '#2a1a0a'; g.fillRect(0, 0, 128, 64); for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(255,' + (190 + Math.random() * 50 | 0) + ',120,' + (0.5 + Math.random() * 0.5) + ')'; g.beginPath(); g.arc(Math.random() * 128, Math.random() * 64, 1.5 + Math.random() * 2.5, 0, TAU); g.fill(); } TEX.bkShade = canvasTex(cv); }
  BK.glowTex = bkGlowTex();
}
// ---------- materials ----------
const BKR = { tex: { value: null }, mat: { value: new THREE.Matrix4() }, on: { value: 0 }, ok: false };
const BK_STREAK = `{ float bkPud = 1.0 - smoothstep(0.08, 0.45, roughnessFactor); vec3 Vd = normalize(vWPos - cameraPosition);
  if (uReflOn > 0.5) { vec4 rc = uReflMat * vec4(vWPos.x, 0.0, vWPos.z, 1.0); vec2 ruv = rc.xy / rc.w + normal.xy * 0.012 * (1.0 - 0.6 * bkPud); float sm = mix(0.05, 0.008, bkPud), jt = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5; vec3 rr = vec3(0.0); float ws = 0.0;
    for (int k = -5; k <= 5; k++) { float t = (float(k) + jt) / 5.0, w = exp(-t * t * 2.2); vec3 s = texture2D(uReflTex, ruv + vec2(jt * 0.003, t * sm)).rgb; rr += s * s * w; ws += w; }
    rr /= ws; float fr = 0.03 + 0.97 * pow(1.0 - abs(Vd.y), 5.0); totalEmissiveRadiance += rr * mix(0.55 * uRW, 0.75 + 0.5 * uRW, bkPud) * mix(0.4, 1.0, fr) * 1.3;
  } else {
  vec3 Rd = vec3(Vd.x, -Vd.y, Vd.z); vec3 acc = vec3(0.0);
  for (int i = 0; i < 14; i++) { vec3 L = uRLp[i] - vWPos; vec3 Ld = normalize(L); float az = 1.0 - dot(normalize(Rd.xz + vec2(1e-5)), normalize(Ld.xz + vec2(1e-5))); float el = Rd.y - Ld.y; acc += uRLc[i] * exp(-az * 1500.0) * exp(-el * el * 12.0) / (1.0 + 0.02 * length(L)); }
  acc *= smoothstep(1.5, 4.5, length(vWPos - cameraPosition)) * (0.55 + 0.45 * smoothstep(0.3, 0.7, fract(sin(dot(floor(vWPos.xz * 3.0), vec2(12.9898, 78.233))) * 43758.5453)));
  totalEmissiveRadiance += acc * uRW * (0.3 + 0.7 * bkPud); } }`;
function makeBkMaterials() {
  ['e8e2d4', 'd2cec6', 'e6d2b4', 'dcc8c4', 'c8ccc4'].forEach((h, i) => texMat('bkWall' + i, 'bkWallT', { tile: 3, color: parseInt(h, 16) }));
  BK.rl = { p: { value: Array.from({ length: 14 }, () => new THREE.Vector3(0, -100, 0)) }, c: { value: Array.from({ length: 14 }, () => new THREE.Vector3()) }, w: { value: 0.4 } };
  texMat('bkConc', 'bkRoadT', { tile: 4 }, { key: 'bkr', fragPars: 'uniform vec3 uRLp[14]; uniform vec3 uRLc[14]; uniform float uRW; uniform sampler2D uReflTex; uniform mat4 uReflMat; uniform float uReflOn;\n', afterEmissive: BK_STREAK, extraUniforms: { uRLp: BK.rl.p, uRLc: BK.rl.c, uRW: BK.rl.w, uReflTex: BKR.tex, uReflMat: BKR.mat, uReflOn: BKR.on } });
  stdMat('bkDark', { color: 0x16171a, metalness: 0.5, roughness: 0.45, tile: 1 }); stdMat('bkMetal', { color: 0x6a6c70, metalness: 0.55, roughness: 0.5, tile: 1 }); stdMat('bkRust', { color: 0x5a4a40, metalness: 0.4, roughness: 0.7, tile: 1 });
  stdMat('bkWin', { color: 0x10161c, metalness: 0.4, roughness: 0.12, tile: 1 }, { noWet: true }); stdMat('bkWinW', { color: 0x2a2418, emissive: col(0xffc890), emissiveIntensity: 0.8, roughness: 0.4, tile: 1 }, { noWet: true }); stdMat('bkWinC', { color: 0x1a2024, emissive: col(0xd8f0ff), emissiveIntensity: 0.7, roughness: 0.4, tile: 1 }, { noWet: true });
  stdMat('bkWood', { color: 0x3a2418, roughness: 0.42, tile: 1 }); stdMat('bkCounter', { color: 0x24140c, roughness: 0.18, metalness: 0.1, tile: 1 }, { noWet: true }); stdMat('bkChair', { color: 0x101114, metalness: 0.55, roughness: 0.38, tile: 1 });
  stdMat('bkMirror', { color: 0x9a9aa0, metalness: 1, roughness: 0.04, tile: 1 }, { noWet: true }); stdMat('bkCable', { color: 0x0b0b0d, roughness: 0.6, tile: 1 }, { noWet: true });
  stdMat('bkCream', { color: 0xf0ece4, roughness: 0.4, tile: 1 }, { noWet: true }); stdMat('bkPlastic', { color: 0xd8dade, roughness: 0.45, tile: 1 });
  stdMat('bkAwn', { map: TEX.bkAwn, roughness: 0.75, side: THREE.DoubleSide, tile: 1 }); stdMat('bkAC', { map: TEX.bkAC, roughness: 0.6, tile: 1 }); stdMat('bkShutter', { map: TEX.bkShutter, metalness: 0.4, roughness: 0.55, tile: 1 });
  stdMat('bkGrille', { map: TEX.bkGrille, alphaTest: 0.5, color: 0x2a2a2c, metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide, tile: 1 }, { noWet: true });
  stdMat('bkFlag', { map: TEX.bkFlag, side: THREE.DoubleSide, roughness: 0.8, tile: 1 }, { key: 'bkf', vertPars: 'uniform float uTimeX;\n', vertMain: 'transformed += objectNormal * sin(uTimeX * 2.6 + uv.x * 7.0 + position.y * 1.3) * 0.07 * uv.x;', extraUniforms: { uTimeX: SHU.uTime } });
  const sway = { key: 'bks', vertPars: 'uniform float uTimeX;\n', vertMain: 'float sw = max(0.0, 1.0 - abs(position.z) / 3.4); transformed.x += sin(uTimeX * 1.1 + position.x * 0.4) * 0.035 * sw; transformed.y += sin(uTimeX * 0.9 + position.x * 0.3) * 0.012 * sw;', extraUniforms: { uTimeX: SHU.uTime } };
  stdMat('bkWire', { color: 0x0b0b0d, roughness: 0.6, tile: 1 }, Object.assign({ noWet: true }, sway)); stdMat('bkBulb', { color: 0xfff0d0, emissive: col(0xffc878), emissiveIntensity: 2.4, tile: 1, cast: false }, Object.assign({ noWet: true }, sway, { key: 'bkb' }));
  stdMat('bkGlass', { color: 0xe8f2f4, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.05, envMapIntensity: 0.7, tile: 1, cast: false }, { noWet: true }); stdMat('bkIce', { color: 0xf4fbff, transparent: true, opacity: 0.45, roughness: 0.08, tile: 1, cast: false }, { noWet: true });
  stdMat('bkLiquid', { vertexColors: true, transparent: true, opacity: 0.96, roughness: 0.08, emissive: col(0x401004), emissiveIntensity: 0.6, tile: 1, cast: false }, { noWet: true }); stdMat('bkBeer', { map: TEX.bkBeer, roughness: 0.18, metalness: 0.15, tile: 1 }, { noWet: true });
  stdMat('bkLime', { map: TEX.bkLime, roughness: 0.5, tile: 1, cast: false }, { noWet: true }); stdMat('bkShade', { map: TEX.bkShade, emissive: col(0xffc070), emissiveMap: TEX.bkShade, emissiveIntensity: 1.6, side: THREE.DoubleSide, tile: 1, cast: false }, { noWet: true });
  ['8a4a12', '2a6a2a', 'cfe0ea', '2a4aa8', '9a1a22', 'c89a2a', '6a2a8a', '1a8a8a'].forEach((h, i) => stdMat('bkBot' + i, { color: parseInt(h, 16), transparent: true, opacity: 0.8, roughness: 0.06, metalness: 0.1, envMapIntensity: 1.6, tile: 1, cast: false }, { noWet: true }));
  stdMat('bkRedPaint', { color: 0x4a0c10, roughness: 0.6, tile: 1 }); stdMat('bkGold', { color: 0xd8a83a, metalness: 0.9, roughness: 0.3, tile: 1 }, { noWet: true });
  BK.mqM = stdMat('bkMarq', { color: 0x000000, emissive: col(0xffffff), emissiveMap: (BK.mq = [bkMarqueeTex('SAPPHIRE BAR', 0), bkMarqueeTex('SAPPHIRE BAR', 1)])[0], emissiveIntensity: 1.6, roughness: 0.6, tile: 1, cast: false }, { noWet: true });
  bkPhotoMats();
}
function bkNeonMat(name, tex, I, boxy) { const m = stdMat(name, boxy ? { color: 0x000000, emissive: col(0xffffff), emissiveMap: tex, emissiveIntensity: I || 1.8, roughness: 0.5, tile: 1, cast: false } : { color: 0x000000, map: tex, emissive: col(0xffffff), emissiveMap: tex, emissiveIntensity: I || 2.0, transparent: true, depthWrite: false, tile: 1, cast: false }, { noWet: true }); BK.neonM.push(m); return m; }
// every sign's halo goes into one mesh (they only add light, so their order doesn't matter): one draw call instead of thirty-four
function bkGlowMesh(x, y, z, ry, w, h, color, a) { (BK.glows = BK.glows || []).push([x, y, z, ry, w, h, color, a]); }
function bkGlowFlush() { const L = BK.glows || [], P = [], T = [], C = [], I = [], c = new THREE.Color(); BK.glows = []; if (!L.length) return;
  L.forEach(([x, y, z, ry, w, h, col, a], k) => { c.set(col); for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const d = (u - 0.5) * w; P.push(x + d * Math.cos(ry), y + (v - 0.5) * h, z - d * Math.sin(ry)); T.push(u, v); C.push(c.r, c.g, c.b, a); } I.push(4 * k, 4 * k + 1, 4 * k + 2, 4 * k, 4 * k + 2, 4 * k + 3); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: BK.glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.name = 'bkGlows'; m.renderOrder = 2; scene.add(m); }
// ---------- the lane and its shophouses ----------
function bkUnit(side, x0, x1, o) { (BK.units = BK.units || []).push([side, x0, x1, o]); const zf = side * 3.4, w = x1 - x0, xc = (x0 + x1) / 2, nf = o.floors || 3, H0 = 3.8, FH = 3.1, M = MATS['bkWall' + ((o.tint || 0) % (BK.wallN || 5))], d = 0.3, zw = zf + side * d / 2, ry = side < 0 ? 0 : PI, fz = zf - side * 0.02, h0 = Math.round(x0 * 7 + side * 13);
  const PM = MATS.bkTiles && o.ground !== 'open' && hashI(h0, 3, 51) < 0.5 ? MATS.bkTiles : M;
  if (o.ground === 'wall') bkB(w, H0, d, M, xc, H0 / 2, zw); else { bkB(0.35, H0, d, PM, x0 + 0.175, H0 / 2, zw); bkB(0.35, H0, d, PM, x1 - 0.175, H0 / 2, zw); bkB(w, 0.5, d, PM, xc, H0 - 0.25, zw); }
  if (o.ground === 'shutter') { SB.add(planeUV(w - 0.7, H0 - 0.5, [0, 0, (w - 0.7) / 2.5, 1]), MATS.bkShutter, mtx(xc, (H0 - 0.5) / 2, zf + side * 0.05, 0, ry, 0)); bkB(w - 0.6, 0.25, 0.3, MATS.bkMetal, xc, H0 - 0.62, zf); }
  if (o.ground === 'glow') { const g = o.glow || 0xff3aa8; bkB(w - 0.7, 3.3, 0.1, MATS.bkDark, xc, 1.65, zf + side * 3.0); bkB(w - 0.7, 0.1, 3.0, MATS.bkDark, xc, 3.3, zf + side * 1.5); bkB(w - 0.7, 0.02, 3.0, MATS.bkDark, xc, 0.01, zf + side * 1.5);
    if (!BK.intGrad) { const [cv, x] = bkCv(128, 128); for (let py = 0; py < 128; py++) for (let px = 0; px < 128; px++) { const v = py / 127, u = px / 127, lit = 0.18 + 0.82 * Math.exp(-Math.pow((v - 0.3) / 0.34, 2)), edge = 0.45 + 0.55 * Math.sin(Math.PI * u), n = 0.92 + 0.08 * hashI(px >> 2, py >> 2, 77), k = Math.round(255 * clamp(lit * edge * n, 0, 1)); x.fillStyle = `rgb(${k},${k},${k})`; x.fillRect(px, py, 1, 1); } BK.intGrad = canvasTex(cv); }
    const gm = stdMat('bkInt' + h0, { color: 0x111111, emissive: col(g), emissiveMap: BK.intGrad, emissiveIntensity: 0.85, roughness: 0.6, tile: 1, cast: false }, { noWet: true }); bkB(w - 0.9, 2.6, 0.05, gm, xc, 1.6, zf + side * 2.9);
    for (let q = 0; q < 3; q++) bkB(w - 1.2, 0.04, 0.3, MATS.bkDark, xc, 0.9 + q * 0.55, zf + side * 2.75); bkB(w - 1.0, 1.05, 0.5, MATS.bkCounter, xc, 0.52, zf + side * 1.8);
    pool(xc, zf - side * 1.2, 2.6, 0.55, o.ch === undefined ? 1 : o.ch); BK.imps.push([xc, zf + side * 2.55, w - 1.0, side, g]); }
  bkB(w, nf * FH, d, M, xc, H0 + nf * FH / 2, zw); for (let f = 1; f <= nf; f++) bkB(w, 0.12, 0.2, M, xc, H0 + (f - 1) * FH, zf - side * 0.08);
  bkB(w + 0.02, 0.9, d + 0.04, M, xc, H0 + nf * FH + 0.45, zw); const nw = Math.max(1, Math.round((w - 0.6) / 1.7));
  for (let f = 0; f < nf; f++) for (let i = 0; i < nw; i++) { const wx = x0 + 0.3 + (i + 0.5) * (w - 0.6) / nw, wy = H0 + f * FH + 1.55, r = hashI(h0 + i, f, 31), r2 = hashI(h0 + i, f, 32), wm = r < 0.28 ? MATS.bkWinW : r < 0.42 ? MATS.bkWinC : MATS.bkWin;
    SB.add(planeUV(1.05, 1.35, [0, 0, 1, 1]), wm, mtx(wx, wy, fz, 0, ry, 0)); for (const dy of [-0.7, 0.7]) bkB(1.2, 0.07, 0.1, MATS.bkMetal, wx, wy + dy, fz - side * 0.03); for (const dx of [-0.58, 0.58]) bkB(0.07, 1.4, 0.1, MATS.bkMetal, wx + dx, wy, fz - side * 0.03);
    if (r < 0.28 && hashI(h0 + i, f, 35) < 0.4) BK.impWin.push([wx, wy, zf - side * 0.03, side]);
    if (r2 < 0.45) SB.add(planeUV(1.15, 1.4, MATS.bkRail ? [0, 0, 1.0, 1] : [0, 0, 2, 2.4]), MATS.bkRail || MATS.bkGrille, mtx(wx, wy, zf - side * 0.12, 0, ry, 0)); bkB(1.3, 0.06, 0.22, M, wx, wy - 0.76, zf - side * 0.1);
    if (r2 > 0.62) { const ax = wx + (r2 > 0.8 ? 0.95 : -0.95); bkB(0.8, 0.55, 0.32, MATS.bkPlastic, ax, wy - 0.35, zf - side * 0.2); SB.add(planeUV(0.78, 0.5, [0, 0, 1, 1]), MATS.bkAC, mtx(ax, wy - 0.35, zf - side * 0.365, 0, ry, 0)); bkB(0.5, 0.04, 0.4, MATS.bkMetal, ax, wy - 0.64, zf - side * 0.2); } }
  if (o.balcony) { const by = H0 + FH * (o.balcony - 1) + 0.15; bkB(w - 0.4, 0.15, 1.0, M, xc, by, zf - side * 0.5); bkB(w - 0.4, 0.55, 0.05, M, xc, by + 0.077 + 0.275, zf - side * 0.935); bkB(w - 0.4, 0.05, 0.05, MATS.bkDark, xc, by + 1.0, zf - side * 0.98); if (MATS.bkRail) { SB.add(planeUV(w - 0.4, 0.95, [0, 0, (w - 0.4) / 0.77, 1]), MATS.bkRail, mtx(xc, by + 0.55, zf - side * 0.98, 0, ry, 0)); for (const ex of [x0 + 0.215, x1 - 0.215]) bkB(0.03, 0.95, 0.03, MATS.bkDark, ex, by + 0.55, zf - side * 0.98); }
    else for (let x = x0 + 0.3; x <= x1 - 0.3; x += 0.13) bkB(0.025, 0.95, 0.025, MATS.bkDark, x, by + 0.55, zf - side * 0.98);
    for (let x = x0 + 0.3; x <= x1 - 0.3; x += 0.8) bkB(0.25, 0.3, 0.25, MATS.bkRust, x + 0.2, by + 0.23, zf - side * 0.7, 0, { color: col(0x6a4a3a) }); }
  if (hashI(h0, 1, 33) < 0.6) { const tx = x0 + 0.8 + hashI(h0, 2, 34) * (w - 1.6); SB.add(cylG(0.55, 0.55, 1.3, 14), MATS.bkPlastic, mtx(tx, H0 + nf * FH + 1.6, zf + side * 1.5), { color: col(0x3a5a9a) }); }
  SB.add(cylG(0.06, 0.06, H0 + nf * FH, 8), MATS.bkPlastic, mtx(x1 - 0.12, (H0 + nf * FH) / 2, zf - side * 0.1), { color: col(0x9a9a92) });
  for (let q = 0; q < 4; q++) addRod(SB, MATS.bkCable, [x0, 4.05 + q * 0.06, zf - side * 0.18], [x1, 4.1 + q * 0.05 + Math.sin(x0 + q) * 0.05, zf - side * 0.18], 0.018, 5);
  if (o.ground !== 'wall') aoBlob(xc, zf + side * 0.6, w / 2, 0.6, 0.25); }
function bkProjSign(side, x, y, w, h, tex, I, glowCol) { const zf = side * 3.4, zc = zf - side * (0.35 + w / 2); if (glowCol) (BK.signL = BK.signL || []).push([x, y, zc, glowCol, w * h]); const m = bkNeonMat('bkPS' + Math.round(x * 10) + '_' + side + '_' + Math.round(y * 10), tex, I, true);
  bkB(0.16, h + 0.08, w + 0.08, MATS.bkDark, x, y, zc); for (const s of [-1, 1]) SB.add(planeUV(w, h, [0, 0, 1, 1]), m, mtx(x + s * 0.085, y, zc, 0, s * PI / 2, 0)); addRod(SB, MATS.bkDark, [x, y + h / 2 + 0.05, zf], [x, y + h / 2 + 0.05, zc + side * w / 2], 0.02, 6);
  if (glowCol) { bkGlowMesh(x - 0.12, y, zc, PI / 2, w * 2.4, h * 2.2, glowCol, 0.18); bkGlowMesh(x + 0.12, y, zc, -PI / 2, w * 2.4, h * 2.2, glowCol, 0.18); } }
function bkWallSign(side, x, y, w, h, tex, I, glowCol, boxy, zo) { if (glowCol) (BK.signL = BK.signL || []).push([x, y, (zo !== undefined ? zo : side * 3.4) - side * 0.4, glowCol, w * h]); const zf = zo !== undefined ? zo : side * 3.4, ry = side < 0 ? 0 : PI, m = bkNeonMat('bkWS' + Math.round(x * 10) + '_' + side + '_' + Math.round(y * 10), tex, I, boxy);
  if (boxy) bkB(w + 0.08, h + 0.08, 0.12, MATS.bkDark, x, y, zf - side * 0.06); SB.add(planeUV(w, h, [0, 0, 1, 1]), m, mtx(x, y, zf - side * (boxy ? 0.125 : 0.05), 0, ry, 0)); if (glowCol) bkGlowMesh(x, y, zf - side * 0.03, ry, w * 1.8, h * 2.6, glowCol, 0.32); }
function bkString(xa, xb, ya, yb, sag) { const pts = [], N = 16; for (let i = 0; i <= N; i++) { const t = i / N; pts.push(new THREE.Vector3(lerp(xa, xb, t), lerp(ya, yb, t) - sag * 4 * t * (1 - t), lerp(-3.35, 3.35, t))); }
  const c = new THREE.CatmullRomCurve3(pts); SB.add(new THREE.TubeGeometry(c, 24, 0.006, 3, false), MATS.bkWire, null); for (let i = 1; i < 15; i++) { const p = c.getPoint(i / 15); SB.add(ellG(0.045, 0.06, 0.045, 8, 6), MATS.bkBulb, mtx(p.x, p.y - 0.07, p.z)); if (Math.abs(p.x) < 14) halo(p.x, p.y - 0.07, p.z, 0.32, [1, 0.78, 0.48], 0); } }
function bkCableSpan(xa, xb, ya, yb, sag, r) { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector3(lerp(xa, xb, t), lerp(ya, yb, t) - sag * 4 * t * (1 - t), lerp(-3.3, 3.3, t))); } SB.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 14, r, 4, false), MATS.bkCable, null); }
function bkFlag(x, y, z, side, len) { addRod(SB, MATS.bkMetal, [x, y, z], [x, y + 0.35, z - side * 0.9], 0.015, 6); const g = new THREE.PlaneGeometry(len, len * 0.62, 10, 4); g.translate(len / 2, -len * 0.31, 0); SB.add(g, MATS.bkFlag, mtx(x, y + 0.35, z - side * 0.9, 0, side < 0 ? -PI / 2 : PI / 2, 0)); }
function buildBkLane() { bkDressInit();
  { const g = planeM(110, 6.8); g.rotateX(-PI / 2); SB.add(g, MATS.bkConc, mtx(25, 0, 0)); for (const s of [-1, 1]) { bkB(110, 0.04, 0.22, MATS.bkDark, 25, 0.005, s * 2.95); for (let x = -28; x < 80; x += 6.5) bkB(0.9, 0.02, 0.32, MATS.bkGrille, x + (s > 0 ? 3 : 0), 0.012, s * 2.95); } }
  for (let x = -6; x < 70; x += 13) bkB(0.7, 0.02, 0.7, MATS.bkRust, x + 2.5, 0.011, 0.4);
  // north side (main bar side), south side (opposite)
  const N = [[-30, -24, { ground: 'shutter', tint: 1 }], [-24, -18.5, { ground: 'glow', glow: 0xd8f0ff, ch: 2, tint: 4 }], [-18.5, -13, { ground: 'glow', glow: 0x5ad8a0, ch: 2, tint: 2, balcony: 2 }], [-13, -7.3, { ground: 'shutter', tint: 3 }],
    [-7.3, -0.2, { ground: 'open', tint: 0, balcony: 1, floors: 3 }], [-0.2, 4.2, { ground: 'shutter', tint: 2, floors: 3 }], [4.2, 8.6, { ground: 'glow', glow: 0x8a3aff, ch: 2, tint: 1, balcony: 2 }], [8.6, 13, { ground: 'glow', glow: 0xff4aa0, ch: 1, tint: 3 }]];
  const S = [[-30, -24.5, { ground: 'glow', glow: 0xffa040, ch: 0, tint: 2 }], [-24.5, -19, { ground: 'shutter', tint: 0 }], [-19, -13.5, { ground: 'glow', glow: 0xff3a6a, ch: 3, tint: 4, balcony: 2 }], [-13.5, -8, { ground: 'shutter', tint: 1 }], [-8, -2.6, { ground: 'glow', glow: 0x3a8aff, ch: 2, tint: 3 }],
    [-2.6, 3.2, { ground: 'open', tint: 4, floors: 3, balcony: 2 }], [3.2, 7.2, { ground: 'open', tint: 1, floors: 4 }], [7.2, 11.4, { ground: 'glow', glow: 0x60ff9a, ch: 2, tint: 0 }]];
  let x = 13, k = 0; while (x < 70) { const w = 4 + hashI(k, 5, 41) * 1.6, r = hashI(k, 6, 42); N.push([x, x + w, { ground: r < 0.55 ? 'glow' : 'shutter', glow: [0xff3aa8, 0x8a3aff, 0x3a8aff, 0xff3a3a, 0xffb050][k % 5], ch: [1, 2, 2, 3, 0][k % 5], tint: k, floors: 3 + (k % 2), balcony: k % 3 === 0 ? 2 : 0 }]); x += w; k++; }
  x = 11.4; k = 0; while (x < 70) { const w = 4 + hashI(k, 7, 43) * 1.6, r = hashI(k, 8, 44); S.push([x, x + w, { ground: r < 0.55 ? 'glow' : 'shutter', glow: [0x8a3aff, 0xff4aa0, 0xff3a3a, 0x3ad8ff, 0xffb050][k % 5], ch: [2, 1, 3, 2, 0][k % 5], tint: k + 2, floors: 3 + ((k + 1) % 2), balcony: k % 3 === 1 ? 2 : 0 }]); x += w; k++; }
  for (const [a, b, o] of N) bkUnit(-1, a, b, o); for (const [a, b, o] of S) bkUnit(1, a, b, o);
  bkB(0.3, 16, 8, MATS.bkWall2, -30.2, 8, 0); bkWallSign(1, -27.3, 2.6, 3.0, 0.9, bkBoxTex([{ t: 'MINI MART', font: 'bold 70px ' + BK_SANS, col: '#ffffff', y: 70 }, { t: 'มินิมาร์ท', font: '40px ' + BK_THAI, col: '#e8fff0', y: 140 }], 512, 180, ['#1a9a5a', '#0a6a3a']), 1.2, 0xc8ffe0, true);
  // overhead: string lights and cable spaghetti
  for (let xs = -12; xs < 62; xs += 4.6) bkString(xs, xs + 2.6, 5.7 + Math.sin(xs) * 0.2, 6.0 + Math.cos(xs) * 0.2, 0.7);
  for (let xs = -20; xs < 66; xs += 2.3) bkCableSpan(xs, xs + (hashI(xs * 10 | 0, 1, 45) - 0.5) * 3, 6.6 + hashI(xs * 10 | 0, 2, 46) * 1.6, 6.8 + hashI(xs * 10 | 0, 3, 47) * 1.6, 0.4 + hashI(xs * 10 | 0, 4, 48) * 0.6, 0.012 + hashI(xs * 10 | 0, 5, 49) * 0.014);
  { const px = 8.7, pz = -3.15; SB.add(cylG(0.13, 0.2, 10, 8), MATS.bkPlastic, mtx(px, 5, pz), { color: col(0x8a8a84) }); bkB(2.2, 0.12, 0.12, MATS.bkPlastic, px, 8.6, pz, 0, { color: col(0x7a7a74) }); SB.add(cylG(0.32, 0.32, 0.9, 12), MATS.bkPlastic, mtx(px + 0.45, 7.6, pz + 0.3), { color: col(0x5a6a6a) });
    for (let q = 0; q < 14; q++) { const tx = px + (hashI(q, 9, 50) - 0.5) * 40, ty = 6.5 + hashI(q, 10, 51) * 2, tz = (hashI(q, 11, 52) - 0.5) * 6.4, pts = [new THREE.Vector3(px, 8.4 + (q % 4) * 0.1, pz), new THREE.Vector3((px + tx) / 2, Math.min(ty, 8.2) - 0.6, (pz + tz) / 2), new THREE.Vector3(tx, ty, tz)]; SB.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.013, 4, false), MATS.bkCable, null); } }
  // flags along the lane
  bkFlag(-0.6, 4.0, -3.35, -1, 1.25); bkFlag(-5.8, 7.3, -3.35, -1, 1.1); bkFlag(2.8, 4.1, 3.35, 1, 1.2); bkFlag(14.2, 4.3, -3.35, -1, 1.1); bkFlag(22.5, 7.6, 3.35, 1, 1.0); bkFlag(31.6, 4.4, -3.35, -1, 1.0); bkFlag(44, 7.4, 3.35, 1, 1.0);
  // projecting signs down the soi
  const P = [[-1, 9.8, 5.2, 1.0, 2.2, bkBoxTex([{ t: 'MOON', font: 'bold 64px ' + BK_SANS, col: '#ffffff', y: 90 }, { t: 'BAR', font: 'bold 64px ' + BK_SANS, col: '#ffe9ff', y: 170 }, { t: 'บาร์', font: '50px ' + BK_THAI, col: '#ffffff', y: 250 }], 256, 300, ['#7a2ad8', '#3a0a8a'], '#d8a0ff'), 0x9a4aff],
    [1, 12.4, 5.0, 0.9, 2.0, bkBoxTex([{ t: 'STARS', font: 'bold 50px ' + BK_SANS, col: '#ffffff', y: 100 }, { t: '★', font: '90px Arial', col: '#fff6a0', y: 200 }], 256, 300, ['#ff3aa0', '#a01070'], '#ffd0ea'), 0xff4ab0],
    [-1, 15.6, 4.6, 1.2, 1.6, bkBoxTex([{ t: 'นวดแผนไทย', font: 'bold 44px ' + BK_THAI, col: '#ffffff', y: 80 }, { t: 'THAI MASSAGE', font: 'bold 34px ' + BK_SANS, col: '#fffbd0', y: 150 }], 300, 220, ['#1a8a4a', '#0a5a2a'], '#c8ffd0'), 0x5aff9a],
    [1, 19.5, 6.0, 1.0, 1.4, bkBoxTex([{ t: 'KARAOKE', font: 'bold 44px ' + BK_SANS, col: '#ffffff', y: 110 }], 256, 200, ['#2a4aff', '#0a1a8a'], '#a0c0ff'), 0x4a7aff],
    [-1, 23.4, 5.4, 1.1, 1.8, bkBoxTex([{ t: 'ยินดี', font: 'bold 56px ' + BK_THAI, col: '#3a1a00', y: 80 }, { t: 'ต้อนรับ', font: 'bold 56px ' + BK_THAI, col: '#3a1a00', y: 160 }, { t: 'WELCOME', font: 'bold 34px ' + BK_SANS, col: '#3a1a00', y: 240 }], 256, 300, ['#ffe24a', '#f0a010'], '#fff8c0'), 0xffd040],
    [1, 27.0, 4.8, 0.9, 1.6, bkBoxTex([{ t: 'COCKTAILS', font: 'bold 34px ' + BK_SANS, col: '#ffffff', y: 100 }, { t: 'ค็อกเทล', font: '44px ' + BK_THAI, col: '#ffffff', y: 180 }], 256, 260, ['#ff2a6a', '#8a0a3a'], '#ffb0c8'), 0xff3a7a],
    [-1, 31.0, 6.2, 1.0, 1.5, bkBoxTex([{ t: 'SOI 4', font: 'bold 64px ' + BK_SANS, col: '#ffffff', y: 100 }, { t: 'สีลม ซอย 4', font: '36px ' + BK_THAI, col: '#ffffff', y: 180 }], 256, 240, ['#ff8a1a', '#c04a00'], '#ffd0a0'), 0xff9a3a],
    [1, 35.5, 5.5, 1.0, 1.6, bkBoxTex([{ t: 'HAPPY', font: 'bold 48px ' + BK_SANS, col: '#ffffff', y: 90 }, { t: 'HOUR', font: 'bold 48px ' + BK_SANS, col: '#ffffff', y: 160 }], 256, 240, ['#1ad8d8', '#0a7a8a'], '#b0ffff'), 0x3affff],
    [-1, 40.5, 5.0, 1.0, 1.4, bkBoxTex([{ t: 'DISCO', font: 'bold 50px ' + BK_SANS, col: '#ffffff', y: 110 }], 256, 200, ['#c03aff', '#5a0a9a'], '#e8b0ff'), 0xb04aff],
    [1, 46.0, 6.3, 1.0, 1.4, bkBoxTex([{ t: 'บาร์', font: 'bold 70px ' + BK_THAI, col: '#ffffff', y: 100 }], 256, 200, ['#ff3a3a', '#8a0a0a'], '#ffb0b0'), 0xff3a3a],
    [-1, 52.0, 5.6, 1.0, 1.4, bkBoxTex([{ t: 'PARADISE', font: 'bold 40px ' + BK_SANS, col: '#ffffff', y: 110 }], 256, 200, ['#ff4ab0', '#9a1060'], '#ffc0e0'), 0xff4ab0],
    [1, 58.0, 5.2, 1.0, 1.4, bkBoxTex([{ t: 'OPEN', font: 'bold 64px ' + BK_SANS, col: '#ffffff', y: 110 }], 256, 200, ['#3a6aff', '#0a2a9a'], '#c0d0ff'), 0x4a7aff]];
  for (const [s, x, y, w, h, tex, gc] of P) bkProjSign(s, x, y, w, h, tex, 1.5, gc);
  BK.streak = [[-3.6, 4.4, -3.2, 0.5, 0.65, 1.0], [0.4, 4.4, 3.2, 1.0, 0.25, 0.75], [5.2, 3.6, 3.2, 1.0, 0.1, 0.12], [9.8, 5.2, -2.6, 0.6, 0.25, 1.0], [12.4, 5.0, 2.5, 1.0, 0.25, 0.65], [15.6, 4.6, -2.4, 0.3, 1.0, 0.55], [19.5, 6.0, 2.6, 0.3, 0.45, 1.0], [23.4, 5.4, -2.5, 1.0, 0.8, 0.25], [27, 4.8, 2.5, 1.0, 0.2, 0.45], [31, 6.2, -2.6, 1.0, 0.55, 0.2], [35.5, 5.5, 2.6, 0.2, 1.0, 1.0], [-1.8, 0.92, -2.35, 1.0, 0.7, 0.35], [2.0, 5.8, 0, 1.0, 0.72, 0.42], [-6.0, 5.8, 0.4, 1.0, 0.72, 0.42]];
  BK.streak.forEach(([x, y, z, r, g, b], i) => { BK.rl.p.value[i].set(x, y, z); BK.rl.c.value[i].set(r, g, b).multiplyScalar(i === 11 ? 0.5 : 1.0); });
  for (let x = -10; x < 66; x += 4.6) pool(x + 1.3, 0, 2.6, 0.35, 0);
  bkDressBuild(); bkPhotoSignBuild();
}
// ---------- the main bar, the bar opposite and the club ----------
function bkBottle(x, y, z, mat, h) { SB.add(latheG([[0, 0], [0.038, 0], [0.04, 0.02], [0.04, h * 0.62], [0.016, h * 0.8], [0.013, h], [0.016, h + 0.01], [0, h + 0.01]], 10), mat, mtx(x, y, z)); }
function buildBkBars() { const B = MATS.bkDark;
  // main bar interior (north, x -7.3..-0.2)
  bkB(6.7, 3.3, 0.1, MATS.bkWall1, -3.75, 1.65, -6.6); bkB(6.7, 0.1, 3.2, MATS.bkDark, -3.75, 3.32, -5.0); for (const x of [-7.15, -0.35]) bkB(0.1, 3.3, 3.2, MATS.bkWall0, x, 1.65, -5.0);
  { const g = planeM(6.7, 3.2); g.rotateX(-PI / 2); SB.add(g, MATS.bkFloorT || MATS.bkCounter, mtx(-3.75, 0.012, -5.0)); }
  bkB(4.6, 1.4, 0.05, stdMat('bkBackLit', { color: 0x1a0e04, emissive: col(0xff8a30), emissiveIntensity: 0.26, roughness: 0.5, tile: 1 }, { noWet: true }), -4.2, 1.9, -6.53); for (let r = 0; r < 3; r++) { bkB(4.6, 0.035, 0.26, MATS.bkCounter, -4.2, 1.3 + r * 0.42, -6.42); bkB(4.6, 0.02, 0.02, stdMat('bkLed', { color: 0x000000, emissive: col(0x3a6aff), emissiveIntensity: 2, tile: 1, cast: false }, { noWet: true }), -4.2, 1.29 + r * 0.42, -6.3);
    for (let i = 0; i < 18; i++) bkBottle(-6.35 + i * 0.25 + (r % 2) * 0.1, 1.32 + r * 0.42, -6.42, MATS['bkBot' + ((i * 3 + r) % 8)], 0.26 + ((i + r) % 3) * 0.04); }
  bkB(5.2, 1.06, 0.55, MATS.bkCounter, -4.1, 0.53, -5.25); bkB(5.24, 0.05, 0.66, MATS.bkCounter, -4.1, 1.085, -5.22); bkB(5.2, 0.03, 0.03, MATS.bkLed, -4.1, 1.05, -4.93); bkB(5.2, 0.04, 0.04, MATS.bkGold, -4.1, 0.25, -4.92);
  for (let i = 0; i < 3; i++) { const tx = -4.6 + i * 0.22; SB.add(cylG(0.03, 0.03, 0.42, 10), MATS.bkMirror, mtx(tx, 1.32, -5.3)); bkB(0.035, 0.16, 0.035, MATS['bkBot' + (i + 3)], tx, 1.6, -5.28); }
  for (let i = 0; i < 4; i++) for (let j = 0; j <= i; j++) SB.add(latheG([[0, 0], [0.034, 0], [0.038, 0.11], [0.035, 0.11], [0.031, 0.006], [0, 0.006]], 10), MATS.bkGlass, mtx(-2.3 + j * 0.08 - i * 0.04, 1.11 + (3 - i) * 0.112, -5.32));
  for (let i = 0; i < 4; i++) { const sx = -5.8 + i * 1.15; SB.add(cylG(0.18, 0.18, 0.05, 14), MATS.bkCounter, mtx(sx, 0.76, -4.72)); SB.add(cylG(0.025, 0.025, 0.74, 8), MATS.bkChair, mtx(sx, 0.38, -4.72)); SB.add(cylG(0.18, 0.2, 0.02, 14), MATS.bkChair, mtx(sx, 0.01, -4.72)); }
  bkWallSign(-1, -1.5, 2.25, 0.8, 0.62, bkNeonTex([{ t: '♥', font: 'bold 150px Arial', col: '#ff3aa8', core: '#ffd6ee', lw: 4, y: 100 }], 256, 200), 2.2, 0xff4ab0, false, -6.55); bkWallSign(-1, -4.2, 2.85, 1.6, 0.42, bkNeonTex([{ t: 'COCKTAILS', font: 'bold 64px ' + BK_SANS, col: '#3af0ff', core: '#e0ffff', lw: 3, y: 64 }], 512, 128), 2.0, 0x3af0ff, false, -6.55);
  for (const [p, x] of [[0, -6.4], [1, -5.6]]) { SB.add(planeUV(0.52, 0.76, [0, 0, 1, 1]), stdMat('bkPost' + p, { map: bkPosterTex(p), roughness: 0.5, tile: 1 }, { noWet: true }), mtx(-7.08, 2.0, -4.0 - p * 0.95, 0, PI / 2, 0)); }
  SB.add(planeUV(0.62, 0.92, [0, 0, 1, 1]), stdMat('bkMenu', { map: bkMenuTex(), emissive: col(0xffffff), emissiveMap: bkMenuTex(), emissiveIntensity: 0.35, roughness: 0.5, tile: 1 }, { noWet: true }), mtx(-0.28, 1.65, -3.02, 0, 0, 0));
  for (const x of [-6.2, -4.2, -2.2]) { SB.add(cylG(0.09, 0.09, 0.04, 12), MATS.bkCream, mtx(x, 3.25, -5.0)); halo(x, 3.2, -5.0, 0.5, [1, 0.78, 0.5], 3); } pool(-3.8, -4.6, 2.8, 0.55, 3); pool(-3.6, -2.4, 3.2, 0.4, 2);
  // striped awning, marquee and vertical sign
  { const g = new THREE.PlaneGeometry(7.1, 2.1, 1, 1); g.rotateX(-PI / 2 + 0.4); SB.add(g, MATS.bkAwn, mtx(-3.75, 3.18, -2.42)); for (let x = -7.2; x < -0.3; x += 0.36) { const v = new THREE.CircleGeometry(0.18, 10, PI, PI); SB.add(v, MATS.bkAwn, mtx(x + 0.18, 2.76, -1.44)); } bkB(7.1, 0.18, 0.02, MATS.bkAwn, -3.75, 2.86, -1.44); }
  bkB(4.5, 1.0, 0.18, MATS.bkDark, -3.75, 4.35, -3.32); SB.add(planeUV(4.3, 0.82, [0, 0, 1, 1]), BK.mqM, mtx(-3.75, 4.35, -3.22)); bkGlowMesh(-3.75, 4.35, -3.25, 0, 7, 2.4, 0xffd090, 0.3);
  bkProjSign(-1, -0.15, 5.6, 0.8, 2.4, bkNeonTex([{ t: 'SAPPHIRE', font: 'bold 58px ' + BK_SANS, col: '#4a7aff', core: '#e0e8ff', lw: 3, y: 90 }, { t: 'บาร์', font: 'bold 120px ' + BK_THAI, col: '#3af0ff', core: '#e0ffff', lw: 3, y: 250 }], 300, 360, '#070818'), 1.9, 0x4a7aff);
  // spirit house in front of the shuttered shophouse
  { const sx = 1.6, sz = -3.0; bkB(0.28, 1.25, 0.28, MATS.bkCream, sx, 0.62, sz); bkB(0.7, 0.06, 0.6, MATS.bkCream, sx, 1.27, sz); bkB(0.5, 0.42, 0.4, MATS.bkGold, sx, 1.52, sz, 0, { color: col(0xd8b04a) });
    for (const s of [-1, 1]) { const r = new THREE.BoxGeometry(0.64, 0.04, 0.34); r.rotateX(s * 0.7); SB.add(r, MATS.bkRedPaint, mtx(sx, 1.85, sz + s * 0.12)); } SB.add(new THREE.ConeGeometry(0.05, 0.3, 6), MATS.bkGold, mtx(sx, 2.08, sz));
    for (let i = 0; i < 4; i++) { SB.add(cylG(0.014, 0.016, 0.1, 8), MATS.bkBot4, mtx(sx - 0.24 + i * 0.07, 1.35, sz + 0.2)); addRod(SB, MATS.bkCream, [sx - 0.24 + i * 0.07, 1.39, sz + 0.2], [sx - 0.23 + i * 0.07, 1.47, sz + 0.21], 0.003, 4); }
    for (let i = 0; i < 12; i++) SB.add(ellG(0.03, 0.03, 0.03, 6, 4), MATS.plainVC, mtx(sx - 0.3 + i * 0.055, 1.32 + Math.sin(i * 0.5) * 0.04, sz - 0.24), { color: col(0xff9a1a) }); halo(sx, 1.6, sz + 0.25, 0.4, [1, 0.8, 0.45], 0); }
  // PRISM, the pink and purple bar opposite (south, x -2.6..3.2)
  { const zb = 6.4; bkB(5.8, 3.3, 0.1, stdMat('bkPinkWall', { color: 0x1a0618, emissive: col(0xd02a9a), emissiveIntensity: 0.1, roughness: 0.6, tile: 1 }, { noWet: true }), 0.3, 1.65, zb); bkB(5.8, 0.1, 3.0, MATS.bkDark, 0.3, 3.32, 4.9); for (const x of [-2.45, 3.05]) bkB(0.1, 3.3, 3.0, MATS.bkDark, x, 1.65, 4.9);
    { const g = planeM(5.8, 3.0); g.rotateX(-PI / 2); SB.add(g, MATS.bkFloorT || MATS.bkCounter, mtx(0.3, 0.012, 4.9)); }
    const fr = (() => { const [cv, g] = bkCv(256, 320); for (const [b, a, c, lw] of [[18, 0.9, '#c03aff', 7], [6, 1, '#c03aff', 4], [1, 1, '#f4dcff', 2]]) { g.shadowColor = '#c03aff'; g.shadowBlur = b; g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = lw; g.strokeRect(14, 14, 228, 292); } return canvasTex(cv); })();
    for (const x of [-1.4, 0.3, 2.0]) { bkB(1.2, 1.5, 0.04, MATS.bkMirror, x, 1.95, 6.32); bkWallSign(1, x, 1.95, 1.34, 1.66, fr, 1.6, null, false, 6.29); }
    bkB(5.0, 1.05, 0.5, MATS.bkCounter, 0.3, 0.52, 5.65); bkB(5.0, 0.03, 0.03, stdMat('bkLedP', { color: 0x000000, emissive: col(0xd03aff), emissiveIntensity: 2.2, tile: 1, cast: false }, { noWet: true }), 0.3, 1.04, 5.39);
    SB.add(planeUV(0.5, 0.74, [0, 0, 1, 1]), stdMat('bkPost2', { map: bkPosterTex(0), roughness: 0.5, tile: 1 }, { noWet: true }), mtx(-2.38, 1.9, 4.6, 0, PI / 2, 0)); SB.add(planeUV(0.5, 0.74, [0, 0, 1, 1]), MATS.bkPost1 || MATS.bkPost0, mtx(2.98, 1.9, 4.6, 0, -PI / 2, 0));
    SB.add(new THREE.IcosahedronGeometry(0.22, 1), MATS.bkMirror, mtx(0.3, 2.9, 4.6)); addRod(SB, MATS.bkDark, [0.3, 3.27, 4.6], [0.3, 3.12, 4.6], 0.008, 4);
    bkWallSign(1, 0.3, 4.35, 3.4, 0.95, bkNeonTex([{ t: 'PRISM', font: 'bold 150px ' + BK_SANS, col: '#ff3ab0', core: '#ffe6f6', lw: 6, y: 120 }], 1024, 256), 2.4, 0xff4ab0);
    { const [cv, g] = bkCv(1024, 64), cols = ['#ff2a2a', '#ff9a1a', '#ffe81a', '#2ad84a', '#2a7aff', '#a03aff']; cols.forEach((c, i) => { g.shadowColor = c; g.shadowBlur = 16; g.fillStyle = c; g.fillRect(40 + i * 160, 26, 140, 12); }); bkWallSign(1, 0.3, 3.82, 3.6, 0.22, canvasTex(cv), 2.2); }
    bkWallSign(1, 0.3, 2.95, 1.1, 0.34, bkNeonTex([{ t: 'ปริซึม', font: 'bold 80px ' + BK_THAI, col: '#c03aff', core: '#f6e0ff', lw: 3, y: 64 }], 512, 128), 2.0, 0xb04aff, false, 6.28);
    pool(0.3, 3.0, 3.0, 0.75, 1); pool(0.3, 5.0, 2.6, 0.6, 1); halo(0.3, 3.0, 4.6, 0.6, [1, 0.4, 0.8], 1); }
  // RED ROOM, the club next door (south, x 3.2..7.2)
  { bkB(3.7, 3.3, 0.12, stdMat('bkClubWall', { color: 0x3a0a0e, roughness: 0.55, tile: 1 }), 5.2, 1.65, 3.46); const dm = stdMat('bkDoorGlow', { color: 0x200404, emissive: col(0xff1a1a), emissiveIntensity: 0.9, roughness: 0.6, tile: 1, cast: false }, { noWet: true }); BK.doorM = dm;
    bkB(1.3, 2.4, 0.05, dm, 5.0, 1.2, 4.6); for (let i = 0; i < 9; i++) bkB(0.13, 2.3, 0.01, stdMat('bkStrip', { color: 0x8a1018, transparent: true, opacity: 0.55, roughness: 0.3, tile: 1, cast: false }, { noWet: true }), 4.43 + i * 0.145, 1.2, 3.5);
    bkB(1.5, 0.1, 1.2, MATS.bkDark, 5.0, 2.45, 4.0); for (const x of [4.3, 5.7]) bkB(0.1, 2.45, 1.2, MATS.bkDark, x, 1.22, 4.0);
    bkWallSign(1, 5.2, 3.15, 2.6, 0.7, bkNeonTex([{ t: 'RED ROOM', font: 'bold 110px ' + BK_SANS, col: '#ff1a2a', core: '#ffd0d0', lw: 5, y: 128 }], 1024, 256), 2.4, 0xff2020);
    bkWallSign(1, 6.6, 1.85, 0.8, 0.9, bkBoxTex([{ t: 'COCKTAILS', font: 'bold 30px ' + BK_SANS, col: '#ffffff', y: 60 }, { t: 'SHOTS', font: 'bold 38px ' + BK_SANS, col: '#ffe0e0', y: 115 }, { t: 'ค็อกเทล', font: '30px ' + BK_THAI, col: '#ffffff', y: 175 }], 220, 240, ['#c01a2a', '#600a10'], '#ffb0b0'), 1.3, 0xff2a2a, true);
    bkB(2.0, 0.05, 0.28, MATS.bkCounter, 3.9, 1.05, 3.27); for (const x of [3.4, 4.1]) { SB.add(cylG(0.17, 0.17, 0.04, 12), MATS.bkCounter, mtx(x, 0.74, 2.85)); SB.add(cylG(0.02, 0.02, 0.72, 8), MATS.bkChair, mtx(x, 0.37, 2.85)); }
    pool(5.1, 2.6, 2.4, 0.8, 3); halo(5.0, 2.2, 3.6, 0.7, [1, 0.15, 0.15], 3); }
  PL.bkBlue = [-3.7, 4.2, -2.4]; PL.bkPink = [0.3, 3.0, 2.4]; PL.bkRed = [5.1, 2.4, 2.6]; PL.bkWarm = [-1.75, 1.3, -2.15];
  cover(-7.3, -3.4, -0.2, -1.45, () => 2.8, 0.4);
}
// ---------- terrace furniture and the main table ----------
function bkTable(x, z, dressed) { SB.add(cylG(0.33, 0.33, 0.035, 22), MATS.bkWood, mtx(x, 0.73, z)); SB.add(cylG(0.035, 0.035, 0.7, 8), MATS.bkChair, mtx(x, 0.36, z)); SB.add(cylG(0.22, 0.24, 0.02, 16), MATS.bkChair, mtx(x, 0.01, z)); colRect(x, z, 0.33, 0.33, 0, 'table');
  if (dressed) { SB.add(latheG([[0, 0], [0.032, 0], [0.034, 0.12], [0.031, 0.12], [0.029, 0.005], [0, 0.005]], 12), MATS.bkGlass, mtx(x + 0.1, 0.748, z - 0.08)); bkBottle(x - 0.08, 0.748, z + 0.06, MATS.bkBot0, 0.22); } }
function bkChair(x, z, ry, noCol) { const c = Math.cos(ry), s = Math.sin(ry), P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  SB.add(cylG(0.2, 0.2, 0.03, 16), MATS.bkChair, mtx(x, 0.46, z)); for (const [dx, dz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) { const [px, pz] = P(dx, dz); addRod(SB, MATS.bkChair, [px, 0.0, pz], [px * 0.9 + x * 0.1, 0.45, pz * 0.9 + z * 0.1], 0.012, 5); }
  const [bx, bz] = P(-0.19, 0); for (const dz of [-0.14, 0.14]) { const [px, pz] = P(-0.18, dz); addRod(SB, MATS.bkChair, [px, 0.46, pz], [px - 0.02 * c, 0.86, pz + 0.02 * s], 0.011, 5); }
  SB.add(new THREE.TorusGeometry(0.15, 0.011, 5, 16, PI), MATS.bkChair, mtx(bx, 0.82, bz, 0, ry + PI / 2, 0)); if (!noCol) colRect(x, z, 0.2, 0.2, 0, 'chair'); }
function buildBkTables() {
  for (const [x, z, d] of [[-4.6, -2.2, true], [-6.2, -2.35, false], [-0.4, -2.0, true]]) { bkTable(x, z, d); bkChair(x - 0.55, z, 0); bkChair(x + 0.55, z, PI); }
  bkTable(-2.0, -2.15, false); bkChair(-2.58, -2.15, 0, true);
  for (const [x, z] of [[-1.6, 2.95], [0.4, 3.0], [2.3, 2.95]]) { bkTable(x, z, x !== 0.4); for (const dx of [-0.5, 0.5]) { SB.add(cylG(0.16, 0.16, 0.04, 12), MATS.bkChair, mtx(x + dx, 0.47, z + 0.22)); SB.add(cylG(0.018, 0.018, 0.45, 6), MATS.bkChair, mtx(x + dx, 0.235, z + 0.22)); } }
  // the main table: cold beer, a layered cocktail, peanuts, menu, napkin and a lamp
  const tx = -2.0, tz = -2.15, ty = 0.748;
  SB.add(latheG([[0, 0], [0.033, 0], [0.034, 0.012], [0.034, 0.15], [0.03, 0.17], [0.014, 0.205], [0.012, 0.235], [0.014, 0.24], [0, 0.24]], 16), MATS.bkBeer, mtx(tx - 0.03, ty, tz - 0.08)); SB.add(cylG(0.0145, 0.0145, 0.012, 12), MATS.bkGold, mtx(tx - 0.03, ty + 0.244, tz - 0.08));
  SB.add(latheG([[0, 0], [0.036, 0], [0.038, 0.004], [0.04, 0.15], [0.037, 0.15], [0.034, 0.008], [0, 0.008]], 18), MATS.bkGlass, mtx(tx + 0.06, ty, tz + 0.1));
  { const red = stdMat('bkGren', { color: 0xc8101e, transparent: true, opacity: 0.94, roughness: 0.08, emissive: col(0x5a0408), emissiveIntensity: 0.7, tile: 1, cast: false }, { noWet: true }), gold = stdMat('bkSunrise', { color: 0xffb01a, transparent: true, opacity: 0.9, roughness: 0.08, emissive: col(0x6a3a04), emissiveIntensity: 0.7, tile: 1, cast: false }, { noWet: true });
    SB.add(new THREE.CylinderGeometry(0.0305, 0.029, 0.045, 16), red, mtx(tx + 0.06, ty + 0.031, tz + 0.1)); SB.add(new THREE.CylinderGeometry(0.031, 0.0305, 0.075, 16), gold, mtx(tx + 0.06, ty + 0.091, tz + 0.1)); }
  for (let i = 0; i < 4; i++) SB.add(new THREE.BoxGeometry(0.026, 0.026, 0.026), MATS.bkIce, mtx(tx + 0.06 + (i % 2 ? 0.01 : -0.012), ty + 0.1 + i * 0.022, tz + 0.1 + (i < 2 ? 0.008 : -0.01), i, i * 0.7, 0));
  SB.add(cylG(0.03, 0.03, 0.006, 16), MATS.bkLime, mtx(tx + 0.06, ty + 0.15, tz + 0.14, PI / 2 - 0.3, 0, 0)); addRod(SB, MATS.bkBot4, [tx + 0.05, ty + 0.03, tz + 0.09], [tx + 0.01, ty + 0.21, tz + 0.05], 0.0035, 6);
  SB.add(latheG([[0, 0], [0.05, 0], [0.065, 0.025], [0.062, 0.027], [0.045, 0.006], [0, 0.006]], 18), MATS.bkCream, mtx(tx - 0.18, ty, tz + 0.02));
  for (let i = 0; i < 22; i++) { const a = i * 2.3, r = 0.008 + (i % 4) * 0.011; SB.add(ellG(0.007, 0.005, 0.005, 6, 4), MATS.plainVC, mtx(tx - 0.18 + Math.cos(a) * r, ty + 0.014 + (i % 3) * 0.004, tz + 0.02 + Math.sin(a) * r, 0, a, 0), { color: col(0xc89a5a) }); }
  { const mt = stdMat('bkTent', { map: bkMenuTex(), roughness: 0.6, side: THREE.DoubleSide, tile: 1 }, { noWet: true }); for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(0.09, 0.13); g.rotateX(s * 0.28); g.translate(0, 0.063, s * 0.018); SB.add(g, mt, mtx(tx + 0.2, ty, tz + 0.17, 0, -PI / 2, 0)); } }
  SB.add(new THREE.BoxGeometry(0.12, 0.003, 0.12), MATS.bkCream, mtx(tx + 0.06, ty + 0.0015, tz + 0.1, 0, 0.4, 0));
  { const x = tx + 0.12, z = tz - 0.24, wax = stdMat('bkWax', { color: 0xf2dcb4, emissive: col(0xff8a30), emissiveIntensity: 0.55, roughness: 0.6, tile: 1, cast: false }, { noWet: true }), fl = stdMat('bkFlame', { color: 0x000000, emissive: col(0xffc060), emissiveIntensity: 2.6, tile: 1, cast: false }, { noWet: true });
    SB.add(latheG([[0, 0], [0.036, 0], [0.04, 0.012], [0.042, 0.095], [0.039, 0.095], [0.036, 0.014], [0, 0.012]], 14), MATS.bkGlass, mtx(x, ty, z)); SB.add(cylG(0.03, 0.03, 0.035, 14), wax, mtx(x, ty + 0.031, z)); SB.add(latheG([[0, 0], [0.005, 0.007], [0.0055, 0.013], [0.002, 0.026], [0, 0.031]], 8), fl, mtx(x, ty + 0.05, z));
    halo(x, ty + 0.066, z, 0.13, [1, 0.72, 0.38], 0); } pool(tx, tz, 1.1, 0.5, 0); aoBlob(tx, tz, 0.4, 0.4, 0.3);
  BK.steamPos = null; hitBox('Drinks menu', tx + 0.2, ty + 0.07, tz + 0.17, 0.2, 0.18, 0.2, 'menu');
}
// ---------- the end of the soi: Silom Road and the Skytrain ----------
function buildBkSilom() { const M = MATS.bkWall1;
  { const g = planeM(40, 60); g.rotateX(-PI / 2); SB.add(g, MATS.bkConc, mtx(90, -0.01, 0)); }
  for (const z of [-24, -14, 14, 24]) bkB(10, 30, 10, M, 108, 15, z); bkB(10, 44, 12, MATS.bkWall4, 108, 22, 0);
  for (let i = 0; i < 70; i++) { const z = -28 + (i % 14) * 4, y = 4 + Math.floor(i / 14) * 6; SB.add(planeUV(2, 1.4, [0, 0, 1, 1]), hashI(i, 1, 61) < 0.5 ? MATS.bkWinW : MATS.bkWinC, mtx(102.95, y, z, 0, -PI / 2, 0)); }
  bkB(4, 1.6, 60, MATS.bkPlastic, 84, 12.5, 0, 0, { color: col(0xa8a8a0) }); for (const z of [-22, -2, 18]) bkB(1.6, 12, 1.6, MATS.bkPlastic, 84, 6, z, 0, { color: col(0x9a9a92) });
  for (const x of [80.5, 87.5]) for (let z = -28; z < 30; z += 6) halo(x, 6.5, z, 1.2, [1, 0.72, 0.4], 2);
  pool(84, 0, 8, 0.45, 2); bkWallSign(1, 70, 6, 3, 1, bkBoxTex([{ t: 'SILOM RD', font: 'bold 60px ' + BK_SANS, col: '#ffffff', y: 64 }], 512, 128, ['#1a5a2a', '#0a3a1a'], '#ffffff'), 0.9, null, true); }
function bkPlanImage() { const W = (PLAN.x1 - PLAN.x0) * PLAN.ppm, H = (PLAN.z1 - PLAN.z0) * PLAN.ppm, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), T = (x, z) => [(x - PLAN.x0) * PLAN.ppm, (z - PLAN.z0) * PLAN.ppm];
  g.fillStyle = '#2a2430'; g.fillRect(0, 0, W, H); { const [a, b] = T(-12, -3); g.fillStyle = '#6a6470'; g.fillRect(a, b, 24 * PLAN.ppm, 6 * PLAN.ppm); } g.fillStyle = '#3a6aff'; { const [a, b] = T(-7.3, -6.6); g.fillRect(a, b, 7.1 * PLAN.ppm, 3.2 * PLAN.ppm); } g.fillStyle = '#ff3ab0'; { const [a, b] = T(-2.6, 3.4); g.fillRect(a, b, 5.8 * PLAN.ppm, 3 * PLAN.ppm); } g.fillStyle = '#c01a2a'; { const [a, b] = T(3.2, 3.4); g.fillRect(a, b, 4 * PLAN.ppm, 1.2 * PLAN.ppm); }
  PLAN.img = cv; return cv; }
function bkWalk(x, z) { if (x < -6.9 || x > 7.5) return false; if (z > -2.9 && z < 2.9) return true; if (x > -6.6 && x < -0.8 && z <= -2.9 && z > -4.55) return true; if (x > -2.2 && x < 2.9 && z >= 2.9 && z < 4.6) return true; return false; }
function bkSpots() { return [
  { id: 'bk-table', name: 'Your table', cap: 'A cold beer, a cocktail and the whole of Soi 4 glowing down the lane.', p: [-2.62, -2.15], y: 1.25, look: [10, 1.25, -1.6], walk: [-2.62, -1.4], seat: true },
  { id: 'bk-counter', name: 'The bar counter', cap: 'Bottles glowing against the mirror, the taps, the posters and the fan.', p: [-3.6, -3.75], y: 1.6, look: [-4.1, 1.45, -6.5] },
  { id: 'bk-lane', name: 'The middle of the lane', cap: 'String lights, rainbow flags and neon on both sides.', p: [0.6, 0.2], y: 1.65, look: [16, 4.6, 0.2] },
  { id: 'bk-opposite', name: 'The bar opposite', cap: 'Pink and purple light, mirrors and a drag show poster.', p: [0.6, 2.0], y: 1.62, look: [0.4, 1.7, 6.4] }]; }
defineLoc({
  id: 'bangkok', name: 'Silom Soi 4, Bangkok', short: 'A Friday night on Bangkok’s gay street', brand: 'Silom Soi 4', title: 'Silom Soi 4 · Bangkok',
  blurb: 'Neon, rainbow flags and a cold beer on Bangkok’s gay street, with a tropical shower on the way.',
  lat: 13.73, lon: 100.53, tz: 7, bearing: 90, doy: 200, startHour: 21.5, weather: 'clear', exposure: 1.15, morningHour: 9.5,
  site: { x0: -32, z0: -10, x1: 76, z1: 10 }, nav: { x0: -8, z0: -7, nx: 64, nz: 56 }, plan: { x0: -10, z0: -8, x1: 10, z1: 8 },
  spotIds: ['bk-table', 'bk-counter', 'bk-lane', 'bk-opposite'], surfaceY: () => 0, walkable: (x, z) => bkWalk(x, z),
  stages: [['Unpacking the photo textures', 5, () => bkTexLoad()], ['Painting the neon', 8, () => genBkTex()], ['Wiring the signs', 4, () => { genWoodFine(); genStucco(); genFabric(); genFoliage(); genBark(); genLabels(); makeMaterials(); makeBkMaterials(); }],
    ['Building the soi', 12, () => buildBkLane()], ['Opening the bars', 8, () => { buildBkBars(); buildBkTables(); buildBkSilom(); }]],
  afterMerge: () => { SCENV.ok = true; SCENV.key = ''; bkWorld(); }, update: dt => bkUpdate(dt), spots: () => bkSpots(),
  seats: () => [{ id: 'main', label: 'Your table outside the bar', spot: 'bk-table' }, { id: 'opp', label: 'A stool across the lane', pose: () => ({ p: [0.9, 3.18], y: 1.27, look: [-6, 2.0, -4.2], walk: [0.9, 2.3] }) }],
  start: () => { setMode('walk'); WALK.x = -2.62; WALK.z = -1.4; WALK.y = 1.6; WALK.yaw = -PI / 2; WALK.pitch = 0; WALK.seat = null; TOUR.i = 0;
    if (!SCENV.QA) { sitAt({ p: [-2.62, -2.15], y: 1.25, look: [10, 1.25, -1.6], walk: [-2.62, -1.4] }); ENV.sunset = null; ENV.hour = 21.5; ENV.rate = 0.0018; BK.auto = true; if (typeof uiTime === 'function') uiTime(); } },
  walkHint: 'Drag to look. Tap the lane to walk. Tap the drinks menu, or a light to switch it.', groupNames: { string: 'String lights', lanterns: 'Neon', barlamps: 'Bar lights' },
  sunsetLede: 'Sit outside the bar and watch the night begin.', music: 'none', ambience: 'city', planImage: () => bkPlanImage(),
  soundInit: (c, loop) => bkSoundInit(c, loop), soundUpdate: t => bkSoundUpdate(t), soundTick: t => bkSoundTick(t),
  action: act => { if (act === 'menu') { bkMenuCard(); return true; } if (act.startsWith('bkman:')) { bkManTap(act.slice(6)); return true; } return false; },
  qaKeys: [['lane middle', [0.6, 0.2]], ['bar counter', [-3.6, -3.9]], ['opposite frontage', [0.6, 2.4]], ['lane end', [6.8, 0]]],
  plights: [['bkBlue', 9, 2, 1.25, 0xffa860], ['bkPink', 8, 1, 0.95, 0xff4aa8], ['bkRed', 6, 3, 1.0, 0xff2c24], ['bkWarm', 2.5, 0, 0.3, 0xffb468]],
  glow: { th: 0.78, str: 0.6, haze: 0.3, grade: 1 }, envPost: el => bkEnvPost(el), preRender: () => bkReflRender(),
  rainCover: () => [-7.3, -3.4, -0.2, -1.45, 2.8], murmurPos: () => [-3.8, 1.3, -5.0], clinkSpots: () => [[-4.6, 0.8, -2.2], [-0.9, 0.8, -2.05], [0.3, 1.0, 5.4], [-3.8, 1.1, -5.2]],
  recenterYaw: -PI / 2, barAlways: true, lightsEl: 60, qaWalk: [0.6, 0.2], sceneEnv: true, sceneEnvY: 1.6, shadowR: 14
});

