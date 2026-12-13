const T=require('../../vendor/three.min.js'),{RD_CROWN_SPEC,rdCrownGeometry}=require('./v78_tree_crowns.js'),assert=require('node:assert/strict');
const out=[];
for(const species of Object.keys(RD_CROWN_SPEC))for(const lod of ['near','mid']){
 const g=rdCrownGeometry(T,species,3,87,lod),h=rdCrownGeometry(T,species,3,87,lod);
 assert.ok(g.triangles<=(lod==='near'?3000:600));
 for(const k of ['wood','crown']){
 const a=g[k],b=h[k];assert.deepEqual([...a.attributes.position.array],[...b.attributes.position.array]);assert.ok([...a.attributes.position.array,...a.attributes.normal.array,...a.attributes.uv.array].every(Number.isFinite));assert.ok(a.index.array.every(i=>i<a.attributes.position.count));a.computeBoundingBox();assert.ok(a.boundingBox.min.y>=-.15&&a.boundingBox.max.y<3.5);
 }
 const n=g.crown.attributes.normal;for(let i=0;i<n.count;i++)assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<1e-5);
 out.push({species,lod,triangles:g.triangles,cards:g.cards});
}
console.log(JSON.stringify(out));
