// ===================== 111 THE MIDTOWN PENTHOUSE: NEW YORK (constants, the grid, textures, canvases, materials, helpers, the shell,
// the glass walls and their curtains, the terrace's floor, balustrade, canopy and fireplace wall) =====================
// An invented penthouse suite at the top of a hotel tower on the east side of Sixth Avenue at 47th Street, about 280 m above the street,
// from Ollie's six reference images: smoked walnut and greige silk, plum velvet and ivory boucle, Nero Portoro marble and bronze, floor-to-
// ceiling glass round a curved corner, a black-and-gold marble bathroom with the tub at the window, and a terrace with a curved sofa, a fire
// bowl, a long fireplace in a stone wall and cherry trees in bronze planters. Late April (doy 113): the sun sets about 19:45 over New Jersey.
// World: floor y = 0; the street NY.GY (-280) below, the rivers NY.WY. The scene is laid on Manhattan's grid: -Z is grid south (bearing 209,
// down Sixth Avenue: the Empire State Building 11 degrees left, One World Trade Center almost dead ahead), +X is grid west (bearing 299:
// Times Square, the Hudson and the sunset). Grid coordinates gx (metres west of Fifth Avenue's centre line) and gy (metres north of 34th
// Street's) map to the scene by x = gx - NY.X0, z = gy - NY.Y0; the tower's south-west corner stands on the corner of Sixth Avenue and 47th.
// Rooms: the living room x -10..0, z 0..7 (glass to the south and west round a curved corner); the bedroom x -7.3..0, z 7.2..12.6 (glass to
// the west, open to the living room); the foyer x -10..-7.5, z 7.2..12.6; the bathroom x -16..-10.2, z 0..9 (glass to the south).
// The terrace (y -0.15) wraps the south (z -5.5..0, x -9.6..5.5) and the west (x 0..5.5, z 0..12.6).
const NY = { uHz: { value: 0.0002 }, BEAR: 209, H: 3.5, TY: -0.15, GY: -280, WY: -293, RC: 1.6, X0: 290.5, Y0: 1059.9,
  L: { x0: -10, x1: 0, z0: 0, z1: 7 }, B: { x0: -7.3, x1: 0, z0: 7.2, z1: 12.6 }, F: { x0: -10, x1: -7.5, z0: 7.2, z1: 12.6 },
  BA: { x0: -16, x1: -10.2, z0: 0, z1: 9.0, H: 3.2 }, WC: { x0: -13.7, x1: -11.6, z0: 7.3, z1: 9.0 },
  TER: { x0: -9.6, x1: 5.5, z0: -5.5, z1: 12.6 },
  doorS: [-5.8, -4.0], doorW: [2.0, 3.6], doorB: [9.4, 10.8], bedOp: [-5.0, -1.4], bathDoor: [7.6, 8.6], entry: [-9.3, -8.2],
  sofa: [-3.6, 4.3], ctr: [-3.6, 2.75], dine: [-1.55, 5.55], piano: [-7.7, 5.2], bed: [-3.2, 11.45], tub: [-13.0, 1.35],
  seatT: [2.5, -1.85], fireB: [-2.3, -3.3], seatW: [3.6, 8.4], ready: false };
const NYT = { ok: false, n: 0 }, NYT2 = { ok: false, n: 0 }, NYI = {};
function nyRng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
// the grid: gx west of Fifth Avenue's centre line, gy north of 34th Street's (Midtown's avenue spacing in metres, street n at (n - 34) x 80.4)
const NY_AVE = { 5: 0, 6: 311, 7: 622, 8: 896, 9: 1170, 10: 1444, 11: 1718, 12: 1960, Mad: -158, Park: -318, Lex: -478, 3: -636, 2: -852, 1: -1081 };
const nyGS = n => (n - 34) * 80.4;
const nyG = (gx, gy) => [gx - NY.X0, gy - NY.Y0];
// real latitude and longitude to the scene, anchored on the Empire State Building (grid 80, -40); Manhattan's grid runs 29 degrees east of north
function nyLL(lat, lon) { const N = (lat - 40.74844) * 111132, E = (lon + 73.98566) * 84336, c = Math.cos(29 * DEG), s = Math.sin(29 * DEG);
  return nyG(80 - (E * c - N * s), -40 + N * c + E * s); }
// ---------- textures: Ollie's three sheets plus tiles copied from Exeter, the Paris suite and the riad (110) ----------
function nyTexLoad() {
  if (typeof NY_TEXP === 'undefined') return null;
  const F = v => () => v, R = phRough;
  return (async () => {
    await phLoad(NY_TEXP, {
      herr: ['nyHerrT', { k: 0.22, rough: R(0.36, 0.12) }], silkG: ['nySilkT', { k: 0.22, rough: F(0.85), draw: phFilter('saturate(0.85) brightness(1.08)') }], walnut: ['nyWalT', { k: 0.25, rough: R(0.34, 0.1), draw: phFilter('brightness(1.7) saturate(0.95)') }],
      rugS: ['nyRugT', { k: 0.9, rough: F(0.95), draw: phFilter('brightness(1.06)') }], plum: ['nyPlumT', { k: 0.5, gain: 1.08, rough: F(0.72), draw: phFilter('brightness(1.9) saturate(1.15)') }], taupe: ['nyTaupeT', { k: 0.5, rough: F(0.74) }],
      portoro: ['nyPortT', { k: 0.2, rough: F(0.08) }], fur: ['nyFurT', { k: 1.2, rough: F(0.95) }], drape: ['nyDrapeT', { k: 0.3, rough: F(0.6), draw: phFilter('contrast(0.8) brightness(1.08)') }],
      mosaicB: ['nyMosT', { k: 0.7, rough: F(0.5) }], shag: ['nyShagT', { k: 1.4, rough: F(0.97) }], limeH: ['nyLimeT', { k: 0.25, rough: F(0.8), draw: phFilter('brightness(1.04)') }],
      rugO: ['nyRugOT', { k: 1.0, rough: F(0.95) }], bronzeH: ['nyBrzHT', { k: 1.1, fine: 2, rough: F(0.38) }], chenille: ['nyChenT', { k: 0.7, rough: F(0.92), draw: phFilter('saturate(0.7) brightness(1.06)') }],
      channel: ['nyChanT', { k: 0.9, rough: F(0.85) }], bronzeA: ['nyBrzAT', { k: 0.25, rough: F(0.34) }],
      fBrick: ['nyFBrickT', { k: 0.5, rough: F(0.9) }], fLime: ['nyFLimeT', { k: 0.5, rough: F(0.88) }], fGlassB: ['nyFGlassBT', { k: 0.2, rough: F(0.2) }], fGlassD: ['nyFGlassDT', { k: 0.2, rough: F(0.25) }],
      fDeco: ['nyFDecoT', { k: 0.5, rough: F(0.85) }], fEsb: ['nyFEsbT', { k: 0.4, rough: F(0.75) }], fGrid: ['nyFGridT', { k: 0.5, rough: F(0.8) }], copper: ['nyCopT', { k: 0.6, rough: F(0.7) }], roofT: ['nyRoofT', { k: 0.6, rough: F(0.9) }],
      emper: ['nyEmpT', { k: 0.08, rough: F(0.2) }], leatherI: ['nyLeathT', { k: 0.35, rough: F(0.45) }],
      bedlin: ['nyBedT', { k: 0.5, rough: F(0.95) }], voile: ['nyVoileT', { k: 0.4, rough: F(0.9) }]
    }, NYT);
    await phLoad(LIB_TEXP, { brass: ['nyBrassT', { k: 0.5, fine: 2, rough: (i, L) => clamp(0.24 + (0.48 - L) * 0.5, 0.14, 0.42) }], linen: ['nyLinenT', { k: 0.4, rough: F(0.95) }], velvet: ['nyVelT', { k: 0.5, rough: F(0.75) }] }, NYT2);
    { const im = await kitImg(NY_TEXP.blossom); if (im) { NYI.blossom = im; PH_IMG.ny_blossom = im; } }
  })();
}
// ---------- canvas textures: the TV's welcome, the cards, the coffee-table books' covers, the abstract canvas in the foyer ----------
function nyCanvasTex() {
  { const W = 640, Hh = 360, [c, g] = kitCv(W, Hh), gr = g.createLinearGradient(0, 0, W, Hh); gr.addColorStop(0, '#1d1a1c'); gr.addColorStop(1, '#0a0a0c'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    g.strokeStyle = 'rgba(201,169,106,0.55)'; g.lineWidth = 1; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(540 + k * 6, 300); g.lineTo(540 + k * 6, 160 - k * 14); g.stroke(); }
    g.fillStyle = '#c9a96a'; g.font = '300 19px Georgia, serif'; g.fillText('THE MIDTOWN PENTHOUSE', 48, 70); g.fillStyle = '#f2ece0'; g.font = '400 40px Georgia, serif'; g.fillText('Welcome, Mr Trimble', 48, 160);
    g.font = '300 19px Georgia, serif'; g.fillStyle = 'rgba(242,236,224,0.75)'; g.fillText('Sixth Avenue at 47th Street, 72nd floor', 48, 200); g.fillText('The Empire State Building lights up at dusk', 48, 236);
    g.fillStyle = 'rgba(201,169,106,0.4)'; g.fillRect(48, 280, 400, 1); TEX.nyTv = canvasTex(c); }
  const card = (lines, key, bg) => { const [c, g] = kitCv(512, 256); g.fillStyle = bg || '#f7f3ea'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#b08d4a'; g.lineWidth = 3; g.strokeRect(14, 14, 484, 228);
    g.fillStyle = '#2a2420'; g.textAlign = 'center'; lines.forEach(([t, f, y]) => { g.font = f; g.fillText(t, 256, y); }); TEX[key] = canvasTex(c); };
  card([['Welcome to New York', 'italic 36px Georgia, serif', 100], ['Champagne is on ice on the terrace.', '22px Georgia, serif', 150], ['The concierge, at any hour: dial 0', '20px Georgia, serif', 190]], 'nyCardW');
  card([['Good night, Mr Trimble', 'italic 34px Georgia, serif', 110], ['Tomorrow: sunny, 19 °C', '22px Georgia, serif', 160], ['Breakfast on the terrace at eight', '20px Georgia, serif', 195]], 'nyCardT');
  // a page of piano music: staves, bar lines and a scatter of notes (no real tune)
  { const [c, g] = kitCv(256, 340), R = nyRng(9); g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 256, 340); g.strokeStyle = '#3a342c'; g.fillStyle = '#2a2420'; g.lineWidth = 1;
    for (let s = 0; s < 6; s++) { const y0 = 40 + s * 50; for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(18, y0 + l * 5); g.lineTo(238, y0 + l * 5); g.stroke(); }
      for (const x of [18, 92, 166, 238]) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + 20); g.stroke(); }
      for (let n = 0; n < 12; n++) { const x = 28 + n * 17.5 + R() * 3, y = y0 - 4 + Math.round(R() * 8) * 3.2; g.beginPath(); g.ellipse(x, y, 3.2, 2.3, -0.4, 0, TAU); g.fill(); g.fillRect(x + 2.6, y - 15, 1, 15); } }
    g.font = 'italic 14px Georgia, serif'; g.fillText('Andante', 20, 24); TEX.nyScore = canvasTex(c); }
  // three coffee-table book covers in one atlas: a skyline, a fashion monograph, an architecture book
  { const [c, g] = kitCv(768, 256); const cov = (x, bg, fg, t1, t2, draw) => { g.fillStyle = bg; g.fillRect(x, 0, 256, 256); if (draw) draw(x); g.fillStyle = fg; g.textAlign = 'center'; g.font = '600 26px Georgia, serif'; g.fillText(t1, x + 128, 200); g.font = '15px Georgia, serif'; g.fillText(t2, x + 128, 226); };
    cov(0, '#1c2430', '#e8dcc0', 'NEW YORK', 'Night and Day', x => { g.fillStyle = '#c9a96a'; for (let k = 0; k < 18; k++) { const h = 30 + ((k * 37) % 90); g.fillRect(x + 20 + k * 12, 160 - h, 9, h); } g.fillRect(x + 128, 40, 3, 30); g.fillRect(x + 122, 60, 15, 100); });
    cov(256, '#efe9df', '#2a2420', 'ATELIER', 'Fifty Years of Couture', x => { g.strokeStyle = '#7a1e34'; g.lineWidth = 6; g.beginPath(); g.arc(x + 128, 95, 55, 0, TAU); g.stroke(); });
    cov(512, '#3a2a22', '#e8c890', 'ART DECO', 'Towers of Manhattan', x => { g.fillStyle = '#e8c890'; g.beginPath(); g.moveTo(x + 128, 30); g.lineTo(x + 160, 170); g.lineTo(x + 96, 170); g.closePath(); g.fill(); });
    TEX.nyBooks = canvasTex(c); }
  // the foyer's canvas: soft abstract washes in plum, gold and grey (Ollie's taste in the references)
  { const [c, g] = kitCv(512, 640), R = nyRng(4); g.fillStyle = '#e8e2d8'; g.fillRect(0, 0, 512, 640);
    for (let k = 0; k < 26; k++) { const x = R() * 512, y = R() * 640, r = 60 + R() * 200, col = ['rgba(92,30,58,', 'rgba(176,141,74,', 'rgba(120,118,124,', 'rgba(40,36,40,'][k % 4]; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col + (0.12 + R() * 0.2) + ')'); gr.addColorStop(1, col + '0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 640); }
    g.strokeStyle = 'rgba(176,141,74,0.7)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(80, 520); g.bezierCurveTo(200, 380, 300, 420, 440, 140); g.stroke(); TEX.nyArt = canvasTex(c); }
}
// ---------- materials (inside and the terrace; the city's are in 113) ----------
function nyMats() {
  const nw = { noWet: true, key: 'nyp' }, S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.85 : r, metalness: 0, tile: 1 }, x || {}), nw);
  const TM = (n, t, tile, x, fb) => kitTM(n, t, Object.assign({ tile }, x || {}), { noWet: true, key: 'nyt' }, fb);
  if (!KIT_FCOL.burg) KIT_FCOL.burg = [[0.3, 0.03, 0.08], [0.56, 0.12, 0.2]];   // the deep burgundy hydrangeas of the references
  // floors, walls, ceilings
  TM('nyHerr', 'nyHerrT', 1.15, { envMapIntensity: 0.8 }, 0x4a3022); TM('nySilk', 'nySilkT', 0.8, { envMapIntensity: 0.6, color: 0xfffaf2 }, 0xb8a890); TM('nyWal', 'nyWalT', 1.3, { envMapIntensity: 0.75 }, 0x3a2418);
  TM('nyWalH', 'nyWalT', 0.9, { envMapIntensity: 0.75 }, 0x3a2418); S('nyCeil', 0xf6f3ee, 0.92, { envMapIntensity: 0.5 }); S('nyPaint', 0xeee8de, 0.8, { envMapIntensity: 0.6 }); S('nySlab', 0x5e5a55, 0.9, { cast: false });
  TM('nyPort', 'nyPortT', 2.4, { envMapIntensity: 1.0 }, 0x111010); TM('nyPortS', 'nyPortT', 1.1, { envMapIntensity: 1.0 }, 0x111010); TM('nyMos', 'nyMosT', 0.17, { envMapIntensity: 0.6 }, 0x1c1c1c);
  TM('nyEmp', 'nyEmpT', 1.4, { envMapIntensity: 0.4 }, 0x3a2418);
  // soft things
  TM('nyRug', 'nyRugT', 2.2, { envMapIntensity: 0.3 }, 0x9a9490); TM('nyPlum', 'nyPlumT', 0.55, { envMapIntensity: 0.45 }, 0x3a1424); TM('nyTaupe', 'nyTaupeT', 0.6, { envMapIntensity: 0.45 }, 0x8a7868);
  TM('nyFur', 'nyFurT', 0.45, { envMapIntensity: 0.25 }, 0x7a6858); TM('nyDrape', 'nyDrapeT', 0.7, { side: THREE.DoubleSide, envMapIntensity: 0.5 }, 0xb8a888); TM('nyShag', 'nyShagT', 0.45, { envMapIntensity: 0.3 }, 0xeee6d6);
  TM('nyChen', 'nyChenT', 0.5, { envMapIntensity: 0.4 }, 0xece2d0); TM('nyChan', 'nyChanT', 0.8, { envMapIntensity: 0.45, color: 0xfffaf2 }, 0xe8e0d2); TM('nyBouc', 'nyChenT', 0.3, { envMapIntensity: 0.4, color: 0xfffaf2 }, 0xeae2d4);
  TM('nyLeath', 'nyLeathT', 0.45, { envMapIntensity: 0.6 }, 0xeee6d6); TM('nyBed', 'nyBedT', 0.6, { color: 0xffffff }, 0xf6f4f0); TM('nyLinen', 'nyLinenT', 0.45, { color: 0xfff8ee }, 0xe4dccc);
  TM('nyVel', 'nyVelT', 0.5, { envMapIntensity: 0.45 }, 0x5a1424);
  TM('nyVoile', 'nyVoileT', 0.6, { side: THREE.DoubleSide, transparent: true, opacity: 0.55, depthWrite: false, cast: false, emissive: col(0xfff8ee), emissiveIntensity: 0 }, 0xf8f4ec);
  // metals
  TM('nyBrzA', 'nyBrzAT', 0.9, { metalness: 0.75, envMapIntensity: 1.0, color: 0xffeedd }, 0x4a3422); TM('nyBrzH', 'nyBrzHT', 0.45, { metalness: 0.8, envMapIntensity: 1.0 }, 0x8a5a2a);
  TM('nyBrass', 'nyBrassT', 0.4, { metalness: 0.88, envMapIntensity: 1.1, color: 0xfff2dc }, 0xc8a464); S('nyBrassP', 0xd2ad6a, 0.22, { metalness: 0.9, envMapIntensity: 1.1 }); S('nyBronze', 0x3e2c1e, 0.35, { metalness: 0.7, envMapIntensity: 0.9 });
  // glass, mirrors, lamps, lacquer
  S('nyGlass', 0xdfe6ea, 0.03, { transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 1.2 });
  S('nyGlassC', 0xf4f8fa, 0.04, { transparent: true, opacity: 0.35, depthWrite: false, cast: false, envMapIntensity: 1.5 }); S('nyGlassF', 0xe8ecee, 0.2, { transparent: true, opacity: 0.45, depthWrite: false, cast: false, envMapIntensity: 0.8, emissive: col(0xfff0d8), emissiveIntensity: 0 });
  S('nyMirror', 0xe6e4e0, 0.12, { metalness: 1.0, envMapIntensity: 1.6 }); S('nyMirrorB', 0xe6e4e0, 0.04, { metalness: 1.0, envMapIntensity: 1.0 }); S('nyLacq', 0x070707, 0.1, { envMapIntensity: 1.1 }); S('nyBlack', 0x171615, 0.45); S('nyIvory', 0xf2ece0, 0.4, { envMapIntensity: 0.8 });
  S('nyShade', 0xf3e6d0, 0.9, { side: THREE.DoubleSide, emissive: col(0xffc98c), emissiveIntensity: 0.05, cast: false }); S('nyBulb', 0xfff4dc, 0.5, { emissive: col(0xffd6a0), emissiveIntensity: 0.2, cast: false });
  S('nyLED', 0xfff4e4, 0.6, { emissive: col(0xffd8a8), emissiveIntensity: 0.4, cast: false }); S('nyLEDb', 0xfff0dc, 0.6, { emissive: col(0xffc890), emissiveIntensity: 0.9, cast: false }); S('nyFlame', 0xffd080, 0.5, { emissive: col(0xffa040), emissiveIntensity: 0, cast: false }); S('nyWax', 0xf6efe2, 0.55, { emissive: col(0xffb060), emissiveIntensity: 0.1, cast: false });
  S('nyPorc', 0xf8f7f4, 0.08, { envMapIntensity: 1.0 }); S('nyTowel', 0xf7f4ee, 1); S('nyTvS', 0x0a0b0d, 0.15, { envMapIntensity: 0.8 });
  stdMat('nyTv', { color: col(0x0a0b0d), roughness: 0.12, emissive: col(0xffffff), emissiveMap: TEX.nyTv, emissiveIntensity: 0.16, envMapIntensity: 0.8, tile: 1 }, nw);
  for (const k of ['nyCardW', 'nyCardT', 'nyBooks', 'nyArt', 'nyScore']) stdMat(k, { map: TEX[k], roughness: k === 'nyArt' ? 0.85 : 0.6, tile: 1, envMapIntensity: 0.3 }, nw);
  S('nyCham', 0xf0d890, 0.08, { transparent: true, opacity: 0.55, depthWrite: false, cast: false }); S('nyBottleG', 0x1e3a24, 0.15, { envMapIntensity: 1.0 }); S('nyBottleA', 0x6a3a12, 0.15, { transparent: true, opacity: 0.8, envMapIntensity: 1.0 });
  S('nyBottleC', 0xe8eef2, 0.05, { transparent: true, opacity: 0.4, depthWrite: false, envMapIntensity: 1.2 }); S('nyWhisky', 0xb86a1c, 0.1, { transparent: true, opacity: 0.75, depthWrite: false });
  S('nyChoc', 0x3a2214, 0.5); S('nyGoldF', 0xd8b26a, 0.3, { metalness: 0.8 }); S('nyIce', 0xe8f4f8, 0.1, { transparent: true, opacity: 0.6, depthWrite: false }); S('nyFruit', 0xd8a030, 0.5); S('nyGrape', 0x3a1830, 0.3);
  S('nyKey', 0xf4f0e6, 0.3); S('nyKeyB', 0x0c0c0c, 0.3); S('nyStrings', 0xc8a870, 0.3, { metalness: 0.8 }); S('nyFelt', 0x6a1a1a, 0.9);
  // the bar's back-lit shelves: warm light glowing through frosted glass
  S('nyBarGlow', 0x4a3a28, 0.6, { emissive: col(0xffd8a8), emissiveIntensity: 0.6, cast: false });
  // the terrace: honed limestone in 1.2 x 0.6 m slabs (joints and a slab-to-slab tone drawn in), the outdoor rug, outdoor cushions
  kitTM('nyLimeF', 'nyLimeT', { tile: 1.2, envMapIntensity: 0.15, roughness: 0.75 }, { noWet: true, key: 'nylimef', fragPars: 'float nySh(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }\n',
    afterMap: '{ vec2 q = vWPos.xz / vec2(1.2, 0.6); q.x += floor(q.y) * 0.5; vec2 f = abs(fract(q) - 0.5); vec2 w = fwidth(q) * 0.9 + 0.002; float jn = max(smoothstep(0.495 - w.x, 0.495, f.x), smoothstep(0.49 - w.y, 0.49, f.y)); diffuseColor.rgb *= (0.94 + 0.1 * nySh(floor(q))) * (1.0 - 0.32 * jn); }' }, 0xbcb8b2);
  if (MATS.nyLimeF) MATS.nyLimeF.extensions = { derivatives: true };
  TM('nyLime', 'nyLimeT', 1.2, { envMapIntensity: 0.15 }, 0xbcb8b2); TM('nyRugO', 'nyRugOT', 1.1, { envMapIntensity: 0.15 }, 0xb8ae9e); TM('nyChenO', 'nyChenT', 0.5, { envMapIntensity: 0.15, color: 0xfffcf4 }, 0xece2d0);
  TM('nyTaupeO', 'nyTaupeT', 0.6, { envMapIntensity: 0.15 }, 0x8a7868); TM('nyBrzO', 'nyBrzHT', 0.5, { metalness: 0.8, envMapIntensity: 0.4 }, 0x8a5a2a);
  S('nySoil', 0x2e241c, 0.95); S('nyStone', 0x8c8680, 0.8, { envMapIntensity: 0.1 }); S('nyRail', 0xdfe8ea, 0.02, { transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 1.0 });
  S('nySoffit', 0xe6e2dc, 0.85, { envMapIntensity: 0.1 }); S('nyDownL', 0xfff6e4, 0.5, { emissive: col(0xffd8a0), emissiveIntensity: 0, cast: false }); S('nyLantG', 0xfff0d8, 0.1, { transparent: true, opacity: 0.4, depthWrite: false, cast: false, emissive: col(0xffb060), emissiveIntensity: 0 });
  S('nyFireGlass', 0xffffff, 0.04, { transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, cast: false, envMapIntensity: 1.2 }); S('nyEmber', 0x2a1206, 0.9, { emissive: col(0xff6a1a), emissiveIntensity: 0.9 });
  S('nyBathW', 0x8fb0ac, 0.05, { cast: false, envMapIntensity: 1.3 }); S('nyBead', 0x4a5058, 0.12, { cast: false, envMapIntensity: 0.8, emissive: col(0xff6a1a), emissiveIntensity: 0.05 }); S('nyBark', 0x3a2e28, 0.9); S('nyTwig', 0x4a3a30, 0.85);
  // the blossom's cut-out, for the sprays among the 3-D flowers (alpha-to-coverage)
  if (NYI.blossom) { const t = kitImgTex(NYI.blossom, false), m = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.7, metalness: 0, envMapIntensity: 0.1, side: THREE.DoubleSide });
    m.name = 'nyBlossomC'; m.dithering = true; m.userData.tile = 1; m.userData.cast = true; patchStd(m, { noWet: true, key: 'nyblos', a2c: true }); MATS.nyBlossomC = m; }
  nyLite();
}
// headset budget (v118), after Kyoto's: roughness is one number per material, the smooth materials lose their fine bumps, and the engine's site map
// (rain cover, contact shade) is left out: the baked light already knows the shade. The floors, the rugs, the sofa and the velvet keep their relief
function nyLite() {
  const stub = 'vec2 sUV=vec2(0.0); float inSite=0.0; vec4 siteS=vec4(1.0,0.0,0.0,1.0); float hab=9.0; float aoK=0.0; float covK=0.0;';
  for (const n in MATS) { const m = MATS[n]; if (!/^ny/.test(n) || !m || !m.isMeshStandardMaterial) continue;
    if (m.roughnessMap) { const v = m.roughnessMap.userData && m.roughnessMap.userData.mean; m.roughness = Math.min(1, m.roughness * (v === undefined ? 0.8 : v)); m.roughnessMap = null; }
    if (m.normalMap && /^ny(Silk|Bed|Linen|Drape|Voile|Wal|WalH|Port|PortS|Emp|Mos|Chan|Leath|Brass|BrzA|BrzH)$/.test(n)) m.normalMap = null;
    if (/^ny(LimeF|BlossomC)$/.test(n)) continue;
    const o = m.onBeforeCompile, ck = m.customProgramCacheKey.bind(m); m.onBeforeCompile = sh => { o(sh); sh.fragmentShader = sh.fragmentShader.replace(PATCH_SITE, () => stub); }; m.customProgramCacheKey = () => ck() + 'ns'; }
}
// ---------- helpers (world coordinates; after the Paris suite's) ----------
function nyBox(x0, x1, y0, y1, z0, z1, mat, B) { (B || SB).add(boxG(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)), mat, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); }
function nyUV(g) { const p = g.attributes.position, n = g.attributes.normal || (g.computeVertexNormals(), g.attributes.normal), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else uv.setXY(i, p.getX(i), p.getY(i)); }
  g.userData.metric = true; return g; }
const nyRB = (w, h, d, r, seg) => nyUV(roundBoxG(w, h, d, r, seg || 3));
// a box with box-projected metric UVs (world-aligned, so a tile runs on across neighbouring boxes)
function nyBoxM(x0, x1, y0, y1, z0, z1, mat, B) { const g = boxG(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); nyUV(g); (B || SB).add(g, mat, null, { uvOff: [0, 0] }); }
function nyCyl(x, z, y0, y1, rt, rb, mat, seg, open, B) { (B || SB).add(cylG(rt, rb, y1 - y0, seg || 16, open), mat, mtx(x, (y0 + y1) / 2, z)); }
// a horizontal polygon at height y (pts = [[x, z], ...]); its UVs are world metres
function nyFlatG(pts) { const sh = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], -p[1]))), g = new THREE.ShapeGeometry(sh, 24); g.rotateX(-PI / 2); g.userData.metric = true; return g; }
function nyFlat(pts, y, mat, B) { (B || SB).add(nyFlatG(pts), mat, mtx(0, y, 0), { uvOff: [0, 0] }); }
// the quarter arc of the curved corner, from (0, RC) round to (-RC, 0)
function nyArc(n, r, off) { const c = [-NY.RC, NY.RC], R = (r === undefined ? NY.RC : r), P = []; for (let k = 0; k <= n; k++) { const a = -k / n * PI / 2; P.push([c[0] + R * Math.cos(a) + (off || 0) * Math.cos(a), c[1] + R * Math.sin(a) + (off || 0) * Math.sin(a)]); } return P; }
// a run of wall with openings (ax 'z': a wall at constant z between c0 and c1, spanning a0..a1 along x; ax 'x': constant x, spanning z)
function nyWallRun(ax, c0, c1, a0, a1, ops, H, mat, B) {
  H = H || NY.H; const E = 0.003, M = mat || MATS.nyPaint;
  const mk = (a, b, y0, y1) => { if (b - a < 1e-3 || y1 - y0 < 1e-3) return; if (ax === 'z') nyBox(a, b, y0, y1, c0, c1, M, B); else nyBox(c0, c1, y0, y1, a, b, M, B); };
  let cur = a0; (ops || []).slice().sort((p, q) => p.a - q.a).forEach(o => { mk(cur, o.a, 0, H); if (o.y0 > 0) mk(o.a - E, o.b + E, -E, o.y0); mk(o.a - E, o.b + E, o.y1, H + E); cur = o.b; }); mk(cur, a1, 0, H);
}
// a finish on a wall face between a0..a1, y0..y1, skipping openings (W from kitWall)
function nyFinish(W, a0, a1, y0, y1, mat, ops, off) {
  let cur = a0; (ops || []).slice().sort((p, q) => p.a - q.a).forEach(o => { kitWallRect(SB, W, cur, o.a, y0, y1, mat, off || 0.002); if (o.y0 > y0) kitWallRect(SB, W, o.a, o.b, y0, Math.min(o.y0, y1), mat, off || 0.002); if (o.y1 < y1) kitWallRect(SB, W, o.a, o.b, Math.max(o.y1, y0), y1, mat, off || 0.002); cur = o.b; });
  kitWallRect(SB, W, cur, a1, y0, y1, mat, off || 0.002); }
// walnut panelling: vertical panels w wide with a bronze reveal between them, on a wall face from a0 to a1, y0..y1
function nyPanels(W, a0, a1, y0, y1, w, mat) { const M = MATS, n = Math.max(1, Math.round((a1 - a0) / w)), pw = (a1 - a0) / n;
  for (let k = 0; k < n; k++) { const a = a0 + k * pw; kitWallRect(SB, W, a + 0.006, a + pw - 0.006, y0, y1, mat || M.nyWal, 0.022); SB.add(boxG(pw - 0.012, y1 - y0, 0.02), M.nyBlack, kitWM(W, a + pw / 2, (y0 + y1) / 2, 0.011)); }
  for (let k = 0; k <= n; k++) { const a = a0 + k * pw; SB.add(boxG(0.012, y1 - y0, 0.016), M.nyBrzA, kitWM(W, a, (y0 + y1) / 2, 0.012)); } }
function nyFlip(g) { const ix = g.index; if (ix) { const a = ix.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } ix.needsUpdate = true; } const n = g.attributes.normal; if (n) { for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } return g; }
// a skirting along a wall face (a recessed dark shadow-gap skirting, as modern hotel interiors have)
function nySkirt(W, a0, a1, ops) { const M = MATS; let c = a0; const segs = []; for (const d of (ops || []).slice().sort((p, q) => p[0] - q[0])) { segs.push([c, d[0]]); c = d[1]; } segs.push([c, a1]);
  for (const [s0, s1] of segs) { if (s1 - s0 < 0.02) continue; const p = kitOnWall(W, (s0 + s1) / 2, 0.045, 0.006); SB.add(W.ax === 'z' ? boxG(s1 - s0, 0.09, 0.012) : boxG(0.012, 0.09, s1 - s0), M.nyBlack, mtx(p.x, p.y, p.z)); } }
// ---------- the shell: slabs, floors, walls and partitions, ceilings with their coves, finishes ----------
function nyShell() {
  const H = NY.H, M = MATS, L = NY.L, Bd = NY.B, Fo = NY.F, Ba = NY.BA, T = 0.2, RC = NY.RC;
  // the slabs: under the rooms (to the terrace's level) and the roof over everything, its canopy reaching 1.5 m out over the terrace
  nyBox(-18, 0, -0.6, -0.152, 0, 16, M.nySlab);
  nyBox(-18, 1.5, H, H + 0.42, -1.5, 16, M.nySlab); nyBox(-9.6, 1.5, H - 0.001, H, -1.5, 0, M.nySoffit); nyBox(0, 1.5, H - 0.001, H, 0, 12.6, M.nySoffit);
  // the canopy's bronze fascia
  nyBox(-9.6, 1.52, H - 0.06, H + 0.44, -1.52, -1.48, M.nyBrzA); nyBox(1.48, 1.52, H - 0.06, H + 0.44, -1.48, 12.6, M.nyBrzA);
  // floors: herringbone in the living room, bedroom and foyer (one shape, the curved corner cut out), marble in the bathroom
  const arc = nyArc(12);
  nyFlat([[-10, 0], ...arc.slice().reverse(), [0, 12.6], [-10, 12.6]], 0.0, M.nyHerr);
  nyFlat([[Ba.x0, Ba.z0], [Ba.x1, Ba.z0], [Ba.x1, Ba.z1], [Ba.x0, Ba.z1]], 0.0, M.nyPort);
  // the outer walls (tower core to the north and east), partitions
  nyWallRun('z', 12.6, 12.6 + T, -10, 0.0, [{ a: NY.entry[0], b: NY.entry[1], y0: 0, y1: 2.6 }], H, M.nyPaint);
  nyWallRun('x', Ba.x0 - T, Ba.x0, 0, 12.8, [], H); nyWallRun('z', 12.6, 12.8, Ba.x0, -10, [], H);
  nyBox(-16, 0, H + 0.1, H + 0.36, 0.05, 12.8, M.nyPaint);   // inside the roof slab (which casts nothing): keeps the sun and moon off the top of the walls
  nyBox(-10.1, -7.3, -0.05, H + 0.1, 12.83, 12.86, M.nySlab);   // the hotel's corridor behind the foyer: no city light through the door's joints
  // bathroom | living room (with the bar on the living side) and bathroom | foyer (the bathroom's door)
  nyWallRun('x', -10.2, -10.0, 0, 12.6, [{ a: NY.bathDoor[0], b: NY.bathDoor[1], y0: 0, y1: 2.6 }], H);
  // living room | bedroom, with the wide opening; foyer | bedroom
  nyWallRun('z', 7.0, 7.2, -7.5, 0.0, [{ a: NY.bedOp[0], b: NY.bedOp[1], y0: 0, y1: 2.9 }], H); nyWallRun('x', -7.5, -7.3, 7.2, 12.6, [], H);
  // the bathroom's ceiling sits lower; its WC compartment
  nyBox(Ba.x0, Ba.x1, Ba.H, H, Ba.z0, Ba.z1 + 0.0, M.nyCeil); nyBox(-10, 0, H - 0.002, H, 0, 12.6, M.nyCeil);
  { const W = NY.WC; nyWallRun('z', W.z0, W.z0 + 0.1, W.x0, W.x1, [{ a: -13.2, b: -12.45, y0: 0, y1: 2.2 }], Ba.H, M.nyPort); nyWallRun('x', W.x0, W.x0 + 0.1, W.z0 + 0.1, Ba.z1, [], Ba.H, M.nyPort); nyWallRun('x', W.x1 - 0.1, W.x1, W.z0 + 0.1, Ba.z1, [], Ba.H, M.nyPort); }
  nyWallRun('z', Ba.z1, Ba.z1 + 0.2, Ba.x0, -10.2, [], H);
  // ceilings: a lowered perimeter soffit with a cove light round a raised centre in the living room and the bedroom
  const cove = (x0, x1, z0, z1, w) => { const d = 0.22, y = H - d; nyBox(x0, x1, y, H, z0, z0 + w, M.nyCeil); nyBox(x0, x1, y, H, z1 - w, z1, M.nyCeil); nyBox(x0, x0 + w, y, H, z0 + w, z1 - w, M.nyCeil); nyBox(x1 - w, x1, y, H, z0 + w, z1 - w, M.nyCeil);
    // the cove's light: a warm strip just inside the soffit's edge, reflecting off the raised ceiling
    for (const [a, b, c, d2] of [[x0 + w, x1 - w, z0 + w + 0.01, z0 + w + 0.03], [x0 + w, x1 - w, z1 - w - 0.03, z1 - w - 0.01], [x0 + w + 0.01, x0 + w + 0.03, z0 + w, z1 - w], [x1 - w - 0.03, x1 - w - 0.01, z0 + w, z1 - w]]) nyBox(a, b, y + 0.02, y + 0.05, c, d2, M.nyLED); };
  cove(L.x0, L.x1, L.z0, L.z1, 0.7); cove(Bd.x0, Bd.x1, Bd.z0, Bd.z1, 0.6);
  // recessed downlights in the soffits (bronze rims) and over the terrace's canopy
  const dl = (x, y, z, r) => { SB.add(new THREE.CircleGeometry(r || 0.045, 16).rotateX(PI / 2), M.nyDownL, mtx(x, y - 0.004, z)); SB.add(new THREE.TorusGeometry((r || 0.045) + 0.01, 0.006, 3, 14).rotateX(PI / 2), M.nyBrzA, mtx(x, y - 0.006, z)); };
  for (let x = -9.3; x < -0.5; x += 1.45) { dl(x, H - 0.22, 0.35); dl(x, H - 0.22, 6.65); } for (let z = 1.2; z < 6.6; z += 1.4) { dl(-9.65, H - 0.22, z); }
  for (let x = -9.0; x < 1.4; x += 1.6) dl(x, H, -0.75, 0.05); for (let z = 0.8; z < 12.4; z += 1.6) dl(0.75, H, z, 0.05);
  const reveal0 = W => { const a0 = NY.entry[0], a1 = NY.entry[1]; for (const a of [a0 - 0.03, a1 + 0.03]) SB.add(boxG(0.03, 2.66, 0.05), M.nyBrzA, kitWM(W, a, 1.33, 0.025)); SB.add(boxG(a1 - a0 + 0.09, 0.03, 0.05), M.nyBrzA, kitWM(W, (a0 + a1) / 2, 2.645, 0.025)); };
  // finishes: greige silk on the walls, walnut panels on the feature walls, recessed skirtings
  const Wn = kitWall('z', 7.0, -1), We = kitWall('x', -10.0, 1), WbS = kitWall('z', 7.2, 1), WbN = kitWall('z', 12.6, -1), WbE = kitWall('x', -7.3, 1), WfW = kitWall('x', -10.0, 1), WfE = kitWall('x', -7.5, -1), WfN = kitWall('z', 12.6, -1);
  nyFinish(Wn, -7.5, 0, 0.09, H - 0.22, M.nySilk, [{ a: NY.bedOp[0], b: NY.bedOp[1], y0: 0, y1: 2.9 }]);
  nyPanels(We, 0, 7.0, 0.09, H - 0.22, 0.86, M.nyWal); nySkirt(We, 0, 7.0); nySkirt(Wn, -7.5, 0, [NY.bedOp]);
  nyFinish(WbS, -7.3, 0, 0.09, H - 0.22, M.nySilk, [{ a: NY.bedOp[0], b: NY.bedOp[1], y0: 0, y1: 2.9 }]); nySkirt(WbS, -7.3, 0, [NY.bedOp]);
  nyFinish(WbE, 7.2, 12.6, 0.09, H - 0.22, M.nySilk, []); nySkirt(WbE, 7.2, 12.6);
  nyFinish(WfW, 7.2, 12.6, 0.09, H - 0.22, M.nySilk, [{ a: NY.bathDoor[0], b: NY.bathDoor[1], y0: 0, y1: 2.6 }]); nySkirt(WfW, 7.2, 12.6, [NY.bathDoor]);
  nyPanels(WfE, 7.2, 12.6, 0.09, H - 0.22, 0.9, M.nyWal); nySkirt(WfE, 7.2, 12.6);
  nyPanels(WfN, -10, NY.entry[0] - 0.06, 0.09, H - 0.22, 0.64, M.nyWal); nyPanels(WfN, NY.entry[1] + 0.06, -7.5, 0.09, H - 0.22, 0.6, M.nyWal); kitWallRect(SB, WfN, NY.entry[0] - 0.06, NY.entry[1] + 0.06, 2.66, H - 0.22, M.nyWal, 0.022); reveal0(WfN);
  // the bedroom's headboard wall: ivory channel quilting between walnut columns with bronze inlays (the references)
  { const W = WbN, y0 = 0.09, y1 = H - 0.22; kitWallRect(SB, W, -5.6, -0.8, y0, y1, M.nyChan, 0.05); SB.add(boxG(4.8, y1 - y0, 0.05), M.nyBlack, kitWM(W, -3.2, (y0 + y1) / 2, 0.024));
    for (const [a0, a1] of [[-7.3, -5.6], [-0.8, 0]]) { kitWallRect(SB, W, a0, a1, y0, y1, M.nyWal, 0.06); SB.add(boxG(a1 - a0, y1 - y0, 0.06), M.nyBlack, kitWM(W, (a0 + a1) / 2, (y0 + y1) / 2, 0.029)); }
    for (const a of [-5.62, -0.78]) SB.add(boxG(0.025, y1 - y0, 0.07), M.nyBrzA, kitWM(W, a, (y0 + y1) / 2, 0.035)); nySkirt(W, -7.3, 0); }
  // the bathroom: Nero Portoro floor to ceiling, the vanity wall book-matched in larger slabs
  for (const [W, a0, a1, ops] of [[kitWall('x', Ba.x0, 1), Ba.z0, Ba.z1, []], [kitWall('x', -10.2, -1), Ba.z0, Ba.z1, [{ a: NY.bathDoor[0], b: NY.bathDoor[1], y0: 0, y1: 2.6 }]], [kitWall('z', Ba.z1, -1), Ba.x0, Ba.x1, []]])
    nyFinish(W, a0, a1, 0, Ba.H, W.ax === 'x' && W.c === Ba.x0 ? M.nyPortS : M.nyPort, ops, 0.003);
  // door cases: bronze reveals round the openings; the entrance door (walnut, closed) and the bathroom's door (walnut, open)
  const reveal = (W, a0, a1, y1, d) => { for (const a of [a0, a1]) SB.add(boxG(0.03, y1, d), M.nyBrzA, kitWM(W, a + (a === a0 ? 0.015 : -0.015), y1 / 2, -d / 2 + 0.01));
    SB.add(boxG(a1 - a0, 0.03, d), M.nyBrzA, kitWM(W, (a0 + a1) / 2, y1 - 0.015, -d / 2 + 0.01)); };
  reveal(Wn, NY.bedOp[0], NY.bedOp[1], 2.9, 0.22); reveal(We, NY.bathDoor[0], NY.bathDoor[1], 2.6, 0.22);
  { const z = 12.6, x0 = NY.entry[0], x1 = NY.entry[1]; nyBox(x0 + 0.004, x1 - 0.004, 0.004, 2.596, z - 0.045, z + 0.0, M.nyWalH); for (const s of [0.42, 0.62]) nyBox(x0 + (x1 - x0) * s - 0.008, x0 + (x1 - x0) * s + 0.008, 0.9, 1.3, z - 0.075, z - 0.045, M.nyBrassP);
    nyBox(x0 + 0.08, x1 - 0.08, 2.0, 2.02, z - 0.05, z - 0.045, M.nyBrzA); }
  { const g = new THREE.Group(); g.position.set(-10.15, 0, NY.bathDoor[1] - 0.02); g.rotation.y = PI / 2 + 1.25; const B2 = new Builder(); nyBox(0, 0.96, 0.004, 2.58, -0.022, 0.022, M.nyWalH, B2); nyBox(0.82, 0.84, 0.92, 1.28, 0.022, 0.032, M.nyBrassP, B2); nyBox(0.82, 0.84, 0.92, 1.28, -0.032, -0.022, M.nyBrassP, B2); B2.build(g, 'nyBathDoor'); scene.add(g); }
  cover(-18, 0, 1.5, 16, () => H - 0.05, 0.3); cover(-9.6, -1.5, 1.5, 0, () => H - 0.05, 0.3);
}
// ---------- the glass: floor-to-ceiling panes in slim bronze frames round the living room's curved corner and down the bedroom's west side;
// sliding doors stand open onto the terrace. The bathroom's window looks over a planted ledge. ----------
function nyGlazing() {
  const M = MATS, H = NY.H, m = 0.05, md = 0.12, RC = NY.RC;
  const mull = (x, z, h, dir) => nyBox(x - (dir === 'x' ? md / 2 : m / 2), x + (dir === 'x' ? md / 2 : m / 2), 0, h, z - (dir === 'x' ? m / 2 : md / 2), z + (dir === 'x' ? m / 2 : md / 2), M.nyBrzA);
  // a straight run of glass along z = c (dir 'x') or x = c (dir 'z') from a0 to a1, with mullions about every 1.5 m and gaps for doors
  const run = (dir, c, a0, a1, h, doors, nf) => { const n = nf || Math.max(1, Math.round((a1 - a0) / 1.55)), w = (a1 - a0) / n;
    for (let k = 0; k < n; k++) { const s0 = a0 + k * w, s1 = s0 + w, mid = (s0 + s1) / 2; if ((doors || []).some(d => mid > d[0] && mid < d[1])) continue;
      const g = new THREE.PlaneGeometry(w - m, h - 0.06); SB.add(g, M.nyGlass, dir === 'x' ? mtx(mid, h / 2, c - 0.02) : mtx(c + 0.02, h / 2, mid, 0, PI / 2, 0)); }   // 2 cm out from the wall line (the ceiling's and walls' ends lie on it)
    for (let k = 0; k <= n; k++) { const a = a0 + k * w; if (dir === 'x') mull(a, c, h, 'z'); else mull(c, a, h, 'x'); }
    // the head and sill
    if (dir === 'x') { nyBox(a0, a1, h - 0.06, h, c - md / 2, c + md / 2, M.nyBrzA); nyBox(a0, a1, 0, 0.03, c - md / 2, c + md / 2, M.nyBrzA); } else { nyBox(c - md / 2, c + md / 2, h - 0.06, h, a0, a1, M.nyBrzA); nyBox(c - md / 2, c + md / 2, 0, 0.03, a0, a1, M.nyBrzA); }
    // the open doors: each leaf slid outside the next fixed pane
    for (const d of doors || []) { const w2 = d[1] - d[0] - m, a = d[1] + w2 / 2 + m / 2; const g = new THREE.PlaneGeometry(w2, h - 0.08);
      if (dir === 'x') { SB.add(g, M.nyGlass, mtx(a, h / 2, c - 0.1)); for (const e of [a - w2 / 2, a + w2 / 2]) nyBox(e - 0.025, e + 0.025, 0.02, h - 0.02, c - 0.13, c - 0.07, M.nyBrzA); nyBox(a - w2 / 2, a + w2 / 2, 0.02, 0.08, c - 0.13, c - 0.07, M.nyBrzA); nyBox(a - w2 / 2 - 0.006, a - w2 / 2 + 0.004, 0.9, 1.4, c - 0.16, c - 0.13, M.nyBrassP); }
      else { SB.add(g, M.nyGlass, mtx(c + 0.1, h / 2, a, 0, PI / 2, 0)); for (const e of [a - w2 / 2, a + w2 / 2]) nyBox(c + 0.07, c + 0.13, 0.02, h - 0.02, e - 0.025, e + 0.025, M.nyBrzA); nyBox(c + 0.07, c + 0.13, 0.02, 0.08, a - w2 / 2, a + w2 / 2, M.nyBrzA); nyBox(c + 0.13, c + 0.16, 0.9, 1.4, a - w2 / 2 - 0.006, a - w2 / 2 + 0.004, M.nyBrassP); } } };
  run('x', 0, -10, -RC, H - 0.22 + 0.22, [NY.doorS]); run('z', 0, RC, 7.0, H, [NY.doorW]); run('z', 0, 7.2, 12.6, H, [NY.doorB]);
  // the curved corner: eight curved panes (each pane a curved strip) with mullions between them
  { const A = nyArc(48), n = 4; for (let k = 0; k < n; k++) { const pts = A.slice(k * 12, k * 12 + 13), pos = [], uv = [], idx = [];
      pts.forEach((p, i) => { pos.push(p[0], 0.03, p[1], p[0], H - 0.06, p[1]); uv.push(i / 12, 0, i / 12, 1); if (i) { const b = i * 2; idx.push(b - 2, b - 1, b, b - 1, b + 1, b); } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); SB.add(g, M.nyGlass, null); }
    for (let k = 0; k <= n; k++) { const p = A[k * 12]; nyBox(p[0] - 0.035, p[0] + 0.035, 0, H, p[1] - 0.035, p[1] + 0.035, M.nyBrzA); }
    // the curved head and sill: short bronze boxes along the arc
    const A2 = nyArc(24); for (let i = 0; i < 24; i++) { const p = A2[i], q = A2[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.004, ry = Math.atan2(-(q[1] - p[1]), q[0] - p[0]);
      SB.add(boxG(L, 0.03, md), M.nyBrzA, mtx((p[0] + q[0]) / 2, 0.015, (p[1] + q[1]) / 2, 0, ry, 0)); SB.add(boxG(L, 0.06, md), M.nyBrzA, mtx((p[0] + q[0]) / 2, H - 0.03, (p[1] + q[1]) / 2, 0, ry, 0)); } }
  // the bathroom's window over its planted ledge, and the ledge (a roof 0.6 m down, with clipped box and grasses, behind a low glass rail)
  run('x', 0, NY.BA.x0, NY.BA.x1, NY.BA.H, [], 3);   // three wide panes, so no mullion stands between the tub and the Empire State Building
  nyBox(NY.BA.x0, NY.BA.x1, NY.BA.H, H, -0.06, 0.06, M.nyBrzA);
  // the thresholds: a bronze strip down the step from the rooms to the terrace along every glass line
  nyBox(-9.6, -RC, -0.15, 0.0, -0.02, 0.0, M.nyBrzA); nyBox(0.0, 0.02, -0.15, 0.0, RC, 12.6, M.nyBrzA);
  { const A = nyArc(24, NY.RC + 0.012); for (let i = 0; i < 24; i++) { const p = A[i], q = A[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.004, ry = Math.atan2(-(q[1] - p[1]), q[0] - p[0]);
    SB.add(boxG(L, 0.15, 0.02), M.nyBrzA, mtx((p[0] + q[0]) / 2, -0.075, (p[1] + q[1]) / 2, 0, ry, 0)); } }
}
// ---------- curtains: champagne silk drapes stacked at the bay edges on a hidden track, sheers behind; the bedroom's pair can draw ----------
function nyPleatG(w, h, fold, amp, segH) { const n = Math.max(8, Math.round(w / fold * 8)), g = new THREE.PlaneGeometry(w, h, n, segH || 4), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = 0.5 - y / h, f = 1 + 0.25 * t; p.setXYZ(i, x, y, Math.sin((x + w / 2) / fold * TAU) * amp * f); uv.setXY(i, x + w / 2, y + h / 2); }
  g.computeVertexNormals(); g.userData.metric = true; return g; }
function nyCurtains() {
  const M = MATS, h = NY.H - 0.24, y = h / 2;
  const drape = (x, z, ry, w) => { SB.add(nyPleatG(w || 0.55, h - 0.03, 0.11, 0.045, 6), M.nyDrape, mtx(x, y, z, 0, ry, 0)); };
  const sheer = (x, z, ry, w) => { SB.add(nyPleatG(w || 0.45, h - 0.05, 0.08, 0.025, 4), M.nyVoile, mtx(x, y - 0.01, z, 0, ry, 0)); };
  // the south glass (curtains 0.22 m inside it): stacks at the east end, either side of the door, and before the corner
  for (const x of [-9.65, -6.25, -3.55, -2.0]) { drape(x, 0.22, 0); sheer(x + 0.25, 0.14, 0, 0.4); }
  // the west glass: at the corner, beside the door, and the living room's north end
  for (const z of [2.0 - 0.32, 3.6 + 0.32, 6.65]) { drape(-0.22, z, PI / 2); sheer(-0.14, z + 0.2, PI / 2, 0.4); }
  // the bedroom's pair (half drawn) and the stack by its door
  for (const z of [7.6, 9.1, 11.2, 12.25]) { drape(-0.22, z, PI / 2, z > 11 ? 0.9 : 0.55); sheer(-0.14, z - 0.2, PI / 2, 0.4); }
  // the track: a recess in the soffit (a dark slot) over every glass line
  nyBox(-10, -NY.RC, NY.H - 0.225, NY.H - 0.22, 0.12, 0.3, M.nyBlack); nyBox(-0.3, -0.12, NY.H - 0.225, NY.H - 0.22, NY.RC, 12.6, M.nyBlack);
}
// ---------- the terrace: limestone floor, the glass balustrade with its bronze cap, the fireplace wall, planters along the rail ----------
function nyTerraceShell() {
  const M = MATS, ty = NY.TY, T = NY.TER, RC = NY.RC;
  nyFlat([[T.x0, T.z0], [T.x1, T.z0], [T.x1, T.z1], [0, T.z1], [0, RC], ...nyArc(12), [T.x0, 0]], ty, M.nyLimeF || M.nyLime);
  // the terrace's slab and the tower's crown edge under it (a bronze band where the terrace meets the façade below)
  nyBox(T.x0, T.x1, ty - 0.55, ty - 0.002, T.z0, 0, M.nySlab); nyBox(0, T.x1, ty - 0.55, ty - 0.002, 0, T.z1, M.nySlab);
  nyBox(T.x0, T.x1 + 0.04, ty - 1.1, ty + 0.12, T.z0 - 0.04, T.z0, M.nyBrzA); nyBox(T.x1, T.x1 + 0.04, ty - 1.1, ty + 0.12, T.z0, T.z1, M.nyBrzA);
  // the balustrade: frameless glass 1.12 m high in a bronze shoe, a slim bronze cap; it runs round the south and west edges
  const hR = 1.12, yb = ty + 0.1;
  const rail = (ax, c, a0, a1) => { const L = a1 - a0, n = Math.max(1, Math.round(L / 1.5)), w = L / n;
    for (let k = 0; k < n; k++) { const m = a0 + (k + 0.5) * w, g = new THREE.PlaneGeometry(w - 0.012, hR - 0.08); SB.add(g, M.nyRail, ax === 'z' ? mtx(m, yb + (hR - 0.08) / 2 + 0.02, c) : mtx(c, yb + (hR - 0.08) / 2 + 0.02, m, 0, PI / 2, 0)); }
    if (ax === 'z') nyBox(a0, a1, ty, yb, c - 0.04, c + 0.04, M.nyBrzA); else nyBox(c - 0.04, c + 0.04, ty, yb, a0, a1, M.nyBrzA); };   // frameless: no cap, so nothing crosses the skyline at a seated eye
  rail('z', T.z0 + 0.08, T.x0 + 0.01, T.x1 - 0.08); rail('x', T.x1 - 0.08, T.z0 + 0.08, T.z1 - 0.02);
  NY.railY = yb + hR;
  // the north end of the west run: a planter clad in Emperador under the glass, looking up Sixth Avenue to the park and the towers on 57th Street
  nyBoxM(0, T.x1 - 0.12, ty, ty + 0.62, T.z1 - 0.62, T.z1 - 0.12, M.nyEmp); nyBox(0.04, T.x1 - 0.16, ty + 0.5, ty + 0.58, T.z1 - 0.58, T.z1 - 0.16, M.nySoil); rail('z', T.z1 - 0.08, 0.0, T.x1 - 0.08);
  // the fireplace wall closing the south run's east end (it screens the bathroom's window): Emperador marble, a long gas fire behind glass
  { const x0 = T.x0 - 0.6, x1 = T.x0, z0 = T.z0, z1 = 0, fy0 = ty + 0.5, fy1 = ty + 0.95, fz0 = -4.35, fz1 = -1.15;
    nyBoxM(x0, x1, ty, fy0, z0, z1, M.nyEmp); nyBoxM(x0, x1, fy1, 3.55, z0, z1, M.nyEmp); nyBoxM(x0, x1, fy0, fy1, z0, fz0, M.nyEmp); nyBoxM(x0, x1, fy0, fy1, fz1, z1, M.nyEmp);
    nyBox(x0, x1 - 0.25, fy0, fy1, fz0, fz1, M.nyBlack); nyBox(x1 - 0.25, x1 - 0.02, fy0, fy0 + 0.06, fz0, fz1, M.nyEmber);
    // the fire's bronze surround and glass front
    nyBox(x1 - 0.01, x1 + 0.015, fy0 - 0.03, fy0, fz0 - 0.03, fz1 + 0.03, M.nyBrzA); nyBox(x1 - 0.01, x1 + 0.015, fy1, fy1 + 0.03, fz0 - 0.03, fz1 + 0.03, M.nyBrzA);
    for (const z of [fz0 - 0.015, fz1 + 0.015]) nyBox(x1 - 0.01, x1 + 0.015, fy0, fy1, z - 0.015, z + 0.015, M.nyBrzA);
    SB.add(new THREE.PlaneGeometry(fz1 - fz0, fy1 - fy0), M.nyFireGlass, mtx(x1 + 0.005, (fy0 + fy1) / 2, (fz0 + fz1) / 2, 0, PI / 2, 0));
    // a bronze ledge (the mantel) and the wall's top coping
    nyBox(x1, x1 + 0.22, fy1 + 0.28, fy1 + 0.33, fz0 - 0.2, fz1 + 0.2, M.nyBrzA); nyBox(x0 - 0.02, x1 + 0.02, 3.55, 3.6, z0, z1, M.nyBrzA);
    NY.fireAt = [x1 - 0.12, fy0 + 0.07, (fz0 + fz1) / 2]; NY.fireZ = [fz0, fz1];
    colRect(x1 - 0.3, (z0 + z1) / 2, 0.32, (z1 - z0) / 2); }
  // the ledge outside the bathroom: a lower roof with planting behind a low glass rail
  { const x0 = NY.BA.x0, x1 = T.x0 - 0.6, yL = -0.6; nyBox(x0, x1, yL - 0.4, yL, -3.0, 0, M.nySlab); nyBox(x0 + 0.2, x1 - 0.1, yL, yL + 0.55, -2.4, -0.4, M.nyEmp); nyBox(x0 + 0.25, x1 - 0.15, yL + 0.45, yL + 0.5, -2.35, -0.45, M.nySoil);
    nyBox(x0, x1, yL - 1.0, yL + 0.1, -3.04, -3.0, M.nyBrzA); NY.ledge = { x0: x0 + 0.4, x1: x1 - 0.3, y: yL + 0.5, z0: -2.2, z1: -0.6 }; }
}
