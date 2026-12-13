/* Exeter static-room export, for offline bake only. No live hook.
   World positions/normals, original UVs, triangle winding, source material IDs.
   Albedo for first bounce is material colour * mean decoded texture (approx).
   Receiver allowlist, opaque static occluders only; no glass, moving chair,
   turn-down props, emissive shades, exterior, or reflections in the bake.
 */
function rdLMExport(){
 if(LOC.id!=='exeter')throw Error('Exeter only');
 const allowed=new Set(['roWall','roWallL','roCeil','roCarpet','roHead','roPanel','roBase','roOak','roLinen','roLinenS','roBoucle','roBoucleN','roDoor','roFrame','roMural','roDrape','roTile','roBathFl']);
 const excluded=/Mirror|Glass|Screen|Shade|Bulb|Diff|Led/;
 const T=THREE,rows=[],skipped=[],mcache=new Map(),v=new T.Vector3(),n=new T.Vector3(),nm=new T.Matrix3();
 const enc=a=>{const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<b.length;i+=16384)s+=String.fromCharCode(...b.subarray(i,i+16384));return btoa(s);};
 function albedo(m){
  if(mcache.has(m.uuid))return mcache.get(m.uuid);
  let rgb=m.color.toArray(),mean=[1,1,1],warning=null;
  if(m.map){
   try{const cv=document.createElement('canvas');cv.width=cv.height=32;const c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(m.map.image,0,0,32,32);const a=c.getImageData(0,0,32,32).data;
    const decode=x=>m.map.encoding===T.sRGBEncoding?(x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4)):x;
    mean=[0,0,0];for(let j=0;j<a.length;j+=4)for(let k=0;k<3;k++)mean[k]+=decode(a[j+k]/255)/1024;
   }catch(e){warning='map mean unavailable; material colour only';}
  }
  const a={rgb:rgb.map((x,i)=>Math.max(0,Math.min(.96,x*mean[i]*(1-m.metalness)))),baseColor:rgb,textureMean:mean,warning};mcache.set(m.uuid,a);return a;
 }
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh||!o.name.startsWith('static:'))return;
  const m=o.material,g=o.geometry;
  if(!m?.isMeshStandardMaterial||Array.isArray(m)||m.transparent||m.alphaTest>0||excluded.test(m.name)||o.isInstancedMesh||g.attributes.aWind||m.metalness>.6||!g.attributes.normal||!g.attributes.uv){skipped.push(o.name);return;}
  const p=g.attributes.position,no=g.attributes.normal,uv=g.attributes.uv,ix=g.index,idx=ix?Uint32Array.from(ix.array):Uint32Array.from({length:p.count},(_,i)=>i);
  const pos=new Float32Array(p.count*3),nor=new Float32Array(p.count*3),tex=new Float32Array(p.count*2),box=new T.Box3();nm.getNormalMatrix(o.matrixWorld);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);v.toArray(pos,3*i);box.expandByPoint(v);n.fromBufferAttribute(no,i).applyMatrix3(nm).normalize().toArray(nor,i*3);tex[i*2]=uv.getX(i);tex[i*2+1]=uv.getY(i);}
  if(o.matrixWorld.determinant()<0)throw Error('mirrored source not supported: '+o.name);
  if(box.min.x< -1||box.max.x>5||box.min.y< -1||box.max.y>4.5||box.min.z< -1||box.max.z>8){skipped.push(o.name+' (bounds)');return;}
  const material=albedo(m),col=g.attributes.color,colors=col&&m.vertexColors?enc(Float32Array.from(col.array)):null;
  rows.push({name:o.name,material:m.name,receiver:allowed.has(m.name),count:p.count,triangles:idx.length/3,position:enc(pos),normal:enc(nor),uv:enc(tex),indices:enc(idx),color:colors,...material});
 });
 if(!rows.length||!rows.some(a=>a.receiver))throw Error('no static receivers');
 if(new Set(rows.map(a=>a.name)).size!==rows.length)throw Error('nonunique static names');
 return {place:LOC.id,meshes:rows,skipped,notes:'mean texture diffuse albedo; no procedural shader reconstruction; only bounded opaque static geometry'};
}
function rdLMLights(){
 const out=[],v=new THREE.Vector3();
 scene.traverse(o=>{
  if(!o.visible||!o.isLight||!o.intensity||!(o.isPointLight||o.isDirectionalLight))return;
  o.getWorldPosition(v);let direction=null;
  if(o.isDirectionalLight)direction=v.clone().sub(o.target.getWorldPosition(new THREE.Vector3())).normalize().toArray();
  out.push({type:o.isPointLight?'point':'directional',position:v.toArray(),direction,color:o.color.toArray(),intensity:o.intensity,distance:o.distance||0,decay:o.decay||0,physicallyCorrect:renderer.physicallyCorrectLights});
 });
 return {hour:ENV.hour,el:ENV.el,turnDown:ENV.tdn||0,lights:out};
}
