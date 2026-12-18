// ---------- R9 round 6: replacement furniture models (ChatGPT's CC0-first sofa, club chair and curtain set) ----------
// Off unless ?models=1, window.__models = 1, or the place's Models switch (localStorage 'places-models' = 'new').
// The data is a separate bundle (PLACE_EXTRAS[pid].models, src/136_ge_models_data.js, made by tools/models/glb2js.py):
// no GLTFLoader. A builder that has a model asks modelPut(); if it says yes, the builder skips its own geometry
// but keeps its colliders and contact shade. Pieces are merged per cluster (a group of pieces seen together),
// per level of detail and per Places material; LOD1 shows past MODELS.far metres from the cluster's middle.
// A model's uv is in metres (divided by the material's tile, as the Builder does); uv2 is its lightmap chart.
const MODELS = { want: false, on: false, data: {}, put: [], clusters: [], log: [], status: 'off', far: 6.5, slots: {} };
try { MODELS.want = /[?&]models=1(&|#|$)/.test(location.search) || window.__models === 1 || localStorage.getItem('places-models') === 'new'; } catch (e) { }
if (typeof window !== 'undefined' && window.__models === 0) MODELS.want = false;
function modelsData(d) { MODELS.data[d.place] = d; }
async function modelsLoad(pid) {
  MODELS.on = false; MODELS.put = []; MODELS.clusters = [];
  if (!MODELS.want || typeof PLACE_EXTRAS === 'undefined' || !PLACE_EXTRAS[pid] || !PLACE_EXTRAS[pid].models) return;
  if (!MODELS.data[pid]) { try { await loadScript(PLACE_EXTRAS[pid].models); } catch (e) { MODELS.log.push('models did not load for ' + pid); } }
  MODELS.on = !!MODELS.data[pid]; MODELS.status = MODELS.on ? 'on ' + MODELS.data[pid].ver : 'missing';
}
function modelsB64(s, T) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); }
// the piece's geometry for one LOD and slot, decoded once
function modelGeo(piece, lod, si) {
  const k = piece + '/' + lod + '/' + si; if (MODELS.slots[k]) return MODELS.slots[k];
  const S = MODELS.data[LOC.id].pieces[piece][lod].slots[si], g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(modelsB64(S.pos, Float32Array), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(modelsB64(S.nrm, Float32Array), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(modelsB64(S.uv, Float32Array), 2));
  g.setAttribute('uv2', new THREE.BufferAttribute(modelsB64(S.uv2, Float32Array), 2));
  g.setIndex(new THREE.BufferAttribute(S.i32 ? modelsB64(S.idx, Uint32Array) : modelsB64(S.idx, Uint16Array), 1));
  return (MODELS.slots[k] = g);
}
// ask for a piece at a world matrix; mats maps slot name -> material. Returns false (build the old one) when off.
function modelPut(cluster, piece, m, mats) {
  if (!MODELS.on) return false; const D = MODELS.data[LOC.id]; if (!D || !D.pieces[piece]) return false;
  for (const L of D.pieces[piece]) for (const S of L.slots) if (!mats[S.slot]) { MODELS.log.push('no material for ' + piece + '.' + S.slot); return false; }
  MODELS.put.push({ cluster, piece, m: m.clone(), mats }); return true;
}
// after the builders (Merging stage): one mesh per cluster, LOD and material
function modelsBuild() {
  MODELS.clusters = []; if (!MODELS.on || !MODELS.put.length) return;
  const by = new Map();
  for (const P of MODELS.put) { let C = by.get(P.cluster); if (!C) { C = { name: P.cluster, lods: [new Map(), new Map()], box: new THREE.Box3() }; by.set(P.cluster, C); }
    const lods = MODELS.data[LOC.id].pieces[P.piece];
    lods.forEach((L, li) => L.slots.forEach((S, si) => { const mat = P.mats[S.slot], g = modelGeo(P.piece, li, si).clone(); g.applyMatrix4(P.m);
      const t = 1 / ((mat.userData && mat.userData.tile) || 1); if (t !== 1) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * t, uv.getY(i) * t); }
      if (mat.vertexColors) { const n = g.attributes.position.count, c = new Float32Array(n * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
      if (li === 0) { g.computeBoundingBox(); C.box.union(g.boundingBox); }
      const M = C.lods[Math.min(li, 1)]; if (!M.has(mat)) M.set(mat, []); M.get(mat).push(g); })); }
  MERGE_ATTRS.push('uv2');
  try { for (const C of by.values()) {
    C.ctr = C.box.getCenter(new THREE.Vector3()); C.meshes = [[], []]; C.lod = 0;
    C.lods.forEach((M, li) => { for (const [mat, list] of M) { const geo = mergeGeos(list); if (!geo) continue;
      const mesh = new THREE.Mesh(geo, mat); mesh.name = 'model:' + C.name + ':' + li + ':' + (mat.name || 'm');
      mesh.castShadow = mat.userData.cast !== false; mesh.receiveShadow = mat.userData.receive !== false; mesh.matrixAutoUpdate = false; mesh.updateMatrix();
      mesh.visible = li === 0; scene.add(mesh); C.meshes[li].push(mesh); } });
    MODELS.clusters.push(C); } } finally { MERGE_ATTRS.pop(); }
  MODELS.status = 'on ' + MODELS.data[LOC.id].ver + ', ' + MODELS.put.length + ' pieces in ' + MODELS.clusters.length + ' clusters';
}
// per frame: LOD1 beyond MODELS.far from a cluster's middle (0.5 m hysteresis). Same materials both ways: no compiles.
// window.__modelLod = 0 / 1 forces a level (renders, the A/B check).
function modelsTick() {
  if (!MODELS.clusters.length) return; const e = camera.getWorldPosition(modelsTick.v || (modelsTick.v = new THREE.Vector3()));
  for (const C of MODELS.clusters) { const d = e.distanceTo(C.ctr), f = window.__modelLod;
    const want = f === 0 || f === 1 ? f : C.lod === 0 ? (d > MODELS.far + 0.5 ? 1 : 0) : (d < MODELS.far - 0.5 ? 0 : 1);
    if (want !== C.lod) { C.lod = want; C.meshes[0].forEach(m => m.visible = want === 0); C.meshes[1].forEach(m => m.visible = want === 1); } }
}
// the old/new switch: remembered, then the place is rebuilt (a reload on the phone, a swap in the headset)
function modelsSwitch(on) {
  try { localStorage.setItem('places-models', on ? 'new' : 'old'); } catch (e) { }
  window.__models = on ? 1 : 0; MODELS.want = on;
  if (typeof XR !== 'undefined' && XR.on && typeof placeSwap === 'function') placeSwap(LOC.id);
  else { try { const u = new URL(location.href); u.searchParams.delete('models'); history.replaceState(null, '', u.toString()); } catch (e) { } location.reload(); }
}
