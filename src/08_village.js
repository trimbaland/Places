// ===================== 08 VILLAGE =====================
const HOUSES = [];
function panelBoxG(w, h, t, u0, u1) {
  const g = new THREE.BoxGeometry(w, h, t), uv = g.attributes.uv, p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) { if (Math.abs(n.getZ(i)) > 0.5) { const fx = p.getX(i) / w + 0.5; uv.setXY(i, u0 + (n.getZ(i) > 0 ? fx : 1 - fx) * (u1 - u0), p.getY(i) / h + 0.5); } else uv.setXY(i, u0 + 0.01, 0.5); }
  return g;
}
function hipRoof(B, o, P, ry, Wr, Dr, ye, pitch) {
  const ridgeAlongX = Wr >= Dr, rise = pitch * Math.min(Wr, Dr), rl = Math.abs(Wr - Dr);
  const A = [-Wr, ye, -Dr], Bc = [Wr, ye, -Dr], C = [Wr, ye, Dr], D = [-Wr, ye, Dr];
  const R1 = ridgeAlongX ? [-rl, ye + rise, 0] : [0, ye + rise, -rl], R2 = ridgeAlongX ? [rl, ye + rise, 0] : [0, ye + rise, rl];
  const planes = ridgeAlongX ? [[A, Bc, R2, R1], [C, D, R1, R2], [D, A, R1], [Bc, C, R2]] : [[A, Bc, R1], [C, D, R2], [D, A, R1, R2], [Bc, C, R2, R1]];
  const W = (q) => { const [x, z] = LW(o.x, o.z, ry, q[0], q[2]); return [x, o.y + q[1], z]; };
  for (const pl of planes) {
    const pw = pl.map(W), e0 = pw[0], e1 = pw[1];
    const ex = [e1[0] - e0[0], e1[1] - e0[1], e1[2] - e0[2]], el = Math.hypot(...ex); ex[0] /= el; ex[1] /= el; ex[2] /= el;
    const top = pw[2], tv = [top[0] - e0[0], top[1] - e0[1], top[2] - e0[2]], d = tv[0] * ex[0] + tv[1] * ex[1] + tv[2] * ex[2];
    const sv = [tv[0] - ex[0] * d, tv[1] - ex[1] * d, tv[2] - ex[2] * d], sl = Math.hypot(...sv); sv[0] /= sl; sv[1] /= sl; sv[2] /= sl;
    for (const under of [0, 1]) {
      const pos = [], uv = []; for (const q of pw) { pos.push(q[0], q[1] - under * 0.08, q[2]); const r = [q[0] - e0[0], q[1] - e0[1], q[2] - e0[2]]; uv.push(r[0] * ex[0] + r[1] * ex[1] + r[2] * ex[2], r[0] * sv[0] + r[1] * sv[1] + r[2] * sv[2]); }
      const idx = pw.length === 4 ? (under ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) : (under ? [0, 2, 1] : [0, 1, 2]);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      if (!under) { const nn = g.attributes.normal; if (nn.getY(0) < 0) { g.setIndex(pw.length === 4 ? [0, 2, 1, 0, 3, 2] : [0, 2, 1]); g.computeVertexNormals(); } }
      else { const nn = g.attributes.normal; if (nn.getY(0) > 0) { g.setIndex(pw.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]); g.computeVertexNormals(); } }
      g.userData.metric = true; B.add(g, under ? MATS.woodDark : MATS.tiles, null, { uvOff: [rnd(3), rnd(3)] });
    }
  }
  const edges = [[A, Bc], [Bc, C], [C, D], [D, A]];
  for (const [p, q] of edges) { const a = W(p), b = W(q); addBeam(B, MATS.woodDark, [a[0], a[1] - 0.1, a[2]], [b[0], b[1] - 0.1, b[2]], 0.04, 0.16); }
  const ridges = [[R1, R2], [A, R1], [D, ridgeAlongX ? R1 : R2], [Bc, ridgeAlongX ? R2 : R1], [C, R2]];
  for (const [p, q] of ridges) { const a = W(p), b = W(q); if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.05) continue; addRod(B, MATS.tiles, [a[0], a[1] + 0.05, a[2]], [b[0], b[1] + 0.05, b[2]], 0.075, 8); }
}
function buildHouse(o) {
  const B = SB, t = 0.3, ry = o.ry, W2 = o.w / 2, D2 = o.d / 2, H = o.h, wallC = col(o.wall), trimC = col(o.trim), base = -0.6;
  const M = (lx, ly, lz, ry2) => { const [x, z] = LW(o.x, o.z, ry, lx, lz); return mtx(x, o.y + ly, z, 0, ry + (ry2 || 0), 0); };
  const wall = (w, h, d, lx, ly, lz) => B.add(boxG(w, h, d), MATS.stucco, M(lx, ly, lz), { color: wallC });
  wall(o.w, H - base, t, 0, (H + base) / 2, D2 - t / 2); wall(t, H - base, o.d - 2 * t, -W2 + t / 2, (H + base) / 2, 0); wall(t, H - base, o.d - 2 * t, W2 - t / 2, (H + base) / 2, 0);
  B.add(boxG(o.w - 2 * t, 0.1, o.d - 2 * t), MATS.woodDark, M(0, H - 0.05, 0));
  const ops = o.openings, xs = [-W2, W2]; for (const op of ops) xs.push(op.x0, op.x1); xs.sort((a, b) => a - b);
  for (let i = 0; i < xs.length - 1; i++) {
    const xa = xs[i], xb = xs[i + 1]; if (xb - xa < 1e-4) continue;
    const cov = ops.filter(op => op.x0 <= xa + 1e-6 && op.x1 >= xb - 1e-6).sort((a, b) => a.y0 - b.y0); let y = base;
    for (const c of cov) { if (c.y0 > y + 1e-4) wall(xb - xa, c.y0 - y, t, (xa + xb) / 2, (y + c.y0) / 2, -D2 + t / 2); y = c.y1; }
    if (y < H - 1e-4) wall(xb - xa, H - y, t, (xa + xb) / 2, (y + H) / 2, -D2 + t / 2);
  }
  const shut = MATS['shut' + o.door], fz = -D2;
  for (const op of ops) {
    const w = op.x1 - op.x0, h = op.y1 - op.y0, cx = (op.x0 + op.x1) / 2, cy = (op.y0 + op.y1) / 2;
    for (const s of [-1, 1]) B.add(boxG(0.13, h + 0.13, 0.04), MATS.matteVC, M(cx + s * (w / 2 + 0.065), cy + 0.065 - (op.door ? 0.065 : 0), fz - 0.02), { color: trimC });
    B.add(boxG(w + 0.39, 0.13, 0.05), MATS.matteVC, M(cx, op.y1 + 0.065, fz - 0.025), { color: trimC });
    if (op.door) {
      B.add(panelBoxG(w - 0.02, h - 0.01, 0.06, 0, 0.5), shut, M(cx, cy - 0.005, fz + 0.14));
      B.add(boxG(w, 0.05, 0.32), MATS.rock, M(cx, 0.025, fz + 0.15));
      aoBlob(...LW(o.x, o.z, ry, cx, fz - 0.4), w / 2 + 0.3, 0.4, 0.3, -ry);
    } else {
      B.add(boxG(w + 0.3, 0.06, 0.12), MATS.matteVC, M(cx, op.y0 - 0.03, fz - 0.05), { color: trimC });
      B.add(new THREE.PlaneGeometry(w, h), MATS.window, M(cx, cy, fz + 0.2, PI));
      B.add(boxG(0.04, h, 0.04), MATS.matteVC, M(cx, cy, fz + 0.17), { color: col(0xf2ece0) }); B.add(boxG(w, 0.04, 0.04), MATS.matteVC, M(cx, cy + h * 0.15, fz + 0.17), { color: col(0xf2ece0) });
      const th = 1.92, wl = w / 2;
      for (const s of [-1, 1]) {
        const hx = s < 0 ? op.x0 : op.x1, dx = s < 0 ? Math.cos(th) : -Math.cos(th), dz = -Math.sin(th);
        const lx = hx + dx * wl / 2, lz = fz - 0.045 + dz * wl / 2, a = s < 0 ? th : PI - th;
        B.add(panelBoxG(wl - 0.01, h - 0.02, 0.035, 0.5, 1.0), shut, M(lx, cy, lz, a));
      }
      if (o.windowBox && op.y0 < 2) {
        B.add(boxG(w + 0.1, 0.2, 0.24), MATS.matteVC, M(cx, op.y0 - 0.2, fz - 0.17), { color: trimC });
        const [bx, bz] = LW(o.x, o.z, ry, cx, fz - 0.17);
        for (let k = 0; k < 4; k++) { const [px, pz] = LW(o.x, o.z, ry, cx - w / 2 + (k + 0.5) * w / 4, fz - 0.2); addHibiscus(px, pz, 0.32, o.y + op.y0 - 0.12); }
      }
      if (op.y0 < 2) { const [px, pz] = LW(o.x, o.z, ry, cx, fz - 1.4); pool(px, pz, 1.6, 0.22, 2); }
      HOUSE_WINDOWS.push(LW(o.x, o.z, ry, cx, fz).concat([o.y + cy]));
    }
  }
  B.add(boxG(o.w + 0.04, 0.6 - base, 0.03), MATS.matteVC, M(0, (0.6 + base) / 2, fz - 0.015), { color: mix3c(wallC, trimC, 0.8) });
  for (const s of [-1, 1]) { B.add(boxG(0.24, H - base, 0.04), MATS.matteVC, M(s * (W2 - 0.1), (H + base) / 2, fz - 0.03), { color: trimC }); B.add(boxG(0.04, H - base, 0.24), MATS.matteVC, M(s * (W2 + 0.02), (H + base) / 2, fz + 0.1), { color: trimC }); }
  B.add(boxG(o.w + 0.16, 0.16, 0.1), MATS.matteVC, M(0, H - 0.1, fz - 0.05), { color: col(0xf2ece0) });
  if (o.storeys === 2) B.add(boxG(o.w + 0.08, 0.12, 0.08), MATS.matteVC, M(0, H / 2 + 0.05, fz - 0.04), { color: trimC });
  hipRoof(B, o, null, ry, W2 + 0.45, D2 + 0.45, o.y + H, 0.42);
  colRect(o.x, o.z, W2 + 0.05, D2 + 0.05, ry, 'house');
  for (const op of ops) if (!op.door) for (const s of [-1, 1]) { const [px, pz] = LW(o.x, o.z, ry, s < 0 ? op.x0 - 0.15 : op.x1 + 0.15, fz - 0.3); if (op.y0 < 2) colCirc(px, pz, 0.28, 'shutter'); }
  aoBlob(o.x, o.z, W2 + 0.25, D2 + 0.25, 0.5, -ry);
  HOUSES.push(o); reg('house', o.x, o.y + base, o.z, 0.5, 'embed');
}
function mix3c(a, b, t) { return new THREE.Color(lerp(a.r, b.r, t), lerp(a.g, b.g, t), lerp(a.b, b.b, t)); }
const HOUSE_WINDOWS = [];
function villageLamp(x, y, z, dirx, dirz) {
  addBeam(SB, MATS.metal, [x, y + 0.45, z], [x + dirx * 0.3, y + 0.45, z + dirz * 0.3], 0.02, 0.02);
  const lx = x + dirx * 0.3, lz = z + dirz * 0.3; addRod(SB, MATS.metal, [lx, y + 0.45, lz], [lx, y + 0.38, lz], 0.004, 4);
  SB.add(boxG(0.12, 0.2, 0.12), MATS.glass, mtx(lx, y + 0.26, lz)); SB.add(new THREE.ConeGeometry(0.1, 0.08, 4), MATS.metal, mtx(lx, y + 0.4, lz, 0, PI / 4, 0));
  SB.add(ellG(0.03, 0.04, 0.03), MATS.window, mtx(lx, y + 0.25, lz));
  halo(lx, y + 0.25, lz, 0.7, [1, 0.7, 0.42], 2); pool(lx + dirx * 1.2, lz + dirz * 1.2, 3.2, 0.5, 2); WLIGHTS.push({ x: lx, y: y + 0.25, z: lz, i: 0.4, grp: 2 });
  return [lx, y + 0.25, lz];
}
function buildTree(x, z) {
  const g0 = terrainH(x, z), B = SB;
  const tube = (pts, r0, r1) => { const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); const g = new THREE.TubeGeometry(curve, 12, 1, 9, false); const p = g.attributes.position, uv = g.attributes.uv; const L = curve.getLength(); for (let i = 0; i < p.count; i++) { const t = uv.getX(i); const c = curve.getPointAt(Math.min(1, t)); const r = lerp(r0, r1, t); p.setXYZ(i, c.x + (p.getX(i) - c.x) * r, c.y + (p.getY(i) - c.y) * r, c.z + (p.getZ(i) - c.z) * r); uv.setXY(i, uv.getY(i) * TAU * r, t * L); } g.computeVertexNormals(); return g; };
  B.add(tube([[x, g0 - 0.4, z], [x + 0.1, g0 + 1.2, z + 0.05], [x + 0.3, g0 + 2.6, z - 0.1]], 0.42, 0.28), MATS.bark);
  const tops = [];
  for (let k = 0; k < 5; k++) { const a = k * 1.3 + 0.4, L = rnd(2.6, 3.6); const p0 = [x + 0.3, g0 + 2.4, z - 0.1], p1 = [p0[0] + Math.cos(a) * L * 0.5, p0[1] + L * 0.45, p0[2] + Math.sin(a) * L * 0.5], p2 = [p0[0] + Math.cos(a) * L, p0[1] + L * 0.7, p0[2] + Math.sin(a) * L]; B.add(tube([p0, p1, p2], 0.2, 0.06), MATS.bark); tops.push(p2); }
  const cx = x + 0.3, cy = g0 + 5.4, cz = z - 0.1;
  for (let k = 0; k < 7; k++) B.add(canopyGeo(8, 6, k + 10), MATS.canopy, mtx(cx + rnd(-2.6, 2.6), cy + rnd(-0.4, 0.8), cz + rnd(-2.6, 2.6), 0, rnd(TAU), 0, rnd(1.4, 2.0), rnd(1.0, 1.3), rnd(1.4, 2.0)));
  const ph = rnd(TAU);
  for (let k = 0; k < 90; k++) {
    const a = rnd(TAU), r = Math.sqrt(rnd()) * 4.2, px = cx + Math.cos(a) * r, pz = cz + Math.sin(a) * r, py = cy + rnd(-1.0, 1.4) * (1 - r / 6) + 0.3;
    const g = new THREE.PlaneGeometry(1.6, 1.6); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 0.52 + uv.getX(i) * 0.46);
    const n = g.attributes.position.count, w = new Float32Array(n * 2), pp = new Float32Array(n).fill(ph + k * 0.1); for (let i = 0; i < n; i++) { w[i * 2] = 0.05; w[i * 2 + 1] = 0.12; }
    g.setAttribute('aWind', new THREE.BufferAttribute(w, 2)); g.setAttribute('aPhase', new THREE.BufferAttribute(pp, 1));
    B.add(g, MATS.leafVC, mtx(px, py, pz, rnd(-1.2, 1.2), rnd(TAU), rnd(-0.6, 0.6)), { color: col(pick([0xffffff, 0xe0e8c8, 0xd0dcb8])) });
  }
  colCirc(x, z, 0.5, 'tree'); aoBlob(x, z, 0.8, 0.8, 0.5); aoBlob(cx, cz, 4.2, 4.2, 0.25);
  cover(cx - 4.2, cz - 4.2, cx + 4.2, cz + 4.2, () => g0 + 4.0, 3.0);
  reg('courtyard-tree', x, g0 - 0.4, z, 0.4, 'embed');
}
function buildBench(x, z, ry) {
  const g0 = terrainH(x, z), B = SB, M = MATS.woodWarm;
  for (let k = 0; k < 3; k++) { const [px, pz] = LW(x, z, ry, 0, -0.15 + k * 0.13); B.add(boxG(1.7, 0.035, 0.1), M, mtx(px, g0 + 0.45, pz, 0, ry, 0)); }
  for (let k = 0; k < 2; k++) { const [px, pz] = LW(x, z, ry, 0, 0.24); B.add(boxG(1.7, 0.09, 0.03), M, mtx(px, g0 + 0.62 + k * 0.17, pz, -0.12, ry, 0)); }
  for (const s of [-0.75, 0.75]) { for (const d of [-0.16, 0.18]) { const [px, pz] = LW(x, z, ry, s, d); B.add(boxG(0.06, 0.47, 0.06), M, mtx(px, g0 + 0.205, pz, 0, ry, 0)); aoBlob(px, pz, 0.08, 0.08, 0.3); } const [bx, bz] = LW(x, z, ry, s, 0.26); B.add(boxG(0.05, 0.5, 0.05), M, mtx(bx, g0 + 0.68, bz, -0.12, ry, 0)); }
  colRect(x, z, 0.9, 0.3, ry, 'bench'); aoBlob(x, z, 0.95, 0.35, 0.3, -ry); reg('bench', x, g0, z, 0.5, 'none');
}
function buildPot(x, z, s) { const g0 = terrainH(x, z); SB.add(latheG([[0, 0], [0.16 * s, 0], [0.2 * s, 0.32 * s], [0.23 * s, 0.36 * s], [0.21 * s, 0.37 * s], [0.18 * s, 0.33 * s], [0, 0.3 * s]], 16), MATS.plainVC, mtx(x, g0 - 0.01, z), { color: col(0xb5603a) }); if (rnd() < 0.5) addHibiscus(x, z, 0.55 * s, g0 + 0.28 * s); else addFoliage(x, z, 0.6 * s, g0 + 0.28 * s, true); colCirc(x, z, 0.25 * s, 'pot'); aoBlob(x, z, 0.25 * s, 0.25 * s, 0.4); reg('pot', x, g0 - 0.01, z, 0.2, 'ground'); }
function buildVillage() {
  RNG = mulberry32(31);
  const Y = VILLAGE.y;
  const H = [
    { x: -10.6, z: 51.4, w: 7.0, d: 5.0, h: 3.3, ry: -PI / 2, wall: 0xf3f0e8, door: 'Blue', trim: 0x2f6fb3, windowBox: true, openings: [{ x0: -0.55, x1: 0.55, y0: 0, y1: 2.35, door: 1 }, { x0: -2.6, x1: -1.6, y0: 1.0, y1: 2.2 }, { x0: 1.6, x1: 2.6, y0: 1.0, y1: 2.2 }] },
    { x: 10.9, z: 50.4, w: 7.5, d: 5.2, h: 3.4, ry: PI / 2, wall: 0xf2dc9b, door: 'Green', trim: 0x2f8a4a, openings: [{ x0: -1.6, x1: -0.5, y0: 0, y1: 2.4, door: 1 }, { x0: 0.9, x1: 1.9, y0: 1.0, y1: 2.2 }, { x0: -3.1, x1: -2.3, y0: 1.0, y1: 2.2 }] },
    { x: 0.0, z: 63.6, w: 8.6, d: 6.0, h: 6.4, ry: 0, storeys: 2, wall: 0xf4f0e6, door: 'Red', trim: 0xe9b832, openings: [{ x0: -0.6, x1: 0.6, y0: 0, y1: 2.5, door: 1 }, { x0: -3.0, x1: -2.0, y0: 1.0, y1: 2.3 }, { x0: 2.0, x1: 3.0, y0: 1.0, y1: 2.3 }, { x0: -3.0, x1: -2.0, y0: 4.0, y1: 5.3 }, { x0: -0.5, x1: 0.5, y0: 4.0, y1: 5.3 }, { x0: 2.0, x1: 3.0, y0: 4.0, y1: 5.3 }] },
    { x: -11.2, z: 62.8, w: 6.0, d: 5.0, h: 3.2, ry: 0.35, wall: 0xf1c6c0, door: 'Blue', trim: 0xf3f0e8, openings: [{ x0: 0.6, x1: 1.6, y0: 0, y1: 2.3, door: 1 }, { x0: -1.9, x1: -0.9, y0: 1.0, y1: 2.1 }] },
    { x: 11.6, z: 62.2, w: 6.0, d: 5.0, h: 3.3, ry: -0.35, wall: 0xbcd9e8, door: 'Yellow', trim: 0xf3f0e8, windowBox: true, openings: [{ x0: -1.6, x1: -0.6, y0: 0, y1: 2.3, door: 1 }, { x0: 0.8, x1: 1.8, y0: 1.0, y1: 2.1 }] }];
  for (const h of H) { h.y = Y; buildHouse(h); }
  buildTree(3.0, 52.2); buildBench(-0.6, 55.6, faceRY(3.6, -3.4));
  for (const [x, z, s] of [[-7.7, 50.0, 1], [-7.7, 52.9, 1.1], [7.9, 48.3, 1], [-1.2, 60.0, 1.2], [1.2, 60.0, 1.2], [9.4, 58.6, 0.9], [-7.2, 58.8, 1]]) buildPot(x, z, s);
  { const h = H[2]; const [sx, sz] = LW(h.x, h.z, 0, 0, -3.0 - 0.05); SB.add(new THREE.PlaneGeometry(1.7, 0.42).translate(0, 0, 0), MATS.vsigns, mtx(sx, Y + 3.0, sz - 0.03, 0, PI, 0)); const pg = SB.b.get(MATS.vsigns).list; const last = pg[pg.length - 1], uv = last.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 0.5 + uv.getY(i) * 0.5); SB.add(boxG(1.8, 0.5, 0.03), MATS.woodDark, mtx(sx, Y + 3.0, sz)); }
  { const h = H[1]; const [bx, bz] = LW(h.x, h.z, h.ry, 2.6, -2.6); addBeam(SB, MATS.metal, [bx, Y + 2.7, bz], [bx - 0.75, Y + 2.7, bz], 0.03, 0.03); for (const d of [-0.05, 0.05]) { const g = new THREE.PlaneGeometry(0.6, 0.3); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 0.5); SB.add(g, MATS.vsigns, mtx(bx - 0.42, Y + 2.45, bz + d * 0.5, 0, d < 0 ? PI : 0, 0)); } SB.add(boxG(0.62, 0.32, 0.03), MATS.woodDark, mtx(bx - 0.42, Y + 2.45, bz)); addRod(SB, MATS.metal, [bx - 0.65, Y + 2.7, bz], [bx - 0.65, Y + 2.61, bz], 0.004, 4); addRod(SB, MATS.metal, [bx - 0.19, Y + 2.7, bz], [bx - 0.19, Y + 2.61, bz], 0.004, 4); }
  { const h = H[2]; const [lx, lz] = LW(h.x, h.z, 0, 1.4, -3.02); PL.village = villageLamp(lx, Y + 2.0, lz, 0, -1); const [l2x, l2z] = LW(H[0].x, H[0].z, H[0].ry, -1.2, -2.52); villageLamp(l2x, Y + 2.0, l2z, 1, 0); }
  for (const [hx, z0, z1] of [[1, 1.0, 3.0]]) { }
  const bou = (h, lx0, lx1, ly0, ly1, n) => { for (let k = 0; k < n; k++) { const lx = rnd(lx0, lx1), ly = rnd(ly0, ly1), [x, z] = LW(h.x, h.z, h.ry, lx, -h.d / 2 - 0.18 - rnd(0.12)); const d = [-Math.sin(h.ry) * 0, 0, 0]; const [nx, nz] = LW(0, 0, h.ry, 0, -1); INST.flw.push([x, Y + ly, z, [nx + rnd(-0.5, 0.5), rnd(-0.3, 0.6), nz + rnd(-0.5, 0.5)], rnd(0.55, 0.85), pick([0xd02a8a, 0xe0409a, 0xb0207a, 0xc81e78])]); if (k % 5 === 0) addFoliage(x, z, rnd(0.45, 0.7), Y + ly - 0.3, true); } };
  bou(H[1], 2.6, 3.6, 0.2, 3.3, 90); bou(H[1], -3.6, 2.8, 2.8, 3.4, 70); bou(H[2], -1.3, 1.3, 2.55, 3.4, 60); bou(H[4], -2.9, -2.1, 0.3, 3.2, 70);
  { const [a, b] = LW(H[1].x, H[1].z, H[1].ry, 3.05, -2.78); addRod(SB, MATS.bark, [a, Y - 0.1, b], [a, Y + 3.2, b], 0.05, 6); }
}
function buildFarHouses() {
  RNG = mulberry32(55);
  const cand = [[126, -80], [138, -94], [150, -110], [161, -127], [171, -149], [-128, -81], [-143, -98], [-157, -119], [-170, -146], [183, -182]];
  const pal = [0xf3f0e8, 0xf2dc9b, 0xf1c6c0, 0xbcd9e8, 0xd8e8c8, 0xf3f0e8];
  for (const [x0, z0] of cand) {
    let x = x0, z = z0; for (let k = 0; k < 40 && coastSDFull(x, z) < 9; k++) { const dx = x, dz = z + 150, l = Math.hypot(dx, dz); x += dx / l; z += dz / l; }
    const ry = faceRY(-x, -110 - z), w = rnd(5, 7.5), d = rnd(4.5, 6), h = rnd(3.2, 5.5);
    let mn = 1e9, mx = -1e9; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const [cx, cz] = LW(x, z, ry, sx * w / 2, sz * d / 2); const hh = rawTerrain(cx, cz); mn = Math.min(mn, hh); mx = Math.max(mx, hh); }
    const o = { x, z, y: mx, ry }; const wc = col(pick(pal));
    SB.add(boxG(w, h + (mx - mn) + 0.8, d), MATS.stucco, mtx(x, (mx + h + mn - 0.8) / 2, z, 0, ry, 0), { color: wc });
    hipRoof(SB, o, null, ry, w / 2 + 0.4, d / 2 + 0.4, mx + h, 0.42);
    const [dx, dz] = LW(x, z, ry, 0, -d / 2 - 0.02); SB.add(boxG(1.0, 2.1, 0.06), MATS.matteVC, mtx(dx, mx + 1.05, dz, 0, ry, 0), { color: col(pick([0x2f6fb3, 0x2f8a4a, 0xc0392b, 0xe9b832])) });
    for (const s of [-1, 1]) { const [wx, wz] = LW(x, z, ry, s * w * 0.3, -d / 2 - 0.02); SB.add(boxG(0.9, 1.1, 0.06), MATS.window, mtx(wx, mx + 1.6, wz, 0, ry, 0)); if (s > 0) WLIGHTS.push({ x: wx, y: mx + 1.6, z: wz, i: 0.35, grp: 2 }); }
  }
}

