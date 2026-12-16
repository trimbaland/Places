// ===================== 126 MADRID: real street buildings (v87 rebuild) =====================
// A town house facing +z built from real parts: a stone base with shopfront windows and a door, a piano nobile and upper floors with window
// surrounds (jambs, lintel, cap, sill), iron balconies on stone slabs, stringcourses, a stepped cornice, a slate mansard with dormers and
// brick chimneys. Flat plain colours (cheap per pixel): the detail is in the geometry, spent where the terrace looks down on it.
var MDF = { s: 1, zc: 0, lod: 0 };
function mdFB(x0, x1, y0, y1, z0, z1, mat, B) { if (MDF.s < 0) { const a = 2 * MDF.zc - z1, b = 2 * MDF.zc - z0; z0 = a; z1 = b; } mdBox(x0, x1, y0, y1, z0, z1, mat, B); }
function mdFZ(z) { return MDF.s < 0 ? 2 * MDF.zc - z : z; }
function mdFacadeMats() {
  if (MATS.mdW0) return;
  const P = { noWet: true, key: 'mdplain' };
  const mk = (n, c, r, m) => stdMat(n, { color: c, roughness: r === undefined ? 0.92 : r, metalness: m || 0, envMapIntensity: 0.15 }, P);
  mk('mdW0', 0xd2ad7c); mk('mdW1', 0xcf9479); mk('mdW2', 0xe0d4b8); mk('mdW3', 0xb5694e); mk('mdW4', 0xc9bba0); mk('mdW5', 0xdcbc78);
  mk('mdTrim', 0xe6dece, 0.88); mk('mdWood', 0x4a3426, 0.7); mk('mdShut', 0x3f5a46, 0.7); mk('mdSlate', 0x454d58, 0.65, 0.15);
  mk('mdWinG', 0x1b2531, 0.4, 0);
  stdMat('mdWinL', { color: 0x2a2218, roughness: 0.3, metalness: 0, emissive: col(0xffb870), emissiveIntensity: 0 }, P);
}
function mdFrustum(B, x0, x1, z0, z1, y, h, ins, mat) {   // a four-sided roof slope that rises h over ins, with a flat top
  const P = [], U = [], I = [];
  const q = (a, b, c, d) => { const n = P.length / 3; P.push(...a, ...b, ...c, ...d); for (const p of [a, b, c, d]) U.push((p[0] + p[2]) / 2.2, p[1] / 1.6); I.push(n, n + 1, n + 2, n, n + 2, n + 3); };
  const a = [x0, y, z0], b = [x1, y, z0], c = [x1, y, z1], d = [x0, y, z1], yt = y + h, A = [x0 + ins, yt, z0 + ins], Bq = [x1 - ins, yt, z0 + ins], C = [x1 - ins, yt, z1 - ins], D = [x0 + ins, yt, z1 - ins];
  q(d, c, C, D); q(b, a, A, Bq); q(a, d, D, A); q(c, b, Bq, C); q(D, C, Bq, A);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); B.add(g, mat, null);
}
function mdWinAt(B, cx, yb, hw, hh, zf, lit, o) {   // one window: glass, mullion and transom, jambs, lintel and cap, sill
  const M = MATS, T = M.mdTrim;
  mdFB(cx - hw, cx + hw, yb, yb + hh, zf + 0.005, zf + 0.03, lit ? M.mdWinL : M.mdWinG, B);
  if (MDF.lod < 1) { mdFB(cx - 0.022, cx + 0.022, yb, yb + hh, zf + 0.03, zf + 0.06, T, B);
  mdFB(cx - hw, cx + hw, yb + hh * 0.66, yb + hh * 0.66 + 0.04, zf + 0.03, zf + 0.06, T, B);
  mdFB(cx - hw - 0.04, cx - hw, yb, yb + hh, zf + 0.03, zf + 0.07, T, B); mdFB(cx + hw, cx + hw + 0.04, yb, yb + hh, zf + 0.03, zf + 0.07, T, B); }
  mdFB(cx - hw - 0.2, cx - hw - 0.04, yb - (o.sill ? 0.05 : 0), yb + hh + 0.1, zf, zf + 0.1, T, B); mdFB(cx + hw + 0.04, cx + hw + 0.2, yb - (o.sill ? 0.05 : 0), yb + hh + 0.1, zf, zf + 0.1, T, B);
  mdFB(cx - hw - 0.2, cx + hw + 0.2, yb + hh, yb + hh + 0.2, zf, zf + 0.12, T, B);
  if (MDF.lod < 1) mdFB(cx - hw - 0.27, cx + hw + 0.27, yb + hh + 0.2, yb + hh + 0.29, zf, zf + 0.18, T, B);
  if (o.sill) mdFB(cx - hw - 0.24, cx + hw + 0.24, yb - 0.12, yb - 0.02, zf, zf + 0.2, T, B);
  if (o.shut && MDF.lod < 1) { for (const s of [-1, 1]) { const sx = cx + s * (hw + 0.2 + 0.2); mdFB(sx - 0.2, sx + 0.2, yb - 0.02, yb + hh + 0.1, zf + 0.02, zf + 0.06, M.mdShut, B); } }
}
function mdBalconyAt(B, cx, fy, hw, zf) {   // a stone slab on brackets, an iron rail with bars
  const M = MATS, hx = hw + 0.4, dz = 0.58;
  mdFB(cx - hx, cx + hx, fy - 0.14, fy + 0.02, zf, zf + dz, M.mdTrim, B);
  mdFB(cx - hx + 0.1, cx - hx + 0.3, fy - 0.42, fy - 0.14, zf, zf + 0.3, M.mdTrim, B); mdFB(cx + hx - 0.3, cx + hx - 0.1, fy - 0.42, fy - 0.14, zf, zf + 0.3, M.mdTrim, B);
  const zr = zf + dz - 0.06;
  mdFB(cx - hx, cx + hx, fy + 0.98, fy + 1.03, zr - 0.02, zr + 0.04, M.mdMetal, B);
  mdFB(cx - hx, cx + hx, fy + 0.06, fy + 0.1, zr - 0.01, zr + 0.03, M.mdMetal, B);
  const nb = MDF.lod < 1 ? Math.max(4, Math.round(hx * 2 / 0.16)) : 0;
  if (MDF.lod >= 1) mdFB(cx - hx, cx + hx, fy + 0.1, fy + 0.98, zr, zr + 0.016, M.mdMetal, B);
  for (let i = 0; i <= nb && nb; i++) { const bx = cx - hx + 0.02 + (hx * 2 - 0.04) * i / nb; mdFB(bx - 0.008, bx + 0.008, fy + 0.1, fy + 0.98, zr, zr + 0.016, M.mdMetal, B); }
  for (const s of [-1, 1]) { const sx = cx + s * (hx - 0.02); mdFB(sx - 0.02, sx + 0.02, fy + 0.02, fy + 1.03, zf + 0.02, zr + 0.04, M.mdMetal, B); }
}
// x, z: the back-left corner; w wide, d deep; top = the cornice top (absolute y); wall = a MATS name 'mdW0'..'mdW5'
function mdBuilding(B, x, z, w, d, top, wall, seed, face) {
  mdFacadeMats(); MDF.s = face < 0 ? -1 : 1; MDF.zc = z + d / 2; { const dd = Math.hypot(x + w / 2, z + d / 2 + 6); if (dd > 105) return false; MDF.lod = dd < 48 ? 0 : 1; }
  const R = mdRand(seed), M = MATS, y0 = MD.ST, zf = z + d, W = M[wall] || M.mdW0;
  const eave = top - 0.9, GH = 4.0, ATT = 2.2;
  if (eave - y0 < GH + ATT + 3) return false;
  const ns = Math.max(1, Math.round((eave - y0 - GH - ATT) / 3.3)), SH = (eave - y0 - GH - ATT) / ns;
  const nb = Math.max(2, Math.round(w / 3.3)), bw = w / nb, hw = Math.min(0.72, bw * 0.24);
  // body: stone base, plaster above
  mdFB(x, x + w, y0, y0 + GH, z, zf, M.mdStone, B);
  mdFB(x, x + w, y0 + GH, eave, z, zf, W, B);
  // corner pilasters and stringcourses
  mdFB(x - 0.02, x + 0.45, y0 + GH, eave, zf - 0.01, zf + 0.06, M.mdTrim, B); mdFB(x + w - 0.45, x + w + 0.02, y0 + GH, eave, zf - 0.01, zf + 0.06, M.mdTrim, B);
  mdFB(x - 0.06, x + w + 0.06, y0 + GH - 0.14, y0 + GH + 0.16, z, zf + 0.12, M.mdTrim, B);
  for (let f = 1; f <= ns; f++) mdFB(x - 0.02, x + w + 0.02, y0 + GH + f * SH - 0.11, y0 + GH + f * SH + 0.05, z, zf + 0.05, M.mdTrim, B);
  const door = Math.floor(R() * nb), lit = () => R() < 0.4;
  // ground floor: shopfront windows with an iron grille, a door in one bay
  for (let i = 0; i < nb; i++) {
    const cx = x + bw * (i + 0.5);
    if (i === door) {
      mdFB(cx - 0.85, cx + 0.85, y0, y0 + 3.0, zf + 0.005, zf + 0.06, M.mdWood, B);
      mdFB(cx - 0.02, cx + 0.02, y0, y0 + 3.0, zf + 0.06, zf + 0.09, M.mdTrim, B);
      for (const s of [-1, 1]) mdFB(cx + s * 1.0 - 0.12, cx + s * 1.0 + 0.12, y0, y0 + 3.25, zf, zf + 0.12, M.mdTrim, B);
      mdFB(cx - 1.25, cx + 1.25, y0 + 3.0, y0 + 3.28, zf, zf + 0.16, M.mdTrim, B);
      mdFB(cx - 1.0, cx + 1.0, y0, y0 + 0.12, zf, zf + 0.5, M.mdTrim, B);
    } else {
      mdWinAt(B, cx, y0 + 0.9, hw, 2.3, zf, lit(), { sill: true });
      if (MDF.lod < 1) for (let k = 1; k < 5; k++) { const gx = cx - hw + (hw * 2) * k / 5; mdFB(gx - 0.008, gx + 0.008, y0 + 0.95, y0 + 3.15, zf + 0.07, zf + 0.09, M.mdMetal, B); }
    }
  }
  // upper floors: tall French windows with balconies on the first and second, plain windows above
  for (let f = 1; f <= ns; f++) {
    const fy = y0 + GH + (f - 1) * SH, bal = f <= 2, hh = bal ? Math.min(2.55, SH - 0.7) : Math.min(1.95, SH - 1.1), yb = bal ? fy + 0.12 : fy + (SH - hh) * 0.5 + 0.1;
    for (let i = 0; i < nb; i++) {
      const cx = x + bw * (i + 0.5);
      mdWinAt(B, cx, yb, hw, hh, zf, lit(), { sill: !bal, shut: !bal && R() < 0.5 });
      if (bal) mdBalconyAt(B, cx, fy + 0.12, hw, zf);
    }
  }
  // attic: small windows under the cornice on every other bay
  for (let i = 0; i < nb; i += 1) { if (nb > 3 && i % 2) continue; const cx = x + bw * (i + 0.5); mdWinAt(B, cx, eave - ATT + 0.35, 0.4, 1.0, zf, lit(), { sill: true }); }
  // stepped cornice, wrapping the sides
  mdFB(x - 0.1, x + w + 0.1, eave - 0.5, eave - 0.3, z - 0.1, zf + 0.12, M.mdTrim, B);
  mdFB(x - 0.25, x + w + 0.25, eave - 0.3, eave - 0.05, z - 0.25, zf + 0.3, M.mdTrim, B);
  mdFB(x - 0.45, x + w + 0.45, eave - 0.05, eave + 0.1, z - 0.45, zf + 0.5, M.mdTrim, B);
  // slate mansard with dormers, chimneys
  const rh = 2.2, ins = 1.5, rx0 = x - 0.3, rx1 = x + w + 0.3, rz0 = z - 0.3, rz1 = zf + 0.3;
  mdFrustum(B, rx0, rx1, Math.min(mdFZ(rz0), mdFZ(rz1)), Math.max(mdFZ(rz0), mdFZ(rz1)), eave + 0.1, rh, ins, M.mdSlate);
  const nd = Math.max(1, Math.floor(w / 5));
  for (let i = 0; i < nd; i++) {
    const cx = x + w * (i + 0.5) / nd, zs = rz1 - ins * 0.32, ys = eave + 0.1 + rh * 0.32;   // a point on the front slope
    mdFB(cx - 0.62, cx + 0.62, ys - 0.2, ys + 1.1, zs - 0.9, zs + 0.0, M.mdTrim, B);
    mdFB(cx - 0.4, cx + 0.4, ys, ys + 0.95, zs, zs + 0.03, lit() ? M.mdWinL : M.mdWinG, B);
    mdFB(cx - 0.62, cx + 0.62, ys + 1.1, ys + 1.2, zs - 0.95, zs + 0.15, M.mdSlate, B);
  }
  const nc = 1 + (R() < 0.6 ? 1 : 0);
  for (let i = 0; i < nc; i++) { const cx = x + 1.2 + R() * (w - 2.6), cz = z + 1.0 + R() * Math.max(0.5, d - 3); mdFB(cx, cx + 0.5, eave + 0.8, eave + 3.4, cz, cz + 0.5, M.mdBrick, B); mdFB(cx - 0.06, cx + 0.56, eave + 3.4, eave + 3.55, cz - 0.06, cz + 0.56, M.mdTrim, B); }
  return true;
}
