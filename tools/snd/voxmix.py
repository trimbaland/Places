# How far each spoken line sits above everything else, 300-3400 Hz, offline. usage: voxmix.py keystone|farme|trombeta   (about a minute)   OUT=clip.mp3 also writes what you would hear
# The voices go to channels 3 and 4 of a four-channel render, the place to 1 and 2, so both are measured in one pass. Aim for +5 to +14 dB; below +3 a line is lost in the music.
import os, sys, base64
import numpy as np
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); P = sys.argv[1]
SC = {'keystone': dict(pos=[0, 1.24, 3.0], look=[-1.2, 1.5, -1], dur=46, hour=19.6, go="KG.music='house';KG.nTr=1e9;KG.train=null;KG.spN=0;KG.vipW='';KG.vipK='';KG.L.blk=0;kgCall('kwame')", step='kgEnvPost(-20,0,0.1);kgUpdate(0.1)'),
      'farme': dict(pos=[0, 0.97, 0], look=[-4, 0.6, -20], dur=46, hour=17.9, go="FA.bl.n=0;FA.bl.t=12;FA.bl.ph='off';ENV.rate=0", step="faBallStep(0.1);if(FA.bl.ph==='rest'&&FA.bl.t>11)LOC.action('faBall')"),
      'trombeta': dict(pos=[15.25, 1.0, 2.75], look=[11.5, 2.1, 4.88], dur=66, hour=23, go="TBS.b=60;TBS.off=false;TBS.mode='full';TB.audio.nextRare=1e9;tbDuTo('idle');TB.du.n=0;TB.du.t=4", step='SHU.uTime.value+=0.1;tbShowStep(0.1);tbDuStep(0.1)')}[P]
JS = r"""async (sc) => { const sr = 22050, oc = new OfflineAudioContext(4, sr * sc.dur, sr), errs = []; SND.ctx = oc; SND.spare = null; SND.ready = false; SND.live = null; window.__men = 'over'; if (typeof TB !== 'undefined') TB.audio = null;
  __qa.view({ pos: sc.pos, look: sc.look, hour: sc.hour }); QA_STATE.freeze = false; SCENV.QA = 0; ENV.rate = 0; sndInit(); SND.on = true; SND.ready = true; SND.master.gain.value = sndLevel(); await VOX.p;
  const o = oc.createGain(), sp = oc.createChannelSplitter(2), mg = oc.createChannelMerger(4); o.channelCount = 2; o.channelCountMode = 'explicit'; o.gain.value = sndLevel() * SND.amb.gain.value; o.connect(sp); sp.connect(mg, 0, 2); sp.connect(mg, 1, 3); mg.connect(oc.destination); VOX.out = o; VOX.until = 0; VOX.log = []; const at = [], go = new Function(sc.go), step = new Function(sc.step), E0 = ENV.time; go();
  for (let s = 0.1; s < sc.dur - 0.05; s += 0.1) oc.suspend(Math.round(s * 1000) / 1000).then(() => { try { ENV.time = E0 + s; camera.position.set(...sc.pos); camera.lookAt(...sc.look); camera.updateMatrixWorld(); const n = VOX.log.length; step(); sndUpdate(0.1); sndTick(); if (VOX.log.length > n) at.push([VOX.log[n], VOX.t0 - E0, VOX.until - E0]); } catch (e) { if (errs.length < 3) errs.push(String(e.stack || e).slice(0, 300)); } oc.resume(); });
  const b = await oc.startRendering(), n = b.length, f = new Float32Array(n * 2); for (let c = 0; c < 4; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) f[(c >> 1) * n + i] += d[i] / 2; } const u = new Uint8Array(f.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { at, errs, amb: SND.amb.gain.value, d: btoa(s) }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = b.new_context(viewport={'width': 300, 'height': 200}).new_page(); er = []; pg.on('pageerror', lambda e: er.append(str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript')); pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + P); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000)
    r = pg.evaluate(JS, SC); x = np.frombuffer(base64.b64decode(r['d']), np.float32).reshape(2, -1); S = 22050
    if os.environ.get('OUT'):
        import subprocess; y = x.sum(0); y = y / max(np.abs(y).max(), 1e-6) * 0.8; subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(S), '-ac', '1', '-i', '-', '-b:a', '96k', os.environ['OUT']], input=y.astype(np.float32).tobytes(), check=True)
    def lv(y):
        F = np.abs(np.fft.rfft(y)) ** 2; f = np.fft.rfftfreq(len(y), 1 / S); return 10 * np.log10(F[(f > 300) & (f < 3400)].sum() * 2 / len(y) ** 2 + 1e-12)
    print(P, 'amb', r['amb'], 'nan', int(np.isnan(x).sum()), 'errs', r['errs'], er[:3])
    for n, a, z in r['at']:
        i, j = int(a * S), int(min(z, SC['dur']) * S)
        if j - i > 2000: v, m = lv(x[1][i:j]), lv(x[0][i:j]); print(f'  {n:9s} {a:5.1f}s voice {v:6.1f} rest {m:6.1f}  {v - m:+5.1f} dB  peak {np.abs(x[1][i:j]).max():.2f}')
    b.close()
