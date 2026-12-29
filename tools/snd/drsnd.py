# The country house's sound, rendered offline: python3 tools/snd/drsnd.py [scenes] (dBFS over the last part; WAV=folder writes clips to listen to)
import os, sys, json, wave, array, base64
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SC = {'base': ['dr-chair', ''], 'gramo': ['dr-chair', 'DR.music = true;'], 'piano': ['dr-chair', 'drPianoStart();'], 'pianoseat': ['dr-piano', 'drPianoStart();'], 'carols': ['dr-chair', 'DX.carol.on = true; DX.carol.t = 20; DX.sing = 0;'], 'carolwin': ['dr-window', 'DX.carol.on = true; DX.carol.t = 20; DX.sing = 0;'], 'dog': ['dr-fire', 'DX.bph = 0.01;']}
JS = r"""async ([spot, pre, dur]) => { const sr = 24000, oc = new OfflineAudioContext(2, sr * dur, sr);
  __qa.view({ spot, hour: 16.3, weather: 'snow' }); DR.music = false; DX.play = null; DX.carol.on = false; DX.bph = 0.5; DX.chq = null; DX.keyT = []; DRS.mus = null;
  SND.ctx = oc; SND.spare = null; SND.ready = false; SND.live = null; SND.voices.length = 0; SND.waves.length = 0; sndInit(); SND.on = true; SND.ready = true; SND.master.gain.value = sndLevel(); (0, eval)(pre); const errs = [];
  for (let s = 0.1; s < dur - 0.05; s += 0.1) oc.suspend(Math.round(s * 1000) / 1000).then(() => { try { sndUpdate(0.1); sndTick(); } catch (e) { errs.push(String(e).slice(0, 200)); } oc.resume(); });
  const b = await oc.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1); let a = 0, p = 0, n = 0, low = 0, y = 0; for (let i = 3 * sr; i < L.length; i++) { const m = (L[i] + R[i]) / 2; y += (m - y) * 0.031; low += y * y; a += m * m; p = Math.max(p, Math.abs(L[i]), Math.abs(R[i])); n++; }
  const db = v => Math.round(200 * Math.log10(v + 1e-9)) / 10, I = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { I[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32000; I[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32000; } let q = ''; const u = new Uint8Array(I.buffer); for (let i = 0; i < u.length; i += 8192) q += String.fromCharCode(...u.subarray(i, i + 8192));
  return [{ rms: db(Math.sqrt(a / n)), peak: db(p), under120: Math.round(100 * low / a) + '%', errs: [...new Set(errs)].slice(0, 3) }, btoa(q)]; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_context(viewport={'width': 200, 'height': 150}).new_page(); pg.on('pageerror', lambda e: print('page error', str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#country'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    for k in (sys.argv[1].split(',') if len(sys.argv) > 1 else SC):
        r, w = pg.evaluate(JS, SC[k] + [int(os.environ.get('DUR', 24))]); print(k, json.dumps(r), flush=True)
        if os.environ.get('WAV'):
            f = wave.open(os.environ['WAV'] + '/' + k + '.wav', 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(24000); f.writeframes(base64.b64decode(w)); f.close()
    b.close()
