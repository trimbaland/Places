// node tools/rd/v78_resource_inventory_test.js
const T=require('../../vendor/three.min.js'),{rdV78TextureBytes:b,rdV78Inventory:inv}=require('./v78_resource_inventory.js'),assert=require('node:assert/strict');
let a=new T.Texture({width:1024,height:1024});a.format=T.RGBAFormat;a.type=T.UnsignedByteType;a.minFilter=T.LinearMipmapLinearFilter;a.generateMipmaps=true;assert.equal(b(T,a).bytes,5592404);
const c=new T.CubeTexture(Array.from({length:6},()=>({width:256,height:256})));c.format=T.RGBAFormat;c.type=T.HalfFloatType;c.generateMipmaps=false;assert.equal(b(T,c).bytes,3145728);
const d=new T.DataTexture3D(new Uint8Array(4*8*4*2),8,4,2);d.format=T.RGBAFormat;d.type=T.UnsignedByteType;d.generateMipmaps=false;assert.equal(b(T,d).bytes,256);
const scene=new T.Scene(),m=new T.MeshStandardMaterial({map:a}),g=new T.BoxGeometry();scene.add(new T.Mesh(g,m),new T.Mesh(g,m));const q=inv(T,scene,null);assert.equal(q.referencedTextureCount,1);assert.equal(q.knownTextureBytes,5592404);assert.equal(q.largestMeshes.length,2);assert.equal(q.largestMeshes[0].triangles,12);console.log('PASS texture mip, cube, volume, duplicate material/geometry references');
