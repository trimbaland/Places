# Keystone Gym's sound, offline: levels per second and peaks for a few scenes. usage: kgsnd.py [scene,...] ; WAV=folder also writes each scene as a .wav
import os, sys, json, base64
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
JS = r"""async (sc) => {
  KG.vipW = ''; KG.vipK = ''; KG.vipU = 0; KG.dropped = false; KG.dropT = 0; KG.wkA = null; KG.wkU = -1; KG.wkX = -1; const sr = sc.sr || 22050, dur = sc.dur; const oc = new OfflineAudioContext(2, sr * dur, sr);
  SND.ctx = oc; SND.spare = null; SND.ready = false; SND.live = null; ENV.hour = sc.hour; ENV.rate = 0; camera.position.set(...sc.pos); camera.lookAt(...sc.look); camera.updateMatrixWorld(); KG.L.blk = 0; KG.train = null; KG.music = sc.music || 'house';
  QA_STATE.freeze = false; SCENV.QA = 0; ENV.sw.string = ENV.sw.barlamps = ENV.sw.lanterns = true; kgStep(); sndInit(); SND.on = true; SND.ready = true; SND.master.gain.value = sndLevel();
  if (sc.beat) { KGS.mode = kgPlaying(); KGS.beat = sc.beat; KGS.nBeat = 0.3; } KG.nTr = sc.train ? 1 : 1e9; KG.subW = sc.sub || 0; KGS.nRare = sc.rare ? 2 : 1e9; const h0 = sc.hour, errs = []; let nodes = 0;
  for (let s = 0.1; s < dur - 0.05; s += 0.1) oc.suspend(Math.round(s * 1000) / 1000).then(() => { try { ENV.time = s; ENV.hour = h0 + s * (sc.rate || 0); if (sc.call && Math.abs(s - sc.call[1]) < 0.05) kgCall(sc.call[0]); kgEnvPost(-20, 0, 0.1); kgUpdate(0.1); sndUpdate(0.1); sndTick(); } catch (e) { errs.push(String(e).slice(0, 200)); } nodes = Math.max(nodes, SND.live ? SND.live.size : 0); oc.resume(); });
  const buf = await oc.startRendering(), L = buf.getChannelData(0), R = buf.getChannelData(1), rms = []; let pk = 0, nan = 0;
  for (let s = 0; s < dur; s++) { let a = 0; for (let i = s * sr; i < (s + 1) * sr; i++) { const v = (L[i] + R[i]) * 0.5; if (!isFinite(v)) { nan++; continue; } a += v * v; pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); } rms.push(Math.round(10 * Math.log10(a / sr + 1e-12))); }
  let wav = null; if (sc.wav) { const o = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { o[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; o[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; } const u = new Uint8Array(o.buffer); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); wav = btoa(t); }
  return { rms, pk: +pk.toFixed(3), nan, errs: errs.slice(0, 3), nodes, st: KG.W.st, wav };
}"""
C = {'pos': [0, 1.24, 3.0], 'look': [0, 1.5, -8]}
SC = {'gym': dict(C, hour=19.6, dur=24), 'hook': dict(C, hour=19.6, dur=24, beat=80), 'vip': dict(C, hour=19.8, dur=26, beat=68, call=['dre', 2.0]), 'walk': dict(C, hour=19.8, dur=27, beat=67, call=['marcus', 1.0]), 'kwame': dict(C, hour=19.8, dur=20, beat=67, call=['kwame', 1.0]), 'tane': dict(C, hour=19.8, dur=18, beat=68, call=['tane', 1.0]), 'gymc': dict(C, hour=19.6, dur=16, sub=2), 'train': dict(C, hour=19.6, dur=20, train=True, music='off'), 'quiet': dict(C, hour=19.6, dur=16, music='off'), 'bench': dict(pos=[0.2, 1.23, 1.3], look=[-2.4, 1.4, -1.4], hour=19.6, dur=16), 'gymb': dict(C, hour=19.6, dur=24, sub=1), 'run': dict(C, hour=20.5, rate=1 / 2430, dur=40), 'fin': dict(C, hour=20.5 + 292 / 2430, rate=1 / 2430, dur=16), 'cheer': dict(C, hour=20.5 + 292 / 2430, rate=1 / 2430, dur=14, music='off'), 'two': dict(C, hour=21.9, dur=40), 'late': dict(C, hour=22.4, dur=14, rare=True), 'you': dict(pos=[0, 2.1, -7.75], look=[0, 1.5, 4], hour=20.55, dur=16), 'bar': dict(pos=[-2.9, 1.5, 6.7], look=[-4.2, 1.5, 6.7], hour=19.6, dur=12)}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = b.new_context(viewport={'width': 400, 'height': 300}).new_page(); er = []
    pg.on('pageerror', lambda e: er.append(str(e)[:300])); pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#keystone'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    for n in (sys.argv[1].split(',') if len(sys.argv) > 1 else SC):
        s = dict(SC[n]); W = os.environ.get('WAV')
        if W: s.update(wav=1, sr=44100)
        r = pg.evaluate(JS, s); print(n, r['st'], 'mean', round(sum(r['rms']) / len(r['rms'])), 'rms', r['rms'], 'pk', r['pk'], 'nan', r['nan'], 'nodes', r['nodes'], r['errs'], flush=True)
        if W:
            import wave
            w = wave.open(f'{W}/{n}.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(44100); w.writeframes(base64.b64decode(r['wav'])); w.close()
    print('page errors', er[:4]); b.close()
