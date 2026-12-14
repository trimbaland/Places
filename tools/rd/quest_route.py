"""Run from the root after build. Optional PLACES_ROOT selects an earlier checkout."""
import json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(os.environ.get('PLACES_ROOT','.')).resolve()
start=sys.argv[1] if len(sys.argv)>1 else 'riad'
assert start in ('riad','newyork')
def emit(k,o):print(k,json.dumps(o,separators=(',',':')),flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_context(viewport={'width':320,'height':160},is_mobile=True,has_touch=True,
        user_agent='Mozilla/5.0 (Linux; Android 14; Quest 3S) AppleWebKit/537.36 OculusBrowser/QA Mobile').new_page()
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)[:320]))
    pg.on('console',lambda m:emit('console',m.text[:320]) if m.type=='error' or 'frame skipped' in m.text else None)
    pg.route('**/three.min.js',lambda r:r.fulfill(path=root/'vendor/three.min.js',content_type='application/javascript'))
    pg.add_init_script(path=Path(__file__).with_suffix('.js'))
    pg.goto((root/'dist/bar-da-praia.html').as_uri()+'?qa#'+start)
    pg.wait_for_function('window.__qa?.ready||window.__qaError',timeout=400000,polling=500)
    assert not pg.evaluate('window.__qaError||null'),pg.evaluate('window.__qaError')
    emit('ready',pg.evaluate('routeSim.prepare()'))
    for place in (['riad','newyork'] if start=='riad' else ['newyork']):
        if place!=start: emit('switch',pg.evaluate('routeSim.route()'))
        d=pg.evaluate('routeSim.probe()')
        emit('scene',{k:v for k,v in d.items() if k!='rows'})
        for r in d['rows']:emit('frame',r)
        assert d['id']==place and not d['warnings'] and not errors,errors
        assert all(r['calls']>0 and r['gl']==0 for r in d['rows'])
        assert all(r['error'] is not None and r['error']<.01 for r in d['rows'] if r['phase']=='look')
    b.close()
