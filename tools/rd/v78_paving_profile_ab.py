#!/usr/bin/env python3
"""Real v78 Santorini paving, authored texture, matched POM A/B.
No source modifications; persistent uniform bindings across poses."""
import base64,io,json
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'rd/v78-pass/evidence/paving-profile';OUT.mkdir(parents=True,exist_ok=True)
flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
rows=[];errors=[];info={}
def report(status='partial'):
 (OUT/'manifest.json').write_text(json.dumps(dict(status=status,info=info,rows=rows,errors=errors),indent=2))
def save(url,name):
 data=base64.b64decode(url.split(',')[1]);im=Image.open(io.BytesIO(data)).convert('RGB');im.save(OUT/name);return np.asarray(im,dtype=np.int16)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=flags);pg=b.new_page(viewport={'width':960,'height':720},device_scale_factor=1)
  pg.on('pageerror',lambda e:errors.append(str(e)[:4000]))
  pg.on('console',lambda m:errors.append(m.text[:12000]) if m.type=='error' else None)
  pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
  pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#santorini');pg.wait_for_function('window.__qa?.ready || window.__qaError',timeout=600000,polling=1000)
  assert pg.evaluate('!window.__qaError && renderer.capabilities.isWebGL2 && THREE.REVISION==="128"')
  pg.add_script_tag(content=(ROOT/'tools/rd/v78_paving_profile.js').read_text())
  for W,H in [(412,860),(960,720)]:
   pg.set_viewport_size({'width':W,'height':H})
   for label in ['table','grazing']:
    setup=pg.evaluate("""([w,h,label])=>{if(window.rdPave)rdPave.set(false);QUALITY.level='high';applyQuality();pomOn(true);__qa.view({spot:'st-table',hour:16,weather:'clear'});__qa.render(3);
      renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w===960?36:72;
      if(label==='grazing'){camera.position.set(.45,1.05,-1.1);camera.lookAt(-1.25,0,-3.2);}
      camera.updateProjectionMatrix();camera.updateMatrixWorld(true);renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;SHU.uSoft.value=w===960?1.9:1;renderer.setRenderTarget(null);
      return {hour:ENV.hour,el:ENV.el,exposure:renderer.toneMappingExposure,fov:camera.fov,position:camera.position.toArray(),q:camera.quaternion.toArray()};}""",[W,H,label])
    imgs=[];metrics=[]
    for mode in ['original','off','on','restore']:
     if mode=='off' and not info:
      info=pg.evaluate('async()=>{window.rdPave=await rdPaveInstall();return rdPave.info;}')
      for name,url in pg.evaluate('rdPave.images()').items():save(url,name+'.png')
      print('tile',json.dumps(info),flush=True);report()
     x=pg.evaluate("""mode=>{if(window.rdPave)rdPave.set(mode==='on');const gl=renderer.getContext(),before=renderer.info.programs.map(p=>p.id);renderer.render(scene,camera);gl.finish();const warm=renderer.info.programs.map(p=>p.id),ts=[];
       for(let i=0;i<3;i++){const t=performance.now();renderer.render(scene,camera);gl.finish();ts.push(performance.now()-t);}
       return {png:renderer.domElement.toDataURL('image/png'),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,programs:renderer.info.programs.length,warmNew:warm.filter(i=>!before.includes(i)).length,timedNew:renderer.info.programs.filter(p=>!warm.includes(p.id)).length,ms:ts.sort((a,b)=>a-b)[1]};}""",mode)
     if errors:report('errors');raise RuntimeError('shader errors')
     a=save(x.pop('png'),f'{label}-{W}x{H}-{mode}.png');assert a.shape[:2]==(H,W);imgs.append(a);d=np.abs(a-imgs[0])
     metrics.append(dict(mode=mode,mae=float(d.mean()),pctOver3=float((d.max(2)>3).mean()*100),**x))
    row=dict(view=label,width=W,height=H,**setup,metrics=metrics);rows.append(row);print(json.dumps(row),flush=True);report()
    assert metrics[1]['mae']<=.25 and metrics[3]['mae']<=.25,'off/restore parity'
    assert metrics[0]['calls']==metrics[2]['calls'] and metrics[0]['triangles']==metrics[2]['triangles'],'geometry change'
    assert metrics[2]['warmNew']==metrics[3]['warmNew']==0 and all(m['timedNew']==0 for m in metrics),'unexpected program'
  pg.evaluate('rdPave.dispose()');b.close()
 report('complete')
except Exception as e:
 errors.append(str(e));report('errors');raise
