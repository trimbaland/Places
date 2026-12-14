/* v78 soft furniture, scratch load-only geometry kit.
 * Cushion with continuous crown, asymmetric low folds, rounded perimeter and
 * integrated seam + thin welt. Same material batch, no new shader or texture.
 * Native axes width X, height Y, thickness Z. Sizes in metres.
 */
function rdSoftCushion(T,w,h,t,{kind='pillow',seed=1,segments=32,piping=true}={}){
 if(![w,h,t].every(x=>Number.isFinite(x)&&x>.02)||!Number.isInteger(segments)||segments<24||segments>64||segments%4)throw Error('cushion shape');
 const P=[],U=[],I=[],N=segments,rim=[],welt=Math.min(.0025,w*.007,h*.007,t*.04);
 const wx=w*.5-welt,hy=h*.5-welt,hz=t*.5-welt;
 const rr=kind==='seat'?[.28,.56,.82,.96]:[.26,.52,.76,.93];
 const zz=kind==='seat'?[.999,.98,.91,.66]:[.98,.90,.72,.38];
 const exp=kind==='seat'?6:4.5;
 function outline(a){const c=Math.cos(a),s=Math.sin(a),q=(Math.abs(c)**exp+Math.abs(s)**exp)**(-1/exp);return [c*q,s*q];}
 function pt(r,a,z,side){
  const [x,y]=outline(a),fold=(Math.sin(a*5+seed*1.73)+.45*Math.sin(a*9-seed*.93))*.008;
  const dr=1+(r**4)*fold;
  const slump=kind==='seat'?.006:.019;
  // Bounded non-periodic compression on the lower edge, tiny wrinkles at seam.
  const p=[wx*r*x*dr,hy*r*y*dr-hy*slump*r*r*(1-x*x)*Math.max(0,-y),hz*z*side*(1+(.018*Math.sin(a*3+seed)+.012*Math.sin(a*7+seed*.7))*r*r)];
  return p.map((v,i)=>Math.max(-[wx,hy,hz][i],Math.min([wx,hy,hz][i],v)));
 }
 function vert(p){const i=P.length/3;P.push(...p);U.push(p[0],p[1]);return i;}
 function tri(a,b,c,side){if(side>0)I.push(a,b,c);else I.push(a,c,b);}
 for(let j=0;j<N;j++){const a=2*Math.PI*j/N,p=pt(1,a,0,1);rim.push(new T.Vector3(...p));vert(p);}
 for(const side of [1,-1]){
  const center=vert([0,0,hz*side]);let prev=null;
  for(let k=0;k<rr.length;k++){
   const ring=[];for(let j=0;j<N;j++)ring.push(vert(pt(rr[k],2*Math.PI*j/N,zz[k],side)));
   for(let j=0;j<N;j++){const n=(j+1)%N;if(!prev)tri(center,ring[j],ring[n],side);
    else{tri(prev[j],ring[j],ring[n],side);tri(prev[j],ring[n],prev[n],side);}}
   prev=ring;
  }
  for(let j=0;j<N;j++){const n=(j+1)%N;tri(prev[j],j,n,side);tri(prev[j],n,prev[n],side);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();g.userData.metric=true;
 // Welt is an optional low-poly closed tube, batched with the same fabric.
 let seam=null;
 if(piping){const curve=new T.CatmullRomCurve3(rim,true,'centripetal');seam=new T.TubeGeometry(curve,N,welt,4,true);seam.userData.metric=true;}
 return {body:g,seam};
}
function rdSoftHook(){
 const oldAdd=Builder.prototype.add,oldBuild=Builder.prototype.build,oldRo=window.roPillowG,oldGe=window.geRollSofa,marks=new WeakMap(),alts=new WeakMap(),pairs=[],stats=[];
 let ge=false,enabled=false;
 if(!oldRo&&!oldGe)throw Error('Load the Exeter or Eiffel place script before installing the furniture comparison');
 if(oldRo)window.roPillowG=function(t,h,w){const g=oldRo(t,h,w);marks.set(g,{w,h,t,kind:'pillow',axis:'x',label:'Exeter pillow'});return g;};
 if(oldGe)window.geRollSofa=function(...a){ge=true;try{return oldGe.apply(this,a);}finally{ge=false;}};
 function identify(g,m){
  if(marks.has(g))return marks.get(g);
  if(!ge||!['geVelB','geDamC'].includes(m.name))return null;
  g.computeBoundingBox();const v=g.boundingBox.getSize(new THREE.Vector3()),near=(x,y)=>Math.abs(x-y)<.012;
  if(m.name==='geVelB'&&near(v.x,.95)&&near(v.y,.16)&&near(v.z,.66))return {w:.95,h:.66,t:.16,axis:'y',kind:'seat',label:'Eiffel seat'};
  if(m.name==='geVelB'&&near(v.x,(2.3-.46)/3-.02)&&near(v.y,.46)&&near(v.z,.2))return {w:(2.3-.46)/3-.02,h:.46,t:.2,axis:'z',kind:'seat',label:'Eiffel back'};
  if(m.name==='geDamC'&&near(v.x,.4)&&near(v.y,.4)&&near(v.z,.13))return {w:.4,h:.4,t:.13,axis:'z',kind:'pillow',label:'Eiffel throw pillow'};
  return null;
 }
 Builder.prototype.add=function(g,mat,m,o){
  const spec=identify(g,mat),out=oldAdd.call(this,g,mat,m,o);
  if(!spec)return out;
  if(o?.wind||out.attributes.aWind||out.attributes.color||!g.userData.metric)throw Error('unsupported cushion attributes');
  const kit=rdSoftCushion(THREE,spec.w,spec.h,spec.t,{kind:spec.kind,seed:stats.length+1,piping:true}),parts=[kit.body,kit.seam].filter(Boolean);
  const tile=mat.userData.tile||1,uv=g.attributes.uv,ou=out.attributes.uv.getX(0)*tile-uv.getX(0),ov=out.attributes.uv.getY(0)*tile-uv.getY(0);
  for(const p of parts){
   if(spec.axis==='x')p.rotateY(Math.PI/2);if(spec.axis==='y')p.rotateX(-Math.PI/2);
   (spec.axis==='x'?roUV:geUV)(p);
   const u=p.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(u.getX(i)+ou)/tile,(u.getY(i)+ov)/tile);
   if(m)p.applyMatrix4(m);
  }
  const alt=mergeGeos(parts);parts.forEach(p=>p.dispose());alts.set(out,alt);
  stats.push({label:spec.label,oldTriangles:out.index.count/3,newTriangles:alt.index.count/3,dimensions:[spec.w,spec.h,spec.t]});return out;
 };
 Builder.prototype.build=function(parent,name){
  const replacements=new Map();for(const [mat,b] of this.b)if(b.list.some(g=>alts.has(g)))replacements.set(mat,mergeGeos(b.list.map(g=>alts.get(g)||g)));
  const meshes=oldBuild.call(this,parent,name);
  for(const mesh of meshes)if(replacements.has(mesh.material))pairs.push({mesh,base:mesh.geometry,alt:replacements.get(mesh.material)});
  return meshes;
 };
 function set(on){enabled=!!on;for(const p of pairs)p.mesh.geometry=enabled?p.alt:p.base;}
 function stopHooks(){Builder.prototype.add=oldAdd;Builder.prototype.build=oldBuild;if(oldRo)window.roPillowG=oldRo;if(oldGe)window.geRollSofa=oldGe;}
 function register(features,available){const f={id:'rdSoftFurniture',label:'Soft cushions off',available,off(){const was=enabled;set(false);return ()=>set(was);},on(){set(true);}};features.push(f);return ()=>{const i=features.indexOf(f);if(i>=0)features.splice(i,1);};}
 function info(){return {pieces:stats,batches:pairs.length,oldTriangles:stats.reduce((s,p)=>s+p.oldTriangles,0),newTriangles:stats.reduce((s,p)=>s+p.newTriangles,0),duplicateBytes:pairs.reduce((s,p)=>s+Object.values(p.alt.attributes).reduce((n,a)=>n+a.array.byteLength,0)+p.alt.index.array.byteLength,0)};}
 return {set,stopHooks,register,info,dispose(){stopHooks();set(false);for(const p of pairs)p.alt.dispose();}};
}
if(typeof module!=='undefined')module.exports={rdSoftCushion};
