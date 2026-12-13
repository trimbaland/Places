/* v78 aerial perspective candidate, Capri/Zermatt distant terrain only.
 * Reuse actual physical sky LUT + exact authored artSky transform.
 * Linear radiance mix before grade/encoding; legacy path bit-exact when off.
 * Existing artistic extinction density preserved, stable height integration.
 */
const RD_HAZE_NAMES=['uPhys','tPhysSky','uCloudDark','uArtK','uArtA','uArtB','uArtC','uArtD','uArtLb','uArtGc','uArtEx','uArtBw','uArtZr','uArtUp','uArtTi','uArtKn'];
function rdHazeColumn(a,b,k){
 a=Math.max(0,a);b=Math.max(0,b);const x=k*(b-a);
 return Math.abs(x)<1e-4?Math.exp(-k*(a+b)*.5):(Math.exp(-k*a)-Math.exp(-k*b))/x;
}
function rdHazeMix(c,sky,d,a,b,k,density){
 const t=Math.exp(-Math.max(0,d*density*rdHazeColumn(a,b,k)));
 return c.map((v,i)=>v*t+sky[i]*(1-t));
}
function rdHazeShader(fs,sky,old){
 const start=sky.indexOf('vec3 artSky('),end=sky.indexOf('vec3 skyBase(',start);
 if(start<0||end<=start||fs.split(old).length!==2||fs.split('#include <tonemapping_fragment>').length!==2)throw Error('exact v78 haze anchors missing');
 let art=sky.slice(start,end).replace(/\bartSky\b/g,'rdHArt');
 for(const name of RD_HAZE_NAMES)art=art.replace(new RegExp('\\b'+name+'\\b','g'),'rdH_'+name);
 const pars=[
 'uniform float rdHazeK,rdH_uPhys,rdH_uCloudDark;',
 'uniform sampler2D rdH_tPhysSky;',
 'uniform float rdH_uArtK,rdH_uArtLb,rdH_uArtGc,rdH_uArtEx,rdH_uArtBw,rdH_uArtZr,rdH_uArtUp,rdH_uArtTi,rdH_uArtKn;',
 'uniform vec3 rdH_uArtA,rdH_uArtB,rdH_uArtC,rdH_uArtD;',
 art,
 'vec3 rdHSky(vec3 v){',
 ' vec2 puv=vec2(atan(v.x,-v.z)*0.1591549+0.5,0.5+0.5*sign(v.y)*sqrt(abs(asin(clamp(v.y,-1.0,1.0)))*0.6366198));',
 ' vec3 pc=rdHArt(v,texture2D(rdH_tPhysSky,puv).rgb*rdH_uPhys);',
 ' float pg=dot(pc,vec3(0.3,0.5,0.2)); return mix(pc,vec3(pg)*vec3(0.92,0.96,1.0)*0.8,rdH_uCloudDark*0.65);',
 '}',
 'bool rdHEnabled(){return rdHazeK>0.5 && rdH_uPhys>0.5;}',
 'vec3 rdHLinear(vec3 c,vec3 p){',
 ' vec3 delta=p-cameraPosition; float d=length(delta); vec3 v=delta/max(d,1e-3);',
 ' float a=max(cameraPosition.y-uHazeY0,0.0),b=max(p.y-uHazeY0,0.0),x=uHazeK*(b-a);',
 ' float hf=abs(x)<0.001?exp(-uHazeK*(a+b)*0.5):(exp(-uHazeK*a)-exp(-uHazeK*b))/x;',
 ' if(uHazeInt<0.5)hf=exp(-uHazeK*b);',
 ' float T=exp(-max(0.0,d*uHazeDen*uHazeMul*hf));',
 // Lower rays use horizon airlight, not the artificial below-horizon sky ground tint.
 ' vec3 h=normalize(vec3(v.x,max(v.y,0.0),v.z)+vec3(1e-6));',
 ' return mix(rdHSky(h),c,T);',
 '}'].join('\n');
 // Add functions after patchStd declares uSunDir and haze uniforms.
 const marker='uniform float uHazeY0;';
 if(fs.split(marker).length!==2)throw Error('haze uniform declaration missing');
 const next=fs.indexOf('\n',fs.indexOf(marker));
 if(next<0)throw Error('haze declaration newline');
 fs=fs.slice(0,next+1)+pars+'\n'+fs.slice(next+1);
 fs=fs.replace(old,'if(!rdHEnabled()) '+old);
 return fs.replace('#include <tonemapping_fragment>','if(rdHEnabled()) gl_FragColor.rgb=rdHLinear(gl_FragColor.rgb,vWPos);\n#include <tonemapping_fragment>');
}
function rdHazeInstall(){
 if(!['capri','zermatt'].includes(LOC.id)||renderer.xr.isPresenting||!renderer.capabilities.isWebGL2)throw Error('pilot load only');
 const targets=LOC.id==='capri'?[CP.land,CP.stacks,CP.far,CP.west]:ZM.land;
 const mats=[...new Set(targets.filter(Boolean).map(o=>o.material))];
 if(!mats.length||mats.some(m=>!m.isMeshStandardMaterial))throw Error('terrain materials missing');
 const u={rdHazeK:{value:0}};
 for(const n of RD_HAZE_NAMES){if(!SHU[n])throw Error('sky uniform missing '+n);u['rdH_'+n]=SHU[n];}
 const saved=[];
 for(const m of mats){const hook=m.onBeforeCompile,key=m.customProgramCacheKey,base=key.call(m);saved.push({m,hook,key});
  m.onBeforeCompile=function(sh,...args){hook.call(this,sh,...args);Object.assign(sh.uniforms,u);sh.fragmentShader=rdHazeShader(sh.fragmentShader,GLSL_SKY,PATCH_HAZE);};
  m.customProgramCacheKey=()=>base+'|rdHaze-v1';m.needsUpdate=true;
 }
 const set=on=>{u.rdHazeK.value=on?1:0;};
 function register(features,available){const f={id:'rdLinearHaze',label:'Sky-matched haze off',available,off(){const was=u.rdHazeK.value;set(false);return ()=>set(was);},on(){set(true);}};features.push(f);return ()=>{const i=features.indexOf(f);if(i>=0)features.splice(i,1);};}
 return {set,register,u,materials:mats.map(m=>m.name),dispose(){for(const {m,hook,key} of saved){m.onBeforeCompile=hook;m.customProgramCacheKey=key;m.needsUpdate=true;}}};
}
if(typeof module!=='undefined')module.exports={rdHazeColumn,rdHazeMix,rdHazeShader};
