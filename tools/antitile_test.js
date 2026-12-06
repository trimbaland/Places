// Run from repository root: node tools/antitile_test.js
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const THREE = require('../vendor/three.min.js');
const ctx = vm.createContext({ THREE, console, URLSearchParams, window: {location:{search:'?antitile=1'}}, renderer:{capabilities:{isWebGL2:true}} });
vm.runInContext(fs.readFileSync('src/18_antitile_lab.js','utf8'),ctx);
const fixture = 'void main(){\n#include <map_fragment>\n#include <roughnessmap_fragment>\nvec3 tnA = texture2D(normalMap, vUv).xyz * 2.0 - 1.0;\n#include <normal_fragment_maps>\n}';
const s = ctx.labATPatchShader(fixture,THREE.ShaderChunk);
for(const key of ['labATColor(map','labATData(roughnessMap','vec3 mapN = labN.xyz','vec3 tnA = labN.xyz','labATTriColor(map','labATTriData(roughnessMap','labATTriNormal(normalMap','linearToOutputTexel(diffuseColor)']) assert.ok(s.includes(key),key);
assert.ok(!s.includes('mapTexelToLinear( texelColor )'));
assert.throws(()=>ctx.labATPatchShader('invalid',THREE.ShaderChunk));
const t = new THREE.Texture(); t.wrapS=t.wrapT=THREE.RepeatWrapping;
const m = new THREE.MeshStandardMaterial({map:t,normalMap:t,roughnessMap:t});
m.name='test'; m.onBeforeCompile=()=>{};m.customProgramCacheKey=()=> 'original';
assert.equal(ctx.labATInstall(m),true);
assert.equal(ctx.labATInstall(m),true);
assert.equal(m.customProgramCacheKey(),'original:labAT2');
const sh={fragmentShader:fixture,uniforms:{}};m.onBeforeCompile(sh);
assert.ok(sh.fragmentShader.includes('uniform float uLabAT'));
assert.equal(sh.uniforms.uLabAT.value,1);
ctx.window.__labAT.set(false);assert.equal(sh.uniforms.uLabAT.value,0);
ctx.window.__labAT.mode(2);assert.equal(sh.uniforms.uLabAT.value,2);
ctx.window.__labAT.mode(5);assert.equal(sh.uniforms.uLabAT.value,2);
assert.equal(sh.uniforms.uLabRaw.value,0);assert.equal(sh.uniforms.uLabTile.value,1);
assert.ok(ctx.window.__labAT.hooks.includes('test'));
assert.equal(ctx.window.__labAT.errors.length,0);
const no = new THREE.MeshStandardMaterial({map:t,normalMap:t,roughnessMap:t,transparent:true});
assert.equal(ctx.labATInstall(no),false);
const double = new THREE.MeshStandardMaterial({map:t,normalMap:t,roughnessMap:t,side:THREE.DoubleSide});
assert.equal(ctx.labATInstall(double),false);
ctx.window.location.search='';assert.equal(ctx.labATInstall(new THREE.MeshStandardMaterial()),false);
// Verify continuity across shared triangular edges using cell IDs and analytic weights.
function weights(x,y){const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j, raw=u+v<=1?[[i,j,1-u-v],[i+1,j,u],[i,j+1,v]]:[[i+1,j+1,u+v-1],[i+1,j,1-v],[i,j+1,1-u]];const sum=raw.reduce((a,b)=>a+Math.max(0,b[2])**3,0);return Object.fromEntries(raw.map(([a,b,w])=>[[a,b].join(','),Math.max(0,w)**3/sum]));}
function close(a,b){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))assert.ok(Math.abs((a[k]||0)-(b[k]||0))<1e-5,k);}
for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(const t of [.1,.3,.5,.7,.9]){const e=1e-7;close(weights(i+t,j+1-t-e),weights(i+t,j+1-t+e));close(weights(i-e,j+t),weights(i+e,j+t));close(weights(i+t,j-e),weights(i+t,j+e));}
console.log('PASS: shader hooks, opt-in guard, stable program key, uniform switching, exclusions, and lattice edge continuity. No GPU test.');

 // Experiment 02: texture selection, device limits and restoration.
 const testTex=(a=4)=>({isTexture:true,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,anisotropy:a,needsUpdate:false});
 const a=testTex(),b=testTex(2),excluded=testTex(),unrelated=testTex(); excluded.generateMipmaps=false;
 const chosen=ctx.labFilterTargets({stPave:{map:a,normalMap:b,roughnessMap:excluded},stPlas:{map:a},other:{map:unrelated}},THREE);
 assert.equal(chosen.length,2);
 const original=new WeakMap();
 assert.equal(ctx.labFilterApply(chosen,original,'max',8).changed,2);
 assert.equal(a.anisotropy,8);assert.equal(b.anisotropy,8);
 ctx.labFilterApply(chosen,original,'4',2);assert.equal(a.anisotropy,2);
 ctx.labFilterApply(chosen,original,'original',8);assert.equal(a.anisotropy,4);assert.equal(b.anisotropy,2);
 assert.equal(excluded.needsUpdate,false);assert.equal(unrelated.needsUpdate,false);
 console.log('PASS: anisotropy target scope, deduplication, cap and reversible defaults (CPU only).');
