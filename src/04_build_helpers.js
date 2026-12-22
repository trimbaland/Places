// ===================== 04 BUILD HELPERS =====================
class Builder {
  constructor() { this.b = new Map(); }
  add(geo, mat, m, o) {
    o = o || {};
    const g = softUp(geo.clone(), mat);   // soft things get their stuffing (18_soft.js)
    const metric = geo.userData && geo.userData.metric;
    if (m) g.applyMatrix4(m);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (metric || o.uvOff) {
      const t = metric ? 1 / (mat.userData.tile || 1) : 1, uv = g.attributes.uv, ou = o.uvOff ? o.uvOff[0] : rnd(0, 8), ov = o.uvOff ? o.uvOff[1] : rnd(0, 8);
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + ou) * t, (uv.getY(i) + ov) * t);
    }
    if (!o.color && mat.vertexColors && !g.attributes.color) o = Object.assign({}, o, { color: new THREE.Color(1, 1, 1) });
    if (o.color) { const c = o.color, n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    if (o.wind) { const n = g.attributes.position.count, a = new Float32Array(n * 2), p = new Float32Array(n); for (let i = 0; i < n; i++) { a[i * 2] = o.wind[0]; a[i * 2 + 1] = o.wind[1]; p[i] = o.phase || 0; } g.setAttribute('aWind', new THREE.BufferAttribute(a, 2)); g.setAttribute('aPhase', new THREE.BufferAttribute(p, 1)); }
    let bk = this.b.get(mat); if (!bk) { bk = { mat, list: [] }; this.b.set(mat, bk); }
    bk.list.push(g); return g;
  }
  build(parent, name) {
    const meshes = [];
    for (const [mat, bk] of this.b) {
      const geo = mergeGeos(bk.list); if (!geo) continue;
      const mesh = new THREE.Mesh(geo, mat); mesh.name = (name || 'm') + ':' + mat.name;
      mesh.castShadow = mat.userData.cast !== false; mesh.receiveShadow = mat.userData.receive !== false;
      if (mat.name === 'frond' || mat.name === 'banana' || mat.name === 'leafVC' || mat.name === 'barkPalm' || mat.name === 'nutVC') {
        const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map || null, alphaTest: mat.userData.at0 || mat.alphaTest || 0, side: THREE.DoubleSide });
        mesh.customDepthMaterial = patchDepthWind(dm, 'palm');
      }
      if (mat.transparent) mesh.renderOrder = 2;
      parent.add(mesh); meshes.push(mesh); STATS.tris += geo.index.count / 3; STATS.draws++;
    }
    this.b.clear(); return meshes;
  }
}
const STATS = { tris: 0, draws: 0 };
const MERGE_ATTRS = ['aTip'];   // the country house's tapering garland (drGarRun)
function mergeGeos(list) {
  if (!list.length) return null;
  let nv = 0, ni = 0, hasC = false, hasW = false;
  for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; if (g.attributes.color) hasC = true; if (g.attributes.aWind) hasW = true; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
  const colA = hasC ? new Float32Array(nv * 3) : null, wA = hasW ? new Float32Array(nv * 2) : null, pA = hasW ? new Float32Array(nv) : null;
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  // extra attributes named in MERGE_ATTRS are carried across too, zero where a geometry lacks them (v59; everything else is dropped as before)
  const ex = {};
  for (const g of list) for (const k of MERGE_ATTRS) if (g.attributes[k] && !ex[k]) ex[k] = { sz: g.attributes[k].itemSize, a: new Float32Array(nv * g.attributes[k].itemSize) };
  let vo = 0, io = 0;
  for (const g of list) {
    const p = g.attributes.position, n = p.count;
    pos.set(p.array.length === n * 3 ? p.array : p.array.slice(0, n * 3), vo * 3);
    nor.set(g.attributes.normal.array, vo * 3); uv.set(g.attributes.uv.array, vo * 2);
    if (colA) { if (g.attributes.color && g.attributes.color.itemSize === 3) colA.set(g.attributes.color.array, vo * 3); else colA.fill(1, vo * 3, (vo + n) * 3); }
    if (wA) { if (g.attributes.aWind) { wA.set(g.attributes.aWind.array, vo * 2); pA.set(g.attributes.aPhase.array, vo); } }
    for (const k in ex) { const at = g.attributes[k]; if (at && at.itemSize === ex[k].sz) ex[k].a.set(at.array.length === n * at.itemSize ? at.array : at.array.slice(0, n * at.itemSize), vo * at.itemSize); }
    if (g.index) { const ia = g.index.array; for (let k = 0; k < ia.length; k++) idx[io + k] = ia[k] + vo; io += ia.length; }
    else { for (let k = 0; k < n; k++) idx[io + k] = vo + k; io += n; }
    vo += n;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (colA) geo.setAttribute('color', new THREE.BufferAttribute(colA, 3));
  if (wA) { geo.setAttribute('aWind', new THREE.BufferAttribute(wA, 2)); geo.setAttribute('aPhase', new THREE.BufferAttribute(pA, 1)); }
  for (const k in ex) geo.setAttribute(k, new THREE.BufferAttribute(ex[k].a, ex[k].sz));
  geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere(); geo.computeBoundingBox();
  return geo;
}
const SB = new Builder(); // static scene builder
// Merge scenery that never moves into one mesh per material, after it was built as separate meshes. Everything under
// `root` is baked into world space (material arrays split by geometry group, mirrored transforms re-wound) and the
// merged meshes go into `parent` (default: the scene). InstancedMesh, Points, Lines and Sprites are moved across as
// they are. Each mesh is a draw call per eye in the headset, and r128 issues them one by one: Lisbon's street was
// ~1000 meshes, 1282 draw calls a frame for both eyes (v42).
// Only use it for things nothing refers to later (no animation, no visibility switch, no hit boxes on them).
function mergeStatic(root, parent, name) {
  parent = parent || scene; root.updateMatrixWorld(true);
  const B = new Map(), carry = [];
  const sig = g => Object.keys(g.attributes).filter(k => k === 'color').join(',');
  // hidden subtrees and anything that isn't a plain mesh move across whole; plain meshes are baked
  (function walk(p) { for (const o of p.children.slice()) {
    if (!o.visible || o.isInstancedMesh || o.isSkinnedMesh || o.isPoints || o.isLine || o.isSprite || o.isLight || o.isCamera || (o.isMesh && (o.morphTargetInfluences || !o.geometry || !o.geometry.attributes.position))) { carry.push(o); continue; }
    if (o.isMesh) bake(o); walk(o); } })(root);
  function bake(o) {
    const g0 = o.geometry, mats = Array.isArray(o.material) ? o.material : [o.material];
    const groups = Array.isArray(o.material) && g0.groups.length ? g0.groups : [{ start: 0, count: Infinity, materialIndex: 0 }];
    const flip = o.matrixWorld.determinant() < 0;
    for (const gr of groups) {
      const mat = mats[gr.materialIndex]; if (!mat) continue;
      let g = g0.clone();
      if (groups.length > 1 || gr.count !== Infinity) { const idx = g.index ? g.index.array : null, n = idx ? idx.length : g.attributes.position.count, s = gr.start, e = Math.min(n, gr.start + gr.count), a = new Uint32Array(e - s);
        for (let i = s; i < e; i++) a[i - s] = idx ? idx[i] : i; g.setIndex(new THREE.BufferAttribute(a, 1)); g.clearGroups(); }
      if (!g.attributes.normal) g.computeVertexNormals();
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      g.applyMatrix4(o.matrixWorld);
      if (flip) { if (!g.index) { const a = new Uint32Array(g.attributes.position.count); for (let i = 0; i < a.length; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); }
        const ia = g.index.array; for (let i = 0; i + 2 < ia.length; i += 3) { const t = ia[i + 1]; ia[i + 1] = ia[i + 2]; ia[i + 2] = t; } }
      const key = mat.uuid + '|' + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0) + '|' + o.renderOrder + '|' + sig(g) + '|' + (o.frustumCulled ? 1 : 0);
      let bk = B.get(key); if (!bk) B.set(key, bk = { mat, o, list: [] }); bk.list.push(g);
    }
  }
  const out = [];
  for (const bk of B.values()) { const geo = mergeGeos(bk.list); bk.list.forEach(g => g.dispose()); if (!geo) continue;
    const m = new THREE.Mesh(geo, bk.mat); m.name = (name || 'merged') + ':' + (bk.mat.name || ''); m.castShadow = bk.o.castShadow; m.receiveShadow = bk.o.receiveShadow; m.renderOrder = bk.o.renderOrder; m.frustumCulled = bk.o.frustumCulled;
    parent.add(m); out.push(m); }
  // the rest keep their world pose (parent is expected to sit at the origin, as the scene does)
  for (const o of carry) { o.matrixWorld.decompose(o.position, o.quaternion, o.scale); parent.add(o); }
  if (root.parent) root.parent.remove(root);   // the originals were never drawn, so there is nothing on the GPU to free
  return out;
}
// ---- matrices ----
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
function mtx(x, y, z, rx, ry, rz, sx, sy, sz) {
  _e.set(rx || 0, ry || 0, rz || 0, 'YXZ'); _q.setFromEuler(_e); _v.set(x, y, z);
  const a = sx === undefined ? 1 : sx; _s.set(a, sy === undefined ? a : sy, sz === undefined ? a : sz);
  return new THREE.Matrix4().compose(_v, _q, _s);
}
// ---- primitives with UVs in metres ----
function boxG(w, h, d) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, pos = g.attributes.position, nr = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(nr.getX(i)), ny = Math.abs(nr.getY(i)); let a, b, da, db;
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    if (nx > 0.5) { a = z; b = y; da = d; db = h; } else if (ny > 0.5) { a = x; b = z; da = w; db = d; } else { a = x; b = y; da = w; db = h; }
    if (db > da) { const t = a; a = b; b = t; }
    uv.setXY(i, a, b);
  }
  g.userData.metric = true; return g;
}
function cylG(rt, rb, h, seg, open) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg || 10, 1, !!open); const uv = g.attributes.uv, pos = g.attributes.position;
  const r = (rt + rb) / 2;
  for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, pos.getY(i) + h / 2, u * TAU * r); }
  g.userData.metric = true; return g;
}
function roundBoxG(w, h, d, r, seg) {
  seg = seg || 3; const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2); const p = g.attributes.position;
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const cx = clamp(x, -hx, hx), cy = clamp(y, -hy, hy), cz = clamp(z, -hz, hz);
    let dx = x - cx, dy = y - cy, dz = z - cz; const l = Math.hypot(dx, dy, dz) || 1;
    p.setXYZ(i, cx + dx / l * r, cy + dy / l * r, cz + dz / l * r);
  }
  g.computeVertexNormals(); g.userData.rb = [w, h, d, r, seg]; return g;
}
// oriented beam (box) between two points; width along "side", height along "up"
const _bx = new THREE.Vector3(), _by = new THREE.Vector3(), _bz = new THREE.Vector3();
function beamM(ax, ay, az, bx, by, bz, upx, upy, upz) {
  _bx.set(bx - ax, by - ay, bz - az); const L = _bx.length(); _bx.normalize();
  _by.set(upx === undefined ? 0 : upx, upy === undefined ? 1 : upy, upz === undefined ? 0 : upz);
  if (Math.abs(_by.dot(_bx)) > 0.98) _by.set(1, 0, 0);
  _bz.crossVectors(_bx, _by).normalize(); _by.crossVectors(_bz, _bx).normalize();
  const m = new THREE.Matrix4().makeBasis(_bx, _by, _bz); m.setPosition((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
  return { m, L };
}
function addBeam(B, mat, a, b, w, h, o) { const r = beamM(a[0], a[1], a[2], b[0], b[1], b[2], o && o.up ? o.up[0] : 0, o && o.up ? o.up[1] : 1, o && o.up ? o.up[2] : 0); return B.add(boxG(r.L, h, w), mat, r.m, o); }
function addRod(B, mat, a, b, r, seg, o) { const q = beamM(a[0], a[1], a[2], b[0], b[1], b[2]); const g = cylG(r, r, q.L, seg || 6, true); g.rotateZ(-PI / 2); g.userData.metric = true; return B.add(g, mat, q.m, o); }
// ---- registries ----
const COLL = { seg: [], circ: [], rect: [] };
function colSeg(ax, az, bx, bz, tag) { COLL.seg.push({ ax, az, bx, bz, tag: tag || '' }); }
function colCirc(x, z, r, tag) { COLL.circ.push({ x, z, r, tag: tag || '' }); }
function colRect(x, z, hw, hd, rot, tag) { COLL.rect.push({ x, z, hw, hd, rot: rot || 0, tag: tag || '' }); }
const REG = [];      // props for QA: base height check & overlap
function reg(name, x, y, z, r, base, grp) { REG.push({ name, x, y, z, r, base: base || 'ground', grp: grp || name }); }
const BOXREG = [];   // axis-aligned boxes for coplanar-face QA
function addBox(B, mat, w, h, d, x, y, z, ry, o) {
  const m = mtx(x, y, z, 0, ry || 0, 0); const g = B.add(boxG(w, h, d), mat, m, o);
  if (!ry || Math.abs(Math.sin(ry * 2)) < 1e-6) { const sw = ry && Math.abs(Math.sin(ry)) > 0.5; BOXREG.push({ x0: x - (sw ? d : w) / 2, x1: x + (sw ? d : w) / 2, y0: y - h / 2, y1: y + h / 2, z0: z - (sw ? w : d) / 2, z1: z + (sw ? w : d) / 2, mat: mat.name }); }
  return g;
}
const AOS = [];      // contact shading blobs
function aoBlob(x, z, rx, rz, str, rot) { AOS.push({ x, z, rx, rz: rz || rx, str: str === undefined ? 0.5 : str, rot: rot || 0 }); }
const COVERS = [];   // roof cover: rect + underside height function
function cover(x0, z0, x1, z1, yUnder, open) { COVERS.push({ x0, z0, x1, z1, yUnder, open: open || 1.5 }); }
const POOLS = [];    // light pools: ch 0 string, 1 lanterns, 2 village, 3 bar lamps
function pool(x, z, r, str, ch) { POOLS.push({ x, z, r, str, ch }); }
const HALOS = [];    // halo sprites {x,y,z,size,color,grp,wind}
function halo(x, y, z, size, c, grp, wind, phase) { HALOS.push({ x, y, z, size, c: c || [1, 0.75, 0.42], grp, wind: wind || 0, phase: phase || 0 }); }
const WLIGHTS = [];  // lights reflected on water {x,y,z,i,c,grp,obj}
const HITS = [];     // tappable hit boxes
function hitBox(name, x, y, z, w, h, d, act) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial()); m.position.set(x, y, z); m.updateMatrixWorld(); m.userData = { name, act }; HITS.push(m); return m; }
// ---- site maps ----
const SITE = { x0: -80, z0: -50, x1: 80, z1: 70, w: 512, h: 384 };
function buildSiteMaps() {
  const W = SITE.w, H = SITE.h, sx = (SITE.x1 - SITE.x0) / W, sz = (SITE.z1 - SITE.z0) / H;
  const ao = new Float32Array(W * H).fill(1), cov = new Float32Array(W * H), ru = new Float32Array(W * H), lp = [0, 1, 2, 3].map(() => new Float32Array(W * H));
  for (const a of AOS) {
    const R = Math.max(a.rx, a.rz) * 2.2; const i0 = Math.max(0, Math.floor((a.x - R - SITE.x0) / sx)), i1 = Math.min(W - 1, Math.ceil((a.x + R - SITE.x0) / sx));
    const j0 = Math.max(0, Math.floor((a.z - R - SITE.z0) / sz)), j1 = Math.min(H - 1, Math.ceil((a.z + R - SITE.z0) / sz));
    const c = Math.cos(a.rot), s = Math.sin(a.rot);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = SITE.x0 + (i + 0.5) * sx - a.x, z = SITE.z0 + (j + 0.5) * sz - a.z;
      const lx = (x * c - z * s) / a.rx, lz = (x * s + z * c) / a.rz; const d2 = lx * lx + lz * lz;
      if (d2 < 5) ao[j * W + i] *= 1 - a.str * Math.exp(-d2 * 1.6);
    }
  }
  roomsAutoAO(ao, W, H, sx, sz);
  for (const cv of COVERS) {
    const i0 = Math.max(0, Math.floor((cv.x0 - SITE.x0) / sx)), i1 = Math.min(W - 1, Math.ceil((cv.x1 - SITE.x0) / sx));
    const j0 = Math.max(0, Math.floor((cv.z0 - SITE.z0) / sz)), j1 = Math.min(H - 1, Math.ceil((cv.z1 - SITE.z0) / sz));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = SITE.x0 + (i + 0.5) * sx, z = SITE.z0 + (j + 0.5) * sz;
      if (x < cv.x0 || x > cv.x1 || z < cv.z0 || z > cv.z1) continue;
      const din = Math.min(x - cv.x0, cv.x1 - x, z - cv.z0, cv.z1 - z);
      const k = j * W + i; const v = 0.5 + 0.5 * sstep(0, cv.open, din);
      if (v > cov[k]) { cov[k] = v; ru[k] = cv.yUnder(x, z); }
    }
  }
  for (const p of POOLS) {
    const R = p.r * 2; const i0 = Math.max(0, Math.floor((p.x - R - SITE.x0) / sx)), i1 = Math.min(W - 1, Math.ceil((p.x + R - SITE.x0) / sx));
    const j0 = Math.max(0, Math.floor((p.z - R - SITE.z0) / sz)), j1 = Math.min(H - 1, Math.ceil((p.z + R - SITE.z0) / sz)); const L = lp[p.ch];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = SITE.x0 + (i + 0.5) * sx - p.x, z = SITE.z0 + (j + 0.5) * sz - p.z; const d2 = (x * x + z * z) / (p.r * p.r); if (d2 < 4) L[j * W + i] += p.str * Math.exp(-d2 * 1.5); }
  }
  const d1 = new Uint8Array(W * H * 4), d2 = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const k = j * W + i, x = SITE.x0 + (i + 0.5) * sx, z = SITE.z0 + (j + 0.5) * sz;
    d1[k * 4] = clamp(ao[k], 0, 1) * 255; d1[k * 4 + 1] = cov[k] * 255; d1[k * 4 + 2] = clamp((surfaceY(x, z) + 1) / 6, 0, 1) * 255; d1[k * 4 + 3] = clamp(ru[k] / 8, 0, 1) * 255;
    for (let c = 0; c < 4; c++) d2[k * 4 + c] = clamp(Math.sqrt(lp[c][k]) * 0.9, 0, 1) * 255;
  }
  const t1 = dtex(d1, W, H, { clamp: true, nomip: true }), t2 = dtex(d2, W, H, { clamp: true, nomip: true });
  SHU.uSite.value = t1; SHU.uLightMap.value = t2;
  SHU.uSiteRect.value.set(SITE.x0, SITE.z0, 1 / (SITE.x1 - SITE.x0), 1 / (SITE.z1 - SITE.z0));
  SITE.cov = cov; SITE.ru = ru;
  roomsSetup();
}
function siteCover(x, z) { if (!SITE.cov) return 0; const i = Math.floor((x - SITE.x0) / (SITE.x1 - SITE.x0) * SITE.w), j = Math.floor((z - SITE.z0) / (SITE.z1 - SITE.z0) * SITE.h); if (i < 0 || j < 0 || i >= SITE.w || j >= SITE.h) return 0; return SITE.cov[j * SITE.w + i]; }
// ---- plane and box helpers with UVs in metres or texture rectangles (shared by every place) ----
function aUV(px0, py0, px1, py1) { return [px0 / 1024, 1 - py1 / 1024, px1 / 1024, 1 - py0 / 1024]; }
function planeUV(w, h, r) { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, lerp(r[0], r[2], uv.getX(i)), lerp(r[1], r[3], uv.getY(i))); return g; }
function planeM(w, h) { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) - 0.5) * w, (uv.getY(i) - 0.5) * h); g.userData.metric = true; return g; }
function boxF(w, h, d) { const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < uv.count; i++) { const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)); if (nx > 0.5) uv.setXY(i, p.getZ(i), p.getY(i)); else if (ny > 0.5) uv.setXY(i, p.getX(i), p.getZ(i)); else uv.setXY(i, p.getX(i), p.getY(i)); } g.userData.metric = true; return g; }
