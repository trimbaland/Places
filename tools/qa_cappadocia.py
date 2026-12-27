"""Cappadocia-only regression: the real scene, 70 data-driven flights and static seated camera.
Run after tools/build.sh. Saves actual renders, not mockups; requires Chromium.
"""
import base64, json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else 'review')
OUT.mkdir(parents=True, exist_ok=True)
JS = r"""() => {
  const fail = [];
  const check = (v, msg) => { if (!v) fail.push(msg); };
  const views = [], flight = [];
  check(LOC.id === 'cappadocia', 'wrong location');
  check(GV.flight.length === 70, 'expected exactly 70 flights, got ' + GV.flight.length);
  check(LOC.seats().length === 4, 'four seats missing');
  check(BAKE.meshes.length === 29, 'expected 29 baked receivers: ' + BAKE.status);
  check(GV.lavenderDepthFix === 17, 'expected exactly 17 corrected west lavender stems');
  const olives=scene.getObjectByName('gvOliveFill:kitLeafV');
  check(olives && olives.geometry.index.count/3===2160 && !olives.userData.bkSrc,
    'olive infill must remain a small separate non-baked batch');
  check(LOC.duskRange[0] < LOC.startHour && LOC.startHour < LOC.duskRange[1], 'invalid sunrise range');
  const nav = __qa.checks();
  for (const [k,v] of Object.entries(nav)) check(v.length === 0, k + ': ' + v.join('; '));
  __qa.view({seat:'tea',hour:6.075}); __qa.render(2);
  const seat = camera.position.clone();
  const snapshots = [];
  for (const h of [5.59, 5.85, 6.075, 6.235, 6.62]) {
    ENV.hour = h; gvFly();
    check(GV.envelopes.every(o=>o.visible), 'fleet hidden at ' + h);
    const points=GV.flight.map(f=> {
      const a=f.attr.aLift, i=f.index;
      return [a.getX(i),a.getY(i),a.getZ(i),a.getW(i)];
    });
    check(points.every(p=>p.every(Number.isFinite)&&p[3]>0),'invalid flight transforms at '+h);
    check(new Set(points.map(p=>p.slice(0,3).join(','))).size===70,'overlapping flight centres at '+h);
    check(camera.position.distanceTo(seat)<.00001,'camera displaced by balloons');
    flight.push({hour:h,count:points.length,aboveGround:points.filter(p=>p[1]>-14).length});
    snapshots.push(points);
  }
  check(snapshots[0].every((p,i)=>p.some((x,j)=>Math.abs(x-snapshots.at(-1)[i][j])>.01)),'one or more flights failed to move');
  ENV.weather='rain'; gvFly();
  check(GV.envelopes.every(o=>!o.visible) && !GV.burn,'rain must suppress flights and burner');
  ENV.weather='clear'; ENV.hour=22; gvFly();
  check(GV.envelopes.every(o=>!o.visible),'night must suppress flights');
  ENV.hour=6.235; gvFly();
  check(GV.envelopes.every(o=>o.visible),'return to overhead must restore fleet');
  return {fail, flight, navigation:nav, bake:BAKE.status, lavenderDepthFix:GV.lavenderDepthFix};
}"""
with sync_playwright() as p:
    browser=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=browser.new_page(viewport={'width':960,'height':960})
    errors=[]
    pg.on('pageerror',lambda e: errors.append(str(e)))
    pg.on('console',lambda m: errors.append(m.text[:500]) if m.type=='error' else None)
    pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
    pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#cappadocia')
    pg.wait_for_function('window.__qa?.ready || window.__qaError',timeout=900000,polling=1000)
    assert not pg.evaluate('window.__qaError || null'), 'Cappadocia boot failed'
    result=pg.evaluate(JS)
    for seat in ['tea','pool']:
        img=pg.evaluate("""seat=>{__qa.view({seat,hour:6.235}); __qa.render(2);
            const p=camera.position.clone();
            __qa.view({pos:p.toArray(),look:[p.x,p.y+5,p.z-.6],hour:6.235});
            return __qa.render(3);
        }""",seat)
        (OUT/f'cappadocia_overhead_{seat}.jpg').write_bytes(base64.b64decode(img.split(',',1)[1]))
    browser.close()
    result['errors']=errors
    print(json.dumps(result,indent=2))
    if result['fail'] or errors: sys.exit(1)
