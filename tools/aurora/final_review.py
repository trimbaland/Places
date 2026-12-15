"""Matched comparison cameras and final checks for SS Aurora."""
import ast
import base64
import json
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
PACKAGE = Path(os.environ.get('PLACES_REVIEW_ROOT', ROOT)).resolve()
MODE = sys.argv[1]
OUT = ROOT / 'trial' / MODE
OUT.mkdir(parents=True, exist_ok=True)

# All comparisons use fixed world positions, targets, horizontal FOV, weather and time.
CAMERAS = [
    ('01-standing-forward',[.15,1.60,-6.92],[.10,4.95,1.27],105,None),
    ('01-seated-forward',[2.794,1.278,-4.168],[.18,5.05,.95],122,None),
    ('01-standing-port',[.15,1.60,-6.92],[-6.87,4.45,1.12],75,None),
    ('01-standing-starboard',[.15,1.60,-6.92],[6.87,4.45,1.12],75,None),
    ('01-seated-port',[2.794,1.278,-4.168],[-6.76,4.50,1.12],74,None),
    ('01-seated-starboard',[2.794,1.278,-4.168],[6.81,4.51,1.33],89,None),
    ('02-crew-door',[7.01,1.60,6.47],[7.17,1.30,8.89],58,14.2),
    ('03-au-wake',[-.72,1.60,-9.88],[.27,-3.5,-24.2],75,None),
    ('03-stern-straight-down',[-.72,1.65,-10.87],[-.72,-12,-10.87],64,None),
    ('04-pillar-one-metre',[1.40,1.49,-1.18],[1.40,1.52,-.18],63,14.2),
    ('05-windows-and-spill',[4.13,1.60,-3.69],[2.90,.87,.17],81,22.15),
    ('05-porthole-and-threshold',[7.49,1.57,6.99],[6.77,1.05,8.89],78,22.15),
    ('06-meridian-turn-down',[0,1.60,1.21],[0,1.82,6.60],83,22.15),
    ('06-tray',[ -.99,1.60,5.81],[-1.78,1.205,6.77],49,22.15),
    ('07-bottle-spacing',[.06,1.61,5.52],[0,2.07,8.47],98,None),
    ('07-blanket',[3.37,1.50,-3.42],[3.11,.61,-4.28],49,14.2),
    ('07-seat-reverse',[2.794,1.278,-4.168],[1.49,1.28,5.38],77,None),
]
CAST = """({pos,look,fov,hour, spot, rel, mode})=>{
  camera.up.set(0,1,0);
  if(pos && pos[0]===look[0] && pos[2]===look[2])camera.up.set(0,0,-1);
  const when=hour===null ? {rel:rel??-23} : {hour};
  if (mode && LOC._td) { LOC._td.mode=mode; }
  __qa.view(spot ? {spot,...when} : {pos,look,...when});
  camera.fov=2*Math.atan(Math.tan(fov*Math.PI/360)/camera.aspect)*180/Math.PI;
  camera.updateProjectionMatrix();
  const jpg=__qa.render(1);
  return {jpg, at:camera.position.toArray(), dir:camera.quaternion.toArray(), fov,
    hour:ENV.hour, dim:ENV.tdn, ...__qa.info()};
}"""


def source_js(file):
    tree = ast.parse((ROOT / 'tools' / file).read_text())
    return next(ast.literal_eval(s.value) for s in tree.body
                if isinstance(s, ast.Assign) and getattr(s.targets[0], 'id', '') == 'JS')


def render(page, name, **spec):
    result = page.evaluate(CAST, spec)
    (OUT/(name+'.jpg')).write_bytes(base64.b64decode(result.pop('jpg').split(',',1)[1]))
    print(name, json.dumps(result), flush=True)
    return result


def inspect(page):
    page.set_viewport_size({'width':360,'height':260})
    page.evaluate('onResize()')
    report = {'qa': page.evaluate('__qa.checks()')}
    report['zfight'] = json.loads(page.evaluate(source_js('zfight.py'), [.002,None]))
    report['seatprobe'] = page.evaluate(source_js('seatprobe.py'))
    for file in ('preflight_core.js','preflight_diff.js','preflight_scene.js'):
        page.add_script_tag(content=(ROOT/'tools'/'rd'/file).read_text())
    faces = page.evaluate('()=>window.__rdPreflight.faces(90000)')
    for entry in faces.pop('evidence'):
        (OUT/(entry['key']+'.png')).write_bytes(base64.b64decode(entry['png'].split(',',1)[1]))
    report['insideOut'] = faces
    report['xrperf'] = page.evaluate(source_js('xrperf.py'), {'v':{'seat':'main','rel':-23}})
    # Derive the simulated stereo triangle count from the probe's identical two fields of view.
    report['xrsession'] = page.evaluate(source_js('xrsession.py'), {'n':96,'diag':['skip slow caster profiling']})
    return report


with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    p = b.new_page(viewport={'width':1056,'height':660})
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' or 'frame skipped' in m.text else None)
    p.route('**/three.min.js',lambda r:r.fulfill(path=PACKAGE/'vendor/three.min.js',content_type='application/javascript'))
    p.goto((PACKAGE/'dist/bar-da-praia.html').as_uri()+'?qa#aurora')
    p.wait_for_function('window.__qa?.ready || window.__qaError',timeout=150000)
    assert p.evaluate("window.__qa?.place()==='aurora'")
    p.evaluate("QUALITY.level='standard';applyQuality();renderer.setPixelRatio(1);onResize()")
    if MODE in ('before','after'):
        data={name:render(p,name,pos=pos,look=look,fov=fov,hour=hour)
              for name,pos,look,fov,hour in CAMERAS}
    elif MODE=='sheet':
        data={}
        for spot in p.evaluate("SPOTS.map(s=>s.id)"):
            for n,h in [('sunset',None),('night',22.15)]:
                name=spot+'-'+n
                data[name]=render(p,name,spot=spot,hour=h,fov=77)
        data['forward']=render(p,'forward',pos=[.15,1.60,-6.92],look=[.10,4.95,1.27],fov=105,hour=None)
        data['down-over-side']=render(p,'down-over-side',pos=[7.91,1.60,-3.20],look=[9.9,-4.5,-3.00],fov=78,hour=None)
        data['lights-up']=render(p,'lights-up',pos=[0,1.60,1.21],look=[0,1.82,6.60],fov=83,hour=22.15,mode='off')
    elif MODE=='inspect':
        data=inspect(p)
    else:
        raise ValueError(MODE)
    report={'data':data,'errors':errors}
    (OUT/'report.json').write_text(json.dumps(report,indent=2))
    if MODE=='inspect':
        assert not any(data['qa'].values()),data['qa']
        assert data['insideOut']['scanned']==data['insideOut']['expected']
        assert all(seat['seatTop'] for seat in data['seatprobe'])
        assert data['xrsession']['newPrograms']==0,data['xrsession']
    assert not errors,errors[:8]
    b.close()
