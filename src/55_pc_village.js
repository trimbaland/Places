// ===================== 55 PORTO CERVO: THE WATERFRONT (a handful of Costa Smeralda houses composed across the basin) =====================
// Each house is built properly: soft-edged stucco walls with real openings (arcades with lit shopfronts, windows with deep reveals, open louvred
// shutters, balconies with iron railings, loggias), granite plinths, imposts, sills and quoins, hipped tile roofs with ridge caps and chimneys,
// and bougainvillea spilling from the eaves. A short row on the quay, a few houses climbing behind, villas among the pines, the church on the rise.
function pcVilMats() {
  const TM = (n, t, ex, po, fb) => kitTM(n, t, ex, po, fb);
  TM('pcShut', 'pcUpT', { tile: 1, vertexColors: true, envMapIntensity: 0.4 }, { key: 'pcshut', noWet: true }, 0x2c4a36);
  TM('pcGranTrim', 'pcGranT', { tile: 1.4, color: 0xf2e8e0, envMapIntensity: 0.4 }, { key: 'pcgtr', noWet: true }, 0xc8b8ac);
  stdMat('pcWinOff', { color: 0x0e1215, roughness: 0.12, metalness: 0.15, envMapIntensity: 0.45, tile: 1 }, { key: 'pcwof', noWet: true });
  stdMat('pcWinOn', { color: 0x1a1612, roughness: 0.2, metalness: 0.0, envMapIntensity: 0.25, vertexColors: true, tile: 1 }, { key: 'pcwon', noWet: true, extraUniforms: PC.vilU, fragPars: 'uniform float uVilN;\n',
    afterEmissive: '{ float k = vColor.g; vec2 q = vUvW; totalEmissiveRadiance += vec3(1.0, 0.58, 0.26) * (0.5 + 0.5 * k) * uVilN * 2.2; }'.replace('vec2 q = vUvW;', '') });
  stdMat('pcFrameW', { color: 0xf1ede4, roughness: 0.5, tile: 1 }, { key: 'pcfrw', noWet: true });
  stdMat('pcDoorW', { color: 0x4a2e1c, roughness: 0.55, tile: 1 }, { key: 'pcdrw', noWet: true });
  TM('pcShop', 'pcArcT', { tile: 1, envMapIntensity: 0.6 }, { key: 'pcshop', noWet: true, extraUniforms: PC.vilU, fragPars: 'uniform float uVilN;\n', afterEmissive: '{ totalEmissiveRadiance += diffuseColor.rgb * vec3(1.5, 1.1, 0.75) * (0.12 + uVilN * 1.6); }' }, 0xb07850);
  const bt = pcImgTex('boug2'); stdMat('pcBougW', { map: bt, color: 0xe8e0e8, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7, tile: 1 }, { key: 'pcbgw', noWet: true, trans: 0.5 });
  PC.lit.lant = stdMat('pcLantG', { color: 0xfff0d8, emissive: col(0xffc070), emissiveIntensity: 0, roughness: 0.3, tile: 1, cast: false }, { key: 'pclng', noWet: true });
}
// a wall in its own frame: x across (-len/2..len/2), y from y0 to y1, outer face at z = 0, thick t towards -z; holes [{ a: arched?, x0, x1, y0, y1 (or ys spring) }]
function pcWallG(len, y0, y1, holes, t) {
  const sh = new THREE.Shape(); sh.moveTo(-len / 2, y0); sh.lineTo(len / 2, y0); sh.lineTo(len / 2, y1); sh.lineTo(-len / 2, y1); sh.lineTo(-len / 2, y0);
  for (const h of holes || []) { const p = new THREE.Path(); p.moveTo(h.x0, h.y0);
    if (h.a) { const r = (h.x1 - h.x0) / 2; p.lineTo(h.x0, h.ys); p.absarc((h.x0 + h.x1) / 2, h.ys, r, PI, 0, true); p.lineTo(h.x1, h.y0); } else { p.lineTo(h.x0, h.y1); p.lineTo(h.x1, h.y1); p.lineTo(h.x1, h.y0); }
    p.lineTo(h.x0, h.y0); sh.holes.push(p); }
  const b = 0.05, g = new THREE.ExtrudeGeometry(sh, { depth: t - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 12 }); g.translate(0, 0, -(t - b)); g.userData.metric = true; return g; }
// a thin box whose every face shows one crop of a texture (shutter leaves)
function pcCropBox(w, h, d, u0, u1, v0, v1) { const g = boxG(w, h, d), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, lerp(u0, u1, uv.getX(i)), lerp(v0, v1, uv.getY(i))); return g; }
function pcCropPlane(w, h, u0, u1, v0, v1) { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, lerp(u0, u1, uv.getX(i)), lerp(v0, v1, uv.getY(i))); return g; }
// a round bar between two points (ridge caps, railings)
function pcBarM(a, b, r, seg) { const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A), l = d.length(), g = cylG(r, r, l, seg || 6), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return [g, new THREE.Matrix4().compose(A.add(Bv).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1))]; }
// one window in a wall frame (centre xc, sill ys, size ww x wh, wall thickness t); M = the wall's matrix
function pcWindowAt(B, M, xc, ys, ww, wh, t, o) {
  const A = (g, m, L, c) => B.add(g, m, M.clone().multiply(L), c ? { color: c } : undefined), lit = Math.random() < (o.lit || 0.5) + 0.1;
  A(new THREE.PlaneGeometry(ww, wh), lit ? MATS.pcWinOn : MATS.pcWinOff, mtx(xc, ys + wh / 2, -t + 0.1), lit ? new THREE.Color(1, rnd(0.2, 1), 1) : null);
  A(boxG(0.05, wh, 0.05), MATS.pcFrameW, mtx(xc, ys + wh / 2, -t + 0.13)); A(boxG(ww, 0.05, 0.05), MATS.pcFrameW, mtx(xc, ys + wh * 0.64, -t + 0.13));
  if (!o.door) A(boxG(ww + 0.26, 0.07, 0.22), MATS.pcGranTrim, mtx(xc, ys - 0.035, 0.03));
  if (o.shut !== false) { const lw = ww / 2 + 0.04; for (const s of [-1, 1]) A(pcCropBox(lw, wh + 0.06, 0.035, 0.0, 0.146, 0.45, 0.78), MATS.pcShut, mtx(xc + s * (ww / 2 + lw / 2 + 0.03), ys + wh / 2, 0.06, 0, s * 0.22, 0), o.shc); }
  if (o.balc) { const bw = ww + 1.0; A(boxG(bw, 0.1, 0.7), MATS.pcGranTrim, mtx(xc, ys - 0.05, 0.33)); for (const s of [-1, 1]) A(boxG(0.12, 0.22, 0.5), MATS.pcGranTrim, mtx(xc + s * (bw / 2 - 0.2), ys - 0.2, 0.25));
    A(boxG(bw, 0.035, 0.035), MATS.pcIron, mtx(xc, ys + 0.95, 0.66)); A(boxG(bw, 0.025, 0.025), MATS.pcIron, mtx(xc, ys + 0.1, 0.66));
    for (const s of [-1, 1]) A(boxG(0.035, 0.035, 0.64), MATS.pcIron, mtx(xc + s * bw / 2, ys + 0.95, 0.34));
    for (let x = -bw / 2; x <= bw / 2 + 0.01; x += 0.13) A(cylG(0.009, 0.009, 0.86, 4), MATS.pcIron, mtx(xc + x, ys + 0.52, 0.66)); } }
// a hipped tile roof over a rectangle (local x ±w/2, z 0..-d) at height y, with eave fascia, soffit, ridge and hip caps
function pcHipRoof(B, M, w, d, y, o, pitch, tint) {
  const A = (g, m, L, c) => B.add(g, m, L ? M.clone().multiply(L) : M, c ? { color: c } : undefined), W2 = w / 2 + o, zf = o, zb = -d - o, D2 = (d + 2 * o) / 2, zc = -d / 2, tp = Math.tan(pitch), alongX = w >= d;
  const rh = (alongX ? D2 : W2) * tp, rr = alongX ? Math.max(0, W2 - D2) : Math.max(0, D2 - W2), R = [[-W2, zf], [W2, zf], [W2, zb], [-W2, zb]];
  const Ar = alongX ? [-rr, zc] : [0, zc + rr], Br = alongX ? [rr, zc] : [0, zc - rr];
  const faces = alongX ? [[R[0], R[1], Br, Ar], [R[2], R[3], Ar, Br], [R[1], R[2], Br], [R[3], R[0], Ar]] : [[R[0], R[1], Ar], [R[2], R[3], Br], [R[1], R[2], Br, Ar], [R[3], R[0], Ar, Br]];
  const pos = [], uv = [], idx = [], cs = Math.cos(pitch);
  for (const f of faces) { const n0 = pos.length / 3, e = [f[1][0] - f[0][0], f[1][1] - f[0][1]], el = Math.hypot(...e), ex = e[0] / el, ez = e[1] / el, nx = ez, nz = -ex;
    for (const p of f) { const top = p === Ar || p === Br; pos.push(p[0], top ? y + rh : y, p[1]); const dx = p[0] - f[0][0], dz = p[1] - f[0][1]; uv.push(dx * ex + dz * ez, (dx * nx + dz * nz) / cs); }
    idx.push(n0, n0 + 1, n0 + 2); if (f.length === 4) idx.push(n0, n0 + 2, n0 + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  A(g, MATS.pcRoof, null, new THREE.Color(1 + rnd(-0.05, 0.05), 1 + rnd(-0.07, 0.03), 1 + rnd(-0.07, 0.03)));
  // eave fascia and soffit
  for (let k = 0; k < 4; k++) { const a = R[k], b = R[(k + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); A(boxG(l + 0.02, 0.17, 0.05), MATS.pcStucco, mtx((a[0] + b[0]) / 2, y - 0.07, (a[1] + b[1]) / 2, 0, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 0), tint); }
  { const s = new THREE.PlaneGeometry(2 * W2, d + 2 * o); s.rotateX(PI / 2); A(s, MATS.pcStucco, mtx(0, y - 0.15, zc), new THREE.Color(tint.r * 0.8, tint.g * 0.78, tint.b * 0.76)); }
  // ridge and hip caps
  const cap = (a, b) => { const [cg, cm] = pcBarM(a, b, 0.11, 6); A(cg, MATS.pcRoof, cm); };
  cap([Ar[0], y + rh + 0.04, Ar[1]], [Br[0], y + rh + 0.04, Br[1]]);
  for (let k = 0; k < 4; k++) { const top = alongX ? (k === 0 || k === 3 ? Ar : Br) : (k < 2 ? Ar : Br); cap([R[k][0], y + 0.04, R[k][1]], [top[0], y + rh + 0.04, top[1]]); }
  return rh; }
// one house: h = { x, z, ry, w, d, gy, floors, arches, loggia, tint, roof ('hip' | 'terr'), quoin, chim, step, boug, lit, shc, simple, side }
function pcHouse(B, h) { if (h.d < 15 && h.gy > 1 && Math.hypot(h.x, h.z) > 45) (PC.artB = PC.artB || []).push(h);
  const M = mtx(h.x, h.gy, h.z, 0, h.ry, 0), A = (g, m, L, c) => B.add(g, m, L ? M.clone().multiply(L) : M, c ? { color: c } : undefined), tint = new THREE.Color(...h.tint);
  const t = h.simple ? 0.3 : 0.42, w = h.w, d = h.d, ga = h.arches ? 4.5 : 0, fh = 3.15, nF = h.floors, base = h.base === undefined ? -3.5 : h.base, Hw = ga + nF * fh + 0.35, o = { lit: h.lit || 0.55, shc: h.shc };
  const floorsY = Array.from({ length: nF }, (_, f) => ga + f * fh);
  // front wall: arcade below, windows (or a loggia) above
  const holes = [], wins = [], bay = h.arches ? w / h.arches : 0, aw = bay * 0.64;
  if (h.arches) for (let i = 0; i < h.arches; i++) { const xc = -w / 2 + bay * (i + 0.5); holes.push({ a: true, x0: xc - aw / 2, x1: xc + aw / 2, y0: 0, ys: 2.55 }); }
  floorsY.forEach((fy, f) => { const top = f === nF - 1, n = h.arches ? h.arches : Math.max(2, Math.round(w / 3.3)), st = w / n;
    for (let i = 0; i < n; i++) { const xc = -w / 2 + st * (i + 0.5);
      if (top && h.loggia && !h.simple) { holes.push({ a: true, x0: xc - 0.85, x1: xc + 0.85, y0: fy + 0.15, ys: fy + 1.95 }); continue; }
      if (!h.arches && f === 0 && i === Math.floor(n / 2)) { holes.push({ a: true, x0: xc - 0.62, x1: xc + 0.62, y0: 0, ys: 1.95 }); wins.push({ xc, ys: 0, door: true }); continue; }
      const balc = !h.simple && f > 0 - (h.arches ? 1 : 0) && Math.random() < (h.balc || 0.3), ww = 1.0, wh = balc ? 2.2 : 1.42, ys = fy + (balc ? 0.05 : 0.95);
      holes.push({ x0: xc - ww / 2, x1: xc + ww / 2, y0: ys, y1: ys + wh }); wins.push({ xc, ys, ww, wh, balc }); } });
  A(pcWallG(w, base, Hw, holes, t), MATS.pcStucco, null, tint);
  for (const wi of wins) { if (wi.door) { A(new THREE.PlaneGeometry(1.24, 2.6), MATS.pcDoorW, mtx(wi.xc, 1.3, -t + 0.12)); A(boxG(1.6, 0.12, 0.6), MATS.pcGranTrim, mtx(wi.xc, 0.06, 0.15)); continue; }
    pcWindowAt(B, M, wi.xc, wi.ys, wi.ww, wi.wh, t, Object.assign({ balc: wi.balc, shut: !h.simple || Math.random() < 0.6 }, o)); }
  // the portico behind the arcade: back wall with lit shopfronts, ceiling, paving, granite imposts and pier bases, a lantern in each arch
  if (h.arches) { const pd = 2.7, sh = new THREE.Color(tint.r * 0.88, tint.g * 0.85, tint.b * 0.82);
    A(boxG(w - 0.2, ga, 0.2), MATS.pcStucco, mtx(0, ga / 2, -pd - 0.1), sh); { const c = new THREE.PlaneGeometry(w - 0.2, pd); c.rotateX(PI / 2); A(c, MATS.pcStucco, mtx(0, ga - 0.02, -pd / 2), new THREE.Color(sh.r * 0.85, sh.g * 0.85, sh.b * 0.85)); }
    { const f = new THREE.PlaneGeometry(w - 0.2, pd + 0.4); f.rotateX(-PI / 2); A(f, MATS.pcPave, mtx(0, 0.02, -pd / 2)); }
    for (let i = 0; i < h.arches; i++) { const xc = -w / 2 + bay * (i + 0.5); A(pcCropPlane(aw * 0.84, 2.7, 0.26, 0.74, 0.27, 0.68), MATS.pcShop, mtx(xc, 1.55, -pd + 0.01)); A(boxG(0.18, 0.18, 0.18), PC.lit.lant, mtx(xc, 3.3, -t - 0.6)); }
    for (let i = 0; i <= h.arches; i++) { const xc = -w / 2 + bay * i, pw = i === 0 || i === h.arches ? (bay - aw) / 2 + 0.1 : bay - aw + 0.12, px = i === 0 ? xc + pw / 2 - 0.05 : i === h.arches ? xc - pw / 2 + 0.05 : xc;
      A(boxG(pw, 0.2, 0.12), MATS.pcGranTrim, mtx(px, 2.55, 0.05)); A(boxG(pw, 0.42, 0.1), MATS.pcGranTrim, mtx(px, 0.21, 0.04)); } }
  else if (!h.simple) A(boxG(w + 0.1, 0.4, 0.09), MATS.pcGranTrim, mtx(0, 0.2, 0.04));
  // a loggia on the top floor: recessed wall, floor and ceiling behind its arches
  if (h.loggia && !h.simple) { const fy = floorsY[nF - 1], ld = 1.9; A(boxG(w - 0.3, fh, 0.15), MATS.pcStucco, mtx(0, fy + fh / 2, -ld), new THREE.Color(tint.r * 0.9, tint.g * 0.87, tint.b * 0.84));
    { const f = new THREE.PlaneGeometry(w - 0.3, ld); f.rotateX(-PI / 2); A(f, MATS.pcPave, mtx(0, fy + 0.15, -ld / 2)); } A(boxG(w + 0.1, 0.12, 0.3), MATS.pcGranTrim, mtx(0, fy + 0.1, 0.05)); }
  // sides and back; side walls get a window or two per floor
  const sideW = (len, Ms) => { const sh = [], sw = []; if (h.side !== false && len > 6) floorsY.forEach(fy => { const n = Math.max(1, Math.floor(len / 4.5)); for (let i = 0; i < n; i++) { const xc = -len / 2 + len / n * (i + 0.5) + rnd(-0.4, 0.4); sh.push({ x0: xc - 0.5, x1: xc + 0.5, y0: fy + 0.95, y1: fy + 2.35 }); sw.push(xc); } });
    B.add(pcWallG(len, base, Hw, sh, t), MATS.pcStucco, Ms, { color: tint }); sh.forEach((ho, i) => pcWindowAt(B, Ms, sw[i], ho.y0, 1.0, 1.4, t, Object.assign({ shut: !h.simple }, o))); };
  sideW(d - t, M.clone().multiply(mtx(w / 2, 0, -d / 2 - t / 2, 0, PI / 2, 0))); sideW(d - t, M.clone().multiply(mtx(-w / 2, 0, -d / 2 - t / 2, 0, -PI / 2, 0)));
  A(pcWallG(w - 2 * t, base, Hw, [], t), MATS.pcStucco, mtx(0, 0, -d, 0, PI, 0), tint);
  // stone quoins on the front corners
  if (h.quoin) for (let y = 0.45, i = 0; y < Hw - 0.3; y += 0.4, i++) for (const s of [-1, 1]) { const qw = i % 2 ? 0.62 : 0.36; A(boxG(qw, 0.36, 0.08), MATS.pcGranTrim, mtx(s * (w / 2 - qw / 2 + 0.06), y, 0.05)); A(boxG(0.08, 0.36, i % 2 ? 0.36 : 0.62), MATS.pcGranTrim, mtx(s * (w / 2 + 0.05), y, -(i % 2 ? 0.18 : 0.31))); }
  // roof
  if (h.roof === 'terr') { for (const [lx, lz, lw, ld] of [[0, 0, w, 0.25], [0, -d, w, 0.25], [w / 2, -d / 2, 0.25, d], [-w / 2, -d / 2, 0.25, d]]) A(boxF(lw + 0.06, 0.75, ld + 0.06), MATS.pcStucco, mtx(lx, Hw + 0.37, lz - (ld > 1 ? 0 : 0.12 * Math.sign(lz + 0.01))), tint);
    { const f = new THREE.PlaneGeometry(w, d); f.rotateX(-PI / 2); A(f, MATS.pcPave, mtx(0, Hw + 0.02, -d / 2)); }
    if (!h.simple) { for (const s of [-1, 1]) for (const zz of [-0.9, -3.4]) A(boxG(0.14, 2.3, 0.14), MATS.pcTrim || MATS.pcDoorW, mtx(s * (w / 2 - 1.4), Hw + 1.15, zz)); for (const zz of [-0.9, -3.4]) A(boxG(w - 2.6, 0.14, 0.16), MATS.pcTrim || MATS.pcDoorW, mtx(0, Hw + 2.3, zz));
      for (let x = -w / 2 + 1.4; x <= w / 2 - 1.4; x += 0.6) A(boxG(0.08, 0.1, 2.9), MATS.pcTrim || MATS.pcDoorW, mtx(x, Hw + 2.42, -2.15)); PC.bougW.push([M, w / 2 - 1.4, Hw + 1.6, -0.9, 0, 2.6]); } }
  else { const rh = pcHipRoof(B, M, w, d, Hw, h.simple ? 0.4 : 0.55, 0.38, tint);
    for (let k = 0; k < (h.chim || 0); k++) { const cx = rnd(-w / 4, w / 4), cz = -d / 2 + rnd(-d / 6, d / 6); A(boxF(0.75, 1.5 + rh, 0.75), MATS.pcStucco, mtx(cx, Hw + (1.5 + rh) / 2 - 0.2, cz), tint);
      { const g = new THREE.CylinderGeometry(0.02, 0.62, 0.35, 4, 1); g.rotateY(PI / 4); A(g, MATS.pcRoof, mtx(cx, Hw + rh + 1.45, cz)); } for (const s of [-1, 1]) A(new THREE.PlaneGeometry(0.22, 0.26), MATS.pcWinOff, mtx(cx + s * 0.2, Hw + rh + 1.0, cz + 0.38)); } }
  // a smaller volume rising behind (a tower room or a set-back upper floor)
  if (h.step) { const s = h.step; pcHouse(B, { x: 0, z: 0, ry: 0, w: s.w, d: s.d, gy: 0, floors: s.floors, tint: s.tint || h.tint, roof: s.roof || 'hip', base: 0, simple: h.simple, lit: o.lit, shc: o.shc, side: true, _M: M.clone().multiply(mtx(s.x || 0, Hw - 0.2, -(s.z || d * 0.35))) }); }
  // bougainvillea spilling from the eaves at a corner, or over an arch
  if (h.boug) for (const b of h.boug) { if (b === 'L' || b === 'R') { const s = b === 'L' ? -1 : 1; PC.bougW.push([M, s * (w / 2 - 0.8), Hw - 1.4, 0.18, 0, rnd(3.4, 4.6)]); PC.bougW.push([M, s * (w / 2 + 0.2), Hw - 1.8, -0.9, s * PI / 2, rnd(2.8, 3.8)]); }
    else { const xc = -w / 2 + bay * (b + 0.5); PC.bougW.push([M, xc + bay / 2, ga - 0.6, 0.22, 0, 2.6]); } }
  return { Hw };
}
// the house builder works in its own frame; a stepped volume passes its parent's matrix through _M
const pcHouse0 = pcHouse;
pcHouse = function (B, h) { if (h._M) { const M0 = h._M, h2 = Object.assign({}, h); delete h2._M; const B2 = { add: (g, m, M, c) => B.add(g, m, M0.clone().multiply(M || new THREE.Matrix4()), c) }; return pcHouse0(B2, h2); } return pcHouse0(B, h); };
// where the quay is at a given x on the village shore, and which way it faces
function pcShoreAt(x) { const B = PC_BASIN, q = (x - B.cx) / B.rx, z = B.cz - B.rz * Math.sqrt(Math.max(0, 1 - q * q)), nx = (x - B.cx) / (B.rx * B.rx), nz = (z - B.cz) / (B.rz * B.rz), nl = Math.hypot(nx, nz); return { x, z, ux: nx / nl, uz: nz / nl, ry: Math.atan2(-nx / nl, -nz / nl) }; }
function buildPcVillage() {
  PC.lamps = []; PC.bougW = []; PC.treeSpots = []; const S = SB;
  const T = { peach: [1, 1, 1], apricot: [1.05, 0.95, 0.85], rose: [1.04, 0.86, 0.82], cream: [1.1, 1.06, 0.98], ochre: [1.06, 0.96, 0.74], sand: [1.02, 0.96, 0.9], white: [1.16, 1.13, 1.08] };
  const GREEN = new THREE.Color(1, 1, 1), BLUE = new THREE.Color(0.7, 0.92, 1.35), OLIVE = new THREE.Color(1.25, 1.05, 0.75);
  // the quay row, left to right as seen from the yacht
  const row = [
    { x: -132, w: 15, d: 11, floors: 2, tint: T.apricot, roof: 'hip', quoin: true, boug: ['R'], shc: GREEN, chim: 1 },
    { x: -113, w: 18, d: 12, floors: 2, arches: 4, tint: T.peach, roof: 'hip', step: { w: 8, d: 7, floors: 1, x: -3 }, boug: [1], shc: GREEN },
    { x: -92.5, w: 14, d: 11, floors: 3, tint: T.rose, roof: 'terr', balc: 0.5, shc: BLUE, boug: ['L'] },
    { x: -72, w: 21, d: 12, floors: 2, arches: 5, loggia: true, tint: T.cream, roof: 'hip', chim: 2, boug: [3], shc: GREEN },
    { x: -50, w: 15, d: 11, floors: 2, tint: T.ochre, roof: 'hip', step: { w: 6, d: 6, floors: 1, x: 3.5, z: 4 }, quoin: true, shc: OLIVE, boug: ['R'] },
    { x: -29, w: 19, d: 12, floors: 2, arches: 5, tint: T.peach, roof: 'hip', chim: 1, boug: ['L', 2], shc: GREEN, balc: 0.45 },
    { x: -7.5, w: 17, d: 12, floors: 2, arches: 4, loggia: true, tint: T.apricot, roof: 'hip', chim: 1, shc: GREEN, boug: ['R'] },
    { x: 13.5, w: 14, d: 11, floors: 3, tint: T.rose, roof: 'hip', balc: 0.5, quoin: true, shc: BLUE, boug: ['L'] },
    { x: 34, w: 21, d: 12, floors: 1, arches: 5, tint: T.cream, roof: 'hip', step: { w: 10, d: 7, floors: 1 }, boug: [1, 'R'], shc: GREEN },
    { x: 55.5, w: 15, d: 11, floors: 2, arches: 4, tint: T.ochre, roof: 'terr', shc: OLIVE },
    { x: 75, w: 16, d: 11, floors: 2, tint: T.peach, roof: 'hip', quoin: true, chim: 1, shc: GREEN, boug: ['L'] }];
  for (const h of row) { const s = pcShoreAt(h.x), fx = s.x + s.ux * (12 + rnd(-0.6, 0.6)), fz = s.z + s.uz * (12 + rnd(-0.6, 0.6)); pcHouse(S, Object.assign({ z: fz, ry: s.ry, gy: 1.4, lit: 0.6 }, h, { x: fx }));
    // lamp posts on the promenade, bollards on the quay edge
    const lx = s.x + s.ux * 4.5 + s.uz * 4, lz = s.z + s.uz * 4.5 - s.ux * 4; PC.lamps.push([lx, 1.4, lz]); for (const k of [-5, 3]) S.add(cylG(0.16, 0.2, 0.55, 8), MATS.pcGranTrim, mtx(s.x + s.ux * 0.9 - s.uz * k, 1.68, s.z + s.uz * 0.9 + s.ux * k)); }
  // a second row climbing behind, simpler
  for (const [x, w, fl, tint, roof] of [[-122, 13, 2, T.sand, 'hip'], [-84, 15, 2, T.apricot, 'terr'], [-48, 12, 2, T.rose, 'hip'], [-14, 16, 2, T.cream, 'hip'], [22, 13, 2, T.peach, 'terr'], [52, 15, 2, T.apricot, 'hip'], [86, 12, 1, T.ochre, 'hip']]) {
    const s = pcShoreAt(x), off = rnd(33, 40), cx = s.x + s.ux * off, cz = s.z + s.uz * off; pcHouse(S, { x: cx, z: cz, ry: s.ry + rnd(-0.1, 0.1), w, d: rnd(9, 11), gy: pcLand(cx, cz) - 0.2, floors: fl, tint, roof, simple: true, lit: 0.5, shc: GREEN, chim: 1 });
    PC.treeSpots.push([cx + s.ux * -9 + s.uz * (w / 2 + 3), cz + s.uz * -9 - s.ux * (w / 2 + 3)]); }
  // villas among the pines on the slopes, and a few along the other shores
  const TL = Object.values(T); for (let k = 0, n = 0; k < 6000 && n < 34; k++) { const a = rnd(-PI, PI), r = 170 + Math.pow(Math.random(), 1.4) * 650, x = Math.sin(a) * r, z = -Math.cos(a) * r, h = pcLand(x, z);
    if (h < 10 || h > 140 || (z < -100 && Math.abs(x + 25) < 130 && h < 18)) continue; const sl = Math.hypot(pcLand(x + 8, z) - h, pcLand(x, z + 8) - h) / 8; if (sl > 0.5) continue;
    pcHouse(S, { x, z, ry: Math.atan2(x, z) + PI + rnd(-0.5, 0.5), w: rnd(9, 14), d: rnd(8, 10), gy: h - 0.3, floors: rndi(1, 2), tint: TL[rndi(0, TL.length - 1)], roof: Math.random() < 0.8 ? 'hip' : 'terr', simple: true, lit: 0.45, shc: GREEN, side: true }); n++; }
  // the church on the rise to the right: white nave, bell tower with an open belfry
  { const x = 62, z = -262, gy = pcLand(x, z) - 0.3, M = mtx(x, gy, z, 0, 0.12, 0), W = new THREE.Color(...T.white); PC.church = [x, gy, z];
    pcHouse(S, { x, z, ry: 0.12, w: 9, d: 18, gy, floors: 2, tint: T.white, roof: 'hip', simple: true, side: false, lit: 0.3 });
    const tw = 4.2, th = 17, Mt = M.clone().multiply(mtx(-6.9, 0, -2)); for (const [lx, lz, ry] of [[0, 0, 0], [tw / 2, -tw / 2, PI / 2], [-tw / 2, -tw / 2, -PI / 2], [0, -tw, PI]]) S.add(pcWallG(tw, -3, th, [{ a: true, x0: -0.75, x1: 0.75, y0: th - 4.2, ys: th - 2.5 }], 0.35), MATS.pcStucco, Mt.clone().multiply(mtx(lx, 0, lz, 0, ry, 0)), { color: W });
    S.add(boxF(tw + 0.3, 0.3, tw + 0.3), MATS.pcGranTrim, Mt.clone().multiply(mtx(0, th + 0.15, -tw / 2))); { const g = new THREE.CylinderGeometry(0.05, tw * 0.78, 2.6, 4, 1); g.rotateY(PI / 4); S.add(g, MATS.pcRoof, Mt.clone().multiply(mtx(0, th + 1.6, -tw / 2))); }
    S.add(boxG(1.0, 1.1, 0.5), MATS.pcIron, Mt.clone().multiply(mtx(0, th - 3.3, -tw / 2))); halo(...new THREE.Vector3(0, th - 3, 0.3).applyMatrix4(Mt).toArray(), 1.4, [1, 0.8, 0.5], 2); }
  // lamp posts: iron columns with glass lanterns
  for (const [x, y, z] of PC.lamps) { S.add(cylG(0.05, 0.08, 3.5, 8), MATS.pcIron, mtx(x, y + 1.75, z)); S.add(cylG(0.13, 0.11, 0.08, 8), MATS.pcIron, mtx(x, y + 3.5, z)); S.add(boxG(0.24, 0.36, 0.24), PC.lit.vil, mtx(x, y + 3.75, z)); { const g = new THREE.CylinderGeometry(0.02, 0.2, 0.18, 4, 1); g.rotateY(PI / 4); S.add(g, MATS.pcIron, mtx(x, y + 4.02, z)); }
    halo(x, y + 3.75, z, 1.3, [1, 0.76, 0.46], 2); PC.wl.push([x, y + 3.75, z, 1.2]); }
  // bougainvillea
  for (const [M, lx, ly, lz, ry, s] of PC.bougW) for (let i = 0; i < 2; i++) { const g = new THREE.PlaneGeometry(s * (1 - i * 0.25), s * (1 - i * 0.25)); g.translate(0, -s * 0.2, 0); S.add(g, MATS.pcBougW, M.clone().multiply(mtx(lx + (i ? rnd(-0.6, 0.6) : 0), ly - i * 0.4, lz + i * 0.12, 0, ry + (i ? rnd(-0.2, 0.2) : 0), i ? 0.3 : 0))); }
}
