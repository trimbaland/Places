# What could a hand pick up here? Lists the small separate things within reach of every seat (and of the given points), from the merged
# geometry itself, with the box that HAND_PLACES (18_hands_places.js) needs, and saves a look at each seat's table.
# usage: python3 tools/handsurvey.py place[,place] OUTDIR [reach_m]      (one browser, ~40 s a place)
import sys, os, json, base64
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PL = sys.argv[1].split(','); OUT = sys.argv[2]; R = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0; os.makedirs(OUT, exist_ok=True)
JS = r"""(R) => { const eyes = []; for (const s of SPOTS) if (s.seat) eyes.push([s.id, s.p[0], s.y, s.p[1]]); for (const s of (LOC.seats ? LOC.seats() : [])) if (!s.spot) { const q = s.pose(); eyes.push(['seat:' + s.id, q.p[0], q.y, q.p[1]]); }
  const near = (x, y, z) => eyes.some(e => Math.abs(x - e[1]) < R && Math.abs(z - e[3]) < R && y < e[2] + 0.2 && y > e[2] - 1.0), P = [], v = new THREE.Vector3();
  scene.updateMatrixWorld(true); scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.position) return; const A = o.geometry.attributes.position, I = o.geometry.index, n = I ? I.count : A.count, par = new Map(), key = new Int32Array(A.count).fill(-1), ids = new Map();
    const W = new Float32Array(A.count * 3), hit = new Uint8Array(A.count); let any = 0; for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(o.matrixWorld); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; if (near(v.x, v.y, v.z)) { hit[i] = 1; any = 1; } } if (!any) return;
    const f = []; const find = a => { while (f[a] !== a) a = f[a] = f[f[a]]; return a; }; const kid = i => { if (key[i] >= 0) return key[i]; const k = Math.round(W[i * 3] * 2000) + '_' + Math.round(W[i * 3 + 1] * 2000) + '_' + Math.round(W[i * 3 + 2] * 2000); let q = ids.get(k); if (q === undefined) { q = f.length; f.push(q); ids.set(k, q); } return key[i] = q; };
    const T = []; for (let t = 0; t < n; t += 3) { const a = I ? I.array[t] : t, b = I ? I.array[t + 1] : t + 1, c = I ? I.array[t + 2] : t + 2; if (!(hit[a] || hit[b] || hit[c])) continue; const x = find(kid(a)), y = find(kid(b)); f[y] = x; const z = find(kid(c)); f[z] = find(x); T.push(a, b, c); }
    const B = new Map(); for (const i of T) { const r = find(kid(i)); let b = B.get(r); if (!b) B.set(r, b = { a: [9e9, 9e9, 9e9], b: [-9e9, -9e9, -9e9], n: 0 }); b.n++; for (let k = 0; k < 3; k++) { b.a[k] = Math.min(b.a[k], W[i * 3 + k]); b.b[k] = Math.max(b.b[k], W[i * 3 + k]); } }
    for (const b of B.values()) if (Math.max(b.b[0] - b.a[0], b.b[1] - b.a[1], b.b[2] - b.a[2]) < 0.46) P.push({ a: b.a, b: b.b, m: [(o.material.name || o.name || '').replace('MATS.', '') + (o.parent !== scene ? '*' : '')], n: b.n / 3 }); });
  let ch = true; while (ch) { ch = false; for (let i = 0; i < P.length; i++) for (let j = P.length - 1; j > i; j--) { const p = P[i], q = P[j]; let ok = true; for (let k = 0; k < 3; k++) if (p.a[k] - 0.0005 > q.b[k] || q.a[k] - 0.0005 > p.b[k]) ok = false; if (!ok) continue; const a = p.a.map((x, k) => Math.min(x, q.a[k])), b = p.b.map((x, k) => Math.max(x, q.b[k])); if (Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]) > 0.6) continue; p.a = a; p.b = b; p.n += q.n; for (const m of q.m) if (!p.m.includes(m)) p.m.push(m); P.splice(j, 1); ch = true; } }
  const r = x => +x.toFixed(3); return eyes.map(e => ({ seat: e[0], eye: e.slice(1).map(r), parts: P.map(p => ({ c: p.a.map((x, k) => r((x + p.b[k]) / 2)), s: p.a.map((x, k) => r(p.b[k] - x)), m: p.m.join(','), n: p.n })).filter(p => Math.max(...p.s) > 0.035 && Math.hypot(p.c[0] - e[1], p.c[2] - e[3]) < R && p.c[1] < e[2] + 0.2 && p.c[1] > e[2] - 0.95).map(p => Object.assign({ d: r(Math.hypot(p.c[0] - e[1], p.c[1] - e[2], p.c[2] - e[3])) }, p)).sort((a, b) => a.d - b.d).slice(0, 40) })); }"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for place in PL:
        pg = b.new_context(viewport={'width': 900, 'height': 700}).new_page()
        pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
        pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=500)
        d = pg.evaluate(JS, R); f = open(f'{OUT}/{place}.txt', 'w')
        for s in d:
            print(place, s['seat'], s['eye'], file=f)
            for q in s['parts']: print('   d', q['d'], 'c', q['c'], 's', q['s'], q['m'], q['n'], file=f)
        for i, s in enumerate(d[:6]):
            e = s['eye']; q = [x for x in s['parts'] if x['c'][1] > e[1] - 0.7][:12]; t = [sum(x['c'][k] for x in q) / len(q) for k in range(3)] if q else [e[0], e[1] - 0.5, e[2] - 0.6]
            u = pg.evaluate('([p, l]) => { __qa.view({pos: p, look: l, hour: 15.5}); camera.fov = 62; camera.updateProjectionMatrix(); __qa.render(2); return __qa.render(1); }', [e, t]); open(f"{OUT}/{place}_{i}_{s['seat'].replace(':', '-')}.jpg", 'wb').write(base64.b64decode(u.split(',')[1]))
        f.close(); pg.close(); print(place, len(d), flush=True)
    b.close()
