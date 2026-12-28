// ===================== 87 LA SUITE GUSTAVE EIFFEL: SHANGRI-LA PARIS (constants, textures, materials, helpers, the shell, French doors, curtains) =====================
// An interpretation of the hotel's signature suite on the sixth floor (70 m², ecru, gold and white, custom marquetry with crystal handles,
// silk-threaded wallpaper and textured panels, a marble bathroom, a wraparound corner terrace facing the Eiffel Tower across the Seine).
// No floor plan is published: the layout is from the hotel's descriptions. World: floor y = 0 (about 70 m above sea level, 43 m above
// the Seine). -Z faces bearing 173, straight at the tower 612 m away; +X is west. The living room (x 0..5.6, z 0..5.8) has two French
// doors in the south wall and one in the west wall onto the terrace, which wraps the building's south-west corner (south run z -3.1..-0.5,
// west run x 6.1..8.7). The bedroom (x -5.4..-0.2, z 0..4.4) has a French window with a balconette; behind it a hall (z 4.6..6.0) leads
// from the living room past the powder room and the dressing room; the marble bathroom (x -5.4..-3.6, z 4.6..7.6) opens off the bedroom.
const GE = { BEAR: 173, H: 3.05, WT: 0.5, TY: -0.12, DH: 2.78,
  L: { x0: 0, x1: 5.6, z0: 0, z1: 7.0 }, B: { x0: -5.4, x1: -0.2, z0: 0, z1: 4.4 }, hall: { x0: -1.7, x1: -0.2, z0: 4.6, z1: 6.0 },
  bath: { x0: -5.4, x1: -1.9, z0: 4.6, z1: 8.6, H: 2.85 }, foy: { x0: 0, x1: 2.0, z0: 7.0, z1: 8.8 },
  doorsS: [[0.55, 1.95], [3.3, 4.7]], doorW: [0.5, 1.9], winB: [-3.5, -2.1], hallDoor: [4.75, 5.75], bedDoor: [-1.1, -0.32], enf: [0.5, 1.4], bathDoor: [-5.2, -4.45],
  TER: { x0: -0.6, x1: 8.7, z0: -3.1, zS: -0.5, xW: 6.1, z1: 4.4 },
  // the outside: the Seine's water, the quais, the hotel's street; the tower's base (the Champ de Mars)
  WY: -43.4, QY: -37.4, GY: -26, TWR: { x: 0, y: -36.5, z: -612, ry: 37 * Math.PI / 180 },
  seatT: [7.35, -1.55], seatS: [4.35, 6.45], sofaX: 3.8, ctr: [2.8, 2.6], seatBed: [-2.8, 3.55], seatLg: [7.0, 3.86], ready: false };
const GET = { ok: false, n: 0 }, GET2 = { ok: false, n: 0 }, GEI = {};
// real offsets (metres east, north of the hotel) to the scene
// v75: z was N cb + E sb, which mirrored north and south (ChatGPT's R3 flagged it): the Beaugrenelle towers stood behind the hotel and La Défense
// in front, though the hand-placed Invalides and Montparnasse were right. -Z is the bearing, +X bearing + 90, so z = -(N cb + E sb).
function geXZ(E, N) { const b = GE.BEAR * DEG, cb = Math.cos(b), sb = Math.sin(b); return [E * cb - N * sb, -(N * cb + E * sb)]; }
function geRng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
// ---------- textures: Ollie's three sheets and panoramas, plus tiles copied from Paris, the riad, the library, the country house, Exeter and Santorini ----------
function geTexLoad() {
  if (typeof GE_TEXP === 'undefined') return null;
  const F = v => () => v, R = phRough;
  return (async () => {
    await phLoad(GE_TEXP, {
      silkW: ['geSilkT', { k: 0.45, rough: F(0.8), draw: phFilter('saturate(0.42) brightness(1.1)') }], panel: ['gePanelT', { k: 1.2, rough: F(0.7), draw: phFilter('saturate(0.55) brightness(1.06)') }], marqP: ['geMarqT', { k: 0.25, rough: F(0.32) }], chevron: ['geChevT', { k: 0.5, rough: R(0.32, 0.12) }],
      carpet: ['geCarpT', { k: 1.4, rough: F(0.97), draw: phFilter('saturate(0.6) brightness(1.05)') }], velvetC: ['geVelT', { k: 0.5, gain: 1.05, rough: F(0.75) }], damaskG: ['geDamT', { k: 0.9, rough: R(0.5, 0.25) }], stripeG: ['geStrT', { k: 0.6, rough: R(0.45, 0.2) }],
      calac: ['geCalT', { k: 0.25, rough: F(0.1) }], canvas: ['geCanvT', { k: 1.0, rough: F(0.95) }], mosaic: ['geMosT', { k: 0.6, rough: F(0.2) }],
      haussF: ['geHFT', { k: 0.8, rough: F(0.85) }], haussB: ['geHBT', { k: 0.8, rough: F(0.85) }], deco: ['geDecoT', { k: 0.7, rough: F(0.85) }], ground: ['geGrT', { k: 0.6, clampT: true, rough: F(0.85) }],
      quai: ['geQuaiT', { k: 1.2, rough: F(0.9) }], lime: ['geLimeT', { k: 0.6, rough: F(0.85), draw: phFilter('contrast(0.5) saturate(0.45) brightness(1.42)') }], zinc: ['geZincT', { k: 0.6, rough: F(0.45) }], cobble: ['geCobT', { k: 1.0, rough: F(0.85) }], asphalt: ['geAsphT', { k: 0.6, rough: F(0.9) }],
      voile: ['geVoileT', { k: 0.4, rough: F(0.9) }], pleat: ['gePleatT', { k: 1.0, rough: F(0.85) }], throw: ['geThrowT', { k: 0.8, rough: F(0.7) }], gilding: ['geGildT', { k: 1.6, rough: F(0.42), draw: phFilter('hue-rotate(10deg) saturate(0.5) brightness(1.5)') }],
      cornice: ['geCornT', { k: 1.6, rough: F(0.85), draw: phFilter('saturate(0.5) brightness(1.22)') }], oak: ['geOakT', { k: 0.5, rough: R(0.42, 0.1) }], bedlin: ['geBedT', { k: 0.12, rough: F(0.95), draw: phFilter('contrast(0.6) brightness(1.15)') }], litWin: ['geLitT', { k: 0.2, clampT: true, rough: F(0.5) }],
      rug: ['geRugT', { k: 0.9, clampT: true, rough: F(0.97) }], chinois: ['geChinT', { k: 0.3, clampT: true, rough: F(0.5) }], ink: ['geInkT', { k: 0.2, clampT: true, rough: F(0.7) }],
      carpetG: ['geCarpGT', { k: 1.1, rough: F(0.97), draw: phFilter('saturate(0.72) brightness(1.06)') }], aubusson: ['geAubT', { k: 0.8, clampT: true, rough: F(0.97) }], velBlush: ['geVelBT', { k: 0.5, rough: F(0.72) }], velMust: ['geVelMT', { k: 0.6, rough: F(0.78), draw: phFilter('hue-rotate(7deg) saturate(0.8) brightness(1.4)') }],
      damaskC: ['geDamCT', { k: 0.5, rough: F(0.85), draw: phFilter('contrast(0.62) saturate(0.7) brightness(1.5)') }], silkO: ['geSilkOT', { k: 0.15, rough: F(0.5), draw: phFilter('contrast(0.45) saturate(0.95) brightness(1.3)') }], leatherI: ['geLeathT', { k: 0.35, rough: F(0.45) }], porc: ['gePorcT', { k: 0.15, rough: F(0.15) }],
      emper: ['geEmperT', { k: 0.25, rough: F(0.12) }], dmskP: ['geDmskPT', { k: 0.3, rough: F(0.8), draw: phFilter('saturate(0.4) brightness(1.14)') }], stoneT: ['geStoneT', { k: 0.8, rough: F(0.8) }], checkM: ['geCheckT', { k: 0.6, rough: F(0.9) }],
      pebbles: ['gePebT', { k: 1.4, rough: F(0.7) }], cmarble: ['geCmarT', { k: 0.25, rough: F(0.2), draw: phFilter('saturate(0.55) brightness(1.14)') }]
    }, GET);
    await phLoad(LIB_TEXP, { marble: ['geMarbT', { k: 0.3, rough: F(0.12) }], brass: ['geBrassT', { k: 0.6, fine: 2, rough: (i, L) => clamp(0.3 + (0.48 - L) * 0.6, 0.18, 0.5) }], linen: ['geLinenT', { k: 0.4, rough: F(0.95) }],
      bark: ['geBarkT', { k: 1.4, rough: F(0.9) }], meadow: ['geLawnT', { k: 0.8, rough: F(0.95) }], mahogany: ['geMahogT', { k: 0.5, rough: R(0.35, 0.1) }] }, GET2);
    await phLoad(EX_TEXP, { planks: ['geTeakT', { k: 0.7, rough: R(0.55, 0.1), draw: phFilter('saturate(0.5) sepia(0.25) brightness(1.12)') }] }, { ok: false, n: 0 });
    // cut-outs and keyed panoramas keep their alpha
    for (const k of ['iron', 'balus', 'mansard', 'bateau', 'boxball', 'planter', 'plane', 'hydW', 'olive', 'skyFar', 'skyMid', 'skyGold', 'mounts', 'railing', 'venice', 'pine', 'plantM']) {
      const im = await kitImg(GE_TEXP[k]); if (im) { GEI[k] = im; PH_IMG['ge_' + k] = im; } }
  })();
}
// ---------- canvas textures: the TV's welcome, the room number ----------
function geCanvasTex() {
  { const W = 640, Hh = 360, [c, g] = kitCv(W, Hh), gr = g.createLinearGradient(0, 0, W, Hh); gr.addColorStop(0, '#20242c'); gr.addColorStop(1, '#0c0e12'); g.fillStyle = gr; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#c9a96a'; g.font = '300 20px Georgia, serif'; g.fillText('SHANGRI-LA PARIS', 48, 70); g.fillStyle = '#f2ece0'; g.font = '400 40px Georgia, serif'; g.fillText('Bienvenue, Mr Trimble', 48, 160);
    g.font = '300 19px Georgia, serif'; g.fillStyle = 'rgba(242,236,224,0.75)'; g.fillText('La Suite Gustave Eiffel', 48, 200); g.fillText('The tower sparkles for five minutes on the hour after dark', 48, 236);
    g.fillStyle = 'rgba(201,169,106,0.4)'; g.fillRect(48, 280, 544, 1); TEX.geTv = canvasTex(c); }
}
// ---------- the fitted carpet (v66): Ollie's gold-and-ivory floral at 1.5 m a repeat, with deep pile: fine fibres that fade below a pixel,
// broad light and dark sweeps where the pile lies different ways, a velvety brightening at grazing angles, and a plain old-gold border
// band with two ivory lines round each room (r = [x0, z0, x1, z1] of the room, bw = the band's inner edge from the wall) ----------
function geCarpMat(n, r, bw) {
  const m = kitTM(n, 'geCarpGT', { tile: 1.5, envMapIntensity: 0.25, color: 0xf6efe2, roughness: 1 }, { noWet: true, key: 'gecarp' + n,
    extraUniforms: { uCR: { value: new THREE.Vector4(r[0], r[1], r[2], r[3]) }, uCB: { value: bw } },
    fragPars: `uniform vec4 uCR; uniform float uCB;
float gcH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gcN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gcH(i), gcH(i + vec2(1.0, 0.0)), f.x), mix(gcH(i + vec2(0.0, 1.0)), gcH(i + vec2(1.0, 1.0)), f.x), f.y); }
`,
    afterMap: `{ vec2 q = vWPos.xz; float fp = length(fwidth(q));
  float bd = min(min(q.x - uCR.x, uCR.z - q.x), min(q.y - uCR.y, uCR.w - q.y)), fb = fwidth(bd) + 1e-4;
  float band = 1.0 - smoothstep(uCB - fb, uCB + fb, bd);
  float ln = max(1.0 - smoothstep(0.004, 0.004 + fb * 1.5, abs(bd - uCB - 0.022)), 1.0 - smoothstep(0.003, 0.003 + fb * 1.5, abs(bd - uCB * 0.3)));
  vec3 bc = vec3(0.36, 0.22, 0.055) * (0.92 + 0.16 * gcN(q * 2.3));
  diffuseColor.rgb = mix(diffuseColor.rgb, bc, band * 0.9); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.68, 0.5), ln * 0.85);
  float mac = gcN(q * vec2(0.55, 1.3) + 3.1) * 0.6 + gcN(q * 0.21) * 0.4; diffuseColor.rgb *= 0.88 + 0.22 * mac;
  float fib = gcN(q * 420.0) + gcN(q * 170.0 + 7.3) - 1.0; diffuseColor.rgb *= 1.0 + fib * 0.16 * (1.0 - smoothstep(0.0007, 0.0025, fp));
  float nv = abs(dot(normalize(vNormal), normalize(vViewPosition))); diffuseColor.rgb *= 0.84 + 0.55 * pow(1.0 - nv, 2.4); }
` }, 0xc8a040);
  if (m && m.normalScale) m.normalScale.set(0.55, 0.55); return m; }
// ---------- materials ----------
function geMats() {
  const nw = { noWet: true, key: 'gep' }, S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.85 : r, metalness: 0, tile: 1 }, x || {}), nw);
  const TM = (n, t, tile, x, fb) => kitTM(n, t, Object.assign({ tile }, x || {}), { noWet: true, key: 'get' }, fb);
  // walls, ceilings, paint, floors
  TM('geSilk', 'geSilkT', 0.75, { color: 0xfffcf6, envMapIntensity: 0.85 }, 0xefe6d6); TM('gePanel', 'gePanelT', 0.55, { color: 0xfffcf6, envMapIntensity: 0.85 }, 0xf0e8da);
  S('geCeil', 0xfbf8f2, 0.95, { envMapIntensity: 0.6 }); S('geIvory', 0xf7f3ea, 0.42, { envMapIntensity: 0.85 }); S('gePlaster', 0xefe8db, 0.9); S('geSlab', 0x6a655e, 0.9, { cast: false });
  TM('geChev', 'geChevT', 1.25, { envMapIntensity: 0.8 }, 0xb98a55); TM('geCarpet', 'geCarpT', 0.9, { color: 0xfff8ee }, 0xd8c8a8);
  TM('geCalac', 'geCalT', 1.1, { envMapIntensity: 0.9 }, 0xf2ece4); TM('geCalacV', 'geCalT', 0.8, { envMapIntensity: 0.9 }, 0xf2ece4); TM('geMosaic', 'geMosT', 0.32, { envMapIntensity: 0.7 }, 0xe8e6e2);
  TM('geMarble', 'geMarbT', 0.9, { envMapIntensity: 0.9 }, 0xf0eeea); TM('geLimeO', 'geLimeT', 1.8, { color: 0xfff6ea, envMapIntensity: 0.15 }, 0xd8ccb4);
  // furniture: pale marquetry and oak, gilt, brass, crystal
  TM('geMarq', 'geMarqT', 0.42, { envMapIntensity: 0.8 }, 0xd8b07a); TM('geOak', 'geOakT', 0.7, { color: 0xffeedd, envMapIntensity: 0.7 }, 0xd8b88a);
  S('geGold', 0xd6b26a, 0.32, { metalness: 0.75, envMapIntensity: 1.0 }); S('geGoldM', 0xc9a560, 0.45, { metalness: 0.5, envMapIntensity: 0.8 });
  TM('geGild', 'geGildT', 0.18, { metalness: 0.35, envMapIntensity: 1.0, color: 0xfff0d0 }, 0xc8a050); S('geBrass', 0xc8a464, 0.3, { metalness: 0.85 }); S('geChrome', 0xe4e6e8, 0.12, { metalness: 0.92 });
  S('geCrystal', 0xf4f7fa, 0.04, { transparent: true, opacity: 0.55, envMapIntensity: 1.6, emissive: col(0xfff0d8), emissiveIntensity: 0, depthWrite: false, cast: false });
  S('geCrysH', 0xf4f7fa, 0.06, { metalness: 0.3, envMapIntensity: 1.5, emissive: col(0xfff4e0), emissiveIntensity: 0.05, cast: false });
  // upholstery and soft things
  TM('geVelvet', 'geLinenT', 0.4, { color: 0xf4e6cc, envMapIntensity: 0.55 }, 0xe8d8bc); TM('geDamask', 'geDamT', 0.62, { envMapIntensity: 0.5 }, 0xe8d8b0); TM('geStripe', 'geStrT', 0.42, { envMapIntensity: 0.5 }, 0xe8d4a4);
  TM('geLinen', 'geLinenT', 0.45, { color: 0xfff8ec }, 0xe4dccc); TM('geLinenW', 'geLinenT', 0.45, { color: 0xfffdf8 }, 0xf2eee6);
  TM('geBed', 'geBedT', 0.6, { color: 0xffffff }, 0xf6f4f0); TM('geThrow', 'geThrowT', 0.5, { envMapIntensity: 0.5 }, 0xd8c098);
  TM('gePleat', 'gePleatT', 0.55, { side: THREE.DoubleSide, color: 0xfff6e6, envMapIntensity: 0.4 }, 0xeee2cc);
  TM('geVoile', 'geVoileT', 0.6, { side: THREE.DoubleSide, transparent: true, opacity: 0.62, depthWrite: false, cast: false, emissive: col(0xfff8ee), emissiveIntensity: 0 }, 0xf8f4ec);
  TM('geCanvas', 'geCanvT', 0.5, { color: 0xffffff }, 0xe2d8c4);
  // glass, mirror, lamps
  S('geGlass', 0xdfe8ee, 0.03, { transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 1.3 });
  S('geMirror', 0xeeeae2, 0.16, { metalness: 1.0, envMapIntensity: 1.7 }); roomMirror(MATS.geMirror); S('geMirrorB', 0xe8ecec, 0.04, { metalness: 1.0, envMapIntensity: 1.0 }); geBathMirror();
  S('geShade', 0xf8f0e0, 0.9, { side: THREE.DoubleSide, emissive: col(0xffc98c), emissiveIntensity: 0.05, cast: false }); S('geBulb', 0xfff4dc, 0.5, { emissive: col(0xffd6a0), emissiveIntensity: 0.2, cast: false });
  S('geFlame', 0xffd080, 0.5, { emissive: col(0xffa040), emissiveIntensity: 0, cast: false }); S('geWax', 0xf6efe2, 0.55, { emissive: col(0xffb060), emissiveIntensity: 0.1, cast: false });
  S('gePorc', 0xf8f7f4, 0.1, { envMapIntensity: 0.9 }); S('geTowel', 0xfbfaf6, 1); S('geBlack', 0x1c1b1a, 0.4); S('geTvS', 0x0a0b0d, 0.15, { envMapIntensity: 0.8 });
  stdMat('geTv', { color: col(0x0a0b0d), roughness: 0.12, emissive: col(0xffffff), emissiveMap: TEX.geTv, emissiveIntensity: 0, envMapIntensity: 0.8, tile: 1 }, { noWet: true, key: 'gep' });
  // the real suite (v65): gold-and-ivory carpet, blush and mustard velvets, grey damask curtains, ochre silk, ivory leather, ginger-jar porcelain,
  // mahogany, black lacquer and black glass; the bathroom's Emperador floor, Crema Marfil stone and peach damask; painted panelling in the salon
  TM('geCarpG', 'geCarpGT', 1.5, { envMapIntensity: 0.4, color: 0xfaf2e2 }, 0xc8a040);
  for (const [n, r, bw] of [['geCarpL', [GE.L.x0, GE.L.z0, GE.L.x1, GE.L.z1], 0.34], ['geCarpB', [GE.B.x0, GE.B.z0, GE.B.x1, GE.B.z1], 0.3], ['geCarpH', [GE.hall.x0, GE.hall.z0, GE.hall.x1, GE.hall.z1], 0.16]]) geCarpMat(n, r, bw); TM('geAub', 'geAubT', 1, { envMapIntensity: 0.4 }, 0xd8c8a8);
  TM('geVelB', 'geVelBT', 0.45, { envMapIntensity: 0.45 }, 0xd8b0a0); TM('geVelM', 'geVelMT', 0.35, { envMapIntensity: 0.4 }, 0xc08a20);
  TM('geDamC', 'geDamCT', 0.62, { side: THREE.DoubleSide, envMapIntensity: 0.4 }, 0xa8a090); TM('geSilkO', 'geSilkOT', 0.45, { envMapIntensity: 0.5 }, 0xc09040);
  TM('geLeathI', 'geLeathT', 0.45, { envMapIntensity: 0.6 }, 0xeee6d6); TM('gePorcJ', 'gePorcT', 0.22, { envMapIntensity: 0.9 }, 0xe8dcc4);
  TM('geEmper', 'geEmperT', 0.75, { envMapIntensity: 0.9 }, 0x3a2418); TM('geDmskP', 'geDmskPT', 0.62, { envMapIntensity: 0.4 }, 0xeac9a6); TM('geCmar', 'geCmarT', 0.8, { envMapIntensity: 0.7 }, 0xe0d0b8);
  TM('geMahog', 'geMahogT', 0.6, { envMapIntensity: 0.6 }, 0x4a2418);
  S('gePaint', 0xf7f3ec, 0.78, { envMapIntensity: 0.75 }); S('geLacq', 0x0e0d0d, 0.14, { envMapIntensity: 1.0 }); S('geLacqG', 0x1b2620, 0.3, { envMapIntensity: 0.8 }); S('geBlackM', 0x161514, 0.12, { envMapIntensity: 1.0 });
  S('geGlassBk', 0x090909, 0.04, { envMapIntensity: 1.3 }); S('geIronB', 0x181818, 0.42, { metalness: 0.45, envMapIntensity: 0.6 }); S('geCream', 0xf0e8d6, 0.32, { envMapIntensity: 0.8 }); S('geCrystal', 0xf2f5f8, 0.04, { transparent: true, opacity: 0.55, envMapIntensity: 1.4 });
  for (const [n, k] of [['geMountC', 'mounts'], ['geVenice', 'venice']]) { const im = GEI[k]; if (!im) continue; const t = kitImgTex(im, k === 'venice'); stdMat(n, { map: t, transparent: true, alphaTest: 0.04, depthWrite: false, roughness: k === 'venice' ? 0.1 : 0.32, metalness: k === 'venice' ? 0.2 : 0.65, tile: 1, envMapIntensity: k === 'venice' ? 1.4 : 1.0, color: k === 'venice' ? 0xffffff : 0xfff0c8 }, { noWet: true, key: 'geo' }); }
  // the fireplace and the clock
  S('geIronF', 0x2b2927, 0.55, { metalness: 0.35 }); S('geBrick', 0x5c3a2c, 0.92); S('geLog', 0x3d2c20, 0.95); S('geEmber', 0x1a0c06, 0.9, { emissive: 0xff5a1a, emissiveIntensity: 1.3 }); S('geMarbleW', 0xe4dfd6, 0.34, { envMapIntensity: 0.6 });
  { const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'), c = 256; const gr = g.createRadialGradient(c, c, 40, c, c, 256); gr.addColorStop(0, '#fffdf8'); gr.addColorStop(1, '#efe9de'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = '#222'; g.lineWidth = 3; g.beginPath(); g.arc(c, c, 236, 0, TAU); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(c, c, 206, 0, TAU); g.stroke(); g.beginPath(); g.arc(c, c, 196, 0, TAU); g.stroke();
    for (let k = 0; k < 60; k++) { const a = k / 60 * TAU, r0 = k % 5 ? 198 : 194; g.lineWidth = k % 5 ? 1.5 : 3; g.beginPath(); g.moveTo(c + Math.sin(a) * r0, c - Math.cos(a) * r0); g.lineTo(c + Math.sin(a) * 206, c - Math.cos(a) * 206); g.stroke(); }
    g.fillStyle = '#1c1c1c'; g.font = '600 46px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const RN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.save(); g.translate(c + Math.sin(a) * 160, c - Math.cos(a) * 160); g.rotate(a); g.fillText(RN[k], 0, 0); g.restore(); }
    g.font = 'italic 24px Georgia, serif'; g.fillText('à Paris', c, c + 70);
    const hand = (a, L, w, col) => { g.save(); g.translate(c, c); g.rotate(a); g.fillStyle = col; g.beginPath(); g.moveTo(-w, 18); g.lineTo(-w * 0.6, -L * 0.7); g.lineTo(0, -L); g.lineTo(w * 0.6, -L * 0.7); g.lineTo(w, 18); g.closePath(); g.fill(); g.beginPath(); g.arc(0, -L * 0.62, w * 1.6, 0, TAU); g.fill(); g.restore(); };
    hand(TAU * (10.15 / 12), 110, 7, '#1d2a52'); hand(TAU * (9 / 60), 175, 5, '#1d2a52'); g.fillStyle = '#b8892c'; g.beginPath(); g.arc(c, c, 10, 0, TAU); g.fill();
    const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4; stdMat('geDial', { map: tex, roughness: 0.22, tile: 1, envMapIntensity: 0.6 }, { noWet: true, key: 'geo' }); }
  S('geLeaf', 0x4f6a3e, 0.7); S('geStem', 0x5a6b3a, 0.8); S('geCham', 0xf0d890, 0.08, { transparent: true, opacity: 0.55, depthWrite: false, cast: false }); S('geBottle', 0x1e3a24, 0.15);
  S('geMacP', 0xe8b4c0, 0.75); S('geMacG', 0xc8dca0, 0.75); S('geMacY', 0xf0e0a8, 0.75); S('geSilver', 0xd8d8d6, 0.2, { metalness: 0.9 });
  // the pictures: the chinoiserie panel and the ink landscape, the rug
  for (const [n, t, fb] of [['geChin', 'geChinT', 0xc89a40], ['geInk', 'geInkT', 0xd8d0c0], ['geRug', 'geRugT', 0xe8dcc0]]) { const T = TEX[t]; if (T) texMat(n, t, { tile: 1, envMapIntensity: 0.4 }, { noWet: true, key: 'get' }); else S(n, fb, 0.8); }
}
// ---------- helpers (world coordinates; copied from Exeter's and the library's, renamed) ----------
function geBox(x0, x1, y0, y1, z0, z1, mat, B) { (B || SB).add(boxG(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)), mat, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); }
function geCyl(x, z, y0, y1, rt, rb, mat, seg, open, B) { (B || SB).add(cylG(rt, rb, y1 - y0, seg || 16, open), mat, mtx(x, (y0 + y1) / 2, z)); }
function geFloor(x0, x1, z0, z1, mat, y, B) { const w = x1 - x0, d = z1 - z0, g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + x1) / 2 + p.getX(i), -((z0 + z1) / 2 + p.getZ(i))); g.userData.metric = true; (B || SB).add(g, mat, mtx((x0 + x1) / 2, y === undefined ? 0.002 : y, (z0 + z1) / 2), { uvOff: [0, 0] }); }
function geUV(g) { const p = g.attributes.position, n = g.attributes.normal || (g.computeVertexNormals(), g.attributes.normal), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else uv.setXY(i, p.getX(i), p.getY(i)); }
  g.userData.metric = true; return g; }
const geRB = (w, h, d, r, seg) => geUV(roundBoxG(w, h, d, r, seg || 3));
function geTubeG(pts, r, seg, rad) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))), g = new THREE.TubeGeometry(c, seg || 24, Array.isArray(r) ? 1 : r, rad || 8, false);
  if (Array.isArray(r)) { const p = g.attributes.position, n = (seg || 24) + 1, k = (rad || 8) + 1; for (let i = 0; i < n; i++) { const t = i / (n - 1), rr = lerp(r[0], r[1], t), cp = c.getPointAt(t); for (let j = 0; j < k; j++) { const q = i * k + j; p.setXYZ(q, cp.x + (p.getX(q) - cp.x) * rr, cp.y + (p.getY(q) - cp.y) * rr, cp.z + (p.getZ(q) - cp.z) * rr); } } g.computeVertexNormals(); }
  return g; }
function geLeg(B, mat, a, b, rb, rt, seg) { const q = beamM(a[0], a[1], a[2], b[0], b[1], b[2]); const g = cylG(rt, rb, q.L, seg || 10); g.rotateZ(-PI / 2); return B.add(g, mat, q.m); }
// a run of wall with openings (ax 'z': a wall at constant z between c0 and c1, spanning a0..a1 along x; ax 'x': constant x, spanning z)
function geWallRun(ax, c0, c1, a0, a1, ops, H, mat, B) {
  H = H || GE.H; const E = 0.003, M = mat || MATS.gePlaster;
  const mk = (a, b, y0, y1) => { if (b - a < 1e-3 || y1 - y0 < 1e-3) return; if (ax === 'z') geBox(a, b, y0, y1, c0, c1, M, B); else geBox(c0, c1, y0, y1, a, b, M, B); };
  let cur = a0; (ops || []).slice().sort((p, q) => p.a - q.a).forEach(o => { mk(cur, o.a, 0, H); if (o.y0 > 0) mk(o.a - E, o.b + E, -E, o.y0); mk(o.a - E, o.b + E, o.y1, H + E); cur = o.b; }); mk(cur, a1, 0, H);
}
// a finish (wallpaper, panels) on a wall face between a0..a1, y0..y1, skipping openings; W from kitWall
function geFinish(W, a0, a1, y0, y1, mat, ops, off) {
  let cur = a0; (ops || []).slice().sort((p, q) => p.a - q.a).forEach(o => { kitWallRect(SB, W, cur, o.a, y0, y1, mat, off || 0.002); if (o.y0 > y0) kitWallRect(SB, W, o.a, o.b, y0, Math.min(o.y0, y1), mat, off || 0.002); if (o.y1 < y1) kitWallRect(SB, W, o.a, o.b, Math.max(o.y1, y0), y1, mat, off || 0.002); cur = o.b; });
  kitWallRect(SB, W, cur, a1, y0, y1, mat, off || 0.002); }
// thin gilt bead rectangle on a wall (panel mouldings, Empire style)
function geBead(W, a0, a1, y0, y1, fw, mat, off) { const o = off || 0.008, am = (a0 + a1) / 2, ym = (y0 + y1) / 2, w = a1 - a0, h = y1 - y0, M = mat || MATS.geGoldM;
  for (const s of [-1, 1]) { SB.add(boxG(w + fw, fw, 0.012), M, kitWM(W, am, ym + s * h / 2, o)); SB.add(boxG(fw, h - fw, 0.012), M, kitWM(W, am + s * W.k * w / 2, ym, o)); } }
// a coved cornice (Ollie's copied cornice tile bridging wall and ceiling at 45 degrees) and a skirting along a wall from a0 to a1
function geCornice(W, a0, a1, H, sk) { const am = (a0 + a1) / 2, L = a1 - a0, w = 0.27, p = kitOnWall(W, am, (H || GE.H) - 0.095, 0.095), T = TEX.geCornT;
  const g = new THREE.PlaneGeometry(L, w), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / (w * 1.83));
  SB.add(g, T ? MATS.geCorn : MATS.geCeil, mtx(p.x, p.y, p.z, PI / 4, p.ry, 0));
  if (sk !== false) { const ops = Array.isArray(sk) ? sk.slice().sort((p, q) => p[0] - q[0]) : [], segs = []; let c = a0; for (const d of ops) { segs.push([c, d[0] - (d[2] || 0.08)]); c = d[1] + (d[2] || 0.08); } segs.push([c, a1]);
    for (const [s0, s1] of segs) { if (s1 - s0 < 0.02) continue; const Ls = s1 - s0, q = kitOnWall(W, (s0 + s1) / 2, 0.09, 0.01); SB.add(W.ax === 'z' ? boxG(Ls, 0.18, 0.02) : boxG(0.02, 0.18, Ls), MATS.geIvory, mtx(q.x, q.y, q.z)); } } }
// reverse a geometry's faces
function geFlip(g) { const ix = g.index; if (ix) { const a = ix.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } ix.needsUpdate = true; } const n = g.attributes.normal; if (n) { for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } return g; }
// ---------- the shell: outer walls with the French doors, partitions, floors, ceilings, cornices, finishes ----------
function geShell() {
  const H = GE.H, M = MATS, L = GE.L, Bd = GE.B, Hl = GE.hall, Ba = GE.bath, Fo = GE.foy, T = 0.2, DH = GE.DH;
  if (TEX.geCornT) texMat('geCorn', 'geCornT', { tile: 1, envMapIntensity: 0.4, color: 0xfffaf0 }, { noWet: true, key: 'get' });
  // the outer walls: south (bedroom window and the two French doors), west (the west French door); the bedroom wall's west end and the north walls
  const opS = [{ a: GE.winB[0], b: GE.winB[1], y0: 0, y1: DH }, ...GE.doorsS.map(d => ({ a: d[0], b: d[1], y0: 0, y1: DH }))];
  geWallRun('z', -GE.WT, 0, Bd.x0 - T, L.x1 + GE.WT, opS, H, M.geLimeO || M.gePlaster);
  geWallRun('x', L.x1, L.x1 + GE.WT, 0, 4.4, [{ a: GE.doorW[0], b: GE.doorW[1], y0: 0, y1: DH }], H, M.geLimeO || M.gePlaster);
  geWallRun('x', L.x1, L.x1 + T, 4.4, L.z1 + T, [], H); geWallRun('x', Bd.x0 - T, Bd.x0, 0, Ba.z1 + T, [], H);
  geWallRun('z', L.z1, L.z1 + T, Fo.x1, L.x1 + T, [], H); geWallRun('x', Fo.x1, Fo.x1 + T, L.z1 + T, Fo.z1, [], H);
  geWallRun('z', Fo.z1, Fo.z1 + T, -0.2, Fo.x1 + T, [{ a: 0.55, b: 1.45, y0: 0, y1: 2.3 }], H);
  // partitions: living | bedroom-hall (with the hall door), bedroom | hall-bath (bedroom and bath doors), hall | powder room
  geWallRun('x', -0.2, 0, 0, Fo.z1, [{ a: GE.enf[0], b: GE.enf[1], y0: 0, y1: 2.45 }, { a: GE.hallDoor[0], b: GE.hallDoor[1], y0: 0, y1: 2.45 }], H);
  geWallRun('z', 4.4, 4.6, Bd.x0, -0.2, [{ a: GE.bedDoor[0], b: GE.bedDoor[1], y0: 0, y1: 2.3 }, { a: GE.bathDoor[0], b: GE.bathDoor[1], y0: 0, y1: 2.3 }], H);
  geWallRun('z', 6.0, 6.2, Hl.x0, -0.2, [{ a: -1.35, b: -0.65, y0: 0, y1: 2.2 }], H);
  // the bathroom's east wall (hall and powder room beyond), the powder room's back wall, the bathroom's back wall
  geWallRun('x', Ba.x1, Hl.x0, 4.6, Ba.z1 + T, [], H); geWallRun('z', 7.6, 7.8, Hl.x0, -0.2, [], H); geWallRun('z', Ba.z1, Ba.z1 + T, Bd.x0, Ba.x1, [], H);
  // slabs: the floor under everything, the ceiling over it (the terrace's roof is the sky)
  geBox(Bd.x0 - T, L.x1 + GE.WT, -0.35, 0, -GE.WT, Fo.z1 + T, M.geSlab); geBox(Bd.x0 - T, L.x1 + GE.WT, H, H + 0.35, -GE.WT, Fo.z1 + T, M.geCeil);
  geBox(Ba.x0, Ba.x1, Ba.H, H, Ba.z0, Ba.z1, M.geCeil); geBox(Hl.x0, Hl.x1, 2.75, H, Hl.z0, Hl.z1, M.geCeil);
  // floors: chevron in the living room, the hall and the foyer's edge; carpet in the bedroom; marble in the foyer; mosaic in the bath; thresholds in marble
  geFloor(L.x0, L.x1, L.z0, L.z1, M.geCarpL || M.geCarpG); geFloor(Hl.x0, Hl.x1, Hl.z0, Hl.z1, M.geCarpH || M.geCarpG); geFloor(Bd.x0, Bd.x1, Bd.z0, Bd.z1, M.geCarpB || M.geCarpG); geFloor(Fo.x0, Fo.x1, Fo.z0, Fo.z1, M.geCalac);
  geFloor(Ba.x0, Ba.x1, Ba.z0, Ba.z1, M.geEmper); { const b = 0.2, w = 0.06, y = 0.005; geFloor(Ba.x0 + b, Ba.x1 - b - w, Ba.z0 + b, Ba.z0 + b + w, M.geCmar, y); geFloor(Ba.x1 - b - w, Ba.x1 - b, Ba.z0 + b, Ba.z1 - b - w, M.geCmar, y); geFloor(Ba.x0 + b + w, Ba.x1 - b, Ba.z1 - b - w, Ba.z1 - b, M.geCmar, y); geFloor(Ba.x0 + b, Ba.x0 + b + w, Ba.z0 + b + w, Ba.z1 - b, M.geCmar, y);
    for (let x = Ba.x0 + 0.65; x < Ba.x1 - 0.4; x += 0.5) for (let z = Ba.z0 + 0.65; z < Ba.z1 - 0.4; z += 0.5) SB.add(planeUV(0.07, 0.07, [0.4, 0.4, 0.5, 0.5]).rotateX(-PI / 2).rotateY(PI / 4), M.geCmar, mtx(x, y, z)); } geFloor(-0.2, 0, GE.hallDoor[0], GE.hallDoor[1], M.geMarble, 0.004); geFloor(-0.2, 0, GE.enf[0], GE.enf[1], M.geMarble, 0.004);
  geFloor(GE.bedDoor[0], GE.bedDoor[1], 4.4, 4.6, M.geMarble, 0.004); geFloor(GE.bathDoor[0], GE.bathDoor[1], 4.4, 4.6, M.geMarble, 0.004);
  for (const d of GE.doorsS) geFloor(d[0], d[1], -GE.WT, 0, M.geMarble, 0.006); geFloor(L.x1, L.x1 + GE.WT, GE.doorW[0], GE.doorW[1], M.geMarble, 0.006); geFloor(GE.winB[0], GE.winB[1], -GE.WT, 0, M.geMarble, 0.006);
  // finishes: silk wallpaper above a painted skirting, gilt-beaded panels; textured panels behind the bed; marble in the bath
  const Ws = kitWall('z', 0, 1), Ww = kitWall('x', L.x1, -1), We = kitWall('x', 0, 1), Wn = kitWall('z', L.z1, -1);
  geFinish(Ws, L.x0, L.x1, 0.18, H - 0.18, M.gePaint, GE.doorsS.map(d => ({ a: d[0], b: d[1], y0: 0, y1: DH })));
  geFinish(Ww, 0, L.z1, 0.18, H - 0.18, M.gePaint, [{ a: GE.doorW[0], b: GE.doorW[1], y0: 0, y1: DH }]);
  geFinish(We, 0, L.z1, 0.18, H - 0.18, M.gePaint, [{ a: GE.enf[0], b: GE.enf[1], y0: 0, y1: 2.45 }, { a: GE.hallDoor[0], b: GE.hallDoor[1], y0: 0, y1: 2.45 }]);
  geFinish(Wn, Fo.x1, L.x1, 0.18, H - 0.18, M.gePaint, []);
  const gaps = (a0, a1, ops) => { const r = []; let c = a0; for (const d of ops.slice().sort((p, q) => p[0] - q[0])) { r.push([c, d[0]]); c = d[1]; } r.push([c, a1]); return r; };
  for (const [W, a0, a1, ops, sk] of [[Ws, 0, L.x1, GE.doorsS.map(d => [d[0], d[1], 0])], [Ww, 0, L.z1, [[GE.doorW[0], GE.doorW[1], 0]]], [We, 0, L.z1, [GE.enf, [1.5, 3.2], GE.hallDoor], [GE.enf, [1.57, 3.13, 0], GE.hallDoor]], [Wn, Fo.x1, L.x1, []]]) {
    geCornice(W, a0, a1, undefined, sk || ops);
    for (const [g0, g1] of gaps(a0, a1, ops)) { if (g1 - g0 > 0.7) { geBead(W, g0 + 0.16, g1 - 0.16, 0.32, 0.82, 0.03, M.geIvory, 0.006); geBead(W, g0 + 0.16, g1 - 0.16, 1.1, H - 0.42, 0.03, M.geIvory, 0.006);
        geBead(W, g0 + 0.23, g1 - 0.23, 1.17, H - 0.49, 0.008, M.geGoldM, 0.007); geBead(W, g0 + 0.23, g1 - 0.23, 0.39, 0.75, 0.008, M.geGoldM, 0.007); }
      if (g1 - g0 > 0.05) { const p = kitOnWall(W, (g0 + g1) / 2, 0.95, 0.012); SB.add(W.ax === 'z' ? boxG(g1 - g0, 0.045, 0.024) : boxG(0.024, 0.045, g1 - g0), M.geIvory, mtx(p.x, p.y, p.z)); } } }
  // the salon's ceiling: a moulded panel with a gilt fillet, a big plaster rose over the chandelier
  { const y = H, ins = 0.55, x0 = L.x0 + ins, x1 = L.x1 - ins, z0 = L.z0 + ins, z1 = L.z1 - ins, pin = (w, k, m, h) => { const a = x0 + k, b = x1 - k, c = z0 + k, d = z1 - k;
      geBox(a, b - w, y - h, y - 0.002, c, c + w, m); geBox(b - w, b, y - h, y - 0.002, c, d - w, m); geBox(a + w, b, y - h, y - 0.002, d - w, d, m); geBox(a, a + w, y - h, y - 0.002, c + w, d, m); };
    pin(0.06, 0, M.geIvory, 0.028); pin(0.012, 0.1, M.geGoldM, 0.012);
    SB.add(latheG([[0, -0.07], [0.12, -0.06], [0.16, -0.035], [0.26, -0.04], [0.34, -0.022], [0.44, -0.018], [0.5, -0.004], [0.52, 0]], 40), M.geCeil, mtx(GE.ctr[0], y, GE.ctr[1])); SB.add(new THREE.TorusGeometry(0.42, 0.011, 6, 48), M.geGold, mtx(GE.ctr[0], y - 0.016, GE.ctr[1], PI / 2, 0, 0)); }
  // the bedroom: silk walls, the panelled wall behind the bed
  const Bs = kitWall('z', 0, 1), Bw = kitWall('x', Bd.x0, 1), Be = kitWall('x', -0.2, -1), Bn = kitWall('z', 4.4, -1);
  geFinish(Bs, Bd.x0, Bd.x1, 0.18, H - 0.18, M.geSilk, [{ a: GE.winB[0], b: GE.winB[1], y0: 0, y1: DH }]); geFinish(Bw, 0, 4.4, 0.18, H - 0.18, M.geSilk, []); geFinish(Be, 0, 4.4, 0.18, H - 0.18, M.geSilk, [{ a: GE.enf[0], b: GE.enf[1], y0: 0, y1: 2.45 }]);
  geFinish(Bn, Bd.x0, Bd.x1, 0.18, H - 0.18, M.geSilk, [{ a: GE.bedDoor[0], b: GE.bedDoor[1], y0: 0, y1: 2.3 }, { a: GE.bathDoor[0], b: GE.bathDoor[1], y0: 0, y1: 2.3 }]);
  for (const [W, a0, a1, ops] of [[Bs, Bd.x0, Bd.x1, [[GE.winB[0], GE.winB[1], 0]]], [Bw, 0, 4.4, []], [Be, 0, 4.4, [GE.enf]], [Bn, Bd.x0, Bd.x1, [GE.bedDoor, GE.bathDoor]]]) geCornice(W, a0, a1, undefined, ops);
  geBead(Bn, -4.2, -1.65, 0.3, H - 0.35, 0.02, M.geGoldM); geBead(Bw, 0.6, 3.8, 0.32, H - 0.4, 0.016); geBead(Be, 1.68, 4.0, 0.32, H - 0.4, 0.016);
  // the hall and the foyer: silk walls, a lower ceiling in the hall
  geFinish(kitWall('z', 4.6, 1), Hl.x0, Hl.x1, 0.18, 2.75, M.gePaint, [{ a: GE.bedDoor[0], b: GE.bedDoor[1], y0: 0, y1: 2.3 }]); geFinish(kitWall('z', 6.0, -1), Hl.x0, Hl.x1, 0.18, 2.75, M.gePaint, [{ a: -1.35, b: -0.65, y0: 0, y1: 2.2 }]);
  geFinish(kitWall('x', Hl.x0, 1), Hl.z0, Hl.z1, 0.18, 2.75, M.gePaint, []); geFinish(kitWall('x', -0.2, -1), Hl.z0, Hl.z1, 0.18, 2.75, M.gePaint, [{ a: GE.hallDoor[0], b: GE.hallDoor[1], y0: 0, y1: 2.45 }]);
  for (const [W, a0, a1, ops] of [[kitWall('z', 4.6, 1), Hl.x0, Hl.x1, [GE.bedDoor]], [kitWall('z', 6.0, -1), Hl.x0, Hl.x1, [[-1.35, -0.65]]], [kitWall('x', Hl.x0, 1), Hl.z0, Hl.z1, []], [kitWall('x', -0.2, -1), Hl.z0, Hl.z1, [GE.hallDoor]]]) geCornice(W, a0, a1, 2.75, ops);
  geFinish(kitWall('x', 0, 1), Fo.z0, Fo.z1, 0.18, H - 0.18, M.gePaint, []); geFinish(kitWall('x', Fo.x1, -1), Fo.z0 + 0.2, Fo.z1, 0.18, H - 0.18, M.gePaint, []); geFinish(kitWall('z', Fo.z1, -1), Fo.x0, Fo.x1, 0.18, H - 0.18, M.gePaint, [{ a: 0.55, b: 1.45, y0: 0, y1: 2.3 }]);
  for (const [W, a0, a1, ops] of [[kitWall('x', 0, 1), Fo.z0, Fo.z1, []], [kitWall('x', Fo.x1, -1), Fo.z0 + 0.2, Fo.z1, []], [kitWall('z', Fo.z1, -1), Fo.x0, Fo.x1, [[0.55, 1.45]]]]) geCornice(W, a0, a1, undefined, ops);
  // the bathroom: Calacatta walls (no skirting), the vanity wall in a lighter vein
  for (const [W, a0, a1, ops] of [[kitWall('z', 4.6, 1), Ba.x0, Ba.x1, [{ a: GE.bathDoor[0], b: GE.bathDoor[1], y0: 0, y1: 2.3 }]], [kitWall('z', Ba.z1, -1), Ba.x0, Ba.x1, []], [kitWall('x', Ba.x0, 1), Ba.z0, Ba.z1, []], [kitWall('x', Ba.x1, -1), Ba.z0, Ba.z1, []]])
    { if (W.ax === 'x' && W.c === Ba.x1) geFinish(W, a0, a1, 0, Ba.H, M.geCmar, ops, 0.003); else { geFinish(W, a0, a1, 0, 1.15, M.geCmar, ops, 0.003); geFinish(W, a0, a1, 1.15, Ba.H, M.geDmskP, ops, 0.003);
      for (const [g0, g1] of (ops.length ? [[a0, ops[0].a], [ops[0].b, a1]] : [[a0, a1]])) { const p = kitOnWall(W, (g0 + g1) / 2, 1.165, 0.018); SB.add(W.ax === 'z' ? boxG(g1 - g0, 0.03, 0.03) : boxG(0.03, 0.03, g1 - g0), M.geCmar, mtx(p.x, p.y, p.z)); } } }
  // door cases: painted architraves round every opening
  const arch = (W, a0, a1, y1) => { const s = 0.08, am = (a0 + a1) / 2; for (const a of [a0 - s / 2, a1 + s / 2]) SB.add(W.ax === 'z' ? boxG(s, y1, 0.025) : boxG(0.025, y1, s), M.geIvory, (() => { const p = kitOnWall(W, a, y1 / 2, 0.012); return mtx(p.x, p.y, p.z); })());
    const p = kitOnWall(W, am, y1 + s / 2, 0.012); SB.add(W.ax === 'z' ? boxG(a1 - a0 + s * 2, s, 0.025) : boxG(0.025, s, a1 - a0 + s * 2), M.geIvory, mtx(p.x, p.y, p.z)); };
  arch(We, GE.hallDoor[0], GE.hallDoor[1], 2.45); arch(kitWall('x', -0.2, -1), GE.hallDoor[0], GE.hallDoor[1], 2.45); arch(We, GE.enf[0], GE.enf[1], 2.45); arch(Be, GE.enf[0], GE.enf[1], 2.45);
  for (const d of [GE.bedDoor, GE.bathDoor]) { arch(Bn, d[0], d[1], 2.3); arch(kitWall('z', 4.6, 1), d[0], d[1], 2.3); }
  arch(kitWall('z', 6.0, -1), -1.35, -0.65, 2.2); arch(kitWall('z', Fo.z1, -1), 0.55, 1.45, 2.3);
  // the closed doors: the powder room and the entrance; the open bedroom and bathroom doors (panelled, ivory, brass handles)
  const leaf = (x0, x1, z, y1, nz) => { geBox(x0 + 0.004, x1 - 0.004, 0.004, y1 - 0.004, z - 0.022, z + 0.022, M.geIvory); const w = x1 - x0;
    for (const [py0, py1] of [[0.2, y1 * 0.45], [y1 * 0.5, y1 - 0.2]]) { const W = kitWall('z', z + nz * 0.022, nz); geBead(W, x0 + 0.13, x1 - 0.13, py0, py1, 0.018, M.geIvory, 0.006); }
    geCyl(x1 - 0.08, z + nz * 0.04, 1.02, 1.04, 0.011, 0.011, M.geBrass, 10); geBox(x1 - 0.14, x1 - 0.06, 1.025, 1.035, z + nz * 0.05, z + nz * 0.06, M.geBrass); };
  leaf(-1.35, -0.65, 6.1, 2.2, -1); leaf(0.55, 1.45, Fo.z1 + 0.1, 2.3, -1);
  const openLeaf = (hx, hz, w, h, ang, nm) => { const g = new THREE.Group(); g.position.set(hx, 0, hz); g.rotation.y = ang; const B2 = new Builder(); geDoorLeaf(B2, w, h); B2.build(g, nm); scene.add(g); };
  openLeaf(GE.bedDoor[1] - 0.02, 4.38, GE.bedDoor[1] - GE.bedDoor[0] - 0.03, 2.28, PI / 2 + 0.08, 'geBedDoor'); openLeaf(GE.bathDoor[0] + 0.02, 4.38, 0.72, 2.28, PI / 2 - 0.08, 'geBathDoor');
  { const w = (GE.enf[1] - GE.enf[0]) / 2 - 0.012; openLeaf(0.035, GE.enf[0] + 0.02, w, 2.43, 0.05, 'geEnfA'); openLeaf(0.035, GE.enf[1] - 0.02, w, 2.43, -0.05, 'geEnfB'); }
  cover(Bd.x0 - 0.2, -0.05, L.x1 + 0.05, Fo.z1 + 0.2, () => H - 0.05, 0.3);
}
function geDoorLeaf(B2, w, h) { const M = MATS, fw = 0.022; geBox(0.004, w - 0.004, 0.004, h - 0.004, -0.02, 0.02, M.geIvory, B2);
  for (const s of [-1, 1]) { for (const [p0, p1] of [[0.2, h * 0.42], [h * 0.47, h - 0.17]]) { const x0 = 0.09, x1 = w - 0.09, z0 = s > 0 ? 0.02 : -0.027, z1 = z0 + 0.007;
      geBox(x0, x1, p0, p0 + fw, z0, z1, M.geIvory, B2); geBox(x0, x1, p1 - fw, p1, z0, z1, M.geIvory, B2); geBox(x0, x0 + fw, p0 + fw, p1 - fw, z0, z1, M.geIvory, B2); geBox(x1 - fw, x1, p0 + fw, p1 - fw, z0, z1, M.geIvory, B2); }
    const zh = s * 0.02; B2.add(cylG(0.024, 0.024, 0.008, 16).rotateX(PI / 2), M.geBrass, mtx(w - 0.07, 1.02, zh + s * 0.004)); B2.add(cylG(0.008, 0.008, 0.05, 8).rotateX(PI / 2), M.geBrass, mtx(w - 0.07, 1.02, zh + s * 0.03)); geBox(w - 0.19, w - 0.07, 1.012, 1.028, zh + s * 0.05 - 0.008, zh + s * 0.05 + 0.008, M.geBrass, B2); } }
// ---------- French doors and the bedroom window: painted frames, glazing bars, brass espagnolettes; the living room's doors stand open ----------
// a leaf in its own frame: hinge at the origin, width w along +x, local +z = the room side
function geLeafB(B, w, h, bars) { const M = MATS, F = M.geIvory, s = 0.065, r = 0.1;
  geBox(0, s, 0, h, -0.025, 0.025, F, B); geBox(w - s, w, 0, h, -0.025, 0.025, F, B); geBox(s, w - s, 0.002, r * 1.6, -0.024, 0.024, F, B); geBox(s, w - s, h - s, h - 0.002, -0.024, 0.024, F, B);
  const g0 = r * 1.6, n = bars || 4, ph = (h - s - g0) / n; for (let k = 1; k < n; k++) geBox(s, w - s, g0 + ph * k - 0.013, g0 + ph * k + 0.013, -0.018, 0.018, F, B);
  B.add(new THREE.PlaneGeometry(w - 2 * s, h - s - g0), M.geGlass, mtx(w / 2, (g0 + h - s) / 2, 0));
  geBox(w - 0.035, w - 0.02, 0.15, h - 0.15, 0.025, 0.04, M.geBrass, B); geBox(w - 0.06, w - 0.02, 1.05, 1.15, 0.03, 0.06, M.geBrass, B); }
// W: the wall seen from the room (W.n points into the room). Leaves hinge on the jambs and, open, swing in against the reveals' room side.
function geOpening(W, a0, a1, h, open, nm) {
  const M = MATS, F = M.geIvory, wd = a1 - a0, n = W.n, lw = (wd - 0.12) / 2, sw = PI / 2 - 0.12;
  const fr = (a, b, y0, y1, d0, d1) => { const p = W.c - n * d1, q = W.c - n * d0, lo = Math.min(p, q), hi = Math.max(p, q); if (W.ax === 'z') geBox(a, b, y0, y1, lo, hi, F); else geBox(lo, hi, y0, y1, a, b, F); };
  fr(a0, a0 + 0.06, 0, h, 0.04, 0.16); fr(a1 - 0.06, a1, 0, h, 0.04, 0.16); fr(a0, a1, h - 0.06, h, 0.04, 0.16); fr(a0, a1, 0, 0.02, 0.04, 0.16);
  for (const side of [0, 1]) {
    const g = new THREE.Group(), B = new Builder(); geLeafB(B, lw - 0.008, h - 0.075, 4); B.build(g, nm + side); const hinge = side === 0 ? a0 + 0.064 : a1 - 0.064, d = W.c - n * 0.1;
    if (W.ax === 'z') { g.position.set(hinge, 0.006, d); g.rotation.y = side === 0 ? (open ? -sw * n : 0) : (open ? PI + sw * n : PI); g.scale.z = side === 0 ? n : -n; }
    else { g.position.set(d, 0.006, hinge); g.rotation.y = side === 0 ? (open ? -PI / 2 + sw * n : -PI / 2) : (open ? PI / 2 - sw * n : PI / 2); g.scale.z = side === 0 ? -n : n; }
    g.traverse(o => { if (o.isMesh) { o.castShadow = o.material !== M.geGlass; o.receiveShadow = true; } }); scene.add(g); (GE.leaves = GE.leaves || []).push(g);
  }
}
function geWindows() {
  const Ws = kitWall('z', 0, 1), Ww = kitWall('x', GE.L.x1, -1);
  for (const d of GE.doorsS) geOpening(Ws, d[0], d[1], GE.DH, true, 'geLeafS');
  geOpening(Ww, GE.doorW[0], GE.doorW[1], GE.DH, true, 'geLeafW');
  geOpening(Ws, GE.winB[0], GE.winB[1], GE.DH, false, 'geLeafB');
  // curtains at every opening: ivory silk drapes gathered to the sides on a gilt pole, voile sheers behind them
  const cur = (W, a0, a1) => { const M = MATS, y1 = GE.H - 0.12, ext = 0.3;
    // R9 round 6: ChatGPT's curtain set (rod, board, valance, fringe, drapes, sheers, tie-backs) when the Models switch is on; the set's footprint is 0.302 m deep from the wall
    { const am = (a0 + a1) / 2, p = kitOnWall(W, am, 0, 0.151); if (Math.abs(a1 - a0 - 1.4) < 0.01 && modelPut(W.ax === 'z' && am < 0 ? 'bedroom' : 'salon', 'curtain_frenchdoor', mtx(p.x, 0, p.z, 0, p.ry + PI, 0), { damaskC: M.geDamC, sheer: M.geVoile, fringe: M.geGoldM, gilt: M.geGild })) return; }
    { const p0 = kitOnWall(W, a0 - ext, y1, 0.13), p1 = kitOnWall(W, a1 + ext, y1, 0.13); addRod(SB, M.geGold, [p0.x, p0.y, p0.z], [p1.x, p1.y, p1.z], 0.016, 10);
      for (const p of [p0, p1]) SB.add(new THREE.SphereGeometry(0.035, 12, 8), M.geGold, mtx(p.x, p.y, p.z));
      // (v66) a pleated damask valance with a gold fringe under a gilt cornice board
      const Lv = a1 - a0 + 2 * ext + 0.14, am = (a0 + a1) / 2, cb = kitOnWall(W, am, y1 + 0.05, 0.11), fr = kitOnWall(W, am, y1 - 0.4, 0.215);
      SB.add(W.ax === 'z' ? boxG(Lv, 0.13, 0.22) : boxG(0.22, 0.13, Lv), M.geGild, mtx(cb.x, cb.y, cb.z)); SB.add(gePleatG(Lv - 0.04, 0.42, 0.12, 0.03, 3, 0.0), M.geDamC, kitWM(W, am, y1 - 0.19, 0.205));
      SB.add(W.ax === 'z' ? boxG(Lv - 0.04, 0.04, 0.014) : boxG(0.014, 0.04, Lv - 0.04), M.geGoldM, mtx(fr.x, fr.y, fr.z)); }
    for (const s of [-1, 1]) { const a = s < 0 ? a0 - ext * 0.45 : a1 + ext * 0.45, wdt = 0.5;
      SB.add(gePleatG(wdt, y1 - 0.02, 0.1, 0.045, 6, 0.28), M.geDamC, kitWM(W, a, (y1 - 0.02) / 2, 0.13));
      SB.add(gePleatG(0.42, y1 - 0.04, 0.07, 0.025, 4, 0.2), M.geVoile, kitWM(W, s < 0 ? a0 - 0.02 : a1 + 0.02, (y1 - 0.04) / 2, 0.075));
      // a tasselled tie-back at 1.0 m
      const p = kitOnWall(W, a + s * 0.02, 1.0, 0.18); SB.add(new THREE.TorusGeometry(0.11, 0.012, 6, 16), M.geGoldM, mtx(p.x, p.y, p.z, PI / 2, p.ry, 0, 1, 1, 0.55)); } };
  for (const d of GE.doorsS) cur(Ws, d[0], d[1]); cur(Ww, GE.doorW[0], GE.doorW[1]); cur(kitWall('z', 0, 1), GE.winB[0], GE.winB[1]);
}
// a gathered drape: pleats deeper at the bottom where it's tied back (gath = how much the middle pulls in)
function gePleatG(w, h, fold, amp, segH, gath) { const n = Math.max(8, Math.round(w / fold * 8)), g = new THREE.PlaneGeometry(w, h, n, segH || 4), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = 0.5 - y / h, pinch = 1 - (gath || 0) * Math.exp(-Math.pow((y + h / 2 - 1.0) / 0.35, 2)), f = 1 + 0.35 * t;
    p.setXYZ(i, x * pinch, y, Math.sin((x + w / 2) / fold * TAU) * amp * f + (gath || 0) * 0.08 * (1 - pinch) * 3); uv.setXY(i, x + w / 2, y + h / 2); }
  g.computeVertexNormals(); g.userData.metric = true; return g; }
