// node tools/rd/v78_sky_haze_test.js
const assert=require('node:assert/strict'),fs=require('fs'),T=require('../../vendor/three.min.js'),{rdHazeColumn,rdHazeMix,rdHazeShader}=require('./v78_sky_haze.js');
const src=fs.readFileSync('src/03_render.js','utf8'),sky=src.slice(src.indexOf('vec3 artSky('),src.indexOf('vec3 skyBase(')+15),old=src.match(/const PATCH_HAZE = \x60([\s\S]*?)\x60;/)[1],pars=src.match(/const PATCH_FRAG_PARS = \x60([\s\S]*?)\x60;/)[1];
assert.equal(T.REVISION,'128');assert.equal(rdHazeColumn(0,0,0),1);assert.ok(Math.abs(rdHazeColumn(500,500,1/1400)-Math.exp(-500/1400))<1e-12);
for(const k of [0,1/2400,1/1400])for(const a of [0,200,1000])for(const b of [0,200,1000,5000]){
 let s=0;for(let i=0;i<10000;i++)s+=Math.exp(-k*(a+(b-a)*(i+.5)/10000))/10000;
 assert.ok(Math.abs(rdHazeColumn(a,b,k)-s)<1e-7);
}
const c=[.1,.4,.2],skyC=[.5,.6,.8];assert.deepEqual(rdHazeMix(c,skyC,0,0,0,0,1),c);
assert.ok(rdHazeMix(c,skyC,1e6,0,0,0,.001).every((x,i)=>Math.abs(x-skyC[i])<1e-9));
const shader=rdHazeShader(pars+T.ShaderLib.standard.fragmentShader.replace('#include <fog_fragment>',old),sky,old);
assert.ok(shader.includes('rdHArt(')&&shader.includes('rdH_uArtEx')&&shader.includes('if(!rdHEnabled()) '+old));
assert.ok(shader.indexOf('gl_FragColor.rgb=rdHLinear')<shader.indexOf('#include <tonemapping_fragment>'));
console.log('PASS r128 anchor and art transform, 36 quadrature comparisons, zero/far limits');
