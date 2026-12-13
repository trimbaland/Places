/* v78 NYC spatial batching candidate. R128 uses geometry.boundingSphere for
 * frustum tests, NOT an aggregate instance bound. Each batch owns a geometry
 * clone with a conservative aggregate sphere in original mesh-local space.
 * Keep absolute instance matrices: the facade shader hashes their translation.
 * No changes to materials, geometry shape, lights, textures or shader keys.
 * Install before warmup, on newyork only. Original batches retained for A/B.
 */
function rdNYSpatial(THREE,sources,{sectors=8,rings=[900,3000]}={}){
 if(!Number.isInteger(sectors)||sectors<4||sectors>24||rings.some((r,i)=>!Number.isFinite(r)||r<=0||(i>0&&r<=rings[i-1])))throw Error('invalid partition');
 const sets=[],m=new THREE.Matrix4(),box=new THREE.Box3(),p=new THREE.Vector3(),c=new THREE.Color();
 let enabled=false,disposed=false,bytes=0,originalTris=0,totalGroups=0;
 try{
  for(const src of sources){
   if(!src.isInstancedMesh||!src.parent||src.castShadow||!src.userData.noEnv||Array.isArray(src.material)||src.material.transparent)throw Error('unsupported source '+src.name);
   if(!src.geometry.boundingBox)src.geometry.computeBoundingBox();
   const bins=new Map(),tri=(src.geometry.index?src.geometry.index.count:src.geometry.attributes.position.count)/3;
   originalTris+=tri*src.count;
   for(let i=0;i<src.count;i++){
    src.getMatrixAt(i,m);p.setFromMatrixPosition(m);
    const az=(Math.atan2(p.x,-p.z)+Math.PI*2)%(Math.PI*2),s=Math.floor(az/(Math.PI*2)*sectors);
    const radius=Math.hypot(p.x,p.z);let ring=rings.findIndex(r=>radius<r);if(ring<0)ring=rings.length;
    const key=ring*sectors+s;if(!bins.has(key))bins.set(key,{idx:[],bound:new THREE.Box3()});
    const b=bins.get(key);b.idx.push(i);b.bound.union(box.copy(src.geometry.boundingBox).applyMatrix4(m));
   }
   const entry={src,visible:src.visible,groups:[]};sets.push(entry);
   for(const [key,b] of bins){
    const g=src.geometry.clone();g.boundingBox=b.bound.clone();g.boundingSphere=b.bound.getBoundingSphere(new THREE.Sphere());g.boundingSphere.radius+=.05;
    const im=new THREE.InstancedMesh(g,src.material,b.idx.length);
    im.name='rdNY:'+src.name+':'+key;im.matrixAutoUpdate=false;src.updateMatrix();im.matrix.copy(src.matrix);im.matrixWorldNeedsUpdate=true;
    im.castShadow=src.castShadow;im.receiveShadow=src.receiveShadow;im.frustumCulled=true;im.renderOrder=src.renderOrder;im.layers.mask=src.layers.mask;
    im.userData={...src.userData,noEnv:true};im.visible=false;
    b.idx.forEach((i,j)=>{src.getMatrixAt(i,m);im.setMatrixAt(j,m);if(src.instanceColor){src.getColorAt(i,c);im.setColorAt(j,c);}});
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;
    src.parent.add(im);entry.groups.push(im);totalGroups++;
    bytes+=im.instanceMatrix.array.byteLength+(im.instanceColor?im.instanceColor.array.byteLength:0);
    for(const a of Object.values(g.attributes))bytes+=a.array.byteLength;if(g.index)bytes+=g.index.array.byteLength;
   }
  }
 }catch(e){for(const a of sets)for(const g of a.groups){g.parent?.remove(g);g.geometry.dispose();g.dispose();}throw e;}
 function set(on){if(disposed)throw Error('disposed');enabled=!!on;for(const a of sets){a.src.visible=enabled?false:a.visible;for(const g of a.groups)g.visible=enabled&&a.visible;}}
 function dispose(){if(disposed)return;set(false);for(const a of sets)for(const g of a.groups){g.parent?.remove(g);g.geometry.dispose();g.dispose();}disposed=true;}
 // Diagnostic only; matches r128 conservative sphere cull for ordinary camera.
 function estimate(camera){camera.updateMatrixWorld(true);const fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));let triangles=0,calls=0;
  for(const a of sets)for(const g of a.groups){g.updateMatrixWorld(true);if(a.visible&&fr.intersectsObject(g)){calls++;triangles+=(g.geometry.index?g.geometry.index.count:g.geometry.attributes.position.count)/3*g.count;}}return {triangles,calls};}
 return {set,dispose,estimate,get enabled(){return enabled;},stats:{sources:sources.length,originalTris,totalGroups,duplicateBufferBytes:bytes,sectors,rings}};
}
function rdNYInstall(options){
 if(LOC.id!=='newyork')throw Error('NY only');const sources=[];scene.traverse(o=>{if(o.isInstancedMesh&&(o.name.startsWith('nyCity:')||o.material?.name==='nyWT'))sources.push(o);});
 if(!sources.length)throw Error('no city batches');
 const f=rdNYSpatial(THREE,sources,options);
 return f;
}
function rdNYSpatialRegisterPerf(f,features,available){
 const feature={id:'nySpatial',label:'NY spatial batching off',available,off(){const was=f.enabled;f.set(false);return ()=>f.set(was);},on(){f.set(true);}};
 features.push(feature);return ()=>{const i=features.indexOf(feature);if(i>=0)features.splice(i,1);};
}
if(typeof module!=='undefined')module.exports={rdNYSpatial,rdNYSpatialRegisterPerf};
