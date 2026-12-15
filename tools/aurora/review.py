"""Capture the ship from its registered walking and seated eye positions."""
import ast
import base64
import io
import json
import os
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'trial' / 'review'
OUT.mkdir(parents=True, exist_ok=True)
TIMES = [('Daylight', 14.2), ('Sunset', None), ('Night', 22.15)]

CAPTURE = """({spot, hour, turn, down, narrow, focus}) => {
    const s = SPOTS.find(item => item.id === spot);
    const pos = [s.p[0], s.y ?? 1.6, s.p[1]];
    const options = hour === null ? {rel:-23} : {hour};
    __qa.view({...options, pos, look:s.look});
    camera.rotateOnWorldAxis(new THREE.Vector3(0,1,0), turn*Math.PI/180);
    if (down) camera.rotateX(-.68);
    if (focus) camera.lookAt(...focus);
    const widthFov = 36*Math.PI/180;
    camera.fov = narrow ? 2*Math.atan(Math.tan(widthFov/2)/camera.aspect)*180/Math.PI : 53;
    camera.updateProjectionMatrix();
    const data = __qa.render(1);
    return {jpeg:data, eye:pos, ...__qa.info()};
}"""

def capture(pg, spot, hour=None, turn=0, down=False, narrow=False, focus=None):
    result = pg.evaluate(CAPTURE, dict(spot=spot, hour=hour, turn=turn, down=down, narrow=narrow, focus=focus))
    data = result.pop('jpeg').split(',', 1)[1]
    image = Image.open(io.BytesIO(base64.b64decode(data))).convert('RGB')
    return image, result

def sheet(images, path, title, columns):
    width, height = images[0][1].size
    rows = (len(images)+columns-1)//columns
    canvas = Image.new('RGB', (columns*(width+12)+12, 52+rows*(height+37)), '#14262d')
    draw = ImageDraw.Draw(canvas)
    font = ImageFont.load_default(size=15)
    draw.text((12, 14), title, fill='#fce0a8', font=ImageFont.load_default(size=24))
    for i, (label, image) in enumerate(images):
        x = 12+(i%columns)*(width+12)
        y = 51+(i//columns)*(height+37)
        canvas.paste(image, (x, y))
        draw.text((x+4, y+height+7), label, fill='#fce9cd', font=font)
    canvas.save(path, quality=90, optimize=True)

with sync_playwright() as runner:
    browser = runner.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg = browser.new_page(viewport={'width':480, 'height':280})
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)[:300]))
    pg.on('console', lambda m: errors.append(m.text[:300]) if m.type == 'error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT/'vendor/three.min.js', content_type='application/javascript'))
    pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#aurora')
    pg.wait_for_function('window.__qa?.ready || window.__qaError', timeout=180000)
    assert pg.evaluate("window.__qa?.place()==='aurora'")
    pg.evaluate("QUALITY.level='standard';applyQuality();renderer.setPixelRatio(1);onResize();")
    spots = pg.evaluate('SPOTS.map(({id,name})=>({id,name}))')
    subsets = os.environ.get('AU_REVIEW_PART', 'all')
    results = []
    for s in spots:
        if subsets == 'deck' and s['id'] in ('au-bar','au-club','au-doors','au-port'):
            continue
        if subsets == 'salon' and s['id'] in ('au-deck','au-chair','au-wake','au-ship'):
            continue
        key, name = s['id'], s['name']
        strip = []
        for period, hour in TIMES:
            photo, stats = capture(pg, key, hour)
            strip.append((period, photo))
            results.append(dict(spot=key, period=period, **stats))
        sheet(strip, OUT/(key+'-light.jpg'), name, 3)
        turns = [(f'{angle} degrees',capture(pg,key,turn=angle)[0]) for angle in range(0,360,45)]
        turns.append(('Looking down',capture(pg,key,down=True)[0]))
        sheet(turns, OUT/(key+'-around.jpg'), name+' at sunset', 3)
        print(key, 'captured', flush=True)
    if subsets != 'salon':
        pg.set_viewport_size({'width':720,'height':450})
        pg.evaluate('onResize()')
        for key, look in [('au-chair', None),('au-wake',[-.65,1.07,-10.60])]:
            img,_=capture(pg,key,narrow=True,focus=look)
            img.save(OUT/(key+'-detail.jpg'),quality=94)
        # The natural moon can sit outside the standard views at 22:09.
        moon = pg.evaluate("""()=>{__qa.view({spot:'au-deck',hour:22.15});
           return camera.position.clone().addScaledVector(SHU.uMoonDir.value,800).toArray()}""")
        img,_=capture(pg,'au-deck',22.15,narrow=True,focus=moon)
        img.save(OUT/'moon-detail.jpg',quality=94)
    detail = {}
    if subsets != 'deck':
        pg.set_viewport_size({'width':720,'height':450})
        pg.evaluate('onResize()')
        for label, key, focus in [('club-detail','au-club',None),('tray-detail','au-doors',[-1.78,1.22,6.77])]:
            img,_=capture(pg,key,narrow=True,focus=focus)
            img.save(OUT/(label+'.jpg'),quality=94)
        detail['turnDown'] = pg.evaluate("""()=>{
            const values = h => {
              __qa.view({spot:'au-bar',hour:h});
              __qa.render(1);
              return {dimming: ENV.tdn, chandelier: AU.m.ceiling.emissiveIntensity, bar: AU.m.bar.emissiveIntensity};
            };
            return {day:values(14.2), night:values(22.15)};
        }""")
        assert detail['turnDown']['night']['dimming']>.9
    if subsets != 'salon':
        seat_tree = ast.parse((ROOT/'tools'/'seatprobe.py').read_text())
        seat_js = next(ast.literal_eval(term.value) for term in seat_tree.body
                       if isinstance(term, ast.Assign) and getattr(term.targets[0],'id','')=='JS')
        detail['seats'] = pg.evaluate(seat_js)
        assert len(detail['seats']) == 2 and all(seat['seatTop'] for seat in detail['seats'])
        paths = ['preflight_core.js','preflight_diff.js','preflight_scene.js']
        for filename in paths:
            pg.add_script_tag(content=(ROOT/'tools'/'rd'/filename).read_text())
        result = pg.evaluate("()=>window.__rdPreflight.faces(90000)")
        for frame in result.pop('evidence'):
            (OUT/(frame['key']+'.png')).write_bytes(base64.b64decode(frame['png'].split(',',1)[1]))
        detail['preflightFaces'] = result
        assert result['scanned'] == result['expected']
    (OUT/('review-'+subsets+'.json')).write_text(json.dumps({'frames':results,'errors':errors,**detail}, indent=2))
    assert not errors, errors[:6]
    browser.close()
