// ===================== 18 FINISH: EACH PLACE'S LAST TOUCH ON THE LIGHT (v120) =====================
// One table for the whole app. It runs every frame straight after LOC.envPost, on top of the place's own keyframes, and only moves numbers (no shader, texture or
// geometry work), so it costs nothing. Keys go by the sun's elevation, highest first; between two keys the values blend; a value left out means "no change".
//   tame   how far strong oranges are turned down towards gold and natural wood (uGrTame, 03), 0..1; one number for the place, or per key
//   ex     multiplies the exposure        hemi   multiplies the sky's fill light
//   gain   multiplies the grade's gain    sat    multiplies its saturation      con  multiplies its contrast     lift  added to its lift (graded places only)
//   soft   how early sunlit whites roll off (uGrSoft; the engine's own is 0.34): 1 keeps the texture in whitewash, marble and linen that would burn out
//   dusk   the night sky's own deep blue (uDuskK), 0..1.5: sky, water, haze and glass all get it
// window.__noFinish = 1 turns it off for before-and-after renders
const FINISH = {
  orient: { order: 1, tame: 0.5, keys: [{ el: 0 }, { el: -10, dusk: 0.8 }] },
  library: { order: 1, tame: 0.5, soft: 0.5, keys: [{ el: 0, gain: [1, 1, 1.02] }, { el: -8, dusk: 1, gain: [0.98, 1, 1.02] }] },
  aurora: { tame: 0.6, soft: 0.7, keys: [{ el: 14 }, { el: 3, soft: 0.36, tame: 0.35, ex: 1.05 }, { el: -3, soft: 0.4, tame: 0.4 }, { el: -9, dusk: 1, ex: 1.12 }] },
  riad: { order: 1, tame: 0.55, soft: 1, keys: [{ el: 12, gain: [1.02, 1.01, 0.95], ex: 1.05 }, { el: 1 }, { el: -8, dusk: 1.2, ex: 1.15, hemi: 1.3, gain: [1, 1.04, 0.95] }] },
  santorini: { order: 1, tame: 0.5, soft: 1.1, keys: [{ el: 1 }, { el: -8, dusk: 1.3, ex: 1.25, hemi: 1.3 }] },
  paris: { order: 1, tame: 0.5, keys: [{ el: 30, ex: 1.12, hemi: 1.15 }, { el: 1, hemi: 1.1 }, { el: -8, dusk: 1, ex: 1.05 }] },
  lisbon: { order: 1, tame: 0.35, soft: 0.7, keys: [{ el: 20, gain: [1.035, 1.0, 0.955], ex: 1.06 }, { el: 0, gain: [1.02, 1, 0.98] }, { el: -8, dusk: 1 }] },
  venice: { order: 1, tame: 0.75, soft: 1, keys: [{ el: 5, sat: 0.95, ex: 1.08 }, { el: 0 }, { el: -8, dusk: 1.1, ex: 1.05, hemi: 1.2 }] },
  maldives: { order: 1, tame: 0.45, soft: 0.6, keys: [{ el: 30, con: 1.09, sat: 1.1 }, { el: 8, con: 1.02 }, { el: -8, hemi: 1.15, ex: 1.18 }] },
  lyngen: { order: 1, tame: 0.75, soft: 0.6, keys: [{ el: -4, ex: 1.15, con: 1.03 }, { el: -7, ex: 1.1 }, { el: -12, sat: 0.78, ex: 1.15 }] },
  exeter: { order: 1, tame: 0.3, soft: 1, keys: [{ el: 5, ex: 1.05, gain: [1.02, 1, 0.98] }, { el: -8, dusk: 0.8, ex: 1.1 }] },
  capri: { tame: 0.45, soft: 0.7, keys: [{ el: 30, ex: 1.06, con: 1.03 }, { el: 1 }, { el: -8, dusk: 1.4, ex: 1.3, hemi: 1.5 }] },
  conservatory: { tame: 0.4, soft: 0.5, keys: [{ el: 5, ex: 1.08, sat: 0.92 }, { el: -2, ex: 1.1 }, { el: -8, dusk: 1.4, ex: 1.28, hemi: 1.5 }] },
  paraty: { order: 1, tame: 0.55, soft: 0.95, keys: [{ el: 4 }, { el: -8, dusk: 1.4, ex: 1.12, hemi: 1.4 }] },
  farme: { soft: 1.1, tame: 0.2, keys: [{ el: 30, ex: 1.04 }, { el: 11, soft: 0.42, tame: 0 }, { el: -3, soft: 0.42, tame: 0 }, { el: -8, soft: 0.42, ex: 1.25, hemi: 1.2 }] },
  margutta: { tame: 0.35, soft: 0.5, keys: [{ el: 2 }, { el: -8, ex: 1.12, dusk: 0.25 }] },
  zermatt: { tame: 0.45, soft: 1.1, keys: [{ el: 5 }, { el: -8, dusk: 0.7, ex: 1.1 }] },
  newyork: { tame: 0.3, soft: 0.4, keys: [{ el: 35, soft: 0.65, ex: 1.03 }, { el: 12, soft: 0.36, sat: 1.06 }, { el: -8, soft: 0.36, ex: 1.12, gain: [1.02, 1, 0.96] }] },
  madrid: { tame: 0.3, soft: 0.5, keys: [{ el: 0, ex: 1.03 }, { el: -8, dusk: 0.6, ex: 1.12 }] },
  eiffel: { order: 1, tame: 0.12, soft: 0.6, keys: [{ el: 5, ex: 1.03 }, { el: 0 }, { el: -8, tame: 0.3, dusk: 0.35, ex: 1.05 }] },
  tuscany: { tame: 0.25, soft: 0.45, keys: [{ el: 3 }, { el: -8, dusk: 0.5, ex: 1.12, hemi: 1.2 }] },
  beverly: { tame: 0.15, soft: 0.5, keys: [{ el: 2, ex: 1.04 }, { el: -8, ex: 1.08 }] },
  prague: { tame: 0.35, soft: 0.6, keys: [{ el: 12, ex: 1.05 }, { el: 4, ex: 1.2 }, { el: -6, ex: 1.05 }] },
  kyoto: { tame: 0.25, soft: 0.5, keys: [{ el: 5 }, { el: 0, ex: 1.08 }, { el: -8, ex: 1.08, sat: 0.96 }] },
  versailles: { tame: 0.25, soft: 0.45, keys: [{ el: 30, ex: 1.12 }, { el: 10, ex: 1.03 }, { el: -8, ex: 1.05 }] },
  casuarina: { tame: 0.3, soft: 0.9, keys: [{ el: 12 }, { el: 1, ex: 0.9, sat: 0.86, soft: 1.1 }, { el: -6, ex: 0.98, sat: 0.92 }, { el: -13, dusk: 0.6, ex: 1.08 }] },
  dressing: { tame: 0.12, soft: 0.5, keys: [{ el: 0, ex: 1.28 }] },
  cappadocia: { tame: 0.25, soft: 0.5, keys: [{ el: 5 }, { el: -8, ex: 1.06 }] },
  keystone: { tame: 0.2, keys: [{ el: 0, ex: 1.08 }] },
  bangkok: { tame: 0.3, soft: 0.8, keys: [{ el: 0, ex: 1.1 }] },
  portocervo: { tame: 0.45, soft: 0.55, keys: [{ el: 35, soft: 0.9, sat: 0.82, ex: 0.96 }, { el: 18, sat: 0.86, ex: 1.03, gain: [1.04, 1, 0.94] }, { el: 1 }, { el: -8, dusk: 1.2, ex: 1.15, hemi: 1.3 }] },
  crimson: { tame: 0.4, soft: 0.6 }
};
function finishLook(el) {
  const U = SHU, F = FINISH[LOC.id]; if (F && F.order) finishOrder(); U.uGrTame.value = 0; U.uGrSoft.value = 0.34; U.uDuskK.value = 0; if (!F || window.__noFinish) return;
  U.uGrTame.value = F.tame || 0; U.uGrSoft.value = F.soft || 0.34; const K = F.keys; if (!K) return;
  let i = 0; while (i < K.length - 1 && el < K[i + 1].el) i++;
  const a = K[i], b = K[Math.min(i + 1, K.length - 1)], t = a === b ? 0 : clamp((a.el - el) / (a.el - b.el), 0, 1), f = t * t * (3 - 2 * t);
  const v = (k, d) => lerp(a[k] === undefined ? d : a[k], b[k] === undefined ? d : b[k], f), c = (k, d, j) => lerp(a[k] ? a[k][j] : d, b[k] ? b[k][j] : d, f);
  U.uGrTame.value = v('tame', F.tame || 0); U.uGrSoft.value = v('soft', F.soft || 0.34);
  const dk = U.uDuskK.value = v('dusk', 0) * (1 - 0.7 * U.uCloudDark.value); if (dk > 0) { const H = U.uDuskH.value, Z = U.uHazeCol.value; Z.r += H.r * dk; Z.g += H.g * dk; Z.b += H.b * dk; }
  renderer.toneMappingExposure *= v('ex', 1); hemi.intensity *= v('hemi', 1); U.uAmbCol.value.multiplyScalar(v('hemi', 1));
  if (U.uGrOn.value > 0.5) { const G = U.uGrGain.value, L = U.uGrLift.value;
    G.set(G.x * c('gain', 1, 0), G.y * c('gain', 1, 1), G.z * c('gain', 1, 2)); L.set(L.x + c('lift', 0, 0), L.y + c('lift', 0, 1), L.z + c('lift', 0, 2));
    U.uGrSat.value *= v('sat', 1); U.uGrCon.value *= v('con', 1); }
}
// Draw order (order: 1): solid things near you go first, the room's shell and the view last, so what is hidden behind them is never shaded. Same picture, less work.
// Every solid mesh is scored by its area's mean distance from the eye (48 samples), re-scored after a 1.2 m move, into five bands (within a band three still groups by shader).
var FORD = { id: '', L: null, at: null, n: 0 };
function finishOrder(force) {
  if (window.__noOrder || window.__skyLastN === undefined) return;   // only once everything is built (skyLast has run)
  if (FORD.id !== LOC.id || !FORD.L) { FORD.id = LOC.id; FORD.at = null; const L = FORD.L = [], v = new THREE.Vector3(), w = new THREE.Vector3(), c = new THREE.Vector3(); scene.updateMatrixWorld();
    scene.traverse(o => { if (!o.isMesh || o === skyMesh || o.renderOrder || !o.material || !o.geometry || !o.geometry.attributes.position) return; const ms = Array.isArray(o.material) ? o.material : [o.material];
      if (ms.some(m => !m || m.transparent || m.depthWrite === false || m.depthTest === false)) return;
      const g = o.geometry, P = g.attributes.position, I = g.index, n = Math.floor((I ? I.count : P.count) / 3); if (!n) return; const S = [], st = Math.max(1, Math.floor(n / 48)), ix = k => I ? I.getX(k) : k;
      for (let t = 0; t < n; t += st) { const a = ix(t * 3), b = ix(t * 3 + 1), d = ix(t * 3 + 2); v.fromBufferAttribute(P, a).applyMatrix4(o.matrixWorld); w.fromBufferAttribute(P, b).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(P, d).applyMatrix4(o.matrixWorld);
        const mx = (v.x + w.x + c.x) / 3, my = (v.y + w.y + c.y) / 3, mz = (v.z + w.z + c.z) / 3; w.sub(v); c.sub(v); S.push([mx, my, mz, w.cross(c).length() + 1e-7]); }
      L.push({ o, S, d: 0 }); }); }
  const p = camera.position; if (!force && FORD.at && FORD.at.distanceToSquared(p) < 1.44) return; FORD.at = p.clone();
  for (const e of FORD.L) { let s = 0, a = 0; for (const q of e.S) { const dx = q[0] - p.x, dy = q[1] - p.y, dz = q[2] - p.z; s += q[3] * Math.sqrt(dx * dx + dy * dy + dz * dz); a += q[3]; } e.d = s / a; }
  const Q = FORD.L.map(e => e.d).sort((a, b) => a - b), n = Q.length, cut = [0.2, 0.4, 0.6, 0.8].map(k => Q[Math.floor(n * k)]);
  for (const e of FORD.L) { let b = 0; while (b < 4 && e.d >= cut[b]) b++; e.o.renderOrder = 0.1 + b * 0.1; } FORD.n++;
}
