#!/usr/bin/env python3
"""v78. Same Riad camera, exposure and time. Raw main pass at two densities.
Run from a built checkout. All geometry injection is local to the QA browser.
"""
import base64, io, json, os, tempfile
from v78_garden_review import build, smoke
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(os.getenv('RD_GARDEN_OUT', ROOT/'rd/v78-pass/evidence/garden-lite'))
OUT.mkdir(exist_ok=True, parents=True)
flags = ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
log = dict(status='partial', errors=[], pairs=[], sheets=[], motion=[])
sizes = [(960,720,36), (412,860,72)]

def save(status='partial'):
    log['status'] = status
    (OUT/'manifest.json').write_text(json.dumps(log,indent=2,allow_nan=False))
    if status != 'errors' and log['errors']:
        raise RuntimeError('browser errors')

def unpack(x):
    data=base64.b64decode(x.pop('png').split(',')[1])
    return Image.open(io.BytesIO(data)).convert('RGB')

def array(im):
    return np.asarray(im,dtype=np.float32)

def diff(a,b):
    d=np.abs(array(a)-array(b))
    return dict(mae=float(d.mean()),pctOver3=float((d.max(2)>3).mean()*100),peak=int(d.max()))

def foreground(im):
    a=array(im)
    mask=np.max(np.abs(a-a[0,0]),axis=2)>12
    yy,xx=np.where(mask)
    assert len(xx)>0
    return dict(pixels=int(mask.sum()),fill=float(mask.sum()/((xx.max()-xx.min()+1)*(yy.max()-yy.min()+1))),
                clipped=bool(mask[0].any() or mask[-1].any() or mask[:,0].any() or mask[:,-1].any()))

INSTALL="""()=>{
 const start=performance.now(), count=PERF_FEATURES.length;
 const ctrl=RDGarden.install({features:PERF_FEATURES});
 const ms=performance.now()-start;
 const f=PERF_FEATURES.find(f=>f.id==='rdGarden');
 ctrl.set(true);if(!f.available())throw Error('R1 not active');
 const undo=f.off();if(ctrl.group.visible)throw Error('R1 off');undo();
 if(!ctrl.group.visible)throw Error('R1 restore');ctrl.set(false);
 window.grLab={ctrl,count};return {...ctrl.info,ms};
}"""
POSE="""([w,h,fov,label,hour])=>{
 const {ctrl}=grLab;ctrl.set(false);
 // Environment captures are expensive in software. Cache the actual salon
 // pose once per clock setting and hold it through all four matched views.
 if(grLab.hour!==hour){
   QUALITY.level='high';applyQuality();
   renderer.shadowMap.autoUpdate=true;
   __qa.view({spot:'gr-salon',hour,weather:'clear'});
   QA_STATE.noRender=true;try{step(.033);step(.033);}finally{QA_STATE.noRender=false;}
   __qa.render(1);
   if(hour===14)grLab.dayExposure=renderer.toneMappingExposure;
   grLab.pos=camera.position.clone();grLab.q=camera.quaternion.clone();grLab.hour=hour;
 }
 camera.position.copy(grLab.pos);camera.quaternion.copy(grLab.q);
 renderer.setPixelRatio(1);renderer.setSize(w,h,false);renderer.setRenderTarget(null);
 if(label==='arch'){camera.position.set(0,1.62,-12.05);camera.lookAt(0,1.95,-22);}
 camera.aspect=w/h;camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;SHU.uSoft.value=w===960?1.9:1;
 return {hour:ENV.hour,el:ENV.el,turnDown:ENV.tdn,exposure:renderer.toneMappingExposure,
         pos:camera.position.toArray(),q:camera.quaternion.toArray(),fov};
}"""
FRAME="""([on,samples])=>{
 const {ctrl}=grLab;ctrl.set(on);
 const gl=renderer.getContext(),ids=()=>renderer.info.programs.map(p=>p.id), before=ids();
 renderer.render(scene,camera);gl.finish();
 const warm=ids(), t=[];
 for(let i=0;i<samples;i++){const t0=performance.now();renderer.render(scene,camera);gl.finish();t.push(performance.now()-t0);}
 return {png:renderer.domElement.toDataURL('image/png'),calls:renderer.info.render.calls,
  triangles:renderer.info.render.triangles,programs:ids().length,warmNew:warm.filter(i=>!before.includes(i)).length,
  timedNew:ids().filter(i=>!warm.includes(i)).length,samples,finishMs:samples?t.sort((a,b)=>a-b)[Math.floor(samples/2)]:null};
}"""
def place(pg):
    log['install']=pg.evaluate(INSTALL)
    print('garden',json.dumps(log['install']),flush=True)
    save()
    for hour in [14,21]:
        for w,h,fov,label in [(*size,v) for size in sizes for v in ['arch','salon']]:
            pg.set_viewport_size({'width':w,'height':h})
            row=dict(view=label,width=w,height=h,pose=pg.evaluate(POSE,[w,h,fov,label,hour]))
            images={}
            for name in ['original','pilot','restore']:
                samples=int(label=='arch' and hour==14 and name!='restore')
                m=pg.evaluate(FRAME,[name=='pilot',samples])
                im=unpack(m)
                assert im.size==(w,h)
                images[name]=im
                if name!='restore':
                    path=f'{label}-{hour}-{w}-{name}.webp'
                    im.save(OUT/path,quality=95,method=4)
                    m['path']=path
                row[name]=dict(**m,**diff(images['original'],im))
            log['pairs'].append(row)
            print('place',label,hour,w, row['pilot'],row['restore']['mae'],flush=True)
            save()
            assert row['restore']['mae']<.25, 'restore changed frame'
            row['visibleChange']=row['pilot']['peak']>3
            row['callDelta']=row['pilot']['calls']-row['original']['calls']
            assert not any(row[k]['timedNew'] for k in images), 'new timed programs'
    log['restore']=pg.evaluate("""()=>{const {ctrl,count}=grLab;ctrl.dispose();ctrl.dispose();
      return !scene.getObjectByName('rdGardenPilot') && PERF_FEATURES.length===count &&
             ['grOrangeC','grOliveC'].every(k=>scene.getObjectByName('grGarden:'+k)?.visible);}""")
    assert log['restore']

SETUP="""()=>{
 // Earlier sheets inherited 21:00 adaptation, overexposing the control.
 renderer.toneMappingExposure=grLab.dayExposure;
 const T=THREE,S=new T.Scene(); S.background=new T.Color(0x9fb8cc);
 S.add(new T.HemisphereLight(0xcfe2ff,0x6b5f4c,.9));
 const sun=new T.DirectionalLight(0xffe2c4,2.6);sun.position.set(6,10,7);S.add(sun);
 const G={},h=3,assets=RDGarden.materials();
 for(const s of ['olive','orange']){
   const im=PH_IMG['gr_'+s],tex=alphaMipTex(rdCrownCrop(im,s),.48);
   const m=s==='olive'?MATS.grOliveC:MATS.grOrangeC;
   for(const lod of ['near','mid']){
     const B=new Builder(),b=new T.Group();
     RDGarden.add(B,assets,0,0,0,{species:s,h,lod,seed:87});B.build(b,'pilot');
     G[s+'_pilot_'+lod]=b;G[s+'_prior_'+lod]=rdCrownTree(s,h,87,lod,tex).group;
     const old=new Builder(),o=new T.Group();
     kitTree(old,0,0,0,{species:s,h,seed:87,lod});old.build(o,'r6');G[s+'_r6_'+lod]=o;
     const live=new Builder(),g=new T.Group();
     for(let k=0;k<3;k++)live.add(new T.PlaneGeometry(h,h).translate(0,h/2,0).rotateY(k*Math.PI/3),m);
     live.build(g,'live');G[s+'_live_'+lod]=g;
   }
 }
 for(const g of Object.values(G)){g.visible=false;S.add(g);}
 window.tLab={G,S,cam:new T.PerspectiveCamera(36,4/3,.05,100)};
}"""
SHOT="""([name,w,h,f,d,angle,dx,dy,ss,crop])=>{
 const {G,S,cam}=tLab;
 for(const k in G)G[k].visible=k===name;
 SHU.uSoft.value=w===960?1.9:1; renderer.setRenderTarget(null);
 cam.clearViewOffset();cam.fov=f;cam.aspect=w/h;cam.position.set(d*Math.sin(angle),1.60,d*Math.cos(angle));
 cam.lookAt(0,1.50,0);cam.rotateY(dx);cam.rotateX(dy);
 if(crop)cam.setViewOffset(w,h,(w-crop)/2,(h-crop)/2,crop,crop);
 renderer.setSize((crop||w)*ss,(crop||h)*ss,false);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 renderer.render(S,cam);
 return {png:renderer.domElement.toDataURL('image/png'),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};
}"""
def sheet(pg):
    pg.evaluate(SETUP)
    log['sheetExposure']=pg.evaluate('renderer.toneMappingExposure')
    for s in ['olive','orange']:
        for w,h,f in sizes:
            for d,angle in [(5,.423),(15,.423),(40,.423),(15,2.415),(15,4.61)]:
                lod='mid' if d==40 else 'near'
                row=dict(species=s,width=w,height=h,fov=f,range=d,rad=angle)
                for kind in ['r6','live','prior','pilot']:
                    name=f'{s}_{kind}_{lod}'
                    x=pg.evaluate(SHOT,[name,w,h,f,d,angle,0,0,1,0])
                    im=unpack(x)
                    path=f'{s}-{w}-{d}-{int(angle)}-{kind}.webp'
                    im.save(OUT/path,quality=95)
                    row[kind]=dict(path=path,**x,**foreground(im))
                log['sheets'].append(row)
                save()
        print('sheets',s,flush=True)

def motion(pg):
    # Same 4-pose error-spread metric as tools/shimmer.py. Exact central crop
    # keeps the angular resolution unchanged. Count hot pixels over equal areas.
    for w,h,f in sizes:
        px=np.deg2rad(f/h*.3)
        for s in ['olive','orange']:
            for d,lod in [(15,'near'),(40,'mid')]:
                side=320 if d==15 else 144
                row=dict(species=s,width=w,height=h,fov=f,range=d,crop=side,ss=3)
                for k in ['live','prior','pilot']:
                    residual=[]
                    for x,y in [(0,0),(1,0),(0,1),(-1,-1)]:
                        def render(ss):
                            return unpack(pg.evaluate(SHOT,[f'{s}_{k}_{lod}',w,h,f,d,.423,x*px,y*px,ss,side]))
                        base=render(1).filter(ImageFilter.GaussianBlur(.5))
                        ref=render(3).filter(ImageFilter.GaussianBlur(1.5)).resize(base.size,Image.Resampling.BOX)
                        residual.append(array(base)-array(ref))
                    score=np.std(residual,axis=0).mean(-1)*2
                    row[k]=dict(hot=int((score>6).sum()),mean=float(score.mean()))
                print('motion',row,flush=True)
                log['motion'].append(row)
                save()
try:
    with sync_playwright() as pw:
        b=pw.chromium.launch(args=flags)
        pg=b.new_page(viewport={'width':960,'height':720},device_scale_factor=1)
        pg.on('pageerror',lambda e:log['errors'].append(str(e)[:4000]))
        pg.on('console',lambda m:log['errors'].append(m.text[:12000]) if m.type=='error' else None)
        pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
        pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#riad')
        pg.wait_for_function('window.__qa?.ready || window.__qaError',timeout=600000,polling=1000)
        assert pg.evaluate('!window.__qaError && LOC.id==="riad" && renderer.capabilities.isWebGL2 && THREE.REVISION==="128"')
        for path in ['rd/R6/18_rd_tree.js','tools/rd/v78_tree_crowns.js','tools/rd/v78_garden_trees.js']:
            pg.add_script_tag(content=(ROOT/path).read_text())
        log['gpu']=pg.evaluate("""()=>{const gl=renderer.getContext();return {msaa:gl.getParameter(gl.SAMPLES),renderer:gl.getExtension('WEBGL_debug_renderer_info') ? gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)};}""")
        place(pg)
        sheet(pg)
        motion(pg)
        pg.close()
        save('complete')
        with tempfile.TemporaryDirectory() as tmp:
            review=Path(tmp)/'garden-review.html'
            build(review,OUT)
            smoke(b,review)
            log['reviewCheck']='passed'
        assert any(r['visibleChange'] for r in log['pairs']), 'no changed pixels'
        b.close()
    save('complete')
except Exception as exc:
    log['errors'].append(str(exc)[:5000])
    save('errors')
    raise
