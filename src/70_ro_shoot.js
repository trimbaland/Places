// ===================== 70 EXETER ROUGEMONT: PHOTOSHOOT PLANNER (Ollie's seven shots: a posed 1.73 m stand-in for each, the desktop tripod with its ring light or the hand-held phone, and what the phone frames) =====================
// Ollie is 1.73 m. The stand-in is jointed like an artist's mannequin with standard proportions for that height: eyes 1.62, shoulders 1.415, elbows 1.09,
// wrists 0.84, hip joints 0.905, knees 0.495, ankles 0.075 (standing). Poses are written in world coordinates: the pelvis (centre, up, forward), the spine,
// the head's facing, and each limb as a wrist or ankle target (two-bone IK with a pole for the elbow or knee) or as segment directions; 'wl'/'pl' give
// targets and poles in the pelvis frame (x = his left, y = up, z = forward) instead. Each shot's group (figure, tripod or hand-held phone, frame lines,
// label, and a ghost of the desk chair where it has to be moved) is baked into a few merged meshes and shown or hidden as a whole.
// The phone: a 26 mm-equivalent main camera shooting 3:4 portrait, so 71.5° tall by 56.7° wide. The desktop tripod holds it in a 16 cm ring light,
// ring centre 25 cm above the surface it stands on; the lens sits 5.5 cm above the ring's centre.
const PSB = { hipW: 0.09, hipDn: 0.03, thigh: 0.41, shin: 0.42, spine0: 0.05, shoulder: 0.43, neck: 0.47, shW: 0.185, upper: 0.31, fore: 0.255, TH: 0.25, LENS: 0.055, FV: 35.75, FH: 28.35 };
const PS = { on: [], groups: [], hits: [], shots: [], spots: [], ringL: null, cur: -1, built: false };
const PS_COL = [0xe8705a, 0x2fa59a, 0xe0a52e, 0x9a6ad6, 0x4f9f4a, 0x3b7fd1, 0xd45d8f];
const PS_SHOTS = [
  { n: 'Desk mirror', tip: 'Desk mirror selfie: stand 1 m from the desk mirror with the desk chair slid aside. Hold the phone in your right hand 25 cm in front of your face at eye height. The mirror frames you from mid-thigh up, with the bed, mural and lamp behind. Desk lamp and ceiling light on.',
    hand: { at: [0.765, 1.6, 0.83], aim: [0.025, 1.53, 0.72] }, label: [1.0, 1.98, 0.86], walk: [1.15, 0.95],
    fig: { p: [1.0, 0.935, 0.86], up: [0, 1, 0], fwd: [-1, 0, 0], head: [-1, -0.06, 0.02],
      armR: { w: [0.8, 1.5, 0.845], pole: [0.2, -1, -0.7], h: [-0.25, 1, -0.05] }, armL: { w: [1.03, 0.86, 1.08], pole: [0.4, 0, 0.1] },
      legR: { w: [1.0, 0.075, 0.77], pole: [-1, 0, 0] }, legL: { w: [0.94, 0.12, 0.98], pole: [-1, 0.2, 0.1] }, foot: [-1, 0, 0] } },
  { n: 'Bathroom mirror', tip: 'Bathroom mirror selfie: stand at the basin, toes about 35 cm from its front, 95 cm from the lit mirror. Phone in your right hand at face height. The mirror frames you from the upper thigh up, with the shower glass on your left and the towel shelf on your right. Mirror light on.',
    hand: { at: [0.745, 1.6, 4.86], aim: [0.025, 1.5, 4.88] }, label: [0.98, 1.98, 4.9], towel: true, walk: [1.1, 4.9],
    fig: { p: [0.98, 0.935, 4.9], up: [0, 1, 0], fwd: [-1, 0, 0], head: [-1, -0.08, 0.02],
      armR: { w: [0.78, 1.5, 4.875], pole: [0.2, -1, -0.7], h: [-0.25, 1, -0.05] }, armL: { w: [0.93, 0.9, 5.09], pole: [0.5, 0, 0.4] },
      legR: { w: [0.98, 0.075, 4.8], pole: [-1, 0, 0] }, legL: { w: [0.97, 0.075, 5.0], pole: [-1, 0, 0] }, foot: [-1, 0, 0] } },
  { n: 'Bed edge', tip: 'Bed edge lean: perch on the foot of the bed with your hips about 18 cm in from the end and 30 cm towards the window from the middle. Hands planted 35 cm behind you, knees apart, head turned to the window. Tripod on the desk, halfway along between the tea tray and the phone, aimed at your chest from 1.45 m. Pull the desk chair out of the way.',
    tri: { at: [0.3, 0.752, 0.76], aim: [1.62, 1.0, 1.3] }, label: [1.72, 1.6, 1.32], walk: [1.15, 1.0],
    fig: { p: [1.6, 0.72, 1.32], up: [0.2, 1, -0.04], fwd: [-0.98, 0, 0.2], spine: [0.44, 0.9, -0.09], head: [-0.45, -0.05, -0.88],
      armL: { w: [2.07, 0.71, 1.6], pole: [0.4, 0, 0.8], h: [0.9, -0.3, 0.15] }, armR: { w: [2.1, 0.71, 1.06], pole: [0.4, 0, -0.8], h: [0.9, -0.3, -0.15] },
      legL: { w: [1.12, 0.08, 1.56], pole: [-0.6, 0.8, 0.4] }, legR: { w: [1.13, 0.08, 1.07], pole: [-0.6, 0.8, -0.4] }, foot: [-1, 0, 0.1] } },
  { n: 'Full length', tip: 'Full length by the window: stand in front of the left drape, 50 cm out from the window wall, between the desk and the bed. Right hand behind your head, weight on your right leg, head down. Put the desk chair against the bathroom wall facing you, with the tripod on its seat (lens about 80 cm up, 3.1 m away). Use the 10-second timer.',
    tri: { at: [1.15, 0.4975, 3.58], aim: [1.15, 0.92, 0.5] }, chair: [1.15, 3.58, PI], label: [1.15, 1.98, 0.5],
    fig: { p: [1.15, 0.93, 0.5], up: [0.04, 1, 0], fwd: [0.25, 0, 1], head: [0.35, -0.6, 0.72],
      armR: { w: [1.1, 1.73, 0.43], pole: [-1, 0.6, 0.1], h: [0.9, 0.2, -0.2] }, armL: { w: [1.36, 0.86, 0.47], pole: [0, 0, -1] },
      legR: { w: [1.06, 0.075, 0.46], pole: [0, 0, 1] }, legL: { w: [1.28, 0.11, 0.6], pole: [0.2, 0.2, 1] }, foot: [0.2, 0, 1] } },
  { n: 'TV wall', tip: 'TV wall three-quarter: stand in front of the TV, 1 m out from the wall, body turned towards the window, hands in your pockets. Tripod on the right bedside table (the corridor side), lens about 86 cm up and 2.2 m away. The foot of the bed crops you at mid-thigh, which matches this shot.',
    tri: { at: [3.14, 0.555, 2.76], aim: [0.98, 1.2, 2.02] }, label: [0.98, 1.98, 2.02],
    fig: { p: [0.98, 0.935, 2.02], up: [0, 1, 0], fwd: [0.95, 0, -0.3], twist: 10, headL: [0.5, -0.22, 0.84],
      armL: { wl: [0.17, -0.13, 0.05], pl: [0.6, 0, -1] }, armR: { wl: [-0.17, -0.13, 0.05], pl: [-0.6, 0, -1] },
      legR: { wl: [-0.1, -0.86, 0.0], pl: [0, 0, 1] }, legL: { wl: [0.15, -0.82, 0.12], pl: [0, 0.3, 1] }, footLoc: { L: [0.3, 0, 1], R: [-0.1, 0, 1] } } },
  { n: 'Bed recline', tip: 'Bed recline close-up: sit back against the pillows on the corridor side of the bed, left knee up, right hand behind your head, head turned to the window. Tripod on the seat of the tub chair, ring towards the bed, about 1.35 m from your chest. Bedside lamps on.',
    tri: { at: [2.86, 0.4975, 3.27], aim: [2.75, 1.05, 1.98] }, walk: [2.35, 3.05], label: [2.75, 1.6, 1.98],
    fig: { p: [2.6, 0.76, 1.98], up: [0.8, 0.6, 0], fwd: [-0.6, 0.8, 0], spine: [0.7, 0.71, 0], head: [-0.5, 0.35, -0.8],
      armR: { w: [3.06, 1.33, 1.93], pole: [-0.3, 0.9, -1], h: [0.2, 0.3, 1] }, armL: { w: [2.55, 0.79, 2.27], pole: [0.3, -1, 0.6], h: [-0.9, -0.2, 0.2] },
      legL: { w: [1.78, 0.75, 2.08], pole: [0, 1, 0] }, legR: { w: [2.12, 0.74, 1.86], pole: [0, 1, 0] }, foot: { L: [-0.3, 0.95, 0], R: [-1, 0.05, 0] } } },
  { n: 'Lying close-up', tip: 'Lying close-up: lie on your front with your head towards the foot of the bed, chin on your right hand, propped on your elbows, feet up. Put the desk chair at the foot of the bed facing you, with the tripod on its seat (lens about 80 cm up, 90 cm from your face). The headboard, both lamps and the mural sit behind you.',
    tri: { at: [1.08, 0.4975, 1.55], aim: [1.95, 1.1, 1.52] }, chair: [1.08, 1.55, PI / 2], label: [2.2, 1.45, 1.55],
    fig: { p: [2.48, 0.77, 1.55], up: [-1, 0.1, 0], fwd: [0, -1, 0], spine: [-0.85, 0.52, 0], head: [-1, -0.12, -0.02],
      armR: { w: [1.9, 0.96, 1.5], pole: [0.3, -1, -0.3], h: [-0.2, 1, 0.05] }, armL: { w: [1.78, 0.73, 1.75], pole: [0.4, -1, 0], h: [-1, 0, 0.1] },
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
function psTripod(B, at, aimT) {
  const M = MATS, v = a => new THREE.Vector3(a[0], a[1], a[2]), base = v(at), rc = base.clone().add(new THREE.Vector3(0, PSB.TH, 0)), aim = v(aimT).sub(rc).normalize(), yaw = Math.atan2(aim.x, aim.z), apex = base.clone().add(new THREE.Vector3(0, 0.1, 0));
  for (let k = 0; k < 3; k++) { const a = yaw + PI + k * TAU / 3, f = base.clone().add(new THREE.Vector3(Math.sin(a) * 0.085, 0.003, Math.cos(a) * 0.085)); roLeg(B, M.roBlack, apex, f, 0.006, 0.004, 6); }
  roLeg(B, M.roBlack, apex, rc.clone().add(new THREE.Vector3(0, -0.095, 0)), 0.008, 0.007, 8); B.add(new THREE.SphereGeometry(0.014, 10, 8), M.roBlack, new THREE.Matrix4().makeTranslation(apex.x, apex.y, apex.z));
  const PM = psPhoneM(rc, aim); { const g = new THREE.TorusGeometry(0.08, 0.011, 8, 40); B.add(g, MATS.psRing, PM.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, -0.006))); const g2 = new THREE.TorusGeometry(0.08, 0.013, 6, 40); g2.scale(1, 1, 0.6); B.add(g2, M.roBlack, PM.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, -0.016))); }
  roLeg(B, M.roBlack, rc.clone().add(new THREE.Vector3(0, -0.095, 0)), rc.clone().add(new THREE.Vector3(0, -0.075, 0)), 0.01, 0.01, 8);
  B.add(new THREE.BoxGeometry(0.075, 0.155, 0.008), M.roTv, PM); B.add(new THREE.BoxGeometry(0.09, 0.012, 0.016), M.roBlack, PM.clone().multiply(new THREE.Matrix4().makeTranslation(0, -0.082, 0))); B.add(new THREE.BoxGeometry(0.09, 0.012, 0.016), M.roBlack, PM.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.082, 0)));
  B.add(new THREE.CylinderGeometry(0.007, 0.007, 0.004, 12), M.roChrome, PM.clone().multiply(new THREE.Matrix4().makeRotationX(PI / 2).setPosition(0.018, PSB.LENS, 0.005)));
  const lens = rc.clone().addScaledVector(new THREE.Vector3().setFromMatrixColumn(PM, 1), PSB.LENS).addScaledVector(aim, 0.006); return { lens, aim: v(aimT), ring: rc.clone().addScaledVector(aim, 0.01) };
}
function psHandPhone(B, at, aimT) { const v = a => new THREE.Vector3(a[0], a[1], a[2]), c = v(at), aim = v(aimT).sub(c).normalize(), PM = psPhoneM(c, aim);
  B.add(new THREE.BoxGeometry(0.075, 0.155, 0.008), MATS.roTv, PM); B.add(new THREE.CylinderGeometry(0.007, 0.007, 0.004, 12), MATS.roChrome, PM.clone().multiply(new THREE.Matrix4().makeRotationX(PI / 2).setPosition(0.018, PSB.LENS, 0.005)));
  return { lens: c.clone().addScaledVector(new THREE.Vector3().setFromMatrixColumn(PM, 1), PSB.LENS).addScaledVector(aim, 0.006), aim: v(aimT), ring: null }; }
// the phone's 3:4 portrait frame from the lens out to the subject (or the mirror), with a centre line
function psFrameLines(lens, target, col) { const f = target.clone().sub(lens), Dt = f.length(), D = Math.min(0.35, Dt * 0.6); f.normalize(); const upv = new THREE.Vector3(0, 1, 0).sub(f.clone().multiplyScalar(f.y)).normalize(), x = upv.clone().cross(f).normalize();
  const th = Math.tan(PSB.FV * PI / 180) * D, tw = Math.tan(PSB.FH * PI / 180) * D, c = lens.clone().addScaledVector(f, D), C = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => c.clone().addScaledVector(x, a * tw).addScaledVector(upv, b * th));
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
    const cam = sh.tri ? psTripod(B, sh.tri.at, sh.tri.aim) : psHandPhone(B, sh.hand.at, sh.hand.aim);
    if (sh.chair) psGhostChair(B, stdMat('psGhost' + i, { color: col(c), roughness: 0.6, transparent: true, opacity: 0.32, depthWrite: false, cast: false, tile: 1 }, nw), sh.chair[0], sh.chair[1], sh.chair[2]);
    B.build(g, 'ps' + i); g.add(psFrameLines(cam.lens, cam.aim, c)); g.add(psLabel(i, sh.label)); scene.add(g);
    const lp = cam.lens, aim = cam.aim; PS.shots[i] = cam;
    PS.spots[i] = { id: 'ps' + (i + 1), name: (i + 1) + ' · ' + sh.n + ' (phone view)', p: [lp.x, lp.z], y: lp.y, look: [aim.x, aim.y, aim.z], seat: true, walk: sh.walk || [clamp(lp.x, 1.0, 2.3), clamp(lp.z, 0.6, 3.6)] };
    // tap the stand-in to see the phone's view
    const f = sh.fig.p, lying = sh.fig.up[1] < 0.75, hb = lying ? hitBox(sh.n, f[0] - 0.25, f[1] + 0.15, f[2], 1.2, 0.6, 0.6, 'ps:' + i) : hitBox(sh.n, f[0], 0.95, f[2], 0.45, 1.6, 0.45, 'ps:' + i); PS.hits[i] = { m: hb, y: hb.position.y };
    PS.groups[i] = g; });
  PS.on = psLoad(); PS.built = true; psApply(false);
}
function psLightInit() { PS.ringL = new THREE.PointLight(0xfff4e8, 0, 2.6, 2); PS.ringL.position.set(0, -50, 0); scene.add(PS.ringL); }
function psLoad() { try { const s = localStorage.getItem('ro-shoot'); if (s && s.length === PS_SHOTS.length) return s.split('').map(c => c === '1'); } catch (e) { } return PS_SHOTS.map(() => true); }
function psSave() { try { localStorage.setItem('ro-shoot', PS.on.map(b => b ? '1' : '0').join('')); } catch (e) { } }
function psApply(refresh) { PS.groups.forEach((g, i) => { g.visible = !!PS.on[i]; const h = PS.hits[i]; if (h) { h.m.position.y = PS.on[i] ? h.y : -100; h.m.updateMatrixWorld(); } });
  const n = PS.on.filter(Boolean).length; PS.cur = n === 1 ? PS.on.indexOf(true) : -1; psSave(); psChips();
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
  const h2 = document.createElement('h3'); h2.textContent = "See the phone's view"; const d2 = document.createElement('div'); d2.className = 'chips'; d2.id = 'psViews'; d2.innerHTML = PS_SHOTS.map((s, i) => `<button data-psv="${i}">${i + 1}</button>`).join('');
  sh.appendChild(h); sh.appendChild(d); sh.appendChild(h2); sh.appendChild(d2);
  d.querySelectorAll('[data-ps]').forEach(b => { b.onclick = () => { const k = b.dataset.ps; if (k === 'all') psAll(true); else if (k === 'none') psAll(false); else { const i = +k; PS.on[i] = !PS.on[i]; psApply(); if (PS.on[i]) toast((i + 1) + ' · ' + PS_SHOTS[i].tip); } }; });
  d2.querySelectorAll('[data-psv]').forEach(b => { b.onclick = () => psView(+b.dataset.psv); }); psChips(); }
function psChips() { const all = PS.on.every(Boolean), none = !PS.on.some(Boolean); document.querySelectorAll('[data-ps]').forEach(b => { const k = b.dataset.ps; b.classList.toggle('on', k === 'all' ? all : k === 'none' ? none : !!PS.on[+k]); }); }
function psXrOptions() { const all = PS.on.every(Boolean), none = !PS.on.some(Boolean), c = PS.cur;
  return [{ id: 'all', label: 'All', on: all }, { id: 'none', label: 'None', on: none }, { id: 'prev', label: '‹' }, { id: 'next', label: c >= 0 ? 'Shot ' + (c + 1) + ' ›' : 'One by one ›', on: c >= 0 }, { id: 'view', label: 'Phone view' }]; }
function psXrOption(id) { const n = PS_SHOTS.length, c = PS.cur;
  if (id === 'all') psAll(true); else if (id === 'none') psAll(false); else if (id === 'next') psSolo(c < 0 ? 0 : (c + 1) % n); else if (id === 'prev') psSolo(c < 0 ? n - 1 : (c + n - 1) % n); else if (id === 'view') psView(c < 0 ? 0 : c); }
