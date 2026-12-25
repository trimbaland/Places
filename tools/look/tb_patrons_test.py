# Trombeta Bath with its patrons at chosen beats (the film decodes in the background, so this waits for the right frame): python3 tools/look/tb_patrons_test.py PREFIX '{"a": {"spot": "tb-hall", "beat": 170}}' W H [cost]
import base64, json, sys
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT = '/home/claude/places'; P = sys.argv[1]; V = json.loads(sys.argv[2]); W, H = int(sys.argv[3]), int(sys.argv[4]); er = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_context(viewport={'width': W, 'height': H}).new_page()
    pg.on('pageerror', lambda e: er.append('PAGE ' + str(e)[:600])); pg.on('console', lambda m: er.append(m.text[:900]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT + '/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://' + ROOT + '/dist/bar-da-praia.html?qa#trombeta'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000); print(pg.evaluate('[window.__qaError || "ok", BAKE.status, TB.patF && (TB.patF.why || "film ok")].join(" | ")'))
    seek = '''const wait=async()=>{const t0=performance.now();for(let i=0;i<200;i++){tbCrowdStep(0.05);const w=Math.floor((tbSongAt(tbBeatNow())%32)*10);if(TB.patF.shown===w)return Math.round(performance.now()-t0);await new Promise(r=>setTimeout(r,25))}return 'NOT REACHED '+TB.patF.shown+' '+TB.patF.why};'''
    for n, v in V.items():
        r = pg.evaluate('async([v])=>{' + seek + '''QUALITY.level='high';applyQuality();TB.qaBeat=v.beat===undefined?170:v.beat;__qa.view(v);const ms=await wait();for(let k=0;k<3;k++){tbFunUpdate(0.02);__qa.render(1)}return [ms,__qa.render(2)]}''', [v]); print(n, 'frame', r[0], 'ms'); open(f'/tmp/{P}{n}.jpg', 'wb').write(base64.b64decode(r[1].split(',')[1]))
    if len(sys.argv) > 5:
        pg.set_viewport_size({'width': 960, 'height': 960})
        for v in (dict(seat='main'), dict(spot='tb-hall'), dict(spot='tb-bar'), dict(spot='tb-decks')):
            q = pg.evaluate('async([v])=>{' + seek + '''QUALITY.level='high';applyQuality();TB.qaBeat=170;window.__lite=1;__qa.view(v);await wait();const gl=renderer.getContext(),px=new Uint8Array(4),T=[[],[]];for(let i=0;i<26;i++){const on=i&1;TB.pat.visible=!!on;const t=performance.now();renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>1)T[on].push(performance.now()-t)}TB.pat.visible=true;const md=a=>a.sort((x,y)=>x-y)[a.length>>1];return [md(T[0]).toFixed(0),md(T[1]).toFixed(0),renderer.info.render.calls]}''', [v]); print('ms without / with, calls', v, q)
    b.close()
for e in er[:6]: print(e)
ims = [Image.open(f'/tmp/{P}{n}.jpg') for n in V]; w, h = ims[0].size; s = Image.new('RGB', (w * 2, h * ((len(ims) + 1) // 2)))
for k, i in enumerate(ims): s.paste(i, ((k % 2) * w, (k // 2) * h))
s.save(f'/tmp/{P}sheet.jpg', quality=88); print(s.size)
