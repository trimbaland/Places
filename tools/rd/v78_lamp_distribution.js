/* v78 Exeter bedside lamp pilot. Two existing lights only; desk, ceiling,
 * pools, ambient, specular/BRDF, grade and turn-down retained. No new light
 * count, texture, geometry or pass. Install before warmup, remove outside XR.
 */
function rdLampSmooth(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);}
function rdLampOld(d,range,decay=2){return range>0&&decay>0?Math.max(0,1-d/range)**decay:1;}
function rdLampNew(d,vertical,range){
 const t=range>0?Math.max(0,1-(d/range)**4)**2:1;
 // Approximate open tapered fabric shade: transmission through sides,
 // stronger escape near its two open ends. Not measured IES data.
 const shape=.32+.68*rdLampSmooth((Math.abs(vertical)-.42)/.36);
 return t*shape/Math.max(d*d,.18*.18);
}
function rdLampFit(samples,lights){
 return lights.map(l=>{
  const seats=samples.map(a=>{
   let old=0,newer=0;for(const s of a.points){
    const v=l.position.map((p,i)=>p-s.p[i]),d=Math.hypot(...v);if(d<.001)continue;
    const cos=Math.max(0,s.n.reduce((n,x,i)=>n+x*v[i]/d,0));
    const weight=cos*(s.weight??1);
    old+=weight*rdLampOld(d,l.range,l.decay);newer+=weight*rdLampNew(d,v[1]/d,l.range);
   }
   return {seat:a.seat,old:old/Math.max(1,a.points.length),newer:newer/Math.max(1,a.points.length),samples:a.points.length};
  });
  // Equal weight to each view's mean incoming diffuse flux. Minimize sum of
  // squared relative errors for views where the old lamp is actually visible.
  const good=seats.filter(s=>s.old>.0001&&s.newer>.00001);
  if(!good.length)throw Error('no usable calibration samples');
  let num=0,den=0;for(const s of good){const q=s.newer/s.old;num+=q;den+=q*q;}
  const scale=Math.max(.01,Math.min(2,num/den));
  return {key:l.key,position:l.position,range:l.range,decay:l.decay,scale,seats:seats.map(s=>({...s,ratio:s.old>.0001?scale*s.newer/s.old:null}))};
 });
}
function rdLampCollect(seat){
 const T=THREE,ray=new T.Raycaster(),points=[],nm=new T.Matrix3(),targets=[];
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 scene.traverse(o=>{if(o.isMesh&&o.visible&&o.name.startsWith('static:')&&o.material?.isMeshStandardMaterial&&!o.material.transparent&&!o.material.alphaTest&&o.material.metalness<.5&&!/Shade|Bulb|Mirror|Diff|Led/.test(o.material.name))targets.push(o);});
 for(let y=0;y<9;y++)for(let x=0;x<13;x++){
  ray.setFromCamera(new T.Vector2((x+.5)/13*1.8-.9,(y+.5)/9*1.8-.9),camera);
  const h=ray.intersectObjects(targets,false).find(h=>h.face&&h.distance<12);
  if(!h)continue;const n=h.face.normal.clone().applyMatrix3(nm.getNormalMatrix(h.object.matrixWorld)).normalize();
  if(n.dot(ray.ray.direction)>0)n.negate();
  points.push({p:h.point.toArray(),n:n.toArray(),weight:1});
 }
 return {seat,points};
}
// r128 cube_uv_reflection_fragment defines m0 and m1 as negative literals.
const RD_LAMP_PARS=[
'uniform float rdLampK;',
'uniform vec3 rdLampP0,rdLampP1;',
'uniform vec2 rdLampScale;',
'float rdLampFactor(float d,float v,float cutoff,float scale){',
' float t=cutoff>0.0?pow(max(0.0,1.0-pow(d/cutoff,4.0)),2.0):1.0;',
' float shape=0.32+0.68*smoothstep(0.42,0.78,abs(v));',
' return scale*t*shape/max(d*d,0.0324);',
'}',
'void rdLampApply(PointLight p, GeometricContext g, inout IncidentLight l){',
' vec3 a=(viewMatrix*vec4(rdLampP0,1.0)).xyz,b=(viewMatrix*vec4(rdLampP1,1.0)).xyz;',
' float rdMatchLeft=1.0-step(0.001,length(p.position-a)),rdMatchRight=1.0-step(0.001,length(p.position-b));',
' float k=rdLampK*max(rdMatchLeft,rdMatchRight);',
' if(k>0.0){',
'  float d=length(p.position-g.position);',
'  vec3 upV=mat3(viewMatrix)*vec3(0.0,1.0,0.0);',
'  float factor=rdLampFactor(d,dot(l.direction,upV),p.distance,dot(vec2(rdMatchLeft,rdMatchRight),rdLampScale));',
'  l.color=mix(l.color,p.color*factor,k); l.visible=any(notEqual(l.color,vec3(0.0)));',
' }',
'}'].join('\n');
function rdLampShader(fs,chunk,shade){
 const anchor='getPointDirectLightIrradiance( pointLight, geometry, directLight );';
 if(chunk.split(anchor).length!==2||fs.split('#include <lights_fragment_begin>').length!==2||fs.split('#include <lights_pars_begin>').length!==2)throw Error('r128 light anchors');
 // PointLight and GeometricContext declared by earlier chunks, viewMatrix in prefix.
 fs=fs.replace('#include <lights_pars_begin>','#include <lights_pars_begin>\n#if NUM_POINT_LIGHTS > 0\n'+RD_LAMP_PARS+'\n#else\nuniform float rdLampK; uniform vec3 rdLampP0,rdLampP1;\n#endif');
 fs=fs.replace('#include <lights_fragment_begin>',chunk.replace(anchor,anchor+'\n rdLampApply(pointLight,geometry,directLight);'));
 if(shade){
  if(!fs.includes('varying vec3 vWPos')||fs.split('#include <emissivemap_fragment>').length!==2)throw Error('shade patch anchors');
  fs=fs.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{ vec3 p=distance(vWPos,rdLampP0)<distance(vWPos,rdLampP1)?rdLampP0:rdLampP1; float close=1.0-smoothstep(0.15,0.24,length(vWPos-p)); float t=clamp((vWPos.y-p.y+0.05)/0.17,0.0,1.0); totalEmissiveRadiance*=mix(1.0,0.86+0.28*t,rdLampK*close); }');
 }
 return fs;
}
function rdLampInstall(fit){
 if(LOC.id!=='exeter'||renderer.xr.isPresenting||renderer.physicallyCorrectLights)throw Error('Exeter legacy-light load only');
 if(fit.length!==2||fit[0].key!=='roLampL'||fit[1].key!=='roLampR')throw Error('lamp identity');
 const T=THREE,u={rdLampK:{value:0},rdLampP0:{value:new T.Vector3(...fit[0].position)},rdLampP1:{value:new T.Vector3(...fit[1].position)},rdLampScale:{value:new T.Vector2(fit[0].scale,fit[1].scale)}};
 const mats=new Set();scene.traverse(o=>{for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m?.isMeshStandardMaterial)mats.add(m);});
 const saved=[];for(const m of mats){
  const hook=m.onBeforeCompile,key=m.customProgramCacheKey,base=key.call(m);
  // Only patch ordinary patchStd materials. Nonstandard custom material hooks
  // with no lighting chunks will fail loudly in browser QA rather than silently.
  const shade=m.name==='roShade';
  saved.push({m,hook,key});m.onBeforeCompile=function(sh,...args){hook.call(this,sh,...args);Object.assign(sh.uniforms,u);sh.fragmentShader=rdLampShader(sh.fragmentShader,T.ShaderChunk.lights_fragment_begin,shade);};
  m.customProgramCacheKey=()=>base+'|rdLamp-v2'+(shade?'S':'');m.needsUpdate=true;
 }
 const set=k=>{u.rdLampK.value=Math.max(0,Math.min(1,k));};
 function register(features,available){const f={id:'rdExeterLamp',label:'Exeter lamp distribution off',available,off(){const k=u.rdLampK.value;set(0);return ()=>set(k);},on(){set(1);}};features.push(f);return ()=>{const i=features.indexOf(f);if(i>=0)features.splice(i,1);};}
 return {set,u,register,materialCount:saved.length,dispose(){for(const {m,hook,key} of saved){m.onBeforeCompile=hook;m.customProgramCacheKey=key;m.needsUpdate=true;}}};
}
if(typeof module!=='undefined')module.exports={rdLampOld,rdLampNew,rdLampFit,rdLampShader};
