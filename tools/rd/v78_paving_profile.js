/* Santorini paving only: filled bright lime-mortar segmentation, periodic
 * distance to joint, rounded stone profile, matching normal and height.
 * No change to albedo, roughness, material scale or POM sampling count.
 */
function rdPaveProfile(L,W,H){
 if(L.length!==W*H||W<16||H<16)throw Error('tile dimensions');
 const N=W*H,idx=(x,y)=>((y+H)%H)*W+(x+W)%W,mask=new Uint8Array(N),seen=new Uint8Array(N),q=new Int32Array(N);
 const smooth=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
 // Hysteresis: filled areas connected to bright mortar, not gradients or edges.
 const blur=new Float32Array(N);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)s+=L[idx(x+i,y+j)];blur[y*W+x]=s/9;}
 const minArea=Math.max(8,Math.round(N*80/262144));
 for(let i=0;i<N;i++){
  if(seen[i]||blur[i]<.785)continue;
  let head=0,tail=1,strong=0;q[0]=i;seen[i]=1;
  while(head<tail){const j=q[head++],x=j%W,y=(j/W)|0;if(blur[j]>=.84)strong++;
   for(const k of [idx(x-1,y),idx(x+1,y),idx(x,y-1),idx(x,y+1)])if(!seen[k]&&blur[k]>=.785){seen[k]=1;q[tail++]=k;}
  }
  if(strong>=Math.max(2,tail*.04)&&tail>=minArea)for(let j=0;j<tail;j++)mask[q[j]]=1;
 }
 // Fill very small holes inside mortar; leave large stone islands intact.
 seen.fill(0);
 for(let i=0;i<N;i++)if(!mask[i]&&!seen[i]){
  let head=0,tail=1;q[0]=i;seen[i]=1;
  while(head<tail){const j=q[head++],x=j%W,y=(j/W)|0;for(const k of [idx(x-1,y),idx(x+1,y),idx(x,y-1),idx(x,y+1)])if(!seen[k]&&!mask[k]){seen[k]=1;q[tail++]=k;}}
  if(tail<=Math.max(3,minArea/3))for(let j=0;j<tail;j++)mask[q[j]]=1;
 }
 const scale=Math.min(W,H)/512,cap=26*scale,dist=new Float32Array(N);
 for(let i=0;i<N;i++)dist[i]=mask[i]?0:cap;
 // Periodic 8-neighbour chamfer. Two sweeps per pass, three passes ensure
 // short capped distances propagate over the wrap. Not an exact Euclidean EDT.
 for(let pass=0;pass<3;pass++){
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const j=y*W+x;dist[j]=Math.min(dist[j],dist[idx(x-1,y)]+1,dist[idx(x,y-1)]+1,dist[idx(x-1,y-1)]+Math.SQRT2,dist[idx(x+1,y-1)]+Math.SQRT2);}
  for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const j=y*W+x;dist[j]=Math.min(dist[j],dist[idx(x+1,y)]+1,dist[idx(x,y+1)]+1,dist[idx(x+1,y+1)]+Math.SQRT2,dist[idx(x-1,y+1)]+Math.SQRT2);}
 }
 const height=new Float32Array(N);let count=0;
 for(let i=0;i<N;i++){
  count+=mask[i];const d=dist[i]/scale;
  height[i]=.08+.62*smooth(0,5,d)+.24*smooth(4,24,d);
 }
 return {height,mask,dist,mortarFraction:count/N};
}
async function rdPaveInstall(){
 if(LOC.id!=='santorini'||renderer.xr.isPresenting||!renderer.capabilities.isWebGL2)throw Error('Santorini load/QA only');
 const old=TEX.stPaveT,m=MATS.stPave,im=await phImg(ST_TEXP.paving);
 if(!im||!old?.height||!m?.normalMap)throw Error('paving assets missing');
 let profile;
 phTile('rdStPave',im,{k:1.5,rough:(i,L,h)=>clamp(.86-h*.2,.05,1),height:(L,w,h)=>{profile=rdPaveProfile(L,w,h);return profile.height;},hNormal:1,hKeep:.35});
 const next=TEX.rdStPave;
 if(profile.mortarFraction<.08||profile.mortarFraction>.55)throw Error('segmentation coverage '+profile.mortarFraction);
 // Discard duplicate unchanged color and roughness textures.
 next.map.dispose();next.rough.dispose();delete TEX.rdStPave;
 const hook=m.onBeforeCompile,key=m.customProgramCacheKey,base=key.call(m),normal=m.normalMap,bindings=new Set();
 let enabled=false;
 m.onBeforeCompile=function(sh,...a){hook.call(this,sh,...a);if(!sh.uniforms.tPomH)throw Error('POM missing');bindings.add(sh.uniforms.tPomH);sh.uniforms.tPomH.value=enabled?next.height:old.height;};
 m.customProgramCacheKey=()=>base+'|rdPave-v1';m.needsUpdate=true;
 function set(on){enabled=!!on;m.normalMap=enabled?next.normal:normal;for(const u of bindings)u.value=enabled?next.height:old.height;}
 function register(features,available){const f={id:'rdPaveProfile',label:'Rounded paving profile off',available,off(){const was=enabled;set(false);return ()=>set(was);},on(){set(true);}};features.push(f);return ()=>{const i=features.indexOf(f);if(i>=0)features.splice(i,1);};}
 const W=im.width,H=im.height,bytes=Array.from({length:Math.floor(Math.log2(Math.max(W,H)))+1},(_,i)=>Math.max(1,W>>i)*Math.max(1,H>>i)*8).reduce((a,b)=>a+b,0);
 const data=(a)=>{const b=new Uint8Array(W*H*4);for(let i=0;i<a.length;i++){const v=Math.round(a[i]*255);b.set([v,v,v,255],i*4);}return b;};
 function png(a){const c=document.createElement('canvas');c.width=W;c.height=H;const ctx=c.getContext('2d'),im=ctx.createImageData(W,H),b=data(a);for(let y=0;y<H;y++)im.data.set(b.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);ctx.putImageData(im,0,0);return c.toDataURL('image/png');}
 return {set,register,info:{W,H,mortarFraction:profile.mortarFraction,duplicateTextureBytes:bytes},images:()=>({mask:png(profile.mask),height:png(profile.height),original:png(Float32Array.from({length:W*H},(_,i)=>old.height.image.data[i*4]/255))}),dispose(){set(false);m.onBeforeCompile=hook;m.customProgramCacheKey=key;m.needsUpdate=true;next.normal.dispose();next.height.dispose();}};
}
if(typeof module!=='undefined')module.exports={rdPaveProfile};
