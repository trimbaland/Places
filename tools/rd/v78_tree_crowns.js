/* R6 revision: species hulls with photographic cluster cards, static world
 * orientations and outward normals. No palms, snow or invented leaf textures.
 * Use at >=5m only; preserve near 3D kitShrub and fruit. Load-time geometry.
 */
const RD_CROWN_SPEC={
 olive:{base:.38,width:.43,shape:'lobes',lobes:7},
 orange:{base:.28,width:.34,shape:'ball',lobes:1},
 lemon:{base:.28,width:.34,shape:'ball',lobes:1},
 stonePine:{base:.67,width:.46,shape:'umbrella',lobes:1},
 italianCypress:{base:.09,width:.12,shape:'spire',lobes:1},
 holmOak:{base:.28,width:.44,shape:'dome',lobes:1}
};
function rdCrownRng(seed){let x=(seed>>>0)||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return(x>>>0)/4294967296;};}
function rdCrownGeometry(T,species,h,seed=1,lod='near'){
 const s=RD_CROWN_SPEC[species];if(!s||!Number.isFinite(h)||h<.5||h>30||!['near','mid'].includes(lod))throw Error('invalid crown options');
 const near=lod==='near',rng=rdCrownRng(seed),V=(x,y,z)=>new T.Vector3(x,y,z),R=h*s.width,H=h*(1-s.base),cy=h*s.base+H*.49,center=V(0,cy,0);
 const p=[],n=[],uv=[],ix=[],bark=[],leaves=[],centers=[];
 const up=V(0,1,0),angle=rng()*Math.PI*2,root=h*(species==='olive'?.043:.027);
 const rod=(a,b,ra,rb)=>{const d=b.clone().sub(a);if(d.length()<1e-5)return;const g=new T.CylinderGeometry(rb,ra,d.length(),near?7:5,1,false);g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up,d.normalize())));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);bark.push(g);};
 const bend=species==='olive'?.065:.012;
 const axis=t=>V(Math.sin(t*2.7+angle)*h*bend*t,t*h*(s.shape==='spire'?.88:s.base+.22*(1-s.base)),Math.cos(t*2.7+angle)*h*bend*t);
 rod(axis(0),axis(.14),root*1.75,root);
 rod(axis(.14),axis(.58),root,root*.66);rod(axis(.58),axis(1),root*.66,root*.28);
 const lobes=[];
 if(s.shape==='lobes'){for(let k=0;k<6;k++){const a=angle+k*Math.PI/3;lobes.push({c:V(Math.cos(a)*R*.47,cy+H*(rng()-.5)*.20,Math.sin(a)*R*.47),r:R*.65});}lobes.push({c:V(0,cy+H*.18,0),r:R*.62});}
 const count=near?96:36,cross=near?4:3;
 // Stratify over azimuth and height, then fill the interior. This prevents
 // branch-end placement leaving a central V gap or two identical lobes.
 for(let j=0;j<count;j++){
  const a=angle+j*2.39996323, u=(j+.5)/count, z=2*u-1, rr=Math.sqrt(Math.max(0,1-z*z)),fill=.57+.43*Math.cbrt(rng());
  let c;
  if(s.shape==='lobes'){const l=lobes[j%lobes.length],k=Math.floor(j/lobes.length),zz=2*(k+.5)/Math.ceil(count/lobes.length)-1,rad=Math.sqrt(Math.max(0,1-zz*zz))*fill;c=l.c.clone().add(V(Math.cos(a)*l.r*rad,zz*H*.23*fill,Math.sin(a)*l.r*rad));}
  else if(s.shape==='umbrella'){const rad=R*Math.sqrt(u)*.83;c=V(Math.cos(a)*rad,h*(.81+.10*(1-u))+(rng()-.5)*H*.25,Math.sin(a)*rad);}
  else if(s.shape==='spire'){const y=h*s.base+H*(.08+.82*u),rad=R*Math.pow(Math.sin(Math.PI*(.12+.78*u)),.72)*fill;c=V(Math.cos(a)*rad,y,Math.sin(a)*rad);}
  else {const y=cy+z*H*(s.shape==='dome'?.39:.41)*fill;c=V(Math.cos(a)*R*rr*fill,y,Math.sin(a)*R*rr*fill);}
  centers.push(c);
  let w=R*(near?.48:.67)*(0.83+.24*rng()),hh=w*(s.shape==='umbrella'?.62:s.shape==='spire'?1.3:.87);
  if(s.shape==='spire')w=Math.min(w,R*.78);
  const phi=rng()*Math.PI;
  for(let k=0;k<cross;k++){
   const t=phi+k*Math.PI/cross,g=new T.PlaneGeometry(w,hh);
   g.rotateX((k===cross-1?1.08:0.18*(rng()-.5)));g.rotateY(t);g.translate(c.x,c.y,c.z);
   const pos=g.attributes.position,no=g.attributes.normal;
   for(let v=0;v<pos.count;v++){const q=V(pos.getX(v),pos.getY(v),pos.getZ(v)).sub(center);q.y*=.8;q.y+=H*.18;q.normalize();no.setXYZ(v,q.x,q.y,q.z);}
   leaves.push(g);
  }
 }
 // Independent branches from trunk into hull, visible gaps not branch-end leaves.
 const branches=near?9:5;
 for(let i=0;i<branches;i++){const a=angle+i*Math.PI*2/branches,base=axis(.65+i/branches*.3),end=s.shape==='spire'?V(Math.cos(a)*R*.42,h*(.22+.65*i/branches),Math.sin(a)*R*.42):V(Math.cos(a)*R*.60,cy+(s.shape==='umbrella'?H*.05: H*.09*Math.sin(i*2)),Math.sin(a)*R*.60),mid=base.clone().lerp(end,.58);mid.y+=h*.045;rod(base,mid,root*.40,root*.22);rod(mid,end,root*.22,root*.07);}
 function merge(gs){let off=0;const p=[],n=[],u=[],i=[];for(const g of gs){p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);u.push(...g.attributes.uv.array);for(const j of g.index.array)i.push(j+off);off+=g.attributes.position.count;g.dispose();}const a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(p,3));a.setAttribute('normal',new T.Float32BufferAttribute(n,3));a.setAttribute('uv',new T.Float32BufferAttribute(u,2));a.setIndex(i);return a;}
 const wood=merge(bark),crown=merge(leaves),triangles=(wood.index.count+crown.index.count)/3;
 if(triangles>(near?3000:600))throw Error('triangle budget '+triangles);
 return {wood,crown,triangles,clusters:count,cards:count*cross};
}
function rdCrownCrop(im,species){
 // The existing Riad images are full trees. Crop only foliage, excluding the
 // main trunk and root. Alpha retained, no generated leaf/star shapes.
 const crop=species==='olive'?[.03,.035,.94,.49]:[.12,.025,.76,.48];
 const c=document.createElement('canvas');c.width=c.height=256;
 c.getContext('2d').drawImage(im,im.width*crop[0],im.height*crop[1],im.width*crop[2],im.height*crop[3],0,0,256,256);
 return c;
}
function rdCrownTree(species,h,seed,lod,leafTex){
 const T=THREE,g=rdCrownGeometry(T,species,h,seed,lod),group=new T.Group();
 if(!leafTex?.isTexture)throw Error('photographic leafTex required; no procedural fallback');
 const wood=new T.MeshStandardMaterial({color:0xffffff,roughness:.94,map:TEX.bark.map,normalMap:TEX.bark.normal,normalScale:new T.Vector2(.7,.7)});
 const leaf=new T.MeshStandardMaterial({map:leafTex,roughness:.84,side:T.DoubleSide,alphaTest:.48,envMapIntensity:.1});
 // Three's double-sided normal reversal would defeat bent normals; remove
 // that reversal only in this custom material. Normals already outward.
 leaf.name='rdCrown_'+species;patchStd(leaf,{key:leaf.name,noWet:true,a2c:true,afterNormal:'normal=normalize(vNormal);'});
 const a=new T.Mesh(g.wood,wood),b=new T.Mesh(g.crown,leaf);a.castShadow=true;a.receiveShadow=true;b.castShadow=false;b.receiveShadow=true;
 group.add(a,b);return {group,triangles:g.triangles,clusters:g.clusters,cards:g.cards};
}
if(typeof module!=='undefined')module.exports={rdCrownGeometry,RD_CROWN_SPEC};
