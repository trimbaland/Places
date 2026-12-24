# Trombeta Bath's sound, rendered offline (OfflineAudioContext; the show, the update and the tick run every 0.05 s): loudness, peaks, bands and errors per scene.
# python3 tools/snd/tbsnd.py [scene,scene]   WAV=/tmp/x writes <x>_<scene>.wav
import base64, json, os, sys, wave
import numpy as np
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
JS = r"""async (sc) => { const sr = 32000, dur = sc.dur, oc = new OfflineAudioContext(2, sr * dur, sr); SND.ctx = oc; SND.spare = null; SND.ready = false; SND.live = null; TB.audio = null; delete TB.qaBeat; TBS.b = sc.beat || 0; TBS.J = { b: 0, p: 0 }; TBS.N = null; TBS.off = false; TBS.mode = sc.mode || 'full';
  sndInit(); SND.on = true; SND.ready = true; SND.master.gain.value = sndLevel(); __qa.view({ pos: sc.pos, look: sc.look, hour: 21 }); QA_STATE.freeze = false; SCENV.QA = false; ENV.rate = 0; const T0 = SHU.uTime.value, E0 = ENV.time, errs = []; TB.audio.nextRare = 1e9; TB.shOn = [0, 1, 0, 1];
  for (let s = 0.05; s < dur - 0.03; s += 0.05) oc.suspend(Math.round(s * 1000) / 1000).then(() => { try { SHU.uTime.value = T0 + s; ENV.time = E0 + s; tbShowStep(0.05); if (sc.at) for (const [t, a] of sc.at) if (Math.abs(t - s) < 0.026) tbAction(a); sndUpdate(0.05); sndTick(); } catch (e) { if (errs.length < 4) errs.push(String(e && e.stack || e).slice(0, 300)); } oc.resume(); });
  const b = await oc.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1), o = new Int16Array(L.length * 2); let nan = 0, pk = 0; for (let i = 0; i < L.length; i++) { if (!isFinite(L[i])) nan++; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); o[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; o[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
  const u = new Uint8Array(o.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { errs, nan, pk, sec: TBS.sec, beat: TBS.b, pcm: btoa(s) }; }"""
TUB = dict(pos=[15.25, 1.0, 2.75], look=[8, 0.9, 3.3]); SC = { 'groove': dict(TUB, beat=0, dur=12), 'full': dict(TUB, beat=66, dur=12), 'break': dict(TUB, beat=97, dur=12), 'press': dict(TUB, beat=20, dur=34, at=[[1.0, 'tbDrop']]), 'slow': dict(TUB, beat=0, dur=12, mode='slow'),
  'booth': dict(pos=[8.6, 1.6, 4.3], look=[6, 1, 4.3], beat=162, dur=8), 'sauna': dict(pos=[15.6, 1.7, 10.08], look=[14.7, 1, 8.3], beat=66, dur=8), 'cinema': dict(pos=[3.05, 1.2, 7.8], look=[3, 1.6, 11], beat=66, dur=8), 'lockers': dict(pos=[3, 1.6, 2.5], look=[3, 1, 0], beat=66, dur=8), 'fun': dict(TUB, beat=0, dur=9, mode='slow', at=[[1, 'tbDuck1'], [2, 'tbDuck0'], [3, 'tbSip'], [4, 'tbHorn'], [6, 'tbJets'], [7, 'tbShake']]) }
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = b.new_context(viewport={'width': 300, 'height': 200}).new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript')); pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#trombeta'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000)
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else SC):
        r = pg.evaluate(JS, SC[n]); raw = base64.b64decode(r['pcm']); x = np.frombuffer(raw, np.int16).reshape(-1, 2) / 32767; m = x.mean(1); S = 32000
        rms = [round(20 * np.log10(np.sqrt((m[i * S:(i + 1) * S] ** 2).mean()) + 1e-9)) for i in range(len(m) // S)]; F = np.abs(np.fft.rfft(m)) ** 2; f = np.fft.rfftfreq(len(m), 1 / S); tot = F.sum(); bands = [round(100 * F[(f >= a) & (f < c)].sum() / tot) for a, c in [(20, 120), (120, 400), (400, 2000), (2000, 6000), (6000, 16000)]]
        print(n, 'rms', rms, 'peak %.2f' % r['pk'], 'bands% <120/400/2k/6k/16k', bands, 'ends', r['sec'], 'nan', r['nan'], 'errs', r['errs'], flush=True)
        if os.environ.get('WAV'):
            w = wave.open(os.environ['WAV'] + '_' + n + '.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(S); w.writeframes(raw); w.close()
    print('page errors', er[:4]); b.close()
