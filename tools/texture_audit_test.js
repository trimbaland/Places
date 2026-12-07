// Run from repository root: node tools/texture_audit_test.js
const assert=require('node:assert/strict'), fs=require('node:fs');
const {packRoughnessRG,expandRoughnessRG,collapseConstantRGBA,mipTexels}=require('./texture_audit.js');
const rgba=new Uint8Array(1024);
for(let i=0;i<256;i++)rgba.set([255,i,0,255],i*4);
const packed=packRoughnessRG(rgba);
assert.equal(packed.length,rgba.length/2);
assert.deepEqual(expandRoughnessRG(packed),rgba);
assert.throws(()=>packRoughnessRG(new Uint8Array([255,10,1,255])));
assert.equal(mipTexels(512,512),349525);
const source=fs.readFileSync('src/02_textures.js','utf8');
const line=source.split('\n').find(x=>x.startsWith('function roughTex('));
assert.ok(line,'roughTex changed; review the source before rerunning');
const rough=new Function('clamp','dtex',line+'\nreturn roughTex;')((v,lo,hi)=>Math.min(hi,Math.max(lo,v)),(data,w,h)=>({data,w,h}));
const vals=[.93,.55,.9,.9,.85,.95,.95,.75,.12,.15,.93,.86,.95,.95,.8,.18,.9,.9];
let base=0,mips=0;
for(let i=0;i<vals.length;i++){
  const w=i===7?384:512,h=w,rf=new Float32Array(w*h).fill(vals[i]);
  const tex=rough(rf,w,h),one=collapseConstantRGBA(tex.data);
  assert.ok(one&&one.length===4);
  assert.ok(tex.data.every((x,j)=>x===one[j%4]));
  base+=tex.data.length;mips+=4*mipTexels(w,h);
}
assert.equal(base,18415616);assert.equal(mips,24554124);
assert.equal(collapseConstantRGBA(rough(new Float32Array([.2,.4,.6,.8]),2,2).data),null);
console.log('PASS: 256 RG values roundtrip; 18 fixed roughness maps have identical pixels; varying maps preserved. CPU only.');
