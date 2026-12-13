/* Scratch receiver. Install once outside XR; set() only touches uniforms.
   Preserve authored direct light and specular. AO only scales existing diffuse
   indirect; optional bounce REPLACES a fraction, never simply adds another fill.
   Original materials/geometry retained for exact baseline and teardown. */
function rdLMInstall(pack){
 if(LOC.id!=='exeter'||!renderer.capabilities.isWebGL2||renderer.xr.isPresenting)throw Error('Exeter WebGL2 load only');
 const T=THREE,decode=(s,Cls)=>{const x=atob(s),b=new Uint8Array(x.length);for(let i=0;i<x.length;i++)b[i]=x.charCodeAt(i);return new Cls(b.buffer);};
 const maps=pack.states.map(s=>{const b=decode(s,Uint8Array);if(b.length!==pack.width*pack.height*4)throw Error('map size');const t=new T.DataTexture(b,pack.width,pack.height,T.RGBAFormat,T.UnsignedByteType);t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.flipY=false;t.encoding=T.LinearEncoding;t.needsUpdate=true;return t;});
 const u={rdLmD:{value:maps[0]},rdLmN:{value:maps[1]},rdLmScale:{value:pack.scale},rdLmBlend:{value:0},rdLmAO:{value:0},rdLmBounce:{value:0}};
 const rows=[];let active=false,disposed=false,bytes=0;
 try{
  for(const q of pack.remap){
   const o=scene.getObjectByName(q.name);if(!o||!o.isMesh||o.geometry.attributes.position.count!==q.sourceCount)throw Error('geometry mismatch '+q.name);
   const g=o.geometry,m=o.material,vm=decode(q.vm,Uint32Array),ix=decode(q.indices,Uint32Array),uv=decode(q.uv,Float32Array);
   if(vm.length!==q.count||uv.length!==2*vm.length||ix.length!==(g.index?.count||g.attributes.position.count))throw Error('invalid remap '+q.name);
   const old=g.index?.array;for(let i=0;i<ix.length;i++)if(vm[ix[i]]!==(old?old[i]:i))throw Error('topology mismatch '+q.name);
   const ng=new T.BufferGeometry();for(const [k,a] of Object.entries(g.attributes)){
    if(a.isInterleavedBufferAttribute||a.count!==q.sourceCount)throw Error('unsupported attribute '+k);
    const b=new a.array.constructor(vm.length*a.itemSize);for(let i=0;i<vm.length;i++)for(let j=0;j<a.itemSize;j++)b[i*a.itemSize+j]=a.array[vm[i]*a.itemSize+j];
    ng.setAttribute(k,new T.BufferAttribute(b,a.itemSize,a.normalized));bytes+=b.byteLength;
   }
   ng.setAttribute('rdLmUV',new T.BufferAttribute(uv,2));ng.setIndex(new T.BufferAttribute(vm.length>65535?ix:Uint16Array.from(ix),1));bytes+=uv.byteLength+ng.index.array.byteLength;
   ng.boundingBox=g.boundingBox?.clone()||null;ng.boundingSphere=g.boundingSphere?.clone()||null;ng.setDrawRange(g.drawRange.start,g.drawRange.count);
   const nm=m.clone(),hook=m.onBeforeCompile,baseKey=m.customProgramCacheKey();
   nm.name=m.name+'-rdLM';
   nm.onBeforeCompile=function(sh,...a){
    hook.call(this,sh,...a);
    if(!sh.vertexShader.includes('#include <begin_vertex>')||!sh.fragmentShader.includes('#include <aomap_fragment>'))throw Error('lightmap hook anchors');
    Object.assign(sh.uniforms,u);
    sh.vertexShader='attribute vec2 rdLmUV; varying vec2 rdLmV;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrdLmV=rdLmUV;');
    sh.fragmentShader='varying vec2 rdLmV; uniform sampler2D rdLmD,rdLmN; uniform float rdLmScale,rdLmBlend,rdLmAO,rdLmBounce;\n'+sh.fragmentShader.replace('#include <aomap_fragment>',[
     '{ vec4 rdL=mix(texture2D(rdLmD,rdLmV),texture2D(rdLmN,rdLmV),rdLmBlend);',
     'vec3 rdOld=reflectedLight.indirectDiffuse;',
     'vec3 rdBaked=material.diffuseColor*rdL.rgb*rdLmScale;',
     'reflectedLight.indirectDiffuse=mix(rdOld,rdBaked,rdLmBounce)*mix(1.0,rdL.a,rdLmAO); }',
     '#include <aomap_fragment>'].join('\n'));
   };
   nm.customProgramCacheKey=()=>baseKey+'|rdLM-v1';nm.needsUpdate=true;rows.push({o,g,m,ng,nm});
  }
 }catch(e){for(const a of rows){a.ng.dispose();a.nm.dispose();}maps.forEach(t=>t.dispose());throw e;}
 function use(on){if(disposed)throw Error('disposed');active=!!on;for(const a of rows){a.o.geometry=active?a.ng:a.g;a.o.material=active?a.nm:a.m;}}
 function set(blend,ao,bounce){for(const [k,v] of [['rdLmBlend',blend],['rdLmAO',ao],['rdLmBounce',bounce]])u[k].value=Math.max(0,Math.min(1,v));}
 function dispose(){if(disposed)return;use(false);for(const a of rows){a.ng.dispose();a.nm.dispose();}maps.forEach(t=>t.dispose());disposed=true;}
 function register(features,available){const f={id:'rdExeterLightmap',label:'Exeter baked light off',available,off(){const a=u.rdLmAO.value,b=u.rdLmBounce.value;set(u.rdLmBlend.value,0,0);return ()=>set(u.rdLmBlend.value,a,b);},on(){set(u.rdLmBlend.value,.35,.25);}};features.push(f);return ()=>{const i=features.indexOf(f);if(i>=0)features.splice(i,1);};}
 return {use,set,dispose,register,u,stats:{receivers:rows.length,remappedBufferBytes:bytes,textureBytes:pack.width*pack.height*8}};
}
