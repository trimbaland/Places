#!/usr/bin/env python3
"""Real v78 furniture A/B; inject new load-only helper into private scratch HTML.
No src edits; original RNG, material, transforms and all non-target geometry retained."""
import base64,io,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ROOT=Path(__file__).resolve().parents[2];place=sys.argv[1];spot={'exeter':'ro-room','eiffel':'ge-sofa-inspection'}[place]
OUT=ROOT/'rd/v78-pass/evidence/soft-furniture-facing'/place;OUT.mkdir(parents=True,exist_ok=True)
flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
src=(ROOT/'tools/rd/v78_soft_furniture.js').read_text()
built=(ROOT/'dist/bar-da-praia.html').read_text()
anchor='LOC = LOCS[pid]; SW.from = pid;'
assert built.count('async function boot() {')==1 and built.count(anchor)==1,'scratch insertion anchors'
built=built.replace('async function boot() {',src+'\nasync function boot() {').replace(anchor,anchor+' window.rdSoft=rdSoftHook();')
scratch=ROOT/'dist'/'rd-soft-furniture.html';scratch.write_text(built)
rows=[];errors=[];stats={}
def report(status='partial'):
 (OUT/'manifest.json').write_text(json.dumps(dict(place=place,status=status,stats=stats,rows=rows,errors=errors),indent=2))
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=flags);pg=b.new_page(viewport={'width':960,'height':720},device_scale_factor=1)
  pg.on('pageerror',lambda e:errors.append(str(e)[:4000]))
  pg.add_init_script('window.addEventListener("error", e=>{window.__qaError=String(e.error?.stack||e.message);});window.addEventListener("unhandledrejection", e=>{window.__qaError=String(e.reason?.stack||e.reason);});')
  pg.on('console',lambda m:errors.append(m.text[:12000]) if m.type=='error' else None)
  pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
  pg.goto(scratch.as_uri()+'?qa#'+place);pg.wait_for_function('window.__qa?.ready || window.__qaError',timeout=240000,polling=1000)
  if pg.evaluate('!!window.__qaError'):raise RuntimeError(pg.evaluate('window.__qaError'))
  assert pg.evaluate('!window.__qaError && renderer.capabilities.isWebGL2 && THREE.REVISION==="128" && !!window.rdSoft')
  stats=pg.evaluate("""()=>{rdSoft.stopHooks();if(LOC.id==='exeter')psAll(false);return rdSoft.info();}""")
  print('pieces',json.dumps(stats),flush=True);report()
  expected=4 if place=='exeter' else 7
  assert len(stats['pieces'])==expected and stats['batches']>=1,stats
  for W,H in [(412,860),(960,720)]:
   pg.set_viewport_size({'width':W,'height':H})
   for label,rel in [('day',-180),('turn-down',100)]:
    setup=pg.evaluate("""([w,h,spot,rel])=>{rdSoft.set(false);QUALITY.level='high';applyQuality();// The normal ge-living shot faces the terrace with the target sofa out of frame.
     const pose=spot==='ge-sofa-inspection'?{pos:[GE.sofaX+.20,1.56,3.45],look:[GE.sofaX,.67,GE.seatS[1]]}:{spot};
     renderer.shadowMap.autoUpdate=true;
     __qa.view({...pose,rel,weather:'clear'});
     QA_STATE.noRender=true;try{step(.033);step(.033);}finally{QA_STATE.noRender=false;}
     __qa.render(1);
     renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w===960?36:72;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
     renderer.shadowMap.autoUpdate=false;SHU.uSoft.value=w===960?1.9:1;renderer.setRenderTarget(null);
     return {hour:ENV.hour,el:ENV.el,tdn:ENV.tdn||0,exposure:renderer.toneMappingExposure,fov:camera.fov,position:camera.position.toArray(),q:camera.quaternion.toArray()};}""",[W,H,spot,rel])
    imgs=[];metrics=[]
    for mode,on in [('original',False),('soft',True),('restore',False)]:
     x=pg.evaluate("""on=>{rdSoft.set(on);const gl=renderer.getContext(),before=renderer.info.programs.map(p=>p.id);
      renderer.shadowMap.needsUpdate=true;renderer.render(scene,camera);gl.finish();const warm=renderer.info.programs.map(p=>p.id),ts=[];
      for(let i=0;i<(on?1:0);i++){const t=performance.now();renderer.render(scene,camera);gl.finish();ts.push(performance.now()-t);}
      return {png:renderer.domElement.toDataURL('image/png'),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,programs:renderer.info.programs.length,warmNew:warm.filter(i=>!before.includes(i)).length,timedNew:renderer.info.programs.filter(p=>!warm.includes(p.id)).length,ms:ts[0]??null};}""",on)
     if errors:report();raise RuntimeError('GL errors, inspect manifest')
     im=Image.open(io.BytesIO(base64.b64decode(x.pop('png').split(',')[1]))).convert('RGB');assert im.size==(W,H)
     a=np.asarray(im,dtype=np.int16);imgs.append(a);d=np.abs(a-imgs[0])
     if mode!='restore':im.save(OUT/f'{label}-{W}x{H}-{mode}.webp',quality=96)
     metrics.append(dict(mode=mode,mae=float(d.mean()),pctOver3=float((d.max(2)>3).mean()*100),**x))
    row=dict(spot=spot,state=label,width=W,height=H,**setup,metrics=metrics);rows.append(row);print(json.dumps(row),flush=True);report()
    assert metrics[1]['pctOver3']>0,'cushions outside view'
    assert metrics[2]['mae']<=.25,'restore parity'
    assert metrics[0]['calls']==metrics[1]['calls'],'draw count changed'
    assert metrics[1]['warmNew']==metrics[2]['warmNew']==0 and all(m['timedNew']==0 for m in metrics),'new programs'
   # Repeating the alternate after day/night confirms exact same load-time geometry.
  pg.evaluate('rdSoft.dispose()');b.close()
 report('complete')
except Exception as e:
 errors.append(str(e)[:4000]);report('errors');raise
finally:
 scratch.unlink(missing_ok=True)
