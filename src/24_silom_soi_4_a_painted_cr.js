// ===================== 24 SILOM SOI 4: A PAINTED CROWD (BILLBOARDS, CROSSED CARDS, SILHOUETTE CROWDS) =====================
const BKC = { CW: 80, CH: 160, walkers: [], waiter: null, inst: null, shadows: null };
const BK_SKIN = [0xe2b08a, 0xd29c74, 0xc2875e, 0xa8704a, 0x8c5a3a, 0xeec4a2], BK_HAIR = [0x121012, 0x1e1614, 0x2e2018, 0x121012, 0x1a1412, 0xc8a066, 0xc83a82, 0x5a3a8a, 0x8a8a8c];
const BK_TOP = [0xe8e4dc, 0x1c1c20, 0xb82a36, 0x2a4a8a, 0xd8a420, 0x2a7a54, 0xe86a9a, 0x6a4ab8, 0x3aa0b8, 0xd8803a, 0x9ac0e0, 0x1c1c20], BK_BOT = [[0x2a3a58, 1], [0x1a1a1e, 1], [0xbca882, 0], [0x55565a, 0], [0x2a3a58, 0], [0x3a2a1c, 1], [0xe0dcd4, 0]];
function bkRgb(h) { return [(h >> 16) & 255, (h >> 8) & 255, h & 255]; }
function bkRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const bkCss = (c, a) => `rgba(${Math.max(0, Math.min(255, c[0])) | 0},${Math.max(0, Math.min(255, c[1])) | 0},${Math.max(0, Math.min(255, c[2])) | 0},${a === undefined ? 1 : a})`;
// lit from the left by warm string lights, rimmed on the right by magenta neon (baked)
function bkFill(g, x0, x1, c, dk) { const k = dk || 1, gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, bkCss([(c[0] * 1.05 + 46) * k, (c[1] * 1.0 + 26) * k, (c[2] * 0.95 + 10) * k])); gr.addColorStop(0.4, bkCss([c[0] * 0.7 * k, c[1] * 0.66 * k, c[2] * 0.72 * k])); gr.addColorStop(0.82, bkCss([c[0] * 0.4 * k, c[1] * 0.36 * k, c[2] * 0.46 * k])); gr.addColorStop(1, bkCss([(c[0] * 0.45 + 95) * k, (c[1] * 0.35 + 18) * k, (c[2] * 0.5 + 85) * k])); return gr; }
function bkLimb(g, a, b, w1, w2, c, dk) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; g.fillStyle = bkFill(g, Math.min(a[0], b[0]) - w1, Math.max(a[0], b[0]) + w1, c, dk);
  g.beginPath(); g.moveTo(a[0] + nx * w1, a[1] + ny * w1); g.lineTo(b[0] + nx * w2, b[1] + ny * w2); g.lineTo(b[0] - nx * w2, b[1] - ny * w2); g.lineTo(a[0] - nx * w1, a[1] - ny * w1); g.closePath(); g.fill(); g.beginPath(); g.arc(a[0], a[1], w1, 0, TAU); g.fill(); g.beginPath(); g.arc(b[0], b[1], w2, 0, TAU); g.fill(); }
function bkEll(g, x, y, rx, ry, c, dk, rot) { g.fillStyle = bkFill(g, x - rx, x + rx, c, dk); g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, TAU); g.fill(); }
const bkLerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function bkPose(d, f) { const bw = d.bw, X = x => 40 + (x - 40) * bw, side = d.view === 'side';
  let J = side ? { head: [42, 20], neck: [40, 33], s: [40, 41], e: [43, 66], w: [45, 91], s2: [38, 41], e2: [36, 66], w2: [35, 90], h: [39, 88], k: [41, 119], a: [41, 149], k2: [39, 119], a2: [37, 149] }
    : { head: [40, 20], neck: [40, 33], sL: [X(26), 41], sR: [X(54), 41], eL: [X(22), 66], wL: [X(21), 91], eR: [X(58), 66], wR: [X(59), 91], hL: [X(34), 88], hR: [X(46), 88], kL: [34, 119], aL: [34, 149], kR: [46, 119], aR: [46, 149] };
  const up = (dy, keys) => keys.forEach(k => { if (J[k]) J[k] = [J[k][0], J[k][1] + dy]; }), upper = ['head', 'neck', 's', 'e', 'w', 's2', 'e2', 'w2', 'sL', 'sR', 'eL', 'wL', 'eR', 'wR', 'h', 'hL', 'hR'];
  if (d.seat) { up(14, upper); if (side) { J.k = [62, 102]; J.a = [62, 149]; J.k2 = [60, 104]; J.a2 = [58, 149]; J.e = [46, 80]; J.w = [58, 84]; } else { J.kL = [34, 112]; J.aL = [34, 149]; J.kR = [46, 112]; J.aR = [46, 149]; } }
  const A = d.anim, fr = f % 4;
  if ((A === 'bob') && (fr === 1 || fr === 3)) up(2, upper);
  if (A === 'drink' && fr) { if (side) { const o = d.seat ? 14 : 0; J.e = fr === 2 ? [46, 52 + o] : [47, 62 + o]; J.w = fr === 2 ? [49, 26 + o] : [52, 48 + o]; } else { J.eR = fr === 2 ? [X(57), 58] : [X(58), 63]; J.wR = fr === 2 ? [46, 31] : [51, 52]; if (d.seat) { J.eR[1] += 14; J.wR[1] += 14; } } }
  if (A === 'talk' && (fr === 1 || fr === 3)) { if (side) { const o = d.seat ? 14 : 0; J.e = [46, 62 + o]; J.w = fr === 1 ? [56, 50 + o] : [54, 56 + o]; } else { J.eL = [X(20), 63]; J.wL = fr === 1 ? [11, 48] : [14, 56]; if (d.seat) { J.eL[1] += 14; J.wL[1] += 14; } } }
  if ((A === 'walk' || A === 'tray') && !side) { const s = [0, 1, 0, -1][fr]; J.aL = [34 - 5 * s, 149]; J.kL = [34 - 2 * s, 119]; J.aR = [46 + 5 * s, 149]; J.kR = [46 + 2 * s, 119]; J.wL = [J.wL[0] + 3 * s, 91]; if (A === 'walk') J.wR = [J.wR[0] - 3 * s, 91]; }
  if (A === 'pour' && fr) { J.eR = [X(60), 56]; J.wR = fr === 2 ? [55, 32] : [57, 38]; }
  if (A === 'tray') { J.eR = [X(62), 52]; J.wR = [58, 30]; }
  if (A === 'cross') { J.eL = [X(24), 64]; J.wL = [48, 62]; J.eR = [X(56), 64]; J.wR = [32, 60]; }
  return J; }
function bkPaintPerson(g, d, f) { const sk = bkRgb(d.skin), tp = bkRgb(d.top), bt = bkRgb(d.bot), hr = bkRgb(d.hair), sh = bkRgb(d.shoe), J = bkPose(d, f), side = d.view === 'side', back = d.view === 'back', R = bkRng(d.seed), shorts = !d.long;
  const leg = (h, k, a, dk) => { if (shorts) { const m = bkLerp2(h, k, 0.8); bkLimb(g, h, m, 7.8, 7, bt, dk); bkLimb(g, m, k, 6.2, 5.8, sk, dk); } else bkLimb(g, h, k, 7.8, 6.8, bt, dk); bkLimb(g, k, a, shorts ? 5.8 : 6.2, 4.4, shorts ? sk : bt, dk); bkEll(g, a[0] + (side ? 3 : 0), a[1] + 4, side ? 8 : 5.6, 3.4, sh, dk); };
  const arm = (s, e, w, dk) => { if (d.tt === 'tank') bkLimb(g, s, e, 5.6, 4.7, sk, dk); else { const m = bkLerp2(s, e, 0.55); bkLimb(g, s, m, 6.4, 6, tp, dk); bkLimb(g, m, e, 5, 4.7, sk, dk); } bkLimb(g, e, w, 4.6, 3.7, sk, dk); bkEll(g, w[0], w[1] + 2, 3.6, 4.6, sk, dk); };
  const bottle = w => { if (!d.holds) return; const bc = bkRgb(d.holds); g.save(); g.translate(w[0], w[1] + 1); g.rotate(d.anim === 'drink' && f % 4 === 2 ? -2.3 : 0); g.fillStyle = bkFill(g, -2.5, 2.5, bc); g.fillRect(-2.6, -2, 5.2, 13); g.fillRect(-1.1, -7, 2.2, 5); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(-1.6, 0, 0.9, 9); g.restore(); };
  if (d.chair) { g.strokeStyle = 'rgba(22,22,26,1)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(22, 64); g.lineTo(22, 104); g.moveTo(58, 64); g.lineTo(58, 104); g.moveTo(22, 64); g.quadraticCurveTo(40, 56, 58, 64); g.moveTo(18, 104); g.lineTo(62, 104); g.moveTo(20, 106); g.lineTo(17, 152); g.moveTo(60, 106); g.lineTo(63, 152); g.stroke(); }
  // legs (far one first in profile)
  if (side) { leg(J.h, J.k2, J.a2, 0.7); if (!d.seat) bkLimb(g, J.s2, J.e2, 5, 4, d.tt === 'tank' ? sk : tp, 0.65), bkLimb(g, J.e2, J.w2, 4, 3, sk, 0.65); }
  else { leg(J.hL, J.kL, J.aL); leg(J.hR, J.kR, J.aR); }
  // torso
  { const pts = side ? [[J.s[0] - 9, J.s[1] - 2], [J.s[0] + 9, J.s[1] - 1], [J.s[0] + 10, J.s[1] + 18], [J.h[0] + 8, J.h[1] - 6], [J.h[0] + 8, J.h[1] + 4], [J.h[0] - 8, J.h[1] + 4], [J.h[0] - 8, J.h[1] - 6], [J.s[0] - 9, J.s[1] + 16]]
      : [[J.sL[0] - 2, J.sL[1] - 1], [J.sR[0] + 2, J.sR[1] - 1], [J.sR[0] + 1, J.sR[1] + 14], [J.hR[0] + 5, J.hR[1] - 18], [J.hR[0] + 6, J.hR[1] + 4], [J.hL[0] - 6, J.hL[1] + 4], [J.hL[0] - 5, J.hL[1] - 18], [J.sL[0] - 1, J.sL[1] + 14]];
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), path = () => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); };
    if (!shorts || true) { g.fillStyle = bkFill(g, Math.min(...xs), Math.max(...xs), bt); g.fillRect(Math.min(...xs) + 2, J[side ? 'h' : 'hL'][1] - 6, Math.max(...xs) - Math.min(...xs) - 4, 12); }
    path(); g.fillStyle = bkFill(g, Math.min(...xs), Math.max(...xs), tp); g.fill();
    g.save(); path(); g.clip(); const top = Math.min(...ys), bot = Math.max(...ys), x0 = Math.min(...xs), x1 = Math.max(...xs);
    if (d.pat === 'stripe') { g.fillStyle = bkCss(bkRgb(d.pat2), 0.55); for (let y = top + 3; y < bot; y += 5) g.fillRect(x0, y, x1 - x0, 2); } else if (d.pat === 'floral') { for (let q = 0; q < 26; q++) { g.fillStyle = bkCss(q % 2 ? bkRgb(d.pat2) : [250, 240, 220], 0.7); g.beginPath(); g.arc(x0 + R() * (x1 - x0), top + R() * (bot - top), 1.3 + R() * 1.6, 0, TAU); g.fill(); } } else if (d.pat === 'print' && !back && !side) { g.fillStyle = bkCss(bkRgb(d.pat2), 0.85); g.fillRect(34, top + 10, 12, 9); }
    g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 1.2; for (let q = 0; q < 3; q++) { g.beginPath(); const fy = top + 22 + q * 9; g.moveTo(x0 + 6 + R() * 6, fy); g.quadraticCurveTo((x0 + x1) / 2, fy + 3, x1 - 6 - R() * 6, fy - 1); g.stroke(); }
    const vg = g.createLinearGradient(0, top, 0, bot); vg.addColorStop(0, 'rgba(255,220,200,0.08)'); vg.addColorStop(1, 'rgba(10,0,20,0.28)'); g.fillStyle = vg; g.fillRect(x0, top, x1 - x0, bot - top); g.restore();
    if (d.tt === 'tank' && !side) { bkLimb(g, [J.sL[0] + 2, J.sL[1]], [J.sL[0] + 4, J.sL[1] + 5], 3, 2, sk); bkLimb(g, [J.sR[0] - 2, J.sR[1]], [J.sR[0] - 4, J.sR[1] + 5], 3, 2, sk); } }
  // arms and what they hold
  if (side) { arm(J.s, J.e, J.w); bottle(J.w); if (d.seat) leg(J.h, J.k, J.a); }
  else if (d.anim === 'cross' && !back) { arm(J.sL, J.eL, J.wL); arm(J.sR, J.eR, J.wR); }
  else { arm(J.sL, J.eL, J.wL); arm(J.sR, J.eR, J.wR); if (!back) bottle(J.wR); if (d.anim === 'pour' && f % 4) { g.fillStyle = bkFill(g, J.wR[0] - 3, J.wR[0] + 3, [200, 204, 212]); g.fillRect(J.wR[0] - 3, J.wR[1] - 12, 6, 13); }
    if (d.anim === 'tray') { bkEll(g, J.wR[0], J.wR[1] - 3, 13, 2.6, [170, 172, 178]); g.fillStyle = 'rgba(120,60,20,0.95)'; g.fillRect(J.wR[0] - 6, J.wR[1] - 14, 4, 10); g.fillRect(J.wR[0] + 3, J.wR[1] - 13, 4, 9); } }
  if (side && !d.seat) leg(J.h, J.k, J.a);
  // neck, head, face (soft, in shadow) and hair
  bkLimb(g, J.neck, [J.neck[0], J.neck[1] - 6], 4.2, 4.2, sk, 0.85); const hx = J.head[0], hy = J.head[1];
  bkEll(g, hx, hy + 0.6, side ? 8.8 : 8.4, 10.8, sk);
  if (side) { g.fillStyle = bkFill(g, hx + 6, hx + 12, sk); g.beginPath(); g.moveTo(hx + 8.5, hy - 2); g.lineTo(hx + 11.5, hy + 3); g.lineTo(hx + 8.5, hy + 4); g.fill(); bkEll(g, hx - 3, hy + 1, 2.2, 3, sk, 0.7); g.fillStyle = 'rgba(40,16,16,0.35)'; g.beginPath(); g.ellipse(hx + 5, hy - 1, 1.8, 1.1, 0, 0, TAU); g.fill(); }
  else if (!back) { g.fillStyle = 'rgba(40,16,16,0.3)'; for (const ex of [-4.2, 4.2]) { g.beginPath(); g.ellipse(hx + ex, hy - 1, 2.6, 1.5, 0, 0, TAU); g.fill(); } g.fillStyle = 'rgba(20,8,8,0.5)'; for (const ex of [-4.2, 4.2]) g.fillRect(hx + ex - 0.8, hy - 1.4, 1.6, 0.9);
    g.strokeStyle = 'rgba(60,20,20,0.2)'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx + 0.5, hy); g.lineTo(hx + 1, hy + 4.5); g.stroke(); g.strokeStyle = 'rgba(110,40,40,0.35)'; g.beginPath(); g.moveTo(hx - 2.8, hy + 7); g.quadraticCurveTo(hx, hy + 8, hx + 2.8, hy + 7); g.stroke(); bkEll(g, hx - 9, hy + 1, 1.6, 2.6, sk, 0.8); bkEll(g, hx + 9, hy + 1, 1.6, 2.6, sk, 0.8); }
  g.fillStyle = bkFill(g, hx - 10, hx + 10, hr); g.beginPath();
  if (back) g.ellipse(hx, hy - 1, 9.6, d.hs === 'buzz' ? 10 : 11.6, 0, 0, TAU);
  else if (side) { g.ellipse(hx - 2, hy - 4, 9.4, 8.6, 0, Math.PI * 0.85, Math.PI * 2.08); if (d.hs === 'long') g.rect(hx - 10, hy - 4, 7, 18); }
  else g.ellipse(hx, hy - 5.5, 9.8, d.hs === 'buzz' ? 6 : 7.5, 0, Math.PI, Math.PI * 2);
  g.fill(); if (!back && !side) { if (d.hs !== 'buzz') { g.beginPath(); g.ellipse(hx - 3, hy - 6, 7, 3.2, -0.25, 0, TAU); g.fill(); } if (d.hs === 'long') { g.fillRect(hx - 10.5, hy - 5, 3.5, 20); g.fillRect(hx + 7, hy - 5, 3.5, 20); } }
  if (d.hs === 'quiff' && !back) { g.beginPath(); g.ellipse(hx + (side ? 3 : 1), hy - 11, 6, 3.4, -0.3, 0, TAU); g.fill(); }
  if (d.cap) { const cc = bkRgb(d.cap); g.fillStyle = bkFill(g, hx - 10, hx + 10, cc); g.beginPath(); g.ellipse(hx, hy - 6.5, 9.8, 6.5, 0, Math.PI, TAU); g.fill(); if (!back) { g.beginPath(); g.ellipse(hx + (side ? 9 : 0), hy - 5.5, side ? 7 : 10.5, 2.2, 0, 0, TAU); g.fill(); } }
  if (d.glasses && !back) { g.fillStyle = 'rgba(14,14,18,0.85)'; if (side) g.fillRect(hx + 3, hy - 2, 5, 2.4); else { g.fillRect(hx - 7, hy - 2.4, 5.6, 2.8); g.fillRect(hx + 1.4, hy - 2.4, 5.6, 2.8); } } }
function bkCrowdAtlas() { const CW = BKC.CW, CH = BKC.CH, W = CW * 32, H = CH * 8, [cv, g] = bkCv(W, H), R = bkRng(4242), pick = a => a[Math.floor(R() * a.length)], list = [];
  const mk = (view, seat, anim, extra) => { const b = pick(BK_BOT), d = Object.assign({ seed: Math.floor(R() * 1e9), view, seat, anim, bw: 0.92 + R() * 0.2, skin: pick(BK_SKIN), hair: pick(BK_HAIR), hs: pick(['short', 'short', 'quiff', 'buzz', 'long', 'short']), top: pick(BK_TOP), tt: pick(['tee', 'tee', 'tank', 'tee']), pat: pick(['none', 'none', 'stripe', 'floral', 'print']), pat2: pick(BK_TOP), bot: b[0], long: b[1], shoe: pick([0xeeeeee, 0x1a1a1a, 0x7a5232, 0xeeeeee]), glasses: R() < 0.15, cap: R() < 0.12 ? pick([0x18181c, 0xb82a36, 0xe8e4dc]) : 0, holds: (anim === 'drink' || R() < 0.3) ? pick([0x5a3410, 0x2a6a2a, 0x8a6a1a]) : 0 }, extra || {}); list.push(d); };
  for (let i = 0; i < 16; i++) mk('front', false, ['drink', 'talk', 'bob', 'drink'][i % 4]); for (let i = 0; i < 8; i++) mk('side', false, ['drink', 'talk'][i % 2]); for (let i = 0; i < 8; i++) mk('back', false, ['bob', 'still', 'talk', 'bob'][i % 4]);
  for (let i = 0; i < 8; i++) mk('front', false, 'walk', { holds: 0 }); for (let i = 0; i < 8; i++) mk('side', true, ['drink', 'talk', 'still', 'drink'][i % 4]); for (let i = 0; i < 4; i++) mk('back', true, 'bob');
  for (let i = 0; i < 4; i++) mk('front', true, 'still', { chair: true }); mk('front', false, 'pour', { top: 0x1c1c20, pat: 'none', tt: 'tee', holds: 0 }); mk('front', false, 'tray', { top: 0xe8e4dc, pat: 'none', tt: 'tee', bot: 0x1a1a1e, long: 1, holds: 0 });
  mk('front', false, 'cross', { top: 0x1c1c20, pat: 'none', tt: 'tee', bot: 0x1a1a1e, long: 1, hs: 'buzz', holds: 0, bw: 1.15 }); for (let i = 0; i < 5; i++) mk('front', false, 'bob');
  list.forEach((d, ci) => { const col = (ci % 8) * 4, row = Math.floor(ci / 8); for (let f = 0; f < 4; f++) { g.save(); g.beginPath(); g.rect((col + f) * CW, row * CH, CW, CH); g.clip(); g.translate((col + f) * CW, row * CH); bkPaintPerson(g, d, f); g.restore(); } });
  const t = new THREE.CanvasTexture(cv); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = Math.min(4, MAXANISO); BKC.list = list; return t; }
function bkSilTex() { const [sc, sg] = bkCv(512, 256);
  for (let fr = 0; fr < 2; fr++) { const oy = fr * 128; for (let k = 0; k < 24; k++) { const r2 = bkRng(900 + k), x = r2() * 512, h = 64 + r2() * 30, hw = 9 + r2() * 3, jx = fr ? (r2() - 0.5) * 6 : 0, jy = fr ? Math.round(r2() * 3) : 0, y0 = oy + 128 - h + jy;
      sg.fillStyle = k % 3 ? 'rgba(10,6,16,1)' : 'rgba(22,12,30,1)'; sg.beginPath(); sg.ellipse(x + jx, y0, hw * 0.85, hw, 0, 0, TAU); sg.fill(); sg.beginPath(); sg.moveTo(x + jx - hw * 2.2, oy + 128); sg.quadraticCurveTo(x + jx - hw * 2.3, y0 + hw * 1.6, x + jx, y0 + hw * 1.3); sg.quadraticCurveTo(x + jx + hw * 2.3, y0 + hw * 1.6, x + jx + hw * 2.2, oy + 128); sg.fill();
      if (r2() < 0.45) { sg.strokeStyle = sg.fillStyle; sg.lineWidth = 6; sg.lineCap = 'round'; sg.beginPath(); sg.moveTo(x + jx + hw * 1.6, y0 + hw * 2.2); sg.lineTo(x + jx + hw * 2.4 + (fr ? 4 : -2), y0 - hw * (fr ? 2.0 : 1.3)); sg.stroke(); } } }
  const t = new THREE.CanvasTexture(sc); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; }
// ---------- billboards and crossed cards: smooth frames that cross-fade, with a gentle breathing sway ----------
const BK_SEQ = [[0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 1, 2, 2, 2, 1, 0], [0, 0, 1, 1, 0, 0, 3, 3, 0, 2, 2, 0], [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1], [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3], [0, 0, 0, 1, 2, 1, 2, 1, 2, 0, 0, 0]];
const BK_SPR_VS = `attribute vec3 iPos; attribute vec2 iCell; attribute vec4 iAnim; attribute vec2 iSize; attribute vec3 iTint; attribute vec2 iMisc;
uniform float uT; uniform float uRain; uniform float uCross; uniform float uSeq[72];
varying vec2 vUv0; varying vec2 vUv1; varying float vMix; varying vec3 vTint; varying float vHide; varying float vFog;
void main(){ float tt = uT * iAnim.y + iAnim.z; int st = int(mod(floor(tt), 12.0)), st1 = int(mod(floor(tt) + 1.0, 12.0)); int sq = int(iAnim.x) * 12; float f0 = uSeq[sq + st], f1 = uSeq[sq + st1]; vMix = smoothstep(0.55, 1.0, fract(tt)); vec3 wp;
  float sway = sin(uT * 1.3 + iAnim.z * 1.7) * 0.012 * position.y + sin(uT * 2.1 + iAnim.z) * 0.004;
  if (uCross > 0.5) { float c = cos(iMisc.x), s = sin(iMisc.x); vec3 p = position * vec3(iSize.x, iSize.y, iSize.x); wp = iPos + vec3(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }
  else { vec3 d = cameraPosition - iPos; d.y = 0.0; d = normalize(d + vec3(1e-4, 0.0, 0.0)); vec3 r = vec3(d.z, 0.0, -d.x); wp = iPos + r * (position.x * iSize.x + sway) + vec3(0.0, position.y * iSize.y * (1.0 + 0.004 * sin(uT * 1.6 + iAnim.z)), 0.0); }
  float u = iAnim.w > 0.5 ? 1.0 - uv.x : uv.x, v = 1.0 - (iCell.y + 1.0 - uv.y) / 8.0; vUv0 = vec2((iCell.x + f0 + u) / 32.0, v); vUv1 = vec2((iCell.x + f1 + u) / 32.0, v);
  vTint = iTint; vHide = max(iMisc.y * uRain, 1.0 - step(0.75, length(iPos.xz - cameraPosition.xz))); vFog = 1.0 - exp(-length(wp - cameraPosition) * 0.016); gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0); }`;
const BK_SPR_FS = `uniform sampler2D uMap; uniform vec3 uFogC; uniform float uBright; varying vec2 vUv0; varying vec2 vUv1; varying float vMix; varying vec3 vTint; varying float vHide; varying float vFog;
void main(){ if (vHide > 0.5) discard; vec4 c = mix(texture2D(uMap, vUv0), texture2D(uMap, vUv1), vMix); if (c.a < 0.45) discard; vec3 col = (c.rgb / max(c.a, 0.01)) * vTint * uBright; gl_FragColor = vec4(mix(col, uFogC, vFog * 0.7), 1.0); }`;
function bkSpriteGeo(cross) { const P = [], U = [], I = [], quad = (ax, az) => { const o = P.length / 3; P.push(-0.5 * ax, 0, -0.5 * az, 0.5 * ax, 0, 0.5 * az, 0.5 * ax, 1, 0.5 * az, -0.5 * ax, 1, -0.5 * az); U.push(0, 0, 1, 0, 1, 1, 0, 1); I.push(o, o + 1, o + 2, o, o + 2, o + 3); }; quad(1, 0); if (cross) quad(0, 1);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; }
function bkSpriteMesh(items, cross, tex) { const n = items.length, g = bkSpriteGeo(cross), A = (k, sz) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * sz), sz); g.setAttribute(k, a); return a; };
  const pos = A('iPos', 3), cell = A('iCell', 2), anim = A('iAnim', 4), size = A('iSize', 2), tint = A('iTint', 3), misc = A('iMisc', 2);
  items.forEach((it, i) => { pos.setXYZ(i, it.x, it.y || 0, it.z); const ci = it.c, d = BKC.list[ci]; cell.setXY(i, (ci % 8) * 4, Math.floor(ci / 8)); const seq = { still: 0, drink: 1, talk: 2, bob: 3, walk: 4, tray: 4, pour: 5, cross: 0 }[d.anim] || 0, fps = seq === 3 ? 124 / 60 * 4 : seq === 4 ? 6.5 : 4.5;
    anim.setXYZW(i, cross ? 0 : seq, fps, Math.floor(Math.random() * 12) + Math.random(), it.flip ? 1 : 0); const s = (it.s || 1) * (0.94 + Math.random() * 0.12); size.setXY(i, 0.875 * s, 1.75 * s); tint.setXYZ(i, ...(it.tint || [1, 1, 1])); misc.setXY(i, it.rot || 0, it.rain ? 1 : 0); });
  g.instanceCount = n; const m = new THREE.ShaderMaterial({ uniforms: { uMap: { value: tex }, uT: SHU.uTime, uRain: BKC.rainU, uCross: { value: cross ? 1 : 0 }, uSeq: { value: [].concat(...BK_SEQ) }, uFogC: { value: new THREE.Color(0.1, 0.06, 0.13) }, uBright: { value: 0.8 } }, vertexShader: BK_SPR_VS, fragmentShader: BK_SPR_FS, side: THREE.DoubleSide, transparent: true });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh); return { mesh, pos }; }
function bkShadowTex() { const [cv, g] = bkCv(64, 64), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return canvasTex(cv, false); }

// ---------- placing the crowd ----------
function bkCrowdBuild() { BKC.rainU = { value: 0 }; if (typeof BK_PHOTO !== 'undefined') { bkPhotoCrowd(); return; } const H = location.hash; if (/nocrowd/.test(H)) { BKC.bill = null; return; } const tex = bkCrowdAtlas(), R = bkRng(555), B = [], X = [];
  const set = { front: [0, 16], side: [16, 24], back: [24, 32], walk: [32, 40], seatSide: [40, 48], seatBack: [48, 52], seatChair: [52, 56], bar: [56, 57], waiter: [57, 58], bouncer: [58, 59], dance: [59, 64] }, pc = k => set[k][0] + Math.floor(R() * (set[k][1] - set[k][0]));
  const warm = [1.05, 0.9, 0.8], pink = [1.05, 0.72, 0.98], red = [1.05, 0.62, 0.6], blue = [0.85, 0.88, 1.1], lane = [0.95, 0.85, 1.0];
  // your bar: neighbouring tables (profiles, so nobody stares at you), counter regulars from behind, staff
  for (const [x, z, flip] of [[-5.1, -2.2, 0], [-4.1, -2.2, 1], [-5.7, -2.35, 1], [0.12, -2.0, 1]]) B.push({ c: pc('seatSide'), x, z, flip, tint: warm });
  for (const x of [-5.8, -4.65]) X.push({ c: pc('seatBack'), x, z: -4.72, rot: 0, tint: [0.95, 0.85, 0.85] });
  B.push({ c: set.bar[0], x: -4.4, z: -5.85, tint: [1.1, 0.95, 0.85] }); B.push({ c: pc('side'), x: -1.6, z: -3.65, tint: blue, flip: 1 }); B.push({ c: pc('back'), x: -2.25, z: -3.9, tint: blue });
  BKC.waiterI = B.length; B.push({ c: set.waiter[0], x: -5.5, z: -1.62, tint: warm });
  // across the lane: Prism's terrace and the crowd inside; the club's doorman and queue
  for (const [x, flip] of [[-2.1, 0], [-1.1, 1], [-0.1, 0], [1.8, 0], [2.8, 1]]) B.push({ c: pc('seatSide'), x, z: 3.17, flip, tint: pink });
  for (const [x, z] of [[-1.7, 4.5], [-0.8, 4.9], [1.2, 4.6], [2.1, 4.95], [-0.2, 4.2], [0.7, 4.95]]) B.push({ c: R() < 0.5 ? pc('dance') : pc('front'), x, z, tint: pink });
  B.push({ c: set.bar[0], x: 0.6, z: 6.05, tint: pink });
  B.push({ c: set.bouncer[0], x: 6.0, z: 2.95, tint: red }); for (const [x, z, flip] of [[3.35, 2.85, 0], [4.15, 2.85, 1]]) B.push({ c: pc('seatSide'), x, z, flip, tint: red }); for (const [x, z] of [[4.6, 2.35], [5.2, 2.2], [6.7, 2.3]]) B.push({ c: R() < 0.5 ? pc('side') : pc('front'), x, z, flip: R() < 0.5, tint: red, rain: 1 });
  // the lane: groups chatting, and dozens more down the soi
  for (const [x, z, k, fl] of [[3.7, 1.7, 'side', 0], [4.3, 1.65, 'side', 1], [6.2, -1.9, 'front', 0], [6.8, -2.15, 'back', 0], [7.25, -1.6, 'side', 1]]) B.push({ c: pc(k), x, z, flip: fl, tint: lane, rain: 1 });
  for (let q = 0; q < 26; q++) { const cx = 9 + q * 2 + R() * 1.6, sd = R() < 0.5 ? -1 : 1, edge = R() < 0.7, cz = edge ? sd * (2.0 + R() * 0.8) : (R() - 0.5) * 2.4, n = 1 + Math.floor(R() * 3.6), far = clamp((cx - 9) / 50, 0, 1), sh = 0.95 - 0.3 * far;
    for (let k = 0; k < n; k++) { const a = R() * TAU, r = n > 1 ? 0.35 + R() * 0.35 : 0, x = cx + Math.cos(a) * r, z = clamp(cz + Math.sin(a) * r * 0.8, -2.9, 2.9), kind = edge && R() < 0.3 ? 'seatSide' : n > 1 ? (R() < 0.55 ? 'side' : R() < 0.5 ? 'back' : 'front') : (R() < 0.5 ? 'front' : 'back');
      B.push({ c: pc(kind), x, z, flip: (x > cx) ? 1 : 0, tint: [sh * (1 + 0.1 * sd), sh * 0.85, sh * (1.05 - 0.1 * sd)], rain: kind === 'seatSide' ? 0 : 1 }); } }
  for (let i = 0; i < 18; i++) { const x = 9 + R() * 40, sd = R() < 0.5 ? -1 : 1; X.push({ c: pc('seatChair'), x, z: sd * (2.2 + R() * 0.6), rot: R() * TAU, tint: [0.85, 0.75, 0.9] }); }
  // people strolling the lane
  for (let i = 0; i < 11; i++) { const dir = R() < 0.5 ? 1 : -1; BKC.walkers.push({ i: B.length, x: -18 + R() * 70, z: (R() - 0.5) * 2.6, v: dir * (0.9 + R() * 0.5) }); B.push({ c: pc('walk'), x: 0, z: 0, tint: lane, rain: 1 }); }
  BKC.bill = bkSpriteMesh(B, false, tex); BKC.cross = bkSpriteMesh(X, true, tex); BKC.B = B; if (/nobill/.test(H)) { BKC.bill.mesh.visible = false; BKC.cross.mesh.visible = false; BKC.bill.mesh.parent.remove(BKC.bill.mesh); BKC.cross.mesh.parent.remove(BKC.cross.mesh); }
  // dithered blob shadows under everyone
  { const all = B.concat(X), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: bkShadowTex(), transparent: true, depthWrite: false }), all.length), m = new THREE.Object3D();
    all.forEach((it, i) => { m.position.set(it.x, 0.015, it.z); const s = BKC.list[it.c].seat ? 0.7 : 0.55; m.scale.set(s, 1, s * 0.75); m.updateMatrix(); im.setMatrixAt(i, m.matrix); }); im.frustumCulled = false; im.renderOrder = 1; scene.add(im); BKC.shadows = im; }
  if (/noshadow/.test(H)) scene.remove(BKC.shadows); if (!/nosil/.test(H)) bkSilhouettes(); }
// ---------- crowds behind bar fronts, the club door and lit windows ----------
function bkSilhouettes() { const tex = bkSilTex(), P = [], U = [], C = [], A = [], I = [];
  const quad = (x, y, z, w, h, side, u0, u1, tint, ph) => { const o = P.length / 3, s = side < 0 ? 1 : -1; P.push(x - w / 2 * s, y, z, x + w / 2 * s, y, z, x + w / 2 * s, y + h, z, x - w / 2 * s, y + h, z); U.push(u0, 0, u1, 0, u1, 1, u0, 1); for (let k = 0; k < 4; k++) { C.push(...tint); A.push(ph); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  for (const [x, z, w, side] of BK.imps) quad(x, 0.05, z, w, 2.2, side, Math.random() * 0.4, Math.random() * 0.4 + 0.6, [0.9, 0.8, 1.0], Math.random());
  quad(5.0, 0.05, 4.45, 1.25, 1.95, 1, 0.1, 0.5, [1, 0.8, 0.8], 0.3);
  for (const [x, y, z, side] of BK.impWin) { const u0 = Math.random() * 0.7; quad(x, y - 0.68, z, 1.0, 1.15, side, u0, u0 + 0.22, [1, 0.9, 0.8], Math.random()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aPh', new THREE.Float32BufferAttribute(A, 1)); g.setIndex(I);
  const m = new THREE.ShaderMaterial({ uniforms: { uMap: { value: tex }, uT: SHU.uTime }, side: THREE.DoubleSide, transparent: true,
    vertexShader: 'attribute vec3 color; attribute float aPh; uniform float uT; varying vec2 vUv; varying vec3 vC; void main(){ float fr = step(0.5, fract(uT * 124.0 / 60.0 * 0.5 + aPh)); vUv = vec2(uv.x + sin(uT * 0.4 + aPh * 6.0) * 0.02, uv.y * 0.5 + (1.0 - fr) * 0.5); vC = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D uMap; varying vec2 vUv; varying vec3 vC; void main(){ vec4 c = texture2D(uMap, vUv); if (c.a < 0.5) discard; gl_FragColor = vec4(c.rgb * vC, 1.0); }' });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh); BKC.sil = mesh; }
function bkCrowdUpdate(dt) { if (BKC.photo) { bkPhotoUpdate(dt); return; } if (!BKC.bill) return; BKC.rainU.value = ENV.rain > 0.4 ? 1 : 0; const pos = BKC.bill.pos, sm = BKC.shadows, m = new THREE.Object3D();
  const cx = camera.position.x, cz = camera.position.z; for (const w of BKC.walkers) { w.x += w.v * dt; if (w.x > 60) w.x = -20; if (w.x < -20) w.x = 60; w.zo = w.zo || 0; const near = Math.abs(w.x - cx) < 2.2 && Math.abs(w.z + w.zo - cz) < 1.0; const want = near ? (w.z + w.zo >= cz ? cz + 1.05 - w.z : cz - 1.05 - w.z) : 0; w.zo += (want - w.zo) * Math.min(1, dt * 2.5); const zz = clamp(w.z + w.zo, -2.8, 2.8); pos.setXYZ(w.i, w.x, 0, zz); m.position.set(w.x, 0.015, zz); const s = BKC.rainU.value ? 0 : 0.55; m.scale.set(s, 1, s * 0.75 + 1e-4); m.updateMatrix(); sm.setMatrixAt(w.i, m.matrix); }
  { const i = BKC.waiterI, t = BK.t * 0.22 % 2, x = -6.5 + 5.6 * (t < 1 ? sstep(0, 1, t) : 1 - sstep(1, 2, t)); pos.setXYZ(i, x, 0, -1.62); m.position.set(x, 0.015, -1.62); m.scale.set(0.55, 1, 0.41); m.updateMatrix(); sm.setMatrixAt(i, m.matrix); }
  pos.needsUpdate = true; sm.instanceMatrix.needsUpdate = true; }

