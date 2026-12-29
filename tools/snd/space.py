# Surround and echo, measured: boots each place and renders its soundscape offline at some spots three ways (plain; echo; echo + surround), with the same dice.
#   python3 tools/snd/space.py p1,p2 [seconds]     env WAV=folder also writes the clips, SPOTS=id,id only those spots, HOUR=h
# prints dBFS (rms, peak), treble share (dB, over 2 kHz against the whole), left/right likeness (1 = the middle of your head), ms of sound work per second of sound
import sys, os, json, base64, wave
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); WAV = os.environ.get('WAV'); HOUR = os.environ.get('HOUR'); SP = os.environ.get('SPOTS')
JS = r"""async ([id, hour, dur, mode, wav]) => {
  __qa.view(hour === null ? { spot: id } : { spot: id, hour }); QA_STATE.freeze = true; const s0 = SPOTS.find(s => s.id === id); const put = () => { camera.position.set(s0.p[0], s0.y === undefined || s0.y === null ? 1.6 : s0.y, s0.p[1]); camera.updateMatrixWorld(); }; put();
  window.__noEcho = mode === 'plain' ? 1 : 0; window.__surround = mode === 'both'; const R0 = Math.random; Math.random = mulberry32(99);
  const sr = 32000, oc = new OfflineAudioContext(2, sr * dur, sr), errs = []; let js = 0;
  SND.ctx = oc; SND.spare = null; SND.ready = false; SND.live = null; SND.voices.length = 0; SND.waves.length = 0; SND.cic = []; SND.next = {}; sndInit(); clearInterval(SND.tick); SND.tick = 1; SND.on = true; SND.ready = true; SND.master.gain.value = 0.9; if (ENV.sw.radio) musicStart();
  for (let s = 0.1; s < dur - 0.05; s += 0.1) oc.suspend(Math.round(s * 1000) / 1000).then(() => { const a = performance.now(); try { put(); sndUpdate(0.1); sndTick(); } catch (e) { errs.push(String(e).slice(0, 200)); } js += performance.now() - a; oc.resume(); });
  const t0 = performance.now(), b = await oc.startRendering(), ms = performance.now() - t0 - js; Math.random = R0; const L = b.getChannelData(0), R = b.getChannelData(1);
  let ll = 0, rr = 0, lr = 0, pk = 0, hi = 0, bad = 0, lp = 0, lq = 0; const al = 1 - Math.exp(-6.283 * 2000 / sr); for (let i = 3 * sr; i < L.length; i++) { const x = L[i], y = R[i]; if (!isFinite(x + y)) { bad++; continue; } ll += x * x; rr += y * y; lr += x * y; pk = Math.max(pk, Math.abs(x), Math.abs(y)); lp += (x - lp) * al; lq += (y - lq) * al; hi += (x - lp) ** 2 + (y - lq) ** 2; }
  const n = L.length - 3 * sr, db = v => Math.round(100 * Math.log10(v + 1e-12)) / 10; let out = ''; if (wav) { const I = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { I[2 * i] = clamp(L[i], -1, 1) * 32767; I[2 * i + 1] = clamp(R[i], -1, 1) * 32767; } const u = new Uint8Array(I.buffer); for (let i = 0; i < u.length; i += 8190) out += btoa(String.fromCharCode.apply(null, u.subarray(i, i + 8190))); }
  return { rms: db((ll + rr) / 2 / n), pk: db(pk * pk), hi: db(hi / (ll + rr)), same: Math.round(100 * lr / Math.sqrt(ll * rr + 1e-20)) / 100, cost: Math.round(ms / dur * 10) / 10, bad, kind: SND.echo ? SND.echo.k + ' ' + (SND.echo.w * 1).toFixed(2) : '-', errs: [...new Set(errs)].slice(0, 2), out };
}"""
dur = float(sys.argv[2]) if len(sys.argv) > 2 else 12
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    for pl in sys.argv[1].split(','):
        pg = b.new_context(viewport={'width': 200, 'height': 150}).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
        pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + pl); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
        ids = SP.split(',') if SP else pg.evaluate("() => { const seen = new Set(), o = []; for (const s of SPOTS) { const y = s.y === undefined || s.y === null ? 1.6 : s.y, k = echoAt({ x: s.p[0], y, z: s.p[1] })[0]; if (!seen.has(k)) { seen.add(k); o.push(s.id); } } return o; }")
        for i in ids:
            for m in ('plain', 'echo', 'both'):
                try: r = pg.evaluate(JS, [i, float(HOUR) if HOUR else None, dur, m, bool(WAV)])
                except Exception as e: print(pl, i, m, 'FAIL', str(e)[:300], flush=True); continue
                o = r.pop('out')
                if WAV:
                    w = wave.open(f'{WAV}/{pl}_{i}_{m}.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(32000); w.writeframes(base64.b64decode(o)); w.close()
                print(f"{pl:12s}{i:15s}{m:6s} rms {r['rms']:6.1f} peak {r['pk']:6.1f} treble {r['hi']:6.1f} same {r['same']:5.2f} cost {r['cost']:5.1f}  {r['kind']}", '' if not r['bad'] else 'NaN!', r['errs'] or '', flush=True)
        print(pl, 'page errors', errs[:3], flush=True) if errs else None; pg.close()
    b.close()
