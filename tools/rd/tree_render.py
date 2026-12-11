#!/usr/bin/env python3
"""R6 scratch viewer. Build first. Default: existing Paraty palm card vs date palm.
python3 tools/rd/tree_render.py --species datePalm --out /tmp/r6-palm
Other species: --species olive --card 'PH_IMG.palms' is NOT matched; omit
--card via --geometry-only for species-only review. No scene edits persist."""
import argparse,base64,json,os,time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
p=argparse.ArgumentParser();p.add_argument('--species',default='datePalm');p.add_argument('--place',default='paraty');p.add_argument('--card',default='PH_IMG.palms');p.add_argument('--geometry-only',action='store_true');p.add_argument('--out',type=Path,default=Path('/tmp/r6-tree'));a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 page=b.new_page(viewport={'width':960,'height':720});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 page.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
 page.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#'+a.place)
 page.wait_for_function('window.__qa?.ready || window.__qaError',timeout=600000)
 assert page.evaluate('!window.__qaError && renderer.capabilities.isWebGL2'),'Boot or WebGL2 failed'
 page.add_script_tag(path=str(ROOT/'rd/R6/18_rd_tree.js'))  # parked outside the engine (v75): loaded only for this harness
 info=page.evaluate(r"""([species,expr,geoOnly])=>{
   const h=6, S=new THREE.Scene();
   S.background=new THREE.Color(0xb6c6d1); S.add(new THREE.HemisphereLight(0xe2efff,0x857662,1.25));
   const sun=new THREE.DirectionalLight(0xffe4c8,2);sun.position.set(5,9,4);S.add(sun);
   const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:0x79765b,roughness:1}));ground.rotation.x=-Math.PI/2;S.add(ground);
   const groups={}; const t0=performance.now();
   for(const lod of ['near','mid']){const B=new Builder(),g=new THREE.Group();const x=kitTree(B,0,0,0,{species,h,seed:87,lod});B.build(g,'rdTreeTest');S.add(g);groups[lod]=g;}
   if(!geoOnly){const img=(0,eval)(expr);if(!img||!img.width)throw Error('Requested existing card image missing');const c=pyCardMesh([[0,0,0,h,0,1]],img,'rdTreeBaseline');if(!c)throw Error('Card creation failed');S.add(c);groups.card=c;}
   const cam=new THREE.PerspectiveCamera(36,4/3,.05,150);window.R6VIEW={S,cam,groups,h};return {generateMs:performance.now()-t0,groups:Object.keys(groups),card:geoOnly?null:expr};
 }""",[a.species,a.card,a.geometry_only])
 results=[]
 for W,H,F in [(412,860,50),(960,720,36)]:
  for distance in [5,15,40]:
   for kind in info['groups']:
    shot=page.evaluate(r"""([w,h,f,d,kind])=>{
     const {S,cam,groups}=R6VIEW;renderer.setPixelRatio(1);renderer.setSize(w,h,false);renderer.setRenderTarget(null);
     cam.aspect=w/h;cam.fov=f;cam.position.set(0,1.7,d);cam.lookAt(0,2.9,0);cam.updateProjectionMatrix();
     for(const [k,g] of Object.entries(groups))g.visible=k===kind;
     const gl=renderer.getContext();renderer.compile(S,cam);renderer.render(S,cam);gl.finish();
     const samples=[];for(let i=0;i<5;i++){let t=performance.now();renderer.render(S,cam);gl.finish();samples.push(performance.now()-t);}samples.sort((a,b)=>a-b);
     const metrics={calls:renderer.info.render.calls,tris:renderer.info.render.triangles,programs:renderer.info.programs.length,textures:renderer.info.memory.textures,medianMs:samples[2]};
     const png=renderer.domElement.toDataURL('image/png');
     cam.position.x+=.025;cam.lookAt(.025,2.9,0);renderer.render(S,cam);const shifted=renderer.domElement.toDataURL('image/png');
     return {png,shifted,metrics};
    }""",[W,H,F,distance,kind])
    stem=f'{a.species}-{W}x{H}-{distance}m-{kind}'
    for key,suffix in [('png',''),('shifted','-headshift')]:
     (a.out/(stem+suffix+'.png')).write_bytes(base64.b64decode(shot[key].split(',')[1]))
    results.append(dict(view=stem,**shot['metrics']))
    print(stem,shot['metrics'],flush=True)
 (a.out/'metrics.json').write_text(json.dumps(dict(info=info,views=results,errors=errors[:20]),indent=2))
 b.close()
 if errors:raise SystemExit('Review browser errors in metrics.json')
