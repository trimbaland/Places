// ---------- headset cost map (v81) ----------
// Settings → Performance test, inside the headset. The R1 test needed a still head (it stopped as soon as the view moved,
// so it never finished in the Quest). This one alternates each part of the scene off and on in short blocks (0.8 s
// each, five pairs) while you look round normally: head movement averages out because every "off" block has an "on"
// block beside it. It measures the frame interval (what you feel) and the main thread's time, so the difference per
// part is what that part costs. 'res' compares the eyes' full resolution with 0.74 (2 s blocks): a big saving means the
// place is limited by pixels (shaders, overdraw), a small one by geometry. Foveation and the resolution controller are
// frozen during the run; nothing compiles (only .visible changes on meshes, never lights). Result → db 'perf', kind 'cost'.
let XC = null;
function xcList(pred) {
  const out = [], cam = camera.position;
  scene.traverse(o => { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.visible || o === skyMesh || (XR.rig && xcIn(o, XR.rig))) return;
    if (pred(o, cam)) out.push(o); });
  return out;
}
function xcIn(o, root) { for (let p = o; p; p = p.parent) if (p === root) return true; return false; }
function xcMats(o) { return Array.isArray(o.material) ? o.material : [o.material]; }
function xcFar(o, cam) {
  const g = o.geometry; if (!g) return false; if (!g.boundingSphere) try { g.computeBoundingSphere(); } catch (e) { return false; }
  const bs = g.boundingSphere; if (!bs) return false; const c = bs.center.clone().applyMatrix4(o.matrixWorld);
  const r = bs.radius * o.matrixWorld.getMaxScaleOnAxis(); return c.distanceTo(cam) - r > 60;
}
function xcBuckets() {
  const B = [];
  const vis = (id, label, objs) => { if (objs.length) B.push({ id, label, n: objs.length, off() { objs.forEach(o => o.visible = false); }, on() { objs.forEach(o => o.visible = true); } }); };
  B.push({ id: 'res', label: 'Resolution 0.74', n: 0, block: 2.0, pairs: 3, off() { xrResSet(XR_RES.indexOf(0.74), true); }, on() { xrResSet(XC.res0, true); } });
  B.push({ id: 'sky', label: 'Sky', n: 1, off() { skyMesh.visible = false; }, on() { skyMesh.visible = true; } });
  B.push({ id: 'shlook', label: 'Shadow look-ups (in every lit pixel)', n: 1, off() { XC.shOff = true; }, on() { XC.shOff = false; } });
  const sm = renderer.shadowMap; B.push({ id: 'shadow', label: 'Shadow pass', n: 1, off() { sm._r = sm._r || sm.render; sm.render = () => {}; }, on() { if (sm._r) sm.render = sm._r; sm.needsUpdate = true; } });
  vis('blend', 'See-through (water, glass, glow, particles)', xcList(o => xcMats(o).some(m => m && (m.transparent || m.blending === THREE.AdditiveBlending))));
  vis('cut', 'Cut-outs (leaves, cards)', xcList(o => xcMats(o).some(m => m && !m.transparent && (m.alphaTest > 0 || m.alphaToCoverage))));
  vis('inst', 'Instanced (cities, trees, crowds)', xcList(o => o.isInstancedMesh || (o.geometry && o.geometry.isInstancedBufferGeometry)));
  vis('far', 'Everything beyond 60 m', xcList(xcFar));
  vis('custom', 'Custom shaders (sea, terrain, sky-like)', xcList(o => xcMats(o).some(m => m && m.isShaderMaterial)));
  vis('near', 'Everything within 60 m', xcList((o, c) => !xcFar(o, c)));
  // v82: the materials that fill most of the view, one by one (rough screen share from each mesh's bounding sphere), so
  // the map names what's costly, not just "near"
  const cam = camera.position, fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), A = new Map();
  scene.traverse(o => { if (!o.isMesh || !o.visible || o === skyMesh || (XR.rig && xcIn(o, XR.rig)) || !o.geometry) return; const g = o.geometry;
    if (!g.boundingSphere) try { g.computeBoundingSphere(); } catch (e) { return; } if (!g.boundingSphere) return;
    const c = g.boundingSphere.center.clone().applyMatrix4(o.matrixWorld), r = g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis(), d = c.clone().sub(cam), L = d.length();
    if (L > r && d.dot(fwd) < -r) return; const a = L <= r ? 1 : Math.min(1, (r * r) / (L * L) * 2.2);
    for (const m of xcMats(o)) { if (!m) continue; let ck = ''; try { ck = m.customProgramCacheKey ? String(m.customProgramCacheKey()) : ''; } catch (e) { } const k = (ck.startsWith('bp') ? ck.slice(2, 40) : '') || m.name || o.name || (m.type + ':' + m.uuid.slice(0, 4)); const e = A.get(k) || { a: 0, objs: new Set(), t: m.type }; e.a += a; e.objs.add(o); A.set(k, e); } });
  [...A.entries()].sort((x, y) => y[1].a - x[1].a).slice(0, 8).forEach(([k, e]) => { const objs = [...e.objs];
    B.push({ id: 'm:' + k, label: 'Material ' + String(k).slice(0, 40) + ' (' + e.t.replace('Material', '') + ')', n: objs.length, pairs: 4, off() { objs.forEach(o => o.visible = false); }, on() { objs.forEach(o => o.visible = true); } }); });
  return B;
}
function xrCostStart() {
  if (XC || !XR.on || XR.loading || !LOC) return false;
  XC = { place: LOC.id, t: 0, i: -1, pair: 0, phase: 'on', since: 0, B: xcBuckets(), rows: [], res0: XR.resI === undefined ? 1 : XR.resI, fov: XR.fov || 0, base: [], text: '' };
  window.__xrCost = XC; if (typeof labSave === 'function') labSave('perf', labS().sid + '_' + LOC.id + '_coststart_' + Date.now().toString(36), { kind: 'coststart', place: LOC.id, xr: true, parts: XC.B.map(b => b.id + ':' + b.n) });
  ENV._xcRate = ENV.rate; ENV.rate = 0; if (typeof XUI !== 'undefined') XUI.dirty = true; return true;
}
function xrCostStop(why) {
  const C = XC; if (!C) return; const b = C.B[C.i]; if (b) try { b.on(); } catch (e) { }
  XC = null; window.__xrCost = null; ENV.rate = ENV._xcRate === undefined ? ENV.rate : ENV._xcRate;
  const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null, f = x => x == null ? '-' : x.toFixed(1);
  const base = avg(C.base.map(x => x[0])), rows = C.rows.map(r => { const on = avg(r.on.map(x => x[0])), off = avg(r.off.map(x => x[0]));
    return { id: r.id, label: r.label, n: r.n, frames: r.on.length + r.off.length, onMs: on, offMs: off, saveMs: on != null && off != null ? on - off : null,
      cpuOn: avg(r.on.map(x => x[1])), cpuOff: avg(r.off.map(x => x[1])) }; });
  const lines = ['Cost map · ' + C.place + ' · ' + (why || 'complete'), 'frame ' + f(base) + ' ms (budget ' + (1000 / ((XR.session && XR.session.frameRate) || 72)).toFixed(1) + ') · scale ' + XR_RES[C.res0] + ' · edges ' + C.fov,
    'part | objects | on / off ms | saves'];
  rows.slice().sort((a, b) => (b.saveMs || 0) - (a.saveMs || 0)).forEach(r => lines.push(r.label + ' | ' + r.n + ' | ' + f(r.onMs) + ' / ' + f(r.offMs) + ' | ' + f(r.saveMs)));
  lines.push('Saved for Claude.'); C.text = lines.join('\n');
  if (window.__rdPerf) { window.__rdPerf.report = C.text; }
  if (typeof labSave === 'function') labSave('perf', labS().sid + '_' + C.place + '_cost_' + Date.now().toString(36),
    { kind: 'cost', place: C.place, xr: true, reason: why || 'complete', frameMs: base, scale: XR_RES[C.res0], fov: C.fov, tris: renderer.info.render.triangles, rows, report: C.text, ver: typeof LAB_VER !== 'undefined' ? LAB_VER : '' });
  if (typeof XUI !== 'undefined') XUI.dirty = true;
}
// called from the headset loop each frame with the raw frame interval (s)
function xrCostTick(raw) {
  const C = XC; if (!C) return;
  if (!XR.on || XR.loading || !LOC || LOC.id !== C.place) { xrCostStop('stopped: session or place changed'); return; }
  C.t += raw; const ms = raw * 1000, cpu = (XR.cpu || 0) * 1000, settle = 0.25;
  if (C.i < 0) { if (C.t > 1.5 && ms < 400) C.base.push([ms, cpu]); if (C.t > 4) { C.i = 0; C.pair = 0; C.phase = 'off'; C.since = C.t; C.B[0].off(); C.rows.push({ id: C.B[0].id, label: C.B[0].label, n: C.B[0].n, on: [], off: [] }); XUI.dirty = true; } return; }
  const b = C.B[C.i], blk = b.block || 0.8, pairs = b.pairs || 5, row = C.rows[C.rows.length - 1];
  if (C.t - C.since > settle * (b.block ? 2 : 1) && ms < 400) row[C.phase].push([ms, cpu]);
  if (C.t - C.since < blk) return;
  if (C.phase === 'off') { b.on(); C.phase = 'on'; C.since = C.t; return; }
  C.pair++; C.since = C.t;
  if (C.pair < pairs) { b.off(); C.phase = 'off'; return; }
  C.i++; if (C.i >= C.B.length) { xrCostStop(); return; }
  const nb = C.B[C.i]; C.pair = 0; C.phase = 'off'; nb.off(); C.rows.push({ id: nb.id, label: nb.label, n: nb.n, on: [], off: [] }); XUI.dirty = true;
}
function xrCostLines() {
  const C = XC; if (!C) return null; const b = C.B[C.i], tot = C.B.reduce((s, x) => s + 2 * (x.block || 0.8) * (x.pairs || 5), 4);
  const done = 4 + C.B.slice(0, Math.max(0, C.i)).reduce((s, x) => s + 2 * (x.block || 0.8) * (x.pairs || 5), 0);
  return ['Measuring what each part of this place costs', C.i < 0 ? 'Getting a baseline…' : 'Now: ' + b.label + ' (it will blink off and on)',
    Math.round(100 * Math.min(1, done / tot)) + ' % · about ' + Math.round(tot) + ' s in all', 'Look round normally; you can hide the panel.', 'Stay in this place until it says done.'];
}
