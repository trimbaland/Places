// node tools/rd/v78_garden_trees_test.js • actual r128, Builder and mergeGeos.
const assert=require('node:assert/strict'), fs=require('node:fs'), T=require('../../vendor/three.min.js');
const builder=fs.readFileSync('src/04_build_helpers.js','utf8').split('const SB = new Builder();')[0];
const src=fs.readFileSync('tools/rd/v78_garden_trees.js','utf8');
const scene=new T.Scene(), MATS={}, LOC={id:'riad'}, XR={on:false}, renderer={capabilities:{isWebGL2:true}};
const maps=[], photos={}, TEX={grBarkT:{map:new T.Texture()}};
const tex=()=>{const t=new T.DataTexture();t.mipmaps=[{data:new Uint8Array(256*256*4)}];maps.push(t);return t;};
const dom={createElement(){return {getContext(){return {drawImage(){},getImageData(){return {data:new Uint8ClampedArray(128*128*4).fill(255)};},putImageData(){}};}};}};
const {api,Builder,mergeGeos}=new Function('THREE','scene','MATS','LOC','XR','renderer','TEX','PH_IMG','document','alphaMipTex','patchStd',
  builder+'\n'+src+'\nreturn {api:RDGarden,Builder,mergeGeos}')(T,scene,MATS,LOC,XR,renderer,TEX,photos,dom,tex,()=>{});
assert.equal(T.REVISION,'128');
let fixtures=0;
const counts={}, start=Date.now();
for(const species of ['olive','orange']) for(const lod of ['near','mid']) {
  for(const seed of [1,87,88,1350,4294967295,9073])for(const h of [2,3,6,12]) {
    const params={species,h,seed,lod}, a=api.geometry(params),b=api.geometry(params);
    assert.ok(Math.abs(Math.max(a.leaf.boundingBox.max.y,a.bark.boundingBox.max.y)-h)<.00001);
    assert.ok(a.triangles<=(lod==='near'?3000:600));counts[species+'_'+lod]=a.triangles;
    for(const key of ['leaf','bark']) {
      const g=a[key], attr=g.attributes,p=attr.position, ix=g.index.array;
      for(const k of ['normal','position','uv','color',...(key==='leaf'?['aWind','aPhase']:[])]) {
        assert.ok(attr[k].array.every(Number.isFinite));assert.equal(attr[k].count,p.count);
        assert.deepEqual(attr[k].array,b[key].attributes[k].array);
      }
      assert.deepEqual(ix,b[key].index.array);
      assert.ok(ix.every(i=>i<p.count));
      if(key==='leaf')assert.ok(attr.uv.array.every(v=>v>0 && v<1));
      else {
        for(let i=0;i<=(lod==='near'?12:7);i++)assert.equal(p.getY(i),0);
        assert.equal(Array.from(attr.uv.array).filter(v=>v===99).length,60*a.fruits);
        // Smooth fruit normals must differ across a triangle.
        if(a.fruits)assert.ok(Math.abs(attr.normal.getX(p.count-1)-attr.normal.getX(p.count-2))+
          Math.abs(attr.normal.getY(p.count-1)-attr.normal.getY(p.count-2))+
          Math.abs(attr.normal.getZ(p.count-1)-attr.normal.getZ(p.count-2))>.1);
      }
      const u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3();
      for(let i=0;i<p.count;i++)assert.ok(Math.abs(u.fromBufferAttribute(attr.normal,i).length()-1)<.00002);
      for(let j=0;j<ix.length;j+=3) {
        u.fromBufferAttribute(p,ix[j]);v.fromBufferAttribute(p,ix[j+1]);w.fromBufferAttribute(p,ix[j+2]);
        assert.ok(v.sub(u).cross(w.sub(u)).lengthSq()>1e-15);
      }
      g.dispose();b[key].dispose();
    }
    fixtures++;
  }
}
for(const opts of [{species:'palm',h:3},{species:'olive',h:NaN},{species:'orange',h:3,lod:'far'},{species:'olive',h:6,seed:.1}])
  assert.throws(()=>api.geometry(opts));
const originals=[];
for(const [species,n] of [['olive',4],['orange',10]]) {
  const B=new Builder(),mat=new T.MeshStandardMaterial();
  mat.name=species==='olive'?'grOliveC':'grOrangeC';MATS[mat.name]=mat;
  photos['gr_'+species]={width:448,height:448};
  for(let i=0;i<n;i++)for(let j=0;j<3;j++){
    const h=n===4?6:3.2,p=new T.PlaneGeometry(h,h).translate(0,h/2,0);
    const [x,z]=n===4?[[-7.5,-18],[7.8,-22],[-8.2,-28],[6.5,-31]][i]:[(i<5?-1:1)*2.7,-17.4-(i%5)*2.9];
    B.add(p,mat,new T.Matrix4().makeRotationY(j*Math.PI/3+.3).setPosition(x,-.03,z));
    p.dispose();
  }
  const [o]=B.build(scene,'grGarden');originals.push(o);
  const sites=api.placements(o,species);
  assert.equal(sites.length,n);assert.ok(Math.abs(sites[0].y+.03)<.00001);
  assert.equal(sites.at(-1).lod,'mid');
  o.position.x=1;o.updateMatrixWorld(true);assert.throws(()=>api.install());o.position.x=0;o.updateMatrixWorld(true);
}
const constrained=new Builder(), treeMats={mats:{bark:new T.MeshStandardMaterial(),olive:new T.MeshStandardMaterial()}};
for(const [x,z] of [[-8.2,-28],[7.8,-22],[-7.5,-18],[6.5,-31]])for(const lod of ['near','mid']){
  api.add(constrained,treeMats,x,-.03,z,{species:'olive',h:6.5,seed:87,lod,wallX:10.5,backZ:-34});
  for(const {list} of constrained.b.values()){
    const g=list.at(-1);g.computeBoundingBox();const b=g.boundingBox;
    assert.ok(b.min.x>=-10.361&&b.max.x<=10.361&&b.min.z>=-33.861);
  }
}
const features=[{id:'existing'}];
XR.on=true;assert.throws(()=>api.install());XR.on=false;
renderer.capabilities.isWebGL2=false;assert.throws(()=>api.install());renderer.capabilities.isWebGL2=true;
const installed=api.install({features});assert.throws(()=>api.install());
assert.equal(installed.info.triangles,10170);assert.equal(installed.info.originalTriangles,84);assert.equal(installed.info.batches,3);
assert.equal(installed.info.trees.length,14);assert.ok(originals.every(o=>o.visible));
assert.equal(installed.info.triangles,installed.group.children.reduce((s,o)=>s+o.geometry.index.count/3,0));
for(const o of installed.group.children.slice(1))assert.ok(o.geometry.attributes.aWind&&o.geometry.attributes.aPhase);
const before=scene.children.length;
for(let i=0;i<20;i++){
  installed.set(true);assert.ok(features[1].available()&&originals.every(o=>!o.visible));
  const undo=features[1].off();assert.ok(originals.every(o=>o.visible)&&!installed.group.visible);
  undo();assert.ok(installed.group.visible);assert.equal(before,scene.children.length);
}
let released=0;for(const obj of [TEX.grBarkT.map,...maps])obj.addEventListener('dispose',()=>released++);
installed.dispose();installed.dispose();installed.set(true);
assert.equal(released,2);assert.deepEqual(scene.children,originals);assert.deepEqual(features,[{id:'existing'}]);
assert.ok(originals.every(o=>o.visible));
console.log(JSON.stringify({fixtures,counts,batchChecks:'pass',ms:Date.now()-start}));
