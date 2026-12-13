// node tools/rd/v78_soft_furniture_test.js
const T=require('../../vendor/three.min.js'),{rdSoftCushion}=require('./v78_soft_furniture.js'),assert=require('node:assert/strict');
let results=[];
for(const [w,h,t,kind] of [[.7,.5,.2,'pillow'],[.68,.44,.18,'pillow'],[.95,.66,.16,'seat'],[(2.3-.46)/3-.02,.46,.2,'seat'],[.4,.4,.13,'pillow']]){
 const a=rdSoftCushion(T,w,h,t,{kind,seed:2}),b=rdSoftCushion(T,w,h,t,{kind,seed:2});
 let tris=0,bytes=0;
 for(const k of ['body','seam']){
  const g=a[k],p=g.attributes.position,n=g.attributes.normal,ix=g.index.array;
  assert.deepEqual([...p.array],[...b[k].attributes.position.array]);
  assert.ok([...p.array,...n.array,...g.attributes.uv.array].every(Number.isFinite));
  g.computeBoundingBox();const size=g.boundingBox.getSize(new T.Vector3());
  assert.ok(size.x<=w+.006&&size.y<=h+.006&&size.z<=t+.006);
  for(let i=0;i<ix.length;i+=3){const x=new T.Vector3().fromBufferAttribute(p,ix[i]),y=new T.Vector3().fromBufferAttribute(p,ix[i+1]),z=new T.Vector3().fromBufferAttribute(p,ix[i+2]);const cross=y.clone().sub(x).cross(z.clone().sub(x));assert.ok(cross.lengthSq()>1e-15);if(k==='body')assert.ok(cross.dot(x.clone().add(y).add(z))>0);}
  tris+=ix.length/3;bytes+=ix.byteLength+Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0);
 }
 assert.ok(tris<=900);results.push({kind,dimensions:[w,h,t],tris,bytes});
}
console.log(JSON.stringify(results));
