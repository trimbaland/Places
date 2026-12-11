// node tools/rd/tree_test.js from checkout root. Actual r128 + actual Builder/mergeGeos.
const fs=require('fs'),assert=require('node:assert/strict'),THREE=require('../../vendor/three.min.js');
const builder=fs.readFileSync('src/04_build_helpers.js','utf8').split('const SB = new Builder();')[0];
const tree=fs.readFileSync('rd/R6/18_rd_tree.js','utf8');
const api=new Function('THREE',builder+'\n'+tree+'\nreturn {RD_TREE_SPEC,rdTreeGeometry,Builder,mergeGeos};')(THREE);
assert.equal(THREE.REVISION,'128');
let rows=[],max=0,midMax=0,t=Date.now();
for(const species of Object.keys(api.RD_TREE_SPEC))for(const lod of ['near','mid']){
 const a=api.rdTreeGeometry(species,6,87,lod),b=api.rdTreeGeometry(species,6,87,lod),other=api.rdTreeGeometry(species,6,88,lod);
 assert.ok(a.triangles<=(lod==='near'?3000:600));let bytes=0;
 const batch=new api.Builder(),mat=new THREE.MeshStandardMaterial({vertexColors:true}),m=new THREE.Matrix4().makeTranslation(10,2,-5);
 for(const kind of ['bark','leaf']){
  const g=a[kind];if(!g){assert.equal(species,'planeBare');continue;}
  for(const key of ['position','normal','uv','color',...(kind==='leaf'?['aWind','aPhase']:[])]){
   const x=g.attributes[key].array,y=b[kind].attributes[key].array;
   assert.equal(x.length,y.length);for(let i=0;i<x.length;i++){assert.ok(Number.isFinite(x[i]));assert.equal(x[i],y[i]);}bytes+=x.byteLength;
  }
  const p=g.attributes.position;assert.ok(g.index.array.every(i=>i<p.count));bytes+=g.index.array.byteLength;
  for(let j=0;j<g.index.count;j+=3){const u=new THREE.Vector3().fromBufferAttribute(p,g.index.array[j]),v=new THREE.Vector3().fromBufferAttribute(p,g.index.array[j+1]),w=new THREE.Vector3().fromBufferAttribute(p,g.index.array[j+2]);assert.ok(v.sub(u).cross(w.sub(u)).lengthSq()>1e-14);}
  batch.add(g,mat,m);
 }
 const merged=api.mergeGeos(batch.b.get(mat).list);assert.equal(merged.index.count/3,a.triangles);assert.ok(merged.attributes.color);if(a.leaf)assert.ok(merged.attributes.aWind&&merged.attributes.aPhase);
 assert.ok(a.bark.attributes.position.array.some((v,i)=>v!==other.bark.attributes.position.array[i]));
 rows.push([species,lod,a.triangles,bytes]);if(lod==='near')max=Math.max(max,a.triangles);else midMax=Math.max(midMax,a.triangles);
 for(const q of [a,b,other]){q.bark.dispose();q.leaf?.dispose();}merged.dispose();mat.dispose();
}
console.log(JSON.stringify({revision:THREE.REVISION,rows,max,midMax,ms:Date.now()-t}));console.log('PASS all species, both LODs, deterministic geometry, nondegenerate faces, attribute preservation through Builder/mergeGeos');
