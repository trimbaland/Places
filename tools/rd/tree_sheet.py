# python3 tools/rd/tree_sheet.py OUTDIR [species,...]  (Claude, v75). All R6 species in one boot: each at 5 m and 15 m, headset density (960x720, fov 36) and phone, with the engine's renderer.
import base64, json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path('/home/claude/places'); OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
SPEC = sys.argv[2] if len(sys.argv) > 2 else 'all'
with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 960, 'height': 720}); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=str(ROOT / 'vendor/three.min.js'), content_type='application/javascript'))
    t = time.time(); pg.goto((ROOT / 'dist/bar-da-praia.html').as_uri() + '?qa#santorini'); pg.wait_for_function('window.__qa?.ready || window.__qaError', timeout=600000)
    print('boot', round(time.time() - t), pg.evaluate('window.__qaError || "ok"'), flush=True)
    pg.add_script_tag(path=str(ROOT / 'rd/R6/18_rd_tree.js'))   # parked outside the engine since v75
    sp = pg.evaluate('Object.keys(RD_TREE_SPEC)') if SPEC == 'all' else SPEC.split(',')
    pg.evaluate('''(sp) => {
      const S = new THREE.Scene(); S.background = new THREE.Color(0x9fb8cc);
      S.add(new THREE.HemisphereLight(0xcfe2ff, 0x6b5f4c, 0.9));
      const sun = new THREE.DirectionalLight(0xffe2c4, 2.6); sun.position.set(6, 10, 7); sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = -12; c.right = 12; c.top = 12; c.bottom = -12; c.near = 1; c.far = 40; S.add(sun); S.add(sun.target);
      const gm = new THREE.MeshStandardMaterial({ color: 0x8a7f62, roughness: 1 }); const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), gm); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; S.add(gr);
      const G = {}; for (const s of sp) { const g = new THREE.Group(); const B = new Builder(); const h = /Palm/.test(s) ? 7 : s === 'italianCypress' ? 9 : /orange|lemon/.test(s) ? 3 : 6;
        const info = kitTree(B, 0, 0, 0, { species: s, h, seed: 87, lod: 'near' }); B.build(g, 'rdT_' + s);
        const gm2 = new THREE.Group(); const B2 = new Builder(); kitTree(B2, 0, 0, 0, { species: s, h, seed: 87, lod: 'mid' }); B2.build(gm2, 'rdTm_' + s);
        g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); gm2.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
        S.add(g); S.add(gm2); G[s] = { near: g, mid: gm2, h, tris: info.triangles }; }
      window.TS = { S, G, cam: new THREE.PerspectiveCamera(36, 4 / 3, 0.05, 500) };
    }''', sp)
    for s in sp:
        for (W, H, F, tag) in [(960, 720, 36, 'hmd'), (412, 860, 50, 'phone')]:
            for d, lod in [(5, 'near'), (15, 'near'), (40, 'mid')]:
                if tag == 'phone' and d == 40: continue
                u = pg.evaluate('''([s, W, H, F, d, lod]) => { const { S, G, cam } = TS; renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setRenderTarget(null);
                  for (const k in G) { G[k].near.visible = k === s && lod === 'near'; G[k].mid.visible = k === s && lod === 'mid'; }
                  const h = G[s].h; cam.aspect = W / H; cam.fov = F; cam.position.set(d * 0.45, 1.6, d); cam.lookAt(0, d < 10 ? h * 0.55 : h * 0.5, 0); cam.updateProjectionMatrix();
                  renderer.shadowMap.needsUpdate = true; renderer.render(S, cam); renderer.render(S, cam); return renderer.domElement.toDataURL('image/jpeg', 0.9); }''', [s, W, H, F, d, lod])
                (OUT / f'{s}_{tag}_{d}m.jpg').write_bytes(base64.b64decode(u.split(',')[1]))
        print('done', s, flush=True)
    b.close()
print('errors', errs[:8])
