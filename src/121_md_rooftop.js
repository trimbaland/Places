// ===================== 121 MADRID ROOFTOP =====================
// Luxury rooftop terrace in central Madrid, late golden hour / early blue hour.
// Looking west/southwest toward the Royal Palace and Almudena. Terrace y=0; -Z is the view.
const MD = {
  BEAR: 220, H: 2.8,
  TER: { x0: -9, x1: 9, z0: -7, z1: 5 },
  seatView: [3.2, -3.6], seatTable: [-1.2, -1.8], seatCorner: [-4.5, -0.8],
  ready: false
};

function defineMadrid() {
  defineLoc({
    id: 'madrid',
    name: 'Madrid Rooftop',
    short: 'Madrid',
    brand: 'Rooftop',
    blurb: 'A terrace above the city at golden hour, looking toward the Royal Palace.',
    spotIds: ['view', 'table', 'corner'],
    start: { x: 0, z: 1, yaw: 0 },
    // time and weather set for golden hour
  });
}

function mdMats() {
  const nw = { noWet: true, key: 'mdp' };
  const S = (n, c, r, x) => stdMat(n, Object.assign({ color: c, roughness: r === undefined ? 0.8 : r, metalness: 0 }, x || {}), nw);
  S('mdFloor', 0xc8b8a0, 0.75);          // warm limestone
  S('mdParapet', 0xe8e0d4, 0.85);
  S('mdRail', 0xdfe6ea, 0.04, { transparent: true, opacity: 0.18, depthWrite: false, side: THREE.DoubleSide, cast: false });
  S('mdSofa', 0x8a6a4a, 0.7);            // warm leather
  S('mdCushion', 0xf0e8d8, 0.85);
  S('mdTable', 0x3a2a1e, 0.4, { metalness: 0.3 });
  S('mdPlant', 0x2a4a2a, 0.8);
  S('mdCity', 0x4a4038, 0.9);            // far city mass
  S('mdCityLit', 0xffd8a0, 0.5, { emissive: col(0xffb060), emissiveIntensity: 0.4 });
  S('mdSkyline', 0x2a221c, 0.95);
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

  // terrace floor
  const fw = T.x1 - T.x0, fd = T.z1 - T.z0;
  const floor = new THREE.PlaneGeometry(fw, fd);
  floor.rotateX(-Math.PI / 2);
  B.add(floor, 'mdFloor', mtx(0, 0.01, (T.z0 + T.z1) / 2));

  // low parapet + glass rail on the view side
  mdBox(T.x0, T.x1, 0, 0.4, T.z0, T.z0 + 0.15, 'mdParapet', B);
  const rail = new THREE.PlaneGeometry(fw - 0.4, 0.9);
  rail.rotateX(-Math.PI / 2); // will reorient
  // simple vertical glass planes later if needed

  // seating: low sofa facing the view
  mdBox(MD.seatView[0] - 1.4, MD.seatView[0] + 1.4, 0.35, 0.85, MD.seatView[1] - 0.4, MD.seatView[1] + 0.4, 'mdSofa', B);
  mdBox(MD.seatView[0] - 1.2, MD.seatView[0] + 1.2, 0.55, 0.75, MD.seatView[1] - 0.15, MD.seatView[1] + 0.15, 'mdCushion', B);

  // table
  mdBox(MD.seatTable[0] - 0.6, MD.seatTable[0] + 0.6, 0.4, 0.48, MD.seatTable[1] - 0.4, MD.seatTable[1] + 0.4, 'mdTable', B);

  // corner seating
  mdBox(MD.seatCorner[0] - 0.8, MD.seatCorner[0] + 0.8, 0.35, 0.8, MD.seatCorner[1] - 0.35, MD.seatCorner[1] + 0.35, 'mdSofa', B);

  // simple planters
  mdBox(5.5, 6.8, 0, 0.5, -4.5, -3.2, 'mdPlant', B);
  mdBox(-6.5, -5.2, 0, 0.5, -3.8, -2.5, 'mdPlant', B);

  // far city silhouette (cheap, behind the view)
  // a series of simple blocks representing Madrid's skyline
  const cityY = -40;
  for (let i = 0; i < 18; i++) {
    const x = -40 + i * 4.5 + (i % 3) * 0.8;
    const h = 8 + (i % 5) * 4 + (i % 2) * 6;
    const z = -55 - (i % 4) * 3;
    mdBox(x, x + 3.2, cityY, cityY + h, z, z + 2.5, i % 4 === 0 ? 'mdCityLit' : 'mdCity', B);
  }
  // a slightly taller mass for the palace / cathedral direction
  mdBox(-8, 4, cityY, cityY + 22, -70, -66, 'mdSkyline', B);

  // warm lamps as point lights (kept under the 6-light budget)
  // (plights registered elsewhere in full places; this is the geometry base)
}

// Register the place
defineMadrid();
// Call mdBuild when the place loads (engine hook; full integration follows the pattern of other places)
