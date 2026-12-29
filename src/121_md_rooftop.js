// ===================== 121 MADRID: the constants, the tiles and the city's materials (the terrace itself is in 321 and 322) =====================
// Terrace y = 0, -Z looks at bearing 267 (west), straight at the Royal Palace across the Plaza de Oriente.
const MD = { BEAR: 267, TER: { x0: -9.2, x1: 9.2, z0: -7.15, z1: 3.4 }, BZ: 9.9, ST: -15, uNight: { value: 0 }, uFlood: { value: 0 }, uGold: { value: 0 }, bandMat: null, ready: false, flame: [] };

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
    // fourth round (v114): the terrace's own tiles, copied from other places by tools/tex/md_spec4.json
    MD.tex4 = { ok: false, n: 0 }; if (typeof MD_TEXP4 !== 'undefined') await phLoad(MD_TEXP4, { cotto: ['mdCotT', { k: 0.55, rough: F(0.76) }], ochre: ['mdOchrT', { k: 0.6, rough: F(0.93) }], coppi: ['mdTejaT', { k: 1.4, rough: F(0.85) }], wicker: ['mdWickT', { k: 1.3, rough: F(0.7) }], beam: ['mdBeamT', { k: 0.45, rough: F(0.72) }], kilim: ['mdKilT', { k: 0.4, rough: F(0.96) }], sabra: ['mdSabT', { k: 0.4, rough: F(0.9) }], blue: ['mdBluT', { k: 0.2, rough: F(0.25) }], backbar: ['mdBackT', { k: 0.1, rough: F(0.6) }] }, MD.tex4);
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
      afterEmissive: '{ float wid = texture2D(uMdWin, vUv).r; float hm = max(0.0, vUv.y - ' + o.foot + ') * ' + o.h + '; diffuseColor.rgb *= mix(1.0, 0.5, uMdNight); diffuseColor.rgb *= mix(vec3(1.0), vec3(1.15, 0.97, 0.72), uMdGold); float on = step(0.02, wid) * step(fract(wid * 13.7), 0.28); vec3 wt = mix(vec3(1.0, 0.45, 0.14), vec3(1.0, 0.68, 0.36), fract(wid * 31.3)); totalEmissiveRadiance += wt * on * uMdNight * (0.35 + 0.5 * fract(wid * 7.9)) * (0.8 - 0.4 * dot(diffuseColor.rgb, vec3(0.333))); float up = 0.42 + 0.75 * exp(-hm / 11.0); up *= ' + o.pulse + '; totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.66, 0.33) * up * uMdFlood * 3.0; totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.62, 0.30) * uMdGold * (0.3 + 0.7 * smoothstep(0.12, 0.7, vUv.y)) * 0.8; }' });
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
  stdMat('mdGround', { color: 0x6a5f52, roughness: 0.96, metalness: 0 , envMapIntensity: 0 }, plain);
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
  stdMat('mdZinc', { color: 0x8a7f78, roughness: 0.78, metalness: 0.0 }, plain);
  stdMat('mdLeaf2', { color: 0x6d8548, roughness: 0.92, metalness: 0 }, plain);
  stdMat('mdLav', { color: 0x8a70b4, roughness: 0.9, metalness: 0 }, plain);
  stdMat('mdLeaf3', { color: 0x3a5230, roughness: 0.92, metalness: 0 }, plain);
  stdMat('mdShutter', { color: 0x3f5a46, roughness: 0.7, metalness: 0.02 }, plain);
  stdMat('mdSoil', { color: 0x3a2c22, roughness: 1, metalness: 0 }, plain);
  TM('mdWool', N('mdKnitGT', N('mdKnitT', 'mdLinenT')), TEX.mdKnitGT ? 0.4 : 0.32, { color: 0xf0e4cf, roughness: 0.97, normalScale: new THREE.Vector2(0.4, 0.4) }, 0xe6d8c0, plain);
  TM('mdWool2', N('mdKnitGT', N('mdKnitT', 'mdLinenT')), TEX.mdKnitGT ? 0.4 : 0.32, { color: 0xc9b99e, roughness: 0.97, normalScale: new THREE.Vector2(0.4, 0.4) }, 0xb8a888, plain);
  TM('mdRattan', N('mdRattanT', 'mdLinenT'), 0.45, { color: 0xf4dcb4, roughness: 0.6, normalScale: new THREE.Vector2(0.3, 0.3) }, 0xc4a070, plain);
  TM('mdUph', 'mdLinenT', 0.7, { color: 0xf3ead9, roughness: 0.95, envMapIntensity: 0.05 }, 0xf3ead9, plain);
  stdMat('mdTop', { color: 0xd8cab0, roughness: 0.55, metalness: 0.02, envMapIntensity: 0.12 }, plain);
  stdMat('mdTeak', { color: 0xa27a52, roughness: 0.6, metalness: 0.02, envMapIntensity: 0.1 }, plain);
  stdMat('mdAcc1', { color: 0xb2603a, roughness: 0.95, metalness: 0 }, plain);
  stdMat('mdAcc2', { color: 0x8a9873, roughness: 0.95, metalness: 0 }, plain);
  stdMat('mdAcc3', { color: 0x34445e, roughness: 0.95, metalness: 0 }, plain);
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
  stdMat('mdWater', { color: 0x3f6670, roughness: 0.4, metalness: 0.0, envMapIntensity: 0.1 }, plain);
}


// The façades are seen from 30 m and more: colour and windows only, no normal map (one texture read fewer on every pixel).
function mdLiteFacades() {
  for (const k of ['mdFloor', 'mdRug', 'mdLinen', 'mdPalaceG', 'mdCanvas', 'mdWool', 'mdWool2', 'mdRattan', 'mdTable', 'mdStone', 'mdOchre', 'mdLime', 'mdPalaceF', 'mdPalaceG', 'mdBrick', 'mdStucco', 'mdDark', 'mdClose', 'mdRoof', 'mdStreet', 'mdCushion', 'mdUph']) {
    const m = MATS[k]; if (m && m.normalMap) { m.normalMap = null; m.needsUpdate = true; }
  }
  // the two elevation cards are 100 m and more away: their baked relief is below a pixel there, so the normal map read goes (one texture read fewer on a large share of the view)
  for (const k of ['mdPalaceP', 'mdCathP']) { const m = MATS[k]; if (m && m.normalMap) { m.normalMap = null; m.needsUpdate = true; } }
}

function mdBox(x0, x1, y0, y1, z0, z1, mat, B) {
  (B || SB).add(boxG(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)), mat,
    mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
}
