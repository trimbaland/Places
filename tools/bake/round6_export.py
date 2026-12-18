"""R9 R6: export room-grouped original suite receivers and wider context from a real flag-off build.

The old Round 5 export remains available. Schema 3 is an offline contract, NOT a
Round 5 runtime bundle. Stable batch name + occurrence + transform must be
checked by the new loader before attaching any pages.
"""
import argparse, base64, hashlib, json, os, pathlib, subprocess
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parents[2]
PLACE = os.environ.get('PLACE', 'eiffel')   # any place with a LOC.bake profile
JS = r"""()=>{
 scene.updateMatrixWorld(true);
 // the place's bake profile (LOC.bake, in its defineLoc): rooms, which meshes are doors / outside context, shell and trim
 // materials, the ceiling to split per room, merged lights' real lamps and each light's bake group. See docs/BAKE_AND_MODELS.md.
 const P=LOC.bake; if(!P)throw Error('place '+LOC.id+' has no LOC.bake profile (docs/BAKE_AND_MODELS.md)');
 const bounds=P.bounds||{min:[-95,-55,-95],max:[95,22,95]};
 const rooms=typeof P.rooms==='function'?P.rooms():P.rooms;
 const door=P.door||/^$^/, outside=P.outside||/^$^/;
 const exclude=P.exclude||/Mirror|Glass|Voile|Flame|Ember|Tv|Bulb|Crys|LitWin|Wax|LeafV|Flower|Screen|Water|Foliage/i;
 const shadeRe=P.shade||/Shade/, voileRe=P.voile||/Voile/;
 const shell=P.shell||/^$^/;
 const trim=P.trim||/^$^/;
 const enc=(a)=>{const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s);};
 const texMean=(t)=>{if(!t)return null;const im=t.image;if(!im||!im.width||!im.height)throw Error('unreadable mapped material image');
    let d,stride,scale=255;if(im.data){d=im.data;stride=d.length/(im.width*im.height);if(!(d instanceof Uint8Array||d instanceof Uint8ClampedArray))throw Error('unsupported map data type');}
    else{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);d=g.getImageData(0,0,c.width,c.height).data;stride=4;}
    if(stride!==3&&stride!==4)throw Error('unsupported color channels '+stride);
    let sums=[0,0,0],n=0;const L=v=>{v/=scale;return t.encoding===THREE.sRGBEncoding?(v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)):v;};
    for(let i=0;i<d.length;i+=stride){if(stride===4&&d[i+3]<128)continue;for(let j=0;j<3;j++)sums[j]+=L(d[i+j]);n++;}
    if(!n)throw Error('no opaque map samples');return sums.map(v=>v/n);
 };
 const data=[],excluded=[],occ=new Map(),means=new Map();let count=0;
 const q=new THREE.Vector3(), nm=new THREE.Matrix3();
 const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
 const inside=(p,r,eps=.035)=>p.every((v,i)=>v>=r.min[i]-eps&&v<=r.max[i]+eps);
 scene.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||!o.geometry||!o.material||Array.isArray(o.material)||!visible(o))return;
   const isStatic=o.name.startsWith('static:')||/^model:[^:]+:0:/.test(o.name),   // R9 R6: Claude's replacement models (18_models.js), LOD0 only
    isDoor=door.test(o.name), isCity=outside.test(o.name);
   if(!isStatic&&!isDoor&&!isCity)return;
   const idx=occ.get(o.name)||0;occ.set(o.name,idx+1); const id=o.name+'#'+idx;
   const g=o.geometry,m=o.material,a=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
   const shade=shadeRe.test(m.name)&&m.isMeshStandardMaterial,voile=voileRe.test(m.name)&&m.isMeshStandardMaterial;
   if(!a||!n||!uv||(!shade&&!voile&&(m.transparent||m.alphaTest>0||exclude.test(m.name)||!m.isMeshStandardMaterial))){
      excluded.push({batch:id,name:o.name,material:m.name,triangles:(g.index?g.index.count:a?a.count:0)/3,reason:'dynamic/transparent/reflective/alpha/nonstandard'});return;
   }
   nm.getNormalMatrix(o.matrixWorld);
   const p=new Float32Array(a.count*3), normals=new Float32Array(a.count*3);
   for(let i=0;i<a.count;i++){q.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).toArray(p,i*3);q.fromBufferAttribute(n,i).applyMatrix3(nm).normalize().toArray(normals,i*3);}
   const ix=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:a.count},(_,i)=>i);
   const ctx=[],recv=[],rr=[],targets=[],areas=[];let zero=0;
   const mirrored=o.matrixWorld.determinant()<0;
   for(let t=0;t<ix.length;t+=3){
     const v=[ix[t],ix[t+1],ix[t+2]].map(i=>Array.from(p.subarray(i*3,i*3+3)));
     const lo=[0,1,2].map(k=>Math.min(...v.map(x=>x[k]))),hi=[0,1,2].map(k=>Math.max(...v.map(x=>x[k])));
     if(lo.some((x,k)=>x>bounds.max[k]||hi[k]<bounds.min[k]))continue;
     const ab=v[1].map((x,i)=>x-v[0][i]),ac=v[2].map((x,i)=>x-v[0][i]);
     const nn=[ab[1]*ac[2]-ab[2]*ac[1],ab[2]*ac[0]-ab[0]*ac[2],ab[0]*ac[1]-ab[1]*ac[0]];
     const len=Math.hypot(...nn);if(len<1e-9){zero++;continue;}
     ctx.push(t/3);
     if(isCity||shade||voile||m.transparent||m.alphaTest>0||exclude.test(m.name))continue;
     const c=[0,1,2].map(k=>(v[0][k]+v[1][k]+v[2][k])/3);
     // Test the face just on its visible side and also sample edges. Large
     // unsplit ceiling/slab triangles may touch several rooms; bind shared pages.
     const sign=mirrored?-1:1, front=x=>x.map((z,k)=>z+sign*.018*nn[k]/len);
     const pts=[c,...v,...[0,1,2].map(k=>v[k].map((x,j)=>(x+v[(k+1)%3][j])/2))].map(front);
     let keys=Object.entries(rooms).filter(([k,r])=>pts.some(x=>inside(x,r))).map(([k])=>k);
     if(m.name===P.ceil&&Math.abs(nn[1]/len)>.98&&sign*nn[1]<0&&len/2>8){
       keys=Object.entries(rooms).filter(([k,r])=>lo.every((x,j)=>j===1? Math.abs(c[j]-r.max[1])<.06 : hi[j]>r.min[j]+.02&&x<r.max[j]-.02)).map(([k])=>k);
     }
     if(!keys.length)continue;
     // Centroid ownership for boundary trim/doors. Shared only for genuinely
     // room-spanning large faces; each original triangle has exactly one owner.
     const key=keys.length>1&&len/2>2?'shared':keys.find(k=>inside(front(c),rooms[k],0))||keys[0];
     recv.push(t/3);rr.push(key);targets.push(shell.test(m.name)?.02:trim.test(m.name)?.015:.01);areas.push(len/2);
   }
   if(!ctx.length)return;
   count+=ctx.length;
   let alb=m.color.toArray();const tm=m.map?(means.has(m.map)?means.get(m.map):(()=>{const v=texMean(m.map);means.set(m.map,v);return v;})()):null;if(tm)alb=alb.map((v,i)=>v*tm[i]);
   if(m.vertexColors&&g.attributes.color){const c=g.attributes.color,s=[0,0,0];for(let i=0;i<c.count;i++){s[0]+=c.getX(i);s[1]+=c.getY(i);s[2]+=c.getZ(i);}alb=alb.map((v,i)=>v*s[i]/c.count);}
   // Only drop a whole known receiver batch if its total surface is under
   // 0.05 m²; merged batches don't preserve builder-piece boundaries.
   const tiny=areas.reduce((x,y)=>x+y,0)<.05;
   data.push({name:id,mesh_name:o.name,occurrence:idx,material:m.name,world_matrix:o.matrixWorld.toArray(),mirrored,
     translucent:shade||voile,transmission:shade?.2:voile?.62:0,color:m.color.toArray(),albedo:alb,map_mean:tm,map_type:m.map?(m.map.isDataTexture?'DataTexture':'image'):'none',
     roughness:m.roughness,metalness:m.metalness,source_vertex_count:a.count,source_index_count:ix.length,indexed:!!g.index,attributes:Object.keys(g.attributes),
     fnv:bakeGeoHash(g),positions:enc(p),normals:enc(normals),indices:enc(ix),uv0:enc(Float32Array.from(uv.array)),
     context_triangles:ctx,receiver_triangles:tiny?[]:recv,receiver_rooms:tiny?[]:rr,receiver_target_m:tiny?[]:targets,degenerate_triangles:zero,
     omitted_small_batch_triangles:tiny?recv.length:0});
 });
 const MEMBERS=P.members||{};
 const lights=PLIGHTS.map(p=>({key:p.k,group:p.grp,bake_group:P.group?P.group(p.k,p.grp):'g'+p.grp,
    position:p.L.getWorldPosition(new THREE.Vector3()).toArray(),range:p.L.distance,decay:p.L.decay,mult:p.mult,bake_at:(MEMBERS[p.k]||[]).filter(k=>PL[k]).map(k=>PL[k].slice())}));
 const old=ENV.hour,oldrate=ENV.rate,oldSunset=ENV.sunset; ENV.rate=0;ENV.sunset=null;
 const sun_keys=Object.fromEntries([['sunA',16.5],['sunG',SUNSET_H-.8],['sunS',SUNSET_H-.25]].map(([k,h])=>{
    ENV.hour=h;envUpdate(0);shadowFollow();sunLight.updateMatrixWorld(true);sunLight.target.updateMatrixWorld(true);
    const p=sunLight.getWorldPosition(new THREE.Vector3()),t=sunLight.target.getWorldPosition(new THREE.Vector3());
    return [k,{hour:h,elevation:ENV.el,direction:p.clone().sub(t).normalize().toArray(),position:p.toArray(),target:t.toArray()}];}));
 ENV.hour=old;ENV.rate=oldrate;ENV.sunset=oldSunset;envUpdate(0);
 return {schema:3,place:LOC.id,build:document.title,coordinate_system:'Three.js world metres Y-up; little endian arrays; original triangle order',bounds,rooms,
   context_triangles:count,meshes:data,excluded,lights,sun_keys,room_windows:LOC.rooms,
   limitations:['Original procedural geometry only, no remodelling loader yet','Receiver selection is conservative; merged piece boundaries cannot be determined from batch export alone','Context material is approximate mean diffuse albedo; glass/mirrors/leaves/animated and alpha cutouts omitted; voile and shades approximate translucent','City context only nearest non-instanced geCity, not full skyline','Shared large faces need shared-page runtime support']};
}"""
def main():
    p=argparse.ArgumentParser();p.add_argument("out");p.add_argument("--chromium",default=os.environ.get("CHROMIUM_PATH"));a=p.parse_args()
    out=pathlib.Path(a.out);out.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=a.chromium or None,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=b.new_page(viewport={'width':640,'height':480})
        pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
        pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa'+os.environ.get('QS','')+'#'+PLACE)   # QS='&models=1': the new furniture
        pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError',timeout=900000,polling=1000)
        pg.evaluate('()=>{ if (typeof MODELS !== "undefined" && MODELS.clusters.length) { window.__modelLod = 0; modelsTick(); } }')
        print('models:', pg.evaluate('typeof MODELS === "undefined" ? "none" : MODELS.status'), flush=True)
        if pg.evaluate('window.__qaError || null'):raise RuntimeError(pg.evaluate('window.__qaError'))
        d=pg.evaluate(JS);b.close()
    d['source_commit']=subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
    d['build_html_sha256']=hashlib.sha256((ROOT/'dist/bar-da-praia.html').read_bytes()).hexdigest()
    for m in d['meshes']:
        for k in ('positions','normals','indices','uv0'):m[k+'_sha256']=hashlib.sha256(base64.b64decode(m[k])).hexdigest()
    assert len({m['name'] for m in d['meshes']})==len(d['meshes'])
    rooms={k:0 for k in [*d['rooms'],'shared']}
    for m in d['meshes']:
        for k in m['receiver_rooms']:rooms[k]+=1
    assert all(rooms[k]>0 for k in d['rooms']),rooms
    path=out/(PLACE+'_geometry.json');path.write_text(json.dumps(d,separators=(',',':')))
    result={'source_commit':d['source_commit'],'geometry_sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'source_batches':len(d['meshes']),'context_triangles':d['context_triangles'],
       'receiver_triangles':sum(rooms.values()),'rooms':rooms,'sun_keys':d['sun_keys'],'lights':d['lights'],'excluded':d['excluded'],'limitations':d['limitations'],
       'receivers':[{k:m[k] for k in ('name','mesh_name','occurrence','world_matrix','fnv','source_vertex_count','source_index_count','material','positions_sha256','normals_sha256','indices_sha256','uv0_sha256')}|{'triangles':len(m['receiver_triangles'])} for m in d['meshes'] if m['receiver_triangles']]}
    (out/'export_summary.json').write_text(json.dumps(result,indent=2))
    print(json.dumps({k:result[k] for k in ('source_commit','geometry_sha256','source_batches','context_triangles','receiver_triangles','rooms','sun_keys')},indent=2),flush=True)
if __name__=='__main__':main()
