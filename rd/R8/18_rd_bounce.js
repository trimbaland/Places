/* R8 candidate. Bake direct-diffuse-only proxy radiance, not sky or emitters.
   L1 irradiance/pi in linear RGB. WebGL2 only; WebGL1 unchanged. */
const RD_BOUNCE_FACES=[[[1,0,0],[0,-1,0]],[[-1,0,0],[0,-1,0]],[[0,1,0],[0,0,1]],[[0,-1,0],[0,0,-1]],[[0,0,1],[0,-1,0]],[[0,0,-1],[0,-1,0]]];
function rdBounceProject(faces,n){
 const c=new Float64Array(12);let total=0;
 const area=(x,y)=>Math.atan2(x*y,Math.sqrt(x*x+y*y+1));
 for(let f=0;f<6;f++){
  const [d,u]=RD_BOUNCE_FACES[f],r=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
  const pix=faces[f];if(pix.length!==n*n*4)throw Error('cube face size');
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const x0=2*x/n-1,x1=2*(x+1)/n-1,y0=2*y/n-1,y1=2*(y+1)/n-1;
   const w=area(x1,y1)-area(x0,y1)-area(x1,y0)+area(x0,y0),s=(x0+x1)/2,t=(y0+y1)/2;
   const v=d.map((a,i)=>a+r[i]*s+u[i]*t),len=Math.hypot(...v),k=[1,...v.map(a=>2*a/len)],idx=4*(y*n+x);
   for(let j=0;j<4;j++)for(let a=0;a<3;a++)c[3*j+a]+=pix[idx+a]*w*k[j];
   total+=w;
  }
 }
 return Float32Array.from(c,x=>x/total);
}
function rdBouncePack(states,dims){
 const [nx,ny,nz]=dims;if(dims.length!==3||dims.some(n=>!Number.isInteger(n)||n<2||n>8)||states.length!==2||states.some(a=>a.length!==nx*ny*nz*12))throw Error('probe grid shape');
 let scale=0;for(const a of states)for(const v of a){if(!Number.isFinite(v))throw Error('nonfinite coefficient');scale=Math.max(scale,Math.abs(v));}
 scale=Math.max(scale,1e-6);const W=nx*8,bytes=new Uint8Array(W*ny*nz*4);
 for(let st=0;st<2;st++)for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)for(let k=0;k<4;k++){
  const i=12*((z*ny+y)*nx+x)+k*3,j=4*((z*ny+y)*W+(st*4+k)*nx+x);
  for(let c=0;c<3;c++)bytes[j+c]=Math.round(128+127*states[st][i+c]/scale);bytes[j+3]=255;
 }
 return {bytes,scale,dims:[nx,ny,nz]};
}
function rdBounceEval(c,n){return [0,1,2].map(i=>Math.max(0,c[i]+c[3+i]*n[0]+c[6+i]*n[1]+c[9+i]*n[2]));}
function rdBounceSample(pack,g,n,blend){
 const [nx,ny,nz]=pack.dims,ds=pack.dims,W=nx*8,coords=g.map((v,i)=>Math.max(0,Math.min(1,v))*(ds[i]-1)),base=coords.map(Math.floor),frac=coords.map((v,i)=>v-base[i]),c=new Float32Array(12);
 for(let st=0;st<2;st++)for(let z=0;z<2;z++)for(let y=0;y<2;y++)for(let x=0;x<2;x++){
  const v=[x,y,z],p=v.map((a,i)=>Math.min(ds[i]-1,base[i]+a)),w=(st?blend:1-blend)*v.reduce((a,b,i)=>a*(b?frac[i]:1-frac[i]),1);
  for(let k=0;k<4;k++){const j=4*((p[2]*ny+p[1])*W+(st*4+k)*nx+p[0]);for(let a=0;a<3;a++)c[3*k+a]+=(pack.bytes[j+a]-128)*pack.scale/127*w;}
 }
 return rdBounceEval(c,n);
}
const RD_BOUNCE_GLSL=[
'uniform highp sampler3D rdBVolume;',
'uniform vec3 rdBMin,rdBMax,rdBDims;',
'uniform float rdBScale,rdBBlend,rdBStrength;',
'vec3 rdBCoeff(vec3 g,float slab){',
' vec3 q=(g*(rdBDims-1.0)+0.5)/rdBDims; q.x=(q.x+slab)/8.0;',
' return (texture(rdBVolume,q).rgb*255.0-128.0)*(rdBScale/127.0);',
'}',
'vec3 rdBLight(vec3 p,vec3 n){',
' vec3 g=clamp((p-rdBMin)/(rdBMax-rdBMin),0.0,1.0);',
' vec3 a=rdBCoeff(g,0.0)+rdBCoeff(g,1.0)*n.x+rdBCoeff(g,2.0)*n.y+rdBCoeff(g,3.0)*n.z;',
' vec3 b=rdBCoeff(g,4.0)+rdBCoeff(g,5.0)*n.x+rdBCoeff(g,6.0)*n.y+rdBCoeff(g,7.0)*n.z;',
' return max(mix(a,b,rdBBlend),vec3(0.0));',
'}'].join('\n');
function rdBounceGrid(pack,min,max){
 if(min.length!==3||max.length!==3||min.some((v,i)=>!Number.isFinite(v)||!Number.isFinite(max[i])||max[i]<=v))throw Error('invalid bounds');
 const [nx,ny,nz]=pack.dims,texture=new THREE.DataTexture3D(pack.bytes,nx*8,ny,nz);
 texture.format=THREE.RGBAFormat;texture.type=THREE.UnsignedByteType;texture.minFilter=texture.magFilter=THREE.LinearFilter;
 texture.wrapS=texture.wrapT=texture.wrapR=THREE.ClampToEdgeWrapping;texture.generateMipmaps=false;texture.unpackAlignment=1;texture.needsUpdate=true;
 const uniforms={rdBVolume:{value:texture},rdBMin:{value:new THREE.Vector3(...min)},rdBMax:{value:new THREE.Vector3(...max)},rdBDims:{value:new THREE.Vector3(...pack.dims)},rdBScale:{value:pack.scale},rdBBlend:{value:0},rdBStrength:{value:0}};
 return {uniforms,dispose(){texture.dispose();},set(blend,strength=1){uniforms.rdBBlend.value=Math.max(0,Math.min(1,blend));uniforms.rdBStrength.value=Math.max(0,Math.min(1,strength));}};
}
function rdBounceAttach(mat,grid,opt={}){
 // After patchStd, new dedicated receiver only. Call at load, precompile.
 if(!renderer.capabilities.isWebGL2)return false;
 if(!opt.key)throw Error('unique bounce material key required');
 const before=mat.onBeforeCompile,baseKey=mat.customProgramCacheKey(),u=grid.uniforms;
 mat.onBeforeCompile=function(sh,...args){
  before.call(this,sh,...args);
  if(!sh.fragmentShader.includes('varying vec3 vWPos')||!sh.fragmentShader.includes('#include <aomap_fragment>'))throw Error('R8 requires patchStd standard material');
  Object.assign(sh.uniforms,u);sh.fragmentShader=RD_BOUNCE_GLSL+'\n'+sh.fragmentShader;
  // Before existing AO, after indirect specular. No specular change.
  sh.fragmentShader=sh.fragmentShader.replace('#include <aomap_fragment>',
    '{ vec3 rdN=inverseTransformDirection(geometry.normal,viewMatrix); reflectedLight.indirectDiffuse+=material.diffuseColor*rdBLight(vWPos,rdN)*rdBStrength; }\n#include <aomap_fragment>');
 };
 mat.customProgramCacheKey=()=>baseKey+'|rdB1:'+opt.key;mat.needsUpdate=true;return true;
}
async function rdBounceBake(r,proxy,opts){
 if(!r.capabilities.isWebGL2||!r.getContext().getExtension('EXT_color_buffer_float'))throw Error('R8 float capture unavailable');
 if(r.xr?.isPresenting)throw Error('R8 bake only before immersive session');
 const {dims,min,max,setState}=opts,n=opts.size||16;if(dims.length!==3||dims.some(v=>!Number.isInteger(v)||v<2||v>8)||min.some((v,i)=>max[i]<=v)||!Number.isInteger(n)||n<4||n>64)throw Error('bad bake options');
 const [nx,ny,nz]=dims,states=[],target=new THREE.WebGLRenderTarget(n,n,{type:THREE.FloatType,format:THREE.RGBAFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true,stencilBuffer:false});
 target.texture.encoding=THREE.LinearEncoding;
 const cam=new THREE.PerspectiveCamera(90,1,.035,opts.far||50),save={target:r.getRenderTarget(),face:r.getActiveCubeFace(),mip:r.getActiveMipmapLevel(),tone:r.toneMapping,exposure:r.toneMappingExposure,encoding:r.outputEncoding,xr:r.xr.enabled,auto:r.autoClear,viewport:r.getViewport(new THREE.Vector4()),scissor:r.getScissor(new THREE.Vector4()),scissorTest:r.getScissorTest(),shadowAuto:r.shadowMap.autoUpdate,shadowNeeds:r.shadowMap.needsUpdate};
 const start=performance.now();let captures=0,peak=0;
 try{
  r.xr.enabled=false;r.toneMapping=THREE.NoToneMapping;r.toneMappingExposure=1;r.outputEncoding=THREE.LinearEncoding;r.autoClear=true;r.setScissorTest(false);
  for(let st=0;st<2;st++){
   await setState(st);const a=new Float32Array(nx*ny*nz*12);states.push(a);
   for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
    const p=[x,y,z].map((v,i)=>min[i]+(max[i]-min[i])*v/(dims[i]-1));cam.position.set(...p);const faces=[];
    for(const [d,u] of RD_BOUNCE_FACES){
     cam.up.set(...u);cam.lookAt(cam.position.clone().add(new THREE.Vector3(...d)));cam.updateMatrixWorld(true);
     r.setRenderTarget(target);r.render(proxy,cam);const data=new Float32Array(n*n*4);
     // Reject failed readback (Three may log rather than throw).
     data.fill(NaN);r.readRenderTargetPixels(target,0,0,n,n,data);
     // Places' materials dither (stdMat dithering: ±0.5/255), so a dark float capture holds tiny negatives: clamp them, reject only NaN/Inf or real negatives.
     for(let i=0;i<data.length;i+=4)for(let j=0;j<3;j++){const v=data[i+j];if(!Number.isFinite(v)||v<-0.01)throw Error('invalid float capture');if(v<0)data[i+j]=0;peak=Math.max(peak,data[i+j]);}
     faces.push(data);captures++;
    }
    a.set(rdBounceProject(faces,n),12*((z*ny+y)*nx+x));
    if(opts.yield)await opts.yield(); // no concurrent rendering
   }
  }
 }finally{
  r.setRenderTarget(save.target,save.face,save.mip);r.setViewport(save.viewport);r.setScissor(save.scissor);r.setScissorTest(save.scissorTest);
  r.toneMapping=save.tone;r.toneMappingExposure=save.exposure;r.outputEncoding=save.encoding;r.xr.enabled=save.xr;r.autoClear=save.auto;r.shadowMap.autoUpdate=save.shadowAuto;r.shadowMap.needsUpdate=save.shadowNeeds;target.dispose();
 }
 return {pack:rdBouncePack(states,dims),states,captures,peak,bakeMs:performance.now()-start};
}
if(typeof module!=='undefined')module.exports={RD_BOUNCE_FACES,rdBounceProject,rdBouncePack,rdBounceEval,rdBounceSample,RD_BOUNCE_GLSL,rdBounceBake,rdBounceAttach,rdBounceGrid};
