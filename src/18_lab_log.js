// ===================== 18 LAB LOG (v75): device numbers that reach Claude without Ollie copying anything =====================
// The live artifact declares a database (db). This module writes to it, and Claude reads it with db_list on the Places artifact:
//   perf/<id>   every Performance test report (R1), phone or headset, as soon as a run ends (text + device + place)
//   smooth/<id> a passive summary of each headset visit to a place: frame rate, late frames, worst frame, edge detail, draw calls,
//               the switches that cost GPU time (surface depth, sea reflections), the hour and turn-down. One doc per visit,
//               written after 20 s and then at most once a minute, so it costs nothing measurable.
// Silent no-op wherever there is no db: the offline app, the test harness, a viewer who isn't signed in.
// The first db call happens on the flat page after boot (never inside VR), so any consent prompt shows where it can be answered.
// State lives on window, not in an engine global: the in-headset place swap restores engine globals to their boot values.
const LAB_VER = 'r65a';   // the build that wrote a log entry (bump with each published version)
function labS() { return window.__labS || (window.__labS = { p: null, sid: Math.random().toString(36).slice(2, 8), n: 0, vis: null, last: 0 }); }
function labDev() { const u = navigator.userAgent || '', q = u.match(/Quest[ \w]*?(?=[;)])/), ob = u.match(/OculusBrowser\/([\d.]+)/);
  return (q ? q[0] : /Android/.test(u) ? ((u.match(/Android [\d.]+; ([^;)]+)/) || [])[1] || 'Android') : /iPhone|iPad/.test(u) ? 'iOS' : 'desktop') + (ob ? ' · Browser ' + ob[1] : ''); }
function labDb() {
  const L = labS(); if (L.p) return L.p;
  L.p = (async () => { try { if (window.__APP || !window.claude || typeof claude.use !== 'function') return null; return await claude.use('db'); } catch (e) { return null; } })();
  return L.p;
}
async function labSave(col, id, data) {
  if (typeof bakeInfo === 'function' && typeof PLACE_EXTRAS !== 'undefined' && LOC && PLACE_EXTRAS[LOC.id] && PLACE_EXTRAS[LOC.id].bake) data = Object.assign({ bake: bakeInfo() }, data);   // R6.5: which lighting the numbers are for
  try { const d = await labDb(); if (!d) return false; const doc = Object.assign({ at: new Date().toISOString(), device: labDev(), session: labS().sid }, data);
    await d.doc(col + '/' + id).set(JSON.parse(JSON.stringify(doc))); return true; } catch (e) { return false; }
}
function labPct(a, p) { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.max(0, Math.round(p * (b.length - 1))))]; }
function labVisitSave(V, why) {
  if (!V || V.fps.length < 20) return;
  const r1 = x => x == null ? null : Math.round(x * 10) / 10;
  labSave('smooth', labS().sid + '_' + V.k, { place: V.place, why, seconds: V.fps.length, hz: V.hz,
    fps: { p50: r1(labPct(V.fps, 0.5)), p10: r1(labPct(V.fps, 0.1)), min: r1(Math.min(...V.fps)) },
    latePct: { mean: r1(V.late.reduce((a, b) => a + b, 0) / V.late.length), p90: r1(labPct(V.late, 0.9)) },
    worstMs: r1(Math.max(...V.worst) * 1000), edge: r1(V.fov.reduce((a, b) => a + b, 0) / V.fov.length), calls: labPct(V.calls, 0.5), tris: labPct(V.tris, 0.5),
    pom: typeof pomOn === 'function' ? pomOn() : null, seaRefl: window.__seaRefl === undefined ? null : !!window.__seaRefl, depthBits: XR.depthBits || null,
    hours: [r1(V.h0), r1(ENV.hour)], td: typeof ENV.tdn === 'number' ? r1(ENV.tdn) : null, sound: !!(SND && SND.ctx && SND.master && SND.master.gain.value > 0),
    // v79: where the time goes. cpuMs = the main thread per frame (JavaScript and WebGL calls); gpuMs = the eyes' pass on the GPU
    // (only where the browser has timer queries); scale = the eyes' resolution (1 = the headset's own); hitches = frames over 100 ms
    // with what changed during them (new shader programs, textures, geometries; arriving/switching/a room capture running)
    ver: LAB_VER, cpuMs: V.cpu.length ? { p50: r1(labPct(V.cpu, 0.5)), p90: r1(labPct(V.cpu, 0.9)) } : null,
    gpuMs: V.gpu.length ? { p50: r1(labPct(V.gpu, 0.5)), p90: r1(labPct(V.gpu, 0.9)) } : null,
    scale: V.scale.length ? { p50: labPct(V.scale, 0.5), min: Math.min(...V.scale) } : null,
    hitches: { n: V.nh, worst: V.hit.slice().sort((a, b) => b.ms - a.ms).slice(0, 6) } });
}
function labInstall() {
  if (window.__lab) return; window.__lab = true;
  // passive headset numbers: xrStats(dt) folds frames into XR.st and closes a second when its accumulator wraps; take each finished second.
  // renderer.info then holds the previous frame's last render (the eyes' pass, both eyes).
  const oS = window.xrStats; if (typeof oS === 'function') window.xrStats = function (dt) { const a0 = XR.st ? XR.st.acc : 0, r = oS.apply(this, arguments);
    try { const L = labS(), I = renderer.info, np = I.programs ? I.programs.length : 0, nt = I.memory.textures, ng = I.memory.geometries;
      // every frame: a frame over 100 ms is a hitch; note what changed while it ran
      if (dt > 0.1 && L.vis && L.np !== undefined) { const V0 = L.vis; V0.nh++; if (V0.hit.length < 40) V0.hit.push({ s: V0.fps.length, ms: Math.round(dt * 1000), cpu: Math.round((XR.cpu || 0) * 1000),
        prog: np - L.np, tex: nt - L.nt, geo: ng - L.ng, what: XR.settle ? 'arriving' : (typeof SW !== 'undefined' && SW.busy) ? 'switching' : (typeof SCENV !== 'undefined' && SCENV.job) ? 'capture' : '' }); }
      L.np = np; L.nt = nt; L.ng = ng;
      const st = XR.st; if (!st || !st.ready || !(st.acc < a0)) return r;
      const id = LOC && LOC.id; if (!id || XR.loading) return r;
      let V = L.vis; if (!V || V.place !== id) { if (V) labVisitSave(V, 'left'); V = L.vis = { place: id, k: id + '_' + (++L.n), fps: [], late: [], worst: [], fov: [], calls: [], tris: [], cpu: [], gpu: [], scale: [], hit: [], nh: 0, h0: ENV.hour, hz: (XR.session && XR.session.frameRate) || null }; }
      V.fps.push(st.fps); V.late.push(st.latePct); V.worst.push(st.worst || 0); V.fov.push(XR.fov || 0); V.calls.push(renderer.info.render.calls); V.tris.push(renderer.info.render.triangles);
      V.cpu.push((XR.cpuS || 0) * 1000); V.scale.push(XR.scale || 1);
      if (typeof EYES !== 'undefined' && EYES.gpu.length) { V.gpu.push(labPct(EYES.gpu, 0.5)); EYES.gpu.length = 0; }
      const now = performance.now(); if (V.fps.length === 20 || (V.fps.length > 20 && now - L.last > 60000)) { L.last = now; labVisitSave(V, 'running'); }
    } catch (e) { } return r; };
  const oE = window.xrEnd; if (typeof oE === 'function') window.xrEnd = function () { try { const L = labS(); labVisitSave(L.vis, 'exit'); L.vis = null; } catch (e) { } return oE.apply(this, arguments); };
  // ask for the db once the flat page is up (any prompt appears here, not in the headset)
  setTimeout(() => { if (!(typeof XR !== 'undefined' && XR.on)) labDb(); }, 4000);
}
