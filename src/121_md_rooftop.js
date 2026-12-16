// ===================== 121 MADRID ROOFTOP =====================
// Luxury rooftop terrace in central Madrid at late golden hour / early blue hour.
// Looking west/southwest toward the Royal Palace and Almudena. Terrace y=0; -Z is the view.
// Designed to the headset budget: one big see-through (the glass rail), ≤6 point lights, cheap far city, detail spent near the seats.
const MD = {
  BEAR: 220, H: 2.8,
  TER: { x0: -10, x1: 10, z0: -8, z1: 6 },
  seatView: [4.2, -4.2], seatTable: [-0.8, -2.4], seatCorner: [-5.5, -1.2], seatLounge: [1.5, 1.8],
  ready: false
};

function defineMadrid() {
  defineLoc({
    id: 'madrid',
    name: 'Madrid Rooftop',
    short: 'Madrid',
    brand: 'Rooftop',
    blurb: 'A terrace above the city at golden hour, looking toward the Royal Palace.',
    spotIds: ['view', 'table', 'corner', 'lounge'],
    start: { x: 0.5, z: 0.8, yaw: 0 },
  });
}

function mdMats() {
  const nw = { noWet: true, key: 'mdp' };
  const S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.8 : r, metalness: 0 }, x || {}), nw);
  S('mdFloor', 0xd4c4a8, 0.72);                 // warm limestone slabs
  S('mdParapet', 0xefe6d8, 0.86);
  S('mdRail', 0xe8f0f4, 0.03, { transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, cast: false, receive: false });
  S('mdSofa', 0x9a7a5a, 0.68);                 // warm leather
  S('mdCushion', 0xf6eee0, 0.82);
  S('mdTable', 0x2e241c, 0.38, { metalness: 0.25 });
  S('mdPlantPot', 0x5a4a3a, 0.75);
  S('mdPlant', 0x2e5a32, 0.78);
  S('mdCity', 0x5a5048, 0.92);
  S('mdCityLit', 0xffe0b0, 0.45, { emissive: col(0xffb070), emissiveIntensity: 0.35 });
  S('mdSkyline', 0x3a322c, 0.95);
  S('mdStreet', 0x1a1816, 0.9);
  S('mdLamp', 0xfff0d0, 0.5, { emissive: col(0xffc080), emissiveIntensity: 0.6, cast: false });
}

function mdBox(x0, x1, y0, y1, z0, z1, mat, B) {
  (B || SB).add(boxG(Math.max(x1 - x0, 1e-3), Math.max(y1 - y0, 1e-3), Math.max(z1 - z0, 1e-3)), mat,
    mtx((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));
}

function mdBuild() {
  if (MD.ready) return;
  MD.ready = true;
  mdMats();
  const B = SB;
  const T = MD.TER;

  // terrace floor (metric UVs later if needed)
  const fw = T.x1 - T.x0, fd = T.z1 - T.z0;
  const floor = new THREE.PlaneGeometry(fw, fd);
  floor.rotateX(-Math.PI / 2);
  B.add(floor, 'mdFloor', mtx(0, 0.012, (T.z0 + T.z1) / 2));

  // low parapet on the view edge + glass rail
  mdBox(T.x0 + 0.2, T.x1 - 0.2, 0, 0.45, T.z0, T.z0 + 0.12, 'mdParapet', B);
  const railH = 1.05;
  const rail = new THREE.PlaneGeometry(fw - 0.6, railH);
  rail.translate(0, railH / 2, 0);
  B.add(rail, 'mdRail', mtx(0, 0.45, T.z0 + 0.08));

  // seating groups (hero near field)
  // view sofa facing the city
  mdBox(MD.seatView[0] - 1.6, MD.seatView[0] + 1.6, 0.38, 0.88, MD.seatView[1] - 0.45, MD.seatView[1] + 0.45, 'mdSofa', B);
  mdBox(MD.seatView[0] - 1.35, MD.seatView[0] + 1.35, 0.58, 0.78, MD.seatView[1] - 0.18, MD.seatView[1] + 0.18, 'mdCushion', B);

  // low table with space for drinks
  mdBox(MD.seatTable[0] - 0.7, MD.seatTable[0] + 0.7, 0.42, 0.5, MD.seatTable[1] - 0.45, MD.seatTable[1] + 0.45, 'mdTable', B);

  // corner seating
  mdBox(MD.seatCorner[0] - 0.9, MD.seatCorner[0] + 0.9, 0.36, 0.82, MD.seatCorner[1] - 0.4, MD.seatCorner[1] + 0.4, 'mdSofa', B);
  mdBox(MD.seatCorner[0] - 0.7, MD.seatCorner[0] + 0.7, 0.55, 0.72, MD.seatCorner[1] - 0.12, MD.seatCorner[1] + 0.12, 'mdCushion', B);

  // lounge group further back
  mdBox(MD.seatLounge[0] - 1.2, MD.seatLounge[0] + 1.2, 0.35, 0.8, MD.seatLounge[1] - 0.4, MD.seatLounge[1] + 0.4, 'mdSofa', B);

  // planters with bulk (3-D feel close up)
  mdBox(6.8, 8.2, 0, 0.55, -5.2, -3.6, 'mdPlantPot', B);
  mdBox(6.9, 8.1, 0.55, 1.4, -5.1, -3.7, 'mdPlant', B);
  mdBox(-7.8, -6.4, 0, 0.55, -4.2, -2.6, 'mdPlantPot', B);
  mdBox(-7.7, -6.5, 0.55, 1.5, -4.1, -2.7, 'mdPlant', B);
  mdBox(-2.2, -0.6, 0, 0.4, 2.8, 4.2, 'mdPlantPot', B);

  // city below: streets and blocks that reward looking down (cheap geometry)
  const cityY = -28;
  // a few street canyons
  mdBox(-18, 18, cityY, cityY + 0.2, -42, -38, 'mdStreet', B);
  mdBox(-18, 18, cityY, cityY + 0.2, -32, -28, 'mdStreet', B);
  // building blocks with occasional lit windows
  for (let i = 0; i < 22; i++) {
    const x = -28 + (i % 7) * 8 + (i % 3) * 0.6;
    const z = -48 - Math.floor(i / 7) * 7;
    const h = 6 + (i % 6) * 3.5 + (i % 4 === 0 ? 8 : 0);
    const lit = i % 5 === 0;
    mdBox(x, x + 4.5, cityY, cityY + h, z, z + 3.2, lit ? 'mdCityLit' : 'mdCity', B);
  }
  // palace / cathedral mass in the view direction
  mdBox(-6, 8, cityY, cityY + 26, -62, -56, 'mdSkyline', B);
  mdBox(-2, 4, cityY + 26, cityY + 38, -60, -57, 'mdSkyline', B); // taller element

  // street lamps as emissive (no extra point lights)
  for (let i = 0; i < 6; i++) {
    const x = -12 + i * 4.5;
    mdBox(x - 0.08, x + 0.08, cityY + 0.2, cityY + 4.2, -40.5, -40.2, 'mdLamp', B);
  }
}

// Place registration and build hook
defineMadrid();
// Engine calls place build on load; this provides the geometry base for review renders
