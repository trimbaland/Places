# The standard review sheet for a place (v85): what a builder must look at before handing a place over.
# For every viewpoint: ahead, behind and looking down, at three times of day (afternoon, sunset, night), rendered by the
# real app in a browser (SwiftShader), plus the headset budget check. Writes OUT/<place>_<time>.jpg (one labelled sheet
# per time: a row per viewpoint, columns ahead / behind / down), OUT/<place>_budget.txt and OUT/<place>_errors.txt.
# usage: python3 tools/review_place.py PLACE [OUT=review] [--no-budget]
#   env WEATHER=rain|snow|partly|clear (default: the place's own, LOC.weather0, else clear); W, H per view (default 640x480)
# Runs in GitHub Actions on every push to a lab-place-* branch (.github/workflows/place-review.yml).
import base64, io, os, sys, json, subprocess
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
place = sys.argv[1]; OUT = next((a for a in sys.argv[2:] if not a.startswith('--')), 'review'); os.makedirs(OUT, exist_ok=True)
W = int(os.environ.get('W', 640)); H = int(os.environ.get('H', 480))
TIMES = [('afternoon', {'rel': -180}), ('sunset', {'rel': 0}), ('night', {'rel': 120})]
# Cappadocia's defining moment is sunrise, not sunset.
if place == 'cappadocia':
    TIMES.insert(0, ('sunrise', {'hour': 6.075}))
JS = r"""([spot, t, weather, dir]) => {
  const s = SPOTS.find(q => q.id === spot); const v = Object.assign({}, t); if (weather) v.weather = weather;
  QUALITY.level = 'high'; applyQuality(); __qa.view(Object.assign({ spot }, v)); __qa.render(3);
  if (dir !== 'ahead') { const e = camera.position.clone(), f = new THREE.Vector3(); camera.getWorldDirection(f); f.y = 0; f.normalize();
    const L = dir === 'behind' ? e.clone().sub(f) : e.clone().add(f.multiplyScalar(0.55)).add(new THREE.Vector3(0, -1.0, 0));
    __qa.view(Object.assign({ pos: [e.x, e.y, e.z], look: [L.x, L.y, L.z] }, v)); }
  __qa.render(3); return __qa.render(2); }"""
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_context(viewport={'width': W, 'height': H}).new_page()
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)[:300]))
    pg.on('console', lambda m: errs.append('console: ' + m.text[:300]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + place); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    boot = pg.evaluate('String(window.__qaError || "ok")'); print('boot', boot, flush=True)
    if boot != 'ok':
        errs.insert(0, 'BOOT FAILED: ' + boot)
        open(f'{OUT}/{place}_errors.txt', 'w').write('\n'.join(errs))
        b.close()
        sys.exit(1)
    info = pg.evaluate('({ spots: SPOTS.map(s => [s.id, s.label || s.name || s.id]), weather: (LOC.weather0 || LOC.weather || "") + "" })') if boot == 'ok' else {'spots': []}
    weather = os.environ.get('WEATHER') or (info.get('weather') if info.get('weather') in ('rain', 'snow', 'partly', 'clear') else '')
    try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
    except Exception: font = ImageFont.load_default()
    for tname, t in TIMES:
        sheet = Image.new('RGB', (W * 3, H * len(info['spots'])), (20, 20, 20)); d = ImageDraw.Draw(sheet)
        for r, (sid, label) in enumerate(info['spots']):
            for c, dirn in enumerate(['ahead', 'behind', 'down']):
                u = pg.evaluate(JS, [sid, t, weather, dirn]); im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
                sheet.paste(im, (c * W, r * H)); txt = f'{sid}  {dirn}  {tname}' + (f'  {weather}' if weather else '')
                d.rectangle([c * W, r * H, c * W + 9 * len(txt) + 12, r * H + 26], fill=(0, 0, 0)); d.text((c * W + 6, r * H + 4), txt, fill=(255, 230, 160), font=font)
            print('rendered', sid, tname, flush=True)
        sheet.save(f'{OUT}/{place}_{tname}.jpg', quality=82)
    b.close()
open(f'{OUT}/{place}_errors.txt', 'w').write('\n'.join(errs) or 'none')
print('errors', errs[:6], flush=True)
if '--no-budget' not in sys.argv:
    r = subprocess.run([sys.executable, ROOT + '/tools/budget.py', place], capture_output=True, text=True, env=dict(os.environ, N='3', **({'HOUR':'6.075', 'REF_HOUR':'', 'ALL_SPOTS':'1'} if place == 'cappadocia' else {})))
    open(f'{OUT}/{place}_budget.txt', 'w').write(r.stdout + r.stderr[-2000:]); print(r.stdout)

    if place == 'cappadocia':
        # Leave conventional review behaviour untouched for every other place.
        # The dedicated check also captures the overhead hero view.
        results = []
        for label, script in [
            ('flight', ['tools/qa_cappadocia.py', OUT]),
            ('navigation', ['test.py', 'checks']),
            ('seats', ['tools/seatprobe.py', place]),
            ('depth', ['tools/zfight.py', place]),
            ('swap', ['tools/swaptest.py', place, 'santorini,cappadocia', 'gv-review-']),
        ]:
            q = subprocess.run([sys.executable] + script, cwd=ROOT, capture_output=True, text=True,
                               env=dict(os.environ, PLACE=place))
            name = f'{OUT}/{place}_{label}.txt'
            open(name, 'w').write(q.stdout + q.stderr)
            print(label, q.returncode, q.stdout[-2500:], q.stderr[-1000:], flush=True)
            failed = bool(q.returncode)
            if label == 'depth':
                failed |= 'COPLANAR' in q.stdout or 'fights@16bit' in q.stdout
            if label == 'swap':
                failed |= 'all errors []' not in q.stdout or q.stdout.count('"ok": true') != 2
            results.append((label, int(failed)))
        # Keep artifact upload enabled even on failure; don't mistake a failed
        # budget, shader error, or regression check for a passing review.
        if r.returncode or 'PASS  (worst' not in r.stdout or errs or any(code for _, code in results):
            sys.exit(1)
