"""Extract the actual procedural Eiffel suite after load. Read-only QA, no engine edits."""
import pathlib,sys,json,hashlib,base64
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2]
out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
JS=r"""()=>{
scene.updateMatrixWorld(true);
const bounds={min:[-.6,-.4,-.55],max:[6.2,3.45,7.45]}, room={min:[-.025,-.01,-.025],max:[5.625,3.075,7.025]};
const eligible=new Set(['gePaint','geCarpL','geCarpG']);
const exclude=/Mirror|Glass|Voile|Flame|Ember|Tv|Bulb|Crys|LitWin|Shade|Wax|Leaf|Flower/i;
const enc=(a)=>{const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s);};
const data=[],skip=[];let count=0;
const q=new THREE.Vector3();
scene.traverse(o=>{
 if(!o.isMesh||!o.name.startsWith('static:')||!o.visible||!o.geometry||!o.material||Array.isArray(o.material))return;
 const g=o.geometry,m=o.material,a=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
 if(!a||!n||!uv||m.transparent||m.alphaTest>0||exclude.test(m.name)||!m.isMeshStandardMaterial){skip.push(o.name);return;}
 const p=new Float32Array(a.count*3), normals=new Float32Array(a.count*3);
 const nm=new THREE.Matrix3().getNormalMatrix(o.matrixWorld);
 for(let i=0;i<a.count;i++){q.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).toArray(p,i*3);q.fromBufferAttribute(n,i).applyMatrix3(nm).normalize().toArray(normals,i*3);}
 const ix=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:a.count},(_,i)=>i);
 const ctx=[],recv=[];
 for(let t=0;t<ix.length;t+=3){
  const ids=[ix[t],ix[t+1],ix[t+2]];
  let intersects=true,inside=true;
  for(let k=0;k<3;k++){const vals=ids.map(i=>p[i*3+k]);if(Math.max(...vals)<bounds.min[k]||Math.min(...vals)>bounds.max[k])intersects=false;if(Math.min(...vals)<room.min[k]||Math.max(...vals)>room.max[k])inside=false;}
  if(!intersects)continue;ctx.push(t/3);if(inside&&eligible.has(m.name))recv.push(t/3);
 }
 if(!ctx.length)return;count+=ctx.length;
 data.push({name:o.name,material:m.name,color:m.color.toArray(),roughness:m.roughness,metalness:m.metalness,source_vertex_count:a.count,source_index_count:ix.length,positions:enc(p),normals:enc(normals),indices:enc(ix),uv0:enc(Float32Array.from(uv.array)),context_triangles:ctx,receiver_triangles:recv});
});
const lights=PLIGHTS.map(p=>({key:p.k,group:p.grp,position:p.L.getWorldPosition(new THREE.Vector3()).toArray(),range:p.L.distance,decay:p.L.decay,mult:p.mult}));
return {schema:1,place:'eiffel',coordinate_system:'Three.js world metres, Y-up, right handed; arrays little endian',bounds,room,context_triangles:count,meshes:data,excluded:skip,lights,room_windows:LOC.rooms,scope:'Actual static batches, approximate diffuse context, no changes to runtime'};
}"""
with sync_playwright() as p:
 b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 page=b.new_page(viewport={'width':960,'height':720})
 page.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
 page.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#eiffel')
 page.wait_for_function('window.__qa && window.__qa.ready || window.__qaError',timeout=900000,polling=1000)
 if page.evaluate('window.__qaError || null'):raise RuntimeError('Eiffel boot failed')
 d=page.evaluate(JS);b.close()
for m in d['meshes']:
 for k in ('positions','normals','indices','uv0'):
  m[k+'_sha256']=hashlib.sha256(base64.b64decode(m[k])).hexdigest()
assert any(m['receiver_triangles'] for m in d['meshes'] if m['material']=='gePaint'),'Missing wall receivers'
assert any(m['receiver_triangles'] for m in d['meshes'] if m['material'] in ('geCarpL','geCarpG')),'Missing floor receiver'
(out/'eiffel_geometry.json').write_text(json.dumps(d,separators=(',',':')))
summary={'context_triangles':d['context_triangles'],'batches':len(d['meshes']),'receivers':[{k:m[k] for k in ('name','source_vertex_count','positions_sha256','indices_sha256')}|{'triangles':len(m['receiver_triangles'])} for m in d['meshes'] if m['receiver_triangles']],'lights':d['lights'],'excluded':d['excluded']}
(out/'export_summary.json').write_text(json.dumps(summary,indent=2))
print(json.dumps(summary,indent=2),flush=True)
