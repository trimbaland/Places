// ===================== 121 MADRID ROOFTOP: terrace, furniture, plants =====================
// Budget: hero is the view sofa and the palace on the horizon. One see-through (the glass rail).
// Two point lights, both declared in plights and created by the engine from kitLamp.
// Builders take material OBJECTS (MATS.*). A string crashes the boot.
// Terrace y = 0. -Z looks WSW toward the palace. The city (122) rises above the parapet.
const MD = {
  BEAR: 248,
  TER: { x0: -9.2, x1: 9.2, z0: -7.15, z1: 5.35 },
  sofa: [3.15, -3.05],
  table: [-3.35, -1.05],
  corner: [-6.15, -4.35],
  daybed: [6.15, 0.85],
  housing: { x0: -1.55, x1: 1.75, z0: 3.45, z1: 5.35 },
  ST: -11,
  uNight: { value: 0 },
  uFlood: { value: 0 },
  uGold: { value: 0 },
  bandMat: null,
  ready: false
};

function mdTexLoad() {
  const F = v => () => v;
  MD.tex = { ok: false, n: 0 };
  if (typeof MD_TEXP === 'undefined') return null;
  const p1 = phLoad(MD_TEXP, {
    floor: ['mdFloorT', { k: 0.28, rough: F(0.94) }],
    leather: ['mdLeatherT', { k: 0.35, rough: F(0.62) }],
    cushion: ['mdCushionT', { k: 0.22, rough: F(0.9) }],
    table: ['mdTableT', { k: 0.3, rough: F(0.55) }],
    rug: ['mdRugT', { k: 0.08, rough: F(0.96) }],
    bronze: ['mdBronzeT', { k: 0.4, rough: F(0.4) }],
    foliage: ['mdFoliageT', { k: 0.3, rough: F(0.8) }],
    terracotta: ['mdTerrT', { k: 0.35, rough: F(0.8) }],
    railMetal: ['mdRailMT', { k: 0.3, rough: F(0.35) }],
    asphalt: ['mdAsphaltT', { k: 0.35, rough: F(0.96) }],
    ochre: ['mdOchreT', { k: 0.32, rough: F(0.9) }],
    limestone: ['mdLimeT', { k: 0.28, rough: F(0.88) }],
    palace: ['mdPalaceT', { k: 0.26, rough: F(0.86) }],
    terracottaRoof: ['mdRoofT', { k: 0.4, rough: F(0.92) }],
    brick: ['mdBrickT', { k: 0.32, rough: F(0.9) }],
    stucco: ['mdStuccoT', { k: 0.28, rough: F(0.9) }],
    darkStone: ['mdDarkT', { k: 0.22, rough: F(0.55) }],
    bronzeGlass: ['mdGlassT', { k: 0.2, rough: F(0.3) }],
    facadeClose: ['mdCloseT', { k: 0.22, rough: F(0.86) }],
    linen: ['mdLinenT', { k: 0.2, rough: F(0.92) }],
    coping: ['mdCopT', { k: 0.2, rough: F(0.9) }],
    haze: ['mdHazeT', { k: 0.05, rough: F(1), keep: true }]
  }, MD.tex);
  // second round (16 Dec, Ollie's reference sheets): travertine, boucle, knit, jute, rattan, brass, clay, slate, and the keyed images
  return (async () => {
    await p1;
    MD.img = {}; MD.tex2 = { ok: false, n: 0 };
    if (typeof MD_TEXP2 === 'undefined') return;
    // a veil of the fabric's mean colour over the weave: the photos are high contrast (white nubs, dark gaps) and read as sponge close up
    const veil = (c, a) => (g, W, H) => { g.save(); g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, W, H); g.restore(); };
    await phLoad(MD_TEXP2, {
      travP: ['mdTravPT', { k: 0.25, gain: 1.35, rough: F(0.8) }], travT: ['mdTravTT', { k: 0.3, gain: 1.25, rough: F(0.5) }], boucle: ['mdBoucleT', { k: 0.06, gain: 1.15, draw: veil('#d9cdb8', 0.6), rough: F(0.95) }],
      knit: ['mdKnitT', { k: 0.15, gain: 1.1, draw: veil('#e6dac4', 0.3), rough: F(0.97) }], jute: ['mdJuteT', { k: 0.12, gain: 1.1, rough: F(0.97) }], canvasL: ['mdCanvasT', { k: 0.05, gain: 1.3, draw: veil('#e4d8c2', 0.55), rough: F(0.95) }],
      rattan: ['mdRattanT', { k: 0.35, rough: F(0.6) }], brassB: ['mdBrassBT', { k: 0.3, rough: F(0.4) }], terraP: ['mdTerraPT', { k: 0.35, rough: F(0.8) }],
      limeA: ['mdLimeAT', { k: 0.3, rough: F(0.88) }], slate: ['mdSlateT', { k: 0.4, rough: F(0.6) }]
    }, MD.tex2);
    for (const k of ['planeA', 'planeB', 'cypressP', 'oliveP', 'palace']) { const im = await kitImg(MD_TEXP2[k]); if (im) MD.img[k] = kitImgTex(im, false); await yieldFrame(); }
    for (const k of ['palaceN', 'palaceW']) { const im = await kitImg(MD_TEXP2[k]); if (im) { const t = new THREE.Texture(im); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = k === 'palaceN'; t.minFilter = k === 'palaceN' ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; MD.img[k] = t; } }
    // third round (16 Dec, Grok's images): brushed brass, chunky knit, limestone ashlar, garden cut-outs, the Almudena
    if (typeof MD_TEXP3 !== 'undefined') {
      MD.tex3 = { ok: false, n: 0 };
      await phLoad(MD_TEXP3, {
        brassG: ['mdBrassGT', { k: 0.1, rough: F(0.35) }], knitG: ['mdKnitGT', { k: 0.2, rough: F(0.97) }], limeB: ['mdLimeBT', { k: 0.22, rough: F(0.88) }]
      }, MD.tex3);
      for (const k of ['box', 'lav', 'gera', 'rosem', 'olive2', 'cath']) { const im = await kitImg(MD_TEXP3[k]); if (im) MD.img[k] = kitImgTex(im, false); await yieldFrame(); }
      for (const k of ['cathN', 'cathW']) { const im = await kitImg(MD_TEXP3[k]); if (im) { const t = new THREE.Texture(im); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = k === 'cathN'; t.minFilter = k === 'cathN' ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; MD.img[k] = t; } }
    }
  })();
}

function mdMats() {
  const plain = { noWet: true, key: 'mdplain' };
  // One program for every façade ('mdwin2'); each material carries its own window grid and how lit it gets.
  // uMdW = (columns of windows per repeat, rows, share lit at night, floodlight on the stone).
  const WIN = (cols, rows, lit, flood) => ({
    noWet: true, key: 'mdwin2',
    fragPars: 'uniform float uMdNight; uniform float uMdFlood; uniform vec4 uMdW;\n',
    extraUniforms: { uMdNight: MD.uNight, uMdFlood: MD.uFlood, uMdW: { value: new THREE.Vector4(cols, rows, lit, flood) } },
    afterEmissive: 'if (uMdNight + uMdFlood > 0.002) { float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)); diffuseColor.rgb *= mix(1.0, 0.6, uMdNight * (1.0 - clamp(uMdW.w * 2.0, 0.0, 1.0))); float wn = smoothstep(0.07, 0.025, lum); vec2 cell = floor(vUv * uMdW.xy); float h1 = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453); float h2 = fract(h1 * 91.7 + 0.37); float on = step(h1, uMdW.z); vec3 tint = mix(vec3(1.0, 0.5, 0.18), vec3(1.0, 0.8, 0.5), h2); totalEmissiveRadiance += tint * wn * on * uMdNight * (0.55 + 1.1 * h2); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.6, 0.3) * (1.0 - wn) * uMdFlood * uMdW.w; }'
  });
  const TM = (n, t, tile, x, fb, opt) => kitTM(n, t, Object.assign({ tile: tile }, x || {}), opt || plain, fb);
  // The floor photo is about two pavers across, so one repeat is ~1.2 m and a paver is ~0.6 m. Normal strength stays low.
  const N = (a, b) => (TEX[a] ? a : b);
  TM('mdFloor', N('mdTravPT', 'mdFloorT'), TEX.mdTravPT ? 1.6 : 1.2, { color: 0xfff2e4, roughness: 0.86, envMapIntensity: 0.08, normalScale: new THREE.Vector2(0.1, 0.1) }, 0xf3ead8, plain);
  TM('mdLeather', 'mdLeatherT', 0.42, { color: 0xffc8a4, roughness: 0.58, envMapIntensity: 0.2 }, 0x8d5a3c, plain);
  TM('mdCushion', N('mdBoucleT', 'mdCushionT'), TEX.mdBoucleT ? 0.17 : 0.55, { color: 0xeee4d2, roughness: 0.92, envMapIntensity: 0.08, normalScale: new THREE.Vector2(0.12, 0.12) }, 0xf7f1e6, plain);
  TM('mdLinen', 'mdLinenT', 0.48, { color: 0xe6dccb, roughness: 0.92, normalScale: new THREE.Vector2(0.1, 0.1) }, 0xf4efe6, plain);
  TM('mdTable', N('mdTravTT', 'mdTableT'), 0.8, { color: 0xfff0dc, roughness: 0.62, metalness: 0.04, envMapIntensity: 0.16, normalScale: new THREE.Vector2(0.18, 0.18) }, 0xc4a574, plain);
  TM('mdRug', N('mdJuteT', 'mdRugT'), TEX.mdJuteT ? 0.9 : 1.5, { color: 0xf6efe4, roughness: 0.97, normalScale: new THREE.Vector2(0.04, 0.04) }, 0xd8d0c0, plain);
  TM('mdPot', N('mdTerraPT', 'mdTerrT'), 0.5, { color: 0xfff0e4, envMapIntensity: 0.1 }, 0xc46a45, plain);
  TM('mdBronze', N('mdBrassGT', N('mdBrassBT', 'mdBronzeT')), 0.4, { metalness: 0.82, roughness: 0.38, envMapIntensity: 0.4 }, 0x8a6a3a, plain);
  TM('mdStreet', 'mdAsphaltT', 4.5, { color: 0xffffff, roughness: 0.96, normalScale: new THREE.Vector2(0.12, 0.12) }, 0x3a3836, plain);
  // Façade photos are a few storeys each. Tile is metres per repeat, so a 9 m tile is a couple of floors, not a skyscraper on the stair cupboard.
  TM('mdOchre', 'mdOchreT', 8.6, { color: 0xfff4e6, roughness: 0.9, normalScale: new THREE.Vector2(0.12, 0.12) }, 0xe6c48a, WIN(4, 3, 0.4, 0));
  TM('mdLime', 'mdLimeT', 8.8, { color: 0xfff7f0, roughness: 0.88, normalScale: new THREE.Vector2(0.1, 0.1) }, 0xe7dcc8, WIN(4, 3, 0.38, 0.06));
  TM('mdPalaceF', 'mdPalaceT', 9.2, { color: 0xfff8f2, roughness: 0.86, normalScale: new THREE.Vector2(0.1, 0.1) }, 0xf0e6d4, WIN(4, 2, 0.3, 0.12));
  // the grand buildings: arched windows 4 m apart, floodlit stone, only a few offices still lit
  TM('mdPalaceG', N('mdLimeAT', 'mdPalaceT'), TEX.mdLimeAT ? 5.5 : 16, { color: 0xfff4e6, roughness: 0.86, normalScale: new THREE.Vector2(0.08, 0.08) }, 0xf0e6d4, WIN(1, 1, 0, 0.14));
  TM('mdRoof', 'mdRoofT', 1.6, { color: 0xffe4d2, roughness: 0.92, normalScale: new THREE.Vector2(0.2, 0.2) }, 0xb85a32, plain);
  TM('mdBrick', 'mdBrickT', 8.2, { color: 0xffefe6, roughness: 0.9, normalScale: new THREE.Vector2(0.12, 0.12) }, 0xa05040, WIN(4, 4, 0.42, 0));
  TM('mdStucco', 'mdStuccoT', 8.4, { color: 0xfff6ec, roughness: 0.9, normalScale: new THREE.Vector2(0.1, 0.1) }, 0xf0ddc4, WIN(4, 3, 0.4, 0));
  TM('mdDark', 'mdDarkT', 9.5, { color: 0xd8dce2, roughness: 0.5, normalScale: new THREE.Vector2(0.08, 0.08) }, 0x3a4048, WIN(4, 3, 0.55, 0));
  TM('mdClose', 'mdCloseT', 6.4, { color: 0xfff6ee, roughness: 0.88, normalScale: new THREE.Vector2(0.08, 0.08) }, 0xe6d8c8, WIN(2, 2, 0.4, 0));
  // Elevation cards (the Palacio Real, the Almudena): a keyed photo elevation on one card, its relief baked into a normal map, a mask of window ids for
  // the night, an uplight from the base (floodlights), a golden-hour wash. o.h = the card's height in metres, o.foot = where the ground line sits (0..1 of
  // the card), o.pulse = how the uplight varies along the front (the palace's pilasters).
  const elev = (name, key, tex, nrm, win, o) => {
    const m = new THREE.MeshStandardMaterial({ map: tex, normalMap: nrm || null, normalScale: new THREE.Vector2(0.8, 0.8), alphaTest: 0.5, roughness: 0.9, metalness: 0, envMapIntensity: 0.1, color: 0xfff2e2 });
    m.name = name; m.userData.tile = o.w; m.userData.cast = false; m.dithering = true;
    patchStd(m, { noWet: true, key: key, a2c: true,
      fragPars: 'uniform float uMdNight; uniform float uMdFlood; uniform float uMdGold; uniform sampler2D uMdWin;\n',
      extraUniforms: { uMdNight: MD.uNight, uMdFlood: MD.uFlood, uMdGold: MD.uGold, uMdWin: { value: win } },
      afterEmissive: '{ float wid = texture2D(uMdWin, vUv).r; float hm = max(0.0, vUv.y - ' + o.foot + ') * ' + o.h + '; diffuseColor.rgb *= mix(1.0, 0.5, uMdNight); float on = step(0.02, wid) * step(fract(wid * 13.7), 0.4); vec3 wt = mix(vec3(1.0, 0.45, 0.14), vec3(1.0, 0.68, 0.36), fract(wid * 31.3)); totalEmissiveRadiance += wt * on * uMdNight * (0.9 + 0.8 * fract(wid * 7.9)) * (0.8 - 0.4 * dot(diffuseColor.rgb, vec3(0.333))); float up = 0.1 + 0.9 * exp(-hm / 8.0); up *= ' + o.pulse + '; totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.8, 0.55) * up * uMdFlood * 1.0; totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.72, 0.42) * uMdGold * (0.3 + 0.7 * smoothstep(0.12, 0.7, vUv.y)) * 0.55; }' });
    return m;
  };
  if (MD.img && MD.img.palace) MATS.mdPalaceP = elev('mdPalaceP', 'mdpal', MD.img.palace, MD.img.palaceN, MD.img.palaceW, { w: 128, foot: '0.024', h: '42.7', pulse: '(0.78 + 0.22 * cos(vUv.x * 128.0 * 6.2832 / 4.6))' });
  // the Almudena: 96 m wide, 54 m tall; the ground line is 3.3 % up the card; its window mask is hand-placed (md_spec3 / the notes in CLAUDE.md)
  if (MD.img && MD.img.cath) MATS.mdCathP = elev('mdCathP', 'mdcat', MD.img.cath, MD.img.cathN, MD.img.cathW, { w: 96, foot: '0.033', h: '54.0', pulse: '1.0' });
  // cut-out trees (crossed cards, one soft normal up and towards the eye so the planes don't light as halves)
  if (MD.img) {
    const CN = { afterNormal: '{ vec3 tcF = cameraPosition - vWPos; tcF.y = 0.0; normal = normalize((viewMatrix * vec4(normalize(vec3(0.0, 0.8, 0.0) + normalize(tcF + vec3(1e-4, 0.0, 0.0))), 0.0)).xyz); }' };
    for (const [n, k] of [['mdPlaneA', 'planeA'], ['mdPlaneB', 'planeB'], ['mdCypressC', 'cypressP'], ['mdOliveC', 'oliveP'], ['mdBoxC', 'box'], ['mdLavC', 'lav'], ['mdGeraC', 'gera'], ['mdRosemC', 'rosem'], ['mdOlive2C', 'olive2']]) {
      const t = MD.img[k]; if (!t) continue;
      const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: col(0xffffff), emissiveIntensity: 0.3, alphaTest: 0.5, roughness: 0.9, metalness: 0, envMapIntensity: 0.06, side: THREE.DoubleSide, color: 0xe8e4d8 });
      m.name = n; m.dithering = true; m.userData.tile = 1; m.userData.cast = false;
      patchStd(m, Object.assign({ noWet: true, key: 'mdcoN', a2c: true }, CN)); MATS[n] = m;
    }
  }
  // far ground: flat colour, no photo reads (the budget: far scenery is cheap)
  stdMat('mdGravel', { color: 0xb09a74, roughness: 0.97, metalness: 0 , envMapIntensity: 0 }, plain);
  stdMat('mdGround', { color: 0x4c4845, roughness: 0.96, metalness: 0 , envMapIntensity: 0 }, plain);
  stdMat('mdLawn', { color: 0x4f6a36, roughness: 0.95, metalness: 0 , envMapIntensity: 0 }, plain);
  stdMat('mdLeaf', { color: 0x4a6535, roughness: 0.92, metalness: 0 , envMapIntensity: 0 }, plain);
  stdMat('mdLit', { color: 0xd9ccb2, roughness: 0.9, metalness: 0, emissive: col(0xffa860), emissiveIntensity: 0.0 }, plain);
  stdMat('mdDome', { color: 0x5d6a78, roughness: 0.5, metalness: 0.3, emissive: col(0xffa860), emissiveIntensity: 0.0 }, plain);
  stdMat('mdPlaster', { color: 0xd8cbb4, roughness: 0.94, metalness: 0 }, plain);
  if (TEX.mdLimeBT) TM('mdStone', 'mdLimeBT', 1.2, { color: 0xf4ead8, roughness: 0.88, normalScale: new THREE.Vector2(0.15, 0.15) }, 0xd4c8b2, plain);
  else stdMat('mdStone', { color: 0xd4c8b2, roughness: 0.9, metalness: 0 }, plain);
  stdMat('mdCream', { color: 0xdcd2c0, roughness: 0.88, metalness: 0 }, plain);
  stdMat('mdWood', { color: 0xc9a36b, roughness: 0.48, metalness: 0.04 }, plain);
  stdMat('mdDoor', { color: 0x4a3428, roughness: 0.6, metalness: 0.05 }, plain);
  stdMat('mdRail', { color: 0xe7f2f6, roughness: 0.04, metalness: 0.02, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false, envMapIntensity: 0.08 }, plain);
  stdMat('mdMetal', { color: 0x3c3832, roughness: 0.4, metalness: 0.75 }, plain);
  stdMat('mdBulb', { color: 0xfff3d2, roughness: 0.35, emissive: col(0xffb86a), emissiveIntensity: 0.15 }, plain);
  stdMat('mdCandle', { color: 0xf7f1e4, roughness: 0.7, emissive: col(0xffb060), emissiveIntensity: 0.08 }, plain);
  stdMat('mdFlame', { color: 0xffe2a8, roughness: 0.4, emissive: col(0xffa040), emissiveIntensity: 1.2 }, plain);
  stdMat('mdGlow', { color: 0x241c16, roughness: 0.4, metalness: 0.02, emissive: col(0xffc080), emissiveIntensity: 0.02 }, plain);
  stdMat('mdHead', { color: 0xfff6e0, roughness: 0.3, emissive: col(0xfff0c0), emissiveIntensity: 0.05 }, plain);
  stdMat('mdCar', { color: 0x2c2824, roughness: 0.5, metalness: 0.25 }, plain);
  stdMat('mdPerson', { color: 0x6a5348, roughness: 0.8 }, plain);
  stdMat('mdBird', { color: 0x1c1a22, roughness: 0.7 }, plain);
  stdMat('mdZinc', { color: 0x586270, roughness: 0.5, metalness: 0.3 }, plain);
  stdMat('mdLeaf2', { color: 0x6d8548, roughness: 0.92, metalness: 0 }, plain);
  stdMat('mdLav', { color: 0x8a70b4, roughness: 0.9, metalness: 0 }, plain);
  stdMat('mdLeaf3', { color: 0x3a5230, roughness: 0.92, metalness: 0 }, plain);
  stdMat('mdShutter', { color: 0x3f5a46, roughness: 0.7, metalness: 0.02 }, plain);
  stdMat('mdSoil', { color: 0x3a2c22, roughness: 1, metalness: 0 }, plain);
  TM('mdWool', N('mdKnitGT', N('mdKnitT', 'mdLinenT')), TEX.mdKnitGT ? 0.4 : 0.32, { color: 0xf0e4cf, roughness: 0.97, normalScale: new THREE.Vector2(0.4, 0.4) }, 0xe6d8c0, plain);
  TM('mdWool2', N('mdKnitGT', N('mdKnitT', 'mdLinenT')), TEX.mdKnitGT ? 0.4 : 0.32, { color: 0xc9b99e, roughness: 0.97, normalScale: new THREE.Vector2(0.4, 0.4) }, 0xb8a888, plain);
  TM('mdRattan', N('mdRattanT', 'mdLinenT'), 0.45, { color: 0xf4dcb4, roughness: 0.6, normalScale: new THREE.Vector2(0.3, 0.3) }, 0xc4a070, plain);
  TM('mdCanvas', N('mdCanvasT', 'mdLinenT'), 0.3, { color: 0xfff8ee, roughness: 0.92, side: THREE.DoubleSide, normalScale: new THREE.Vector2(0.1, 0.1) }, 0xe8dcc8, plain);
  // warm pools of lamplight on the ground (additive; the opacity follows the night in 123)
  {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 62);
    gr.addColorStop(0, 'rgba(255,196,120,1)'); gr.addColorStop(0.35, 'rgba(255,170,90,0.42)'); gr.addColorStop(0.7, 'rgba(255,150,70,0.1)'); gr.addColorStop(1, 'rgba(255,140,60,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.needsUpdate = true;
    const m = new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.0, fog: false });
    m.name = 'mdPool'; m.userData.cast = false; MATS.mdPool = m;
  }
  stdMat('mdHeat', { color: 0x2a2622, roughness: 0.4, metalness: 0.2, emissive: col(0xff7a30), emissiveIntensity: 0.0 }, plain);
  stdMat('mdWater', { color: 0x8eafbc, roughness: 0.18, metalness: 0.08 }, plain);
}


// The façades are seen from 30 m and more: colour and windows only, no normal map (one texture read fewer on every pixel).
function mdLiteFacades() {
  for (const k of ['mdFloor', 'mdRug', 'mdLinen', 'mdPalaceG', 'mdCanvas', 'mdWool', 'mdWool2', 'mdRattan', 'mdTable', 'mdStone', 'mdOchre', 'mdLime', 'mdPalaceF', 'mdPalaceG', 'mdBrick', 'mdStucco', 'mdDark', 'mdClose', 'mdRoof', 'mdStreet', 'mdCushion']) {
    const m = MATS[k]; if (m && m.normalMap) { m.normalMap = null; m.needsUpdate = true; }
  }
}

function mdBox(x0, x1, y0, y1, z0, z1, mat, B) {
  (B || SB).add(boxG(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)), mat,
    mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
}

function mdRug(B, x, z, w, d, ry) {
  const g = planeM(w, d); g.rotateX(-Math.PI / 2);
  B.add(g, MATS.mdRug, mtx(x, 0.025, z, 0, ry || 0, 0));
  aoBlob(x, z, w * 0.46, d * 0.46, 0.18, ry || 0);
}

function mdSofa(B, x, z, ry) {
  const P = kitP(B, x, 0, z, ry), C = MATS.mdCushion, L = MATS.mdLeather, W = MATS.mdMetal;
  for (const [lx, lz] of [[-0.82, 0.28], [0.82, 0.28], [-0.82, -0.26], [0.82, -0.26]])
    P(latheG([[0, 0], [0.04, 0], [0.03, 0.05], [0.02, 0.11], [0, 0.13]], 8), W, lx, 0, lz);
  P(roundBoxG(1.95, 0.14, 0.72, 0.04, 2), C, 0, 0.26, 0.02);
  P(roundBoxG(1.8, 0.14, 0.64, 0.05, 2), C, 0, 0.4, 0.04);
  P(roundBoxG(1.95, 0.48, 0.14, 0.05, 2), C, 0, 0.58, -0.3);
  P(roundBoxG(0.46, 0.32, 0.12, 0.04, 2), C, -0.55, 0.62, -0.18);
  P(roundBoxG(0.46, 0.32, 0.12, 0.04, 2), L, 0.55, 0.62, -0.18);
  for (const s of [-1, 1]) P(roundBoxG(0.14, 0.26, 0.7, 0.04, 2), C, s * 0.94, 0.44, 0.02);
  aoBlob(x, z, 1.05, 0.48, 0.35, ry); colRect(x, z, 1.02, 0.46, ry, 'sofa');
}

function mdDaybed(B, x, z, ry) {
  const P = kitP(B, x, 0, z, ry), C = MATS.mdCushion;
  P(roundBoxG(1.9, 0.1, 0.78, 0.03, 2), MATS.mdWood, 0, 0.2, 0);
  P(roundBoxG(1.72, 0.12, 0.66, 0.04, 2), C, 0, 0.34, 0);
  P(roundBoxG(0.14, 0.28, 0.7, 0.03, 2), C, -0.86, 0.4, 0);
  P(roundBoxG(0.36, 0.22, 0.1, 0.03, 2), C, -0.55, 0.48, 0.02);
  aoBlob(x, z, 1.0, 0.42, 0.3, ry); colRect(x, z, 0.98, 0.4, ry, 'daybed');
}

function mdStillLife(B, x, y, z) {
  const W = MATS.mdWood, G = MATS.mdRail, F = MATS.mdFlame, Cd = MATS.mdCandle, Br = MATS.mdBronze, Cu = MATS.mdCushion;
  B.add(boxG(0.32, 0.04, 0.22), W, mtx(x - 0.16, y + 0.03, z));
  B.add(boxG(0.28, 0.012, 0.18), Cu, mtx(x - 0.14, y + 0.058, z, 0, 0.15, 0.04));
  // a glazed cream bud vase with a brass collar and three sprigs of lavender (smooth, 28 segments: it is within arm's reach of the sofa)
  B.add(latheG([[0, 0], [0.045, 0], [0.062, 0.018], [0.075, 0.085], [0.066, 0.17], [0.036, 0.225], [0.03, 0.262], [0.04, 0.278], [0.034, 0.284], [0, 0.28]], 28), MATS.mdCream || Cu, mtx(x + 0.22, y, z - 0.04));
  B.add(cylG(0.036, 0.036, 0.012, 20), Br, mtx(x + 0.22, y + 0.232, z - 0.04));
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.4; B.add(cylG(0.003, 0.003, 0.3, 5), MATS.mdLeaf, mtx(x + 0.22 + Math.cos(a) * 0.025, y + 0.4, z - 0.04 + Math.sin(a) * 0.025, Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18)); B.add(cylG(0.011, 0.007, 0.07, 8), MATS.mdLav || MATS.mdLeaf2, mtx(x + 0.22 + Math.cos(a) * 0.06, y + 0.57, z - 0.04 + Math.sin(a) * 0.06)); }
  B.add(cylG(0.04, 0.046, 0.14, 12, true), G, mtx(x + 0.02, y + 0.08, z + 0.1));
  B.add(cylG(0.034, 0.04, 0.12, 12, true), G, mtx(x + 0.1, y + 0.07, z + 0.12));
  B.add(cylG(0.028, 0.032, 0.12, 8), Cd, mtx(x - 0.28, y + 0.06, z + 0.08));
  B.add(new THREE.SphereGeometry(0.02, 8, 6), F, mtx(x - 0.28, y + 0.14, z + 0.08));
  halo(x - 0.28, y + 0.15, z + 0.08, 0.28, [1, 0.62, 0.28], 2);
  B.add(boxG(0.16, 0.02, 0.16), Cu, mtx(x + 0.05, y + 0.02, z - 0.12, 0, 0.4, 0));
}

function mdPot(B, x, z, kind, h, r, seed) {
  // a spun terracotta pot with a rolled rim, sized to its plant
  const k = 0.75 + r;
  B.add(latheG([[0, 0], [0.15, 0], [0.19, 0.02], [0.215, 0.1], [0.24, 0.28], [0.262, 0.41], [0.285, 0.435], [0.288, 0.462], [0.268, 0.474], [0.25, 0.448], [0.235, 0.43], [0, 0.42]], 30).scale(k, k, k), MATS.mdPot, mtx(x, 0, z));
  kitShrub(B, x, 0.42 * k, z, { kind: kind, h: h, r: r, seed: seed, n: kind === 'box' ? 160 : kind === 'olive' || kind === 'citrus' ? 200 : 80, lemon: kind === 'citrus', fruit: kind === 'citrus' ? 6 : 0 });
  colCirc(x, z, 0.28 * k, 'pot');
}

function mdShell(B) {
  const T = MD.TER, H = MD.housing, S = MATS.mdStone, P = MATS.mdPlaster;
  const fw = (T.x1 - T.x0), fd = (T.z1 - T.z0);
  const floor = planeM(fw, fd); floor.rotateX(-Math.PI / 2);
  B.add(floor, MATS.mdFloor, mtx(0, 0.01, (T.z0 + T.z1) / 2));
  // parapet on all four sides. Glass only on the city edge, and its top is below a seated eye (1.22).
  mdBox(T.x0 + 0.18, T.x1 - 0.18, 0.04, 0.42, T.z0, T.z0 + 0.18, S, B);
  const rail = new THREE.PlaneGeometry((T.x1 - T.x0) - 0.4, 0.52); rail.translate(0, 0.7, 0);
  B.add(rail, MATS.mdRail, mtx(0, 0, T.z0 + 0.12));
  mdBox(T.x0, T.x0 + 0.18, 0.04, 1.05, T.z0, T.z1, S, B);
  mdBox(T.x1 - 0.18, T.x1, 0.04, 1.05, T.z0, T.z1, S, B);
  mdBox(T.x0 + 0.18, H.x0 - 0.02, 0.04, 1.05, T.z1 - 0.18, T.z1, S, B);
  mdBox(H.x1 + 0.02, T.x1 - 0.18, 0.04, 1.05, T.z1 - 0.18, T.z1, S, B);
  // coping that overhangs, a shadow-line plinth, and a pier every three metres: the parapet reads as masonry, not a slab
  const cop = MATS.mdCream;
  mdBox(T.x0 - 0.04, T.x0 + 0.22, 1.05, 1.13, T.z0 - 0.04, T.z1 + 0.04, cop, B);
  mdBox(T.x1 - 0.22, T.x1 + 0.04, 1.05, 1.13, T.z0 - 0.04, T.z1 + 0.04, cop, B);
  mdBox(T.x0 + 0.22, H.x0 - 0.02, 1.05, 1.13, T.z1 - 0.22, T.z1 + 0.04, cop, B);
  mdBox(H.x1 + 0.02, T.x1 - 0.22, 1.05, 1.13, T.z1 - 0.22, T.z1 + 0.04, cop, B);
  mdBox(T.x0 + 0.14, T.x1 - 0.14, 0.42, 0.5, T.z0 - 0.03, T.z0 + 0.22, cop, B);
  for (let z = T.z0 + 1.4; z < T.z1 - 0.5; z += 3.0) {
    mdBox(T.x0 + 0.18, T.x0 + 0.3, 0.04, 1.0, z - 0.2, z + 0.2, cop, B);
    mdBox(T.x1 - 0.3, T.x1 - 0.18, 0.04, 1.0, z - 0.2, z + 0.2, cop, B);
  }
  for (const side of [-1, 1]) for (let z = T.z0 + 1.4; z < T.z1 - 0.5; z += 3.0) {
    const px = side < 0 ? T.x0 + 0.1 : T.x1 - 0.1;
    mdBox(px - 0.2, px + 0.2, 1.13, 1.2, z - 0.2, z + 0.2, cop, B);
  }
  for (const sx of [-1, 1]) {
    const px = sx < 0 ? T.x0 + 0.14 : T.x1 - 0.14, tx = px + sx * 0.0;
    // flower troughs along the side parapets, geraniums and ivy
    for (const z of [-4.9, -1.6]) {
      const x = sx < 0 ? T.x0 + 0.58 : T.x1 - 0.58;
      mdBox(x - 0.18, x + 0.18, 0.04, 0.36, z - 0.7, z + 0.7, MATS.mdPot, B);
      mdBox(x - 0.15, x + 0.15, 0.34, 0.38, z - 0.67, z + 0.67, MATS.mdSoil, B);
      for (let k = -1; k <= 1; k++) kitShrub(B, x, 0.36, z + k * 0.46, { kind: 'geranium', h: 0.34, r: 0.2, n: 40, seed: 40 + k + (sx > 0 ? 9 : 0) + Math.round(z) });
    }
  }
  // stair housing: plain plaster, one door, one vent. Never a façade tile.
  mdBox(H.x0, H.x1, 0.04, 2.65, H.z0 + 0.2, H.z1, P, B);
  mdBox(H.x0 - 0.04, H.x1 + 0.04, 2.65, 2.78, H.z0 + 0.12, H.z1 + 0.04, S, B);
  mdBox(-0.42, 0.42, 0.08, 2.02, H.z0 + 0.02, H.z0 + 0.16, MATS.mdDoor, B);
  mdBox(0.7, 1.35, 1.55, 2.0, H.z0 + 0.04, H.z0 + 0.12, MATS.mdMetal, B);
  for (let i = 0; i < 7; i++) mdBox(0.74, 1.31, 1.6 + i * 0.06, 1.63 + i * 0.06, H.z0 + 0.12, H.z0 + 0.2, MATS.mdPlaster, B);
  mdBox(H.x0 - 0.05, H.x1 + 0.05, 0.04, 0.4, H.z0 + 0.15, H.z1 + 0.02, S, B);
  for (const qx of [H.x0, H.x1 - 0.2]) for (let q = 0; q < 5; q++) mdBox(qx - (qx === H.x0 ? 0.04 : -0.04), qx + 0.24, 0.5 + q * 0.4, 0.78 + q * 0.4, H.z0 + 0.19, H.z0 + 0.25, S, B);
  mdBox(H.x1 - 0.0, H.x1 + 0.05, 1.0, 1.9, 3.85, 4.55, MATS.mdGlow, B);
  mdBox(H.x1 - 0.0, H.x1 + 0.12, 0.92, 1.0, 3.8, 4.6, S, B);
  mdBox(H.x1 - 0.0, H.x1 + 0.08, 1.9, 1.98, 3.8, 4.6, S, B);
  mdBox(H.x1 - 0.0, H.x1 + 0.08, 1.0, 1.9, 3.78, 3.84, S, B);
  mdBox(H.x1 - 0.0, H.x1 + 0.08, 1.0, 1.9, 4.56, 4.62, S, B);
  mdBox(H.x1 + 0.02, H.x1 + 0.1, 1.0, 1.9, 4.62, 5.12, MATS.mdShutter, B);
  mdBox(H.x1 + 0.02, H.x1 + 0.1, 1.0, 1.9, 3.28, 3.78, MATS.mdShutter, B);
  // a downpipe, a meter box, an aerial and a roof hatch
  B.add(cylG(0.035, 0.035, 2.7, 8), MATS.mdMetal, mtx(H.x1 - 0.12, 1.4, H.z0 + 0.26));
  mdBox(1.2, 1.6, 0.5, 0.95, H.z0 + 0.02, H.z0 + 0.12, MATS.mdMetal, B);
  mdBox(-0.6, 0.6, 2.78, 2.9, H.z0 + 0.5, H.z0 + 1.4, MATS.mdZinc, B);
  mdBox(1.0, 1.04, 2.78, 3.6, H.z0 + 1.1, H.z0 + 1.14, MATS.mdMetal, B);
  mdBox(0.8, 1.24, 3.5, 3.53, H.z0 + 1.08, H.z0 + 1.16, MATS.mdMetal, B);
  // door frame and step, a wall lamp, a doormat and a pot either side
  mdBox(-0.52, -0.42, 0.08, 2.02, H.z0 + 0.0, H.z0 + 0.2, S, B);
  mdBox(0.42, 0.52, 0.08, 2.02, H.z0 + 0.0, H.z0 + 0.2, S, B);
  mdBox(-0.52, 0.52, 2.02, 2.12, H.z0 + 0.0, H.z0 + 0.2, S, B);
  mdBox(-0.7, 0.7, 0.04, 0.1, H.z0 - 0.45, H.z0 + 0.2, S, B);
  mdBox(-0.35, 0.35, 0.1, 0.12, H.z0 - 0.4, H.z0 - 0.02, MATS.mdRug, B);
  mdBox(-1.05, -0.95, 1.9, 2.15, H.z0 + 0.02, H.z0 + 0.16, MATS.mdMetal, B);
  B.add(new THREE.SphereGeometry(0.07, 8, 6), MATS.mdBulb, mtx(-1.0, 1.82, H.z0 + 0.2));
  halo(-1.0, 1.84, H.z0 + 0.2, 0.5, [1, 0.78, 0.42], 2);
  // pergola over the dining group
  const posts = [[-5.6, -2.35], [-1.1, -2.35], [-5.6, 0.25], [-1.1, 0.25]];
  for (const [x, z] of posts) mdBox(x - 0.055, x + 0.055, 0.04, 2.42, z - 0.055, z + 0.055, MATS.mdMetal, B);
  mdBox(-5.7, -1.0, 2.36, 2.46, -2.4, -2.28, MATS.mdMetal, B);
  mdBox(-5.7, -1.0, 2.36, 2.46, 0.18, 0.3, MATS.mdMetal, B);
  // a linen canopy draped between the beams: it sags in soft folds along x, and hangs a little lower mid-span
  {
    const x0 = -5.65, x1 = -1.05, z0 = -2.34, z1 = 0.24, nx = 46, nz = 10, g = new THREE.PlaneGeometry(1, 1, nx, nz), pa = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pa.count; i++) {
      const u = pa.getX(i) + 0.5, v = pa.getY(i) + 0.5, x = x0 + u * (x1 - x0), z = z0 + v * (z1 - z0);
      const fold = Math.pow(Math.abs(Math.sin(u * Math.PI * 4.2 + 0.5)), 1.4);
      const y = 2.5 - 0.17 * fold - 0.1 * Math.sin(v * Math.PI) * (0.6 + 0.4 * Math.cos(u * Math.PI * 2));
      pa.setXYZ(i, x, y, z); uv.setXY(i, x / 0.3, z / 0.3);
    }
    g.computeVertexNormals(); B.add(g, MATS.mdCanvas, null);
  }
  {
    // canopy lights: a wire along the canopy's front edge with a bulb every 0.3 m, ends included
    const cw = [new THREE.Vector3(-5.6, 2.3, -1.05), new THREE.Vector3(-3.35, 2.18, -1.05), new THREE.Vector3(-1.1, 2.3, -1.05)];
    B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cw), 20, 0.004, 4, false), MATS.mdMetal, null);
    const cc = new THREE.CatmullRomCurve3(cw);
    for (let i = 0; i <= 15; i++) { const q = cc.getPoint(i / 15); B.add(new THREE.SphereGeometry(0.05, 8, 6), MATS.mdBulb, mtx(q.x, q.y - 0.06, q.z)); if (i % 3 === 0) halo(q.x, q.y - 0.05, q.z, 0.28, [1, 0.78, 0.42], 2); }
  }
  // bulbs on a sagging wire above the rail, with no posts through the palace
  {
    const wz = T.z0 + 0.22, xa = T.x0 + 0.4, xb = T.x1 - 0.4, sag = 0.34, wy = 3.0, n = 36, pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n, x = xa + t * (xb - xa); pts.push(new THREE.Vector3(x, wy - sag * 4 * t * (1 - t), wz)); }
    B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.005, 4, false), MATS.mdMetal, null);
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, x = xa + t * (xb - xa), y = wy - sag * 4 * t * (1 - t) - 0.1;
      B.add(new THREE.SphereGeometry(0.045, 8, 6), MATS.mdBulb, mtx(x, y, wz + 0.02));
      if (i % 4 === 0) halo(x, y + 0.02, wz + 0.02, 0.16, [1, 0.75, 0.4], 2);
    }
  }
}

function mdFurnish() {
  const B = SB;
  mdShell(B);
  const cream = { uph: MATS.mdCushion, wood: MATS.mdRattan || MATS.mdWood, cushion: MATS.mdCushion };
  const [sx, sz] = MD.sofa;
  mdRug(B, sx, sz - 0.85, 3.6, 2.6, Math.PI);
  mdSofa(B, sx, sz, Math.PI);
  kitRoundTable(B, sx, sz - 1.35, 0.52, 0.42, MATS.mdWood);
  mdStillLife(B, sx + 0.02, 0.43, sz - 1.32);
  kitLamp(B, sx + 1.25, 0.42, sz - 1.05, 'mdLampV', 2, 0.9, { base: MATS.mdBronze, shade: MATS.mdCushion, bulb: MATS.mdBulb });
  const [tx, tz] = MD.table;
  mdRug(B, tx, tz, 3.4, 3.4, 0);
  kitRoundTable(B, tx, tz, 0.68, 0.74, MATS.mdWood);
  mdStillLife(B, tx, 0.75, tz);
  kitChair(B, tx, tz + 1.05, Math.PI, cream);
  kitChair(B, tx, tz - 1.05, 0, cream);
  kitChair(B, tx - 1.05, tz, Math.PI / 2, cream);
  kitChair(B, tx + 1.05, tz, -Math.PI / 2, cream);
  const [cx, cz] = MD.corner;
  mdRug(B, cx + 0.35, cz + 0.1, 2.8, 2.3, 0.35);
  kitChair(B, cx, cz, 0.55, cream);
  kitChair(B, cx + 1.2, cz + 0.6, 2.3, cream);
  kitRoundTable(B, cx + 0.55, cz + 0.75, 0.38, 0.48, MATS.mdWood);
  mdStillLife(B, cx + 0.55, 0.49, cz + 0.72);
  kitLamp(B, cx + 1.7, 0.02, cz - 0.35, 'mdLampC', 2, 0.95, { base: MATS.mdBronze, shade: MATS.mdCushion, bulb: MATS.mdBulb });
  mdDaybed(B, MD.daybed[0], MD.daybed[1], Math.PI / 2);
  B.add(boxG(0.42, 0.06, 0.28), MATS.mdLeather, mtx(MD.daybed[0] - 0.15, 0.42, MD.daybed[1], 0.3, 0.4, 0.2));
  B.add(boxG(0.7, 0.04, 0.46), MATS.mdLinen, mtx(MD.daybed[0] + 0.15, 0.41, MD.daybed[1] + 0.05, 0.05, 0.2, 0.08));
  mdPot(B, 7.55, -5.15, 'olive', 1.2, 0.52, 2);
  mdPot(B, 6.7, -4.7, 'lavender', 0.55, 0.28, 4);
  mdPot(B, 7.7, -4.2, 'rosemary', 0.6, 0.3, 6);
  mdPot(B, -7.45, -4.9, 'citrus', 1.05, 0.46, 5);
  mdPot(B, -6.7, -4.45, 'geranium', 0.45, 0.28, 9);
  mdPot(B, -7.55, 1.5, 'box', 0.65, 0.36, 3);
  mdPot(B, 1.15, -5.55, 'lavender', 0.5, 0.26, 7);
}

function mdParasol(B, x, z) {
  const Cv = MATS.mdCanvas || MATS.mdCream, Y = 2.1;
  B.add(cylG(0.035, 0.045, Y, 8), MATS.mdWood, mtx(x, Y / 2, z));
  B.add(cylG(0.9, 0.9, 0.02, 16), MATS.mdWood, mtx(x, 0.04, z));
  // taut cloth: a sagging-edge dome, valance, ribs under it, vent cap and finial
  const prof = [[1.15, 0], [1.0, 0.1], [0.78, 0.22], [0.5, 0.33], [0.24, 0.42], [0.1, 0.47], [0.0, 0.49]];
  B.add(latheG(prof.map(p => [p[0], p[1]]), 24), Cv, mtx(x, Y, z));
  B.add(latheG([[1.16, -0.15], [1.16, 0]], 24), Cv, mtx(x, Y, z));
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2, len = 1.12, g = cylG(0.012, 0.012, len, 5);
    const m = mtx(x + Math.cos(a) * 0.57, Y + 0.16, z + Math.sin(a) * 0.57);
    g.rotateZ(Math.PI / 2 - 0.36); g.rotateY(-a); B.add(g, MATS.mdWood, mtx(x + Math.cos(a) * 0.55, Y - 0.09, z + Math.sin(a) * 0.55));
  }
  B.add(new THREE.SphereGeometry(0.07, 10, 8), MATS.mdWood, mtx(x, Y + 0.5, z));
  B.add(cylG(0.14, 0.14, 0.04, 12), MATS.mdWood, mtx(x, Y - 0.01, z));
  colCirc(x, z, 0.4, 'parasol');
}

function mdCart(B, x, z, ry) {
  const P = kitP(B, x, 0, z, ry), M = MATS.mdMetal, W = MATS.mdWood, Br = MATS.mdBronze;
  P(boxG(0.7, 0.04, 0.42), W, 0, 0.72, 0);
  P(boxG(0.62, 0.28, 0.36), M, 0, 0.5, 0);
  for (const [lx, lz] of [[-0.28, 0.16], [0.28, 0.16], [-0.28, -0.16], [0.28, -0.16]])
    P(cylG(0.045, 0.045, 0.04, 8), M, lx, 0.08, lz, Math.PI / 2, 0, 0);
  P(latheG([[0, 0], [0.04, 0], [0.045, 0.02], [0.03, 0.2], [0.05, 0.26], [0, 0.28]], 10), Br, -0.16, 0.74, 0);
  P(latheG([[0, 0], [0.035, 0], [0.04, 0.16], [0.015, 0.22], [0, 0.24]], 10), Br, 0.08, 0.74, 0.04);
  P(cylG(0.03, 0.034, 0.1, 8, true), MATS.mdRail, 0.16, 0.8, -0.04);
  colRect(x, z, 0.4, 0.28, ry, 'cart');
}

function mdExtras(B) {
  mdParasol(B, 5.4, -4.6);
  mdCart(B, -1.15, 0.55, 0.4);
  mdBox(7.1, 8.4, 0.04, 0.42, 3.3, 4.6, MATS.mdWood, B);
  mdBox(7.2, 8.3, 0.42, 0.5, 3.4, 4.5, MATS.mdCream, B);
  B.add(boxG(0.28, 0.04, 0.2), MATS.mdWood, mtx(-0.4, 0.78, 0.4));
  B.add(cylG(0.05, 0.06, 0.11, 10, true), MATS.mdRail, mtx(1.8, 0.46, -4.6));
  const nap = new THREE.PlaneGeometry(0.34, 0.34); nap.rotateX(-Math.PI / 2);
  B.add(nap, MATS.mdCushion, mtx(MD.table[0] + 0.2, 0.76, MD.table[1] + 0.15));
}

function mdDress(B) {
  // Things at hand from the seats: a second parasol by the daybed, a tray, a low lantern,
  // and a run of herbs along the sunny parapet. None of these are lights.
  mdParasol(B, 6.6, -1.4);
  const tray = (x, z) => {
    B.add(cylG(0.16, 0.16, 0.015, 12), MATS.mdMetal, mtx(x, 0.755, z));
    B.add(cylG(0.028, 0.032, 0.09, 8, true), MATS.mdRail, mtx(x - 0.05, 0.81, z));
    B.add(cylG(0.028, 0.032, 0.09, 8, true), MATS.mdRail, mtx(x + 0.05, 0.81, z + 0.02));
    B.add(boxG(0.12, 0.02, 0.08), MATS.mdCushion, mtx(x + 0.02, 0.77, z - 0.06));
  };
  tray(MD.table[0] - 0.15, MD.table[1] - 0.1);
  tray(MD.sofa[0] - 0.2, MD.sofa[1] - 1.35);
  for (let i = 0; i < 4; i++) {
    const x = -6.4 + i * 0.7;
    B.add(latheG([[0, 0], [0.08, 0], [0.1, 0.04], [0.07, 0.16], [0, 0.18]], 8), MATS.mdPot, mtx(x, 0, -6.55));
    kitShrub(B, x, 0.16, -6.55, { kind: 'rosemary', h: 0.32, r: 0.14, stems: 18, seed: 20 + i });
  }
  B.add(boxG(0.55, 0.08, 0.4), MATS.mdLeather, mtx(MD.corner[0] + 0.4, 0.7, MD.corner[1] + 0.15, 0.2, 0.5, 0.1));
  B.add(boxG(0.22, 0.35, 0.16), MATS.mdWood, mtx(-5.2, 0.2, 2.4));
  B.add(boxG(0.18, 0.02, 0.12), MATS.mdCushion, mtx(-5.15, 0.39, 2.42, 0, 0.3, 0));
  const lantern = (x, z) => {
    B.add(boxG(0.16, 0.28, 0.16), MATS.mdMetal, mtx(x, 0.2, z));
    B.add(boxG(0.1, 0.16, 0.1), MATS.mdGlow, mtx(x, 0.22, z));
    halo(x, 0.24, z, 0.22, [1, 0.7, 0.35], 2);
  };
  // December: patio heaters glow at dusk, wool blankets over the arms of the seats, a book left open on the sofa
  const heater = (x, z) => {
    // a stainless pole heater: a weighted base housing the gas bottle, a brass band and a control knob, a slim pole, a glowing burner ring under a spun umbrella reflector
    B.add(cylG(0.3, 0.34, 0.52, 22), MATS.mdMetal, mtx(x, 0.26, z));
    B.add(cylG(0.31, 0.31, 0.035, 22), MATS.mdBronze, mtx(x, 0.5, z));
    B.add(cylG(0.4, 0.42, 0.05, 22), MATS.mdMetal, mtx(x, 0.025, z));
    B.add(cylG(0.045, 0.055, 1.5, 12), MATS.mdMetal, mtx(x, 1.27, z));
    B.add(cylG(0.075, 0.075, 0.07, 14), MATS.mdBronze, mtx(x, 0.95, z, 0, 0, Math.PI / 2));
    B.add(new THREE.TorusGeometry(0.19, 0.022, 8, 26), MATS.mdHeat, mtx(x, 1.93, z, Math.PI / 2, 0, 0));
    B.add(cylG(0.16, 0.16, 0.018, 22), MATS.mdHeat, mtx(x, 1.915, z));
    B.add(latheG([[0, 0.2], [0.12, 0.185], [0.3, 0.11], [0.48, 0.02], [0.55, -0.02], [0.575, -0.05], [0.55, -0.065], [0.5, -0.03], [0.3, 0.075], [0.12, 0.16], [0, 0.17]], 28), MATS.mdMetal, mtx(x, 2.06, z));
    B.add(new THREE.SphereGeometry(0.035, 8, 6), MATS.mdBronze, mtx(x, 2.27, z));
    halo(x, 1.9, z, 0.65, [1, 0.5, 0.2], 2);
    colCirc(x, z, 0.3, 'heater');
  };
  heater(8.1, -0.2);
  heater(-8.2, 0.3);
  const [sx, sz] = MD.sofa;
  B.add(boxG(0.4, 0.05, 0.78), MATS.mdWool, mtx(sx + 0.94, 0.585, sz, 0, 0.0, 0.0));
  B.add(boxG(0.05, 0.42, 0.72), MATS.mdWool, mtx(sx + 1.14, 0.38, sz, 0, 0.0, 0.0));
  B.add(boxG(0.9, 0.06, 0.55), MATS.mdWool2, mtx(sx - 0.42, 0.48, sz - 0.05, 0.0, 0.25, 0.03));
  B.add(boxG(0.2, 0.035, 0.28), MATS.mdLeather, mtx(sx + 0.5, 0.485, sz + 0.02, 0, 0.5, 0.04));
  B.add(boxG(0.18, 0.025, 0.25), MATS.mdCushion, mtx(sx + 0.5, 0.505, sz + 0.02, 0, 0.5, 0.04));
  B.add(boxG(0.4, 0.05, 0.6), MATS.mdWool, mtx(MD.table[0] + 1.05, 0.56, MD.table[1], 0, 0.1, 0));
  B.add(boxG(0.4, 0.05, 0.6), MATS.mdWool2, mtx(MD.corner[0] - 0.05, 0.62, MD.corner[1] + 0.1, 0, 0.6, 0));
  lantern(-8.4, -2.2);
  lantern(8.5, -2.4);
  lantern(-8.5, 2.8);
  lantern(8.4, 3.6);
}

function mdBuild() {
  if (MD.built) return;
  MD.built = true;
  mdLiteFacades();
  mdFurnish();
  mdExtras(SB);
  mdDress(SB);
}
