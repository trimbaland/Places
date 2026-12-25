# Render Old Town Square's soundscape offline (OfflineAudioContext, the place's own update and tick run every 0.1 s) for a few
# moments of the evening; prints loudness per second, peaks and errors, and writes a WAV of each to /tmp/ot_<name>.wav.
# usage: python3 tools/snd/otsnd.py [name,name]
import json, sys, base64, os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
JS = r"""async (sc) => {
  const sr = 32000, dur = sc.dur, oc = new OfflineAudioContext(2, sr * dur, sr);
  __qa.view({ pos: sc.pos, look: sc.look, hour: sc.hour, weather: sc.weather || 'clear' });
  SND.ctx = oc; SND.spare = null; SND.ready = false; SND.live = null; sndInit(); SND.on = true; SND.ready = true; SND.master.gain.value = sndLevel();
  QA_STATE.freeze = false; SCENV.QA = false; ENV.rate = sc.rate || 0; OT.lastH = ENV.hour; OT.mass = sc.mass || 0; OT.procT = OT.showT = undefined; QA_STATE.noRender = true;
  const T0 = SHU.uTime.value, E0 = ENV.time, errs = []; let nodes = 0;
  for (let s = 0.1; s < dur - 0.05; s += 0.1) oc.suspend(Math.round(s * 1000) / 1000).then(() => { try { SHU.uTime.value = T0 + s; ENV.time = E0 + s; if (sc.rate) ENV.hour += sc.rate * 0.1; otUpdate(0.1); sndUpdate(0.1); sndTick(); for (const [t, a] of sc.acts || []) if (Math.abs(s - t) < 0.04) { if (typeof a === 'string' && a.startsWith('js:')) (0, eval)(a.slice(3)); else otAction(a); } } catch (e) { errs.push(String(e.stack || e).slice(0, 300)); } nodes = Math.max(nodes, SND.live ? SND.live.size : 0); oc.resume(); });
  const buf = await oc.startRendering(), L = buf.getChannelData(0), R = buf.getChannelData(1), rms = [], pk = []; let nan = 0; QA_STATE.noRender = false;
  for (let s = 0; s < dur; s++) { let a = 0, p = 0; for (let i = s * sr; i < (s + 1) * sr; i++) { const v = (L[i] + R[i]) * 0.5; if (!isFinite(v)) { nan++; continue; } a += v * v; p = Math.max(p, Math.abs(L[i]), Math.abs(R[i])); } rms.push(Math.round(10 * Math.log10(a / sr + 1e-12))); pk.push(Math.round(20 * Math.log10(p + 1e-9))); }
  const o = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { o[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767; o[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; } const u = new Uint8Array(o.buffer); let st = ''; for (let i = 0; i < u.length; i += 32768) st += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  return { rms, pk, nan, errs: [...new Set(errs)], nodes, wav: btoa(st), sr };
}"""
T = {'pos': [0, 1.2, 0], 'look': [0, 2, -100]}
SC = {
 'table': {**T, 'hour': 17.6, 'dur': 40, 'acts': [[6, 'otStir'], [14, 'otBoats']]},
 'mass': {**T, 'hour': 16.8, 'dur': 45, 'mass': 1},
 'tree': {**T, 'hour': 17.6, 'dur': 64, 'acts': [[1, 'otShow']]},
 'hour': {**T, 'hour': 18.9985, 'dur': 40, 'rate': 0.002},
 'clock': {'pos': [54, 1.6, 3.2], 'look': [42.2, 7.7, 5], 'hour': 18.2, 'dur': 50, 'acts': [[1, 'otApostles']]},
 'gallery': {'pos': [36.4, 41.7, 0], 'look': [-3, 44, -115], 'hour': 17.65, 'dur': 25},
 'stall': {'pos': [10.6, 1.6, -1.35], 'look': [10.75, 1.3, 0.6], 'hour': 17.6, 'dur': 16, 'acts': [[4, 'otLadle'], [10, 'otEat']]},
 'fiddle': {**T, 'hour': 18.2, 'dur': 24, 'acts': [[1, 'js:otFiddle(OTS.c.currentTime+0.2)'], [18, 'js:otTalk(OTS.c.currentTime+0.1,[5,-24])']]},
}
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
        pg = b.new_context(viewport={'width': 400, 'height': 300}).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
        pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#prague'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
        import wave
        for name in (sys.argv[1].split(',') if len(sys.argv) > 1 else SC):
            r = pg.evaluate(JS, SC[name]); print(name, 'rms', r['rms'], '\n   pk', r['pk'], 'nan', r['nan'], 'nodes', r['nodes'], 'errs', r['errs'][:3], flush=True)
            w = wave.open(f'/tmp/ot_{name}.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(r['sr']); w.writeframes(base64.b64decode(r['wav'])); w.close()
        print('page errors', errs[:5]); b.close()
