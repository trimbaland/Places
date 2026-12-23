// ===================== 18 PHOTO MODELS (v92) =====================
// Realistic furniture and props with their own photographed colour, bumps and shine: scans and models from Poly Haven (CC0) and the Khronos
// sample library (CC0 / CC BY). tools/models/photo.mjs thins and packs each one into models/<id>.js; tools/models/photo_places.json says which
// place loads which. They ride on the furniture system (18_models.js): two levels of detail, the Furniture switch, the baked light.
//   photoPut(id, x, y, z, ry, s, over, opt)  -> true if the model stands there (the builder then skips its own piece: see photoFor)
//   over: { color (multiplies the photo), rough, metal, env, ns, em (emissive colour), slots: { shade: material } }   opt: { cluster, m (a matrix instead) }
const PHM = { data: {}, mats: {}, n: 0, lit: [] };
function photoModel(d) { PHM.data[d.id] = d; }
async function photoLoad(pid) {
  PHM.mats = {}; PHM.n = 0; PHM.lit = []; const ids = typeof PHOTO_USE !== 'undefined' && PHOTO_USE[pid]; /* a piece whose maps are another's (ref) needs that one listed too: build.py adds it */ if (!MODELS.want || !ids || !ids.length) return;
  await Promise.all(ids.map(async id => { try { if (!PHM.data[id]) await loadScript(PHOTO_FILES[id]); const D = PHM.data[id];
    for (const m of D.mats) if (m.map && !m.im) m.im = await Promise.all([phImg(m.map), m.nrm ? phImg(m.nrm) : null, phImg(m.orm)]); } catch (e) { MODELS.log.push('model did not load: ' + id); } }));
  const B = MODELS.on ? MODELS.data[pid] : null, P = Object.assign({}, B ? B.pieces : {}); let v = 0; for (const id of ids) if (PHM.data[id]) { P[id] = PHM.data[id].lods; v++; }
  MODELS.data[pid] = Object.assign({}, B || { ver: '' }, { pieces: P }); MODELS.on = v > 0 || MODELS.on; MODELS.status = 'on ' + (B ? B.ver + ' + ' : '') + v + ' photo models';
}
function photoTex(im, srgb, rep) { const t = new THREE.Texture(im); t.wrapS = t.wrapT = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.anisotropy = 4; if (srgb) t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; return t; }
// the material for one part of a model; variants (another colour) share its textures
function photoMat(id, m, over) { over = over || {}; const key = 'pm_' + id + '_' + m.name, vk = key + JSON.stringify([over.color, over.rough, over.metal, over.env, over.ns, over.em, over.opacity, over.grp]); if (PHM.mats[vk]) return PHM.mats[vk];
  const nm = key + (over.name || (Object.keys(PHM.mats).some(k => k.startsWith(key)) ? '_' + (++PHM.n) : '')); let o, po = { key: 'pm' };
  if (m.as === 'glass') o = { color: over.glass || m.color, roughness: m.rough, metalness: 0, transparent: true, opacity: m.opacity, depthWrite: false, cast: false, envMapIntensity: over.env || 1.2 };
  else if (!m.map) o = { color: over.color || m.color, roughness: over.rough === undefined ? m.rough : over.rough, metalness: over.metal === undefined ? m.metal : over.metal };
  else { if (!m.tx) { const [c, n, r] = m.im; m.tx = [photoTex(c, true, m.repeat), n ? photoTex(n, false, m.repeat) : null, photoTex(r, false, m.repeat)]; m.tx[2].userData = { mean: m.rough }; }
    const [c, n, r] = m.tx, k = m.ns || 1; o = { map: c, roughnessMap: r, roughness: over.rough === undefined ? 1 : over.rough, metalness: over.metal !== undefined ? over.metal : m.metalMap ? 0.8 : m.metal * 0.8,   /* not full metal: brass keeps some of its colour where the room it mirrors is dark */ envMapIntensity: over.env === undefined ? 1 : over.env };
    if (n) { o.normalMap = n; const s = k * (over.ns === undefined ? 1 : over.ns); o.normalScale = new THREE.Vector2(s, s); } if (m.metalMap && over.metal === undefined) o.metalnessMap = r; if (over.color) o.color = over.color;
    if (over.em) { o.emissive = new THREE.Color(over.em); o.emissiveMap = c; o.emissiveIntensity = over.emK || 1; }
    if (m.as === 'lit') { o.emissive = new THREE.Color(0xffffff); o.emissiveMap = c; o.emissiveIntensity = 0; o.cast = false; }   // stained glass and the like: glows with its lamp's switch (over.grp)
    if (m.as === 'cut') { o.alphaTest = 0.45; o.side = THREE.DoubleSide; po = { key: 'pmc', a2c: true }; } }
  const mt = PHM.mats[vk] = stdMat(nm, o, po); if (m.as === 'lit') PHM.lit.push({ mt, grp: over.grp === undefined ? 1 : over.grp, k: over.litK || 1.1 }); return mt; }
function photoTick() { const v = SHU.uLightOn.value, g = [v.x, v.y, v.z, v.w]; for (const l of PHM.lit) l.mt.emissiveIntensity = l.k * Math.min(1.2, g[l.grp]); }
function photoHas(id) { return !!(MODELS.on && LOC && MODELS.data[LOC.id] && MODELS.data[LOC.id].pieces[id] && PHM.data[id]); }
function photoPut(id, x, y, z, ry, s, over, opt) { if (!photoHas(id)) return false; opt = opt || {}; over = over || {}; const D = PHM.data[id], mats = Object.assign({}, over.slots); s = s || 1;
  D.mats.forEach(m => { const q = m.ref || id; if (m.as !== 'slot') mats['pm_' + q + '_' + m.name] = photoMat(q, m.ref ? PHM.data[q].mats.find(k => k.name === m.name) : m, over); });
  const M = opt.m || mtx(x, y, z, 0, ry || 0, 0, s, s, s), e = M.elements; return modelPut(opt.cluster || 'pm' + Math.round(e[12] / 4) + '_' + Math.round(e[14] / 4) + (Math.abs(e[13]) > 3 ? 'u' + Math.round(e[13] / 4) : ''), id, M, mats, opt); }
// a model instead of a builder's piece: photoFor(() => photoPut(...), () => { the builder's own geometry }); the builder still runs, so its
// colliders, lights and hit boxes stay, but it adds nothing to see. only: the names of the materials to leave out, if not all
function photoFor(put, build, only) { const ok = put(); const un = ok ? modelHide(only) : null; try { return build(); } finally { if (un) un(); } }
// packed geometry (16-bit positions in the piece's box, 8-bit normals, 16-bit uvs) back to floats
function photoGeo(S) { const n = S.n, P = modelsB64(S.pos, Uint16Array), N = modelsB64(S.nrm, Int8Array), U = modelsB64(S.uv, Uint16Array), p = new Float32Array(n * 3), q = new Float32Array(n * 3), u = new Float32Array(n * 2);
  for (let i = 0; i < n * 3; i++) { const a = i % 3; p[i] = S.qp[a * 2] + P[i] / 65535 * S.qp[a * 2 + 1]; } for (let i = 0; i < n; i++) { const l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; for (let a = 0; a < 3; a++) q[i * 3 + a] = N[i * 3 + a] / l; }
  for (let i = 0; i < n * 2; i++) { const a = i % 2; u[i] = S.qu[a * 2] + U[i] / 65535 * S.qu[a * 2 + 1]; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
  g.setIndex(new THREE.BufferAttribute(S.i32 ? modelsB64(S.idx, Uint32Array) : modelsB64(S.idx, Uint16Array), 1)); return g; }
// who made them, for the phone's More sheet
function photoCredits() { const c = {}; for (const id of (LOC && PHOTO_USE[LOC.id]) || []) { const D = PHM.data[id]; if (D) (c[D.licence] = c[D.licence] || new Set()).add(D.credit); } return Object.entries(c).map(([l, s]) => [...s].join('; ') + ' (' + l + ')').join(' · '); }
// a cup on its saucer, with something in it (liq: a material of the place's)
function photoCup(B, x, y, z, ry, liq, over) { if (!photoHas('cup') || !photoHas('saucer')) return false; photoPut('saucer', x, y, z, ry, 1, over); photoPut('cup', x, y + 0.0045, z, ry, 1, over);
  if (liq) { const g = new THREE.CircleGeometry(0.0455, 28); g.rotateX(-PI / 2); B.add(g, liq, mtx(x, y + 0.056, z)); } return true; }
// candlesticks with their flames lit: B and mat draw the flames (a material of the place's), grp is the light group of the halos
function photoCandles(id, x, y, z, ry, s, B, mat, grp, hs) { if (!photoPut(id, x, y, z, ry, s)) return null; const M = mtx(x, y, z, 0, ry, 0, s, s, s);
  return (PHM.data[id].flames || []).map(f => { const p = new THREE.Vector3(...f).applyMatrix4(M); if (mat) { const g = new THREE.SphereGeometry(0.0055, 8, 7); g.scale(1, 2.5, 1); B.add(g, mat, mtx(p.x, p.y, p.z)); } halo(p.x, p.y, p.z, hs || 0.14, [1, 0.7, 0.36], grp === undefined ? 1 : grp); return [p.x, p.y, p.z]; }); }
