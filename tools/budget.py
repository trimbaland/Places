# Headset budget check (v84). Boots a place and, from every seat and the first spot, draws one headset eye
# (960x960, 90 degrees, about the Quest 3S's density) under SwiftShader the way the headset does: no bloom, standard
# quality (1024 shadow map, as on the Quest), the sky from its cache, the 4-read shadow filter, water softened (uSoft
# 1.9). Each view is timed against SS Aurora's views drawn the same way. Aurora is the reference: on the Quest 3S it held
# 72 Hz with the eyes at 0.74, about 1.35x the 13.9 ms budget at full resolution (see CLAUDE.md "Headset budget rules").
# SwiftShader's time tracks per-pixel work (shader maths and texture reads), which the cost maps showed is what limits
# the Quest. Also reports triangles and draw calls per eye and the point lights. A place passes when every viewpoint's
# estimate is under 1.0 budget and inside the caps.
# usage: python3 tools/budget.py PLACE [PLACE2 ...]
#   env REF=aurora   N=5 frames per view   HOUR=h (default: QA hour 16:00)
#   BREAK=1          also time each material off in turn at the worst view (what to cut first)
#   BREAK=spot-id    the same at that view
#   REF_HOUR=h       override reference hour (empty = reference's normal QA hour (16:00))
#   ALL_SPOTS=1      measure every target viewpoint, not only the seats and first spot
#   PRE='js'         run before measuring (A/B experiments)
#   LEAN=0          the ordinary shaders instead of the headset's own (18_lean.js, v125); SS Aurora, the reference, is always timed with the ordinary ones, as when its cost was measured
#   REF_MS=n        skip timing the reference (a number this machine printed a moment ago)
#   QS='&bake=1'     extra query string for the measured places (not the reference)
import os, sys, json
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REF = os.environ.get('REF', 'aurora'); N = int(os.environ.get('N', 5)); BRK = os.environ.get('BREAK', '')
HOUR = os.environ.get('HOUR', ''); PRE = os.environ.get('PRE', ''); QS = os.environ.get('QS', '') + ('' if os.environ.get('LEAN') == '0' else '&lean=1')   # QS='&bake=1': extra query (R9 round 5)
REF_HOUR = os.environ.get('REF_HOUR', HOUR); ALL_SPOTS = os.environ.get('ALL_SPOTS') == '1'
REF_X = 1.35          # Aurora's measured cost on the Quest at full resolution, in budgets
CAP = dict(tris=350000, calls=150, lights=6)
JS = r"""async ([N, BRK, HOUR, PRE, ALL_SPOTS]) => {
  QUALITY.level = 'standard'; applyQuality(); window.__skyB = 1; window.__soft = 1.9; window.__lite = 1; SHU.uLite.value = 1;
  if (typeof shadowLite === 'function') shadowLite(1);
  if (PRE) { try { (0, eval)(PRE); } catch (e) { return { err: 'PRE: ' + e }; } }
  const gl = renderer.getContext(), px = new Uint8Array(4);
  renderer.setPixelRatio(1); renderer.setSize(960, 960, false);
  const setCam = () => { camera.fov = 90; camera.aspect = 1; camera.updateProjectionMatrix(); };
  const frame = () => { skyCubeStep(); renderer.setRenderTarget(null); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); };
  const time = (n) => { const t = []; for (let i = 0; i < n; i++) { const t0 = performance.now(); frame(); t.push(performance.now() - t0); } t.sort((a, b) => a - b); return t[Math.floor(t.length / 2)]; };
  const count = () => { const I = renderer.info; I.autoReset = false; I.reset(); renderer.render(scene, camera); const r = { tris: I.render.triangles, calls: I.render.calls }; I.autoReset = true; return r; };
  const go = (s) => { const v = { spot: s.id }; if (HOUR) v.hour = +HOUR; __qa.view(v); setCam(); __qa.render(2); setCam();
    skyBigStep('qa'); renderer.shadowMap.needsUpdate = true; frame(); frame(); renderer.shadowMap.autoUpdate = false; };
  const spots = SPOTS.filter(s => ALL_SPOTS || s.seat || s === SPOTS[0]);
  const out = [];
  for (const s of spots) { go(s); const ms = time(N); out.push(Object.assign({ spot: s.id, ms }, count())); renderer.shadowMap.autoUpdate = true; }
  let pl = 0; scene.traverse(o => { if (o.isPointLight || o.isSpotLight) pl++; });
  const res = { views: out, lights: pl };
  if (BRK) {
    const s = BRK === '1' ? spots[out.reduce((a, v, i) => v.ms > out[a].ms ? i : a, 0)] : SPOTS.find(x => x.id === BRK);
    go(s); const base = time(N + 2), A = new Map();
    const mats = o => Array.isArray(o.material) ? o.material : [o.material];
    scene.traverse(o => { if (!(o.isMesh || o.isPoints || o.isLine) || !o.visible || !o.material) return; let p = o.parent, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (!vis) return;
      for (const m of mats(o)) { if (!m) continue; let ck = ''; try { ck = m.customProgramCacheKey ? String(m.customProgramCacheKey()) : ''; } catch (e) { }
        const k = o === skyMesh ? 'SKY' : (m.name || (ck.startsWith('bp') ? ck.slice(2, 40) : '') || o.name || (m.type + ':' + m.uuid.slice(0, 4)));
        const e = A.get(k) || { objs: new Set(), t: m.type, tris: 0, tr: !!m.transparent }; if (!e.objs.has(o)) { e.objs.add(o); const g = o.geometry; e.tris += g ? ((g.index ? g.index.count : (g.attributes.position ? g.attributes.position.count : 0)) / 3) * (g.isInstancedBufferGeometry ? (g.instanceCount || 1) : (o.isInstancedMesh ? o.count : 1)) : 0; } A.set(k, e); } });
    const rows = [];
    for (const [k, e] of A) { const objs = [...e.objs]; objs.forEach(o => o.visible = false); const t = time(N); objs.forEach(o => o.visible = true);
      rows.push({ k, t: e.t, tr: e.tr, n: objs.length, tris: Math.round(e.tris), tm: t, names: [...new Set(objs.map(o => o.name).filter(Boolean))].slice(0, 3).join(',') }); }
    // savings are measured against the median of all the runs (most materials cost nothing measurable), which is steadier than one base run
    const med = rows.map(r => r.tm).sort((a, b) => a - b)[rows.length >> 1] || base; rows.forEach(r => r.save = med - r.tm);
    rows.sort((a, b) => b.save - a.save); res.brk = { spot: s.id, base, rows: rows.slice(0, 24), tri: [...rows].sort((a, b) => b.tris - a.tris).slice(0, 8) };
  }
  return res;
}"""
def run(b, place, brk='', qs='', hour=HOUR, all_spots=ALL_SPOTS):
    pg = b.new_page(viewport={'width': 960, 'height': 960})
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa' + qs + '#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    r = pg.evaluate(JS, [N, brk, hour, PRE, all_spots]); pg.close()
    if r.get('err'): raise SystemExit(r['err'])
    return r
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    rms = float(os.environ.get('REF_MS', 0)) or max(v['ms'] for v in run(b, REF, hour=REF_HOUR, all_spots=False)['views'])
    print(f'reference {REF}: {rms:.0f} ms SwiftShader = {REF_X} budgets (its heaviest view)', flush=True)
    summary = []
    for place in sys.argv[1:]:
        r = run(b, place, BRK, QS); fail = []
        print(f'\n{place}: point lights {r["lights"]}' + ('  OVER (cap %d)' % CAP['lights'] if r['lights'] > CAP['lights'] else ''))
        worst = 0
        for v in r['views']:
            est = v['ms'] / rms * REF_X; flags = []
            if est > 1.0: flags.append('cost %.2fx' % est)
            if v['tris'] > CAP['tris']: flags.append('tris')
            if v['calls'] > CAP['calls']: flags.append('calls')
            print(f"  {v['spot']:<14} {est:4.2f} budgets ({est * 13.9:5.1f} ms)  tris {v['tris']:>8}  calls {v['calls']:>4}  {'OVER: ' + ', '.join(flags) if flags else 'ok'}")
            worst = max(worst, est)
            if flags: fail.append(v['spot'])
        ok = not fail and r['lights'] <= CAP['lights']
        print(f'  {"PASS" if ok else "FAIL"}  (worst {worst:.2f})', flush=True); summary.append((place, worst, r['lights'], ok))
        if r.get('brk'):
            B = r['brk']; print(f"  breakdown at {B['spot']} ({B['base'] / rms * REF_X:.2f} budgets): budgets saved by hiding each material")
            for x in B['rows']:
                print(f"    {x['save'] / rms * REF_X:+5.2f}  {x['k'][:34]:<34} {x['t'][:14]:<14} {'T ' if x['tr'] else '  '}n{x['n']:<4} tris {x['tris']:>7}  {x['names'][:40]}", flush=True)
            print('  most triangles: ' + ', '.join(f"{x['k'][:20]} {x['tris'] // 1000}k" for x in B.get('tri', [])))
    if len(summary) > 1:
        print('\nsummary'); [print(f'  {p:<12} {w:4.2f}  lights {l:<3} {"PASS" if o else "FAIL"}') for p, w, l, o in summary]
