# A headset session without a headset: after loading, pretend XR is on and run the place frame by frame from the
# afternoon through sunset into the night (lights coming on, room captures, mirror, weather), and report every shader
# that had to compile mid-session (each one is a stall in the headset) and the slowest frames' JS time.
# usage: python3 tools/xrsession.py place1,place2   (HTML=... for another build; FRAMES=240; BEATS=1: go through the place's unfolding story instead, each moment played fast)
import os, sys, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
places = sys.argv[1].split(','); FR = int(os.environ.get('FRAMES', 240))
JS = r"""
(o) => {
  const progs = () => (renderer.info.programs || []).map(p => p.name + '#' + p.id);
  const sp = SPOTS[0]; __qa.view({ spot: sp.id, hour: Math.max(12, SUNSET_H - 2.2) });
  QA_STATE.freeze = false; QA_STATE.paused = true; SCENV.QA = false;      // real cadences, as in the app
  for (let i = 0; i < 3; i++) step(0.016);
  const before = new Set(progs()), t0 = performance.now(), times = [], events = [], slow = [], capF = [], mirF = []; o.mirF = true;
  // time the parts of a frame: wrap the engine's global functions that step() calls by name
  const T = {}, wrap = n => { const f = window[n]; if (typeof f !== 'function') return; window[n] = function () { const a = performance.now(); try { return f.apply(this, arguments); } finally { T[n] = (T[n] || 0) + performance.now() - a; } }; };
  ['envUpdate', 'updateEnvMap', 'physSkyUpdate', 'renderFrame', 'sceneEnvStep', 'lifeUpdate', 'sndUpdate', 'shadowFollow', 'xrUpdate', 'modeUpdate'].forEach(wrap);
  if (LOC.update) { const u = LOC.update; LOC.update = dt => { const a = performance.now(); try { return u(dt); } finally { T.locUpdate = (T.locUpdate || 0) + performance.now() - a; } }; }
  XR.on = true; renderer.shadowMap.autoUpdate = false; XR.fc = 0;
  const h0 = ENV.hour, span = (SUNSET_H + 2.5) - h0; ENV.rate = 0;
  for (let f = 0; f < o.n; f++) {
    if (o.beats && UNF.beats.length) { const k = Math.floor(f / o.n * UNF.beats.length), b = UNF.beats[k]; ENV.hour = b.at; if (b.on && !o['s' + k]) { o['s' + k] = 1; events.push(b.id + ' on@' + f); } if (b.on) b.u += b.dur * UNF.beats.length / o.n * 0.8; if (!b.on && b.done) events.push(b.id + ' over@' + f); } else
    ENV.hour = h0 + span * f / o.n;                                   // the afternoon to the night in o.n frames
    if (f === Math.floor(o.n * 0.45)) { setWeather('partly'); events.push('partly@' + f); }
    if (f === Math.floor(o.n * 0.7)) { setWeather('clear'); events.push('clear@' + f); }
    XR.fc++; if (XR.fc % 2 === 0) renderer.shadowMap.needsUpdate = true;
    // the session runs much faster than real time here: let a room capture and the mirror come due every 30 frames
    if (f % 30 === 5) { SCENV.last = -1e9; SCENV.key = ''; if (typeof DR !== 'undefined' && DR && DR.mir) DR.mir.t = -1e9; }
    for (const k in T) T[k] = 0; const tx0 = renderer.info.memory.textures, gx0 = renderer.info.memory.geometries;
    const a = performance.now(); const p0 = renderer.info.programs.length; step(1 / 72); const js = performance.now() - a; renderer.getContext().finish();
    const dtm = performance.now() - a; times.push(dtm);
    if (dtm > 1000 && !o.diag.length) {   // what made it slow: draw the frame again with and without the shadow pass, then without each caster
      const gl2 = renderer.getContext(), rr = sh => { renderer.shadowMap.needsUpdate = sh; const a2 = performance.now(); renderer.render(scene, camera); gl2.finish(); return Math.round(performance.now() - a2); };
      const d = { f, noShadow: rr(false), shadow: rr(true), shadow2: rr(true), sunEl: +ENV.el.toFixed(1), light: sunLight.position.clone().sub(sunLight.target.position).normalize().toArray().map(v => +v.toFixed(2)) };
      const cs = []; scene.traverseVisible(x => { if ((x.isMesh || x.isPoints || x.isLine) && x.castShadow) cs.push(x); });
      d.casters = cs.length; d.worst = cs.map(x => { x.visible = false; const t = rr(true); x.visible = true; return [x.name || (x.material && x.material.name) || x.type, t]; }).sort((p, q) => p[1] - q[1]).slice(0, 5);
      o.diag.push(d); }
    if (dtm > 400) slow.push({ f, ms: Math.round(dtm), js: Math.round(js), at: fmtTime(ENV.hour), newTex: renderer.info.memory.textures - tx0, newGeo: renderer.info.memory.geometries - gx0, parts: Object.fromEntries(Object.entries(T).filter(([k, v]) => v > 20).map(([k, v]) => [k, Math.round(v)])) }); if (renderer.info.programs.length !== p0) events.push('compile@' + f + ' (' + (renderer.info.programs.length - p0) + ', ' + Math.round(dtm) + ' ms, ' + fmtTime(ENV.hour) + ')');
    if (T.sceneEnvStep !== undefined && T.sceneEnvStep > 0) capF.push(Math.round(dtm));
    if (o.mirF && typeof DR !== 'undefined' && DR && DR.mir && DR.mir.face >= 0) mirF.push(Math.round(dtm));
  }
  XR.on = false; renderer.shadowMap.autoUpdate = true;
  const fresh = progs().filter(p => !before.has(p)); const s = times.slice().sort((a, b) => b - a);
  return { place: LOC.id, frames: o.n, newPrograms: fresh.length, which: fresh.slice(0, 12), slowest: s.slice(0, 5).map(x => Math.round(x)), median: Math.round(s[s.length >> 1]), events: events.slice(0, 30), captureFrames: capF.length + ' frames, slowest ' + Math.max(0, ...capF) + ' ms', mirrorFrames: mirF.length + ' frames, slowest ' + Math.max(0, ...mirF) + ' ms', slow: slow.slice(0, 6), diag: o.diag, secs: Math.round((performance.now() - t0) / 1000) };
}
"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for place in places:
        errs = []
        pg = b.new_context(viewport={'width': 480, 'height': 480}).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
        pg.goto('file://' + os.environ.get('HTML', ROOT + '/dist/bar-da-praia.html') + '?qa' + os.environ.get('QS', '') + '#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
        e = pg.evaluate('window.__qaError || null')
        if e: print(place, 'BOOT ERROR', e[:300], flush=True); pg.close(); continue
        print(json.dumps(pg.evaluate(JS, {'n': FR, 'diag': [], 'beats': bool(os.environ.get('BEATS'))})), flush=True)
        if errs: print(' errors', errs[:4], flush=True)
        pg.close()
    b.close()
