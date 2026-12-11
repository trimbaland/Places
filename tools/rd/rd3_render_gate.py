#!/usr/bin/env python3
"""Strict gate for Round 2. Runs unmodified v75 build, rv2.py and skyshot.py."""
import json, os, subprocess, sys, hashlib, time
from pathlib import Path
from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'rd/round2/gate/evidence'
OUT.mkdir(parents=True,exist_ok=True)
FLAGS=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
def run(cmd,env=None):
    t=time.monotonic()
    p=subprocess.run(cmd,cwd=ROOT,env=env,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=660)
    print(p.stdout,flush=True)
    if p.returncode: raise RuntimeError(f'{cmd[0]} exit {p.returncode}')
    if 'boot ok' not in p.stdout or 'errors []' not in p.stdout: raise RuntimeError('harness did not confirm clean boot and render')
    return round(time.monotonic()-t,2)
with sync_playwright() as p:
    b=p.chromium.launch(args=FLAGS)
    page=b.new_page()
    info=page.evaluate("""()=>{const c=document.createElement('canvas'),g=c.getContext('webgl2');if(!g)return null;const d=g.getExtension('WEBGL_debug_renderer_info');return {version:g.getParameter(g.VERSION),renderer:d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER),vendor:d?g.getParameter(d.UNMASKED_VENDOR_WEBGL):g.getParameter(g.VENDOR),ua:navigator.userAgent};}""")
    assert info and 'SwiftShader' in info['renderer'], f'Expected WebGL2 SwiftShader: {info}'
    info['browser_version']=b.version
    info['executable']=p.chromium.executable_path
    b.close()
print('WEBGL2',json.dumps(info),flush=True)
subprocess.run(['bash','tools/build.sh'],cwd=ROOT,check=True,timeout=180)
views={'table':{'spot':'st-table','hour':16,'weather':'clear'}}
prefix='rd3_gate_phone_'
check="if(!renderer.capabilities.isWebGL2||THREE.REVISION!=='128'||LOC.id!=='santorini'||window.__qaError)throw Error('actual engine gate failed');"
env={**os.environ,'W':'412','H':'860','Q':'high','PRE':check}
phone_s=run([sys.executable,'tools/rv2.py','santorini',prefix,json.dumps(views),'info'],env)
views['table']['fov']=36
views['table']['pre']=check
head_s=run([sys.executable,'tools/skyshot.py','santorini','rd3_gate_head_',json.dumps(views)],{**os.environ,'W':'960','H':'720','FOV':'36'})
rows=[]
for name,src,dim in [('santorini-phone.jpg','/tmp/rd3_gate_phone_table.jpg',(412,860)),('santorini-headset.png','/tmp/rd3_gate_head_table.png',(960,720))]:
    p=Path(src);im=Image.open(p).convert('RGB')
    assert im.size==dim,(name,im.size)
    assert max(ImageStat.Stat(im).stddev)>8,'blank/flat render'
    data=p.read_bytes();(OUT/name).write_bytes(data)
    rows.append({'name':name,'width':dim[0],'height':dim[1],'sha256':hashlib.sha256(data).hexdigest(),'bytes':len(data)})
manifest={'verdict':'PASS','commit':subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip(),'browser':info,'flags':FLAGS,'view':{'spot':'st-table','hour':16,'weather':'clear','quality':'high','headsetFov':36},'phone_seconds':phone_s,'headset_seconds':head_s,'images':rows}
(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps(manifest,indent=2),flush=True)
