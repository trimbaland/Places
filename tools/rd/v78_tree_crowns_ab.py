#!/usr/bin/env python3
"""Matched actual r128 engine tree sheet, not production placement.
Compare photographic cluster hulls with rejected R6, current kitShrub and
crossed olive crown. All have same height, camera, lighting and background."""
import base64,io,json,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import numpy as np
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'rd/v78-pass/evidence/tree-crowns';OUT.mkdir(parents=True,exist_ok=True)
flags=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
errors=[];rows=[];stats={}
def save(status):
 (OUT/'manifest.json').write_text(json.dumps(dict(status=status,stats=stats,rows=rows,errors=errors),indent=2))
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=flags);pg=b.new_page(viewport={'width':960,'height':720},device_scale_factor=1)
  pg.on('pageerror',lambda e:errors.append(str(e)[:3000]))
  pg.on('console',lambda m:errors.append(m.text[:12000]) if m.type=='error' else None)
  pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
  pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#riad');pg.wait_for_function('window.__qa?.ready || window.__qaError',timeout=600000,polling=1000)
  assert pg.evaluate('!window.__qaError && LOC.id==="riad" && renderer.capabilities.isWebGL2 && THREE.REVISION==="128"')
  pg.add_script_tag(content=(ROOT/'rd/R6/18_rd_tree.js').read_text())
  pg.add_script_tag(content=(ROOT/'tools/rd/v78_tree_crowns.js').read_text())
  stats=pg.evaluate("""()=>{const T=THREE,S=new T.Scene();S.background=new T.Color(0x9fb8cc);
    S.add(new T.HemisphereLight(0xcfe2ff,0x6b5f4c,.9));const sun=new T.DirectionalLight(0xffe2c4,2.6);sun.position.set(6,10,7);S.add(sun);
    const G={},stats={},h=3;
    function add(name,g){g.visible=false;S.add(g);G[name]=g;let tris=0,meshes=0;g.traverse(o=>{if(o.isMesh){tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;meshes++;}});stats[name]={triangles:tris,meshes};}
    for(const species of ['olive','orange']){
     const im=PH_IMG['gr_'+species];if(!im)throw Error('source cutout missing '+species);
     const cv=rdCrownCrop(im,species),tex=alphaMipTex(cv,.48);
     if(!tex)throw Error('alpha mips unavailable');
     for(const lod of ['near','mid']){
      add(species+'_new_'+lod,rdCrownTree(species,h,87,lod,tex).group);
      const g=new T.Group(),B=new Builder();kitTree(B,0,0,0,{species,h,seed:87,lod});B.build(g,'old');add(species+'_old_'+lod,g);
     }
     const g=new T.Group(),B=new Builder();kitShrub(B,0,0,0,{kind:species==='olive'?'olive':'citrus',h,r:h*(species==='olive'?.43:.34),n:1500,seed:87});B.build(g,'current');add(species+'_shrub',g);
     if(species==='olive'){
      const g=new T.Group(),m=MATS.grOliveC;
      for(let i=0;i<3;i++){const p=new T.PlaneGeometry(h/0.86,h);p.translate(0,h/2,0);p.rotateY(i*Math.PI/3);g.add(new T.Mesh(p,m));}add('olive_crossed',g);
     }
    }
    window.rdTS={S,G,cam:new T.PerspectiveCamera(36,4/3,.05,100)};return stats;
  }""");print(json.dumps(stats),flush=True);save('partial')
  for species in ['olive','orange']:
   for W,H,F in [(960,720,36),(412,860,72)]:
    for d in [5,15,40]:
     lod='mid' if d==40 else 'near';names=[species+'_new_'+lod,species+'_old_'+lod,species+'_shrub']+(['olive_crossed'] if species=='olive' else [])
     for name in names:
      x=pg.evaluate("""([name,W,H,F,d])=>{const {S,G,cam}=rdTS;renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.setRenderTarget(null);SHU.uSoft.value=W===960?1.9:1;
       for(const k in G)G[k].visible=k===name;cam.aspect=W/H;cam.fov=F;cam.position.set(d*.45,1.6,d);cam.lookAt(0,1.5,0);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
       renderer.render(S,cam);renderer.render(S,cam);return {png:renderer.domElement.toDataURL('image/png'),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,programs:renderer.info.programs.length};
      }""",[name,W,H,F,d])
      if errors:raise RuntimeError('renderer errors')
      data=base64.b64decode(x.pop('png').split(',')[1]);im=Image.open(io.BytesIO(data)).convert('RGB');assert im.size==(W,H);a=np.asarray(im,dtype=np.int16)
      # Flat backdrop, no ground. Foreground pixels are diagnostic coverage,
      # not an independently validated botanical density measure.
      bg=a[0,0];mask=np.max(np.abs(a-bg),axis=2)>12
      yy,xx=np.where(mask);assert len(xx)>0,name
      ratio=float(mask.sum()/((xx.max()-xx.min()+1)*(yy.max()-yy.min()+1)))
      im.save(OUT/f'{name}-{W}x{H}-{d}m.png')
      rows.append(dict(name=name,width=W,height=H,distance=d,coverage=float(mask.mean()),bboxFill=ratio,**x));save('partial')
   print('done',species,flush=True)
  b.close()
 save('complete')
except Exception as e:
 errors.append(str(e));save('errors');raise
