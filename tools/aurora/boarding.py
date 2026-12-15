"""Exercise the v79 Riad → Aurora transition at reduced resolution for software rasterisers.
Reuses the stock fake headset and the real session and placeSwap implementations.
No wall-clock speed measurements. Keeps the app files unchanged.
"""
import ast
import json
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]
tree = ast.parse((root/'tools/fakexr.py').read_text())
init = next(ast.literal_eval(s.value) for s in tree.body
            if isinstance(s,ast.Assign) and getattr(s.targets[0],'id','')=='INIT')

def settled(pg):
    # Stop once the veil is fully open. Read the eyes synchronously in the final frame.
    data = pg.evaluate("""()=>{
        let n=0;
        do{
          __xrTick(1, XR.settle ? 13.9 : 50);
          n++;
        }while(n<100 && (XR.settle || XR.fade>.001 || n<2));
        const gl=renderer.getContext(), w=gl.drawingBufferWidth, h=gl.drawingBufferHeight;
        const eyeLight=[.25,.75].map(p=>{
            const pixels=new Uint8Array(8*8*4);
            gl.readPixels(Math.floor(w*p)-4,Math.floor(h*.5)-4,8,8,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
            return pixels.some((x,i)=>i%4!==3&&x>0);
        });
        return {id:LOC.id, on:XR.on && renderer.xr.isPresenting, cams:EYES.cams.length, width:w, height:h,
          ready:!XR.settle && !XR.loading && XR.fade<.001, eyes:eyeLight, frameCount:n,
          calls:renderer.info.render.calls, tris:renderer.info.render.triangles, error:window.__qaError||null};
    }""")
    print('arrived',json.dumps(data),flush=True)
    assert data['on'] and data['ready'] and data['cams']==2 and not data['error']
    assert all(data['eyes']) and data['calls']>0 and data['tris']>0
    return data

with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':320,'height':160})
    pg.add_init_script(init)
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)[:300]))
    pg.on('console',lambda m: errors.append(m.text[:300]) if m.type=='error' or 'frame skipped' in m.text else None)
    pg.route('**/three.min.js',lambda r:r.fulfill(path=root/'vendor/three.min.js',content_type='application/javascript'))
    pg.goto((root/'dist/bar-da-praia.html').as_uri()+'#riad')
    pg.wait_for_function("!document.getElementById('loading') || window.__qaError",timeout=300000,polling=500)
    assert pg.evaluate("LOC.id==='riad' && !window.__qaError")
    print('Riad ready',flush=True)
    pg.evaluate("""async()=>{QUALITY.level='standard';applyQuality();onResize();await xrStart();}""")
    pg.wait_for_function('XR.on && renderer.xr.isPresenting',timeout=30000,polling=200)
    first=settled(pg)
    ok=pg.evaluate("""async()=>{
      const before=XR.session, p=placeSwap('aurora');
      for(let i=0;i<7 && XR.fadeTo;i++) __xrTick(1,50);
      let loading=false;
      const id=setInterval(()=>{ if(XR.loading&&!loading){loading=true;__xrTick(1,13.9);} },150);
      try {return {changed:await p, sameSession:before===XR.session, loading};}
      finally{clearInterval(id)}
    }""")
    print('swap',json.dumps(ok),flush=True)
    assert ok['changed'] and ok['sameSession']
    second=settled(pg)
    print('errors',errors,flush=True)
    assert first['id']=='riad' and second['id']=='aurora' and not errors
    b.close()
