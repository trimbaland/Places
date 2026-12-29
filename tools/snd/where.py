# Where every sound of a place comes from: boots it, runs its start seat's soundscape offline and lists each panner (metres from the ear, bearing, height above the ear).
#   python3 tools/snd/where.py p1,p2 [OUT.json]      env HOUR=h
import sys, os, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HOUR = os.environ.get('HOUR')
JS = r"""async ([hour]) => {
  __qa.view(hour === null ? { spot: SPOTS[0].id } : { spot: SPOTS[0].id, hour });
  const sr = 22050, dur = 40, oc = new OfflineAudioContext(2, sr * dur, sr); let now = 0; const P = [], errs = [];
  const mk = oc.createPanner.bind(oc);
  oc.createPanner = () => { const p = mk(); const st = (new Error().stack || '').split('\n').slice(2, 6).map(s => (s.match(/at (?:Object\.|Array\.|LOC\.)?([\w.$<>]+)/) || [])[1]).filter(n => n && !/sndPanner|sndAt/.test(n)); P.push({ p, t: now, by: st[0] || '?' }); return p; };
  SND.ctx = oc; SND.spare = null; SND.ready = false; SND.live = null; SND.voices.length = 0; SND.waves.length = 0; sndInit(); SND.on = true; SND.ready = true; SND.master.gain.value = 0.9;
  for (let s = 0.1; s < dur - 0.05; s += 0.1) oc.suspend(Math.round(s * 1000) / 1000).then(() => { now = s; try { sndUpdate(0.1); sndTick(); } catch (e) { errs.push(String(e).slice(0, 200)); } oc.resume(); });
  await oc.startRendering();
  const c = camera.position, f = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), yaw = Math.atan2(f.x, -f.z);
  const src = P.map(o => { const x = o.p.positionX.value - c.x, y = o.p.positionY.value - c.y, z = o.p.positionZ.value - c.z; let a = (Math.atan2(x, -z) - yaw) * 57.3; a = ((a + 540) % 360) - 180; return [o.by, Math.round(o.t), Math.round(Math.hypot(x, z) * 10) / 10, Math.round(a), Math.round(y * 10) / 10, o.p.refDistance]; });
  const S = SPOTS.map(s => ({ id: s.id, name: s.name, p: s.p, y: s.y, seat: !!s.seat }));
  return { src, errs: [...new Set(errs)].slice(0, 3), eye: [c.x, c.y, c.z], spots: S, rooms: LOC.rooms ? LOC.rooms.boxes.map(b => [b.a, b.b]) : null, under: SPOTS.map(s => siteCover(s.p[0], s.p[1])), cur: LOC.id };
}"""
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'])
    for pl in sys.argv[1].split(','):
        pg = b.new_context(viewport={'width': 200, 'height': 150}).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
        pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + pl)
        try:
            pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000); out[pl] = pg.evaluate(JS, [float(HOUR) if HOUR else None])
        except Exception as e: out[pl] = {'fail': str(e)[:300]}
        print(pl, len(out[pl].get('src', [])), 'panners', out[pl].get('errs'), out[pl].get('fail'), errs[:2], flush=True); pg.close()
        if len(sys.argv) > 2: json.dump(out, open(sys.argv[2], 'w'))
    b.close()
