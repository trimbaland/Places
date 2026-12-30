# The headset's lean shaders (18_lean.js) against the ordinary ones, on one loaded page (no load-to-load noise): the same headset eye as budget.py (960x960, 90 degrees,
# SwiftShader). Prints each viewpoint's time in budgets (REF_MS = SS Aurora's heaviest view on this machine from budget.py, 1.35 budgets), how far the two pictures differ
# (mean and 99.9th percentile, 8-bit steps), and writes /tmp/lean_<place>.jpg: ordinary, lean, difference x 8.
# usage: REF_MS=1728 python3 tools/leantest.py PLACE[:spot,spot2] [PLACE2 ...]     (the places load side by side, three at a time, then are timed one after the other)
#   env HOUR=h  N=3 (the fastest counts)  A='js' / B='js' run before the first / second round (any other A/B; DIST=folder of another build; LEANA=1 keeps lean on in both, LEANA=2 times the lean shaders alone, INIT='js' runs before boot)
import os, sys, io, base64
import asyncio, time
from playwright.async_api import async_playwright
from PIL import Image
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); places = [(a.split(':')[0], a.split(':')[1].split(',') if ':' in a else []) for a in sys.argv[1:]]; E = os.environ.get
REF = float(E('REF_MS', 1728))
JS = r"""async ([want, HOUR, N, LEANA, A, B]) => { QUALITY.level = 'standard'; applyQuality(); window.__skyB = 1; window.__soft = 1.9; window.__lite = 1; SHU.uLite.value = 1; shadowLite(1);
  const gl = renderer.getContext(), px = new Uint8Array(4), out = [], per = (o, f) => { if (o.material) [].concat(o.material).forEach(m => m && f(m)); }; renderer.setPixelRatio(1); renderer.setSize(960, 960, false); const cam = () => { camera.fov = 90; camera.aspect = 1; camera.updateProjectionMatrix(); };
  const frame = () => { skyCubeStep(); renderFrameQA(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }; window.renderFrameQA = () => { renderer.setRenderTarget(null); renderer.render(scene, camera); };
  const flip = on => { LEAN.on = on; window.__salt = on ? '' : 'plain'; const M = new Set(); scene.traverse(o => per(o, m => M.add(m))); if (on) leanEnvStep(envRT);
    for (const m of M) { if (!Object.prototype.hasOwnProperty.call(m, '__ck')) { const ck = m.customProgramCacheKey.bind(m); m.__ck = 1; m.customProgramCacheKey = () => ck() + (window.__salt || ''); } m.needsUpdate = true; } };
  const spots = SPOTS.filter(s => want.length ? want.includes(s.id) : s.seat || s === SPOTS[0]);
  const round = (js, key) => { if (js) (0, eval)(js); [spots[0]].concat(spots).forEach((s, j) => { const i = Math.max(0, j - 1), v = { spot: s.id }; if (HOUR) v.hour = +HOUR; __qa.view(v); cam(); __qa.render(1); cam(); skyBigStep('qa'); renderer.shadowMap.needsUpdate = true; frame(); frame(); renderer.shadowMap.autoUpdate = false;
      const t = []; for (let k = 0; k < N; k++) { const t0 = performance.now(); frame(); t.push(performance.now() - t0); } t.sort((a, b) => a - b); const I = renderer.info; I.autoReset = false; I.reset(); renderFrameQA(); const c = [I.render.triangles, I.render.calls]; I.autoReset = true;
      renderFrameQA(); (out[i] = out[i] || { id: s.id })[key] = { ms: t[0], c, img: renderer.domElement.toDataURL('image/png') }; renderer.shadowMap.autoUpdate = true; }); };
  if (LEANA === 2) { round(B, 'b'); for (const v of out) v.a = v.b; return { out, n: LEAN.n, sites: LEAN.sites }; }
  if (!LEANA) flip(false); round(A, 'a'); if (!LEANA) flip(true); round(B, 'b'); return { out, n: LEAN.n, sites: LEAN.sites }; }"""
async def load(p, place, sem):
    b = await p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = await b.new_page(viewport={'width': 320, 'height': 320}); err = []; pg.on('console', lambda m: err.append(m.text[:600]) if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: err.append(str(e)[:300]))
    await pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    if E('INIT'): await pg.add_init_script(E('INIT'))
    await pg.goto('file://' + E('DIST', ROOT + '/dist') + '/bar-da-praia.html?qa&lean=1#' + place); await pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=300)
    return b, pg, err
im = lambda u: np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')).astype(int)
def report(place, r, err):
    rows = []; print(f'\n{place}: sites {r.get("sites")} shaders swapped {r["n"]}, messages {[e for e in err if "GL Driver" not in e][:4]}')
    for v in r['out']:
        x, y = v['a'], v['b']; P, Q = im(x['img']), im(y['img']); d = np.abs(P - Q); rows.append(np.hstack([P, Q, np.clip(d * 8, 0, 255)]))
        print(f"{place:<10} {v['id']:<12} {x['ms'] / REF * 1.35:5.2f} -> {y['ms'] / REF * 1.35:5.2f} budgets ({100 * (y['ms'] / x['ms'] - 1):+4.0f} %)  tris {y['c'][0]:>7} calls {y['c'][1]:>4}   picture: mean {d.mean():.2f}, 99.9 % under {np.percentile(d, 99.9):.0f}, shift {(Q - P).mean():+.2f}", flush=True)
    s = Image.fromarray(np.vstack(rows).astype('uint8')); s = s.resize((1440, 480 * len(rows))); s.save(f'/tmp/lean_{place}.jpg', quality=88)
async def main():
    async with async_playwright() as p:
        for i in range(0, len(places), 3):
            G = places[i:i + 3]; t = time.time(); L = await asyncio.gather(*[load(p, k, None) for k, _ in G]); print(f'loaded in {time.time() - t:.0f} s', flush=True)
            for (k, want), (b, pg, err) in zip(G, L):
                try: report(k, await pg.evaluate(JS, [want, E('HOUR', ''), int(E('N', 3)), int(E('LEANA', 0)), E('A', ''), E('B', '')]), err)
                except Exception as e: print(k, 'failed', str(e)[:300], err[:3], flush=True)
                await b.close()
asyncio.run(main())
