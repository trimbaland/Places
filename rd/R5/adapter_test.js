// Run: node rd/R5/adapter_test.js
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'rd_texture_adapter.js'),'utf8');
const px=new Uint8Array([0,0,0,255,64,64,64,255,128,128,128,255,255,255,255,255]);
const ctx={drawImage(){},getImageData(){return{data:px}}};
const fn=new Function('phImg','document',src+'\nreturn rdTextureOptions;')(async()=>({width:2,height:2}),{createElement:()=>({getContext:()=>ctx})});
(async()=>{
 const data={fooH:'data:image/webp;base64,x',fooR:'data:image/webp;base64,x'},old={rough:()=>.8,k:1};
 const off=await fn(data,'foo',old,{});assert.equal(off.rough,old.rough);assert.equal(off.height,undefined);
 const on=await fn(data,'foo',old,{height:true,roughness:true});const a=on.height(null,2,2);
 assert.ok(Math.abs(a[0]-128/255)<1e-6);assert.equal(a[1],1);assert.equal(a[2],0);assert.ok(Math.abs(a[3]-64/255)<1e-6);
 assert.equal(on.rough(1,0,0,0,0,0,0,0,px),1);assert.throws(()=>on.height(null,1,4));assert.equal(old.height,undefined);
 console.log('PASS: opt-in, row flip, dimension check, old options preserved');
})().catch(e=>{console.error(e);process.exitCode=1});
