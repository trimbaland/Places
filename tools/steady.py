# Does the sky or the water move smoothly? (30 Dec 2026) Plays a place frame by frame on a clock of its own and measures the change from each frame to the next in one view.
# Smooth movement changes by about the same amount every frame; a stutter is a row of still frames and then a jump.
# usage: python3 tools/steady.py PLACE sky|water [SPOT]     env: XR=1 (as the headset draws it), N frames (150), DT seconds a frame (1/72; use 0.1 for slow fades), YAW, PITCH (degrees), HOUR, WEATHER,
#   RATE (hours a second; default the place's own), PRE='js', DIST=folder (another build), OUT=prefix (saves frames as /tmp/OUT.npy and a first picture)
# prints: mean change a frame, the biggest over the median (about 1-2 is smooth), how many frames stood still, and the picture's mean brightness over time.
import os, sys, json, base64
import numpy as np
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); E = os.environ.get
place, what = sys.argv[1:3]; spot = sys.argv[3] if len(sys.argv) > 3 else None; xr = E('XR') == '1'; S = int(E('S', 256))
o = dict(spot=spot, what=what, xr=xr, n=int(E('N', 150)), dt=eval(E('DT', '1/72')), yaw=float(E('YAW', 0)), pitch=float(E('PITCH', 35 if what == 'sky' else -25)), hour=E('HOUR') and float(E('HOUR')), weather=E('WEATHER'), rate=E('RATE') and float(E('RATE')), fov=float(E('FOV', 40)), S=S, pre=E('PRE', ''))
JS = r"""(o) => {
  const v = { spot: o.spot || SPOTS[0].id }; if (o.hour) v.hour = o.hour; const rate = o.rate === null || o.rate === undefined ? ENV.rate : o.rate; __qa.view(v); if (o.weather) setWeather(o.weather);
  QA_STATE.freeze = false; QA_STATE.paused = true; SCENV.QA = false; let T = performance.now(); performance.now = () => T;
  const wp = new THREE.Vector3(); camera.getWorldPosition(wp); setMode('walk'); QUALITY.level = 'standard'; const E = new THREE.Euler(o.pitch * DEG, o.yaw * DEG, 0, 'YXZ');
  const aim = () => { camera.position.copy(wp); camera.quaternion.setFromEuler(E); camera.fov = o.fov; camera.aspect = 1; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); };
  modeUpdate = () => aim(); xrUpdate = () => aim(); minimapTick = () => { }; renderer.setPixelRatio(1); renderer.setSize(o.S, o.S, false); if (typeof BLOOM !== 'undefined') BLOOM.on = false;
  if (o.xr) { XR.on = true; XR.fc = 0; if (typeof SKYB !== 'undefined') SKYB.n = 0; } if (o.pre) (0, eval)(o.pre);
  if (o.what === 'sky') for (const c of scene.children) if (c !== skyMesh && !c.isLight) c.visible = false;
  ENV.rate = rate; const gl = renderer.getContext(), px = new Uint8Array(o.S * o.S * 4), out = new Uint8Array(o.S * o.S * 3 * o.n), w = Math.round((o.dt > 0.05 ? 1.5 : 0.9) / o.dt);
  for (let f = -w; f < o.n; f++) { T += o.dt * 1000; if (XR.on) XR.fc++; if (o.what === 'sky' && f < 0 && f > -w) { for (const c of scene.children) if (c !== skyMesh && !c.isLight && c.visible) c.visible = false; }
    step(o.dt); if (f < 0) continue; if (o.xr) renderer.setRenderTarget(null); gl.readPixels(0, 0, o.S, o.S, gl.RGBA, gl.UNSIGNED_BYTE, px); const b = f * o.S * o.S * 3; for (let i = 0, j = b; i < px.length; i += 4) { out[j++] = px[i]; out[j++] = px[i + 1]; out[j++] = px[i + 2]; } }
  window.__out = out; return { rate, hour: ENV.hour, el: ENV.el, cloud: SHU.uCloud.value, uSkyB: SHU.uSkyB.value, wind: SHU.uWindStr.value }; }"""
GET = "([a,b]) => { let s=''; const u=window.__out.subarray(a,b); for (let i=0;i<u.length;i+=8192) s+=String.fromCharCode.apply(null,u.subarray(i,i+8192)); return btoa(s); }"
D = E('DIST', ROOT + '/dist')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': S, 'height': S}).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:400]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + D + '/bar-da-praia.html?qa' + ('&lean=1' if xr else '') + '#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=500)
    print(place, what, 'headset' if xr else 'phone', json.dumps(pg.evaluate(JS, o)), flush=True); L = S * S * 3 * o['n']
    A = np.frombuffer(b''.join(base64.b64decode(pg.evaluate(GET, [i, min(L, i + 6291456)])) for i in range(0, L, 6291456)), np.uint8).reshape(o['n'], S, S, 3)[:, ::-1]; b.close()
d = np.abs(np.diff(A.astype(np.int16), axis=0)).mean((1, 2, 3)); med = max(np.median(d), 1e-3)
print('  change a frame: mean %.3f  median %.3f  biggest/mean %.1f  frames near still (under a fifth of the mean): %d of %d' % (d.mean(), med, d.max() / max(d.mean(), 1e-6), (d < d.mean() * .2).sum(), len(d)))
m = A.reshape(len(A), -1).mean(1); print('  brightness', ' '.join('%.1f' % x for x in m[::max(1, len(m) // 30)]))
if E('OUT'):
    np.save('/tmp/' + E('OUT') + '.npy', A); from PIL import Image; Image.fromarray(A[0]).save('/tmp/' + E('OUT') + '.png')
if errs: print('  errors', errs[:4])
