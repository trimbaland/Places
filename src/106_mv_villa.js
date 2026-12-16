// ===================== 106 MALDIVES: THE OVERWATER VILLA (constants, textures, canvases, materials, the underwater light, helpers, the stilts,
// floors, walls and the thatched roof, the deck with its infinity pool, the sala, the steps down to the lagoon, the net over the water) =====================
// An invented overwater villa at the end of a curving boardwalk in a resort lagoon in Baa Atoll, late February (doy 50), lat 5.2, lon 73.1, tz 5:
// the sun sets about 18:20 a little right of straight ahead, into the open ocean beyond the reef.
// World: the floor and the deck y = 0, the lagoon MV.WL (-1.7) below, white sand about 1.5 m under that. -Z faces bearing 248 (WSW, the sunset,
// the reef ~460 m out and the ocean beyond); +Z runs back along the boardwalk to the resort's island (~210 m behind). The pavilion is x -4.6..4.6:
// the bedroom and living room z 0..8.4 (open to the deck along z = 0 under a deep thatched hip roof), the bathroom z 8.4..12.2. The deck runs
// x -9.6..9.6, z -7..0, with the infinity pool, loungers, a thatched sala for sunsets, a table for two and steps down to a landing on the water;
// a rope net hangs over the lagoon off its right-hand side. No sheets of its own: tiles are copied from other places (105), plus canvases.
const MV = { BEAR: 248, WL: -1.7,
  R: { x0: -4.6, x1: 4.6, z0: 0, z1: 8.4 }, BA: { z0: 8.4, z1: 12.2 }, BEAM: 2.75,
  ROOF: { x0: -5.9, x1: 5.9, z0: -1.7, z1: 13.4, y: 2.95, k: 0.85, th: 0.32 },
  D: { x0: -9.6, x1: 9.6, z0: -7.0, z1: 0 }, SL: { x0: -6.8, x1: -4.6 }, SR: { x0: 4.6, x1: 6.8 },
  P: { x0: -0.4, x1: 6.2, z0: -6.45, z1: -2.85, y: -0.05, fl: -1.15 },
  ST: { x0: -4.0, x1: -2.8, n: 7 }, LD: { x0: -4.4, x1: -2.4, z0: -10.0, y: -1.22 },
  SALA: { x0: -8.8, x1: -5.8, z0: -6.3, z1: -3.3 },
  NET: { x0: 9.6, x1: 12.6, z0: -6.4, z1: -2.4, y: -0.42 },
  glass: { x0: -0.55, x1: 0.55, z0: 0.7, z1: 2.7 },
  bed: [-2.3, 7.15], sofa: [2.5, 4.95], fans: [[2.5, 3.4], [-2.3, 6.6]], tub: [3.15, 10.3], dine: [-1.7, -5.95], loungers: [7.25, 8.55],
  ready: false };
const MVT = { ok: false, n: 0 }, MVT2 = { ok: false, n: 0 }, MVT3 = { ok: false, n: 0 }, MVI = {};
function mvRng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
// the roof's outer surface over (x, z): a hip roof of equal pitch is the eave height plus the pitch times the distance to the nearest eave
const mvRoofY = (x, z) => { const r = MV.ROOF; return r.y + r.k * Math.max(0, Math.min(x - r.x0, r.x1 - x, z - r.z0, r.z1 - z)); };
const mvLiningY = (x, z) => mvRoofY(x, z) - MV.ROOF.th;
// ---------- textures: all copied from other places (105), the shared library and the extra sheet, plus canvases ----------
function mvTexLoad() {
  if (typeof MV_TEXP === 'undefined') return null;
  const F = v => () => v, R = phRough;
  return (async () => {
    await phLoad(MV_TEXP, {
      // Ollie's two sheets (v73)
      thatchO: ['mvThatchT', { k: 0.9, rough: F(0.95), draw: phFilter('saturate(0.75) brightness(0.98)') }], ceilR: ['mvCeilT', { k: 0.7, rough: F(0.85) }],
      deckW: ['mvDeckT', { k: 0.6, rough: F(0.8), draw: phFilter('saturate(0.62) brightness(1.08) contrast(0.92)') }], teakO: ['mvTeakOT', { k: 0.2, rough: R(0.42, 0.12), draw: phFilter('saturate(0.66) brightness(0.9)') }],
      sandR: ['mvSandT', { k: 0.7, rough: F(0.96), draw: phFilter('saturate(0.5) brightness(1.04)') }], rubble: ['mvRubT', { k: 0.7, rough: F(0.95) }], grass: ['mvGrassT', { k: 0.4, rough: F(0.95) }],
      mosaic: ['mvPoolT', { k: 0.25, rough: F(0.2) }], coralS: ['mvCoralT', { k: 1.0, rough: F(0.92) }], mat: ['mvMatT', { k: 0.6, rough: F(0.95) }],
      cladW: ['mvCladT', { k: 0.5, rough: F(0.85) }], canvas: ['mvCanvT', { k: 0.45, rough: F(0.95), draw: phFilter('saturate(0.6) brightness(1.14)') }], ikat: ['mvIkatT', { k: 0.4, rough: F(0.95) }],
      // borrowed
      white: ['mvPlasT', { k: 0.08, rough: F(0.9), draw: phFilter('saturate(0.25) contrast(0.45) brightness(1.32)') }],
      wash: ['mvWashT', { k: 0.25, rough: F(0.88) }], oak: ['mvOakT', { k: 0.4, rough: R(0.64, 0.1), draw: phFilter('saturate(0.62) brightness(1.02)') }],
      cane: ['mvCaneT', { k: 0.9, rough: F(0.7) }], voile: ['mvVoileT', { k: 0.25, rough: F(0.95), draw: phFilter('saturate(0.4) brightness(1.18)') }],
      rope: ['mvRopeT', { k: 0.9, rough: F(0.95), draw: phFilter('grayscale(1) sepia(1) saturate(0.7) brightness(2.6) contrast(0.85)') }],
      stripe: ['mvStripeT', { k: 0.35, rough: F(0.9) }], leatherI: ['mvLeathT', { k: 0.35, rough: F(0.55) }], bedlin: ['mvBedT', { k: 0.4, rough: F(0.95) }],
      canopy: ['mvCanopyT', { k: 0.6, rough: F(0.95) }],
      linen: ['mvLinenT', { k: 0.4, rough: F(0.95) }], rattan: ['mvRattanT', { k: 1.0, rough: F(0.8) }], marble: ['mvMarbT', { k: 0.3, rough: F(0.12) }],
      brass: ['mvBrassT', { k: 0.6, fine: 2, rough: (i, L) => clamp(0.3 + (0.48 - L) * 0.6, 0.18, 0.5) }]
    }, MVT);
    await phLoad(EX_TEXP, { terrazzo: ['mvTerrT', { k: 0.3, rough: F(0.22) }], teak: ['mvTeakT', { k: 0.18, rough: R(0.42, 0.12), draw: phFilter('saturate(0.5) brightness(1.06)') }], palm: ['mvPalmT', { k: 1.3, rough: F(0.9) }] }, MVT2);
    for (const k of ['figs', 'frond', 'crown', 'tree', 'pandan', 'frangi']) { const im = MV_TEXP[k] ? await kitImg(MV_TEXP[k]) : null; if (im) { MVI[k] = im; PH_IMG['mv_' + k] = im; } }
    if (!TEX.mvThatchT) mvThatchTex();   // the canvas thatch, if the sheet's tile is missing
  })();
}
// ---------- canvases: dried palm thatch, the rope net, a palm frond, the atoll chart, the cards and the book ----------
// thatch: courses of dried coconut-palm leaves, each course lying over the one below with a shadow under its ragged ends (tileable)
function mvThatchTex() {
  const S = 512, [c, g] = kitCv(S, S), rng = mvRng(41); g.fillStyle = '#6e604c'; g.fillRect(0, 0, S, S); const CH = 64;
  const strand = (x, y0, y1, w, colr) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { g.strokeStyle = colr; g.lineWidth = w; g.beginPath(); g.moveTo(x + dx, y0 + dy); g.lineTo(x + dx + (rng() - 0.5) * 5, (y0 + y1) / 2 + dy); g.lineTo(x + dx + (rng() - 0.5) * 9, y1 + dy); g.stroke(); } };
  for (let ci = 8; ci >= 1; ci--) { const yTop = (ci - 1) * CH - 14, yEnd = ci * CH + 6;
    // the shadow this course throws on the one below, just under its ends
    const gr = g.createLinearGradient(0, yEnd - 6, 0, yEnd + 16); gr.addColorStop(0, 'rgba(20,14,8,0.6)'); gr.addColorStop(1, 'rgba(20,14,8,0)'); g.fillStyle = gr; g.fillRect(0, yEnd - 6, S, 22); if (yEnd + 16 > S) { g.save(); g.translate(0, -S); g.fillRect(0, yEnd - 6, S, 22); g.restore(); }
    for (let k = 0; k < 520; k++) { const x = rng() * S, l = 0.75 + rng() * 0.35, h = 28 + rng() * 22, s = 18 + rng() * 26, L = 30 + rng() * 34, a = (0.85 + rng() * 0.15).toFixed(2);
      const y0 = yTop + rng() * 10, y1 = y0 + (yEnd - y0) * l + rng() * 10; strand(x, y0, y1, 0.8 + rng() * 2.4, `hsla(${h.toFixed(0)},${s.toFixed(0)}%,${L.toFixed(0)}%,${a})`); }
    // a few darker, older leaves and bleached ones
    for (let k = 0; k < 60; k++) { const x = rng() * S, y0 = yTop + rng() * 20, y1 = yEnd - rng() * 10; strand(x, y0, y1, 1.2 + rng() * 1.6, rng() < 0.5 ? 'rgba(70,58,44,0.8)' : 'rgba(214,204,182,0.75)'); } }
  phTile('mvThatchT', c, { k: 1.6, rough: () => 0.95 });
}
function mvCanvasTex() {
  // the rope net: a square mesh of manila rope, 10 cm to a mesh, knotted at the crossings (a tile is 0.4 m), alpha for alpha-to-coverage
  { const S = 256, [c, g] = kitCv(S, S); g.clearRect(0, 0, S, S); const m = S / 4, w = 7;
    for (let i = 0; i <= 4; i++) for (const ax of [0, 1]) { const p = i * m; const gr = ax ? g.createLinearGradient(p - w, 0, p + w, 0) : g.createLinearGradient(0, p - w, 0, p + w);
      gr.addColorStop(0, 'rgba(120,96,62,0)'); gr.addColorStop(0.2, 'rgba(150,122,82,1)'); gr.addColorStop(0.5, 'rgba(206,182,138,1)'); gr.addColorStop(0.8, 'rgba(140,112,74,1)'); gr.addColorStop(1, 'rgba(120,96,62,0)'); g.fillStyle = gr;
      if (ax) g.fillRect(p - w, 0, 2 * w, S); else g.fillRect(0, p - w, S, 2 * w); }
    // the lay of the rope: little diagonal twists
    g.strokeStyle = 'rgba(90,70,44,0.55)'; g.lineWidth = 1.2; for (let i = 0; i <= 4; i++) for (let k = 0; k < S; k += 6) { const p = i * m; g.beginPath(); g.moveTo(p - 5, k); g.lineTo(p + 5, k + 4); g.stroke(); g.beginPath(); g.moveTo(k, p - 5); g.lineTo(k + 4, p + 5); g.stroke(); }
    for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const gr = g.createRadialGradient(i * m - 2, j * m - 2, 1, i * m, j * m, 11); gr.addColorStop(0, '#e0c89c'); gr.addColorStop(0.7, '#9a7a4e'); gr.addColorStop(1, 'rgba(110,86,54,0)'); g.fillStyle = gr; g.beginPath(); g.arc(i * m, j * m, 11, 0, TAU); g.fill(); }
    const t = alphaMipTex(c, 0.5); t.wrapS = t.wrapT = THREE.RepeatWrapping; TEX.mvNet = t; }
  // a coconut-palm frond: the midrib along u, leaflets out to both edges sloping towards the tip (v: 0 one edge, 0.5 the rib, 1 the other)
  { const W = 512, H = 128, [c, g] = kitCv(W, H), rng = mvRng(9); g.clearRect(0, 0, W, H);
    for (let x = 14; x < W - 4; x += 3.2) { const t = x / W, len = 60 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.04)), 0.6) * (0.85 + rng() * 0.3), dead = rng() < 0.06;
      for (const s of [-1, 1]) { if (rng() < 0.04) continue; const ang = (0.5 + 0.25 * t) * (0.9 + rng() * 0.2), ex = x + Math.cos(ang) * len, ey = 64 + s * Math.sin(ang) * len, L = 22 + rng() * 14;
        g.strokeStyle = dead ? `hsl(42,45%,${(46 + rng() * 14).toFixed(0)}%)` : `hsl(${(88 + rng() * 22).toFixed(0)},${(38 + rng() * 20).toFixed(0)}%,${L.toFixed(0)}%)`; g.lineWidth = 2.2 + rng() * 1.2; g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + (ex - x) * 0.4, 64 + s * len * 0.25, ex, ey); g.stroke(); } }
    g.strokeStyle = '#8a8a4a'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 64); g.lineTo(W, 64); g.stroke();
    TEX.mvFrond = MVI.frond ? kitImgTex(MVI.frond) : alphaMipTex(c, 0.5); TEX.mvFrondPh = !!MVI.frond; }   // Ollie's frond, straightened along its rib by mv_extra.py
  // a chart of the atoll (an old-style print in a frame): sepia paper, the reef rings, islands, soundings, a compass rose
  { const W = 640, H = 480, [c, g] = kitCv(W, H), rng = mvRng(3); const bg = g.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 420); bg.addColorStop(0, '#efe2c2'); bg.addColorStop(1, '#cdb88c'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    for (let k = 0; k < 9; k++) { const cx = 90 + rng() * 460, cy = 80 + rng() * 320, r = 18 + rng() * 46; g.fillStyle = 'rgba(120,170,170,0.35)'; g.beginPath(); g.ellipse(cx, cy, r * 1.4, r, rng() * 3, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(70,90,90,0.8)'; g.setLineDash([3, 3]); g.lineWidth = 1.2; g.stroke(); g.setLineDash([]); g.fillStyle = '#a89058'; g.beginPath(); g.ellipse(cx + r * 0.3, cy, r * 0.35, r * 0.18, rng() * 3, 0, TAU); g.fill(); g.strokeStyle = '#5a4a2a'; g.lineWidth = 1; g.stroke(); }
    g.strokeStyle = 'rgba(60,80,90,0.7)'; g.lineWidth = 2; g.beginPath(); g.ellipse(W / 2, H / 2 + 10, 270, 185, 0.2, 0, TAU); g.stroke();
    g.fillStyle = 'rgba(70,60,40,0.75)'; g.font = 'italic 11px Georgia, serif'; for (let k = 0; k < 40; k++) g.fillText(String(Math.floor(4 + rng() * 30)), 40 + rng() * 560, 40 + rng() * 400);
    g.fillStyle = '#3a3020'; g.font = 'italic 34px Georgia, serif'; g.textAlign = 'center'; g.fillText('Maalhosmadulu', W / 2, 52); g.font = '15px Georgia, serif'; g.fillText('BAA ATOLL  ·  MALDIVE ISLANDS', W / 2, 76);
    const rx = 560, ry = 400; g.strokeStyle = '#5a4a2a'; g.lineWidth = 1; for (let k = 0; k < 16; k++) { const a = k * TAU / 16, r = k % 4 === 0 ? 46 : k % 2 ? 18 : 30; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.sin(a) * r, ry - Math.cos(a) * r); g.stroke(); }
    g.beginPath(); g.arc(rx, ry, 22, 0, TAU); g.stroke(); g.font = '13px Georgia, serif'; g.fillText('N', rx, ry - 52);
    g.strokeStyle = '#3a3020'; g.lineWidth = 3; g.strokeRect(10, 10, W - 20, H - 20); TEX.mvChart = canvasTex(c); }
  // cards: the welcome card on the bed, the turn-down card, the menu at the table for two
  const card = (lines, w, h) => { const [c, g] = kitCv(w, h); g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8a860'; g.lineWidth = 3; g.strokeRect(8, 8, w - 16, h - 16); g.textAlign = 'center'; g.fillStyle = '#3a3428';
    let y = h * 0.3; for (const [txt, f, dy] of lines) { g.font = f; g.fillText(txt, w / 2, y); y += dy; } return canvasTex(c); };
  TEX.mvWelcome = card([['Welcome to the island,', 'italic 30px Georgia, serif', 40], ['Mr Trimble', 'italic 38px Georgia, serif', 46], ['The sunset is at 18:20 · your sala is ready', '16px Georgia, serif', 0]], 512, 256);
  TEX.mvTDcard = card([['Sleep well, Mr Trimble', 'italic 32px Georgia, serif', 44], ['Tomorrow: the mantas at Hanifaru Bay', '18px Georgia, serif', 26], ['the boat leaves the jetty at seven', '18px Georgia, serif', 0]], 512, 256);
  TEX.mvMenu = card([['Sunset dinner for two', 'italic 30px Georgia, serif', 40], ['Reef fish in banana leaf · coconut rice', '17px Georgia, serif', 26], ['Mango and lime · Champagne', '17px Georgia, serif', 0]], 512, 300);
  // a paperback left face-down on the lounger
  { const [c, g] = kitCv(256, 384); g.fillStyle = '#26324a'; g.fillRect(0, 0, 256, 384); g.fillStyle = '#d8c48c'; g.textAlign = 'center'; g.font = 'italic 40px Georgia, serif'; g.fillText('Rebecca', 128, 150); g.font = '15px Georgia, serif'; g.fillText('DAPHNE DU MAURIER', 128, 188);
    g.strokeStyle = '#d8c48c'; g.lineWidth = 2; g.strokeRect(18, 18, 220, 348); TEX.mvBook = canvasTex(c); }
  // a coffee-table book on the low table
  { const [c, g] = kitCv(384, 256); g.fillStyle = '#e8e0d0'; g.fillRect(0, 0, 384, 256); g.fillStyle = '#2a6a7a'; g.fillRect(0, 150, 384, 106); g.fillStyle = '#1a2a2a'; g.textAlign = 'center'; g.font = '700 30px Helvetica, Arial, sans-serif'; g.fillText('ATOLL', 192, 70); g.font = '14px Helvetica, Arial, sans-serif'; g.fillText('THE REEFS OF THE MALDIVES', 192, 100); TEX.mvBook2 = canvasTex(c); }
}
// ---------- shared GLSL: value noise, the underwater light (attenuation along the path through the water, in-scatter), caustics ----------
const MV_NOISE = `
float mvH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float mvN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mvH(i), mvH(i + vec2(1.0, 0.0)), f.x), mix(mvH(i + vec2(0.0, 1.0)), mvH(i + vec2(1.0, 1.0)), f.x), f.y); }
// caustics: the zero crossings of the difference of two drifting fields make the web; the line widens and dims with the pixel footprint
float mvCaus(vec2 p, float t, float fw) {
  float a = mvN(p * 1.7 + vec2(t * 0.31, t * 0.22)) + 0.5 * mvN(p * 3.4 - vec2(t * 0.27, -t * 0.35));
  float b = mvN(p * 1.6 + vec2(-t * 0.26, t * 0.29) + 7.3) + 0.5 * mvN(p * 3.1 + vec2(t * 0.33, t * 0.21) + 3.1);
  float d = a - b, w = 0.07 + fw * 2.5; return exp(-d * d / (w * w)) * (0.07 / w); }
`;
const MV_UW_PARS = 'uniform vec3 uMvAbs; uniform vec3 uMvScat; uniform vec3 uMvAbsP; uniform vec3 uMvScatP; uniform vec4 uMvUL[4]; uniform float uMvULk; uniform float uMvPoolL; uniform float uMvNight; uniform float uMvPoolSky;\n';
// Every material below a water line takes this: the light from it reaches the eye through `path` metres of water (the refracted ray from the
// surface down to it), and the sun reached it through its depth; what is lost is replaced by the water's own scattered colour. Lamps under the deck
// and in the pool light it after dark. The lagoon's level is MV.WL, the pool's MV.P.y.
function mvUW(mat, wl, pool, caus) {
  if (!mat || mat.userData.mvUW) return mat; mat.userData.mvUW = true; const ob = mat.onBeforeCompile, key = mat.customProgramCacheKey, A = pool ? 'uMvAbsP' : 'uMvAbs', S = pool ? 'uMvScatP' : 'uMvScat', W = wl.toFixed(3);
  mat.onBeforeCompile = sh => { ob(sh);
    let fs = sh.fragmentShader.replace('uniform float uCanyon;', MV_UW_PARS + (sh.fragmentShader.indexOf('float mvCaus(') < 0 ? MV_NOISE : '') + 'uniform float uCanyon;');
    if (caus) fs = fs.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{ float wd = ${W} - vWPos.y; float fwc = length(fwidth(vWPos.xz)); float ck = 0.0; if (wd > 0.0 && wd < 9.0 && uSunDir.y > 0.0) ck = mvCaus(vWPos.xz + vec2(vWPos.y * 0.21), uTime, fwc) * smoothstep(0.0, 0.25, wd) * (1.0 - smoothstep(4.0, 9.0, wd)) * smoothstep(0.0, 0.3, uSunDir.y);
  reflectedLight.directDiffuse *= 1.0 + ck * ${pool ? '0.5' : '1.1'}; }`);
    fs = fs.replace('#include <tonemapping_fragment>', `{ float wd = ${W} - vWPos.y;
  vec3 lampL = vec3(0.0); ${pool ? 'lampL = vec3(0.35, 0.9, 1.0) * uMvPoolL * (0.6 + 0.4 * smoothstep(-1.3, -0.2, vWPos.y)) + vec3(0.55, 0.85, 0.9) * uMvPoolSky;' : 'if (uMvULk > 0.0) for (int i = 0; i < 4; i++) { vec4 q = uMvUL[i]; vec3 d = vWPos - q.xyz; lampL += vec3(0.35, 0.95, 1.0) * q.w / (1.0 + dot(d, d) * 0.6); } lampL *= uMvULk;'}
  if (wd > 0.0) { vec3 Vd = vWPos - cameraPosition; float ci = clamp(-Vd.y / max(length(Vd), 1e-4), 0.0, 1.0); float st = sqrt(max(1.0 - ci * ci, 0.0)) / 1.333, ct = sqrt(max(1.0 - st * st, 0.04));
    vec3 T = exp(-${A} * (wd / ct)); float sy = max(uSunDir.y, 0.06), ss = sqrt(max(1.0 - sy * sy, 0.0)) / 1.333; vec3 Ts = exp(-${A} * (wd / sqrt(max(1.0 - ss * ss, 0.04))));
    gl_FragColor.rgb = (gl_FragColor.rgb * mix(vec3(1.0), Ts, 0.8) * (1.0 - 0.8 * uMvNight * smoothstep(0.0, 0.5, wd)) + diffuseColor.rgb * lampL) * T + (${S} + lampL * 0.06) * (vec3(1.0) - T); } }
#include <tonemapping_fragment>`);
    sh.fragmentShader = fs; };
  mat.customProgramCacheKey = () => key() + 'U' + (pool ? 'p' : '') + (caus ? 'c' : '') + W;
  return mat; }
function mvUWInit() {
  if (!SHU.uMvAbs) Object.assign(SHU, { uMvAbs: { value: new THREE.Vector3(0.85, 0.25, 0.24) }, uMvScat: { value: new THREE.Vector3(0, 0.02, 0.04) }, uMvAbsP: { value: new THREE.Vector3(0.4, 0.075, 0.055) },
    uMvScatP: { value: new THREE.Vector3(0, 0.02, 0.03) }, uMvUL: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -50, 0, 0)) }, uMvULk: { value: 0 }, uMvPoolL: { value: 0 }, uMvNight: { value: 0 }, uMvEave: { value: 0 }, uMvPoolSky: { value: 0 } }); }
// ---------- materials ----------
function mvMats() {
  mvUWInit();
  const nw = { noWet: true, key: 'mvp' }, S = (n, c, r, x, k) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.85 : r, metalness: 0, tile: 1 }, x || {}), k ? { noWet: true, key: k } : nw);
  const TM = (n, t, tile, x, fb, popt) => kitTM(n, t, Object.assign({ tile }, x || {}), Object.assign({ noWet: true, key: 'mvt' }, popt || {}), fb);
  // timber (v73, Ollie's sheet): weathered deck boards (a board every 0.153 m in a 0.612 m tile: mvPlanks lines each plank up with one board),
  // whitewashed vertical boards outside, oiled teak for posts, beams and furniture, pale oak boards inside
  { const m = TM('mvDeck', 'mvDeckT', 0.612, { color: 0xf4ece4, vertexColors: true, envMapIntensity: 0.5 }, 0xa89880, { key: 'mvdeck' }); if (m && m.normalScale) m.normalScale.set(0.6, 0.6); }
  TM('mvDeckL', 'mvDeckT', 0.612, { color: 0xf4ece4, envMapIntensity: 0.4 }, 0xa89880, { key: 'mvdeckl' });
  TM('mvClad', 'mvCladT', 0.72, { color: 0xfffaf4, envMapIntensity: 0.4 }, 0xe8e2d8, { key: 'mvclad' });
  TM('mvPost', 'mvTeakOT', 0.9, { color: 0xb8a898, envMapIntensity: 0.4 }, 0x6a5444); TM('mvTeak', 'mvTeakOT', 0.6, { color: 0xf2e2d2, envMapIntensity: 0.6 }, 0x8a5a38);
  { const m = TM('mvFloor', 'mvOakT', 1.4, { color: 0xfff4e6, vertexColors: true, envMapIntensity: 0.55 }, 0xc8b49a, { key: 'mvfloor' }); if (m && m.normalScale) m.normalScale.set(0.5, 0.5); }
  TM('mvTerr', 'mvTerrT', 0.9, { color: 0xfffaf2, envMapIntensity: 0.7 }, 0xe0dad0); TM('mvPlas', 'mvPlasT', 2.0, { color: 0xfffaf2, envMapIntensity: 0.5 }, 0xf2ece2);
  TM('mvLining', 'mvCeilT', 1.2, { color: 0xfff4e4, envMapIntensity: 0.3, side: THREE.DoubleSide }, 0xc8a878, { key: 'mvlin' });
  // the thatch: sun-bleached on the slopes, darker and browner low down and at the eaves, with patches of newer and older leaves
  TM('mvThatch', 'mvThatchT', 1.0, { color: 0xc8b4a0, envMapIntensity: 0.25 }, 0x8a7a5e, { key: 'mvthatch', fragPars: MV_NOISE + 'uniform float uMvEave;\n', afterEmissive: `totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.6, 0.3) * uMvEave * (0.25 + 0.75 * (1.0 - smoothstep(0.0, 2.4, vWPos.y - (${MV.ROOF.y.toFixed(2)}))));`, afterMap: `{ vec3 wp = vWPos; float n = mvN(wp.xz * 0.35 + wp.y * 0.2) * 0.6 + mvN(wp.xz * 1.3 - wp.y) * 0.4;
  diffuseColor.rgb *= mix(vec3(0.82, 0.78, 0.72), vec3(1.08, 1.04, 0.98), n); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.78, 0.72, 0.62), (1.0 - smoothstep(0.0, 1.6, wp.y - ${MV.ROOF.y.toFixed(2)})) * 0.5); }` });
  S('mvThatchR', 0x5e5040, 0.95, { envMapIntensity: 0.2 });
  // glass, frames, fittings
  S('mvGlass', 0xdfeaee, 0.03, { transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 1.4 });
  S('mvGlassF', 0xc8e6e2, 0.02, { transparent: true, opacity: 0.18, depthWrite: false, cast: false, receive: false, envMapIntensity: 1.6 });
  S('mvFrame', 0x2a2420, 0.45, { metalness: 0.3, envMapIntensity: 0.6 }); S('mvSteel', 0xd8dcde, 0.18, { metalness: 1, envMapIntensity: 1.0 }); S('mvChrome', 0xe8eaec, 0.08, { metalness: 1, envMapIntensity: 1.2 });
  TM('mvBrass', 'mvBrassT', 0.4, { metalness: 0.85, envMapIntensity: 1.0 }, 0xc8a464); S('mvBlack', 0x161412, 0.4); S('mvIron', 0x24201c, 0.5, { metalness: 0.4 });
  // under the deck: piles (wet below the waterline, green-black slime and barnacles), bearers and joists
  { const m = TM('mvPile', 'mvPlasT', 1.1, { color: 0x9eacb0, envMapIntensity: 0.3 }, 0x9eacb0, { key: 'mvpile', fragPars: MV_NOISE, afterMap: `{ float wy = vWPos.y - (${MV.WL.toFixed(2)}); float nb = mvN(vec2(atan(vWPos.z, vWPos.x) * 3.0, 0.5)) * 0.12 + mvN(vWPos.xz * 3.0) * 0.08;
  float alg = 1.0 - smoothstep(0.1 + nb, 0.42 + nb, wy); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.06, 0.08, 0.045) * (0.8 + 0.5 * mvN(vWPos.xz * 9.0 + wy * 6.0)), alg * 0.85);
  float bar = (1.0 - smoothstep(-0.2, 0.05, wy)) * smoothstep(0.62, 0.7, mvN(vec2(atan(vWPos.z, vWPos.x) * 12.0, wy * 14.0))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.48, 0.42), bar * 0.6); }` }); mvUW(m, MV.WL, false, true); }
  S('mvBearer', 0x3c3026, 0.85, { envMapIntensity: 0.2 });
  { const m = S('mvSteelU', 0xd0d4d6, 0.2, { metalness: 1, envMapIntensity: 0.9 }, 'mvsteelu'); mvUW(m, MV.WL, false, false); }
  // the pool: a pale stone mosaic under the water (2.5 cm tiles), coping in terrazzo, the infinity edge's dark stone
  // the mosaic is projected in world space (9 chips of 2.5 cm to a 0.225 m tile) so the steps' overlapping faces draw the same chips and never flicker
  { const m = TM('mvPoolL', 'mvPoolT', 0.225, { color: 0xf4ffff, envMapIntensity: 0.4, normalMap: null }, 0x9cc4c4, { key: 'mvpooll', mapFrag: `#ifdef USE_MAP
  { vec3 nW = normalize(cross(dFdx(vWPos), dFdy(vWPos))); vec2 q = abs(nW.y) > 0.7 ? vWPos.xz : (abs(nW.x) > 0.5 ? vWPos.zy : vWPos.xy); vec4 texelColor = mapTexelToLinear(texture2D(map, q / 0.225)); diffuseColor *= texelColor; }
#endif` });
    mvUW(m, MV.P.y, true, true); }
  { const m = S('mvPoolD', 0x24302e, 0.3, { envMapIntensity: 0.6 }, 'mvpoold'); mvUW(m, MV.P.y - 0.33, true, false); }
  TM('mvCope', 'mvTerrT', 0.8, { color: 0xf8f2e8, envMapIntensity: 0.6 }, 0xe8e2d8);
  // upholstery and soft things
  TM('mvLinen', 'mvLinenT', 0.4, { color: 0xfffcf6, envMapIntensity: 0.4 }, 0xf4f0e8); TM('mvLinenS', 'mvLinenT', 0.4, { color: 0xe8dcc8, envMapIntensity: 0.4 }, 0xd8ccb8);
  TM('mvBed', 'mvBedT', 0.5, { color: 0xffffff, envMapIntensity: 0.45 }, 0xf8f8f6); TM('mvWeave', 'mvIkatT', 0.42, { envMapIntensity: 0.4 }, 0x3a4a80);
  TM('mvStripe', 'mvStripeT', 0.42, { envMapIntensity: 0.4 }, 0x6a8ab0); TM('mvSisal', 'mvMatT', 0.9, { envMapIntensity: 0.3 }, 0xc8b490);
  TM('mvCanvas', 'mvCanvT', 0.5, { envMapIntensity: 0.35 }, 0xe8dcc4); TM('mvCoralS', 'mvCoralT', 1.1, { color: 0xfffcf6, envMapIntensity: 0.3 }, 0xe8e0d0);
  TM('mvRattan', 'mvRattanT', 0.3, { color: 0xf6e6c8, envMapIntensity: 0.4, side: THREE.DoubleSide }, 0xb8945c); TM('mvCane', 'mvCaneT', 0.12, { color: 0xffffff, envMapIntensity: 0.4 }, 0xc8a46a);
  TM('mvLeath', 'mvLeathT', 0.5, { envMapIntensity: 0.5 }, 0xe8dcc4); TM('mvRope', 'mvRopeT', 0.12, { envMapIntensity: 0.3 }, 0xb89c70);
  TM('mvVoile', 'mvVoileT', 0.9, { color: 0xfaf6ee, transparent: true, opacity: 0.66, side: THREE.DoubleSide, envMapIntensity: 0.3, depthWrite: false }, 0xf4f0e8, { key: 'mvvoile' });
  S('mvTowel', 0xfbfaf6, 0.98, { envMapIntensity: 0.3 }); S('mvTowelB', 0x3a6a8a, 0.96, { envMapIntensity: 0.3 });
  stdMat('mvNet', { map: TEX.mvNet, color: col(0xffffff), roughness: 0.92, alphaTest: 0.5, side: THREE.DoubleSide, tile: 0.4 }, { noWet: true, key: 'mvnet', a2c: true });
  // ceramics, stone, the mirror, glassware, food
  S('mvCeram', 0xfbfbf8, 0.12, { envMapIntensity: 0.9 }); TM('mvMarb', 'mvMarbT', 0.8, { envMapIntensity: 0.9 }, 0xf0eeea); TM('mvStone', 'mvDeckT', 0.612, { color: 0xe8ded4, envMapIntensity: 0.35 }, 0xa89880); S('mvStoneD', 0x3a3c38, 0.3, { envMapIntensity: 0.6 });
  S('mvMirror', 0xffffff, 0.0, { metalness: 1, envMapIntensity: 0.9 }, 'mvmirror'); S('mvCrys', 0xeef4f6, 0.04, { metalness: 0.1, transparent: true, opacity: 0.4, depthWrite: false, envMapIntensity: 1.6 });
  S('mvChamp', 0x1e3a22, 0.08, { envMapIntensity: 1.2 }); S('mvGold', 0xd4ae64, 0.3, { metalness: 0.9, envMapIntensity: 1.0 }); S('mvFoil', 0xc8a050, 0.35, { metalness: 0.9 });
  S('mvCoco', 0x6a4a2a, 0.95, { envMapIntensity: 0.2 }); S('mvCocoG', 0x7a8a30, 0.6, { envMapIntensity: 0.3 }); S('mvCocoW', 0xf6f0e2, 0.6); S('mvStraw', 0x2a6a4a, 0.5);
  S('mvChoc', 0x3a2016, 0.5); S('mvFruitY', 0xf2a628, 0.5); S('mvFruitO', 0xe86a2a, 0.5); S('mvLime', 0x6aa832, 0.5); S('mvHib', 0xd42a3a, 0.6, { side: THREE.DoubleSide });
  S('mvShellW', 0xf2e8da, 0.45); S('mvShellP', 0xe8b8a8, 0.45); S('mvCoral', 0xece2d6, 0.8); S('mvMask', 0x1a5a7a, 0.3); S('mvFin', 0x1a1a1c, 0.4); S('mvStrawH', 0xd8c08a, 0.9);
  stdMat('mvPaperC', { map: TEX.mvChart, color: col(0xffffff), roughness: 0.85 }, { noWet: true, key: 'mvpaper' }); stdMat('mvCardW', { map: TEX.mvWelcome, color: col(0xffffff), roughness: 0.8 }, { noWet: true, key: 'mvpaper' });
  stdMat('mvCardT', { map: TEX.mvTDcard, color: col(0xffffff), roughness: 0.8 }, { noWet: true, key: 'mvpaper' }); stdMat('mvCardM', { map: TEX.mvMenu, color: col(0xffffff), roughness: 0.8 }, { noWet: true, key: 'mvpaper' });
  stdMat('mvBookC', { map: TEX.mvBook, color: col(0xffffff), roughness: 0.7 }, { noWet: true, key: 'mvpaper' }); stdMat('mvBook2', { map: TEX.mvBook2, color: col(0xffffff), roughness: 0.7 }, { noWet: true, key: 'mvpaper' });
  if (MVI.figs) stdMat('mvFigs', { map: kitImgTex(MVI.figs), color: col(0xffffff), roughness: 0.6, transparent: true, alphaTest: 0.4 }, { noWet: true, key: 'mvfigs' });
  // light: bulbs, woven shades, candle flames and wax, lantern glass
  S('mvBulb', 0xfff2d8, 0.4, { emissive: col(0xffd8a0), emissiveIntensity: 0 }); S('mvShade', 0xf4e6cc, 0.9, { emissive: col(0xffc890), emissiveIntensity: 0, side: THREE.DoubleSide });
  stdMat('mvShadeW', { map: TEX.mvRattanT ? TEX.mvRattanT.map : null, color: col(0xf6e2c0), roughness: 0.85, emissive: col(0xffb878), emissiveIntensity: 0, side: THREE.DoubleSide, tile: 0.25 }, { noWet: true, key: 'mvshadew' });
  S('mvFlame', 0xffc070, 0.5, { emissive: col(0xffa040), emissiveIntensity: 0, cast: false }); S('mvWax', 0xf6eedc, 0.6, { emissive: col(0xffd8a0), emissiveIntensity: 0 });
  S('mvLantG', 0xf4eee0, 0.05, { transparent: true, opacity: 0.25, depthWrite: false, envMapIntensity: 1.4, emissive: col(0xffc890), emissiveIntensity: 0, cast: false });
  S('mvLED', 0xfff4e0, 0.5, { emissive: col(0xffe0b8), emissiveIntensity: 0, cast: false });
}
// ---------- geometry helpers ----------
function mvBox(B, mat, x0, x1, y0, y1, z0, z1, o) { const g = boxG(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)); return B.add(g, mat, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), o); }
// planks along z between x0..x1 and z0..z1, their tops at yt, cut round holes [[x0, x1, z0, z1], ...]; each plank a slightly different tint
function mvPlanks(B, mat, x0, x1, z0, z1, yt, o) { o = o || {}; const w = o.w || 0.145, gp = o.gap || 0.008, th = o.th || 0.035, holes = o.holes || [], pitch = w + gp, n = Math.floor((x1 - x0 + gp) / pitch), off = (x1 - x0 - (n * pitch - gp)) / 2, rng = mvRng(o.seed || 5);
  for (let i = 0; i < n; i++) { const xa = x0 + off + i * pitch, xb = xa + w, xm = (xa + xb) / 2; let segs = [[z0, z1]];
    for (const h of holes) if (xb > h[0] && xa < h[1]) segs = segs.flatMap(s => { const r = []; if (h[2] > s[0]) r.push([s[0], Math.min(s[1], h[2])]); if (h[3] < s[1]) r.push([Math.max(s[0], h[3]), s[1]]); return r; });
    for (const [a, b] of segs) if (b - a > 0.05) { const t = 0.88 + rng() * 0.2, c = new THREE.Color(t, t * (0.97 + rng() * 0.04), t * (0.94 + rng() * 0.06)); B.add(boxG(w, th, b - a), mat, mtx(xm, yt - th / 2, (a + b) / 2), { uvOff: [rng() * 7, o.board ? Math.floor(rng() * 40) * o.board : rng() * 7], color: c }); } } }
// a hip roof of thatch over x0..x1, z0..z1 with its eaves at y, pitch k (rise per run) and thickness th: { out, inn, edge } geometries (the outer
// thatch, the inner lining, the band round the eaves). The surface sags a little between the hips and the eave line is ragged, as real thatch is.
function mvHipGeo(x0, x1, z0, z1, y, k, th, o) { o = o || {}; const hw = Math.min(x1 - x0, z1 - z0) / 2, sl = Math.hypot(1, k), ns = o.ns || 20, nt = o.nt || 7, jit = o.jit === undefined ? 0.04 : o.jit, sag = o.sag === undefined ? 0.05 : o.sag, rng = mvRng(o.seed || 7);
  const C = [[x0, z0, 1, 1], [x1, z0, -1, 1], [x1, z1, -1, -1], [x0, z1, 1, -1]], outs = [], inns = [], edges = [];
  for (const [ia, ib] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const A = C[ia], Bc = C[ib], ex = Bc[0] - A[0], ez = Bc[1] - A[1], L = Math.hypot(ex, ez), ux = ex / L, uz = ez / L, mx = (A[0] + Bc[0]) / 2, mz = (A[1] + Bc[1]) / 2;
    const nrm = new THREE.Vector3(uz * k, 1, -ux * k).normalize(), nsL = Math.max(4, Math.round(ns * L / 12)), P = (s, t) => { const ax = A[0] + A[2] * hw * t, az = A[1] + A[3] * hw * t, bx = Bc[0] + Bc[2] * hw * t, bz = Bc[1] + Bc[3] * hw * t; return [ax + (bx - ax) * s, y + k * hw * t, az + (bz - az) * s]; };
    const po = [], uv = [], idx = [], W = nsL + 1;
    for (let j = 0; j <= nt; j++) for (let i = 0; i <= nsL; i++) { const s = i / nsL, t = j / nt, p = P(s, t), inner = i > 0 && i < nsL && j < nt, d = inner ? jit * (rng() - 0.5) * 2 * (j === 0 ? 0.6 : 1) - sag * Math.sin(PI * s) * Math.sin(PI * t) : 0;
      po.push(p[0] + nrm.x * d, p[1] + nrm.y * d + (j === 0 && inner ? (rng() - 0.5) * 0.06 : 0), p[2] + nrm.z * d); uv.push((p[0] - mx) * ux + (p[2] - mz) * uz, t * hw * sl); }
    for (let j = 0; j < nt; j++) for (let i = 0; i < nsL; i++) { const a = j * W + i, b = (j + 1) * W + i, c = (j + 1) * W + i + 1, d = j * W + i + 1; idx.push(a, b, c, a, c, d); }
    const mk = (pos, ix) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv.slice(), 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
    outs.push(mk(po, idx)); const pin = po.map((v, i) => i % 3 === 1 ? v - th : v), rix = []; for (let q = 0; q < idx.length; q += 3) rix.push(idx[q], idx[q + 2], idx[q + 1]); inns.push(mk(pin, rix));
    // the band round the eave: from the outer eave line down to the inner one
    const ep = [], eu = [], ei = []; for (let i = 0; i <= nsL; i++) { const o3 = i * 3; ep.push(po[o3], po[o3 + 1], po[o3 + 2], pin[o3], pin[o3 + 1], pin[o3 + 2]); eu.push(uv[i * 2], th, uv[i * 2], 0); }
    for (let i = 0; i < nsL; i++) { const a = i * 2, b = (i + 1) * 2, c = (i + 1) * 2 + 1, d = i * 2 + 1; ei.push(a, b, c, a, c, d); }
    const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(ep, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(eu, 2)); ge.setIndex(ei); ge.computeVertexNormals(); edges.push(ge); }
  const go = mergeGeos(outs), gi = mergeGeos(inns), ge2 = mergeGeos(edges); for (const g of [go, gi, ge2]) g.userData.metric = true;
  return { out: go, inn: gi, edge: ge2, hw, ridge: [[x0 + hw, y + k * hw, z0 + hw], [x1 - hw, y + k * hw, z1 - hw]], corners: C.map(c => [c[0], y, c[1], c[2], c[3]]) }; }
// the thatch, its lining and its eave band, plus rolls of darker thatch along the ridge and the four hips; rafters under the lining (o.rafters)
function mvRoof(B, x0, x1, z0, z1, y, k, th, o) { o = o || {}; const R = mvHipGeo(x0, x1, z0, z1, y, k, th, o), M = MATS;
  B.add(R.out, M.mvThatch, null); B.add(R.inn, o.lining || M.mvLining, null); B.add(R.edge, M.mvThatch, null);
  const roll = (a, b, r) => addRod(B, M.mvThatchR, a, b, r, 8); const [ra, rb] = R.ridge; if (Math.hypot(rb[0] - ra[0], rb[2] - ra[2]) > 0.05) roll([ra[0], ra[1] + 0.02, ra[2] - 0.1], [rb[0], rb[1] + 0.02, rb[2] + 0.1], o.rr || 0.16);
  const hipTop = c => (x1 - x0 <= z1 - z0) ? (c[4] > 0 ? ra : rb) : (c[3] > 0 ? ra : rb);
  for (const c of R.corners) { const top = hipTop(c); roll([c[0] - c[3] * 0.05, y + 0.03, c[2] - c[4] * 0.05], [top[0], top[1] + 0.02, top[2]], (o.rr || 0.16) * 0.8); }
  if (o.rafters) { const hw = R.hw, mat = o.rafters, dn = th + 0.09;
    for (const [ia, ib] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const A = R.corners[ia], Bc = R.corners[ib], L = Math.hypot(Bc[0] - A[0], Bc[2] - A[2]), n = Math.max(2, Math.round(L / 0.85));
      for (let i = 1; i < n; i++) { const s = i / n, ax = A[0] + (Bc[0] - A[0]) * s, az = A[2] + (Bc[2] - A[2]) * s; // the rafter rises inward, square to the eave, until it meets a hip or the ridge
        const inx = A[0] === Bc[0] ? A[3] : 0, inz = A[2] === Bc[2] ? A[4] : 0;
        const lim = Math.min(hw, s * L, (1 - s) * L), tx = ax + inx * lim, tz = az + inz * lim;
        addBeam(B, mat, [ax, y - dn + 0.02, az], [tx, y + k * lim - dn, tz], 0.07, 0.12); } }
    for (const c of R.corners) { const top = hipTop(c); addBeam(B, mat, [c[0], y - dn, c[2]], [top[0], top[1] - dn - 0.04, top[2]], 0.1, 0.16); }
    if (Math.hypot(rb[0] - ra[0], rb[2] - ra[2]) > 0.05) addBeam(B, mat, [ra[0], ra[1] - dn - 0.06, ra[2]], [rb[0], rb[1] - dn - 0.06, rb[2]], 0.14, 0.2); }
  return R; }
// ---------- the pavilion: piles and bearers, floors with the glass panel, walls, the open front, the roof ----------
function mvShell() { const B = SB, M = MATS, R = MV.R, BA = MV.BA, bedY = MV.WL - 1.5;
  // piles on a grid under the pavilion (the rows miss the glass panel), the deck, the side decks and the sala; bearers across them
  const pile = (x, z, top, r) => { B.add(cylG(r || 0.17, (r || 0.17) * 1.05, top - bedY + 0.3, 12), M.mvPile, mtx(x, (top + bedY - 0.3) / 2, z)); };
  const zr = [0.3, 3.0, 5.4, 7.8, 10.2, 12.05], xr = [-4.5, -2.25, 0, 2.25, 4.5];
  for (const z of zr) { for (const x of xr) if (!(x === 0 && z < 3.5)) pile(x, z, -0.32); mvBox(B, M.mvBearer, -4.7, 4.7, -0.32, -0.12, z - 0.09, z + 0.09); }
  for (const x of [-4.55, -3.4, -2.2, -1.0, 1.0, 2.2, 3.4, 4.55]) mvBox(B, M.mvBearer, x - 0.04, x + 0.04, -0.3, -0.122, 0.2, 12.15);
  const dz = [-6.85, -4.6, -2.3], dx = []; for (let x = -9.45; x <= 9.46; x += 2.1) dx.push(x);
  for (const z of dz) { for (const x of dx) if (!(x > -0.6 && x < 6.4 && z < -2.5)) pile(x, z, -0.22);
    // the bearers stop at the pool's shell (they ran through the pool just under its water)
    for (const [x0, x1] of z < -2.5 ? [[MV.D.x0, MV.P.x0 - 0.33], [MV.P.x1 + 0.33, MV.D.x1]] : [[MV.D.x0, MV.D.x1]]) mvBox(B, M.mvBearer, x0, x1, -0.22, -0.04 - 0.035, z - 0.08, z + 0.08); }
  for (const xs of [[MV.SL.x0 + 0.15, MV.SL.x1 - 0.1], [MV.SR.x0 + 0.1, MV.SR.x1 - 0.15]]) for (const x of xs) for (let z = 1.2; z < 12.2; z += 2.4) pile(x, z, -0.22);
  // the floors: pale oak boards inside, terrazzo in the bathroom, a slab under both with a hole for the glass panel
  const G = MV.glass; mvPlanks(B, M.mvFloor, R.x0, R.x1, R.z0 + 0.005, R.z1, 0.0, { w: 0.19, gap: 0.003, th: 0.025, holes: [[G.x0 - 0.06, G.x1 + 0.06, G.z0 - 0.06, G.z1 + 0.06]], seed: 11 });
  mvBox(B, M.mvTerr, R.x0, R.x1, -0.03, -0.002, BA.z0, BA.z1);
  mvBox(B, M.mvBearer, R.x0, G.x0 - 0.12, -0.12, -0.026, R.z0, R.z1); mvBox(B, M.mvBearer, G.x1 + 0.12, R.x1, -0.12, -0.026, R.z0, R.z1); mvBox(B, M.mvBearer, G.x0 - 0.12, G.x1 + 0.12, -0.12, -0.026, R.z0, G.z0 - 0.12); mvBox(B, M.mvBearer, G.x0 - 0.12, G.x1 + 0.12, -0.12, -0.026, G.z1 + 0.12, R.z1);
  mvBox(B, M.mvBearer, R.x0, R.x1, -0.12, -0.032, BA.z0, BA.z1);
  // the glass panel: a teak frame, toughened glass a touch green at its edges, the opening's lining down through the slab
  { const fw = 0.06; mvBox(B, M.mvTeak, G.x0 - fw, G.x1 + fw, -0.03, 0.004, G.z0 - fw, G.z0); mvBox(B, M.mvTeak, G.x0 - fw, G.x1 + fw, -0.03, 0.004, G.z1, G.z1 + fw); mvBox(B, M.mvTeak, G.x0 - fw, G.x0, -0.03, 0.004, G.z0, G.z1); mvBox(B, M.mvTeak, G.x1, G.x1 + fw, -0.03, 0.004, G.z0, G.z1);
    const gg = new THREE.PlaneGeometry(G.x1 - G.x0, G.z1 - G.z0); gg.rotateX(-PI / 2); B.add(gg, M.mvGlassF, mtx((G.x0 + G.x1) / 2, -0.004, (G.z0 + G.z1) / 2));
    for (const [x0, x1, z0, z1] of [[G.x0 - 0.12, G.x1 + 0.12, G.z0 - 0.12, G.z0 - 0.06], [G.x0 - 0.12, G.x1 + 0.12, G.z1 + 0.06, G.z1 + 0.12], [G.x0 - 0.12, G.x0 - 0.06, G.z0 - 0.06, G.z1 + 0.06], [G.x1 + 0.06, G.x1 + 0.12, G.z0 - 0.06, G.z1 + 0.06]]) mvBox(B, M.mvBearer, x0, x1, -0.3, -0.03, z0, z1); }
  // walls: plaster inside, horizontal cladding outside, each face its own plane 8 cm from the wall's line (so they never share a plane)
  const wallX = (x, n, z0, z1, y0, y1) => { if (z1 - z0 < 0.01 || y1 - y0 < 0.01) return; const zm = (z0 + z1) / 2, ym = (y0 + y1) / 2;
    const gi = planeM(z1 - z0, y1 - y0); B.add(gi, M.mvPlas, mtx(x + n * 0.08, ym, zm, 0, n > 0 ? PI / 2 : -PI / 2, 0)); const go = planeM(z1 - z0, y1 - y0); B.add(go, M.mvClad, mtx(x - n * 0.08, ym, zm, 0, n > 0 ? -PI / 2 : PI / 2, 0)); };
  const wallZ = (z, n, x0, x1, y0, y1, inner) => { if (x1 - x0 < 0.01 || y1 - y0 < 0.01) return; const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
    const gi = planeM(x1 - x0, y1 - y0); B.add(gi, M.mvPlas, mtx(xm, ym, z + n * 0.08, 0, n > 0 ? 0 : PI, 0)); const go = planeM(x1 - x0, y1 - y0); B.add(go, inner ? M.mvPlas : M.mvClad, mtx(xm, ym, z - n * 0.08, 0, n > 0 ? PI : 0, 0)); };
  const capX = (x, z0, z1, y) => mvBox(B, M.mvPost, x - 0.09, x + 0.09, y, y + 0.05, z0, z1), capZ = (z, x0, x1, y) => mvBox(B, M.mvPost, x0, x1, y, y + 0.05, z - 0.09, z + 0.09);
  const TOPX = 3.8, TOPB = 3.72, WIN = { y0: 0.04, y1: MV.BEAM };
  // the side walls: glass on the front half (z 0.22..4.18), panels behind; the left one has the door from the side deck (z 4.6..5.6),
  // the right one the door to the outdoor shower (z 8.6..9.3) and the bath's window (z 9.5..11.9)
  for (const s of [-1, 1]) { const x = s * 4.6, n = -s;
    if (s < 0) { wallX(x, n, 4.42, 4.6, 0, TOPX); wallX(x, n, 4.6, 5.6, 2.3, TOPX); wallX(x, n, 5.6, 12.08, 0, x < 0 ? TOPX : TOPX); }
    else { wallX(x, n, 4.42, 8.6, 0, TOPX); wallX(x, n, 8.6, 9.3, 2.3, TOPX); wallX(x, n, 9.3, 9.5, 0, TOPX); wallX(x, n, 9.5, 11.1, 0, 0.5); wallX(x, n, 9.5, 11.1, 2.6, TOPX); wallX(x, n, 11.1, 12.08, 0, TOPX); }
    // posts at the corners and between the glass and the panels; the ring beam along the top
    for (const z of [0, 4.3, 12.2]) mvBox(B, M.mvPost, x - 0.11, x + 0.11, 0, TOPX + 0.08, z - 0.11, z + 0.11); capX(x, 0.1, 12.1, TOPX);
    // the glass: three fixed lights in bronze frames, a transom of louvres over them
    for (let k = 0; k < 3; k++) { const za = 0.22 + k * 1.32, zb = za + 1.32; mvBox(B, M.mvFrame, x - 0.035, x + 0.035, WIN.y0, WIN.y1, za, za + 0.045); const gg = new THREE.PlaneGeometry(zb - za - 0.05, WIN.y1 - WIN.y0 - 0.06); B.add(gg, M.mvGlass, mtx(x, (WIN.y0 + WIN.y1) / 2, (za + zb) / 2 + 0.002, 0, PI / 2, 0)); }
    mvBox(B, M.mvFrame, x - 0.035, x + 0.035, WIN.y0 - 0.04, WIN.y0, 0.22, 4.18); mvBox(B, M.mvPost, x - 0.12, x + 0.12, MV.BEAM, MV.BEAM + 0.2, 0.1, 4.3);
    for (let y = MV.BEAM + 0.3; y < TOPX - 0.06; y += 0.13) mvBox(B, M.mvPost, x - 0.06, x + 0.06, y, y + 0.025, 0.22, 4.18); }
  // the doors: the entrance (timber, open into the room against the wall), the shower door (glass, closed), the bath's window
  { const z0 = 4.6, z1 = 5.6, x = -4.6; mvBox(B, M.mvPost, x - 0.1, x + 0.1, 2.24, 2.32, z0 - 0.05, z1 + 0.05); for (const z of [z0, z1]) mvBox(B, M.mvPost, x - 0.1, x + 0.1, 0, 2.3, z - 0.05, z + 0.03);
    const leaf = new THREE.Group(), LB = new Builder(); mvBox(LB, M.mvTeak, 0, 0.05, 0.02, 2.22, 0, 0.98); for (let k = 0; k < 9; k++) mvBox(LB, M.mvPost, 0.05, 0.06, 0.25 + k * 0.2, 0.27 + k * 0.2, 0.06, 0.92); mvBox(LB, M.mvBrass, 0.06, 0.09, 1.0, 1.03, 0.82, 0.92);
    LB.build(leaf, 'mvDoor'); leaf.position.set(x + 0.1, 0, z1 - 0.02); leaf.rotation.y = PI - 1.45; scene.add(leaf); }
  { const x = 4.6; for (const z of [8.6, 9.3]) mvBox(B, M.mvFrame, x - 0.05, x + 0.05, 0, 2.3, z - 0.03, z + 0.03); mvBox(B, M.mvFrame, x - 0.05, x + 0.05, 2.25, 2.3, 8.6, 9.3); const gg = new THREE.PlaneGeometry(0.64, 2.22); B.add(gg, M.mvGlass, mtx(x, 1.13, 8.95, 0, PI / 2, 0));
    mvBox(B, M.mvChrome, x - 0.12, x - 0.09, 1.0, 1.25, 9.18, 9.2);
    // the glass leaf's own slim frame and the pull bar's standoffs (from the tub the bar seemed to float against the sky)
    for (const y of [1.04, 1.21]) mvBox(B, M.mvChrome, x - 0.09, x - 0.004, y - 0.008, y + 0.008, 9.183, 9.197);
    for (const [y0, y1] of [[0.03, 0.09], [2.17, 2.22]]) mvBox(B, M.mvFrame, x - 0.018, x + 0.018, y0, y1, 8.635, 9.265); for (const [z0, z1] of [[8.635, 8.665], [9.235, 9.265]]) mvBox(B, M.mvFrame, x - 0.018, x + 0.018, 0.09, 2.17, z0, z1);
    for (const z of [9.5, 10.3, 11.1]) mvBox(B, M.mvFrame, x - 0.04, x + 0.04, 0.5, 2.6, z - 0.03, z + 0.03); mvBox(B, M.mvFrame, x - 0.04, x + 0.04, 0.47, 0.53, 9.5, 11.1); mvBox(B, M.mvFrame, x - 0.04, x + 0.04, 2.57, 2.63, 9.5, 11.1);
    mvBox(B, M.mvTeak, x - 0.2, x - 0.06, 0.47, 0.51, 9.5, 11.1); for (const [za, zb] of [[9.53, 10.27], [10.33, 11.07]]) { const gg2 = new THREE.PlaneGeometry(zb - za, 2.04); B.add(gg2, M.mvGlass, mtx(x, 1.55, (za + zb) / 2, 0, PI / 2, 0)); } }
  // the back of the bathroom, and the partition between the bedroom and the bathroom (3 m high, open above to the roof), its doorway x 0.4..2.2
  wallZ(BA.z1, -1, -4.5, 4.5, 0, TOPB); capZ(BA.z1, -4.6, 4.6, TOPB);
  { const z = R.z1, H = 3.0; for (const [x0, x1] of [[-4.52, 0.4], [2.2, 4.52]]) { const xm = (x0 + x1) / 2; for (const n of [1, -1]) B.add(planeM(x1 - x0, H), M.mvPlas, mtx(xm, H / 2, z + n * 0.07, 0, n > 0 ? 0 : PI, 0)); }
    B.add(planeM(1.8, H - 2.4), M.mvPlas, mtx(1.3, 2.4 + (H - 2.4) / 2, z + 0.07)); B.add(planeM(1.8, H - 2.4), M.mvPlas, mtx(1.3, 2.4 + (H - 2.4) / 2, z - 0.07, 0, PI, 0));
    mvBox(B, M.mvPost, -4.52, 4.52, H, H + 0.06, z - 0.09, z + 0.09); mvBox(B, M.mvPost, 0.36, 2.24, 2.36, 2.42, z - 0.09, z + 0.09); for (const x of [0.4, 2.2]) mvBox(B, M.mvPost, x - 0.04, x + 0.04, 0, 2.4, z - 0.09, z + 0.09); }
  // the WC's own corner: a partition 2.1 m high, the opening on its right
  { const xa = -4.52, xb = -3.1, za = 10.9; for (const n of [1, -1]) { B.add(planeM(12.12 - za, 2.1), M.mvPlas, mtx(xb + n * 0.05, 1.05, (za + 12.12) / 2, 0, n > 0 ? PI / 2 : -PI / 2, 0)); B.add(planeM(0.62, 2.1), M.mvPlas, mtx(xa + 0.31, 1.05, za + n * 0.05, 0, n > 0 ? 0 : PI, 0)); }
    mvBox(B, M.mvPost, xb - 0.06, xb + 0.06, 2.1, 2.14, za - 0.06, 12.12); mvBox(B, M.mvPost, xa, xa + 0.68, 2.1, 2.14, za - 0.06, za + 0.06); mvBox(B, M.mvPost, xa + 0.6, xa + 0.68, 0, 2.1, za - 0.06, za + 0.06); }
  // the open front: corner posts, a deep beam across, louvres up to the lining, the glass sliding doors pushed back to both sides
  { const z = 0; mvBox(B, M.mvPost, -4.75, 4.75, MV.BEAM, MV.BEAM + 0.22, z - 0.12, z + 0.12);
    for (let y = MV.BEAM + 0.32; y < 4.04; y += 0.13) { const lim = Math.min(4.66, MV.ROOF.x1 - (y + 0.08 - (MV.ROOF.y - MV.ROOF.th)) / MV.ROOF.k); mvBox(B, M.mvPost, -lim, lim, y, y + 0.025, z - 0.05, z + 0.05); }
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const za = 0.04 + k * 0.06, x0 = s > 0 ? 3.06 : -4.5, x1 = s > 0 ? 4.5 : -3.06; mvBox(B, M.mvFrame, x0, x1, 0.02, 0.07, za, za + 0.035); mvBox(B, M.mvFrame, x0, x1, MV.BEAM - 0.06, MV.BEAM - 0.01, za, za + 0.035);
      for (const xx of [x0, x1 - 0.045]) mvBox(B, M.mvFrame, xx, xx + 0.045, 0.02, MV.BEAM - 0.01, za, za + 0.035); const gg = new THREE.PlaneGeometry(x1 - x0 - 0.09, MV.BEAM - 0.11); B.add(gg, M.mvGlass, mtx((x0 + x1) / 2, (MV.BEAM + 0.06) / 2, za + 0.017)); } }
  // the roof: thatch on a hip over the whole pavilion, the woven lining and rafters inside, tie beams across the room
  mvRoof(B, MV.ROOF.x0, MV.ROOF.x1, MV.ROOF.z0, MV.ROOF.z1, MV.ROOF.y, MV.ROOF.k, MV.ROOF.th, { ns: 26, nt: 9, rafters: M.mvPost, seed: 3 });
  for (const z of [2.6, 6.2, 10.4]) { const y = 3.62; addBeam(B, M.mvPost, [-4.62, y, z], [4.62, y, z], 0.14, 0.2); mvBox(B, M.mvPost, -0.07, 0.07, y + 0.1, mvLiningY(0, z) - 0.25, z - 0.07, z + 0.07); }
  // the slab's edge round the outside, under the walls
  for (const s of [-1, 1]) mvBox(B, M.mvPost, s * 4.6 - 0.1, s * 4.6 + 0.1, -0.32, -0.004, 0, 12.2); mvBox(B, M.mvPost, -4.7, 4.7, -0.32, -0.005, 12.1, 12.3);
  colRect(0, 12.2, 4.7, 0.12); colRect(-4.6, 2.2, 0.12, 2.1); colRect(4.6, 2.2, 0.12, 2.1); colRect(-4.6, 8.85, 0.12, 3.3); colRect(4.6, 6.5, 0.12, 2.1); colRect(4.6, 10.7, 0.12, 1.4);
  colRect(-2.06, 8.4, 2.46, 0.08); colRect(3.36, 8.4, 1.16, 0.08); colRect(-3.1, 11.5, 0.06, 0.62); colRect(-4.2, 10.9, 0.34, 0.06);
  colRect(-3.78, 0.1, 0.74, 0.12); colRect(3.78, 0.1, 0.74, 0.12);
}
// ---------- the deck: planks, the infinity pool, the steps and landing, the sala, side decks, the outdoor shower, the net ----------
function mvDeck() { const B = SB, M = MATS, D = MV.D, P = MV.P, bedY = MV.WL - 1.5;
  const pile = (x, z, top, r) => B.add(cylG(r || 0.17, (r || 0.17) * 1.05, top - bedY + 0.3, 12), M.mvPile, mtx(x, (top + bedY - 0.3) / 2, z));
  // the front deck, cut round the pool and its coping; the side decks; a fascia board round the outer edges
  mvPlanks(B, M.mvDeck, D.x0, D.x1, D.z0, D.z1 - 0.004, 0, { board: 0.153, holes: [[P.x0 - 0.3, P.x1 + 0.3, D.z0 - 1, P.z1 + 0.3]], seed: 21 });
  mvPlanks(B, M.mvDeck, MV.SL.x0, MV.SL.x1 - 0.1, 0.004, 12.2, 0, { board: 0.153, seed: 22 }); mvPlanks(B, M.mvDeck, MV.SR.x0 + 0.1, MV.SR.x1, 0.004, 12.2, 0, { board: 0.153, seed: 23 });
  // a dark sub-floor just under the planks: the gaps show dark from above and the sand below isn't striped with sun through them
  for (const [x0, x1, z0, z1] of [[D.x0, P.x0 - 0.3, D.z0, 0], [P.x1 + 0.3, D.x1, D.z0, 0], [P.x0 - 0.3, P.x1 + 0.3, P.z1 + 0.3, 0], [MV.SL.x0, MV.SL.x1, 0, 12.2], [MV.SR.x0, MV.SR.x1, 0, 12.2], [MV.SL.x0 + 0.25, MV.SL.x1 - 0.3, 12.2, 18.8]]) mvBox(B, M.mvBearer, x0, x1, -0.06, -0.038, z0, z1);
  const fas = (x0, x1, z0, z1) => mvBox(B, M.mvStone, x0, x1, -0.36, -0.002, z0, z1);
  fas(D.x0, P.x0 - 0.3, D.z0 - 0.04, D.z0); fas(P.x1 + 0.3, D.x1, D.z0 - 0.04, D.z0); fas(D.x0 - 0.04, D.x0, D.z0 - 0.04, 0); fas(D.x1, D.x1 + 0.04, D.z0 - 0.04, 0);
  fas(D.x0, MV.SL.x0, 0, 0.04); fas(MV.SR.x1, D.x1, 0, 0.04); fas(MV.SL.x0 - 0.04, MV.SL.x0, 0, 12.24); fas(MV.SR.x1, MV.SR.x1 + 0.04, 0, 12.24); fas(MV.SL.x0 - 0.04, MV.SL.x1, 12.2, 12.24); fas(MV.SR.x0, MV.SR.x1 + 0.04, 12.2, 12.24);
  // the pool: coping flush with the deck on three sides, the mosaic lining, steps at its left end, the infinity edge along the front with its
  // trough below, the concrete shell under the deck
  { const c = 0.3, ct = 0.06; mvBox(B, M.mvCope, P.x0 - c, P.x0, -ct, 0, P.z0 - 0.08, P.z1 + c); mvBox(B, M.mvCope, P.x1, P.x1 + c, -ct, 0, P.z0 - 0.08, P.z1 + c); mvBox(B, M.mvCope, P.x0, P.x1, -ct, 0, P.z1, P.z1 + c);
    const L = M.mvPoolL, d = P.y + 0.03 - P.fl, wmid = P.fl + d / 2;
    const fl = planeM(P.x1 - P.x0, P.z1 - P.z0); fl.rotateX(-PI / 2); B.add(fl, L, mtx((P.x0 + P.x1) / 2, P.fl, (P.z0 + P.z1) / 2));
    B.add(planeM(P.z1 - P.z0, d), L, mtx(P.x0, wmid, (P.z0 + P.z1) / 2, 0, PI / 2, 0)); B.add(planeM(P.z1 - P.z0, d), L, mtx(P.x1, wmid, (P.z0 + P.z1) / 2, 0, -PI / 2, 0));
    B.add(planeM(P.x1 - P.x0, d), L, mtx((P.x0 + P.x1) / 2, wmid, P.z1, 0, PI, 0)); B.add(planeM(P.x1 - P.x0, P.y - 0.06 - P.fl), L, mtx((P.x0 + P.x1) / 2, (P.fl + P.y - 0.06) / 2, P.z0));
    // steps down into it at the left end, square to the coping
    for (let k = 0; k < 3; k++) { const yt = P.y - 0.27 * (k + 1) + 0.02, x1 = P.x0 + 0.36 * (k + 1); mvBox(B, L, P.x0, x1, P.fl, yt, P.z1 - 1.3, P.z1 - 0.004); }
    // the weir: a stone lip at the water's own level, the trough below it, the stone face the water runs down
    mvBox(B, M.mvCope, P.x0, P.x1, P.y - 0.06, P.y - 0.004, P.z0 - 0.07, P.z0); mvBox(B, M.mvStoneD, P.x0, P.x1, P.y - 0.36, P.y - 0.06, P.z0 - 0.07, P.z0 - 0.03);
    const tr = new THREE.PlaneGeometry(P.x1 - P.x0, Math.abs(P.z0 - 0.07 - (D.z0 + 0.04))); tr.rotateX(-PI / 2); B.add(tr, M.mvPoolD, mtx((P.x0 + P.x1) / 2, P.y - 0.55, (D.z0 + P.z0 - 0.03) / 2));
    mvBox(B, M.mvStone, P.x0 - 0.3, P.x1 + 0.3, P.y - 0.62, P.y - 0.24, D.z0 - 0.04, D.z0 + 0.04); mvBox(B, M.mvCope, P.x0 - 0.3, P.x1 + 0.3, P.y - 0.24, P.y - 0.2, D.z0 - 0.05, D.z0 + 0.05); for (const x of [P.x0 - 0.04, P.x1 + 0.04]) mvBox(B, M.mvStone, x - 0.04, x + 0.04, P.y - 0.62, -0.06, D.z0 + 0.04, P.z0 - 0.07);
    // the shell, kept off the lining's planes
    mvBox(B, M.mvStone, P.x0 - 0.32, P.x0 - 0.012, P.fl - 0.18, -0.062, P.z0 - 0.1, P.z1 + 0.32); mvBox(B, M.mvStone, P.x1 + 0.012, P.x1 + 0.32, P.fl - 0.18, -0.062, P.z0 - 0.1, P.z1 + 0.32);
    mvBox(B, M.mvStone, P.x0 - 0.01, P.x1 + 0.01, P.fl - 0.18, -0.062, P.z1 + 0.012, P.z1 + 0.32); mvBox(B, M.mvStone, P.x0 - 0.32, P.x1 + 0.32, P.fl - 0.18, P.fl - 0.012, P.z0 - 0.1, P.z1 + 0.32);
    mvBox(B, M.mvStone, P.x0 - 0.318, P.x1 + 0.318, P.fl - 0.178, P.y - 0.62, D.z0 - 0.04, P.z0 - 0.1);
    for (const x of [-0.6, 1.6, 3.9, 6.4]) for (const z of [-6.85, -2.6]) pile(x, z, P.fl - 0.18); }
  // steps down to a landing on the water, with a rope rail on posts; a ladder into the lagoon
  { const S = MV.ST, n = S.n, LD = MV.LD, rise = -LD.y / n, run = 0.243;
    for (let i = 1; i < n; i++) { const yt = -i * rise, za = D.z0 - i * run; mvPlanks(B, M.mvDeck, S.x0, S.x1, za, za + run + 0.02, yt, { board: 0.153, seed: 30 + i }); }
    const z1 = D.z0 - (n - 1) * run; mvPlanks(B, M.mvDeck, LD.x0, LD.x1, LD.z0, z1, LD.y, { board: 0.153, seed: 40 });
    for (const x of [S.x0 - 0.04, S.x1 + 0.04]) addBeam(B, M.mvTeak, [x, -0.06, D.z0 + 0.05], [x, LD.y - 0.12, z1 + 0.1], 0.05, 0.2);
    for (const [x, z] of [[LD.x0 + 0.1, LD.z0 + 0.1], [LD.x1 - 0.1, LD.z0 + 0.1], [LD.x0 + 0.1, z1 - 0.1], [LD.x1 - 0.1, z1 - 0.1]]) pile(x, z, LD.y - 0.04, 0.11);
    mvBox(B, M.mvBearer, LD.x0, LD.x1, LD.y - 0.2, LD.y - 0.035, LD.z0 + 0.04, LD.z0 + 0.18); mvBox(B, M.mvBearer, LD.x0, LD.x1, LD.y - 0.2, LD.y - 0.035, z1 - 0.18, z1 - 0.04);
    // rope rail: posts down the right-hand side and round the landing's corner
    const rp = [[S.x1 + 0.1, 0.0, D.z0 + 0.05], [S.x1 + 0.04, -0.88, D.z0 - 0.85], [S.x1 + 0.1, LD.y, z1 - 0.1], [LD.x1 - 0.06, LD.y, LD.z0 + 0.06]];
    for (const p of rp) B.add(cylG(0.045, 0.05, 0.95, 8), M.mvTeak, mtx(p[0], p[1] + 0.475, p[2]));
    for (let i = 0; i < rp.length - 1; i++) { const a = rp[i], b = rp[i + 1], pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.9 - Math.sin(t * PI) * 0.08, a[2] + (b[2] - a[2]) * t)); }
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.016, 6, false), M.mvRope, null); }
    // the ladder: two rails bent over the landing's edge and down into the water, round rungs
    const lx = (LD.x0 + LD.x1) / 2, lz = LD.z0;
    for (const s of [-1, 1]) { const pts = [[lx + s * 0.24, LD.y + 0.0, lz + 0.35], [lx + s * 0.24, LD.y + 0.62, lz + 0.22], [lx + s * 0.24, LD.y + 0.68, lz - 0.02], [lx + s * 0.24, LD.y + 0.3, lz - 0.12], [lx + s * 0.24, LD.y - 1.6, lz - 0.14]].map(p => new THREE.Vector3(...p));
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.021, 8, false), M.mvSteelU, null); }
    for (let k = 0; k < 5; k++) { const y = LD.y - 0.15 - k * 0.27; B.add(cylG(0.018, 0.018, 0.48, 8), M.mvSteelU, mtx(lx, y, lz - 0.13, 0, 0, PI / 2)); }
    colRect(S.x1 + 0.1, D.z0 + 0.05, 0.06, 0.06); }
  // the sala: four teak posts, a pyramid of thatch, a daybed under it
  { const S = MV.SALA, cx = (S.x0 + S.x1) / 2, cz = (S.z0 + S.z1) / 2, py = 2.3;
    for (const x of [S.x0 + 0.15, S.x1 - 0.15]) for (const z of [S.z0 + 0.15, S.z1 - 0.15]) { B.add(cylG(0.075, 0.085, py, 12), M.mvTeak, mtx(x, py / 2, z)); B.add(cylG(0.11, 0.11, 0.05, 12), M.mvTeak, mtx(x, 0.025, z)); colCirc(x, z, 0.12, 'post'); }
    for (const [a, b] of [[[S.x0 + 0.15, py, S.z0 + 0.15], [S.x1 - 0.15, py, S.z0 + 0.15]], [[S.x1 - 0.15, py, S.z0 + 0.15], [S.x1 - 0.15, py, S.z1 - 0.15]], [[S.x1 - 0.15, py, S.z1 - 0.15], [S.x0 + 0.15, py, S.z1 - 0.15]], [[S.x0 + 0.15, py, S.z1 - 0.15], [S.x0 + 0.15, py, S.z0 + 0.15]]])
      addBeam(B, M.mvTeak, a, b, 0.1, 0.14);
    mvRoof(B, S.x0 - 0.45, S.x1 + 0.45, S.z0 - 0.45, S.z1 + 0.45, py + 0.04, 0.9, 0.2, { ns: 10, nt: 6, rafters: M.mvTeak, seed: 9, rr: 0.11, sag: 0.03 });
    const bx0 = S.x0 + 0.32, bx1 = S.x1 - 0.32, bz0 = S.z0 + 0.42, bz1 = S.z1 - 0.3; mvBox(B, M.mvTeak, bx0, bx1, 0.0, 0.3, bz0, bz1);
    B.add(roundBoxG(bx1 - bx0 - 0.06, 0.17, bz1 - bz0 - 0.06, 0.06, 2), M.mvLinen, mtx(cx, 0.385, (bz0 + bz1) / 2));
    colRect(cx, bz0 + 0.3, (bx1 - bx0) / 2, 0.3, 0, 'sala'); colRect(cx, bz1 - 0.12, (bx1 - bx0) / 2, 0.12, 0, 'sala'); for (const sx of [bx0 + 0.14, bx1 - 0.14]) colRect(sx, (bz0 + 0.6 + bz1 - 0.24) / 2, 0.14, (bz1 - 0.24 - bz0 - 0.6) / 2, 0, 'sala'); MV.salaTop = 0.47; MV.salaB = [bx0, bx1, bz0, bz1]; }
  // the outdoor shower on the right-hand side deck: a slatted screen, a teak floor grid, a rain head on an arm
  { const x0 = MV.SL.x0, x1 = MV.SL.x1 - 0.12, z0 = 8.9, z1 = 10.7, zc = (z0 + z1) / 2;
    // the outer side a wall of coral stone (hirigaa) under a teak cap, as the old island houses were built
    B.add(boxF(0.16, 2.1, z1 - z0), M.mvCoralS, mtx(x0 + 0.08, 1.05, zc)); mvBox(B, M.mvTeak, x0 - 0.01, x0 + 0.17, 2.1, 2.16, z0, z1);
    for (let x = x0 + 0.2; x < x1 - 0.5; x += 0.11) mvBox(B, M.mvTeak, x, x + 0.075, 0, 2.1, z0, z0 + 0.04); mvBox(B, M.mvTeak, x0 + 0.17, x1 - 0.5, 2.1, 2.16, z0 - 0.02, z0 + 0.06);
    for (let x = x0 + 0.15; x < x1 - 0.1; x += 0.11) mvBox(B, M.mvTeak, x, x + 0.07, 0.0, 0.04, z0 + 0.15, z1 - 0.15);
    B.add(cylG(0.03, 0.03, 2.3, 10), M.mvSteel, mtx(x0 + 0.2, 1.15, zc)); addRod(B, M.mvSteel, [x0 + 0.2, 2.28, zc], [x0 + 0.75, 2.28, zc], 0.018, 8); B.add(cylG(0.15, 0.15, 0.02, 24), M.mvSteel, mtx(x0 + 0.78, 2.25, zc));
    mvBox(B, M.mvChrome, x0 + 0.16, x0 + 0.24, 1.05, 1.12, zc - 0.04, zc + 0.04); colRect(x0 + 0.08, zc, 0.09, 0.95); colRect((x0 + x1 - 0.5) / 2, z0 + 0.02, (x1 - 0.5 - x0) / 2, 0.05); }
  // the private walkway back to the boardwalk (behind the left-hand side deck)
  mvPlanks(B, M.mvDeck, MV.SL.x0 + 0.25, MV.SL.x1 - 0.3, 12.24, 18.8, 0, { board: 0.153, seed: 24 }); for (let z = 13.4; z < 18.8; z += 2.4) for (const x of [MV.SL.x0 + 0.35, MV.SL.x1 - 0.4]) pile(x, z, -0.2, 0.1);
  // the net: a rope mesh slung over the water off the right-hand side, a thick rope round its edge, two posts out in the lagoon
  { const N = MV.NET, nx = 14, nz = 18, g = new THREE.PlaneGeometry(N.x1 - N.x0, N.z1 - N.z0, nx, nz); g.rotateX(-PI / 2); const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const u = uv.getX(i), v = uv.getY(i); p.setY(i, -0.24 * Math.sin(PI * u) * Math.sin(PI * v) - 0.04 * Math.sin(PI * v) * (1 - u)); uv.setXY(i, u * (N.x1 - N.x0) / 0.4, v * (N.z1 - N.z0) / 0.4); }
    g.computeVertexNormals(); const nm = new THREE.Mesh(g, M.mvNet); nm.position.set((N.x0 + N.x1) / 2, N.y, (N.z0 + N.z1) / 2); nm.castShadow = true; nm.receiveShadow = true; scene.add(nm); MV.netMesh = nm;
    const edge = []; const yE = (u, v) => N.y - 0.24 * Math.sin(PI * u) * Math.sin(PI * v) - 0.04 * Math.sin(PI * v) * (1 - u);
    for (let k = 0; k < 40; k++) { const t = k / 40, per = t * 4, side = Math.floor(per), f = per - side; let u, v; if (side === 0) { u = f; v = 0; } else if (side === 1) { u = 1; v = f; } else if (side === 2) { u = 1 - f; v = 1; } else { u = 0; v = 1 - Math.min(f, 1); }
      edge.push(new THREE.Vector3(N.x0 + u * (N.x1 - N.x0), yE(u, v) + 0.02, N.z1 - v * (N.z1 - N.z0))); }
    B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge, true), 80, 0.035, 8, true), M.mvRope, null);
    for (const z of [N.z0, N.z1]) { pile(N.x1 + 0.12, z, 0.42, 0.11); B.add(cylG(0.13, 0.13, 0.04, 12), M.mvTeak, mtx(N.x1 + 0.12, 0.44, z)); addRod(B, M.mvRope, [N.x1 + 0.03, N.y + 0.02, z], [N.x1 + 0.12, 0.3, z], 0.02, 6); }
    for (let z = N.z0 + 0.4; z < N.z1; z += 0.5) addRod(B, M.mvRope, [N.x0 + 0.02, N.y + 0.0, z], [N.x0 - 0.02, -0.12, z], 0.014, 5);
    MV.netY = (u, v) => yE(u, v); }
}
