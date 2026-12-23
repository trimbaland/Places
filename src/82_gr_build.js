// ===================== 82 THE GRAND RIAD: TEXTURES, MATERIALS, HELPERS, THE COURTYARD (floor, fountain, arcades, galleries, the iwan, the eave, the walls, the roof) =====================
// An interpretation of the Grand Riad at the Royal Mansour, Marrakech (Royal Mansour publish no plans): a square courtyard open to the sky
// with a zellige fountain, two storeys of arcades and cedar galleries on all four sides, a tall arched iwan on the west side where you sit,
// the salon behind tall cedar doors on the east side, and a roof terrace over the south range.
// World: courtyard floor y = 0. -Z looks east (bearing 90), so +X is south, +Z west, -X north. The sky well is 7.2 m square (|x|, |z| < 3.6,
// the arcade fronts stand on that line), the arcades are 1.7 m deep (back walls at |x|, |z| = 5.3), the gallery floor is at 4.75, the eave at
// about 8, the roof deck at 8.45. The salon runs east from z = -5.8 to -12.4 (|x| < 3.6), the garden beyond it.
// Each side is built in its own frame: a along the side, d out from the centre (side k turns the frame by k x 90 degrees about y:
// k 0 west (+Z), 1 south (+X), 2 east (-Z), 3 north (-X)). A side owns the corner at its a < 0 end.
const GR = { BEAR: 90, W: 3.6, IN: 5.3, T: 0.3, JT: 1.9, FY: 4.45, UY: 4.75, UP: 7.0, UC: 7.3, EV: 7.75, RY: 8.45, OX: 10.5, OZ0: -7.5, OZ1: 10.5,
  // bays along a side: clear openings between the piers (piers 0.3 wide at a = +-1.4, corner pillars at +-3.6)
  bays: [{ a0: -3.45, a1: -1.55, c: -2.5 }, { a0: -1.25, a1: 1.25, c: 0 }, { a0: 1.55, a1: 3.45, c: 2.5 }],
  iwan: { a: 1.25, d0: 3.75, d1: 6.2, h: 6.0, jt: 3.44, top: 7.0 },
  salon: { x: 3.6, z0: -5.8, z1: -12.4, h: 5.4, wz: -12.9, wx: 4.2 },
  door: { w: 2.0, jt: 2.6 },
  // the hero seat (the iwan's banquette, facing the fountain) and the roof daybed (facing the Koutoubia and the Atlas): shared by the builders and the viewpoints
  seat: { x: 0, z: 5.72, eye: 1.14 }, bed: { x: 8.6, z: -5.4, dx: 0.766, dz: -0.643 },
  img: {}, lan: [], ready: false, auto: true, listen: false, warm: 0 };
const GRT = { ok: false, n: 0 }, GRT2 = { ok: false, n: 0 };
function grRng(s) { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// ---------- textures: Ollie's three sheets and two panoramas, plus tiles copied from Lisbon, Capri, Porto Cervo and Santorini; marble, brass, velvet, linen and bark from the shared library ----------
function grTexLoad() {
  if (typeof GR_TEXP === 'undefined') return null;
  const F = v => () => v, R = phRough, pt = { k: 0.25, clampT: true, rough: F(0.5) };
  return (async () => {
    await phLoad(GR_TEXP, {
      zellige: ['grZelT', { k: 0.5, rough: F(0.22) }], zband: ['grZBT', { k: 0.5, rough: F(0.25) }], gebs: ['grGebsT', { k: 2.2, rough: F(0.82) }], frieze: ['grFriezeT', { k: 2.2, rough: F(0.82) }],
      ceil: ['grCeilT', { k: 1.4, clampT: true, rough: F(0.55) }], cedar: ['grCedarT', { k: 1.6, rough: F(0.6) }], tadel: ['grTadelT', { k: 0.25, rough: F(0.42) }], render: ['grRenderT', { k: 0.2, rough: F(0.92), draw: phFilter('saturate(0.62) brightness(1.06)') }], cityR: ['grCityT', { src: 'render', k: 0.3, rough: F(0.92), draw: phFilter('saturate(0.5) brightness(1.12)') }],
      damask: ['grDamT', { k: 0.9, rough: R(0.5, 0.2) }], silkG: ['grSilkT', { k: 1.0, rough: R(0.45, 0.25) }], voile: ['grVoileT', { k: 0.4, rough: F(0.9) }], sabra: ['grSabraT', { k: 0.8, rough: R(0.4, 0.2) }],
      leather: ['grLeathT', { k: 1.2, clampT: true, rough: R(0.5, 0.2) }], rabat: ['grRabatT', { k: 1.0, clampT: true, rough: F(0.95) }], kilim: ['grKilimT', { k: 1.0, clampT: true, rough: F(0.95) }],
      glaze: ['grGlazeT', { k: 0.4, rough: F(0.16) }], art: ['grArtT', pt], capital: ['grCapT', { k: 2.0, rough: F(0.82) }],
      zplain: ['grZPlT', { k: 0.4, rough: F(0.2) }], terra: ['grTerraT', { k: 0.9, rough: F(0.8) }], poolp: ['grPoolT', { k: 0.3, rough: F(0.5) }]
    }, GRT);
    await phLoad(LIB_TEXP, { marble: ['grMarbT', { k: 0.35, rough: F(0.12) }], brass: ['grBrassT', { k: 0.6, fine: 2, rough: (i, L) => clamp(0.3 + (0.48 - L) * 0.6, 0.18, 0.5) }],
      velvet: ['grVelT', { k: 0.9, fine: 2, gain: 1.05, rough: F(0.85) }], linen: ['grLinenT', { k: 0.4, rough: F(0.95) }], bark: ['grBarkT', { k: 1.4, rough: F(0.9) }], meadow: ['grLawnT', { k: 0.8, rough: F(0.95) }] }, GRT2);
    // cut-outs and keyed images keep their alpha (rep: repeats along u)
    for (const [k, rep] of [['door'], ['orange'], ['palm'], ['olive'], ['minaret'], ['basin'], ['tray'], ['mashr', 1], ['pierce', 1], ['boug'], ['bougC'], ['jasmine'], ['cypress'], ['atlas', 1], ['medina', 1]]) {
      const im = await kitImg(GR_TEXP[k]); if (im) { GR.img[k] = kitImgTex(im, !!rep); if (rep) GR.img[k].wrapT = (k === 'atlas' || k === 'medina') ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; PH_IMG['gr_' + k] = im; } }
  })();
}
// ---------- materials ----------
// the wall stack in one material: bands by height (zellige, the zellige border, tadelakt, a carved frieze, cedar), box-mapped in world metres, so it
// dresses any surface (piers, reveals, arch soffits) without UVs. bands: [{ t: TEX key, y0, y1, sx, sy (tile size in m; sy 0 = the band's own
// height, anchored at y0), r: roughness }], top to bottom order doesn't matter; above the last band and below the first the nearest band continues.
function grStackMat(name, key, bands) {
  const m = new THREE.MeshStandardMaterial({ color: col(0xffffff), roughness: 0.6, metalness: 0, envMapIntensity: 0.7 }); m.name = name; m.dithering = true; m.userData.tile = 1; m.userData.cast = false;
  m.defines = { USE_UV: '' }; m.extensions = { derivatives: true };
  const U = {}; let fs = '', mix = '', rmix = ''; bands.forEach((b, i) => { const T = TEX[b.t]; U['tB' + i] = { value: T ? T.map : null }; fs += 'uniform sampler2D tB' + i + ';\n'; });
  bands.forEach((b, i) => { const sy = b.sy || (b.y1 - b.y0);
    const kk = b.k || [1, 1, 1], ss = b.s === undefined ? 1 : b.s;
    mix += `{ vec2 q = vec2(gAl / ${b.sx.toFixed(3)}, (gY - ${b.y0.toFixed(3)}) / ${sy.toFixed(3)}); vec3 c = pow(texture2D(tB${i}, q).rgb, vec3(2.2)); c = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, ${ss.toFixed(2)}) * vec3(${kk.map(v => v.toFixed(3)).join(', ')});
      float w = ${i === 0 ? '1.0' : `step(${b.y0.toFixed(3)}, gY)`} * ${i === bands.length - 1 ? '1.0' : `step(gY, ${b.y1.toFixed(3)})`}; gC = mix(gC, c, w); gR = mix(gR, ${b.r.toFixed(2)}, w); }\n`; });
  // v84 (WebGL2): only the band under each pixel is read (one read, not one per band): a per-pixel choice, made safe by
  // reading through textureGrad with the gradients taken before it (no mip jumps at the band edges)
  let pick = ''; if (GL2) { const L = bands.length - 1, last = bands[L];
    pick = `vec2 gP = vec2(gAl, gY), gdx = dFdx(gP), gdy = dFdy(gP), hP = vWPos.xz, hdx = dFdx(hP), hdy = dFdy(hP);
      if (an.y > 0.7) { vec2 s = vec2(${last.sx.toFixed(3)}); vec3 c = pow(textureGrad(tB${L}, hP / s, hdx / s, hdy / s).rgb, vec3(2.2)); gC = c; gR = ${last.r.toFixed(2)}; }
`;
    for (let i = L; i >= 0; i--) { const b = bands[i], sy = b.sy || (b.y1 - b.y0), kk = b.k || [1, 1, 1], ss = b.s === undefined ? 1 : b.s;
      const cond = i === 0 ? '' : i === L ? `if (gY >= ${b.y0.toFixed(3)}) ` : `if (gY >= ${b.y0.toFixed(3)} && gY <= ${b.y1.toFixed(3)}) `;
      pick += `      else ${cond}{ vec2 s = vec2(${b.sx.toFixed(3)}, ${sy.toFixed(3)}), o = vec2(0.0, ${b.y0.toFixed(3)}); vec3 c = pow(textureGrad(tB${i}, (gP - o) / s, gdx / s, gdy / s).rgb, vec3(2.2)); gC = mix(vec3(dot(c, vec3(0.3, 0.59, 0.11))), c, ${ss.toFixed(2)}) * vec3(${kk.map(v => v.toFixed(3)).join(', ')}); gR = ${b.r.toFixed(2)}; }
`; } }
  patchStd(m, { key: 'grst' + key, noWet: true, extraUniforms: U, fragPars: fs + 'float gR = 0.6;\n',
    mapFrag: `{ vec3 fn = normalize(cross(dFdx(vWPos), dFdy(vWPos))); vec3 an = abs(fn); float gY = vWPos.y, gAl = an.x > an.z ? vWPos.z : vWPos.x;
      if (an.y > 0.7) { gAl = vWPos.x; gY = 99.0; }
      vec3 gC = vec3(0.8);
      ${GL2 ? pick : mix + `if (an.y > 0.7) { vec3 c = pow(texture2D(tB${bands.length - 1}, vWPos.xz / ${bands[bands.length - 1].sx.toFixed(3)}).rgb, vec3(2.2)); gC = c; gR = ${bands[bands.length - 1].r.toFixed(2)}; }`}
      diffuseColor.rgb *= gC; }`,
    roughFrag: 'float roughnessFactor = gR;' });
  MATS[name] = m; return m;
}
// the courtyard floor: white marble slabs (0.6 m, each a hashed window of the tile), a zellige border band round the sky well and a ring round the fountain
function grFloorMat() {
  const T = TEX.grMarbT, Z = TEX.grZBT, m = new THREE.MeshStandardMaterial({ color: col(0xffffff), map: T ? T.map : null, roughness: 0.14, metalness: 0, envMapIntensity: 1.0 });
  m.name = 'grFloor'; m.dithering = true; m.userData.tile = 1; m.userData.cast = false; m.extensions = { derivatives: true };
  if (T) patchStd(m, { key: 'grfloor', noWet: true, extraUniforms: { tZB: { value: Z ? Z.map : null } }, fragPars: 'uniform sampler2D tZB; float grJ = 0.0, grB = 0.0;\n',
    mapFrag: `{ vec2 p = vWPos.xz; const float S = 0.6; vec2 q = p / S + vec2(0.5); vec2 c = floor(q), f = fract(q);
      float h1 = fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453), h2 = fract(sin(dot(c, vec2(39.35, 11.13))) * 24634.6345);
      vec2 u = f; if (h1 > 0.5) u = u.yx; if (h2 > 0.5) u.x = 1.0 - u.x; u = u * 0.62 + vec2(h1, h2) * 3.7;
      vec3 field = mapTexelToLinear(texture2D(map, u)).rgb * (0.95 + 0.08 * h2);
      float e = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)) * S, fe = fwidth(e) + 1e-4; grJ = 1.0 - smoothstep(0.0015, 0.0015 + fe, e);
      // the border round the well (|x| or |z| from 3.08 to 3.3) and the ring round the fountain (r 1.46 to 1.68)
      float mx = max(abs(p.x), abs(p.y)), ub = abs(p.x) > abs(p.y) ? p.y : p.x; vec3 zb = pow(texture2D(tZB, vec2(ub / 0.33, (mx - 3.08) / 0.22)).rgb, vec3(2.2));
      float bm = step(3.08, mx) * step(mx, 3.3) * step(abs(ub), 3.3);
      float r = length(p), ang = atan(p.y, p.x); vec3 zr = pow(texture2D(tZB, vec2(ang * 1.57 / 0.33 * 0.98, (r - 1.46) / 0.22)).rgb, vec3(2.2)); float rm = step(1.46, r) * step(r, 1.68);
      grB = max(bm, rm); vec3 cc = mix(field, zb, bm); cc = mix(cc, zr, rm); cc = mix(cc, cc * vec3(0.7, 0.68, 0.64), grJ * (1.0 - grB)); diffuseColor.rgb *= cc; }`,
    roughFrag: 'float roughnessFactor = mix(mix(roughness, 0.24, grB), 0.55, grJ);' });
  MATS.grFloor = m; return m;
}
function grMats() {
  const nw = { noWet: true, key: 'grtex' }, np = { noWet: true, key: 'grplain' };
  const S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.8 : r, metalness: 0, tile: 1 }, x || {}), np);
  const TM = (n, t, tile, x, fb) => kitTM(n, t, Object.assign({ tile }, x || {}), nw, fb);
  // the wall stacks: arcade walls, the upper gallery, the iwan, the salon, the piers and arch fronts (carved plaster above the capitals)
  const Z = { t: 'grZelT', sx: 0.5, sy: 0.5, r: 0.2 }, ZB = { t: 'grZBT', sx: 0.33, r: 0.24 }, TD = { t: 'grTadelT', sx: 1.6, sy: 1.6, r: 0.42, s: 0.6, k: [1.2, 1.12, 1.06] }, FR = { t: 'grFriezeT', sx: 0.5, r: 0.82 }, CE = { t: 'grCedarT', sx: 0.6, sy: 0.6, r: 0.6 }, GB = { t: 'grGebsT', sx: 0.62, sy: 0.62, r: 0.82 }, CP = { t: 'grCapT', sx: 0.4, r: 0.82 };
  const B = (o, y0, y1) => Object.assign({}, o, { y0, y1 });
  grStackMat('grWallA', 'a', [B(Z, -1, 1.2), B(ZB, 1.2, 1.36), B(TD, 1.36, 3.62), B(FR, 3.62, 4.12), B(CE, 4.12, 9)]);
  grStackMat('grWallU', 'u', [B(TD, 0, 6.38), B(FR, 6.38, 6.88), B(CE, 6.88, 9)]);
  grStackMat('grWallI', 'i', [B(Z, -1, 1.2), B(ZB, 1.2, 1.36), B(TD, 1.36, 4.62), B(FR, 4.62, 5.12), B(GB, 5.12, 5.76), B(CE, 5.76, 9)]);
  grStackMat('grWallS', 's', [B(Z, -1, 1.2), B(ZB, 1.2, 1.36), B(TD, 1.36, 4.52), B(FR, 4.52, 5.02), B(CE, 5.02, 9)]);
  grStackMat('grPier', 'p', [B(Z, -1, 1.0), B(ZB, 1.0, 1.14), B(TD, 1.14, 1.62), B(CP, 1.62, 1.9), B(GB, 1.9, 99)]);
  // the upper floor's posts: tadelakt with a carved capital under the cedar beam
  grStackMat('grPost', 'q', [B(TD, 0, 6.72), B(CP, 6.72, 7.0), B(CE, 7.0, 99)]);
  grFloorMat();
  TM('grGebs', 'grGebsT', 0.62, { envMapIntensity: 0.6, color: 0xfff6ea }, 0xe8dcc6); TM('grTadel', 'grTadelT', 1.6, { envMapIntensity: 0.6 }, 0xc87a5e);
  TM('grCedar', 'grCedarT', 0.6, { envMapIntensity: 0.5 }, 0x8a4a24); TM('grCedarD', 'grCedarT', 0.6, { envMapIntensity: 0.4, color: 0xb89070 }, 0x6a3a1c);
  TM('grRender', 'grRenderT', 2.2, { envMapIntensity: 0.05 }, 0xd48a6a); TM('grRenderR', 'grRenderT', 2.2, { envMapIntensity: 0.05, cast: true }, 0xd48a6a);
  TM('grZel', 'grZelT', 0.5, { envMapIntensity: 1.0 }, 0x2a7a4a); TM('grZPl', 'grZPlT', 0.3, { envMapIntensity: 1.0, color: 0xc8e8d0 }, 0x6a9a7a);
  TM('grTerra', 'grTerraT', 1.1, { envMapIntensity: 0.05 }, 0xb06a48); TM('grLawn', 'grLawnT', 1.6, { envMapIntensity: 0.05 }, 0x5a7a3a);
  TM('grPoolL', 'grPoolT', 1.2, { color: 0x9ad8d4, envMapIntensity: 0.2 }, 0x8ac8c4); TM('grMarb', 'grMarbT', 0.9, { envMapIntensity: 1.0 }, 0xece9e4); TM('grGlaze', 'grGlazeT', 0.5, { envMapIntensity: 0.5, roughness: 0.3 }, 0x2a6a2a);
  TM('grBrass', 'grBrassT', 0.3, { color: 0xffe2a8, metalness: 0.75, envMapIntensity: 1.3 }, 0xc8a050); S('grBrassP', 0xd8b060, 0.32, { metalness: 0.8, envMapIntensity: 1.4 });
  TM('grDam', 'grDamT', 0.42, { envMapIntensity: 0.5 }, 0xd09a30); TM('grSilk', 'grSilkT', 0.4, { envMapIntensity: 0.6 }, 0xeee4d0); TM('grSabra', 'grSabraT', 0.36, { envMapIntensity: 0.6 }, 0xb06a30);
  TM('grVel', 'grVelT', 0.45, { color: 0xffe0dc }, 0x6a1a1c); TM('grLinen', 'grLinenT', 0.5, { color: 0xfff6ea }, 0xf0e8d8); TM('grBark', 'grBarkT', 0.8, {}, 0x6a5a48);
  TM('grFrieze', 'grFriezeT', 1, { envMapIntensity: 0.6 }, 0xe8dcc6); TM('grZB', 'grZBT', 1, { envMapIntensity: 1.0 }, 0x2a6a4a); TM('grCap', 'grCapT', 1, { envMapIntensity: 0.6 }, 0xe8dcc6);
  const RAW = (n, t, x) => { const T = TEX[t]; return stdMat(n, Object.assign({ map: T ? T.map : null, normalMap: T ? T.normal : null, roughness: 0.9, metalness: 0, tile: 1, envMapIntensity: 0.4 }, x || {}), nw); };
  RAW('grCeil', 'grCeilT', { roughness: 0.55, envMapIntensity: 0.5, cast: false }); RAW('grRabat', 'grRabatT', { roughness: 0.95, envMapIntensity: 0.2 }); RAW('grKilim', 'grKilimT', { roughness: 0.95, envMapIntensity: 0.2 });
  RAW('grLeath', 'grLeathT', { roughness: 0.5, envMapIntensity: 0.6 }); RAW('grArt', 'grArtT', { roughness: 0.5, normalScale: new THREE.Vector2(0.6, 0.6) });
  { const T = TEX.grVoileT; const m = stdMat('grVoile', { map: T ? T.map : null, color: col(0xfffaf0), roughness: 0.9, metalness: 0, side: THREE.DoubleSide, transparent: true, opacity: 0.42, depthWrite: false, tile: 0.5, cast: false, envMapIntensity: 0.4, emissive: col(0xfff0e0), emissiveIntensity: 0.0 }, { noWet: true, key: 'grvoile',
      extraUniforms: { uStir: GR.stirU = GR.stirU || { value: 0 } }, vertPars: 'uniform float uStir; uniform float uTime;\n',
      vertMain: '{ float s = sin(position.x * 9.0 + uTime * 1.3) * 0.5 + 0.5; float h = clamp(1.0 - uv.y, 0.0, 1.0); transformed.z += (0.035 * sin(position.x * 21.0) + uStir * h * h * (0.06 + 0.05 * s)); }',
      // fabric, not glass: the folds seen edge-on are nearly opaque, the faces seen square-on stay sheer
      mapFrag: (T ? 'diffuseColor *= mapTexelToLinear(texture2D(map, vUv));' : '') + '{ float fv = abs(dot(normalize(vNormal), normalize(vViewPosition))); diffuseColor.a = mix(min(0.92, diffuseColor.a * 2.2), diffuseColor.a, smoothstep(0.12, 0.8, fv)); }' }); }
  S('grPoolW', 0x2a6a72, 0.05); S('grSoil', 0x2a1e14, 0.95, { envMapIntensity: 0.1 }); S('grDark', 0x1a1410, 0.8); S('grBlack', 0x0c0a08, 0.6); S('grIvory', 0xf2e8d6, 0.6, { envMapIntensity: 0.6 }); S('grGlass', 0xe6eef2, 0.03, { transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 1.3 });
  S('grBulb', 0xfff4dc, 0.5, { emissive: col(0xffc890), emissiveIntensity: 0.0, cast: false }); S('grWax', 0xf6efe0, 0.6, { emissive: col(0xffd8a0), emissiveIntensity: 0.0 }); S('grFlame', 0xfff0c8, 0.5, { emissive: col(0xffb860), emissiveIntensity: 0.0, cast: false });
  S('grCrystal', 0xf2f6f8, 0.04, { transparent: true, opacity: 0.4, depthWrite: false, cast: false, envMapIntensity: 1.8, emissive: col(0xffe6c0), emissiveIntensity: 0 });
  S('grTeaG', 0xd8e8d0, 0.05, { transparent: true, opacity: 0.45, depthWrite: false, cast: false, envMapIntensity: 1.4 }); S('grTea', 0x7a4a14, 0.1, { transparent: true, opacity: 0.85, cast: false });
  S('grMint', 0x3a6a2a, 0.7); S('grOrangeF', 0xf07a14, 0.45, { envMapIntensity: 0.4 }); S('grPetal', 0xd04a6a, 0.6, { side: THREE.DoubleSide, cast: false });
  S('grWinGlow', 0x1a1008, 0.9, { emissive: col(0xffa860), emissiveIntensity: 0.0 });
  // cut-outs: alpha-to-coverage, double sided
  const CO = (n, k, x, pk, po) => { const t = GR.img[k]; if (!t) return S(n, 0x806040, 0.8); const o = Object.assign({ map: t, alphaTest: 0.5, roughness: 0.8, metalness: 0, envMapIntensity: 0.5, side: THREE.DoubleSide }, x || {}), tile = o.tile || 1, cs = !!o.castS; delete o.tile; delete o.castS; const m = new THREE.MeshStandardMaterial(o);
    m.name = n; m.dithering = true; m.userData.tile = tile; m.userData.cast = cs; patchStd(m, Object.assign({ noWet: true, key: pk || 'grco', a2c: true }, po || {})); MATS[n] = m; return m; };
  // crossed leaf cards (the potted orange and olive crowns): one soft normal, up and towards the eye, so the planes don't light as halves
  const CN = { afterNormal: '{ vec3 tcF = cameraPosition - vWPos; tcF.y = 0.0; normal = normalize((viewMatrix * vec4(normalize(vec3(0.0, 0.8, 0.0) + normalize(tcF + vec3(1e-4, 0.0, 0.0))), 0.0)).xyz); }' };
  CO('grMashr', 'mashr', { roughness: 0.6, tile: 0.36, castS: true }); CO('grPierce', 'pierce', { roughness: 0.35, metalness: 0.75, envMapIntensity: 1.2, color: col(0xffe8b8) });
  CO('grDoor', 'door', { roughness: 0.55, envMapIntensity: 0.5 }); CO('grTray', 'tray', { roughness: 0.3, metalness: 0.7, envMapIntensity: 1.3, side: THREE.FrontSide });
  CO('grBasin', 'basin', { roughness: 0.25, envMapIntensity: 0.8, side: THREE.FrontSide });
  CO('grOrangeC', 'orange', { roughness: 0.75, envMapIntensity: 0.2 }, 'grcoN', CN); CO('grOliveC', 'olive', { roughness: 0.85, envMapIntensity: 0.1 }, 'grcoN', CN); CO('grPalmC', 'palm', { roughness: 0.8, envMapIntensity: 0.1 });
  CO('grBougC', 'bougC', { roughness: 0.8, envMapIntensity: 0.1 }); CO('grBoug', 'boug', { roughness: 0.8, envMapIntensity: 0.1 }); CO('grJasm', 'jasmine', { roughness: 0.8, envMapIntensity: 0.2 });
}
// ---------- helpers ----------
function grM(k) { return mtx(0, 0, 0, 0, k * PI / 2, 0); }
const grW = (k, a, d) => { const t = k * PI / 2, c = Math.cos(t), s = Math.sin(t); return [a * c + d * s, -a * s + d * c]; };   // side-local (a, d) -> world (x, z)
function grBox(x0, x1, y0, y1, z0, z1, mat, B) { (B || SB).add(boxF(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)), mat, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); }
function grLBox(k, a0, a1, y0, y1, d0, d1, mat, B) { (B || SB).add(boxF(a1 - a0, y1 - y0, d1 - d0), mat, grM(k).multiply(mtx((a0 + a1) / 2, (y0 + y1) / 2, (d0 + d1) / 2))); }
// a vertical plane in a side's frame at d, facing +d (f = 1) or -d (f = -1)
function grLPlane(k, a0, a1, y0, y1, d, f, mat, B) { const g = new THREE.PlaneGeometry(a1 - a0, y1 - y0), uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, ((a0 + a1) / 2 + p.getX(i)) * (f > 0 ? 1 : -1), (y0 + y1) / 2 + p.getY(i)); g.userData.metric = true;
  (B || SB).add(g, mat, grM(k).multiply(mtx((a0 + a1) / 2, (y0 + y1) / 2, d, 0, f > 0 ? 0 : PI, 0)), { uvOff: [0, 0] }); }
// a horizontal rectangle in a side's frame, facing up (f = 1) or down (f = -1)
function grLFlat(k, a0, a1, d0, d1, y, f, mat, B) { const g = new THREE.PlaneGeometry(a1 - a0, d1 - d0); g.rotateX(f > 0 ? -PI / 2 : PI / 2); g.userData.metric = true; (B || SB).add(g, mat, grM(k).multiply(mtx((a0 + a1) / 2, y, (d0 + d1) / 2)), { uvOff: [0, 0] }); }
function grFlat(x0, x1, z0, z1, y, f, mat, B) { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0); g.rotateX(f > 0 ? -PI / 2 : PI / 2); const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + x1) / 2 + p.getX(i), -((z0 + z1) / 2 + p.getZ(i))); g.userData.metric = true; (B || SB).add(g, mat, mtx((x0 + x1) / 2, y, (z0 + z1) / 2), { uvOff: [0, 0] }); }
// the horseshoe arc from the right jamb top over the crown to the left jamb top: centre half a radius above the jamb tops (the arc runs 30 degrees below the springing on each side)
function grHorse(ac, jt, r, n) { const P = [], cy = jt + 0.5 * r; n = n || 28; for (let i = 0; i <= n; i++) { const a = -PI / 6 + i / n * (PI + PI / 3); P.push([ac + Math.cos(a) * r, cy + Math.sin(a) * r]); } return P; }
const grHR = (a0, a1) => (a1 - a0) / Math.sqrt(3);   // radius of a horseshoe whose jambs are a0..a1 apart
function grHorseShape(a0, a1, y0, jt, n) { const s = new THREE.Shape(), r = grHR(a0, a1), P = grHorse((a0 + a1) / 2, jt, r, n); s.moveTo(a1, y0); s.lineTo(a1, jt); for (const p of P) s.lineTo(p[0], p[1]); s.lineTo(a0, y0); s.lineTo(a1, y0); return s; }
// split an ExtrudeGeometry into its caps (optionally by the side they face: z > 0 / z < 0 in its own frame) and its side walls
function grSplit(g, byFace) { const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv, out = { caps: [], capsF: [], capsB: [], sides: [] };
  for (const gr of g.groups) { for (let s = gr.start; s < gr.start + gr.count; s += 3) { const tgt = gr.materialIndex === 1 ? out.sides : !byFace ? out.caps : nor.getZ(s) > 0 ? out.capsB : out.capsF; for (let k = 0; k < 3; k++) tgt.push(s + k); } }
  const mk = list => { if (!list.length) return null; const G = new THREE.BufferGeometry(), P = new Float32Array(list.length * 3), N = new Float32Array(list.length * 3), T = new Float32Array(list.length * 2);
    list.forEach((s, i) => { P.set([pos.getX(s), pos.getY(s), pos.getZ(s)], i * 3); N.set([nor.getX(s), nor.getY(s), nor.getZ(s)], i * 3); T.set([uv.getX(s), uv.getY(s)], i * 2); });
    G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.BufferAttribute(T, 2)); return G; };
  return { caps: mk(out.caps), capsF: mk(out.capsF), capsB: mk(out.capsB), sides: mk(out.sides) }; }
// a moulding strip along a 2-D path in a side's plane (x = a, y), lying on the plane at local z = d facing -d (the well side), w wide to the left of travel
function grStrip(pts, w, rep, mat, M, B) { const g = lbStripLike(pts, w, rep); (B || SB).add(g, mat, M); }
function lbStripLike(pts, w, rep) { const n = pts.length, pos = [], uv = [], idx = []; let L = 0;
  const N = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [-ty / l, tx / l]; });
  for (let i = 0; i < n; i++) { if (i) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); for (let k = 0; k < 2; k++) { pos.push(pts[i][0] + N[i][0] * w * k, pts[i][1] + N[i][1] * w * k, 0); uv.push(L / rep, k); } }
  for (let i = 0; i < n - 1; i++) { const a = i * 2, b = a + 2; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g; }
// a border strip along an arch path (right jamb, over the crown, to the left jamb), w wide outside it, in the plane z = 0 facing +z (face 1) or -z (face -1)
function grArchStrip(P, w, rep, face) { const g = lbStripLike(P, -w, rep), p = g.attributes.position, ix = g.index.array;
  const a = new THREE.Vector3().fromBufferAttribute(p, ix[0]), b = new THREE.Vector3().fromBufferAttribute(p, ix[1]), c = new THREE.Vector3().fromBufferAttribute(p, ix[2]), nz = b.sub(a).cross(c.sub(a)).z;
  if ((nz > 0) !== (face > 0)) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.index.needsUpdate = true; }
  g.computeVertexNormals(); return g; }
function grFlip(g) { const ix = g.index; if (ix) { const a = ix.array; for (let i = 0; i < a.length; i += 3) { const t = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t; } ix.needsUpdate = true; } else { const p = g.attributes.position.array, n = p.length / 9; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) { const t = p[i * 9 + 3 + c]; p[i * 9 + 3 + c] = p[i * 9 + 6 + c]; p[i * 9 + 6 + c] = t; } } g.computeVertexNormals(); return g; }
// box-projected metres (soft shapes)
function grUV(g) { const p = g.attributes.position, n = g.attributes.normal || (g.computeVertexNormals(), g.attributes.normal), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); if (ay >= ax && ay >= az) uv.setXY(i, p.getX(i), p.getZ(i)); else if (ax >= az) uv.setXY(i, p.getZ(i), p.getY(i)); else uv.setXY(i, p.getX(i), p.getY(i)); }
  g.userData.metric = true; return g; }
const grRB = (w, h, d, r, seg) => grUV(roundBoxG(w, h, d, r, seg || 3));
// ---------- the arcade fronts: one extruded slab per side, the arches cut out of its bottom edge (piers between), plus the corner pillars ----------
// outline in (a, y): along the top, down the right end, then each bay's arch and the piers between them, right to left
function grFrontShape(k) {
  const s = new THREE.Shape(), W = GR.W - GR.T / 2, top = GR.UY, P = [];
  if (k === 0) { const I = GR.iwan; P.push([-W, top], [-1.7, top], [-1.7, I.top], [1.7, I.top], [1.7, top], [W, top]); } else P.push([-W, top], [W, top]);
  const bays = GR.bays.slice().reverse();
  bays.forEach((b, i) => { const jt = k === 0 && b.c === 0 ? GR.iwan.jt : GR.JT, r = grHR(b.a0, b.a1);
    if (i === 0) P.push([b.a1, jt]); else P.push([b.a1, 0], [b.a1, jt]);
    for (const p of grHorse(b.c, jt, r, b.c === 0 ? 34 : 26).slice(1)) P.push(p);
    if (i < bays.length - 1) P.push([b.a0, 0]); });
  s.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) s.lineTo(P[i][0], P[i][1]); s.lineTo(P[0][0], P[0][1]); return s;
}
function grArcades() {
  const B = SB, M = MATS, T = GR.T, d0 = GR.W - T / 2;
  for (let k = 0; k < 4; k++) {
    const g = new THREE.ExtrudeGeometry(grFrontShape(k), { depth: T, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, d0); const sp = grSplit(g);
    B.add(sp.caps, M.grPier, grM(k)); B.add(sp.sides, M.grPier, grM(k));
    // a zellige border round each arch on the courtyard face, and a frieze band along the top of the arcade
    for (const b of GR.bays) { const jt = k === 0 && b.c === 0 ? GR.iwan.jt : GR.JT, r = grHR(b.a0, b.a1);
      // neighbouring arches' borders overlap above each pier: the middle bay's sits 1 cm proud of its neighbours',
      // or the two coplanar ribbons z-fight there (it went wild in the headset)
      B.add(grArchStrip(grHorse(b.c, jt, r + 0.01, 34), 0.11, 0.33, -1), M.grZB, grM(k).multiply(mtx(0, 0, d0 - (b.c === 0 ? 0.017 : 0.007)))); }
    if (k !== 0) { const g3 = new THREE.PlaneGeometry(2 * d0, 0.42), u3 = g3.attributes.uv; for (let i = 0; i < u3.count; i++) u3.setX(i, u3.getX(i) * 2 * d0 / 0.42); B.add(g3, M.grFrieze, grM(k).multiply(mtx(0, GR.UY - 0.24, d0 - 0.005, 0, PI, 0))); }
    else for (const s of [-1, 1]) { const L = d0 - 1.7, g3 = new THREE.PlaneGeometry(L, 0.42), u3 = g3.attributes.uv; for (let i = 0; i < u3.count; i++) u3.setX(i, u3.getX(i) * L / 0.42); B.add(g3, M.grFrieze, grM(k).multiply(mtx(s * (1.7 + L / 2), GR.UY - 0.24, d0 - 0.005, 0, PI, 0))); }
  }
  // the iwan's portal above the arch: a frieze and a zellige frame
  { const I = GR.iwan, d = d0 - 0.012, F = (a0, a1, y0, y1, mat, rep) => { const w = a1 - a0, h = y1 - y0, g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * w / rep); B.add(g, mat, mtx((a0 + a1) / 2, (y0 + y1) / 2, d, 0, PI, 0)); };
    F(-1.7, 1.7, I.top - 0.5, I.top - 0.02, M.grFrieze, 0.48); F(-1.7, 1.7, I.top - 0.62, I.top - 0.5, M.grZB, 0.2);
    for (const s of [-1, 1]) { const h = I.top - 0.64, g = new THREE.PlaneGeometry(0.12, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) { const x = u.getX(i), y = u.getY(i); u.setXY(i, y * h / 0.2, x); } B.add(g, M.grZB, mtx(s * 1.635, h / 2, d, 0, PI, 0)); } }
  // the corner pillars, ground and upper floor in one
  for (const [x, z] of [[GR.W, GR.W], [-GR.W, GR.W], [GR.W, -GR.W], [-GR.W, -GR.W]]) { grBox(x - T / 2, x + T / 2, 0, GR.UY, z - T / 2, z + T / 2, M.grPier); grBox(x - T / 2, x + T / 2, GR.UY, GR.UC, z - T / 2, z + T / 2, M.grPost); }
}
// ---------- the upper gallery: mashrabiya balustrade, slim posts with capitals, cedar beam and brackets, the carved frieze, the eave and its green tiles ----------
function grGalleries() {
  const B = SB, M = MATS, T = GR.T, d0 = GR.W - T / 2, UY = GR.UY;
  for (let k = 0; k < 4; k++) {
    const M0 = grM(k), runs = k === 0 ? [[-GR.W + T / 2, -1.7], [1.7, GR.W - T / 2]] : [[-GR.W + T / 2, GR.W - T / 2]];
    // the beam and the frieze over it (all four sides; the iwan's portal stands in front of the west side's middle)
    grLBox(k, -d0, d0, GR.UP, GR.UC, GR.W - 0.16, GR.W + 0.16, M.grCedar);
    { const g = new THREE.PlaneGeometry(2 * d0, GR.EV - GR.UC), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 2 * d0 / (GR.EV - GR.UC)); B.add(g, M.grFrieze, M0.clone().multiply(mtx(0, (GR.UC + GR.EV) / 2, GR.W - 0.16, 0, PI, 0))); }
    grLBox(k, -GR.IN - 0.04, GR.W - 0.14, GR.UC + 0.01, GR.RY - 0.003, GR.W - 0.14, GR.IN + 0.04, M.grRenderR);   // 3 mm under the roof plane: its top overlapped the iwan's masses' (v58)
    for (const [a0, a1] of runs) {
      // balustrade: mashrabiya panels between rails
      const L = a1 - a0, am = (a0 + a1) / 2, posts = [];
      for (const b of GR.bays) if (b.a0 >= a0 - 0.01 && b.a1 <= a1 + 0.01) posts.push(b);
      grLBox(k, a0, a1, UY, UY + 0.1, GR.W - 0.08, GR.W + 0.08, M.grCedar); grLBox(k, a0, a1, UY + 0.92, UY + 1.0, GR.W - 0.07, GR.W + 0.07, M.grCedar);
      { const g = new THREE.PlaneGeometry(L, 0.82), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) * L) / 0.36, u.getY(i) * 0.82 / 0.38); B.add(g, M.grMashr, M0.clone().multiply(mtx(am, UY + 0.51, GR.W))); }
    }
    // slim posts at the inner piers (a = +-1.4), carved capitals, cedar brackets under the beam
    for (const a of [-1.4, 1.4]) { if (k === 0) continue; const [px, pz] = grW(k, a, GR.W);
      B.add(latheG([[0, 0], [0.13, 0], [0.13, 0.08], [0.1, 0.12], [0.085, 0.2], [0.075, 1.6], [0.08, GR.UP - UY - 0.3], [0.12, GR.UP - UY - 0.22], [0.12, GR.UP - UY], [0, GR.UP - UY]], 20), M.grPost, mtx(px, UY, pz));
      for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.42, 0); sh.quadraticCurveTo(0.42, -0.08, 0.32, -0.1); sh.quadraticCurveTo(0.12, -0.12, 0.06, -0.24); sh.lineTo(0, -0.24); sh.lineTo(0, 0);
        const g = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -0.08); grUV(g); const [x, z] = grW(k, a + s * 0.07, GR.W);
        B.add(g, M.grCedar, mtx(x, GR.UP, z, 0, k * PI / 2 + (s > 0 ? 0 : PI), 0)); } }
    // the eave: cedar corbels, a painted soffit board, then a sloping roof of green glazed tiles (corrugated) up to the well parapet
    // the soffit and corbels run pinwheel-fashion (v58): each side's run covers the corner at its a < 0 end and stops where the
    // next side's starts. Both sides used to run 0.6 m past the corner, so the boards (and corbels) overlapped coplanar in all
    // four top corners and flickered in the headset
    { const aE = GR.W - 0.14, aS = GR.W - 0.66;
      for (let a = -aE + 0.04; a <= aS - 0.035 + 1e-6; a += 0.3) grLBox(k, a - 0.035, a + 0.035, GR.EV, GR.EV + 0.11, GR.W - 0.62, GR.W - 0.14, M.grCedar);
      grLBox(k, -aE, aS, GR.EV + 0.11, GR.EV + 0.15, GR.W - 0.66, GR.W - 0.14, M.grCedarD); }
    { const L = 2 * (d0 + 0.62), n = Math.round(L / 0.19) * 6, pos = [], uv = [], idx = [], y0 = GR.EV + 0.15, y1 = GR.RY - 0.05, z0 = GR.W - 0.68, z1 = GR.W + 0.3;
      for (let i = 0; i <= n; i++) { const a = -L / 2 + i / n * L, w = Math.abs(Math.sin(i / 6 * PI)) * 0.045; for (const [t, zz] of [[0, z0], [1, z1]]) { pos.push(a, lerp(y0, y1, t) + w, zz); uv.push(a / 0.5, zz / 0.5); } }
      for (let i = 0; i < n; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); B.add(g, M.grGlaze, M0);
      // the round tile ends along the front, and the ridge
      const ge = new THREE.PlaneGeometry(L, 0.05); B.add(ge, M.grGlaze, M0.clone().multiply(mtx(0, y0 + 0.02, z0 - 0.002, 0, PI, 0))); }
    // the well parapet on the roof
    grLBox(k, -GR.W - 0.55, GR.W + 0.3, GR.RY - 0.06, GR.RY + 0.5, GR.W + 0.3, GR.W + 0.55, M.grRender);
  }
}
// ---------- the walls behind the arcades and galleries, the ceilings (cedar coffers), doors and windows ----------
function grCoffers(k, a0, a1, d0, d1, y, nA, nD, B) { const M = MATS, wa = (a1 - a0) / nA, wd = (d1 - d0) / nD;
  for (let i = 0; i < nA; i++) for (let j = 0; j < nD; j++) { const g = new THREE.PlaneGeometry(wa - 0.06, wd - 0.06); g.rotateX(PI / 2); B.add(g, M.grCeil, grM(k).multiply(mtx(a0 + (i + 0.5) * wa, y - 0.001, d0 + (j + 0.5) * wd))); }
  // the last bar at a run's corner end (a1 = the arcade line) lies on the next side's first crossing bar, coplanar: leave it out (v58)
  for (let i = 0; i <= nA; i++) { if (i === nA && Math.abs(a1 - (GR.W + GR.T / 2)) < 1e-3) continue; grLBox(k, a0 + i * wa - 0.04, a0 + i * wa + 0.04, y - 0.1, y, d0, d1, M.grCedar, B); }
  for (let j = 0; j <= nD; j++) grLBox(k, a0, a1, y - 0.11, y - 0.01, d0 + j * wd - 0.04, d0 + j * wd + 0.04, M.grCedar, B); }
// a closed door (the carved cedar doors in Ollie's cut-out) on a wall in a side's frame, with a dark recess behind it
function grClosedDoor(k, a, y0, sz, d, B) { const M = MATS; B.add(new THREE.PlaneGeometry(sz, sz), M.grDoor, grM(k).multiply(mtx(a, y0 + sz / 2 - 0.01, d - 0.03, 0, PI, 0))); }
// a mashrabiya window: dark recess, the screen, a cedar frame; glow = a warm backing that lights up at night (the salon behind)
function grWindow(k, a, y0, w, h, d, glow, B) { const M = MATS; grLPlane(k, a - w / 2, a + w / 2, y0, y0 + h, d - 0.005, -1, glow ? M.grWinGlow : M.grDark, B);
  const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w / 0.36, u.getY(i) * h / 0.38); B.add(g, M.grMashr, grM(k).multiply(mtx(a, y0 + h / 2, d - 0.05, 0, PI, 0)));
  for (const s of [-1, 1]) { grLBox(k, a + s * (w / 2 + 0.03) - 0.04, a + s * (w / 2 + 0.03) + 0.04, y0 - 0.06, y0 + h + 0.06, d - 0.09, d, M.grCedar, B); grLBox(k, a - w / 2 - 0.066, a + w / 2 + 0.066, s < 0 ? y0 - 0.1 : y0 + h, s < 0 ? y0 : y0 + h + 0.1, d - 0.095, d, M.grCedar, B); } }   // head and sill 5 mm proud, 4 mm short: they overlapped the jambs coplanar at every corner (v58)
// the galleries, the iwan and the salon are under cover: their sky light is cut to what comes in sideways (site-map cover:
// the ambient falls off from the arcade line into the arcades, everything below the eave beam counts as under the roof)
function grCovers() { const E = 7.4, W = GR.W, Y = () => GR.UP;
  cover(-E, -E, -W, E, Y, 1.3); cover(W, -E, E, E, Y, 1.3); cover(-E, -E, E, -W, Y, 1.3); cover(-E, W, E, E, Y, 1.3);
  const S = GR.salon; cover(-S.x - 0.1, S.z1 - 0.1, S.x + 0.1, S.z0 + 0.1, () => S.h - 0.05, 0.6); }
function grWalls() {
  const B = SB, M = MATS, IN = GR.IN, T = GR.T, d1 = GR.W + T / 2, I = GR.iwan;
  for (let k = 0; k < 4; k++) {
    // ground floor back wall (the east side's is the salon wall: see grSalonWall); the west side's is broken by the iwan
    if (k === 1 || k === 3) { grLPlane(k, -IN, IN, 0, GR.FY, IN, -1, M.grWallA); grClosedDoor(k, 0, 0, 2.6, IN, B); for (const s of [-1, 1]) grWindow(k, s * 2.5, 1.45, 0.82, 1.25, IN, false, B); }
    if (k === 0) { for (const s of [-1, 1]) { const a0 = s < 0 ? -IN : I.a + T, a1 = s < 0 ? -I.a - T : IN; grLPlane(k, a0, a1, 0, GR.FY, IN, -1, M.grWallA); grWindow(k, s * 3.4, 1.45, 0.82, 1.25, IN, false, B); }
      // the iwan's cheeks seen from the arcade (outer faces) and the gallery stubs' end walls
      for (const s of [-1, 1]) { const a = s * (I.a + T); grLPlaneX(k, a, d1, IN, 0, GR.FY, s, M.grWallA, B); grLPlaneX(k, a, d1, IN, GR.UY, GR.UC, s, M.grWallU, B); } }
    // ceilings of the arcade (cedar coffers) and the gallery floor above; the side owns the corner at its a < 0 end
    const runs = k === 0 ? [[-IN, -I.a - T], [I.a + T, d1]] : [[-IN, d1]];
    for (const [a0, a1] of runs) { const n = Math.max(1, Math.round((a1 - a0) / 0.8)); grCoffers(k, a0, a1, d1, IN, GR.FY, n, 2, B);
      // 1.5 mm above the arcade slab's top (they overlapped coplanar along the gallery's edge), and short of the corner the next side's floor covers (v58)
      grLFlat(k, a0, Math.abs(a1 - d1) < 1e-3 ? d1 - 0.02 : a1, d1 - 0.02, IN, GR.UY + 0.0015, 1, M.grFloor);
      grLBox(k, a0, a1, GR.FY, GR.UY - 0.002, d1 + 0.02, IN - 0.02, M.grCedarD); }
    // upper gallery: back wall, ceiling
    const uruns = k === 0 ? [[-IN, -I.a - T], [I.a + T, IN]] : [[-IN, IN]];
    for (const [a0, a1] of uruns) grLPlane(k, a0, a1, GR.UY, GR.UC, IN, -1, M.grWallU);
    for (const [a0, a1] of runs) { const n = Math.max(1, Math.round((a1 - a0) / 1.1)); grCoffers(k, a0, a1, d1, IN, GR.UC, n, 1, B); }
    if (k !== 0) { grClosedDoor(k, 0, GR.UY, 2.25, IN, B); for (const s of [-1, 1]) grWindow(k, s * 2.5, GR.UY + 0.95, 0.7, 1.05, IN, k === 2, B); }
    else for (const s of [-1, 1]) grWindow(k, s * 3.4, GR.UY + 0.95, 0.7, 1.05, IN, false, B);
  }
  // the courtyard floor, the iwan's floor, the threshold into the salon
  grFlat(-IN, IN, -IN, IN, 0, 1, M.grFloor);
}
// a vertical plane at a fixed a (perpendicular to the side) spanning d0..d1, facing +a (f = 1) or -a
function grLPlaneX(k, a, d0, d1, y0, y1, f, mat, B) { const g = new THREE.PlaneGeometry(d1 - d0, y1 - y0); g.userData.metric = true; (B || SB).add(g, mat, grM(k).multiply(mtx(a, (y0 + y1) / 2, (d0 + d1) / 2, 0, f > 0 ? PI / 2 : -PI / 2, 0)), { uvOff: [0, 0] }); }
// ---------- the iwan: a tall arched alcove on the west side, its cheeks, back wall and coffered cedar ceiling ----------
function grIwan() {
  const B = SB, M = MATS, I = GR.iwan, d1 = GR.W + GR.T / 2;
  grLPlaneX(0, -I.a, d1, I.d1, 0, I.h, 1, M.grWallI, B); grLPlaneX(0, I.a, d1, I.d1, 0, I.h, -1, M.grWallI, B); grLPlane(0, -I.a, I.a, 0, I.h, I.d1, -1, M.grWallI);
  grLFlat(0, -I.a, I.a, d1 - 0.02, I.d1, 0.0005, 1, M.grFloor);
  // the ceiling: four painted panels in a cedar frame, a band of carved muqarnas below
  { const y = I.h, a0 = -I.a, a1 = I.a, dd0 = d1, dd1 = I.d1; grCoffers(0, a0, a1, dd0, dd1, y, 2, 2, B);
    for (const [aa0, aa1, ddd0, ddd1, rot] of [[a0, a1, dd1 - 0.01, dd1 - 0.01, PI], [a0, a1, dd0 + 0.31, dd0 + 0.31, 0]]) { const L = aa1 - aa0, g = new THREE.PlaneGeometry(L, 0.3), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * L / 0.42); B.add(g, M.grCap, grM(0).multiply(mtx(0, y - 0.26, ddd0, 0, rot, 0))); }
    for (const s of [-1, 1]) { const L = dd1 - dd0, g = new THREE.PlaneGeometry(L, 0.3), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * L / 0.42); B.add(g, M.grCap, mtx(s * (I.a - 0.01), y - 0.26, (dd0 + dd1) / 2, 0, s > 0 ? -PI / 2 : PI / 2, 0)); } }
  // the back wall: a blind horseshoe arch outlined in zellige over the banquette, carved plaster in it
  { const P = grHorse(0, 2.9, 0.92, 30); B.add(grArchStrip(P, 0.1, 0.33, -1), M.grZB, mtx(0, 0, I.d1 - 0.006));
    const sh = new THREE.Shape(); sh.moveTo(P[0][0], 1.36); for (const p of P) sh.lineTo(p[0], p[1]); sh.lineTo(P[P.length - 1][0], 1.36); sh.lineTo(P[0][0], 1.36);
    const g2 = new THREE.ShapeGeometry(sh, 1); g2.userData.metric = true; if (g2.attributes.normal.getZ(0) > 0) grFlip(g2); B.add(g2, M.grGebs, mtx(0, 0, I.d1 - 0.004), { uvOff: [0, 0] }); }
}
// ---------- the salon wall (the east side's back wall): extruded with the door's arch and two windows, one face to the arcade, one to the salon ----------
function grSalonWall() {
  const B = SB, M = MATS, IN = GR.IN, S = GR.salon, Dw = GR.door, k = 2;
  const s = new THREE.Shape(); s.moveTo(-IN, -0.02); s.lineTo(IN, -0.02); s.lineTo(IN, S.h); s.lineTo(-IN, S.h); s.lineTo(-IN, -0.02);
  s.holes.push(grHorseShape(-Dw.w / 2, Dw.w / 2, -0.01, Dw.jt, 30));
  for (const a of [-2.5, 2.5]) { const h = new THREE.Path(); h.moveTo(a - 0.41, 1.45); h.lineTo(a + 0.41, 1.45); h.lineTo(a + 0.41, 2.7); h.lineTo(a - 0.41, 2.7); h.lineTo(a - 0.41, 1.45); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: S.z0 * -1 - IN - 0.01, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, IN + 0.01); const sp = grSplit(g, true);
  B.add(sp.capsF, M.grWallA, grM(k)); B.add(sp.capsB, M.grWallS, grM(k)); B.add(sp.sides, M.grGebs, grM(k));
  // the door's frame: zellige round the arch on both faces
  for (const [dd, f] of [[IN + 0.005, -1], [-S.z0 + 0.005, 1]]) B.add(grArchStrip(grHorse(0, Dw.jt, grHR(-Dw.w / 2, Dw.w / 2) + 0.01, 30), 0.12, 0.33, f), M.grZB, grM(k).multiply(mtx(0, 0, dd)));
  // the window screens (seen from both sides)
  for (const a of [-2.5, 2.5]) { const gw = new THREE.PlaneGeometry(0.82, 1.25), u = gw.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 0.82 / 0.36, u.getY(i) * 1.25 / 0.38); B.add(gw, M.grMashr, grM(k).multiply(mtx(a, 2.075, IN + 0.25)));
    for (const sgn of [-1, 1]) grLBox(k, a + sgn * 0.45 - 0.04, a + sgn * 0.45 + 0.04, 1.39, 2.76, IN - 0.06, IN + 0.02, M.grCedar); grLBox(k, a - 0.49, a + 0.49, 1.36, 1.45, IN - 0.08, IN + 0.02, M.grCedar); grLBox(k, a - 0.49, a + 0.49, 2.7, 2.79, IN - 0.06, IN + 0.02, M.grCedar); }
}
// ---------- the fountain: a low octagonal basin clad in zellige with a marble rim, the mosaic floor under the water, a pedestal and bowl, the water ----------
function grFountain() {
  const B = SB, M = MATS, R = 1.22, H = 0.4, n = 8;
  // octagonal wall: outer zellige, inner plain green tiles, marble coping
  const ring = (r0, r1, y0, y1, mat, inner) => { for (let i = 0; i < n; i++) { const a0 = (i + 0.5) / n * TAU, a1 = (i + 1.5) / n * TAU, rr = (inner ? r0 : r1) / Math.cos(PI / n), x0 = Math.cos(a0) * rr, z0 = Math.sin(a0) * rr, x1 = Math.cos(a1) * rr, z1 = Math.sin(a1) * rr, L = Math.hypot(x1 - x0, z1 - z0), am = (a0 + a1) / 2;
    const g = new THREE.PlaneGeometry(L, y1 - y0), u = g.attributes.uv, p = g.attributes.position; for (let j = 0; j < u.count; j++) u.setXY(j, (p.getX(j) + i * L) , p.getY(j) + (y0 + y1) / 2); g.userData.metric = true;
    B.add(g, mat, mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, -am + (inner ? -PI / 2 : PI / 2), 0), { uvOff: [0, 0] }); } };
  ring(R - 0.16, R, 0, H - 0.06, M.grZel, false); ring(R - 0.16, R, 0.05, H - 0.06, M.grZPl, true);
  // coping: an octagonal ring of marble
  { const s = new THREE.Shape(), h = new THREE.Path(); for (let i = 0; i <= n; i++) { const a = (i + 0.5) / n * TAU, ro = (R + 0.05) / Math.cos(PI / n), ri = (R - 0.2) / Math.cos(PI / n); if (i === 0) { s.moveTo(Math.cos(a) * ro, Math.sin(a) * ro); h.moveTo(Math.cos(a) * ri, Math.sin(a) * ri); } else { s.lineTo(Math.cos(a) * ro, Math.sin(a) * ro); h.lineTo(Math.cos(a) * ri, Math.sin(a) * ri); } }
    s.holes.push(h); const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 1 }); g.rotateX(-PI / 2); grUV(g); B.add(g, M.grMarb, mtx(0, H - 0.07, 0)); }
  // the octagon's walls are planes round a circle: re-fit to the octagon's flats (the planes above sit at the flats' midpoints)
  // the mosaic floor of the basin
  B.add(new THREE.CircleGeometry((R - 0.15) / Math.cos(PI / n), n, PI / n).rotateX(-PI / 2), M.grZPl, mtx(0, 0.045, 0)); if (M.grBasin) B.add(new THREE.CircleGeometry(R - 0.17, 48).rotateX(-PI / 2), M.grBasin, mtx(0, 0.05, 0));
  // pedestal (zellige drum) and a marble bowl with a brass spout
  B.add(cylG(0.2, 0.24, 0.5, 20), M.grZel, mtx(0, 0.25, 0)); B.add(latheG([[0, 0], [0.12, 0], [0.16, 0.04], [0.42, 0.12], [0.46, 0.17], [0.44, 0.19], [0.38, 0.14], [0.1, 0.1], [0, 0.1]], 32), M.grMarb, mtx(0, 0.5, 0));
  B.add(latheG([[0, 0], [0.045, 0], [0.05, 0.03], [0.03, 0.06], [0.035, 0.1], [0.018, 0.13], [0.012, 0.16], [0, 0.17]], 14), M.grBrassP, mtx(0, 0.58, 0));
  aoBlob(0, 0, R + 0.25, R + 0.25, 0.35); colCirc(0, 0, R + 0.15, 'fountain');
  GR.fount = { R, H, wy: H - 0.11, by: 0.67 };
}
// ---------- the outer mass: the rooms round the courtyard (closed, out of scope), so the sun only comes in from above; their tops are the roof ----------
function grMass() {
  const M = MATS, IN = GR.IN, O = 0.02, RY = GR.RY, X = GR.OX, Z0 = GR.OZ0, Z1 = GR.OZ1, I = GR.iwan, S = GR.salon, m = M.grRenderR;
  const bx = (x0, x1, y0, y1, z0, z1) => grBox(x0, x1, y0, y1, z0, z1, m);
  // west range, round the iwan
  bx(-X, -I.a - GR.T - O, -0.3, RY, IN + O, Z1); bx(I.a + GR.T + O, X, -0.3, RY, IN + O, Z1); bx(-I.a - GR.T - O, I.a + GR.T + O, -0.3, RY, I.d1 + O, Z1);
  bx(-I.a - O, I.a + O, I.h + O, RY, GR.W + GR.T / 2 + O, I.d1 + O);
  for (const s of [-1, 1]) { bx(Math.min(s * (I.a + O), s * (I.a + GR.T - O)), Math.max(s * (I.a + O), s * (I.a + GR.T - O)), -0.3, RY, GR.W + GR.T / 2 + O, I.d1 + O);
    bx(Math.min(s * (I.a + GR.T - O), s * (I.a + GR.T + O)), Math.max(s * (I.a + GR.T - O), s * (I.a + GR.T + O)), -0.3, RY, IN + O, I.d1 + O); }
  // south and north ranges
  bx(IN + O, X, -0.3, RY, Z0, IN + O); bx(-X, -IN - O, -0.3, RY, Z0, IN + O);
  // east range either side of the salon, and over it
  for (const s of [-1, 1]) bx(Math.min(s * (S.x + O), s * (IN + O)), Math.max(s * (S.x + O), s * (IN + O)), -0.3, RY, Z0, S.z0 - O * 0);
  bx(-IN - O + 0.01, IN + O - 0.01, S.h + O, RY - 0.003, Z0 + 0.01, -IN - O);   // tucked 1 cm / 3 mm inside the side boxes: their outer faces and tops were coplanar (v58)
  // the salon wing pushing into the garden: side walls and its lower roof; the arcade's upper storey back walls sit over the salon's (z -5.3)
  for (const s of [-1, 1]) bx(Math.min(s * (S.x + O), s * S.wx), Math.max(s * (S.x + O), s * S.wx), -0.3, 7.2, S.wz, Z0);
  bx(-S.wx + 0.01, S.wx - 0.01, S.h + O, 7.2, S.wz + 0.01, Z0);   // inside the wing's side walls (their outer faces were coplanar, v58)
}
// ---------- the roof: parapets (crenellated on the south and east, where the terrace looks out), the terrace floor ----------
function grRoof() {
  const B = SB, M = MATS, RY = GR.RY, X = GR.OX, Z0 = GR.OZ0, Z1 = GR.OZ1, S = GR.salon;
  const par = (x0, x1, z0, z1, h, cren) => { grBox(x0, x1, RY, RY + h, z0, z1, M.grRenderR);
    if (cren) { const L = Math.max(x1 - x0, z1 - z0), alongX = x1 - x0 > z1 - z0, n = Math.floor(L / 0.8);
      for (let i = 0; i < n; i++) { const c = -L / 2 + (i + 0.5) * L / n, w = 0.4; if (alongX) { const xc = (x0 + x1) / 2 + c; grBox(xc - w / 2, xc + w / 2, RY + h, RY + h + 0.28, z0, z1, M.grRenderR); grBox(xc - w * 0.3, xc + w * 0.3, RY + h + 0.28, RY + h + 0.4, z0 + 0.04, z1 - 0.04, M.grRenderR); }
        else { const zc = (z0 + z1) / 2 + c; grBox(x0, x1, RY + h, RY + h + 0.28, zc - w / 2, zc + w / 2, M.grRenderR); grBox(x0 + 0.04, x1 - 0.04, RY + h + 0.28, RY + h + 0.4, zc - w * 0.3, zc + w * 0.3, M.grRenderR); } } } };
  par(X - 0.35, X, Z0, Z1, 0.64, true); par(-X, -X + 0.35, Z0, Z1, 0.95, false); par(-X, X, Z1 - 0.35, Z1, 0.95, false);
  par(S.wx, X - 0.35, Z0, Z0 + 0.35, 0.64, true); par(-S.wx, S.wx, Z0, Z0 + 0.35, 0.95, false); par(-X + 0.35, -S.wx, Z0, Z0 + 0.35, 0.95, false);
  // the salon wing's roof parapet (lower)
  for (const s of [-1, 1]) grBox(Math.min(s * S.wx, s * (S.wx - 0.3)), Math.max(s * S.wx, s * (S.wx - 0.3)), 7.2, 7.75, S.wz, Z0, M.grRenderR);
  grBox(-S.wx, S.wx, 7.2, 7.75, S.wz, S.wz + 0.3, M.grRenderR);
  // the terrace: terracotta tiles over the south range's roof
  grFlat(GR.W + 0.56, X - 0.35, Z0 + 0.35, 2.4, RY + 0.012, 1, M.grTerra);
}
