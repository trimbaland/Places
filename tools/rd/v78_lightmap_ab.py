#!/usr/bin/env python3
"""Actual v78 Exeter export/bake/receiver A/B; no source mutation.
Single paused browser throughout to keep exact generated mesh identity.
"""
import base64,io,json,subprocess,sys,time
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'rd/v78-pass/evidence/exeter-lightmap-clean';OUT.mkdir(parents=True,exist_ok=True)
FLAGS=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
errors=[];rows=[]
def image(data):return Image.open(io.BytesIO(base64.b64decode(data.split(',')[1]))).convert('RGB')
with sync_playwright() as p:
 b=p.chromium.launch(args=FLAGS);pg=b.new_page(viewport={'width':960,'height':720},device_scale_factor=1)
 pg.on('pageerror',lambda e:errors.append(str(e)[:600]));pg.on('console',lambda m:errors.append(m.text[:600]) if m.type=='error' else None)
 pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
 pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#exeter');pg.wait_for_function('window.__qa?.ready || window.__qaError',timeout=600000,polling=1000)
 assert pg.evaluate('!window.__qaError && LOC.id==="exeter" && renderer.capabilities.isWebGL2 && THREE.REVISION==="128"')
 pg.add_script_tag(content=(ROOT/'tools/rd/v78_lightmap_export.js').read_text())
 doc=pg.evaluate("""()=>{QUALITY.level='high';applyQuality();__qa.view({spot:'ro-room',rel:-180,weather:'clear'});__qa.render(3);
  psAll(false); if(PS.groups.some(g=>g.visible))throw Error('photoshoot props still visible'); __qa.render(2); const e=rdLMExport();e.states=[rdLMLights()];__qa.view({spot:'ro-room',rel:100,weather:'clear'});__qa.render(3);e.states.push(rdLMLights());return e;}""")
 (OUT/'export.json').write_text(json.dumps(doc));print('export',len(doc['meshes']),'meshes',sum(m['triangles'] for m in doc['meshes']),'triangles',flush=True)
 subprocess.run([sys.executable,str(ROOT/'tools/rd/v78_lightmap_bake.py'),str(OUT/'export.json'),str(OUT)],check=True,timeout=720)
 pack=json.loads((OUT/'bake.json').read_text());pg.add_script_tag(content=(ROOT/'tools/rd/v78_lightmap_receiver.js').read_text())
 install=pg.evaluate("""p=>{window.rdLM=rdLMInstall(p);return rdLM.stats;}""",pack)
 for W,H in [(412,860),(960,720)]:
  pg.set_viewport_size({'width':W,'height':H})
  for st,label,rel in [(0,'day',-180),(1,'turn-down',100)]:
   setup=pg.evaluate("""([w,h,st,rel])=>{rdLM.use(false);rdLM.set(st,0,0);QUALITY.level='high';applyQuality();
     __qa.view({spot:'ro-room',rel,weather:'clear'});__qa.render(3);
     renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w===960?36:72;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
     renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;SHU.uSoft.value=w===960?1.9:1;
     renderer.setRenderTarget(null);
     return {hour:ENV.hour,el:ENV.el,tdn:ENV.tdn,position:camera.position.toArray(),q:camera.quaternion.toArray(),fov:camera.fov,exposure:renderer.toneMappingExposure};}""",[W,H,st,rel])
   imgs=[];metrics=[]
   for mode,ao,bb in [('original',0,0),('remap-off',0,0),('ao',.35,0),('bounce',.35,.25)]:
    x=pg.evaluate("""([mode,st,ao,bb])=>{rdLM.use(mode!=='original');rdLM.set(st,ao,bb);
      const gl=renderer.getContext(),before=renderer.info.programs.map(p=>p.id);
      renderer.render(scene,camera);gl.finish();
      const warmed=renderer.info.programs.map(p=>p.id),times=[];
      for(let i=0;i<3;i++){const t=performance.now();renderer.render(scene,camera);gl.finish();times.push(performance.now()-t);}
      return {png:renderer.domElement.toDataURL('image/png'),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
        programs:renderer.info.programs.length,newWarmPrograms:warmed.filter(id=>!before.includes(id)).length,
        newTimedPrograms:renderer.info.programs.filter(p=>!warmed.includes(p.id)).length,finishMedianMs:times.sort((a,b)=>a-b)[1]};}""",[mode,st,ao,bb])
    im=image(x.pop('png'));assert im.size==(W,H)
    im.save(OUT/f'{label}-{W}x{H}-{mode}.png');a=np.asarray(im,dtype=np.int16);imgs.append(a)
    d=np.abs(a-imgs[0]);metrics.append(dict(mode=mode,mae=float(d.mean()),pctOver3=float((d.max(2)>3).mean()*100),**x))
   row=dict(width=W,height=H,state=label,**setup,metrics=metrics);rows.append(row);print(json.dumps(row),flush=True)
   (OUT/'manifest.json').write_text(json.dumps(dict(status='partial',bake=pack['stats'],install=install,rows=rows,errors=errors),indent=2))
 pg.evaluate('rdLM.dispose()');b.close()
(OUT/'manifest.json').write_text(json.dumps(dict(status='complete' if not errors else 'errors',bake=pack['stats'],install=install,rows=rows,errors=errors),indent=2))
assert not errors,errors
assert all(r['metrics'][1]['mae']<=.25 and r['metrics'][1]['pctOver3']<=1 for r in rows),'remap parity failed'
assert all(m['newTimedPrograms']==0 for r in rows for m in r['metrics']),'new shader during timed rendering'
