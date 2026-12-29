// ===================== 93 VENICE: FURNISHING THE SALON (the Murano chandelier, the Venetian mirror over a console, the velvet sofa group, the writing desk
// and the breakfast table at the side windows, the commode and the veduta, pictures, sconces, lamps, velvet curtains, the bar cart, the balcony's table for two) =====================
// Plan (x across the room, z from the canal wall at 0 to the doors at 7.6): the chandelier at (0, 3.9) over a low table between two
// armchairs; the sofa behind it faces the quadrifora (so from it you look out at the Salute); the mirror and console on the left wall,
// the commode under a big Italian-lake picture on the right wall; the desk at the left window, the breakfast table at the right one.
// ---------- the Murano chandelier: a glass stem of beads and urns, twelve S-arms below and six above, each with a flower bobeche and a
// candle bulb; glass flowers (rose) and leaves (aquamarine) along the arms; drops hanging round the bowl ----------
function vnChandelier(B, x, z) { const M = MATS, top = VN.H - 0.02, yb = 3.55, cl = M.vnMur;
  // the stem
  B.add(cylG(0.012, 0.012, top - 4.45, 6), M.vnGold, mtx(x, (top + 4.45) / 2, z));
  const stem = [[0, 0], [0.05, 0.02], [0.09, 0.08], [0.06, 0.14], [0.03, 0.17], [0.07, 0.22], [0.11, 0.3], [0.08, 0.38], [0.035, 0.42], [0.05, 0.48], [0.095, 0.56], [0.13, 0.66], [0.1, 0.76], [0.04, 0.8], [0.06, 0.86], [0.04, 0.92], [0, 0.95]];
  B.add(latheG(stem.map(p => [p[0], p[1]]), 16), cl, mtx(x, yb - 0.18, z)); B.add(latheG([[0, 0], [0.2, 0.02], [0.26, 0.08], [0.2, 0.14], [0.06, 0.16], [0, 0.17]], 18), cl, mtx(x, yb - 0.02, z));
  B.add(new THREE.SphereGeometry(0.075, 14, 10), M.vnMurA, mtx(x, yb - 0.26, z)); B.add(latheG([[0, 0], [0.03, 0.05], [0.02, 0.12], [0, 0.16]], 10), M.vnMurP, mtx(x, yb - 0.44, z));
  B.add(latheG([[0, 0], [0.06, 0.02], [0.1, 0.1], [0.07, 0.2], [0.03, 0.24], [0, 0.25]], 14), cl, mtx(x, 4.1, z)); B.add(new THREE.SphereGeometry(0.05, 12, 8), M.vnMurP, mtx(x, 4.42, z));
  PL.vnChand = [x, yb + 0.2, z];
  const arm = (r, y0, y1, a, rr) => { const c = Math.cos(a), s = Math.sin(a), P = (t, rad, yy) => new THREE.Vector3(x + c * rad, yy, z + s * rad);
    const pts = [P(0, 0.12, y0 + 0.06), P(0, r * 0.4, y0 - 0.06), P(0, r * 0.78, y0 - 0.02), P(0, r * 0.98, y0 + 0.12), P(0, r, y1)];
    B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, rr, 6, false), cl, null);
    // the bobeche: a glass flower, a candle sleeve, the bulb
    const bx = x + c * r, bz = z + s * r; B.add(latheG([[0, 0], [0.07, 0.01], [0.09, 0.03], [0.075, 0.04], [0.02, 0.03], [0, 0.03]], 12), M.vnMurT, mtx(bx, y1, bz));
    for (let k = 0; k < 6; k++) { const pa = k * TAU / 6; B.add(ellG(0.04, 0.008, 0.022, 5, 3), M.vnMurP, mtx(bx + Math.cos(pa) * 0.07, y1 + 0.025, bz + Math.sin(pa) * 0.07, 0, -pa, 0.35)); }
    B.add(cylG(0.016, 0.016, 0.1, 8), M.vnWax, mtx(bx, y1 + 0.08, bz)); B.add(latheG([[0, 0], [0.016, 0.01], [0.018, 0.03], [0.01, 0.06], [0, 0.075]], 8), M.vnBulb, mtx(bx, y1 + 0.13, bz));
    halo(bx, y1 + 0.17, bz, 0.22, [1, 0.8, 0.55], 0);
    // a rose and two leaves partway out
    const mx = x + c * r * 0.62, mz = z + s * r * 0.62, my = y0 - 0.07; for (let k = 0; k < 5; k++) { const pa = k * TAU / 5 + a; B.add(ellG(0.03, 0.01, 0.018, 5, 3), M.vnMurP, mtx(mx + Math.cos(pa) * 0.026, my + 0.02, mz + Math.sin(pa) * 0.026, 0, -pa, 0.6)); }
    B.add(new THREE.SphereGeometry(0.012, 6, 5), M.vnMurA, mtx(mx, my + 0.03, mz));
    for (const sg of [-1, 1]) { const la = a + sg * 0.5; B.add(ellG(0.07, 0.006, 0.025, 6, 4), M.vnMurT, mtx(mx + Math.cos(la) * 0.08, my - 0.01, mz + Math.sin(la) * 0.08, 0, -la, sg * 0.4)); } };
  for (let k = 0; k < 12; k++) arm(0.8, yb + 0.02, yb + 0.26, k * TAU / 12 + 0.13, 0.022);
  for (let k = 0; k < 6; k++) arm(0.44, 4.12, 4.38, k * TAU / 6 + 0.4, 0.018);
  // crystal drops round the bowl and festoons of beads from arm to arm
  for (let k = 0; k < 24; k++) { const a = k * TAU / 24, rr = 0.3; B.add(latheG([[0, 0], [0.012, 0.012], [0.009, 0.04], [0, 0.05]], 6), cl, mtx(x + Math.cos(a) * rr, yb - 0.1, z + Math.sin(a) * rr, PI, 0, 0)); }
  for (let k = 0; k < 12; k++) { const a0 = k * TAU / 12 + 0.13, a1 = a0 + TAU / 12; for (let i = 1; i < 8; i++) { const t = i / 8, a = a0 + (a1 - a0) * t, r = 0.72, sag = Math.sin(t * PI) * 0.11;
      B.add(new THREE.SphereGeometry(0.009, 5, 4), cl, mtx(x + Math.cos(a) * r, yb + 0.16 - sag, z + Math.sin(a) * r)); } }
  hitBox('Chandelier', x, yb + 0.3, z, 1.7, 1.4, 1.7, 'string'); }
// ---------- curtains: crimson velvet drapes gathered to tie-backs, hanging under a gilt pelmet with gold fringe ----------
function vnDrapeG(w, h, tieY, outer, folds) { const nx = 20, ny = 18, g = new THREE.PlaneGeometry(w, h, nx, ny), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const u = uv.getX(i), y = uv.getY(i) * h, wf = y > tieY ? lerp(0.32, 1.0, Math.pow((y - tieY) / (h - tieY), 0.75)) : lerp(0.32, 0.62, Math.pow((tieY - y) / tieY, 1.1));
    const x = outer < 0 ? -w / 2 + u * w * wf : w / 2 - (1 - u) * w * wf, amp = 0.032 / Math.sqrt(wf), pl = Math.sin(u * folds * TAU) * amp + Math.sin(u * folds * 2.3 * TAU + 1.3) * 0.008;
    p.setXYZ(i, x, y - h / 2, pl + 0.04 * Math.exp(-Math.pow((y - tieY) / 0.25, 2))); }
  g.computeVertexNormals(); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * 1.6, uv.getY(i) * h * 1.6); return g; }
function vnCurtains(B) { const M = MATS, dm = MATS.vnVelC;
  const set = (cx, hw, ytop, pw) => { const h = ytop - 0.03;
    for (const s of [-1, 1]) { const px = cx + s * (hw + pw / 2 - 0.04); B.add(vnDrapeG(pw, h, 1.05, s, 5), dm, mtx(px, h / 2 + 0.015, 0.1)); }
    const pwid = 2 * (hw + pw - 0.04) + 0.04; B.add(boxF(pwid, 0.26, 0.08), M.vnGild, mtx(cx, ytop + 0.12, 0.13)); B.add(boxF(pwid + 0.05, 0.05, 0.16), M.vnGild, mtx(cx, ytop + 0.27, 0.1));
    if (M.vnFringe) { const g = planeUV(pwid - 0.02, 0.12, [0, 0, (pwid - 0.02) / 0.3, 1]); B.add(g, M.vnFringe, mtx(cx, ytop - 0.06, 0.175)); }
    for (const s of [-1, 1]) { const tx = cx + s * (hw + pw - 0.2); B.add(new THREE.TorusGeometry(0.06, 0.016, 6, 14), M.vnGold, mtx(tx, 1.05, 0.17)); B.add(latheG([[0, 0], [0.03, 0.02], [0.045, 0.1], [0.02, 0.14], [0, 0.15]], 10), M.vnGold, mtx(tx, 0.84, 0.2)); } };
  set(0, VN.Q.x1 + 0.1, VN.Q.yt + 0.25, 0.52); for (const cx of VN.SWX) set(cx, VN.SW.w / 2 + 0.04, VN.SW.yt + 0.25, 0.44); }
// ---------- furniture pieces ----------
function vnCabLeg(B, m, x, z, y0, y1, out) { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector3(x + out[0] * Math.sin(t * PI) * 0.05 * (1 - t), y1 - (y1 - y0) * t, z + out[1] * (Math.sin(t * PI * 0.8) * 0.06 - t * 0.02))); }
  B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.022, 6, false), m, null); B.add(new THREE.SphereGeometry(0.03, 8, 6), m, mtx(pts[10].x, y0 + 0.02, pts[10].z)); }
// a Venetian sofa: carved gilt frame, crimson velvet, bolsters and cushions; faces local +z
function vnSofa(B, x, z, ry, w) { const M = MATS, P = kitP(B, x, 0, z, ry), U = M.vnVel, G = M.vnGild, d = 0.9, seat = () => { colRect(x - 0.22 * Math.sin(ry), z - 0.22 * Math.cos(ry), w / 2, 0.24, ry, 'sofa'); aoBlob(x, z, w / 2 + 0.1, d / 2 + 0.1, 0.55, ry); };
  if (Math.abs(w - 2.3) < 0.01 && modelPut('salon', 'sofa_blush', mtx(x, 0, z, 0, ry - PI, 0), { velBlush: U, damaskC: M.vnDamG, geLegWood: G })) return seat();   // the Eiffel suite's modelled roll-arm sofa, in Venetian velvet
  P(vnRB(w, 0.2, d - 0.1, 0.06, 2), U, 0, 0.33, 0.02); P(vnRB(w - 0.3, 0.13, d - 0.28, 0.07, 2), U, 0, 0.48, 0.1);
  { const g = vnRB(w, 0.62, 0.18, 0.08, 2); P(g, U, 0, 0.76, -d / 2 + 0.06, -0.12); }
  for (const s of [-1, 1]) { P(vnRB(0.18, 0.34, d - 0.06, 0.07, 2), U, s * (w / 2 - 0.09), 0.56, 0.02); P(cylG(0.11, 0.11, d - 0.2, 14), U, s * (w / 2 - 0.11), 0.73, 0.04, PI / 2, 0, 0); }
  // the gilt frame: a carved rail along the front and the top of the back, cabriole legs
  P(boxF(w + 0.04, 0.08, 0.06), G, 0, 0.23, d / 2 - 0.02); P(vnRB(w + 0.02, 0.06, 0.08, 0.025, 2), G, 0, 1.12, -d / 2 + 0.02, -0.12);
  { const sh = []; for (let i = 0; i <= 12; i++) { const a = PI * i / 12; sh.push([Math.cos(a) * 0.2, Math.sin(a) * 0.14]); } P(vnExtr(sh, [], 0.04, 0.01), G, 0, 1.13, -d / 2 + 0.0, -0.12); for (let k = 0; k < 7; k++) { const a = PI * (k + 0.5) / 7; P(boxF(0.012, 0.13, 0.02), G, Math.cos(a) * 0.08, 1.13 + Math.sin(a) * 0.06, -d / 2 + 0.05, -0.12, 0, a - PI / 2); } }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const lx = sx * (w / 2 - 0.08), lz = sz * (d / 2 - 0.08), wp = new THREE.Vector3(lx, 0, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); vnCabLeg(B, G, x + wp.x, z + wp.z, 0, 0.24, [sx * 0.5, sz]); }
  // cushions: gold damask and rose velvet
  for (const [cx, c, rot] of [[-w / 2 + 0.42, M.vnDamG, 0.2], [w / 2 - 0.42, M.vnDamG, -0.2], [-w / 2 + 0.75, M.vnVelR, 0.1], [w / 2 - 0.76, M.vnVelR, -0.12]]) P(kitPillowG(0.46, 0.42, 0.14), c, cx, 0.76, -d / 2 + 0.24, -0.25, rot, 0);
  seat(); }
// a gilt-and-velvet armchair (a Venetian bergère); faces local +z
function vnArmchair(B, x, z, ry) { const M = MATS, P = kitP(B, x, 0, z, ry), U = M.vnVel, G = M.vnGild;
  if (modelPutRef('salon', 'bergere', mtx(x, 0, z, 0, ry - PI, 0), { geGold: G, geDamC: U, geVelM: M.vnDamG })) { colCirc(x, z, 0.38, 'chair'); aoBlob(x, z, 0.42, 0.42, 0.5, ry); return; }
  P(vnRB(0.66, 0.16, 0.6, 0.05, 2), U, 0, 0.44, 0.02); P(vnRB(0.6, 0.62, 0.12, 0.06, 2), U, 0, 0.84, -0.27, -0.14);
  P(new THREE.TorusGeometry(0.32, 0.025, 6, 20, PI), G, 0, 1.07, -0.305, -0.14, 0, 0, 1, 0.5, 1);
  for (const s of [-1, 1]) { P(boxF(0.06, 0.04, 0.52), G, s * 0.33, 0.66, 0.02); P(vnRB(0.08, 0.06, 0.4, 0.02, 2), U, s * 0.33, 0.69, 0.04); P(boxF(0.04, 0.24, 0.04), G, s * 0.33, 0.55, 0.25); }
  P(boxF(0.7, 0.07, 0.05), G, 0, 0.34, 0.31); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const wp = new THREE.Vector3(sx * 0.29, 0, sz * 0.26).applyAxisAngle(new THREE.Vector3(0, 1, 0), ry); vnCabLeg(B, G, x + wp.x, z + wp.z, 0, 0.36, [0, sz]); }
  P(kitPillowG(0.38, 0.32, 0.12), M.vnDamG, 0, 0.66, -0.13, -0.3, 0, 0);
  colCirc(x, z, 0.38, 'chair'); aoBlob(x, z, 0.42, 0.42, 0.5, ry); }
// a small chair (balcony and table): wrought iron with a velvet cushion; faces local +z
function vnSmallChair(B, x, z, ry, iron) { if (!iron && photoPut('fauteuil', x, 0, z, ry, 0.96)) { colCirc(x, z, 0.28, 'chair'); aoBlob(x, z, 0.32, 0.32, 0.4); return; }   // a carved Louis XV fauteuil (Poly Haven)
  const M = MATS, P = kitP(B, x, 0, z, ry), F = iron ? M.vnIron : M.vnWood;
  P(cylG(0.21, 0.21, 0.03, 18), F, 0, 0.44, 0.02); P(cylG(0.2, 0.2, 0.05, 18), iron ? M.vnVel : M.vnDamG, 0, 0.475, 0.02);
  for (const [lx, lz] of [[-0.16, 0.16], [0.16, 0.16], [-0.16, -0.12], [0.16, -0.12]]) P(cylG(0.012, 0.014, 0.44, 6), F, lx, 0.22, lz);
  P(new THREE.TorusGeometry(0.19, 0.012, 5, 18, PI), F, 0, 0.62, -0.17, 0, 0, 0, 1, 1.0, 1); for (const s of [-1, 1]) P(cylG(0.012, 0.012, 0.42, 5), F, s * 0.17, 0.62, -0.17);
  for (let k = -2; k <= 2; k++) P(new THREE.TorusGeometry(0.05, 0.007, 4, 10), F, k * 0.065, 0.72, -0.172, 0, 0, 0);
  colCirc(x, z, 0.26, 'chair'); }
// ---------- the Venetian mirror over the console, two Murano sconces, the welcome card, the bracket clock and a carnival mask ----------
function vnMirrorWall(B) { const M = MATS, W = kitWall('x', VN.R.x0, 1), zc = 3.9, mw = 1.2, mh = 1.85, my = 2.12;
  // the mirror: plate, Venetian etched border (cut-out), a carved gilt crest
  { const p = kitOnWall(W, zc, my, 0.03); B.add(boxF(0.04, mh + 0.36, mw + 0.36), M.vnGild, mtx(p.x - 0.005, p.y, p.z)); const q = kitOnWall(W, zc, my, 0.052); B.add(planeUV(mw, mh, [0, 0, 1, 1]), M.vnMirror, mtx(q.x, q.y, q.z, 0, q.ry, 0)); }
  if (M.vnVenice) { const bw = 0.2, o = 0.058; for (const [a0, a1, y0, y1, rot] of [[-mw / 2 - bw, mw / 2 + bw, mh / 2, mh / 2 + bw, 0], [-mw / 2 - bw, mw / 2 + bw, -mh / 2 - bw, -mh / 2, PI], [-mw / 2 - bw, -mw / 2, -mh / 2, mh / 2, PI / 2], [mw / 2, mw / 2 + bw, -mh / 2, mh / 2, -PI / 2]]) {
      const L = rot === 0 || rot === PI ? a1 - a0 : y1 - y0, g = planeUV(L, bw, [0, 0.02, L / 0.62, 0.98]); g.rotateZ(rot); const c = kitOnWall(W, zc + W.k * (a0 + a1) / 2, my + (y0 + y1) / 2, o); B.add(g, M.vnVenice, mtx(c.x, c.y, c.z, 0, c.ry, 0)); } }
  if (M.vnCart) { const c = kitOnWall(W, zc, my + mh / 2 + 0.42, 0.04); B.add(planeUV(1.0, 1.0 * 511 / 512, [0, 0, 1, 1]), M.vnCart, mtx(c.x, c.y, c.z, 0, c.ry, 0)); }
  // the console: a marble top on a carved gilt base
  { const x0 = VN.R.x0, tw = 1.55, td = 0.5, ty = 0.86; vnBox(x0 + 0.02, x0 + td, ty - 0.035, ty, zc - tw / 2, zc + tw / 2, M.vnEmp); vnBox(x0 + 0.03, x0 + td - 0.04, ty - 0.17, ty - 0.035, zc - tw / 2 + 0.05, zc + tw / 2 - 0.05, M.vnGild);
    for (const s of [-1, 1]) vnCabLeg(B, M.vnGild, x0 + td - 0.1, zc + s * (tw / 2 - 0.12), 0.05, ty - 0.1, [1, 0]); vnBox(x0 + 0.05, x0 + td - 0.15, 0.04, 0.09, zc - tw / 2 + 0.12, zc + tw / 2 - 0.12, M.vnGild);
    colRect(x0 + td / 2, zc, td / 2, tw / 2, 0, 'console');
    // on it: a gilt bracket clock (it ticks), a bouquet, the welcome card, a white-and-gold carnival mask on a little stand
    vnBox(x0 + 0.12, x0 + 0.3, ty, ty + 0.3, zc - 0.48, zc - 0.28, M.vnBurl); B.add(cylG(0.075, 0.075, 0.012, 20), M.vnPorc, mtx(x0 + 0.302, ty + 0.19, zc - 0.38, 0, 0, PI / 2)); B.add(new THREE.TorusGeometry(0.078, 0.008, 5, 20), M.vnGold, mtx(x0 + 0.306, ty + 0.19, zc - 0.38, 0, PI / 2, 0));
    B.add(latheG([[0, 0], [0.12, 0], [0.11, 0.03], [0.04, 0.06], [0, 0.1]], 10), M.vnGold, mtx(x0 + 0.21, ty + 0.3, zc - 0.38)); VN.clockAt = [x0 + 0.3, ty + 0.19, zc - 0.38];
    kitFlowers(B, x0 + 0.22, ty, zc + 0.42, 0.9, 'grand');
    { const g = planeUV(0.15, 0.1, [0, 0, 1, 1]); g.rotateX(-PI / 2 + 0.12); B.add(g, M.vnCard, mtx(x0 + 0.33, ty + 0.012, zc + 0.02, 0, PI / 2 + 0.2, 0)); }
    { const mx = x0 + 0.3, mz = zc - 0.05, my2 = ty + 0.2; B.add(cylG(0.006, 0.006, 0.17, 5), M.vnGold, mtx(mx, ty + 0.085, mz)); B.add(cylG(0.04, 0.05, 0.01, 12), M.vnGold, mtx(mx, ty + 0.005, mz));
      const g = new THREE.SphereGeometry(0.09, 16, 12, 0, PI, 0, PI); g.scale(0.85, 1.15, 0.55); B.add(g, M.vnPorc, mtx(mx, my2, mz, 0, PI / 2 + 0.25, 0));
      for (const s of [-1, 1]) B.add(ellG(0.02, 0.011, 0.01, 8, 6), M.vnBlack, mtx(mx + 0.045, my2 + 0.025, mz + s * 0.032));
      B.add(new THREE.TorusGeometry(0.083, 0.005, 4, 24, PI), M.vnGold, mtx(mx + 0.01, my2, mz, 0, PI / 2 + 0.25, PI / 2)); for (let k = 0; k < 3; k++) B.add(ellG(0.012, 0.09, 0.006, 5, 6), M.vnRibbon, mtx(mx - 0.02, my2 + 0.13 + k * 0.01, mz - 0.03 + k * 0.03, 0, 0, -0.4 + k * 0.2)); } }
  // two Murano sconces either side of the mirror
  for (const s of [-1, 1]) { const zz = zc + s * 1.05, c = kitOnWall(W, zz, 2.15, 0.02); B.add(boxF(0.03, 0.34, 0.16), M.vnGild, mtx(c.x, c.y, c.z));
    for (const t of [-1, 1]) { const ax = VN.R.x0 + 0.24, az = zz + t * 0.14, pts = [new THREE.Vector3(VN.R.x0 + 0.04, 2.1, zz), new THREE.Vector3(VN.R.x0 + 0.14, 2.02, zz + t * 0.08), new THREE.Vector3(ax, 2.12, az), new THREE.Vector3(ax, 2.22, az)];
      B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.012, 5, false), M.vnMur, null); B.add(latheG([[0, 0], [0.05, 0.01], [0.06, 0.025], [0, 0.025]], 10), M.vnMurT, mtx(ax, 2.22, az));
      B.add(cylG(0.013, 0.013, 0.09, 6), M.vnWax, mtx(ax, 2.29, az)); B.add(latheG([[0, 0], [0.014, 0.01], [0.015, 0.025], [0.008, 0.05], [0, 0.062]], 8), M.vnBulb, mtx(ax, 2.335, az)); halo(ax, 2.37, az, 0.2, [1, 0.8, 0.55], 3); }
    hitBox('Sconce', VN.R.x0 + 0.15, 2.2, zz, 0.3, 0.4, 0.5, 'barlamps'); }
  PL.vnScon = [VN.R.x0 + 0.5, 2.3, zc]; }
// ---------- the right wall: a veduta of an Italian lake over a burr-walnut commode with a lamp and flowers ----------
function vnCommodeWall(B) { const M = MATS, W = kitWall('x', VN.R.x1, -1), zc = 3.9, x1 = VN.R.x1;
  kitFrame(B, W, zc, 2.45, 1.9, 1.9, 0.12, M.vnPaintL, [0, 0, 1, 1], { frame: M.vnGilt, back: M.vnGild, asp: 2.72 });
  { const tw = 1.4, td = 0.52, ty = 0.88; vnBox(x1 - td, x1 - 0.02, ty - 0.03, ty, zc - tw / 2, zc + tw / 2, M.vnCal); vnBox(x1 - td + 0.02, x1 - 0.03, 0.16, ty - 0.03, zc - tw / 2 + 0.03, zc + tw / 2 - 0.03, M.vnBurl);
    for (const y of [0.32, 0.58]) { vnBox(x1 - td + 0.012, x1 - td + 0.02, y - 0.1, y + 0.1, zc - tw / 2 + 0.08, zc + tw / 2 - 0.08, M.vnBurl); for (const s of [-1, 1]) B.add(new THREE.TorusGeometry(0.03, 0.006, 5, 12, PI), M.vnGold, mtx(x1 - td, y, zc + s * 0.38, 0, PI / 2, PI)); }
    for (const s of [-1, 1]) vnCabLeg(B, M.vnGild, x1 - td + 0.06, zc + s * (tw / 2 - 0.06), 0, 0.18, [-1, 0]);
    colRect(x1 - td / 2, zc, td / 2, tw / 2, 0, 'commode');
    kitLamp(B, x1 - 0.25, ty, zc - 0.45, 'vnLampC', 1, 1.05, { base: M.vnPorc, shade: M.vnShade, trim: M.vnGold, bulb: M.vnBulb });
    kitFlowers(B, x1 - 0.26, ty, zc + 0.36, 0.85, 'blush'); for (let k = 0; k < 3; k++) vnBox(x1 - 0.42, x1 - 0.18, ty + k * 0.035, ty + (k + 1) * 0.035 - 0.003, zc - 0.05 - k * 0.01, zc + 0.12 + k * 0.01, [M.vnVel, M.vnDamG, M.vnWood][k]); } }
// ---------- the back wall: a Rococo portrait and a still life either side of the doors, a gilt side table, the bar cart ----------
function vnBackWall(B) { const M = MATS, W = kitWall('z', VN.R.z1, -1);
  kitFrame(B, W, -2.75, 2.25, 0.95, 1.14, 0.1, M.vnPaintP, [0, 0, 1, 1], { frame: M.vnGilt, back: M.vnGild, asp: 2.72 });
  kitFrame(B, W, 2.75, 2.25, 0.95, 1.19, 0.1, M.vnPaintS, [0, 0, 1, 1], { frame: M.vnGilt, back: M.vnGild, asp: 2.72 });
  // the bar cart: brass, two glass shelves, Aperol, Campari, a prosecco in a bucket, glasses
  { const x = 2.75, z = VN.R.z1 - 0.42, w = 0.8, d = 0.42; for (const y of [0.25, 0.72]) vnBox(x - w / 2, x + w / 2, y - 0.01, y, z - d / 2, z + d / 2, M.vnGlass);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.add(cylG(0.01, 0.01, 0.82, 6), M.vnBrass, mtx(x + sx * w / 2, 0.45, z + sz * d / 2)); for (const sz of [-1, 1]) B.add(cylG(0.01, 0.01, w, 6), M.vnBrass, mtx(x, 0.86, z + sz * d / 2, 0, 0, PI / 2));
    for (const sx of [-1, 1]) B.add(new THREE.TorusGeometry(0.06, 0.012, 5, 14), M.vnBlack, mtx(x + sx * w / 2, 0.06, z + d / 2 - 0.02, 0, PI / 2, 0));
    if (photoHas('w_champagne')) { photoPut('w_champagne', x + 0.24, 0.72, z - 0.03, 2.9, 1); photoPut('w_alsace', x + 0.1, 0.72, z - 0.08, 3.4, 1); photoPut('w_bordeaux', x - 0.04, 0.72, z - 0.03, 2.6, 1); photoPut('goblet', x + 0.02, 0.25, z - 0.08, 0, 0.62); }
    for (const [bx, c, h] of [[-0.28, 0xe8501a, 0.3], [-0.16, 0xa8101c, 0.32], ...(photoHas('w_champagne') ? [] : [[-0.04, 0x2a4a2a, 0.36], [0.24, 0x7a5a20, 0.28]])]) { const m = stdMat('vnBtl' + h, { color: c, roughness: 0.08, envMapIntensity: 1.2, transparent: true, opacity: 0.85, depthWrite: false, cast: false }, { noWet: true, key: 'vnp' });
      B.add(latheG([[0, 0], [0.035, 0], [0.038, h * 0.6], [0.02, h * 0.75], [0.013, h * 0.85], [0.013, h], [0, h]], 10), m, mtx(x + bx, 0.72, z - 0.04)); }
    for (let k = 0; k < 4; k++) B.add(latheG([[0, 0], [0.03, 0], [0.004, 0.005], [0.004, 0.08], [0.035, 0.1], [0.04, 0.16], [0.036, 0.19], [0, 0.19]], 10), M.vnGlass, mtx(x - 0.25 + k * 0.12, 0.25, z + 0.08));
    colRect(x, z, w / 2, d / 2, 0, 'cart'); }
  { const x = -2.75, z = VN.R.z1 - 0.3; vnBox(x - 0.45, x + 0.45, 0.78, 0.82, z - 0.22, z + 0.22, M.vnCal); vnBox(x - 0.42, x + 0.42, 0.66, 0.78, z - 0.2, z + 0.2, M.vnGild); for (const s of [-1, 1]) vnCabLeg(B, M.vnGild, x + s * 0.36, z + 0.12, 0, 0.68, [0, 1]);
    if (!photoCandles('candelabra', x - 0.17, 0.82, z, 0.3, 0.8, B, M.vnBulb, 3)) kitOrchid(B, x - 0.15, 0.82, z, 0.9, 0.3); for (let k = 0; k < 4; k++) vnBox(x + 0.06, x + 0.34, 0.82 + k * 0.03, 0.82 + (k + 1) * 0.03 - 0.003, z - 0.12 + k * 0.008, z + 0.08 - k * 0.006, [M.vnVel, M.vnDamG, M.vnWood, M.vnVelR][k]); colRect(x, z, 0.45, 0.22, 0, 'table'); } }
// ---------- the desk at the left window, the breakfast table at the right window ----------
function vnDesk(B) { const M = MATS, x = VN.SWX[0], z = 1.05, w = 1.25, d = 0.62, ty = 0.76;
  vnBox(x - w / 2, x + w / 2, ty - 0.035, ty, z - d / 2, z + d / 2, M.vnBurl); vnBox(x - w / 2 + 0.04, x + w / 2 - 0.04, ty - 0.13, ty - 0.035, z - d / 2 + 0.03, z + d / 2 - 0.03, M.vnBurl);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) vnCabLeg(B, M.vnGild, x + sx * (w / 2 - 0.07), z + sz * (d / 2 - 0.07), 0, ty - 0.13, [sx, sz]);
  B.add(new THREE.TorusGeometry(0.025, 0.006, 5, 12, PI), M.vnGold, mtx(x, ty - 0.08, z + d / 2 - 0.02, 0, 0, PI));
  // on it: the lamp, a leather blotter, the palazzo's notepaper and a pen, a guide to Venice, the welcome letter
  kitLamp(B, x - 0.45, ty, z - 0.16, 'vnLampD', 1, 0.85, { base: M.vnBrass, shade: M.vnShade, trim: M.vnGold, bulb: M.vnBulb });
  vnBox(x - 0.25, x + 0.3, ty, ty + 0.006, z - 0.12, z + 0.2, M.vnVel); { const g = planeUV(0.21, 0.297, [0, 0, 1, 1]); g.rotateX(-PI / 2); B.add(g, M.vnLetter, mtx(x + 0.04, ty + 0.0075, z + 0.04, 0, 0.12, 0)); }
  B.add(cylG(0.005, 0.005, 0.14, 6), M.vnBlack, mtx(x + 0.22, ty + 0.012, z + 0.1, PI / 2, 0, PI / 2 - 0.4)); B.add(cylG(0.025, 0.03, 0.05, 10), M.vnGlass, mtx(x + 0.34, ty + 0.025, z - 0.12));
  vnBox(x + 0.32, x + 0.5, ty, ty + 0.025, z + 0.05, z + 0.29, M.vnGuide); colRect(x, z, w / 2, d / 2, 0, 'desk');
  vnSmallChair(B, x, z + 0.68, PI, false); }
function vnBreakfast(B) { const M = MATS, [x, z] = VN.seatT, R = 0.45, ty = 0.74;
  B.add(cylG(R, R, 0.03, 32), M.vnCal, mtx(x, ty - 0.015, z)); B.add(cylG(0.05, 0.08, ty - 0.08, 12), M.vnGild, mtx(x, (ty - 0.08) / 2 + 0.04, z));
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3; addBeam(B, M.vnGild, [x, 0.12, z], [x + Math.cos(a) * 0.3, 0.02, z + Math.sin(a) * 0.3], 0.04, 0.04); }
  colCirc(x, z, R + 0.02, 'table'); aoBlob(x, z, R + 0.05, R + 0.05, 0.35);
  kitFlowers(B, x + 0.12, ty, z + 0.12, 0.62, 'white');
  // coffee for two: cups on saucers, a silver pot
  if (photoHas('teapot')) { photoCup(B, x - 0.24, ty, z - 0.06, 0.6, MATS.vnCoffee || stdMat('vnCoffee', { color: 0x3a1c0a, roughness: 0.12 })); photoCup(B, x + 0.22, ty, z - 0.18, 2.6, MATS.vnCoffee); photoPut('teapot', x - 0.04, ty, z - 0.26, 0.5, 0.95); photoPut('teaplate', x - 0.06, ty, z + 0.1, 0, 1); photoPut('croissant', x - 0.08, ty + 0.012, z + 0.085, 0.5, 0.8); photoPut('croissant', x - 0.03, ty + 0.014, z + 0.13, 1.2, 0.74); }
  else for (const [dx, dz] of [[-0.24, -0.06], [0.2, -0.16]]) { B.add(cylG(0.07, 0.065, 0.01, 18), M.vnPorc, mtx(x + dx, ty + 0.005, z + dz)); B.add(latheG([[0, 0], [0.025, 0], [0.04, 0.03], [0.042, 0.055], [0.038, 0.056], [0, 0.01]], 14), M.vnPorc, mtx(x + dx, ty + 0.01, z + dz)); }
  if (!photoHas('teapot')) B.add(latheG([[0, 0], [0.05, 0], [0.065, 0.06], [0.06, 0.14], [0.03, 0.18], [0.035, 0.2], [0, 0.21]], 14), M.vnSilver, mtx(x - 0.05, ty, z - 0.25));
  vnSmallChair(B, VN.chairT[0], VN.chairT[1], 2.81, false); vnSmallChair(B, x + 0.58, z + 0.52, -2.95, false); }
// ---------- the low table between the armchairs ----------
function vnLowTable(B) { const M = MATS, x = VN.chand[0], z = VN.chand[1] - 0.05, w = 1.15, d = 0.62, ty = 0.44;
  vnBox(x - w / 2, x + w / 2, ty - 0.04, ty, z - d / 2, z + d / 2, M.vnEmp); vnBox(x - w / 2 + 0.03, x + w / 2 - 0.03, ty - 0.11, ty - 0.04, z - d / 2 + 0.03, z + d / 2 - 0.03, M.vnGild);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) vnCabLeg(B, M.vnGild, x + sx * (w / 2 - 0.08), z + sz * (d / 2 - 0.08), 0, ty - 0.1, [sx, sz]);
  colRect(x, z, w / 2, d / 2, 0, 'table');
  // a Murano bowl of glass fruit, art books, a silver tray with a decanter and two glasses
  B.add(latheG([[0, 0], [0.05, 0], [0.04, 0.02], [0.16, 0.08], [0.2, 0.1], [0.19, 0.105], [0.15, 0.085], [0, 0.03]], 18), M.vnMurT, mtx(x - 0.2, ty, z));
  for (const [dx, dz, c] of [[-0.24, 0.02, 'vnMurA'], [-0.16, -0.04, 'vnMurP'], [-0.2, 0.06, 'vnMurA'], [-0.14, 0.05, 'vnMurP']]) B.add(new THREE.SphereGeometry(0.045, 10, 8), M[c], mtx(x + dx, ty + 0.08, z + dz));
  for (let k = 0; k < 3; k++) vnBox(x + 0.12, x + 0.46 - k * 0.03, ty + k * 0.03, ty + (k + 1) * 0.03 - 0.003, z - 0.2 + k * 0.01, z + 0.06 - k * 0.01, [M.vnDamG, M.vnVel, M.vnWood][k]);
  if (photoCandles('candle3', x + 0.3, ty, z + 0.17, 0.2, 1, B, M.vnBulb, 1)) return;   // a brass three-branch candlestick
  B.add(cylG(0.15, 0.15, 0.01, 24), M.vnSilver, mtx(x + 0.28, ty + 0.005, z + 0.17)); B.add(latheG([[0, 0], [0.05, 0], [0.06, 0.08], [0.03, 0.15], [0.018, 0.2], [0.03, 0.22], [0, 0.24]], 12), M.vnGlass, mtx(x + 0.26, ty + 0.01, z + 0.17)); }
// ---------- the balcony: a little marble table and two iron chairs facing the Salute, spritz at golden hour, cicchetti, a hurricane candle ----------
function vnBalconyTable(B) { const M = MATS, x = -0.12, z = -1.42, ty = 0.72, R = 0.3;
  B.add(cylG(R, R, 0.025, 28), M.vnCal, mtx(x, ty - 0.0125, z)); B.add(cylG(0.02, 0.025, ty - 0.06, 8), M.vnIron, mtx(x, (ty - 0.06) / 2 + 0.03, z));
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + 0.4; addBeam(B, M.vnIron, [x, 0.12, z], [x + Math.cos(a) * 0.24, 0.015, z + Math.sin(a) * 0.24], 0.022, 0.022); }
  colCirc(x, z, R + 0.02, 'table');
  // two spritz in wine glasses with an orange slice and a green olive
  for (const [dx, dz] of [[-0.14, 0.05], [0.12, -0.08]]) { const gx = x + dx, gz = z + dz;
    B.add(latheG([[0, 0], [0.035, 0], [0.004, 0.006], [0.004, 0.09], [0.03, 0.105], [0.045, 0.15], [0.042, 0.2], [0, 0.2]], 14), M.vnGlass, mtx(gx, ty, gz));
    B.add(latheG([[0, 0], [0.025, 0.002], [0.04, 0.035], [0.043, 0.075], [0, 0.075]], 14), M.vnSpritz, mtx(gx, ty + 0.105, gz));
    B.add(cylG(0.032, 0.032, 0.006, 14), M.vnOrange, mtx(gx + 0.01, ty + 0.16, gz, PI / 2 - 0.3, 0, 0.2)); B.add(ellG(0.011, 0.014, 0.011, 8, 6), M.vnOlive, mtx(gx - 0.012, ty + 0.17, gz + 0.01)); B.add(cylG(0.0015, 0.0015, 0.09, 4), M.vnWood, mtx(gx - 0.012, ty + 0.17, gz + 0.01, 0.4, 0, 0.3)); }
  // cicchetti on a little plate: crostini with baccalà, prosciutto, a bowl of olives
  B.add(cylG(0.11, 0.1, 0.012, 20), M.vnPorc, mtx(x + 0.06, ty + 0.006, z + 0.12)); for (let k = 0; k < 3; k++) { const a = k * TAU / 3; vnBox(x + 0.06 + Math.cos(a) * 0.05 - 0.03, x + 0.06 + Math.cos(a) * 0.05 + 0.03, ty + 0.012, ty + 0.028, z + 0.12 + Math.sin(a) * 0.05 - 0.02, z + 0.12 + Math.sin(a) * 0.05 + 0.02, M.vnBread);
    B.add(ellG(0.026, 0.008, 0.017, 8, 4), k === 1 ? M.vnHam : M.vnBacc, mtx(x + 0.06 + Math.cos(a) * 0.05, ty + 0.031, z + 0.12 + Math.sin(a) * 0.05)); }
  B.add(latheG([[0, 0], [0.02, 0], [0.045, 0.025], [0.048, 0.03], [0, 0.012]], 14), M.vnPorc, mtx(x - 0.12, ty, z - 0.13)); for (let k = 0; k < 6; k++) B.add(ellG(0.011, 0.014, 0.011, 6, 5), M.vnOlive, mtx(x - 0.12 + Math.cos(k) * 0.02, ty + 0.025, z - 0.13 + Math.sin(k) * 0.02));
  // the hurricane candle
  B.add(cylG(0.035, 0.035, 0.06, 12), M.vnWax, mtx(x + 0.17, ty + 0.03, z + 0.06)); B.add(latheG([[0.045, 0], [0.05, 0.04], [0.058, 0.13], [0.05, 0.2], [0.046, 0.21]], 16), M.vnGlass, mtx(x + 0.17, ty, z + 0.06));
  B.add(latheG([[0, 0], [0.007, 0.008], [0.006, 0.02], [0, 0.032]], 8), M.vnFlame, mtx(x + 0.17, ty + 0.064, z + 0.06)); PL.vnCandle = [x + 0.17, ty + 0.12, z + 0.06]; halo(x + 0.17, ty + 0.1, z + 0.06, 0.18, [1, 0.72, 0.4], 1);
  vnSmallChair(B, VN.seatB[0], VN.seatB[1], -2.72, true); vnSmallChair(B, 0.62, -1.48, -2.95, true);
  hitBox('Candle', x + 0.17, ty + 0.1, z + 0.06, 0.15, 0.25, 0.15, 'lanterns'); }
// ---------- canvas textures for the room: the welcome card, the notepaper, the guidebook ----------
function vnRoomTex() { const M = MATS, S = (n, t, r) => stdMat(n, { map: t, roughness: r || 0.85, tile: 1, envMapIntensity: 0.3 }, { noWet: true, key: 'vnp' });
  { const [c, g] = kitCv(384, 256); g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 384, 256); g.strokeStyle = '#b8902c'; g.lineWidth = 4; g.strokeRect(10, 10, 364, 236); g.lineWidth = 1; g.strokeRect(18, 18, 348, 220);
    g.fillStyle = '#7a1418'; g.font = 'italic 34px Georgia, serif'; g.textAlign = 'center'; g.fillText('Benvenuto,', 192, 100); g.fillText('Mr Trimble', 192, 146); g.fillStyle = '#6a5a3a'; g.font = '16px Georgia, serif'; g.fillText('Spritz on the balcony at sunset', 192, 196); S('vnCard', canvasTex(c)); }
  { const [c, g] = kitCv(256, 362); g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 256, 362); g.fillStyle = '#7a1418'; g.font = '600 15px Georgia, serif'; g.textAlign = 'center'; g.fillText('PALAZZO SUL CANAL GRANDE', 128, 40); g.fillStyle = '#b8902c'; g.fillRect(78, 50, 100, 1.5);
    g.fillStyle = '#333'; g.font = 'italic 15px Georgia, serif'; g.textAlign = 'left'; ['Dear Mr Trimble,', '', 'The Salute is floodlit from', 'nightfall, and the bells ring', 'the Ave Maria at sunset.', 'The gondola at our poles is', 'yours whenever you like.', '', 'Buona permanenza.'].forEach((l, i) => g.fillText(l, 30, 90 + i * 22)); S('vnLetter', canvasTex(c)); }
  { const [c, g] = kitCv(256, 340); g.fillStyle = '#1d3a5a'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#e8d090'; g.font = '700 34px Georgia, serif'; g.textAlign = 'center'; g.fillText('VENEZIA', 128, 150); g.font = '15px Georgia, serif'; g.fillText('a walker’s guide', 128, 180); S('vnGuide', canvasTex(c), 0.6); }
  stdMat('vnBread', { color: col(0xd8a868), roughness: 0.9, tile: 1 }, { noWet: true, key: 'vnp' }); stdMat('vnHam', { color: col(0xc86a6a), roughness: 0.6, tile: 1 }, { noWet: true, key: 'vnp' }); stdMat('vnBacc', { color: col(0xf2ead8), roughness: 0.7, tile: 1 }, { noWet: true, key: 'vnp' });
  stdMat('vnTerraP', { color: col(0xb8643c), roughness: 0.85, tile: 1 }, { noWet: true, key: 'vnp' }); kitTM('vnVelC', 'vnVelT', 0.5, { side: THREE.DoubleSide, envMapIntensity: 0.35, color: 0xd8b0b0 }, { noWet: true, key: 'vnt' }, 0x7a1018); MATS.vnVelC.color.multiplyScalar(1.7); void M; }
// ---------- all of it ----------
function vnFurnish() { const B = SB;
  vnChandelier(B, VN.chand[0], VN.chand[1]); vnCurtains(B);
  vnSofa(B, VN.seatS[0], 5.05, PI, 2.3); vnArmchair(B, -1.5, 3.85, PI / 2 + 0.15); vnArmchair(B, 1.5, 3.85, -PI / 2 - 0.15); vnLowTable(B);
  vnMirrorWall(B); vnCommodeWall(B); vnBackWall(B); vnDesk(B); vnBreakfast(B); vnBalconyTable(B);
  // a kentia palm in a jardinière by the quadrifora, potted geraniums on the balcony's corners
  kitKentia(B, -3.95, 6.95, 1.75); colCirc(-3.95, 6.95, 0.32, 'pot'); for (const [x, z] of [[VN.BAL.x0 + 0.35, VN.BAL.z0 + 0.4], [VN.BAL.x1 - 0.35, VN.BAL.z0 + 0.4]]) { B.add(latheG([[0, 0], [0.13, 0], [0.17, 0.26], [0.19, 0.28], [0, 0.28]], 14), MATS.vnTerraP, mtx(x, 0, z)); kitShrub(B, x, 0.27, z, { kind: 'geranium', h: 0.4, r: 0.22 }); colCirc(x, z, 0.22, 'pot'); }
}
