// node tools/rd/v78_ny_rgb_test.js
const fs=require('fs'),assert=require('node:assert/strict'),{rdNYRGBShader,rdNYRGBInstall,rdNYRGBRegisterPerf}=require('./v78_ny_rgb.js');
const s=fs.readFileSync('src/113_ny_city.js','utf8'),anchor=s.match(/const NY_FAC_AE = \x60([\s\S]*?)\x60;/)[1];
const patched=rdNYRGBShader(anchor);assert.ok(patched.includes('mix(wc*on,rdOn,uRdNYRGB)'));assert.ok(patched.includes('uFloodK'));
const m={name:'nyC_test',onBeforeCompile:sh=>{sh.fragmentShader=anchor},customProgramCacheKey:()=>'base'};
const f=rdNYRGBInstall([m]),sh={uniforms:{}};m.onBeforeCompile(sh);assert.equal(sh.uniforms.uRdNYRGB.value,0);assert.equal(m.customProgramCacheKey(),'base|rdNYRGB-v1');
f.set(true);assert.equal(sh.uniforms.uRdNYRGB.value,1);const a=[],remove=rdNYRGBRegisterPerf(f,a,()=>true),restore=a[0].off();assert.equal(f.u.value,0);restore();assert.equal(f.u.value,1);remove();assert.equal(a.length,0);f.dispose();assert.equal(m.customProgramCacheKey(),'base');
console.log('PASS exact v78 source anchor, near/off uniform, original hook/cache key restoration');
