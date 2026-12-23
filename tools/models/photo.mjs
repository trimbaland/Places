// Realistic (photo-textured) models -> models/<id>.js, for src/18_photo_models.js.
// usage: node photo.mjs SPEC.json SRCDIR OUTDIR [id,id]     (run where @gltf-transform/{core,extensions}, draco3dgltf, meshoptimizer and sharp are installed)
// SPEC: { id: { src, credit, licence, not: 'regex of nodes/materials to drop', only: 'regex', tris: [lod0, lod1], size: atlas px, scale, rotY, center: 'base',
//   mats: { 'regex': { as: 'opaque'|'cut'|'glass'|'glow', color, rough, metal, sheen, res: px of its atlas cell, tile: true (a repeating cloth: keeps its own texture) } } } }
// Every opaque material of a model whose uvs stay inside 0..1 shares one atlas (one draw call); a repeating cloth keeps its own texture.
// Occlusion is multiplied into the colour. uv v is flipped (three's flipY). Positions 16 bit in the box, normals 8 bit, uvs 16 bit.
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco from 'draco3dgltf'; import { MeshoptSimplifier as MS } from 'meshoptimizer'; import sharp from 'sharp'; import fs from 'fs';
const [, , specF, srcD, outD, ids] = process.argv, SPEC = JSON.parse(fs.readFileSync(specF)); await MS.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco.createDecoderModule() });
const b64 = a => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
const mul = (m, p, w) => [0, 1, 2].map(i => m[i] * p[0] + m[4 + i] * p[1] + m[8 + i] * p[2] + (w ? m[12 + i] : 0));
const nrmz = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
async function px(tex, s) { return tex ? (await sharp(Buffer.from(tex.getImage())).resize(s, s, { fit: 'fill' }).ensureAlpha().raw().toBuffer()) : null; }
const srgb = c => Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)), lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
for (const id of (ids ? ids.split(',') : Object.keys(SPEC))) {
  const S = SPEC[id], doc = await io.read(srcD + '/' + S.src), groups = new Map(), not = S.not && new RegExp(S.not), only = S.only && new RegExp(S.only);
  const flames = [];
  for (const n of doc.getRoot().listNodes()) { const me = n.getMesh(); if (!me) continue; const M = n.getWorldMatrix();
    if (S.flames) for (const p of me.listPrimitives()) if (new RegExp(S.flames).test(n.getName() + '|' + p.getMaterial().getName())) { const P = p.getAttribute('POSITION'), e = []; for (let i = 0; i < P.getCount(); i++) { const q = mul(M, P.getElement(i, e), 1), f = flames.find(f => Math.hypot(f[0] / f[3] - q[0], f[2] / f[3] - q[2]) < 0.03); if (f) { f[0] += q[0]; f[1] += q[1]; f[2] += q[2]; f[3]++; } else flames.push([...q, 1]); } }
    for (const p of me.listPrimitives()) { const mt = p.getMaterial(), nm = n.getName() + '|' + mt.getName(); if ((not && not.test(nm)) || (only && !only.test(nm))) continue;
      const rule = Object.entries(S.mats || {}).find(([k]) => new RegExp(k).test(mt.getName())), R = rule ? rule[1] : {}, tc = mt.getBaseColorTextureInfo() || mt.getNormalTextureInfo();
      const tx = R.tile && ((mt.getBaseColorTexture() ? mt.getBaseColorTextureInfo() : mt.getNormalTextureInfo()).getExtension('KHR_texture_transform')), sc = tx ? tx.getScale() : [1, 1], of = tx ? tx.getOffset() : [0, 0];
      let G = groups.get(mt); if (!G) { G = { mt, R, pos: [], nor: [], uv: [], idx: [] }; groups.set(mt, G); }
      const P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), U = p.getAttribute('TEXCOORD_0'), I = p.getIndices(), o = G.pos.length / 3, e = [];
      for (let i = 0; i < P.getCount(); i++) { G.pos.push(...mul(M, P.getElement(i, e), 1)); G.nor.push(...nrmz(mul(M, N.getElement(i, e), 0))); if (U) { U.getElement(i, e); G.uv.push(e[0] * sc[0] + of[0], e[1] * sc[1] + of[1]); } else G.uv.push(0.5, 0.5); }
      const c = I ? I.getCount() : P.getCount(), det = M[0] * (M[5] * M[10] - M[6] * M[9]) - M[4] * (M[1] * M[10] - M[2] * M[9]) + M[8] * (M[1] * M[6] - M[2] * M[5]);
      for (let i = 0; i < c; i += 3) { const a = [0, 1, 2].map(k => o + (I ? I.getScalar(i + k) : i + k)); G.idx.push(...(det < 0 ? [a[0], a[2], a[1]] : a)); } } }
  if (S.split) for (const G of [...groups.values()]) { const t = G.mt.getBaseColorTexture(), o = G.mt.getMetallicRoughnessTexture(); if (!t) continue; const q = 256, c = await px(t, q), r = await px(o, q), A = [], B = [];
    for (let i = 0; i < G.idx.length; i += 3) { let x = 0, y = 0; for (let j = 0; j < 3; j++) { x += G.uv[G.idx[i + j] * 2] / 3; y += G.uv[G.idx[i + j] * 2 + 1] / 3; } const k = (Math.min(q - 1, Math.max(0, (y - Math.floor(y)) * q | 0)) * q + Math.min(q - 1, Math.max(0, (x - Math.floor(x)) * q | 0))) * 4, l = (c[k] + c[k + 1] + c[k + 2]) / 765, me = r ? r[k + 2] / 255 : 0;
      const yy = (G.pos[G.idx[i] * 3 + 1] + G.pos[G.idx[i + 1] * 3 + 1] + G.pos[G.idx[i + 2] * 3 + 1]) / 3; (l > S.split.lum && me < 0.4 && yy > (S.split.y0 ?? -1e9) && yy < (S.split.y1 ?? 1e9) ? B : A).push(G.idx[i], G.idx[i + 1], G.idx[i + 2]); }
    if (B.length) { G.idx = A; groups.set('split', { mt: G.mt, R: { as: 'slot', name: S.split.to }, pos: G.pos.slice(), nor: G.nor.slice(), uv: G.uv.slice(), idx: B }); } }
  for (const G of groups.values()) { const re = new Map(), P = [], N = [], U = []; G.idx = G.idx.map(v => { let w = re.get(v); if (w === undefined) { w = P.length / 3; re.set(v, w); P.push(G.pos[v * 3], G.pos[v * 3 + 1], G.pos[v * 3 + 2]); N.push(G.nor[v * 3], G.nor[v * 3 + 1], G.nor[v * 3 + 2]); U.push(G.uv[v * 2], G.uv[v * 2 + 1]); } return w; }); G.pos = P; G.nor = N; G.uv = U; }
  // stand it on the floor, centred, turned and scaled
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], ry = (S.rotY || 0) * Math.PI / 180, cs = Math.cos(ry), sn = Math.sin(ry), k = S.scale || 1;
  for (const G of groups.values()) for (let i = 0; i < G.pos.length; i += 3) { const x = G.pos[i], z = G.pos[i + 2]; G.pos[i] = (x * cs + z * sn) * k; G.pos[i + 1] *= k; G.pos[i + 2] = (-x * sn + z * cs) * k; const a = G.nor[i], b = G.nor[i + 2]; G.nor[i] = a * cs + b * sn; G.nor[i + 2] = -a * sn + b * cs;
    for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], G.pos[i + j]); hi[j] = Math.max(hi[j], G.pos[i + j]); } }
  if (S.foot) { const l = [1e9, 1e9], h = [-1e9, -1e9]; for (const G of groups.values()) for (let i = 0; i < G.pos.length; i += 3) if (G.pos[i + 1] < lo[1] + (hi[1] - lo[1]) * 0.06) for (const [a, j] of [[0, 0], [1, 2]]) { l[a] = Math.min(l[a], G.pos[i + j]); h[a] = Math.max(h[a], G.pos[i + j]); } S.c = [(l[0] + h[0]) / 2, (l[1] + h[1]) / 2]; }
  const off = [S.c ? S.c[0] : (lo[0] + hi[0]) / 2, lo[1], S.c ? S.c[1] : (lo[2] + hi[2]) / 2], dim = [0, 1, 2].map(j => +(hi[j] - lo[j]).toFixed(4));
  for (const G of groups.values()) for (let i = 0; i < G.pos.length; i++) G.pos[i] -= off[i % 3];
  // materials: atlas (opaque, cut) or their own (tile), glass and glow plain
  const kinds = new Map(), all = [...groups.values()];
  for (const G of all) { const a = G.R.as || (G.mt.getAlphaMode() === 'BLEND' ? 'glass' : G.mt.getAlphaMode() === 'MASK' ? 'cut' : 'opaque'); let u = [1e9, -1e9, 1e9, -1e9]; for (let i = 0; i < G.uv.length; i += 2) { u[0] = Math.min(u[0], G.uv[i]); u[1] = Math.max(u[1], G.uv[i]); u[2] = Math.min(u[2], G.uv[i + 1]); u[3] = Math.max(u[3], G.uv[i + 1]); }
    if (!G.R.tile && (u[0] < -0.01 || u[1] > 1.01 || u[2] < -0.01 || u[3] > 1.01)) { const P = [], N = [], U = [], I = []; let bad = 0; for (let i = 0; i < G.idx.length; i += 3) { const t = [0, 1, 2].map(j => G.idx[i + j]), s = [0, 1].map(c => Math.floor(Math.min(...t.map(v => G.uv[v * 2 + c])) + 0.002));
        for (const v of t) { const a0 = G.uv[v * 2] - s[0], b0 = G.uv[v * 2 + 1] - s[1]; if (a0 > 1.01 || b0 > 1.01) bad++; I.push(P.length / 3); P.push(...G.pos.slice(v * 3, v * 3 + 3)); N.push(...G.nor.slice(v * 3, v * 3 + 3)); U.push(a0, b0); } }
      if (bad < G.idx.length * 0.02) { G.pos = P; G.nor = N; G.uv = U.map(v => Math.min(1, v)); G.idx = I; u = [0, 1, 0, 1]; } }
    const wrap = u[0] < -0.01 || u[1] > 1.01 || u[2] < -0.01 || u[3] > 1.01, tile = G.R.tile || (wrap && G.mt.getBaseColorTexture()), key = a === 'slot' ? 'slot:' + G.R.name : a === 'glass' || a === 'glow' || a === 'lit' || tile ? a + ':' + G.mt.getName() : a; if (tile && !G.R.tile) console.log('  note:', id, G.mt.getName(), 'repeats, kept its own texture', u.map(v => v.toFixed(2)).join(' '));
    if (!kinds.has(key)) kinds.set(key, { a, tile, list: [] }); kinds.get(key).list.push(G); }
  const mats = [], slots = [];
  for (const [key, K] of kinds) { const m = { name: key.replace(/[^a-zA-Z0-9]+/g, '_'), as: K.a }, tex = K.list.some(G => G.mt.getBaseColorTexture() || G.mt.getNormalTexture() || G.mt.getMetallicRoughnessTexture()) || K.list.length > 1; const R0 = K.list[0].R, m0 = K.list[0].mt;
    if (R0.sheen) m.sheen = R0.sheen;
    if (K.a === 'slot') m.name = R0.name; else if (!tex || K.a === 'glass' || K.a === 'glow') { const c = m0.getBaseColorFactor(); m.color = R0.color || '#' + c.slice(0, 3).map(v => srgb(v).toString(16).padStart(2, '0')).join(''); m.opacity = R0.opacity || c[3]; m.rough = R0.rough ?? m0.getRoughnessFactor(); m.metal = R0.metal ?? m0.getMetallicFactor(); }
    else { // cells: big ones first on a square grid of equal cells per size, packed by shelves
      const A = S.size || 1024, L = K.list.map(G => ({ G, r: Math.min(A, G.R.res || (K.list.length === 1 ? A : A / 2)) })).sort((a, b) => b.r - a.r); let x = 0, y = 0, row = 0; for (const c of L) { if (x + c.r > A) { x = 0; y += row; row = 0; } c.x = x; c.y = y; x += c.r; row = Math.max(row, c.r); } if (y + row > A) throw new Error(id + ': atlas too small, ' + (y + row));
      const H = y + row, C = Buffer.alloc(A * H * 4, 255), N = Buffer.alloc(A * H * 3), O = Buffer.alloc(A * H * 3); for (let i = 0; i < A * H; i++) { N[i * 3] = N[i * 3 + 1] = 128; N[i * 3 + 2] = 255; } let rs = 0, ms = 0, rn = 0, hasN = false, mMin = 1, mMax = 0;
      for (const c of L) { const mt = c.G.mt, R = c.G.R, s = c.r, bc = await px(R.flat ? null : mt.getBaseColorTexture(), s), nr = await px(mt.getNormalTexture(), s), or = await px(mt.getMetallicRoughnessTexture(), s), ao = await px(R.noAO || (mt.getOcclusionTextureInfo() && mt.getOcclusionTextureInfo().getTexCoord()) || K.tile ? null : mt.getOcclusionTexture(), s), f = R.color ? [1, 3, 5].map(i => lin(parseInt(R.color.slice(i, i + 2), 16))) : mt.getBaseColorFactor(), rf = R.rough ?? mt.getRoughnessFactor(), mf = R.metal ?? mt.getMetallicFactor(); hasN = hasN || !!nr;
        // scans store measured colours, darker than the palette the places are painted in: lift each part's average towards theirs (at most twice; R.gain sets it by hand)
        let gain = R.gain; if (!gain && bc && !R.color) { let L = 0, n = 0; for (let i = 0; i < s * s; i += 7) { if (bc[i * 4 + 3] < 128) continue; const l = lin(bc[i * 4]) * 0.3 + lin(bc[i * 4 + 1]) * 0.59 + lin(bc[i * 4 + 2]) * 0.11; if (l > 0.0015) { L += l; n++; } } gain = n ? Math.min(2, Math.max(1, Math.sqrt(0.45 / (L / n)))) : 1; } gain = gain || 1;
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const q = (j * s + i) * 4, d = (c.y + j) * A + c.x + i, a = ao ? 1 - (R.ao ?? 0.75) * (1 - ao[q] / 255) : 1;
          for (let t = 0; t < 3; t++) { C[d * 4 + t] = Math.min(255, srgb(Math.min(1, (bc ? lin(bc[q + t]) : 1) * f[t] * a * gain))); if (nr) N[d * 3 + t] = nr[q + t]; } C[d * 4 + 3] = bc && K.a === 'cut' ? bc[q + 3] : 255;
          const ro = Math.min(1, (or ? or[q + 1] / 255 : 1) * rf), me = (or ? or[q + 2] / 255 : 1) * mf; O[d * 3] = Math.round(a * 255); O[d * 3 + 1] = Math.round(ro * 255); O[d * 3 + 2] = Math.round(me * 255); rs += ro; ms += me; rn++; mMin = Math.min(mMin, me); mMax = Math.max(mMax, me); }
        if (!K.tile) { const uv = c.G.uv; for (let i = 0; i < uv.length; i += 2) { const e = 1.5 / s; uv[i] = (c.x + Math.min(1 - e, Math.max(e, uv[i])) * s) / A; uv[i + 1] = (c.y + Math.min(1 - e, Math.max(e, uv[i + 1])) * s) / H; } } }
      const w = (b, ch, q, sc) => sharp(b, { raw: { width: A, height: H, channels: ch } }).resize(Math.round(A * sc), Math.round(H * sc)).webp({ quality: q, alphaQuality: 90, effort: 6 }).toBuffer().then(x => 'data:image/webp;base64,' + x.toString('base64'));
      m.map = await w(C, 4, S.q || 84, 1); if (hasN) { m.nrm = await w(N, 3, 88, S.nScale || 1); if (R0.ns) m.ns = R0.ns; } m.rough = rs / rn; m.metal = ms / rn; m.orm = await w(O, 3, 78, 0.5); m.metalMap = mMax - mMin > 0.25; if (K.tile) m.repeat = true; }
    if (S.share) { delete m.map; delete m.nrm; delete m.orm; m.ref = S.share; }
    mats.push(m); slots.push(K.list); }
  // triangles: weld, then simplify each material to its share of the budget, looking after normals and uvs
  const total = all.reduce((s, G) => s + G.idx.length / 3, 0), lods = [];
  for (const goal of S.tris) { const out = [], ratio = Math.min(1, goal / total);
    slots.forEach((list, mi) => { const pos = [], nor = [], uv = [], idx = [], seen = new Map();
      for (const G of list) { const mp = new Int32Array(G.pos.length / 3); for (let i = 0; i < mp.length; i++) { const key = [G.pos[i * 3], G.pos[i * 3 + 1], G.pos[i * 3 + 2]].map(v => Math.round(v * 2e4)).join() + ';' + [G.nor[i * 3], G.nor[i * 3 + 1], G.nor[i * 3 + 2]].map(v => Math.round(v * 60)).join() + ';' + Math.round(G.uv[i * 2] * 4096) + ',' + Math.round(G.uv[i * 2 + 1] * 4096);
          let v = seen.get(key); if (v === undefined) { v = pos.length / 3; seen.set(key, v); pos.push(G.pos[i * 3], G.pos[i * 3 + 1], G.pos[i * 3 + 2]); nor.push(G.nor[i * 3], G.nor[i * 3 + 1], G.nor[i * 3 + 2]); uv.push(G.uv[i * 2], G.uv[i * 2 + 1]); } mp[i] = v; }
        const keep = G.R.keep || 1; let ix = new Uint32Array(G.idx.map(i => mp[i])); const P = new Float32Array(pos), At = new Float32Array(pos.length / 3 * 5); for (let i = 0; i < pos.length / 3; i++) At.set([nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2], uv[i * 2], uv[i * 2 + 1]], i * 5);
        const tgt = Math.max(12, Math.floor(ix.length / 3 * Math.min(1, ratio * keep)) * 3); if (tgt < ix.length) { let r = MS.simplifyWithAttributes(ix, P, 3, At, 5, [0.35, 0.35, 0.35, 0.8, 0.8], null, tgt, S.err || 0.05, ['Prune'])[0]; if (r.length > tgt * 1.6 && S.sloppy) r = MS.simplifySloppy(ix, P, 3, null, tgt, 0.1)[0]; ix = r; }
        for (const v of ix) idx.push(v); }
      const re = new Map(), p2 = [], n2 = [], u2 = [], i2 = []; for (const v of idx) { let w = re.get(v); if (w === undefined) { w = p2.length / 3; re.set(v, w); p2.push(...pos.slice(v * 3, v * 3 + 3)); n2.push(...nor.slice(v * 3, v * 3 + 3)); u2.push(uv[v * 2], 1 - uv[v * 2 + 1]); } i2.push(w); }
      const n = p2.length / 3, q = [], pq = new Uint16Array(n * 3), nq = new Int8Array(n * 3), uq = new Uint16Array(n * 2); for (let a = 0; a < 3; a++) { let l = 1e9, h = -1e9; for (let i = a; i < p2.length; i += 3) { l = Math.min(l, p2[i]); h = Math.max(h, p2[i]); } q.push(+l.toFixed(6), +(h - l || 1e-6).toFixed(6)); for (let i = 0; i < n; i++) { pq[i * 3 + a] = Math.round((p2[i * 3 + a] - l) / (h - l || 1e-6) * 65535); nq[i * 3 + a] = Math.round(n2[i * 3 + a] * 127); } }
      const uqb = []; for (let a = 0; a < 2; a++) { let l = 1e9, h = -1e9; for (let i = a; i < u2.length; i += 2) { l = Math.min(l, u2[i]); h = Math.max(h, u2[i]); } uqb.push(+l.toFixed(6), +(h - l || 1e-6).toFixed(6)); for (let i = 0; i < n; i++) uq[i * 2 + a] = Math.round((u2[i * 2 + a] - l) / (h - l || 1e-6) * 65535); }
      const ib = n > 65535 ? new Uint32Array(i2) : new Uint16Array(i2); if (i2.length) out.push({ slot: mats[mi].as === 'slot' ? mats[mi].name : 'pm_' + (S.share || id) + '_' + mats[mi].name, m: mi, n, tris: i2.length / 3, qp: q, qu: uqb, pos: b64(pq), nrm: b64(nq), uv: b64(uq), idx: b64(ib), i32: n > 65535 }); });
    lods.push({ tris: out.reduce((s, o) => s + o.tris, 0), slots: out }); }
  const js = 'photoModel(' + JSON.stringify({ id, flames: S.flames ? flames.map(f => { const x = f[0] / f[3], y = f[1] / f[3], z = f[2] / f[3]; return [((x * cs + z * sn) * k - off[0]), y * k - off[1], ((-x * sn + z * cs) * k - off[2])].map(v => +v.toFixed(4)); }) : undefined, credit: S.credit, licence: S.licence, dim, mats, lods }) + ');\n'; fs.writeFileSync(outD + '/' + id + '.js', js);
  console.log(id.padEnd(12), 'was', total, 'now', lods.map(l => l.tris).join(' / '), 'dim', dim.join(' x '), 'mats', mats.map(m => m.name + (m.map ? '*' : '')).join(','), (js.length / 1024 | 0) + ' KB');
}
