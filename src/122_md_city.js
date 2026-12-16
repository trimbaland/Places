// ===================== 122 MADRID: CITY (blocks, streets, palace mass — cheap, instanced-friendly) =====================
// Far city that rewards looking down. All geometry is simple boxes; no shadows, no extra lights.
function mdCityBuild() {
  const B = SB;
  const cityY = -32;
  // denser street grid
  for (let z = -50; z > -80; z -= 8) {
    mdBox(-22, 22, cityY, cityY + 0.15, z, z + 0.8, 'mdStreet', B);
  }
  for (let x = -18; x < 18; x += 9) {
    mdBox(x, x + 0.8, cityY, cityY + 0.15, -80, -30, 'mdStreet', B);
  }
  // building blocks with variation and occasional lit faces
  for (let i = 0; i < 36; i++) {
    const col = i % 6;
    const row = Math.floor(i / 6);
    const x = -20 + col * 7.2 + (row % 2) * 0.4;
    const z = -42 - row * 6.5;
    const h = 5 + (i % 7) * 2.8 + (col === 2 || col === 4 ? 6 : 0);
    const lit = (i % 6 === 0) || (i % 11 === 0);
    mdBox(x, x + 4.8, cityY, cityY + h, z, z + 3.4, lit ? 'mdCityLit' : 'mdCity', B);
  }
  // Royal Palace / Almudena mass (view direction)
  mdBox(-9, 11, cityY, cityY + 28, -72, -64, 'mdSkyline', B);
  mdBox(-3, 5, cityY + 28, cityY + 42, -70, -66, 'mdSkyline', B);
  // a few taller modern towers further left
  mdBox(-16, -12, cityY, cityY + 34, -58, -54, 'mdCity', B);
  mdBox(14, 18, cityY, cityY + 30, -55, -51, 'mdCity', B);
}
