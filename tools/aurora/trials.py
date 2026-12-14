"""Run after bash tools/build.sh. Uses the real picker bundle in Chromium with SwiftShader.
This measures scene complexity, never hardware frame time. Outputs stay in trial/.
"""
import ast, base64, io, json, re
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[2]
out = root / 'trial'
out.mkdir(exist_ok=True)
page = root / 'dist/bar-da-praia.html'
result = dict(errors=[], frames=[])
views = [
    ('deck', -23), ('ship', -17), ('chair', -9), ('wake', -12),
    ('bar', 24), ('club', -12), ('port', 18), ('bar', 126), ('ship', 122),
    ('deck', -220), ('deck', -23, 'phone'), ('bar', 24, 'phone'), ('chair', -10, 'phone')
]
def save():
    (out/'report.json').write_text(json.dumps(result,indent=2))
def error(message):
    msg = str(message)[:2400]
    if msg not in result['errors'] and len(result['errors']) < 12:
        result['errors'].append(msg)
        print('PAGE ERROR',msg,flush=True)
def open_page(browser, path, hash_name):
    pg = browser.new_page(viewport={'width':800,'height':500})
    pg.on('pageerror',error)
    pg.on('console',lambda m: error(m.text) if m.type=='error' or 'frame skipped' in m.text else None)
    pg.route('**/three.min.js',lambda r: r.fulfill(path=root/'vendor/three.min.js',content_type='application/javascript'))
    pg.goto(path.as_uri()+'?qa'+hash_name)
    pg.wait_for_function('window.__qa?.ready || window.__qaError',timeout=150000,polling=500)
    err=pg.evaluate('window.__qaError||null')
    if err: raise RuntimeError(err[:1600])
    assert pg.evaluate('__qa.place()')=='aurora'
    return pg
def render(pg,spot,rel,shape='wide'):
    w,h=(412,860) if shape=='phone' else (1200,750)
    pg.set_viewport_size({'width':w,'height':h})
    obj=pg.evaluate("""([spot,rel])=>{
        QUALITY.level='high';applyQuality();renderer.setPixelRatio(1);onResize();
        __qa.view({spot:'au-'+spot,rel});__qa.render(2);
        return {jpeg:__qa.render(1),...__qa.info(),el:ENV.el,
          position:camera.position.toArray(),programs:renderer.info.programs.length};
    }""",[spot,rel])
    name=f'{spot}_{rel}_{shape}'
    img=Image.open(io.BytesIO(base64.b64decode(obj.pop('jpeg').split(',')[1])))
    assert img.size==(w,h) and img.convert('L').getextrema()[1]>24
    img.save(out/(name+'.jpg'),quality=94)
    result['frames'].append(dict(name=name,**obj))
    print(name,obj,flush=True)
    if name=='deck_-23_wide':
        img.resize((480,300),Image.Resampling.LANCZOS).save(out/'aurora.webp',quality=80)
    save()
def test(pg):
    result['checks']=pg.evaluate('__qa.checks()')
    print('nav',result['checks'],flush=True)
    result['textures']=pg.evaluate("Object.keys(TEX).filter(k=>k.startsWith('au'))")
    save()
    for v in views: render(pg,*v)
    # Reuse the project's overlap detector inside the already compiled scene.
    tree=ast.parse((root/'tools/zfight.py').read_text())
    js=next(ast.literal_eval(s.value) for s in tree.body if isinstance(s,ast.Assign) and getattr(s.targets[0],'id','')=='JS')
    z=json.loads(pg.evaluate(js,[.002,None]))
    (out/'depth.json').write_text(json.dumps(z,indent=2))
    print('depth',z['pairs'],flush=True)
    result['motion']=pg.evaluate('__qa.motion()')
    result['audio']=pg.evaluate("""async()=>{
        const a=__qa.audio({spot:'au-deck',rel:-20,sec:3});
        setTimeout(()=>doAction('auBell'),950);
        const {b64,...data}=await a;return data;}""")
    print('audio',result['audio'],'motion',result['motion'],flush=True)
    save()
    assert not any(result['checks'].values())
    assert not result['motion']['tour']
    assert result['audio']['rms']>0 and not result['audio']['clip'] and not result['audio']['nan']
    assert not result['errors']
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    try:
        pg=open_page(b,page,'#aurora')
        test(pg)
    finally:
        save()
        b.close()
