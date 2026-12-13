#!/usr/bin/env python3
"""Read-only v78 audit, actual engine, pinned scene/view/time and both densities.
No source modifications or production publishing. One browser boot per density.
"""
import base64,json,os,sys,time,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageStat
ROOT=Path(__file__).resolve().parents[2]
PLACE=sys.argv[1]
VIEWS={
 'newyork':['ny-terrace','ny-sofa','ny-bath'],
 'eiffel':['ge-terrace','ge-living'],
 'santorini':['st-table','st-cave'],
 'library':['lb-window','lb-hall'],
 'exeter':['ro-room','ro-bed'],
 'venice':['vn-balcony','vn-salon'],
 'maldives':['mv-sala','mv-bed'],
}
OUT=ROOT/'rd/v78-realism/evidence'/PLACE;OUT.mkdir(parents=True,exist_ok=True)
flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
rows=[];errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(args=flags)
 for W,H in [(412,860),(960,720)]:
  pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1)
  pg.on('pageerror',lambda e:errors.append(str(e)[:500]))
  pg.on('console',lambda m:errors.append(m.text[:500]) if m.type=='error' else None)
  pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
  t=time.monotonic();pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#'+PLACE)
  pg.wait_for_function('window.__qa?.ready || window.__qaError',timeout=600000,polling=1000)
  boot=round(time.monotonic()-t,2)
  pre=pg.evaluate("""()=>{if(window.__qaError||!renderer.capabilities.isWebGL2||THREE.REVISION!=='128')throw Error(window.__qaError||'WebGL2/r128 gate');return {place:LOC.id,spots:SPOTS.map(s=>s.id),fov:camera.fov,stats:__qa.stats()};}""")
  assert pre['place']==PLACE and all(v in pre['spots'] for v in VIEWS[PLACE]),pre
  for spot in VIEWS[PLACE]:
   for label,relative in [('day',-180),('night',100)]:
    x=pg.evaluate("""([spot,rel,head])=>{
      QUALITY.level='high';applyQuality();__qa.view({spot,rel,weather:'clear'});
      if(head){camera.fov=36;camera.updateProjectionMatrix();}__qa.render(3);
      if(head){camera.fov=36;camera.updateProjectionMatrix();}__qa.render(1);
      const info=renderer.info, gl=renderer.getContext();
      return {png:renderer.domElement.toDataURL('image/png'),hour:ENV.hour,el:ENV.el,tdn:ENV.tdn||0,fov:camera.fov,position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),calls:info.render.calls,triangles:info.render.triangles,textures:info.memory.textures,programs:info.programs.length,webgl2:renderer.capabilities.isWebGL2,buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight]};
    }""",[spot,relative,W==960])
    data=base64.b64decode(x.pop('png').split(',')[1]);name=f'{spot}-{label}-{W}x{H}.png';(OUT/name).write_bytes(data)
    im=Image.open(OUT/name).convert('RGB');assert im.size==(W,H),(name,im.size);assert max(ImageStat.Stat(im).stddev)>4,name
    rows.append(dict(name=name,boot_seconds=boot,sha256=hashlib.sha256(data).hexdigest(),**x));print(json.dumps(rows[-1]),flush=True)
  pg.close()
 b.close()
(OUT/'manifest.json').write_text(json.dumps(dict(place=PLACE,rows=rows,errors=errors),indent=2))
assert not errors,errors
