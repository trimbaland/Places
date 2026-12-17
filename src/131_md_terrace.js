// ===================== 131 MADRID: the terrace's own furniture (v89 redesign) =====================
// Slim teak and smooth linen, nothing shaggy. Everything here is within arm's reach of a seat, so it is real 3-D, but cheap:
// plain materials (flat colour or one linen read), no normal maps, a few hundred triangles a piece.
// Local frame of a seat piece (kitP): the front faces +z, the back is -z; a piece with ry = PI faces -z, toward the palace.
// Seat heights (cushion tops) match the spots' eyes: sofa/lounge 0.47 (eye 1.22), dining pad 0.47 (eye 1.25).

// a deep teak lounge sofa (len 1.0 for an armchair, 2.2 for a sofa): slatted-look teak frame, loose linen seat and back cushions
function mdLounge(B, x, z, ry, len, acc, o) {
  o = o || {};
  const P = kitP(B, x, 0, z, ry), T = MATS.mdTeak, U = MATS.mdUph, D = 0.92, hl = len / 2;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P(boxG(0.05, 0.12, 0.05), T, sx * (hl - 0.07), 0.06, sz * (D / 2 - 0.07));
  P(boxG(len - 0.02, 0.1, D - 0.02), T, 0, 0.17, 0);
  for (const s of [-1, 1]) {
    const ax = s * (hl - 0.0375);
    for (const zz of [-D / 2 + 0.035, D / 2 - 0.035]) P(boxG(0.075, 0.5, 0.07), T, ax, 0.36, zz);      // arm posts
    for (let k = 0; k < 3; k++) P(boxG(0.07, 0.07, D - 0.14), T, ax, 0.26 + k * 0.13, 0);             // arm slats
    P(boxG(0.11, 0.035, D + 0.02), T, ax, 0.62, 0);                                                    // arm cap
  }
  for (let k = 0; k < 4; k++) P(boxG(len - 0.15, 0.07, 0.045), T, 0, 0.24 + k * 0.1, -D / 2 + 0.03);   // back slats
  P(boxG(len - 0.15, 0.035, 0.1), T, 0, 0.62, -D / 2 + 0.05);                                           // back cap
  const n = Math.max(1, Math.round((len - 0.15) / 0.74)), w = (len - 0.15) / n;
  for (let i = 0; i < n; i++) {
    const cx = -(len - 0.15) / 2 + w * (i + 0.5);
    P(roundBoxG(w - 0.012, 0.25, 0.7, 0.06, 2), U, cx, 0.345, 0.07);                       // seat cushion, top at 0.47
    P(roundBoxG(w - 0.012, 0.5, 0.2, 0.07, 2), U, cx, 0.7, -D / 2 + 0.17, -0.2);            // back cushion leaning
  }
  if (acc) for (let i = 0; i < acc.length; i++) {
    const s = i % 2 ? 1 : -1, px = s * (hl - 0.32 - (i >> 1) * 0.3);
    P(roundBoxG(0.4, 0.36, 0.13, 0.055, 2), acc[i], px, 0.67, -D / 2 + 0.3, -0.35, s * 0.2, 0);
  }
  if (o.throw) P(boxG(0.5, 0.02, 0.9), o.throw, (len > 1.5 ? hl - 0.6 : 0), 0.482, 0.0, 0, 0.1, 0);
  aoBlob(x, z, hl + 0.05, D / 2 + 0.05, 0.34, ry); colRect(x, z, hl, D / 2, ry, o.tag || 'lounge');
}

// a teak dining armchair with a linen seat pad and a slatted back
function mdDiner(B, x, z, ry) {
  const P = kitP(B, x, 0, z, ry), T = MATS.mdTeak, U = MATS.mdUph;
  for (const sx of [-1, 1]) {
    P(boxG(0.04, 0.44, 0.04), T, sx * 0.21, 0.22, 0.19, 0, 0, sx * 0.03);                     // front legs
    P(boxG(0.04, 0.95, 0.04), T, sx * 0.21, 0.47, -0.2, -0.1, 0, sx * 0.02);                   // back posts, raked
    P(boxG(0.035, 0.03, 0.4), T, sx * 0.235, 0.66, 0.0);                                       // arm
    P(boxG(0.035, 0.22, 0.035), T, sx * 0.235, 0.55, 0.19);                                    // arm post
  }
  P(boxG(0.46, 0.04, 0.44), T, 0, 0.42, 0.0);                                                  // seat frame
  P(roundBoxG(0.42, 0.07, 0.4, 0.03, 2), U, 0, 0.465, 0.01);                                   // pad, top 0.50
  for (let k = 0; k < 3; k++) P(boxG(0.4, 0.05, 0.022), T, 0, 0.62 + k * 0.12, -0.235 - k * 0.012, -0.1);   // slats
  P(roundBoxG(0.4, 0.06, 0.05, 0.02, 2), T, 0, 0.93, -0.27, -0.1);                              // curved top rail
  aoBlob(x, z, 0.34, 0.34, 0.4, ry); colCirc(x, z, 0.3, 'chair');
}

// a travertine-topped pedestal table with a teak apron
function mdPedTable(B, x, z, R, Y) {
  B.add(cylG(R, R, 0.045, 32), MATS.mdTop, mtx(x, Y - 0.0225, z));
  B.add(cylG(R - 0.06, R - 0.08, 0.08, 28), MATS.mdTeak, mtx(x, Y - 0.085, z));
  B.add(latheG([[0, 0], [0.3, 0], [0.31, 0.03], [0.1, 0.09], [0.065, 0.2], [0.065, Y - 0.12], [0.18, Y - 0.1], [0, Y - 0.1]], 20), MATS.mdTeak, mtx(x, 0, z));
  aoBlob(x, z, R + 0.1, R + 0.1, 0.3, 0); colCirc(x, z, R * 0.7, 'table');
}

// festoon lights: two slim posts and a sagging wire with a bulb every ~0.35 m; high, so it crosses sky and never the palace
function mdFestoon(B, a, b, sag, hang) {
  for (const p of [a, b]) {
    B.add(cylG(0.018, 0.026, p[1], 8), MATS.mdMetal, mtx(p[0], p[1] / 2, p[2]));
    B.add(cylG(0.09, 0.11, 0.05, 12), MATS.mdMetal, mtx(p[0], 0.025, p[2]));
  }
  const pts = [], N = 40;
  for (let i = 0; i <= N; i++) { const t = i / N; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t)); }
  const c = new THREE.CatmullRomCurve3(pts);
  B.add(new THREE.TubeGeometry(c, 60, 0.004, 4, false), MATS.mdMetal, null);
  const nb = Math.round(c.getLength() / 0.38);
  for (let i = 1; i < nb; i++) {
    const q = c.getPoint(i / nb);
    B.add(cylG(0.003, 0.003, hang, 3), MATS.mdMetal, mtx(q.x, q.y - hang / 2, q.z));
    B.add(new THREE.SphereGeometry(0.04, 10, 8), MATS.mdBulb, mtx(q.x, q.y - hang - 0.03, q.z));
    if (i % 3 === 0) halo(q.x, q.y - hang - 0.03, q.z, 0.3, [1, 0.76, 0.4], 2);
  }
}

// the terrace's lounge, dining, corner and daybed groups
function mdFurnish2(B) {
  const A = [MATS.mdAcc1, MATS.mdAcc2, MATS.mdAcc3];
  // the view sofa group (md-view): a long teak sofa facing the palace, a stone coffee table, a pair of lounge chairs, a jute rug
  const [sx, sz] = MD.sofa;
  mdRug(B, sx, sz - 0.9, 3.8, 2.8, Math.PI);
  mdLounge(B, sx, sz, Math.PI, 2.3, [A[0], A[1], A[2]], { tag: 'sofa', throw: MATS.mdWool });
  mdPedTable(B, sx, sz - 1.5, 0.5, 0.4);
  mdStillLife(B, sx + 0.02, 0.41, sz - 1.47);
  mdLounge(B, sx - 2.1, sz - 1.3, Math.PI / 2 + 0.5, 1.0, [A[1]], { tag: 'lchair' });
  kitLamp(B, sx + 1.55, 0.0, sz - 0.1, 'mdLampV', 2, 0.9, { base: MATS.mdBronze, shade: MATS.mdUph, bulb: MATS.mdBulb });
  // the dining table (md-table)
  const [tx, tz] = MD.table;
  mdRug(B, tx, tz, 3.4, 3.4, 0);
  mdPedTable(B, tx, tz, 0.62, 0.74);
  mdStillLife(B, tx, 0.75, tz);
  mdDiner(B, tx, tz + 0.98, Math.PI); mdDiner(B, tx, tz - 0.98, 0);
  mdDiner(B, tx - 0.98, tz, Math.PI / 2); mdDiner(B, tx + 0.98, tz, -Math.PI / 2);
  // the corner: two lounge chairs and a side table
  const [cx, cz] = MD.corner;
  mdRug(B, cx + 0.35, cz + 0.1, 2.8, 2.3, 0.35);
  mdLounge(B, cx, cz, 0.55, 1.0, [A[0]], { tag: 'cchair' });
  mdLounge(B, cx + 1.4, cz + 0.75, 2.3, 1.0, [A[2]], { tag: 'cchair' });
  mdPedTable(B, cx + 0.6, cz + 0.8, 0.32, 0.46);
  mdStillLife(B, cx + 0.6, 0.47, cz + 0.77);
  kitLamp(B, cx + 1.9, 0.02, cz - 0.3, 'mdLampC', 2, 0.95, { base: MATS.mdBronze, shade: MATS.mdUph, bulb: MATS.mdBulb });
  // the daybed on the sunny side
  mdDaybed(B, MD.daybed[0], MD.daybed[1], Math.PI / 2);
  B.add(boxG(0.42, 0.06, 0.28), MATS.mdAcc1, mtx(MD.daybed[0] - 0.15, 0.42, MD.daybed[1], 0.3, 0.4, 0.2));
  B.add(boxG(0.7, 0.04, 0.46), MATS.mdWool, mtx(MD.daybed[0] + 0.15, 0.41, MD.daybed[1] + 0.05, 0.05, 0.2, 0.08));
}
