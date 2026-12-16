// ===================== 122 MADRID: the city under the terrace =====================
// Near blocks use Ollie's façade tiles (one photo per face). The palace and the Almudena
// dome are hand-shaped. Past ~80 m everything is a flat band. No extra point lights.
function mdRand(seed) {
  let a = seed % 2147483646; if (a < 1) a += 2147483646;
  return () => { a = a * 16807 % 2147483647; return (a - 1) / 2147483646; };
}

function mdCityBuild() {
  const B = SB, GY = -24, R = mdRand(41);
  const faces = ['mdOchre', 'mdLime', 'mdBrick', 'mdStucco', 'mdDark', 'mdWin', 'mdPalace'];
  // the street immediately under the rail, then a canyon, then blocks
  mdBox(-40, 40, GY, GY + 0.12, -18, -11.5, 'mdStreet', B);
  mdBox(-40, 40, GY, GY + 0.12, -34, -28, 'mdStreet', B);
  mdBox(-2, 2, GY, GY + 0.12, -40, -11, 'mdStreet', B);
  for (let i = 0; i < 8; i++) {
    const x = -28 + (i % 4) * 16 + R() * 2;
    const z = -22 - Math.floor(i / 4) * 16;
    const w = 7 + R() * 5, d = 6 + R() * 3, h = 8 + R() * 14;
    const mat = faces[Math.floor(R() * faces.length)];
    const lit = R() < 0.35 ? 'mdWin' : mat;
    mdBox(x, x + w, GY, GY + h, z, z + d, lit, B);
    mdBox(x - 0.15, x + w + 0.15, GY + h, GY + h + 0.35, z - 0.1, z + d + 0.1, 'mdRoof', B);
    if (R() < 0.6) mdBox(x + w * 0.3, x + w * 0.3 + 0.7, GY + h + 0.35, GY + h + 1.6, z + d * 0.4, z + d * 0.4 + 0.7, 'mdBrick', B);
    // a neighbour terrace: a few chairs as dots, not hero geometry
    if (R() < 0.5) mdBox(x + 1, x + 1.5, GY + h + 0.35, GY + h + 0.7, z + 0.4, z + 0.9, 'mdDark', B);
  }
  // taller modern slabs off to the sides, still one box each
  mdBox(-36, -30, GY, GY + 38, -48, -42, 'mdDark', B);
  mdBox(26, 32, GY, GY + 32, -44, -38, 'mdWin', B);
  // Royal Palace: long façade, central pavilion, balustrade
  mdBox(-16, 18, GY, GY + 16, -68, -58, 'mdPalace', B);
  mdBox(-6, 8, GY + 16, GY + 22, -66, -60, 'mdLime', B);
  mdBox(-16, 18, GY + 16, GY + 16.6, -68.2, -57.6, 'mdStone', B);
  for (let i = 0; i < 9; i++) mdBox(-14 + i * 3.4, -13.2 + i * 3.4, GY + 16.6, GY + 17.5, -68.1, -67.7, 'mdStone', B);
  // Almudena: drum and dome just east of the palace mass (to the right of the view)
  mdBox(14, 24, GY, GY + 14, -64, -56, 'mdLime', B);
  B.add(cylG(4.2, 4.6, 6, 20), 'mdLime', mtx(19, GY + 17, -60));
  B.add(new THREE.SphereGeometry(4.4, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), 'mdStone', mtx(19, GY + 20, -60));
  B.add(cylG(0.35, 0.5, 3.2, 8), 'mdStone', mtx(19, GY + 26.2, -60));
  // nearby roofs at the foot of our building, with tanks and chimneys
  mdBox(-22, -10, -6.5, -4.2, -16, -9, 'mdRoof', B);
  mdBox(10, 22, -8.2, -5.5, -15, -9, 'mdStucco', B);
  mdBox(-20, -16, -4.2, -2.4, -14, -11, 'mdDark', B);
  mdBox(14, 16.2, -5.5, -3.8, -13, -11.2, 'mdBrick', B);
  // street lamps: emissive only
  for (let i = 0; i < 7; i++) {
    const x = -18 + i * 6;
    mdBox(x - 0.06, x + 0.06, GY, GY + 4.2, -14.7, -14.55, 'mdMetal', B);
    B.add(new THREE.SphereGeometry(0.14, 8, 6), 'mdBulb', mtx(x, GY + 4.25, -14.6));
    halo(x, GY + 4.3, -14.6, 0.55, [1, 0.82, 0.5], 2);
  }
  // Sierra de Guadarrama, a cheap ridge on the horizon
  mdBox(-220, 220, -8, 18, -210, -190, 'mdRidge', B);
  const band = new THREE.PlaneGeometry(420, 40); band.translate(0, 20, 0);
  B.add(band, 'mdSkyBand', mtx(0, 0, -230));
}

function mdCityLife() {
  const GY = -24;
  MD.cars = [];
  const cols = [0x1c1a18, 0x8a3030, 0xc8c4bc, 0x243048];
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(boxG(1.7, 0.55, 0.85), MATS.mdCar);
    body.position.y = 0.45; g.add(body);
    const cab = new THREE.Mesh(boxG(0.9, 0.4, 0.75), MATS.mdWin);
    cab.position.set(-0.1, 0.85, 0); g.add(cab);
    const hl = new THREE.Mesh(boxG(0.08, 0.1, 0.5), MATS.mdHead);
    hl.position.set(0.85, 0.4, 0); g.add(hl);
    g.position.set(-16 + i * 7, GY + 0.15, -14.2);
    const mat = MATS.mdCar.clone(); mat.color = new THREE.Color(cols[i % cols.length]); body.material = mat;
    scene.add(g);
    MD.cars.push({ g: g, z: -14.2 - (i % 2) * 16, dir: i % 2 ? -1 : 1, v: 2.2 + i * 0.35 });
  }
}

function mdCityUpdate(dt) {
  const cars = MD.cars; if (!cars) return;
  for (const c of cars) {
    c.g.position.x += c.dir * c.v * dt;
    if (c.g.position.x > 24) c.g.position.x = -24;
    if (c.g.position.x < -24) c.g.position.x = 24;
    c.g.position.z = c.z;
    c.g.rotation.y = c.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
  }
}
