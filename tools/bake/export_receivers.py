# R9 round 6: --full exports schema-3 suite-wide receivers, transforms and sun keys; Round 5 mode unchanged.
# R9 round 5: export the Eiffel suite's living-room receivers and their context from the CURRENT build (dist/), read-only.
# Based on ChatGPT's rd/graphics-lab/export_eiffel.py (round 4), with three changes:
#  - every batch also carries an FNV-1a 32-bit hash of its position, index, normal and uv bytes, computed in the page by the
#    same function the runtime uses (bakeFnv in 18_bake.js), so the runtime can refuse a map baked for other geometry;
#  - context materials carry their real albedo: colour x the mean of their colour map (linear) x their vertex colours' mean,
#    instead of the flat material colour (the silk, carpet and marble were all being baked as white-ish greys);
#  - the attribute list of each receiver batch is recorded (the runtime split must keep all of them);
#  - lamp shades are kept in the context, marked translucent (round 4 left them out, so each bulb lit the wall behind it bare).
# usage: python3 tools/bake/export_receivers.py OUTDIR   (needs a built dist/)
import pathlib, sys, json, hashlib, base64, os, shutil
from playwright.sync_api import sync_playwright
if '--full' in sys.argv:
    sys.argv.remove('--full')
    from round6_export import main
    main(); sys.exit(0)
ROOT = pathlib.Path(__file__).resolve().parents[2]
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
JS = r"""()=>{
scene.updateMatrixWorld(true);
// context: the whole suite and the terrace round it. Round 4's box stopped 0.45 m past the living room, so the foyer and the hall
// beyond its doorways were open to the sky in the bake: a light leak that blew out the north wall by the foyer.
const bounds={min:[-6.0,-0.5,-3.6],max:[9.3,3.6,9.3]}, room={min:[-.025,-.01,-.025],max:[5.625,3.075,7.025]};
const eligible=new Set(['gePaint','geCarpL','geCarpG']);
const exclude=/Mirror|Glass|Voile|Flame|Ember|Tv|Bulb|Crys|LitWin|Shade|Wax|Leaf|Flower/i, shadeRe=/Shade/;   // lamp shades: kept as translucent occluders (round 5)
const enc=(a)=>{const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s);};
const texMean=(t)=>{ try{ const im=t&&t.image; if(!im||!im.width) return null; const c=document.createElement('canvas'); c.width=c.height=32; const g=c.getContext('2d'); g.drawImage(im,0,0,32,32); const d=g.getImageData(0,0,32,32).data; let r=0,gg=0,b=0,n=0; const L=v=>{v/=255;return v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4);}; for(let i=0;i<d.length;i+=4){ if(d[i+3]<128) continue; r+=L(d[i]);gg+=L(d[i+1]);b+=L(d[i+2]);n++; } return n?[r/n,gg/n,b/n]:null; }catch(e){ return null; } };
const data=[],skip=[];let count=0;
const q=new THREE.Vector3();
scene.traverse(o=>{
 if(!o.isMesh||!o.name.startsWith('static:')||!o.visible||!o.geometry||!o.material||Array.isArray(o.material))return;
 const g=o.geometry,m=o.material,a=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
 const shade=shadeRe.test(m.name)&&m.isMeshStandardMaterial;
 if(!a||!n||!uv||(!shade&&(m.transparent||m.alphaTest>0||exclude.test(m.name)||!m.isMeshStandardMaterial))){skip.push(o.name);return;}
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
 let alb=m.color.toArray(); const tm=texMean(m.map); if(tm) alb=alb.map((v,i)=>v*tm[i]);
 if(m.vertexColors&&g.attributes.color){ const c=g.attributes.color; let s=[0,0,0]; for(let i=0;i<c.count;i++){s[0]+=c.getX(i);s[1]+=c.getY(i);s[2]+=c.getZ(i);} alb=alb.map((v,i)=>v*s[i]/c.count); }
 data.push({name:o.name,material:m.name,translucent:shade,color:m.color.toArray(),albedo:alb,map_mean:tm,roughness:m.roughness,metalness:m.metalness,source_vertex_count:a.count,source_index_count:ix.length,indexed:!!g.index,attributes:Object.keys(g.attributes),
  fnv:bakeGeoHash(g),positions:enc(p),normals:enc(normals),indices:enc(ix),uv0:enc(Float32Array.from(uv.array)),context_triangles:ctx,receiver_triangles:recv});
});
// v84 merged lights: one engine light stands for several lamps at their middle. The bake puts the light in each real lamp
// (inside its shade) instead: the merged position is in mid-air between them (the sofa light hung 0.45 m in front of the wall).
const MEMBERS={geLampS:['geLampA','geLampB'],geBedL:['geBedL0','geBedR']};
const lights=PLIGHTS.map(p=>({key:p.k,group:p.grp,position:p.L.getWorldPosition(new THREE.Vector3()).toArray(),range:p.L.distance,decay:p.L.decay,mult:p.mult,
  bake_at:(MEMBERS[p.k]||[]).filter(k=>PL[k]).map(k=>PL[k].slice())}));
const extra=[]; scene.traverse(o=>{ if(o.isPointLight&&!PLIGHTS.some(p=>p.L===o)) extra.push({position:o.getWorldPosition(new THREE.Vector3()).toArray(),range:o.distance,decay:o.decay,intensity:o.intensity,role:o===GE.dayL?'dayL':o===GE.dayB?'dayB':'other'}); });
return {schema:2,place:'eiffel',build:document.title,coordinate_system:'Three.js world metres, Y-up, right handed; arrays little endian',bounds,room,context_triangles:count,meshes:data,excluded:skip,lights,other_point_lights:extra,room_windows:LOC.rooms,scope:'Actual static batches from this build; albedo = colour x colour-map mean x vertex-colour mean (linear)'};
}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    page = b.new_page(viewport={'width': 640, 'height': 480})
    page.route('**/three.min.js', lambda r: r.fulfill(path=str(ROOT / 'vendor/three.min.js'), content_type='application/javascript'))
    page.goto((ROOT / 'dist/bar-da-praia.html').as_uri() + '?qa#eiffel')
    page.wait_for_function('window.__qa && window.__qa.ready || window.__qaError', timeout=900000, polling=1000)
    if page.evaluate('window.__qaError || null'): raise RuntimeError('Eiffel boot failed: ' + page.evaluate('window.__qaError'))
    d = page.evaluate(JS); b.close()
for m in d['meshes']:
    for k in ('positions', 'normals', 'indices', 'uv0'):
        m[k + '_sha256'] = hashlib.sha256(base64.b64decode(m[k])).hexdigest()
assert any(m['receiver_triangles'] for m in d['meshes'] if m['material'] == 'gePaint'), 'Missing wall receivers'
assert any(m['receiver_triangles'] for m in d['meshes'] if m['material'] in ('geCarpL', 'geCarpG')), 'Missing floor receiver'
(out / 'eiffel_geometry.json').write_text(json.dumps(d, separators=(',', ':')))
summary = {'context_triangles': d['context_triangles'], 'batches': len(d['meshes']),
           'receivers': [{k: m[k] for k in ('name', 'material', 'source_vertex_count', 'source_index_count', 'indexed', 'attributes', 'fnv', 'positions_sha256', 'indices_sha256', 'albedo')} | {'triangles': len(m['receiver_triangles'])} for m in d['meshes'] if m['receiver_triangles']],
           'lights': d['lights'], 'other_point_lights': d['other_point_lights'], 'excluded': d['excluded']}
(out / 'export_summary.json').write_text(json.dumps(summary, indent=2))
print(json.dumps({k: summary[k] for k in ('context_triangles', 'batches', 'receivers', 'other_point_lights')}, indent=1), flush=True)
