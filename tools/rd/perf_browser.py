#!/usr/bin/env python3
"""R1 integration gate in a full Places checkout; one place per invocation.
Run after tools/build.sh: python3 tools/rd/perf_browser.py santorini
Uses real renderer, simulated XR flag (NOT compositor/hand tracking).
"""
import json, os, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
place=sys.argv[1] if len(sys.argv)>1 else 'santorini'
out=Path(os.environ.get('RD_OUT','/tmp/places-r1'));out.mkdir(parents=True,exist_ok=True)
JS=r"""(xr) => {
 const P=window.__rdPerf;if(!P)throw Error('RD module missing');
 __qa.view({spot:SPOTS[0].id,hour:15,weather:'clear'});
 QA_STATE.paused=true; QA_STATE.freeze=false; ENV.rate=0;
 for(let i=0;i<3;i++)step(.016);
 XR.on=xr;const before=new Set(renderer.info.programs.map(p=>p.id));
 const t=performance.now();if(!P.start({testMs:160}))throw Error('probe did not start');
 let frames=0;
 while(P.run && performance.now()-t<45000 && frames<300){step(1/72);renderer.getContext().finish();frames++;}
 if(P.run)P.cancel();
 XR.on=false; const report=P.getReport();
 return {report,frames,elapsed:performance.now()-t,newPrograms:renderer.info.programs.filter(p=>!before.has(p.id)).length,complete:report.includes('Complete;'),stageRows:P.last.rows.map(r=>({label:r.label,n:r.dt.length}))};
}"""
with sync_playwright() as p:
 opts={'args':['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}
 if os.getenv('CHROMIUM'):opts['executable_path']=os.environ['CHROMIUM']
 b=p.chromium.launch(**opts)
 pg=b.new_page(viewport={'width':412,'height':860})
 errors=[];pg.on('pageerror',lambda e:errors.append(str(e)[:300]))
 pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
 pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa&rdperf=1#'+place)
 pg.wait_for_function('window.__qa?.ready || window.__qaError',timeout=120000,polling=500)
 error=pg.evaluate('window.__qaError || null')
 if error:raise RuntimeError(error)
 assert pg.evaluate('renderer.capabilities.isWebGL2'),'WebGL2 unavailable'
 # Evidence shows the actual stationary view, not fake device timing.
 pg.screenshot(path=str(out/(place+'-phone.png')))
 result=pg.evaluate(JS,False);print(json.dumps({'phone':result}),flush=True)
 assert result['complete'] and result['newPrograms']==0,result
 pg.evaluate("if(window.__rdPerf.dialog)window.__rdPerf.dialog.hidden=true")
 pg.set_viewport_size({'width':960,'height':720})
 pg.evaluate("onResize();camera.fov=36;camera.updateProjectionMatrix();renderer.render(scene,camera)")
 pg.screenshot(path=str(out/(place+'-headset-density.png')))
 result=pg.evaluate(JS,True);print(json.dumps({'simulatedXR':result,'errors':errors}),flush=True)
 assert result['complete'] and result['newPrograms']==0 and not errors,result
 b.close()
