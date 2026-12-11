#!/usr/bin/env python3
"""R8 isolated real r128 bake/render. No production integration."""
import base64,json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
out=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/r8-room');out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 opts=dict(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 if os.getenv('CHROMIUM'):opts['executable_path']=os.environ['CHROMIUM']
 b=p.chromium.launch(**opts);pg=b.new_page();errors=[]
 pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.on('console',lambda m:errors.append(m.text[:400]) if m.type=='error' else None)
 pg.goto((ROOT/'rd/R8/room.html').as_uri());meta=pg.evaluate('R8.init()');rows=[]
 for w,h in [(412,860),(960,720)]:
  for state in [0,.5,1]:
   for enabled in [False,True]:
    x=pg.evaluate('a=>R8.draw(...a)',[state,enabled,w,h,9]);name=f'{w}x{h}-{state}-{int(enabled)}'
    (out/(name+'.png')).write_bytes(base64.b64decode(x.pop('png').split(',')[1]));rows.append(dict(view=name,**x));print(name,x,flush=True)
 (out/'metrics.json').write_text(json.dumps(dict(bake=meta,views=rows,errors=errors),indent=2))
 assert not errors,errors
 b.close()
