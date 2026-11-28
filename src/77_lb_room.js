// ===================== 77 THE LAKE LIBRARY: TEXTURES, MATERIALS, HELPERS, THE ROOM (shell, arched windows, boiserie, galleries, railing, bookcases and books, the stair) =====================
// From Ollie's four reference images: a two-storey Louis XV library in ivory and gilt, three tall arched windows over a fountain garden and a
// wooded lake, a gallery along each side wall with a gilt-iron railing, a curved marble stair to the right-hand gallery, a moss-green daybed in an
// alcove on the left, a powder-blue bergère at the centre window, and a dusty-rose bergère at the gallery's window end.
// World: floor y = 0, ceiling 7.8. The window wall's inner face is z = 0 (the windows look out along -Z, bearing 228: south-west, so the October
// afternoon sun comes straight in and sets 34 degrees to the right); the entrance wall is z = 12. x runs across from the left wall (-5.5, the
// daybed alcove) to the right wall (5.5, the stair). The galleries are 1.5 m deep (|x| 4.0..5.5), floor at 3.6. Outside: a terrace at -0.15,
// the garden at -1.6, the lake at -9.0 below a grassy bank.
const LB = { W: 5.5, D: 12, H: 7.8, GY: 3.6, GX: 4.0, GT: 0.24, WT: 0.6, SP: 5.2, TY: -0.15, GL: -1.6, WL: -9.0, BEAR: 228,
  win: [{ c: -2.75, w: 1.8 }, { c: 0, w: 2.2 }, { c: 2.75, w: 1.8 }],
  alc: { z0: 2.7, z1: 5.5, d: 0.62, h: 3.05 }, door: { w: 1.7, h: 3.1 }, land: { x0: 2.85, z0: 10.9 },
  // the three seats (shared by the furniture and the viewpoints, which are asked for before anything is built): centre and facing direction
  seatBlue: { x: 0.55, z: 3.15, dx: -0.18, dz: -1 }, seatRose: { x: 5.02, z: 1.02, dx: -0.8, dz: 0.6 },
  img: {}, ready: false, globe: null, globeV: 0, books: [] };
const LBT = { ok: false, n: 0 }, LBT2 = { ok: false, n: 0 };
// one book spine per atlas cell (lb_extra.py): [u0, v0, u1, v1, width/height, class 0 octavo 1 small 2 folio 3 vellum], and the page-block patch
const LB_BOOKS = [[0.0, 0.5, 0.0469, 1.0, 0.1751, 0], [0.0488, 0.5, 0.0957, 1.0, 0.1724, 0], [0.0977, 0.5, 0.1445, 1.0, 0.1775, 0], [0.1465, 0.5, 0.2002, 1.0, 0.1973, 0], [0.2021, 0.5, 0.2539, 1.0, 0.1896, 0], [0.2559, 0.5, 0.3008, 1.0, 0.1653, 0], [0.3027, 0.5, 0.3398, 1.0, 0.1347, 3], [0.3418, 0.5, 0.4053, 1.0, 0.2205, 0], [0.4072, 0.5, 0.4336, 1.0, 0.0852, 0], [0.4355, 0.5, 0.4795, 1.0, 0.1438, 0], [0.4814, 0.5, 0.5244, 1.0, 0.1329, 3], [0.5264, 0.5, 0.5371, 1.0, 0.0417, 3], [0.5391, 0.5, 0.5498, 1.0, 0.0417, 3], [0.5518, 0.5, 0.6074, 1.0, 0.1844, 0], [0.6094, 0.5, 0.6377, 1.0, 0.0976, 1], [0.6396, 0.5, 0.6719, 1.0, 0.1167, 1], [0.6738, 0.5, 0.6992, 1.0, 0.0915, 3], [0.7012, 0.5, 0.7354, 1.0, 0.1333, 1], [0.7373, 0.5, 0.7715, 1.0, 0.1235, 3], [0.7734, 0.5, 0.8057, 1.0, 0.1159, 1], [0.8076, 0.5, 0.8311, 1.0, 0.0889, 1], [0.833, 0.5, 0.8652, 1.0, 0.1235, 1], [0.8672, 0.5, 0.9092, 1.0, 0.1633, 1], [0.9111, 0.5, 0.9463, 1.0, 0.1224, 1], [0.0, 0.0, 0.0332, 0.5, 0.1301, 1], [0.0352, 0.0, 0.0742, 0.5, 0.1509, 1], [0.0762, 0.0, 0.1191, 0.5, 0.1659, 2], [0.1211, 0.0, 0.2061, 0.5, 0.3333, 2], [0.208, 0.0, 0.2969, 0.5, 0.3487, 2], [0.2988, 0.0, 0.3955, 0.5, 0.3746, 2], [0.3975, 0.0, 0.4785, 0.5, 0.3121, 2], [0.4805, 0.0, 0.5293, 0.5, 0.1915, 2], [0.5313, 0.0, 0.5762, 0.5, 0.1504, 0], [0.5781, 0.0, 0.6182, 0.5, 0.1543, 0], [0.6201, 0.0, 0.6699, 0.5, 0.1738, 0], [0.6719, 0.0, 0.7158, 0.5, 0.1504, 0], [0.7178, 0.0, 0.7676, 0.5, 0.1699, 0], [0.7695, 0.0, 0.8115, 0.5, 0.1426, 0]];
const LB_PAGE = [0.8135, 0.0, 0.9072, 0.5];
// ---------- textures: Ollie's four sheets plus tiles copied into LB_TEXP from the country house, Capri and Santorini ----------
function lbTexLoad() {
  if (typeof LB_TEXP === 'undefined') return null;
  const F = v => () => v, R = phRough, gl = (i, L) => clamp(0.52 - L * 0.42, 0.16, 0.58), pt = { k: 0.25, clampT: true, rough: F(0.45) };
  return (async () => {
    await phLoad(LB_TEXP, {
      paint: ['lbPaintT', { k: 0.18, rough: F(0.5) }],
      gilding: ['lbGildT', { k: 1.8, gain: 1.22, rough: gl }], gilt: ['lbGiltT', { k: 2.0, gain: 1.22, rough: gl }], cornice: ['lbCorT', { k: 2.4, rough: F(0.8) }],
      books: ['lbBooksT', { k: 1.1, rough: R(0.6, 0.25) }], blueDam: ['lbBlueT', { k: 0.9, rough: R(0.62, 0.2) }],
      roseVel: ['lbRoseT', { k: 0.8, fine: 2, gain: 1.08, con: 0.7, rough: F(0.82) }], velvetO: ['lbVelOT', { k: 0.9, fine: 2, gain: 1.25, con: 0.65, rough: F(0.86) }],
      needle: ['lbNeedT', { k: 1.6, rough: F(0.92) }], aubusson: ['lbRugT', { k: 1.0, clampT: true, rough: F(0.95) }], runner: ['lbRunT', { k: 1.0, rough: F(0.95) }],
      cmarble: ['lbCMarbT', { k: 0.35, rough: F(0.22) }], pleat: ['lbPleatT', { k: 0.8, rough: F(0.9) }], throw: ['lbThrowT', { k: 1.3, rough: F(0.97) }],
      hedge: ['lbHedgeT', { k: 1.6, rough: F(0.85) }], lawn: ['lbLawnT', { k: 1.0, rough: F(0.95) }], canopy: ['lbCanT', { k: 1.2, rough: F(0.95) }],
      flags: ['lbFlagT', { k: 1.0, rough: F(0.82) }], sand: ['lbSandT', { k: 0.8, rough: F(0.95) }], limestone: ['lbLimeT', { k: 0.8, rough: F(0.85) }],
      lakeArt: ['lbArtLakeT', pt], portrait: ['lbArtPortT', pt], pastoral: ['lbArtPastT', pt], stillLife: ['lbArtStillT', pt], pLady: ['lbArtLadyT', pt], pLand: ['lbArtLandT', pt],
      book: ['lbBookT', { k: 0.3, clampT: true, rough: F(0.85) }], globe: ['lbGlobeT', { k: 0.3, rough: F(0.35) }]
    }, LBT);
    await phLoad(LIB_TEXP, { marble: ['lbMarbT', { k: 0.4, rough: F(0.16) }], brass: ['lbBrassT', { k: 0.6, fine: 2, rough: (i, L) => clamp(0.32 + (0.48 - L) * 0.6, 0.18, 0.55) }],
      linen: ['lbLinenT', { k: 0.4, rough: F(0.95) }], leather: ['lbLeathT', { k: 1.2, rough: R(0.5, 0.2) }], mahog: ['lbMahogT', { k: 0.6, fine: 2, rough: F(0.32) }] }, LBT2);
    // cut-outs keep their alpha: straight from the image into a texture (rep: repeats along u)
    for (const [k, rep] of [['cartouche'], ['corner'], ['capital'], ['railing', 1], ['fringe', 1], ['hydW'], ['hydP'], ['bigTree'], ['farShore', 1], ['statue'], ['border', 1], ['bough'], ['willow'], ['reeds', 1], ['cypress'], ['rose']]) {
      const im = await kitImg(LB_TEXP[k]); if (im) { LB.img[k] = kitImgTex(im, !!rep); PH_IMG['lb_' + k] = im; } }
  })();
}
// ---------- materials ----------
function lbMats() {
  const nw = { noWet: true, key: 'lbtex' }, np = { noWet: true, key: 'lbplain' };
  const S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.8 : r, metalness: 0, tile: 1 }, x || {}), np);
  const TM = (n, t, tile, x, fb) => kitTM(n, t, Object.assign({ tile }, x || {}), nw, fb);
  const P = TEX.lbPaintT, pn = P ? { normalMap: P.normal, normalScale: new THREE.Vector2(0.35, 0.35) } : {};
  // the boiserie: warm ivory eggshell, a darker ivory for the shadowed backs of the shelves, flat plaster for the ceiling
  // (lighting pass, v52: warmer ivory, and the room capture counts for more so the corners pick up the window light)
  S('lbPaint', 0xf4e8d0, 0.5, Object.assign({ tile: 0.7, envMapIntensity: 0.75 }, pn)); S('lbPaintD', 0xcdbea2, 0.7, { cast: false, envMapIntensity: 0.8 });
  S('lbPaintC', 0xf6eedd, 0.88, { envMapIntensity: 0.65, cast: false }); S('lbShell', 0xf4e8d0, 0.6, Object.assign({ tile: 0.7, cast: false, envMapIntensity: 0.75 }, pn));
  S('lbGloss', 0xf4eee2, 0.34, { envMapIntensity: 0.8 }); S('lbWallX', 0xf4e8d0, 0.6, Object.assign({ tile: 0.7, envMapIntensity: 0.75 }, pn)); S('lbMass', 0xcfc6b4, 0.9, { envMapIntensity: 0.1 });
  TM('lbStone', 'lbLimeT', 1.4, { envMapIntensity: 0.1 }, 0xd8cdb8);
  // gilding: the photo tile along mouldings, plain gilt for small turned and carved pieces
  TM('lbGild', 'lbGildT', 1, { metalness: 0.35, envMapIntensity: 1.3, color: 0xfff2d8 }, 0xc8a050); TM('lbGilt', 'lbGiltT', 1, { metalness: 0.35, envMapIntensity: 1.3, color: 0xfff2d8 }, 0xc8a050);
  TM('lbGold', 'lbBrassT', 0.25, { color: 0xffe6b0, metalness: 0.7, envMapIntensity: 1.4 }, 0xd4ae5c); S('lbGoldP', 0xeac874, 0.3, { metalness: 0.72, envMapIntensity: 1.5 });
  S('lbIron', 0x2a2620, 0.5, { metalness: 0.5 });
  lbFloorMat(); MATS.lbParq = MATS.lbParqG = MATS.lbFloorM;
  TM('lbCor', 'lbCorT', 1, { color: 0xfaf3e4 }, 0xefe5d1); TM('lbMarb', 'lbMarbT', 0.9, { envMapIntensity: 1.0 }, 0xece9e4); TM('lbCMarb', 'lbCMarbT', 0.9, { envMapIntensity: 1.0 }, 0xe2cfae);
  stdMat('lbBooks', { map: TEX.lbBooksT ? TEX.lbBooksT.map : null, normalMap: TEX.lbBooksT ? TEX.lbBooksT.normal : null, roughnessMap: TEX.lbBooksT ? TEX.lbBooksT.rough : null, roughness: 1, metalness: 0, vertexColors: true, tile: 1, envMapIntensity: 0.9 }, { noWet: true, key: 'lbbooks' });
  TM('lbBlue', 'lbBlueT', 0.42, { envMapIntensity: 0.6 }, 0x9fb2c6); TM('lbRose', 'lbRoseT', 0.5, { color: 0xffeaea }, 0xb06470); TM('lbVelO', 'lbVelOT', 0.45, { color: 0xd8e2b8 }, 0x5d6630);
  TM('lbNeed', 'lbNeedT', 0.42, {}, 0xd8c8b0); TM('lbThrow', 'lbThrowT', 0.22, { side: THREE.DoubleSide, color: 0xfff8ec }, 0xf0e8d8); TM('lbLinen', 'lbLinenT', 0.4, { color: 0xfff8ec }, 0xf2ead8);
  TM('lbLeath', 'lbLeathT', 0.5, { color: 0x6a8a62 }, 0x3a4e34); TM('lbMahog', 'lbMahogT', 0.8, {}, 0x5a2a18);
  stdMat('lbRug', { map: TEX.lbRugT ? TEX.lbRugT.map : null, normalMap: TEX.lbRugT ? TEX.lbRugT.normal : null, roughness: 0.95, metalness: 0, tile: 1, envMapIntensity: 0.3 }, nw);
  TM('lbRun', 'lbRunT', 1, { envMapIntensity: 0.3 }, 0xd8c8a8);
  S('lbGlass', 0xe6eef2, 0.03, { transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 1.4 });
  S('lbSilver', 0xdcdcd8, 0.2, { metalness: 1.0, envMapIntensity: 1.3 }); S('lbCrystal', 0xf2f6f8, 0.05, { transparent: true, opacity: 0.35, depthWrite: false, cast: false, envMapIntensity: 1.5 });
  S('lbWater', 0xd8e6ea, 0.05, { transparent: true, opacity: 0.25, depthWrite: false, cast: false, envMapIntensity: 1.2 });
  S('lbWax', 0xf6efe0, 0.6, { emissive: col(0xffd8a0), emissiveIntensity: 0.0 }); S('lbFlame', 0xfff0c8, 0.5, { emissive: col(0xffb860), emissiveIntensity: 0.0, cast: false });
  stdMat('lbShade', { map: TEX.lbPleatT ? TEX.lbPleatT.map : null, normalMap: TEX.lbPleatT ? TEX.lbPleatT.normal : null, color: col(0xfff6e4), roughness: 0.9, side: THREE.DoubleSide, emissive: col(0xffc890), emissiveIntensity: 0.05, tile: 1, cast: false }, nw);
  S('lbBulb', 0xfff4dc, 0.5, { emissive: col(0xffd6a0), emissiveIntensity: 0.2, cast: false }); S('lbPage', 0xeee2c8, 0.9); S('lbPorc', 0xf8f6f0, 0.12, { envMapIntensity: 0.9 });
  S('lbDark', 0x1c1814, 0.6); S('lbBlack', 0x0e0d0c, 0.4); S('lbLeaf', 0x4a6a34, 0.7);
  for (const k of ['lakeArt', 'portrait', 'pastoral', 'stillLife', 'pLady', 'pLand']) { const t = TEX['lbArt' + { lakeArt: 'Lake', portrait: 'Port', pastoral: 'Past', stillLife: 'Still', pLady: 'Lady', pLand: 'Land' }[k] + 'T'];
    stdMat('lbArt_' + k, { map: t ? t.map : null, normalMap: t ? t.normal : null, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.45, metalness: 0, tile: 1, envMapIntensity: 0.5 }, nw); }
  const T = TEX.lbBookT; stdMat('lbOpenBook', { map: T ? T.map : null, roughness: 0.85, tile: 1, side: THREE.DoubleSide }, nw);
  const G = TEX.lbGlobeT; stdMat('lbGlobe', { map: G ? G.map : null, normalMap: G ? G.normal : null, roughness: 0.32, metalness: 0, tile: 1, envMapIntensity: 0.9 }, nw);
  // cut-out ornaments: gilt in the photo, a little sheen from the room capture
  const CO = (n, k, x) => { const t = LB.img[k]; if (!t) return S(n, 0xc8a050, 0.4, { metalness: 0.5 }); const m = new THREE.MeshStandardMaterial(Object.assign({ map: t, alphaTest: 0.5, roughness: 0.42, metalness: 0.3, envMapIntensity: 1.1, side: THREE.DoubleSide }, x || {}));
    m.name = n; m.dithering = true; m.userData.tile = 1; m.userData.cast = false; patchStd(m, { noWet: true, key: 'lbco', a2c: true }); MATS[n] = m; return m; };
  CO('lbCart', 'cartouche'); CO('lbCorner', 'corner'); CO('lbCap', 'capital'); CO('lbRail', 'railing', { metalness: 0.45, roughness: 0.38 }); CO('lbFringe', 'fringe', { metalness: 0.1, roughness: 0.7 });
  CO('lbHydW', 'hydW', { metalness: 0, roughness: 0.8, envMapIntensity: 0.4 }); CO('lbHydP', 'hydP', { metalness: 0, roughness: 0.8, envMapIntensity: 0.4 }); CO('lbRoseC', 'rose', { metalness: 0, roughness: 0.85, envMapIntensity: 0.5 });
}
// ---------- the floor (v53): polished Crema Marfil slabs laid on the diagonal, dark cabochons at their corners, a dark marble border ----------
// One material for the library, the alcove, the galleries and the landing, patterned in world metres: 0.62 m slabs turned 45 degrees, each
// slab a different window of Ollie's marble tile (offset, turned and mirrored by a hash of its cell, so the veins never line up), 2 mm joints
// (rougher), a small diamond of dark marble where four slabs meet (square to the room), and a 0.3 m band of dark marble in from the
// walls on the ground floor (0.22 m clear of the bookcases). Polished: roughness ~0.05 and the mirrored room 2.2x, so the room capture's windows reflect in it (box-projected, at the right depth).
function lbFloorMat() {
  const T = TEX.lbCMarbT, m = new THREE.MeshStandardMaterial({ color: col(0xffffff), map: T ? T.map : null, roughness: 0.05, metalness: 0, envMapIntensity: 1.0 });
  m.name = 'lbFloorM'; m.dithering = true; m.userData.tile = 1; m.userData.cast = false; m.extensions = { derivatives: true };
  if (T) patchStd(m, { key: 'lbfloor', noWet: true, fragPars: 'float lbJ = 0.0; float lbH = 0.0;\n',
    mapFrag: `{ vec2 p = vWPos.xz; const float S = 0.62; vec2 q = vec2(p.x + p.y, p.y - p.x) * 0.70710678 / S; vec2 c = floor(q), f = fract(q);
      float h1 = fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453), h2 = fract(sin(dot(c, vec2(39.35, 11.13))) * 24634.6345); lbH = h1;
      vec2 u = f; if (h1 > 0.5) u = u.yx; if (h2 > 0.5) u.x = 1.0 - u.x; u = u * 0.7 + vec2(h1, h2) * 3.7;
      vec3 field = mapTexelToLinear(texture2D(map, u)).rgb * (0.94 + 0.1 * h2);
      vec3 dark = mapTexelToLinear(texture2D(map, p * 0.9 + 0.37)).rgb * vec3(0.3, 0.2, 0.14);
      float e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)) * S, fe = fwidth(e) + 1e-4;
      vec2 d = f - floor(f + 0.5); float cd = (abs(d.x) + abs(d.y)) * S, fc = fwidth(cd) + 1e-4;
      float cab = 1.0 - smoothstep(0.07 - fc, 0.07 + fc, cd), ring = (1.0 - smoothstep(0.082 - fc, 0.082 + fc, cd)) * (1.0 - cab);
      vec2 a = abs(vec2(p.x, p.y - 6.0)); float bo = step(a.x, 4.92) * step(a.y, 5.4), bi = step(a.x, 4.62) * step(a.y, 5.1), band = bo * (1.0 - bi) * step(vWPos.y, 1.0);
      vec2 ab = vec2(4.92, 5.4) - a, ai = a - vec2(4.62, 5.1); float eb = min(min(abs(ab.x), abs(ab.y)), min(abs(ai.x), abs(ai.y))), fb = fwidth(eb) + 1e-4;
      float line = (1.0 - smoothstep(0.004, 0.004 + fb, eb)) * bo * step(vWPos.y, 1.0);
      lbJ = max((1.0 - smoothstep(0.0012, 0.0012 + fe, e)) * (1.0 - band) * (1.0 - cab), max(line, ring * 0.8));
      vec3 cc = mix(field, dark, max(cab, band)) * 0.84; cc = mix(cc, cc * vec3(0.62, 0.58, 0.52), lbJ); diffuseColor.rgb *= cc; }`,
    roughFrag: 'float roughnessFactor = mix(roughness + lbH * 0.03, 0.5, lbJ);' });
  // the polish: strengthen only the mirrored room (the specular radiance), not the light the floor takes in (envMapIntensity scales both)
  if (T) { const ob = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { ob(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nradiance *= 2.2 * (1.0 - lbJ * 0.7);'); }; }
  MATS.lbFloorM = m; return m;
}
// ---------- helpers ----------
function lbBox(x0, x1, y0, y1, z0, z1, mat, B) { (B || SB).add(boxF(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)), mat, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); }
function lbFloor(x0, x1, z0, z1, mat, y, B) { const w = x1 - x0, d = z1 - z0, g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + x1) / 2 + p.getX(i), -((z0 + z1) / 2 + p.getZ(i))); g.userData.metric = true; (B || SB).add(g, mat, mtx((x0 + x1) / 2, y === undefined ? 0 : y, (z0 + z1) / 2), { uvOff: [0, 0] }); }
function lbCeil(x0, x1, z0, z1, y, mat, B) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(PI / 2); g.userData.metric = true; (B || SB).add(g, mat, mtx((x0 + x1) / 2, y, (z0 + z1) / 2)); }
// box-projected metres for soft shapes
function lbUV(g) { const p = g.attributes.position, n = g.attributes.normal || (g.computeVertexNormals(), g.attributes.normal), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else uv.setXY(i, p.getX(i), p.getY(i)); }
  g.userData.metric = true; return g; }
const lbRB = (w, h, d, r, seg) => lbUV(roundBoxG(w, h, d, r, seg || 3));
// a tube along points (radius r, or [r0, r1] tapering), metric along its length
function lbTubeG(pts, r, seg, rad) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2]))), g = new THREE.TubeGeometry(c, seg || 24, Array.isArray(r) ? 1 : r, rad || 8, false);
  if (Array.isArray(r)) { const p = g.attributes.position, n = (seg || 24) + 1, k = (rad || 8) + 1; for (let i = 0; i < n; i++) { const t = i / (n - 1), rr = lerp(r[0], r[1], t), cp = c.getPointAt(t); for (let j = 0; j < k; j++) { const q = i * k + j; p.setXYZ(q, cp.x + (p.getX(q) - cp.x) * rr, cp.y + (p.getY(q) - cp.y) * rr, cp.z + (p.getZ(q) - cp.z) * rr); } } g.computeVertexNormals(); }
  return g; }
// a flat moulding strip along a 2-D path in a wall's plane (x, y), offset to the left of travel by w; raised rh in the middle; u along the path / rep
function lbStripG(pts, w, rep, rh) { const n = pts.length, pos = [], uv = [], idx = []; let L = 0; rh = rh || 0;
  const N = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [-ty / l, tx / l]; });
  for (let i = 0; i < n; i++) { if (i) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); for (let k = 0; k < 3; k++) { const f = k / 2; pos.push(pts[i][0] + N[i][0] * w * f, pts[i][1] + N[i][1] * w * f, k === 1 ? rh : 0); uv.push(L / rep, f); } }
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 2; k++) { const a = i * 3 + k, b = a + 3; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
// the path round an arched opening (up the left side, over the arch, down the right side)
function lbArchPath(x0, x1, y0, ys, seg) { const r = (x1 - x0) / 2, cx = (x0 + x1) / 2, P = [[x0, y0], [x0, ys]]; seg = seg || 24; for (let i = 1; i < seg; i++) { const a = PI - i / seg * PI; P.push([cx + Math.cos(a) * r, ys + Math.sin(a) * r]); } P.push([x1, ys], [x1, y0]); return P; }
function lbArchShape(x0, x1, y0, ys) { const s = new THREE.Shape(), r = (x1 - x0) / 2; s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, ys); s.absarc((x0 + x1) / 2, ys, r, 0, PI, false); s.lineTo(x0, y0); return s; }
// a cut-out ornament (plane, own aspect) on a wall: W wall, a along it, y centre, w width
function lbOrn(B, mat, W, a, y, w, asp, off, rz) { B.add(new THREE.PlaneGeometry(w, w / asp), mat, kitWM(W, a, y, off || 0.012, rz || 0)); }
// a gilt bead rectangle (the boiserie's panels)
function lbPanel(B, W, a0, a1, y0, y1, fw, corners) { kitBeadRect(B, W, a0, a1, y0, y1, fw || 0.045, MATS.lbGild, 1, 0.008);
  if (corners && MATS.lbCorner) { const s = Math.min(0.34, (a1 - a0) * 0.24, (y1 - y0) * 0.24), k = W.k, aL = k > 0 ? a0 : a1, aR = k > 0 ? a1 : a0;
    // the tile's ornament has its corner top-left: mirror it into the other three corners (re-wound where one axis is mirrored)
    for (const [hx, vy] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const a = (hx < 0 ? aL : aR) - hx * k * (s / 2 + 0.012), y = (vy > 0 ? y1 : y0) - vy * (s / 2 + 0.012);
      const g = new THREE.PlaneGeometry(s, s); g.scale(hx > 0 ? -1 : 1, vy < 0 ? -1 : 1, 1); if ((hx > 0) !== (vy < 0)) roFlipSafe(g); B.add(g, MATS.lbCorner, kitWM(W, a, y, 0.012)); } } }
function roFlipSafe(g) { const ix = g.index; if (ix) { const a = ix.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } ix.needsUpdate = true; } g.computeVertexNormals(); return g; }
// ---------- the shell: floor, ceiling, walls, the window wall with its three arches, the alcove, the doors ----------
function lbShell() {
  const B = SB, M = MATS, W = LB.W, D = LB.D, H = LB.H, A = LB.alc;
  lbFloor(-W, W, 0, D, M.lbParq); lbFloor(-W - A.d, -W, A.z0, A.z1, M.lbParq);
  // ceiling: flat plaster, a cove of the cornice tile, gilt beads and the rose
  lbCeil(-W, W, 0, D, H, M.lbPaintC);
  const cov = (Wl, a0, a1) => { const am = (a0 + a1) / 2, L = a1 - a0; B.add(kitStripG(L, 0.36, 0.36 * 512 / 280), M.lbCor, kitWM(Wl, am, H - 0.2, 0.12, 0).multiply(mtx(0, 0, 0, -0.62, 0, 0)));
    B.add(kitStripG(L, 0.06, 0.06), M.lbGild, kitWM(Wl, am, H - 0.44, 0.012)); };
  cov(kitWall('z', 0, 1), -W, W); cov(kitWall('z', D, -1), -W, W); cov(kitWall('x', -W, 1), 0, D); cov(kitWall('x', W, -1), 0, D);
  { const y = H - 0.004; for (const [x0, x1, z0, z1] of [[-3.4, 3.4, 1.4, 10.6], [-2.9, 2.9, 1.9, 10.1]]) { const fw = 0.06;
      for (const s of [-1, 1]) { const g1 = kitStripG(x1 - x0, fw, fw), g2 = kitStripG(z1 - z0, fw, fw); B.add(g1, M.lbGild, mtx(0, y, (s < 0 ? z0 : z1), PI / 2, 0, 0)); B.add(g2, M.lbGild, mtx(s < 0 ? x0 : x1, y, (z0 + z1) / 2, PI / 2, 0, PI / 2)); } }
    if (M.lbRoseC) B.add(new THREE.CircleGeometry(0.9, 40), M.lbRoseC, mtx(0, H - 0.006, 6, PI / 2, 0, 0)); }
  // the window wall: 0.6 m thick, extruded with its three arched openings (they start at the floor: French windows onto the terrace)
  { const s = new THREE.Shape(); s.moveTo(-W - 0.7, -0.5); s.lineTo(W + 0.7, -0.5); s.lineTo(W + 0.7, H + 0.7); s.lineTo(-W - 0.7, H + 0.7); s.lineTo(-W - 0.7, -0.5);
    for (const w of LB.win) s.holes.push(lbArchShape(w.c - w.w / 2, w.c + w.w / 2, 0, LB.SP));
    const g = new THREE.ExtrudeGeometry(s, { depth: LB.WT, bevelEnabled: false, curveSegments: 28 }); g.translate(0, 0, -LB.WT); g.userData.metric = true; B.add(g, M.lbWallX, null);
    // the outside face in limestone (a facing plane just outside the wall)
    const s2 = new THREE.Shape(); s2.moveTo(-W - 0.7, -0.5); s2.lineTo(W + 0.7, -0.5); s2.lineTo(W + 0.7, H + 0.7); s2.lineTo(-W - 0.7, H + 0.7); s2.lineTo(-W - 0.7, -0.5);
    for (const w of LB.win) s2.holes.push(lbArchShape(w.c - w.w / 2, w.c + w.w / 2, 0, LB.SP));
    const g2 = new THREE.ShapeGeometry(s2, 28); g2.rotateY(PI); g2.userData.metric = true; B.add(g2, M.lbStone || M.lbShell, mtx(0, 0, -LB.WT - 0.004)); }
  // side walls and the entrance wall (planes: they never cast; the outer mass below casts the sun's shadow)
  const L = kitWall('x', -W, 1), Rw = kitWall('x', W, -1), Bk = kitWall('z', D, -1);
  kitWallRect(B, L, 0, A.z0, 0, H, M.lbShell); kitWallRect(B, L, A.z1, D, 0, H, M.lbShell); kitWallRect(B, L, A.z0, A.z1, A.h, H, M.lbShell);
  kitWallRect(B, Rw, 0, D, 0, H, M.lbShell);
  const dw = LB.door.w / 2; kitWallRect(B, Bk, -W, -dw, 0, H, M.lbShell); kitWallRect(B, Bk, dw, W, 0, H, M.lbShell); kitWallRect(B, Bk, -dw, dw, LB.door.h, H, M.lbShell);
  // the alcove: back wall, two cheeks, its ceiling
  { const xb = -W - A.d; kitWallRect(B, kitWall('x', xb, 1), A.z0, A.z1, 0, A.h, M.lbShell); kitWallRect(B, kitWall('z', A.z0, 1), xb, -W, 0, A.h, M.lbShell); kitWallRect(B, kitWall('z', A.z1, -1), xb, -W, 0, A.h, M.lbShell);
    lbCeil(xb, -W, A.z0, A.z1, A.h, M.lbPaintC);
    const AW = kitWall('x', xb, 1); lbPanel(B, AW, A.z0 + 0.12, A.z1 - 0.12, 0.62, A.h - 0.12, 0.04, true); lbPanel(B, AW, A.z0 + 0.12, A.z1 - 0.12, 0.08, 0.5, 0.03);
    B.add(kitStripG(A.z1 - A.z0, 0.12, 0.12), M.lbGild, mtx(-W - 0.01, A.h - 0.06, (A.z0 + A.z1) / 2, 0, PI / 2, 0)); }
  // the outer mass: thick walls and the roof, so the sun only comes in through the windows (kept off the room's planes)
  // (the left wall's mass goes round the alcove, never across it: a face there would hide the alcove from the room)
  { const O = 0.02, T = 0.6, xa = -W - A.d - O; for (const [x0, x1, z0, z1, y0, y1] of [[-W - T - 0.7, -W - O, 0, A.z0 - O, -0.5, H + 0.6], [-W - T - 0.7, -W - O, A.z1 + O, D + T, -0.5, H + 0.6], [-W - T - 0.7, -W - O, A.z0 - O, A.z1 + O, A.h + O, H + 0.6],
      [-W - T - 0.7, xa, A.z0 - O, A.z1 + O, -0.5, A.h + O], [W + O, W + T, 0, D + T, -0.5, H + 0.6], [-W - T, W + T, D + O, D + T, -0.5, H + 0.6],
      [-W - T - 0.7, W + T, -LB.WT, D + T, H + O, H + 0.6]]) lbBox(x0, x1, y0, y1, z0, z1, M.lbMass); }
  // the entrance doors: a pair of panelled leaves with gilt beads, a moulded architrave and the overdoor
  { const z = D - 0.03, h = LB.door.h, Wd = kitWall('z', z, -1);
    for (const s of [-1, 1]) { const a0 = s < 0 ? -dw + 0.02 : 0.01, a1 = s < 0 ? -0.01 : dw - 0.02; lbBox(a0, a1, 0.01, h - 0.02, z - 0.02, z + 0.04, M.lbPaint);
      lbPanel(B, kitWall('z', z - 0.02, -1), a0 + 0.1, a1 - 0.1, 1.55, h - 0.18, 0.035, true); lbPanel(B, kitWall('z', z - 0.02, -1), a0 + 0.1, a1 - 0.1, 0.18, 1.35, 0.035);
      B.add(lbTubeG([[s * 0.06, 1.12, z - 0.06], [s * 0.06, 1.22, z - 0.09], [s * 0.06, 1.32, z - 0.06]], 0.012, 8, 6), M.lbGoldP, null); }
    for (const s of [-1, 1]) lbBox(s * (dw + 0.08) - 0.08, s * (dw + 0.08) + 0.08, 0, h + 0.1, z - 0.06, z, M.lbGloss);
    lbBox(-dw - 0.16, dw + 0.16, h, h + 0.16, z - 0.06, z, M.lbGloss); B.add(kitStripG(LB.door.w + 0.3, 0.05, 0.05), M.lbGild, kitWM(Wd, 0, h + 0.08, 0.065));
    lbOrn(B, M.lbCart, Wd, 0, h + 0.42, 1.0, 512 / 511, 0.045); }
}
// ---------- the window wall's inside: pilasters, capitals, the gilt architraves, cartouches, panels; the French windows ----------
function lbWindowWall() {
  const B = SB, M = MATS, Wz = kitWall('z', 0, 1), SP = LB.SP, H = LB.H;
  for (const w of LB.win) { const x0 = w.c - w.w / 2, x1 = w.c + w.w / 2, r = w.w / 2, cw = w.w * 0.44;
    // the gilt architrave round the opening, and a plain moulding outside it
    B.add(lbStripG(lbArchPath(x0, x1, 0.0, SP, 30), 0.11, 0.11, 0.016), M.lbGild, mtx(0, 0, 0.004));
    B.add(lbStripG(lbArchPath(x0 - 0.11, x1 + 0.11, 0.0, SP, 30), 0.06, 0.06, 0.008), M.lbGloss, mtx(0, 0, 0.004));
    lbOrn(B, M.lbCart, Wz, w.c, SP + r + cw / 2 - 0.02, cw, 512 / 511, 0.03); }
  // imposts where the arches spring, on the piers between the windows
  for (const s of [-1, 1]) lbOrn(B, M.lbCap, Wz, s * 1.475, SP - 0.08, 0.36, 448 / 329, 0.02);
  // above the arches: panels between the cartouches and the cornice
  for (const s of [-1, 1]) lbPanel(B, Wz, s < 0 ? -1.9 : 1.05, s < 0 ? -1.05 : 1.9, SP + 1.05, H - 0.62, 0.03);
  // the outer piers: a picture panel below the gallery, the gallery's end above
  for (const s of [-1, 1]) { const a0 = s < 0 ? -LB.W + 0.12 : 3.86, a1 = s < 0 ? -3.86 : LB.W - 0.12; lbPanel(B, Wz, a0, a1, 0.45, 3.05, 0.035, true); lbPanel(B, Wz, a0, a1, 4.0, H - 0.65, 0.035, true); }
  lbFrenchWindows();
}
function lbFrenchWindows() {
  const B = SB, M = MATS, SP = LB.SP, zf = -0.36, fr = M.lbGloss;
  for (const w of LB.win) { const x0 = w.c - w.w / 2, x1 = w.c + w.w / 2, r = w.w / 2, cx = w.c, fw = 0.08;
    // the fixed frame in the reveal (sides, the arch) and the threshold
    for (const x of [x0 + fw / 2, x1 - fw / 2]) lbBox(x - fw / 2, x + fw / 2, 0, SP, zf - 0.05, zf + 0.05, fr);
    { const g = new THREE.TorusGeometry(r - fw / 2, fw / 2, 6, 30, PI); g.scale(1, 1, 1.25); B.add(g, fr, mtx(cx, SP, zf)); }
    lbBox(x0, x1, -0.02, 0.05, zf - 0.12, zf + 0.12, M.lbCMarb); lbBox(x0 + fw, x1 - fw, SP - 0.05, SP + 0.05, zf - 0.045, zf + 0.045, fr);
    // two casement leaves up to the transom: stiles, rails, a panel at the foot, glazing bars (two panes across a leaf, eight up)
    const li = x0 + fw, ri = x1 - fw, mid = cx, sw = 0.065, rails = 8;
    for (const [a, b] of [[li, mid], [mid, ri]]) { lbBox(a, a + sw, 0.05, SP - 0.05, zf - 0.035, zf + 0.035, fr); lbBox(b - sw, b, 0.05, SP - 0.05, zf - 0.035, zf + 0.035, fr);
      lbBox(a, b, 0.05, 0.46, zf - 0.03, zf + 0.03, fr); lbBox(a + sw, b - sw, 0.46, 0.53, zf - 0.035, zf + 0.035, fr);
      lbBox(a + 0.1, b - 0.1, 0.13, 0.38, zf + 0.03, zf + 0.04, fr);
      const m = (a + b) / 2; lbBox(m - 0.012, m + 0.012, 0.53, SP - 0.05, zf - 0.022, zf + 0.022, fr);
      for (let i = 1; i < rails; i++) { const y = lerp(0.53, SP - 0.05, i / rails); lbBox(a + sw, b - sw, y - 0.012, y + 0.012, zf - 0.022, zf + 0.022, fr); }
      // espagnolette rod and handle on the right leaf's meeting stile
      if (a === mid) { B.add(cylG(0.009, 0.009, SP - 0.2, 8), M.lbGoldP, mtx(a + 0.035, SP / 2, zf + 0.05)); B.add(lbTubeG([[a + 0.035, 1.08, zf + 0.06], [a + 0.06, 1.0, zf + 0.09], [a + 0.07, 0.9, zf + 0.08]], 0.009, 8, 6), M.lbGoldP, null); } }
    // the fanlight: the leaf bars carried up into the arch, rings of rails cut by it
    for (const x of [(li + mid) / 2, mid, (mid + ri) / 2]) { const dx = Math.abs(x - cx), yt = SP + Math.sqrt(Math.max(0, (r - fw) * (r - fw) - dx * dx)); lbBox(x - 0.012, x + 0.012, SP, yt, zf - 0.022, zf + 0.022, fr); }
    for (let i = 1; i <= 2; i++) { const y = SP + i * 0.42; if (y > SP + r - fw - 0.05) break; const hw = Math.sqrt(Math.max(0, (r - fw) * (r - fw) - (y - SP) * (y - SP))); lbBox(cx - hw, cx + hw, y - 0.012, y + 0.012, zf - 0.022, zf + 0.022, fr); }
    // glass
    const gs = new THREE.ShapeGeometry(lbArchShape(x0 + fw * 0.5, x1 - fw * 0.5, 0.05, SP), 24); B.add(gs, M.lbGlass, mtx(0, 0, zf));
    // the reveal's inner face: panels on the cheeks
    for (const s of [-1, 1]) { const x = s < 0 ? x0 : x1, Wc = kitWall('x', x, s < 0 ? 1 : -1); kitBeadRect(B, Wc, -0.27 - 0.2 * 0, -0.08, 0.6, SP - 0.3, 0.03, M.lbGild, 1, 0.006); }
  }
}
// ---------- galleries: the floor slabs, the fascia, consoles, the landing at the stair head, the gilt-iron railing ----------
function lbGalleries() {
  const B = SB, M = MATS, W = LB.W, GX = LB.GX, GY = LB.GY, GT = LB.GT, D = LB.D, Ld = LB.land;
  for (const s of [-1, 1]) { const xi = s * GX, xo = s * W, x0 = Math.min(xi, xo), x1 = Math.max(xi, xo);
    lbFloor(x0, x1, 0, D, M.lbParqG, GY); lbCeil(x0, x1, 0, D, GY - GT, M.lbPaintC);
    // fascia: a deep moulded edge in ivory with a gilt frieze and beads
    const Wf = kitWall('x', xi, -s); lbBox(xi - (s > 0 ? 0.03 : -0.0) - 0.0, xi + (s > 0 ? 0 : 0.03), GY - GT - 0.22, GY + 0.02, 0, D, M.lbPaint);
    B.add(kitStripG(D, 0.16, 0.16), M.lbGild, kitWM(Wf, D / 2, GY - 0.1, 0.034));
    B.add(kitStripG(D, 0.035, 0.035), M.lbGild, kitWM(Wf, D / 2, GY - GT - 0.17, 0.034));
    lbBox(Math.min(xi, xi - s * 0.07), Math.max(xi, xi - s * 0.07), GY - 0.02, GY + 0.035, 0, D, M.lbGloss);
  }
  // the landing at the stair's head joins the right gallery
  lbFloor(Ld.x0, GX, Ld.z0, D, M.lbParqG, GY); lbCeil(Ld.x0, GX, Ld.z0, D, GY - GT, M.lbPaintC);
  lbBox(Ld.x0 - 0.03, Ld.x0, GY - GT - 0.22, GY + 0.02, Ld.z0, D, M.lbPaint); lbBox(Ld.x0, GX, GY - GT - 0.22, GY + 0.02, Ld.z0 - 0.03, Ld.z0, M.lbPaint);
  // the railing: Ollie's gilt-iron panel tile on a double-sided card, iron rails, a gilded handrail, newels at the ends and every 3 m
  const rh = 0.92, rp = rh * 512 / 273;
  const run = (ax, c, a0, a1, s) => { const L = a1 - a0, am = (a0 + a1) / 2, g = new THREE.PlaneGeometry(L, rh - 0.06), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / rp);
    const m = ax === 'x' ? mtx(c, GY + 0.06 + (rh - 0.06) / 2, am, 0, PI / 2, 0) : mtx(am, GY + 0.06 + (rh - 0.06) / 2, c); B.add(g, M.lbRail, m);
    const hb = (y, h, d, mat) => ax === 'x' ? lbBox(c - d / 2, c + d / 2, y, y + h, a0, a1, mat) : lbBox(a0, a1, y, y + h, c - d / 2, c + d / 2, mat);
    hb(GY + 0.02, 0.05, 0.05, M.lbIron); hb(GY + rh - 0.01, 0.02, 0.03, M.lbIron);
    const hr = ax === 'x' ? new THREE.CylinderGeometry(0.032, 0.032, L, 12, 1) : new THREE.CylinderGeometry(0.032, 0.032, L, 12, 1); hr.scale(1.25, 1, 0.85);
    B.add(hr, M.lbGoldP, ax === 'x' ? mtx(c, GY + rh + 0.035, am, PI / 2, 0, 0) : mtx(am, GY + rh + 0.035, c, 0, 0, PI / 2));
    const nP = Math.max(1, Math.round(L / 3)); for (let i = 0; i <= nP; i++) { const a = lerp(a0, a1, i / nP), p = ax === 'x' ? [c, a] : [a, c];
      lbBox(p[0] - 0.02, p[0] + 0.02, GY, GY + rh + 0.01, p[1] - 0.02, p[1] + 0.02, M.lbIron); B.add(new THREE.SphereGeometry(0.03, 12, 8), M.lbGoldP, mtx(p[0], GY + rh + 0.075, p[1])); } };
  run('x', -GX, 0.05, D - 0.05); run('x', GX, 0.05, Ld.z0 - 0.03); run('x', Ld.x0, Ld.z0 + 0.03, D - 0.05);
  
}
// ---------- bookcases and books ----------
// a run of built-in bookcases on a wall: bays between ivory stiles with gilt beads, a panelled cupboard base, shelves of books, a cornice
function lbBookcase(W, a0, a1, y0, y1, o) {
  const B = SB, M = MATS, dep = 0.36, base = o.base || 0.72, nb = Math.max(1, Math.round((a1 - a0) / (o.bay || 1.05))), bw = (a1 - a0) / nb, st = 0.07, top = o.top || 0.22;
  const f = (a, y, off) => kitOnWall(W, a, y, off);
  // back (shadowed ivory), the base cupboard, the cornice
  kitWallRect(B, W, a0, a1, y0 + base, y1 - top, M.lbPaintD, 0.004);
  kitWallBox(B, W, (a0 + a1) / 2, y0 + base / 2, a1 - a0, base, dep, M.lbPaint, 0);
  kitWallBox(B, W, (a0 + a1) / 2, y0 + base + 0.015, a1 - a0 + 0.02, 0.03, dep + 0.025, M.lbPaint, 0);
  kitWallBox(B, W, (a0 + a1) / 2, y1 - top / 2, a1 - a0 + 0.04, top, dep + 0.02, M.lbPaint, 0);
  B.add(kitStripG(a1 - a0 + 0.04, top * 0.8, top * 0.8 * 512 / 280), M.lbCor, kitWM(W, (a0 + a1) / 2, y1 - top * 0.45, dep + 0.022));
  B.add(kitStripG(a1 - a0, 0.035, 0.035), M.lbGild, kitWM(W, (a0 + a1) / 2, y1 - top - 0.02, dep + 0.022));
  for (let i = 0; i < nb; i++) { const c = a0 + (i + 0.5) * bw; lbPanel(B, kitWall(W.ax, W.c + W.n * (dep + 0.001), W.n), c - bw / 2 + st + 0.07, c + bw / 2 - st - 0.07, y0 + 0.12, y0 + base - 0.1, 0.03, false); }
  // stiles: uprights the full depth plus a pilaster face with a gilt bead and a little cartouche at the top
  for (let i = 0; i <= nb; i++) { const a = a0 + i * bw; kitWallBox(B, W, a, (y0 + base + y1 - top) / 2, st, y1 - top - y0 - base, dep, M.lbPaint, 0);
    kitWallBox(B, W, a, (y0 + base + y1 - top) / 2, st + 0.03, y1 - top - y0 - base, 0.02, M.lbPaint, dep);
    B.add(kitStripG(y1 - top - y0 - base - 0.16, 0.022, 0.022), M.lbGild, kitWM(W, a, (y0 + base + y1 - top) / 2, dep + 0.021, PI / 2)); }
  // shelves and their books
  const rows = o.rows || Math.max(3, Math.round((y1 - top - y0 - base) / 0.4)), rh = (y1 - top - y0 - base) / rows;
  for (let i = 0; i < nb; i++) { const b0 = a0 + i * bw + st / 2, b1 = a0 + (i + 1) * bw - st / 2;
    for (let r = 0; r < rows; r++) { const y = y0 + base + 0.03 + r * rh; if (r > 0) kitWallBox(B, W, (b0 + b1) / 2, y - 0.012, b1 - b0, 0.024, dep - 0.01, M.lbPaint, 0);
      if (!(o.skip && o.skip(i, r))) lbShelfBooks(W, b0, b1, y, rh - 0.03, dep, (o.seed || 1) * 1000 + i * 31 + r * 7, o.big && r < 2); } }
  // collision for the lower runs
  if (y0 < 0.1) { const p = f((a0 + a1) / 2, 0, dep / 2); colRect(p.x, p.z, W.ax === 'z' ? (a1 - a0) / 2 : dep / 2, W.ax === 'z' ? dep / 2 : (a1 - a0) / 2, 0, 'books'); }
}
// fill one shelf: books of the classes that fit its height, in runs with an occasional gap, a short horizontal stack, a leaning book at a gap
function lbShelfBooks(W, b0, b1, y, hMax, dep, seed, big) {
  let s = seed >>> 0; const R = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const byC = c => LB_BOOKS.map((b, i) => [b, i]).filter(([b]) => b[5] === c).map(p => p[1]);
  const pools = { 0: byC(0), 1: byC(1), 2: byC(2), 3: byC(3) };
  const run = (b1 - b0), list = []; let a = 0.004 + R() * 0.03;
  // the shelf's character: mostly octavos, some shelves of small books, the lowest shelves folios
  const kind = big ? 2 : R() < 0.22 ? 1 : 0, hBase = kind === 2 ? Math.min(hMax - 0.03, 0.34 + R() * 0.04) : kind === 1 ? 0.17 + R() * 0.03 : 0.23 + R() * 0.04;
  while (a < run - 0.02) {
    const u = R();
    if (u < 0.035 && a > 0.1 && a < run - 0.35) { a += 0.05 + R() * 0.12; continue; }   // a gap
    if (u < 0.06 && a < run - 0.32 && !big) { const n = 2 + Math.floor(R() * 3); let yy = 0; const L = 0.2 + R() * 0.06;   // a stack lying flat
      for (let k = 0; k < n; k++) { const pl = R() < 0.5 ? pools[0] : pools[1], idx = pl[Math.floor(R() * pl.length)], th = 0.025 + R() * 0.02; list.push({ a: a + L / 2, w: L, h: th, d: dep * (0.62 + R() * 0.15), idx, flat: true, yo: yy }); yy += th; }
      a += L + 0.01; continue; }
    const cls = kind === 2 ? (R() < 0.75 ? 2 : 0) : kind === 1 ? (R() < 0.8 ? 1 : 3) : (R() < 0.82 ? 0 : R() < 0.5 ? 3 : 1);
    const pool = pools[cls].length ? pools[cls] : pools[0], idx = pool[Math.floor(R() * pool.length)], bk = LB_BOOKS[idx];
    const h = Math.min(hMax - 0.02, hBase * (0.9 + R() * 0.18)), w = Math.max(0.012, h * bk[4] * (0.85 + R() * 0.3)); if (a + w > run - 0.004) break;
    list.push({ a: a + w / 2, w, h, d: Math.min(dep - 0.03, (cls === 2 ? 0.3 : cls === 1 ? 0.15 : 0.2) + R() * 0.05), idx, inset: 0.01 + R() * 0.035 }); a += w + 0.0015;
  }
  for (const b of list) { const off = b.flat ? 0.04 : b.inset, q = kitOnWall(W, b0 + b.a, y, dep - off);
    LB.books.push([q.x, y + (b.yo || 0), q.z, q.ry, b.w, b.h, b.d, b.idx, b.flat ? 1 : 0, 0.85 + R() * 0.25]); }
}
// one mesh for every book: each a box with its spine (the atlas cell), its top (page block) and its covers; bottom and back are left out
function lbBuildBooks() {
  const N = LB.books.length; if (!N) return; const pos = new Float32Array(N * 16 * 3), nor = new Float32Array(N * 16 * 3), uv = new Float32Array(N * 16 * 2), colr = new Float32Array(N * 16 * 3), idx = new Uint32Array(N * 24);
  const P = LB_PAGE; let v = 0, ii = 0;
  for (const [x, y, z, ry, w, h, d, k, flat, tint] of LB.books) { const b = LB_BOOKS[k], cs = Math.cos(ry), sn = Math.sin(ry);
    // local frame: x along the shelf (w), y up (h), z out of the wall (spine at z = 0, back at -d); a flat book swaps w and h
    const T = (lx, ly, lz) => [x + lx * cs + lz * sn, y + ly, z - lx * sn + lz * cs], Nn = (nx, ny, nz) => [nx * cs + nz * sn, ny, -nx * sn + nz * cs];
    const hw = w / 2, quads = [
      [[[-hw, 0, 0], [hw, 0, 0], [hw, h, 0], [-hw, h, 0]], [0, 0, 1], flat ? [[b[0], b[3]], [b[0], b[1]], [b[2], b[1]], [b[2], b[3]]] : [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]],
      [[[-hw, h, 0], [hw, h, 0], [hw, h, -d], [-hw, h, -d]], [0, 1, 0], [[P[0], P[3]], [P[2], P[3]], [P[2], P[1]], [P[0], P[1]]]],
      [[[-hw, 0, -d], [-hw, 0, 0], [-hw, h, 0], [-hw, h, -d]], [-1, 0, 0], [[b[0] + (b[2] - b[0]) * 0.15, b[1]], [b[0] + (b[2] - b[0]) * 0.28, b[1]], [b[0] + (b[2] - b[0]) * 0.28, b[3]], [b[0] + (b[2] - b[0]) * 0.15, b[3]]]],
      [[[hw, 0, 0], [hw, 0, -d], [hw, h, -d], [hw, h, 0]], [1, 0, 0], [[b[0] + (b[2] - b[0]) * 0.72, b[1]], [b[0] + (b[2] - b[0]) * 0.85, b[1]], [b[0] + (b[2] - b[0]) * 0.85, b[3]], [b[0] + (b[2] - b[0]) * 0.72, b[3]]]]];
    for (const [ps, n, us] of quads) { const nn = Nn(...n); for (let j = 0; j < 4; j++) { const t = T(...ps[j]); pos.set(t, (v + j) * 3); nor.set(nn, (v + j) * 3); uv.set(us[j], (v + j) * 2); colr.set([tint, tint * 0.985, tint * 0.97], (v + j) * 3); }
      idx.set([v, v + 1, v + 2, v, v + 2, v + 3], ii); v += 4; ii += 6; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(colr, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, MATS.lbBooks); m.name = 'lbBooks'; m.castShadow = true; m.receiveShadow = true; scene.add(m); STATS.draws++; STATS.tris += N * 8; LB.bookMesh = m;
}
// all the bookcases: lower runs under the galleries, upper runs on the galleries, the entrance wall either side of the doors
function lbLibrary() {
  const W = LB.W, D = LB.D, GY = LB.GY, GT = LB.GT, A = LB.alc, lo = GY - GT - 0.02, Lw = kitWall('x', -W, 1), Rw = kitWall('x', W, -1), Bk = kitWall('z', D, -1);
  lbBookcase(Lw, 0.3, A.z0 - 0.02, 0, lo, { seed: 1, big: true, top: 0.2 }); lbBookcase(Lw, A.z1 + 0.02, 8.0, 0, lo, { seed: 2, big: true, top: 0.2 }); lbBookcase(Lw, 8.05, D - 0.3, 0, lo, { seed: 3, big: true, top: 0.2 });
  lbBookcase(Rw, 0.3, 4.0, 0, lo, { seed: 4, big: true, top: 0.2 }); lbBookcase(Rw, 4.05, 8.0, 0, lo, { seed: 5, big: true, top: 0.2 }); lbBookcase(Rw, 8.05, D - 0.3, 0, lo, { seed: 6, big: true, top: 0.2 });
  // the galleries: bookcases from the gallery floor to the cornice, leaving the window end free for the portrait (left) and the armchair's corner (right)
  lbBookcase(Lw, 2.6, 7.2, GY, LB.H - 0.62, { seed: 7, base: 0.36, top: 0.26 }); lbBookcase(Lw, 7.25, D - 0.25, GY, LB.H - 0.62, { seed: 8, base: 0.36, top: 0.26 });
  lbBookcase(Rw, 2.2, 7.2, GY, LB.H - 0.62, { seed: 9, base: 0.36, top: 0.26 }); lbBookcase(Rw, 7.25, D - 0.25, GY, LB.H - 0.62, { seed: 10, base: 0.36, top: 0.26 });
  // the entrance wall: low runs either side of the doors under the gallery line, tall runs on the landing side
  lbBookcase(Bk, -W + 0.4, -LB.door.w / 2 - 0.3, 0, 3.2, { seed: 11, big: true, top: 0.2 }); lbBookcase(Bk, LB.door.w / 2 + 0.3, W - 0.4, 0, 3.2, { seed: 12, big: true, top: 0.2 });
  // gallery ends at the window wall: plain panels; the entrance wall above the doors: panels either side of the pastoral
  const B = SB; for (const s of [-1, 1]) { const Wl = s < 0 ? Lw : Rw; lbPanel(B, Wl, 0.25, s < 0 ? 2.45 : 2.05, GY + 0.45, LB.H - 0.8, 0.035, true); }
  for (const s of [-1, 1]) { lbPanel(B, Bk, s < 0 ? -3.85 : 1.75, s < 0 ? -1.75 : 3.85, 3.85, LB.H - 0.75, 0.04, true); lbPanel(B, Bk, s < 0 ? -3.55 : 2.05, s < 0 ? -2.05 : 3.55, 4.15, LB.H - 1.05, 0.025, false); }
}
// ---------- the curved stair to the right-hand gallery: Crema Marfil treads, ivory risers and strings, an iron balustrade and a gilded rail ----------
// The centreline bends from the room towards the wall as it rises (x = 3.42 - 0.8 (1 - t)^2, z = 6.25 + 4.65 t), 20 risers of 0.18.
function lbStairC(t) { return [3.42 - 0.8 * (1 - t) * (1 - t), 6.25 + 4.65 * t]; }
function lbStairT(t) { const dx = 1.6 * (1 - t), dz = 4.65, l = Math.hypot(dx, dz); return [dx / l, dz / l]; }
function lbStair() {
  const B = SB, M = MATS, n = 20, rise = LB.GY / n, hw = 0.56, flare = i => i === 0 ? 0.22 : i === 1 ? 0.1 : 0;
  const side = (t, s, f) => { const c = lbStairC(t), d = lbStairT(t); return [c[0] - d[1] * s * (hw + (f || 0)), c[1] + d[0] * s * (hw + (f || 0))]; };
  LB.stairPts = [];
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, tm = (t0 + t1) / 2, y = (i + 1) * rise, c = lbStairC(tm), d = lbStairT(tm), ry = Math.atan2(d[0], d[1]), L = Math.hypot(...lbStairC(t1).map((v, k) => v - lbStairC(t0)[k])) + 0.05, fl = flare(i);
    // the tread overhangs the riser a little; the first two steps flare out on the room side into the curtail
    B.add(boxF(hw * 2 + fl, 0.04, L + 0.03), M.lbCMarb, mtx(c[0] - d[1] * (fl / 2), y - 0.02, c[1] + d[0] * (fl / 2), 0, ry, 0));
    const p0 = lbStairC(t0); B.add(boxF(hw * 2 + fl - 0.02, rise - 0.04, 0.03), M.lbPaint, mtx(p0[0] - d[1] * (fl / 2) + d[0] * 0.015, y - rise / 2 - 0.02, p0[1] + d[0] * (fl / 2) + d[1] * 0.015, 0, ry, 0));
    // the solid body below each step down to the soffit
    B.add(boxF(hw * 2 - 0.02, 0.46, L), M.lbPaint, mtx(c[0], y - 0.04 - 0.23, c[1], 0, ry, 0)); }
  // strings on both sides and the soffit: ribbons following the flight
  const K = 40, rib = (fa, fb, ya, yb, mat) => { const pos = [], idx = []; for (let k = 0; k <= K; k++) { const t = k / K, a = fa(t), b = fb(t); pos.push(a[0], ya(t), a[1], b[0], yb(t), b[1]); if (k < K) { const q = k * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); B.add(g, mat, null); };
  const yt = t => t * LB.GY, ys = t => Math.max(0.02, t * LB.GY - 0.42);
  // both strings, each in both windings
  for (const s of [-1, 1]) { const fs = t => side(t, s, 0.012); rib(fs, fs, t => ys(t) - 0.02, t => yt(t) + 0.06, M.lbPaint); }
  rib(t => side(t, 1, 0.012), t => side(t, 1, 0.012), t => yt(t) + 0.06, t => ys(t) - 0.02, M.lbPaint); rib(t => side(t, -1, 0.012), t => side(t, -1, 0.012), t => yt(t) + 0.06, t => ys(t) - 0.02, M.lbPaint);
  rib(t => side(t, -1, 0.012), t => side(t, 1, 0.012), ys, ys, M.lbPaint); rib(t => side(t, 1, 0.012), t => side(t, -1, 0.012), ys, ys, M.lbPaint);
  // gilt beads along the open string
  { const pts = []; for (let k = 0; k <= K; k++) { const t = k / K, p = side(t, 1, 0.016); pts.push([p[0], yt(t) + 0.0, p[1]]); } B.add(lbTubeG(pts, 0.012, 60, 6), M.lbGoldP, null);
    const p2 = []; for (let k = 0; k <= K; k++) { const t = k / K, p = side(t, 1, 0.016); p2.push([p[0], ys(t) + 0.03, p[1]]); } B.add(lbTubeG(p2, 0.01, 60, 6), M.lbGoldP, null); }
  // the balustrade on the open side: the railing tile on a sloped ribbon, the gilded handrail, the newel and its urn at the foot
  { const hR = 0.9, pos = [], uv = [], idx = []; let Lc = 0, prev = null; const t0 = 0.08;
    for (let k = 0; k <= K; k++) { const t = lerp(t0, 1, k / K), p = side(t, 1, -0.04), y = yt(t) + 0.06; if (prev) Lc += Math.hypot(p[0] - prev[0], p[1] - prev[1], y - prev[2]); prev = [p[0], p[1], y];
      pos.push(p[0], y, p[1], p[0], y + hR - 0.06, p[1]); uv.push(Lc / (hR * 512 / 273), 0, Lc / (hR * 512 / 273), 1); if (k < K) { const q = k * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); B.add(g, M.lbRail, null);
    const rail = []; for (let k = 0; k <= K; k++) { const t = lerp(t0, 1, k / K), p = side(t, 1, -0.04); rail.push([p[0], yt(t) + hR + 0.04, p[1]]); }
    // the rail carries on level onto the landing and ends in a scroll over the newel at the foot
    const Np = side(0.03, 1, 0.12); rail.unshift([Np[0], rise + 0.82, Np[1]]);
    B.add(lbTubeG(rail, 0.034, 90, 10), M.lbGold, null); LB.stairPts = rail;
    // newel: a turned post in iron and gilt with an urn finial (image 3)
    const nx = Np[0], nz = Np[1]; B.add(latheG([[0, 0], [0.11, 0], [0.11, 0.07], [0.085, 0.09], [0.065, 0.15], [0.055, 0.45], [0.07, 0.5], [0.05, 0.54], [0.045, 0.82], [0.075, 0.87], [0, 0.89]], 16), M.lbGoldP, mtx(nx, rise, nz));
    B.add(latheG([[0, 0], [0.06, 0], [0.04, 0.04], [0.09, 0.1], [0.1, 0.16], [0.07, 0.24], [0.045, 0.27], [0.06, 0.3], [0.02, 0.36], [0, 0.42]], 18), M.lbGoldP, mtx(nx, rise + 0.89, nz));
    colCirc(nx, nz, 0.2, 'newel'); }
  // keep walkers off the flight
  for (let i = 0; i <= 8; i++) { const t = i / 8, c = lbStairC(t); colCirc(c[0], c[1], 0.66, 'stair'); }
}
