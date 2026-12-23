# Render the Lagoon Villa's soundscape offline (OfflineAudioContext with suspend/resume to run the place's update and tick
# every 0.1 s) for a few scenarios, and print loudness per second, peaks and errors.
import json, sys
from playwright.sync_api import sync_playwright
ROOT = '/home/claude/places'
JS = r"""async (sc) => {
  const sr = 22050, dur = sc.dur; const oc = new OfflineAudioContext(2, sr * dur, sr);
  SND.ctx = oc; SND.spare = null; SND.ready = false; SND.live = null; sndInit(); SND.on = true; SND.ready = true; SND.master.gain.value = sndLevel();
  camera.position.set(...sc.pos); camera.lookAt(...sc.look); camera.updateMatrixWorld(); __qa.view({pos: sc.pos, look: sc.look, hour: sc.hour}); QA_STATE.freeze = false; SCENV.QA = false; ENV.rate = 0.0055; FAS.pel = 9; FAS.nClap = 0; const T0 = SHU.uTime.value, E0 = ENV.time; if (typeof MV !== 'undefined' && MV.fans) MV.fansOn = true;
  if (typeof MVS !== 'undefined' && MVS.next) for (const k in MVS.next) MVS.next[k] = sc.force ? 0 : (sc.noev ? 1e9 : MVS.next[k]);
  const mute = () => { for (const k of sc.mute || []) { const v = MVS[k]; for (const q of (Array.isArray(v) ? v : [v])) { const g = q.g || (q.w && q.w.g); if (g) { g.gain.cancelScheduledValues(0); g.gain.value = 0; } if (q.hg) { q.hg.gain.cancelScheduledValues(0); q.hg.gain.value = 0; q.ag.gain.cancelScheduledValues(0); q.ag.gain.value = 0; } } } };
  const errs = []; let peakNodes = 0;
  for (let s = 0.1; s < dur - 0.05; s += 0.1) oc.suspend(Math.round(s * 1000) / 1000).then(() => { try { SHU.uTime.value = T0 + s; ENV.time = E0 + s; if (sc.clap) ENV.el = s < sc.clap ? 0.5 : 0.0; sndUpdate(0.1); sndTick(); if (sc.solo) { const keep = sc.solo; for (const k of ['bed','bedH','far','air','flag','fringe','city','boom','gap']) { FAS[k].g.cancelScheduledValues(0); FAS[k].g.value = 0; } SND.murmurBus.gain.cancelScheduledValues(0); SND.murmurBus.gain.value = 0; FAS.beach.gain.cancelScheduledValues(0); if (keep === 'radio') { FAS.bandG.cancelScheduledValues(0); FAS.bandG.value = 0; } else { FAS.radioG.cancelScheduledValues(0); FAS.radioG.value = 0; } } mute(); } catch (e) { errs.push(String(e).slice(0, 200)); } peakNodes = Math.max(peakNodes, SND.live ? SND.live.size : 0); oc.resume(); });
  const buf = await oc.startRendering(); const L = buf.getChannelData(0), R = buf.getChannelData(1); const rms = [], pk = []; let nan = 0;
  for (let s = 0; s < dur; s++) { let a = 0, p = 0; for (let i = s * sr; i < (s + 1) * sr; i++) { const v = (L[i] + R[i]) * 0.5; if (!isFinite(v)) { nan++; continue; } a += v * v; p = Math.max(p, Math.abs(L[i]), Math.abs(R[i])); } rms.push(Math.round(10 * Math.log10(a / sr + 1e-12)) ); pk.push(Math.round(20 * Math.log10(p + 1e-9))); }
  const dbg = { wind: SND.wind ? SND.wind.g.gain.value : null, amb: SND.amb.gain.value, master: SND.master.gain.value, cic: (SND.cic||[]).length, waves: (SND.waves||[]).length, voices: (SND.voices||[]).length, rain: SND.rainG ? SND.rainG.gain.value : null, murmur: SND.murmurBus ? SND.murmurBus.gain.value : null };
  return { rms, pk, nan, errs, peakNodes, dbg };
}"""
SC = {
 'chair_1750': {'pos': [0, 0.97, 0], 'look': [-11, 0, -58], 'hour': 17.84, 'dur': 40},
 'radio_only': {'pos': [0, 0.97, 0], 'look': [-11, 0, -58], 'hour': 18.5, 'dur': 20, 'solo': 'radio'},
 'band_only': {'pos': [0, 0.97, 0], 'look': [-11, 0, -58], 'hour': 17.84, 'dur': 20, 'solo': 'band'},
 'stall_1845': {'pos': [12.2, 1.47, 7.95], 'look': [5, 0, -40], 'hour': 18.4, 'dur': 20},
 'applause': {'pos': [0, 0.97, 0], 'look': [-11, 0, -58], 'hour': 18.585, 'dur': 24, 'clap': 3},
 'edge': {'pos': [-3.95, 0.6, -9.2], 'look': [-20, 0, -67], 'hour': 18.8, 'dur': 30},
 'night': {'pos': [0, 0.97, 0], 'look': [-11, 0, -58], 'hour': 21.0, 'dur': 30},
 'rock': {'pos': [-211, 12.5, 669], 'look': [-209, 6, 609], 'hour': 18.3, 'dur': 30},
}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_context(viewport={'width': 400, 'height': 300}).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + __import__('os').environ.get('PL','farme')); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    for name in (sys.argv[1].split(',') if len(sys.argv) > 1 else SC):
        r = pg.evaluate(JS, SC[name]); print(name, 'rms', r['rms'], 'pk', max(r['pk']), 'nan', r['nan'], 'nodes', r['peakNodes'], 'errs', r['errs'][:3], r.get('dbg'))
    print('page errors', errs[:5]); b.close()
