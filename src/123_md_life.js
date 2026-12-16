// ===================== 123 MADRID: LIFE (golden hour, lighting, city glow) =====================
// Late golden hour / early blue hour. Budget: ≤6 point lights total for the place.
const MD_LOOK = [
  { el: 12, Kn: 0.25, Ti: 0.04, ex: 1.05, am: 1.05, Gc: 3.2, Bw: 0.08, Zr: 0.48, Up: 0.15, gain: [1.06, 1.0, 0.92], lift: [0.01, 0.006, 0.008], gam: [1, 1, 1], sat: 1.14, con: 1.05, k: 0.55, A: '#f4d0a0', B: '#c8d0e0', C: '#a8c0e0', D: '#78a0d4' },
  { el: 4, Kn: 0.2, Ti: 0.1, ex: 1.12, am: 1.15, Gc: 4.5, Bw: 0.07, Zr: 0.52, Up: 0.35, gain: [1.08, 0.99, 0.9], lift: [0.016, 0.008, 0.012], gam: [1, 1, 1], sat: 1.16, con: 1.06, k: 0.75, A: '#f0a060', B: '#b8a8c0', C: '#b0b8d0', D: '#80a0cc' },
  { el: 0, Kn: 0.18, Ti: 0.18, ex: 1.2, am: 1.3, Gc: 5.5, Bw: 0.06, Zr: 0.55, Up: 0.55, gain: [1.05, 0.98, 0.9], lift: [0.02, 0.008, 0.022], gam: [1, 1, 1], sat: 1.15, con: 1.05, k: 0.85, A: '#e88850', B: '#a890b0', C: '#c8a0a8', D: '#90a0c8' },
  { el: -4, Kn: 0.28, Ti: 0.08, ex: 1.15, am: 1.4, Gc: 2.5, Bw: 0.05, Zr: 0.4, Up: 0.2, gain: [1.02, 0.98, 1.0], lift: [0.012, 0.01, 0.036], gam: [1, 1, 1], sat: 1.12, con: 1.04, k: 0.88, A: '#c08070', B: '#5860a8', C: '#5070b8', D: '#2848a0' },
  { el: -10, Kn: 0.35, Ti: 0, ex: 1.08, am: 1.5, Gc: 0.4, Bw: 0.04, Zr: 0.35, Up: 0.05, gain: [1.0, 0.99, 1.0], lift: [0.01, 0.012, 0.03], gam: [1, 1, 1], sat: 1.05, con: 1.06, k: 0.9, A: '#5a4a50', B: '#2c3a70', C: '#1c3060', D: '#0c1828' }
];
function mdLin(h) { const c = new THREE.Color(h); c.convertSRGBToLinear(); return [c.r, c.g, c.b]; }
for (const L of MD_LOOK) for (const k of ['A', 'B', 'C', 'D']) if (typeof L[k] === 'string') L[k] = mdLin(L[k]);
function mdLookAt(el) {
  const K = MD_LOOK; let i = 0; while (i < K.length - 2 && el < K[i + 1].el) i++;
  const a = K[i], b = K[i + 1], t = clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const mix = (x, y) => Array.isArray(x) ? x.map((v, j) => v + (y[j] - v) * f) : x + (y - x) * f, o = {};
  for (const k in a) o[k] = mix(a[k], b[k]); return o;
}
function mdEnvPost(el, sd, dt) {
  // minimal hook so the place can drive grade and a couple of lights when the engine calls it
  const LK = mdLookAt(el);
  if (typeof SHU !== 'undefined' && SHU.uArtK) {
    SHU.uArtK.value = LK.k; SHU.uArtA.value.setRGB(...LK.A); SHU.uArtB.value.setRGB(...LK.B);
    SHU.uArtC.value.setRGB(...LK.C); SHU.uArtD.value.setRGB(...LK.D); SHU.uArtGc.value = LK.Gc;
    SHU.uArtBw.value = LK.Bw; SHU.uArtZr.value = LK.Zr; SHU.uArtUp.value = LK.Up; SHU.uArtTi.value = LK.Ti; SHU.uArtKn.value = LK.Kn;
  }
  // terrace lamps (two of the allowed lights) — warm pools at the seating
  if (!MD.lamp1) {
    MD.lamp1 = new THREE.PointLight(0xffb060, 0, 6, 1.6); MD.lamp1.position.set(MD.seatView[0], 1.6, MD.seatView[1]); scene.add(MD.lamp1);
    MD.lamp2 = new THREE.PointLight(0xffc080, 0, 5, 1.5); MD.lamp2.position.set(MD.seatCorner[0], 1.4, MD.seatCorner[1]); scene.add(MD.lamp2);
  }
  const dark = clamp(1 - sstep(-2, 6, el), 0, 1);
  MD.lamp1.intensity = 0.35 * dark; MD.lamp2.intensity = 0.28 * dark;
  if (MATS.mdLamp) MATS.mdLamp.emissiveIntensity = 0.3 + 0.7 * dark;
  if (MATS.mdCityLit) MATS.mdCityLit.emissiveIntensity = 0.15 + 0.45 * dark;
}
function mdAfterMerge() {
  SCENV.ok = true;
  // two more budget lights if needed later; for now the two lamps + sun/hemi cover the scene
  MD.ready = true;
}
