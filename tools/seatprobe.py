# usage: python3 tools/seatprobe.py place1,place2 — boots each place and measures every seat:
# eye height above floor / seat cushion / table top, and how far ahead the table edge is.
import os, sys, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = r'''() => {
  const out = [], rc = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0);
  const meshes = []; scene.traverse(o => { if ((o.isMesh || o.isInstancedMesh) && o.visible && !(o.material && o.material.transparent && o.material.opacity < 0.3)) meshes.push(o); });
  const hitsAt = (x, y, z) => { rc.set(new THREE.Vector3(x, y, z), down); rc.far = 3; return rc.intersectObjects(meshes, false).map(h => +h.point.y.toFixed(3)); };
  const seats = (LOC.seats ? LOC.seats() : []).map(st => { const s = st.spot ? SPOTS.find(q => q.id === st.spot) : st.pose(); return Object.assign({ sid: st.id }, s); });
  for (const s of seats) {
    const x = s.p[0], z = s.p[1], fl = surfaceY(x, z), f = new THREE.Vector3(s.look[0] - x, 0, s.look[2] - z).normalize();
    const below = hitsAt(x, s.y - 0.05, z);
    const seat = below.find(y => y > fl + 0.2 && y < s.y - 0.4);
    const ahead = []; for (let d = 0.15; d <= 1.01; d += 0.05) { const h = hitsAt(x + f.x * d, s.y - 0.05, z + f.z * d); ahead.push([+d.toFixed(2), h[0] !== undefined ? h[0] : null]); }
    const tab = ahead.find(a => a[1] !== null && a[1] > fl + 0.5 && a[1] < s.y - 0.2);
    out.push({ seat: s.sid, eye: +s.y.toFixed(3), floor: +fl.toFixed(3), eyeAboveFloor: +(s.y - fl).toFixed(3), seatTop: seat !== undefined ? +(seat - fl).toFixed(3) : null,
      eyeAboveSeat: seat !== undefined ? +(s.y - seat).toFixed(3) : null, table: tab ? +(tab[1] - fl).toFixed(3) : null, tableAt: tab ? tab[0] : null, eyeAboveTable: tab ? +(s.y - tab[1]).toFixed(3) : null,
      below: below.slice(0, 4).map(y => +(y - fl).toFixed(3)), ahead: ahead.filter((a, i) => i % 2 === 0).map(a => a[0] + ':' + (a[1] === null ? '-' : (a[1] - fl).toFixed(2))).join(' ') });
  }
  return out; }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for place in sys.argv[1].split(','):
        pg = b.new_context(viewport={'width': 400, 'height': 300}).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
        pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa' + os.environ.get('QS', '') + '#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
        print('##', place, pg.evaluate('window.__qaError || "ok"'), flush=True)
        for r in pg.evaluate(JS): print(json.dumps(r), flush=True)
        if errs: print(' errors', errs[:3])
        pg.close()
    b.close()
