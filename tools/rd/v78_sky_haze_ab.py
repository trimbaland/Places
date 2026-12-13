#!/usr/bin/env python3
"""Actual v78 physical-sky haze A/B, matched pose/time, unchanged grade."""
import base64,io,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ROOT=Path(__file__).resolve().parents[2];place=sys.argv[1];spot={'capri':'cp-table','zermatt':'zm-balcony'}[place]
OUT=ROOT/'rd/v78-pass/evidence/sky-haze-fixed'/place;OUT.mkdir(parents=True,exist_ok=True)
flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
errs=[];rows=[]
def report():
 (OUT/'manifest.json').write_text(json.dumps(dict(place=place,status='partial',rows=rows,errors=errs),indent=2))
with sync_playwright() as p:
 b=p.chromium.launch(args=flags);pg=b.new_page(viewport={'width':960,'height':720},device_scale_factor=1)
 pg.on('pageerror',lambda e:errs.append(str(e)[:3000]))
 pg.on('console',lambda m:errs.append(m.text[:12000]) if m.type=='error' else None)
 pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
 pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#'+place);pg.wait_for_function('window.__qa?.ready || window.__qaError',timeout=600000,polling=1000)
 assert pg.evaluate('!window.__qaError && renderer.capabilities.isWebGL2 && THREE.REVISION==="128"')
 pg.add_script_tag(content=(ROOT/'tools/rd/v78_sky_haze.js').read_text())
 for W,H in [(412,860),(960,720)]:
  pg.set_viewport_size({'width':W,'height':H})
  for state,rel in [('golden',-45),('sunset',0),('blue',30)]:
   setup=pg.evaluate("""([w,h,spot,rel])=>{if(window.rdHaze)rdHaze.set(false);
    QUALITY.level='high';applyQuality();__qa.view({spot,rel,weather:'clear'});__qa.render(3);
    renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w===960?36:72;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;SHU.uSoft.value=w===960?1.9:1;renderer.setRenderTarget(null);
    if(!PSKY.rt||SHU.uPhys.value<=.5)throw Error('physical sky unavailable');
    return {hour:ENV.hour,el:ENV.el,exposure:renderer.toneMappingExposure,phys:SHU.uPhys.value,hazeDensity:SHU.uHazeDen.value,fov:camera.fov,position:camera.position.toArray(),q:camera.quaternion.toArray()};}""",[W,H,spot,rel])
   imgs=[];metrics=[]
   for mode in ['original','off','on','restore']:
    if mode=='off':materials=pg.evaluate('()=>{if(!window.rdHaze)window.rdHaze=rdHazeInstall();return rdHaze.materials;}')
    x=pg.evaluate("""mode=>{if(window.rdHaze)rdHaze.set(mode==='on');const gl=renderer.getContext(),before=renderer.info.programs.map(p=>p.id);renderer.render(scene,camera);gl.finish();
      const warm=renderer.info.programs.map(p=>p.id),ts=[];for(let i=0;i<3;i++){const t=performance.now();renderer.render(scene,camera);gl.finish();ts.push(performance.now()-t);}
      return {png:renderer.domElement.toDataURL('image/png'),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,programs:renderer.info.programs.length,warmNew:warm.filter(i=>!before.includes(i)).length,timedNew:renderer.info.programs.filter(p=>!warm.includes(p.id)).length,ms:ts.sort((a,b)=>a-b)[1]};}""",mode)
    if errs:
     report();raise RuntimeError('GL errors; inspect manifest')
    im=Image.open(io.BytesIO(base64.b64decode(x.pop('png').split(',')[1]))).convert('RGB');assert im.size==(W,H)
    a=np.asarray(im,dtype=np.int16);imgs.append(a);d=np.abs(a-imgs[0])
    if mode in ['original','on']:im.save(OUT/f'{state}-{W}x{H}-{mode}.png')
    metrics.append(dict(mode=mode,mae=float(d.mean()),pctOver3=float((d.max(2)>3).mean()*100),**x))
   row=dict(spot=spot,state=state,width=W,height=H,baseline='unpatched' if not rows else 'persistent uniform off',materials=materials,**setup,metrics=metrics);rows.append(row);print(json.dumps(row),flush=True);report()
   assert metrics[1]['mae']<=.25 and metrics[3]['mae']<=.25,'off/restore parity'
   assert metrics[2]['warmNew']==metrics[3]['warmNew']==0 and all(m['timedNew']==0 for m in metrics),'mid-test program'
 pg.evaluate('rdHaze.dispose()');b.close()
(OUT/'manifest.json').write_text(json.dumps(dict(place=place,status='complete',rows=rows,errors=errs),indent=2))
