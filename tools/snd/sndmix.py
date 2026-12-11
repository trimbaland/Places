# Render the Lagoon Villa's soundscape offline (OfflineAudioContext with suspend/resume to run the place's update and tick
# every 0.1 s) for a few scenarios, and print loudness per second, peaks and errors.
import json, sys
from playwright.sync_api import sync_playwright
ROOT = '/home/claude/places'
JS = r"""async (sc) => {
  const sr = 22050, dur = sc.dur; const oc = new OfflineAudioContext(2, sr * dur, sr);
  SND.ctx = oc; SND.spare = null; SND.ready = false; SND.live = null; sndInit(); SND.on = true; SND.ready = true; SND.master.gain.value = sndLevel();
  camera.position.set(...sc.pos); camera.lookAt(...sc.look); camera.updateMatrixWorld(); ENV.el = sc.el; ENV.hour = sc.hour; if (typeof MV !== 'undefined' && MV.fans) MV.fansOn = true;
  if (typeof MVS !== 'undefined' && MVS.next) for (const k in MVS.next) MVS.next[k] = sc.force ? 0 : (sc.noev ? 1e9 : MVS.next[k]);
  const mute = () => { for (const k of sc.mute || []) { const v = MVS[k]; for (const q of (Array.isArray(v) ? v : [v])) { const g = q.g || (q.w && q.w.g); if (g) { g.gain.cancelScheduledValues(0); g.gain.value = 0; } if (q.hg) { q.hg.gain.cancelScheduledValues(0); q.hg.gain.value = 0; q.ag.gain.cancelScheduledValues(0); q.ag.gain.value = 0; } } } };
  const errs = []; let peakNodes = 0;
  for (let s = 0.1; s < dur - 0.05; s += 0.1) oc.suspend(Math.round(s * 1000) / 1000).then(() => { try { sndUpdate(0.1); sndTick(); mute(); } catch (e) { errs.push(String(e).slice(0, 200)); } peakNodes = Math.max(peakNodes, SND.live ? SND.live.size : 0); oc.resume(); });
  const buf = await oc.startRendering(); const L = buf.getChannelData(0), R = buf.getChannelData(1); const rms = [], pk = []; let nan = 0;
  for (let s = 0; s < dur; s++) { let a = 0, p = 0; for (let i = s * sr; i < (s + 1) * sr; i++) { const v = (L[i] + R[i]) * 0.5; if (!isFinite(v)) { nan++; continue; } a += v * v; p = Math.max(p, Math.abs(L[i]), Math.abs(R[i])); } rms.push(Math.round(10 * Math.log10(a / sr + 1e-12)) ); pk.push(Math.round(20 * Math.log10(p + 1e-9))); }
  const dbg = { wind: SND.wind ? SND.wind.g.gain.value : null, amb: SND.amb.gain.value, master: SND.master.gain.value, cic: (SND.cic||[]).length, waves: (SND.waves||[]).length, voices: (SND.voices||[]).length, rain: SND.rainG ? SND.rainG.gain.value : null, murmur: SND.murmurBus ? SND.murmurBus.gain.value : null };
  return { rms, pk, nan, errs, peakNodes, dbg };
}"""
SC = {
 'g_santorini': {'pos': [-2.75, 1.29, -4.0], 'look': [-2.75, 1.2, -60], 'el': 8, 'hour': 19, 'dur': 12},
 'g_capri': {'pos': [0, 1.3, -3], 'look': [0, 1.2, -60], 'el': 8, 'hour': 19, 'dur': 12},
 'g_venice': {'pos': [0, 1.28, -1.3], 'look': [0, 1.2, -60], 'el': 8, 'hour': 18, 'dur': 12},
 'w_none': {'pos': [-7.3, 1.22, -4.8], 'look': [-7.3, 1.0, -60], 'el': 10, 'hour': 16.5, 'dur': 8, 'noev': True, 'mute': ['wash','wash2','over','overL','reefL','reefR','setL','setR','setH','air','th','thS','palm','palm2','fans','swash','plane','dhoni','speed','spray','dWash','sWash']},
 'w_all': {'pos': [-7.3, 1.22, -4.8], 'look': [-7.3, 1.0, -60], 'el': 10, 'hour': 16.5, 'dur': 12, 'noev': True},
 'w_water': {'pos': [-7.3, 1.22, -4.8], 'look': [-7.3, 1.0, -60], 'el': 10, 'hour': 16.5, 'dur': 12, 'noev': True, 'mute': ['reefL','reefR','setL','setR','setH','air','th','thS','palm','palm2','fans','swash']},
 'w_reef': {'pos': [-7.3, 1.22, -4.8], 'look': [-7.3, 1.0, -60], 'el': 10, 'hour': 16.5, 'dur': 12, 'noev': True, 'mute': ['wash','wash2','over','overL','air','th','thS','palm','palm2','fans','swash']},
 'w_wind': {'pos': [-7.3, 1.22, -4.8], 'look': [-7.3, 1.0, -60], 'el': 10, 'hour': 16.5, 'dur': 12, 'noev': True, 'mute': ['wash','wash2','over','overL','reefL','reefR','setL','setR','setH','fans','swash']},
 'w_events': {'pos': [-7.3, 1.22, -4.8], 'look': [-7.3, 1.0, -60], 'el': 10, 'hour': 16.5, 'dur': 12, 'force': True, 'mute': ['wash','wash2','over','overL','reefL','reefR','setL','setR','setH','air','th','thS','palm','palm2','fans','swash']},
 'st_table': {'pos': [-2.75, 1.29, -4.0], 'look': [-2.75, 1.2, -60], 'el': 10, 'hour': 19, 'dur': 12},
 'day_sala': {'pos': [-7.3, 1.22, -4.8], 'look': [-7.3, 1.0, -60], 'el': 10, 'hour': 16.5, 'dur': 30, 'force': True},
 'dusk_living': {'pos': [1.3, 1.6, 6.0], 'look': [0.5, 1.5, 0], 'el': 0, 'hour': 18.3, 'dur': 30, 'force': True},
 'night_deck': {'pos': [3.0, 1.6, -5.5], 'look': [3, 1.2, -60], 'el': -12, 'hour': 19.8, 'dur': 30, 'force': True},
 'night_bath': {'pos': [2.5, 1.0, 10.3], 'look': [4.6, 1.2, 10.3], 'el': -12, 'hour': 20, 'dur': 20, 'force': True},
 'day_steps_calm': {'pos': [-3.4, -0.5, -10.0], 'look': [-3.4, -0.5, -60], 'el': 25, 'hour': 13, 'dur': 30, 'force': False},
}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_context(viewport={'width': 400, 'height': 300}).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + __import__('os').environ.get('PL','maldives')); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    for name in (sys.argv[1].split(',') if len(sys.argv) > 1 else SC):
        r = pg.evaluate(JS, SC[name]); print(name, 'rms', r['rms'], 'pk', max(r['pk']), 'nan', r['nan'], 'nodes', r['peakNodes'], 'errs', r['errs'][:3], r.get('dbg'))
    print('page errors', errs[:5]); b.close()
