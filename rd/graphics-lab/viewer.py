"""Build a self-contained r128 WebGL viewer from locally installed Three.js and validated GLBs."""
import pathlib, sys, base64
p=pathlib.Path(sys.argv[1]); package=pathlib.Path(sys.argv[2])
three=(package/'build/three.min.js').read_text()
loader=(package/'examples/js/loaders/GLTFLoader.js').read_text()
def payload(state):return base64.b64encode((p/(state+'.glb')).read_bytes()).decode()
page="""<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Places 3D lighting lab</title><style>
*{box-sizing:border-box}body{margin:0;background:#181717;color:#eee;font:15px system-ui}header{padding:12px}button{font:inherit;padding:10px 16px;border:1px solid #aaa;border-radius:8px;color:#eee;background:#393534;margin-right:8px}button[aria-pressed=true]{background:#ded2b7;color:#191919}#view{height:60vh;min-height:260px;touch-action:none}canvas{display:block}p{margin:8px 0}#status{font-size:13px;color:#d9d3c5}</style></head><body><header><strong>R9 • Paris lighting proof</strong><p>Drag to look around. Same geometry, two baked states.</p><button id="day" disabled>Day</button><button id="night" disabled>Night</button><button id="reset" disabled>Reset view</button><p id="status">Loading embedded GLBs…</p></header><div id="view"></div><header>Standalone Three.js r128 preview, not the Places app. No positional navigation or headset performance claim.</header>
<script>__THREE__</script><script>__LOADER__</script><script>
(async function(){
const status=document.getElementById('status'), host=document.getElementById('view');
try {
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.NoToneMapping;
host.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x343b4b);
const camera=new THREE.PerspectiveCamera(65,1,.05,50);
camera.position.set(.45,1.34,-2.98);
const assets={},loader=new THREE.GLTFLoader(), data={day:'__DAY__',night:'__NIGHT__'};
function decode(s){const a=atob(s), bytes=new Uint8Array(a.length);for(let i=0;i<a.length;i++)bytes[i]=a.charCodeAt(i);return bytes.buffer;}
for(const key of ['day','night']){const gltf=await new Promise((ok,fail)=>loader.parse(decode(data[key]),'',ok,fail));assets[key]=gltf.scene;}
let yaw=-.08,pitch=0,current=null;
function draw(){camera.lookAt(camera.position.clone().add(new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))));renderer.render(scene,camera);status.textContent='Loaded in Three.js r'+THREE.REVISION+' • '+renderer.info.render.calls+' draw calls • '+renderer.info.render.triangles.toLocaleString()+' visible triangles (standalone view only)';}
function size(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();draw();}
function select(key){if(current)scene.remove(current);current=assets[key];scene.add(current);for(const k of ['day','night'])document.getElementById(k).setAttribute('aria-pressed',String(k===key));draw();}
let drag=null;host.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];host.setPointerCapture(e.pointerId)});host.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-drag[0])*.005;pitch=Math.max(-1.45,Math.min(1.45,pitch+(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY];draw()});for(const type of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(type,()=>drag=null);
for(const k of ['day','night']){const b=document.getElementById(k);b.disabled=false;b.onclick=()=>select(k);}
const reset=document.getElementById('reset');reset.disabled=false;reset.onclick=()=>{yaw=-.08;pitch=0;draw()};window.addEventListener('resize',size);size();select('day');
window.__graphicsLab={ready:true,revision:THREE.REVISION,select,renderer};
}catch(e){status.textContent='Viewer failed: '+String(e);window.__graphicsLab={ready:false,error:String(e)};console.error(e);}
})();
</script></body></html>"""
# Prevent any literal closing-script sequence in vendored source from ending the tag.
def js(s):return s.replace('</script','<\\/script')
# Replace placeholders before inserting third-party scripts so their content is untouched.
page=page.replace('__DAY__',payload('day')).replace('__NIGHT__',payload('night')).replace('__THREE__',js(three)).replace('__LOADER__',js(loader))
(p/'viewer.html').write_text(page)
