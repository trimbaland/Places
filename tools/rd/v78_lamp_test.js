// node tools/rd/v78_lamp_test.js
const assert=require('node:assert/strict'),T=require('../../vendor/three.min.js'),{rdLampOld,rdLampNew,rdLampFit,rdLampShader}=require('./v78_lamp_distribution.js');
assert.equal(T.REVISION,'128');assert.equal(rdLampOld(3,3),0);assert.equal(rdLampNew(3,1,3),0);
assert.ok(rdLampNew(.5,1,3)>rdLampNew(.5,0,3)*3);assert.ok(Number.isFinite(rdLampNew(0,1,3)));assert.ok(rdLampNew(.5,1,3)>rdLampNew(1,1,3)*4);
const l={key:'test',position:[0,1,0],range:3,decay:2},a=[{seat:'A',points:[{p:[0,0,0],n:[0,1,0]}]}],f=rdLampFit(a,[l])[0];assert.ok(Math.abs(f.seats[0].ratio-1)<1e-9);
const patched=rdLampShader('varying vec3 vWPos;\n'+T.ShaderLib.standard.fragmentShader,T.ShaderChunk.lights_fragment_begin,true);assert.ok(patched.includes('rdLampApply(pointLight,geometry,directLight)'));assert.ok(patched.includes('totalEmissiveRadiance*=mix'));assert.ok(patched.includes('#pragma unroll_loop_start'));
console.log('PASS r128 shader anchors, finite near field, shade transmission, cutoff and calibration');
// The r128 environment chunk exposes m0 and m1 as macros, even in later chunks.
const macros=new Set(Array.from(T.ShaderChunk.cube_uv_reflection_fragment.matchAll(/#define\s+(\w+)/g),m=>m[1]));
assert.ok(macros.has('m0') && macros.has('m1'));
const injected=patched.slice(patched.indexOf('uniform float rdLampK'),patched.indexOf('#else',patched.indexOf('uniform float rdLampK')));
assert.ok(injected.includes('rdMatchLeft') && injected.includes('rdMatchRight'));
for(const word of injected.match(/\b\w+\b/g))assert.ok(!macros.has(word),'GLSL macro collision '+word);
