#!/usr/bin/env python3
"""NY window RGB filtering pilot; actual v78, two densities, no scene or time steps between A/B.
Shimmer score follows tools/shimmer.py; supersampling factor 3 for this experiment.
No claim of actual headset timing; raw scene pass excludes bloom equally.
"""
import base64,io,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image,ImageFilter
import numpy as np
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'rd/v78-pass/evidence/ny-rgb';OUT.mkdir(parents=True,exist_ok=True)
flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
source=(ROOT/'tools/rd/v78_ny_rgb.js').read_text();rows=[];errs=[]
def decode(s):return Image.open(io.BytesIO(base64.b64decode(s.split(',')[1]))).convert('RGB')
def soft(im):return np.array(im.filter(ImageFilter.GaussianBlur(.5)),dtype=np.float32)
with sync_playwright() as p:
 b=p.chromium.launch(args=flags);pg=b.new_page(viewport={'width':960,'height':720},device_scale_factor=1)
 pg.on('pageerror',lambda e:errs.append(str(e)[:500]));pg.on('console',lambda m:errs.append(m.text[:500]) if m.type=='error' else None)
 pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
 pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#newyork');pg.wait_for_function('window.__qa?.ready || window.__qaError',timeout=600000,polling=1000)
 assert pg.evaluate('!window.__qaError && renderer.capabilities.isWebGL2 && THREE.REVISION==="128"')
 pg.add_script_tag(content=source)
 n=pg.evaluate("""()=>{window.nyRgb=rdNYRGBInstall(NY.city.map(o=>o.material));return nyRgb.materialCount;}""")
 for W,H in [(412,860),(960,720)]:
  pg.set_viewport_size({'width':W,'height':H})
  for label,hour in [('day',16),('night',21)]:
   setup=pg.evaluate("""([w,h,hour])=>{nyRgb.set(false);QUALITY.level='high';applyQuality();__qa.view({spot:'ny-terrace',hour,weather:'clear'});__qa.render(3);
   renderer.setPixelRatio(1);renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w===960?36:72;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
   renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;SHU.uSoft.value=w===960?1.9:1;window.rgbQ=camera.quaternion.clone();
   renderer.render(scene,camera);nyRgb.set(true);renderer.render(scene,camera);nyRgb.set(false);
   return {hour:ENV.hour,fov:camera.fov,position:camera.position.toArray(),q:camera.quaternion.toArray(),programIds:renderer.info.programs.map(p=>p.id)};}""",[W,H,hour])
   imgs=[];result=[]
   for on in [False,True]:
    pg.evaluate('on=>nyRgb.set(on)',on)
    offsets=[(0,0),(1,0),(0,1),(-1,-1)] if W==960 and label=='night' else [(0,0)]
    e=[];px=np.deg2rad(setup['fov']/H*.3)
    for idx,(dx,dy) in enumerate(offsets):
     def shot(ss):
      x=pg.evaluate("""([w,h,dx,dy])=>{renderer.setSize(w,h,false);camera.quaternion.copy(rgbQ);camera.rotateY(dx);camera.rotateX(dy);camera.updateMatrixWorld(true);renderer.setRenderTarget(null);
      renderer.render(scene,camera);return {png:renderer.domElement.toDataURL('image/png'),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,ids:renderer.info.programs.map(p=>p.id)};}""",[W*ss,H*ss,dx*px,dy*px])
      assert not set(x['ids'])-set(setup['programIds']),'unexpected program'
      im=decode(x['png']);assert im.size==(W*ss,H*ss);return im,x
     im,x=shot(1)
     if idx==0:
      im.save(OUT/f'{label}-{W}x{H}-{"after" if on else "before"}.png');imgs.append(np.array(im,dtype=np.int16));counts={k:x[k] for k in ['calls','triangles']}
     if len(offsets)>1:
      ref,_=shot(3);ref=ref.filter(ImageFilter.GaussianBlur(1.5)).resize((W,H),Image.Resampling.BOX)
      e.append(soft(im)-np.array(ref,dtype=np.float32))
    q=dict(enabled=on,**counts)
    if e:
     score=np.stack(e).std(0).mean(-1)*2;q.update(hotPct=float((score>6).mean()*100),meanScore=float(score.mean()))
     Image.fromarray(np.clip(score*12,0,255).astype(np.uint8)).save(OUT/f'{label}-{W}x{H}-{"after" if on else "before"}-shimmer.png')
    result.append(q)
   d=np.abs(imgs[0]-imgs[1]);rows.append(dict(label=label,width=W,height=H,**setup,mae=float(d.mean()),pctOver3=float((d.max(2)>3).mean()*100),results=result));print(json.dumps(rows[-1]),flush=True)
   (OUT/'manifest.json').write_text(json.dumps(dict(status='partial',materialCount=n,rows=rows,errors=errs),indent=2))
 pg.evaluate('nyRgb.dispose()');b.close()
(OUT/'manifest.json').write_text(json.dumps(dict(status='complete' if not errs else 'errors',materialCount=n,rows=rows,errors=errs),indent=2))
assert not errs,errs
assert all(r['mae']<.1 for r in rows if r['label']=='day'),'day parity'
# Report measured shimmer rather than asserting it necessarily improves.
