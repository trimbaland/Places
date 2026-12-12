# Shimmer finder (v76): where a place aliases at headset density, and which meshes cause it.
# usage: python3 tools/shimmer.py PLACE PREFIX '{"name": {"spot"|"seat"|"pos"+"look", "hour", "yaw": deg, "tilt": deg}, ...}'
# For each view, at the Quest 3S's ~20 px/degree (960x720, fov 36, as skyshot.py):
#   - 4 frames with the head turned by up to 0.3 px (no time passes), each with a 3x supersampled twin from the same pose, downscaled;
#     the spread of (frame - twin) over the poses is aliasing that crawls as the head moves (well-filtered edges and texture score ~0);
#   - an ID pass (every mesh in a flat colour, tone mapping off) that names the meshes under the worst pixels.
# A view may give "pre" (JS run first, e.g. "window.__soft = 1.9" for the headset's softness). HTML=... tests another build.
# Writes /tmp/PREFIX<name>_{img,map}.png and prints, per view, the meshes ranked by shimmering pixels (score: the spread of the frame-minus-supersampled error).
import base64, io, json, os, sys
import numpy as np
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
place, pre, views = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
W, H, FOV, SS = 960, 720, 36.0, int(os.environ.get('SS', 4))
dec = lambda u: np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')).astype(np.float32)
SETUP = '''([v, W, H, fov]) => { QUALITY.level = 'high'; applyQuality(); if (v.pre) (0, eval)(v.pre); __qa.view(v);
  if (v.yaw) camera.rotateY(-v.yaw * Math.PI / 180); if (v.tilt) camera.rotateX(v.tilt * Math.PI / 180);
  camera.fov = fov; camera.aspect = W / H; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  window.__SH = { q: camera.quaternion.clone() }; __qa.render(3); camera.quaternion.copy(__SH.q); camera.fov = fov; camera.aspect = W / H; camera.updateProjectionMatrix(); __qa.render(1);
  camera.quaternion.copy(__SH.q); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); return true; }'''
SHOT = '''([dx, dy, w, h]) => { renderer.setPixelRatio(1); renderer.setSize(w, h, false); camera.quaternion.copy(__SH.q); camera.rotateY(dx); camera.rotateX(dy); camera.updateMatrixWorld();
  renderer.setRenderTarget(null); renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); }'''
IDPASS = '''([w, h]) => { const list = [], saved = [], tm = renderer.toneMapping, oe = renderer.outputEncoding; renderer.toneMapping = THREE.NoToneMapping; renderer.outputEncoding = THREE.LinearEncoding;
  scene.traverse(o => { if (!o.visible) return; if (o.isPoints || o.isSprite || o.isLine) { saved.push([o, 'vis', true]); o.visible = false; return; } if (!o.isMesh) return;
    const i = list.length + 1; list.push((o.name || '?') + ' | ' + ((Array.isArray(o.material) ? o.material[0] : o.material) || {}).name);
    const c = new THREE.Color(((i * 37) & 255) / 255, (((i * 37) >> 8) & 255) / 255, (16 + ((i * 91) % 224)) / 255);
    saved.push([o, 'mat', o.material]); o.material = new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, toneMapped: false });
    if (o.isInstancedMesh && o.instanceColor) { saved.push([o, 'ic', o.instanceColor]); o.instanceColor = null; } });
  const bg = scene.background; scene.background = new THREE.Color(0, 0, 0); camera.quaternion.copy(__SH.q); camera.updateMatrixWorld();
  renderer.setSize(w, h, false); renderer.render(scene, camera); const u = renderer.domElement.toDataURL('image/png');
  for (const [o, k, v] of saved.reverse()) { if (k === 'vis') o.visible = v; else if (k === 'mat') { o.material.dispose(); o.material = v; } else o.instanceColor = v; }
  scene.background = bg; renderer.toneMapping = tm; renderer.outputEncoding = oe; return [u, list]; }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': W, 'height': H}).new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + os.environ.get('HTML', ROOT + '/dist/bar-da-praia.html') + '?qa#' + place)
    pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    print('boot', pg.evaluate('window.__qaError || "ok"'), flush=True)
    px = FOV / H * np.pi / 180 * 0.3   # 0.3 px of head turn
    for name, v in views.items():
        pg.evaluate(SETUP, [v, W, H, FOV])
        J = [(0, 0), (1, 0), (0, 1), (-1, -1)]
        fr = [dec(pg.evaluate(SHOT, [dx * px, dy * px, W, H])) for dx, dy in J]
        # a well-filtered twin: supersampled, then a gaussian of ~0.5 output px before decimating (a plain box is not shift-stable itself)
        down = lambda a: np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(SS * 0.5)).resize((W, H), Image.BOX)).astype(np.float32)
        soft = lambda a: np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.5))).astype(np.float32)
        refs = [down(dec(pg.evaluate(SHOT, [dx * px, dy * px, W * SS, H * SS]))) for dx, dy in J]
        ref = refs[0]
        u, names = pg.evaluate(IDPASS, [W, H]); ids = dec(u).astype(np.int32)
        pg.evaluate('([w, h]) => { renderer.setSize(w, h, false); }', [W, H])
        F = np.stack(fr); E = np.stack([soft(f) for f in fr]) - np.stack(refs)   # the frame gets the same small blur, so only aliasing differs   # each frame's error against a supersampled frame from the same head pose
        score = E.std(0).mean(-1) * 2.0          # what changes in that error as the head moves 0.3 px: aliasing that crawls (well-filtered detail scores ~0)
        # id decode: only where the 3x3 neighbourhood is one colour (MSAA blends at edges are skipped)
        r, g, bb = ids[..., 0], ids[..., 1], ids[..., 2]; key = r + 256 * g + 65536 * bb
        same = np.ones_like(key, bool)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1): same &= np.roll(np.roll(key, dy, 0), dx, 1) == key
        lut = {}
        for i in range(1, len(names) + 1): lut[((i * 37) & 255) + 256 * (((i * 37) >> 8) & 255) + 65536 * (16 + ((i * 91) % 224))] = i
        hot = score > 6.0
        tally = {}
        ys, xs = np.nonzero(hot & same)
        for y, x in zip(ys, xs):
            i = lut.get(int(key[y, x]));
            nm = names[i - 1] if i else 'sky / custom shader'
            tally[nm] = tally.get(nm, 0) + float(score[y, x])
        Image.fromarray(F[0].astype(np.uint8)).save(f'/tmp/{pre}{name}_img.png')
        Image.fromarray(np.clip((F.max(0) - F.min(0)).mean(-1) * 3, 0, 255).astype(np.uint8)).save(f'/tmp/{pre}{name}_range.png')
        m = np.clip(score * 12, 0, 255).astype(np.uint8); over = (F[0] * 0.35).astype(np.uint8); over[..., 0] = np.maximum(over[..., 0], m); over[..., 1] = np.maximum(over[..., 1], (m * 0.6).astype(np.uint8))
        Image.fromarray(over).save(f'/tmp/{pre}{name}_map.png')
        tot = float(score[hot].sum())
        print(json.dumps({'view': name, 'hotPx': int(hot.sum()), 'hotPct': round(100 * hot.mean(), 2), 'meanScore': round(float(score.mean()), 2),
                          'top': [[k, round(100 * s / max(tot, 1e-6), 1)] for k, s in sorted(tally.items(), key=lambda t: -t[1])[:12]]}), flush=True)
    b.close()
print('errors', errs[:6])
