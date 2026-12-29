// ===================== 70 EXETER ROUGEMONT: PHOTOSHOOT PLANNER (Ollie's seven shots: a posed 1.73 m stand-in for each, the desktop tripod with its ring light or the hand-held phone, and what the phone frames) =====================
// Ollie is 1.73 m. The stand-in is jointed like an artist's mannequin with standard proportions for that height: eyes 1.62, shoulders 1.415, elbows 1.09,
// wrists 0.84, hip joints 0.905, knees 0.495, ankles 0.075 (standing). Poses are written in world coordinates: the pelvis (centre, up, forward), the spine,
// the head's facing, and each limb as a wrist or ankle target (two-bone IK with a pole for the elbow or knee) or as segment directions; 'wl'/'pl' give
// targets and poles in the pelvis frame (x = his left, y = up, z = forward) instead. Each shot's group (figure, tripod or hand-held phone, frame lines,
// label, and a ghost of the desk chair where it has to be moved) is baked into a few merged meshes and shown or hidden as a whole.
// The phone is Ollie's Galaxy S24 (147 x 70.6 x 7.6 mm) in portrait, shooting the default 3:4. Its rear lenses sit in a column at the top corner: the 13 mm
// ultrawide, the 24 mm main (85°; '2x' is a crop of it, 48 mm) and the 67 mm 3x telephoto. 35 mm-equivalent focal lengths fix the diagonal, so a 3:4
// frame is 2·atan(17.31/f) tall and 2·atan(12.98/f) wide: 1x 71.6° x 56.8°, 2x 39.7° x 30.3°, 3x 28.9° x 21.9°. The desktop tripod holds it in a 16 cm
// ring light, ring centre 25 cm above the surface it stands on.
const PSB = { hipW: 0.09, hipDn: 0.03, thigh: 0.41, shin: 0.42, spine0: 0.05, shoulder: 0.43, neck: 0.47, shW: 0.185, upper: 0.31, fore: 0.255, TH: 0.25,
  PW: 0.0706, PH: 0.147, PT: 0.0076, LX: 0.021, LY: { 0.6: 0.057, 1: 0.0415, 2: 0.0415, 3: 0.026 } };
const psLens = z => { const f = z >= 3 ? 67 : z < 1 ? 13 : 24 * z; return { f, v: 2 * Math.atan(17.31 / f) * 180 / PI, h: 2 * Math.atan(12.98 / f) * 180 / PI, name: z >= 3 ? '3x telephoto (67 mm)' : z < 1 ? '0.6x ultrawide (13 mm)' : z === 2 ? '2x (48 mm crop of the main camera)' : '1x main camera (24 mm)' }; };
const PS_MIRRORS = [{ x: 0.026, z0: 0.445, z1: 0.995, y0: 1.105, y1: 1.955 }, { x: 0.026, z0: 4.605, z1: 5.155, y0: 1.125, y1: 1.875 }];
const PS = { on: [], groups: [], hits: [], shots: [], spots: [], ghosts: [], lines: [], labels: [], ringL: null, cur: -1, built: false, prev: null, prevI: -1 };
const PS_COL = [0xe8705a, 0x2fa59a, 0xe0a52e, 0x9a6ad6, 0x4f9f4a, 0x3b7fd1, 0xd45d8f];
const PS_SHOTS = [
  { n: 'Desk mirror', tip: 'Desk mirror selfie: stand right at the desk, toes about 15 cm from its front edge and in line with the mirror, with the desk chair slid along to the TV end. Hold the phone in your right hand in front of your face, about 60 cm from the mirror, and tilt it down a little so the phone sits near the top of the frame. At 2x the mirror fills the photo, from the phone down to mid-thigh, with the bed, mural and lamp behind you. Desk lamp and ceiling light on. S24: 2x.',
    hand: { at: [0.615, 1.6, 0.7], aim: [0.025, 1.45, 0.72] }, zoom: 2, mirror: 0, chairAt: [0.62, 1.62, -PI / 2 + 0.4], label: [0.84, 1.98, 0.74], walk: [1.15, 0.95],
    fig: { p: [0.84, 0.935, 0.74], up: [0, 1, 0], fwd: [-1, 0, 0], head: [-1, -0.12, 0.0],
      armR: { w: [0.655, 1.5, 0.705], pole: [0.2, -1, -0.8], h: [-0.25, 1, -0.02] }, armL: { w: [0.86, 0.86, 0.96], pole: [0.4, 0, 0.1] },
      legR: { w: [0.84, 0.075, 0.65], pole: [-1, 0, 0] }, legL: { w: [0.79, 0.12, 0.86], pole: [-1, 0.2, 0.1] }, foot: [-1, 0, 0] } },
  { n: 'Bathroom mirror', tip: 'Bathroom mirror selfie: stand at the basin, toes about 15 cm from its front, and hold the phone over the basin about 60 cm from the lit mirror, at face height in your right hand, tilted down slightly. At 2x the mirror fills the photo from the phone down to your hips, with the shower behind your shoulder; the basin cuts you off at the towel. (At 1x you get the whole mirror, with the shower glass and the towel shelf either side.) Mirror light on. S24: 2x.',
    hand: { at: [0.625, 1.6, 4.86], aim: [0.025, 1.47, 4.88] }, zoom: 2, mirror: 1, label: [0.86, 1.98, 4.9], towel: true, walk: [1.1, 4.9],
    fig: { p: [0.86, 0.935, 4.9], up: [0, 1, 0], fwd: [-1, 0, 0], head: [-1, -0.1, 0.02],
      armR: { w: [0.665, 1.5, 4.865], pole: [0.2, -1, -0.8], h: [-0.25, 1, -0.02] }, armL: { w: [0.81, 0.9, 5.09], pole: [0.5, 0, 0.4] },
      legR: { w: [0.87, 0.075, 4.8], pole: [-1, 0, 0] }, legL: { w: [0.86, 0.075, 5.0], pole: [-1, 0, 0] }, foot: [-1, 0, 0] } },
  { n: 'Bed edge', tip: 'Bed edge lean: perch on the foot of the bed with your hips about 18 cm in from the end and 30 cm towards the window from the middle. Hands planted 35 cm behind you, knees apart, head turned to the window. Tripod on the desk, halfway along between the tea tray and the phone, aimed at your middle from 1.4 m. Slide the desk chair along to the TV end. At 1x you are in the photo head to toe, with the headboard and a reading lamp behind you; 2x from the desk would cut you off at the thighs. S24: 1x, 10-second timer.',
    tri: { at: [0.3, 0.752, 0.76], aim: [1.5, 0.74, 1.2] }, zoom: 1, chairAt: [0.62, 1.62, -PI / 2 + 0.4], label: [1.72, 1.6, 1.32], walk: [1.15, 1.0],
    fig: { p: [1.6, 0.72, 1.32], up: [0.18, 1, -0.04], fwd: [-0.98, 0, 0.2], spine: [0.34, 0.94, -0.07], head: [-0.45, -0.05, -0.88],
      armL: { wl: [0.27, -0.01, -0.39], pl: [1, 0, -0.5], h: [0.9, -0.3, 0.15] }, armR: { wl: [-0.27, -0.01, -0.39], pl: [-1, 0, -0.5], h: [0.9, -0.3, -0.15] },
      legL: { w: [1.12, 0.08, 1.56], pole: [-0.6, 0.8, 0.4] }, legR: { w: [1.13, 0.08, 1.07], pole: [-0.6, 0.8, -0.4] }, foot: [-1, 0, 0.1] } },
  { n: 'Full length', tip: 'Full length by the window: stand in front of the left drape, 50 cm out from the window wall, between the desk and the bed. Right hand behind your head, weight on your right leg, head down. Put the desk chair against the bathroom wall facing you, with the tripod on its seat (lens about 80 cm up, 3.1 m away). S24: 2x (at 1x you would be small in the frame), 10-second timer.',
    tri: { at: [1.15, 0.4975, 3.58], aim: [1.15, 0.92, 0.5] }, zoom: 2, chair: [1.15, 3.58, PI], chairAt: [1.15, 3.58, PI], label: [1.15, 1.98, 0.5],
    fig: { p: [1.15, 0.93, 0.5], up: [0.04, 1, 0], fwd: [0.25, 0, 1], head: [0.35, -0.6, 0.72],
      armR: { w: [1.1, 1.73, 0.43], pole: [-1, 0.6, 0.1], h: [0.9, 0.2, -0.2] }, armL: { w: [1.36, 0.86, 0.47], pole: [0, 0, -1] },
      legR: { w: [1.06, 0.075, 0.46], pole: [0, 0, 1] }, legL: { w: [1.28, 0.11, 0.6], pole: [0.2, 0.2, 1] }, foot: [0.2, 0, 1] } },
  { n: 'TV wall', tip: 'TV wall three-quarter: stand in front of the TV, 1 m out from the wall, body turned towards the window, hands in your pockets. Tripod on the right bedside table (the corridor side), lens about 86 cm up and 2.2 m away. The foot of the bed crops you at mid-thigh, which matches this shot. S24: 2x, timer.',
    tri: { at: [3.14, 0.555, 2.76], aim: [0.98, 1.2, 2.02] }, zoom: 2, label: [0.98, 1.98, 2.02],
    fig: { p: [0.98, 0.935, 2.02], up: [0, 1, 0], fwd: [0.95, 0, -0.3], twist: 10, headL: [0.5, -0.22, 0.84],
      armL: { wl: [0.17, -0.13, 0.05], pl: [0.6, 0, -1] }, armR: { wl: [-0.17, -0.13, 0.05], pl: [-0.6, 0, -1] },
      legR: { wl: [-0.1, -0.86, 0.0], pl: [0, 0, 1] }, legL: { wl: [0.15, -0.82, 0.12], pl: [0, 0.3, 1] }, footLoc: { L: [0.3, 0, 1], R: [-0.1, 0, 1] } } },
  { n: 'Bed recline', tip: 'Bed recline close-up: sit back against the pillows on the corridor side of the bed, left knee up, right hand behind your head, head turned to the window. Put the desk chair at the corridor-side corner of the bed, about 50 cm out from the foot corner, angled at the pillows, with the tripod on its seat (lens about 80 cm up, 1.2 m from your chest), so the photo runs from your hips up to your head. Bedside lamps on. S24: 2x, timer.',
    tri: { at: [1.95, 0.4975, 2.85], aim: [2.78, 1.16, 1.98] }, zoom: 2, chair: [1.95, 2.85, 2.4], chairAt: [1.95, 2.85, 2.4], walk: [1.6, 3.1], label: [2.75, 1.6, 1.98],
    fig: { p: [2.6, 0.76, 1.98], up: [0.8, 0.6, 0], fwd: [-0.6, 0.8, 0], spine: [0.7, 0.71, 0], head: [-0.5, 0.35, -0.8],
      armR: { w: [3.06, 1.33, 1.93], pole: [-0.3, 0.9, -1], h: [0.2, 0.3, 1] }, armL: { w: [2.55, 0.79, 2.27], pole: [0.3, -1, 0.6], h: [-0.9, -0.2, 0.2] },
      legL: { w: [1.78, 0.75, 2.08], pole: [0, 1, 0] }, legR: { w: [2.12, 0.74, 1.86], pole: [0, 1, 0] }, foot: { L: [-0.3, 0.95, 0], R: [-1, 0.05, 0] } } },
  { n: 'Lying close-up', tip: 'Lying close-up: lie on your front with your head towards the foot of the bed, chin on your right hand, propped on your elbows, feet up. Put the desk chair at the foot of the bed facing you, with the tripod on its seat (lens about 80 cm up, 90 cm from your face). The headboard, both lamps and the mural sit behind you. S24: 2x, timer.',
    tri: { at: [1.08, 0.4975, 1.55], aim: [1.95, 1.1, 1.52] }, zoom: 2, chair: [1.08, 1.55, PI / 2], chairAt: [1.08, 1.55, PI / 2], label: [2.2, 1.45, 1.55],
    fig: { p: [2.48, 0.77, 1.55], up: [-1, 0.1, 0], fwd: [0, -1, 0], spine: [-0.85, 0.52, 0], head: [-1, -0.1, 0.12],
      armR: { w: [1.93, 0.97, 1.42], pole: [0.3, -1, -0.4], h: [0.05, 1, 0.22] }, armL: { w: [1.78, 0.73, 1.75], pole: [0.4, -1, 0], h: [-1, 0, 0.1] },
      legL: { w: [2.83, 1.12, 1.68], pole: [1, -0.25, 0] }, legR: { w: [2.95, 1.05, 1.42], pole: [1, -0.25, 0] }, foot: { L: [-0.15, 1, 0.05], R: [0, 1, -0.05] } } }];
// ---------- the stand-in ----------
function psFigure(B, M, Mp, d) {
  const v = a => new THREE.Vector3(a[0], a[1], a[2]), P = v(d.p), up = v(d.up).normalize(), Y = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  const fwd = v(d.fwd); fwd.sub(up.clone().multiplyScalar(fwd.dot(up))).normalize(); const lat = up.clone().cross(fwd).normalize();   // lat: his left
  const L = a => new THREE.Vector3().addScaledVector(lat, a[0]).addScaledVector(up, a[1]).addScaledVector(fwd, a[2]), LP = a => L(a).add(P);
  const ball = (c, r, m) => B.add(new THREE.SphereGeometry(r, 14, 10), m || M, new THREE.Matrix4().makeTranslation(c.x, c.y, c.z));
  const ell = (c, rx, ry, rz, X, Yb, Z, m) => { const g = new THREE.SphereGeometry(1, 18, 12); g.scale(rx, ry, rz); B.add(g, m || M, new THREE.Matrix4().makeBasis(X, Yb, Z).setPosition(c)); };
  const cap = (a, b, r0, r1) => { const dv = b.clone().sub(a), l = dv.length(); if (l < 1e-4) return; const g = new THREE.CylinderGeometry(r1, r0, l, 14, 1, true); g.translate(0, l / 2, 0);
    B.add(g, M, new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(Y, dv.normalize()), one)); ball(a, r0); ball(b, r1); };
  const perpBasis = (dir, ref) => { const y = dir.clone().normalize(); let z = ref.clone().sub(y.clone().multiplyScalar(ref.dot(y))); if (z.lengthSq() < 1e-6) z = new THREE.Vector3(1, 0, 0).cross(y); z.normalize(); return [y.clone().cross(z), y, z]; };
  // pelvis, abdomen, chest, shoulder girdle
  ell(P, 0.165, 0.1, 0.118, lat, up, fwd);
  const s = d.spine ? v(d.spine).normalize() : up.clone(); const latC = lat.clone().sub(s.clone().multiplyScalar(lat.dot(s))).normalize(); if (d.twist) latC.applyAxisAngle(s, d.twist * PI / 180);
  const fwdC = latC.clone().cross(s).normalize(), base = P.clone().addScaledVector(up, PSB.spine0), at = k => base.clone().addScaledVector(s, k);
  ell(at(0.15), 0.135, 0.13, 0.1, latC, s, fwdC); ell(at(0.31), 0.165, 0.15, 0.115, latC, s, fwdC); ell(at(0.4), 0.205, 0.06, 0.085, latC, s, fwdC);
  const shC = at(PSB.shoulder), sh = { L: shC.clone().addScaledVector(latC, PSB.shW), R: shC.clone().addScaledVector(latC, -PSB.shW) };
  // neck and head (a nose shows which way the face points)
  const nb = at(PSB.neck), hf = d.headL ? L(d.headL).normalize() : d.head ? v(d.head).normalize() : fwdC.clone(); const hu = s.clone().sub(hf.clone().multiplyScalar(s.dot(hf))).normalize(), hl = hu.clone().cross(hf).normalize();
  const hc = nb.clone().addScaledVector(s, 0.06).addScaledVector(hu, 0.1).addScaledVector(hf, 0.015); cap(nb.clone().addScaledVector(s, -0.02), nb.clone().addScaledVector(s, 0.07), 0.055, 0.05);
  ell(hc, 0.078, 0.115, 0.1, hl, hu, hf); ell(hc.clone().addScaledVector(hf, 0.094).addScaledVector(hu, -0.012), 0.017, 0.028, 0.02, hl, hu, hf);
  // two-bone limbs
  const ik = (S, T, L1, L2, pole) => { const dv = T.clone().sub(S), dir = dv.clone().normalize(), dd = clamp(dv.length(), Math.abs(L1 - L2) + 1e-3, L1 + L2 - 1e-3), a = (L1 * L1 - L2 * L2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
    let pv = pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))); if (pv.lengthSq() < 1e-6) pv = Y.clone().cross(dir); pv.normalize(); return [S.clone().addScaledVector(dir, a).addScaledVector(pv, h), S.clone().addScaledVector(dir, dd)]; };
  const limb = (S, o, L1, L2, r) => { let mid, end; if (o.w || o.wl) [mid, end] = ik(S, o.wl ? LP(o.wl) : v(o.w), L1, L2, o.pl ? L(o.pl) : v(o.pole || [0, -1, 0]));
    else { mid = S.clone().addScaledVector(v(o.u).normalize(), L1); end = mid.clone().addScaledVector(v(o.f).normalize(), L2); } cap(S, mid, r[0], r[1]); cap(mid, end, r[2], r[3]); return [mid, end]; };
  const out = { hc, hf, hu };
  for (const sd of ['L', 'R']) { const o = d['arm' + sd], [el, wr] = limb(sh[sd], o, PSB.upper, PSB.fore, [0.048, 0.04, 0.039, 0.029]); const hd = o.h ? v(o.h).normalize() : wr.clone().sub(el).normalize();
    const [X, Yh, Z] = perpBasis(hd, sd === 'L' ? lat : lat.clone().negate()); ell(wr.clone().addScaledVector(hd, 0.08), 0.045, 0.085, 0.022, X, Yh, Z); out['w' + sd] = wr; }
  for (const [sd, sg] of [['L', 1], ['R', -1]]) { const H = P.clone().addScaledVector(lat, sg * PSB.hipW).addScaledVector(up, -PSB.hipDn), o = d['leg' + sd], [kn, an] = limb(H, o, PSB.thigh, PSB.shin, [0.078, 0.056, 0.054, 0.036]);
    const fd = d.footLoc && d.footLoc[sd] ? L(d.footLoc[sd]) : v(d.foot && d.foot[sd] ? d.foot[sd] : Array.isArray(d.foot) ? d.foot : [fwd.x, 0, fwd.z]), fl = fd.normalize();
    // the top of the foot faces back up the shin; if the foot points along the shin (pointed toes), use the body's front instead
    const sdir = an.clone().sub(kn).normalize(); let fu = null; for (const c of [sdir.clone().negate(), fwd.clone().negate(), up.clone(), lat.clone()]) { const q = c.sub(fl.clone().multiplyScalar(c.dot(fl))); if (q.lengthSq() > 0.04) { fu = q.normalize(); break; } } const fx = fu.clone().cross(fl).normalize();
    ell(an.clone().addScaledVector(fl, 0.07).addScaledVector(fu, -0.04), 0.048, 0.035, 0.13, fx, fu, fl); }
  if (d.towel) { const g = new THREE.CylinderGeometry(0.205, 0.225, 0.34, 28, 1, true); B.add(g, Mp.towel, new THREE.Matrix4().makeBasis(lat, up, fwd).setPosition(P.clone().addScaledVector(up, -0.1))); }
  return out;
}
// ---------- the desktop tripod with its ring light, the hand-held phone, and the frame the lens sees ----------
function psPhoneM(c, aim) { const n = aim.clone().normalize(), upv = new THREE.Vector3(0, 1, 0).sub(n.clone().multiplyScalar(n.y)).normalize(), x = upv.clone().cross(n).normalize(); return new THREE.Matrix4().makeBasis(x, upv, n).setPosition(c); }
// the S24 itself: body, camera bumps, and where the chosen lens sits (the back faces the subject or the mirror)
function psS24(B, PM, zoom) { const M = MATS, L = (x, y, z) => PM.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z));
  B.add(new THREE.BoxGeometry(PSB.PW, PSB.PH, PSB.PT), M.roTv, PM);
  for (const y of [0.057, 0.0415, 0.026]) { const g = new THREE.CylinderGeometry(0.0062, 0.0062, 0.0016, 16); g.rotateX(PI / 2); B.add(g, M.roChrome, L(PSB.LX, y, PSB.PT / 2 + 0.0008)); const g2 = new THREE.CylinderGeometry(0.0042, 0.0042, 0.0018, 14); g2.rotateX(PI / 2); B.add(g2, M.roBlack, L(PSB.LX, y, PSB.PT / 2 + 0.001)); }
  const ly = PSB.LY[zoom >= 3 ? 3 : zoom < 1 ? 0.6 : 1]; return new THREE.Vector3(PSB.LX, ly, PSB.PT / 2 + 0.002).applyMatrix4(PM); }
function psTripod(B, at, aimT, zoom) {
  const M = MATS, v = a => new THREE.Vector3(a[0], a[1], a[2]), base = v(at), rc = base.clone().add(new THREE.Vector3(0, PSB.TH, 0)), aim = v(aimT).sub(rc).normalize(), yaw = Math.atan2(aim.x, aim.z), apex = base.clone().add(new THREE.Vector3(0, 0.1, 0));
  for (let k = 0; k < 3; k++) { const a = yaw + PI + k * TAU / 3, f = base.clone().add(new THREE.Vector3(Math.sin(a) * 0.085, 0.003, Math.cos(a) * 0.085)); roLeg(B, M.roBlack, apex.toArray(), f.toArray(), 0.006, 0.004, 6); }
  roLeg(B, M.roBlack, apex.toArray(), rc.clone().add(new THREE.Vector3(0, -0.095, 0)).toArray(), 0.008, 0.007, 8); B.add(new THREE.SphereGeometry(0.014, 10, 8), M.roBlack, new THREE.Matrix4().makeTranslation(apex.x, apex.y, apex.z));
  const PM = psPhoneM(rc, aim); { const g = new THREE.TorusGeometry(0.08, 0.011, 8, 40); B.add(g, MATS.psRing, PM.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, -0.008))); const g2 = new THREE.TorusGeometry(0.08, 0.013, 6, 40); g2.scale(1, 1, 0.6); B.add(g2, M.roBlack, PM.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, -0.018))); }
  roLeg(B, M.roBlack, rc.clone().add(new THREE.Vector3(0, -0.095, 0)).toArray(), rc.clone().add(new THREE.Vector3(0, -0.075, 0)).toArray(), 0.01, 0.01, 8);
  for (const y of [-0.0735 - 0.005, 0.0735 + 0.005]) B.add(new THREE.BoxGeometry(0.09, 0.01, 0.012), M.roBlack, PM.clone().multiply(new THREE.Matrix4().makeTranslation(0, y, -0.004)));
  const lens = psS24(B, PM, zoom); return { lens, aim: v(aimT), ring: rc.clone().addScaledVector(aim, 0.01), zoom }; }
function psHandPhone(B, at, aimT, zoom) { const v = a => new THREE.Vector3(a[0], a[1], a[2]), c = v(at), aim = v(aimT).sub(c).normalize(), PM = psPhoneM(c, aim); return { lens: psS24(B, PM, zoom), aim: v(aimT), ring: null, zoom }; }
// the phone's 3:4 portrait frame from the lens out to the subject (or the mirror), with a centre line
function psFrameLines(lens, target, col, zoom) { const LZ = psLens(zoom || 1); const f = target.clone().sub(lens), Dt = f.length(), D = Math.min(0.35, Dt * 0.6); f.normalize(); const upv = new THREE.Vector3(0, 1, 0).sub(f.clone().multiplyScalar(f.y)).normalize(), x = upv.clone().cross(f).normalize();
  const th = Math.tan(LZ.v / 2 * PI / 180) * D, tw = Math.tan(LZ.h / 2 * PI / 180) * D, c = lens.clone().addScaledVector(f, D), C = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => c.clone().addScaledVector(x, a * tw).addScaledVector(upv, b * th));
  const pts = []; for (let i = 0; i < 4; i++) { pts.push(lens, C[i], C[i], C[(i + 1) % 4]); } pts.push(lens, target); const g = new THREE.BufferGeometry().setFromPoints(pts);
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.75 })); }
function psGhostChair(B, M, x, z, ry) { const P = kitP(B, x, 0, z, ry), t0 = PI - 1.25, tl = 2.5; for (const [lx, lz] of [[-0.19, 0.18], [0.19, 0.18], [-0.19, -0.18], [0.19, -0.18]]) P(cylG(0.012, 0.017, 0.43, 8), M, lx, 0.215, lz);
  P(roRB(0.47, 0.075, 0.45, 0.035, 2), M, 0, 0.46, 0.02); P(roArcG(0.28, 0.27, 0.32, t0, tl, 24), M, 0, 0.67, 0.04); }
function psLabel(i, pos) { const [c, g] = kitCv(512, 128), col = '#' + PS_COL[i].toString(16).padStart(6, '0'); g.fillStyle = 'rgba(20,20,24,0.78)'; g.beginPath(); g.roundRect ? g.roundRect(4, 14, 504, 100, 50) : g.rect(4, 14, 504, 100); g.fill();
  g.fillStyle = col; g.beginPath(); g.arc(64, 64, 40, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 50px sans-serif'; g.textAlign = 'center'; g.fillText(String(i + 1), 64, 82); g.textAlign = 'left'; g.font = '600 44px sans-serif'; g.fillText(PS_SHOTS[i].n, 122, 80);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(c), transparent: true, depthWrite: false })); s.scale.set(0.44, 0.11, 1); s.position.set(...pos); s.renderOrder = 3; return s; }
// ---------- build all seven, a ring light for whichever shot is shown on its own ----------
function psBuild() {
  const nw = { noWet: true }; stdMat('psRing', { color: col(0xfffaf2), roughness: 0.4, emissive: col(0xfff4e6), emissiveIntensity: 1.4, cast: false, tile: 1 }, nw); stdMat('psTowel', { color: col(0xf6f5f1), roughness: 1, side: THREE.DoubleSide, cast: false, tile: 1 }, nw);
  PS_SHOTS.forEach((sh, i) => { const g = new THREE.Group(); g.name = 'ps' + (i + 1); const B = new Builder(), c = PS_COL[i];
    const M = stdMat('psFig' + i, { color: col(c), roughness: 0.55, emissive: col(c), emissiveIntensity: 0.12, cast: false, tile: 1 }, nw);
    psFigure(B, M, { towel: MATS.psTowel }, Object.assign({ towel: sh.towel }, sh.fig));
    const cam = sh.tri ? psTripod(B, sh.tri.at, sh.tri.aim, sh.zoom || 1) : psHandPhone(B, sh.hand.at, sh.hand.aim, sh.zoom || 1);
    if (sh.chair) { const GB = new Builder(), gg = new THREE.Group(); psGhostChair(GB, stdMat('psGhost' + i, { color: col(c), roughness: 0.6, transparent: true, opacity: 0.32, depthWrite: false, cast: false, tile: 1 }, nw), sh.chair[0], sh.chair[1], sh.chair[2]); GB.build(gg, 'psg' + i); g.add(gg); PS.ghosts[i] = gg; }
    B.build(g, 'ps' + i); PS.lines[i] = psFrameLines(cam.lens, cam.aim, c, sh.zoom); PS.labels[i] = psLabel(i, sh.label); g.add(PS.lines[i]); g.add(PS.labels[i]); scene.add(g);
    const lp = cam.lens, aim = cam.aim; PS.shots[i] = cam;
    PS.spots[i] = { id: 'ps' + (i + 1), name: (i + 1) + ' · ' + sh.n + ' (phone view)', p: [lp.x, lp.z], y: lp.y, look: [aim.x, aim.y, aim.z], seat: true, walk: sh.walk || [clamp(lp.x, 1.0, 2.3), clamp(lp.z, 0.6, 3.6)] };
    // tap the stand-in to see the phone's view
    const f = sh.fig.p, lying = sh.fig.up[1] < 0.75, hb = lying ? hitBox(sh.n, f[0] - 0.25, f[1] + 0.15, f[2], 1.2, 0.6, 0.6, 'ps:' + i) : hitBox(sh.n, f[0], 0.95, f[2], 0.45, 1.6, 0.45, 'ps:' + i); PS.hits[i] = { m: hb, y: hb.position.y };
    PS.groups[i] = g; });
  psPrevBuild(); PS.on = psLoad(); PS.built = true; psApply(false);
}
function psLightInit() { PS.ringL = new THREE.PointLight(0xfff4e8, 0, 2.6, 2); PS.ringL.position.set(0, -50, 0); scene.add(PS.ringL); }
function psLoad() { try { const s = localStorage.getItem('ro-shoot2'); if (s && s.length === PS_SHOTS.length) return s.split('').map(c => c === '1'); } catch (e) { } return PS_SHOTS.map(() => false); }   // none until asked for (v120: seven mannequins stood in every view)
function psSave() { try { localStorage.setItem('ro-shoot2', PS.on.map(b => b ? '1' : '0').join('')); } catch (e) { } }
function psApply(refresh) { PS.groups.forEach((g, i) => { g.visible = !!PS.on[i]; const h = PS.hits[i]; if (h) { h.m.position.y = PS.on[i] ? h.y : -100; h.m.updateMatrixWorld(); } });
  const n = PS.on.filter(Boolean).length; PS.cur = n === 1 ? PS.on.indexOf(true) : -1; psSave(); psChips();
  const ca = PS.cur >= 0 && PS_SHOTS[PS.cur].chairAt; roChairAt(ca || RO.dchairHome); PS.ghosts.forEach(gg => { if (gg) gg.visible = PS.cur < 0; });
  if (PS.prev && PS.prev.visible) { if (PS.cur >= 0 && PS.cur !== PS.prevI) psPreview(PS.cur); else if (PS.cur < 0) PS.prev.visible = false; }
  if (refresh !== false) { for (const M of [RO.mirD, RO.mirB]) if (M) M.update(true); } if (typeof XUI !== 'undefined') XUI.dirty = true; }
function psSolo(i) { PS.on = PS_SHOTS.map((s, k) => k === i); psApply(); }
function psAll(v) { PS.on = PS_SHOTS.map(() => v); psApply(); }
function psView(i) { if (i < 0 || i >= PS_SHOTS.length) return; psSolo(i); const s = PS.spots[i];
  if (XR.on && typeof xrGoSpot === 'function') xrGoSpot(s, typeof xrBasePose === 'function' ? xrBasePose() : undefined); else { if (typeof closeSheets === 'function') closeSheets(); sitAt(s); }
  toast((i + 1) + ' · ' + PS_SHOTS[i].tip); }
function psAction(act) { if (!act || act.slice(0, 3) !== 'ps:') return false; const i = +act.slice(3); if (!PS.on[i]) return false; psView(i); return true; }
// the ring light lights the stand-in when one shot with a tripod is shown on its own
function psEnv(D) { if (!PS.ringL) return; const c = PS.cur >= 0 ? PS.shots[PS.cur] : null; if (c && c.ring) { PS.ringL.position.copy(c.ring); PS.ringL.intensity = 0.16 + 0.22 * (1 - D); } else PS.ringL.intensity = 0; }
// ---------- controls: the Time sheet on the phone, the panel's option row in the headset ----------
function psUI() {
  const sh = document.getElementById('sheetTime'); if (!sh || document.getElementById('psChips')) { psChips(); return; }
  const h = document.createElement('h3'); h.textContent = 'Photoshoot stand-ins'; const d = document.createElement('div'); d.className = 'chips'; d.id = 'psChips';
  d.innerHTML = '<button data-ps="all">All</button><button data-ps="none">None</button>' + PS_SHOTS.map((s, i) => `<button data-ps="${i}">${i + 1} ${s.n}</button>`).join('');
  const h3 = document.createElement('h3'); h3.textContent = 'Preview the photo (Galaxy S24)'; const d3 = document.createElement('div'); d3.className = 'chips'; d3.id = 'psPhotos'; d3.innerHTML = PS_SHOTS.map((s, i) => `<button data-psp="${i}">${i + 1}</button>`).join('');
  const h2 = document.createElement('h3'); h2.textContent = "Stand where the phone is"; const d2 = document.createElement('div'); d2.className = 'chips'; d2.id = 'psViews'; d2.innerHTML = PS_SHOTS.map((s, i) => `<button data-psv="${i}">${i + 1}</button>`).join('');
  sh.appendChild(h); sh.appendChild(d); sh.appendChild(h3); sh.appendChild(d3); sh.appendChild(h2); sh.appendChild(d2); d3.querySelectorAll('[data-psp]').forEach(b => { b.onclick = () => psPreview(+b.dataset.psp); });
  d.querySelectorAll('[data-ps]').forEach(b => { b.onclick = () => { const k = b.dataset.ps; if (k === 'all') psAll(true); else if (k === 'none') psAll(false); else { const i = +k; PS.on[i] = !PS.on[i]; psApply(); if (PS.on[i]) toast((i + 1) + ' · ' + PS_SHOTS[i].tip); } }; });
  d2.querySelectorAll('[data-psv]').forEach(b => { b.onclick = () => psView(+b.dataset.psv); }); psChips(); }
function psChips() { const all = PS.on.every(Boolean), none = !PS.on.some(Boolean); document.querySelectorAll('[data-ps]').forEach(b => { const k = b.dataset.ps; b.classList.toggle('on', k === 'all' ? all : k === 'none' ? none : !!PS.on[+k]); }); }
function psXrOptions() { const all = PS.on.every(Boolean), none = !PS.on.some(Boolean), c = PS.cur;
  return [{ id: 'all', label: 'All', on: all }, { id: 'none', label: 'None', on: none }, { id: 'prev', label: '‹' }, { id: 'next', label: c >= 0 ? 'Shot ' + (c + 1) + ' ›' : 'Next ›', on: c >= 0 }, { id: 'view', label: 'Phone view' }, { id: 'photo', label: 'Photo', on: !!(PS.prev && PS.prev.visible) }]; }
function psXrOption(id) { const n = PS_SHOTS.length, c = PS.cur;
  if (id === 'all') psAll(true); else if (id === 'none') psAll(false); else if (id === 'next') psSolo(c < 0 ? 0 : (c + 1) % n); else if (id === 'prev') psSolo(c < 0 ? n - 1 : (c + n - 1) % n); else if (id === 'view') psView(c < 0 ? 0 : c); else if (id === 'photo') { if (PS.prev && PS.prev.visible) { PS.prev.visible = false; if (typeof XUI !== 'undefined') XUI.dirty = true; } else psPreview(c < 0 ? 0 : c); } }
// ---------- the photo itself: what the S24 records from that spot, with that lens, in 3:4 ----------
// The mirror shots get a true planar reflection: the scene drawn from the phone's mirror image behind the glass, with an oblique near plane on the mirror
// (no extra shader variants), flipped left to right and laid into the mirror's outline as the phone sees it. Labels and frame lines are hidden for it.
const PS_PW = 720, PS_PH = 960;
function psCam(i) { const c = PS.shots[i], LZ = psLens(PS_SHOTS[i].zoom || 1), cam = new THREE.PerspectiveCamera(LZ.v, 3 / 4, 0.03, 4000); cam.position.copy(c.lens); cam.up.set(0, 1, 0); cam.lookAt(c.aim); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return cam; }
function psMirrorCam(cam, m) { const N = new THREE.Vector3(1, 0, 0), refl = p => p.clone().addScaledVector(N, -2 * (p.x - m.x)), v = cam.clone(), fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
  v.position.copy(refl(cam.position)); v.up.set(0, 1, 0); v.lookAt(refl(cam.position.clone().add(fwd))); v.updateMatrixWorld(); v.projectionMatrix.copy(cam.projectionMatrix);
  const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(N, new THREE.Vector3(m.x, (m.y0 + m.y1) / 2, (m.z0 + m.z1) / 2)).applyMatrix4(v.matrixWorldInverse), e = v.projectionMatrix.elements;
  const cp = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), q = new THREE.Vector4((Math.sign(cp.x) + e[8]) / e[0], (Math.sign(cp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
  cp.multiplyScalar(2 / cp.dot(q)); e[2] = cp.x; e[6] = cp.y; e[10] = cp.z + 1 - 0.002; e[14] = cp.w; v.projectionMatrixInverse.copy(v.projectionMatrix).invert(); return v; }
function psRenderPx(cam) { const rt = new THREE.WebGLRenderTarget(PS_PW, PS_PH, { encoding: THREE.sRGBEncoding, stencilBuffer: true }), prev = renderer.getRenderTarget(), px = new Uint8Array(PS_PW * PS_PH * 4);
  try { renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(rt, 0, 0, PS_PW, PS_PH, px); } finally { renderer.setRenderTarget(prev); rt.dispose(); } return px; }
function psPxCanvas(px, flipX) { const W = PS_PW, H = PS_PH, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  for (let y = 0; y < H; y++) { const sy = (H - 1 - y) * W * 4, dy = y * W * 4; for (let x = 0; x < W; x++) { const s = sy + (flipX ? W - 1 - x : x) * 4, t = dy + x * 4; d[t] = px[s]; d[t + 1] = px[s + 1]; d[t + 2] = px[s + 2]; d[t + 3] = 255; } }
  g.putImageData(im, 0, 0); return c; }
function psPhoto(i) {
  if (!PS.on[i] || PS.cur !== i) psSolo(i); const sh = PS_SHOTS[i], hide = [...PS.lines, ...PS.labels].filter(Boolean), was = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; });
  const ringOn = PS.ringL ? PS.ringL.intensity : 0; psEnv(sstep(-4, 9, ENV.el || 0));
  let c; try { const cam = psCam(i); c = psPxCanvas(psRenderPx(cam));
    if (sh.mirror !== undefined) { const m = PS_MIRRORS[sh.mirror], cb = psPxCanvas(psRenderPx(psMirrorCam(cam, m)), true), g = c.getContext('2d');
      const pts = [[m.z0, m.y0], [m.z1, m.y0], [m.z1, m.y1], [m.z0, m.y1]].map(([z, y]) => { const p = new THREE.Vector3(m.x, y, z).project(cam); return [(p.x + 1) / 2 * PS_PW, (1 - p.y) / 2 * PS_PH]; });
      g.save(); g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.clip(); g.drawImage(cb, 0, 0); g.fillStyle = 'rgba(150,170,175,0.06)'; g.fillRect(0, 0, PS_PW, PS_PH); g.restore(); } }
  finally { hide.forEach((o, k) => { o.visible = was[k]; }); if (PS.ringL && !ringOn) PS.ringL.intensity = PS.ringL.intensity; }
  return c; }
// ---------- showing it: an overlay on the phone, a floating print in the headset ----------
function psPrevBuild() { const cv = document.createElement('canvas'); cv.width = cv.height = 8; PS.prevTex = new THREE.CanvasTexture(cv); PS.prevTex.encoding = THREE.sRGBEncoding;
  PS.prev = new THREE.Group(); const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), new THREE.MeshBasicMaterial({ map: PS.prevTex, toneMapped: false })); ph.position.z = 0.002;
  const body = new THREE.Mesh(new THREE.PlaneGeometry(0.262, 0.346), new THREE.MeshBasicMaterial({ color: 0x111214, toneMapped: false })); body.position.x = ph.position.x = -0.12; PS.prev.add(body); PS.prev.add(ph);
  // the setup card beside the print: which shot, which S24 lens, and the tip (the phone shows these as a toast, which the headset can't)
  const tc = document.createElement('canvas'); tc.width = 440; tc.height = 692; PS.capTex = new THREE.CanvasTexture(tc); PS.capTex.encoding = THREE.sRGBEncoding; PS.capTex.generateMipmaps = false; PS.capTex.minFilter = THREE.LinearFilter;
  const cap = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.346), new THREE.MeshBasicMaterial({ map: PS.capTex, toneMapped: false })); cap.position.x = 0.135; PS.prev.add(cap);
  PS.prev.visible = false; PS.prev.renderOrder = 4; scene.add(PS.prev); }
function psCapDraw(i) { const cv = PS.capTex.image, g = cv.getContext('2d'), sh = PS_SHOTS[i], LZ = psLens(sh.zoom || 1), W = cv.width, col = '#' + new THREE.Color(PS_COL[i]).getHexString();
  g.fillStyle = '#16171a'; g.fillRect(0, 0, W, cv.height); g.fillStyle = col; g.fillRect(0, 0, 10, cv.height);
  g.fillStyle = '#fff'; g.font = '600 34px system-ui, sans-serif'; g.fillText((i + 1) + ' · ' + sh.n, 30, 52);
  g.fillStyle = '#e0a52e'; g.font = '500 23px system-ui, sans-serif'; g.fillText('Galaxy S24 · ' + LZ.name.replace(/ \(.*\)/, '') + ' · 3:4', 30, 90);
  g.fillStyle = '#d8d8dc'; g.font = '22px system-ui, sans-serif'; let y = 134; const words = sh.tip.split(' '); let line = '';
  for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > W - 52 && line) { g.fillText(line, 30, y); y += 28; line = w; } else line = t; }
  if (line) g.fillText(line, 30, y); PS.capTex.needsUpdate = true; }
function psPreview(i) { if (i < 0 || i >= PS_SHOTS.length) return; const c = psPhoto(i), sh = PS_SHOTS[i], LZ = psLens(sh.zoom || 1); PS.prevI = i;
  if (XR.on && typeof renderer !== 'undefined') { PS.prevTex.image = c; PS.prevTex.needsUpdate = true; psCapDraw(i); const xc = renderer.xr.getCamera(camera), pos = new THREE.Vector3().setFromMatrixPosition(xc.matrixWorld), q = new THREE.Quaternion().setFromRotationMatrix(xc.matrixWorld);
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(q); f.y = 0; f.normalize(); PS.prev.position.copy(pos).addScaledVector(f, 0.5).add(new THREE.Vector3(0, -0.06, 0)); PS.prev.lookAt(pos); PS.prev.visible = true; if (typeof XUI !== 'undefined') XUI.dirty = true; return; }
  let o = document.getElementById('psPrev'); if (!o) { o = document.createElement('div'); o.id = 'psPrev';
    o.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(8,8,10,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px;box-sizing:border-box;font-family:system-ui,sans-serif';
    o.innerHTML = '<div id="psPrevT" style="color:#fff;font-weight:600;font-size:16px;text-align:center"></div><div id="psPrevL" style="color:#bbb;font-size:13px"></div><div id="psPrevW" style="max-width:92vw;max-height:62vh;aspect-ratio:3/4;height:62vh;border-radius:16px;overflow:hidden;box-shadow:0 10px 40px #000"></div>'
      + '<div id="psPrevS" style="color:#ddd;font-size:13px;line-height:1.4;max-width:min(92vw,520px);text-align:center"></div><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">'
      + ['‹ Previous|p', 'Close|x', 'Next ›|n', 'Stand at the phone|v'].map(t => { const [l, k] = t.split('|'); const bg = k === 'x' ? '#e0a52e' : '#2a2b30', fg = k === 'x' ? '#111' : '#fff'; return '<button data-pv="' + k + '" style="min-height:44px;padding:0 16px;border-radius:22px;border:0;background:' + bg + ';color:' + fg + ';font-size:15px">' + l + '</button>'; }).join('') + '</div>';
    document.body.appendChild(o); o.querySelectorAll('[data-pv]').forEach(b => { b.onclick = () => { const k = b.dataset.pv, n = PS_SHOTS.length; if (k === 'x') o.style.display = 'none'; else if (k === 'p') psPreview((PS.prevI + n - 1) % n); else if (k === 'n') psPreview((PS.prevI + 1) % n); else { o.style.display = 'none'; psView(PS.prevI); } }; }); }
  const w = o.querySelector('#psPrevW'); w.innerHTML = ''; c.style.cssText = 'width:100%;height:100%;object-fit:contain;display:block'; w.appendChild(c);
  o.querySelector('#psPrevT').textContent = (i + 1) + ' · ' + sh.n; o.querySelector('#psPrevL').textContent = 'Galaxy S24 · ' + LZ.name + ' · 3:4'; o.querySelector('#psPrevS').textContent = sh.tip; o.style.display = 'flex'; if (typeof closeSheets === 'function') closeSheets(); }
