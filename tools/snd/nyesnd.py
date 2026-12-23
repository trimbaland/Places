# The New Year's Eve soundtrack rendered offline: python3 tools/snd/nyesnd.py PLACE OUT.wav T0 DUR [SPOT]. Prints loudness (dBFS) per second and the peak; T0 "idle" = the place's ordinary midnight
import json, sys, base64, wave
import numpy as np
from playwright.sync_api import sync_playwright
ROOT = '/home/claude/places'; place, out, t0, dur = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); spot = sys.argv[5] if len(sys.argv) > 5 else None
JS = r"""async (sc) => {
  const sr = 32000, oc = new OfflineAudioContext(2, sr * sc.dur, sr); SND.ctx = oc; SND.spare = null; SND.ready = false; SND.live = null; sndInit(); SND.on = true; SND.ready = true; SND.master.gain.value = sndLevel();
  const s = SPOTS.find(q => q.id === sc.spot) || SPOTS.find(q => q.id === NYE.C.spot), p = poseOf(s); camera.position.copy(p.pos); camera.quaternion.copy(p.q); camera.updateMatrixWorld(); QA_STATE.freeze = true; ENV.hour = 23.99; ENV.rate = 0; envUpdate(0.016);
  NYK.job = nyeSynth(oc); const T = performance.now(); let r; do r = NYK.job.next(); while (!r.done); NYK.buf = r.value; NYK.job = null; const ms = performance.now() - T;
  if (sc.t0 !== 'idle') { nyeStart({ t: +sc.t0, stay: true }); if (+sc.t0 > -19) nyeSeek(+sc.t0); } const errs = [];
  for (let k = 1; k * 0.05 < sc.dur - 0.05; k++) oc.suspend(k * 0.05).then(() => { try { envUpdate(0.05); nyeTick(0.05); if (k % 2) { sndUpdate(0.1); sndTick(); } } catch (e) { errs.push(String(e).slice(0, 300)); } oc.resume(); });
  const b = await oc.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1), I = new Int16Array(L.length * 2); let nan = 0; for (let i = 0; i < L.length; i++) { if (!isFinite(L[i])) nan++; I[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; I[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; }
  let pk = 0; for (let i = 0; i < L.length; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); let bin = ''; const u = new Uint8Array(I.buffer); for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { ms, nan, pk, errs: errs.slice(0, 3), wav: btoa(bin) }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = b.new_context(viewport={'width': 320, 'height': 240}).new_page()
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript')); pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + place); pg.wait_for_function('window.__qa&&window.__qa.ready||window.__qaError', timeout=900000, polling=1000)
    for tt in t0.split(','):
        r = pg.evaluate(JS, {'t0': tt, 'dur': dur, 'spot': spot}); raw = base64.b64decode(r.pop('wav')); f = out.replace('.wav', '_' + tt + '.wav'); w = wave.open(f, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(32000); w.writeframes(raw); w.close()
        x = np.frombuffer(raw, '<i2').reshape(-1, 2).mean(1) / 32768; db = [round(20 * np.log10(np.sqrt((x[i:i + 32000] ** 2).mean()) + 1e-9)) for i in range(0, len(x) - 31999, 32000)]; print(place, tt, r, db, flush=True)
    b.close()
