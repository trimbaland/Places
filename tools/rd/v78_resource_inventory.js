/* Read-only texture/geometry inventory, for diagnosis at load or QA, not per frame.
 * Estimate referenced allocations; no claims about GPU residency, driver padding,
 * hidden framebuffers, PMREM internals or unreferenced caches.
 */
function rdV78TextureBytes(T,t){
 const unknown=reason=>({bytes:null,reason});
 const image=t.image, explicit=t.mipmaps||[];
 if(t.isCompressedTexture){
  const m=explicit.length?explicit:image?.mipmaps;
  if(m?.length&&m.every(x=>x.data?.byteLength!==undefined))return {bytes:m.reduce((n,x)=>n+x.data.byteLength,0),reason:'compressed mip payload'};
  return unknown('compressed texture without CPU mip data');
 }
 const channels=new Map([[T.AlphaFormat,1],[T.LuminanceFormat,1],[T.LuminanceAlphaFormat,2],[T.RGBFormat,3],[T.RGBAFormat,4],[T.RedFormat,1],[T.RGFormat,2],[T.RedIntegerFormat,1],[T.RGIntegerFormat,2],[T.RGBAIntegerFormat,4]]);
 const packed=new Map([[T.UnsignedShort4444Type,2],[T.UnsignedShort5551Type,2],[T.UnsignedShort565Type,2],[T.UnsignedInt248Type,4]]);
 const type=new Map([[T.UnsignedByteType,1],[T.ByteType,1],[T.ShortType,2],[T.UnsignedShortType,2],[T.HalfFloatType,2],[T.IntType,4],[T.UnsignedIntType,4],[T.FloatType,4]]);
 const bpp=packed.get(t.type)||(channels.get(t.format)||0)*(type.get(t.type)||0);
 if(!bpp)return unknown('unsupported pixel format/type');
 // RGB8 may expand to RGBA8 on actual GPU. Report storage-model estimate only.
 const dim=x=>[x?.videoWidth||x?.naturalWidth||x?.width,x?.videoHeight||x?.naturalHeight||x?.height,x?.depth||1];
 const sum=(a,mip,depthMips)=>{let [w,h,d]=dim(a);if(!Number.isFinite(w)||!Number.isFinite(h)||!Number.isFinite(d)||w<1||h<1||d<1)return null;let n=w*h*d;
  if(mip)while(w>1||h>1||(depthMips&&d>1)){w=Math.max(1,w>>1);h=Math.max(1,h>>1);if(depthMips)d=Math.max(1,d>>1);n+=w*h*d;}return n*bpp;};
 const mip=t.generateMipmaps&&[T.NearestMipmapNearestFilter,T.NearestMipmapLinearFilter,T.LinearMipmapNearestFilter,T.LinearMipmapLinearFilter].includes(t.minFilter);
 if(t.isCubeTexture){if(!Array.isArray(image)||image.length!==6)return unknown('incomplete cube');const a=image.map(x=>sum(x,mip,false));return a.some(x=>x===null)?unknown('cube dimensions unavailable'):{bytes:a.reduce((a,b)=>a+b,0),reason:'cube faces; explicit cube mips not included'};}
 if(explicit.length){const a=explicit.map(x=>sum(x,false,false));if(a.some(x=>x===null))return unknown('explicit mip dimensions unavailable');return {bytes:a.reduce((a,b)=>a+b,0),reason:'explicit mip levels (includes level zero in r128)'};}
 const bytes=sum(image,mip,!!t.isDataTexture3D);
 return bytes===null?unknown('dimensions unavailable'):{bytes,reason:'format × dimensions × mip levels'};
}
function rdV78Inventory(T,scene,renderer,extra=[]){
 const textures=new Map(),geometry=new Map(),rows=[],seen=new Set();
 const tex=(t,source)=>{if(!t?.isTexture)return;let a=textures.get(t.uuid);if(!a){a={name:t.name||t.uuid,format:t.format,type:t.type,...rdV78TextureBytes(T,t),refs:new Set()};textures.set(t.uuid,a);}a.refs.add(source);};
 function mat(m){if(!m||seen.has(m.uuid))return;seen.add(m.uuid);const n=m.name||m.type;
  for(const [k,v] of Object.entries(m)){if(v?.isTexture)tex(v,n+'.'+k);}
  for(const [k,u] of Object.entries(m.uniforms||{})){if(u?.value?.isTexture)tex(u.value,n+'.'+k);}
 }
 function geo(g){if(!g||geometry.has(g.uuid))return;let bytes=0;const arrays=new Set();for(const a of [...Object.values(g.attributes),g.index].filter(Boolean)){const data=a.isInterleavedBufferAttribute?a.data.array:a.array;if(data&&!arrays.has(data.buffer)){arrays.add(data.buffer);bytes+=data.buffer.byteLength;}}geometry.set(g.uuid,bytes);}
 scene.traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isLine)return;const g=o.geometry;if(!g)return;geo(g);const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(mat);
  const count=o.isInstancedMesh?o.count:1,n=g.index?.count??g.attributes.position?.count??0;
  rows.push({name:o.name||materials[0]?.name||o.type,visible:o.visible,triangles:o.isMesh?n/3*count:0,instances:count,instanceBytes:(o.instanceMatrix?.array?.byteLength||0)+(o.instanceColor?.array?.byteLength||0)});
 });
 tex(scene.environment,'scene.environment');tex(scene.background,'scene.background');
 for(const [n,t] of extra)tex(t,n);
 const list=[...textures.values()].map(x=>({...x,refs:[...x.refs]})).sort((a,b)=>(b.bytes||0)-(a.bytes||0));
 return {textureObjectCount:renderer?.info?.memory?.textures??null,referencedTextureCount:list.length,knownTextureBytes:list.reduce((n,x)=>n+(x.bytes||0),0),unknownTextureCount:list.filter(x=>x.bytes===null).length,textures:list,uniqueGeometryBytes:[...geometry.values()].reduce((a,b)=>a+b,0),instanceBytes:rows.reduce((n,x)=>n+x.instanceBytes,0),largestMeshes:rows.sort((a,b)=>b.triangles-a.triangles).slice(0,40),warning:'Referenced estimates only; not actual GPU memory or submitted triangle counts. Includes invisible objects; omits unreferenced allocations/driver padding.'};
}
if(typeof module!=='undefined')module.exports={rdV78TextureBytes,rdV78Inventory};
