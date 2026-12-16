// ===================== 92 VENICE: THE PIANO NOBILE ON THE GRAND CANAL (constants, textures, materials, helpers, the salon's shell, the quadrifora, the balcony) =====================
// An invented Gothic palazzo on the north bank of the Grand Canal, straight across the water from Santa Maria della Salute (an
// interpretation of the view from the palazzi round Santa Maria del Giglio). World: the salon's floor y = 0, 6.2 m above the canal
// (VN.WL). -Z faces bearing 165 (SSE), across the canal; +X is bearing 255, upstream towards the Accademia and the sunset; -X runs
// downstream to the Bacino di San Marco. The salon is x -4.6..4.6, z 0..7.6, 5.2 m high; its canal wall (0.6 thick, z -0.6..0) has
// a Gothic quadrifora in the middle (four ogee-headed lights on columns, quatrefoil tracery above) opening onto an Istrian-stone
// balcony (x -2.25..2.25, z -2.05..-0.6), and a single ogee window either side (x +-3.35). No sheets of its own: every tile is
// copied from other places (91), plus canvas textures.
const VN = { BEAR: 165, H: 5.2, WT: 0.6, WL: -6.2,
  R: { x0: -4.6, x1: 4.6, z0: 0, z1: 7.6 },
  Q: { x0: -1.89, x1: 1.89, lw: 0.78, ys: 3.05, ya: 3.75, yt: 4.42, cols: [-1.0, 0, 1.0], lights: [-1.5, -0.5, 0.5, 1.5] },
  SWX: [-3.35, 3.35], SW: { w: 0.92, y0: 0.55, ys: 3.02, ya: 3.62, yt: 3.95 },
  BAL: { x0: -2.25, x1: 2.25, z0: -2.05, z1: -0.6 },
  seatB: [-0.95, -1.3], seatS: [0, 4.86], seatT: [3.15, 1.6], chairT: [2.62, 2.14], chand: [0, 3.9], ready: false };
const VNT = { ok: false, n: 0 }, VNT2 = { ok: false, n: 0 }, VNI = {};
function vnRng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
// real offsets (metres east, north) to the scene
function vnXZ(E, N) { const b = VN.BEAR * DEG, cb = Math.cos(b), sb = Math.sin(b); return [E * cb - N * sb, N * cb + E * sb]; }
// ---------- textures: all copied from other places (91), plus the shared library and the extra sheet ----------
function vnTexLoad() {
  if (typeof VN_TEXP === 'undefined') return null;
  const F = v => () => v, R = phRough;
  return (async () => {
    await phLoad(VN_TEXP, {
      damask: ['vnDamT', { k: 0.7, rough: R(0.6, 0.25), draw: phFilter('hue-rotate(-34deg) saturate(1.35) brightness(0.62) contrast(1.08)') }],
      render: ['vnRenderT', { k: 0.6, rough: F(0.92) }], gilding: ['vnGildT', { k: 1.4, rough: F(0.4) }], cmarble: ['vnCmarT', { k: 0.25, rough: F(0.16) }],
      pastoral: ['vnCeilPT', { k: 0.2, clampT: true, rough: F(0.85) }], portrait: ['vnPortT', { k: 0.2, clampT: true, rough: F(0.6) }], lakeArt: ['vnLakeT', { k: 0.2, clampT: true, rough: F(0.6) }], stillLife: ['vnStillT', { k: 0.2, clampT: true, rough: F(0.6) }],
      roseVel: ['vnRoseVT', { k: 0.5, rough: F(0.75) }], damaskG: ['vnDamGT', { k: 0.6, rough: R(0.5, 0.2) }], calac: ['vnCalT', { k: 0.25, rough: F(0.1) }], emper: ['vnEmpT', { k: 0.25, rough: F(0.12) }],
      cornice: ['vnCornT', { k: 1.5, rough: F(0.8), draw: phFilter('saturate(0.6) brightness(1.08)') }], brick: ['vnBrickT', { k: 1.3, rough: F(0.92), draw: phFilter('brightness(1.55) saturate(0.85)') }], gilt: ['vnGiltT', { k: 1.5, rough: F(0.38) }],
      plaster: ['vnPlasT', { k: 0.14, rough: F(0.34) }], limestone: ['vnStoneT', { k: 0.4, rough: F(0.78), draw: phFilter('saturate(0.35) brightness(1.12)') }], lime: ['vnAshT', { k: 0.9, rough: F(0.8), draw: phFilter('saturate(0.4) brightness(1.1)') }],
      zinc: ['vnLeadT', { k: 0.5, rough: F(0.5), draw: phFilter('saturate(0.3) brightness(1.05)') }], stucco: ['vnStucT', { k: 0.5, rough: F(0.92) }], roof: ['vnRoofTT', { k: 1.2, rough: F(0.85) }], roofT: ['vnRoof2T', { k: 1.2, rough: F(0.85) }],
      rope: ['vnRopeT', { k: 0.8, rough: F(0.9) }], deck: ['vnDeckT', { k: 0.4, rough: R(0.3, 0.1) }], varnish: ['vnVarnT', { k: 0.25, rough: F(0.18) }],
      grime: ['vnGrimeT', { k: 0.8, rough: F(0.93), draw: phFilter('saturate(0.15) brightness(1.18) contrast(1.05)') }], pink: ['vnPinkT', { k: 0.9, rough: F(0.93) }], limeS: ['vnLimeST', { k: 0.9, rough: F(0.86), draw: phFilter('saturate(0.3) brightness(1.06)') }],
      velvet: ['vnVelT', { k: 0.5, rough: F(0.78) }], marble: ['vnMarbT', { k: 0.3, rough: F(0.12) }], brass: ['vnBrassT', { k: 0.6, fine: 2, rough: (i, L) => clamp(0.3 + (0.48 - L) * 0.6, 0.18, 0.5) }],
      mahog: ['vnMahogT', { k: 0.5, rough: R(0.35, 0.1) }], burl: ['vnBurlT', { k: 0.4, rough: R(0.3, 0.1) }], linen: ['vnLinenT', { k: 0.4, rough: F(0.95) }]
    }, VNT);
    await phLoad(EX_TEXP, { terrazzo: ['vnTerrT', { k: 0.35, rough: F(0.2) }] }, VNT2);
    // cut-outs keep their alpha
    for (const k of ['venice', 'cartouche', 'corner', 'rose', 'fringe', 'balus', 'shutter']) { const im = await kitImg(VN_TEXP[k]); if (im) { VNI[k] = im; PH_IMG['vn_' + k] = im; } }
  })();
}
// ---------- canvas textures: roundel glass, the striped mooring poles, the TV-free room's welcome card ----------
function vnCanvasTex() {
  // Venetian "rui": bullseye roundels in lead, 8 x 8 to a tile (a tile = 0.5 m)
  { const S = 256, [c, g] = kitCv(S, S); g.fillStyle = 'rgba(52,56,54,0.94)'; g.fillRect(0, 0, S, S);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const x = i * 32 + 16, y = j * 32 + 16, gr = g.createRadialGradient(x, y, 1, x, y, 15);
      gr.addColorStop(0, 'rgba(250,252,240,0.62)'); gr.addColorStop(0.18, 'rgba(214,226,206,0.3)'); gr.addColorStop(0.75, 'rgba(200,214,192,0.26)'); gr.addColorStop(1, 'rgba(170,186,164,0.42)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 14.2, 0, TAU); g.fill(); g.strokeStyle = 'rgba(40,42,40,0.95)'; g.lineWidth = 2.2; g.stroke();
      g.strokeStyle = 'rgba(255,255,250,0.25)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.stroke(); }
    // the little diamonds between the roundels are glass too
    for (let j = 0; j <= 8; j++) for (let i = 0; i <= 8; i++) { g.fillStyle = 'rgba(190,206,186,0.32)'; g.beginPath(); g.arc(i * 32, j * 32, 4.2, 0, TAU); g.fill(); }
    const t = canvasTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; TEX.vnRui = t; }
  // the paline: spiral bands (blue and white, the palazzo's colours) with a gilt cap band
  { const [c, g] = kitCv(64, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) { const b = ((y + x * 0.5) / 32) % 2 < 1; g.fillStyle = b ? '#1d3f8a' : '#f2efe6'; g.fillRect(x, y, 1, 1); }
    const t = canvasTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; TEX.vnPole = t; }
  { const [c, g] = kitCv(64, 256); for (let y = 0; y < 256; y++) for (let x = 0; x < 64; x++) { const b = ((y + x * 0.5) / 32) % 2 < 1; g.fillStyle = b ? '#a31c22' : '#f4efe4'; g.fillRect(x, y, 1, 1); }
    const t = canvasTex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; TEX.vnPoleR = t; }
  // the vaporetto's stop sign (yellow and black ACTV-style lettering)
  { const [c, g] = kitCv(512, 96); g.fillStyle = '#f1c40f'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#111'; g.font = '700 52px Helvetica, Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText('SALUTE', 24, 50); g.font = '700 40px Helvetica, Arial, sans-serif'; g.fillText('1', 440, 50); TEX.vnStop = canvasTex(c); }
  { const [c, g] = kitCv(256, 64); g.fillStyle = '#111'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#ffcc33'; g.font = '700 40px Helvetica, Arial, sans-serif'; g.textBaseline = 'middle'; g.fillText('1  LIDO', 14, 34); TEX.vnLine = canvasTex(c); }
}
// ---------- shared GLSL: value noise, and the weathering of Venetian walls: green-black algae at the waterline, rising damp, soot streaks ----------
const VN_NOISE = `
float vnH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(vnH(i), vnH(i + vec2(1.0, 0.0)), f.x), mix(vnH(i + vec2(0.0, 1.0)), vnH(i + vec2(1.0, 1.0)), f.x), f.y); }
`;
function vnWeather(k) { const WL = VN.WL.toFixed(2);
  return `{ vec3 wp = vWPos; float hz = wp.x * 0.73 + wp.z * 0.68; float fp = length(fwidth(wp));
  float wy = wp.y - (${WL}), alg = 0.0, slime = 0.0, damp = 0.0;
  if (wy < 3.6) { float nb = vnN(vec2(hz * 1.7, 0.5)) * 0.22 + vnN(vec2(hz * 6.1, 2.0)) * 0.08;   // v84: the waterline's noise only near the water
    alg = 1.0 - smoothstep(0.42 + nb, 0.8 + nb, wy); slime = 1.0 - smoothstep(-0.05, 0.3 + nb * 0.5, wy); damp = (1.0 - smoothstep(0.6, 2.4 + nb * 3.0, wy)) * ${(k * 0.55).toFixed(2)}; }
  float st = vnN(vec2(hz * 3.3, wp.y * 0.18)); if (uLite < 0.5) st *= vnN(vec2(hz * 0.9 + 4.0, wp.y * 0.05)); else st *= 0.62; float streak = smoothstep(0.25, 0.6, st) * ${(k * 0.35).toFixed(2)} * (1.0 - smoothstep(0.004, 0.02, fp) * 0.3);
  diffuseColor.rgb *= 1.0 - damp * 0.35 - streak;
  if (alg > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.055, 0.075, 0.045) * (0.8 + 0.4 * vnN(vec2(hz * 9.0, wp.y * 7.0))), alg * 0.9);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.045, 0.03), slime * 0.7); vnWet = max(alg * 0.75, slime); }
`; }
// smooth ashlar of Istrian stone: fine joints in courses (world-space, so they run on round as well as flat faces), each block a touch different
const VN_ASHLAR = `{ vec3 wp = vWPos; vec3 nW = normalize(cross(dFdx(wp), dFdy(wp))); float u = abs(nW.x) > abs(nW.z) ? wp.z : wp.x; if (abs(nW.y) > 0.8) u = wp.x;
  float cy = wp.y / 0.62, row = floor(cy), cu = u / 1.24 + row * 0.5, fwy = fwidth(cy) + 1e-4, fwu = fwidth(cu) + 1e-4;
  float jy = 1.0 - smoothstep(0.0, fwy * 1.5 + 0.02, min(fract(cy), 1.0 - fract(cy))), ju = 1.0 - smoothstep(0.0, fwu * 1.5 + 0.012, min(fract(cu), 1.0 - fract(cu)));
  float fade = 1.0 - smoothstep(0.08, 0.35, max(fwy, fwu)); float blk = vnH(vec2(floor(cu), row));
  diffuseColor.rgb *= (1.0 - max(jy, ju) * 0.28 * fade) * (0.95 + 0.08 * blk); }
`;
// ---------- materials ----------
function vnMats() {
  const nw = { noWet: true, key: 'vnp' }, S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.85 : r, metalness: 0, tile: 1 }, x || {}), nw);
  const TM = (n, t, tile, x, fb, key) => kitTM(n, t, Object.assign({ tile }, x || {}), { noWet: true, key: key || 'vnt' }, fb);
  // the salon: terrazzo alla veneziana with a band of rosso Verona round the walls, damask above a painted dado, marmorino on the canal wall
  { const r = VN.R; const m = kitTM('vnTerr', 'vnTerrT', { tile: 0.9, envMapIntensity: 0.9, color: 0xfff6ea, roughness: 1 }, { noWet: true, key: 'vnterr',
      fragPars: VN_NOISE, afterMap: `{ vec2 q = vWPos.xz; float bd = min(min(q.x - (${r.x0.toFixed(2)}), ${r.x1.toFixed(2)} - q.x), min(q.y - (${r.z0.toFixed(2)}), ${r.z1.toFixed(2)} - q.y)); float fb = fwidth(bd) + 1e-4;
  float band = smoothstep(0.24 - fb, 0.24 + fb, bd) * (1.0 - smoothstep(0.58 - fb, 0.58 + fb, bd)); float ln = 1.0 - smoothstep(0.012, 0.012 + fb * 1.5, abs(bd - 0.66));
  float ins = step(0.0, q.y) * (1.0 - step(${r.x1.toFixed(2)}, abs(q.x)));
  vec3 rosso = diffuseColor.rgb * vec3(1.05, 0.52, 0.4); diffuseColor.rgb = mix(diffuseColor.rgb, rosso, band * 0.85 * ins); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.22, 0.2, 0.18), ln * 0.7 * ins);
  diffuseColor.rgb *= 0.94 + 0.12 * vnN(q * 0.7); }` }, 0xd8cfc0);
    if (m && m.normalScale) m.normalScale.set(0.4, 0.4); }
  TM('vnDam', 'vnDamT', 0.62, { envMapIntensity: 0.5 }, 0x7a1418); TM('vnMarm', 'vnPlasT', 2.2, { color: 0xfbf2e2, envMapIntensity: 0.8 }, 0xf0e6d4);
  S('vnDado', 0xf2ead8, 0.5, { envMapIntensity: 0.8 }); S('vnCeil', 0xe9dfcc, 0.92, { envMapIntensity: 0.5 }); S('vnSlab', 0x5c5650, 0.9, { cast: false });
  TM('vnCorn', 'vnCornT', 1, { color: 0xfffaf0, envMapIntensity: 0.6 }, 0xf0e8da); TM('vnGild', 'vnGildT', 0.22, { metalness: 0.4, envMapIntensity: 1.0, color: 0xfff0d0 }, 0xc8a050); TM('vnGilt', 'vnGiltT', 1, { metalness: 0.4, envMapIntensity: 1.0, color: 0xfff0d0 }, 0xc8a050);
  S('vnGold', 0xd8b06a, 0.3, { metalness: 0.8, envMapIntensity: 1.0 }); S('vnGoldM', 0xc9a560, 0.45, { metalness: 0.55, envMapIntensity: 0.8 });
  // upholstery, wood, marble, brass
  TM('vnVel', 'vnVelT', 0.45, { envMapIntensity: 0.45 }, 0x7a1018); TM('vnVelR', 'vnRoseVT', 0.45, { envMapIntensity: 0.45 }, 0xa04050); TM('vnDamG', 'vnDamGT', 0.4, { envMapIntensity: 0.5 }, 0xe8d8b0);
  TM('vnWood', 'vnMahogT', 0.6, { envMapIntensity: 0.6, color: 0xe8d0c0 }, 0x4a2418); TM('vnBurl', 'vnBurlT', 0.5, { envMapIntensity: 0.7 }, 0x6a3a1a); TM('vnLinen', 'vnLinenT', 0.45, { color: 0xfffaf0 }, 0xf0eadc);
  TM('vnMarb', 'vnMarbT', 0.9, { envMapIntensity: 0.9 }, 0xf0eeea); TM('vnCal', 'vnCalT', 0.9, { envMapIntensity: 0.9 }, 0xf2ece4); TM('vnEmp', 'vnEmpT', 0.8, { envMapIntensity: 0.9 }, 0x3a2418);
  TM('vnBrass', 'vnBrassT', 0.4, { metalness: 0.85, envMapIntensity: 1.0 }, 0xc8a464); S('vnIron', 0x1e1d1c, 0.45, { metalness: 0.5, envMapIntensity: 0.6 }); S('vnBlack', 0x141312, 0.35);
  // glass: the roundel windows, plain glass, Murano (clear, rose, aquamarine, amber), the mirror
  stdMat('vnRui', { map: TEX.vnRui, color: col(0xffffff), roughness: 0.08, transparent: true, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.2, tile: 0.5, cast: false, receive: false }, { noWet: true, key: 'vnglass' });
  S('vnGlass', 0xdfe8ee, 0.03, { transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 1.3 });
  S('vnMur', 0xd8e2e4, 0.02, { transparent: true, opacity: 0.78, envMapIntensity: 2.4, metalness: 0.15, emissive: col(0xfff0d8), emissiveIntensity: 0, depthWrite: false, cast: false });
  S('vnMurP', 0xe8789a, 0.04, { transparent: true, opacity: 0.85, envMapIntensity: 1.5, emissive: col(0xff9ab0), emissiveIntensity: 0, depthWrite: false, cast: false });
  S('vnMurT', 0x62c6b8, 0.04, { transparent: true, opacity: 0.85, envMapIntensity: 1.5, emissive: col(0x7fe0d4), emissiveIntensity: 0, depthWrite: false, cast: false });
  S('vnMurA', 0xe8b860, 0.05, { metalness: 0.2, envMapIntensity: 1.5, emissive: col(0xffc060), emissiveIntensity: 0, cast: false });
  S('vnMirror', 0xeeeae2, 0.12, { metalness: 1.0, envMapIntensity: 1.6 });
  S('vnShade', 0xf8ecd8, 0.9, { side: THREE.DoubleSide, emissive: col(0xffc98c), emissiveIntensity: 0.05, cast: false }); S('vnBulb', 0xfff4dc, 0.5, { emissive: col(0xffd6a0), emissiveIntensity: 0.2, cast: false });
  S('vnFlame', 0xffd080, 0.5, { emissive: col(0xffa040), emissiveIntensity: 0, cast: false }); S('vnWax', 0xf6efe2, 0.55, { emissive: col(0xffb060), emissiveIntensity: 0.1, cast: false });
  S('vnPorc', 0xf8f7f4, 0.12, { envMapIntensity: 0.9 }); S('vnLeaf', 0x4f6a3e, 0.7); S('vnPaper', 0xf4efe2, 0.9); S('vnSilver', 0xd8d8d6, 0.2, { metalness: 0.9 });
  S('vnSpritz', 0xff6a1a, 0.05, { transparent: true, opacity: 0.78, depthWrite: false, cast: false, emissive: col(0xff5a10), emissiveIntensity: 0.08 }); S('vnOlive', 0x5a6a2a, 0.35); S('vnOrange', 0xf08a20, 0.6);
  // the pictures
  for (const [n, t, fb] of [['vnPaintL', 'vnLakeT', 0x8a7a5a], ['vnPaintP', 'vnPortT', 0x9a8a7a], ['vnPaintS', 'vnStillT', 0x5a4030], ['vnCeilP', 'vnCeilPT', 0xc8b89a]]) { if (TEX[t]) texMat(n, t, { tile: 1, envMapIntensity: 0.35 }, { noWet: true, key: 'vnt' }); else S(n, fb, 0.8); }
  // cut-outs: the Venetian mirror border, stucco cartouches and corners, the ceiling rose, gold fringe, balustrades, shutters
  for (const [n, k, o] of [['vnVenice', 'venice', { roughness: 0.1, metalness: 0.2, envMapIntensity: 1.4 }], ['vnCart', 'cartouche', { roughness: 0.4, metalness: 0.4, envMapIntensity: 1.0, color: 0xfff0c8 }], ['vnCorner', 'corner', { roughness: 0.4, metalness: 0.4, envMapIntensity: 1.0, color: 0xfff0c8 }],
    ['vnRose', 'rose', { roughness: 0.8, color: 0xfffaf0, envMapIntensity: 0.5 }], ['vnFringe', 'fringe', { roughness: 0.5, metalness: 0.3, color: 0xfff0d0, side: THREE.DoubleSide }], ['vnBalus', 'balus', { roughness: 0.8, color: 0xf2eee6, side: THREE.DoubleSide, envMapIntensity: 0.05 }],
    ['vnShut', 'shutter', { roughness: 0.8, color: 0xdde8d4, side: THREE.DoubleSide, envMapIntensity: 0.05 }]]) {
    const im = VNI[k]; if (!im) continue; const t = kitImgTex(im, k === 'venice'); stdMat(n, Object.assign({ map: t, transparent: false, alphaTest: 0.4, tile: 1 }, o), { noWet: true, key: 'vno', a2c: true }); }
  // outside: Istrian stone, stucco (tinted per building by vertex colour), brick, lead, roof tiles, windows lit and unlit
  const wPars = VN_NOISE + 'float vnWet = 0.0;\n', wRough = '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.22, vnWet);';
  for (const [n, t, tile, x, fb, k] of [['vnStone', 'vnStoneT', 1.6, { color: 0xf6f2ea, envMapIntensity: 0.06 }, 0xece6da, 1.0], ['vnAsh', 'vnAshT', 2.4, { color: 0xf8f4ec, envMapIntensity: 0.06 }, 0xe6e0d4, 1.0],
    ['vnStuc', 'vnGrimeT', 3.2, { vertexColors: true, envMapIntensity: 0.05 }, 0xd8b8a0, 1.2], ['vnPeel', 'vnPinkT', 2.6, { vertexColors: true, envMapIntensity: 0.05 }, 0xd8a8a0, 1.0], ['vnBrick', 'vnBrickT', 1.1, { color: 0xf0d8c8, envMapIntensity: 0.05 }, 0x8a4a34, 0.8],
    ['vnLimeS', 'vnLimeST', 2.2, { color: 0xf4f0e8, envMapIntensity: 0.06 }, 0xd8d2c6, 1.0], ['vnIstr', 'vnStoneT', 3.4, { color: 0xfbf7f0, envMapIntensity: 0.06 }, 0xf0ebe0, 0.7]])
    kitTM(n, t, Object.assign({ tile }, x), { noWet: true, key: 'vnw' + n, fragPars: wPars + 'uniform float uVnFlood;\n', afterMap: vnWeather(k) + (n === 'vnIstr' ? VN_ASHLAR : ''), roughFrag: wRough, afterEmissive: /vnStone|vnAsh|vnLimeS|vnBrick|vnIstr/.test(n) ? VN_FLOOD : '' }, fb);
  kitTM('vnLead', 'vnLeadT', { tile: 2.0, color: 0xc4c8cc, envMapIntensity: 0.08, metalness: 0.2 }, { noWet: true, key: 'vnlead', fragPars: 'uniform float uVnFlood;\n', afterEmissive: VN_FLOOD }, 0x8a9096); TM('vnRoof', 'vnRoofTT', 1.3, { vertexColors: true, envMapIntensity: 0.04 }, 0xa85a3a); TM('vnRoof2', 'vnRoof2T', 1.6, { envMapIntensity: 0.04 }, 0x9a5434);
  S('vnWinD', 0x14181a, 0.12, { envMapIntensity: 0.25, metalness: 0.3 }); S('vnWinL', 0x2a2014, 0.3, { emissive: col(0xffb866), emissiveIntensity: 0, envMapIntensity: 0.1 });
  S('vnDark', 0x0c0b0a, 0.9, { envMapIntensity: 0.02 }); S('vnDoorG', 0x1f2a22, 0.6, { envMapIntensity: 0.05 }); S('vnTimber', 0x5a4a38, 0.85, { envMapIntensity: 0.04 }); stdMat('vnStatue', { color: col(0xe8e4dc), roughness: 0.82, envMapIntensity: 0.05, tile: 1 }, { noWet: true, key: 'vnstat', fragPars: 'uniform float uVnFlood;\n', afterEmissive: VN_FLOOD });
  S('vnGlobe', 0xe0b050, 0.22, { metalness: 1.0, envMapIntensity: 0.6 }); S('vnGreen', 0x5f8a72, 0.6, { envMapIntensity: 0.05 }); S('vnLampG', 0xfff2d0, 0.4, { emissive: col(0xffc878), emissiveIntensity: 0, cast: false });
  stdMat('vnPole', { map: TEX.vnPole, roughness: 0.5, tile: 1, envMapIntensity: 0.1 }, nw); stdMat('vnPoleR', { map: TEX.vnPoleR, roughness: 0.5, tile: 1, envMapIntensity: 0.1 }, nw); S('vnPile', 0x4a4036, 0.95, { envMapIntensity: 0.03 });
  // boats: gondola lacquer, varnished mahogany, white hulls, chrome, the felze's blue cover, red velvet seats
  S('vnLacq', 0x08080a, 0.16, { envMapIntensity: 0.6 }); TM('vnVarn', 'vnVarnT', 0.6, { envMapIntensity: 0.7, color: 0xffe4cc }, 0x6a2c12); S('vnHullW', 0xf2f0ea, 0.35, { envMapIntensity: 0.15 }); S('vnChrome', 0xe4e6e8, 0.12, { metalness: 0.92, envMapIntensity: 0.6 });
  S('vnCover', 0x1d2c58, 0.8, { envMapIntensity: 0.05 }); S('vnSeat', 0x6a0e14, 0.7, { envMapIntensity: 0.1 }); S('vnCabin', 0x2a3236, 0.2, { envMapIntensity: 0.3, emissive: col(0xffe0a8), emissiveIntensity: 0 });
  stdMat('vnStop', { map: TEX.vnStop, roughness: 0.5, tile: 1, envMapIntensity: 0.05, emissive: col(0xffffff), emissiveMap: TEX.vnStop, emissiveIntensity: 0 }, nw);
  stdMat('vnLine', { map: TEX.vnLine, roughness: 0.5, tile: 1, envMapIntensity: 0.05, emissive: col(0xffffff), emissiveMap: TEX.vnLine, emissiveIntensity: 0 }, nw);
  S('vnShirt', 0xf4f2ee, 0.9); S('vnStripe', 0x1a2a5a, 0.9); S('vnSkin', 0xc89a7a, 0.7); S('vnHat', 0xe6d29a, 0.85); S('vnRibbon', 0x9a1a1a, 0.7); S('vnCloth', 0x2a2a30, 0.9);
}
// ---------- helpers (world coordinates) ----------
function vnBox(x0, x1, y0, y1, z0, z1, mat, B, o) { (B || SB).add(boxF(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)), mat, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), o); }
function vnFloor(x0, x1, z0, z1, mat, y, B) { const w = x1 - x0, d = z1 - z0, g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + x1) / 2 + p.getX(i), -((z0 + z1) / 2 + p.getZ(i))); g.userData.metric = true; (B || SB).add(g, mat, mtx((x0 + x1) / 2, y === undefined ? 0.002 : y, (z0 + z1) / 2), { uvOff: [0, 0] }); }
function vnCeilP(x0, x1, z0, z1, mat, y, B) { const w = x1 - x0, d = z1 - z0, g = new THREE.PlaneGeometry(w, d); g.rotateX(PI / 2); const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + x1) / 2 + p.getX(i), (z0 + z1) / 2 + p.getZ(i)); g.userData.metric = true; (B || SB).add(g, mat, mtx((x0 + x1) / 2, y, (z0 + z1) / 2), { uvOff: [0, 0] }); }
// box-projected metric UVs on any geometry (in its own frame)
function vnUV(g) { const p = g.attributes.position, n = g.attributes.normal || (g.computeVertexNormals(), g.attributes.normal), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else uv.setXY(i, p.getX(i), p.getY(i)); }
  g.userData.metric = true; return g; }
const vnRB = (w, h, d, r, seg) => vnUV(roundBoxG(w, h, d, r, seg || 3));
// an ogee arch: the points of one side from the springing (s = 0) to the apex (s = 1); lower part convex, upper concave, both ends vertical
function vnOgee(cx, w, ys, ya, n, side) { const pts = []; for (let i = 0; i <= n; i++) { const s = i / n, f = s * s * (3 - 2 * s); pts.push([cx + side * w * (1 - f), ys + (ya - ys) * Math.pow(s, 0.92)]); } return pts; }
// an arched head's outline from one springing to the other (kind: 'ogee' | 'round' | 'gothic' (pointed) | 'flat')
function vnHead(cx, w, ys, kind, hh, n) { n = n || 10; const pts = [];
  if (kind === 'ogee') { const a = vnOgee(cx, w, ys, ys + hh, n, -1), b = vnOgee(cx, w, ys, ys + hh, n, 1).reverse(); return a.concat(b.slice(1)); }
  if (kind === 'round') { for (let i = 0; i <= n * 2; i++) { const a = PI - i / (n * 2) * PI; pts.push([cx + Math.cos(a) * w, ys + Math.sin(a) * w]); } return pts; }
  if (kind === 'gothic') { const r = w * 1.6, c1 = cx - w + r, c2 = cx + w - r, a1 = Math.acos((cx - c1) / r);   // pointed: two arcs of radius r, each centred towards the other jamb
    for (let i = 0; i <= n; i++) { const a = PI + (a1 - PI) * i / n; pts.push([c1 + Math.cos(a) * r, ys + Math.sin(a) * r]); }
    for (let i = 1; i <= n; i++) { const a = (PI - a1) * (1 - i / n); pts.push([c2 + Math.cos(a) * r, ys + Math.sin(a) * r]); }
    return pts; }
  return [[cx - w, ys], [cx + w, ys]]; }
const vnHeadH = (kind, w) => kind === 'ogee' ? w * 1.75 : kind === 'round' ? w : kind === 'gothic' ? Math.sqrt(Math.pow(w * 1.6, 2) - Math.pow(w * 0.6, 2)) : 0;
const V2 = p => new THREE.Vector2(p[0], p[1]);
// an extruded slab from a 2-D outline (x, y) and holes, depth along +z from 0; bev = small rounded edge
const vnDedupe = pts => { const o = []; for (const p of pts) { const q = o[o.length - 1]; if (!q || Math.abs(q[0] - p[0]) > 1e-5 || Math.abs(q[1] - p[1]) > 1e-5) o.push(p); } const f = o[0], l = o[o.length - 1]; if (o.length > 2 && Math.abs(f[0] - l[0]) < 1e-5 && Math.abs(f[1] - l[1]) < 1e-5) o.pop(); return o; };
function vnExtr(outline, holes, depth, bev) { outline = vnDedupe(outline); holes = (holes || []).map(vnDedupe); const sh = new THREE.Shape(outline.map(V2)); for (const h of holes || []) sh.holes.push(new THREE.Path(h.map(V2)));
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: !!bev, bevelThickness: bev || 0, bevelSize: bev || 0, bevelSegments: bev ? 2 : 0, curveSegments: 6 }); g.userData.metric = true; return g; }
// a quatrefoil outline (four lobes of radius b whose centres are a from the middle), rot 0 = lobes up/down/left/right
function vnQuatre(cx, cy, a, b, n, rot) { const pts = []; n = n || 48;
  for (let i = 0; i < n; i++) { const th = i / n * TAU; let r = 0; for (let k = 0; k < 4; k++) { const ph = k * PI / 2 + (rot || 0), d = th - ph, s = a * Math.sin(d); if (Math.abs(s) <= b) r = Math.max(r, a * Math.cos(d) + Math.sqrt(b * b - s * s)); } pts.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r]); }
  return pts; }
// a Gothic column: attic base, a slightly swelling shaft, a bell capital of stiff leaves under a square abacus (y0 to y1, radius r)
function vnColumn(B, mat, x, z, y0, y1, r, half) { const h = y1 - y0, cap = Math.min(0.32, h * 0.12), bs = Math.min(0.2, h * 0.07);
  const prof = [[0, 0], [r * 1.55, 0], [r * 1.55, bs * 0.25], [r * 1.42, bs * 0.4], [r * 1.18, bs * 0.55], [r * 1.3, bs * 0.75], [r * 1.05, bs], [r, bs * 1.1], [r * 1.05, h * 0.4], [r, h - cap - 0.02], [r * 1.12, h - cap], [r * 1.1, h - cap + 0.02],
    [r * 1.25, h - cap * 0.6], [r * 1.62, h - cap * 0.18], [r * 1.62, h - cap * 0.1], [0, h - cap * 0.1]];
  B.add(latheG(half === 'lo' ? prof.filter((_, i) => i % 2 === 0 || i === prof.length - 1) : prof, half === 'lo' ? 7 : half ? 12 : 16), mat, mtx(x, y0, z));
  // the capital's leaves: four crockets curling out under the abacus
  if (half !== 'lo') for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4; B.add(ellG(r * 0.42, cap * 0.5, r * 0.3, 6, 5), mat, mtx(x + Math.cos(a) * r * 1.25, y0 + h - cap * 0.42, z + Math.sin(a) * r * 1.25, 0, -a, 0)); }
  B.add(boxF(r * 3.5, cap * 0.22, r * 3.5), mat, mtx(x, y1 - cap * 0.11, z)); }
// ---------- the salon's shell ----------
function vnShell() {
  const M = MATS, R = VN.R, H = VN.H, Q = VN.Q, z0 = -VN.WT;
  // floor and ceiling
  vnFloor(R.x0, R.x1, R.z0, R.z1, M.vnTerr); vnCeilP(R.x0, R.x1, R.z0, R.z1, M.vnCeil, H - 0.002);
  // the threshold stones in the quadrifora and the floor of each window's reveal
  vnBox(Q.x0, Q.x1, -0.02, 0.012, z0, 0, M.vnStone);
  // side and back walls (outside unseen)
  vnBox(R.x0 - 0.3, R.x0, -0.4, H + 0.5, R.z0 + 0.002, R.z1 + 0.3, M.vnSlab); vnBox(R.x1, R.x1 + 0.3, -0.4, H + 0.5, R.z0 + 0.002, R.z1 + 0.3, M.vnSlab); vnBox(R.x0, R.x1, -0.4, H + 0.5, R.z1, R.z1 + 0.3, M.vnSlab);
  vnBox(R.x0, R.x1, H, H + 0.5, R.z0, R.z1, M.vnSlab); vnBox(R.x0, R.x1, -0.5, -0.02, R.z0, R.z1, M.vnSlab);
  // the canal wall (z -0.6..0) between x -9 and 9 with its three openings; the exterior face is the façade (stucco), the interior is marmorino
  const ops = [[Q.x0, Q.x1, 0, Q.yt], [VN.SWX[0] - VN.SW.w / 2, VN.SWX[0] + VN.SW.w / 2, VN.SW.y0, VN.SW.yt], [VN.SWX[1] - VN.SW.w / 2, VN.SWX[1] + VN.SW.w / 2, VN.SW.y0, VN.SW.yt]];
  const tint = { color: new THREE.Color(0.94, 0.66, 0.6) };
  vnWallZ(z0, 0, -9, 9, -0.6, H + 0.6, ops, M.vnStuc, SB, tint);
  // marmorino on the inside face, between the openings
  const W = kitWall('z', 0, 1); let a = R.x0; for (const [o0, o1, y0, y1] of ops.slice().sort((p, q) => p[0] - q[0])) { kitWallRect(SB, W, a, o0, 0, H, M.vnMarm, 0.003); kitWallRect(SB, W, o0, o1, y1, H, M.vnMarm, 0.003); if (y0 > 0) kitWallRect(SB, W, o0, o1, 0, y0, M.vnMarm, 0.003); a = o1; }
  kitWallRect(SB, W, a, R.x1, 0, H, M.vnMarm, 0.003);
  // the reveals: Istrian stone lining (jambs and sills) inside each opening
  for (const [o0, o1, y0, y1] of ops) { vnBox(o0 - 0.002, o0 + 0.02, y0, y1, z0 - 0.002, 0.001, M.vnStone); vnBox(o1 - 0.02, o1 + 0.002, y0, y1, z0 - 0.002, 0.001, M.vnStone);
    if (y0 > 0) vnBox(o0 - 0.04, o1 + 0.04, y0 - 0.05, y0 + 0.012, z0 + 0.3, 0.06, M.vnStone); vnBox(o0, o1, y1 - 0.02, y1 + 0.002, z0 + 0.25, 0.001, M.vnStone); }
  // walls: painted dado, crimson damask, gilt fillets, the cornice
  for (const [Wl, a0, a1] of [[kitWall('x', R.x0, 1), R.z0, R.z1], [kitWall('x', R.x1, -1), R.z0, R.z1], [kitWall('z', R.z1, -1), R.x0, R.x1]]) {
    kitWallRect(SB, Wl, a0, a1, 0, 0.98, M.vnDado, 0.004); kitWallRect(SB, Wl, a0, a1, 0.98, H - 0.44, M.vnDam, 0.003);
    // dado rail and skirting
    const len = a1 - a0, am = (a0 + a1) / 2, rail = kitOnWall(Wl, am, 0.98, 0.02), sk = kitOnWall(Wl, am, 0.09, 0.012);
    SB.add(Wl.ax === 'z' ? boxF(len, 0.06, 0.04) : boxF(0.04, 0.06, len), M.vnGild, mtx(rail.x, rail.y, rail.z)); SB.add(Wl.ax === 'z' ? boxF(len, 0.18, 0.024) : boxF(0.024, 0.18, len), M.vnDado, mtx(sk.x, sk.y, sk.z));
    // dado panels with gilt beads
    const np = Math.max(2, Math.round(len / 1.1)); for (let i = 0; i < np; i++) { const p0 = a0 + (i + 0.12) * len / np, p1 = a0 + (i + 0.88) * len / np; vnBeadRect(Wl, p0, p1, 0.24, 0.8, 0.018, M.vnGild, 0.008); }
    // damask panels framed in gilt fillets
    const nd = Math.max(1, Math.round(len / 2.4)); for (let i = 0; i < nd; i++) { const p0 = a0 + i * len / nd + 0.18, p1 = a0 + (i + 1) * len / nd - 0.18; vnBeadRect(Wl, p0, p1, 1.14, H - 0.62, 0.028, M.vnGild, 0.007); }
    // the cornice: a moulded strip and a flat crown
    vnCove(Wl, am, len); }
  // cornice along the canal wall too (above the openings)
  vnCove(kitWall('z', 0, 1), 0, R.x1 - R.x0);
  // the ceiling: a gilt oval round a Rococo painting (the chandelier hangs from its middle), stucco cartouches at its ends, corner ornaments
  { const cx = VN.chand[0], cz = VN.chand[1], ax = 2.3, az = 1.75, y = H - 0.006;
    const sh = new THREE.Shape(); sh.absellipse(0, 0, ax, az, 0, TAU, false, 0); const g = new THREE.ShapeGeometry(sh, 48), uv = g.attributes.uv, p = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (2 * ax) * 0.98, 0.5 + p.getY(i) / (2 * az) * 0.98); g.rotateX(PI / 2); SB.add(g, M.vnCeilP, mtx(cx, y, cz));
    const ring = new THREE.TorusGeometry(1, 0.05, 6, 64); ring.scale(1, 1, 1); const rp = ring.attributes.position; for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), yy = rp.getY(i), zz = rp.getZ(i), L = Math.hypot(x, yy) || 1, nx = x / L, ny = yy / L, rr = L - 1;
      rp.setXYZ(i, nx * ax + nx * rr, ny * az + ny * rr, zz * 0.6); } ring.computeVertexNormals(); ring.rotateX(PI / 2); SB.add(vnUV(ring), M.vnGild, mtx(cx, y - 0.02, cz));
    const ring2 = new THREE.TorusGeometry(1, 0.022, 4, 64), r2 = ring2.attributes.position; for (let i = 0; i < r2.count; i++) { const x = r2.getX(i), yy = r2.getY(i), zz = r2.getZ(i), L = Math.hypot(x, yy) || 1, nx = x / L, ny = yy / L, rr = L - 1;
      r2.setXYZ(i, nx * (ax + 0.22) + nx * rr, ny * (az + 0.22) + ny * rr, zz); } ring2.computeVertexNormals(); ring2.rotateX(PI / 2); SB.add(vnUV(ring2), M.vnGild, mtx(cx, y - 0.01, cz));
    if (M.vnCart) for (const s of [-1, 1]) { const pg = planeUV(1.2, 1.2 * 511 / 512, [0, 0, 1, 1]); pg.rotateX(PI / 2); SB.add(pg, M.vnCart, mtx(cx + s * (ax + 0.75), y - 0.004, cz, 0, s > 0 ? -PI / 2 : PI / 2, 0)); }
    if (M.vnCorner) for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const pg = planeUV(0.9, 0.9, [0, 0, 1, 1]); pg.rotateX(PI / 2); const x = sx < 0 ? R.x0 + 0.62 : R.x1 - 0.62, z = sz < 0 ? R.z0 + 0.62 : R.z1 - 0.62;
      SB.add(pg, M.vnCorner, mtx(x, y - 0.004, z, 0, sx < 0 ? (sz < 0 ? PI / 2 : 0) : (sz < 0 ? PI : -PI / 2), 0)); }
    if (M.vnRose) { const pg = planeUV(0.62, 0.62, [0, 0, 1, 1]); pg.rotateX(PI / 2); SB.add(pg, M.vnRose, mtx(cx, y - 0.003, cz)); } }
  // the back wall's double doors (closed): painted panels picked out in gilt, a carved overdoor
  { const Wb = kitWall('z', R.z1, -1), dx0 = -0.85, dx1 = 0.85, dh = 3.3;
    for (const s of [-1, 1]) { const a0 = s < 0 ? dx0 : 0.005, a1 = s < 0 ? -0.005 : dx1, am = (a0 + a1) / 2, p = kitOnWall(Wb, am, dh / 2, 0.03); SB.add(boxF(a1 - a0, dh, 0.05), M.vnDado, mtx(p.x, p.y, p.z));
      for (const [y0, y1] of [[0.2, 1.3], [1.5, 3.1]]) vnBeadRect(Wb, a0 + 0.1, a1 - 0.1, y0, y1, 0.022, M.vnGild, 0.058);
      const k = kitOnWall(Wb, s < 0 ? -0.08 : 0.08, 1.1, 0.075); SB.add(new THREE.SphereGeometry(0.03, 10, 8), M.vnBrass, mtx(k.x, k.y, k.z)); }
    for (const s of [-1, 1]) { const p = kitOnWall(Wb, s * 0.95, dh / 2 + 0.06, 0.03); SB.add(boxF(0.16, dh + 0.12, 0.06), M.vnGild, mtx(p.x, p.y, p.z)); }
    const t = kitOnWall(Wb, 0, dh + 0.12, 0.04); SB.add(boxF(2.1, 0.12, 0.08), M.vnGild, mtx(t.x, t.y, t.z));
    if (M.vnCart) { const pg = planeUV(1.4, 1.4 * 511 / 512, [0, 0, 1, 1]); const q = kitOnWall(Wb, 0, dh + 0.62, 0.012); SB.add(pg, M.vnCart, mtx(q.x, q.y, q.z, 0, q.ry, 0)); }
    colRect(0, R.z1 - 0.05, 0.9, 0.05, 0, 'door'); }
}
// the cornice: the moulded strip as a cove from the wall (0.44 down) to the ceiling (0.3 out), with a gilt bead at its foot
function vnCove(W, am, len) { const H = VN.H, L = Math.hypot(0.44, 0.3), g = new THREE.PlaneGeometry(len, L), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / (0.44 * 512 / 280), uv.getY(i));
  const p = kitOnWall(W, am, H - 0.22, 0.155); SB.add(g, MATS.vnCorn, mtx(p.x, p.y, p.z, 0, p.ry, 0).multiply(mtx(0, 0, 0, Math.atan2(0.3, 0.44), 0, 0)));
  const b = kitOnWall(W, am, H - 0.45, 0.02); SB.add(W.ax === 'z' ? boxF(len, 0.04, 0.04) : boxF(0.04, 0.04, len), MATS.vnGild, mtx(b.x, b.y, b.z)); }
// a rectangle of gilt beading on a wall (fw = the bead's width)
function vnBeadRect(W, a0, a1, y0, y1, fw, mat, off) { const am = (a0 + a1) / 2, ym = (y0 + y1) / 2, w = a1 - a0, h = y1 - y0, o = off || 0.006;
  for (const s of [-1, 1]) { const p = kitOnWall(W, am, ym + s * h / 2, o); SB.add(W.ax === 'z' ? boxF(w + fw, fw, fw * 0.6) : boxF(fw * 0.6, fw, w + fw), mat, mtx(p.x, p.y, p.z));
    const q = kitOnWall(W, am + s * W.k * w / 2, ym, o); SB.add(W.ax === 'z' ? boxF(fw, h - fw, fw * 0.6) : boxF(fw * 0.6, h - fw, fw), mat, mtx(q.x, q.y, q.z)); } }
// a wall at constant z (z0..z1) spanning x0..x1, y0..y1, with rectangular openings [[a, b, oy0, oy1], ...]
function vnWallZ(z0, z1, x0, x1, y0, y1, ops, mat, B, o) {
  const s = ops.slice().sort((p, q) => p[0] - q[0]); let a = x0;
  for (const [o0, o1, oy0, oy1] of s) { vnBox(a, o0, y0, y1, z0, z1, mat, B, o); if (oy0 > y0) vnBox(o0, o1, y0, oy0, z0, z1, mat, B, o); if (oy1 < y1) vnBox(o0, o1, oy1, y1, z0, z1, mat, B, o); a = o1; }
  vnBox(a, x1, y0, y1, z0, z1, mat, B, o); }
// ---------- the quadrifora: four ogee lights on Gothic columns, a band of quatrefoils, a dentilled frame, glazed doors with roundels ----------
function vnQuadrifora() {
  const M = MATS, Q = VN.Q, zo = -VN.WT, dS = 0.26, B = SB, w = Q.lw / 2;
  // the tracery slab across the heads: its bottom edge follows the four ogees; quatrefoils above the columns
  const out = []; for (const cx of Q.lights) for (const p of vnHead(cx, w, Q.ys, 'ogee', Q.ya - Q.ys, 12)) out.push(p);
  out.push([Q.x1, Q.yt], [Q.x0, Q.yt]);
  const qy = (Q.ya + Q.yt) / 2 + 0.03, holes = Q.cols.map(cx => vnQuatre(cx, qy, 0.085, 0.1, 40, 0));
  { const g = vnExtr(out.map(p => [p[0], p[1]]), holes.map(h => h.slice().reverse()), dS, 0.012); B.add(g, M.vnStone, mtx(0, 0, zo + 0.012)); }
  // a thin moulding that follows each ogee and rises into a fleuron at the apex
  for (const cx of Q.lights) { const pts = vnHead(cx, w + 0.035, Q.ys, 'ogee', Q.ya - Q.ys + 0.06, 12); const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], zo - 0.006)));
    B.add(vnUV(new THREE.TubeGeometry(c, 40, 0.022, 6, false)), M.vnStone, null); B.add(latheG([[0, 0], [0.04, 0.02], [0.03, 0.08], [0.045, 0.12], [0, 0.2]], 8), M.vnStone, mtx(cx, Q.ya + 0.05, zo - 0.006)); }
  // the columns (three free-standing, two engaged at the jambs) and their plinths on the threshold
  for (const cx of Q.cols) { vnColumn(B, M.vnStone, cx, zo + 0.14, 0, Q.ys, 0.075); vnBox(cx - 0.13, cx + 0.13, 0, 0.06, zo + 0.02, zo + 0.26, M.vnStone); colCirc(cx, zo + 0.14, 0.1, 'column'); }
  for (const cx of [Q.x0 + 0.02, Q.x1 - 0.02]) vnColumn(B, M.vnStone, cx, zo + 0.14, 0, Q.ys, 0.06, true);
  // the frame: a dentil band round the whole window on the façade, with a twisted cord inside it
  { const fx0 = Q.x0 - 0.2, fx1 = Q.x1 + 0.2, fy1 = Q.yt + 0.2, dz = zo - 0.03; vnBox(fx0, fx1, Q.yt, fy1, dz, zo + 0.001, M.vnStone); vnBox(fx0, Q.x0, -0.18, Q.yt, dz, zo + 0.001, M.vnStone); vnBox(Q.x1, fx1, -0.18, Q.yt, dz, zo + 0.001, M.vnStone);
    for (let x = fx0 + 0.04; x < fx1 - 0.02; x += 0.075) vnBox(x - 0.022, x + 0.022, fy1, fy1 + 0.07, dz - 0.04, dz, M.vnStone);
    for (let y = -0.1; y < fy1; y += 0.075) for (const xx of [fx0 - 0.035, fx1 + 0.035]) vnBox(xx - 0.025, xx + 0.025, y - 0.022, y + 0.022, dz - 0.04, dz, M.vnStone);
    vnBox(fx0 - 0.08, fx1 + 0.08, fy1 + 0.07, fy1 + 0.13, dz - 0.07, zo + 0.001, M.vnStone);
    const cord = (a, b) => { const g = new THREE.CylinderGeometry(0.026, 0.026, 1, 8, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const yy = p.getY(i), an = Math.atan2(p.getZ(i), p.getX(i)), r = 0.026 * (1 + 0.28 * Math.cos(an * 2 + yy * 70)); p.setX(i, Math.cos(an) * r); p.setZ(i, Math.sin(an) * r); } g.computeVertexNormals();
      const q = beamM(a[0], a[1], a[2], b[0], b[1], b[2]); g.rotateZ(-PI / 2); B.add(vnUV(g), M.vnStone, q.m); };
    cord([Q.x0 - 0.03, -0.1, dz - 0.01], [Q.x0 - 0.03, Q.yt + 0.03, dz - 0.01]); cord([Q.x1 + 0.03, -0.1, dz - 0.01], [Q.x1 + 0.03, Q.yt + 0.03, dz - 0.01]); cord([Q.x0 - 0.03, Q.yt + 0.03, dz - 0.01], [Q.x1 + 0.03, Q.yt + 0.03, dz - 0.01]); }
  // glazing: fixed roundel glass in each ogee head; doors of roundel glass in walnut frames (the middle two stand open into the salon)
  const zg = zo + 0.34; for (const cx of Q.lights) { const hp = vnHead(cx, w - 0.01, Q.ys, 'ogee', Q.ya - Q.ys - 0.01, 12); const sh = new THREE.Shape(hp.map(V2)); const g = new THREE.ShapeGeometry(sh, 4); const uv = g.attributes.uv, p = g.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 2, p.getY(i) * 2); B.add(g, M.vnRui, mtx(0, 0, zg)); vnBox(cx - w, cx + w, Q.ys - 0.03, Q.ys + 0.03, zg - 0.03, zg + 0.03, M.vnWood); }
  VN.leaves = []; for (const [i, cx] of Q.lights.entries()) { const open = true;
    for (const s of [-1, 1]) { const lw = w - 0.006, hx = cx + s * w, ang = open ? s * 1.32 : 0; vnLeaf(B, hx, zg, lw, Q.ys - 0.04, s, ang); if (open) colSeg(hx, zg, hx - s * lw * Math.cos(1.32), zg + lw * Math.sin(1.32), 'leaf'); } }
  // the threshold of the balcony door and the wall below the side windows' sills outside
}
// one casement leaf hinged at (hx, z) on side s (-1 left, +1 right), w wide, h high, turned by ang (radians, into the room)
function vnLeaf(B, hx, z, w, h, s, ang, y0) { const M = MATS, f = 0.055, t = 0.045; const Mx = mtx(hx, y0 || 0, z, 0, ang, 0), P = (g, m, lx, ly, lz) => B.add(g, m, Mx.clone().multiply(mtx(lx, ly, lz)));
  const cx = -s * w / 2; P(boxF(w - 2 * f, f, t * 0.96), M.vnWood, cx, 0.02 + f / 2, 0); P(boxF(w - 2 * f, f, t * 0.96), M.vnWood, cx, h - f / 2, 0); P(boxF(f, h, t), M.vnWood, -s * f / 2, h / 2, 0); P(boxF(f, h, t), M.vnWood, -s * (w - f / 2), h / 2, 0);
  for (const yy of [h * 0.38, h * 0.7]) P(boxF(w - 2 * f, 0.03, t * 0.8), M.vnWood, cx, yy, 0);
  const g = new THREE.PlaneGeometry(w - f * 2, h - f * 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (w - f * 2) * 2, uv.getY(i) * (h - f * 2) * 2); P(g, M.vnRui, cx, h / 2, 0);
  P(new THREE.SphereGeometry(0.018, 8, 6), M.vnBrass, -s * (w - 0.06), h * 0.48, 0.04); }
// ---------- the two single ogee windows (closed casements), each with a stone sill and a dentil frame ----------
function vnSideWindows() {
  const M = MATS, S = VN.SW, zo = -VN.WT, w = S.w / 2;
  for (const cx of VN.SWX) {
    const out = vnHead(cx, w, S.ys, 'ogee', S.ya - S.ys, 12).concat([[cx + w, S.yt], [cx - w, S.yt]]);
    SB.add(vnExtr(out, [], 0.24, 0.01), M.vnStone, mtx(0, 0, zo + 0.012));
    const c = new THREE.CatmullRomCurve3(vnHead(cx, w + 0.035, S.ys, 'ogee', S.ya - S.ys + 0.06, 12).map(p => new THREE.Vector3(p[0], p[1], zo - 0.006))); SB.add(vnUV(new THREE.TubeGeometry(c, 36, 0.02, 6, false)), M.vnStone, null);
    SB.add(latheG([[0, 0], [0.035, 0.02], [0.028, 0.07], [0.04, 0.1], [0, 0.17]], 8), M.vnStone, mtx(cx, S.ya + 0.05, zo - 0.006));
    // sill outside, jamb strips and a dentil head band
    vnBox(cx - w - 0.16, cx + w + 0.16, S.y0 - 0.12, S.y0 + 0.012, zo - 0.12, zo + 0.3, M.vnStone);
    for (const s of [-1, 1]) vnBox(cx + s * w + (s < 0 ? -0.12 : 0), cx + s * w + (s < 0 ? 0 : 0.12), S.y0, S.yt + 0.12, zo - 0.03, zo + 0.001, M.vnStone);
    vnBox(cx - w - 0.12, cx + w + 0.12, S.yt, S.yt + 0.12, zo - 0.03, zo + 0.001, M.vnStone); for (let x = cx - w - 0.09; x < cx + w + 0.1; x += 0.075) vnBox(x - 0.02, x + 0.02, S.yt + 0.12, S.yt + 0.18, zo - 0.07, zo - 0.03, M.vnStone);
    vnBox(cx - w - 0.18, cx + w + 0.18, S.yt + 0.18, S.yt + 0.23, zo - 0.09, zo + 0.001, M.vnStone);
    // glazing
    const zg = zo + 0.34, g = new THREE.ShapeGeometry(new THREE.Shape(vnHead(cx, w - 0.01, S.ys, 'ogee', S.ya - S.ys - 0.01, 12).map(V2)), 4), uv = g.attributes.uv, p = g.attributes.position;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 2, p.getY(i) * 2); SB.add(g, M.vnRui, mtx(0, 0, zg)); vnBox(cx - w, cx + w, S.ys - 0.03, S.ys + 0.03, zg - 0.03, zg + 0.03, M.vnWood);
    for (const s of [-1, 1]) { const lw = w - 0.006, hx = cx + s * w; vnLeaf(SB, hx, zg, lw, S.ys - S.y0 - 0.04, s, s * 1.25, S.y0); colSeg(hx, zg, hx - s * lw * Math.cos(1.25), zg + lw * Math.sin(1.25), 'leaf'); }
  }
}
// ---------- the balcony: an Istrian-stone slab on corbels, a Gothic balustrade of colonnettes and little trefoil arches, corner posts ----------
function vnBalcony() {
  const M = MATS, Bl = VN.BAL, z1 = -VN.WT, B = SB, T = 0.2;
  vnBox(Bl.x0, Bl.x1, -T, 0.0, Bl.z0, z1, M.vnStone); vnBox(Bl.x0 - 0.04, Bl.x1 + 0.04, -T - 0.06, -T + 0.04, Bl.z0 - 0.04, z1, M.vnStone);
  vnFloor(Bl.x0 + 0.02, Bl.x1 - 0.02, Bl.z0 + 0.02, z1, M.vnAsh, 0.003);
  // corbels: an S-curved bracket under the slab
  const cp = []; for (let i = 0; i <= 14; i++) { const t = i / 14; cp.push([-(0.08 + 0.95 * (1 - Math.pow(1 - t, 2)) * 1.0) * (1 - 0.15 * Math.sin(t * PI)), -T - 0.06 - t * 0.85]); }
  const cor = [[0, -T - 0.06]].concat(cp.map(p => [p[0] * 1.3, p[1]])).concat([[0, -T - 0.95]]);
  for (const x of [-1.95, -0.65, 0.65, 1.95]) { const g = vnExtr(cor, [], 0.22, 0.01); g.rotateY(PI / 2); B.add(g, M.vnStone, mtx(x - 0.11, 0, z1)); }
  // the balustrade: plinth, colonnettes, an arcaded band under the rail, the rail, corner posts with pine-cone finials
  const runs = [[[Bl.x0 + 0.1, Bl.z0 + 0.1], [Bl.x1 - 0.1, Bl.z0 + 0.1]], [[Bl.x0 + 0.1, Bl.z0 + 0.1], [Bl.x0 + 0.1, z1 - 0.02]], [[Bl.x1 - 0.1, Bl.z0 + 0.1], [Bl.x1 - 0.1, z1 - 0.02]]], yR = 0.9;
  for (const [a, b] of runs) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ry = Math.atan2(-dz, dx), Mr = mtx(a[0], 0, a[1], 0, ry, 0), P = (g, m, lx, ly, lz) => B.add(g, m, Mr.clone().multiply(mtx(lx, ly, lz)));
    P(vnUV(boxF(L, 0.13, 0.2)), M.vnStone, L / 2, 0.065, 0); P(vnUV(boxF(L + 0.16, 0.1, 0.22)), M.vnStone, L / 2, yR + 0.05, 0); P(vnUV(boxF(L + 0.2, 0.03, 0.25)), M.vnStone, L / 2, yR + 0.115, 0);
    const n = Math.max(3, Math.round((L - 0.2) / 0.2)), sp = (L - 0.2) / n, ya = 0.64;
    const CB = { add: (g, m, mm) => B.add(g, m, Mr.clone().multiply(mm)) }; for (let i = 1; i < n; i++) vnColumn(CB, M.vnStone, 0.1 + i * sp, 0, 0.13, ya, 0.028, 'lo');
    // the arcade band: a slab with a trefoil-headed opening between each pair of colonnettes
    const outl = [[0, ya], [L, ya], [L, yR], [0, yR]], holes = []; for (let i = 0; i < n; i++) { const c = 0.1 + (i + 0.5) * sp, hw = sp / 2 - 0.035, h0 = ya + 0.005; const hp = vnHead(c, hw, h0 + 0.06, 'ogee', 0.13, 8); holes.push([[c - hw, h0]].concat(hp, [[c + hw, h0]]).reverse()); }
    const g = vnExtr(outl, holes, 0.1, 0.006); P(g, M.vnStone, 0, 0, -0.05);
    colSeg(a[0], a[1], b[0], b[1], 'rail'); void ux; void uz; }
  for (const [x, z] of [[Bl.x0 + 0.1, Bl.z0 + 0.1], [Bl.x1 - 0.1, Bl.z0 + 0.1], [Bl.x0 + 0.1, z1 - 0.1], [Bl.x1 - 0.1, z1 - 0.1]]) {
    vnBox(x - 0.12, x + 0.12, 0, yR + 0.2, z - 0.12, z + 0.12, M.vnStone); vnBox(x - 0.135, x + 0.135, yR + 0.2, yR + 0.24, z - 0.135, z + 0.135, M.vnStone); B.add(latheG([[0, 0], [0.09, 0], [0.09, 0.03], [0.05, 0.05], [0.07, 0.1], [0.075, 0.16], [0.05, 0.24], [0.02, 0.29], [0, 0.31]], 12), M.vnStone, mtx(x, yR + 0.24, z));
    for (let k = 0; k < 10; k++) { const a = k * TAU / 10, yy = yR + 0.31 + (k % 2) * 0.04; B.add(ellG(0.022, 0.03, 0.022, 5, 4), M.vnStone, mtx(x + Math.cos(a) * 0.06, yy, z + Math.sin(a) * 0.06)); } }
}
