# The dressing room's sound, rendered offline: runs the place's light, story, sound update and tick every 0.1 s through a stretch of the evening
# and prints loudness per second (dBFS), peaks and errors. usage: python3 tools/snd/vysnd.py [scene,scene] [OUTDIR for wav files]
import json, sys, base64, struct
from playwright.sync_api import sync_playwright
ROOT = __import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))
JS = r"""async (sc) => {
  const sr = 22050, dur = sc.dur, oc = new OfflineAudioContext(2, sr * dur, sr); SND.ctx = oc; SND.spare = null; SND.ready = false; SND.live = null; QA_STATE.freeze = false; SCENV.QA = false; __qa.view({ pos: sc.pos, look: sc.look, hour: sc.hour }); QA_STATE.freeze = false; SCENV.QA = false;
  for (const k of ['tun', 'mm', 'dp', 'rp', 'kn', 'gr', 'st', 'ld', 'clA', 'playing']) VYS[k] = undefined; VY.crowdK = sc.hour < 20.5 ? 1 : 0; VY.flN = 2; sndInit(); SND.on = true; SND.ready = true; SND.master.gain.value = sndLevel(); ENV.sw.string = ENV.sw.lanterns = true;
  camera.position.set(...sc.pos); camera.lookAt(...sc.look); camera.updateMatrixWorld(); ENV.hour = sc.hour; const E0 = ENV.time, errs = []; let nodes = 0;
  for (let s = 0.1; s < dur - 0.05; s += 0.1) oc.suspend(Math.round(s * 1000) / 1000).then(() => { try { ENV.time = E0 + s; ENV.hour = sc.hour + s * (sc.rate || 0); vyEnvPost(90, null, 0.1); if (sc.near !== undefined) VY.near = sc.near; if (sc.at && Math.abs(s - sc.at[0]) < 0.05) { if (sc.at[1] === 'palm') vyPalm(0.5, 0.5, true); else vyAction(sc.at[1]); } sndUpdate(0.1); sndTick(); if (sc.solo) { const keep = VYS[sc.solo]; for (const k of ['rain', 'rainL', 'pipe', 'rad', 'radL', 'air', 'walla', 'wallb']) if (k !== sc.solo) { VYS[k].g.cancelScheduledValues(0); VYS[k].g.value = 0; } } } catch (e) { errs.push(String(e).slice(0, 200)); } nodes = Math.max(nodes, SND.live ? SND.live.size : 0); oc.resume(); });
  const buf = await oc.startRendering(), L = buf.getChannelData(0), R = buf.getChannelData(1), rms = [], pk = []; let nan = 0; for (let s = 0; s < dur; s++) { let a = 0, p = 0; for (let i = s * sr; i < (s + 1) * sr; i++) { const v = (L[i] + R[i]) * 0.5; if (!isFinite(v)) { nan++; continue; } a += v * v; p = Math.max(p, Math.abs(L[i]), Math.abs(R[i])); } rms.push(Math.round(10 * Math.log10(a / sr + 1e-12))); pk.push(+p.toFixed(3)); }
  let wav = null; if (sc.wav) { const n = L.length, b = new Int16Array(n * 2); for (let i = 0; i < n; i++) { b[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; b[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; } const u = new Uint8Array(b.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); wav = btoa(s); }
  return { rms, pk, nan, errs, nodes, wav }; }"""
T, F, P = [0, 1.2, 1.02], [0, 1.3, 0], 1
SC = {
 'five': {'pos': T, 'look': F, 'hour': 20.42, 'dur': 24, 'rate': 0.00079}, 'knock': {'pos': T, 'look': F, 'hour': 20.4655, 'dur': 14, 'rate': 0.00079}, 'glass': {'pos': [0.45, 1.6, 3.1], 'look': [1.08, 1.4, 3.1], 'hour': 20.45, 'dur': 14},
 'green': {'pos': T, 'look': F, 'hour': 20.4985, 'dur': 26, 'rate': 0.00079}, 'show': {'pos': T, 'look': F, 'hour': 21.0, 'dur': 24}, 'clap': {'pos': T, 'look': F, 'hour': 22.245, 'dur': 34, 'rate': 0.00488}, 'envelope': {'pos': T, 'look': F, 'hour': 22.655, 'dur': 14, 'rate': 0.00488},
 'late': {'pos': T, 'look': F, 'hour': 23.5, 'dur': 24}, 'radiator': {'pos': [-0.3, 1.2, 1.4], 'look': [-0.9, 0.4, 1.5], 'hour': 23.5, 'dur': 8, 'near': 1}, 'scent': {'pos': T, 'look': F, 'hour': 21.0, 'dur': 5, 'at': [2, 'vyScent']} }
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']); pg = b.new_context(viewport={'width': 400, 'height': 300}).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#dressing'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000); out = sys.argv[2] if len(sys.argv) > 2 else None
    for name in (sys.argv[1].split(',') if len(sys.argv) > 1 and sys.argv[1] else SC):
        r = pg.evaluate(JS, dict(SC[name], wav=bool(out))); print(name, 'rms', r['rms'], 'pk', max(r['pk']), 'nan', r['nan'], 'nodes', r['nodes'], 'errs', r['errs'][:2], flush=True)
        if out: d = base64.b64decode(r['wav']); open(f'{out}/{name}.wav', 'wb').write(b'RIFF' + struct.pack('<I', 36 + len(d)) + b'WAVEfmt ' + struct.pack('<IHHIIHH', 16, 1, 2, 22050, 88200, 4, 16) + b'data' + struct.pack('<I', len(d)) + d)
    print('page errors', errs[:5]); b.close()
