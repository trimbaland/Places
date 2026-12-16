// ===================== 121 MADRID ROOFTOP (scaffold) =====================
// A luxury rooftop terrace in central Madrid at late golden hour / early blue hour,
// looking west/southwest across the city toward the Royal Palace and Almudena Cathedral.
// World: terrace floor y = 0; -Z faces roughly southwest (the view); city drops away below.
const MD = { BEAR: 220, H: 2.8, TER: { x0: -8, x1: 8, z0: -6, z1: 4 }, seat1: [2.2, -2.8], seat2: [-1.5, -1.2], ready: false };

function defineMadrid() {
  defineLoc({
    id: 'madrid',
    name: 'Madrid Rooftop',
    short: 'Madrid',
    brand: 'Rooftop',
    blurb: 'A terrace above the city at golden hour, looking toward the Royal Palace.',
    spotIds: ['view', 'table', 'corner'],
    // placeholders for full implementation
  });
}

// Basic terrace geometry (to be expanded with real materials, city, seating, plants)
function mdBuild() {
  if (MD.ready) return;
  MD.ready = true;
  const B = SB;
  // simple floor
  const floor = new THREE.PlaneGeometry(MD.TER.x1 - MD.TER.x0, MD.TER.z1 - MD.TER.z0);
  floor.rotateX(-Math.PI / 2);
  B.add(floor, 'mdFloor', mtx(0, 0.01, (MD.TER.z0 + MD.TER.z1) / 2));
  // low parapet
  // (full city, furniture, lighting, sound to follow)
}

// Hook into the place system (minimal; full defineLoc + init later)
defineMadrid();
