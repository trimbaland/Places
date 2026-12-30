// ===================== 07 VEGETATION =====================
const PALMS = [], INST = { hib: [], fol: [], flw: [], fern: [] };
function palmTrunkPoint(P, y) { const pts = P.pts; for (let i = 1; i < pts.length; i++) if (pts[i][1] >= y) { const a = pts[i - 1], b = pts[i], t = (y - a[1]) / (b[1] - a[1]); return [lerp(a[0], b[0], t), y, lerp(a[2], b[2], t)]; } return pts[pts.length - 1]; }
function buildPalm(x, z, H, leanDeg, leanAz, ph) {
  const g0 = terrainH(x, z), ld = [Math.sin(leanAz), Math.cos(leanAz)], tl = Math.tan(leanDeg * DEG), NR = 16, NS = 10, pts = [];
  for (let i = 0; i <= NR; i++) { const t = i / NR, d = H * tl * (t - 0.38 * t * t), wob = 0.22 * Math.sin(t * 3 + ph) * t; pts.push([x + ld[0] * d + ld[1] * wob, g0 - 0.35 + (H + 0.35) * t, z + ld[1] * d - ld[0] * wob]); }
  const pos = [], nor = [], uv = [], wnd = [], phs = [], idx = [];
  let arc = 0; const T = new THREE.Vector3(), N = new THREE.Vector3(), Bv = new THREE.Vector3(), ref = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i <= NR; i++) {
    const t = i / NR, a = pts[Math.max(0, i - 1)], b = pts[Math.min(NR, i + 1)]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
    N.crossVectors(T, ref).normalize(); Bv.crossVectors(T, N).normalize();
    if (i > 0) arc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]);
    const r = 0.155 + 0.13 * Math.pow(1 - t, 7) - 0.025 * t;
    for (let j = 0; j <= NS; j++) { const an = j / NS * TAU, ca = Math.cos(an), sa = Math.sin(an); const nx = N.x * ca + Bv.x * sa, ny = N.y * ca + Bv.y * sa, nz = N.z * ca + Bv.z * sa; pos.push(pts[i][0] + nx * r, pts[i][1] + ny * r, pts[i][2] + nz * r); nor.push(nx, ny, nz); uv.push(j / NS * TAU * 0.16, arc); wnd.push(t * t, 0); phs.push(ph); if (i < NR && j < NS) { const k = i * (NS + 1) + j; idx.push(k, k + NS + 1, k + 1, k + 1, k + NS + 1, k + NS + 2); } }
  }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); tg.setAttribute('aWind', new THREE.Float32BufferAttribute(wnd, 2)); tg.setAttribute('aPhase', new THREE.Float32BufferAttribute(phs, 1)); tg.setIndex(idx);
  SB.add(tg, MATS.barkPalm);
  const C = pts[NR], nF = rndi(13, 17);
  for (let f = 0; f < nF; f++) {
    const layer = f < 4 ? 0 : f < nF - 3 ? 1 : 2, dead = f >= nF - 1 && rnd() < 0.7;
    const az = f * 2.39996 + rnd(-0.25, 0.25), el = dead ? -1.25 : layer === 0 ? rnd(0.55, 0.95) : layer === 1 ? rnd(0.0, 0.4) : rnd(-0.55, -0.2);
    const L = dead ? rnd(2.0, 2.6) : rnd(3.0, 4.1), Wm = dead ? 0.35 : rnd(0.55, 0.72), droop = dead ? 0.1 : layer === 2 ? 0.75 : 0.55;
    const hx = Math.cos(az), hz = Math.sin(az), n = 10, fp = [], fu = [], fw = [], fph = [], fi = [], fc = [];
    const tint = dead ? lin(0x9a7a48) : mix3([1, 1, 1], lin(0xd8d090), rnd(0, 0.35));
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const t = i / n, horiz = L * t * Math.cos(el), up = L * t * Math.sin(el) - droop * L * t * t;
      const p = [C[0] + hx * (0.12 + horiz), C[1] + up, C[2] + hz * (0.12 + horiz)];
      const nxt = [C[0] + hx * (0.12 + L * (t + 0.05) * Math.cos(el)), C[1] + L * (t + 0.05) * Math.sin(el) - droop * L * (t + 0.05) * (t + 0.05), C[2] + hz * (0.12 + L * (t + 0.05) * Math.cos(el))];
      const tx = nxt[0] - p[0], ty = nxt[1] - p[1], tz = nxt[2] - p[2]; let lx = -tz, lz = tx; const ll = Math.hypot(lx, lz) || 1; lx /= ll; lz /= ll;
      const w = Wm * Math.pow(Math.sin(PI * Math.min(1, t * 1.08 + 0.03)), 0.7), dr = w * 0.5;
      fp.push(p[0] + lx * w, p[1] - dr, p[2] + lz * w, p[0], p[1], p[2], p[0] - lx * w, p[1] - dr, p[2] - lz * w);
      fu.push(t, 0.0, t, 0.5, t, 1.0); const ww = (dead ? 0.35 : 1) * t * t; fw.push(1, ww, 1, ww, 1, ww); fph.push(ph, ph, ph); fc.push(...tint, ...tint, ...tint);
      if (i < n) { const k = i * 3; fi.push(k, k + 3, k + 1, k + 1, k + 3, k + 4, k + 1, k + 4, k + 2, k + 2, k + 4, k + 5); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(fu, 2)); g.setAttribute('aWind', new THREE.Float32BufferAttribute(fw, 2)); g.setAttribute('aPhase', new THREE.Float32BufferAttribute(fph, 1)); g.setAttribute('color', new THREE.Float32BufferAttribute(fc, 3)); g.setIndex(fi); g.computeVertexNormals();
    SB.add(g, MATS.frond);
  }
  for (let k = 0; k < rndi(4, 8); k++) { const a = k * 1.3 + rnd(0.4), r = rnd(0.14, 0.22); SB.add(ellG(0.1, 0.12, 0.1, 7, 5), MATS.nutVC, mtx(C[0] + Math.cos(a) * r, C[1] - rnd(0.2, 0.45), C[2] + Math.sin(a) * r), { color: col(pick([0x6f8a2e, 0x8a9a3a, 0x9a7a30, 0x7a6a2a])), wind: [1, 0], phase: ph }); }
  for (let k = 0; k < 7; k++) { const a = k * 0.9; const g = new THREE.ConeGeometry(0.09, 0.6, 5, 1, true); SB.add(g, MATS.nutVC, mtx(C[0] + Math.cos(a) * 0.12, C[1] - 0.15, C[2] + Math.sin(a) * 0.12, Math.sin(a) * 2.3, 0, -Math.cos(a) * 2.3), { color: col(0x7a6448), wind: [1, 0.05], phase: ph }); }
  const P = { x, z, H, pts, top: C, ph }; PALMS.push(P);
  colCirc(x, z, 0.26, 'palm'); aoBlob(x, z, 0.4, 0.4, 0.45); reg('palm', x, g0 - 0.35, z, 0.25, 'embed');
  return P;
}
function nearPalm(x, z, d) { for (const p of PALMS) if (Math.hypot(p.x - x, p.z - z) < d) return true; return false; }
function buildPalms() {
  RNG = mulberry32(4242);
  const fixed = [[-6.6, -6.2, 9.6, 14, -0.4], [6.9, -6.8, 10.4, 16, 0.3], [-9.2, -2.4, 11.5, 9, -0.2], [9.8, -3.0, 8.8, 12, 0.5], [5.6, 16.0, 9.0, 6, 0.9], [-1.9, 27.0, 10.5, 5, -1.2], [4.6, 36.5, 9.5, 7, 0.4], [-7.6, 44.8, 11, 6, 2.6]];
  for (const f of fixed) buildPalm(f[0], f[1], f[2], f[3], PI + f[4], rnd(TAU));
  for (let x = -72; x <= 72; x += rnd(3.6, 6.2)) {
    const s = rnd(14, 27), z = shoreZ(x) + s;
    if (x > -8 && x < 8.5 && z > -9 && z < 10) continue;
    if (x > -6.5 && x < 6 && z > -18 && z < -4) continue;
    if (x > -18 && x < -7 && z > -21 && z < -12) continue;
    if (x > -16.5 && x < -10 && z > -9.5 && z < -5) continue;
    if (nearPalm(x, z, 3.2)) continue;
    buildPalm(x, z, rnd(7.5, 12.5), rnd(6, 22), PI + rnd(-0.6, 0.6), rnd(TAU));
    if (rnd() < 0.3) { const x2 = x + rnd(-2, 2), z2 = z + rnd(1.5, 3.5); if (!nearPalm(x2, z2, 2.2) && !(x2 > -8 && x2 < 8.5 && z2 < 10)) buildPalm(x2, z2, rnd(9, 13), rnd(4, 14), PI + rnd(-0.8, 0.8), rnd(TAU)); }
  }
  for (const [x, z] of [[118, -66], [132, -80], [-120, -68], [-138, -86], [146, -99], [-152, -104]]) { let xx = x, zz = z; for (let k = 0; k < 30 && coastSDFull(xx, zz) < 4; k++) { xx += Math.sign(x) * 1.2; zz += 0.5; } buildPalm(xx, zz, rnd(8, 12), rnd(8, 20), Math.atan2(-xx, -150 - zz) + PI, rnd(TAU)); }
}
// ---------- string lights ----------
function buildStringLights() {
  const F = FLOOR_Y, ey = rafterBottom(-4.72) - 0.03;
  const pA = PALMS[0], pB = PALMS[1], pC = PALMS[2], pD = PALMS[3];
  const spans = [];
  for (let i = 0; i < 4; i++) spans.push([[-5.0 + i * 2.5, ey, -4.74], [-2.5 + i * 2.5, ey, -4.74], 0.12]);
  const tA = palmTrunkPoint(pA, terrainH(pA.x, pA.z) + 3.1), tB = palmTrunkPoint(pB, terrainH(pB.x, pB.z) + 3.1);
  spans.push([[-5.0, ey, -4.74], tA, 0.35], [[5.0, ey, -4.74], tB, 0.35]);
  spans.push([tA, palmTrunkPoint(pC, terrainH(pC.x, pC.z) + 3.4), 0.45], [tB, palmTrunkPoint(pD, terrainH(pD.x, pD.z) + 3.3), 0.45]);
  spans.push([[-5.06, ey + 0.02, -4.6], [-5.06, rafterBottom(1.0) - 0.05, 1.0], 0.1], [[5.06, ey + 0.02, -4.6], [5.06, rafterBottom(1.0) - 0.05, 1.0], 0.1]);
  let si = 0;
  for (const [a, b, sagK] of spans) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), sag = sagK * Math.min(1, L / 4) + 0.04 * L * 0.1, n = Math.max(4, Math.round(L / 0.42)), ph = si * 1.7; si++;
    const P = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)];
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, p0 = P(t0), p1 = P(t1), w0 = 0.32 * Math.sin(PI * t0), w1 = 0.32 * Math.sin(PI * t1);
      const g = cylG(0.004, 0.004, 1, 4, true); const q = beamM(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]); g.rotateZ(-PI / 2); g.scale(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]), 1, 1);
      SB.add(g, MATS.wire, q.m, { wind: [0, (w0 + w1) / 2], phase: ph });
      const tb = (i + 0.5) / n, pb = P(tb), wb = 0.32 * Math.sin(PI * tb);
      SB.add(ellG(0.021, 0.028, 0.021, 8, 6), MATS.bulbStr, mtx(pb[0], pb[1] - 0.04, pb[2]), { wind: [0, wb], phase: ph });
      SB.add(cylG(0.009, 0.009, 0.025, 6), MATS.metal, mtx(pb[0], pb[1] - 0.012, pb[2]), { wind: [0, wb], phase: ph });
      halo(pb[0], pb[1] - 0.04, pb[2], 0.3, [1, 0.8, 0.5], 0, wb, ph);
      pool(pb[0], pb[2], 1.4, 0.06, 0);
      if (i % 4 === 1) WLIGHTS.push({ x: pb[0], y: pb[1] - 0.04, z: pb[2], i: 0.22, grp: 0 });
      if (i % 3 === 0) hitBox('String lights', pb[0], pb[1] - 0.04, pb[2], 0.6, 0.5, 0.6, 'string');
    }
  }
}
// ---------- bananas ----------
function buildBanana(x, z, s) {
  const g0 = terrainH(x, z), ph = rnd(TAU);
  for (let st = 0; st < rndi(1, 3); st++) {
    const sx = x + rnd(-0.35, 0.35) * st, sz = z + rnd(-0.35, 0.35) * st, h = rnd(1.5, 2.5) * s;
    SB.add(cylG(0.075 * s, 0.11 * s, h + 0.2, 10), MATS.plainVC, mtx(sx, g0 - 0.2 + (h + 0.2) / 2, sz), { color: col(pick([0x6f7a3a, 0x7a7040, 0x5e6e34])) });
    const top = [sx, g0 + h, sz];
    for (let k = 0; k < rndi(6, 9); k++) {
      const az = k * 2.4 + rnd(0.3), a = rnd(0.7, 1.25), L = rnd(1.5, 2.3) * s, Wd = rnd(0.26, 0.32) * s, n = 9, hx = Math.cos(az), hz = Math.sin(az);
      const pos = [], uvs = [], wnd = [], phs = [], idx = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, p = [top[0] + hx * L * t * Math.cos(a), top[1] + 0.1 + L * t * Math.sin(a) - 1.25 * L * t * t, top[2] + hz * L * t * Math.cos(a)], w = Wd * Math.pow(Math.sin(PI * clamp(t, 0.02, 1)), 0.5), lx = -hz, lz = hx;
        pos.push(p[0] - lx * w, p[1] + w * 0.25, p[2] - lz * w, p[0], p[1], p[2], p[0] + lx * w, p[1] + w * 0.25, p[2] + lz * w);
        uvs.push(0, t, 0.5, t, 1, t); for (let q = 0; q < 3; q++) { wnd.push(0.15, 0.6 * t); phs.push(ph + k); }
        if (i < n) { const b = i * 3; idx.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('aWind', new THREE.Float32BufferAttribute(wnd, 2)); g.setAttribute('aPhase', new THREE.Float32BufferAttribute(phs, 1)); g.setIndex(idx); g.computeVertexNormals();
      SB.add(g, MATS.banana, null, { color: col(pick([0xffffff, 0xeef5d8, 0xdde8c0])) });
    }
  }
  colCirc(x, z, 0.4 * s, 'banana'); aoBlob(x, z, 0.6, 0.6, 0.35); reg('banana', x, g0 - 0.2, z, 0.3, 'embed');
}
// ---------- bushes (instanced) ----------
function bushGeo(u0, u1, tall) {
  const pos = [], uvs = [], idx = []; let v = 0;
  const card = (ang, tilt, yb, sc) => { const c = Math.cos(ang), s = Math.sin(ang); const pts = [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]; for (const [px, py] of pts) { const y = yb + py * sc * tall, r = px * sc; pos.push(c * r - s * (py - 0.5) * tilt * sc, y, s * r + c * (py - 0.5) * tilt * sc); } uvs.push(u0, 0, u1, 0, u1, 1, u0, 1); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; };
  for (let k = 0; k < 6; k++) card(k * PI / 6 + 0.2, 0.25 * (k % 2 ? 1 : -1), 0.0, 1.0);
  for (let k = 0; k < 3; k++) card(k * 2.1, 1.2, 0.35, 0.8);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const y = g.attributes.position.getY(i), x = g.attributes.position.getX(i), z = g.attributes.position.getZ(i); const l = Math.hypot(x, y - 0.3, z) || 1; n.setXYZ(i, x / l * 0.6 + n.getX(i) * 0.2, (y - 0.3) / l * 0.6 + 0.4, z / l * 0.6 + n.getZ(i) * 0.2); }
  return g;
}
function flowerGeo(cf, far) {   // far: one flat quad a petal and no stamen, for blossoms a few pixels wide (18_lean's instLod)
  cf = cf || { out: [1, 1, 1], inn: [0.55, 0.3, 0.35], st: [1, 0.85, 0.45], tip: [1, 0.9, 0.3] };
  const pos = [], colr = [], idx = []; let v = 0; const R = [0.004, 0.038, 0.068], Wd = [0.006, 0.028, 0.026], Z = [0.004, 0.02, 0.042];
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + 0.1, ca = Math.cos(a), sa = Math.sin(a), b = v;
    for (let r = 0; r < 3; r++) { const cx = ca * R[r], cy = sa * R[r]; for (const s of [-1, 0, 1]) { pos.push(cx - sa * Wd[r] * s, cy + ca * Wd[r] * s, Z[r] + (s ? 0.004 : 0) + (r === 2 ? 0.006 * Math.sin(k * 2.3) : 0)); colr.push(...(r === 0 ? cf.inn : r === 1 ? cf.inn.map((c, q) => lerp(c, cf.out[q], 0.6)) : cf.out)); v++; } }
    if (far) { idx.push(b, b + 6, b + 2, b + 2, b + 6, b + 8); continue; }
    for (let r = 0; r < 2; r++) for (let s = 0; s < 2; s++) { const p = b + r * 3 + s; idx.push(p, p + 3, p + 1, p + 1, p + 3, p + 4); } }
  if (!far) for (const s of [0, PI / 2]) { const cx = Math.cos(s) * 0.003, cy = Math.sin(s) * 0.003; pos.push(-cx, -cy, 0.005, cx, cy, 0.005, cx, cy, 0.075, -cx, -cy, 0.075); colr.push(...cf.st, ...cf.st, ...cf.tip, ...cf.tip); idx.push(v, v + 1, v + 2, v, v + 2, v + 3); v += 4; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// the hibiscus you sit next to: five broad overlapping petals with ruffled rims and dark throats, the long stamen column with its pollen, five red stigmas
function hibiscusGeo(cf) { const pos = [], col = [], idx = []; let v = 0; const NU = 6, NV = 7;
  for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + 0.1, ca = Math.cos(a), sa = Math.sin(a), b = v;
    for (let j = 0; j <= NV; j++) { const t = j / NV, R = 0.005 + 0.07 * t, w = 0.006 + 0.046 * Math.sin(Math.min(1, t * 1.12) * PI * 0.62), z0 = 0.004 + 0.034 * Math.pow(t, 0.8) - 0.016 * t * t * t;
      for (let i = 0; i <= NU; i++) { const u = i / NU * 2 - 1, rim = t * t, rf = 0.0045 * rim * Math.sin(u * 7 + k * 1.9) + 0.003 * rim * Math.sin(u * 13 + k * 4.1), r = R - 0.012 * rim * u * u + 0.002 * rim * Math.sin(u * 9 + k), s = u * w;
        pos.push(ca * r - sa * s, sa * r + ca * s, z0 + rf + 0.007 * u * t + 0.006 * u * u * t); const m = clamp((t - 0.08) / 0.34, 0, 1), vein = 1 - 0.1 * Math.pow(Math.abs(Math.sin(u * 8)), 6) * (1 - t), e = 0.9 + 0.18 * t; for (let c = 0; c < 3; c++) col.push(lerp(cf.inn[c] * 0.55, cf.out[c] * e, m) * vein); v++; } }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const p = b + j * (NU + 1) + i; idx.push(p, p + NU + 1, p + 1, p + 1, p + NU + 1, p + NU + 2); } }
  const rod = (p0, p1, r0, r1, c0, c1) => { const b = v, d = [p1[0] - p0[0], p1[1] - p0[1]]; for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, p = j ? p1 : p0, r = j ? r1 : r0; pos.push(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2]); col.push(...(j ? c1 : c0)); v++; } for (let i = 0; i < 6; i++) { const n = (i + 1) % 6; idx.push(b + i, b + n, b + 6 + i, b + n, b + 6 + n, b + 6 + i); } };
  const tipAt = t => [0.008 * t * t, 0.012 * t * t, 0.004 + 0.074 * t]; for (let j = 0; j < 4; j++) rod(tipAt(j / 4), tipAt((j + 1) / 4), 0.0028 - j * 0.0003, 0.0025 - j * 0.0003, cf.st, cf.tip);
  const oct = (p, r, c) => { const b = v; for (const q of [[r, 0, 0], [-r, 0, 0], [0, r, 0], [0, -r, 0], [0, 0, r], [0, 0, -r]]) { pos.push(p[0] + q[0], p[1] + q[1], p[2] + q[2]); col.push(...c); v++; } for (const f of [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]) idx.push(b + f[0], b + f[1], b + f[2]); };
  for (let i = 0; i < 26; i++) { const t = 0.42 + 0.5 * i / 26, a = i * 2.39996, p = tipAt(t), r = 0.0075; oct([p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r, p[2] + 0.002], 0.0017, cf.tip); }
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, p = tipAt(1); rod(p, [p[0] + Math.cos(a) * 0.006, p[1] + Math.sin(a) * 0.006, p[2] + 0.009], 0.0007, 0.0007, cf.out, cf.out); oct([p[0] + Math.cos(a) * 0.006, p[1] + Math.sin(a) * 0.006, p[2] + 0.01], 0.0018, cf.inn); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }
const FLOWER_COLS = [0xd8203a, 0xf05a8a, 0xf08030, 0xf2c230, 0xe83050];
function addHibiscus(x, z, s, y) {
  const g0 = y === undefined ? terrainH(x, z) : y; INST.hib.push([x, g0 - 0.05, z, s, rnd(TAU)]);
  const fc = pick(FLOWER_COLS);
  for (let k = 0; k < Math.round(11 * s); k++) { const a = rnd(TAU), e = rnd(-0.1, 1.1), d = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)]; INST.flw.push([x + d[0] * 0.42 * s, g0 + 0.5 * s + d[1] * 0.38 * s, z + d[2] * 0.42 * s, d, rnd(0.9, 1.25) * Math.min(1.2, s), fc]); }
  if (y === undefined) { colCirc(x, z, 0.45 * s, 'shrub'); aoBlob(x, z, 0.6 * s, 0.6 * s, 0.35); }
}
function addFoliage(x, z, s, y, noCol) { const g0 = y === undefined ? terrainH(x, z) : y; INST.fol.push([x, g0 - 0.08, z, s, rnd(TAU)]); if (!noCol) colCirc(x, z, 0.38 * s, 'foliage'); if (y === undefined) aoBlob(x, z, 0.5 * s, 0.5 * s, 0.3); }
function onPath(x, z, w) { return z > 5.5 && z < 46 && Math.abs(x - pathX(z)) < w; }
function buildPlants() {
  RNG = mulberry32(777);
  for (const [x, z, s] of [[-6.8, 4.0, 1], [-7.8, 8.2, 1.1], [7.6, 4.0, 1], [8.4, 9.0, 1.15], [-2.6, 11.0, 0.9], [7.4, 24.0, 1], [-3.0, 32.0, 1.05], [-6.2, 46.0, 1], [6.6, 45.0, 1], [-14.0, 57.4, 1.1], [15.5, 53, 1], [-19, 10, 1.2], [20, 12, 1.1]]) buildBanana(x, z, s);
  for (const [x, z, s] of [[-6.0, 0.6, 1.2], [6.3, 1.2, 1.1], [-5.8, 6.6, 1.3], [7.0, 6.4, 1.0], [-8.2, 2.2, 1.1], [9.0, 2.6, 1.2], [-1.2, 8.6, 1.0], [-12, -1.5, 1.2], [13.5, -0.5, 1.3]]) addHibiscus(x, z, s);
  for (let z = 9; z < 43; z += rnd(2.2, 3.2)) for (const side of [-1, 1]) { const x = pathX(z) + side * rnd(2.0, 2.8); if (nearPalm(x, z, 1.2)) continue; if (rnd() < 0.45) addHibiscus(x, z, rnd(0.8, 1.2)); else addFoliage(x, z, rnd(0.9, 1.5)); }
  let n = 0;
  for (let k = 0; k < 2600 && n < 330; k++) {
    const x = rnd(-72, 72), s = rnd(27, 46), z = shoreZ(x) + s;
    if (x > -8.5 && x < 10 && z < 13) continue; if (onPath(x, z, 3.2)) continue; if (Math.hypot(x, z - 53) < 22) continue;
    if (nearPalm(x, z, 0.9)) continue;
    if (rnd() < 0.12) addHibiscus(x, z, rnd(0.9, 1.5)); else addFoliage(x, z, rnd(1.1, 2.6)); n++;
  }
  for (let k = 0; k < 60; k++) { const a = rnd(TAU), r = rnd(19, 27), x = Math.cos(a) * r, z = 53 + Math.sin(a) * r; if (z < 46 && Math.abs(x - 0.5) < 4) continue; addFoliage(x, z, rnd(1.2, 2.4)); }
}
function buildBushInstances() {
  const dummy = new THREE.Object3D();
  const mk = (geo, mat, list, colors) => {
    if (!list.length) return null; const im = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach((b, i) => { dummy.position.set(b[0], b[1], b[2]); dummy.rotation.set(0, b[4], 0); dummy.scale.set(b[3], b[3] * rnd(0.85, 1.15), b[3]); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); im.setColorAt(i, colors ? col(pick(colors)) : new THREE.Color(1, 1, 1)); });
    im.castShadow = true; im.receiveShadow = true;
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: 0.45, side: THREE.DoubleSide }); im.customDepthMaterial = patchDepthWind(dm, 'inst');
    scene.add(im); STATS.draws++; STATS.tris += list.length * 18; return im;
  };
  mk(bushGeo(0.02, 0.48, 1.1), MATS.foliage, INST.hib, [0xffffff, 0xe0ecd0, 0xf0f4e0]);
  mk(bushGeo(0.52, 0.98, 1.25), MATS.foliage, INST.fol, [0xffffff, 0xd8e8c0, 0xc8dcb0, 0xe8f0d0]);
  const fg = flowerGeo(), fm = new THREE.InstancedMesh(fg, MATS.flowers, INST.flw.length), up = new THREE.Vector3(), tgt = new THREE.Vector3();
  INST.flw.forEach((f, i) => { dummy.position.set(f[0], f[1], f[2]); tgt.set(f[0] + f[3][0], f[1] + f[3][1], f[2] + f[3][2]); dummy.up.set(0, 1, 0); dummy.lookAt(tgt); dummy.scale.setScalar(f[4]); dummy.updateMatrix(); fm.setMatrixAt(i, dummy.matrix); fm.setColorAt(i, col(f[5])); });
  fm.castShadow = false; scene.add(fm); STATS.draws++; instLod(fm, flowerGeo(null, true), 7);
}
// ---------- forest canopy (near & far) ----------
function canopyGeo(ws, hs, seed, lobes) {
  const parts = [];
  for (let k = 0; k < (lobes || 1); k++) {
    const g = lumpy(new THREE.SphereGeometry(1, ws, hs), 0.32, 2.6, seed * 7 + k); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) p.setY(i, y * 0.5); }
    const a = k * 2.3 + seed, r = k ? 0.55 : 0, s = k ? 0.62 : 0.8; g.scale(s, s * 0.85, s); g.translate(Math.cos(a) * r, k ? 0.15 + 0.1 * (k % 2) : 0.05, Math.sin(a) * r); g.computeVertexNormals(); parts.push(g);
  }
  const g = mergeGeos(parts.map(q => { q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); return q; }));
  return vcolor(g, (x, y, z) => { const k = sstep(-0.45, 0.85, y) * (0.8 + 0.4 * vnoise(x * 3 + seed, z * 3, 3)); return mix3(lin(0x14240d), lin(0x4a7029), k); });
}
function buildForest() {
  RNG = mulberry32(99);
  const near = [], far = [], trunks = [];
  for (let k = 0; k < 140; k++) { const x = rnd(-72, 72), s = rnd(35, 64), z = shoreZ(x) + s; if (onPath(x, z, 4.5) || Math.hypot(x, z - 53) < 24 || (Math.abs(x) < 10 && z < 14) || trunks.some(t => Math.hypot(t[0] - x, t[2] - z) < 1.6)) continue; const h = terrainH(x, z), sc = rnd(3.2, 5.5), ht = rnd(5, 9); near.push([x, h + ht, z, sc]); trunks.push([x, h, z, ht, sc]); for (let q = 0; q < 4; q++) { const a = q * 1.6 + rnd(0.5); INST.fol.push([x + Math.cos(a) * sc * 0.7, h + ht - sc * 0.55 + rnd(0, sc * 0.4), z + Math.sin(a) * sc * 0.7, rnd(2.0, 2.8), rnd(TAU)]); } }
  const nb = near.length;   // the trees behind the beach (with trunks) come first; the hill forest follows
  const FH = typeof PYT !== 'undefined' && PYT && PYT.ok && PH_IMG.house1 ? pyFarHouseSpots() : [];
  const add = (x, z, step, list) => { const s = coastSDFull(x, z); if (s < 9) return; if (FH.length && FH.some(q => Math.abs(q.x - x) < 16 && Math.abs(q.z - z) < 16 && Math.hypot(q.x - x, q.z - z) < (q.type === 'church' ? 15 : 9.5))) return; const h = rawTerrain(x, z); if (h < 1.5) return; if (z < 64 && Math.abs(x) < 78) return; list.push([x + rnd(-step * 0.3, step * 0.3), h + rnd(2.5, 5), z + rnd(-step * 0.3, step * 0.3), step > 20 ? rnd(11, 15) : rnd(5.5, 8.5)]); };
  for (let z = 50; z < 700; z += 13) for (let x = -900; x < 900; x += 13) { const d = Math.hypot(x, z); if (d > 950) continue; if (d < 260) add(x, z, 13, near); else if ((Math.round(x / 13) + Math.round(z / 13)) % 3 === 0) add(x, z, 30, far); }
  for (let z = -360; z < 50; z += 13) for (const sg of [-1, 1]) for (let x = 70; x < 650; x += 13) { const xx = sg * x, d = Math.hypot(xx, z); if (d < 260) add(xx, z, 13, near); else if (((x / 13) | 0) % 3 === 0) add(xx, z, 30, far); }
  for (const I of ISLANDS) for (let k = 0; k < 70; k++) { const a = rnd(TAU), r = Math.sqrt(rnd()) * I.r * 0.85, x = I.x + Math.cos(a) * r, z = I.z + Math.sin(a) * r, h = rawTerrain(x, z); if (h > 2) far.push([x, h + 3, z, rnd(7, 12)]); }
  const PY_ART = artHas('tropic'); if (PY_ART) PALMS.artT = trunks;   // Ollie's trees stand there instead (18_shared_art_places)
  const dummy = new THREE.Object3D();
  const mk = (geo, list) => { const im = new THREE.InstancedMesh(geo, MATS.canopy, list.length); if (list[0] === near[0] || list[0] === near[1] || list[0] === near[2]) im.visible = !PY_ART; list.forEach((c, i) => { dummy.position.set(c[0], c[1], c[2]); dummy.rotation.set(rnd(-0.2, 0.2), rnd(TAU), rnd(-0.2, 0.2)); dummy.scale.set(c[3] * rnd(0.9, 1.2), c[3] * rnd(0.6, 0.85), c[3] * rnd(0.9, 1.2)); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); im.setColorAt(i, col(pick([0xffffff, 0xd8e0c0, 0xc0d0a0, 0xf0e0a8, 0xb8c8b0, 0xe0f0c8]))); }); im.receiveShadow = true; scene.add(im); STATS.draws++; STATS.tris += list.length * geo.index.count / 3; };
  const split = (l, k) => [0, 1, 2].map(q => l.filter((_, i) => i % k === q));
  const nG = [canopyGeo(7, 5, 1, 2), canopyGeo(7, 5, 5, 2), canopyGeo(6, 5, 9, 3)], fG = [canopyGeo(6, 4, 2, 1), canopyGeo(6, 4, 3, 1), canopyGeo(5, 4, 4, 2)];
  // v31: with Ollie's photos, the hills get photo tree cards (the forest-wall cut-out) over the canopy texture on the
  // ground, and palm clusters; the lumpy spheres stay only for the trees just behind the beach (they have trunks)
  const PY = typeof PYT !== 'undefined' && PYT && PYT.ok && PH_IMG.forest && PH_IMG.palms;
  if (PY) { split(near.slice(0, nb), 3).forEach((l, i) => l.length && mk(nG[i], l)); pyForestCards(near.slice(nb), far); }
  else { split(near, 3).forEach((l, i) => l.length && mk(nG[i], l)); split(far, 3).forEach((l, i) => l.length && mk(fG[i], l)); }
  // emergent palms rising above the hill forest
  const hp = near.concat(far).filter(c => Math.hypot(c[0], c[2]) < 520 && rnd() < 0.065);
  if (PY) { pyPalmCards(hp); FOREST.hillPalms = hp.length; } else {
  const parts = [];
  for (let k = 0; k < 9; k++) { const az = k * TAU / 9 + rnd(0.3), el = rnd(-0.1, 0.55), L = rnd(2.4, 3.2), n = 6, pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) { const t = i / n, hx = Math.cos(az), hz = Math.sin(az), r = L * t * Math.cos(el), y = L * t * Math.sin(el) - 0.6 * L * t * t, w = 0.55 * Math.pow(Math.sin(PI * Math.min(1, t * 1.08 + 0.03)), 0.7);
      pos.push(hx * r - hz * w, y - w * 0.5, hz * r + hx * w, hx * r, y, hz * r, hx * r + hz * w, y - w * 0.5, hz * r - hx * w); uv.push(t, 0, t, 0.5, t, 1);
      if (i < n) { const b = i * 3; idx.push(b, b + 3, b + 1, b + 1, b + 3, b + 4, b + 1, b + 4, b + 2, b + 2, b + 4, b + 5); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); parts.push(g); }
  const cg = mergeGeos(parts), cm = new THREE.InstancedMesh(cg, MATS.frondInst, hp.length), tm2 = new THREE.InstancedMesh(cylG(0.1, 0.15, 1, 6), MATS.bark, hp.length);
  hp.forEach((c, i) => { const top = c[1] + c[3] * 0.62 + rnd(1.5, 3.5); dummy.position.set(c[0], top, c[2]); dummy.rotation.set(0, rnd(TAU), 0); dummy.scale.setScalar(rnd(0.9, 1.25)); dummy.updateMatrix(); cm.setMatrixAt(i, dummy.matrix); cm.setColorAt(i, col(pick([0xb8c890, 0xa8b880, 0xc8d098]))); const h0 = c[1] - 2; dummy.position.set(c[0], (h0 + top) / 2, c[2]); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, top - h0, 1); dummy.updateMatrix(); tm2.setMatrixAt(i, dummy.matrix); });
  scene.add(cm); scene.add(tm2); STATS.draws += 2; STATS.tris += hp.length * (cg.index.count / 3 + 12); FOREST.hillPalms = hp.length; }
  const tg = cylG(0.18, 0.3, 1, 7); const tm = new THREE.InstancedMesh(tg, MATS.bark, trunks.length);
  trunks.forEach((t, i) => { dummy.position.set(t[0], t[1] + t[3] / 2 - 0.3, t[2]); dummy.rotation.set(0, rnd(TAU), 0); dummy.scale.set(t[4] * 0.25, t[3] + 0.6, t[4] * 0.25); dummy.updateMatrix(); tm.setMatrixAt(i, dummy.matrix); colCirc(t[0], t[2], 0.35, 'tree'); });
  tm.castShadow = true; tm.receiveShadow = true; tm.visible = !PY_ART; scene.add(tm); STATS.draws++;
  FOREST.near = near.length; FOREST.far = far.length;
}
const FOREST = {};
// ---------- photo tree cards (v31) ----------
// Upright cards that turn about their own vertical axis to face the viewer (never roll, so they stay put in a headset).
// Each instance shows a window of the cut-out (aCard: u0, u width, width/height) so neighbouring cards differ; the normal
// points up so they light like the canopy on the ground. Alpha-to-coverage gives soft edges with the headset's MSAA.
function pyCardMesh(list, img, key) {
  const N = list.length; if (!N || !img) return null;
  const tex = alphaMipTex(img, 0.45), g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.02, roughness: 0.95, metalness: 0 }); m.alphaToCoverage = true; m.name = 'pyCard_' + key; m.extensions = { derivatives: true };

  // the sides of each window are eaten away with noise, so a card never ends in a straight vertical cut through the trees
  patchStd(m, { key, noWet: true, vertPars: 'attribute vec3 aCard; varying vec2 vCard;\n', fragPars: 'varying vec2 vCard;\n' + GLSL_NOISE,
    vertMain: '{ vec3 ip = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 tc = cameraPosition - ip; float a = atan(tc.x, tc.z); float x = transformed.x * aCard.z; transformed = vec3(x * cos(a), transformed.y, -x * sin(a)); vUv = vec2(aCard.x + uv.x * aCard.y, uv.y); vCard = vec2(uv.x, aCard.x * 41.0 + ip.x * 0.13); }',
    // the texture's own mip chain keeps the trees' coverage and colour at any distance (alphaMipTex); the alpha is then
    // sharpened to a one-pixel ramp that alpha-to-coverage turns into a clean anti-aliased edge
    mapFrag: 'vec4 texelColor = mapTexelToLinear(texture2D(map, vUv));' +
      'float ex = min(vCard.x, 1.0 - vCard.x); float nz = vn(vec2(vUv.y * 11.0, vCard.y)) * 0.7 + vn(vec2(vUv.y * 29.0, vCard.y + 7.0)) * 0.3; float ca = texelColor.a * clamp(ex / (0.05 + 0.3 * nz), 0.0, 1.0);' +
      // a domed, lumpy top per card (a window of a forest wall would otherwise end in a flat lid with square corners)
      'float cx = 2.0 * vCard.x - 1.0; float topV = 0.93 - 0.34 * pow(abs(cx), 1.7) + 0.09 * (vn(vec2(vCard.x * 4.0, vCard.y + 3.0)) - 0.5) + 0.04 * (vn(vec2(vCard.x * 13.0, vCard.y + 9.0)) - 0.5); ca *= 1.0 - smoothstep(topV - 0.05, topV, vUv.y);' +
      'texelColor.a = clamp((ca - 0.45) / max(fwidth(ca), 1e-4) + 0.5, 0.0, 1.0); diffuseColor *= texelColor;',
    afterProject: 'vNormal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);' });
  const im = new THREE.InstancedMesh(g, m, N), ac = new Float32Array(N * 3), d = new THREE.Object3D(), ta = img.width / img.height;
  list.forEach((c, i) => { d.position.set(c[0], c[1], c[2]); d.rotation.set(0, 0, 0); d.scale.setScalar(c[3]); d.updateMatrix(); im.setMatrixAt(i, d.matrix);
    ac[i * 3] = c[4]; ac[i * 3 + 1] = c[5]; ac[i * 3 + 2] = c[5] * ta * (c[6] || 1); im.setColorAt(i, new THREE.Color().setScalar(rnd(0.82, 1.04)).multiply(new THREE.Color(1, rnd(0.97, 1.03), rnd(0.9, 1)))); });
  g.setAttribute('aCard', new THREE.InstancedBufferAttribute(ac, 3)); im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; scene.add(im); STATS.draws++; STATS.tris += N * 2; return im;
}
// Two cards standing on (almost) the same spot face the camera in the same plane and z-fight: they flicker horribly as
// soon as the view moves (v33's hill palms stood exactly on forest cards). Every card keeps 2.4 m from every other.
const PYC_MIN = 2.4;
function pyCardFree(x, z) { const H = FOREST.cardHash, i = Math.floor(x / PYC_MIN), j = Math.floor(z / PYC_MIN);
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const l = H.get((i + a) * 100003 + j + b); if (l) for (const q of l) if (Math.hypot(q[0] - x, q[1] - z) < PYC_MIN) return false; } return true; }
function pyCardTake(x, z) { const H = FOREST.cardHash, k = Math.floor(x / PYC_MIN) * 100003 + Math.floor(z / PYC_MIN); let l = H.get(k); if (!l) H.set(k, l = []); l.push([x, z]); }
// drawn far to near (as seen from the bar), so where two cards' depths still round to the same value the nearer one wins
const pySortFar = L => L.sort((a, b) => (b[0] * b[0] + b[2] * b[2]) - (a[0] * a[0] + a[2] * a[2]));
function pyForestCards(near, far) {
  // card base sinks into the canopy texture so no trunks or bare ground show at the foot
  FOREST.cardHash = new Map();
  const L = [], pushC = (c, hk, u0, u1) => { if (!pyCardFree(c[0], c[2])) return; pyCardTake(c[0], c[2]); const h = rawTerrain(c[0], c[2]), H = c[3] * hk * rnd(0.85, 1.15), uw = rnd(u0, u1); L.push([c[0], h - 0.12 * H - 0.8, c[2], H, rnd(0, 1 - uw), uw]); };
  // cards are two triangles each, so the hills can be far denser than the old spheres: extra jittered cards fill the gaps
  const FH = pyFarHouseSpots(), clear = (x, z) => !(z < 64 && Math.abs(x) < 78) && !FH.some(q => Math.hypot(q.x - x, q.z - z) < (q.type === 'church' ? 15 : 9.5));
  const jit = (c, r) => { const x = c[0] + rnd(-r, r), z = c[2] + rnd(-r, r); return coastSDFull(x, z) > 9 && rawTerrain(x, z) > 1.5 && clear(x, z) ? [x, 0, z, c[3]] : null; };
  for (const c of near) { pushC(c, 1.75, 0.42, 0.62); for (let k = 0; k < 2; k++) { const e = jit(c, 7.5); if (e) pushC(e, 1.5, 0.45, 0.65); } }
  for (const c of far) { pushC(c, 1.12, 0.5, 0.8); for (let k = 0; k < 2; k++) { const e = jit(c, 17); if (e) pushC(e, 1.0, 0.55, 0.85); } }
  pyCardMesh(pySortFar(L), PH_IMG.forest, 'pyfc'); FOREST.cards = L.length;
}
function pyPalmCards(hp) {
  // each palm stands in a gap a few metres from the tree it was picked from, never on top of a forest card
  const L = []; for (const c of hp) for (let k = 0; k < 8; k++) { const a = rnd(TAU), r = rnd(3, 6.5), x = c[0] + Math.cos(a) * r, z = c[2] + Math.sin(a) * r;
    if (coastSDFull(x, z) < 9 || !pyCardFree(x, z)) continue; pyCardTake(x, z); L.push([x, rawTerrain(x, z) - 1.0, z, rnd(10, 15), 0, 1]); break; }
  pyCardMesh(pySortFar(L), PH_IMG.palms, 'pypc'); FOREST.palmCards = L.length;
}

