"""Bounded, incremental CPU shader cost test. Never changes the production renderer."""
import os,sys,json
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
place,spot=sys.argv[1:3]
HOUR=float(os.environ.get('HOUR','-1'))
JS=r"""async ([spot,hour])=>{
QUALITY.level='standard';applyQuality();window.__skyB=1;window.__soft=1.9;window.__lite=1;SHU.uLite.value=1;
if(typeof shadowLite==='function')shadowLite(1);
const gl=renderer.getContext(),px=new Uint8Array(4);
renderer.setPixelRatio(1);renderer.setSize(960,960,false);
const setCam=()=>{camera.fov=90;camera.aspect=1;camera.updateProjectionMatrix();};
__qa.view(hour>=0?{spot,hour}:{spot});setCam();__qa.render(2);setCam();skyBigStep('qa');
renderer.shadowMap.autoUpdate=false;
const frame=()=>{renderer.setRenderTarget(null);renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const e=gl.getError();if(e!==gl.NO_ERROR)throw Error('WebGL error '+e);};
const measure=()=>{frame();frame();const times=[];for(let i=0;i<5;i++){const t=performance.now();frame();times.push(performance.now()-t);}times.sort((a,b)=>a-b);return {ms:times[2],samples:times};};
const all=new Set();scene.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m&&m.isMeshStandardMaterial)all.add(m);});});
const std=[...all];const refresh=()=>std.forEach(m=>m.needsUpdate=true);
const flags=(rooms,site,lights)=>{const L=[];if(rooms)window.__noRooms=1;if(site)window.__noSite=1;window.__pk='r9-'+Number(rooms)+Number(site)+Number(lights);
if(lights)scene.traverse(o=>{if((o.isPointLight||o.isSpotLight)&&o.visible){L.push(o);o.visible=false;}});
refresh();return ()=>{delete window.__noRooms;delete window.__noSite;window.__pk='';L.forEach(o=>o.visible=true);refresh();};};
const basic=()=>{const changed=[],materials=new Map();scene.traverse(o=>{const m=o.material;if(!o.isMesh||!m||!m.isMeshStandardMaterial||!o.geometry?.attributes?.position||!o.geometry.attributes.normal)return;
if(m.map&&!o.geometry.attributes.uv)return;if(m.vertexColors&&!o.geometry.attributes.color)return;
let b=materials.get(m);if(!b){b=new THREE.MeshBasicMaterial({color:m.color,map:m.map,vertexColors:m.vertexColors,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,depthWrite:m.depthWrite,depthTest:m.depthTest,blending:m.blending,toneMapped:m.toneMapped});materials.set(m,b);}changed.push([o,m]);o.material=b;});if(!changed.length)throw Error('No compatible meshes');return ()=>{changed.forEach(([o,m])=>o.material=m);materials.forEach(m=>m.dispose());};};
const base=measure();await window.emitMetric({test:'baseline',...base});
let failed=0;
for(const [name,change] of [['combined no rooms/site/points',()=>flags(true,true,true)],['no rooms',()=>flags(true,false,false)],['no site maps',()=>flags(false,true,false)],['no point/spot lights',()=>flags(false,false,true)],['basic materials (optimistic upper bound)',basic]]){
let undo=()=>{};try{undo=change();const x=measure();await window.emitMetric({test:name,...x,change_pct:100*(x.ms/base.ms-1)});}catch(e){failed++;await window.emitMetric({test:name,error:String(e)});}finally{undo();}
}
const end=measure();await window.emitMetric({test:'baseline repeat',...end,change_pct:100*(end.ms/base.ms-1)});return failed;
}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    pg=b.new_page(viewport={'width':960,'height':960})
    errors=[]
    pg.on('pageerror',lambda e: (errors.append(str(e)),print('PAGEERROR',e,flush=True)))
    pg.on('console',lambda m: (errors.append(m.text),print('CONSOLE ERROR',m.text,flush=True)) if m.type=='error' else None)
    pg.expose_function('emitMetric',lambda data: print(json.dumps(data),flush=True))
    pg.route('**/three.min.js',lambda r:r.fulfill(path=ROOT+'/vendor/three.min.js',content_type='application/javascript'))
    print(json.dumps({'place':place,'spot':spot,'hour':HOUR,'renderer':'SwiftShader 960x960 one eye; not Quest GPU timing'}),flush=True)
    pg.goto('file://'+ROOT+'/dist/bar-da-praia.html?qa#'+place)
    pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError',timeout=900000,polling=1000)
    if pg.evaluate('window.__qaError || null'):raise RuntimeError('Places boot failed')
    failed=pg.evaluate(JS,[spot,HOUR])
    b.close()
    if failed or errors:raise SystemExit('Partial results: failed variant or browser error; inspect log')
