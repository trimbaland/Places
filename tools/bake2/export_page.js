(PROF) => {
  scene.updateMatrixWorld(true); const V3 = THREE.Vector3;
  // ---- where you can be: every viewpoint and seat, plus points spread over the walkable floor near them ----
  const eyes = []; const add = p => eyes.push([p.x, p.y, p.z]);
  for (const s of SPOTS) add(poseOf(s).pos); for (const s of (LOC.seats ? LOC.seats() : [])) { try { const q = s.spot ? SPOTS.find(a => a.id === s.spot) : s.pose(); if (q && q.y !== undefined) eyes.push([q.p[0], q.y, q.p[1]]); } catch (e) { } }
  const main = eyes.slice(), walk = []; { let seed = 7; const rr = () => (seed = seed * 16807 % 2147483647) / 2147483647, c = []; for (let j = 0; j < NAV.nz; j++) for (let i = 0; i < NAV.nx; i++) if (NAV.walk && NAV.walk[j * NAV.nx + i]) c.push([NAV.x0 + (i + .5) * NAV.res, NAV.z0 + (j + .5) * NAV.res]);
    const near = c.filter(q => main.some(e => Math.hypot(e[0] - q[0], e[2] - q[1]) < 12)); for (let k = 0; k < 70 && near.length; k++) { const q = near[Math.floor(rr() * near.length)]; walk.push([q[0], surfaceY(q[0], q[1]) + (k % 3 ? 1.6 : 1.05), q[1]]); } }
  const RN = PROF.near || 7, RC = PROF.ctx || 45, rooms = LOC.rooms && LOC.rooms.boxes ? LOC.rooms.boxes : [];
  const dEye = (x, y, z) => { let d = 1e9; for (const e of main) { const q = (e[0] - x) ** 2 + ((e[1] - y) * 1.2) ** 2 + (e[2] - z) ** 2; if (q < d) d = q; } return Math.sqrt(d); };
  const inRoom = (x, y, z, m) => rooms.some(b => x > b.a[0] - m && x < b.b[0] + m && y > b.a[1] - m && y < b.b[1] + m && z > b.a[2] - m && z < b.b[2] + m);
  const isNear = (x, y, z) => inRoom(x, y, z, 0.3) || dEye(x, y, z) < RN;
  // ---- output arrays ----
  const parts = []; let bytes = 0; const put = a => { const o = bytes, u = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); parts.push(u); bytes += u.length; const pad = (4 - bytes % 4) % 4; if (pad) { parts.push(new Uint8Array(pad)); bytes += pad; } return [o, a.length]; };
  window.__bkDump = (o, n) => { const out = new Uint8Array(n); let at = 0; for (const p of parts) { const s = Math.max(o, at), e = Math.min(o + n, at + p.length); if (e > s) out.set(p.subarray(s - at, e - at), s - o); at += p.length; } let s = ''; for (let i = 0; i < n; i += 32768) s += String.fromCharCode(...out.subarray(i, i + 32768)); return btoa(s); };
  // ---- a material's mean colour (linear) ----
  const L = v => v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4), means = new Map();
  const texMean = t => { if (!t || !t.image) return null; if (means.has(t)) return means.get(t); let r = null; try { const im = t.image; let d, st; if (im.data) { d = im.data; st = Math.round(d.length / (im.width * im.height)); } else { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 32, 32); d = g.getImageData(0, 0, 32, 32).data; st = 4; }
      let s = [0, 0, 0], n = 0, all = 0; const step = Math.max(st, Math.floor(d.length / 4096 / st) * st); for (let i = 0; i + 2 < d.length; i += step) { all++; if (st === 4 && d[i + 3] < 128) continue; for (let c = 0; c < 3; c++) s[c] += t.encoding === THREE.sRGBEncoding ? L(d[i + c] / 255) : d[i + c] / 255; n++; } if (n) r = s.map(v => v / n).concat([n / all]); } catch (e) { } means.set(t, r); return r; };
  const matInfo = (o, m) => { const tm = texMean(m.map); let a = m.color ? m.color.toArray() : [.5, .5, .5]; if (tm) a = a.map((v, i) => v * tm[i]); const c = o.geometry.attributes.color; if (m.vertexColors && c) { const s = [0, 0, 0]; const st = Math.max(1, Math.floor(c.count / 500)); let n = 0; for (let i = 0; i < c.count; i += st) { s[0] += c.getX(i); s[1] += c.getY(i); s[2] += c.getZ(i); n++; } a = a.map((v, i) => v * s[i] / n); }
    if (!tm && a.every(v => v > .97)) a = [.55, .53, .5];   // a shader paints it: a middling stone
    return { alb: a.map(v => Math.min(.86, Math.max(.02, v * (1 - .6 * (m.metalness || 0)) + .1 * (m.metalness || 0)))), pass: m.transparent ? 1 - Math.min(1, m.opacity) : (m.alphaTest > 0 || m.userData.at0) ? 1 - (tm ? tm[3] : .5) : 0 }; };
  const visible = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const SKIP = new RegExp(PROF.skip || 'sky|water|sea\\b|glass|pane|steam|smoke|halo|beam|mote|cloud|flame|ember|spark|crys|bulb|glow|glint|snowfall|rain|curtainglass', 'i'), SHADE = new RegExp(PROF.shade || 'shade|lantern|globe|wax', 'i'), VOILE = /voile|sheer|net\b|gauze/i;
  // ---- context: everything solid within RC metres of a viewpoint ----
  const cp = [], ca = [], cf = []; let nct = 0; const v = [new V3(), new V3(), new V3()], im = new THREE.Matrix4(), wm = new THREE.Matrix4();
  const cx0 = Math.min(...main.map(e => e[0])) - RC, cx1 = Math.max(...main.map(e => e[0])) + RC, cy0 = Math.min(...main.map(e => e[1])) - RC, cy1 = Math.max(...main.map(e => e[1])) + RC, cz0 = Math.min(...main.map(e => e[2])) - RC, cz1 = Math.max(...main.map(e => e[2])) + RC;
  const skipped = {}, seen = {};
  scene.traverse(o => { if (!o.isMesh || !o.geometry || !o.geometry.attributes.position || !visible(o) || o === skyMesh) return; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m) return;
    const nm = (m.name || '') + ' ' + (o.name || ''); if (/^model:[^:]*:1:/.test(o.name)) return;
    if (SKIP.test(nm) || o.userData.noEnv && !PROF.keepNoEnv && !o.isInstancedMesh) { skipped[nm.trim() || '?'] = 1; return; }
    const std = m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial; if (!std) { skipped[(m.name || m.type) + '*'] = 1; return; } const I = matInfo(o, m); if (I.pass > .8) return; if (m.transparent && I.pass < .3 && !VOILE.test(nm) && !SHADE.test(nm)) I.pass = .3;
    let pass = SHADE.test(nm) ? Math.max(I.pass, .55) : VOILE.test(nm) ? Math.max(I.pass, .6) : I.pass; const g = o.geometry, P = g.attributes.position, ix = g.index ? g.index.array : null, n = Math.floor(Math.min(ix ? ix.length : P.count, g.drawRange.count) / 3);
    const inst = o.isInstancedMesh ? o.count : 1, r = g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere); let took = 0;
    for (let k = 0; k < inst; k++) { wm.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, im); wm.multiply(im); const c = r.center.clone().applyMatrix4(wm), R = r.radius * wm.getMaxScaleOnAxis(); if (c.x + R < cx0 || c.x - R > cx1 || c.y + R < cy0 || c.y - R > cy1 || c.z + R < cz0 || c.z - R > cz1) continue; }
      for (let t = 0; t < n; t++) { for (let q = 0; q < 3; q++) v[q].fromBufferAttribute(P, ix ? ix[t * 3 + q] : t * 3 + q).applyMatrix4(wm);
        const [a, b, c] = v; if (Math.max(a.x, b.x, c.x) < cx0 || Math.min(a.x, b.x, c.x) > cx1 || Math.max(a.y, b.y, c.y) < cy0 || Math.min(a.y, b.y, c.y) > cy1 || Math.max(a.z, b.z, c.z) < cz0 || Math.min(a.z, b.z, c.z) > cz1) continue;
        if (nct > 3.2e6) break; for (const q of v) cp.push(q.x, q.y, q.z); ca.push(I.alb[0], I.alb[1], I.alb[2], pass + (m.side === THREE.DoubleSide ? 2 : 0)); nct++; took++; } }
    seen[nm] = (seen[nm] || 0) + took; });
  const ctx = { nt: nct, p: put(new Float32Array(cp)), a: put(new Float32Array(ca)) };
  // ---- receivers: charts for the big flat faces, the rest on vertices ----
  const receivers = [], names = {}; scene.traverse(o => { if (o.name) names[o.name] = (names[o.name] || 0) + 1; }); const NO = PROF.not ? new RegExp(PROF.not, 'i') : null;
  scene.traverse(o => { if (!bakeCan(o) || (!visible(o) && !/^model:[^:]*:1:/.test(o.name)) || names[o.name] > 1 || (NO && NO.test(o.name))) { if (o.isMesh && o.name && /^static:/.test(o.name)) skipped[o.name + (names[o.name] > 1 ? ' (twice)' : '')] = o.geometry.index ? o.geometry.index.count / 3 : 0; return; }
    if (!o.matrixWorld.equals(new THREE.Matrix4())) { skipped[o.name + ' (moved)'] = 1; return; }
    const g = o.geometry, P = g.attributes.position.array, N = g.attributes.normal.array, ix = g.index ? g.index.array : null, nt = (ix ? ix.length : P.length / 3) / 3, codes = new Uint16Array(nt), at = (t, k) => ix ? ix[t * 3 + k] : t * 3 + k;
    const planes = new Map(), area = new Float32Array(nt); let near = 0;
    for (let t = 0; t < nt; t++) { const a = at(t, 0) * 3, b = at(t, 1) * 3, c = at(t, 2) * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], wx = P[c] - P[a], wy = P[c + 1] - P[a + 1], wz = P[c + 2] - P[a + 2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz); area[t] = l / 2; if (l < 1e-10) continue; nx /= l; ny /= l; nz /= l;
      const x = (P[a] + P[b] + P[c]) / 3, y = (P[a + 1] + P[b + 1] + P[c + 1]) / 3, z = (P[a + 2] + P[b + 2] + P[c + 2]) / 3, big = Math.sqrt(l); if (!(isNear(x, y, z) || (big > 1.2 && [a, b, c].some(q => isNear(P[q], P[q + 1], P[q + 2]))) || (big > 3 && dEye(x, y, z) < RN + big))) continue; near++; codes[t] = 1;
      const s = nx * N[a] + ny * N[a + 1] + nz * N[a + 2] < 0 ? -1 : 1, flat = [a, b, c].every(q => s * (nx * N[q] + ny * N[q + 1] + nz * N[q + 2]) > .996); if (!flat || big > 60) continue; const d = nx * P[a] + ny * P[a + 1] + nz * P[a + 2], k = Math.round(nx * 120) + ',' + Math.round(ny * 120) + ',' + Math.round(nz * 120) + ',' + Math.round(d * 200) + (s < 0 ? '-' : ''); let q = planes.get(k); if (!q) planes.set(k, q = []); q.push(t); }
    if (!near) return;
    const charts = [], crect = []; let charea = 0;
    for (const [key, list] of planes) { let A = 0; for (const t of list) A += area[t]; if (A < .12) continue; const back = key.endsWith('-');
      // connected pieces of this plane (shared corners, to the millimetre)
      const par = new Map(), find = a => { while (par.get(a) !== a) { par.set(a, par.get(par.get(a))); a = par.get(a); } return a; }, pk = i => Math.round(P[i] * 500) + '_' + Math.round(P[i + 1] * 500) + '_' + Math.round(P[i + 2] * 500);
      const tk = list.map(t => { const ks = [0, 1, 2].map(k => pk(at(t, k) * 3)); for (const k of ks) if (!par.has(k)) par.set(k, k); const r = find(ks[0]); par.set(find(ks[1]), r); par.set(find(ks[2]), r); return ks[0]; });
      const comp = new Map(); list.forEach((t, i) => { const r = find(tk[i]); let c = comp.get(r); if (!c) comp.set(r, c = []); c.push(t); });
      for (const c of comp.values()) { let S = 0; for (const t of c) S += area[t]; if (S < .12) continue; const a = at(c[0], 0) * 3, b = at(c[0], 1) * 3, d = at(c[0], 2) * 3; const n = new V3(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]).cross(new V3(P[d] - P[a], P[d + 1] - P[a + 1], P[d + 2] - P[a + 2])).normalize(); if (back) n.negate();
        const u0 = Math.abs(n.y) > .9 ? new V3(1, 0, 0) : new V3(0, 1, 0).cross(n).normalize(), v0 = n.clone().cross(u0).normalize(); u0.copy(v0).cross(n).normalize(); let best = null;
        for (let r = 0; r < 12; r++) { const an = r * Math.PI / 24, U = u0.clone().multiplyScalar(Math.cos(an)).addScaledVector(v0, Math.sin(an)), W = n.clone().cross(U); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const t of c) for (let k = 0; k < 3; k++) { const i = at(t, k) * 3, x = P[i] * U.x + P[i + 1] * U.y + P[i + 2] * U.z, y = P[i] * W.x + P[i + 1] * W.y + P[i + 2] * W.z; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } const ar = (x1 - x0) * (y1 - y0); if (!best || ar < best.ar * .97) best = { ar, U, W, x0, x1, y0, y1 }; }
        const w = best.x1 - best.x0, h = best.y1 - best.y0; if (Math.min(w, h) < .22 || S / best.ar < .22) continue;
        const d0 = n.x * P[a] + n.y * P[a + 1] + n.z * P[a + 2], O = best.U.clone().multiplyScalar(best.x0).addScaledVector(best.W, best.y0).addScaledVector(n, d0); if (charts.length / 9 > 60000) continue;
        const id = charts.length / 9 + 2; charts.push(O.x, O.y, O.z, best.U.x, best.U.y, best.U.z, best.W.x, best.W.y, best.W.z); crect.push(w, h, n.x, n.y, n.z, S); charea += S; for (const t of c) codes[t] = id; } }
    // a chart whose corners are shared with rounded or tilted neighbours is part of one smooth surface (a cushion's flat middle, a plastered wall): it stays on
    // its vertices with them, or the join between the two ways of storing the light could show
    if (ix && charts.length) { const own = new Int32Array(P.length / 3).fill(-1), n = charts.length / 9, tot = new Float32Array(n), sh = new Float32Array(n), mix = new Set(); for (let t = 0; t < nt; t++) { const c = codes[t]; for (let k = 0; k < 3; k++) { const i = at(t, k); if (own[i] === -1) own[i] = c; else if (own[i] !== c) mix.add(i); } }
      const vs = new Map(); for (let t = 0; t < nt; t++) if (codes[t] >= 2) for (let k = 0; k < 3; k++) { const i = at(t, k), c = codes[t] - 2; const q = c * 4194304 + i; if (!vs.has(q)) { vs.set(q, 1); tot[c]++; if (mix.has(i)) sh[c]++; } }
      const drop = new Uint8Array(n); let any = 0; for (let c = 0; c < n; c++) if (sh[c] > tot[c] * .1) { drop[c] = 1; any++; } if (any) { const re = new Int32Array(n), c2 = [], r2 = []; let m = 0; charea = 0; for (let c = 0; c < n; c++) if (!drop[c]) { re[c] = m++; for (let k = 0; k < 9; k++) c2.push(charts[c * 9 + k]); for (let k = 0; k < 6; k++) r2.push(crect[c * 6 + k]); charea += crect[c * 6 + 5]; } for (let t = 0; t < nt; t++) if (codes[t] >= 2) codes[t] = drop[codes[t] - 2] ? 1 : re[codes[t] - 2] + 2; charts.length = 0; for (const v of c2) charts.push(v); crect.length = 0; for (const v of r2) crect.push(v); } }
    const q = bakePrep(g, codes, charts), nv = q.attributes.position.count, cid = new Uint16Array(nv), qi = q.index.array, uv = q.attributes.uv2b.array;
    { // which chart each vertex is on: triangles keep their order in bakePrep, chart ones are never split
      let j = 0; for (let t = 0; t < nt; t++) if (codes[t] >= 2) { while (uv[qi[j * 3] * 2] < -.5 && uv[qi[j * 3] * 2 + 1] < -.5) j++; for (let k = 0; k < 3; k++) cid[qi[j * 3 + k]] = codes[t] - 1; j++; } }
    const rl = []; for (let t = 0; t < nt;) { let e = t; while (e < nt && codes[e] === codes[t]) e++; rl.push(codes[t], e - t); t = e; }
    const sm = [], sp = [], ns = Math.min(48, P.length / 3); for (let i = 0; i < ns; i++) { const k = Math.floor((i + .37) * P.length / 3 / ns); sm.push(k); sp.push(Math.round(P[k * 3] * 1000), Math.round(P[k * 3 + 1] * 1000), Math.round(P[k * 3 + 2] * 1000)); }
    const I = matInfo(o, o.material);
    receivers.push({ name: o.name, mat: o.material.name, vc: P.length / 3, ic: ix ? ix.length : 0, nt, nv, nq: qi.length / 3, nch: charts.length / 9, charea, near, ds: o.material.side === THREE.DoubleSide, cut: I.pass > 0, gloss: o.material.roughness, at: sm, sp, codes: put(new Uint32Array(rl)), charts: put(new Float32Array(charts)), crect: put(new Float32Array(crect)), cid: put(cid), p: put(q.attributes.position.array), n: put(new Float32Array(q.attributes.normal.array)), i: put(new Uint32Array(qi)), uv: put(new Float32Array(uv)) }); });
  // ---- lamps, the sun's path, the engine's own shading state ----
  const lights = PLIGHTS.map(p => { const e = LOC.plights.find(q => q[0] === p.k), mem = e && e[5] ? e[5].map(k => PL[k]).filter(Boolean) : null; return { k: p.k, grp: p.grp, pos: p.L.position.toArray(), at: mem && mem.length ? mem.map(q => [q[0], q[1], q[2]]) : [p.L.position.toArray()], d: p.L.distance, mult: p.mult, c: p.L.color.toArray() }; });
  const h0 = ENV.hour, r0 = ENV.rate, s0 = ENV.sunset; ENV.rate = 0; ENV.sunset = null; const suns = []; for (let h = 5; h < 22.6; h += .25) { ENV.hour = h; envUpdate(0); suns.push([h, ENV.el, ...SHU.uSunDir.value.toArray(), sunLight.intensity]); }
  ENV.hour = Math.min(15, SUNSET_H - 1.5); envUpdate(0); if (typeof roomsTick === 'function') roomsTick(ENV.el);
  const arr = u => u ? u.value.map(q => q.toArray()) : [], S = SHU, st = S.uSite.value.image;
  const engine = { coverAmb: S.uCoverAmb.value, siteRect: S.uSiteRect.value.toArray(), site: put(new Uint8Array(st.data)), sw: st.width, sh: st.height, rmN: S.uRmN ? S.uRmN.value : 0, wnN: S.uWnN ? S.uWnN.value : 0, rmA: arr(S.uRmA), rmB: arr(S.uRmB), rmFL: arr(S.uRmFL), rmFH: arr(S.uRmFH), rmRef: arr(S.uRmRef), wnO: arr(S.uWnO), wnI: arr(S.uWnI), wnR: arr(S.uWnR), dl: S.uDLp ? S.uDLp.value.toArray() : [0, 1, 1, 1], ao: S.uAOp ? S.uAOp.value.toArray() : [0, 1, 1, 0] };
  ENV.hour = h0; ENV.rate = r0; ENV.sunset = s0;
  return { place: LOC.id, eyes: main, walk, near: RN, rooms: rooms.map(b => ({ a: b.a, b: b.b })), ctx, receivers, lights, suns, hour0: h0, sunset: SUNSET_H, engine, skipped, bytes };
}
