# Picker thumbnails (v56): boot each place, render its picture view(s), save thumbs/<id>.webp (480x300, embedded by build.py).
# usage: python3 tools/thumbs.py all|id,id,...   (or: save id:K,...)   renders every candidate in VIEWS to /tmp/thumb_<id>_<k>.jpg and
#        saves the chosen one (PICK, default the first) as thumbs/<id>.webp. A new place: add its views here, run it for that id.
import base64, io, os, sys, json
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VIEWS = {
    'cappadocia': {'A': {'spot': 'gv-tea', 'hour': 6.075}, 'B': {'spot': 'gv-pool', 'hour': 6.085}, 'C': {'spot': 'gv-door', 'hour': 6.08}},
    'versailles': {'A': {'spot': 'vg-length', 'hour': 19.85}, 'B': {'spot': 'vg-table', 'hour': 19.15}, 'C': {'pos': [-24, 1.7, 5.25], 'look': [30, 3.0, 5.25], 'hour': 21.3}},
    'dressing': {'A': {'pos': [0.02, 1.22, 1.5], 'look': [0.02, 1.2, 0], 'hour': 20.6}, 'B': {'pos': [0.1, 1.3, 1.9], 'look': [0.0, 1.15, 0], 'hour': 20.6}, 'C': {'pos': [0.3, 1.45, 2.9], 'look': [-0.05, 1.1, 0], 'hour': 20.6}},
    'keystone': {'A': {'pos': [0.35, 1.45, 2.6], 'look': [-0.35, 1.75, -6], 'hour': 19.6}, 'B': {'spot': 'kg-chair', 'hour': 20.507}, 'C': {'pos': [0.9, 1.5, 0.9], 'look': [-1.5, 1.5, -4.5], 'hour': 19.6}, 'D': {'pos': [0.0, 1.4, 2.0], 'look': [0.0, 1.45, -4.0], 'hour': 19.6}, 'E': {'pos': [0.55, 1.42, 1.6], 'look': [-0.35, 1.42, -4.0], 'hour': 19.6}},
    'mystery': {'A': {'pos': [0.0, 1.75, 0.5], 'look': [0, 1.75, -6], 'hour': 19.0, 'pre': 'MS.to = 0; msShut(0)'}},   # shutters closed: the picture must not give it away
    'crimson': {'A': {'seat': 'main', 'hour': 21.6}, 'B': {'spot': 'cr-stage', 'hour': 21.6}, 'C': {'pos': [2.5, 2.32, 4.83], 'look': [0.35, 2.75, -5.4], 'hour': 21.6}},
    'trombeta': {'A': {'seat': 'main', 'pre': 'TB.qaBeat=161.1; for(let i=0;i<3;i++){tbFunUpdate(0.02);__qa.render(1)}'}, 'B': {'spot': 'tb-hall', 'pre': 'TB.qaBeat=173.1; for(let i=0;i<3;i++){tbFunUpdate(0.02);__qa.render(1)}'}},
    'conservatory': {'A': {'spot': 'pcv-entrance', 'rel': 25, 'weather': 'rain'}, 'B': {'spot': 'pcv-tea', 'rel': 35, 'weather': 'rain'}},
    'paraty': {'A': {'spot': 'veranda', 'rel': -30}, 'B': {'spot': 'beach', 'rel': -25}},
    'paris': {'A': {'spot': 'paris-terrace', 'hour': 17.6}, 'B': {'spot': 'paris-street', 'rel': 10}},
    'orient': {'A': {'spot': 'oe-table', 'hour': 14}, 'B': {'spot': 'oe-view', 'hour': 14.5}},
    'bangkok': {'A': {'spot': 'bk-lane', 'hour': 22}},
    'capri': {'A': {'spot': 'cp-table', 'rel': -25}, 'B': {'spot': 'cp-parapet', 'rel': -20}},
    'country': {'A': {'pos': [3.4, 1.65, 2.9], 'look': [-3.4, 1.15, -1.9], 'hour': 16.4}, 'B': {'spot': 'dr-fire', 'hour': 16.8}},
    'portocervo': {'A': {'spot': 'pc-seat', 'rel': -20}},
    'lisbon': {'A': {'spot': 'ls-sofa', 'hour': 15.5}, 'B': {'spot': 'ls-kitchen', 'hour': 11}, 'C': {'spot': 'ls-work', 'hour': 10}},
    'santorini': {'A': {'spot': 'st-table', 'rel': -15}, 'B': {'spot': 'st-pool', 'rel': -10}},
    'exeter': {'A': {'spot': 'ro-room', 'hour': 15.2, 'pre': 'PS.on = PS.on.map(() => false); psApply(true)'}, 'B': {'spot': 'ro-chair', 'hour': 16.6, 'pre': 'PS.on = PS.on.map(() => false); psApply(true)'}},
    'lyngen': {'A': {'spot': 'ly-tub', 'hour': 18.5}, 'B': {'spot': 'ly-deck', 'hour': 12.4}},
    'library': {'A': {'spot': 'lb-hall', 'hour': 16.3}, 'B': {'spot': 'lb-overlook', 'hour': 16.5}},
    'riad': {'A': {'spot': 'gr-court', 'rel': 30}, 'B': {'spot': 'gr-seat', 'rel': 25}},
    'eiffel': {'A': {'seat': 'main', 'hour': 22.05}, 'B': {'spot': 'ge-sofa', 'hour': 22.05}},
    'venice': {'A': {'seat': 'main', 'rel': -25}, 'B': {'spot': 'vn-rail', 'rel': -5}, 'C': {'seat': 'main', 'rel': 32}},
    'zermatt': {'A': {'seat': 'main', 'hour': 16.45}, 'B': {'spot': 'zm-sofa', 'hour': 17.05}, 'C': {'spot': 'zm-rail', 'hour': 15.4}},
    'maldives': {'A': {'pos': [15, 2.6, -15], 'look': [0, 1.2, 0], 'rel': -28}, 'B': {'seat': 'main', 'rel': -6}},
    'newyork': {'A': {'spot': 'ny-terrace', 'rel': 18}, 'B': {'spot': 'ny-sofa', 'rel': 30}},
    'aurora': {'A': {'spot': 'au-deck', 'rel': -23}, 'B': {'spot': 'au-bar', 'rel': 24}},
    'beverly': {'A': {'spot': 'bh-chair', 'hour': 18.333}, 'B': {'spot': 'bh-pool', 'hour': 18.5}, 'C': {'spot': 'bh-lounger', 'hour': 18.55}},
    'kyoto': {'A': {'spot': 'ky-seat', 'hour': 17.083}, 'B': {'spot': 'ky-lantern', 'hour': 18.2}},
    'tuscany': {'A': {'spot': 'tu-table', 'hour': 18.45}, 'B': {'spot': 'tu-terrace', 'hour': 18.4}},
    'margutta': {'A': {'spot': 'mg-table', 'hour': 16.7}, 'B': {'spot': 'mg-terrace', 'hour': 17.0}, 'C': {'spot': 'mg-table', 'hour': 18.1}},
    'farme': {'A': {'spot': 'fa-edge', 'hour': 18.42}, 'B': {'spot': 'fa-chair', 'hour': 18.45}},
    'prague': {'A': {'spot': 'ot-table', 'hour': 19.067}, 'B': {'spot': 'ot-square', 'hour': 16.6}, 'C': {'spot': 'ot-table', 'hour': 16.2}},
    'madrid': {'A': {'spot': 'md-view', 'rel': -22}, 'B': {'spot': 'md-arrive', 'rel': -18}},
    'casuarina': {'A': {'spot': 'vc-chair', 'hour': 18.8}, 'B': {'spot': 'vc-garden', 'hour': 18.85}, 'C': {'spot': 'vc-roof', 'hour': 18.967}},
}
PICK = json.loads(os.environ.get('PICK', '{"paris": "B", "santorini": "B", "beverly": "B", "margutta": "B", "keystone": "D"}'))   # which candidate each place uses (default the first)
if sys.argv[1] == 'save':   # python3 tools/thumbs.py save paraty:B,capri:A  -> re-save an already rendered candidate
    for it in sys.argv[2].split(','):
        pid, k = it.split(':'); Image.open(f'/tmp/thumb_{pid}_{k}.jpg').resize((480, 300), Image.LANCZOS).save(f'{ROOT}/thumbs/{pid}.webp', 'WEBP', quality=72, method=6); print('saved', pid, k)
    sys.exit(0)
ids = list(VIEWS) if sys.argv[1] == 'all' else sys.argv[1].split(',')
os.makedirs(ROOT + '/thumbs', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    for pid in ids:
        pg = b.new_context(viewport={'width': 800, 'height': 500}).new_page()
        pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
        pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#' + pid); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
        err = pg.evaluate('window.__qaError || null')
        if err: print(pid, 'BOOT ERROR', err[:200], flush=True); pg.close(); continue
        for k, v in VIEWS[pid].items():
            u = pg.evaluate("v => { QUALITY.level = 'high'; applyQuality(); __qa.view(v); if (v.pre) (0, eval)(v.pre); __qa.render(4); return __qa.render(2); }", v)
            im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); im.save(f'/tmp/thumb_{pid}_{k}.jpg', quality=88)
            if k == PICK.get(pid, list(VIEWS[pid])[0]):
                im.resize((480, 300), Image.LANCZOS).save(f'{ROOT}/thumbs/{pid}.webp', 'WEBP', quality=72, method=6)
            print(pid, k, 'ok', flush=True)
        pg.close()
    b.close()
for pid in ids:
    f = f'{ROOT}/thumbs/{pid}.webp'
    if os.path.exists(f): print(pid, os.path.getsize(f) // 1024, 'KB')
