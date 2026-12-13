/* v78 NYC emissive filtering candidate. Preserves near-window lighting and the
 * existing occupancy/time law, including the v78 artistic row/wall energy.
 * Use ONLY for nyCity facade materials; no landmark, grade or sky edits.
 * Install before renderer warmup; flip uniform only after warmup.
 */
const RD_NY_RGB_MARK='totalEmissiveRadiance += wc * on * uLitK + a0';
const RD_NY_RGB_NEW=[
'// RD: filter emissive RGB jointly with coverage/intensity.',
'vec3 rdResAvg = mix(mix(vec3(0.93,0.62,0.3),vec3(0.82,0.8,0.74),0.14),vec3(0.42,0.56,1.0)*0.7,0.035);',
'vec3 rdOfficeAvg = mix(vec3(0.7,0.78,0.92),vec3(0.95,0.8,0.58),clamp(0.25-0.15*uCoolF,0.0,1.0));',
'vec3 rdRowRGB=mix(rdResAvg,cO,off), rdWallRGB=mix(rdResAvg,rdOfficeAvg,off);',
'vec3 rdOn=mix(mix(wc*onW,rdRowRGB*onRow*mix(1.0,0.75,sx),sx),rdWallRGB*onWall*0.62,sy);',
'rdOn=(rdOn+wc*halo)*uNight*step(0.001,uLitF);',
'totalEmissiveRadiance += mix(wc*on,rdOn,uRdNYRGB) * uLitK + a0'
].join('\n');
function rdNYRGBShader(fs){
 if(fs.split(RD_NY_RGB_MARK).length!==2)throw Error('v78 NY shader anchor missing or duplicated');
 return 'uniform float uRdNYRGB;\n'+fs.replace(RD_NY_RGB_MARK,RD_NY_RGB_NEW);
}
function rdNYRGBInstall(materials){
 const list=[...new Set(materials)];
 if(!list.length||list.some(m=>!m.name.startsWith('nyC_')))throw Error('NY city materials only');
 const u={value:0},saved=[];
 for(const m of list){
  const hook=m.onBeforeCompile,key=m.customProgramCacheKey;
  saved.push({m,hook,key});
  m.onBeforeCompile=function(sh,...a){hook.call(this,sh,...a);sh.uniforms.uRdNYRGB=u;sh.fragmentShader=rdNYRGBShader(sh.fragmentShader);};
  m.customProgramCacheKey=function(){return key.call(this)+'|rdNYRGB-v1';};m.needsUpdate=true;
 }
 function set(on){u.value=on?1:0;}
 function dispose(){for(const {m,hook,key} of saved){m.onBeforeCompile=hook;m.customProgramCacheKey=key;m.needsUpdate=true;}}
 return {set,dispose,u,materialCount:list.length};
}
function rdNYRGBRegisterPerf(f,features,available){
 const feature={id:'nyRGB',label:'NY RGB filter off',available,off(){const was=f.u.value;f.set(false);return ()=>{f.u.value=was;};},on(){f.set(true);}};
 features.push(feature);return ()=>{const i=features.indexOf(feature);if(i>=0)features.splice(i,1);};
}
if(typeof module!=='undefined')module.exports={rdNYRGBShader,rdNYRGBInstall,rdNYRGBRegisterPerf};
