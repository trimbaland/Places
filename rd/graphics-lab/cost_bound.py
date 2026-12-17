# What the engine's standard shading costs per pixel at one headset view (v84): times one eye (960x960, 90 deg) with
# parts of every lit material switched off in turn (env map, normal maps, roughness maps, shadows, point lights,
# dithering, all the place's custom shader code). usage: python3 tools/costab.py PLACE SPOT
import os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
place, spot = sys.argv[1], sys.argv[2]; HOUR = float(os.environ.get('HOUR', '-1'))
JS = r"""async ([spot, HOUR]) => {
  QUALITY.level = 'standard'; applyQuality(); window.__skyB = 1; window.__soft = 1.9; window.__lite = 1; SHU.uLite.value = 1; if (typeof shadowLite === 'function') shadowLite(1);
  const gl = renderer.getContext(), px = new Uint8Array(4); renderer.setPixelRatio(1); renderer.setSize(960, 960, false);
  const setCam = () => { camera.fov = 90; camera.aspect = 1; camera.updateProjectionMatrix(); };
  __qa.view(HOUR >= 0 ? { spot, hour: HOUR } : { spot }); setCam(); __qa.render(2); setCam(); skyBigStep('qa');
  const frame = () => { renderer.setRenderTarget(null); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  const time = () => { frame(); frame(); const t = []; for (let i = 0; i < 5; i++) { const t0 = performance.now(); frame(); t.push(performance.now() - t0); } t.sort((a, b) => a - b); return t[2]; };
  renderer.shadowMap.autoUpdate = false;
  const M = new Set(); scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m && M.add(m)); });
  const std = [...M].filter(m => m.isMeshStandardMaterial);
  const swap = (key, val) => { const old = std.map(m => m[key]); std.forEach(m => { m[key] = val; m.needsUpdate = true; }); return () => std.forEach((m, i) => { m[key] = old[i]; m.needsUpdate = true; }); };
  const out = []; const base = time(); out.push(['base', base]);
  const T = (name, f) => { let undo = () => {}; try { undo = f(); const t = time(); undo(); out.push([name, t]); } catch (e) { try { undo(); } catch (e2) { } out.push([name + ' (failed)', NaN]); } };
  T('no env map', () => swap('envMap', null));
  T('no normal maps', () => swap('normalMap', null));
  T('no roughness maps', () => swap('roughnessMap', null));
  T('no colour maps', () => swap('map', null));
  T('no receive shadow', () => { const L = []; scene.traverse(o => { if (o.receiveShadow) { L.push(o); o.receiveShadow = false; } }); std.forEach(m => m.needsUpdate = true); return () => { L.forEach(o => o.receiveShadow = true); std.forEach(m => m.needsUpdate = true); }; });
  T('no point lights', () => { const L = []; scene.traverse(o => { if (o.isPointLight && o.visible) { L.push(o); o.visible = false; } }); return () => L.forEach(o => o.visible = true); });
  T('no dithering', () => swap('dithering', false));
  T('no custom code', () => { const old = std.map(m => [m.onBeforeCompile, m.customProgramCacheKey]); std.forEach(m => { m.onBeforeCompile = () => {}; m.customProgramCacheKey = () => 'plain' ; m.needsUpdate = true; }); return () => std.forEach((m, i) => { m.onBeforeCompile = old[i][0]; m.customProgramCacheKey = old[i][1]; m.needsUpdate = true; }); });
  const flag = (k) => () => { window[k] = 1; window.__pk = k; std.forEach(m => m.needsUpdate = true); return () => { delete window[k]; window.__pk = ''; std.forEach(m => m.needsUpdate = true); }; };
  T('combined no rooms/site/points', () => { const L=[]; scene.traverse(o=>{if((o.isPointLight||o.isSpotLight)&&o.visible){L.push(o);o.visible=false;}}); window.__noRooms=1; window.__noSite=1; window.__pk='r9-combined'; std.forEach(m=>m.needsUpdate=true); return ()=>{delete window.__noRooms;delete window.__noSite;window.__pk='';L.forEach(o=>o.visible=true);std.forEach(m=>m.needsUpdate=true);}; });
  T('no rooms', flag('__noRooms')); T('no site maps', flag('__noSite')); T('no haze', flag('__noHaze')); T('no spec AA', flag('__noSpecAA')); T('no place code', flag('__noPlace'));
  T('no transparent', () => { const L = []; scene.traverse(o => { if (o.visible && o.material && !Array.isArray(o.material) && o.material.transparent) { L.push(o); o.visible = false; } }); return () => L.forEach(o => o.visible = true); });
  T('no tone map + grade', () => { const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; [...M].forEach(m => m.needsUpdate = true); return () => { renderer.toneMapping = tm; [...M].forEach(m => m.needsUpdate = true); }; });
  { // a depth-only pass first, then the scene shades only the surfaces that show (measures overdraw)
    const dm = new THREE.MeshBasicMaterial({ colorWrite: false }); const t0 = performance.now(); const t = []; for (let i = 0; i < 5; i++) { const a = performance.now(); renderer.setRenderTarget(null); renderer.clear();
      scene.overrideMaterial = dm; const ac = renderer.autoClear; renderer.autoClear = false; renderer.render(scene, camera); scene.overrideMaterial = null; renderer.render(scene, camera); renderer.autoClear = ac; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a); }
    t.sort((a, b) => a - b); out.push(['depth prepass', t[2]]); }
  T('basic materials', () => { const L = []; scene.traverse(o => { if (o.isMesh && o.material && o.material.isMeshStandardMaterial) { L.push([o, o.material]); const b = new THREE.MeshBasicMaterial({ color: o.material.color, map: o.material.map }); o.material = b; } }); return () => L.forEach(([o, m]) => o.material = m); });
  return out;
}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 960, 'height': 960})
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    if pg.evaluate('window.__qaError || null'): raise RuntimeError('Places boot failed')
    r = pg.evaluate(JS, [spot, HOUR]); base = r[0][1]
    for n, t in r: print(f'{n:<20} {t:7.0f} ms  {100 * (t - base) / base:+5.0f} %')
