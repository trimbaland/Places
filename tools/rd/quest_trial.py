"""Integration check of the opt-in pacing trial on a disposable QA page.
Run bash tools/build.sh first. No edits to src or the packaged app.
"""
from pathlib import Path
import json, tempfile, sys
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[2]
here = Path(__file__).resolve().parent
source = (root/'dist/bar-da-praia.html').read_text()
anchor = '  swSnapshot();'
assert source.count(anchor)==1 and source.count('async function boot() {')==1
patched = '--baseline' not in sys.argv
if patched:
    source = source.replace('async function boot() {', (here/'quest_pacing.js').read_text()+'\nasync function boot() {')
watch="""  {
    const originalLoop=window.xrLoop, originalStep=window.step;
    const monitor=window.__clockCheck={pageTicks:0,headsetTicks:0,pageSteps:0,headsetSteps:0};
    let kind=null;
    window.xrLoop=function(t,frame){
      kind=frame?'headset':'page'; monitor[kind+'Ticks']++;
      try{return originalLoop(t,frame)}finally{kind=null}
    };
    window.step=function(dt){
      if(kind)monitor[kind+'Steps']++;
      return originalStep(dt);
    };
  }
"""
source=source.replace(anchor,('  rdQuestInstall();\n' if patched else '')+watch+anchor)
mock=(here/'quest_route.js').read_text()
assert mock.count('new Frame()')==1
mock=mock.replace('new Frame()', 'Object.assign(new Frame(),{session:XR.session})')
# Keep the pending arrival from the actual trial. Original controls select
# the same seat explicitly, even if a page tick cleared XR.frame.
if patched:
    mock=mock.replace('if(!XR.cur || XR.cur.id!==spot)',"if(LOC.id==='riad' && (!XR.cur || XR.cur.id!==spot))")
def emit(k,x):
    print(k,json.dumps(x,separators=(',',':')),flush=True)

# Feed the actual in-app controller a fixed clock sequence. No draw or new
# pose is requested during this separate logic test.
TRACE="""()=>{
  let t=0,first=null;const a=window.__rdQuest.requests;
  for(let i=1;i<=128;i++){
    const dt=(i%8===0?2:1)/72;t+=dt;XR.t+=dt;
    xrStats(dt);xrFoveate(dt);
    if(XR.fov>.25 && first===null)first=t;
  }
  return {first,requests:window.__rdQuest.requests-a,level:XR.session.renderState.baseLayer.fixedFoveation};
}"""

with tempfile.NamedTemporaryFile(mode='w',suffix='.html',dir=root/'dist',encoding='utf8') as temp, sync_playwright() as p:
    temp.write(source)
    temp.flush()
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':320,'height':160},is_mobile=True,has_touch=True,
        user_agent='Mozilla/5.0 (Linux; Android 14; Quest 3S) AppleWebKit/537.36 OculusBrowser/QA Mobile').new_page()
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)[:320]))
    pg.on('console',lambda m:emit('console',m.text[:320]) if m.type=='error' or 'frame skipped' in m.text else None)
    pg.route('**/three.min.js',lambda r:r.fulfill(path=root/'vendor/three.min.js',content_type='application/javascript'))
    pg.add_init_script(script=mock)
    pg.goto(Path(temp.name).as_uri()+'?qa#riad')
    pg.wait_for_function('window.__qa?.ready||window.__qaError',timeout=420000,polling=500)
    assert not pg.evaluate('window.__qaError||null'),pg.evaluate('window.__qaError')
    emit('ready',pg.evaluate('routeSim.prepare()'))
    if patched:pg.evaluate('routeSim.strict=true')
    # No synthetic headset frames here. A renderer driven only by the XR
    # session cannot advance Places during these three window callbacks.
    check=pg.evaluate("""async()=>{
      const a={...window.__clockCheck};
      for(let i=0;i<3;i++)await new Promise(resolve=>window.requestAnimationFrame(resolve));
      const z=window.__clockCheck;
      return Object.fromEntries(Object.keys(a).map(k=>[k,z[k]-a[k]]));
    }""")
    emit('clock',check)
    assert check['headsetTicks']==0 and check['pageTicks']>=2,check
    assert check['pageSteps']==(0 if patched else check['pageTicks']),check
    for name,seat in [('riad','gr-seat'),('newyork','ny-terrace')]:
        if name=='newyork':
            swap=pg.evaluate('routeSim.route()')
            emit('switch',swap)
            assert swap['ok'] and not swap['loading']
        if name=='newyork' and patched:
            assert not swap['expired']
            pending=pg.evaluate('({queued:__rdQuest.queued,seat:XR.pending?.spot?.id,level:XR.fov,oldStats:!!XR.st})')
            emit('arrival',pending)
            emit('arrivalState',pg.evaluate('({totals:XR.st || null,last:XR.last,visit:window.__labS?.vis?.place || null})'))
            assert pending==dict(queued=1,seat=seat,level=.25,oldStats=False),pending
        d=pg.evaluate('routeSim.probe()')
        emit('scene',{k:v for k,v in d.items() if k!='rows'})
        for row in d['rows']:emit('frame',row)
        assert d['id']==name and d['seat']==seat and not d['warnings'] and not errors,errors
        assert all(r['calls']>0 and r['gl']==0 for r in d['rows'])
        assert all(r['error'] is not None and r['error']<.01 and not r['fresh'] for r in d['rows'] if r['phase'] in ('look','night'))
        ticks=pg.evaluate('({...window.__clockCheck})')
        emit('ticks',ticks)
        if not patched:continue
        assert ticks['pageSteps']==0 and ticks['headsetSteps']==(23 if name=='riad' else 46),ticks
        trace=pg.evaluate(TRACE)
        emit('cadence',trace)
        assert trace['requests']==1 and .9 < trace['first'] < 1.6 and trace['level']==.5,trace
    b.close()
