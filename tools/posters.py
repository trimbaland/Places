# Posters (v131): a tall picture of each place (1000 x 1250) for the front page, the loading screens and the headset's menu.
# Same views as the picker's small pictures (VIEWS and PICK in thumbs.py). build.py puts each in dist/places/p-<id>.<hash>.js,
# loaded only when that place is shown big.   usage: python3 tools/posters.py all|id,id,...
import ast, base64, io, os, re, sys
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); DIST = os.environ.get('DIST', ROOT + '/dist')
T = open(ROOT + '/tools/thumbs.py').read(); VIEWS = ast.literal_eval(re.search(r'^VIEWS = (\{.*?^\})', T, re.S | re.M).group(1)); PICK = ast.literal_eval(re.search(r"'(\{\"paris\".*?\})'", T).group(1))
# places whose small picture's view doesn't stand up tall
OWN = {'lyngen': {'spot': 'ly-tub', 'hour': 16.2, 'pre': "lyAurMode('corona'); camera.rotateX(0.15); camera.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), -0.25)"}}
# Bangkok's and Farme's men are films that fade in as they arrive: run the place for a few seconds first (the step tools/look/*_men.py use)
_step = lambda f: re.search(r"STEP = '''(.*?)'''", open(ROOT + '/tools/look/' + f).read(), re.S).group(1)
RUN = {'bangkok': (_step('bk_men.py'), 5), 'farme': (_step('fa_men.py'), 5)}
ids = list(VIEWS) if sys.argv[1] == 'all' else sys.argv[1].split(',')
os.makedirs(ROOT + '/posters', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for pid in ids:
        pg = b.new_context(viewport={'width': 1000, 'height': 1250}).new_page()
        pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
        try:
            pg.goto('file://' + DIST + '/bar-da-praia.html?qa#' + pid); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
            err = pg.evaluate('window.__qaError || null')
            if err: print(pid, 'BOOT ERROR', err[:200], flush=True); continue
            if pid in RUN: pg.evaluate("v => { QUALITY.level = 'high'; applyQuality(); __qa.view(v); }", VIEWS[pid][PICK.get(pid, list(VIEWS[pid])[0])]); print(pid, pg.evaluate(RUN[pid][0], [RUN[pid][1], True]), flush=True)
            u = pg.evaluate("v => { QUALITY.level = 'high'; applyQuality(); __qa.view(v); if (v.pre) (0, eval)(v.pre); __qa.render(4); return __qa.render(2); }", OWN.get(pid) or VIEWS[pid][PICK.get(pid, list(VIEWS[pid])[0])])
            Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((1000, 1250), Image.LANCZOS).save(f'{ROOT}/posters/{pid}.webp', 'WEBP', quality=74, method=6)
            print(pid, os.path.getsize(f'{ROOT}/posters/{pid}.webp') // 1024, 'KB', flush=True)
        except Exception as e: print(pid, 'FAILED', str(e)[:200], flush=True)
        finally: pg.close()
    b.close()
