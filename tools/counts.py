# Triangles and draw calls at every seat with the headset's build (18_lean.js), no timing, three places at a time: python3 tools/counts.py PLACE ... (LIST=1 TOP=60 names the biggest meshes; DIST=folder of another build). The first number is without leaving out what is behind you.
import os, sys, asyncio
from playwright.async_api import async_playwright
E=os.environ.get; ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D=E('DIST',ROOT+'/dist')
JS=r"""async ([LIST])=>{ QUALITY.level='standard'; applyQuality(); window.__soft=1.9; window.__lite=1; shadowLite(1); renderer.setPixelRatio(1); renderer.setSize(64,64,false); const cam=()=>{camera.fov=90;camera.aspect=1;camera.updateProjectionMatrix();}; const out=[]; const I=renderer.info;
 const seats=SPOTS.filter(s=>s.seat||s===SPOTS[0]); let pl=0; scene.traverse(o=>{if(o.isPointLight)pl++;});
 for(const s of [seats[0]].concat(seats)){ __qa.view({spot:s.id}); cam(); __qa.render(1); cam(); renderer.setRenderTarget(null); renderer.shadowMap.autoUpdate=false; renderer.render(scene,camera); I.autoReset=false; I.reset(); const L=[]; const keep=[]; if(LIST){ scene.traverse(o=>{ if(o.isMesh||o.isPoints||o.isSprite){ keep.push([o,o.onBeforeRender]); const f=o.onBeforeRender; o.onBeforeRender=function(...a){ const q=f.apply(this,a); if(window.__noCutNow) return q; const g=o.geometry; L.push([o,Math.min(g.index?g.index.count:g.attributes.position.count,g.drawRange.count)/3*(o.isInstancedMesh?o.count:g.isInstancedBufferGeometry?Math.min(g.instanceCount,1e6):1)]); return q; }; } }); }
  renderer.render(scene,camera); const r={id:s.id,t:I.render.triangles,c:I.render.calls}; window.__noCutNow=1; I.reset(); renderer.render(scene,camera); r.t0=I.render.triangles; r.c0=I.render.calls; window.__noCutNow=0; I.autoReset=true; for(const [o,f] of keep) o.onBeforeRender=f; renderer.shadowMap.autoUpdate=true;
  if(LIST){ const M={}; for(const [o,n] of L){ if(!n) continue; const k=(o.name||('~'+(o.parent&&o.parent.name)+'/'+([].concat(o.material)[0].name||[].concat(o.material)[0].type))); M[k]=M[k]||[0,0]; M[k][0]+=n; M[k][1]++; } r.L=Object.entries(M).sort((a,b)=>b[1][0]-a[1][0]).map(([k,v])=>k+' '+Math.round(v[0])+(v[1]>1?' x'+v[1]:'')); }
  out.push(r);} return {pl,out:out.slice(1)}; }"""
async def one(p,k,sem):
  async with sem:
    b=await p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); pg=await b.new_page(viewport={'width':320,'height':320}); err=[]
    pg.on('pageerror',lambda e:err.append(str(e)[:200])); pg.on('console',lambda m:err.append(m.text[:300]) if m.type=='error' else None)
    await pg.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/vendor/three.min.js',content_type='application/javascript'))
    try:
      await pg.goto('file://'+D+'/bar-da-praia.html?qa&lean=1#'+k); await pg.wait_for_function('window.__qa&&window.__qa.ready||window.__qaError',timeout=900000,polling=300)
      r=await pg.evaluate(JS,[int(E('LIST','0'))]); s=await pg.evaluate('LEAN.sites')
      print('##',k,'lights',r['pl'],'sites',s,err[:3])
      for v in r['out']:
        print(f"  {k} {v['id']:<14} tris {v['t0']:>7} -> {v['t']:>7} calls {v['c0']:>4} -> {v['c']:>4} {'OVER' if v['t']>350000 or v['c']>150 else ''}")
        if 'L' in v: print('     ',' | '.join(v['L'][:int(E('TOP','60'))]))
      sys.stdout.flush()
    except Exception as e: print('##',k,'FAILED',str(e)[:300],err[:3],flush=True)
    await b.close()
async def main():
  async with async_playwright() as p:
    sem=asyncio.Semaphore(int(E('J','3'))); await asyncio.gather(*[one(p,k,sem) for k in sys.argv[1:]])
asyncio.run(main())
