// ---------- R9 round 6: replacement furniture models (ChatGPT's CC0-first sofa, club chair and curtain set) ----------
// On wherever a place has them (v90, Dec 2026); off with ?models=0, window.__models = 0 or the place's own switch (localStorage 'places-models' = 'old').
// The data is a separate bundle (PLACE_EXTRAS[pid].models, src/136_ge_models_data.js, made by tools/models/glb2js.py):
// no GLTFLoader. A builder that has a model asks modelPut(); if it says yes, the builder skips its own geometry
// but keeps its colliders and contact shade. Pieces are merged per cluster (a group of pieces seen together),
// per level of detail and per Places material; LOD1 shows past MODELS.far metres from the cluster's middle.
// A model's uv is in metres (divided by the material's tile, as the Builder does); uv2 is its lightmap chart.
const MODELS = { want: false, on: false, data: {}, put: [], clusters: [], log: [], status: 'off', far: 6.5, slots: {} };
MODELS.want = true;   // on wherever a place has them (v90); the switch goes back
try { MODELS.want = !(/[?&]models=0(&|#|$)/.test(location.search) || localStorage.getItem('places-models') === 'old'); } catch (e) { }
if (typeof window !== 'undefined' && window.__models === 0) MODELS.want = false;
function modelsData(d) { MODELS.data[d.place] = d; for (const p of d.places || []) MODELS.data[p] = d; }   // places: a bundle several places share
async function modelsLoad(pid) {
  MODELS.on = false; MODELS.put = []; MODELS.clusters = [];
  if (!MODELS.want || typeof PLACE_EXTRAS === 'undefined' || !PLACE_EXTRAS[pid] || !PLACE_EXTRAS[pid].models) return photoLoad(pid);
  if (!MODELS.data[pid]) { try { await loadScript(PLACE_EXTRAS[pid].models); } catch (e) { MODELS.log.push('models did not load for ' + pid); } }
  MODELS.on = !!MODELS.data[pid]; MODELS.status = MODELS.on ? 'on ' + MODELS.data[pid].ver : 'missing'; await photoLoad(pid);
}
function modelsB64(s, T) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); }
// the piece's geometry for one LOD and slot, decoded once
function modelGeo(piece, lod, si) {
  const k = piece + '/' + lod + '/' + si; if (MODELS.slots[k]) return MODELS.slots[k];
  const S = MODELS.data[LOC.id].pieces[piece][lod].slots[si]; if (S.qp) return (MODELS.slots[k] = photoGeo(S));   // 18_photo_models.js
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(modelsB64(S.pos, Float32Array), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(modelsB64(S.nrm, Float32Array), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(modelsB64(S.uv, Float32Array), 2));
  g.setAttribute('uv2', new THREE.BufferAttribute(modelsB64(S.uv2, Float32Array), 2));
  g.setIndex(new THREE.BufferAttribute(S.i32 ? modelsB64(S.idx, Uint32Array) : modelsB64(S.idx, Uint16Array), 1));
  return (MODELS.slots[k] = g);
}
// ask for a piece at a world matrix; mats maps slot name -> material. Returns false (build the old one) when off.
function modelPut(cluster, piece, m, mats, opt) { mats = mats || {}; opt = opt || {};
  if (!MODELS.on) return false; const D = MODELS.data[LOC.id]; if (!D || !D.pieces[piece]) return false;
  mats = Object.assign({}, mats); for (const L of D.pieces[piece]) for (const S of L.slots) { if (!mats[S.slot] && MATS[S.slot]) mats[S.slot] = MATS[S.slot];   // a slot named after a Places material needs no mapping
    if (!mats[S.slot]) { MODELS.log.push('no material for ' + piece + '.' + S.slot); return false; } }
  MODELS.put.push({ cluster: cluster + (opt.parent ? '@' + opt.parentName : ''), piece, m: m.clone(), mats, parent: opt.parent }); return true;
}
// after the builders (Merging stage): one mesh per cluster, LOD and material
function modelsBuild() {
  modelsUI(); MODELS.clusters = []; if (!MODELS.on || !MODELS.put.length) return;
  const by = new Map();
  for (const P of MODELS.put) { let C = by.get(P.cluster); if (!C) { C = { name: P.cluster, parent: P.parent, lods: [new Map(), new Map()], box: new THREE.Box3() }; by.set(P.cluster, C); }
    const lods = MODELS.data[LOC.id].pieces[P.piece];
    const use = lods.length > 1 ? lods.map((L, li) => [L, li, li]) : [[lods[0], 0, 0], [lods[0], 0, 1]];   // one level only: it stands in for LOD1 too
    use.forEach(([L, li, slot]) => L.slots.forEach((S, si) => { const mat = P.mats[S.slot], g = modelGeo(P.piece, li, si).clone(); g.applyMatrix4(P.m);
      const t = 1 / ((mat.userData && mat.userData.tile) || 1); if (t !== 1) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * t, uv.getY(i) * t); }
      if (mat.vertexColors) { const n = g.attributes.position.count, c = new Float32Array(n * 3).fill(1); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
      if (slot === 0) { g.computeBoundingBox(); C.box.union(g.boundingBox); }
      const M = C.lods[Math.min(slot, 1)]; if (!M.has(mat)) M.set(mat, []); M.get(mat).push(g); })); }
  MERGE_ATTRS.push('uv2');
  try { for (const C of by.values()) {
    C.ctr = C.box.getCenter(new THREE.Vector3()); C.meshes = [[], []]; C.lod = 0;
    C.lods.forEach((M, li) => { for (const [mat, list] of M) { const geo = mergeGeos(list); if (!geo) continue;
      const mesh = new THREE.Mesh(geo, mat); mesh.name = 'model:' + C.name + ':' + li + ':' + (mat.name || 'm');
      mesh.castShadow = mat.userData.cast !== false; mesh.receiveShadow = mat.userData.receive !== false; mesh.matrixAutoUpdate = false; mesh.updateMatrix();
      mesh.visible = li === 0; ((C.parent && C.parent()) || scene).add(mesh); C.meshes[li].push(mesh); } });
    MODELS.clusters.push(C); } } finally { MERGE_ATTRS.pop(); }
  MODELS.status = 'on ' + MODELS.data[LOC.id].ver + ', ' + MODELS.put.length + ' pieces in ' + MODELS.clusters.length + ' clusters';
}
// per frame: LOD1 beyond MODELS.far from a cluster's middle (0.5 m hysteresis). Same materials both ways: no compiles.
// window.__modelLod = 0 / 1 forces a level (renders, the A/B check).
function modelsTick() { if (PHM.lit.length) photoTick();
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
// the switch's controls, for any place whose build has a models bundle: a Time-sheet row on the phone and a button added to
// the place's own row on the headset panel (made here, so places need no code of their own for it)
function modelsUI() {
  const has = LOC && ((typeof PLACE_EXTRAS !== 'undefined' && PLACE_EXTRAS[LOC.id] && PLACE_EXTRAS[LOC.id].models) || (typeof PHOTO_USE !== 'undefined' && (PHOTO_USE[LOC.id] || []).length)); if (!has || LOC._mdlUI) return; LOC._mdlUI = true;
  const sh = typeof document !== 'undefined' && document.getElementById('sheetTime');
  if (sh) { let d = document.getElementById('mdlChips'); if (!d) { const h = document.createElement('h3'); h.textContent = 'Furniture'; h.id = 'mdlHead'; d = document.createElement('div'); d.className = 'chips'; d.id = 'mdlChips';
      d.innerHTML = '<button data-m="1">New models</button><button data-m="0">As before</button>'; sh.appendChild(h); sh.appendChild(d); }
    { let c = document.getElementById('mdlCred'); if (!c) { c = document.createElement('p'); c.id = 'mdlCred'; c.style.cssText = 'font-size:11px;opacity:.6;margin:6px 2px 0'; sh.appendChild(c); } const t = photoCredits(); c.textContent = (t ? 'Models: ' + t : '') + (LOC && LOC.credit ? (t ? ' · ' : '') + LOC.credit : ''); }
    d.querySelectorAll('[data-m]').forEach(b => { b.classList.toggle('on', (b.dataset.m === '1') === MODELS.on); b.onclick = () => { if ((b.dataset.m === '1') !== MODELS.on) modelsSwitch(b.dataset.m === '1'); }; }); }
  const xo = LOC.xrOptions, xa = LOC.xrOption;
  LOC.xrOptions = () => (xo ? xo() : []).concat([{ id: 'mdl', label: 'New furniture', on: MODELS.on }]);
  LOC.xrOption = id => id === 'mdl' ? modelsSwitch(!MODELS.on) : xa && xa(id);
  if (!LOC.xrOptionsLabel) LOC.xrOptionsLabel = 'Furniture';
}

// ---- pieces placed from their capture (ChatGPT's A4 set: the GLB is R(yaw) x the builder's geometry, recentred) ----
// modelRef(piece): the matrix from the GLB back to the capture's frame (T(anchor) R(-yaw)), or null if the data has no ref
function modelRef(piece) { const D = MODELS.on && MODELS.data[LOC.id], r = D && D.refs && D.refs[piece]; if (!r || !D.pieces[piece]) return null;
  return new THREE.Matrix4().makeTranslation(r.anchor[0], r.anchor[1], r.anchor[2]).multiply(new THREE.Matrix4().makeRotationY(-r.yaw)); }
// place a captured piece: w = where the builder call stands relative to the capture's call (identity when it was captured in place)
function modelPutRef(cluster, piece, w, mats, opt) { const r = modelRef(piece); return !!r && modelPut(cluster, piece, (w || new THREE.Matrix4()).clone().multiply(r), mats || {}, opt); }
// while a model stands in, its builder still runs (colliders, lights, hit boxes, contact shade) but adds no geometry:
// modelHide(only) drops every Builder add (only: just those materials' names) until the function it returns is called
function modelHide(only) { const pa = Builder.prototype.add; Builder.prototype.add = function (g, m, mt, o) { return only && !(m && only.includes(m.name)) ? pa.call(this, g, m, mt, o) : g; };
  return () => { Builder.prototype.add = pa; }; }
