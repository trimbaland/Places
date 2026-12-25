# Versailles, rendered offline: the place's own update and tick run every 0.1 s inside an OfflineAudioContext. Prints loudness per second
# (dBFS), the peak, errors, and how much of the energy sits below 200 Hz / 200-2000 / above. usage: python3 tools/snd/vgsnd.py [scene,...]   WAV=dir writes the clips
import json, sys, os, base64, wave
import numpy as np
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
JS = r"""async (sc) => {
  const sr = 24000, dur = sc.dur; const oc = new OfflineAudioContext(2, sr * dur, sr);
  SND.ctx = oc; SND.spare = null; SND.ready = false; SND.live = null; sndInit(); SND.on = true; SND.ready = true; SND.master.gain.value = sndLevel();
  __qa.view({ pos: sc.pos, look: sc.look, hour: sc.hour, weather: sc.weather }); QA_STATE.freeze = false; SCENV.QA = false; const rate = sc.hour < 19.333 ? 0.0028 : 0.0062; ENV.rate = rate; VG.auto = false; VGS.lh = undefined; if (sc.rare !== undefined) { VGS.rare = sc.rare; VGS.nR = 2; } if (sc.owl) VGS.nR = 2; VG.music = sc.music === false ? 'off' : 'on';
  const T0 = SHU.uTime.value, E0 = ENV.time, errs = []; let nodes = 0;
  for (let s = 0.1; s < dur - 0.05; s += 0.1) oc.suspend(Math.round(s * 1000) / 1000).then(() => { try { SHU.uTime.value = T0 + s; ENV.time = E0 + s; ENV.hour = sc.hour + rate * s; const W = vgWant(); W.J.forEach((v, i) => { VG.jet[i] += clamp(v - VG.jet[i], -0.022, 0.035); }); VG.lv.me = W.me; sndUpdate(0.1); sndTick(); } catch (e) { errs.push(String(e).slice(0, 200)); } nodes = Math.max(nodes, SND.live ? SND.live.size : 0); oc.resume(); });
  const buf = await oc.startRendering(), L = buf.getChannelData(0), R = buf.getChannelData(1), o = new Int16Array(L.length); let pk = 0, nan = 0; for (let i = 0; i < L.length; i++) { const v = (L[i] + R[i]) * 0.5; if (!isFinite(v)) { nan++; continue; } pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); o[i] = Math.max(-1, Math.min(1, v)) * 32767; }
  let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return { b: btoa(s), sr, pk, nan, errs, nodes }; }"""
T = dict(pos=[0, 1.21, 5.5], look=[0, 0, -40])
SC = {'fountains': dict(T, hour=18.67, dur=24), 'whistle': dict(T, hour=18.845, dur=30), 'window': dict(pos=[0, 1.6, 0.42], look=[0, -5, -42], hour=18.7, dur=16), 'garden': dict(pos=[-8.2, -6.7, -37.4], look=[2, -1, -1], hour=18.7, dur=16),
      'music': dict(T, hour=20.2, dur=44), 'musicwin': dict(pos=[0, 1.6, 0.42], look=[0, -5, -42], hour=20.6, dur=30), 'nomusic': dict(T, hour=20.2, dur=16, music=False), 'late': dict(T, hour=23.05, dur=24, rare=0), 'storm': dict(T, hour=19.9, dur=30, weather='rain'), 'bells': dict(T, hour=18.745, dur=30)}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_context(viewport={'width': 400, 'height': 300}).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#versailles'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    for name in (sys.argv[1].split(',') if len(sys.argv) > 1 else SC):
        r = pg.evaluate(JS, SC[name]); a = np.frombuffer(base64.b64decode(r['b']), np.int16).astype(np.float32) / 32768; sr = r['sr']; n = len(a) // sr
        rms = [int(round(10 * np.log10((a[i * sr:(i + 1) * sr] ** 2).mean() + 1e-12))) for i in range(n)]; F = np.abs(np.fft.rfft(a)) ** 2; f = np.fft.rfftfreq(len(a), 1 / sr); t = F[f > 25].sum() + 1e-12; bands = [round(float(F[(f > lo) & (f <= hi)].sum() / t), 2) for lo, hi in ((25, 200), (200, 2000), (2000, 12000))]
        print(name, 'rms', rms, 'pk %.1f' % (20 * np.log10(r['pk'] + 1e-9)), 'bands', bands, 'nan', r['nan'], 'nodes', r['nodes'], 'errs', r['errs'][:3], flush=True)
        if os.environ.get('WAV'):
            os.makedirs(os.environ['WAV'], exist_ok=True); w = wave.open(f"{os.environ['WAV']}/{name}.wav", 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((a * 32767).astype(np.int16).tobytes()); w.close()
    print('page errors', errs[:5]); b.close()
