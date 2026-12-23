import base64,sys,json,os
from playwright.sync_api import sync_playwright
ROOT='/home/claude/places'; place=sys.argv[1]; views=json.loads(sys.argv[2]); tv=[int(x) for x in os.environ.get('TV','1,2,3').split(',')]; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':800,'height':600}).new_page(); pg.on('pageerror',lambda e:errs.append(str(e)[:200])); pg.on('console',lambda m:errs.append(m.text[:300]) if m.type=='error' else None)
    pg.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/vendor/three.min.js',content_type='application/javascript'))
    pg.goto('file://'+ROOT+'/dist/bar-da-praia.html?qa#'+place); pg.wait_for_function('window.__qa&&window.__qa.ready||window.__qaError',timeout=600000,polling=1000)
    for n,v in views.items():
        for i,t in enumerate(tv):
            u=pg.evaluate('([v,t,f])=>{QUALITY.level="high";applyQuality();window.__tone=t;if(f){__qa.view(v);__qa.render(3);}return __qa.render(2);}',[v,t,i==0])
            open(f'/tmp/T{t}_{place}_{n}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
    b.close()
print(place,'errors',errs[:4],flush=True)
