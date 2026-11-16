// ===================== 12 NAVIGATION (grid, A*, collision) =====================
const NAV = { x0: -80, z0: -46, res: 0.25, nx: 640, nz: 480, R: 0.28, walk: null };
function navIdx(x, z) { const i = Math.floor((x - NAV.x0) / NAV.res), j = Math.floor((z - NAV.z0) / NAV.res); if (i < 0 || j < 0 || i >= NAV.nx || j >= NAV.nz) return -1; return j * NAV.nx + i; }
function navOK(x, z) { const k = navIdx(x, z); return k >= 0 && NAV.walk[k] === 1; }
function buildNav() {
  const { nx, nz, res, R } = NAV, W = new Uint8Array(nx * nz), H = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = NAV.x0 + (i + 0.5) * res, z = NAV.z0 + (j + 0.5) * res, k = j * nx + i; const y = surfaceY(x, z); H[k] = y; W[k] = LOC.walkable(x, z, y) ? 1 : 0; }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const k = j * nx + i; const d = Math.max(Math.abs(H[k + 1] - H[k]), Math.abs(H[k + nx] - H[k])); if (d > 0.21) { W[k] = 0; if (Math.abs(H[k + 1] - H[k]) > 0.21) W[k + 1] = 0; if (Math.abs(H[k + nx] - H[k]) > 0.21) W[k + nx] = 0; } }
  const box = (x0, z0, x1, z1, f) => { const i0 = Math.max(0, Math.floor((x0 - NAV.x0) / res)), i1 = Math.min(nx - 1, Math.floor((x1 - NAV.x0) / res)), j0 = Math.max(0, Math.floor((z0 - NAV.z0) / res)), j1 = Math.min(nz - 1, Math.floor((z1 - NAV.z0) / res)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = NAV.x0 + (i + 0.5) * res, z = NAV.z0 + (j + 0.5) * res; if (f(x, z)) W[j * nx + i] = 0; } };
  for (const c of COLL.circ) { const r = c.r + R; box(c.x - r, c.z - r, c.x + r, c.z + r, (x, z) => (x - c.x) ** 2 + (z - c.z) ** 2 < r * r); }
  for (const c of COLL.rect) { const e = Math.hypot(c.hw, c.hd) + R, cs = Math.cos(c.rot), sn = Math.sin(c.rot); box(c.x - e, c.z - e, c.x + e, c.z + e, (x, z) => { const dx = x - c.x, dz = z - c.z, lx = dx * cs - dz * sn, lz = dx * sn + dz * cs; const qx = Math.max(Math.abs(lx) - c.hw, 0), qz = Math.max(Math.abs(lz) - c.hd, 0); return qx * qx + qz * qz < R * R; }); }
  for (const s of COLL.seg) { box(Math.min(s.ax, s.bx) - R, Math.min(s.az, s.bz) - R, Math.max(s.ax, s.bx) + R, Math.max(s.az, s.bz) + R, (x, z) => segDist(x, z, s) < R); }
  NAV.walk = W; NAV.h = H; NAV.g = new Float32Array(nx * nz); NAV.par = new Int32Array(nx * nz); NAV.stamp = new Uint32Array(nx * nz); NAV.closed = new Uint32Array(nx * nz); NAV.gen = 0;
}
function segDist(x, z, s) { const ex = s.bx - s.ax, ez = s.bz - s.az, l2 = ex * ex + ez * ez; let t = l2 ? ((x - s.ax) * ex + (z - s.az) * ez) / l2 : 0; t = clamp(t, 0, 1); return Math.hypot(x - s.ax - ex * t, z - s.az - ez * t); }
function nearestWalk(x, z, maxR) {
  if (navOK(x, z)) return [x, z];
  for (let r = NAV.res; r <= (maxR || 4); r += NAV.res) for (let a = 0; a < 16; a++) { const px = x + Math.cos(a * TAU / 16) * r, pz = z + Math.sin(a * TAU / 16) * r; if (navOK(px, pz)) return [px, pz]; }
  return null;
}
function astar(sx, sz, tx, tz) {
  const s = nearestWalk(sx, sz, 3), t = nearestWalk(tx, tz, 4); if (!s || !t) return null;
  const { nx, res } = NAV, si = navIdx(s[0], s[1]), ti = navIdx(t[0], t[1]); if (si < 0 || ti < 0) return null;
  const gen = ++NAV.gen, G = NAV.g, P = NAV.par, ST = NAV.stamp, CL = NAV.closed, W = NAV.walk;
  const heap = [], fv = [], push = (k, f) => { heap.push(k); fv.push(f); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (fv[p] <= fv[i]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; [fv[p], fv[i]] = [fv[i], fv[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(), lf = fv.pop(); if (heap.length) { heap[0] = last; fv[0] = lf; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < heap.length && fv[l] < fv[m]) m = l; if (r < heap.length && fv[r] < fv[m]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; [fv[m], fv[i]] = [fv[i], fv[m]]; i = m; } } return top; };
  const tI = ti % nx, tJ = Math.floor(ti / nx), h = (k) => { const dx = Math.abs(k % nx - tI), dz = Math.abs(Math.floor(k / nx) - tJ); return (Math.max(dx, dz) + 0.4142 * Math.min(dx, dz)); };
  G[si] = 0; ST[si] = gen; P[si] = -1; push(si, h(si)); let found = false, it = 0;
  const DI = [1, -1, 0, 0, 1, 1, -1, -1], DJ = [0, 0, 1, -1, 1, -1, 1, -1];
  while (heap.length && it++ < 500000) {
    const k = pop(); if (CL[k] === gen) continue; CL[k] = gen; if (k === ti) { found = true; break; }
    const ki = k % nx, kj = Math.floor(k / nx);
    for (let d = 0; d < 8; d++) {
      const ni = ki + DI[d], nj = kj + DJ[d]; if (ni < 0 || nj < 0 || ni >= nx || nj >= NAV.nz) continue; const n = nj * nx + ni; if (!W[n] || CL[n] === gen) continue;
      if (d >= 4 && (!W[kj * nx + ni] || !W[nj * nx + ki])) continue;
      const g = G[k] + (d < 4 ? 1 : 1.4142); if (ST[n] !== gen || g < G[n]) { ST[n] = gen; G[n] = g; P[n] = k; push(n, g + h(n)); }
    }
  }
  if (!found) return null;
  const cells = []; for (let k = ti; k !== -1; k = P[k]) cells.push(k); cells.reverse();
  const pts = cells.map(k => [NAV.x0 + (k % nx + 0.5) * res, NAV.z0 + (Math.floor(k / nx) + 0.5) * res]);
  const out = [pts[0]]; let a = 0;
  while (a < pts.length - 1) { let b = pts.length - 1; while (b > a + 1 && !losClear(pts[a][0], pts[a][1], pts[b][0], pts[b][1])) b--; out.push(pts[b]); a = b; }
  return out;
}
function losClear(ax, az, bx, bz) { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.08); for (let i = 1; i < n; i++) { const t = i / n; if (!navOK(lerp(ax, bx, t), lerp(az, bz, t))) return false; } const ya = surfaceY(ax, az), yb = surfaceY(bx, bz); return true; }
function pathLen(p) { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
function pathAt(p, d) { for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (d <= l || i === p.length - 1) { const t = l ? clamp(d / l, 0, 1) : 1; return [lerp(p[i - 1][0], p[i][0], t), lerp(p[i - 1][1], p[i][1], t), Math.atan2(-(p[i][0] - p[i - 1][0]), -(p[i][1] - p[i - 1][1]))]; } d -= l; } return [p[p.length - 1][0], p[p.length - 1][1], 0]; }
const SLIDE = { side: 0 };
function tryMove(x, z, dx, dz) {
  if (navOK(x + dx, z + dz)) { SLIDE.side = 0; return [x + dx, z + dz]; }
  if (Math.abs(dx) > 1e-5 && navOK(x + dx, z)) return [x + dx, z];
  if (Math.abs(dz) > 1e-5 && navOK(x, z + dz)) return [x, z + dz];
  const L = Math.hypot(dx, dz); if (L < 1e-6) return [x, z];
  const fx = dx / L, fz = dz / L, sc = s => { let n = 0; for (const d of [0.5, 1.0]) for (const a of [0.9, 1.5]) { const c = Math.cos(a * s), sn = Math.sin(a * s); if (navOK(x + (fx * c - fz * sn) * d, z + (fx * sn + fz * c) * d)) n++; } return n; };
  if (!SLIDE.side || sc(SLIDE.side) === 0) SLIDE.side = sc(1) >= sc(-1) ? 1 : -1;
  for (const a of [0.6, 1.1, 1.5708]) { const c = Math.cos(a * SLIDE.side), sn = Math.sin(a * SLIDE.side), rx = (dx * c - dz * sn) * 0.85, rz = (dx * sn + dz * c) * 0.85; if (navOK(x + rx, z + rz)) return [x + rx, z + rz]; }
  return [x, z];
}

