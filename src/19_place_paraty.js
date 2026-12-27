// ===================== 19 PLACE: PARATY =====================
defineLoc({
  id: 'paraty', name: 'Bar da Praia, Paraty', short: 'A beach bar near Paraty, Brazil', brand: 'Bar da Praia', title: 'Bar da Praia · Paraty',
  blurb: 'A rustic beach bar among the palms, with a sunset over the bay.',
  lat: -23.2178, lon: -44.7131, tz: -3, bearing: 250, doy: 25, startHour: 16, weather: 'clear',
  site: { x0: -80, z0: -50, x1: 80, z1: 70 }, nav: { x0: -80, z0: -46, nx: 640, nz: 480 }, plan: { x0: -90, z0: -75, x1: 90, z1: 70 },
  spotIds: ['veranda', 'bar', 'caipirinha', 'hammocks', 'steps', 'waters-edge', 'boats', 'beach', 'path', 'courtyard', 'sunset'],
  surfaceY: paratySurfaceY, walkable: (x, z, y) => y > -0.2 && z < 66 && x > -78 && x < 78,
  stages: [
    ['Unpacking the photo textures', 5, () => ptTexLoad()],
    ['Shaping the bay', 6, () => { buildHeightCache(); computeBarLevels(); }],
    ['Weathering the timber', 6, () => { if (!PTT.ok) { genWood(); genDeck(); } if (!PTX.ok) genWoodFine(); }],
    ['Painting the counter and shutters', 7, () => { if (!PTT.ok) genPaint('paintTurq', 0x2fa9a1, 11); genShutter('shutBlue', 0x2f6fb3, 1); genShutter('shutGreen', 0x2f8a4a, 2); genShutter('shutYellow', 0xe9b832, 3); genShutter('shutRed', 0xc0392b, 4); }],
    ['Firing the roof tiles', 6, () => { if (!PTT.ok) { genTiles(); genStucco(); genRattan(); } genFabric(); }],
    ['Raking the sand', 7, () => { if (!PTT.ok) { genSand(); genRock(); } if (!PTG.ok) genGround(); genBark(); }],
    ['Growing leaves', 5, () => { genFrond(); genBanana(); genFoliage(); genWaterNormal(); }],
    ['Chalking the menu', 3, () => { genChalk(); genSign(); genBoatAtlas(); genLabels(); genVillageSigns(); genRadioFace(); genNet(); makeMaterials(); ptPhotoMats(); }],
    ['Laying out the terrain', 8, () => buildTerrain()],
    ['Filling the bay', 6, () => { buildSea(); buildSwash(); buildBreakers(); }],
    ['Building the bar', 4, () => buildBarStructure()],
    ['Setting the tables', 5, () => { buildProps(); buildDetails(); }],
    ['Planting palms', 5, () => { buildPalms(); buildStringLights(); }],
    ['Planting the garden', 4, () => buildPlants()],
    ['Growing the forest', 6, () => { buildForest(); buildShoreRocks(); }],
    ['Whitewashing the village', 5, () => { buildVillage(); buildFarHouses(); }],
    ['Launching the boats', 3, () => { placeBoats(); beachDetails(); }]],
  afterMerge: () => { buildBushInstances(); buildLife(); },
  soundTick: t => pySoundTick(t),
  spots: () => spotDefs(), seats: () => [{ id: 'veranda', label: 'At the table on the veranda', spot: 'sunset' }, { id: 'beach', label: 'In a beach chair on the sand', pose: BEACH_SEAT }],
  start: () => startOnVeranda(), walkHint: 'Tap the ground to walk. Drag to look. Thumb in the lower left to steer. Tap lights, the radio or a hammock.',
  groupNames: { string: 'String lights', lanterns: 'Lanterns', barlamps: 'Bar lamps' }, sunsetLede: 'Pick a seat, a time and the weather, and stay as long as you like.',
  music: 'bossa', ambience: 'beach', planImage: () => buildPlanImage(),
  qaKeys: [['sand in front of the steps', [0, -7]], ['veranda', [0, -2.2]], ['bar aisle', [3.6, 1.6]], ['behind the counter', [3.6, 4.5]], ['back steps', [3.7, 7.4]], ['village path', [pathX(25), 25]], ['courtyard', [0.5, 50]]],
  plights: [['hero', 5, 1, 1.0], ['post', 7, 1, 1.0], ['bar', 8, 3, 1.6], ['village', 10, 2, 1.4]],
  rainCover: () => [-5.1, -4.8, 5.1, 6.8, FLOOR_Y + 4.6], murmurK: 2, murmurPos: () => [-0.5, FLOOR_Y + 1.2, -0.5],
  clinkSpots: () => [[-2.6, FLOOR_Y + 0.9, -2.5], [2.6, FLOOR_Y + 0.9, -2.5], [0.5, FLOOR_Y + 0.9, 2.6], [-2.5, FLOOR_Y + 0.9, -0.15]],
  recenterYaw: 0, barAlways: false, qaWalk: [0, -2]
});


// (v67) rarer sounds round the bay: a fisherman's outboard puttering across, the bell of Santa Rita over the water on the hour, a dog up the
// beach, a guitar from a house along the shore after dark
const PYS = {};
function pySoundTick(t) { const c = SND.ctx; if (!c) return; const out = (x, y, z, r) => { const p = sndPanner(x, y, z, r); p.connect(SND.amb); return p; };
  { const h = Math.floor(ENV.hour); if (h !== PYS.hour) { if (PYS.hour !== undefined) kitBell(c, out(150, 10, -110, 120), t + 0.4, 330, ((h + 11) % 12) + 1, 2.4, 0.03); PYS.hour = h; } }
  if (t > (PYS.boat || 0)) { if (PYS.boat) { const z = rnd(-120, -60), d = Math.random() < 0.5 ? 1 : -1, p = out(-200 * d, 0, z, 30); kitMoped(c, p, t + 0.1, [[-200 * d, z], [0, z + rnd(-10, 10)], [200 * d, z]], rnd(35, 50), 0.02); } PYS.boat = t + rnd(150, 360); }
  if (t > (PYS.dog || 0)) { if (PYS.dog) kitDog(c, out(rnd(-60, 60), 1, rnd(-30, 10), 25), t + 0.1, 0.02); PYS.dog = t + rnd(180, 420); }
  if (t > (PYS.gtr || 0)) { if (PYS.gtr && ENV.el < -2) kitPluck(c, out(rnd(-50, 50), 3, rnd(-40, -25), 15), t + 0.2, 0.02); PYS.gtr = t + rnd(80, 200); } }
