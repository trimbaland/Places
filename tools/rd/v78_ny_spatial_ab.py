#!/usr/bin/env python3
"""Actual v78 NYC render A/B. Scratch code only, no published build changes.
Raw main pass (bloom bypassed equally), fixed pose/time, same materials.
"""
import base64,json,os,sys,time,io
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ROOT=Path(__file__).resolve().parents[2]; OUT=ROOT/'rd/v78-pass/evidence/ny-spatial';OUT.mkdir(parents=True,exist_ok=True)
SOURCE=(ROOT/'tools/rd/v78_ny_spatial.js').read_text()
flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
rows=[];errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(args=flags)
 pg=b.new_page(viewport={'width':960,'height':720},device_scale_factor=1)
 pg.on('pageerror',lambda e:errors.append(str(e)[:500]))
 pg.on('console',lambda m:errors.append(m.text[:500]) if m.type=='error' else None)
 pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
 pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#newyork');pg.wait_for_function('window.__qa?.ready || window.__qaError',timeout=600000,polling=1000)
 assert pg.evaluate('!window.__qaError && renderer.capabilities.isWebGL2 && THREE.REVISION==="128" && LOC.id==="newyork"')
 pg.add_script_tag(content=SOURCE)
 # Install on the isolated, paused QA scene; warm up before timed comparisons.
 stats=pg.evaluate("""()=>{window.rdNY=rdNYInstall({sectors:8,rings:[900,3000]});return rdNY.stats;}""")
 for W,H in [(412,860),(960,720)]:
  pg.set_viewport_size({'width':W,'height':H})
  for spot in ['ny-terrace','ny-rail','ny-sofa']:
   for label,rel in [('day',-180),('night',100)]:
    setup=pg.evaluate("""([w,h,spot,rel])=>{
     rdNY.set(false);QUALITY.level='high';applyQuality();__qa.view({spot,rel,weather:'clear'});__qa.render(3);
     // Freeze world and use exact same transform for every A/B shot.
     renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w===960?36:72;
     camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
     renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
     SHU.uSoft.value=w===960?1.9:1;
     renderer.setRenderTarget(null);
     const ids=()=>renderer.info.programs.map(p=>p.id);
     renderer.render(scene,camera);const a=ids();rdNY.set(true);renderer.render(scene,camera);const b=ids();rdNY.set(false);
     return {hour:ENV.hour,el:ENV.el,tdn:ENV.tdn,fov:camera.fov,position:camera.position.toArray(),q:camera.quaternion.toArray(),warmNewPrograms:b.filter(i=>!a.includes(i)).length,estimate:rdNY.estimate(camera)};
    }""",[W,H,spot,rel])
    shots=[]
    for on in [False,True,False]:
     x=pg.evaluate("""on=>{
      rdNY.set(on);const gl=renderer.getContext(), ids=renderer.info.programs.map(p=>p.id),tm=[];
      for(let k=0;k<3;k++){const t=performance.now();renderer.render(scene,camera);const submit=performance.now()-t;gl.finish();tm.push([submit,performance.now()-t]);}
      return {png:renderer.domElement.toDataURL('image/png'),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,programs:renderer.info.programs.length,newPrograms:renderer.info.programs.filter(p=>!ids.includes(p.id)).length,submitMs:tm.map(v=>v[0]).sort((a,b)=>a-b)[1],finishMs:tm.map(v=>v[1]).sort((a,b)=>a-b)[1]};
     }""",on)
     data=base64.b64decode(x.pop('png').split(',')[1]);im=np.array(Image.open(io.BytesIO(data)).convert('RGB'),dtype=np.int16);assert im.shape[:2]==(H,W)
     if len(shots)<2:(OUT/f'{spot}-{label}-{W}x{H}-{"after" if on else "before"}.png').write_bytes(data)
     shots.append((im,x))
    a,base=shots[0];bim,after=shots[1];c,restore=shots[2];d=np.abs(a-bim);noise=np.abs(a-c)
    row=dict(spot=spot,time=label,width=W,height=H,**setup,before=base,after=after,restore=restore,mae=float(d.mean()),pctOver3=float((d.max(2)>3).mean()*100),restoreMAE=float(noise.mean()),triangleReductionPct=100*(1-after['triangles']/base['triangles']))
    rows.append(row);print(json.dumps(row),flush=True)
    (OUT/'manifest.json').write_text(json.dumps(dict(status='partial',stats=stats,rows=rows,errors=errors),indent=2))
 pg.evaluate('rdNY.dispose()');b.close()
(OUT/'manifest.json').write_text(json.dumps(dict(status='complete' if not errors else 'errors',stats=stats,rows=rows,errors=errors),indent=2))
assert not errors,errors
assert all(row['after']['newPrograms']==0 and row['restore']['newPrograms']==0 and row['warmNewPrograms']==0 for row in rows),'shader regression'
assert all(row['mae']<=max(.25,row['restoreMAE']+.1) and row['pctOver3']<=1 for row in rows),'image parity failed'
