#!/usr/bin/env python3
"""R2 pre-flight: scratch copy of built HTML, no source or live-app changes.
Usage: python3 tools/preflight.py PLACE [--out DIR] [--fixture NAME]
Dependencies: Playwright, NumPy, Pillow. Run after tools/build.sh.
"""
import argparse, base64, io, json, os, re, tempfile, time
from pathlib import Path
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
def repetition(image):
    """Normalized non-circular 2-D autocorrelation of a high-pass floor crop."""
    a=np.asarray(image.convert('L').resize((256,256)),dtype=np.float64)
    # Remove local slow illumination gradients and normalize.
    from PIL import ImageFilter
    low=np.asarray(Image.fromarray(a.astype('uint8')).filter(ImageFilter.GaussianBlur(8)),dtype=float)
    a-=low;a-=a.mean()
    if a.std()<2:return None
    f=np.fft.rfft2(a,s=(512,512));cor=np.fft.irfft2(f*f.conj(),s=(512,512)).real
    norm=cor[0,0]
    best=None
    for dy in range(-100,101):
        for dx in range(-100,101):
            if (dy<0 or (dy==0 and dx<=0)) or not 16<=np.hypot(dx,dy)<=100:continue
            v=cor[dy%512,dx%512]/norm*65536/((256-abs(dx))*(256-abs(dy)))
            if best is None or v>best[0]:best=(float(v),dx,dy)
    return best

def decode(s):return Image.open(io.BytesIO(base64.b64decode(s.split(',',1)[1]))).convert('RGB')

def regression_bundle(src,html,place):
    """Reintroduce equivalent faults into a disposable copy of today's bundle.
    These are targeted source mutations, not byte-for-byte old release checkouts.
    """
    manifest=re.search(r'const PLACE_FILES = (\{[^\n]+\});',src)
    if not manifest:raise RuntimeError('place manifest missing')
    rel=json.loads(manifest[1])[place]
    original=html.parent/rel
    js=original.read_text()
    if place=='santorini':
        start=js.index('function stRoundWallG(');end=js.index('function ',start+len('function '))
        before='idx.push(a, c, b, b, c, d);';after='idx.push(a, b, c, b, d, c);'
    elif place=='riad':
        start=js.index('function grRest(');end=js.index('function ',start+len('function '))
        before='sy - 0.006 - lo';after='sy - 0.045 - lo'
    elif place=='eiffel':
        start=js.index('function geFoyer(');end=js.index('function geFurnish(',start)
        before='const x = F.x1 - 0.19, z = zc';after='const x = 0.55, z = (GE.hallDoor[0]+GE.hallDoor[1])/2'
    else:raise ValueError('regression available for santorini, riad, eiffel')
    block=js[start:end]
    if block.count(before)!=1:raise RuntimeError('regression anchor changed: '+place)
    js=js[:start]+block.replace(before,after,1)+js[end:]
    with tempfile.NamedTemporaryFile(mode='w',suffix='.js',prefix='rd-regression-',dir=original.parent,delete=False,encoding='utf8') as tmp:tmp.write(js)
    target=Path(tmp.name)
    return src.replace(json.dumps(rel),json.dumps(target.relative_to(html.parent).as_posix()),1),target

def main():
    p=argparse.ArgumentParser();p.add_argument('place',nargs='?');p.add_argument('--self-test',action='store_true');p.add_argument('--out',default='/tmp/preflight');p.add_argument('--face-ms',type=int,default=45000);p.add_argument('--fixture',choices=['winding','cushion','door']);p.add_argument('--regression',action='store_true');p.add_argument('--baseline',type=Path);args=p.parse_args()
    if args.self_test:
      rng=np.random.default_rng(21);tile=rng.integers(0,256,(32,32),dtype=np.uint8)
      peak=repetition(Image.fromarray(np.tile(tile,(8,8))))
      noise=repetition(Image.fromarray(rng.integers(0,256,(256,256),dtype=np.uint8)))
      assert peak[0]>.55 and noise[0]<.55 and repetition(Image.fromarray(np.full((256,256),120,dtype=np.uint8))) is None
      print('PASS: repetition vs random and flat controls',peak,noise);return
    if not args.place:p.error('PLACE required unless --self-test')
    baseline=None
    if args.baseline:
      baseline=json.loads(args.baseline.read_text())
      if baseline.get('place')!=args.place:p.error('baseline place mismatch')
      if not isinstance(baseline.get('allIssues',baseline.get('issues')),list):p.error('invalid baseline issues')
    out=Path(args.out)/args.place;out.mkdir(parents=True,exist_ok=True)
    html=Path(os.environ.get('HTML',ROOT/'dist/bar-da-praia.html')).resolve()
    src=html.read_text()
    anchor='  swSnapshot();'
    if anchor not in src:raise SystemExit('R2: build hook not found; rebuild from supported main')
    if args.regression and args.fixture:p.error('choose one regression mode')
    mutated=None
    if args.regression:src,mutated=regression_bundle(src,html,args.place)
    injection=(ROOT/'tools/rd/preflight_core.js').read_text()+'\n'+(ROOT/'tools/rd/preflight_diff.js').read_text()+'\n'+(ROOT/'tools/rd/preflight_scene.js').read_text()
    # Do not inject raw script outside engine scope: Builder is lexical.
    tmp=tempfile.NamedTemporaryFile(mode='w',suffix='.html',prefix='rd-preflight-',dir=html.parent,delete=False,encoding='utf8')
    with tmp:tmp.write(src.replace(anchor,injection+'\n'+anchor,1))
    t=time.monotonic();errors=[]
    try:
      with sync_playwright() as p:
        browser=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        page=browser.new_page(viewport={'width':412,'height':860});page.on('pageerror',lambda e:errors.append(str(e)[:200]))
        page.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
        page.goto(Path(tmp.name).as_uri()+'?qa#'+args.place)
        page.wait_for_function('window.__qa?.ready || window.__qaError',timeout=120000,polling=500)
        err=page.evaluate('window.__qaError || null')
        if err:raise RuntimeError(err)
        if args.fixture:
          page.evaluate(r"""kind=>{
            const s=SPOTS[0],p=poseOf(s).pos;
            if(kind==='winding'){
              const g=new THREE.BoxGeometry(.65,.65,.65);const a=g.index.array;for(let i=0;i<a.length;i+=3){const t=a[i+1];a[i+1]=a[i+2];a[i+2]=t;}
              const m=new THREE.MeshStandardMaterial({color:0x996644});m.name='RD_fixture_inside_out';const o=new THREE.Mesh(g,m);o.position.copy(p).add(new THREE.Vector3(0,0,-1.5));scene.add(o);
            }else if(kind==='cushion'){
              const B=new Builder(),m=new THREE.MeshStandardMaterial(),n=new THREE.MeshStandardMaterial();m.name='RD_fixture_cushion';n.name='RD_fixture_seat';
              B.add(new THREE.BoxGeometry(.7,.25,.7),n,new THREE.Matrix4().makeTranslation(p.x,p.y-.7,p.z-1.4));
              B.add(new THREE.BoxGeometry(.35,.2,.35),m,new THREE.Matrix4().makeTranslation(p.x,p.y-.52,p.z-1.4));B.build(scene,'RD_fixture');
            }else if(kind==='door'){
              // Scratch nav fixture: an actual gap in a structural wall and a furniture collider.
              const s=NAV.res,nx=NAV.nx,nz=NAV.nz,i=Math.floor((p.x-NAV.x0)/s),j=Math.floor((p.z-NAV.z0)/s);
              if(i<8||j<8||i>=nx-8||j>=nz-8)throw Error('fixture out of grid');
              for(let z=j-7;z<=j+7;z++)for(let x=i-7;x<=i+7;x++){NAV.walk[z*nx+x]=(Math.abs(x-i)<=1&&Math.abs(z-j)>1)?0:1;NAV.h[z*nx+x]=p.y-1.6;}
              const x=NAV.x0+(i+.5)*s,z=NAV.z0+(j+.5)*s;COLL.rect.push({x:x+.65,z,hw:.18,hd:.25,rot:0,tag:'RD_fixture_console'});
            }
          }""",args.fixture)
        if not page.evaluate('renderer.capabilities.isWebGL2'):raise RuntimeError('WebGL2 required for diagnostic harness; no scene verdict')
        data=page.evaluate('window.__rdPreflight.collect()')
        face=page.evaluate('ms=>window.__rdPreflight.faces(ms)',args.face_ms)
        data['issues']+=face['issues']
        for e in face['evidence']:decode(e['png']).save(out/(e['key']+'.png'))
        # Use fixed day, camera and 36-degree FOV. Downward view only, not arbitrary scene images.
        page.set_viewport_size({'width':960,'height':720})
        floor_scanned=0
        for s in data['spots']:
          if time.monotonic()-t>150:break
          try:
            x,y,z=s['at']
            img=decode(page.evaluate(r"""a=>{__qa.view({pos:a,look:[a[0],a[1]-2,a[2]-.01],hour:15,weather:'clear'});camera.fov=36;camera.updateProjectionMatrix();return __qa.render(2);}""",s['at']))
            floor_scanned+=1
            w,h=img.size;crop=img.crop((w*.15,h*.15,w*.85,h*.85));peak=repetition(crop)
            if peak and peak[0]>.55:
              key='tiling-'+str(len(data['issues']));crop.save(out/(key+'.png'))
              data['issues'].append({'kind':'tiling','at':s['at'],'label':'downward view','score':40,'detail':f'ACF {peak[0]:.2f} at {peak[1]},{peak[2]} pixels (256px crop; review)','evidence':key})
          except Exception as e:errors.append('floor '+str(e)[:150])
        all_issues=page.evaluate('a=>RDPreflight.rank(a.issues,a.spots,Infinity)',data)
        changes=page.evaluate('a=>RDPreflightDiff.diff(a.current,a.old)',{'current':all_issues,'old':baseline.get('allIssues',baseline.get('issues'))}) if baseline is not None else all_issues
        ranked=changes[:39]
        # Non-face issues get a close view from the nearest spot's direction.
        # Crops may show occlusion rather than the actual fault; never silently call that proof.
        page.set_viewport_size({'width':412,'height':860})
        for i,a in enumerate(ranked):
          if a.get('evidence') and (out/(a['evidence']+'.png')).exists():continue
          if time.monotonic()-t>170:break
          key='issue-%02d'%(i+1)
          try:
            img=decode(page.evaluate(r"""a=>{const s=SPOTS.find(s=>s.id===a.spot)||SPOTS[0],p=poseOf(s).pos,v=new THREE.Vector3(...a.at);let d=p.clone().sub(v);if(d.length()<.15)d.set(0,.3,1);d.normalize().multiplyScalar(1.8);const q=v.clone().add(d);__qa.view({pos:q.toArray(),look:a.at,hour:15,weather:'clear'});camera.fov=50;camera.updateProjectionMatrix();return __qa.render(2);}""",a))
            w,h=img.size;img.crop((w*.08,h*.22,w*.92,h*.78)).save(out/(key+'.png'));a['evidence']=key
          except Exception as e:errors.append('crop '+str(e)[:150])
        stats=page.evaluate('__qa.stats()');browser.close()
      report={'place':args.place,'fixture':'source-regression' if args.regression else args.fixture,'counts':data['counts'],'faceViews':[face['scanned'],face['expected']],'faceMs':face['ms'],'floorViews':[floor_scanned,len(data['spots'])],'issues':ranked,'allIssues':all_issues,'baseline':str(args.baseline) if args.baseline else None,'baselineLegacyCapped':baseline is not None and 'allIssues' not in baseline,'changeCount':len(changes),'totalCandidates':len(data['issues']),'errors':errors[:12],'skips':data['skips'],'elapsed':round(time.monotonic()-t,2),'stats':stats}
      (out/'report.json').write_text(json.dumps(report,indent=2))
      print(f"{args.place}: {len(ranked)}/{len(changes)} {'new/worsened' if baseline is not None else 'candidates'} | face views {face['scanned']}/{face['expected']} | {report['elapsed']}s | {out}/report.json" + (' | legacy baseline may omit candidates' if report['baselineLegacyCapped'] else '') + (' | incomplete coverage: review JSON' if errors or face['scanned']<face['expected'] or floor_scanned<len(data['spots']) else ''))
      for i,a in enumerate(ranked,1):
        print(f"{i:02} {a.get('change','')} {a['kind']} {a['label']} near {a['spot']} {a['detail']} | {a.get('evidence','NO CROP')}")
    finally:
      Path(tmp.name).unlink(missing_ok=True)
      if mutated:mutated.unlink(missing_ok=True)
if __name__=='__main__':main()
