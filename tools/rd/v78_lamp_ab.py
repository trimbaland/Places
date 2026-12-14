#!/usr/bin/env python3
"""Actual v78 Exeter lamp A/B with fixed authored pose/exposure and clean QA room."""
import base64,io,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'rd/v78-pass/evidence/exeter-lamps-fixed';OUT.mkdir(parents=True,exist_ok=True)
flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
errs=[];rows=[]
with sync_playwright() as p:
 b=p.chromium.launch(args=flags);pg=b.new_page(viewport={'width':960,'height':720},device_scale_factor=1)
 pg.on('pageerror',lambda e:errs.append(str(e)[:600]));pg.on('console',lambda m:errs.append(m.text[:1400]) if m.type=='error' else None)
 pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
 pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#exeter');pg.wait_for_function('window.__qa?.ready || window.__qaError',timeout=600000,polling=1000)
 assert pg.evaluate('!window.__qaError && LOC.id==="exeter" && renderer.capabilities.isWebGL2 && THREE.REVISION==="128"')
 pg.add_script_tag(content=(ROOT/'tools/rd/v78_lamp_distribution.js').read_text())
 fit=pg.evaluate("""()=>{psAll(false);QUALITY.level='high';applyQuality();const samples=[];
  for(const spot of ['ro-room','ro-chair','ro-bed','ro-desk']){__qa.view({spot,rel:100,weather:'clear'});__qa.render(1);samples.push(rdLampCollect(spot));}
  const lamps=['roLampL','roLampR'].map(key=>{const l=PLIGHTS.find(x=>x.k===key).L;return {key,position:l.getWorldPosition(new THREE.Vector3()).toArray(),range:l.distance,decay:l.decay};});
  return rdLampFit(samples,lamps);}""")
 print('fit',json.dumps(fit),flush=True);(OUT/'calibration.json').write_text(json.dumps(fit,indent=2))
 for W,H in [(412,860),(960,720)]:
  pg.set_viewport_size({'width':W,'height':H})
  for spot in ['ro-room','ro-bed']:
   setup=pg.evaluate("""([w,h,spot])=>{if(window.rdLamp)rdLamp.set(0);
    __qa.view({spot,rel:100,weather:'clear'});__qa.render(3);renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w===960?36:72;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;SHU.uSoft.value=w===960?1.9:1;renderer.setRenderTarget(null);
    return {hour:ENV.hour,tdn:ENV.tdn,exposure:renderer.toneMappingExposure,fov:camera.fov,position:camera.position.toArray(),q:camera.quaternion.toArray()};}""",[W,H,spot])
   imgs=[];metrics=[]
   for mode,k in [('original',None),('off',0),('on',1),('restored',0)]:
    if mode=='off' and not rows:pg.evaluate('fit=>{window.rdLamp=rdLampInstall(fit);}',fit)
    x=pg.evaluate("""k=>{if(k!==null)rdLamp.set(k);const gl=renderer.getContext(),before=renderer.info.programs.map(p=>p.id);renderer.render(scene,camera);gl.finish();const warm=renderer.info.programs.map(p=>p.id);const times=[];
      for(let i=0;i<3;i++){const t=performance.now();renderer.render(scene,camera);gl.finish();times.push(performance.now()-t);}
      return {png:renderer.domElement.toDataURL('image/png'),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,programs:renderer.info.programs.length,warmNew:warm.filter(i=>!before.includes(i)).length,timedNew:renderer.info.programs.filter(p=>!warm.includes(p.id)).length,ms:times.sort((a,b)=>a-b)[1]};}""",k)
    im=Image.open(io.BytesIO(base64.b64decode(x.pop('png').split(',')[1]))).convert('RGB');assert im.size==(W,H)
    a=np.asarray(im,dtype=np.int16);imgs.append(a)
    if mode in ('original','on'):im.save(OUT/f'{spot}-{W}x{H}-{mode}.webp',quality=96)
    d=np.abs(a-imgs[0]);lum=a@np.array([.2126,.7152,.0722]);base=imgs[0]@np.array([.2126,.7152,.0722])
    metrics.append(dict(mode=mode,mae=float(d.mean()),pctOver3=float((d.max(2)>3).mean()*100),meanLuma=float(lum.mean()),meanLumaRatio=float(lum.mean()/max(1e-6,base.mean())),**x))
   row=dict(baseline='uniform-off' if rows else 'unpatched',spot=spot,width=W,height=H,**setup,metrics=metrics);rows.append(row);print(json.dumps(row),flush=True)
   (OUT/'manifest.json').write_text(json.dumps(dict(status='partial',fit=fit,rows=rows,errors=errs),indent=2))
 pg.evaluate('rdLamp.dispose()');b.close()
(OUT/'manifest.json').write_text(json.dumps(dict(status='complete' if not errs else 'errors',fit=fit,rows=rows,errors=errs),indent=2))
assert not errs,errs
assert all(r['metrics'][1]['mae']<=.25 and r['metrics'][3]['mae']<=.25 for r in rows),'off/restore parity'
assert all(m['timedNew']==0 for r in rows for m in r['metrics']),'mid-test shader compile'

assert all(r['metrics'][2]['pctOver3']>0 for r in rows),'inactive lamp comparison'
