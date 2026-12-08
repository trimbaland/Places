/* R2 scratch-page collector, injected before boot, never shipped. */
(function(){
 const C=window.RDPreflight, records=[], covered=new Set();
 const build=Builder.prototype.build;
 Builder.prototype.build=function(parent,name){
  for(const [mat,bk] of this.b)for(const g of bk.list){
   if(!g.attributes.position||mat.isShaderMaterial)continue;
   g.computeBoundingBox();if(!g.boundingBox||g.boundingBox.isEmpty())continue;
   records.push({parent,box:g.boundingBox.clone(),mat:mat.name||mat.type,name:name||'builder'});
  }
  const meshes=build.apply(this,arguments);for(const m of meshes)covered.add(m.id);return meshes;
 };
 const merge=window.mergeStatic;
 if(merge)window.mergeStatic=function(root,parent,name){
  root.updateMatrixWorld(true);
  root.traverseVisible(o=>{if(!o.isMesh||o.isInstancedMesh||covered.has(o.id)||!o.geometry||Array.isArray(o.material)||o.material.isShaderMaterial)return;
   o.geometry.computeBoundingBox();if(o.geometry.boundingBox&&!o.geometry.boundingBox.isEmpty())records.push({parent:null,box:o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld),mat:o.material.name||o.material.type,name:o.name||name||'merged'});});
  const out=merge.apply(this,arguments);for(const m of out)covered.add(m.id);return out;
 };
 const vec=a=>new THREE.Vector3(...a), arr=v=>v.toArray();
 const vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
 const eligible=o=>o.isMesh&&vis(o)&&o.geometry&&o.geometry.attributes.position&&!o.isSkinnedMesh&&!o.morphTargetInfluences&&!Array.isArray(o.material)&&o.material&&!o.material.isShaderMaterial&&!o.material.isRawShaderMaterial&&o.material.visible&&o.material.colorWrite!==false;
 const bounds=(box,mat,name)=>({lo:arr(box.min),hi:arr(box.max),mat,name});
 function collect(){
  scene.updateMatrixWorld(true);const parts=[],cards=[],texs=new Map(),m=new THREE.Matrix4(),v=new THREE.Vector3();
  const seen=new Set(), add=b=>{if(!b.lo.every(Number.isFinite)||!b.hi.every(Number.isFinite))return;const k=b.mat+'|'+[...b.lo,...b.hi].map(x=>Math.round(x*1000)).join(',');if(!seen.has(k)){seen.add(k);parts.push(b);}};
  for(const p of records){if(p.parent&&!vis(p.parent))continue;const b=p.box.clone();if(p.parent)b.applyMatrix4(p.parent.matrixWorld);add(bounds(b,p.mat,p.name));}
  scene.traverse(o=>{
   if(!eligible(o))return;const g=o.geometry,ma=o.material, name=ma.name||o.name||ma.type;
   if(ma.map&&(ma.alphaTest>0||ma.userData.at0||ma.alphaToCoverage)&&!texs.has(ma.map.uuid))texs.set(ma.map.uuid,{tex:ma.map,name,at:arr(o.getWorldPosition(v))});
   const isCard=!!g.attributes.aCard||!!o.userData.cameraFacing||/pyCard|billboard/i.test(name);
   if(isCard){if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);cards.push({name:name+'#'+i,at:arr(v.setFromMatrixPosition(m))});}}else cards.push({name,at:arr(o.getWorldPosition(v))});return;}
   if(covered.has(o.id)||o.isInstancedMesh)return;
   g.computeBoundingBox();if(g.boundingBox&&!g.boundingBox.isEmpty())add(bounds(g.boundingBox.clone().applyMatrix4(o.matrixWorld),name,o.name));
  });
  const spots=SPOTS.map(s=>({id:s.id,at:arr(poseOf(s).pos),seat:!!s.seat}));
  let seats=spots.filter(s=>s.seat);
  if(typeof LOC.seats==='function')for(const q of LOC.seats()){try{const s=q.spot?SPOTS.find(s=>s.id===q.spot):q.pose();if(s)seats.push({id:q.id,at:arr(poseOf(s).pos)});}catch(e){}}
  const issues=[...C.geometry(parts),...C.cards(cards,seats)],skips=[];
  let alphaScanned=0;
  for(const {tex,name,at} of texs.values()){
   const im=tex.image;if(!im||!im.width||!im.height){skips.push('texture unavailable '+name);continue;}
   try{
    let data;if(im.data&&im.data.length===im.width*im.height*4&&im.data.BYTES_PER_ELEMENT===1)data=im.data;
    else if(im.data){skips.push('unsupported texture format '+name);continue;}
    else{const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0);data=cx.getImageData(0,0,im.width,im.height).data;}
    alphaScanned++;const a=C.fringe(data,im.width,im.height);if(a.bad>=8&&a.ratio>.05)issues.push(C.issue('cutout-fringe',at,name,45,a.bad+'/'+a.edge+' pale edge pixels'));
   }catch(e){skips.push('texture unreadable '+name);}
  }
  // Structural-only nav: restore walkable cells occupied by furniture while retaining structural colliders.
  const structural=t=>/wall|door|partition|building|house|pool|cliff|rail|fence|parapet|step/i.test(t||'');
  const objects=[], W=new Uint8Array(NAV.walk);
  function reopen(c,rect){
   const rad=rect?Math.hypot(c.hw,c.hd):c.r, R=NAV.R, cs=Math.cos(c.rot||0),sn=Math.sin(c.rot||0);
   objects.push({mat:c.tag||'collider',lo:[c.x-(rect?Math.abs(cs)*c.hw+Math.abs(sn)*c.hd:c.r),surfaceY(c.x,c.z),c.z-(rect?Math.abs(sn)*c.hw+Math.abs(cs)*c.hd:c.r)],hi:[c.x+(rect?Math.abs(cs)*c.hw+Math.abs(sn)*c.hd:c.r),surfaceY(c.x,c.z)+.8,c.z+(rect?Math.abs(sn)*c.hw+Math.abs(cs)*c.hd:c.r)]});
   const i0=Math.max(0,Math.floor((c.x-rad-R-NAV.x0)/NAV.res)),i1=Math.min(NAV.nx-1,Math.floor((c.x+rad+R-NAV.x0)/NAV.res)),j0=Math.max(0,Math.floor((c.z-rad-R-NAV.z0)/NAV.res)),j1=Math.min(NAV.nz-1,Math.floor((c.z+rad+R-NAV.z0)/NAV.res));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NAV.nx+i;if(W[k])continue;const x=NAV.x0+(i+.5)*NAV.res,z=NAV.z0+(j+.5)*NAV.res,y=NAV.h[k],dx=x-c.x,dz=z-c.z;
    const inside=rect?Math.hypot(Math.max(Math.abs(dx*cs-dz*sn)-c.hw,0),Math.max(Math.abs(dx*sn+dz*cs)-c.hd,0))<R:Math.hypot(dx,dz)<rad+R;
    if(!inside||!LOC.walkable(x,z,y))continue;
    if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>i+a<0||i+a>=NAV.nx||j+b<0||j+b>=NAV.nz||Math.abs(NAV.h[(j+b)*NAV.nx+i+a]-y)>.21))continue;
    if(COLL.seg.some(s=>segDist(x,z,s)<R))continue;
    if(COLL.circ.some(s=>structural(s.tag)&&Math.hypot(x-s.x,z-s.z)<s.r+R))continue;
    if(COLL.rect.some(s=>{if(!structural(s.tag))return false;const dx=x-s.x,dz=z-s.z,cs=Math.cos(s.rot),sn=Math.sin(s.rot);return Math.hypot(Math.max(Math.abs(dx*cs-dz*sn)-s.hw,0),Math.max(Math.abs(dx*sn+dz*cs)-s.hd,0))<R;}))continue;
    W[k]=1;
   }
  }
  COLL.circ.filter(c=>!structural(c.tag)).forEach(c=>reopen(c,false));
  COLL.rect.filter(c=>!structural(c.tag)).forEach(c=>reopen(c,true));
  const doors=C.doorway({...NAV,walk:W},objects);issues.push(...doors.issues);
  return{issues,spots,seats,counts:{parts:parts.length,cards:cards.length,alphaScanned,alphaSkipped:skips.length,passages:doors.passages.length},skips:skips.slice(0,12)};
 }
 // One diagnostic pass per direction, visible back faces encoded red + unique mesh ID.
 // Double-sided and back-side-only materials are green occluders, never findings.
 function faces(maxMs=45000){
  const start=performance.now(), out=[], rows=[], maps=[], hide=[], seen=new Set(),N=192;
  const save={target:renderer.getRenderTarget(),shadow:renderer.shadowMap.autoUpdate,needs:renderer.shadowMap.needsUpdate,override:scene.overrideMaterial,clear:renderer.getClearColor(new THREE.Color()),alpha:renderer.getClearAlpha()};
  const rt=new THREE.WebGLRenderTarget(N,N,{depthBuffer:true,stencilBuffer:true,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
  const cam=new THREE.PerspectiveCamera(90,1,.08,Math.min(camera.far,150));
  const vs='void main(){vec4 p=vec4(position,1.0);\\n#ifdef USE_INSTANCING\\np=instanceMatrix*p;\\n#endif\\ngl_Position=projectionMatrix*modelViewMatrix*p;}';
  const fs='uniform vec3 backColor;void main(){gl_FragColor=vec4(gl_FrontFacing?vec3(0.,1.,0.):backColor,1.);}';
  let total=0,expected=SPOTS.length*6;
  try{
   scene.overrideMaterial=null;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
   scene.traverse(o=>{
    if(o.isLight||!vis(o))return;
    if(o.isPoints||o.isSprite||o.isLine||o.isMesh&&(!eligible(o)||o.material.transparent||o.material.alphaTest>0||o.geometry.attributes.aCard)){hide.push(o);o.visible=false;return;}
    if(!eligible(o))return;const id=maps.length+1;if(id>65534)return;
    const old=o.material, single=old.side===THREE.FrontSide;
    const d=new THREE.ShaderMaterial({vertexShader:vs.replace(/\\n/g,'\n'),fragmentShader:fs,side:THREE.DoubleSide,uniforms:{backColor:{value:single?new THREE.Vector3(1,(id>>8)/255,(id&255)/255):new THREE.Vector3(0,1,0)}},toneMapped:false});
    maps.push({o,old,d,single});o.material=d;
   });
   renderer.setClearColor(0x000000,1);renderer.setRenderTarget(rt);
   const dirs=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]];
   scan: for(const s of SPOTS){const p=poseOf(s).pos;for(let i=0;i<6;i++){
    if(performance.now()-start>maxMs)break scan;
    cam.position.copy(p);cam.up.set(0,Math.abs(dirs[i][1])>.5?0:1,Math.abs(dirs[i][1])>.5?1:0);cam.lookAt(p.clone().add(vec(dirs[i])));cam.updateMatrixWorld(true);
    renderer.render(scene,cam);const pixels=new Uint8Array(N*N*4);renderer.readRenderTargetPixels(rt,0,0,N,N,pixels);total++;
    const tally=new Map();for(let k=0;k<N*N;k++){const b=k*4;if(pixels[b]!==255)continue;const id=pixels[b+1]*256+pixels[b+2];if(!id||!maps[id-1]?.single)continue;let a=tally.get(id);if(!a)tally.set(id,a={n:0,x:0,y:0});a.n++;a.x+=k%N;a.y+=Math.floor(k/N);}
    for(const [id,a] of tally){if(a.n<12||seen.has(id))continue;seen.add(id);const q=maps[id-1],x=a.x/a.n,y=a.y/a.n;
     // Position is an approximate intersection of the diagnostic sight ray; merged bbox centres can be far away.
     const ray=new THREE.Raycaster();ray.setFromCamera(new THREE.Vector2(x/N*2-1,y/N*2-1),cam);const hits=ray.intersectObject(q.o,false);
     const at=hits.length?arr(hits[0].point):arr(p.clone().add(ray.ray.direction.clone().multiplyScalar(2)));
     const key='face-'+id;out.push({...C.issue('back-face',at,q.old.name||q.o.name||'mesh',100,a.n+' red pixels; review one-sided surface'),evidence:key,viewSpot:s.id});
     const cv=document.createElement('canvas');cv.width=N;cv.height=N;const cx=cv.getContext('2d'),im=cx.createImageData(N,N);
     for(let yy=0;yy<N;yy++)for(let xx=0;xx<N;xx++){const src=((N-1-yy)*N+xx)*4,dst=(yy*N+xx)*4;im.data[dst]=pixels[src]===255?255:0;im.data[dst+1]=pixels[src]===255?0:pixels[src+1];im.data[dst+2]=0;im.data[dst+3]=255;}cx.putImageData(im,0,0);cx.strokeStyle='white';cx.strokeRect(Math.max(0,x-20),Math.max(0,N-1-y-20),40,40);
     if(rows.length<39)rows.push({key,png:cv.toDataURL('image/png')});
    }
   }}
  }finally{for(const q of maps){q.o.material=q.old;q.d.dispose();}for(const o of hide)o.visible=true;scene.overrideMaterial=save.override;renderer.setRenderTarget(save.target);renderer.setClearColor(save.clear,save.alpha);renderer.shadowMap.autoUpdate=save.shadow;renderer.shadowMap.needsUpdate=save.needs;rt.dispose();}
  return{issues:out,evidence:rows,scanned:total,expected,ms:performance.now()-start};
 }
 window.__rdPreflight={collect,faces};
})();
