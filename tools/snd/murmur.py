# The crowd's level in each place that has one: the seat's soundscape rendered offline with and without the crowd.
#   python3 tools/snd/murmur.py [p1,p2]   (dBFS over the last 14 of 20 s; "crowd" is the crowd alone)
import sys
from playwright.sync_api import sync_playwright
import os; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
JS = r"""async ([solo, hour]) => {
  const sr = 22050, dur = 20, oc = new OfflineAudioContext(2, sr * dur, sr);
  if (hour !== null) __qa.view({ spot: SPOTS[0].id, hour });
  SND.ctx = oc; SND.spare = null; SND.ready = false; SND.live = null; SND.voices.length = 0; SND.waves.length = 0; sndInit(); SND.on = true; SND.ready = true; SND.master.gain.value = sndLevel();
  if (solo === 'crowd') { SND.murmurPan.disconnect(); const g = oc.createGain(); g.gain.value = sndLevel(); SND.murmurPan.connect(g); SND.master.disconnect(); g.connect(oc.destination); }
  if (solo === 'rest') SND.murmurPan.disconnect();
  const errs = [];
  for (let s = 0.1; s < dur - 0.05; s += 0.1) oc.suspend(Math.round(s * 1000) / 1000).then(() => { try { sndUpdate(0.1); sndTick(); } catch (e) { errs.push(String(e).slice(0, 200)); } oc.resume(); });
  const b = await oc.startRendering(), L = b.getChannelData(0), R = b.getChannelData(1); let a = 0, p = 0, n = 0;
  for (let i = 6 * sr; i < L.length; i++) { a += (L[i] * L[i] + R[i] * R[i]) / 2; p = Math.max(p, Math.abs(L[i]), Math.abs(R[i])); n++; }
  const db = v => Math.round(200 * Math.log10(v + 1e-9)) / 10; return { rms: db(Math.sqrt(a / n)), peak: db(p), gain: SND.murmurBus.gain.value, hour: ENV.hour, errs: [...new Set(errs)].slice(0, 2) };
}"""
P = (sys.argv[1] if len(sys.argv) > 1 else 'paraty,paris,orient,bangkok,capri,farme,portocervo').split(',')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    for pl in P:
        for hour in (None, 21):
            for k in ('crowd', 'rest', 'all'):   # a fresh page each time: a place's own sound nodes belong to one audio context
                pg = b.new_context(viewport={'width': 300, 'height': 220}).new_page(); errs = []
                pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
                pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
                pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + pl); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
                print(pl, 'start' if hour is None else hour, k, pg.evaluate(JS, [k, hour]), errs[:2], flush=True); pg.close()
    b.close()
