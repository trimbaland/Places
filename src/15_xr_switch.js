// ===================== 15 PLACE SWITCH WITHOUT A RELOAD (used inside the headset) =====================
// Changing place used to reload the page, which ends a WebXR session: you had to take the headset out of VR and start
// again. Inside the headset the place now changes in the page instead:
//   1. At boot, before any place runs, take a snapshot of the engine's global state (build.py lists every top-level
//      binding of the engine in __ENG) and of the engine's own functions (a place may redefine one, e.g. lifeUpdate).
//   2. To leave a place: stop its sounds, take everything out of the scene and free it on the GPU, free any render
//      targets the place kept, put every engine binding back as it was in the snapshot, and forget the place's own
//      top-level variables (build.py turned them into vars and listed them in PLACE_VARS).
//   3. Run the new place's file again (its top-level declarations are vars, so it may run a second time) and its stages,
//      exactly as a fresh boot would, then drop the viewer at the place's first seat.
// The page's own menus (the 2D UI) are not rebuilt: when the headset session ends after a switch, the page reloads
// into the new place. Outside the headset, switching still reloads the page.
const SW = { snap: null, rnd: null, busy: false, switched: false, from: null };
const SW_KEEP_LETS = new Set(['renderer', 'scene', 'camera', 'sunLight', 'hemi', 'skyMesh', 'skyMat', 'skyScene', 'pmrem', 'envRT', 'GL2', 'MAXANISO', 'LOC', 'LAST']);
const SW_KEEP_CONSTS = new Set(['XR', 'XUI', 'SW', 'VR', 'PAD', 'SND', 'QUALITY', 'RES', 'QA_STATE', 'STAGE_TIMES', 'LOCS', 'PLACE_FILES', 'PLACE_VARS', '__ENG', 'ICON', 'BLOOM', 'SW_KEEP_LETS', 'SW_KEEP_CONSTS']);
const swPlain = v => v && typeof v === 'object' && (Array.isArray(v) || v instanceof Map || v instanceof Set || Object.getPrototypeOf(v) === Object.prototype);
function swCopy(v) {   // two levels: the object's own keys, and the contents of any plain array or object directly inside it
  if (Array.isArray(v)) return { t: 'a', ref: v, items: v.slice() };
  if (v instanceof Map) return { t: 'm', ref: v, items: [...v] };
  if (v instanceof Set) return { t: 's', ref: v, items: [...v] };
  const keys = {}; for (const k of Object.keys(v)) { const x = v[k]; keys[k] = Array.isArray(x) ? { a: x, items: x.slice() } : (x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype) ? { o: x, items: Object.assign({}, x) } : { v: x }; }
  return { t: 'o', ref: v, keys };
}
function swFill(arr, items) { arr.length = 0; for (let i = 0; i < items.length; i++) arr.push(items[i]); }
function swPut(c) {
  const r = c.ref;
  if (c.t === 'a') swFill(r, c.items);
  else if (c.t === 'm') { r.clear(); for (const [k, v] of c.items) r.set(k, v); }
  else if (c.t === 's') { r.clear(); for (const v of c.items) r.add(v); }
  else { for (const k of Object.keys(r)) if (!(k in c.keys)) delete r[k];
    for (const k in c.keys) { const e = c.keys[k];
      if (e.a) { r[k] = e.a; swFill(e.a, e.items); }
      else if (e.o) { r[k] = e.o; for (const kk of Object.keys(e.o)) if (!(kk in e.items)) delete e.o[kk]; Object.assign(e.o, e.items); }
      else r[k] = e.v; } }
  return r;
}
// 1. the snapshot (called first thing in boot, before the first place's file runs)
function swSnapshot() {
  if (typeof __engGet !== 'function') return;
  const all = __engGet(), S = { lets: {}, consts: {}, fns: {}, shu: {} };
  for (const n of __ENG.lets) if (!SW_KEEP_LETS.has(n)) { const v = all[n]; S.lets[n] = swPlain(v) ? { c: swCopy(v) } : { v }; }
  for (const n of __ENG.consts) if (!SW_KEEP_CONSTS.has(n) && n !== 'SHU' && swPlain(all[n])) S.consts[n] = swCopy(all[n]);
  for (const n of __ENG.fns) if (typeof window[n] === 'function') S.fns[n] = window[n];
  for (const k in SHU) { const v = SHU[k].value; S.shu[k] = v && v.clone && !v.isTexture ? v.clone() : v; }
  SW.snap = S;
}
// the renderer-owned objects that live across places, as they are just after initRenderer
function swSnapRenderer() {
  const s = sunLight.shadow;
  SW.rnd = { exp: renderer.toneMappingExposure, tm: renderer.toneMapping, sm: renderer.shadowMap.type, smAuto: renderer.shadowMap.autoUpdate, pcl: renderer.physicallyCorrectLights, clip: renderer.localClippingEnabled,
    clear: renderer.getClearColor(new THREE.Color()), clearA: renderer.getClearAlpha(), near: camera.near, far: camera.far,
    sun: { i: sunLight.intensity, c: sunLight.color.clone(), cast: sunLight.castShadow, bias: s.bias, nb: s.normalBias, rad: s.radius, ms: s.mapSize.x },
    hemi: { i: hemi.intensity, c: hemi.color.clone(), g: hemi.groundColor.clone(), vis: hemi.visible }, sky: { mat: skyMesh.material, vis: skyMesh.visible, ro: skyMesh.renderOrder } };
}
function swRestoreRenderer() {
  const R = SW.rnd; if (!R) return;
  renderer.toneMappingExposure = R.exp; renderer.toneMapping = R.tm; renderer.shadowMap.type = R.sm; renderer.shadowMap.autoUpdate = R.smAuto; renderer.physicallyCorrectLights = R.pcl; renderer.localClippingEnabled = R.clip;
  renderer.setClearColor(R.clear, R.clearA); camera.near = R.near; camera.far = R.far; camera.updateProjectionMatrix();
  sunLight.intensity = R.sun.i; sunLight.color.copy(R.sun.c); sunLight.castShadow = R.sun.cast; const s = sunLight.shadow; s.bias = R.sun.bias; s.normalBias = R.sun.nb; s.radius = R.sun.rad;
  if (s.mapSize.x !== R.sun.ms) { s.mapSize.set(R.sun.ms, R.sun.ms); if (s.map) { s.map.dispose(); s.map = null; } }
  hemi.intensity = R.hemi.i; hemi.color.copy(R.hemi.c); hemi.groundColor.copy(R.hemi.g); hemi.visible = R.hemi.vis;
  if (skyMesh.material !== R.sky.mat) { try { skyMesh.material.dispose(); } catch (e) { } skyMesh.material = R.sky.mat; } skyMesh.visible = R.sky.vis; skyMesh.renderOrder = R.sky.ro;
  scene.fog = null; scene.background = null; scene.environment = null; scene.overrideMaterial = null; scene.position.set(0, 0, 0); scene.updateMatrixWorld(true);
}
// 2. leaving a place
function swDispose(objs, keepTex) {
  const geos = new Set(), mats = new Set(), texs = new Set();
  for (const root of objs) root.traverse(o => {
    if (o.geometry) geos.add(o.geometry);
    if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => mats.add(m));
    if (o.isLight && o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; }
    if (o.isInstancedMesh && o.dispose) try { o.dispose(); } catch (e) { } });
  for (const m of mats) { for (const k in m) { const v = m[k]; if (v && v.isTexture) texs.add(v); }
    if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k] && m.uniforms[k].value; if (v && v.isTexture) texs.add(v); else if (Array.isArray(v)) v.forEach(x => x && x.isTexture && texs.add(x)); } }
  geos.forEach(g => { try { g.dispose(); } catch (e) { } }); mats.forEach(m => { try { m.dispose(); } catch (e) { } }); texs.forEach(t => { if (!keepTex.has(t)) try { t.dispose(); } catch (e) { } });
  return { geos: geos.size, mats: mats.size, texs: texs.size };
}
function swFreeTargets(v, depth, seen) {   // render targets kept in the old place's variables (mirrors, captures)
  if (!v || typeof v !== 'object' || seen.has(v) || depth > 2) return; seen.add(v);
  if (v.isWebGLRenderTarget || v.isWebGLCubeRenderTarget) { try { v.dispose(); } catch (e) { } return; }
  if (v.isObject3D || v.isTexture || v.isMaterial || v.isBufferGeometry || ArrayBuffer.isView(v)) return;
  if (Array.isArray(v)) { for (const x of v) swFreeTargets(x, depth + 1, seen); return; }
  if (Object.getPrototypeOf(v) === Object.prototype) for (const k in v) swFreeTargets(v[k], depth + 1, seen);
}
function swTeardown() {
  const S = SW.snap; if (!S) throw new Error('no engine snapshot');
  try { if (SND.ctx) sndStopAll(); } catch (e) { }
  const keep = new Set([sunLight, sunLight.target, hemi, skyMesh, XR.rig].filter(Boolean)), gone = scene.children.filter(o => !keep.has(o));
  const keepTex = new Set(); for (const k in SHU) { const v = SHU[k].value; if (v && v.isTexture) keepTex.add(v); }
  for (const o of gone) scene.remove(o);
  const freed = swDispose(gone, new Set());
  const old = SW.from && PLACE_VARS[SW.from] || [], seen = new Set();
  for (const n of old) { try { swFreeTargets(window[n], 0, seen); } catch (e) { } }
  for (const n of old) { try { window[n] = undefined; } catch (e) { } }
  if (envRT) { try { envRT.dispose(); } catch (e) { } envRT = null; }
  // the engine back to its state before any place ran
  const lets = {}; for (const n in S.lets) { const e = S.lets[n]; lets[n] = e.c ? swPut(e.c) : e.v; }
  __engSetLets(lets);
  for (const n in S.consts) swPut(S.consts[n]);
  for (const n in S.fns) if (window[n] !== S.fns[n]) window[n] = S.fns[n];
  for (const k of Object.keys(SHU)) { if (!(k in S.shu)) { delete SHU[k]; continue; } const v = S.shu[k], u = SHU[k]; if (v && v.clone && u.value && u.value.copy && !v.isTexture) u.value.copy(v); else u.value = v && v.clone && !v.isTexture ? v.clone() : v; }
  // the SND object back to empty, keeping the live context
  const spare = SND.ctx || SND.spare, live = SND.live, tick = SND.tick, on = SND.on;   // the context waits as a spare until sndInit
  for (const k of Object.keys(SND)) delete SND[k]; Object.assign(SND, { ctx: null, spare, live, tick, on: false, ready: false, waves: [], voices: [], next: {}, music: null });
  swRestoreRenderer(); RNG = mulberry32(20270125); SPOTS = [];
  return Object.assign(freed, { wasOn: on });
}
const swYield = () => new Promise(r => setTimeout(r, 0));     // window rAF may not run while the headset presents
// 3. arriving at a place. progress(label, fraction) reports to the loading card.
async function swLoadPlace(id, progress) {
  progress = progress || (() => { });
  const before = new Set(document.querySelectorAll('script[data-place]'));
  await new Promise((res, rej) => { const s = document.createElement('script'); s.src = PLACE_FILES[id]; s.dataset.place = id; s.onload = res; s.onerror = () => rej(new Error('could not load ' + id)); document.head.appendChild(s); });
  before.forEach(s => s.remove());
  if (!LOCS[id] || LOCS[id].stub) throw new Error('place file did not define ' + id);
  LOC = LOCS[id]; SW.from = id; try { localStorage.setItem('vr-place', id); history.replaceState(null, '', '#' + id); } catch (e) { }
  applyLoc();
  const stages = [...LOC.stages,
    ['Merging geometry', 4, () => { SPOTS = LOC.spots(); SUNSET_H = sunsetHour(ENV.doy); SB.build(scene, 'static'); if (LOC.afterMerge) LOC.afterMerge(); buildHalos(); }],
    ['Baking shade and light', 5, () => buildSiteMaps()],
    ['Mapping the paths', 6, () => { buildNav(); LOC.planImage(); }],
    ['Compiling shaders', 10, (sub) => { const p = poseOf(SPOTS[0]); if (!XR.on) { camera.position.copy(p.pos); camera.quaternion.copy(p.q); } envUpdate(0.016); updateEnvMap(true); return swCompile(sub).then(() => warmUp()); }]];
  const total = stages.reduce((a, s) => a + s[1], 0); let done = 0; SW.times = [];
  for (const [label, w, fn] of stages) { progress(label, done / total); await swYield(); const t0 = performance.now(); const r = fn(f => progress(label, (done + w * f) / total)); if (r && r.then) await r; SW.times.push([label, Math.round(performance.now() - t0)]); done += w; }
  progress('Ready', 1);
}
// Shaders compile in small batches (about six new materials at a time) with a yield between them, so the headset keeps
// getting frames of the loading card and its progress bar moves, instead of the page freezing for the whole compile.
async function swCompile(sub) {
  const objs = []; scene.traverseVisible(o => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) objs.push(o); });
  const seen = new Set(), batches = []; let cur = [], nm = 0;
  for (const o of objs) { cur.push(o); for (const m of [].concat(o.material)) if (m && !seen.has(m)) { seen.add(m); nm++; } if (nm >= 6) { batches.push(cur); cur = []; nm = 0; } }
  if (cur.length) batches.push(cur);
  for (const o of objs) o.visible = false;
  try { for (let i = 0; i < batches.length; i++) { for (const o of batches[i]) o.visible = true; renderer.compile(scene, camera); for (const o of batches[i]) o.visible = false; if (sub) sub((i + 1) / batches.length); await swYield(); } }
  finally { for (const o of objs) o.visible = true; }
}
// After loading: compile the shaders of things that start hidden (weather, decorations, other table settings), upload
// every texture, and draw the whole scene once off-screen with culling off so all geometry is on the GPU. Otherwise
// each of these happens the first time it comes into view, mid-frame, and in a headset a stalled frame shows as
// black edges when you turn your head.
function warmUp() {
  const hidden = []; scene.traverse(o => { if (!o.visible && o !== scene) { hidden.push(o); o.visible = true; } });
  try { renderer.compile(scene, camera); } catch (e) { console.warn('warm compile', e); } finally { hidden.forEach(o => o.visible = false); }
  const texs = new Set(); scene.traverse(o => { for (const m of (o.material ? [].concat(o.material) : [])) { for (const k in m) { const v = m[k]; if (v && v.isTexture && v.image && !v.isCubeTexture) texs.add(v); }
    if (m.uniforms) for (const k in m.uniforms) { const v = m.uniforms[k] && m.uniforms[k].value; if (v && v.isTexture && v.image && !v.isCubeTexture) texs.add(v); } } });
  for (const t of texs) { try { renderer.initTexture(t); } catch (e) { } }
  const fc = []; scene.traverse(o => { if (o.frustumCulled) { fc.push(o); o.frustumCulled = false; } });
  const rt = new THREE.WebGLRenderTarget(16, 16), prev = renderer.getRenderTarget();
  try { renderer.setRenderTarget(rt); renderer.render(scene, camera); } catch (e) { console.warn('warm render', e); } finally { renderer.setRenderTarget(prev); fc.forEach(o => o.frustumCulled = true); rt.dispose(); }
  return texs.size;
}
// the whole switch. In the headset: veil, loading card, swap, drop the viewer at the first seat.
async function placeSwap(id) {
  if (SW.busy || !LOCS[id] || !PLACE_FILES[id] || (LOC && LOC.id === id)) return false;
  SW.busy = true; const name = LOCS[id].name || id, inXR = XR.on;
  if (inXR) { XR.fade = 1; if (typeof xrLoadingShow === 'function') xrLoadingShow('Taking you to ' + name); for (let i = 0; i < 3; i++) await new Promise(r => setTimeout(r, 30)); }
  const prog = (label, f) => { if (inXR && typeof xrLoadingProgress === 'function') xrLoadingProgress(label, f); };
  let ok = true, wasOn = false;
  try {
    wasOn = swTeardown().wasOn; prog('Fetching ' + name, 0.02);
    await swLoadPlace(id, prog);
    try { LOC.start(); } catch (e) { console.warn('start', e); }
    if (MODE.cur !== 'walk' && inXR) setMode('walk');
    if (inXR) { xrBuildMarks(); XR.fovFloor = 0; XR.fov = 0.25; xrSetFov(XR.fov);
      const st = LOC.seats && LOC.seats()[0], sp = st && st.spot ? SPOTS.find(q => q.id === st.spot) : null;
      xrGoSpot(sp || SPOTS[0]); }
    if (wasOn || (inXR && sndWanted())) { try { if (sndInit()) { SND.on = true; SND.master.gain.setTargetAtTime(sndLevel(), SND.ctx.currentTime, 0.4); } } catch (e) { console.warn('sound', e); } }
    SW.switched = true;
  } catch (e) {
    ok = false; console.error(e); window.__qaError = 'swap: ' + (e && e.stack || e);
    if (inXR && typeof xrLoadingProgress === 'function') xrLoadingProgress('That place could not be loaded. Take the headset out of VR to reload.', 1);
    SW.busy = false; return false;
  }
  if (inXR && typeof xrLoadingHide === 'function') xrLoadingHide();
  XR.fade = 1; SW.busy = false; return ok;
}
