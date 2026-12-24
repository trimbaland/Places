import base64, json, sys
from playwright.sync_api import sync_playwright
from PIL import Image
ROOT='/home/claude/places'; V=json.loads(sys.argv[2]); P=sys.argv[1]; W,H=int(sys.argv[3]),int(sys.argv[4]); er=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=b.new_context(viewport={'width':W,'height':H}).new_page()
    pg.on('pageerror', lambda e: er.append(str(e)[:600])); pg.on('console', lambda m: er.append(m.text[:900]) if m.type=='error' else None)
    pg.route('**/three.min.js', lambda r: r.fulfill(path=ROOT+'/vendor/three.min.js', content_type='application/javascript'))
    pg.goto('file://'+ROOT+'/dist/bar-da-praia.html?qa#trombeta'); pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=600000, polling=1000)
    pg.add_script_tag(path='/tmp/tbp/atlas.js'); pg.add_script_tag(path=ROOT+'/src/293_tb_crowd.js')
    pg.evaluate("""async()=>{const im=new Image(); im.src=TB_PAT_IMG; await im.decode(); const t=new THREE.Texture(im); t.anisotropy=4; t.needsUpdate=true; tbCrowd(t);}""")
    for n,v in V.items():
        u=pg.evaluate("""([v])=>{QUALITY.level='high';applyQuality();TB.qaBeat=v.beat===undefined?170:v.beat;__qa.view(v);for(let k=0;k<3;k++){tbFunUpdate(0.02);__qa.render(1)}return __qa.render(2)}""",[v]); open(f'/tmp/tbp/{P}{n}.jpg','wb').write(base64.b64decode(u.split(',')[1]))
    if len(sys.argv)>5:
        pg.set_viewport_size({'width':960,'height':960})
        for v in (dict(seat='main'),dict(spot='tb-hall'),dict(spot='tb-decks')):
            q=pg.evaluate('''([v])=>{QUALITY.level='high';applyQuality();TB.qaBeat=170;window.__lite=1;__qa.view(v);const gl=renderer.getContext(),px=new Uint8Array(4),T=[[],[]];for(let i=0;i<14;i++){const on=i&1;TB.pat.visible=!!on;const t=performance.now();renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);if(i>1)T[on].push(performance.now()-t)}TB.pat.visible=true;const md=a=>a.sort((x,y)=>x-y)[a.length>>1];return [md(T[0]).toFixed(0),md(T[1]).toFixed(0),renderer.info.render.calls]}''',[v]); print('cost off/on ms, calls',v,q)
    b.close()
for e in er[:6]: print(e)
ims=[Image.open(f'/tmp/tbp/{P}{n}.jpg') for n in V]; w,h=ims[0].size; s=Image.new('RGB',(w*2,h*((len(ims)+1)//2)))
for k,i in enumerate(ims): s.paste(i,((k%2)*w,(k//2)*h))
s.save(f'/tmp/tbp/{P}sheet.jpg',quality=88); print(s.size)
