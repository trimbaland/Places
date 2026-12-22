// ===================== 18 SOFT: upholstery, cushions, mattresses and towels that look stuffed (Dec 2026) =====================
// Every place builds its soft things from roundBoxG. Seen close they read as plastic: flat faces, one even radius, hard shading lines where the
// faces meet. The Builder now hands any rounded box in a soft material (softMat: by its name, or userData.soft) to softBoxG, which keeps its
// size, place and texture mapping but gives it a crown and a belly, corners drawn in, a slight unevenness, a sat-on dip in seat cushions,
// smooth shading right round, and a piped seam on upholstery. It never grows past the old box, so nothing pokes through anything new.
// Fabrics also get a sheen towards their edges (the fuzz of real cloth catching the light): softSheen, in the baked-light shader (18_bake.js).
const SOFT_YES = /vel|linen|lin(?![a-z])|leath|cush|sofa|boucl|damask|silk|uphol|fabric|cloth|quilt|duvet|pillow|sab(?!le)|wool|towel|blank|throw|cotton|fur(?!n)|plush|mattr|weave|tweed|chesterf|canvas|bed(?![a-z])|sheet|plaid|knit|suede|hide|seat|ottoman|bolster|bath ?robe|terry|selbu|rose(?=[A-Z]|$)|must|blush|navy|ticking|olive(?=[A-Z]|$)|waffle|needl?(?![a-z])|lbBlue|dam(?=c|$)|stripe|check|loden|tartan|cable|cream(?![a-z])|sheep|cover(?![a-z])|brocade|floral|taupe|plum|auruby|aujade|auchoc/i;
const SOFT_NO = /marb|wood|oak|walnut|mahog|teak|brass|gilt|gold|metal|iron|steel|stone|plas|paint|glass|tile|ceram|porc|wax|snow|sand|leaf|flower|bark|book|paper|screen|cane|rattan|wicker|straw|ice|lawn|soil|rubber|black(?!et)|car(?![dp])|wash|roof|bread|food|cake|cheese|soap|print|frame|leg|shade|aucream|cabin|hull|flip|sole|bulb|lamp|basin|tub(?!ch)/i;
const SOFT_PIPE = /vel|leath|sofa|uphol|damask|boucl|tweed|seat|chesterf|cush|suede|sab(?!le)/i, SOFT = { on: true, n: 0, tris: 0, names: {} };
try { if (/[?&]soft=0(&|#|$)/.test(location.search)) SOFT.on = false; } catch (e) { }
function softMat(m) { const u = m && m.userData; if (!u || !m.isMeshStandardMaterial) return false; if (u.soft === undefined) { const n = m.name || ''; u.soft = m.metalness < 0.3 && !m.transparent && SOFT_YES.test(n) && !SOFT_NO.test(n); } return u.soft; }
// cloth, carpet and fur brighten towards their edges
function softSheen(m) { return softMat(m) || /carp|rug(?![a-z])|kilim|rabat|moquette|pile/i.test(m.name || ''); }
function softBoxG(g0, mat) {
  const [w, h, d, r0, sg] = g0.userData.rb, P0 = g0.attributes.position, U0 = g0.attributes.uv, n0 = sg * 2 + 1, H = [w / 2, h / 2, d / 2];
  if (Math.min(w, h, d) < 0.018 || Math.max(w, h, d) < 0.09 || P0.count !== n0 * n0 * 6) return null;
  { // changed after it was made (bent, crowned by its own builder)? then leave it be
    const c = P0.count / 6, mid = (n0 - 1) / 2, k = c * 2 + mid * n0 + mid; if (Math.abs(P0.getY(k) - H[1]) > 1e-4 || Math.abs(P0.getX(k)) > 1e-4 || Math.abs(P0.getX(mid * n0 + mid) - H[0]) > 1e-4) return null; }
  const ord = [0, 1, 2].sort((a, b) => H[a] - H[b]), T = ord[0], A = ord[1], B = ord[2], thin = H[T] / H[A] < 0.62, big = H[A] > 0.5, r = Math.min(r0, H[T] * 0.98), towel = /towel|blank|throw|sheet|linen/i.test(mat.name) && H[T] < 0.06;
  const kT = Math.min(thin ? 0.26 : 0.06, (big ? 0.009 : towel ? 0.007 : 0.017) / H[T]), kA = Math.min(0.04, 0.011 / H[A]), kB = Math.min(0.04, 0.011 / H[B]), pin = Math.min(0.045, 0.016 / H[A]), amp = Math.min(0.0028, H[T] * 0.035), dip = thin && T === 1 && !big && H[A] > 0.2 && H[T] > 0.04 ? Math.min(0.009, H[T] * 0.1) : 0;
  const ph = (Math.abs(w * 91.7 + h * 57.3 + d * 33.1) % 1) * 6.28, hx = H.map(q => Math.max(q - r, 0)), F = [[2, 1, 0, -1, -1, 1], [2, 1, 0, 1, -1, -1], [0, 2, 1, 1, 1, 1], [0, 2, 1, 1, -1, -1], [0, 1, 2, 1, -1, 1], [0, 1, 2, -1, -1, -1]];
  const shape = q => { const p = q.map((v, i) => v * H[i]), c = p.map((v, i) => clamp(v, -hx[i], hx[i])), e = p.map((v, i) => v - c[i]), l = Math.hypot(e[0], e[1], e[2]) || 1; for (let i = 0; i < 3; i++) p[i] = c[i] + e[i] / l * r;
    const u = p[A] / H[A], v = p[B] / H[B], t = p[T] / H[T], cr = (1 - Math.pow(Math.abs(u), 3.2)) * (1 - Math.pow(Math.abs(v), 3.2)), pc = Math.pow(Math.abs(u * v), 5);
    p[T] *= 1 - kT * (1 - cr); p[A] *= 1 - kA * t * t - pin * pc; p[B] *= 1 - kB * t * t - pin * H[A] / H[B] * pc;
    const lump = (Math.sin(p[A] * 23 + ph) * Math.sin(p[B] * 19 + ph * 1.7) + 0.6 * Math.sin(p[A] * 11 - p[B] * 14 + ph * 2.3) - 1.6) * 0.5 * amp; p[T] += Math.sign(t) * lump * Math.min(1, Math.abs(t) * 1.6);
    if (dip && t > 0) p[T] -= dip * Math.exp(-(u * u + v * v) * 2.4); return p; };
  const pos = [], uv = [], idx = [], nseg = L => clamp(Math.round(L / 0.1) + 2, 4, big ? 9 : 7), ax = [0, 1, 2].map(i => { const n = nseg(H[i] * 2), a = []; for (let k = 0; k <= n; k++) a.push(Math.sin((k / n * 2 - 1) * Math.PI / 2)); return a; });
  for (let f = 0; f < 6; f++) { const [a, b, c, da, db, s] = F[f], X = ax[a], Y = ax[b], nx = X.length, ny = Y.length, base = pos.length / 3, o = f * n0 * n0, i0 = n0 > 3 ? 1 : 0, i1 = n0 - 1 - i0, at = (i, j) => o + j * n0 + i, fr = i0 / (n0 - 1), sp = 1 - 2 * fr;
    const u00 = [U0.getX(at(i0, i0)), U0.getY(at(i0, i0))], u10 = [U0.getX(at(i1, i0)), U0.getY(at(i1, i0))], u01 = [U0.getX(at(i0, i1)), U0.getY(at(i0, i1))];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = [0, 0, 0]; q[a] = X[i] * da; q[b] = Y[j] * db; q[c] = s; const p = shape(q); pos.push(p[0], p[1], p[2]); const fx = ((X[i] + 1) / 2 - fr) / sp, fy = ((Y[j] + 1) / 2 - fr) / sp; uv.push(u00[0] + (u10[0] - u00[0]) * fx + (u01[0] - u00[0]) * fy, u00[1] + (u10[1] - u00[1]) * fx + (u01[1] - u00[1]) * fy); }
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const p = base + j * nx + i, q = p + nx; idx.push(p, q, p + 1, q, q + 1, p + 1); } }
  // smooth shading across the joins: corners at one place share a normal
  const nv = pos.length / 3, nor = new Float32Array(nv * 3), key = new Map(), id = new Int32Array(nv); for (let i = 0; i < nv; i++) { const k = Math.round(pos[i * 3] * 2e4) + ',' + Math.round(pos[i * 3 + 1] * 2e4) + ',' + Math.round(pos[i * 3 + 2] * 2e4); let q = key.get(k); if (q === undefined) key.set(k, q = key.size); id[i] = q; }
  const S = new Float32Array(key.size * 3); for (let t = 0; t < idx.length; t += 3) { const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3, x1 = pos[b] - pos[a], y1 = pos[b + 1] - pos[a + 1], z1 = pos[b + 2] - pos[a + 2], x2 = pos[c] - pos[a], y2 = pos[c + 1] - pos[a + 1], z2 = pos[c + 2] - pos[a + 2], n = [y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]; for (let k = 0; k < 3; k++) for (let m = 0; m < 3; m++) S[id[idx[t + k]] * 3 + m] += n[m]; }
  for (let i = 0; i < nv; i++) { const k = id[i] * 3, l = Math.hypot(S[k], S[k + 1], S[k + 2]) || 1; nor[i * 3] = S[k] / l; nor[i * 3 + 1] = S[k + 1] / l; nor[i * 3 + 2] = S[k + 2] / l; }
  const N = Array.from(nor);
  // the piped seam: a cord round both faces of an upholstered cushion
  if (thin && !big && !towel && H[A] > 0.17 && H[T] > 0.032 && H[T] < 0.16 && SOFT_PIPE.test(mat.name)) { const R = 0.0052, m = 4;
    for (const s of [-1, 1]) { const ring = [], PA = ax[A], PB = ax[B]; for (let i = 0; i < PA.length - 1; i++) ring.push([PA[i], -1]); for (let i = 0; i < PB.length - 1; i++) ring.push([1, PB[i]]); for (let i = PA.length - 1; i > 0; i--) ring.push([PA[i], 1]); for (let i = PB.length - 1; i > 0; i--) ring.push([-1, PB[i]]);
      const C = ring.map(([a, b]) => { const q = [0, 0, 0]; q[A] = a; q[B] = b; q[T] = s; return shape(q); }), n = C.length, b0 = pos.length / 3; let run = 0;
      for (let i = 0; i <= n; i++) { const c = C[i % n], a = C[(i + n - 1) % n], b = C[(i + 1) % n], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], tl = Math.hypot(...t) || 1, up = [0, 0, 0]; up[T] = s; const o = [t[1] * up[2] - t[2] * up[1], t[2] * up[0] - t[0] * up[2], t[0] * up[1] - t[1] * up[0]].map(v => v / tl); if (o[A] * c[A] / H[A] + o[B] * c[B] / H[B] < 0) for (let k = 0; k < 3; k++) o[k] = -o[k];
        if (i) run += Math.hypot(c[0] - C[i - 1][0], c[1] - C[i - 1][1], c[2] - C[i - 1][2]); for (let k = 0; k < m; k++) { const g = k / m * TAU, x = Math.cos(g), y = Math.sin(g); for (let j = 0; j < 3; j++) { const nn = o[j] * x + up[j] * y; pos.push(c[j] + nn * R); } for (let j = 0; j < 3; j++) N.push(o[j] * x + up[j] * y); uv.push(run * 1.5, k / m * 0.03); } }
      const t0 = [C[1][0] - C[0][0], C[1][1] - C[0][1], C[1][2] - C[0][2]], q0 = b0, vA = j => [pos[(b0 + j) * 3], pos[(b0 + j) * 3 + 1], pos[(b0 + j) * 3 + 2]], e1 = vA(m).map((v, i) => v - vA(0)[i]), e2 = vA(1).map((v, i) => v - vA(0)[i]), cz = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], flip = cz[0] * N[q0 * 3] + cz[1] * N[q0 * 3 + 1] + cz[2] * N[q0 * 3 + 2] < 0;
      for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = b0 + i * m + k, b = b0 + i * m + (k + 1) % m, c = a + m, e = b + m; if (flip) idx.push(a, b, c, b, e, c); else idx.push(a, c, b, b, c, e); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx); g.userData = { metric: g0.userData.metric };
  SOFT.n++; SOFT.tris += idx.length / 3; return g;
}
// called by Builder.add with its own copy of the geometry
function softUp(g, mat) { if (!SOFT.on || !g.userData || !g.userData.rb) return g; const k = (mat.name || '?') + (softMat(mat) ? '+' : '-'); SOFT.names[k] = (SOFT.names[k] || 0) + 1; if (!softMat(mat) || Object.keys(g.attributes).length !== 3) return g; return softBoxG(g, mat) || g; }
