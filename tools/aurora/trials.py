"""Run after bash tools/build.sh. Uses the real picker bundle in Chromium with SwiftShader.
This measures scene complexity, never hardware frame time. Outputs stay in trial/.
"""
import ast, base64, io, json, sys
from preview import pack
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[2]
out = root / 'trial'
out.mkdir(exist_ok=True)
page = root / 'dist/bar-da-praia.html'
mode = sys.argv[1] if len(sys.argv)>1 else 'all'
result = dict(errors=[], frames=[])
views = [
    ('deck', -23), ('ship', -17), ('chair', -9), ('wake', -12),
    ('bar', 24), ('club', -12), ('doors', -16), ('port', 18), ('bar', 126), ('ship', 122),
    ('deck', -220), ('deck', -23, 'phone'), ('bar', 24, 'phone'), ('chair', -10, 'phone'), ('deck', -23, 'high'), ('deck', 131)
]
def save():
    (out/('report-'+mode+'.json')).write_text(json.dumps(result,indent=2))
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
    obj=pg.evaluate("""([spot,rel,shape])=>{
        QUALITY.level=shape==='high'?'high':'standard';applyQuality();renderer.setPixelRatio(1);onResize();
        __qa.view({spot:'au-'+spot,rel});
        QA_STATE.noRender=true;
        try {step(.033);step(.033);} finally {QA_STATE.noRender=false;}
        return {jpeg:__qa.render(1),...(shape==='high'?{}:__qa.info()),el:ENV.el,
          position:camera.position.toArray(),programs:renderer.info.programs.length};
    }""",[spot,rel,shape])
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
    if mode!='checks':
        for v in views: render(pg,*v)
        pack(out)
        if mode=='views': return
    # Reuse the project's overlap detector inside the already compiled scene.
    tree=ast.parse((root/'tools/zfight.py').read_text())
    js=next(ast.literal_eval(s.value) for s in tree.body if isinstance(s,ast.Assign) and getattr(s.targets[0],'id','')=='JS')
    z=json.loads(pg.evaluate(js,[.002,None]))
    (out/'depth.json').write_text(json.dumps(z,indent=2))
    result['depth']={'pairs':z['pairs'],'large':[g for g in z['groups'] if g['area']>.001]}
    print('depth',z['pairs'],flush=True)
    assert not result['depth']['large']
    pg.set_viewport_size({'width':320,'height':240})
    # No GPU work in the 30 simulated minutes. The XR check below uses real environment updates.
    result['motion']=pg.evaluate("""()=>{
        const restore=updateEnvMap;
        try{updateEnvMap=()=>{};return __qa.motion();}finally{updateEnvMap=restore;}
    }""")
    save()
    result['audio']=pg.evaluate("""async()=>{
        const a=__qa.audio({spot:'au-deck',rel:-20,sec:3});
        setTimeout(()=>doAction('auBell'),950);
        const {b64,...data}=await a;return data;}""")
    print('audio',result['audio'],'motion',result['motion'],flush=True)
    save()
    assert not any(result['checks'].values())
    assert not result['motion']['tour'] and result['motion']['sunset']['stoodUp']
    assert result['audio']['rms']>0 and not result['audio']['clip'] and not result['audio']['nan']
    assert not result['errors']
def smoke(b, path):
    # Use a normal, offline page here. No QA query string, CDN route or injected engine.
    pg=b.new_page(viewport={'width':412,'height':860},has_touch=True, is_mobile=True)
    pg.on('pageerror',error)
    pg.on('console',lambda m: error(m.text) if m.type=='error' else None)
    pg.context.set_offline(True)
    pg.goto(path.as_uri())
    pg.wait_for_function("!document.getElementById('loading') || window.__qaError",timeout=180000,polling=500)
    assert pg.evaluate("LOC.id==='aurora' && !window.__qaError && !window.__qa")
    assert pg.locator('#placesBtn').inner_text().lower().strip()=='views'
    pg.locator('#placesBtn').tap(timeout=30000)
    pg.wait_for_function("document.querySelectorAll('#auViews button').length===8 && [...document.querySelectorAll('#auViews img')].every(i=>i.naturalWidth>0)")
    def settled():
        # A software-rendered 3D frame can outlast the whole sheet animation.
        pg.evaluate("""async()=>{for(let i=0;i<4;i++) await new Promise(requestAnimationFrame)}""")
    settled()
    menu=pg.evaluate("""()=>{
        const title=document.querySelector('#sheetPlaces h2');
        return [getComputedStyle(title).backgroundColor,
            document.querySelector('#sheetPlaces').scrollWidth<=innerWidth,
            getComputedStyle($('minimap')).display]
    }""")
    assert menu==['rgb(16, 39, 46)',True,'none'],menu
    pg.screenshot(path=out/'phone-menu.jpg', quality=85)
    pg.locator('#auViews button').nth(6).tap(timeout=30000)
    pg.wait_for_function("location.hash==='#au-doors' && !document.querySelector('#sheetPlaces.open')")
    settled()
    assert pg.evaluate("Math.abs(camera.position.z-5.53)<0.25")
    pg.screenshot(path=out/'phone-bar.jpg', quality=85)
    pg.locator('#menuBtn').tap(timeout=30000)
    pg.locator('#auMap').check(timeout=30000)
    assert pg.locator('#minimap').is_visible()
    pg.locator('#sheetMenu .close').tap(timeout=30000)
    selected=pg.evaluate("""()=>{
        $('placesBtn').click();
        const tiles=[...document.querySelectorAll('#auViews button')];
        const ids=[];
        for(let i=0;i<tiles.length;i++){
            $('placesBtn').click();
            document.querySelectorAll('#auViews button')[i].click();
            ids.push([SPOTS[i].id,location.hash.slice(1),!!WALK.seat]);
        }
        $('sunBtn').click();
        document.querySelector('[data-seat=velvet]').click();
        document.querySelector('[data-tp=night]').click();
        $('sitNow').click();
        const night=ENV.hour;
        for(const label of ['barlamps','lanterns','string']){
            doAction(label);
            if(ENV.sw[label]) throw Error(label);
            doAction(label);
        }
        return {ids,night,seated:!!WALK.seat};
    }""")
    print('Standalone',selected,flush=True)
    result['portable']=dict(selected, offline=True, phone='412x860', tap='au-doors',map=True,menu=menu)
    assert len(selected['ids'])==8 and all(a==b for a,b,_ in selected['ids'])
    assert selected['night']==22.15 and selected['seated']
    pg.close()
def xr(pg):
    # Engine's simulated XR cadence. Keep a small canvas to bound software raster costs.
    pg.set_viewport_size({'width':320, 'height':240})
    pg.evaluate("QUALITY.level='standard';applyQuality();onResize()")
    tree=ast.parse((root/'tools/xrsession.py').read_text())
    js=next(ast.literal_eval(s.value) for s in tree.body if isinstance(s,ast.Assign) and getattr(s.targets[0],'id','')=='JS')
    r=pg.evaluate(js,dict(n=26,diag=['no caster profiling']))
    result['xr']={k:r[k] for k in ['frames','which','newPrograms']}
    print('Simulated XR',result['xr'],flush=True)
    assert not r['newPrograms']

with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    try:
        pg=open_page(b,page,'#aurora')
        test(pg)
        if mode!='views':
            xr(pg)
            pg.close()
            smoke(b,out/'Places-SS-Aurora.html')
        assert not result['errors']
    finally:
        save()
        b.close()
