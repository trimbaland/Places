// ===================== 121 MADRID ROOFTOP: terrace, furniture, plants =====================
// Budget plan: hero is the view sofa (near field, real cushions, a table with things on it).
// One see-through: the glass rail on the city edge. Two point lights (view lamp + corner lamp),
// declared in plights and placed with kitLamp. Far city stays boxes and one texture read.
// Terrace y = 0. -Z is the view (WSW, toward the palace). Do not call defineLoc from here.
const MD = {
  BEAR: 248,
  TER: { x0: -9.2, x1: 9.2, z0: -7.15, z1: 5.35 },
  sofa: [3.15, -3.05],
  table: [-3.35, -1.05],
  corner: [-6.15, -4.35],
  daybed: [6.15, 0.85],
  housing: { x0: -1.55, x1: 1.75, z0: 3.45, z1: 5.35 },
  ready: false
};

function mdTexLoad() {
  const F = v => () => v;
  MD.tex = { ok: false, n: 0 };
  if (typeof MD_TEXP === 'undefined') return null;
  return phLoad(MD_TEXP, {
    floor: ['mdFloorT', { k: 1.2, rough: F(0.75) }],
    leather: ['mdLeatherT', { k: 0.5, rough: F(0.65) }],
    cushion: ['mdCushionT', { k: 0.5, rough: F(0.82) }],
    table: ['mdTableT', { k: 0.8, rough: F(0.4) }],
    rug: ['mdRugT', { k: 1.0, rough: F(0.9) }],
    bronze: ['mdBronzeT', { k: 0.6, rough: F(0.4) }],
    foliage: ['mdFoliageT', { k: 0.4, rough: F(0.8) }],
    terracotta: ['mdTerrT', { k: 0.5, rough: F(0.8) }],
    railMetal: ['mdRailMT', { k: 0.4, rough: F(0.35) }],
    asphalt: ['mdAsphaltT', { k: 1.5, rough: F(0.9) }],
    ochre: ['mdOchreT', { k: 0.55, rough: F(0.85) }],
    limestone: ['mdLimeT', { k: 0.5, rough: F(0.8) }],
    palace: ['mdPalaceT', { k: 0.45, rough: F(0.82) }],
    terracottaRoof: ['mdRoofT', { k: 0.7, rough: F(0.86) }],
    brick: ['mdBrickT', { k: 0.5, rough: F(0.86) }],
    stucco: ['mdStuccoT', { k: 0.5, rough: F(0.84) }],
    darkStone: ['mdDarkT', { k: 0.45, rough: F(0.7) }],
    bronzeGlass: ['mdGlassT', { k: 0.4, rough: F(0.25) }]
  }, MD.tex);
}

function mdMats() {
  const nw = { noWet: true, key: 'mdp' };
  const TM = (n, t, tile, x, fb) => kitTM(n, t, Object.assign({ tile: tile }, x || {}), nw, fb);
  TM('mdFloor', 'mdFloorT', 1.35, { envMapIntensity: 0.18 }, 0xd4c4a8);
  TM('mdSofa', 'mdLeatherT', 0.55, { envMapIntensity: 0.35 }, 0x8a623f);
  TM('mdCushion', 'mdCushionT', 0.55, { envMapIntensity: 0.22 }, 0xf3eadc);
  TM('mdTable', 'mdTableT', 0.7, { metalness: 0.15, envMapIntensity: 0.4 }, 0x3a2a1c);
  TM('mdRug', 'mdRugT', 1.1, { envMapIntensity: 0.08 }, 0xc8c0b0);
  TM('mdPot', 'mdTerrT', 0.45, { envMapIntensity: 0.15 }, 0xb56a45);
  TM('mdBronze', 'mdBronzeT', 0.4, { metalness: 0.85, envMapIntensity: 0.6 }, 0x8a6a3a);
  TM('mdStreet', 'mdAsphaltT', 2.2, { envMapIntensity: 0.04 }, 0x1a1816);
  TM('mdOchre', 'mdOchreT', 0.55, { envMapIntensity: 0.08 }, 0xc4a06a);
  TM('mdLime', 'mdLimeT', 0.5, { envMapIntensity: 0.1 }, 0xe4d8c4);
  TM('mdPalace', 'mdPalaceT', 0.42, { envMapIntensity: 0.1 }, 0xd8d0c0);
  TM('mdRoof', 'mdRoofT', 0.8, { envMapIntensity: 0.06 }, 0xa85a32);
  TM('mdBrick', 'mdBrickT', 0.5, { envMapIntensity: 0.06 }, 0x8a4030);
  TM('mdStucco', 'mdStuccoT', 0.5, { envMapIntensity: 0.08 }, 0xe6d2b8);
  TM('mdDark', 'mdDarkT', 0.45, { envMapIntensity: 0.12 }, 0x4a4e52);
  TM('mdWin', 'mdGlassT', 0.35, { envMapIntensity: 0.35, emissive: col(0xffe0b0), emissiveIntensity: 0.0 }, 0x6a7278);
  stdMat('mdStone', { color: 0xefe6d6, roughness: 0.84 }, nw);
  stdMat('mdRail', { color: 0xe8f2f6, roughness: 0.04, metalness: 0.05, transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide }, nw);
  stdMat('mdMetal', { color: 0x3a342e, roughness: 0.35, metalness: 0.8 }, nw);
  stdMat('mdBulb', { color: 0xfff0d0, roughness: 0.4, emissive: col(0xffc080), emissiveIntensity: 0.2 }, nw);
  stdMat('mdCandle', { color: 0xf4efe4, roughness: 0.7, emissive: col(0xffaa55), emissiveIntensity: 0.15 }, nw);
  stdMat('mdFlame', { color: 0xffe0a0, roughness: 0.4, emissive: col(0xffa040), emissiveIntensity: 1.2 }, nw);
  stdMat('mdCar', { color: 0x2a2420, roughness: 0.55, metalness: 0.3 }, nw);
  stdMat('mdHead', { color: 0xfff6e0, roughness: 0.3, emissive: col(0xfff0c0), emissiveIntensity: 0.15 }, nw);
  stdMat('mdRidge', { color: 0x8a7e86, roughness: 0.95 }, nw);
  stdMat('mdSkyBand', { color: 0xc8b8a8, roughness: 1 }, nw);
}

function mdBox(x0, x1, y0, y1, z0, z1, mat, B) {
  (B || SB).add(boxG(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)), mat,
    mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
}

function mdRug(B, x, z, w, d, ry) {
  const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2);
  B.add(g, 'mdRug', mtx(x, 0.02, z, 0, ry || 0, 0));
  aoBlob(x, z, w * 0.48, d * 0.48, 0.22, ry || 0);
}

function mdSofa(B, x, z, ry) {
  const P = kitP(B, x, 0, z, ry);
  for (const [lx, lz] of [[-0.82, 0.28], [0.82, 0.28], [-0.82, -0.26], [0.82, -0.26]])
    P(latheG([[0, 0], [0.04, 0], [0.03, 0.05], [0.02, 0.11], [0, 0.13]], 8), 'mdMetal', lx, 0, lz);
  P(roundBoxG(1.95, 0.14, 0.72, 0.04, 2), 'mdSofa', 0, 0.26, 0.02);
  P(kitPillowG(1.82, 0.16, 0.66), 'mdCushion', 0, 0.4, 0.04);
  P(roundBoxG(1.95, 0.48, 0.14, 0.05, 2), 'mdSofa', 0, 0.58, -0.3);
  P(kitPillowG(0.48, 0.36, 0.12), 'mdCushion', -0.58, 0.58, -0.2, 0.18);
  P(kitPillowG(0.48, 0.36, 0.12), 'mdCushion', 0.58, 0.58, -0.2, 0.18);
  for (const s of [-1, 1]) P(roundBoxG(0.14, 0.26, 0.7, 0.04, 2), 'mdSofa', s * 0.94, 0.44, 0.02);
  kitFold(B, 'mdCushion', [x - 0.35, z + 0.15], [x + 0.15, z + 0.22], [x + 0.05, z + 0.55], 0.46, 0.02);
  aoBlob(x, z, 1.05, 0.48, 0.4, ry); colRect(x, z, 1.02, 0.46, ry, 'sofa');
}

function mdDaybed(B, x, z, ry) {
  const P = kitP(B, x, 0, z, ry);
  P(roundBoxG(1.9, 0.12, 0.78, 0.04, 2), 'mdTable', 0, 0.22, 0);
  P(kitPillowG(1.75, 0.14, 0.7), 'mdCushion', 0, 0.36, 0);
  P(roundBoxG(0.16, 0.32, 0.74, 0.04, 2), 'mdSofa', -0.88, 0.42, 0);
  P(kitPillowG(0.42, 0.28, 0.12), 'mdCushion', -0.62, 0.5, 0, 0.2);
  aoBlob(x, z, 1.0, 0.45, 0.35, ry); colRect(x, z, 0.98, 0.42, ry, 'daybed');
}

function mdStillLife(B, x, y, z) {
  B.add(boxG(0.22, 0.035, 0.16), 'mdTable', mtx(x - 0.12, y + 0.02, z));
  B.add(boxG(0.18, 0.012, 0.13), 'mdCushion', mtx(x - 0.1, y + 0.046, z + 0.01, 0, 0.2, 0));
  B.add(latheG([[0, 0], [0.045, 0], [0.048, 0.02], [0.04, 0.16], [0.055, 0.22], [0.02, 0.28], [0, 0.3]], 12), 'mdBronze', mtx(x + 0.16, y, z - 0.02));
  B.add(cylG(0.032, 0.038, 0.1, 12, true), 'mdRail', mtx(x + 0.02, y + 0.05, z + 0.08));
  B.add(cylG(0.028, 0.034, 0.09, 12, true), 'mdRail', mtx(x + 0.08, y + 0.045, z + 0.1));
  B.add(cylG(0.018, 0.02, 0.08, 8), 'mdCandle', mtx(x - 0.22, y + 0.04, z + 0.06));
  B.add(new THREE.SphereGeometry(0.012, 8, 6), 'mdFlame', mtx(x - 0.22, y + 0.09, z + 0.06));
  halo(x - 0.22, y + 0.1, z + 0.06, 0.18, [1, 0.62, 0.28], 2);
}

function mdPot(B, x, z, kind, h, r, seed) {
  B.add(latheG([[0, 0], [0.16, 0], [0.2, 0.06], [0.18, 0.22], [0.24, 0.38], [0.2, 0.42], [0, 0.42]], 16), 'mdPot', mtx(x, 0, z));
  kitShrub(B, x, 0.4, z, { kind: kind, h: h, r: r, seed: seed, n: kind === 'box' ? 500 : 420, lemon: kind === 'citrus', fruit: kind === 'citrus' ? 8 : 0 });
  colCirc(x, z, 0.28, 'pot');
}

function mdShell(B) {
  const T = MD.TER, H = MD.housing;
  const fw = T.x1 - T.x0, fd = T.z1 - T.z0;
  const floor = new THREE.PlaneGeometry(fw, fd); floor.rotateX(-Math.PI / 2);
  B.add(floor, 'mdFloor', mtx(0, 0.012, (T.z0 + T.z1) / 2));
  // parapet all round. Glass only on the city edge, and it stops below a seated eye (1.16).
  mdBox(T.x0, T.x1, 0, 0.4, T.z0, T.z0 + 0.16, 'mdStone', B);
  const rail = new THREE.PlaneGeometry(fw - 0.5, 0.58); rail.translate(0, 0.71, 0);
  B.add(rail, 'mdRail', mtx(0, 0, T.z0 + 0.1));
  mdBox(T.x0, T.x0 + 0.16, 0, 1.05, T.z0, T.z1, 'mdStone', B);
  mdBox(T.x1 - 0.16, T.x1, 0, 1.05, T.z0, T.z1, 'mdStone', B);
  mdBox(T.x0, H.x0 - 0.05, 0, 1.05, T.z1 - 0.16, T.z1, 'mdStone', B);
  mdBox(H.x1 + 0.05, T.x1, 0, 1.05, T.z1 - 0.16, T.z1, 'mdStone', B);
  // stair and lift housing, door toward the terrace
  mdBox(H.x0, H.x1, 0, 2.7, H.z0 + 0.18, H.z1, 'mdLime', B);
  mdBox(H.x0 - 0.06, H.x1 + 0.06, 2.7, 2.82, H.z0 + 0.1, H.z1 + 0.06, 'mdStone', B);
  mdBox(-0.48, 0.48, 0, 2.05, H.z0, H.z0 + 0.08, 'mdTable', B);
  mdBox(-0.42, 0.42, 0.08, 1.95, H.z0 - 0.02, H.z0 + 0.04, 'mdOchre', B);
  // pergola over the dining group (shade, not a second glass layer)
  const posts = [[-4.7, -2.35], [-2.0, -2.35], [-4.7, 0.25], [-2.0, 0.25]];
  for (const [x, z] of posts) mdBox(x - 0.06, x + 0.06, 0, 2.45, z - 0.06, z + 0.06, 'mdMetal', B);
  mdBox(-4.85, -1.85, 2.38, 2.5, -2.42, -2.3, 'mdMetal', B);
  mdBox(-4.85, -1.85, 2.38, 2.5, 0.18, 0.3, 'mdMetal', B);
  mdBox(-4.78, -4.66, 2.38, 2.5, -2.4, 0.28, 'mdMetal', B);
  mdBox(-2.04, -1.92, 2.38, 2.5, -2.4, 0.28, 'mdMetal', B);
  for (let i = 0; i < 8; i++) {
    const z = -2.2 + i * 0.32;
    mdBox(-4.7, -2.0, 2.5, 2.56, z, z + 0.06, 'mdTable', B);
  }
  for (let i = 0; i < 7; i++) {
    const x = -4.5 + i * 0.4;
    B.add(new THREE.SphereGeometry(0.035, 8, 6), 'mdBulb', mtx(x, 2.28, -1.05));
    halo(x, 2.28, -1.05, 0.22, [1, 0.78, 0.45], 2);
  }
  // the building under our feet, so looking down is a façade not a void
  mdBox(T.x0 + 0.3, T.x1 - 0.3, -24, 0, T.z0 + 0.4, T.z1 - 0.2, 'mdOchre', B);
  mdBox(T.x0 - 0.1, T.x1 + 0.1, -0.35, 0.012, T.z0 - 0.15, T.z1 + 0.1, 'mdStone', B);
}

function mdFurnish() {
  const B = SB;
  mdShell(B);
  const [sx, sz] = MD.sofa;
  mdRug(B, sx, sz - 0.85, 3.6, 2.6, Math.PI);
  mdSofa(B, sx, sz, Math.PI);
  kitRoundTable(B, sx, sz - 1.35, 0.48, 0.42, 'mdTable');
  mdStillLife(B, sx + 0.05, 0.43, sz - 1.32);
  kitLamp(B, sx + 1.15, 0.42, sz - 1.15, 'mdLampV', 2, 0.85, { base: 'mdBronze', shade: 'mdCushion', bulb: 'mdBulb' });
  const [tx, tz] = MD.table;
  mdRug(B, tx, tz, 3.3, 3.3, 0);
  kitRoundTable(B, tx, tz, 0.62, 0.74, 'mdTable');
  mdStillLife(B, tx, 0.75, tz);
  kitChair(B, tx, tz + 0.95, Math.PI, { uph: 'mdSofa', wood: 'mdTable', cushion: 'mdCushion' });
  kitChair(B, tx, tz - 0.95, 0, { uph: 'mdSofa', wood: 'mdTable', cushion: 'mdCushion' });
  kitChair(B, tx - 0.95, tz, Math.PI / 2, { uph: 'mdSofa', wood: 'mdTable', cushion: 'mdCushion' });
  kitChair(B, tx + 0.95, tz, -Math.PI / 2, { uph: 'mdSofa', wood: 'mdTable', cushion: 'mdCushion' });
  const [cx, cz] = MD.corner;
  mdRug(B, cx + 0.3, cz, 2.8, 2.2, 0.4);
  kitChair(B, cx, cz, 0.5, { uph: 'mdSofa', wood: 'mdMetal', cushion: 'mdCushion' });
  kitChair(B, cx + 1.15, cz + 0.55, 2.4, { uph: 'mdSofa', wood: 'mdMetal', cushion: 'mdCushion' });
  kitRoundTable(B, cx + 0.55, cz + 0.7, 0.36, 0.46, 'mdTable');
  mdStillLife(B, cx + 0.55, 0.47, cz + 0.68);
  kitLamp(B, cx + 1.5, 0, cz - 0.2, 'mdLampC', 2, 0.9, { base: 'mdBronze', shade: 'mdCushion', bulb: 'mdBulb' });
  const [dx, dz] = MD.daybed;
  mdDaybed(B, dx, dz, Math.PI / 2);
  mdPot(B, 7.6, -5.3, 'olive', 1.25, 0.55, 2);
  mdPot(B, -7.5, -5.0, 'citrus', 1.05, 0.48, 5);
  mdPot(B, -7.6, 1.4, 'box', 0.7, 0.38, 3);
  mdPot(B, 7.7, 2.6, 'rosemary', 0.65, 0.32, 8);
  mdPot(B, 1.2, -5.6, 'lavender', 0.55, 0.28, 4);
  // a cardigan over the daybed back, and a cup nobody asked for
  B.add(boxG(0.08, 0.06, 0.12), 'mdCushion', mtx(dx, 0.48, dz + 0.2, 0.4, 0.2, 0.1));
}

function mdBuild() {
  if (MD.built) return;
  MD.built = true;
  mdFurnish();
}
