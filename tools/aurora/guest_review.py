"""Render Aurora’s walking routes and selected details from the normal app bundle."""
import base64
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[2]
out = root / 'trial' / 'guest'
out.mkdir(parents=True, exist_ok=True)

take = """({cameraAt, focus, hour, horizontal})=>{
  __qa.view({pos:cameraAt, look:focus, ...(hour===null ? {rel:-23} : {hour})});
  camera.fov = 2*Math.atan(Math.tan(horizontal*Math.PI/360)/camera.aspect)*180/Math.PI;
  camera.updateProjectionMatrix();
  return __qa.render(1);
}"""

# Alternate positions cover normal circulation, including standing up from each seat.
plan = ['au-deck','au-chair','au-wake','au-ship','au-port','au-bar','au-club','au-doors','au-deck']
angles = [
    ('newspaper', [4.04,1.42,-5.51], [4.56,.52,-4.71], 14.2, 35),
    ('rail-and-rope', [5.23,1.53,-6.55], [5.19,.35,-7.84], 14.2, 60),
    ('companionway', [7.12,1.6,6.84], [7.18,.92,8.63], 22.15, 59),
    ('boat-and-davit', [7.05,1.60,-3.22], [8.24,5.18,3.0], 14.2, 60),
    ('deckchair-throw', [3.37,1.50,-3.42], [3.11,.61,-4.28], 14.2, 49),
]

def save(name, data):
    (out/(name+'.jpg')).write_bytes(base64.b64decode(data.split(',',1)[1]))

with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    page=browser.new_page(viewport={'width':960,'height':600})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.route('**/three.min.js',lambda r:r.fulfill(path=root/'vendor/three.min.js',content_type='application/javascript'))
    page.goto((root/'dist/bar-da-praia.html').as_uri()+'?qa#aurora')
    page.wait_for_function('window.__qa?.ready || window.__qaError',timeout=150000)
    assert page.evaluate("window.__qa?.place()==='aurora'")
    page.evaluate("QUALITY.level='standard';applyQuality();renderer.setPixelRatio(1);onResize()")
    report=[]
    for name, position, focus, hour, fov in angles:
        save(name,page.evaluate(take,dict(cameraAt=position,focus=focus,hour=hour,horizontal=fov)))
        print(name,flush=True)
    page.set_viewport_size({'width':720,'height':450})
    page.evaluate('onResize()')
    for start,end in zip(plan,plan[1:]):
        leg=page.evaluate("""([start,end])=>{
            const s=SPOTS.find(p=>p.id===start), t=SPOTS.find(p=>p.id===end);
            const entry=s.walk||s.p, dest=t.walk||t.p;
            const origin=nearestWalk(...entry,3);
            const target=nearestWalk(...dest,3);
            const p=astar(...origin,...target);
            if(!p || p.length < 2) throw Error(start+' to '+end);
            const length=pathLen(p);
            const legs=p.slice(1).map((v,i)=>losClear(...p[i],...v));
            const offsets=[.16,.48,.83].map(k=>pathAt(p,length*k));
            const shots=offsets.map(([x,z,yaw])=>{
              const y=surfaceY(x,z)+1.60;
              return {x,z,y,look:[x-3*Math.sin(yaw),y-.35,z-3*Math.cos(yaw)]};
            });
            return {start,end,length,walkable:legs.every(Boolean),shots};
        }""",[start,end])
        assert leg['walkable'], leg
        for i,shot in enumerate(leg['shots']):
            save(end+'-arrival-'+str(i+1),
                 page.evaluate(take,dict(cameraAt=[shot['x'],shot['y'],shot['z']],focus=shot['look'],
                                         hour=None,horizontal=77)))
        report.append(leg)
        print(start,'to',end,round(leg['length'],2),flush=True)
    (out/'walk.json').write_text(json.dumps({'legs':report,'errors':errors},indent=2))
    assert not errors,errors[:4]
    browser.close()
