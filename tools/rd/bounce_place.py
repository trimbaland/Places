# R8 in a real place (Claude, v75): python3 tools/rd/bounce_place.py PLACE PREFIX CFG_JSON VIEWS_JSON  (see CLAUDE_GRAPHICS_QUEUE.md for the Exeter call)
# R8 in a real place: bake the probe grid from the real scene (direct light only: env maps, hemisphere and custom-shader glows off
# during the bake), attach to the room's materials, render matched views with the bounce off / on.
import base64, json, os, sys, time
from playwright.sync_api import sync_playwright
ROOT = '/home/claude/places'
place, pre = sys.argv[1], sys.argv[2]; cfg = json.loads(sys.argv[3]); views = json.loads(sys.argv[4])
W = int(os.environ.get('W', 960)); H = int(os.environ.get('H', 720))
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': W, 'height': H}).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))

    t0 = time.time(); pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    print('boot', round(time.time() - t0), pg.evaluate('window.__qaError || "ok"'), flush=True)
    pg.add_script_tag(path=ROOT + '/rd/R8/18_rd_bounce.js')   # parked outside the engine since v75

    info = pg.evaluate('''async (c) => {
      QUALITY.level = 'high'; applyQuality(); __qa.view({ hour: c.hour, spot: c.spot0 }); __qa.render(2);
      const box = new THREE.Box3(new THREE.Vector3(...c.rmin), new THREE.Vector3(...c.rmax)), mats = new Set(), hide = [];
      scene.updateMatrixWorld(true);
      scene.traverse(o => { if (!o.isMesh && !o.isPoints && !o.isSprite) return; const m = o.material;
        if (o.isPoints || o.isSprite || (m && (m.isShaderMaterial || m.blending === THREE.AdditiveBlending))) { if (o.visible) hide.push(o); return; }
        if (!m || Array.isArray(m) || !m.isMeshStandardMaterial || !m.onBeforeCompile) return;
        const bb = new THREE.Box3().setFromObject(o); if (bb.intersectsBox(box)) mats.add(m); });
      const setState = async st => { LOC._td && (LOC._td.mode = st ? 'on' : 'off'); __qa.render(2);
        window.__R8S = { hemi: [], env: [] };
        scene.traverse(o => { if (o.isHemisphereLight || o.isAmbientLight) { __R8S.hemi.push([o, o.intensity]); o.intensity = 0; } });
        const seen = new Set(); scene.traverse(o => { const m = o.material; if (o.isMesh && m && !Array.isArray(m) && !seen.has(m) && m.envMapIntensity !== undefined) { seen.add(m); __R8S.env.push([m, m.envMapIntensity, m.emissiveIntensity]); m.envMapIntensity = 0; m.emissiveIntensity = 0; } });
        hide.forEach(o => o.visible = false); };
      const undo = () => { if (!window.__R8S) return; __R8S.hemi.forEach(([o, i]) => o.intensity = i); __R8S.env.forEach(([m, e, k]) => { m.envMapIntensity = e; m.emissiveIntensity = k; }); hide.forEach(o => o.visible = true); };
      const wrap = async st => { undo(); await setState(st); };
      const t = performance.now(); const bk = await rdBounceBake(renderer, scene, { dims: c.dims, min: c.min, max: c.max, size: 16, setState: wrap, far: 30 }); undo();
      const g = rdBounceGrid(bk.pack, c.min, c.max); let n = 0; for (const m of mats) { try { if (rdBounceAttach(m, g, { key: 'r8' })) n++; } catch (e) { } }
      window.R8G = g; const p0 = renderer.info.programs.length; renderer.compile(scene, camera);
      return { bakeMs: Math.round(bk.bakeMs), captures: bk.captures, peak: bk.peak, mats: n, hidden: hide.length, newPrograms: renderer.info.programs.length - p0, scale: bk.pack.scale };
    }''', cfg)
    print(info, flush=True)
    for name, v in views.items():
        for k in cfg['strengths']:
            u = pg.evaluate('([v, k]) => { __qa.view(v); LOC._td && (LOC._td.mode = v.td ? "on" : "off"); __qa.render(3); R8G.set(v.td ? 1 : 0, k); return __qa.render(2); }', [v, k])
            open(f'/tmp/{pre}{name}_{k}.jpg', 'wb').write(base64.b64decode(u.split(',')[1])); print('shot', name, k, flush=True)
    b.close()
print('errors', errs[:6])
