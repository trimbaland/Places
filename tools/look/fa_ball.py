# The lost ball played through, with Caio's film really decoded: python3 tools/look/fa_ball.py [over|look|alone|lazy|crowd] [PREFIX]   (over = you throw every ball back; lazy = you never touch it; crowd = all the men decoded and the beach full, from the third ball on)
# Prints what he says and where he is, checks the ends, and saves /tmp/PREFIX<mode>_<n>.jpg at the moments that matter.
import base64, os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); mode = sys.argv[1] if len(sys.argv) > 1 else 'over'; pre = sys.argv[2] if len(sys.argv) > 2 else 'fab_'; errs = []
JS = '''async ([mode]) => { const w = ms => new Promise(r => setTimeout(r, ms)), K = FAM, B = FA.bl, C = faCaioM(), log = [], pics = [], F = 12; const crowd = mode === 'crowd'; window.__men = mode === 'lazy' || crowd ? 'over' : mode; __qa.view({ spot: 'fa-chair', hour: 17.95 }); SCENV.QA = 0;
 for (let i = 0; i < 600 && (!K.all || K.men.some(m => m.film && !m.film.ok && !m.film.why)); i++) await w(50);
 const only = new Set(['caio']), snap = window.faSnap; faSnap = () => false; for (const m of K.men) if (!crowd && !only.has(m.c.n) && m.film) { m.film.step = () => { }; if (m.st === 'off') m.t = 1e9; }       // the others hold still: only his film is decoded, or this takes an hour
 let last = '', t = 0, n = 0, h = 17.95, shots = {}; ENV.time = 1000; VOX.until = 0; VOX.log.length = 0; const rate = 0.0055, T = mode === 'over' ? 235 : crowd ? 75 : 120; if (mode === 'over') B.t = 12; if (crowd) { B.n = 2; B.t = 24; for (const m of K.men) if (m.st === 'off' && m.c.at && m !== C) m.t = -1; K.due = 0; }
 const shot = k => { if (shots[k]) return; shots[k] = 1; const a = faMenUpdate, b = faLifeUpdate, c = faBallStep; faMenUpdate = faLifeUpdate = faBallStep = () => { }; let u; for (let i = 0; i < 2; i++) u = __qa.render(1); faMenUpdate = a; faLifeUpdate = b; faBallStep = c; pics.push([k, u]); };
 for (; t < T; t += 1 / F) { ENV.time += 1 / F; h += rate / F; ENV.hour = h; const v0 = VOX.log.length; faBallStep(1 / F); faMenUpdate(1 / F); { const L = crowd ? K.men.filter(m => m.film && m.film.ok && m.st !== 'off') : [C]; for (let j = 0; j < 60 && L.some(m => m.st !== 'off' && m.film.ok && m.film.fed > 0 && m.film.out < m.film.clk - 1.5); j++) { await w(3); L.forEach(m => m.film.step(0)); } }
  if (B.ph === 'rest' && mode !== 'lazy' && B.t > 4) { if (B.n < 3 || C.st === 'here' && !shots.near) { if (B.n === 3) shot('near'); if (mode !== 'look' || t > 30) LOC.action('faBall'); } }
  if (VOX.log.length > v0) log.push(t.toFixed(0) + 's ' + h.toFixed(2) + 'h says ' + VOX.log.slice(v0) + ' caio ' + C.st + ' x' + C.x.toFixed(1) + ' z' + C.z.toFixed(1));
  const s = B.ph + '/' + C.st; if (s !== last) { log.push(t.toFixed(0) + 's ball ' + B.ph + ' n' + B.n + ', caio ' + C.st + ' ' + C.spot + (crowd ? ' | ' + K.men.filter(m => m.st !== 'off' && m.c.at).map(m => m.c.n + ' ' + m.st + (m.going ? '*' : '')).join(', ') : '')); last = s; }
  if (B.ph === 'rest' && B.n === 1 && B.t > 1) shot('rest'); if (C.st === 'come' && C.s < 9) shot('coming'); if (B.ph === 'his' && B.t > 1) shot('his'); if (B.sun && C.st === 'here') shot('sun'); if (C.st === 'leave' && C.s > 5) shot('leave'); }
 return { log, pics, alone: VOX.log.length }; }'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_context(viewport={'width': 800, 'height': 560}).new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript')); pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#farme'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=500); print('boot', pg.evaluate('window.__qaError || "ok"'), flush=True)
    r = pg.evaluate(JS, [mode]); print('\n'.join(r['log'])); print('lines spoken', r['alone'], 'errors', errs[:5])
    for k, u in r['pics']: open(f'/tmp/{pre}{mode}_{k}.jpg', 'wb').write(base64.b64decode(u.split(',')[1]))
    b.close()
